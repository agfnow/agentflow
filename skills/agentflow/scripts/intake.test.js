'use strict'
const test = require('node:test')
const assert = require('node:assert/strict')
const { inspectIntake } = require('./rounds')
const source = body => '# → 提問 / A-032\n\n+ godev\n\n# → 回覆 / A-032\n\n* _2026-12-17 14:15:30 +0800_\n\n1. text\n\n' + body + '\n\n## 問題（批次）\n\n- 無。\n\n---\n\n# → 提問 / A-033\n'
const note = '\t +jx: 保留。'
test('whole reply before empty Questions and Ask, with duplicate notes', () => {
  for (const newline of ['\n', '\r\n']) {
    const text = source([note, '', '2. more', '', note].join('\n')).replaceAll('\n', newline)
    const result = inspectIntake(() => text)
    assert.equal(result.clear, false)
    assert.deepEqual(result.notes.map(n => [n.ask,n.line,n.text]), [['A-032',11,note],['A-032',15,note]])
    assert.equal(inspectIntake(() => text.replaceAll('+jx:', '✅ +jx:')).clear, true)
  }
})
test('quotes, examples and resolved notes', () => {
  assert.equal(inspectIntake(() => source('> +jx: quote\n~~~js\n+jx: code\n~~~\n✅+jx: done\n1. +jx: excerpt')).clear, true)
})
test('no idle on stale, incomplete or failed reads or occupied Ask', () => {
  let i = 0
  assert.throws(() => inspectIntake(() => source(String(i++))), /changed/)
  assert.throws(() => inspectIntake(() => source('~~~')), /fence/)
  assert.throws(() => inspectIntake(() => {throw Error('read')}), /read/)
  assert.equal(inspectIntake(() => source('ok') + '+ task').clear, false)
})
test('linked prior reply keeps unmatched occurrences', () => {
  const prior = source(note + '\n' + note)
  const next = source('ok').replaceAll('A-033','A-034').replaceAll('A-032','A-033')
    .replace('+ godev', '+ [留言](#-回覆--a-032) +jx: 保留。')
  const text = prior.slice(0, prior.lastIndexOf('# →')) + next
  assert.deepEqual(inspectIntake(() => text).notes.map(n => n.line), [12])
  for (const line of [11,12]) {
    const rows = text.split('\n')
    rows[line - 1] = '✅ ' + note
    assert.deepEqual(inspectIntake(() => rows.join('\n')).notes.map(n => n.line), [23 - line])
  }
  assert.throws(() => inspectIntake(() => text,['A-001']), /linked/)
})
test('startup uses routed notebook, rejects marker and invalid UTF-8', () => {
  const fs = require('node:fs'), path = require('node:path')
  const root = fs.realpathSync(fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'agentflow-intake-')))
  require('./init').initialize({cwd:root, lang:'en-us'})
  const cfg = require('./config').hostSettings(root)
  const read = () => require('./rounds').startupIntake(root)
  assert.equal(read().clear, true)
  fs.writeFileSync(path.join(root,cfg.notebookPath), Buffer.from([255]))
  assert.throws(read, /encoded data/)
  fs.writeFileSync(path.join(root,cfg.markerPath), '{}', {flag:'wx'})
  assert.throws(read, /ownership/)
})

const indexed = (paths, ask = 'A-032') =>
  '# STATUS\n\nAGF-Reports: ' + JSON.stringify({ask, paths}) + '\n\n---\n\n' + source('[ignore](other.md)')

