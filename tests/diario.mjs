import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import vm from 'node:vm'
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8')
const startup=read('diario/app.js').split('const $=')[0]
const registrations=[]
const mockWorker={register:path=>{
 registrations.push(new URL(path,'https://example.org/mimo/diario/').href)
 return Promise.resolve()
}}
vm.runInNewContext(startup,{window:{isSecureContext:true},navigator:{serviceWorker:mockWorker}})
vm.runInNewContext(startup,{window:{isSecureContext:false},navigator:{serviceWorker:mockWorker}})
vm.runInNewContext(startup,{window:{isSecureContext:true},navigator:{}})
assert.deepEqual(registrations,['https://example.org/mimo/sw.js'])
const storage=new Map()
const localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}
const key='mimo-focus-native-v1'
const NOW=Date.now()
let now=NOW
class Clock extends Date{constructor(...args){super(...(args.length?args:[now]))}static now(){return now}}
function instance(){
 const context=vm.createContext({window:{addEventListener(){}},navigator:{},btoa,atob,TextEncoder,TextDecoder,URL,location:{href:'https://example.org/mimo/diario/'},localStorage,setInterval(){},crypto,Date:Clock,toast(){},closeSheet(){},render(){}})
 const run=code=>vm.runInContext(code,context)
 for(const path of ['quality','rotina','vida','rede','turma'])run(read('diario/'+path+'.js'))
 return run
}
const today=instance()('day()')
const old={version:1,xp:20,history:[],ritual:{date:today,items:[{id:'abc',text:'Leitura',done:false}]},world:{coins:10,earned:10,owned:['original'],ledger:[]}}
localStorage.setItem(key,JSON.stringify(old))
const a=instance(),b=instance()
assert.equal(a('data.tasks[0].title'),'Leitura')
assert.equal(a("data.session={id:'s1',date:day(),end:Date.now()+60000};save()"),true)
assert.equal(b('save()'),false)
assert.equal(b('data.session.id'),'s1')
a("data.session=null;save({id:'s1',type:'focus',at:Date.now(),subject:'Geral',xp:10,minutes:1,seconds:60})")
b("save({id:'s1',type:'focus',at:Date.now(),subject:'Geral',xp:10,minutes:1,seconds:60})")
const root=JSON.parse(storage.get(key))
assert.equal(root.history.length,1)
assert.equal(root.xp,30)
assert.equal(root.world.coins,12)
assert.deepEqual(root.world.owned,['original'])
assert.equal(a('focusSeries().observations.focus[0].value'),1)
a("schedule(day(1),'Lista','Probabilidade');save()")
now+=86400000
assert.equal(instance()('data.tasks[0].title'),'Lista')
assert.equal(instance()('data.logs.length'),1)
const test=instance()
assert.equal(test("parseRoutine({schema:'preco-do-nao.weekly-review/1',entries:[{goal:'Renda',date:day(),area:'money'},{goal:'Lista',date:day(),area:'knowledge',salary:800}]}).length"),1)
assert.throws(()=>test("parseRoutine({schema:'full-backup',entries:[]})"))
assert.equal(test("Quality.baseline([],day()).ok"),false)
assert.equal(test("Quality.baseline(Array.from({length:20},(_,i)=>({date:day(i-19),value:i+1})),day()).ok"),true)
const assets=JSON.parse(read('sw.js').match(/const DAILY=(\[.*?\]);/)[1])
for(const p of assets)assert(existsSync(new URL('../'+p,import.meta.url)),p)
for(const [,p] of read('diario/index.html').matchAll(/script src="([^"]+)"/g))assert(assets.includes('./diario/'+p))
console.log('OK · histórico, retomada, duas abas, virada do dia, privacidade, qualidade e cache')
const url=test("cardURL(makeCard({id:'0123456789abcdefabcd',name:'João',goal:'Um dia',pet:0,color:0}))")
const payload=JSON.parse(Buffer.from(url.split('#card=')[1],'base64').toString())
assert.equal(payload.name,'João')
for(const field of ['tasks','check','notes','sleep','history','xp','world','salary'])assert(!(field in payload))
assert.equal(test('decodeCard('+JSON.stringify(url)+').name'),'João')
assert.throws(()=>test("decodeCard('bad')"))
assert.throws(()=>test("decodeCard(cardURL({...makeCard(getClub().me),totals:[99999,2,3]}))"))
const {candidates}=await import('../tools/exportar-rotina.mjs')
const clean=candidates({version:2,cfg:{salary:987654},daily:{entries:[
 {area:'money',goal:'Conta',date:today},{area:'other',goal:'Salário R$ 987654',date:today},
 {area:'technical',goal:'Exercícios',date:today,evidence:'987654',next:'987654',status:'done'}]}})
assert.equal(clean.length,1)
assert(!JSON.stringify(clean).includes('987654'))
assert.equal(test('parseRoutine('+JSON.stringify({schema:'mimo.routine/1',entries:clean})+')[0].text'),'Exercícios')
assert.equal(test('parseRoutine('+JSON.stringify({schema:'mimo.routine/1',entries:clean.concat(clean)})+').length'),1)
test("var incoming=[{id:'item',date:'2026-12-13',text:'Lista',subject:'Geral',done:true}], current={'2026-12-13':[{...incoming[0],done:false}]}")
assert.equal(test('planImport(incoming,{}).length'),1)
assert.equal(test("planImport(incoming,{'2026-12-13':incoming}).length"),0)
assert.equal(test("var copyTask=planImport(incoming,current)[0]; copyTask.previous.done"),false)
assert.notEqual(test('copyTask.id'),'item')
assert.equal(test("current['2026-12-13'].push(copyTask);planImport(incoming,current).length"),0)
