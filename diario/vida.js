const action=(label,call)=>'<button class="route" onclick="'+esc(call)+'">'+esc(label)+icon('next')+'</button>'
function homeExtras(){
 
 return '<section class="extras">'+action('Agenda · planejar outro dia','agenda()')+action('Sono e energia','health()')+action('Projetos e hábitos','projects()')+'<a href="../foco.html#unlock">Desafios e proteção ↗</a>'+action('Perfil e dados','profile()')+'</section>'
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
 const show=d=>{$('pending').innerHTML=(d===day()?data.tasks:readRoot().agenda?.[d]||[]).map(x=>'<p class="sub">'+(x.done?'✓ ':'')+esc(x.title||x.text)+'</p>').join('')||'<p class="sub">Dia livre</p>'}
 show(date);$('entry').elements.date.onchange=e=>show(e.target.value)
}
function health(){
 const c=data.check||{}
 sheetForm('Como foi seu dia?',field('Horas de sono','sleep',c.sleep??'','type="number" step="0.25" min="0" max="24" inputmode="decimal"')+field('Energia de 1 a 5','energy',c.energy??'','type="number" min="1" max="5" inputmode="numeric"')+field('O que você fez?','note',c.note||'','maxlength="220"'),v=>{
 data.check={...c,day:day(),...v};persist()
 })
}
function projects(){
 open('Projetos e hábitos',data.plans.map((p,i)=>'<div class="plan"><b>'+esc(p.kind)+' · '+esc(p.name)+'</b>'+action(p.kind==='Leitura'?'Revisar hoje':'Fazer hoje','usePlan('+i+')')+action('Arquivar','archivePlan('+i+')')+'</div>').join('')+'<button class="prime sp" onclick="newPlan()">Adicionar</button>')
}
function newPlan(){
 sheetForm('Novo registro','<label>Tipo<select name="kind"><option>Projeto</option><option>Hábito</option><option>Leitura</option><option>Ideia</option><option>Oportunidade</option></select></label>'+field('Nome','name','','required maxlength="22"')+field('Próximo passo','step'),v=>{
 if(!v.name.trim()||!v.step.trim())return
 data.plans.push({...v,id:uid()});if(save())projects()
 })
}
function archivePlan(i){data.plans.splice(i,1);if(save())projects()}
function usePlan(i){
 const p=data.plans[i],j=data.tasks.findIndex(t=>t.project===p.id)
 if(j<0)schedule(day(),p.step,p.name,{project:p.id})
 else if(data.tasks[j].done)return open('Já feito hoje','<p>Você já concluiu este passo.</p>'+action('Voltar','projects()'))
 else data.idx=j
 if(persist())go('today')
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
 open(d.split('-').reverse().join('/'),'<h3>'+duration(total(d))+'</h3>'+data.logs.filter(x=>x.day===d).map(x=>'<p>'+esc(x.subject)+' · '+duration(x.sec)+'</p>').join('')+'<p class="sub">'+esc([c.mood,c.sleep&&c.sleep+' h de sono',c.energy&&'Energia '+c.energy+'/5',c.note].filter(Boolean).join(' · '))+'</p>'+tasks.map(t=>'<p>'+(t.done?'✓ ':'○ ')+esc(t.text)+'</p>').join('')+action('Voltar ao calendário','calendarView()'))
}
function weekly(){
 return Array.from({length:7},(_,i)=>day(i-6)).map(date=>({date,seconds:total(date),completed:(readRoot().agenda?.[date]||[]).filter(t=>t.done).length}))
}
function review(){
 const w=weekly(),valid=w.filter(d=>d.seconds>=300)
 const sum=w.reduce((s,d)=>s+d.seconds,0)
 open('Sua semana','<h3>'+duration(sum)+' de foco</h3><p class="sub">'+valid.length+(valid.length===1?' dia':' dias')+' com pelo menos 5 min · '+w.reduce((s,d)=>s+d.completed,0)+' tarefas feitas</p>'+action('Planejar amanhã','agenda()')+action('Exportar resumo em Markdown','exportWeek()'))
}
function downloadFile(name,body){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type:'application/octet-stream'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
}
function exportWeek(){downloadFile('Mimo-'+day()+'.md','# Minha semana no Mimo\n\n'+weekly().map(x=>'- '+x.date+' · '+duration(x.seconds)+' · '+x.completed+' tarefas concluídas').join('\n'))}
function renderClub(){
 const club=JSON.parse(localStorage.getItem('mimo.club.1')||'{}')
 const groups=club.groups||[],group=groups[Number(data.group||0)-1],range=data.range??1
 const monday=day(-((new Date().getDay()+6)%7)),keys=[day(),monday,day().slice(0,7)]
 const me={self:true,name:'Você',sec:data.logs.filter(x=>x.day>=keys[range]&&x.day<=day()).reduce((s,l)=>s+l.sec,0)}
 const people=[me,...(club.friends||[]).filter(p=>!group||group.members.includes(p.id)).map(p=>({name:p.name,sec:p.keys?.[range]===keys[range]?Math.round(p.totals[range]*60):-1} ))].sort((a,b)=>b.sec-a.sec)
 $('body').innerHTML='<h1>Turma</h1><p class="sub">Tempo dos cartões recebidos. Atualize os cartões para comparar.</p><select aria-label="Turma" onchange="data.group=+this.value;save();group()">'+['Amigos',...groups.map(g=>g.title)].map((name,i)=>'<option value="'+i+'" '+(data.group===i?'selected':'')+'>'+esc(name)+'</option>').join('')+'</select><div class="chips">'+['Hoje','Semana','Mês'].map((n,i)=>'<button aria-label="Período · '+n+'" aria-pressed="'+(range===i)+'" onclick="data.range='+i+';save();group()">'+n+'</button>').join('')+'</div><div class="friends"><div class="land"></div>'+MimoArt.sky()+'<div class="trio">'+pet()+'</div></div><div class="collective"><b>Tempo juntos</b><h1>'+duration(people.reduce((s,p)=>s+Math.max(0,p.sec),0))+'</h1></div>'+people.map((p,i)=>'<div class="row"><b>'+(p.sec<0?'–':people.findIndex(a=>a.sec===p.sec)+1)+'</b><div>'+esc(p.name)+'</div><b>'+(p.sec<0?'Atualizar':duration(p.sec))+'</b></div>').join('')+'<a class="prime sp" href="../foco.html#turma">Cartões, amigos e grupos</a><button class="plain" onclick="go(&quot;today&quot;)">'+(data.session?'Voltar ao foco':'Estudar agora')+'</button>'
}
if('serviceWorker' in navigator)navigator.serviceWorker.register('../sw.js').catch(()=>{})
function profile(){
 open('Perfil e dados','<p class="sub">O diário fica neste navegador. Guarde uma cópia antes de trocar de aparelho.</p><div class="extras">'+action('Exportar rotina','exportRoutine()')+action('Importar rotina','importRoutine()')+(localStorage.getItem('mimo.before-import')?action('Desfazer última importação','undoImport()'):'')+'<a href="../foco.html#perfil">Perfil, inventário e backup completo ↗</a><a href="../foco.html#plus">Mimo Plus ↗</a><a href="#marca" onclick="closeSheet()">Identidade visual</a></div>')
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
function importRoutine(){
 if(data.session)return toast('Encerre o foco antes de importar.')
 open('Importar rotina','<p>Selecione uma rotina Mimo ou revisão semanal do Preço do Não. Confira o texto das tarefas e deixe valores pessoais de fora.</p><input id="sourceFile" type="file" accept=".json">')
 $('sourceFile').onchange=async e=>{
 try{
 const file=e.target.files[0];if(!file||file.size>1500000)throw Error()
 const root=readRoot(),existing=new Set(Object.values(root.agenda||{}).flat().concat(data.tasks).map(t=>t.id))
 const rows=parseRoutine(JSON.parse(await file.text())).filter(x=>!existing.has(x.id))
 if(!rows.length)return open('Sem tarefas novas','<p>Nenhum registro compatível para importar.</p>')
 open('Escolha as tarefas','<div id="importList">'+rows.map((t,i)=>'<label class="import"><input type="checkbox" value="'+i+'">'+t.date+' · '+esc(t.text)+' · '+esc(t.subject)+'</label>').join('')+'</div><button class="prime sp" id="applyImport">Importar seleção</button>')
 $('applyImport').onclick=()=>{
 const selected=[...document.querySelectorAll('#importList :checked')].map(n=>rows[+n.value])
 if(!selected.length)return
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
