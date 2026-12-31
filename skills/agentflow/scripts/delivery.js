'use strict'
const {git,insist,checkHooks}=require('./feature-common')
const {require_host_for_protected_ref}=require('./platform')
const {hostSettings}=require('./config')
// Inspect a candidate built off-ref. This helper never grants approval or advances Git.
function inspect(root,{ref,old,candidate,owned,remote,outgoing=[],recordsApproved=false}){
 const read=args=>git(root,['--no-replace-objects',...args])
 checkHooks(root,Boolean(remote))
 const cfg=hostSettings(root)
 insist(cfg['assist-mode']!=='off' && cfg[remote?'auto-push':'auto-commit']==='on','Automatic action disabled')
 insist([old,candidate,...outgoing].every(x=>/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/.test(x)),'Exact IDs required')
 insist(ref.startsWith('refs/heads/') && read(['symbolic-ref','HEAD'])===ref,'Ref mismatch')
 read(['check-ref-format',ref])
 insist(read(['rev-parse',ref])===(remote?candidate:old),'Ref changed')
 require_host_for_protected_ref(git,root,old,ref)
 const commits=read(['rev-list','--reverse',old+'..'+candidate]).split('\n')
 insist(commits.length&&commits.at(-1)===candidate,'No candidate')
 if(remote){
  insist(/^[a-zA-Z0-9_][\w.-]*$/.test(remote.name),'Invalid remote')
  const dest=read(['remote','get-url','--push','--all',remote.name])
  insist(!/[\r\n]/.test(dest)&&dest===remote.url&&old===remote.observedTip,'Destination changed')
  insist(JSON.stringify(commits)===JSON.stringify(outgoing),'Unattributed outgoing history')
 }else insist(commits.length===1,'Use host for multi-commit integration')
 let parent=old
 const changed=new Set()
 for(const commit of commits){
  insist(read(['show','-s','--format=%P',commit])===parent,'Nonlinear history requires host')
  for(const name of read(['diff','--no-renames','--name-only','-z',parent,commit]).split('\0').filter(Boolean)){
   insist(owned.includes(name)&&!name.endsWith('.owner'),'Unattributed path')
   if(remote && ['.agentflow',cfg.agDir].some(dir=>name===dir||name.startsWith(dir+'/')))
    insist(recordsApproved===true,'Record publication requires separate destination approval')
   changed.add(name)
  }
  parent=commit
 }
 insist(changed.size>0,'Empty delivery')
 if(!remote)insist(!read(['diff','--cached','--name-only','-z',old,'--',...changed]),'Reconcile overlapping staging')
 return {count:commits.length,paths:changed.size}
}
module.exports={inspect}
