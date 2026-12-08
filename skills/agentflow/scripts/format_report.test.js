'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const fixtures = require('./format_report.fixtures.json');
const { formatReport } = require('./format_report');

const entrypoint = path.join(__dirname, 'format_report.js');

function run(args, cwd, nodeArgs = []) {
  const result = spawnSync(process.execPath, [...nodeArgs, entrypoint, ...args], { cwd, encoding: 'utf8' });
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  return result;
}

function tempFolder(context) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'agentflow-format-'));
  context.after(() => fs.rmSync(folder, { recursive: true }));
  return folder;
}

for (const [source, expected] of fixtures) {
  test(`format and preserve ${JSON.stringify(source)}`, () => {
    assert.equal(formatReport(source), expected);
    assert.equal(formatReport(expected), expected);
  });
}

test('formats link groups larger than the runtime argument limit', () => {
  const link = '[Name](target.md)';
  const links = Array(200_000).fill(link);
  assert.equal(formatReport(links.join(' ')), links.join('\n\n'));
});

test('formats large standalone link groups separated by middle dots', () => {
  const link = '[Name](target.md)';
  const links = Array(500_000).fill(link);
  assert.equal(formatReport(links.join(' · ')), links.join('\n\n'));
});

test('checks deeply nested block prefixes without excessive backtracking', (context) => {
  const folder = tempFolder(context);
  const draft = path.join(folder, 'draft.md');
  const quote = '> '.repeat(40);
  const source = quote + 'Quoted. Keep intact.\n\nFirst. Second.\n';
  fs.writeFileSync(draft, source);
  const result = spawnSync(process.execPath, [entrypoint, draft], { timeout: 3000, encoding: 'utf8' });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  assert.equal(fs.readFileSync(draft, 'utf8'), quote + 'Quoted. Keep intact.\n\nFirst.\n\nSecond.\n');
});

test('keeps Python Unicode sentence and numbered-list boundaries', () => {
  assert.equal(formatReport('İnc. Next. Again.\n\n𝟙. 第一句。第二句。\n\nOne.\u0085Next.'),
    'İnc. Next.\n\nAgain.\n\n𝟙. 第一句。\n\n   第二句。\n\nOne.\n\nNext.');
  assert.equal(formatReport('Text. Another.\n𝟘𝟙. Start. Next.'),
    'Text.\n\nAnother.\n𝟘𝟙. Start.\n\n    Next.');
  assert.equal(formatReport('<scrıpt>\nRaw text. Do not split.\n</SCRIPT>\n\nFirst. Second.'),
    '<scrıpt>\nRaw text. Do not split.\n</SCRIPT>\n\nFirst.\n\nSecond.');
});

test('uses the baseline Unicode classification across Node versions', () => {
  // U+0558 was unassigned in Unicode 17 and is a letter in Unicode 18.
  assert.equal(formatReport('「中文。」\u0558文字。'), '「中文。」\n\n\u0558文字。');
  // U+2EBF0 is in CJK Extension I and must remain attached to the quote.
  assert.equal(formatReport('「中文。」\u{2EBF0}文字。'), '「中文。」\u{2EBF0}文字。');
});

test('real CLI preserves BOM, CRLF and mode and leaves unchanged files in place', (context) => {
  const folder = tempFolder(context);
  const first = '草稿 with spaces.MD';
  const second = '-second.md';
  const fullPath = path.join(folder, first);
  fs.writeFileSync(fullPath, '\uFEFFFirst sentence. 第二句。\r\n');
  fs.chmodSync(fullPath, 0o640);
  fs.writeFileSync(path.join(folder, second), 'First. Next.');
  const args = ['--', first, second];

  assert.equal(run(args, folder).status, 0);
  assert.deepEqual(fs.readFileSync(fullPath), Buffer.from('\uFEFFFirst sentence.\r\n\r\n第二句。\r\n'));
  assert.equal(fs.readFileSync(path.join(folder, second), 'utf8'), 'First.\n\nNext.');
  const metadata = fs.statSync(fullPath);
  if (process.platform !== 'win32') assert.equal(metadata.mode & 0o777, 0o640);
  assert.equal(run(args, folder).status, 0);
  assert.equal(fs.statSync(fullPath).ino, metadata.ino);
  assert.equal(fs.statSync(fullPath).mtimeMs, metadata.mtimeMs);
  assert.deepEqual(fs.readdirSync(folder).sort(), [first, second].sort());
});

