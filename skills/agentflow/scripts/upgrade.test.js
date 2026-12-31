'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process')
const C=require('./feature-common'),N=require('./notebook'),cfg=require('./config')
function project(t) {
 const tmp=fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(),'agf-up-')))
 t.after(()=>fs.rmSync(tmp,{recursive:true,force:true}))
 const home=path.join(tmp,'home'),root=path.join(tmp,'demo')
 fs.mkdirSync(root);fs.mkdirSync(home)
 const git=(...args)=>C.git(root,args)
 git('init','-b','main');git('config','user.name','Fixture');git('config','user.email','fixture@example.invalid')
 require('./init').initialize({cwd:root,lang:'zh-tw'})
 const f=path.join(root,'.agentflow/ag.json'),note=path.join(root,'.agentflow/demo.devlog.md'),owner=path.join(root,'.agentflow/.demo.devlog.md.owner')
 const run=(...args)=>cp.spawnSync(process.execPath,[path.join(__dirname,'agf.js'),...args],{cwd:root,encoding:'utf8',env:{...process.env,HOME:home,USERPROFILE:home}})
 function seed(change){
  const v=JSON.parse(fs.readFileSync(f));v['schema-version']=14;v.personal='PRIVATE_DO_NOT_PRINT'
  change(v,v.switches)
  fs.writeFileSync(f,JSON.stringify(v));git('add','.agentflow/ag.json');git('commit','-m','seed')
  return fs.readFileSync(f)
 }
 return {home,root,git,run,seed,note,f,owner}
}
test('same-version import preserves exact content when current',t=>{
 const {f,home,run}=project(t),before=fs.statSync(f)
 for(const flag of ['--check','--apply'])assert.equal(JSON.parse(run('migrate',flag).stdout).status,'current')
 assert.equal(fs.statSync(f).ino,before.ino);assert.deepEqual(fs.readdirSync(home),[])
})
for(const version of [9,14,15,'aglite-5',undefined])test('CLI upgrade and resume '+version,t=>{
 const {f,note,owner,seed,root,run,home,git}=project(t)
 const before=seed((v,s)=>{v['schema-version']=version;s['skip-plan']='on';delete s['plan-mode'];delete s['saving-mode'];s['review-order']='host-only';s['use-lang']='en-us'})
 const history=fs.readFileSync(note)
 fs.writeFileSync(path.join(root,'mine.txt'),'keep');git('add','mine.txt')
 assert.notEqual(run('route').status,0)
 assert.equal(JSON.parse(run('migrate').stdout).status,'migration-required')
 assert.deepEqual(fs.readFileSync(f),before);assert.deepEqual(fs.readdirSync(home),[])
 const a=run('migrate','--apply')
 assert.equal(a.status,0,a.stderr);assert.doesNotMatch(a.stdout+a.stderr,/PRIVATE_DO_NOT_PRINT/)
 assert.deepEqual(fs.readFileSync(path.join(home,JSON.parse(a.stdout).backup,'settings.bak')),before)
 const next=JSON.parse(fs.readFileSync(f));assert.equal(next['schema-version'],version===undefined?undefined:15)
 assert.equal(next.switches['plan-mode'],'off');assert.equal(next.switches['review-order'],'host')
 assert.equal(next.personal,'PRIVATE_DO_NOT_PRINT');assert.equal(JSON.parse(run('route').stdout).locale,'en-us')
 const after=fs.statSync(f);assert.equal(JSON.parse(run('migrate','--apply').stdout).changed,false)
 assert.equal(fs.statSync(f).ino,after.ino);assert.equal(fs.readdirSync(home).length,1)
 assert.deepEqual(fs.readFileSync(note),history);assert.equal(fs.existsSync(owner),false)
 assert.equal(git('diff','--cached','--name-only'),'mine.txt')
 assert.equal(JSON.parse(run('intake','--brief').stdout).clear,true)
})
for(const mode of ['unknown','conflict','linked','active','dual','dirty','duplicate','gate','missing','off','unsafe'])test('migration stops '+mode,t=>{
 const {root,f,note,owner,home,seed,run}=project(t)
 seed((v,s)=>{
  if(mode==='unknown')v['schema-version']=16
  if(mode==='conflict')s['skip-plan']='on'
  if(mode==='gate'){s['gate-design']='on';s['plan-mode']='off'}
  if(mode==='off')s['assist-mode']='off'
  if(mode==='unsafe')s['notebook-name']='../bad'
 })
 if(mode==='linked')fs.linkSync(f,f+'.link')
 if(mode==='missing')fs.unlinkSync(note)
 if(mode==='dual')fs.copyFileSync(f,path.join(root,'ag.json'))
 if(mode==='dirty')fs.appendFileSync(f,' ')
 if(mode==='duplicate')fs.writeFileSync(f,'{"switches":{},'+fs.readFileSync(f,'utf8').slice(1))
 if(mode==='active')fs.writeFileSync(owner,'retained')
 const snapshot=fs.readFileSync(f),x=run('migrate','--apply')
 assert.notEqual(x.status,0);assert.doesNotMatch(x.stdout+x.stderr,/PRIVATE_DO_NOT_PRINT/)
 assert.deepEqual(snapshot,fs.readFileSync(f));assert.deepEqual(fs.readdirSync(home),[])
 if(mode==='active')assert.equal(fs.readFileSync(owner,'utf8'),'retained')
})
test('private aliases cannot be captured by begin or bind, quoted examples remain data',t=>{
 const {root,owner,note}=project(t),old=fs.readFileSync(note)
 const r=require('./rounds').startupIntake(root,[],true,true)
 for(const prefix of ['skip','off','noop','nolog','noag']){
  assert.throws(()=>N.record(root,'begin',{session:'fixture-A',ask:r.ask,revision:r.ticket,data:{messages:[' '+prefix+': NO_CAPTURE']}}))
  assert.ok(!fs.existsSync(owner))
 }
 const b=N.bind(root,'fixture-A',r.ask)
 assert.throws(()=>b.capture(b.revision(),['noop: NO_CAPTURE']))
 assert.deepEqual(old,fs.readFileSync(note))
 b.capture(b.revision(),['Explain "skip: example"'])
 assert.deepEqual(b.pending(b.revision()),['Explain "skip: example"'])
 assert.throws(()=>b.pending('stale'))
})
test('owner request projection excludes history and requires intact claim',t=>{
 const {root,owner,note}=project(t)
 fs.appendFileSync(note,'+ first\nsecond\n\n')
 const b=N.bind(root,'fixture-A','A-002')
 assert.deepEqual(b.pending(b.revision()),['first\nsecond'])
 const r=b.revision();fs.writeFileSync(owner,'other')
 assert.throws(()=>b.pending(r))
})
test('formatter keeps mandated sentence breaks',()=>{
 const format=require('./format_report').formatReport
 assert.equal(format('請先備份。再驗證。'),'請先備份。\n\n再驗證。')
})
test('retained Ask cannot be mistaken for an idle upgrade',t=>{
 const {seed,run,note,home}=project(t)
 seed(()=>{});fs.appendFileSync(note,'+ pending\n')
 assert.notEqual(run('migrate','--apply').status,0)
 assert.deepEqual(fs.readdirSync(home),[])
})
test('unsafe number in extension survives a refused upgrade',t=>{
 const {seed,run,f,git}=project(t)
 seed(()=>{});const data='{"id":9007199254740993,'+fs.readFileSync(f,'utf8').slice(1)
 fs.writeFileSync(f,data);git('commit','-am','extension')
 assert.notEqual(run('migrate','--apply').status,0)
 assert.equal(fs.readFileSync(f,'utf8'),data)
})
test('pending projection rejects sensitive and ambiguous content',t=>{
 const {root,note}=project(t),old=fs.readFileSync(note,'utf8')
 const b=N.bind(root,'fixture-AB','A-002')
 for(const body of ['noop: private','secret=TEST_SAMPLE','off: private','skip: private','nolog: private','noag: private','```\n+ hello\n```']){
  fs.writeFileSync(note,old+'+ '+body+'\n\n')
  assert.throws(()=>b.pending(b.revision()))
 }
})

