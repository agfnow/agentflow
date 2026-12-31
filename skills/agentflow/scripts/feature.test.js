'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')
const crypto = require('node:crypto')
const C = require('./feature-common')
const F = require('./feature')
function fixture(t, { locale = 'en-us', agDir = '.agentflow' } = {}) {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'agentflow feature ')))
  C.git(root, ['init', '-b', 'main']); C.git(root, ['config', 'user.name', 'Feature test']); C.git(root, ['config', 'user.email', 'feature@example.invalid'])
  fs.mkdirSync(path.join(root, agDir), { recursive: true })
  fs.writeFileSync(path.join(root, agDir, 'ag.json'), JSON.stringify({ 'schema-version': require('../assets/.agentflow/ag.json')['schema-version'], switches: { 'ag-dir': agDir, 'save-evidence': 'off', 'saving-mode': 'off', 'use-lang': locale } }))
  for (const name of ['root.devlog.md', 'root.archive.md', '.root.devlog.md.owner']) fs.writeFileSync(path.join(root, agDir, name), `private root ${name}\n`)
  fs.writeFileSync(path.join(root, 'product.txt'), 'committed\n')
  C.git(root, ['add', '.']); C.git(root, ['commit', '-m', 'baseline'])
  t.after(() => { const { spawnSync } = require('node:child_process'); const r = spawnSync(process.platform === 'darwin' ? '/usr/bin/trash' : 'trash', [root]); if (r.status !== 0) console.error(`Retained fixture: ${root}`) })
  return root
}
const roots = (root, agDir = '.agentflow') => ['root.devlog.md', 'root.archive.md', '.root.devlog.md.owner'].map(n => fs.readFileSync(path.join(root, agDir, n)))
test('create from committed main preserves private root records, owner staging and repeated notebook bytes', async t => {
  const root = fixture(t), before = roots(root)
  fs.writeFileSync(path.join(root, 'product.txt'), 'uncommitted main\n'); C.git(root, ['add', 'product.txt'])
  const index = C.git(root, ['ls-files', '--stage'])
  const r = await F.create('demo', { cwd: root })
  assert.equal(fs.readFileSync(path.join(r.destination, 'product.txt'), 'utf8'), 'committed\n')
  const notebook = path.join(r.destination, '.agentflow/features/demo/demo.devlog.md'), saved = fs.readFileSync(notebook)
  await F.create('demo', { cwd: root })
  assert.deepEqual(fs.readFileSync(notebook), saved); assert.deepEqual(roots(root), before)
  assert.equal(C.git(root, ['ls-files', '--stage']), index)
  assert.match(saved.toString(), /# → Reply \/ A-001/)
})
test('custom ag-dir and zh-TW notebook labels; editor failure preserves successful destination', async t => {
  const root = fixture(t, { agDir: 'custom records', locale: 'zh-TW' })
  const priorPath = process.env.PATH
  let r
  try {
    if (process.platform === 'darwin') process.env.PATH = '/usr/bin:/bin'
    r = await F.create('tw', { cwd: root, open: process.platform === 'darwin' })
  } finally { process.env.PATH = priorPath }
  if (process.platform === 'darwin') assert.match(r.message, /編輯器未開啟.*功能準備已成功/)
  const book = fs.readFileSync(path.join(r.destination, 'custom records/features/tw/tw.devlog.md'), 'utf8')
  assert.match(r.message, /功能已就緒/); assert.match(r.message, /筆記本/); assert.match(book, /工作目錄:/); assert.match(book, /# → 回覆 \/ A-001/); assert.doesNotMatch(book, /^Checkout:/m)
})
test('--open uses literal configured executables and the vscode default; failures retain preparation', { skip: process.platform === 'win32' }, async t => {
  const root = fixture(t), file = path.join(root, '.agentflow/ag.json')
  const config = JSON.parse(fs.readFileSync(file)), capture = path.join(root, 'editor-args.json')
  const editor = path.join(root, 'editor space ; $(touch forbidden)')
  fs.writeFileSync(editor, `#!${process.execPath}\nrequire('node:fs').writeFileSync(${JSON.stringify(capture)}, JSON.stringify(process.argv.slice(2)))\n`, { mode: 0o700 })
  config['default-editor'] = editor
  fs.writeFileSync(file, JSON.stringify(config))
  C.git(root, ['add', '--', '.agentflow/ag.json']); C.git(root, ['commit', '-m', 'custom editor'])
  const result = await F.create('editor', { cwd: root, open: true })
  assert.deepEqual(JSON.parse(fs.readFileSync(capture)), [path.join(result.destination, '.agentflow/features/editor/editor.devlog.md')])
  assert.equal(fs.existsSync(path.join(result.destination, 'forbidden')), false)
  assert.doesNotMatch(result.message, /did not open/)
  const bin = path.join(root, 'bin'); fs.mkdirSync(bin)
  fs.copyFileSync(editor, path.join(bin, 'code')); fs.chmodSync(path.join(bin, 'code'), 0o700)
  const before = process.env.PATH
  try {
    process.env.PATH = bin + path.delimiter + before
    for (const value of [undefined, 'vscode']) {
      if (value === undefined) delete config['default-editor']; else config['default-editor'] = value
      fs.writeFileSync(file, JSON.stringify(config))
      C.git(root, ['add', '--', '.agentflow/ag.json']); C.git(root, ['commit', '--allow-empty', '-m', 'default editor'])
      const r = await F.create(value ? 'explicit' : 'omitted', { cwd: root, open: true })
      assert.deepEqual(JSON.parse(fs.readFileSync(capture)), [path.join(r.destination, `.agentflow/features/${value ? 'explicit' : 'omitted'}/${value ? 'explicit' : 'omitted'}.devlog.md`)])
    }
  } finally { process.env.PATH = before }
  fs.writeFileSync(editor, `#!${process.execPath}\nprocess.exit(7)\n`)
  config['default-editor'] = editor; fs.writeFileSync(file, JSON.stringify(config))
  C.git(root, ['add', '--', '.agentflow/ag.json']); C.git(root, ['commit', '-m', 'failing editor'])
  const failed = await F.create('nonzero', { cwd: root, open: true })
  assert.match(failed.message, /Editor did not open \(7\); feature preparation succeeded/)
  assert.ok(fs.existsSync(failed.destination))
})
test('invalid editor configuration stops before feature creation', async t => {
  const root = fixture(t), file = path.join(root, '.agentflow/ag.json'), config = JSON.parse(fs.readFileSync(file))
  for (const value of ['', '   ', null, 42, ['vim'], 'bad\neditor']) {
    config['default-editor'] = value; fs.writeFileSync(file, JSON.stringify(config))
    await assert.rejects(F.create('invalid-editor', { cwd: root, open: true }), /Invalid default-editor/)
    assert.equal(fs.existsSync(path.join(root, '.wts/ft-invalid-editor')), false)
    assert.equal(C.git(root, ['show-ref', '--verify', 'refs/heads/feature/invalid-editor'], { allowFailure: true }).status, 128)
  }
})
test('foreign claim, retirement and branch/path collisions preserve feature records', async t => {
  const root = fixture(t)
  await F.create('busy', { cwd: root })
  const c = C.context(root, 'busy'), before = fs.readFileSync(c.notebook)
  const marker = path.join(path.dirname(c.notebook), '.busy.devlog.md.owner')
  fs.writeFileSync(marker, JSON.stringify({ session: crypto.randomUUID(), ask: 'A-002', claimed_at: '2000-01-01' }))
  await assert.rejects(F.create('busy', { cwd: root }), /claim/)
  assert.deepEqual(fs.readFileSync(c.notebook), before)
  C.git(root, ['branch', 'feature/collision'])
  await assert.rejects(F.create('collision', { cwd: root }), /collision/)
  await F.create('retired', { cwd: root })
  const retired = C.context(root, 'retired')
  fs.writeFileSync(retired.notebook, fs.readFileSync(retired.notebook, 'utf8').replace('Stream: open', 'Stream: merged'))
  await assert.rejects(F.create('retired', { cwd: root }), /retired/)
})
test('exact interrupted worktree resumes absent notebook; missing historical record refuses recreation', async t => {
  const root = fixture(t)
  C.git(root, ['worktree', 'add', '-b', 'feature/interrupted', path.join(root, '.wts/ft-interrupted'), 'HEAD'])
  await F.create('interrupted', { cwd: root })
  const c = C.context(root, 'interrupted')
  C.git(c.target, ['add', c.relativeNotebook]); C.git(c.target, ['commit', '-m', 'feature preparation'])
  fs.renameSync(c.notebook,c.notebook+'.retained')
  await assert.rejects(F.create('interrupted', { cwd: root }), /historical/)
})
test('configuration refuses ambiguity, unsafe routing and unrelated looper validation is absent', async t => {
  const root = fixture(t), file = path.join(root, '.agentflow/ag.json'), config = JSON.parse(fs.readFileSync(file))
  config.looper = { routing: 'invalid unrelated value' }; fs.writeFileSync(file, JSON.stringify(config))
  await F.create('valid', { cwd: root })
  fs.writeFileSync(path.join(root, 'ag.json'), JSON.stringify(config))
  await assert.rejects(F.create('ambiguous', { cwd: root }), /could not safely determine the project configuration/)
  assert.equal(C.git(root, ['rev-parse', '--verify', 'feature/ambiguous'], { allowFailure: true }).status, 128)
})
test('feature and Looper share project configuration discovery', t => {
  const root = fixture(t), L = require('./config')
  const canonical = path.join(root, '.agentflow/ag.json')
  const original = fs.readFileSync(canonical, 'utf8')
  const example = path.join(root, 'examples/demo/ag.json')
  const possible = path.join(root, 'records/ag.json')
  const readers = [() => C.discover(root).file, () => L.discover(root, {looper:true}).file]
  fs.mkdirSync(path.dirname(example), { recursive: true })
  fs.writeFileSync(example, '{')
  for (const read of readers) assert.equal(read(), canonical)
  const config = JSON.parse(original)
  delete config.switches['ag-dir']
  fs.writeFileSync(canonical, JSON.stringify(config))
  for (const read of readers) assert.equal(read(), canonical)
  fs.mkdirSync(path.dirname(possible))
  fs.writeFileSync(possible, '{')
  for (const read of readers) assert.throws(read, /records.*ag\.json/)
  config.switches['ag-dir'] = 'records'
  fs.writeFileSync(possible, JSON.stringify(config))
  for (const read of readers) assert.throws(read, /Configuration collision/)
  fs.renameSync(possible, path.join(root, 'other.json'))
  config.switches['ag-dir'] = null
  fs.writeFileSync(canonical, JSON.stringify(config))
  for (const read of readers) assert.throws(read, /switches\.ag-dir/)
  fs.writeFileSync(canonical, original)
  fs.symlinkSync(canonical, possible)
  for (const read of readers) assert.throws(read, /Symlink path refused/)
  fs.renameSync(possible, path.join(root, 'saved-link'))
  fs.renameSync(canonical, path.join(root, 'saved-config'))
  fs.renameSync(example, path.join(root, 'saved-example'))
  fs.writeFileSync(possible, '{}')
  for (const read of [...readers, () => C.discover(root, { allowAbsent: true })]) {
    assert.throws(read, /records.*ag\.json/)
  }
})
test('changed source and foreign ownership refuse mutation', t => {
  const root = fixture(t), file = path.join(root, 'result.txt')
  fs.writeFileSync(file, 'owner edit')
  assert.throws(() => C.writeChanged(file, 'stale', 'replacement'), /Source changed/)
  assert.equal(fs.readFileSync(file, 'utf8'), 'owner edit')
})
test('a concurrent restore can free a Trash name before our checkout arrives', t => {
  const root = fixture(t), trash = path.join(root,'trash'), checkout = path.join(root,'ft-demo')
  fs.mkdirSync(trash); fs.mkdirSync(checkout)
  const target = path.join(trash,'ft-demo'), id = fs.statSync(checkout)
  fs.mkdirSync(target)
  const before = new Set(fs.readdirSync(trash))
  assert.deepEqual(C.trashMatches(trash,before,id,checkout),[])
  fs.renameSync(target,path.join(root,'other'))
  fs.renameSync(checkout,target)
  assert.deepEqual(C.trashMatches(trash,before,id,checkout),[target])
})
test('native macOS drop refuses dirty and ignored data, --abandon moves byte-identical checkout to Trash', { skip: process.platform === 'win32' }, async t => {
  const root = fixture(t), original = roots(root)
  await F.create('remove', { cwd: root }); const c = C.context(root, 'remove')
  C.git(c.target, ['add', c.relativeNotebook]); C.git(c.target, ['commit', '-m', 'preparation'])
  C.git(root, ['merge', '--ff-only', c.branch])
  fs.writeFileSync(path.join(c.target, '.gitignore'), 'ignored.bin\n')
  fs.writeFileSync(path.join(c.target, 'ignored.bin'), 'recover exactly\0bytes')
  await assert.rejects(F.drop('remove', { cwd: root }), /data/)
  const r = await F.drop('remove', { cwd: c.target, abandon: true })
  assert.match(r.message, /^Removed [^\n]+\n\nUnregistered worktree[^\n]+\n\nRecoverable checkout:/)
  const recovered = r.message.split('Recoverable checkout: ')[1]
  assert.equal(fs.readFileSync(path.join(recovered, 'ignored.bin'), 'utf8'), 'recover exactly\0bytes')
  assert.equal(C.exists(c.target), false)
  assert.equal(C.git(root, ['show-ref', '--verify', `refs/heads/${c.branch}`], { allowFailure: true }).status, 128)
  assert.deepEqual(roots(root), original)
  // Exercise recovery without creating a live checkout or altering its Trash copy.
  const restored = path.join(root, 'restored-inspection')
  fs.renameSync(recovered, restored)
  assert.equal(fs.readFileSync(path.join(restored, 'ignored.bin'), 'utf8'), 'recover exactly\0bytes')
})
test('native clean merged drop marks only the target, completes repeats, and retains unrelated files', { skip: process.platform === 'win32' }, async t => {
  const root = fixture(t)
  await F.create('clean', { cwd: root }); const c = C.context(root, 'clean')
  C.git(c.target, ['add', c.relativeNotebook]); C.git(c.target, ['commit', '-m', 'preparation'])
  C.git(root, ['merge', '--ff-only', c.branch])
  const result = await F.drop('clean', { cwd: root })
  const recovered = result.message.split('Recoverable checkout: ')[1]
  const retired = fs.readFileSync(path.join(recovered, c.relativeNotebook), 'utf8')
  assert.match(retired, /Stream: dropped/); assert.match(retired, /Session: retired/)
  assert.match((await F.drop('clean', { cwd: root })).message, /already absent/)
  assert.equal(fs.readFileSync(path.join(root, 'product.txt'), 'utf8'), 'committed\n')
})
test('native renewed drop finishes missing checkout registration and refuses branch reused elsewhere', { skip: process.platform === 'win32' }, async t => {
  const root = fixture(t)
  await F.create('partial', { cwd: root }); const c = C.context(root, 'partial')
  fs.renameSync(c.target,c.target+'-retained')
  const result = await F.drop('partial', { cwd: root, abandon: true })
  assert.match(result.message, /already absent/)
  C.git(root, ['branch', 'feature/reused'])
  C.git(root, ['worktree', 'add', path.join(root, 'foreign-checkout'), 'feature/reused'])
  await assert.rejects(F.drop('reused', { cwd: root, abandon: true }), /reused|main checkout/)
  assert.equal(C.git(root, ['rev-parse', '--verify', 'feature/reused'], { allowFailure: true }).status, 0)
})
test('ignored-only data, locks and symlink target block cleanup/creation', async t => {
  const root = fixture(t)
  await F.create('ignored', { cwd: root }); const c = C.context(root, 'ignored')
  fs.writeFileSync(path.join(c.target, '.gitignore'), 'ignored.bin\n')
  C.git(c.target, ['add', '.gitignore', c.relativeNotebook]); C.git(c.target, ['commit', '-m', 'prepared'])
  C.git(root, ['merge', '--ff-only', c.branch])
  fs.writeFileSync(path.join(c.target, 'ignored.bin'), 'owner data')
  if (process.platform !== 'win32') await assert.rejects(F.drop('ignored', { cwd: root }), /ignored data/)
  C.git(root, ['worktree', 'lock', c.target])
  await assert.rejects(F.drop('ignored', { cwd: root, abandon: true }), /locked/)
  fs.symlinkSync(c.target, path.join(root, '.wts/ft-link'))
  await assert.rejects(F.create('link', { cwd: root }), /Symlink/)
})
test('unborn creation bootstraps one empty commit and preserves owner staged/untracked inputs', async t => {
  const root = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'agentflow unborn ')))
  t.after(() => require('node:child_process').spawnSync('/usr/bin/trash', [root]))
  C.git(root, ['init', '-b', 'main']); C.git(root, ['config', 'user.name', 'Feature test']); C.git(root, ['config', 'user.email', 'feature@example.invalid'])
  fs.mkdirSync(path.join(root, '.agentflow'))
  fs.writeFileSync(path.join(root, '.agentflow/ag.json'), JSON.stringify({ 'schema-version': require('../assets/.agentflow/ag.json')['schema-version'], switches: { 'save-evidence': 'off', 'saving-mode': 'off' } }))
  fs.writeFileSync(path.join(root, 'owner.txt'), 'staged owner work\n'); C.git(root, ['add', 'owner.txt'])
  const staged = C.git(root, ['ls-files', '--stage'])
  const result = await F.create('initial', { cwd: root })
  assert.equal(C.git(root, ['ls-tree', '-r', '--name-only', 'HEAD']), '')
  assert.equal(C.git(root, ['rev-list', '--count', 'HEAD']), '1')
  assert.equal(C.git(root, ['log', '-1', '--format=%s']), 'chore: initialize repository')
  assert.equal(C.git(root, ['ls-files', '--stage']), staged)
  assert.equal(fs.readFileSync(path.join(root, 'owner.txt'), 'utf8'), 'staged owner work\n')
  assert.equal(C.exists(path.join(result.destination, 'owner.txt')), false)
  assert.equal(C.exists(path.join(result.destination, '.agentflow/ag.json')), true)
  await F.create('initial', { cwd: root })
  assert.equal(C.git(root, ['rev-list', '--count', 'HEAD']), '1')
})

