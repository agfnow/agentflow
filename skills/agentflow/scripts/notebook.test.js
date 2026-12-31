const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const N=require('./notebook'),C=require('./feature-common')
function setup(t,lang='en'){
 const root=fs.realpathSync(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'journal-')))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 C.git(root,['init','-b','main'])
 C.git(root,['config','user.name','fixture'])
 C.git(root,['config','user.email','test@example.invalid'])
 require('./init').initialize({cwd:root,lang})
 const cfg=require('./config').hostSettings(root)
 const file=path.join(root,cfg.notebookPath),marker=path.join(root,cfg.markerPath)
 const open=(session='session-A')=>N.bind(root,session,'A-002')
 return {root,file,marker,open,cfg}
}
for(const lang of ['en','zh-tw']) test('restart between claim, capture, close and release '+lang,t=>{
 const {root,open,file,marker,cfg}=setup(t,lang)
 const a=open()
 assert.throws(()=>open('session-B'),/Foreign/)
 const input='Cafe\u0301\r\n\r\n```js\nconst x=1\n```\nfinal WORD'
 const before=a.revision()
 const captured=a.capture(before,[input,'token=abcd'])
 assert.throws(()=>a.capture(before,[input]),/changed/)
 assert(fs.readFileSync(file,'utf8').includes('Cafe\u0301\r\n\r\n+ ```js'))
 assert(!fs.readFileSync(file,'utf8').includes('abcd'))
 const b=open()
 const report='.agentflow/artifacts/test.md'
 fs.writeFileSync(path.join(root,report),'verified')
 const payload={items:[[input,'Done.'],['token=abcd','Removed.']],reports:[report],current:'complete',proven:'ok',next:'wait',questions:[{question:'Go?',suggestion:'Wait.'}]}
 const rev=b.close(captured,payload)
 const d=open()
 assert.throws(()=>d.close(captured,payload),/changed/)
 assert.throws(()=>d.finish(rev),/pending/)
 assert(fs.existsSync(marker))
 assert.equal(d.finish(rev,{settled:true,reports:[report]}),'→ '+(lang==='en'?'Updated':'已更新')+': A-002 | '+cfg.notebookPath+'\n  ('+root+')')
 assert(!fs.existsSync(marker))
 assert.match(fs.readFileSync(file,'utf8'),/Q-002-1/)
 assert.throws(()=>open(),/Ask mismatch/)
 assert(!fs.existsSync(path.join(root,'.agentflow/.tmp')))
})
test('foreign edits, replaced marker, mode changes and source changes fail closed',t=>{
 const {root,open,file,marker}=setup(t)
 const a=open(),rev=a.revision()
 fs.appendFileSync(file,'owner')
 assert.throws(()=>a.capture(rev,['x']),/changed/)
 fs.renameSync(marker,marker+'.old')
 fs.copyFileSync(marker+'.old',marker)
 assert.throws(a.revision,/Ownership/)
 const cfg=path.join(root,'.agentflow/ag.json')
 const d=JSON.parse(fs.readFileSync(cfg))
 d.switches['assist-mode']='off'
 fs.writeFileSync(cfg,JSON.stringify(d))
 assert.throws(a.revision,/Settings/)
 assert(fs.existsSync(marker))
})
test('graphemes stay intact and secrets are excluded',()=>{
 const prefix='a'.repeat(99)
 assert.equal(N.excerpt(prefix+'e\u0301'),prefix+'...')
 assert.equal(N.redact('Authorization: Bearer abc'),'Authorization: [redacted]')
})
test('off-ref inspection preserves unrelated staging, requires attributed outgoing list',t=>{
 const {root}=setup(t),g=(...args)=>C.git(root,args)
 const ref='refs/heads/main',old=g('rev-parse','HEAD')
 fs.writeFileSync(path.join(root,'mine'),'one')
 g('add','mine')
 const candidate=g('commit-tree',g('write-tree'),'-p',old,'-m','candidate')
 g('restore','--staged','mine')
 fs.writeFileSync(path.join(root,'other'),'two')
 g('add','other')
 const inspect=x=>require('./delivery').inspect(root,{ref,old,candidate,owned:['mine'],...x})
 assert.deepEqual(inspect(),{paths:1,count:1})
 assert.throws(()=>inspect({owned:[]}),/Unattributed/)
 assert.equal(g('diff','--cached','--name-only'),'other')
 g('update-ref',ref,candidate,old)
 g('remote','add','origin','../bare')
 const remote={url:'../bare',name:'origin',observedTip:old}
 assert.throws(()=>inspect({remote}),/history/)
 assert.equal(inspect({remote,outgoing:[candidate]}).count,1)
 assert.throws(()=>inspect({remote:{...remote,url:'../other'},outgoing:[candidate]}),/Destination/)
})
test('archive interruption never duplicates history or drops latest',t=>{
 const {root,open,file}=setup(t)
 const a=open(),r=a.capture(a.revision(),['test'])
 a.finish(a.close(r,{items:[['test','ok']],current:'done',next:'wait',proven:'ok'}),{settled:true})
 const b=N.bind(root,'session-B','A-003'),rev=b.revision()
 const plan={through:'A-001',priorHash:require('node:crypto').createHash('sha256').digest('hex'),linksVerified:true,eras:'A-001'}
 const write=C.writeChanged,move=fs.renameSync
 try{
  fs.renameSync=(src,dest)=>{if(dest===file)throw Error('interrupted');move(src,dest)}
  assert.throws(()=>b.archive(rev,plan),/interrupted/)
 }finally{fs.renameSync=move}
 const dest=file.replace(/\.md$/,'.archive.md'),expected=fs.readFileSync(dest)
 b.archive(rev,plan)
 assert.deepEqual(fs.readFileSync(dest),expected)
 assert.equal(C.roundHeadings(fs.readFileSync(file,'utf8'))[0].ask,'A-002')
})
test('close rejects missing evidence and concurrent source edits before release',t=>{
 const {root,open,file,marker}=setup(t),a=open()
 const revision=a.capture(a.revision(),['First','Correction'])
 const data={items:[['First','Checked.'],['Correction','Applied.']],current:'done',proven:'tested',next:'wait'}
 assert.throws(()=>a.close(revision,{...data,reports:['missing.md']}))
 const closed=a.close(revision,data)
 fs.appendFileSync(file,'another request')
 assert.throws(()=>a.finish(closed,{settled:true}),/changed/)
 assert(fs.existsSync(marker))
})

