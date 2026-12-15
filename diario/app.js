// Prepara o modo offline ao abrir o Diário, sem passar pelo foco clássico.
if(window.isSecureContext&&'serviceWorker' in navigator) navigator.serviceWorker.register('../sw.js').catch(()=>{})
const $=x=>document.getElementById(x), one=s=>document.querySelector(s)
const icons={pencil:'<path d="m5 14 10-10a2.8 2.8 0 0 1 4 4L9 18l-6 2 2-6Zm8-8 4 4M5 14l4 4M13 20h8"/>',play:'<path fill="currentColor" stroke-width="1" d="M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z"/>',pause:'<path stroke-width="4" d="M8 5v14M16 5v14"/>',check:'<path d="m5 12 5 5L20 7"/>',down:'<path d="m6 9 6 6 6-6"/>',x:'<path d="m6 6 12 12M6 18 18 6"/>',today:'<rect x="4" y="5" width="16" height="16" rx="4"/><path d="M8 3v4m8-4v4M4 11h16m-11 5h3"/>',group:'<circle cx="9" cy="8" r="4"/><path d="M2 21v-2c0-7 14-7 14 0v2m0-17a4 4 0 0 1 0 8m3 3q4 1 3 6"/>',stats:'<path stroke-width="3" d="M5 20v-6m7 6V5m7 15V9"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',plus:'<path d="M12 4v16M4 12h16"/>',next:'<path d="m9 6 6 6-6 6"/>'}
const icon=k=>'<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">'+icons[k]+'</svg>'
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const sprite=pose=>'<div class="star '+pose+'" aria-hidden="true"></div>'
function toast(t){$('toast').textContent=t;clearTimeout(msgs);msgs=setTimeout(()=>$('toast').textContent='',2350)}
const open=(title,html)=>{$('sheet').innerHTML='<div class="line"><h2 id="sheet-title">'+title+'</h2><button aria-label="Fechar" onclick="closeSheet()">'+icon('x')+'</button></div>'+html;if(!$('sheet').open)$('sheet').showModal()}
const closeSheet=()=>$('sheet').close()
$('sheet').setAttribute('aria-labelledby','sheet-title')
const task=()=>data.tasks[data.idx],time=n=>[Math.floor(n/60),n%60].map(k=>(''+k).padStart(2,'0')).join(':'),left=()=>data.session?(data.session.end?Math.max(0,Math.ceil((data.session.end-Date.now())/1000)):data.session.left):data.min*60
const total=d=>data.logs.filter(x=>x.day===d).reduce((a,b)=>a+b.sec,0)
const duration=sec=>sec<60?sec+' s':sec<3600?Math.floor(sec/60)+' min':Math.floor(sec/3600)+'h'+(sec%3600>=60?' '+Math.floor(sec%3600/60)+'min':'')
function render(effect=''){
 if(SERVICE_URL)presence()
 const s=data.session,t=task(),n=left()
 document.body.classList.toggle('running',!!s?.end)
 document.body.classList.toggle('inSession',!!s)
 navigation($('nav'),page)
 $('headerInfo').innerHTML=s&&page!=='today'?'<button class="timerlink" onclick="go(&quot;today&quot;)">'+icon('clock')+'<span id="mini">'+time(n)+'</span></button>':new Date().toLocaleDateString('pt-BR',{weekday:'short',day:'numeric',month:'short'})
 document.body.dataset.page=page
 if(page==='stats')return evolution()
 if(page==='group')return group()
 let body=scene()+'<section class="hero mainClock">'
 const title=esc(t?.subject||'Foco livre')
 body+=s?'<b>'+title+'</b>':'<button class="subject" onclick="pick()"><i class="dot"></i>'+title+icon('down')+'</button>'
 const digits='<span class="num" id="clock">'+time(n)+'</span>'
 const clock=s?digits:'<button class="editClock" aria-label="Alterar duração, '+data.min+(data.min===1?' minuto':' minutos')+'" aria-haspopup="dialog" onclick="durationPick()">'+MimoArt.rays()+digits+'<span class="editHint">'+icon('pencil')+'Editar</span></button>'
 const focusLabel=s?'<span class="stateLabel">'+(s.end?'Em foco':'Foco pausado')+'</span>':(t?esc(t.title):'Tempo de foco')
 body+='<div class="clockbox"><div>'+clock+'<small>'+focusLabel+'</small></div></div>'
 if(s){
 body+='<div class="track" aria-hidden="true"><i id="meter"><span>✦</span></i></div><div class="working">'+sprite(s.end?'read':'rest')+'<b>'+esc(t?.title||'Foco livre')+'</b></div>'
 }
 body+='<div class="ctrl"><button class="prime" onclick="toggle()">'+icon(s?.end?'pause':'play')+(s?s.end?'Pausar':'Retomar':'Começar foco')+'</button></div>'+(s?'<button class="plain" onclick="finish()">Encerrar bloco</button>':'')+'</section>'
 if(s)body+='<div class="focusNote">'+(s.end?'O tempo continua mesmo com a tela bloqueada.':'Volte quando quiser. O tempo está pausado.')+'</div>'
 else{
 const pending=data.tasks.filter(x=>!x.done).length,completed=data.tasks.length-pending
 body+='<div class="line"><h2>Pra hoje</h2><button onclick="editTask()">'+icon('plus')+'Adicionar</button></div>'
 body+=data.tasks.map((a,i)=>'<div class="row '+(a.done?'done':'')+'"><button class="check" aria-label="'+(a.done?'Reabrir':'Concluir')+' tarefa '+esc(a.title)+'" onclick="mark('+i+')"><span>'+(a.done?icon('check'):'')+'</span></button><button class="left" onclick="editTask('+i+')"><b>'+esc(a.title)+'</b><small>'+esc(a.subject)+'</small></button>'+(a.done?'<span class="taskEnd" aria-hidden="true"></span>':'<button class="play" aria-label="Iniciar '+esc(a.title)+'" onclick="start('+i+')">'+icon('play')+'</button>')+'</div>').join('')||'<p>Adicione uma tarefa ou comece um foco livre.</p>'
 const checked=data.check?.day===day()&&!!data.check.mood
 body+='<button class="banner" onclick="mood()">'+sprite(checked?'rest':!pending&&completed?'yay':'run')+'<span>'+(checked&&data.check.mood?'Hoje você está '+esc(data.check.mood):'Como você está hoje?')+'</span>'+icon('next')+'</button>'
 }
 if(!s)body+=homeExtras()
 $('body').innerHTML=body
 if(effect)$('body').className=effect
 else $('body').className=''
 if(s)tick()
 if(effect==='starting'||effect==='resting')$('status').textContent=effect==='starting'?'Foco iniciado':'Foco pausado'
}
function navigation(el,current){
 if(el.dataset.tab===current)return
 el.dataset.tab=current
 const demo=el.id==='miniNav'
 if(!el.childElementCount)['Hoje','Turma','Evolução'].forEach((name,i)=>{
 const k=['today','group','stats'][i],b=document.createElement('button')
 b.innerHTML=MimoArt.nav(k)+name;b.dataset.key=k
 b.onclick=()=>demo?navigation(el,k):go(k);el.append(b)
 })
 for(const b of el.children){
 const active=b.dataset.key===current
 b.classList.toggle('on',active)
 if(demo)b.setAttribute('aria-pressed',String(active))
 else if(active)b.setAttribute('aria-current','page')
 else b.removeAttribute('aria-current')
 }
}
function go(k){
 if(k===page){window.scrollTo(0,0);return}
 const keys=['today','group','stats'],direction=keys.indexOf(k)>keys.indexOf(page)?1:-1
 page=k;render();window.scrollTo(0,0)
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 $('body').animate([{opacity:.4,transform:'translateX('+direction*23+'px)'},{opacity:1,transform:'none'}],{duration:315,easing:'cubic-bezier(.16,.84,.26,1)'})
}
function pick(){open('Qual é o foco?',data.tasks.map((t,i)=>t.done?'':'<button class="row left" style="width:100%" onclick="choose('+i+')"><b>'+esc(t.title)+'</b><small>'+esc(t.subject)+'</small></button>').join('')+'<button class="plain" onclick="choose(-1)">Foco livre</button><button class="prime" onclick="editTask()">Adicionar tarefa</button>')}
function choose(i){data.idx=i;save();closeSheet();render()}
function editTask(i=-1){
 const t=data.tasks[i]
 open(t?'Editar tarefa':'Nova tarefa','<form id="editor"><label>O que fazer?<input name="task" maxlength="90" required placeholder="Ex. Rever a questão 3" value="'+esc(t?.title||'')+'"></label><label>Matéria<input name="subject" maxlength="22" placeholder="Geral" value="'+esc(t?.subject||'')+'"></label><button class="prime">Salvar</button></form>'+(t?'<button class="plain" id="remove">Excluir tarefa</button>':''))
 $('editor').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),x={...t,title:f.get('task').trim(),subject:f.get('subject').trim()||'Geral',done:!!t?.done};if(!x.title)return;if(t)data.tasks[i]=x;else data.tasks.push(x);choose(x.done?data.idx:t?i:data.tasks.length-1)}
 if(t)$('remove').onclick=()=>{if(confirm('Excluir esta tarefa?')){data.tasks.splice(i,1);choose(data.tasks.findIndex(t=>!t.done))}}
}
function mark(i){let t=data.tasks[i];t.done=!t.done;$('status').textContent=t.done?'Tarefa concluída':'Tarefa reaberta';if(i===data.idx||data.idx<0)data.idx=data.tasks.findIndex(t=>!t.done);save();render()
 if(t.done&&page==='today'){
 const el=document.querySelectorAll('#body .check')[i]
 if(el){
 el.insertAdjacentHTML('beforeend',MimoArt.burst())
 const spot=el.parentElement.querySelector('.taskEnd')
 spot.innerHTML=sprite('yay')
 setTimeout(()=>{el.querySelector('.burst')?.remove();spot.replaceChildren()},1550)
 }
 }
}
function durationPick(demo=false){
 const val=demo?parseInt($('demoTime').textContent,10):data.min
 open('Tempo de foco','<div class="chips presets">'+[5,15,25,45,60].map(n=>'<button aria-pressed="'+(val===n)+'" data-min="'+n+'">'+n+' min</button>').join('')+'</div><form id="minutes"><label class="customLabel" for="customMinutes">Outro tempo <span>1 a 99 min</span></label><div class="adjust"><input type="range" aria-label="Ajustar minutos" min="1" max="99" value="'+val+'"><input id="customMinutes" required type="number" min="1" max="99" inputmode="numeric" value="'+val+'"></div><button class="prime">Aplicar</button></form>')
 const form=$('minutes'),num=$('customMinutes'),slider=form.querySelector('[type=range]'),presets=[...document.querySelectorAll('[data-min]')]
 function apply(n){
 if(!Number.isInteger(n)||n<1||n>99)return
 closeSheet()
 if(demo){$('demoTime').textContent=time(n*60);return}
 data.min=n;save();render('changed')
 }
 presets.forEach(btn=>btn.onclick=()=>apply(+btn.dataset.min))
 form.oninput=e=>{
 const value=e.target.value
 if(e.target===slider)num.value=value
 else if(num.validity.valid)slider.value=value
 presets.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.min===+value)))
 }
 form.onsubmit=e=>{e.preventDefault();apply(+num.value)}
}
function start(i){data.idx=i;toggle();window.scrollTo(0,0)}
function toggle(){
 const s=data.session
 if(!s&&!local)return toast('Armazenamento indisponível. Libere espaço e recarregue.')
 if(!s&&local&&readRoot().timer?.end)return open('Bloco em andamento','<a href="../foco.html" class="prime">Voltar ao bloco anterior</a>')
 if(!s)data.session={id:uid(),date:day(),end:Date.now()+data.min*60000}
 else if(s.end){if(!left())return record(true);s.left=left();s.end=0}
 else s.end=Date.now()+s.left*1000
 if(!save())return
 render(data.session.end?'starting':'resting')
}
function tick(){
 if(!data.session)return
 const n=left()
 for(const id of ['clock','mini']){const el=$(id);if(el&&el.textContent!==time(n))el.textContent=time(n)}
 if($('meter'))$('meter').style.width=(1-n/(data.min*60))*100+'%'
 if(n===0&&data.session.end)record(true)
}
setInterval(tick,500);document.addEventListener('visibilitychange',tick)
function finish(){if(!data.session)return;if(data.session.end)toggle();if(!data.session)return;open('Encerrar agora?','<p class="sub">'+duration(data.min*60-left())+' de foco neste bloco.</p><button class="prime" onclick="record(false)">Salvar tempo</button><button class="plain" onclick="closeSheet();toggle()">Continuar</button><button class="plain discard" onclick="discard()">Descartar bloco</button>')}
function discard(){data.session=null;save();closeSheet();render()}
function record(full){
 if(!data.session)return
 const sec=data.min*60-left(),t=task()
 const session=data.session,previousRevision=data.revision
 const entry=sec?{id:session.id,type:'focus',at:full?session.end||Date.now():Date.now(),subject:t?.subject||'Foco livre',task:t?.title||'Foco livre',seconds:sec,minutes:sec/60,xp:full?10:0}:null
 data.session=null
 if(!save(entry)){if(!data.session&&data.revision===previousRevision){data.session={...session,left:Math.max(1,data.min*60-sec),end:0};render()}return}
 render()
 const linked=t&&task()?.id===t.id
 open(full?'Bloco completo!':'Bloco encerrado',(sec?'<div class="celebrate">'+MimoArt.burst()+sprite('yay')+'</div>':'')+'<p class="sub">'+(sec?'Tempo salvo em '+esc(t?.subject||'Foco livre')+' · '+duration(sec):'Sem tempo registrado.')+'</p>'+(linked?'<button class="prime" onclick="mark(data.idx);closeSheet()">Concluir tarefa</button><button class="plain" onclick="tomorrow()">Continuar depois</button>':'<button class="prime" onclick="closeSheet()">Pronto</button>'))
}
function mood(){open('Como você está?','<div class="moodPingo">'+sprite('rest')+'</div><div class="chips feelings">'+['com energia','bem','na média','sem energia'].map(m=>'<button data-mood="'+m+'" aria-pressed="'+(data.check?.day===day()&&m===data.check.mood)+'">'+m+'</button>').join('')+'</div><small>Esta resposta fica só neste aparelho.</small>');$('sheet').querySelectorAll('[data-mood]').forEach(b=>b.onclick=()=>{data.check={...data.check,day:day(),mood:b.dataset.mood};save();closeSheet();render('checked')})}
function group(){renderClub()}
function evolution(){
 const sums=Array.from({length:7},(_,i)=>total(day(i-6))),all=sums.reduce((a,b)=>a+b,0),max=Math.max(1,...sums)
 const rows=data.logs.filter(x=>x.day===day()).reverse()
 $('body').innerHTML='<h1>Evolução</h1><p class="sub">Últimos 7 dias neste aparelho</p><div class="hero"><h1>'+duration(all)+'</h1><b>de foco na semana</b>'+MimoArt.horizon()+'<div class="bars">'+sums.map((s,i)=>'<div title="'+duration(s)+'">'+(s?s<60?s+'s':Math.floor(s/60)+'m':'')+'<i style="height:'+(s?Math.max(6,s/max*88):4)+'px;opacity:'+(s?1:.15)+'"></i>'+'DSTQQSS'[(new Date().getDay()+i+1)%7]+'</div>').join('')+'</div><div class="line"><h2>Hoje</h2><b>'+duration(total(day()))+'</b></div>'+(rows.map(r=>'<div class="row">'+icon('clock')+'<div>'+esc(r.subject)+'</div><b>'+duration(r.sec)+'</b></div>').join('')||'<p class="sub">Seu primeiro bloco salvo aparece aqui.</p>')+'<button class="banner" onclick="go(&quot;today&quot;)">'+sprite('read')+(data.session?'Voltar ao foco':'Bora estudar?')+'</button></div>'+reportExtras()
}
one('.poses').innerHTML=['Começar','Estudar','Comemorar','Descansar'].map((n,i)=>'<div>'+sprite(['run','read','yay','rest'][i])+n+'</div>').join('')
function route(){const brand=location.hash==='#marca';one('main').hidden=brand;$('marca').hidden=!brand;window.scrollTo(0,0)}

