'use strict'

// Pure selection. The host owns network access, attribution and checked writes.
const installed = require('../package.json').version
const day = date => date.toISOString().slice(0, 10)
function schedule(value, now = new Date()) {
  if (value != null) {
    if (typeof value !== 'string') return { due: false, invalid: true }
    const date = new Date(value)
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
        !Number.isFinite(+date) || day(date) !== value) return { due: false, invalid: true }
    if (value > day(now)) return { due: false }
  }
  const next = new Date(now)
  next.setUTCDate(next.getUTCDate() + 7)
  return { due: true, next: day(next) }
}
function version(text) {
  const m = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-([\w.-]+))?(?:\+([\w.-]+))?$/.exec(text)
  if (!m) return
  const pre = m[4]?.split('.') || []
  if ([...pre, ...(m[5]?.split('.') || [])].some(x => !x || x.includes('_')) ||
      pre.some(x => /^0\d+$/.test(x))) return
  return [...m.slice(1, 4), ...pre]
}
function compare(a,b) {
  for (let i=0; i<Math.max(a.length,b.length); i++) {
    if (a[i] === b[i]) continue
    if (a[i] === undefined) return i === 3 ? 1 : -1
    if (b[i] === undefined) return i === 3 ? -1 : 1
    const numeric = [a[i], b[i]].map(x => /^\d+$/.test(x))
    if (numeric[0] !== numeric[1]) return numeric[0] ? -1 : 1
    if (numeric[0]) return BigInt(a[i]) < BigInt(b[i]) ? -1 : 1
    return a[i] < b[i] ? -1 : 1
  }
  return 0
}
function newer(releases, current=installed) {
  const prefix = 'agentflow-v'
  let best = version(current), found
  if (!best || !Array.isArray(releases)) throw Error('Cannot verify Agentflow release identity')
  for (const r of releases) {
    if (r?.draft !== false || typeof r.tag_name !== 'string' || !r.tag_name.startsWith(prefix)) continue
    const v = r.tag_name.slice(prefix.length), parts = version(v)
    if (!parts || compare(parts,best)<=0 || !Array.isArray(r.assets) ||
        !r.assets.some(a => a?.name === 'agentflow-'+v+'.zip')) continue
    best=parts
    found={installed:current, available:v, url:'https://github.com/agfnow/agentflow/releases/tag/'+r.tag_name}
  }
  return found
}
module.exports = {schedule,newer}

// Call after intake and attribution. Reserve before network so failure is throttled too.
function reserve(root,context,now=new Date()){
 if(context!=='recorded-host-after-intake')return {due:false}
 const {discover}=require('./config'),C=require('./feature-common')
 const {file,value,settings,source}=discover(root)
 if(settings['assist-mode']==='off')return {due:false}
 const result=schedule(value.next_update_date,now)
 if(!result.due)return result
 const fs=require('node:fs'),guard=file+'.update.owner'
 const lock=fs.openSync(guard,'wx',0o600)
 try{
  const current=discover(root)
  C.insist(current.file===file&&source.equals(current.source),'Update routing or source changed')
  const old=source.toString('utf8')
  // Change only the unique, literal top-level key. Never reserialize user settings.
  const key=/"next_update_date"\s*:\s*(?:null|"\d{4}-\d\d-\d\d")/g
  let next
  if(value.next_update_date===undefined)next=old.replace('{','{"next_update_date":"'+result.next+'",')
  else{
   C.insist(old.match(key)?.length===1,'Ambiguous update key. Retain existing configuration.')
   next=old.replace(key,m=>m.replace(/(null|".{10}")$/,'"'+result.next+'"'))
  }
  const parsed=require('./platform').parse_json(next)
  C.insist(parsed.next_update_date===result.next,'Unsafe update replacement')
  C.writeChanged(file,old,next)
  return result
 }finally{
  const id=fs.fstatSync(lock)
  fs.closeSync(lock)
  const after=fs.lstatSync(guard)
  C.insist(after.dev===id.dev&&after.ino===id.ino&&after.size===0,'Update guard changed')
  fs.unlinkSync(guard)
 }
}
module.exports.reserve=reserve
