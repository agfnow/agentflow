'use strict'
const {legacySetting}=require('./config')
const object=x=>x!==null && typeof x==='object' && !Array.isArray(x)

// In-memory projection only. Provenance, ownership, paths, backups and writes
// remain the host's responsibility. Never stamp an unrecognized old shape.
function mapSettings(source) {
  if (!object(source) || (source.switches!==undefined && !object(source.switches)))
    throw Error('Invalid project settings object')
  const v=source['schema-version']
  const target=require('../assets/.agentflow/ag.json')['schema-version']
  if (v!==undefined && v!=='aglite-5' && !(Number.isInteger(v) && v>=9 && v<=target))
    throw Error(v===8 ? 'Version 8 needs separate provenance and migration' : 'Unsupported schema-version')
  const next=structuredClone(source)
  const s=next.switches ??= {}
  for (const [old,key] of [['auto-format','pretty-print'],['skip-asker','omit-asker'],
    ['skip-run','omit-run'],['skip-wip','omit-wip'],['skip-plan','plan-mode']]) {
    if (!Object.hasOwn(s,old)) continue
    if (!['on','off'].includes(s[old])) throw Error('Invalid '+old)
    const value=old==='skip-plan' ? (s[old]==='on'?'off':'optional') : s[old]
    if (Object.hasOwn(s,key) && s[key]!==value) throw Error('Conflict between '+old+' and '+key)
    s[key]=value
    delete s[old]
  }
  for (const k of ['save-evidence','saving-mode']) if (!Object.hasOwn(s,k)) s[k]='off'
  for (const k of ['save-evidence','saving-mode','omit-asker','omit-run','omit-wip','pretty-print',
    'auto-commit','auto-push','gate-design','gate-tracker','inline-reply'])
    if (Object.hasOwn(s,k) && !['on','off'].includes(s[k])) throw Error('Invalid '+k)
  const routes=new Map([['external-first','external'],['native-first','native'],['host-only','host']])
  if (routes.has(s['review-order'])) s['review-order']=routes.get(s['review-order'])
  for (const [k,allowed] of [['plan-mode',['must','optional','off']],['review-order',['external','native','host']],
    ['plan-order',['external','native','host','3ways']],['gate-risk',['off','high']]])
    if (Object.hasOwn(s,k) && !allowed.includes(s[k])) throw Error('Invalid '+k)
  const legacy=legacySetting(next)
  if (legacy) throw Error('Verify original version 8 provenance before mapping '+legacy)
  if (v!==undefined) next['schema-version']=target
  return next
}
module.exports={mapSettings}