test('unsupported locale refuses before feature records or Git mutation', async t => {
  const root = fixture(t, { locale: 'fr-FR' }), before = C.git(root, ['rev-parse', 'HEAD'])
  await assert.rejects(F.create('unsupported', { cwd: root }), /Unsupported record locale.*host/)
  assert.equal(C.exists(path.join(root, '.wts/ft-unsupported')), false)
  assert.equal(C.git(root, ['rev-parse', 'HEAD']), before)
})

test('captured exact feature identity rejects a moved branch before retirement', async t => {
  const root = fixture(t)
  await F.create('identity', { cwd: root })
  const c = C.context(root, 'identity')
  fs.writeFileSync(path.join(c.target, 'product.txt'), 'new feature tip\n')
  C.git(c.target, ['add', 'product.txt']); C.git(c.target, ['commit', '-m', 'changed feature tip'])
  assert.throws(() => C.assertIdentity(c), /Feature tip changed/)
  assert.equal(C.exists(c.target), true)
})
test('inherited notebook/evidence ignore rules stop before feature record creation', async t => {
  const root = fixture(t)
  fs.writeFileSync(path.join(root, '.gitignore'), '.agentflow/features/\n.agentflow/artifacts/\n')
  C.git(root, ['add', '.gitignore']); C.git(root, ['commit', '-m', 'owner ignore routing'])
  await assert.rejects(F.create('hidden', { cwd: root }), /Inherited ignore rules hide feature records/)
  const target = path.join(root, '.wts/ft-hidden')
  assert.equal(C.exists(target), true)
  assert.equal(C.exists(path.join(target, '.agentflow/features/hidden/hidden.devlog.md')), false)
  assert.equal(C.exists(path.join(target, '.agentflow/features/hidden/.hidden.devlog.md.owner')), false)
})
test('recognized exact A-001 preparation appends only missing Reply and next Ask; occupied tail stops', async t => {
  const root = fixture(t)
  await F.create('resume', { cwd: root })
  const c = C.context(root, 'resume')
  const full = fs.readFileSync(c.notebook, 'utf8'), partial = full.slice(0, full.indexOf('# → Reply / A-001'))
  fs.writeFileSync(c.notebook, partial)
  await F.create('resume', { cwd: root })
  const resumed = fs.readFileSync(c.notebook, 'utf8')
  assert.equal(resumed.slice(0, partial.length), partial)
  assert.equal((resumed.match(/# → Reply \/ A-001/g) || []).length, 1)
  assert.equal((resumed.match(/\+ new-feature resume/g) || []).length, 1)
  assert.match(resumed, /# → Ask \/ A-002/)
  await F.create('resume', { cwd: root })
  assert.equal(fs.readFileSync(c.notebook, 'utf8'), resumed)
  await F.create('occupied', { cwd: root })
  const other = C.context(root, 'occupied'), source = fs.readFileSync(other.notebook, 'utf8')
  const occupied = source.slice(0, source.indexOf('# → Reply / A-001')) + '\nOwner implementation request that must not be buried.\n'
  fs.writeFileSync(other.notebook, occupied)
  await assert.rejects(F.create('occupied', { cwd: root }), /host reconciliation/)
  assert.equal(fs.readFileSync(other.notebook, 'utf8'), occupied)
})
test('invalid recognized switches stop before branch/worktree mutation', async t => {
  const root = fixture(t), configPath = path.join(root, '.agentflow/ag.json')
  for (const [key, value] of [['save-evidence', undefined], ['save-evidence', 'invalid'], ['save-evidence', true], ['auto-commit', 'invalid'], ['pretty-print', true], ['auto-format', 'off'], ['gate-tracker', true], ['plan-mode', 'always'], ['plan-order', 'unrecognized'], ['review-order', 'external-first']]) {
    const config = { 'schema-version': require('../assets/.agentflow/ag.json')['schema-version'], switches: { 'save-evidence': 'off', 'saving-mode': 'off', [key]: value } }
    fs.writeFileSync(configPath, JSON.stringify(config))
    const before = fs.readFileSync(configPath)
    await assert.rejects(F.create('invalid', { cwd: root }), value === undefined ? /migration requires host/ : new RegExp(key))
    assert.deepEqual(fs.readFileSync(configPath), before)
    assert.equal(C.exists(path.join(root, '.wts/ft-invalid')), false)
    assert.notEqual(C.git(root, ['rev-parse', '--verify', 'feature/invalid'], { allowFailure: true }).status, 0)
  }
})

test('saved terminal continuation quotes literal shell metacharacters without executing them', { skip: process.platform === 'win32' }, async t => {
  const root = fixture(t), unusual = path.join(root, "literal $(touch sentinel) `touch sentinel-two` ' quoted")
  fs.mkdirSync(unusual)
  C.git(unusual, ['init', '-b', 'main']); C.git(unusual, ['config', 'user.name', 'Feature test']); C.git(unusual, ['config', 'user.email', 'feature@example.invalid'])
  fs.mkdirSync(path.join(unusual, '.agentflow'))
  fs.writeFileSync(path.join(unusual, '.agentflow/ag.json'), JSON.stringify({ 'schema-version': require('../assets/.agentflow/ag.json')['schema-version'], switches: { 'save-evidence': 'off', 'saving-mode': 'off' } }))
  C.git(unusual, ['add', '.']); C.git(unusual, ['commit', '-m', 'configured'])
  const result = await F.create('quoted', { cwd: unusual })
  const command = result.continuation.slice('Continue: '.length)
  assert.match(command, /^cd -- '/)
  const child = require('node:child_process').spawnSync('/bin/bash', ['-c', command + '\npwd -P'], { cwd: unusual, encoding: 'utf8' })
  assert.equal(child.status, 0, child.stderr)
  assert.equal(child.stdout.trim(), result.destination)
  assert.equal(C.exists(path.join(unusual, 'sentinel')), false)
  assert.equal(C.exists(path.join(unusual, 'sentinel-two')), false)
  const saved = fs.readFileSync(path.join(result.destination, '.agentflow/features/quoted/quoted.devlog.md'), 'utf8')
  assert.ok(saved.includes(command))
})

test('claims rebind only their UUID and canonical discovery rejects nonregular files without pruning arbitrary containers', async t => {
  const root = fixture(t), file = path.join(root, '.agentflow', 'claim-test.md')
  const owner = C.claim(file, 'A-001')
  owner.rebind('A-002')
  const identity = JSON.parse(fs.readFileSync(owner.path, 'utf8'))
  assert.equal(identity.session, owner.token); assert.equal(identity.ask, 'A-002')
  fs.writeFileSync(owner.path, 'foreign')
  assert.throws(() => owner.rebind('A-003'), /Foreign or changed claim/)
  assert.equal(fs.readFileSync(owner.path, 'utf8'), 'foreign')
  fs.mkdirSync(path.join(root, 'invalid', 'ag.json'), { recursive: true })
  await assert.rejects(F.create('blocked', { cwd: root }), /Nonregular configuration/)
})

test('primary main remains exact with unrelated registered worktrees', async t => {
  const root = fixture(t)
  const unrelated = path.join(root, 'unrelated-checkout')
  C.git(root, ['worktree', 'add', '-b', 'maintenance', unrelated, 'HEAD'])
  const result = await F.create('multi', { cwd: root })
  assert.equal(result.destination, path.join(root, '.wts/ft-multi'))
  assert.equal(C.context(root, 'multi').main, root)
  await assert.rejects(F.create('elsewhere', { cwd: unrelated }), /Run agf new-feature/)
})
test('live canonical config excluded from committed code is preserved in feature-local config', async t => {
  const root = fixture(t)
  C.git(root, ['rm', '.agentflow/ag.json']); C.git(root, ['commit', '-m', 'config managed outside committed code'])
  const settings = { 'ag-dir': 'live records', 'save-evidence': 'off', 'saving-mode': 'off', 'auto-commit': 'off', 'auto-push': 'off', 'use-lang': 'zh-TW' }
  const value = { 'schema-version': require('../assets/.agentflow/ag.json')['schema-version'], switches: settings, 'owner-metadata': { preserve: 'exact semantic value' } }
  fs.mkdirSync(path.join(root, 'live records'))
  const source = JSON.stringify(value, null, 2) + '\n'
  fs.writeFileSync(path.join(root, 'live records/ag.json'), source)
  const result = await F.create('live', { cwd: root })
  const config = C.discover(result.destination)
  for (const [key, expected] of Object.entries(settings)) assert.equal(config.settings[key], expected)
  assert.deepEqual(config.value['owner-metadata'], value['owner-metadata'])
  const stem = path.basename(root).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32).replace(/-$/, '')
  assert.equal(config.settings['notebook-name'], `${stem}.devlog.md`)
  assert.equal(fs.readFileSync(path.join(root, 'live records/ag.json'), 'utf8'), source)
  assert.match(fs.readFileSync(path.join(result.destination, 'live records/features/live/live.devlog.md'), 'utf8'), /# → 回覆/)
})
test('unavailable macOS Trash leaves active bytes and clean default drop retry viable', { skip: process.platform !== 'darwin' }, async t => {
  const root = fixture(t)
  await F.create('preflight', { cwd: root }); const c = C.context(root, 'preflight')
  C.git(c.target, ['add', c.relativeNotebook]); C.git(c.target, ['commit', '-m', 'preparation'])
  C.git(root, ['merge', '--ff-only', c.branch])
  const before = fs.readFileSync(c.notebook), access = fs.accessSync
  t.mock.method(fs, 'accessSync', (file, mode) => {
    if (file === path.join(os.homedir(), '.Trash')) throw Object.assign(Error('Trash unavailable'), { code: 'EACCES' })
    return access(file, mode)
  })
  await assert.rejects(F.drop('preflight', { cwd: root }), /Trash unavailable/)
  assert.deepEqual(fs.readFileSync(c.notebook), before)
  assert.equal(C.exists(path.join(path.dirname(c.notebook), '.preflight.devlog.md.owner')), false)
  t.mock.restoreAll()
  assert.match((await F.drop('preflight', { cwd: root })).message, /Recoverable checkout/)
})
test('Linux retains unique history and files, restores after interrupted move', async t => {
  if(process.platform!=='linux')return
  const root=fixture(t)
  await F.create('linux',{cwd:root})
  const c=C.context(root,'linux')
  fs.writeFileSync(path.join(c.target,'proof'),'unique')
  C.git(c.target,['add','proof'])
  C.git(c.target,['commit','-m','unique'])
  const tip=C.git(c.target,['rev-parse','HEAD'])
  const move=fs.renameSync
  try {
    fs.renameSync=(a,b)=>{if(a===c.target)throw Error('EXDEV');return move(a,b)}
    await assert.rejects(F.drop('linux',{cwd:root,abandon:true}),/EXDEV/)
    assert.equal(C.git(c.target,['rev-parse','HEAD']),tip)
  } finally {fs.renameSync=move}
  const result=await F.drop('linux',{cwd:root,abandon:true})
  const folder=path.dirname(result.message.split('Recoverable checkout: ')[1])
  const meta=JSON.parse(fs.readFileSync(path.join(folder,'restore.json')))
  C.git(root,['worktree','add','--detach',path.join(root,'restore'),meta.ref])
  assert.equal(C.git(path.join(root,'restore'),['rev-parse','HEAD']),tip)
  assert.equal(fs.readFileSync(path.join(root,'restore/proof'),'utf8'),'unique')
})

test('default drop of a retained CLI merge gives a valid cleanup continuation after main advances', async t => {
  const root = fixture(t)
  await F.create('retained', { cwd: root })
  await require('./feature-merge').merge('retained', { cwd: root, checks: [[process.execPath, '-e', 'process.exit(0)']] })
  C.git(root, ['commit', '--allow-empty', '-m', 'owner advanced main'])
  const c = C.context(root, 'retained', 'drop-feature'), before = fs.readFileSync(c.notebook)
  await assert.rejects(F.drop('retained', { cwd: root }), /agf merge-feature retained --cleanup/)
  assert.deepEqual(fs.readFileSync(c.notebook), before)
  assert.ok(fs.existsSync(c.target))
})

test('clean default drop preserves main private config while allowing its duplicate feature setup copy', async t => {
  const root = fixture(t)
  const config = path.join(root, '.agentflow/ag.json'), raw = fs.readFileSync(config)
  C.git(root, ['rm', '--cached', '--', '.agentflow/ag.json']); C.git(root, ['commit', '-m', 'keep configuration private'])
  C.git(root, ['add', '--', '.agentflow/ag.json'])
  const index = C.git(root, ['ls-files', '--stage', '-z'])
  await F.create('private-clean', { cwd: root })
  const c = C.context(root, 'private-clean')
  C.git(c.target, ['add', '--', c.relativeNotebook]); C.git(c.target, ['commit', '-m', 'prepared record only'])
  C.git(root, ['merge', '--ff-only', c.branch])
  const cfgIndex = C.git(root, ['ls-files', '--stage', '--', '.agentflow/ag.json'])
  await F.drop('private-clean', { cwd: root })
  assert.deepEqual(fs.readFileSync(config), raw)
  assert.equal(C.git(root, ['ls-files', '--stage', '--', '.agentflow/ag.json']), cfgIndex)
  assert.equal(fs.existsSync(c.target), false)
  assert.ok(index.includes('.agentflow/ag.json'))
})

test('custom config paths produce literal owner-marker ignore rules', async t => {
  const root = fixture(t, { agDir: 'records[private]' })
  const result = await F.create('literal', { cwd: root })
  const c = C.context(root, 'literal'), owner = C.claim(c.notebook, 'A-002')
  try {
    assert.equal(C.git(c.target, ['check-ignore', '-q', '--', path.relative(c.target, owner.path)], { allowFailure: true }).status, 0)
    const neighbor = path.join(c.target, 'recordsp/features/literal/.literal.devlog.md.owner')
    fs.mkdirSync(path.dirname(neighbor), { recursive: true }); fs.writeFileSync(neighbor, 'unrelated owner bytes')
    assert.equal(C.git(c.target, ['check-ignore', '-q', '--', path.relative(c.target, neighbor)], { allowFailure: true }).status, 1)
  } finally { owner.release() }
  assert.equal(result.destination, c.target)
})

test('retained local or committed feature artifacts reserve names before Git creation', async t => {
  for (const committed of [false, true]) {
    const root = fixture(t, { agDir: 'custom records' }), relative = 'custom records/features/reused/artifacts/A-002/design.md'
    fs.mkdirSync(path.dirname(path.join(root, relative)), { recursive: true })
    fs.writeFileSync(path.join(root, relative), 'historical design\n')
    if (committed) {
      C.git(root, ['add', '--', relative]); C.git(root, ['commit', '-m', 'retained artifact'])
      fs.renameSync(path.join(root, 'custom records/features/reused'), path.join(root, 'retained-feature-history'))
      assert.equal(fs.existsSync(path.join(root, relative)), false)
    }
    const index = C.git(root, ['ls-files', '--stage']), head = C.git(root, ['rev-parse', 'HEAD'])
    await assert.rejects(F.create('reused', { cwd: root }), committed ? /Historical feature records exist in committed main:.*features\/reused; choose a fresh name/ : /Retained feature records reserve this name/)
    assert.equal(fs.existsSync(path.join(root, '.wts/ft-reused')), false)
    assert.equal(C.git(root, ['show-ref', '--verify', 'refs/heads/feature/reused'], { allowFailure: true }).status, 128)
    assert.equal(C.git(root, ['ls-files', '--stage']), index)
    assert.equal(C.git(root, ['rev-parse', 'HEAD']), head)
    assert.equal(committed ? C.git(root, ['show', `HEAD:${relative}`]) : fs.readFileSync(path.join(root, relative), 'utf8').trim(), 'historical design')
  }
})
test('feature artifact ignore preflight uses feature namespace rather than main artifacts', async t => {
  for (const ignored of ['.agentflow/features/hidden/artifacts/', '.agentflow/artifacts/']) {
    const root = fixture(t)
    fs.writeFileSync(path.join(root, '.gitignore'), ignored + '\n')
    C.git(root, ['add', '.gitignore']); C.git(root, ['commit', '-m', 'artifact ignores'])
    if (ignored.includes('/features/')) {
      await assert.rejects(F.create('hidden', { cwd: root }), /Inherited ignore rules hide feature records/)
      assert.equal(fs.existsSync(path.join(root, '.wts/ft-hidden/.agentflow/features/hidden/hidden.devlog.md')), false)
    } else {
      const r = await F.create('visible', { cwd: root })
      assert.ok(fs.existsSync(path.join(r.destination, '.agentflow/features/visible/visible.devlog.md')))
    }
  }
})

test('Traditional Chinese feature creation and drop accept a localized heading with missing lifecycle fields', { skip: process.platform === 'win32' }, async t => {
  const root = fixture(t, { locale: 'zh-tw' })
  await F.create('localized', { cwd: root })
  const c = C.context(root, 'localized')
  const original = fs.readFileSync(c.notebook, 'utf8')
  assert.match(original, /^# 狀態\r?\n/)
  const edited = original.replaceAll(/^(?:功能|清理|工作階段):[^\n]*\n/gm, '') +
    '\n```text\n功能: example\n工作階段: example\n清理: example\n```\n'
  const history = edited.slice(edited.indexOf('\n---\n'))
  fs.writeFileSync(c.notebook, edited)
  const result = await F.drop('localized', { cwd: root, abandon: true })
  const recovered = result.message.split('可復原的工作目錄：')[1]
  const retired = fs.readFileSync(path.join(recovered, c.relativeNotebook), 'utf8')
  const separator = retired.indexOf('\n---\n')
  assert.match(retired.slice(0, separator), /^功能: dropped$/m)
  assert.match(retired.slice(0, separator), /^工作階段: retired$/m)
  assert.match(retired.slice(0, separator), /^清理: pending$/m)
  assert.equal(retired.slice(separator), history)
})
