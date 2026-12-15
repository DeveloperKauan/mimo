'use strict'
const key='mimo-focus-native-v1'
const day=(i=0)=>{let d=new Date();d.setDate(d.getDate()+i);return localDate(d)}
function localDate(d){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function uid(){return crypto.randomUUID()}
function readRoot(){
 const raw=localStorage.getItem(key)
 if(!raw)return {version:1,history:[],agenda:{},xp:0}
 const root=JSON.parse(raw)
 if(root.version!==1||!Array.isArray(root.history))throw Error('Backup incompatível')
 return root
}
function loadDay(root){
 const d=root.diario||{},date=d.session?.date||day()
 const tasks=(root.ritual?.date===date?root.ritual.items:root.agenda?.[date]||[]).map(t=>({...t,title:t.text,subject:t.subject||'Geral'}))
 const logs=root.history.filter(h=>h.type==='focus').map(h=>({day:localDate(new Date(h.at)),sec:h.seconds??Math.round(h.minutes*60),subject:h.subject||'Geral'}))
 const idx=tasks.findIndex(t=>t.id===d.selected)
 return {...d,animal:[0,1,2].includes(d.animal)?d.animal:0,look:[0,1,2].includes(d.look)?d.look:1,date,tasks,logs,idx:idx>=0?idx:d.selected===null&&date===d.date?-1:tasks.findIndex(t=>!t.done),checks:d.checks||{},check:d.checks?.[day()],min:Number.isInteger(d.min)&&d.min>0&&d.min<=99?d.min:25,plans:Array.isArray(d.plans)?d.plans:[],later:d.later||{},habits:d.habits||{},revision:d.revision||0}
}
function daySignature(root,d){return JSON.stringify([root.ritual?.date===d?root.ritual.items:root.agenda?.[d],root.timer?.end])}
let snapshot
let data,page='today',msgs,local=true
try{const root=readRoot();data=loadDay(root);snapshot=daySignature(root,data.date)}catch{local=false;data=loadDay({history:[]})}
function credit(root,entry){
 if(root.history.some(x=>x.id===entry.id))return
 root.history.push(entry)
 if(!entry.xp)return
 root.xp=(root.xp||0)+entry.xp
 const w=root.world,m=entry.minutes
 if(!w)return
 const amount=m*2+(m>=60?30:m>=45?20:m>=25?10:m>=15?5:0)
 w.coins=(w.coins||0)+amount;w.earned=(w.earned||0)+amount
 w.ledger=[...(w.ledger||[]),{amount,at:entry.at,label:'Foco: '+m+' min'}].slice(-100)
}
function save(entry){
 try{
 if(!local)throw Error()
 const root=readRoot()
 if(daySignature(root,data.date)!==snapshot||(root.diario?.revision||0)!==data.revision){
 data=loadDay(root);snapshot=daySignature(root,data.date);closeSheet();render();toast('Atualizado em outra janela. Confira e tente de novo.');return false
 }
 if(entry)credit(root,entry)
 const {tasks,logs,idx,check,...rest}=data
 if(check)data.checks[check.day]=check
 root.agenda??={}
 root.agenda[data.date]=tasks.map(t=>{t.id||=uid();return {...t,text:t.title}})
 if(data.date===day())root.ritual={date:data.date,items:root.agenda[data.date]}
 for(const [date,list] of Object.entries(data.later)){
 const dest=root.agenda[date]??=[]
 for(const t of list)if(!dest.some(e=>e.id===t.id))dest.push(t)
 }
 root.diario={...rest,later:{},selected:tasks[idx]?.id??null,revision:data.revision+1}
 localStorage.setItem(key,JSON.stringify(root))
 data.revision++;data.later={}
 if(entry||(!data.session&&data.date!==day()))data=loadDay(root)
 snapshot=daySignature(root,data.date)
 return true
 }catch{toast('Não foi possível salvar. Verifique o espaço no aparelho.');return false}
}
function refreshDay(){
 if(!local)return
 try{const root=readRoot()
 if(daySignature(root,data.date)!==snapshot||(root.diario?.revision||0)!==data.revision||(!data.session&&data.date!==day())){
 data=loadDay(root);snapshot=daySignature(root,data.date);closeSheet();render()
 }}catch{toast('Dados indisponíveis neste navegador.')}
}
window.addEventListener('storage',e=>{if(e.key===key)refreshDay()})
window.addEventListener('pageshow',refreshDay)
setInterval(refreshDay,30000)
