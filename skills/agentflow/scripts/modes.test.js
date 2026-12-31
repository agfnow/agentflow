const test=require('node:test'), assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {hostSettings}=require('./config')
const {initialize}=require('./init')
function setup(t){
 const root=fs.realpathSync(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'mode-')))
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}))
 fs.mkdirSync(path.join(root,'.agentflow'))
 const file=path.join(root,'.agentflow/ag.json')
 const save=s=>fs.writeFileSync(file,JSON.stringify({switches:{'saving-mode':'off','save-evidence':'off',...s},hooks:'secret'}))
 return {root,file,save}
}
test('live modes, defaults, minimal projection, duplicates and explicit refusal',t=>{
 const {root,file,save}=setup(t)
 for(const mode of [undefined,'off','low','mid'])for(const guide of [undefined,'off','on']){
  save({'assist-mode':mode,'writing-guide':guide})
  const p=hostSettings(root)
  assert.equal(p['assist-mode'],mode??'mid')
  assert(!JSON.stringify(p).includes('secret'))
  if(mode==='off'){
    assert.deepEqual(p,{'assist-mode':'off'})
    assert.throws(()=>initialize({cwd:root}),/disabled/)
  }else assert.equal(p['writing-guide'],guide??'on')
 }
 for(const s of [{'assist-mode':'high'},{'assist-mode':null},{'writing-guide':true}]){
  save(s);assert.throws(()=>hostSettings(root),/Unsupported/)
 }
 save({})
 fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace('"saving-mode"', '"assist-mode":"off","assist-mode":"low","saving-mode"'))
 assert.throws(()=>hostSettings(root))
})
test('UTC month rollover and failure throttle',()=>{
 const {schedule}=require('./update')
 const next=schedule(null,new Date('2026-12-29T23:59:00Z')).next
 assert.equal(next,'2027-01-05')
 assert.deepEqual(schedule(next,new Date('2027-01-04T23:59Z')),{due:false})
})
test('atomic update reservation precedes external failure, excluded contexts leave no trace',t=>{
 const {root,file,save}=setup(t),{reserve}=require('./update')
 const now=new Date('2028-02-28T15:00Z'),ctx='recorded-host-after-intake'
 save({'assist-mode':'off'})
 assert.equal(reserve(root,ctx,now).due,false)
 save({})
 const old=fs.readFileSync(file)
 for(const scope of ['private','isolated','delegate','walkthrough','read-only',undefined])assert.equal(reserve(root,scope,now).due,false)
 assert.deepEqual(fs.readFileSync(file),old)
 fs.writeFileSync(file+'.update.owner','foreign')
 assert.throws(()=>reserve(root,ctx,now),/EEXIST/)
 fs.unlinkSync(file+'.update.owner')
 assert.deepEqual(reserve(root,ctx,now),{due:true,next:'2028-03-06'})
 const once=fs.readFileSync(file)
 assert.equal(reserve(root,ctx,now).due,false)
 assert.deepEqual(fs.readFileSync(file),once)
 assert.equal(reserve(root,ctx,new Date('2028-03-06')).next,'2028-03-13')
})
test('route exposes only active mode, locale and guide',async t=>{
 const {root,save}=setup(t)
 for(const m of ['low','off','mid']){
  save({'assist-mode':m,'use-lang':'zh-tw'})
  const r=require('node:child_process').execFileSync(process.execPath,[require.resolve('./agf'),'route'],{cwd:root})
  assert.deepEqual(JSON.parse(r),m==='off'?{mode:m}:{mode:m,guide:'on',locale:'zh-tw'})
 }
})
