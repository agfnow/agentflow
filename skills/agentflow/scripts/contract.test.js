'use strict'
const assert = require('node:assert/strict')
const test = require('node:test')
const fs = require('node:fs')
const path = require('node:path')
const {schedule,newer} = require('./update')
const {roundHeadings} = require('./feature-common')
const {formatReport} = require('./format_report')
const release = version => ({tag_name:'agentflow-v'+version,draft:false,assets:[{name:'agentflow-'+version+'.zip'}]})
test('UTC cadence survives empty and failed requests, leap years and malformed stored dates', () => {
  const now = new Date('2028-02-28T23:59Z')
  for (const value of [undefined,null,'2028-02-28','2027-02-28']) {
    const d=schedule(value,now)
    assert.deepEqual(d,{due:true,next:'2028-03-06'})
    for (const data of [[],null]) {
      try { newer(data) } catch (e) { assert.match(e.message,/identity/) }
      assert.equal(schedule(d.next,now).due,false)
    }
  }
  assert.deepEqual(schedule('2028-02-29',now),{due:false})
  for (const bad of ['2027-02-29','2028-13-32','2028-2-1','',false,42])
    assert.deepEqual(schedule(bad,now),{due:false,invalid:true})
})
test('same-product exact tag and package, stable and prerelease precedence', () => {
  assert.doesNotThrow(() => newer([]))
  const rc = release('10.0.0-rc.10')
  const bad=[release('10.0.0-rc.01'),release('10.0.0-rc.1'),{...release('11.0.0'),draft:true},
    {...release('11.0.0'),tag_name:'v11.0.0'},{...release('11.0.0'),assets:[]}]
  assert.equal(newer(bad,'10.0.0-rc.2'),undefined)
  assert.equal(newer([...bad,rc],'10.0.0-rc.2').available,'10.0.0-rc.10')
  assert.equal(newer([rc,release('10.0.0')],'10.0.0-rc.1').available,'10.0.0')
  assert.equal(newer([rc],'10.0.0'),undefined)
  assert.equal(newer([rc],'10.0.0-rc.2').url,'https://github.com/agfnow/agentflow/releases/tag/agentflow-v10.0.0-rc.10')
  assert.equal(newer([{...rc,assets:[{name:'agentflow-10.0.0-rc.9.zip'}]}],'10.0.0-rc.2'),undefined)
})
test('generated multilingual headings ignore fenced and indented lookalikes', () => {
  for (let n=1;n<=200;n++) {
    const label=n%2?'提問':'Ask', id='A-'+String(n).padStart(3,'0')
    const fence=(n%3?'~':'`').repeat(n%6+3)
    const lines=['# → '+label+' / '+id+(n%5?' (凱)':''),fence+'text','# → Ask / A-888',fence.slice(1),'# → Reply / A-889',fence,'    # → Ask / A-999']
    const log=lines.join(n%7?'\n':'\r\n')
    assert.deepEqual(roundHeadings(log).map(h=>h.ask),[id])
    // A missing .id silently drops the Ask when a host serializes its claim.
    const last=roundHeadings(log).at(-1)
    assert.equal(JSON.parse(JSON.stringify({ask:last.id})).ask,id)
    assert.equal(formatReport(formatReport(log)),formatReport(log))
  }
})
test('settings and package defaults',()=>{
  const v=require('../assets/.agentflow/ag.json').switches
  for(const k of ['omit-asker','omit-run','omit-wip','auto-push','auto-commit']) assert.equal(v[k],'on')
  for(const k of ['save-evidence','saving-mode','inline-reply','gate-design','gate-tracker']) assert.equal(v[k],'off')
  assert.equal(v['pretty-print'],undefined)
  const pkg=require('../package.json')
  assert.equal(pkg.name,'@agfnow/agentflow')
  assert.deepEqual(pkg.bin,{agf:'scripts/agf.js'})
  assert.ok(fs.existsSync(path.join(__dirname,'..',pkg.bin.agf)))
  const skill=fs.readFileSync(path.join(__dirname,'../SKILL.md'),'utf8')
  assert.match(skill,/^name: agentflow$/m)
  assert.ok(skill.includes('version: "'+require('../package.json').version+'"'))
})
test('safe projection returns independent settings without unselected catalog data', () => {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'project-')))
  const {hostSettings} = require('./config')
  fs.mkdirSync(path.join(dir,'notes'))
  const file = path.join(dir,'notes/ag.json')
  const keys = ['omit-run','omit-asker','omit-wip','save-evidence']
  for (let i=0; i<16; i++) {
    const switches = { 'ag-dir':'notes','saving-mode':'on','pretty-print':'off' }
    keys.forEach((k,n)=>{switches[k]=(i & (1<<n))?'on':'off'})
    fs.writeFileSync(file, JSON.stringify({switches, 'model-family':{other:{secret:'CANARY'}}}))
    const actual = hostSettings(dir)
    keys.forEach(k=>assert.equal(actual[k],switches[k]))
    assert.equal(actual.agDir,'notes')
    assert.ok(!JSON.stringify(actual).includes('CANARY'))
  }
  for (const bad of ['ag.json','rules.md','backlog.md','sys-invariants.md','test.archive.md','test.owner','../note']) {
    fs.writeFileSync(file,JSON.stringify({switches:{'ag-dir':'notes','notebook-name':bad,'save-evidence':'off','saving-mode':'off'}}))
    assert.throws(()=>hostSettings(dir), /notebook-name/)
  }
})
test('host paths stay in the routed directory even with root notebook and marker decoys', () => {
  const {hostSettings,defaultNotebookName} = require('./config')
  const dir=fs.realpathSync(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'routing-')))
  const area='nested/notes'
  fs.mkdirSync(path.join(dir,area),{recursive:true})
  for (const name of [undefined,'devlog.md','專案 筆記.md']) {
    const base=name ?? defaultNotebookName(dir)
    for (const leaf of [base,'.'+base+'.owner']) fs.writeFileSync(path.join(dir,leaf),'decoy')
    fs.writeFileSync(path.join(dir,area,'ag.json'),JSON.stringify({switches:{
      'ag-dir':area,'notebook-name':name,'saving-mode':'off','save-evidence':'off'
    }}))
    const settings=hostSettings(dir)
    assert.equal(settings.notebookPath,area+'/'+base)
    assert.equal(settings.markerPath,area+'/.'+base+'.owner')
    assert.equal(Object.hasOwn(settings,'notebook'),false)
  }
})
test('silent closeout check refuses duplicate Ask, stale ID, lost capture or occupied tail', () => {
  const {verifyRound}=require('./rounds')
  const capture='+ Preserve the last words.'
  const source='# → Ask / A-011 (A)\n\n'+capture+'\n\n# → Reply / A-011\n\n* _2026-12-12 18:00:00 +0800_\n\n1. Question\n\n   Answer\n\n## Questions\n\n- None.\n\n---\n\n# → Ask / A-012\n'
  assert.equal(verifyRound(source,'A-011',capture),true)
  assert.equal(verifyRound(source.replaceAll('\n','\r\n'),'A-011',capture),true)
  for (const bad of [source+'entered', '# → Ask / A-011\n'+source, source.replace('last words','last'),
    source.replace('A-012','A-013'),source.replace('Reply','Ask'),source.replace('## Questions','no heading')])
    assert.throws(()=>verifyRound(bad,'A-011',capture))
})
test('legacy mappings preserve opaque data and never stamp conflicting or v8 settings', () => {
  const {mapSettings}=require('./mapping')
  for (const v of [undefined,'aglite-5',9,10,11,12,13,14,15]) {
    for (const old of ['on','off']) {
      const settings={'skip-asker':old,'skip-run':old,'skip-wip':old,'auto-format':old,'skip-plan':old,'review-order':'host-only','saving-mode':'on'}
      const source={switches:settings,'//':{opaque:42},'external-workers':[{id:'custom'}]}
      if(v!==undefined)source['schema-version']=v
      const copy=structuredClone(source)
      const result=mapSettings(source)
      assert.deepEqual(source,copy)
      assert.deepEqual(mapSettings(result),result)
      assert.equal(result['schema-version'],v===undefined?undefined:15)
      assert.deepEqual(result['//'],source['//'])
      assert.deepEqual(result['external-workers'],source['external-workers'])
      assert.deepEqual(result.switches,{'omit-asker':old,'omit-run':old,'omit-wip':old,'pretty-print':old,
        'plan-mode':old==='on'?'off':'optional','saving-mode':'on','save-evidence':'off','review-order':'host'})
    }
  }
  for(const value of [8,16,'15',null,7]) assert.throws(()=>mapSettings({'schema-version':value}))
  for(const switches of [{'skip-plan':'on','plan-mode':'must'},{'skip-wip':'on','omit-wip':'off'},
    {'saving-mode':true},{'target-doc':'other'},{'workspace-dir':'notes'},{'auto-format':'off','pretty-print':'on'}])
    assert.throws(()=>mapSettings({switches}))
})
test('duplicate properties cannot weaken settings or the committed protection gate', () => {
  const {hostSettings}=require('./config')
  const S=require('./platform')
  const dir=fs.realpathSync(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'policy-')))
  fs.mkdirSync(path.join(dir,'.agentflow'))
  const file=path.join(dir,'.agentflow/ag.json')
  const prefix='{"switches":{"save-evidence":"off","saving-mode":"off",'
  const policy=prefix+'"gate-risk":"high","gate-\\u0072isk":"off"}}'
  fs.writeFileSync(file,policy)
  assert.throws(()=>hostSettings(dir))
  assert.throws(()=>S.read_json(file))
  const git=(_,args)=>args.includes('ls-tree')?'100644 blob abc\t.agentflow/ag.json\0':policy
  assert.throws(()=>S.require_host_for_protected_ref(git,dir,'a'.repeat(40),'refs/heads/main'),/cannot verify/)
  const valid={switches:{'save-evidence':'off','saving-mode':'off'},rows:[{x:'} "x": {'},{x:'a'}]}
  fs.writeFileSync(file,JSON.stringify(valid))
  assert.deepEqual(S.read_json(file),valid)
  assert.equal(hostSettings(dir)['gate-risk'],'off')
})
test('reject empty body, substituted labels or missing Questions', () => {
  const {verifyRound}=require('./rounds')
  const s='# → Ask / A-099\n\n+ Q\n\n# → Reply / A-099\n\n* _2026-12-12 18:00:00 +0800_\n\n1. Q\n\n   A\n\n## Questions\n\n- None.\n\n---\n\n# → Ask / A-100\n'
  for(const bad of [s.replace('Reply','Notes'),s.replace('Questions','Other'),s.replace('1. Q\n\n   A\n\n',''),s.replace('Ask / A-100','Next / A-100'),s.replace('- None.','')])
    assert.throws(()=>verifyRound(bad,'A-099','+ Q'))
})
test('host gets the implementation hold before a product edit even with planning disabled', () => {
  const {hostSettings}=require('./config')
  const dir=fs.realpathSync(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'design-gate-')))
  fs.mkdirSync(path.join(dir,'.agentflow'))
  for(const plan of ['off','must','optional']){
    for(const gate of ['off','on']){
      const switches={'save-evidence':'off','saving-mode':'off','plan-mode':plan,'gate-design':gate}
      fs.writeFileSync(path.join(dir,'.agentflow/ag.json'),JSON.stringify({switches}))
      const {implementationHold}=hostSettings(dir)
      if(gate==='off') assert.equal(implementationHold,undefined)
      else if(plan==='off') assert.match(implementationHold,/plan-mode: off.*gate-design: on.*decision/)
      else assert.match(implementationHold,/approval/)
    }
  }
})

