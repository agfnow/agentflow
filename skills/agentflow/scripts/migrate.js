'use strict'
// Only an in-place mapping for an established, idle, single-writer checkout.
const fs=require('node:fs'), path=require('node:path'), os=require('node:os')
const {randomUUID,createHash}=require('node:crypto')
const C=require('./feature-common'), S=require('./platform'), config=require('./config')
const hash=b=>createHash('sha256').update(b).digest('hex')
function check(ok,reason){
  if(!ok)throw Object.assign(Error(reason),{migrationReason:reason})
}
function migrate(root,apply=false){
  const c=config.discover(root,{forMigration:true})
  const original=c.source.toString('utf8'),file=c.file,stat=S.checked_file(file)
  const same=JSON.stringify(c.original)===JSON.stringify(c.value)
  const name=c.settings['notebook-name']??config.defaultNotebookName(root)
  const rel=path.posix.join(c.agDir,name),marker=S.safe_path(root,path.posix.join(c.agDir,'.'+name+'.owner'))
  const dir=path.dirname(file)
  check(!C.exists(marker)&&!C.exists(path.join(dir,'.init-pending.owner')),'Existing owner; reconcile first')
  check(!fs.readdirSync(dir).some(n=>n.endsWith('.owner')),'Resolve retained ownership first')
  check(C.git(root,['rev-parse','--show-toplevel'])===root&&!C.exists(path.join(root,'.git','commondir')),'Use main checkout root')
  const markerRel=path.relative(root,marker)
  const ignored=()=>{
    const r=C.git(root,['check-ignore','-q','--',markerRel],{allowFailure:true})
    check([0,1].includes(r.status),'Check project Git root and owner exclusion')
    return r.status===0
  }
  check(!C.git(root,['ls-files','--',markerRel]),'Tracked owner path')
  if(same){
    config.route(root)
    if(ignored())return {status:'current',changed:false}
  }
  check(c.original.switches && Object.hasOwn(c.original.switches,'ag-dir')&&stat.nlink===1,'Verify original routing and file identity')
  check(!(c.settings['gate-design']==='on'&&c.settings['plan-mode']==='off'),'Resolve conflicting design gate')
  const note=S.safe_path(root,rel)
  const text=C.readOptional(note)
  check(text&&S.checked_file(note).nlink===1,'Missing or linked history; host review required')
  const R=require('./rounds'),last=R.roundHeadings(text).at(-1)
  check(last && /^(Ask|提問)$/.test(last.label)&&/^A-\d{3,}$/.test(last.ask),'Reconcile interrupted history')
  // Refuse lossy reserialization of extension values (large integers, exponents, precision).
  for(const [literal] of original.matchAll(/"(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?(?:[Ee][+-]?\d+)?/g)){
    if(literal[0]!=='"')check(JSON.stringify(Number(literal))===literal,'Noncanonical number; use lossless host migration')
  }
  if(!same)check(!text.slice(last.end).trim() && !R.inspectIntake(()=>text,[],R.reportReader(root,{agDir:c.agDir,notebookPath:rel})).notes.length,'Settle pending work before migration')
  if(!apply)return {status:'migration-required',changed:false,settings:!same,ownerExclude:!ignored()}
  check(c.settings['assist-mode']!=='off','Disabled project; owner review required')
  check(C.git(root,['ls-files','--error-unmatch','--',path.relative(root,file)],{allowFailure:true}).status===0,'Settings must be tracked for automatic migration')
  check(!C.git(root,['status','--porcelain','--',path.relative(root,file)]),'Commit or reconcile settings changes first')
  if(!ignored()){
    const ex=C.git(root,['rev-parse','--path-format=absolute','--git-path','info/exclude'])
    S.inspect_path(ex)
    check(ex===path.join(root,'.git','info','exclude')&&(!C.exists(ex)||S.checked_file(ex).nlink===1),'Verify main Git exclude file')
    check(!C.exists(marker)&&C.readOptional(note)===text&&fs.readFileSync(file).equals(c.source),'Recheck project before repair')
    C.localExclude(root,'/'+markerRel.split(path.sep).join('/'))
    check(ignored(),'Local owner rule added but overridden; reconcile Git rules before proceeding')
    if(same)return {status:'migrated',changed:true,ownerExclude:true,settings:false}
  }
  const home=fs.realpathSync(os.homedir())
  check(home!==root&&!home.startsWith(root+path.sep),'Backup would be inside checkout')
  check(C.git(home,['rev-parse','--is-inside-work-tree'],{allowFailure:true}).status!==0,'Backup home belongs to Git')
  check(C.git(root,['check-ignore','-q','--',path.relative(root,marker)],{allowFailure:true}).status===0,'Restore the exact local owner exclusion first')
  const backup=fs.mkdtempSync(path.join(home,'.agf-backup-'))
  const token=JSON.stringify({session:randomUUID(),ask:last.ask,claimed_at:new Date().toISOString(),migration:true})+'\n'
  const guard=()=>{
    check(ours()&&C.readOptional(note)===text,'Ownership or history changed')
    check(!C.exists(path.join(dir,'.init-pending.owner'))&&config.discover(root,{forMigration:true}).file===file,'Routing changed')
  }
  const fd=fs.openSync(marker,'wx',0o600)
  const held=fs.fstatSync(fd)
  try{fs.writeFileSync(fd,token);fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
  function ours(){
    const now=fs.lstatSync(marker,{throwIfNoEntry:false})
    return now&&now.dev===held.dev&&now.ino===held.ino&&now.nlink===1&&C.readOptional(marker)===token
  }
  try{
    guard()
    const copy=path.join(backup,'settings.bak'),next=JSON.stringify(c.value,null,2)+'\n'
    fs.writeFileSync(copy,c.source,{flag:'wx',mode:0o600,flush:true})
    fs.writeFileSync(path.join(backup,'manifest.json'),JSON.stringify({file,original:hash(c.source),expected:hash(next)}),{flag:'wx',mode:0o600,flush:true})
    check(fs.readFileSync(copy).equals(c.source),'Backup failed')
    require('./init').adopt(file,original,next,stat,guard)
    guard()
    check(C.readOptional(file)===next,'Settings readback failed; reconcile backup')
    config.route(root)
    return {status:'migrated',changed:true,backup:path.basename(backup)}
  }finally{
    if(ours())fs.unlinkSync(marker)
    else check(false,'Owner changed; inspect state before retry')
  }
}
module.exports={migrate}
