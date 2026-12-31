'use strict'
// Host-only primitives. Return opaque revision hashes, never raw notebook text by default.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os')
const {createHash}=require('node:crypto')
const C=require('./feature-common'), R=require('./rounds'), S=require('./platform')
const {hostSettings}=require('./config')
const {formatReport}=require('./format_report')
const {insist,readOptional,writeChanged,git}=C
const hash=s=>createHash('sha256').update(s).digest('hex')
const nonempty=x=>typeof x==='string' && x.trim().length>0
const stamp=()=>{
 const now=new Date(),offset=-now.getTimezoneOffset(),n=Math.abs(offset)
 const pad=v=>String(v).padStart(2,'0')
 return new Date(+now+offset*60000).toISOString().slice(0,19).replace('T',' ')+(offset<0?' -':' +')+pad(Math.floor(n/60))+pad(n%60)
}
function excerpt(text){
 const line=text.replace(/[^\S\n]*\r?\n\s*/g,' ').trim()
 let s=''
 for(const {segment} of new Intl.Segmenter().segment(line)){
  if([...s+segment].length>100)break
  s+=segment
 }
 if((s.match(/`/g)||[]).length%2)s=s.slice(0,s.lastIndexOf('`'))
 return s+(s===line?'':'...')
}
function recordable(s){
 return nonempty(s)&&!/^\s*(?:nolog|noop|off|skip|noag):/i.test(s)
}
function redact(s){
 insist(nonempty(s),'Empty capture')
 return s.replace(/((?:password|api[_-]?key|token|secret|authorization)\s*[:=]\s*)(?:Bearer\s+)?[^\s,;]+|\bsk-[\w-]{12,}/gi,(_,k)=>(k||'')+'[redacted]')
}
function bind(root,session,id,mode){
 insist(typeof session==='string' && fs.realpathSync(root)===root && /^[\w.-]{8,128}$/.test(session)&&/^A-\d{3,}$/.test(id),'Physical root, retained session and Ask required')
 const cfg=hostSettings(root)
 insist(cfg['assist-mode']!=='off','Disabled')
 const zh=require('./locale').language(cfg.locale)==='zh'
 insist(require('./locale').supported_locale(cfg.locale),'Use localized host continuation')
 const file=C.safePath(root,cfg.notebookPath),marker=C.safePath(root,cfg.markerPath)
 const inGit=git(root,['rev-parse','--show-toplevel'],{allowFailure:true})
 if(!inGit.status){
  insist(inGit.stdout.trimEnd()===root && !C.exists(path.join(root,'.git','commondir')),'Verify checkout')
  const ref=git(root,['symbolic-ref','--short','HEAD'],{allowFailure:true})
  insist(!ref.stdout.startsWith('feature/')&&C.registrations(root)[0].worktree===root,'Use feature host')
  insist(!git(root,['ls-files','--',cfg.markerPath]),'Tracked marker')
 }else insist(inGit.status===128&&/not a git repository/i.test(inGit.stderr),'Git identity unavailable')
 const live=()=>{
  insist(fs.realpathSync(root)===root && JSON.stringify(hostSettings(root))===JSON.stringify(cfg),'Settings changed')
  insist(C.safePath(root,cfg.notebookPath)===file && C.safePath(root,cfg.markerPath)===marker,'Routing changed')
 }
 let bytes=readOptional(marker)
 const isOpen=s=>{
  const hs=R.roundHeadings(s),h=hs.at(-1)
  return h?.ask===id && /^(Ask|提問)$/.test(h.label)&&hs.filter(x=>x.ask===id).length===1&&
   (hs.length===1?id==='A-001':hs.at(-2).ask==='A-'+String(BigInt(id.slice(2))-1n).padStart(3,'0')&&/^(Reply|回覆)$/.test(hs.at(-2).label))
 }
 if(mode==='begin')insist(bytes===null,'Already claimed')
 if(mode==='seal')insist(bytes!==null,'Lost claim')
 if(bytes===null){
  const old=readOptional(file)
  insist(isOpen(old),'Ask mismatch')
  if(!inGit.status)C.localExclude(root,'/'+cfg.markerPath)
  live()
  insist(readOptional(file)===old,'Changed before claim')
  bytes=JSON.stringify({session,ask:id,claimed_at:new Date().toISOString()})+'\n'
  fs.writeFileSync(marker,bytes,{flag:'wx',mode:0o600})
 }
 const owner=S.parse_json(bytes)
 insist(owner.session===session&&owner.ask===id&&Number.isFinite(Date.parse(owner.claimed_at)),'Foreign or malformed owner')
 const stat=fs.lstatSync(marker)
 function check(){
  live()
  const current=fs.lstatSync(marker)
  insist(current.ino===stat.ino&&current.dev===stat.dev&&current.nlink===1&&readOptional(marker)===bytes,'Ownership changed')
  const s=readOptional(file)
  insist(nonempty(s),'Missing notebook')
  return s
 }
 function source(rev){
  const s=check()
  insist(rev===hash(s),'Revision changed')
  return s
 }
 function save(old,next){
  insist(check()===old,'Concurrent edit')
  writeChanged(file,old,next)
  insist(check()===next,'Readback mismatch')
  return hash(next)
 }
 function capture(rev,messages){
  const old=source(rev)
  insist(isOpen(old)&&messages.length&&messages.every(recordable),'No active Ask or private input')
  const body=messages.map(x=>'+ '+redact(x).replace(/(\r?\n\r?\n)(?=[^\r\n])/g,'$1+ ')).join('\n\n')
  const start=R.roundHeadings(old).at(-1).end
  const rest=old.slice(start)
  const offset=rest.search(/^## (?:Open questions|開放問題|\[(?:RUN|WIP)-)/m)
  const at=offset<0?old.length:start+offset
  const next=old.slice(0,at)+(old.slice(0,at).endsWith('\n\n')?'':'\n')+body+'\n\n'+old.slice(at)
  insist(isOpen(next),'Pasted heading conflicts with notebook. Isolate as data first.')
  return save(old,next)
 }
 function close(rev,data){
  const old=source(rev)
  if(mode==='seal'&&(Object.hasOwn(data,'answer')||Object.hasOwn(data,'done'))){
   insist(data.done===true&&nonempty(data.answer)&&Object.keys(data).every(k=>['done','answer','proven','risk'].includes(k)),'Use full close')
   const body=old.slice(R.roundHeadings(old).at(-1).end)
   const one=body.match(/^(?:\r?\n)+\+ ([^\r\n]+)(?:\r?\n)+$/)
   insist(one&&recordable(one[1]),'Use full close')
   data={...data,items:[[one[1],data.answer]],current:zh?'已完成':'done',next:zh?'等待下一個請求':'wait'}
  }
  const {items,current,proven,next,reports=[],questions=[],risk,asker}=data
  insist(isOpen(old)&&items.length&&[current,proven,next].every(v=>nonempty(v)&&!/[\r\n]/.test(v)),'Incomplete close')
  const reader=R.reportReader(root,cfg),snap=reports.map(reader)
  const h=R.roundHeadings(old),active=old.slice(h.at(-1).end)
  const number=id.slice(2),after='A-'+String(BigInt(number)+1n).padStart(3,'0')
  const lines=items.map(([q,a],i)=>{
   insist(recordable(q),'Private input')
   const text=redact(q)
   insist(active.replace(/\n\+ /g,'\n').includes(text)&&nonempty(a),'Missing captured item or answer')
   return (i+1)+'. '+excerpt(text)+'\n\n'+formatReport(a).replace(/^(?=.)/gm,'   ')
  })
  if(risk)lines.push('## '+risk.heading.replace(/^(?:##[ \t]+)+/,'')+'\n\n'+formatReport(risk.text).replace(/^(?=.)/gm,'\t'))
  const qs=questions.map(({question,suggestion},i)=>{
   insist(nonempty(question)&&nonempty(suggestion),'Incomplete decision')
   return '- Q-'+number+'-'+(i+1)+' '+question+'\n\n  '+(zh?'建議預設值：':'Suggested default: ')+suggestion+'\n\n  - ans:'
  })
  const reply=['# → '+(zh?'回覆':'Reply')+' / '+id,'* _'+stamp()+'_',...lines,zh?'## 問題（批次列出；每題附建議預設值）':'## Questions (batched — each with a suggested default)',qs.join('\n\n')||(zh?'- 無。':'- None.')].join('\n\n')
  const cut=old.indexOf('\n---')
  insist(cut>0&&cut<h[0].index,'STATUS boundary')
  let status=old.slice(0,cut).replace(/^AGF-Reports: .*\r?\n?/gm,'')
  for(const [k,v] of Object.entries(zh?{'目前工作':current,'已驗證':proven,'下一步':next}:{Current:current,Proven:proven,Next:next})){
   const re=new RegExp('^'+k+': [^\\r\\n]*','gm')
   insist(status.match(re)?.length===1,'STATUS field '+k)
   status=status.replace(re,()=>k+': '+v)
  }
  const name=cfg['omit-asker']==='off'?(asker||git(root,['config','user.name'],{allowFailure:true}).stdout.trim()||os.userInfo().username).replace(/[()\x00-\x1f\x7f\s]+/g,' ').trim():''
  const index=R.reportLine(id,reports)
  const value=status.trimEnd()+(index?'\n\n'+index:'')+'\n'+old.slice(cut)+(old.endsWith('\n\n')?'':'\n')+reply+'\n\n---\n\n# → '+(zh?'提問':'Ask')+' / '+after+(name?' ('+name+')':'')+'\n'
  R.verifyRound(value,id,undefined,reports)
  insist(reports.every((r,i)=>reader(r)===snap[i]),'Report changed')
  const revision=save(old,value)
  R.verifyRound(check(),id,undefined,reports)
  return revision
 }
 // macOS workspace-write can rename local files but cannot rely on system Trash.
 function retireLocal(rev){
  const relative=cfg.agDir+'/.ag-released'
  const dir=C.safePath(root,relative),ignore=path.join(dir,'.gitignore')
  const uid=process.getuid()
  insist(stat.uid===uid && !(stat.mode&0o077),'Expected private owner marker')
  if(!inGit.status)insist(!git(root,['ls-files','--',relative,cfg.markerPath]),'Tracked release path')
  if(!C.exists(dir)){
   fs.mkdirSync(dir,{mode:0o700})
   fs.writeFileSync(ignore,'*\n',{flag:'wx',mode:0o600})
  }
  const folder=fs.lstatSync(dir)
  insist(folder.isDirectory()&&folder.uid===uid&&!(folder.mode&0o077)&&folder.dev===stat.dev,'Expected private same-volume release directory')
  insist(!C.exists(path.join(dir,'.git'))&&readOptional(ignore)==='*\n','Unexpected release directory')
  const name=require('node:crypto').randomUUID()+'.released'
  const dest=path.join(dir,name)
  if(!inGit.status)git(root,['check-ignore','-q','--',relative+'/'+name])
  source(rev)
  const current=fs.lstatSync(S.inspect_path(dir))
  insist(current.dev===folder.dev&&current.ino===folder.ino&&!C.exists(dest),'Release destination changed')
  fs.renameSync(marker,dest)
  const moved=fs.lstatSync(dest)
  insist(moved.dev===stat.dev&&moved.ino===stat.ino&&moved.nlink===1&&readOptional(dest)===bytes,'Release uncertain: '+dest)
 }
 function finish(rev,{settled=false,reports=[],verifyHead=false}={}){
  const saved=source(rev)
  insist(settled,'Delivery or recovery pending')
  R.verifyRound(saved,id,undefined,reports)
  reports.forEach(R.reportReader(root,cfg))
  const start=R.roundHeadings(saved).at(-2).index
  const home=os.homedir()
  const receipt='→ '+(zh?'已更新':'Updated')+': '+id+' | '+cfg.notebookPath+'\n  ('+(root.startsWith(home+path.sep)?'~'+root.slice(home.length):root)+')'
  if(verifyHead)verifySaved(root,id,rev,true,false)
  source(rev)
  if(process.platform==='darwin')retireLocal(rev)
  else C.dispose(marker)
  insist(!C.exists(marker)&&readOptional(file)===saved,'Release uncertain')
  const display=(cfg['inline-reply']==='on'?saved.slice(start,saved.lastIndexOf('\n\n---'))+'\n\n':'')+receipt
  if(!verifyHead)return display
  verifySaved(root,id,rev,true,true)
  return {verified:true,receipt:display}
 }
 // The host has already resolved link targets and outstanding answers.
 function archive(rev,{through,linksVerified,priorHash,eras}){
  const old=source(rev)
  insist(isOpen(old)&&linksVerified===true&&nonempty(eras)&&!/[\r\n]/.test(eras),'Unverified archive plan')
  const hs=R.roundHeadings(old),at=hs.findIndex(h=>h.ask===through)
  insist(at>=0&&at%2===0&&at+4<hs.length&&hs[at+1].ask===through,'Keep latest round live')
  const suffix=old.slice(hs[0].index,hs[at+2].index)
  for(let i=0;i<=at;i+=2)R.verifyRound(old.slice(0,hs[i+2].end),hs[i].ask)
  const target=C.safePath(root,cfg.notebookPath.replace(/\.md$/i,'')+'.archive.md')
  const original=readOptional(target)
  const before=original??''
  const resumed=before.endsWith(suffix)&&hash(before.slice(0,-suffix.length))===priorHash
  if(!resumed){
   insist(hash(before)===priorHash&&!before.includes(suffix),'Archive conflict')
   source(rev)
   if(original===null)fs.writeFileSync(target,suffix,{flag:'wx',mode:0o600})
   else writeChanged(target,original,before+suffix)
  }
  const expected=resumed?before:before+suffix
  insist(readOptional(target)===expected,'Archive mismatch')
  const prefix=old.slice(0,hs[0].index)
  insist((prefix.match(/^(Archived eras|封存紀錄):/gm)||[]).length===1,'Missing archive navigation')
  const next=prefix.replace(/^(Archived eras|封存紀錄):.*/m,(_,k)=>k+': '+eras)+old.slice(hs[at+2].index)
  insist(isOpen(next)&&readOptional(target)===expected,'Resume archive manually')
  return save(old,next)
 }
 // Host memory only. A bare activation is not a new request.
 function pending(rev){
  const s=source(rev),h=R.roundHeadings(s).at(-1)
  insist(isOpen(s)&&!R.inspectIntake(check,[],R.reportReader(root,cfg)).notes.length,'Reconcile first')
  const body=s.slice(h.end).replace(/^(?:\r?\n)+|(?:\r?\n)+$/g,'')
  insist(/^\+ [^\s]/.test(body)&&!/^\s*(?:```|~~~)|^#{1,6} |^\+ (?:noag|nolog|off|skip|noop):|^---\s*$/m.test(body),'Inspect complex input privately')
  const items=body.slice(2).split(/(?:\r?\n)+\+ /)
  insist(items.every(x=>recordable(x)&&redact(x)===x)&&source(rev)===s,'Check input privately')
  return items
 }
 return {pending,archive,revision:()=>hash(check()),capture,close,finish,intake:()=>R.inspectIntake(check,[],R.reportReader(root,cfg))}
}
// Read-only check of the retained close revision. Never acquire or release an owner.
function verifySaved(root,id,revision,head=false,released=false){
 const cfg=hostSettings(root)
 insist(cfg['assist-mode']!=='off','Disabled')
 const file=C.safePath(root,cfg.notebookPath)
 const bytes=readOptional(file,null)
 insist(bytes && hash(bytes)===revision,'Revision mismatch')
 R.verifyRound(bytes.toString('utf8'),id)
 if(head){
  insist(git(root,['rev-parse','--show-toplevel'])===root,'Wrong checkout')
  const oid=git(root,['hash-object','--no-filters','--stdin'],{input:bytes})
  insist(oid && oid===git(root,['rev-parse','--verify','HEAD:'+cfg.notebookPath]),'HEAD mismatch')
 }
 if(released)insist(!C.exists(C.safePath(root,cfg.markerPath)),'Active owner')
 insist(bytes.equals(readOptional(file,null)),'Revision changed')
 return true
}
// One call per boundary. Never retry a partially completed write.
function record(root,mode,{session,ask,revision,data}){
 insist(['begin','seal'].includes(mode)&&/^[a-f0-9]{64}$/.test(revision)&&data,'Invalid request')
 if(mode==='begin'){
  insist(Array.isArray(data.messages)&&data.messages.length&&data.messages.every(recordable),'Missing input')
  const flags=R.startupIntake(root,[],true,true)
  insist(flags.ask===ask&&flags.ticket===revision&&flags.clear&&!flags.questions&&flags.waiting,'Reconcile first')
  const b=bind(root,session,ask,mode)
  const rev=b.revision()
  insist(b.intake().clear&&hash(JSON.stringify([hostSettings(root),readOptional(C.safePath(root,flags.settings.notebookPath))]))===revision,'Changed intake')
  return {revision:b.capture(rev,data.messages)}
 }
 const b=bind(root,session,ask,mode)
 const saved=b.close(revision,data)
 verifySaved(root,ask,saved)
 insist(b.revision()===saved,'Changed after close')
 return {verified:true,revision:saved}
}
module.exports={bind,excerpt,redact,verifySaved,record}
