(()=>{
'use strict';
const q=s=>document.querySelector(s),palette=['#169580','#ed9d42','#9771ca','#d45d7b','#417dac','#7c9941'];
function button(label,click){
 const b=document.createElement('button');b.type='button';b.className='club-btn';b.textContent=label;b.onclick=click;return b
}
function dayAt(key,n){
 const d=new Date(key+'T12:00:00');d.setDate(d.getDate()+n);return dateKey(d)
}
const subjects=()=>[...new Set(['Geral',...(Array.isArray(state.subjects)?state.subjects.filter(x=>typeof x==='string'):[])])];
const current=()=>subjects().includes(state.timer.subject)?state.timer.subject:'Geral';
const color=name=>palette[Math.max(0,subjects().indexOf(name))%palette.length];
const busy=()=>state.timer.end||state.timer.remaining!==state.timer.total;
const controls=document.createElement('div');controls.className='scopes study-tools';
const select=document.createElement('select');select.setAttribute('aria-label','Matéria de foco');
function populate(){
 select.replaceChildren(...subjects().map(name=>new Option(name,name)));select.value=current();
 select.style.borderLeft='6px solid '+color(current())
}
function change(name){
 if(busy()){toast('Conclua ou reinicie a sessão para trocar de matéria.');populate();return}
 state.timer.subject=name;save();populate()
}
select.onchange=()=>change(select.value);
function addSubject(){
 if(busy()){toast('Conclua a sessão antes de trocar de matéria.');return}
 showModal('Nova matéria','<form class="editor"><label>Nome da matéria<input class="field" id="subject-name" placeholder="Ex. Probabilidade" required maxlength="32"></label><button class="primary">Usar no cronômetro</button></form>');
 q('.editor').onsubmit=e=>{
  e.preventDefault();const name=$('subject-name').value.trim();if(!name)return;
  if(subjects().length>=30){toast('Limite de 30 matérias.');return}
  state.subjects=subjects().concat(name);change(name);closeModal()
 }
}
controls.append(select,button('+ Matéria',addSubject),button('Agenda',()=>planner(today())));
q('.timer-card').append(controls);populate();
const shortcut=button('Planejar outro dia',()=>planner(dayAt(today(),1)));
$('ritual-panel').append(shortcut);
function items(key){
 if(key===today())return window.mimoTasks();
 if(!state.agenda||typeof state.agenda!=='object'||Array.isArray(state.agenda))state.agenda={};
 if(!Array.isArray(state.agenda[key]))state.agenda[key]=[];
 return state.agenda[key]
}
const tasksFor=key=>items(key).filter(t=>typeof t?.text==='string');
function planner(key){
 const entries=tasksFor(key);
 showModal('Agenda de estudos','<div id="planner"><div class="scopes"><button class="club-btn" id="prev-day" aria-label="Dia anterior">‹</button><input id="plan-day" type="date" class="field" aria-label="Data"><button class="club-btn" id="next-day" aria-label="Próximo dia">›</button></div><div id="blocks"></div><div id="agenda-list"></div><form class="scopes"><input class="field" required maxlength="100" placeholder="Nova tarefa" aria-label="Tarefa planejada"><button class="club-btn strong">Adicionar</button></form><button class="club-btn" id="carry">Mover pendentes para o dia seguinte</button></div>');
 const date=$('plan-day');date.min='2000-01-01';date.max='2100-12-31';date.value=key;
 date.onchange=()=>{if(date.value&&date.validity.valid)planner(date.value)};
 $('prev-day').onclick=()=>{if(key>date.min)planner(dayAt(key,-1))};
 $('next-day').onclick=()=>{if(key<date.max)planner(dayAt(key,1))};
 function refresh(){save();window.mimoTasks();planner(key)}
 for(const t of entries){
  const row=document.createElement('div');row.className='scopes';
  const check=button(t.done?'✓':'○',()=>{t.done=!t.done;refresh()});
  check.setAttribute('aria-label','Alternar tarefa');check.setAttribute('aria-pressed',String(!!t.done));
  const label=document.createElement('span');label.textContent=t.text;if(t.done)label.style.textDecoration='line-through';
  const remove=button('×',()=>{const a=items(key);a.splice(a.indexOf(t),1);refresh()});remove.setAttribute('aria-label','Remover tarefa');
  row.append(check,label,remove);$('agenda-list').append(row)
 }
 q('#planner form').onsubmit=e=>{
  e.preventDefault();const text=e.target.querySelector('input').value.trim();
  if(!text)return;
  if(entries.length>=30){toast('Limite de 30 tarefas.');return}
  items(key).push({id:uid(),text,done:false});refresh()
 };
 $('carry').disabled=!entries.some(x=>!x.done)||key>=date.max;
 $('carry').onclick=()=>{
  const next=dayAt(key,1),dest=items(next),src=items(key),pending=entries.filter(x=>!x.done);
  if(dest.length+pending.length>30){toast('O próximo dia não tem espaço.');return}
  dest.push(...pending);src.splice(0,src.length,...entries.filter(x=>x.done));save();window.mimoTasks();planner(next)
 };
 const start=new Date(key+'T00:00:00').getTime(),slots=Array(144).fill(null);
 for(const h of records()){
  const end=Number(h.at),begin=end-h.minutes*60000;
  if(end<=start||begin>=start+86400000)continue;
  for(let i=0;i<144;i++)if(start+i*600000<end&&start+(i+1)*600000>begin)slots[i]=h.subject||'Geral'
 }
 const grid=document.createElement('div');grid.className='blocks';
 for(let h=0;h<24;h++){
  const line=document.createElement('div');line.textContent=String(h).padStart(2,'0');
  for(let i=0;i<6;i++){
   const cell=document.createElement('i'),v=slots[h*6+i];if(v)cell.style.background=color(v);
   cell.title=h+':'+i+'0 · '+(v||'Livre');line.append(cell)
  }
  grid.append(line)
 }
 $('blocks').innerHTML='<b>Foco em blocos de 10 minutos</b><p class="club-note">Horários aproximados pelo fim e duração das sessões concluídas.</p>';
 $('blocks').append(grid);
 for(const name of new Set(slots.filter(Boolean))){
  const item=document.createElement('span');item.textContent=name;item.style.borderLeft='5px solid '+color(name);item.className='legend';$('blocks').append(item)
 }
}
function records(){return state.history.filter(h=>h.type==='focus'&&Number.isFinite(h.at)&&Number.isFinite(h.minutes))}
let period=7;
const insights=document.createElement('div');insights.className='card studio-report';q('.personal-title').after(insights);
function stats(){
 const start=dayAt(today(),1-period),bySubject=new Map(),byDay=new Map(),hours=Array(24).fill(0);
 let sum=0,count=0,longest=0;
 for(const h of records()){
  const day=dateKey(new Date(h.at));if(day<start||day>today())continue;
  const name=h.subject||'Geral';
  bySubject.set(name,(bySubject.get(name)||0)+h.minutes);
  byDay.set(day,(byDay.get(day)||0)+h.minutes);
  hours[new Date(h.at-h.minutes*60000).getHours()]+=h.minutes;
  count++;sum+=h.minutes;longest=Math.max(longest,h.minutes)
 }
 insights.innerHTML='<div class="eyebrow">Foco por matéria</div><div id="study-period" class="periods"></div><h2>'+sum+' min · '+count+' sessões</h2><div id="breakdown"></div><div id="calendar"></div>';
 for(const [i,label] of [[1,'Hoje'],[7,'7 dias'],[30,'30 dias'],[365,'Ano¹']]){
  const b=button(label,()=>{period=i;stats()});if(i===period)b.classList.add('strong');
  b.setAttribute('aria-pressed',String(i===period));$('study-period').append(b)
 }
 for(const [name,n] of [...bySubject].sort((a,b)=>b[1]-a[1])){
  const row=document.createElement('div');row.className='studio-row';row.textContent=name+' · '+n+' min';
  const bar=document.createElement('progress');bar.max=sum||1;bar.value=n;bar.style.accentColor=color(name);row.append(bar);$('breakdown').append(row)
 }
 const text=document.createElement('p');text.className='club-note';
 text.textContent=(count?'Média de '+Math.round(sum/count)+' min por sessão. Maior sessão de '+longest+' min. Mais minutos em sessões iniciadas às '+hours.indexOf(Math.max(...hours))+'h.':'Escolha uma matéria no cronômetro e conclua sua primeira sessão.')+' '+(period===365?'¹ Últimos 365 dias.':'');
 $('breakdown').append(text);
 for(let i=1-period;i<=0;i++){
  const key=dayAt(today(),i),minutes=byDay.get(key)||0;
  const b=button(period<=30?key.slice(-2):'',()=>planner(key));const hint=key+' · '+minutes+' min';b.title=hint;b.setAttribute('aria-label',hint);
  if(minutes){b.style.background='hsl(168 66% '+Math.max(22,36-Math.floor(minutes/15))+'%)';b.style.color='white'}
  $('calendar').append(b)
 }
 insights.append(button('Abrir agenda de hoje',()=>planner(today())))
}
new MutationObserver(()=>{if($('progress').classList.contains('active'))stats()}).observe($('progress'),{attributes:true,attributeFilter:['class']});
stats()
})();