test('report index is per delivery, repeatable and independent of ordinary links', () => {
  for (const newline of ['\n','\r\n']) {
    const paths = ['docs/a b.md','報告.md','docs/a b.md']
    const text = indexed(paths).replaceAll('\n',newline)
    const files = new Map([[paths[0], ['~~~',note,'~~~','> +jx: no','✅ +jx: done',note,note].join(newline)],
      [paths[1], '+xy：另一則']])
    const scan = () => inspectIntake(() => text, [], path => files.get(path))
    const expected = [6,7].map(line => ({ask:'A-032',path:paths[0],line,text:note}))
    expected.push({ask:'A-032',path:paths[1],line:1,text:files.get(paths[1])})
    for (let retry = 0; retry < 2; retry++) assert.deepEqual(scan(), {clear:false,notes:expected})
    files.set(paths[0], '✅'+note)
    assert.deepEqual(scan().notes, expected.slice(-1))
    files.set(paths[1], '✅+xy：另一則')
    assert.equal(scan().clear,true)
    assert.equal(inspectIntake(() => source('AGF-Reports: invalid')).clear,true)
  }
})
test('unsettled report sources cannot yield idle', () => {
  const text = indexed(['r.md'])
  let i = 0
  assert.throws(() => inspectIntake(() => text, [], () => String(i++)), /changed/)
  assert.throws(() => inspectIntake(() => text), /report/i)
  assert.throws(() => inspectIntake(() => text, [], () => '~~~'), /fence/)
  for (const bad of [indexed(['a.md'],'A-031'), indexed('x'), indexed([null]),
    text.replace('AGF-Reports:', 'AGF-Reports: {}\nAGF-Reports:'), text.replace('{"ask"', '{"ask":"A-031","ask"')])
    assert.throws(() => inspectIntake(() => bad, [], () => ''))
})
test('startup reads only safe local Markdown reports and stops on inaccessible files', () => {
  const fs = require('node:fs'), path = require('node:path')
  const root = fs.realpathSync(fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'agentflow-report-')))
  require('./init').initialize({cwd:root, lang:'en-us'})
  const cfg = require('./config').hostSettings(root)
  const scan = name => {
    fs.writeFileSync(path.join(root,cfg.notebookPath), indexed([name]))
    return require('./rounds').startupIntake(root)
  }
  const report = path.join(root,'r.md')
  fs.writeFileSync(report,note)
  assert.deepEqual(scan('r.md'), {clear:false,notes:[{ask:'A-032',path:'r.md',line:1,text:note}]})
  fs.symlinkSync(report,path.join(root,'link.md'))
  fs.mkdirSync(path.join(root,'nested','.git'),{recursive:true})
  fs.writeFileSync(path.join(root,'nested','a.md'),note)
  for (const bad of ['../r.md','./r.md',report,'link.md','nested/a.md','missing.md',cfg.notebookPath,
    'https://example.org/a.md','r.md#frag','JXNOTE.md','.agentflow/ag.json']) assert.throws(() => scan(bad))
  fs.writeFileSync(report,Buffer.from([255]))
  assert.throws(() => scan('r.md'),/encoded data/)
})

test('closeout checks the saved list and the next round replaces it', () => {
  const {reportLine,verifyRound} = require('./rounds')
  const paths = ['one.md','one.md','two.md']
  const line = reportLine('A-032',paths)
  assert.equal(line,'AGF-Reports: {"ask":"A-032","paths":["one.md","two.md"]}')
  assert.equal(reportLine('A-032',[]),'')
  const prior = indexed(['one.md','two.md'])
  assert.ok(verifyRound(prior,'A-032',undefined,paths))
  assert.throws(() => verifyRound(prior,'A-032',undefined,[]),/mismatch/)
  assert.throws(() => verifyRound(source('old'),'A-032',undefined,paths),/mismatch/)
  const next = prior.slice(0,prior.lastIndexOf('# →')) + source('next')
    .replaceAll('A-033','A-034').replaceAll('A-032','A-033')
  assert.throws(() => inspectIntake(() => next,[],()=>''), /index/)
  assert.equal(inspectIntake(() => next.replace(line,'')).clear,true)
  const updated = next.replace(line,reportLine('A-033',['two.md']))
  assert.deepEqual(inspectIntake(() => updated,[],p=>{assert.equal(p,'two.md'); return note}).notes,
    [{ask:'A-033',path:'two.md',line:1,text:note}])
})

test('list fences in reports never hide intervening notes or expose examples', () => {
  const text = indexed(['r.md'])
  for (const bullet of ['- ', '* ', '+ ', '1. ', '12) ', '  - ']) {
    const pad = ' '.repeat(bullet.length)
    for (const fence of ['```','~~~~']) {
      const block = [bullet + fence + 'js', pad + '+jx: example', pad + fence]
      const report = [...block, '', note, '', ...block].join('\n')
      assert.deepEqual(inspectIntake(() => text, [], () => report).notes,
        [{ask:'A-032',path:'r.md',line:5,text:note}])
    }
  }
})

test('list continuation fences respect nested items, blanks and outdents', () => {
  const text = indexed(['r.md'])
  const scan = lines => inspectIntake(() => text, [], () => lines.join('\n')).notes
  for (const start of [['- item'], ['1. outer','   - item']]) {
    const pad = ' '.repeat(start.length === 1 ? 2 : 5)
    for (const extra of ['', '  ', '   ']) {
      const code = [pad + extra + '```js',pad + '+jx: example','']
      assert.deepEqual(scan([...start,...code,'+jx: real','','```js','x','```']),
        [{ask:'A-032',path:'r.md',line:start.length+4,text:'+jx: real'}])
      assert.deepEqual(scan([...start,'',...code,pad + extra + '```']),[])
    }
  }
})