test('rejects invalid UTF-8, extensions and non-files without rewriting them', (context) => {
  const folder = tempFolder(context);
  const invalid = Buffer.from([0x61, 0xc0, 0xaf]);
  fs.writeFileSync(path.join(folder, 'invalid.md'), invalid);
  fs.writeFileSync(path.join(folder, 'other.txt'), 'First. Second.');
  fs.mkdirSync(path.join(folder, 'directory.md'));
  fs.writeFileSync(path.join(folder, 'later.md'), 'First. Second.');
  for (const file of ['invalid.md', 'other.txt', 'directory.md', 'missing.md']) {
    const result = run([file, 'later.md'], folder);
    assert.equal(result.status, 1);
    assert.ok(result.stderr.startsWith(file + ':'), result.stderr);
  }
  assert.deepEqual(fs.readFileSync(path.join(folder, 'invalid.md')), invalid);
  assert.equal(fs.readFileSync(path.join(folder, 'other.txt'), 'utf8'), 'First. Second.');
  assert.equal(fs.readFileSync(path.join(folder, 'later.md'), 'utf8'), 'First. Second.');
  assert.equal(run([], folder).status, 2);
  assert.equal(run(['--bogus'], folder).status, 2);
  const help = run(['--help'], folder);
  assert.equal(help.status, 0);
  assert.match(help.stdout, /REPORT\.md/);
});

test('rejects a draft symlink without rewriting its target', (context) => {
  const folder = tempFolder(context);
  const target = path.join(folder, 'target.md');
  fs.writeFileSync(target, 'First. Second.');
  try {
    fs.symlinkSync(target, path.join(folder, 'symlink.md'), 'file');
  } catch (error) {
    if (process.platform !== 'win32' || error.code !== 'EPERM') throw error;
    context.skip('Windows host refused symlink creation');
    return;
  }
  assert.equal(run(['symlink.md'], folder).status, 1);
  assert.equal(fs.readFileSync(target, 'utf8'), 'First. Second.');
  assert.ok(fs.lstatSync(path.join(folder, 'symlink.md')).isSymbolicLink());
});

test('refuses a concurrent draft edit and cleans the staging file on refusal', (context) => {
  const folder = tempFolder(context);
  const draft = path.join(folder, 'draft.md');
  fs.writeFileSync(draft, 'First. Second.');
  const preload = path.join(folder, 'concurrent-edit.js');
  fs.writeFileSync(preload, `
    const fs = require('node:fs');
    const chmod = fs.chmodSync;
    fs.chmodSync = (...args) => {
      chmod(...args);
      fs.writeFileSync('draft.md', 'Concurrent edit.');
    };
  `);
  const result = run(['draft.md'], folder, ['--require', preload]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /file changed during formatting/);
  assert.equal(fs.readFileSync(draft, 'utf8'), 'Concurrent edit.');
  assert.deepEqual(fs.readdirSync(folder).sort(), ['concurrent-edit.js', 'draft.md']);
});

test('preserves a permission change made before the staged draft is ready', {
  skip: process.platform === 'win32' && 'Requires POSIX permission bits',
}, (context) => {
  const folder = tempFolder(context);
  const draft = path.join(folder, 'draft.md');
  fs.writeFileSync(draft, 'First. Second.', { mode: 0o640 });
  const preload = path.join(folder, 'permission-edit.js');
  fs.writeFileSync(preload, `
    const fs = require('node:fs');
    const mkdtemp = fs.mkdtempSync;
    fs.mkdtempSync = (...args) => {
      fs.chmodSync('draft.md', 0o600);
      return mkdtemp(...args);
    };
  `);
  assert.equal(run(['draft.md'], folder, ['--require', preload]).status, 0);
  assert.equal(fs.readFileSync(draft, 'utf8'), 'First.\n\nSecond.');
  assert.equal(fs.statSync(draft).mode & 0o777, 0o600);
});