test('v9 layout: repair only local exclusion with prefilled Ask, preserve templates and history',t=>{
 const {root,note,f,run,owner}=project(t)
 const ex=path.join(root,'.git/info/exclude')
 fs.writeFileSync(ex,'# preserve')
 fs.appendFileSync(note,'\n+ Preserve this pending request\n')
 const before=[note,f].map(x=>fs.readFileSync(x))
 const base=path.join(root,'.agents/skills/agentflow')
 fs.cpSync(path.join(__dirname,'../assets'),path.join(base,'assets'),{recursive:true})
 const template=path.join(base,'assets/.agentflow/ag.json'),raw=fs.readFileSync(template)
 assert.deepEqual(JSON.parse(run('migrate','--check').stdout),{status:'migration-required',changed:false,settings:false,ownerExclude:true})
 assert.equal(fs.readFileSync(ex,'utf8'),'# preserve')
 assert.equal(JSON.parse(run('migrate','--apply').stdout).ownerExclude,true)
 const first=fs.readFileSync(ex,'utf8')
 assert.equal(first,'# preserve\n/.agentflow/.demo.devlog.md.owner\n')
 assert.equal(JSON.parse(run('migrate','--apply').stdout).changed,false)
 assert.equal(fs.readFileSync(ex,'utf8'),first)
 assert.deepEqual(fs.readFileSync(template),raw)
 assert.deepEqual([note,f].map(x=>fs.readFileSync(x)),before)
 assert(!fs.existsSync(owner))
})
test('owner exclusion refuses linked bypass and preserves user rules',t=>{
 const {root,run}=project(t),ex=path.join(root,'.git/info/exclude')
 fs.writeFileSync(ex,'# private')
 fs.linkSync(ex,path.join(root,'copy'))
 assert.notEqual(run('migrate','--apply').status,0)
 assert.equal(fs.readFileSync(ex,'utf8'),'# private')
})