// Exercise the macOS close path on Linux too. No substitute for a native sandbox run.
function useMac(t){
 const desc=Object.getOwnPropertyDescriptor(process,'platform')
 if(process.platform==='linux'){
  Object.defineProperty(process,'platform',{value:'darwin'})
  t.after(()=>Object.defineProperty(process,'platform',desc))
 }
}
function macRound(t,nonGit=false){
 const ctx=setup(t)
 if(nonGit)fs.renameSync(path.join(ctx.root,'.git'),path.join(ctx.root,'saved-git'))
 useMac(t)
 const a=ctx.open(),rev=a.capture(a.revision(),['first'])
 const saved=a.close(rev,{items:[['first','done']],current:'ok',proven:'yes',next:'wait'})
 const dir=path.join(path.dirname(ctx.marker),'.ag-released')
 return {...ctx,a,saved,dir,finish:()=>a.finish(saved,{settled:true}),bytes:fs.readFileSync(ctx.marker)}
}
const mac={skip:!['linux','darwin'].includes(process.platform)}
test('mac notebook: recoverable private release, fresh session and no staged marker',mac,t=>{
 const {root,marker,file,finish,dir,bytes}=macRound(t)
 t.mock.method(C,'dispose',()=>assert.fail('unexpected system Trash'))
 const stat=fs.statSync(marker),before=fs.readFileSync(file)
 assert.match(finish(),/A-002/)
 assert(!fs.existsSync(marker))
 assert.deepEqual(fs.readFileSync(file),before)
 const retired=fs.readdirSync(dir).filter(n=>n!=='.gitignore')
 assert.equal(retired.length,1)
 const dest=path.join(dir,retired[0])
 assert.deepEqual(fs.readFileSync(dest),bytes)
 assert.equal(fs.statSync(dest).ino,stat.ino)
 assert.equal(fs.statSync(dir).mode&0o777,0o700)
 assert.equal(fs.statSync(dest).mode&0o077,0)
 const b=N.bind(root,'session-B','A-003')
 const r=b.capture(b.revision(),['correction'])
 assert.match(b.finish(b.close(r,{items:[['correction','applied']],current:'ok',next:'wait',proven:'yes'}),{settled:true}),/A-003/)
 assert.deepEqual(fs.readFileSync(dest),bytes)
 assert.equal(fs.readdirSync(dir).length,3)
 C.git(root,['add','-A'])
 assert.equal(C.git(root,['ls-files','--','.agentflow/.ag-released']),'')
})
test('mac notebook: failed move keeps original, only retained session retries finish',mac,t=>{
 const {marker,open,file,bytes,saved,finish}=macRound(t),before=fs.readFileSync(file)
 const m=t.mock.method(fs,'renameSync',()=>{throw Error('synthetic EACCES')})
 assert.throws(finish,/EACCES/)
 m.mock.restore()
 assert.deepEqual(fs.readFileSync(marker),bytes)
 assert.throws(()=>open('session-B'),/Foreign/)
 assert.match(open().finish(saved,{settled:true}),/A-002/)
 assert.deepEqual(fs.readFileSync(file),before)
})
test('mac notebook: late next owner is preserved without a stale receipt',mac,t=>{
 const {marker,finish}=macRound(t),move=fs.renameSync
 t.mock.method(fs,'renameSync',(src,dst)=>{
  move(src,dst)
  if(src===marker)fs.writeFileSync(marker,'new holder',{flag:'wx'})
 })
 assert.throws(finish,/uncertain/)
 assert.equal(fs.readFileSync(marker,'utf8'),'new holder')
})
test('mac notebook: refuse symlink, unsafe or tracked retention paths',mac,t=>{
 const {root,dir,marker,finish,bytes}=macRound(t)
 fs.symlinkSync(root,dir)
 assert.throws(finish,/Symlink|Unsafe/)
 fs.unlinkSync(dir)
 fs.mkdirSync(dir,{mode:0o700})
 fs.writeFileSync(path.join(dir,'.gitignore'),'*\n')
 fs.chmodSync(dir,0o755)
 assert.throws(finish,/private/)
 fs.chmodSync(dir,0o700)
 C.git(root,['add','-f','.agentflow/.ag-released/.gitignore'])
 assert.throws(finish,/Tracked/)
 assert.deepEqual(fs.readFileSync(marker),bytes)
})
test('mac notebook: non-Git project can retain a completed marker locally',mac,t=>{
 const {dir,finish,marker}=macRound(t,true)
 assert.match(finish(),/A-002/)
 assert(!fs.existsSync(marker)&&fs.existsSync(dir))
})
test('mac notebook: collisions and post-claim tracking do not release the marker',mac,t=>{
 const {dir,root,marker,finish,bytes,cfg}=macRound(t)
 fs.mkdirSync(dir,{mode:0o700})
 fs.writeFileSync(path.join(dir,'.gitignore'),'*\n')
 const prior=path.join(dir,'taken.released')
 fs.writeFileSync(prior,'prior')
 t.mock.method(require('node:crypto'),'randomUUID',()=> 'taken')
 assert.throws(finish,/destination changed/)
 assert.equal(fs.readFileSync(prior,'utf8'),'prior')
 C.git(root,['add','-f',cfg.markerPath])
 assert.throws(finish,/Tracked/)
 assert.deepEqual(fs.readFileSync(marker),bytes)
})
test('mac notebook: hardlinked marker and unsettled delivery stay active',mac,t=>{
 const {a,saved,marker,dir,finish,bytes}=macRound(t)
 assert.throws(()=>a.finish(saved),/pending/)
 fs.linkSync(marker,marker+'.alias')
 assert.throws(finish,/Ownership/)
 assert(!fs.existsSync(dir))
 assert.deepEqual(fs.readFileSync(marker),bytes)
})
test('mac notebook: interrupted after move, no duplicate finish or overwritten successor',mac,t=>{
 const {root,marker,dir,finish,bytes,open}=macRound(t),move=fs.renameSync
 const m=t.mock.method(fs,'renameSync',(src,dst)=>{
  move(src,dst)
  if(src===marker)throw Error('interrupted after move')
 })
 assert.throws(finish,/interrupted after move/)
 m.mock.restore()
 assert(!fs.existsSync(marker))
 const kept=fs.readdirSync(dir).filter(n=>n.endsWith('.released'))
 assert.equal(kept.length,1)
 assert.deepEqual(fs.readFileSync(path.join(dir,kept[0])),bytes)
 assert.throws(()=>open(),/Ask mismatch/)
 const next=N.bind(root,'session-B','A-003'),rev=next.revision()
 assert.throws(finish,/Ownership/)
 assert.equal(next.revision(),rev)
})
test('mac notebook: prefilled request closes once without recapture',mac,t=>{
 const {file,marker,open}=setup(t,'zh-tw')
 useMac(t)
 fs.appendFileSync(file,'\n修正標籤\n')
 const a=open(),rev=a.close(a.revision(),{items:[['修正標籤','完成']],current:'完成',proven:'已測',next:'等待'})
 assert.match(a.finish(rev,{settled:true}),/已更新: A-002/)
 assert(!fs.existsSync(marker))
 const text=fs.readFileSync(file,'utf8')
 assert(!text.includes('+ 修正標籤'))
 assert.equal(text.split('回覆 / A-002').length,2)
 assert.throws(()=>open(),/Ask mismatch/)
})
test('remote record approval covers history even when later deleted',t=>{
 const {root}=setup(t),g=(...args)=>C.git(root,args)
 const ref='refs/heads/main',old=g('rev-parse','HEAD'),name='.agentflow/artifacts/note.md'
 fs.mkdirSync(path.dirname(path.join(root,name)),{recursive:true})
 fs.writeFileSync(path.join(root,name),'synthetic')
 g('add',name);g('commit','-m','record')
 const one=g('rev-parse','HEAD')
 g('rm',name);g('commit','-m','remove')
 const candidate=g('rev-parse','HEAD')
 g('remote','add','origin','../bare')
 const remote={url:'../bare',name:'origin',observedTip:old}
 const inspect=recordsApproved=>require('./delivery').inspect(root,{ref,old,candidate,owned:[name],remote,outgoing:[one,candidate],recordsApproved})
 assert.throws(()=>inspect(),/Record publication/)
 assert.throws(()=>inspect('true'),/Record publication/)
 assert.deepEqual(inspect(true),{count:2,paths:1})
})

