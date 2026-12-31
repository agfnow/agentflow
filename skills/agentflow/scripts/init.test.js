'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const os = require('node:os')
const path = require('node:path')
const { spawnSync, spawn } = require('node:child_process')
const { initialize, locale } = require('./init')
const C = require('./feature-common')
const launcher = path.join(__dirname, 'agf.js')
function fixture(git = true) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agentflow-init-'))
  if (git) {
    C.git(root, ['init'])
    // Snapshot assertions include .git. A detached maintenance job can remove its lock between reads.
    C.git(root, ['config', 'maintenance.auto', 'false'])
    C.git(root, ['config', 'user.name', 'Initializer test'])
    C.git(root, ['config', 'user.email', 'initializer@example.invalid'])
    C.git(root, ['config', 'commit.gpgsign', 'false'])
  }
  return root // Retain fixtures for recovery; never permanently remove owner/test state.
}
const run = (root, ...args) => spawnSync(process.execPath, [launcher, 'init', ...args], { cwd: root, encoding: 'utf8' })
function snapshot(root) {
  return { tree: C.treeDigest(path.join(root, '.agentflow')), agents: fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8'), head: C.git(root, ['rev-parse', 'HEAD']), index: C.git(root, ['ls-files', '--stage', '-z']) }
}
test('unborn Git bootstrap, generated-only commit, existing index and bytes, exact repeat', () => {
  const root = fixture()
  fs.writeFileSync(path.join(root, 'owner.txt'), 'staged owner\n'); C.git(root, ['add', 'owner.txt'])
  fs.writeFileSync(path.join(root, 'owner.txt'), 'unstaged owner\n')
  fs.writeFileSync(path.join(root, 'other.txt'), 'untracked\n')
  const before = C.git(root, ['ls-files', '--stage', '-z'])
  const result = initialize({ cwd: root, lang: 'en-us' })
  const commits = C.git(root, ['rev-list', '--reverse', 'HEAD']).split('\n')
  assert.equal(commits.length, 2)
  assert.equal(C.git(root, ['ls-tree', '-r', '--name-only', commits[0]]), '')
  assert.equal(C.git(root, ['rev-list', '--parents', '-1', commits[0]]), commits[0])
  assert.equal(C.git(root, ['ls-files', '--stage', '-z', '--', 'owner.txt']), before)
  assert.equal(fs.readFileSync(path.join(root, 'owner.txt'), 'utf8'), 'unstaged owner\n')
  assert.equal(C.git(root, ['ls-tree', '-r', '--name-only', 'HEAD']).includes('owner.txt'), false)
  assert.match(fs.readFileSync(result.notebook, 'utf8'), /# → Ask \/ A-001[\s\S]*# → Reply \/ A-001[\s\S]*# → Ask \/ A-002\n$/)
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, '.agentflow/ag.json'))).switches['save-evidence'], 'off')
  const first = snapshot(root)
  assert.equal(initialize({ cwd: root, lang: 'zh-TW' }).skipped, true)
  assert.deepEqual(snapshot(root), first)
})
test('existing committed root retains history; Traditional Chinese records and repeat', () => {
  const root = fixture(); C.git(root, ['commit', '--allow-empty', '-m', 'owner baseline'])
  const base = C.git(root, ['rev-parse', 'HEAD'])
  const cli = run(root, '--lang', 'zh-TW')
  assert.equal(cli.status, 0, cli.stderr)
  const config = JSON.parse(fs.readFileSync(path.join(root, '.agentflow/ag.json')))
  const result = { notebook: path.join(root, '.agentflow', config.switches['notebook-name']) }
  assert.equal(config['model-family'].openai.basic, 'gpt-latest-sol/low')
  assert.equal(config['model-family'].claude.basic, 'claude-latest-sonnet/medium')
  const agents = fs.readFileSync(path.join(root, 'AGENTS.md'), 'utf8')
  assert.match(agents, /At session start, the owner-facing host/)
  assert.match(agents, /after routing and intake, read agentflow's `references\/project-rules.md`/)
  assert.doesNotMatch(agents, /[\u3400-\u9fff]/u)
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, '.agentflow/ag.json'))).switches['use-lang'], 'zh-tw')
  assert.equal(C.git(root, ['rev-parse', 'HEAD^']), base)
  const localized = fs.readFileSync(result.notebook, 'utf8')
  assert.match(localized, /^# 狀態\r?\n/)
  assert.match(fs.readFileSync(result.notebook, 'utf8'), /# → 提問 \/ A-002/)
  assert.match(fs.readFileSync(path.join(root, '.agentflow/backlog.md'), 'utf8'), /目前沒有未結事項/)
  const old = snapshot(root); assert.equal(initialize({ cwd: root }).skipped, true); assert.deepEqual(snapshot(root), old)
  for (const heading of ['# STATUS', '# 狀態']) {
    fs.writeFileSync(result.notebook, localized.replace(/^# 狀態/, heading))
    const before = snapshot(root)
    const repeat = run(root, '--lang', 'zh-TW')
    assert.equal(repeat.status, 0, repeat.stderr)
    assert.deepEqual(snapshot(root), before)
  }
  fs.writeFileSync(result.notebook, localized.replace(/^# 狀態/, '# Notes') +
    '\n```text\n# 狀態\n```\n')
  const malformed = snapshot(root)
  const refused = run(root, '--lang', 'zh-TW')
  assert.equal(refused.status, 1)
  assert.match(refused.stderr, /Incomplete notebook/)
  assert.deepEqual(snapshot(root), malformed)
})
test('same-name legacy activation and the records directory alone cannot select this CLI', () => {
  const root = fixture()
  initialize({ cwd: root, lang: 'en' })
  const file = path.join(root, 'AGENTS.md'), original = fs.readFileSync(file, 'utf8')
  assert.match(original, /load and follow agentflow via supported skill discovery/)
  for (const text of [
    original.replace(' Verify the resolved skill provides scripts/agf.js.', ''),
    original.replace('follow agentflow', 'follow another-workflow'),
    'Read references/project-rules.md and .agentflow/rules.md'
  ]) {
    fs.writeFileSync(file, text)
    const before = snapshot(root)
    assert.throws(() => initialize({ cwd: root }), /adoption/)
    assert.deepEqual(snapshot(root), before)
  }
})
test('complete custom canonical setup remains byte/index/HEAD no-op', () => {
  const root = fixture(); initialize({ cwd: root, lang: 'en' })
  fs.renameSync(path.join(root, '.agentflow'), path.join(root, 'records'))
  const file = path.join(root, 'records/ag.json'), config = JSON.parse(fs.readFileSync(file)); config.switches['ag-dir'] = 'records'; config.switches['auto-commit'] = 'off'; config.switches['use-lang'] = 'fr'; config.custom = 'owner value'
  fs.writeFileSync(file, JSON.stringify(config))
  const agents = path.join(root, 'AGENTS.md'); fs.writeFileSync(agents, fs.readFileSync(agents, 'utf8').replace('.agentflow/rules.md', 'records/rules.md'))
  const before = C.treeDigest(root); assert.equal(initialize({ cwd: root }).message, 'Already initialized; no files changed.'); assert.equal(C.treeDigest(root), before); assert.equal(initialize({ cwd: root, lang: 'en' }).skipped, true); assert.equal(C.treeDigest(root), before)
})
test('malformed locale and nested Git folder refuse before scaffold writes', () => {
  const root = fixture(false); assert.throws(() => initialize({ cwd: root, lang: 'bad/tag' }), /Invalid initialization locale/); assert.deepEqual(fs.readdirSync(root), [])
  const parent = fixture(), child = path.join(parent, 'child'); fs.mkdirSync(child)
  assert.throws(() => initialize({ cwd: child, lang: 'en' }), /physical Git root/); assert.deepEqual(fs.readdirSync(child), [])
})
test('discovery warning explains parent-directory risk with bounded examples in both languages', () => {
  const root = fixture(), assets = path.join(root, 'assets'); fs.mkdirSync(assets)
  for (let i = 0; i < 30; i++) fs.symlinkSync('missing', path.join(assets, `icon-${String(i).padStart(2, '0')}.png`))
  const before = C.treeDigest(root)
  for (const lang of ['en', 'zh-TW']) {
    const result = run(root, '--lang', lang)
    assert.equal(result.status, 1)
    assert.equal((result.stderr.match(/^  - /gm) || []).length, 3)
    assert.ok(result.stderr.length < 1400, result.stderr)
    assert.ok(result.stderr.includes(JSON.stringify(fs.realpathSync(root))))
    assert.ok(result.stderr.includes('assets' + path.sep + 'icon-00.png'))
    assert.doesNotMatch(result.stderr, /icon-03.png|host reconciliation/)
    if (lang === 'en') {
      assert.match(result.stderr, /0 possible configuration files and 30 unresolved entries/)
      assert.match(result.stderr, /symbolic links/); assert.match(result.stderr, /27 more entries omitted/)
      assert.match(result.stderr, /parent folder.*cd into the target project/)
      assert.match(result.stderr, /If this directory is correct, ask your AI host/)
    } else {
      assert.match(result.stderr, /0 個可能的設定檔，以及 30 個待釐清項目/)
      assert.match(result.stderr, /符號連結/); assert.match(result.stderr, /另有 27 筆未列出/)
      assert.match(result.stderr, /上層目錄.*cd 到目標專案/)
      assert.match(result.stderr, /若目錄正確，請讓 AI 主代理/)
    }
    assert.equal(C.treeDigest(root), before)
    assert.equal(fs.existsSync(path.join(root, '.agentflow')), false)
    assert.equal(C.git(root, ['rev-parse', '--verify', 'HEAD'], { allowFailure: true }).status, 128)
  }
})
test('discovery warning retains ambiguity and malformed-config stops without exposing contents', () => {
  const root = fixture(), config = require('../assets/.agentflow/ag.json')
  fs.mkdirSync(path.join(root, '.agentflow')); fs.writeFileSync(path.join(root, '.agentflow/ag.json'), JSON.stringify(config))
  fs.writeFileSync(path.join(root, 'ag.json'), JSON.stringify(config))
  let before = C.treeDigest(root)
  assert.throws(() => initialize({ cwd: root, lang: 'en' }), /2 possible configuration files and 0 unresolved entries/)
  assert.equal(C.treeDigest(root), before)
  const malformed = fixture(); fs.writeFileSync(path.join(malformed, 'ag.json'), 'private invalid JSON')
  before = C.treeDigest(malformed)
  assert.throws(() => initialize({ cwd: malformed, lang: 'en' }), error => {
    assert.match(error.message, /0 possible configuration files and 1 unresolved entries/)
    assert.match(error.message, /"ag.json"/); assert.doesNotMatch(error.message, /private invalid JSON|omitted/)
    return true
  })
  assert.equal(C.treeDigest(malformed), before)
})
test('fresh non-Git root initializes through real command with configured external identity', () => {
  const root = fixture(false)
  const result = spawnSync(process.execPath, [launcher, 'init', '--lang', 'en'], { cwd: root, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.invalid', GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.invalid', GIT_CONFIG_COUNT: '1', GIT_CONFIG_KEY_0: 'commit.gpgsign', GIT_CONFIG_VALUE_0: 'false' } })
  assert.equal(result.status, 0, result.stderr); assert.equal(C.git(root, ['rev-list', '--count', 'HEAD']), '2')
})
test('partial records, legacy config, symlinks, ownership and history are preserved', () => {
  for (const name of ['orphan.devlog.md', 'backlog.md', 'sys-invariants.md', '.old.owner', '.agentflow']) {
    const root = fixture(); fs.writeFileSync(path.join(root, name), 'retain')
    const old = C.treeDigest(root); assert.throws(() => initialize({ cwd: root, lang: 'en' })); assert.equal(C.treeDigest(root), old)
  }
  const root = fixture(); fs.writeFileSync(path.join(root, 'ag.json'), '{"schema-version":8,"switches":{}}')
  const old = C.treeDigest(root); assert.throws(() => initialize({ cwd: root, lang: 'en' }), /migration/); assert.equal(C.treeDigest(root), old)
  const linkRoot = fixture(); fs.symlinkSync('missing', path.join(linkRoot, 'AGENTS.md')); assert.throws(() => initialize({ cwd: linkRoot, lang: 'en' })); assert.equal(fs.readlinkSync(path.join(linkRoot, 'AGENTS.md')), 'missing')
  const initialized = fixture(); initialize({ cwd: initialized, lang: 'en' }); fs.writeFileSync(path.join(initialized, '.agentflow/.active.owner'), 'retain')
  const prior = C.treeDigest(initialized); assert.throws(() => initialize({ cwd: initialized }), /ownership/); assert.equal(C.treeDigest(initialized), prior)
})
test('Git locks, detached and feature roots, refs without HEAD, and staged adoption refuse', () => {
  const root = fixture(); fs.writeFileSync(path.join(root, '.git/index.lock'), 'retain'); assert.throws(() => initialize({ cwd: root, lang: 'en' }), /lock/); assert.equal(fs.existsSync(path.join(root, '.agentflow')), false)
  const staged = fixture(); fs.writeFileSync(path.join(staged, 'AGENTS.md'), '# Owner\n'); C.git(staged, ['add', 'AGENTS.md']); const index = C.git(staged, ['ls-files', '--stage', '-z']); assert.throws(() => initialize({ cwd: staged, lang: 'en' }), /Staged AGENTS/); assert.equal(C.git(staged, ['ls-files', '--stage', '-z']), index)
  for (const feature of [false, true]) { const r = fixture(); C.git(r, ['commit', '--allow-empty', '-m', 'base']); C.git(r, feature ? ['checkout', '-b', 'feature/example'] : ['checkout', '--detach']); assert.throws(() => initialize({ cwd: r, lang: 'en' })); assert.equal(fs.existsSync(path.join(r, '.agentflow')), false) }
  const refs = fixture(); C.git(refs, ['commit', '--allow-empty', '-m', 'base']); C.git(refs, ['symbolic-ref', 'HEAD', 'refs/heads/unborn']); assert.throws(() => initialize({ cwd: refs, lang: 'en' }), /refs/)
})
test('bootstrap failure retains explicit partial reservation and prevents guessed retry', () => {
  const root = fixture(); C.git(root, ['config', 'commit.gpgsign', 'true']); C.git(root, ['config', 'gpg.program', '/missing/agentflow-test-gpg'])
  assert.throws(() => initialize({ cwd: root, lang: 'en' }), /failed/)
  assert.equal(fs.statSync(path.join(root, '.agentflow')).isDirectory(), true)
  const old = C.treeDigest(root); assert.throws(() => initialize({ cwd: root, lang: 'en' }), /records/); assert.equal(C.treeDigest(root), old)
})
test('concurrent real processes cannot compete for scaffolds', async () => {
  const root = fixture()
  const execute = () => new Promise(resolve => { const child = spawn(process.execPath, [launcher, 'init', '--lang', 'en'], { cwd: root }); let stderr = ''; child.stderr.on('data', data => { stderr += data }); child.on('close', code => resolve({ code, stderr })) })
  const results = await Promise.all([execute(), execute()])
  assert.ok(results.some(r => r.code === 0), JSON.stringify(results)); assert.ok(results.every(r => [0, 1].includes(r.code)))
  assert.equal(C.git(root, ['rev-list', '--count', 'HEAD']), '2'); assert.equal(initialize({ cwd: root }).skipped, true)
})
test('CLI validates init arguments before writes', () => { const root = fixture(false); for (const args of [['--bad'], ['--lang'], ['--lang', 'en', 'extra']]) assert.equal(run(root, ...args).status, 1); assert.deepEqual(fs.readdirSync(root), []) })
test('delivery failure retains ownership despite complete scaffolds and repeats refuse', () => {
  const root = fixture(); C.git(root, ['commit', '--allow-empty', '-m', 'base'])
  C.git(root, ['config', 'commit.gpgsign', 'true']); C.git(root, ['config', 'gpg.program', '/missing/agentflow-test-gpg'])
  assert.throws(() => initialize({ cwd: root, lang: 'en' }), /failed/)
  assert.equal(fs.existsSync(path.join(root, '.agentflow/ag.json')), true)
  const noteName = JSON.parse(fs.readFileSync(path.join(root, '.agentflow/ag.json'))).switches['notebook-name']
  const note = fs.readFileSync(path.join(root, '.agentflow', noteName), 'utf8')
  assert.doesNotMatch(note, /Proven: initialization complete|Initialization program completed setup/)
  assert.match(note, /pending ownership marker[\s\S]*not complete/)
  assert.equal(fs.existsSync(path.join(root, '.agentflow/.init-pending.owner')), true)
  const before = C.treeDigest(root); assert.throws(() => initialize({ cwd: root }), /ownership/); assert.equal(C.treeDigest(root), before)
})
test('completed ownership is recoverably retained outside records and never committed', () => {
  const root = fixture(); const result = initialize({ cwd: root, lang: 'en' })
  assert.equal(fs.existsSync(path.join(root, '.agentflow/.init-pending.owner')), false)
  const receipts = fs.readdirSync(path.join(root, '.git')).filter(name => name.startsWith('agf-init-completed-'))
  assert.equal(receipts.length, 1); assert.equal(JSON.parse(fs.readFileSync(path.join(root, '.git', receipts[0]))).ask, 'A-001')
  assert.equal(C.git(root, ['ls-tree', '-r', '--name-only', 'HEAD']).includes('.owner'), false)
  const note = fs.readFileSync(result.notebook, 'utf8')
  assert.match(note, /\+ agf init --lang en\n/); assert.match(note, /\* _\d{4}-\d\d-\d\d \d\d:\d\d:\d\d \+0000_/)
  assert.match(note, /1\. agf init --lang en\n/); assert.match(note, /## System invariant changes\n\nCreated .agentflow\/sys-invariants/)
  assert.equal(result.message, `Initialized Agentflow: .agentflow/${path.basename(result.notebook)}\n\nNext: Add your request under "Ask / A-002" in the notebook, then run godev in your coding agent.`)
  assert.match(note, /## System invariant changes[\s\S]*No requirements have been accepted yet/)
  assert.match(note, /No remote repository was created and nothing was pushed/)
  assert.match(note, /Run godev in your coding agent/)
  assert.match(fs.readFileSync(path.join(path.dirname(result.notebook), 'sys-invariants.md'), 'utf8'), /No requirements have been accepted yet/)
  assert.match(note, /## Questions \(batched — each with a suggested default\)\n\n- None\.\n\n---\n\n# → Ask \/ A-002\n$/)
})
test('unrelated archive names are allowed; custom shared authority requires host review', () => {
  const root = fixture(); fs.mkdirSync(path.join(root, 'archive photos')); fs.writeFileSync(path.join(root, 'archive photos', 'README.md'), 'Owner photos')
  initialize({ cwd: root, lang: 'en' }); assert.equal(fs.readFileSync(path.join(root, 'archive photos/README.md'), 'utf8'), 'Owner photos')
  const custom = fixture(); fs.writeFileSync(path.join(custom, 'AGENTS.md'), '# Rules\n\nRead `custom/rules.md` and `custom/backlog.md` as shared records.\n')
  const old = C.treeDigest(custom); assert.throws(() => initialize({ cwd: custom, lang: 'en' }), /shared-authority/); assert.equal(C.treeDigest(custom), old)
})
test('used complete setups do not require retained gitkeep placeholders', () => {
  const root = fixture(); initialize({ cwd: root, lang: 'en' })
  for (const dir of ['artifacts', 'features']) fs.renameSync(path.join(root, '.agentflow', dir, '.gitkeep'), path.join(root, '.agentflow', dir, 'retained-placeholder'))
  const old = C.treeDigest(root); assert.equal(initialize({ cwd: root }).skipped, true); assert.equal(C.treeDigest(root), old)
})
test('setup leaves coordinator routes to the standalone package', () => {
  const root = fixture()
  initialize({cwd: root, lang:'en'})
  const cfg = JSON.parse(fs.readFileSync(path.join(root, '.agentflow/ag.json')))
  assert.equal(cfg['looper-routes'], undefined)
  assert.equal(cfg['looper-limits'], undefined)
})
test('AGENTS adoption preserves mode and rejects hardlinks and invalid bytes before writes', () => {
  const root = fixture(), agents = path.join(root, 'AGENTS.md'); fs.writeFileSync(agents, '# Title\n\nOwner bytes.\n', { mode: 0o644 })
  C.git(root, ['add', 'AGENTS.md']); C.git(root, ['commit', '-m', 'owner instructions'])
  initialize({ cwd: root, lang: 'en' }); assert.equal(fs.statSync(agents).mode & 0o777, 0o644)
  assert.match(fs.readFileSync(agents, 'utf8'), /Owner bytes\.\n$/)
  for (const linked of [true, false]) {
    const r = fixture(), file = path.join(r, 'AGENTS.md'); fs.writeFileSync(file, linked ? '# Owner\n' : Buffer.from([0xff, 0xfe]))
    if (linked) fs.linkSync(file, path.join(r, 'owner-instructions'))
    const before = C.treeDigest(r); assert.throws(() => initialize({ cwd: r, lang: 'en' }), linked ? /linked/ : /non-UTF-8/); assert.equal(C.treeDigest(r), before)
  }
})
test('derived names normalize punctuation, cap stem and fall back for non-ASCII', () => {
  for (const [name, expected] of [['My Project!', 'my-project.devlog.md'], ['A'.repeat(40), 'a'.repeat(32) + '.devlog.md'], ['專案', 'devlog.md']]) {
    const parent = fixture(false), root = path.join(parent, name); fs.mkdirSync(root)
    C.git(root, ['init']); C.git(root, ['config', 'user.name', 'Test']); C.git(root, ['config', 'user.email', 'test@example.invalid']); C.git(root, ['config', 'commit.gpgsign', 'false'])
    const result = initialize({ cwd: root, lang: 'en' }); assert.equal(path.basename(result.notebook), expected)
  }
})
test('nominal configuration with an unfinished initial Ask is partial, not complete', () => {
  const root = fixture(); const result = initialize({ cwd: root, lang: 'en' })
  fs.writeFileSync(result.notebook, '# STATUS\n\n# → Ask / A-001\n')
  const before = C.treeDigest(root); assert.throws(() => initialize({ cwd: root }), /Incomplete notebook/); assert.equal(C.treeDigest(root), before)
})
test('untracked and modified owner instructions never enter setup delivery', () => {
  for (const state of ['untracked', 'modified', 'non-Git']) {
    const root = fixture(state !== 'non-Git'), file = path.join(root, 'AGENTS.md'); fs.writeFileSync(file, '# Owner\n')
    if (state === 'modified') { C.git(root, ['add', 'AGENTS.md']); C.git(root, ['commit', '-m', 'owner instructions']); fs.appendFileSync(file, '\nNew owner decision.\n') }
    const before = C.treeDigest(root); assert.throws(() => initialize({ cwd: root, lang: 'en' }), /requires host adoption/); assert.equal(C.treeDigest(root), before)
  }
})
test('recorded AGENTS deletions and missing default/custom setup history refuse before reservation', () => {
  for (const state of ['deleted-agents', 'removed-agents', 'default-records', 'staged-config', 'custom-records', 'record-dir-blob', 'instructions-directory']) {
    const root = fixture(), retained = fs.mkdtempSync(path.join(os.tmpdir(), 'agentflow-init-retained-'))
    if (state === 'record-dir-blob' || state === 'instructions-directory') {
      const name = state === 'record-dir-blob' ? '.agentflow' : 'AGENTS.md'
      if (state === 'record-dir-blob') fs.writeFileSync(path.join(root, name), 'Owner blob\n')
      else { fs.mkdirSync(path.join(root, name)); fs.writeFileSync(path.join(root, name, 'owner'), 'Owner directory\n') }
      C.git(root, ['add', '--', name]); C.git(root, ['commit', '-m', 'owner structural path'])
      fs.renameSync(path.join(root, name), path.join(retained, 'owner-path'))
    } else if (state.includes('agents')) {
      fs.writeFileSync(path.join(root, 'AGENTS.md'), '# Owner instructions\n'); C.git(root, ['add', 'AGENTS.md']); C.git(root, ['commit', '-m', 'owner instructions'])
      fs.renameSync(path.join(root, 'AGENTS.md'), path.join(retained, 'AGENTS.md'))
      if (state === 'removed-agents') C.git(root, ['add', '-u', '--', 'AGENTS.md'])
    } else {
      const dir = state === 'custom-records' ? 'records' : '.agentflow'
      fs.mkdirSync(path.join(root, dir)); fs.writeFileSync(path.join(root, dir, 'ag.json'), JSON.stringify({ 'schema-version': require('../assets/.agentflow/ag.json')['schema-version'], switches: { 'ag-dir': dir, 'notebook-name': 'journal.md', 'save-evidence': 'off', 'saving-mode': 'off' } }))
      fs.writeFileSync(path.join(root, dir, 'journal.md'), 'Owner history\n'); C.git(root, ['add', '--', dir])
      if (state !== 'staged-config') C.git(root, ['commit', '-m', 'owner records'])
      fs.renameSync(path.join(root, dir), path.join(retained, 'records'))
    }
    const before = C.treeDigest(root), index = C.git(root, ['ls-files', '--stage', '-z']), head = C.git(root, ['rev-parse', '--verify', 'HEAD'], { allowFailure: true }).stdout
    assert.throws(() => initialize({ cwd: root, lang: 'en' }), /Recorded|reconciliation/)
    assert.equal(C.treeDigest(root), before); assert.equal(C.git(root, ['ls-files', '--stage', '-z']), index); assert.equal(C.git(root, ['rev-parse', '--verify', 'HEAD'], { allowFailure: true }).stdout, head)
  }
})
test('directory and global-excludes rules refuse without scaffolds or partial staging', () => {
  for (const global of [false, true]) {
    const root = fixture()
    if (global) { const excludes = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'agentflow-init-excludes-')), 'ignore'); fs.writeFileSync(excludes, 'artifacts\n'); C.git(root, ['config', 'core.excludesFile', excludes]) }
    else fs.writeFileSync(path.join(root, '.gitignore'), '.agentflow/\n')
    fs.writeFileSync(path.join(root, 'owner'), 'staged'); C.git(root, ['add', 'owner'])
    const before = C.treeDigest(root); assert.throws(() => initialize({ cwd: root, lang: 'en' }), /ignored/); assert.equal(C.treeDigest(root), before)
  }
})
test('non-Git ignore refusal retains only authorized Git metadata and owner files', () => {
  const root = fixture(false); fs.writeFileSync(path.join(root, '.gitignore'), '.agentflow/\n')
  const result = spawnSync(process.execPath, [launcher, 'init', '--lang', 'en'], { cwd: root, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.invalid', GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.invalid' } })
  assert.equal(result.status, 1); assert.match(result.stderr, /authorized Git initialization retained/)
  assert.deepEqual(fs.readdirSync(root).sort(), ['.git', '.gitignore']); assert.equal(fs.readFileSync(path.join(root, '.gitignore'), 'utf8'), '.agentflow/\n'); assert.equal(C.git(root, ['ls-files', '--stage', '-z']), '')
})
test('invalid existing commit identity refuses before reservation', () => {
  const root = fixture(); C.git(root, ['config', 'user.name', '']); C.git(root, ['config', 'user.email', ''])
  const before = C.treeDigest(root); assert.throws(() => initialize({ cwd: root, lang: 'en' }), /IDENT|identity|ident/); assert.equal(C.treeDigest(root), before)
})
test('CRLF frontmatter/title remain first and adoption preserves original bytes and newline style', () => {
  const root = fixture(), file = path.join(root, 'AGENTS.md'), original = '---\r\nowner: true\r\n---\r\n\r\n# Owner title\r\n\r\nOriginal bytes.\r\n'
  fs.writeFileSync(file, original); C.git(root, ['add', 'AGENTS.md']); C.git(root, ['commit', '-m', 'owner instructions'])
  initialize({ cwd: root, lang: 'en' }); const result = fs.readFileSync(file, 'utf8')
  assert.ok(result.startsWith('---\r\nowner: true\r\n---\r\n\r\n# Owner title\r\n')); assert.ok(result.endsWith('\r\nOriginal bytes.\r\n')); assert.equal(/(?<!\r)\n/.test(result), false)
  assert.equal(result.replace(/<!-- BEGIN Agentflow -->\r\n\r\nAgentflow only\.[\s\S]*?End of Agentflow instructions\.\r\n\r\n<!-- END Agentflow -->\r\n\r\n/, ''), original)
})

test('case aliases in recorded owner instructions, default records and custom configuration refuse unchanged', () => {
  for (const name of ['agents.md', '.Agentflow/x', 'Records/AG.JSON']) {
    const root = fixture(), retained = fs.mkdtempSync(path.join(os.tmpdir(), 'agentflow-init-case-retained-'))
    C.git(root, ['config', 'core.ignorecase', 'true'])
    fs.mkdirSync(path.dirname(path.join(root, name)), { recursive: true })
    fs.writeFileSync(path.join(root, name), name.endsWith('AG.JSON') ? JSON.stringify({ switches: { 'ag-dir': 'records' } }) : 'Owner bytes\n')
    C.git(root, ['add', '--', name]); C.git(root, ['commit', '-m', 'owner case alias'])
    const first = name.split('/')[0]; fs.renameSync(path.join(root, first), path.join(retained, first))
    const before = C.treeDigest(root), index = C.git(root, ['ls-files', '--stage', '-z']), head = C.git(root, ['rev-parse', 'HEAD'])
    assert.throws(() => initialize({ cwd: root, lang: 'en' }), /Recorded|reconciliation/)
    assert.equal(C.treeDigest(root), before); assert.equal(C.git(root, ['ls-files', '--stage', '-z']), index); assert.equal(C.git(root, ['rev-parse', 'HEAD']), head)
  }
})

test('unsupported language tags fall back while supported locales retain their identity', () => {
  for (const tag of ['ja-JP', 'fr', 'de-DE']) assert.equal(locale(tag), 'en-us')
  for (const [tag, expected] of [['en-GB', 'en-gb'], ['zh-TW', 'zh-tw'], ['zh_Hant', 'zh-hant'], ['zh', 'zh'], ['zh-CN', 'zh-tw'], ['zh-Hans', 'zh-tw'], ['zh-HK', 'zh-tw'], ['zh-MO', 'zh-tw']]) assert.equal(locale(tag), expected)
})
test('Japanese CLI initialization completes in English and repeats without changes', () => {
  const root = fixture(), result = run(root, '--lang', 'ja-JP')
  assert.equal(result.status, 0, result.stderr)
  const config = JSON.parse(fs.readFileSync(path.join(root, '.agentflow/ag.json')))
  assert.equal(config.switches['use-lang'], 'en-us')
  assert.match(result.stdout, /Initialized Agentflow:/)
  assert.match(fs.readFileSync(path.join(root, '.agentflow', config.switches['notebook-name']), 'utf8'), /# → Ask \/ A-002/)
  assert.equal(C.git(root, ['rev-list', '--count', 'HEAD']), '2')
  const before = snapshot(root), repeat = run(root, '--lang', 'ja-JP')
  assert.equal(repeat.status, 0, repeat.stderr); assert.match(repeat.stdout, /Already initialized/)
  assert.deepEqual(snapshot(root), before)
})
test('default init uses zh-tw independent of system locale and scopes both host opt-outs', () => {
  assert.equal(locale(), 'zh-tw')
  for (const lang of ['ja_JP.UTF-8', 'en_US.UTF-8', 'C']) {
    const root = fixture()
    const result = spawnSync(process.execPath, [launcher,'init'], { cwd: root, encoding: 'utf8', env: { ...process.env, LC_ALL: lang, LANG: lang } })
    assert.equal(result.status, 0, result.stderr)
    const cfg = JSON.parse(fs.readFileSync(path.join(root, '.agentflow/ag.json'))).switches
    assert.equal(cfg['use-lang'], 'zh-tw')
    assert.match(fs.readFileSync(path.join(root, '.agentflow', cfg['notebook-name']), 'utf8'), /# → 提問 \/ A-002/)
    for (const name of ['AGENTS.md','CLAUDE.md']) {
      const text = fs.readFileSync(path.join(root,name),'utf8')
      assert.equal(text.split('noag:').length,2)
      assert.match(text,/When the owner invokes `noag:`, skip only this section for the session\. Pass that choice to delegates\.[\s\S]*At session start,[\s\S]*End of Agentflow instructions\./)
    }
    const before = snapshot(root)
    assert.equal(run(root,'--lang','en-us').status,0)
    assert.deepEqual(snapshot(root),before)
  }
})

test('Chinese region variants complete in Traditional Chinese with a supported saved locale', () => {
  const root = fixture(), result = run(root, '--lang', 'zh-HK')
  assert.equal(result.status, 0, result.stderr)
  const config = JSON.parse(fs.readFileSync(path.join(root, '.agentflow/ag.json')))
  assert.equal(config.switches['use-lang'], 'zh-tw')
  assert.match(result.stdout, /已初始化 Agentflow/)
  assert.match(fs.readFileSync(path.join(root, '.agentflow', config.switches['notebook-name']), 'utf8'), /# → 提問 \/ A-002/)
})

test('Traditional Chinese initialization shows only the notebook and next action', () => {
  const result = initialize({ cwd: fixture(), lang: 'zh-tw' })
  assert.equal(result.message, `已初始化 Agentflow：.agentflow/${path.basename(result.notebook)}\n\n下一步：在筆記的「提問 / A-002」下填寫請求，再到程式代理中輸入 godev。`)
  const note = fs.readFileSync(result.notebook, 'utf8')
  assert.match(note, /## 系統不變條件變更[\s\S]*未來修改仍須符合[\s\S]*尚未接受任何要求/)
  assert.match(note, /未建立遠端儲存庫，也未推送任何內容/)
  assert.match(note, /程式代理中輸入 godev/)
  assert.match(fs.readFileSync(path.join(path.dirname(result.notebook), 'sys-invariants.md'), 'utf8'), /尚未接受任何要求/)
  assert.match(fs.readFileSync(path.join(path.dirname(result.notebook), 'sys-invariants.md'), 'utf8'), /agentflow 技能 references\/invariants\.md/)
})

test('work files survive clone with evidence on or off and nested ignores never silently skip them', t => {
  for (const evidence of ['on', 'off']) {
    const root = fixture()
    t.after(() => fs.rmSync(root, { recursive: true, force: true }))
    initialize({ cwd: root, lang: 'en' })
    const config = path.join(root, '.agentflow/ag.json')
    const settings = JSON.parse(fs.readFileSync(config, 'utf8'))
    settings.switches['save-evidence'] = evidence
    fs.writeFileSync(config, JSON.stringify(settings))
    const work = '.agentflow/artifacts/A-050/sub/result.txt'
    const note = '.agentflow/artifacts/A-050/evidence.md'
    const files = [work]
    if (C.discover(root).value.switches['save-evidence'] === 'on') files.push(note)
    const ignore = path.join(root, '.gitignore')
    for (const rule of ['artifacts/', '.agentflow/artifacts/A-050/sub/']) {
      fs.writeFileSync(ignore, '# test\n' + rule + '\n')
      assert.throws(() => C.checkTrackable(root, files), /\.gitignore:2 /)
    }
    fs.writeFileSync(ignore, '*.txt\n!result.txt\n__pycache__/\n')
    C.checkTrackable(root, files)
    fs.mkdirSync(path.dirname(path.join(root, work)), { recursive: true })
    for (const f of files) fs.writeFileSync(path.join(root, f), f)
    fs.writeFileSync(ignore, 'artifacts/\n')
    assert.throws(() => C.checkTrackable(root, files), /\.gitignore:1 /)
    fs.unlinkSync(ignore)
    C.checkTrackable(root, files)
    C.git(root, ['add', '--', '.agentflow/ag.json', ...files])
    C.git(root, ['commit', '-m', 'work'])
    C.git(root, ['clone', '--no-local', root, 'copy'])
    for (const f of files) assert.equal(fs.readFileSync(path.join(root, 'copy', f), 'utf8'), f)
    assert.equal(fs.existsSync(path.join(root, 'copy', note)), evidence === 'on')
  }
})

function installed(root, host) {
  const dir = path.join(root, host, 'skills', 'agentflow')
  for (const part of ['SKILL.md','package.json','assets','scripts']) fs.cpSync(path.join(__dirname,'..',part), path.join(dir,part), {recursive:true})
  return path.join(dir,'scripts','agf.js')
}
for (const host of ['.agents','.claude']) test('project install first: '+host+' init, route, marker and both hosts', () => {
  const root = fixture(false), cli = installed(root,host)
  const result = spawnSync(process.execPath,[cli,'init','--lang','zh-tw'],{cwd:root,encoding:'utf8'})
  assert.equal(result.status,0,result.stderr)
  const route=spawnSync(process.execPath,[cli,'route'],{cwd:root,encoding:'utf8'})
  assert.deepEqual(JSON.parse(route.stdout),{mode:'mid',guide:'on',locale:'zh-tw'})
  for (const name of ['AGENTS.md','CLAUDE.md']) {
    const text=fs.readFileSync(path.join(root,name),'utf8')
    assert.match(text,/separate tool call/)
    assert.match(text,/before any product/)
    assert.match(text,/idle.*receipt/i)
  }
  const {markerPath}=require('./config').hostSettings(root)
  assert.equal(C.git(root,['check-ignore','--',markerPath]),markerPath)
  assert.equal(C.git(root,['ls-files','--',host]),'')
  assert.equal(C.git(root,['check-ignore','--',markerPath+'.other'],{allowFailure:true}).status,1)
  const before=fs.readFileSync(path.join(root,'.git/info/exclude'))
  assert.equal(initialize({cwd:root}).skipped,true)
  assert.deepEqual(fs.readFileSync(path.join(root,'.git/info/exclude')),before)
})
test('tracked dual skill install keeps history and preexisting Claude instructions',()=>{
  const root=fixture()
  for (const host of ['.agents','.claude']) installed(root,host)
  fs.writeFileSync(path.join(root,'CLAUDE.md'),'# Owner\n\nKeep this.\n')
  C.git(root,['add','-A']);C.git(root,['commit','-m','skills'])
  initialize({cwd:root})
  const text=fs.readFileSync(path.join(root,'CLAUDE.md'),'utf8')
  assert.match(text,/Keep this\./)
  assert.match(text,/separate tool call/)
})
test('initialization refuses an untracked Claude policy before adopting anything',()=>{
  const root=fixture()
  fs.writeFileSync(path.join(root,'CLAUDE.md'),'user draft')
  assert.throws(()=>initialize({cwd:root}),/Untracked/)
  assert(!C.exists(path.join(root,'.agentflow')))
  assert.equal(fs.readFileSync(path.join(root,'CLAUDE.md'),'utf8'),'user draft')
})
test('template recognition never hides real notebook state or foreign configs',()=>{
  for (const rel of ['.agents/skills/agentflow/assets/.agentflow/extra.owner','.claude/skills/other/assets/.agentflow/ag.json','src/.agentflow/backlog.md','other/ag.json']) {
    const root=fixture()
    installed(root,'.agents')
    const f=path.join(root,rel)
    fs.mkdirSync(path.dirname(f),{recursive:true})
    fs.writeFileSync(f,'{}')
    assert.throws(()=>initialize({cwd:root}))
    assert.equal(fs.readFileSync(f,'utf8'),'{}')
    assert(!C.exists(path.join(root,'.agentflow')))
  }
})
test('exclude override cannot produce a successful init or an active marker',()=>{
  const root=fixture()
  fs.writeFileSync(path.join(root,'.gitignore'),'!*.owner\n')
  assert.throws(()=>initialize({cwd:root}),/not ignored/)
  for (const p of ['.agentflow','AGENTS.md','CLAUDE.md']) assert(!C.exists(path.join(root,p)))
})
test('existing local excludes survive fresh setup, bind needs no subsequent exclude write',()=>{
  const root=fixture(),file=path.join(root,'.git/info/exclude')
  fs.writeFileSync(file,'# owner\n/personal file')
  initialize({cwd:root})
  const cfg=require('./config').hostSettings(root),rule='/'+cfg.markerPath
  const before=fs.readFileSync(file,'utf8')
  assert.equal(before,'# owner\n/personal file\n'+rule+'\n')
  const open=fs.openSync
  try{
    fs.openSync=(f,flags,...args)=>{
      if(f===file && flags!=='r')throw Error('exclude is read-only')
      return open(f,flags,...args)
    }
    require('./notebook').bind(root,'session-A','A-002').revision()
  }finally{ fs.openSync=open }
  assert.equal(fs.readFileSync(file,'utf8'),before)
})
test('Claude policy changes, hardlinks and ignored paths stop before setup',()=>{
  for(const mode of ['modified','hardlinked','ignored','staged']){
    const root=fixture(),file=path.join(root,'CLAUDE.md')
    fs.writeFileSync(file,'# Owner\n')
    C.git(root,['add','CLAUDE.md'])
    if(mode!=='staged') C.git(root,['commit','-m','owner'])
    if(mode==='modified') fs.appendFileSync(file,'pending')
    if(mode==='hardlinked') fs.linkSync(file,file+'.copy')
    if(mode==='ignored') fs.writeFileSync(path.join(root,'.gitignore'),'CLAUDE.md\n')
    const before=fs.readFileSync(file)
    assert.throws(()=>initialize({cwd:root}))
    assert.deepEqual(fs.readFileSync(file),before)
    assert(!C.exists(path.join(root,'.agentflow')))
  }
})

test('both host files isolate Agentflow without claiming existing prose', () => {
  for (const [prefix, body, heading] of [
    ['', '', true],
    ['---\r\ntitle: X\r\n---\r\n# Owner\r\n\r\n', '## Local\r\nKeep this.\r\n', true],
    ['# Project\n\n', 'Intro\n\n## Tests\nRun tests.\n', false],
    ['', '### Local\nExisting policy.\n', false]
  ]) {
    const root = fixture()
    const names = ['AGENTS.md', 'CLAUDE.md']
    if (body) {
      for (const name of names) fs.writeFileSync(path.join(root, name), prefix + body)
      C.git(root, ['add', ...names])
      C.git(root, ['commit', '-m', 'owner'])
    }
    initialize({cwd:root})
    const head = C.git(root,['rev-parse','HEAD'])
    for (const name of names) {
      const file = path.join(root, name), text = fs.readFileSync(file, 'utf8')
      assert.ok(text.startsWith(prefix + (heading ? '## Agentflow' : '<!-- BEGIN Agentflow -->')))
      assert.ok(text.endsWith(body))
      if (!heading) {
        assert.ok(text.includes('<!-- END Agentflow -->\n\n' + body))
        assert.ok(!text.includes('## Agentflow'))
      }
      if (prefix.includes('\r')) assert.doesNotMatch(text, /(?<!\r)\n/)
      assert.equal(text.split('noag:').length, 2)
      assert.ok(text.indexOf('noag:') < text.indexOf('load and follow agentflow'))
      initialize({cwd:root})
      assert.equal(fs.readFileSync(file,'utf8'), text)
    }
    assert.equal(C.git(root,['rev-parse','HEAD']),head)
  }
})