const pets=['Gato','Coelho','Capivara'],looks=['Natural','DJ','Time Mimo']
data.animal??=0;data.look??=1
function pet(a=data.animal,l=data.look){
 return '<span class="pet" role="img" aria-label="'+pets[a]+' · '+looks[l]+'" style="--x:'+a*50+'%;--y:'+l*50+'%"></span>'
}
function scene(){return '<div class="scene"><div class="land"></div>'+MimoArt.sky()+MimoArt.shore()+MimoArt.foliage()+'<button class="myPet" aria-label="Trocar pet" onclick="dress()">'+pet()+'</button><button class="wardrobe" onclick="dress()"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M8 4Q12 10 16 4L22 7 20 12 17 11V21H7V11L4 12 2 7Z"/></svg> Meu pet</button></div>'}
let draft
function dress(){
 draft=[data.animal,data.look]
 open('Meu pet','<div id="preview"></div><h3>Companheiro</h3><div id="pickPet" class="choices"></div><h3>Visual</h3><div id="pickLook" class="choices"></div><p class="meta">Seu pet aparece também na Turma. Os três estilos são gratuitos.</p><button class="prime sp" onclick="equip()">Usar este visual</button>')
 selector()
}
function selector(){
 $('preview').innerHTML='<div class="land"></div>'+pet(...draft)
 ;[pets,looks].forEach((list,k)=>{
 const el=$(k?'pickLook':'pickPet')
 el.innerHTML=list.map((name,i)=>'<button aria-label="'+esc(name)+'" aria-pressed="'+(draft[k]===i)+'" onclick="draft['+k+']='+i+';selector()">'+pet(k?draft[0]:i,k?i:draft[1])+'<span>'+name+'</span></button>').join('')
 })
}
function equip(){[data.animal,data.look]=draft;if(save()){closeSheet();render('equipped');toast('Visual equipado')}}
function drawPalette(){
 const colors=['#403BFA','#FFEC45','#101126','#FAFAF7']
 one('.colors').innerHTML=['Azul Mimo','Amarelo','Texto','Fundo'].map((n,i)=>{const c=colors[i];return '<button style="background:'+c+';color:'+(i%2?'#101126':'#fff')+'" data-color="'+c+'">'+n+'<span>'+c+'</span></button>'}).join('')
 document.querySelectorAll('[data-color]').forEach(b=>b.onclick=async()=>{try{await navigator.clipboard.writeText(b.dataset.color);toast('Cor copiada')}catch{toast(b.dataset.color)}})
}
function tapDemo(b){b.classList.add('pressed');setTimeout(()=>b.classList.remove('pressed'),220)}
$('animals').innerHTML=Array.from({length:9},(_,i)=>pet(i%3,Math.floor(i/3))).join('')
navigation($('miniNav'),'today')
one('.motifs').innerHTML=[MimoArt.rays(),MimoArt.burst(),MimoArt.horizon()].map((v,i)=>'<div>'+v+'<b>'+['Partida','Conquista','Percurso'][i]+'</b></div>').join('')
one('aside').insertAdjacentHTML('beforeend',MimoArt.sky())
window.addEventListener('hashchange',route);drawPalette();route();render('arrival')

function showPose(pose){
 const labels={run:'Como você está hoje?',read:'Em foco',rest:'Foco pausado',yay:'Bloco completo!'}
 $('pingoDemo').innerHTML=sprite(pose)+'<b>'+labels[pose]+'</b>'
 for(const b of document.querySelectorAll('[data-pose]'))b.setAttribute('aria-pressed',String(b.dataset.pose===pose))
}
for(const b of document.querySelectorAll('[data-pose]'))b.onclick=()=>showPose(b.dataset.pose)
showPose('run')

window.addEventListener('hashchange',incoming);incoming()