for(const lang of ['en','zh-tw']) test('silent verify pins revision, HEAD and release '+lang,t=>{
 const {open,root,cfg,file,marker}=setup(t,lang)
 const owner=open(),secret='SYNTHETIC_PRIVATE_VALUE'
 const rev=owner.close(owner.capture(owner.revision(),['check']),{items:[['check',secret]],current:'done',proven:'ok',next:'none'})
 function cli(ok,...args){
  const r=require('node:child_process').spawnSync(process.execPath,[path.join(__dirname,'agf.js'),'verify',...args],{cwd:root,encoding:'utf8'})
  assert.equal(r.stdout,JSON.stringify({verified:ok})+'\n')
  assert.equal(r.stderr,'')
  assert.equal(r.status,ok?0:1)
 }
 const pair=['A-002',rev]
 cli(true,...pair)
 cli(false,...pair,'--head')
 cli(false,...pair,'--released')
 cli(false,'A-001',rev)
 cli(false,...pair,secret)
 cli(false,...pair,'--head','--head')
 assert.ok(fs.existsSync(marker))
 C.git(root,['add','--',cfg.notebookPath])
 C.git(root,['commit','-m','fixture'])
 cli(true,...pair,'--head')
 owner.finish(rev,{settled:true})
 cli(true,...pair,'--released','--head')
 fs.appendFileSync(file,secret)
 cli(false,...pair)
 cli(false,'A-002',require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex'))
})

test('off-ref delivery holds executable commit hooks without running them',t=>{
 const {root}=setup(t),g=(...args)=>C.git(root,args)
 const ref='refs/heads/main',old=g('rev-parse','HEAD')
 fs.writeFileSync(path.join(root,'mine'),'one')
 g('add','mine')
 const candidate=g('commit-tree',g('write-tree'),'-p',old,'-m','candidate')
 g('restore','--staged','mine')
 const inspect=()=>require('./delivery').inspect(root,{ref,old,candidate,owned:['mine']})
 for(const dir of ['.git/hooks','owner hooks']){
  if(dir!=='.git/hooks')g('config','core.hooksPath',dir)
  fs.mkdirSync(path.join(root,dir),{recursive:true})
  const hook=path.join(root,dir,'pre-commit')
  fs.writeFileSync(hook,'#!/bin/sh\necho called > ran\nexit 1\n',{flag:'wx',mode:0o755})
  assert.throws(inspect,/Git hook pre-commit/)
  assert.throws(()=>g('update-ref',ref,candidate,old),/Git hook pre-commit/)
  assert.equal(g('rev-parse','HEAD'),old)
  assert(!fs.existsSync(path.join(root,'ran')))
  fs.renameSync(hook,hook+'.sample')
  assert.equal(inspect().count,1)
 }
})

for (const lang of ['en','zh-tw']) test('intake emits flags only, including pending and blocked '+lang,async t=>{
 const {root,file,marker,open}=setup(t,lang)
 async function check(expected,code=0){
  let output=''
  const sink={write:s=>{output+=s}}
  assert.equal(await require('./agf').main(['intake'],{cwd:root,stdout:sink,stderr:sink}),code)
  assert.deepEqual(JSON.parse(output),expected)
 }
 await check({ask:'A-002',clear:true,questions:false,waiting:true})
 const a=open(), secret='PRIVATE_CANARY_900'
 await check({blocked:true},1)
 const rev=a.close(a.capture(a.revision(),['test']),{items:[['test',secret]],current:secret,proven:'ok',next:'wait',questions:[{question:secret,suggestion:'wait'}]})
 a.finish(rev,{settled:true})
 await check({ask:'A-003',clear:true,questions:true,waiting:false})
 fs.appendFileSync(file,secret)
 await check({ask:'A-003',clear:false,questions:true,waiting:false})
 fs.writeFileSync(file,Buffer.from([255]))
 await check({blocked:true},1)
})

for (const lang of ['en','zh-tw']) test('brief intake and checked release across restarts '+lang, async t=>{
 const {root,file,marker,open,cfg}=setup(t,lang)
 const secret='UNPUBLISHED_343'
 async function brief(code=0){
  let output=''
  const sink={write:s=>{output+=s}}
  assert.equal(await require('./agf').main(['intake','--brief'],{cwd:root,stdout:sink,stderr:sink}),code)
  assert(!output.includes(secret))
  return JSON.parse(output)
 }
 assert.deepEqual((await brief()).settings,JSON.parse(JSON.stringify(cfg)))
 const a=open(),rev=a.capture(a.revision(),['ask'])
 assert.deepEqual(await brief(1),{blocked:true})
 assert.throws(()=>open('foreign-session'))
 const closed=open().close(rev,{items:[['ask',secret]],current:'pending',proven:'ok',next:'wait',questions:[{question:secret,suggestion:'wait'}]})
 assert.throws(()=>open().finish(closed,{settled:true,verifyHead:true}),/HEAD mismatch/)
 assert(fs.existsSync(marker))
 C.git(root,['commit','-m','save','--',cfg.notebookPath])
 assert.throws(()=>open().finish(rev,{settled:true,verifyHead:true}))
 assert(fs.existsSync(marker))
 const r=open().finish(closed,{settled:true,verifyHead:true})
 assert.equal(r.verified,true)
 assert(r.receipt.includes('A-002')&&!r.receipt.includes(secret))
 assert(!fs.existsSync(marker))
 const saved=fs.readFileSync(file,'utf8')
 assert.equal((await brief()).unanswered,'Q-002-1')
 assert.equal((await brief()).unanswered,'Q-002-1')
 assert.equal(fs.readFileSync(file,'utf8'),saved)
 fs.appendFileSync(file,'new request')
 assert.equal((await brief()).unanswered,undefined)
 fs.writeFileSync(file,saved.replace('  - ans:','  - ans: confirmed'))
 assert.equal((await brief()).unanswered,undefined)
 fs.writeFileSync(file,Buffer.from([255]))
 assert.deepEqual(await brief(1),{blocked:true})
})

for(const lang of ['en','zh-tw'])test('record CLI fences and resumes '+lang,t=>{
 const {root,file,marker,open,cfg}=setup(t,lang)
 const run=(args,data,ok=true)=>{
  const p=require('node:child_process').spawnSync(process.execPath,[path.join(__dirname,'agf.js'),...args],{cwd:root,input:JSON.stringify(data),encoding:'utf8'})
  assert.equal(p.status,ok?0:1,p.stdout+p.stderr)
  assert(!p.stdout.includes('hidden_note')&&!p.stderr)
  const result=JSON.parse(p.stdout)
  if(!ok)assert.deepEqual(result,{blocked:true})
  return result
 }
 const initial=run(['intake','--brief'],{})
 const input={session:'session-A',ask:'A-002',revision:initial.ticket,data:{messages:['hidden_note']}}
 const begin=['record','begin'],seal=['record','seal']
 const orig=fs.readFileSync(file,'utf8')
 fs.appendFileSync(file,'more')
 run(begin,input,false)
 assert(!fs.existsSync(marker))
 fs.writeFileSync(file,orig)
 const captured=run(begin,input)
 run(begin,input,false)
 const request={...input,revision:captured.revision,data:{items:[['hidden_note','answer']],current:'done',proven:'ok',next:'wait'}}
 run(seal,{...request,session:'session-B'},false)
 run(seal,{...request,revision:initial.ticket},false)
 assert.equal(open().revision(),captured.revision)
 const r=run(seal,request)
 assert(r.verified)
 run(seal,request,false)
 C.git(root,['commit','-m','save','--',cfg.notebookPath])
 assert(open().finish(r.revision,{settled:true,verifyHead:true}).verified)
 run(seal,request,false)
 assert(!fs.existsSync(marker))
 assert.equal(run(['intake','--brief'],{}).ask,'A-003')
})

for(const lang of ['en','zh-tw'])test('single line seal uses captured bytes, protects decisions '+lang,t=>{
 const {root,file,open,cfg}=setup(t,lang)
 const session='session-A',ask='A-002',msg='資料 e\u0301 + test = 4'
 const revision=N.record(root,'begin',{session,ask,revision:require('./rounds').startupIntake(root,[],true,true).ticket,data:{messages:[msg]}}).revision
 const data={answer:'answer',proven:'checked',done:true,risk:{heading:'## Risk',text:'Low'}}
 const seal=x=>N.record(root,'seal',{session,ask,revision,data:x})
 for(const invalid of [{questions:[]},{done:false},{items:[]},{reports:['link']},{next:'wait'},{answer:''}])assert.throws(()=>seal({...data,...invalid}))
 assert.throws(()=>N.record(root,'seal',{session,ask,revision:'a'.repeat(64),data}))
 assert.equal(open().revision(),revision)
 const r=seal(data)
 const text=fs.readFileSync(file,'utf8')
 assert(text.includes('1. '+msg+'\n')&&text.includes('\n## Risk\n')&&!text.includes('## ##'))
 assert(!JSON.stringify(r).includes(msg))
 C.git(root,['commit','-m','save','--',cfg.notebookPath])
 assert(open().finish(r.revision,{settled:true,verifyHead:true}).verified)
 assert(require('./rounds').startupIntake(root,[],true,true).waiting)
})
for(const messages of [['one','two'],['line\ntext'],['a\n\nb']])test('short seal rejects ambiguous input '+JSON.stringify(messages),t=>{
 const {root,open}=setup(t)
 const b=open(),revision=b.capture(b.revision(),messages)
 assert.throws(()=>N.record(root,'seal',{session:'session-A',ask:'A-002',revision,data:{done:true,answer:'yes',proven:'ok'}}))
 assert.equal(b.revision(),revision)
})