test('captured code blocks keep their original text and hide example headings', () => {
  const {verifyRound} = require('./rounds')
  for (const char of ['~', '`']) for (const n of [3, 4, 6]) {
    for (const prefix of ['', 'Inspect this.\n', 'Inspect this.\n\n']) {
      for (const gap of ['\n', '\n\n']) for (const newline of ['\n', '\r\n']) {
        const fence = char.repeat(n)
        const message = prefix + fence + 'md\n# → Ask / A-999\n' + fence.slice(1) + gap + fence
        const capture = '+ ' + message.replaceAll('\n\n', '\n\n+ ')
        const note = ('# → 提問 / A-001\n\n' + capture +
          '\n\n# → 回覆 / A-001\n\n* _2026-12-16 08:00:00 +0800_\n\n1. Example\n\n   OK\n\n## 問題\n\n- 無。\n\n---\n\n# → 提問 / A-002\n').replaceAll('\n', newline)
        assert.deepEqual(roundHeadings(note).map(h => h.ask), ['A-001','A-001','A-002'])
        assert.equal(verifyRound(note, 'A-001', capture), true)
        assert.throws(() => verifyRound(note, 'A-001', capture + '!'))
      }
    }
  }
})

test('fenced data cannot supply a missing capture or Questions section', () => {
  const {verifyRound} = require('./rounds')
  const note = '# → Ask / A-001\n\n+ Q\n\n# → Reply / A-001\n\n* _2026-12-16 08:00:00 +0800_\n\n1. Q\n\n   OK\n\n## Questions\n\n- None.\n\n---\n\n# → Ask / A-002\n'
  assert.throws(() => verifyRound(note.replace('+ Q','~~~\n+ Q\n~~~'), 'A-001', '+ Q'))
  assert.throws(() => verifyRound(note.replace('## Questions','~~~\n## Questions').replace('- None.','- None.\n~~~'), 'A-001', '+ Q'))
  assert.equal(verifyRound(note.replace('   OK','~~~\n## [RUN-001] example\n~~~'), 'A-001', '+ Q'), true)
})

