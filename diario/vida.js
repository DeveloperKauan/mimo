const action=(label,call)=>'<button class="route" onclick="'+esc(call)+'">'+esc(label)+icon('next')+'</button>'
function homeExtras(){
 
 return reminder()+'<section class="extras">'+action('Agenda · planejar outro dia','agenda()')+action('Diário · sono e energia','health()')+action('Projetos e hábitos','projects()')+'<a href="../foco.html#unlock">Desafios e proteção ↗</a>'+action('Perfil e dados','profile()')+'</section>'
}
function sheetForm(title,fields,submit,label='Salvar'){
 open(title,'<form id="entry">'+fields+'<button class="prime sp">'+label+'</button></form>')
 $('entry').onsubmit=e=>{e.preventDefault();submit(Object.fromEntries(new FormData(e.currentTarget)))}
}
function field(label,name,value='',attrs='required maxlength="90"'){
 return '<label>'+label+'<input name="'+name+'" value="'+esc(value)+'" '+attrs+'></label>'
}
function persist(){if(save()){closeSheet();render();return true}}
function schedule(date,title,subject,extra={}){
 const t={id:uid(),text:title,title,subject,done:false,...extra}
 if(date===day()){data.idx=data.tasks.push(t)-1}
 else (data.later[date]??=[]).push(t)
 return t
}
function tomorrow(){
 const t=task()
 if(!t)return closeSheet()
 sheetForm('De onde continuar?',field('Amanhã','next',t.title),v=>{
 if(!v.next.trim())return
 const date=day(1)
 data.tasks.splice(data.idx,1)
 data.idx=data.tasks.findIndex(x=>!x.done)
 schedule(date,v.next.trim(),t.subject,{id:t.id,project:t.project})
 if(persist())toast('Agendado para amanhã')
 },'Deixar para amanhã')
}
function agenda(date=day(1)){
 
 sheetForm('Agenda',field('Dia','date',date,'type="date" min="'+day()+'" required')+'<div id="pending"></div>'+field('Tarefa','title')+field('Matéria','subject','','maxlength="22"'),v=>{
 if(!v.title.trim())return
 schedule(v.date,v.title.trim(),v.subject.trim()||'Geral')
 if(persist())toast('Tarefa agendada')
 },'Agendar')
 const show=d=>{$('pending').innerHTML=(d===day()?data.tasks:readRoot().agenda?.[d]||[]).map((x,i)=>action((x.done?'✓ ':'')+(x.title||x.text),d===day()?'editTask('+i+')':'editFuture('+i+')')).join('')||'<p class="sub">Dia livre</p>'}
 show(date);$('entry').elements.date.onchange=e=>show(e.target.value)
}
function health(){
 const c=data.check||{}
 sheetForm('Como foi seu dia?',field('Horas de sono','sleep',c.sleep??'','type="number" step="0.25" min="0" max="24" inputmode="decimal"')+field('Energia de 1 a 5','energy',c.energy??'','type="number" min="1" max="5" inputmode="numeric"')+memo('O que você fez?', 'note',c.note)+memo('O que aprendeu?', 'lesson',c.lesson),v=>{
 data.check={...c,day:day(),...v};persist()
 })
}
function projects(){
 const allTasks=Object.values(readRoot().agenda||{}).flat()
 const entries=data.plans.map((p,i)=>{
 const count=allTasks.filter(t=>t.project===p.id&&t.done).length
 return '<div class="plan"><small>'+esc(p.kind)+' · '+count+' etapas feitas</small><b>'+esc(p.name)+'</b><p>'+esc(p.step)+'</p>'+action(p.kind==='Leitura'?'Revisar hoje':'Fazer hoje','usePlan('+i+')')+action('Editar e agendar','newPlan('+i+')')+'</div>'
 })
 open('Projetos e hábitos','<button class="prime" onclick="newPlan()">Adicionar</button>'+entries.join('')+(entries.length?'':'<p class="sub">Escolha um projeto ou hábito e defina um passo pequeno para hoje.</p>'))
}
function memo(label,key,val=''){
 return '<label>'+label+'<textarea name="'+key+'" maxlength="1600" rows="3">'+esc(val)+'</textarea></label>'
}
function newPlan(index=-1){
 const p=data.plans[index]||{},kinds=['Projeto','Hábito','Leitura','Ideia','Oportunidade','Treino']
 sheetForm(index<0?'Novo registro':'Editar passo','<label>Tipo<select name="kind">'+kinds.map(k=>'<option '+(p.kind===k?'selected':'')+'>'+k+'</option>').join('')+'</select></label>'+field('Nome','name',p.name,'required maxlength="22"')+field('Próximo passo','step',p.step)+field('Revisão ou reteste','due',p.due,'type="date"')+'<details><summary>Fonte, hipótese e aprendizado</summary>'+field('Fonte','source',p.source,'maxlength="300"')+memo('O que quer testar?', 'hypothesis',p.hypothesis)+memo('Resultado e aprendizado','note',p.note)+'</details>',v=>{
 if(!v.name.trim()||!v.step.trim())return
 const next={...v,id:p.id||uid()}
 if(index<0)data.plans.push(next)
 else data.plans[index]=next
 if(save()){render();projects()}
 })
 if(index>=0)$('sheet').insertAdjacentHTML('beforeend',action('Arquivar','archivePlan('+index+')'))
}
function reminder(){
 const i=data.plans.findIndex(p=>(p.kind==='Hábito'||p.due&&p.due<=day())&&p.skipped!==day()&&!data.tasks.some(t=>t.project===p.id))
 if(i<0)return ''
 const p=data.plans[i]
 return '<div class="prompt"><small>'+esc(p.kind)+' · '+esc(p.name)+'</small><b>'+esc(p.step)+'</b><div><button onclick="usePlan('+i+')">Usar hoje</button><button onclick="skipPlan('+i+')">Agora não</button></div></div>'
}
function skipPlan(i){data.plans[i].skipped=day();persist()}
function archivePlan(i){(data.archived??=[]).push(...data.plans.splice(i,1));if(save()){render();projects()}}
function usePlan(i){
 const p=data.plans[i],j=data.tasks.findIndex(t=>t.project===p.id)
 if(j<0)schedule(day(),p.step,p.name,{project:p.id})
 else if(data.tasks[j].done)return open('Já feito hoje','<p>Você já concluiu este passo.</p>'+action('Voltar','projects()'))
 else data.idx=j
 if(p.due&&p.due<=day())p.due='';if(persist())go('today')
}
function reportExtras(){
 return '<section class="extras">'+action('Últimos 28 dias','calendarView()')+action('Revisão semanal','review()')+action('Comparar semanas e testar mudanças','analysisView()')+action('Projetos, hábitos e leituras','projects()')+action('Perfil e dados','profile()')+'</section>'
}
function calendarView(){
 const days=Array.from({length:28},(_,i)=>day(i-27))
 open('Últimos 28 dias','<div class="calendar">'+days.map(d=>'<button class="'+(total(d)?'activeDay':'')+'" aria-label="'+d+', '+duration(total(d))+'" onclick="dayView(\''+d+'\')">'+d.slice(-2)+'</button>').join('')+'</div><p class="sub">Azul indica foco registrado.</p>')
}
function dayView(d){
 const c=data.checks[d]||{},tasks=readRoot().agenda?.[d]||[]
 open(d.split('-').reverse().join('/'),'<h3>'+duration(total(d))+'</h3>'+data.logs.filter(x=>x.day===d).map(x=>'<p>'+esc(x.subject)+' · '+duration(x.sec)+'</p>').join('')+'<p class="sub">'+esc([c.mood,c.sleep&&c.sleep+' h de sono',c.energy&&'Energia '+c.energy+'/5',c.note,c.lesson].filter(Boolean).join(' · '))+'</p>'+tasks.map(t=>'<p>'+(t.done?'✓ ':'○ ')+esc(t.text)+'</p>').join('')+action('Voltar ao calendário','calendarView()'))
}
function weekly(){
 const agenda=readRoot().agenda||{}
 return Array.from({length:7},(_,i)=>day(i-6)).map(date=>({date,seconds:total(date),completed:(agenda[date]||[]).filter(t=>t.done).length}))
}
function review(){
 const w=weekly(),valid=w.filter(d=>d.seconds>=300)
 const sum=w.reduce((s,d)=>s+d.seconds,0)
 open('Sua semana','<h3>'+duration(sum)+' de foco</h3><p class="sub">'+valid.length+(valid.length===1?' dia':' dias')+' com pelo menos 5 min · '+w.reduce((s,d)=>s+d.completed,0)+' tarefas feitas</p>'+action('Planejar amanhã','agenda()')+action('Exportar resumo em Markdown','exportWeek()'))
}
function backup(){
 const root={sites:[],flash:[],name:'Mimo',xp:0,settings:{focus:25,short:5,long:15,goal:3,unlock:10,strict:true,sound:true,motion:true},timer:{mode:'focus',remaining:1500,total:1500,end:null,task:''},...readRoot()}
 open('Cópia privada','<p class="sub">Inclui tarefas, diário, histórico, itens, projetos e preferências. Guarde o arquivo em local privado. Cartões de outras pessoas ficam de fora. Para restaurar, use Ajustes no Mimo clássico.</p><button class="prime" id="backupNow">Baixar JSON</button>')
 $('backupNow').onclick=()=>downloadFile('Mimo-backup-'+day()+'.json',JSON.stringify(root,null,2))
}
function downloadFile(name,body){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'application/octet-stream'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function exportWeek(){downloadFile('Mimo-'+day()+'.md','# Minha semana no Mimo\n\n'+weekly().map(x=>'- '+x.date+' · '+duration(x.seconds)+' · '+x.completed+' tarefas concluídas').join('\n'))}
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{})
function profile(){
 open('Perfil e dados','<p class="sub">O diário fica neste navegador. Guarde uma cópia antes de trocar de aparelho.</p><div class="extras">'+action('Backup privado','backup()')+action('Exportar tarefas','exportRoutine()')+action('Importar rotina','importRoutine()')+(localStorage.getItem('mimo.before-import')?action('Desfazer última importação','undoImport()'):'')+'<a href="../foco.html#perfil">Perfil, inventário e backup completo ↗</a><a href="../foco.html#plus">Mimo Plus ↗</a><a href="#marca" onclick="closeSheet()">Identidade visual</a></div>')
}
function exportRoutine(){
 const root=readRoot()
 const entries=Object.entries(root.agenda||{}).flatMap(([date,list])=>list.map(t=>({date,id:t.id,goal:t.text,subject:t.subject,done:t.done})))
 downloadFile('Rotina-'+day()+'.json',JSON.stringify({schema:'mimo.routine/1',entries},null,2))
}
function parseRoutine(obj){
 if(!['mimo.routine/1','preco-do-nao.weekly-review/1'].includes(obj.schema)||!Array.isArray(obj.entries)||obj.entries.length>1000)throw Error()
 const seen=new Set(),items=[]
 for(const row of obj.entries){
 if(!row||row.area==='money'||!/^\d{4}-\d\d-\d\d$/.test(row.date)||typeof row.goal!=='string'||!row.goal.trim())continue
 if(localDate(new Date(row.date+'T12:00:00'))!==row.date)continue
 const id=obj.schema==='mimo.routine/1'&&typeof row.id==='string'&&/^[\w-]{1,100}$/.test(row.id)?row.id:'daily-'+row.date
 if(seen.has(id))continue
 seen.add(id)
 items.push({date:row.date,id,text:row.goal.trim().slice(0,90),subject:obj.schema==='mimo.routine/1'&&typeof row.subject==='string'?row.subject.slice(0,22):'Geral',done:row.done===true||row.status==='done'})
 }
 return items
}
function planImport(entries,agenda){
 const known=new Map()
 for(const [date,list] of Object.entries(agenda))for(const t of list)known.set(t.id,{...t,date})
 const result=[]
 for(const row of entries){
 const previous=known.get(row.id)
 if(!previous){result.push(row);continue}
 const signature=t=>JSON.stringify([t.date,t.text??t.title,t.subject||'Geral',!!t.done])
 if(signature(previous)===signature(row))continue
 let hash=2166136261
 for(const ch of row.id+signature(row))hash=Math.imul(hash^ch.codePointAt(0),16777619)
 const id='copy-'+(hash>>>0).toString(36)
 if(!known.has(id)&&!entries.some(t=>t.id===id))result.push({...row,id,previous})
 }
 return result
}
function importRoutine(){
 if(data.session)return toast('Encerre o foco antes de importar.')
 open('Importar rotina','<p>Selecione uma rotina Mimo ou revisão semanal do Preço do Não. Confira o texto das tarefas e deixe valores pessoais de fora.</p><input id="sourceFile" type="file" accept=".json">')
 $('sourceFile').onchange=async e=>{
 try{
 const file=e.target.files[0];if(!file||file.size>1500000)throw Error()
 const entries=parseRoutine(JSON.parse(await file.text()))
 const rows=planImport(entries,{...readRoot().agenda,...data.later,[day()]:data.tasks})
 if(!rows.length)return open('Sem tarefas novas','<p>Nenhum registro compatível para importar.</p>')
 open('Escolha as tarefas','<div id="importList">'+rows.map((t,i)=>'<label class="import"><input type="checkbox" value="'+i+'">'+t.date+' · '+esc(t.text)+' · '+esc(t.subject)+(t.done?' · feita':' · pendente')+(t.previous?'<br>Adicionar cópia e manter a atual de '+esc(t.previous.date)+' · '+esc(t.previous.text??t.previous.title)+' · '+esc(t.previous.subject||'Geral')+(t.previous.done?' · feita':' · pendente'):'')+'</label>').join('')+'</div><button class="prime sp" id="applyImport" >Importar seleção</button>')
 $('applyImport').onclick=()=>{
 const selected=[...document.querySelectorAll('#importList :checked')].map(n=>rows[+n.value])
 if(!selected.length)return toast('Selecione ao menos uma tarefa.')
 try{localStorage.setItem('mimo.before-import',JSON.stringify(readRoot()))}catch{return open('Sem espaço','<p>Importação cancelada. Não foi possível criar a cópia.</p>')}
 const idx=data.idx
 for(const t of selected)schedule(t.date,t.text,t.subject,{id:t.id,done:t.done})
 data.idx=idx
 if(persist()){localStorage.setItem('mimo.import-check',JSON.stringify([readRoot().agenda,readRoot().ritual]));toast('Rotina importada')}
 }
 }catch{open('Arquivo incompatível','<p>Use o JSON de rotina ou da revisão semanal.</p>')}
 }
}
function focusSeries(){
 const q=Quality.clean({metrics:Quality.defaults.filter(x=>['focus','sleep'].includes(x.id))})
 const minutes=new Map()
 for(const log of data.logs)minutes.set(log.day,(minutes.get(log.day)||0)+log.sec/60)
 q.observations.focus=[...minutes].map(([date,value])=>({date,value}))
 q.observations.sleep=Object.entries(data.checks).filter(([,v])=>v.sleep!==''&&Number.isFinite(+v.sleep)).map(([date,v])=>({date,value:+v.sleep}))
 return Quality.clean(q)
}
function analysisView(){
 const q=focusSeries(),fmt=x=>x==null?'Sem dados':x.toLocaleString('pt-BR',{maximumFractionDigits:1})
 const rows=q.metrics.map(m=>{
 const {before,after}=Quality.compare(q,{start:day(-13),end:day(),metric:m.id})
 const unit=m.id==='focus'?' min':' h'
 const describe=x=>x.n?fmt(x.mean)+unit+' · '+x.n+(x.n===1?' dia':' dias'):'Sem registro'
 return '<h3>'+(m.id==='focus'?'Foco':'Sono')+'</h3><p class="sub">Últimos 14 dias · '+describe(after)+'<br>14 anteriores · '+describe(before)+'</p>'
 }).join('')
 const trial=data.trial
 open('Quatro semanas',rows+'<p class="sub">Médias por dia registrado. Dias sem registro ficam de fora.</p>'+(trial?'<b>'+esc(trial.goal)+'</b><p>'+esc(trial.start)+' a '+esc(trial.end)+'</p>'+action('Ver resultado','trialResult()')+action('Encerrar experimento','endTrial()'):action('Testar uma mudança','newTrial()'))+action('Análise detalhada','detailView()'))
}
function newTrial(){
 sheetForm('Próximos 14 dias',field('O que quer testar?','goal','','required maxlength="100" placeholder="Ex. Estudar sem celular por perto"'),v=>{
 if(!v.goal.trim())return
 data.trial={goal:v.goal,start:day(),end:day(13),metric:'focus'};if(save())analysisView()
 })
}
function endTrial(){if(confirm('Encerrar o teste? O histórico de foco será mantido.')){data.trial=null;if(save())analysisView()}}
function trialResult(){
 const t=data.trial,{before,after,delta}=Quality.compare(focusSeries(),t)
 const enough=t.end<day()&&before.n>=5&&after.n>=5
 open('Experimento','<p>'+esc(t.goal)+'</p><p class="sub">Dias registrados antes · '+before.n+'/14<br>Durante o teste · '+after.n+'/14</p><p>'+(enough?'Diferença média de '+delta.toFixed(1)+' min por dia registrado. Outros fatores podem ter influenciado.':'Aguarde o fim dos 14 dias. É preciso ter ao menos cinco dias registrados em cada período.')+'</p>'+action('Voltar','analysisView()'))
}
function detailView(){
 const q=focusSeries(),b=data.baseLine,calc=b?Quality.baseline(q.observations.focus,b.end):null
 open('Variação do foco','<p>Use 20 dias seguidos de foco como referência. Os limites descrevem a variação e não são metas.</p>'+(calc?.ok?'<p class="sub">Média '+calc.center.toFixed(1)+' min<br>Limites '+calc.lcl.toFixed(1)+' a '+calc.ucl.toFixed(1)+' min</p>'+action('Remover referência','changeBase(false)'):action('Fixar 20 dias até ontem','changeBase(true)'))+action('Exportar análise I–MR','exportAnalysis()'))
}
function changeBase(set){
 const b=set?Quality.baseline(focusSeries().observations.focus,day(-1)):null
 if(b&&!b.ok)return open('Referência indisponível','<p>'+esc(b.reason)+'</p>'+action('Voltar','detailView()'))
 data.baseLine=b;if(save())detailView()
}
function exportAnalysis(){
 const q=focusSeries()
 if(data.baseLine)q.baselines.focus=data.baseLine
 const report=Quality.report(q,day(),28)
 report.schema='mimo.quality/1';downloadFile('Mimo-28-dias.json',JSON.stringify(report,null,2))
}
function undoImport(){
 const raw=localStorage.getItem('mimo.before-import')
 if(!raw||data.session)return
 const old=JSON.parse(raw),root=readRoot()
 if(JSON.stringify([root.agenda,root.ritual])!==localStorage.getItem('mimo.import-check')||(old.diario?.revision||0)+1!==root.diario?.revision||JSON.stringify(root.history)!==JSON.stringify(old.history))return open('Há alterações recentes','<p>Para preservar suas alterações, exclua apenas as tarefas que deseja remover na agenda.</p>')
 if(!confirm('Desfazer a última importação de tarefas?'))return
 root.agenda=old.agenda;root.ritual=old.ritual;root.diario.revision++;root.diario.selected=old.diario?.selected
 localStorage.setItem(key,JSON.stringify(root));localStorage.removeItem('mimo.before-import');localStorage.removeItem('mimo.import-check');refreshDay()
}

function editFuture(i){
 const date=$('entry').elements.date.value
 const item=readRoot().agenda?.[date]?.[i]
 if(!item)return
 function update(patch){
 const root=readRoot(),list=root.agenda[date]
 if(JSON.stringify(list[i])!==JSON.stringify(item)||root.diario?.revision!==data.revision&&root.diario?.revision!=null)return agenda(date)
 if(patch)list[i]={...item,...patch}
 else list.splice(i,1)
 if(root.diario)root.diario.revision++
 try{localStorage.setItem(key,JSON.stringify(root));refreshDay();agenda(date)}catch{open('Não foi possível salvar','<p>Confira o espaço disponível.</p>')}
 }
 sheetForm('Tarefa agendada',field('Tarefa','title',item.text)+field('Matéria','subject',item.subject||'Geral','maxlength="22"'),v=>{if(v.title.trim())update({text:v.title.trim(),title:v.title.trim(),subject:v.subject.trim()||'Geral'})})
 $('sheet').insertAdjacentHTML('beforeend','<button class="plain discard" id="deleteFuture">Excluir tarefa</button>')
 $('deleteFuture').onclick=()=>{if(confirm('Excluir esta tarefa?'))update(null)}
}