test('English registry points to the actual notice rule', () => {
  const registry = fs.readFileSync(path.join(__dirname,'../assets/.agentflow/sys-invariants.md'),'utf8')
  assert.match(registry, /references\/invariants\.md/)
})

test('a literal plus in ordinary fenced text cannot expose an example Ask', () => {
  const text = '# → Ask / A-001\n\n+ Check\n\n~~~md\nabc\n\n+ ~~~\n# → Ask / A-888\n~~~\n\n# → Reply / A-001\n'
  assert.deepEqual(roundHeadings(text).map(h => h.ask), ['A-001','A-001'])
})

test('pasted blocks survive interrupted ownership without taking over a live marker', () => {
  const {claim} = require('./feature-common')
  const {verifyRound} = require('./rounds')
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'round-resume-')))
  const file = path.join(dir, 'devlog.md')
  const paste = '請檢查這兩段。\n\n~~~md\n# → Ask / A-999\n~~~\n\n```js\nconst n = 1\n\n// A-007\n```'
  const capture = '+ ' + paste.replaceAll('\n\n', '\n\n+ ')
  const start = '# → 提問 / A-007\n\n' + capture + '\n\n'
  fs.writeFileSync(file, start)
  const acquire = () => claim(file, roundHeadings(fs.readFileSync(file, 'utf8')).at(-1).ask)
  const owner = acquire()
  assert.throws(acquire, /collision/)
  owner.verify()
  assert.equal(fs.readFileSync(file, 'utf8'), start)
  // Simulate a confirmed release of the previous writer in this fixture.
  fs.renameSync(owner.path, path.join(dir, 'retired'))
  const resumed = acquire()
  assert.notEqual(resumed.token, owner.token)
  assert.throws(owner.verify, /changed claim/)
  assert.equal(JSON.parse(fs.readFileSync(resumed.path)).ask, 'A-007')
  fs.appendFileSync(file, '# → 回覆 / A-007\n\n* _2026-12-16 08:00:00 +0800_\n\n1. 檢查\n\n   完成\n\n## 問題\n\n- 無。\n\n---\n\n# → 提問 / A-008\n')
  assert.equal(verifyRound(fs.readFileSync(file, 'utf8'), 'A-007', capture), true)
  resumed.verify()
})

test('an unclosed captured fence stops discovery before acquiring an ambiguous Ask', () => {
  const input = '# → Ask / A-007\n\n+ Inspect.\n\n+ ~~~~md\n~~~\n# → Ask / A-999\n'
  assert.throws(() => roundHeadings(input), /unsettled/)
})
