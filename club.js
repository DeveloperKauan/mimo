(()=>{
'use strict';
const q=s=>document.querySelector(s),key='mimo.club.1',colors=['#a5ebda','#ffc49e','#e3d5ff','#ffcedd','#cbe2ff','#fbe08c'];
const names=['Sol','Nuvem','Pipoca','Polvo','Bento','Lua'];
const id=()=>Array.from(crypto.getRandomValues(new Uint8Array(10)),v=>v.toString(16).padStart(2,'0')).join('');
let db={me:{id:id(),name:'Estudante',goal:'Um passo por vez',pet:0,color:0},friends:[],team:'Minha turma'};
try{db=JSON.parse(localStorage.getItem(key))||db}catch{}
function saveClub(){
 try{localStorage.setItem(key,JSON.stringify(db));return true}
 catch{toast('Sem espaço local. As alterações duram só nesta aba.');return false}
}
const extraFaces=adoptionIds.slice();
const avatar=p=>p.pet>=6&&extraFaces[p.pet-6]?'<span class="pet-crop"><img alt="'+esc(itemBy(extraFaces[p.pet-6]).name)+'" src="'+petImage(extraFaces[p.pet-6])+'"></span>':'<img alt="'+names[p.pet]+'" src="models/'+p.pet+'.webp">';
const img=p=>'<span class="portrait" style="--tone:'+colors[p.color]+'">'+avatar(p)+'</span>';
const action=(label,fn,active=false)=>{
 const b=document.createElement('button');b.type='button';b.className='club-btn'+(active?' strong':'');b.textContent=label;b.onclick=fn;return b
};
const progress=$('progress'),heading=progress.querySelector('.heading');
const club=document.createElement('div');
club.id='club';heading.after(club);
const top=action('',()=>{tab('progress');edit()});
top.id='my-face';top.setAttribute('aria-label','Editar perfil da turma');
q('.brand').replaceWith(top);
const profile=action('Meu perfil',()=>edit());
q('#settings .heading').append(profile);
const home=action('Conhecer o Mimo',()=>location.assign('./index.html#inicio'));
home.style.gridColumn='1/-1';$('settings').append(home);
function updateAvatar(){
 top.innerHTML=img(db.me)+'<b>mimo.</b>'
}
updateAvatar();
let range=1;
db.groups??=[];
let selected='';
function groupForm(group){
 showModal(group?'Editar grupo':'Novo grupo',
 '<label>Nome do grupo<input id="group-name" class="field" maxlength="32" value="'+esc(group?.title||'')+'" placeholder="Ex. Estatística USP"></label><p>Selecione os amigos que entram neste ranking local.</p><div id="members"></div><div id="manage"></div>');
 for(const f of db.friends){
  const label=document.createElement('label');label.innerHTML='<input type="checkbox" value="'+f.id+'">'+img(f)+'<strong>'+esc(f.name)+'</strong>';
  label.firstChild.checked=group?.members.includes(f.id)||false;$('members').append(label)
 }
 if(!db.friends.length)$('members').textContent='Adicione amigos por cartão para incluí-los depois.';
 $('manage').append(action('Salvar grupo',()=>{
  const title=$('group-name').value.trim();if(!title){$('group-name').focus();return}
  const members=[...$('members').querySelectorAll(':checked')].map(c=>c.value);
  selected=group?.id||id();db.groups=db.groups.filter(g=>g.id!==selected).concat({title,id:selected,members});saveClub();closeModal();draw()
 },true));
 if(group)$('manage').append(action('Excluir',()=>{
  if(!confirm('Excluir só este grupo local?'))return;
  db.groups=db.groups.filter(g=>g.id!==group.id);selected='';saveClub();closeModal();draw()
 }))
}
function scopes(group){
 const bar=document.createElement('div');bar.className='scopes';
 const list=document.createElement('select');list.setAttribute('aria-label','Ranking de amigos ou grupo');
 list.append(new Option('Todos os amigos',''));for(const g of db.groups)list.append(new Option(g.title,g.id));
 list.value=selected;list.onchange=()=>{selected=list.value;draw()};
 bar.append(list,action('+ Grupo',()=>groupForm()));q('.club-head').after(bar);
 if(group)q('.club-head').append(action('Membros',()=>groupForm(group)));
 if(window.mimoRoom)club.append(action('Rankings online',()=>online()))
}
const session=()=>sessionStorage.getItem('mimo.plus.session');
let enrolled='',current='friends',serverPeriod=1,lastLive=false,lastPulse=0;
const api=payload=>window.mimoRoom(payload);
const safe=fn=>async()=>{try{await fn()}catch{toast('Confira o acesso e tente novamente.')}};
function pulse(){
 if(!enrolled||enrolled!==session())return;
 const live=!!state.timer.end&&state.timer.mode==='focus'&&state.timer.end>Date.now();
 if(live!==lastLive||(live&&Date.now()-lastPulse>26000)){
  lastLive=live;lastPulse=Date.now();api({op:'pulse',live}).catch(()=>{lastPulse=0})
 }
}
async function online(){
 if(!session()){tab('settings');toast('Entre na conta por e-mail.');return}
 try{
  const token=session(),info=await api({op:'info'});if(token!==session())return;
  if(!info.enrolled){
   showModal('Rankings online',card(db.me)+'<p>Compartilhe seu perfil, status de estudo e minutos registrados pelo servidor com amigos aceitos e membros dos seus grupos. As tarefas e matérias ficam neste aparelho. O tempo online conta a partir da adesão.</p><div id="net"></div>');
   $('net').append(action('Participar',safe(async()=>{await api({op:'enroll',profile:db.me});await online()}),true));return
  }
  enrolled=token;pulse();
  if(!info.groups.some(g=>g.gid===current))current='friends';
  showModal('Rankings online','<div id="net"><select class="field" aria-label="Grupo online" id="scope"></select><div class="periods" id="span"></div><div id="net-list"></div><p>Horário de Brasília. O tempo online depende da conexão durante a sessão.</p><div class="scopes"><input class="field" id="group-title" placeholder="Nome do grupo" maxlength="32" aria-label="Nome do grupo"><button class="club-btn" id="create-group">Criar grupo</button></div><div class="scopes"><input class="field" id="invite" aria-label="Código de convite" placeholder="Código de convite"><button class="club-btn" id="enter-group">Aceitar</button></div><div id="net-tools"></div></div>');
  const scope=$('scope'),tools=$('net-tools');
  scope.append(new Option('Amigos','friends'));info.groups.forEach(g=>scope.append(new Option(g.title,g.gid)));scope.value=current;
  scope.onchange=()=>{current=scope.value;online()};
  ['Hoje','Semana','Mês'].forEach((v,i)=>$('span').append(action(v,()=>{serverPeriod=i;online()},serverPeriod===i)));
  $('create-group').onclick=safe(async()=>{current=(await api({op:'create',title:$('group-title').value})).gid;await online()});
  $('enter-group').onclick=safe(async()=>{current=(await api({op:'join',code:$('invite').value.trim()})).gid;await online()});
  const owner=info.groups.find(g=>g.gid===current)?.owner;
  if(owner||current==='friends')tools.append(action('Gerar convite de uso único',safe(async()=>{
   const result=await api({op:'invite',gid:current});
   if(!scope.isConnected)return;
   $('invite').value=result.code;$('invite').select();
   try{await navigator.clipboard.writeText(result.code);toast('Convite copiado. Válido por 24 h.')}catch{toast('Copie o código. Validade de 24 h.')}
  }),true),action('Revogar convite',safe(async()=>{await api({op:'revoke',gid:current});toast('Convite revogado')})));
  if(current!=='friends')tools.append(action(owner?'Encerrar grupo':'Sair do grupo',safe(async()=>{
   if(confirm(owner?'Encerrar o grupo para todos?':'Sair deste grupo?')){await api({op:'leave',gid:current});await online()}
  })));
  tools.append(action('Excluir participação online',safe(async()=>{
   if(confirm('Apagar perfil social, tempo online, amizades e grupos que criou?')){await api({op:'erase'});enrolled='';closeModal()}
  })));
  await refresh()
 }catch{toast('Sem conexão com o ranking.')}
}
async function refresh(){
 const list=$('net-list'),token=session(),gid=current;if(!list)return;
 const {rows}=await api({op:'rank',gid});
 if(!list.isConnected||gid!==current||token!==session())return;
 list.replaceChildren();let rank=0;
 rows.sort((a,b)=>b.totals[serverPeriod]-a.totals[serverPeriod]).forEach((p,i)=>{
  const n=p.totals[serverPeriod];if(!i||rows[i-1].totals[serverPeriod]!==n)rank=i+1;
  const row=action('',safe(async()=>{
   if(!p.mine&&confirm('Remover este participante? Só o responsável pode remover membros do grupo.')){await api({op:'remove',gid,target:p.id});await refresh()}
  }));
  row.className='player'+(p.mine?' myself':'');
  row.innerHTML='<b>'+rank+'º</b>'+img(p)+'<span><b>'+esc(p.name)+'</b><small>'+(p.live?'Estudando agora':esc(p.goal))+'</small></span><b>'+time(n)+'</b>';
  list.append(row)
 })
}
if(window.mimoRoom){
 const init=async()=>{if(session()&&(await api({op:'info'})).enrolled){enrolled=session();pulse()}};
 init().catch(()=>{});
 window.addEventListener('mimo-auth',()=>{enrolled='';init().catch(()=>{})});
 const old=renderTimer;renderTimer=function(){old();pulse()};
 setInterval(()=>{pulse();if(!document.hidden&&$('modal').classList.contains('show')&&$('net-list'))refresh().catch(()=>{$('net-list')?.replaceChildren('Sem conexão')})},15000)
}
function periods(date){
 const d=new Date(date),m=new Date(d);m.setDate(d.getDate()-(d.getDay()+6)%7);
 return [dateKey(d),dateKey(m),dateKey(d).slice(0,7)]
}
function own(){
 const at=Date.now(),keys=periods(at),totals=[0,0,0];
 for(const s of state.history){
  if(s.type!=='focus'||s.at>at)continue;
  periods(s.at).forEach((v,i)=>{if(v===keys[i])totals[i]+=Math.round(s.minutes)})
 }
 return {...db.me,at,keys,totals}
}
function time(n){return n<60?n+' min':Math.floor(n/60)+'h '+String(n%60).padStart(2,'0')}
function card(p){
 return '<div class="identity" style="--tone:'+colors[p.color]+'">'+avatar(p)+'<div><b>'+esc(p.name)+'</b><span>'+esc(p.goal)+'</span></div></div>'
}
function edit(pet=db.me.pet){
 let color=db.me.color;
 showModal('Seu perfil',`<form class="editor"><div id="sample"></div>
 <label>Apelido<input class="field" id="nick" maxlength="22" required value="${esc(db.me.name)}"></label>
 <label>Meu lema<input class="field" id="motto" maxlength="56" value="${esc(db.me.goal)}"></label>
 <b>Avatar da turma</b><div id="faces"></div><b>Cor do cartão</b><div id="tints"></div>
 <label>Nome da turma neste aparelho<input class="field" id="team" maxlength="32" value="${esc(db.team)}"></label>
 <button class="primary">Salvar perfil</button></form>`);
 function preview(){
  $('sample').innerHTML=card({pet,color,name:$('nick').value||'Estudante',goal:$('motto').value});
  for(const [selector,value] of [['faces',pet],['tints',color]])Array.from($(selector).children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===value)))
 }
 names.concat(extraFaces).forEach((_,i)=>{
  const face=action('',()=>{pet=i;preview()});face.innerHTML=avatar({pet:i});$('faces').append(face);
 });
 colors.forEach((c,i)=>{
  const tint=action('',()=>{color=i;preview()});tint.style.background=c;tint.setAttribute('aria-label',['Menta','Pêssego','Lilás','Rosa','Azul','Mel'][i]);$('tints').append(tint)
 });
 const form=q('.editor');form.oninput=preview;preview();
 form.onsubmit=e=>{
  e.preventDefault();Object.assign(db.me,{name:$('nick').value.trim()||'Estudante',goal:$('motto').value.trim(),pet,color});
  db.team=$('team').value.trim()||'Minha turma';saveClub();if(enrolled&&enrolled===session())api({op:'profile',profile:db.me}).catch(()=>toast('Perfil salvo só no dispositivo.'));updateAvatar();closeModal();draw();toast('Perfil atualizado')
 }
}
function link(){
 saveClub();
 const packed=btoa(Array.from(new TextEncoder().encode(JSON.stringify(own())),n=>String.fromCharCode(n)).join(''));
 return new URL('./foco.html',location.href).href+'#card='+packed
}
function decode(text){
 const code=text.trim().split('#card=')[1];
 if(!code||code.length>1800)throw Error();
 const {id,name,pet,color,goal,at,keys,totals}=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code),c=>c.charCodeAt(0))));
 const valid=(s,max)=>typeof s==='string'&&s.length<=max;
 if(!valid(id,20)||!/^[a-f0-9]{20}$/.test(id)||!valid(name,22)||!name.trim()||!valid(goal,56)||
 !Number.isInteger(pet)||pet<0||pet>=names.length+extraFaces.length||!Number.isInteger(color)||color<0||color>=6||!Number.isSafeInteger(at)||at<1||at>Date.now()+300000||
 !Array.isArray(keys)||keys.length!==3||keys.some((k,i)=>!valid(k,10)||!(i===2?/^\d{4}-\d\d$/:/^\d{4}-\d\d-\d\d$/).test(k))||
 !Array.isArray(totals)||totals.length!==3||totals.some((n,i)=>!Number.isInteger(n)||n<0||n>[1440,10080,44640][i]))throw Error();
 return {id,name,goal,pet,color,at,keys,totals}
}
function share(){
 const url=link();
 showModal('Meu cartão de foco',card(db.me)+'<p>Quem receber o link verá seu apelido, avatar, lema, horário de envio e totais de hoje, da semana e do mês. Envie de novo para atualizar.</p><input aria-label="Link do cartão" class="field" readonly id="my-link"><div id="send-card"></div>');
 $('my-link').value=url;$('my-link').onclick=e=>e.target.select();
 if(navigator.share)$('send-card').append(action('Compartilhar',async()=>{try{await navigator.share({title:'Minha turma no Mimo',url})}catch(e){if(e.name!=='AbortError')toast('Copie o link abaixo.')}},true));
 $('send-card').append(action('Copiar link',async()=>{
  try{await navigator.clipboard.writeText(url);toast('Link copiado')}catch{$('my-link').select();toast('Selecione e copie o link.')}
 },!navigator.share))
}
function add(){
 showModal('Adicionar à turma','<p>Peça para um amigo tocar em “Meu cartão” e enviar o link.</p><input id="friend-url" class="field" placeholder="Cole o link do cartão" aria-label="Cartão do amigo"><div id="receive"></div>');
 $('receive').append(action('Ver cartão',()=>receive($('friend-url').value),true))
}
function stamp(p){return new Date(p.at).toLocaleString('pt-BR',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})}
function receive(text){
 let p;try{p=decode(text)}catch{toast('Esse cartão é inválido. Peça outro link.');return}
 if(p.id===db.me.id){toast('Esse cartão é seu.');return}
 const old=db.friends.find(f=>f.id===p.id);
 if(old&&old.at>=p.at){toast('Você já tem esta versão ou uma mais recente.');return}
 showModal(old?'Atualizar cartão':'Convite para estudar',card(p)+'<p>'+stamp(p)+' · '+time(p.totals[0])+' no dia, '+time(p.totals[1])+' na semana e '+time(p.totals[2])+' no mês.</p><p>Cartão não verificado. Os dados ficam neste aparelho.</p><div id="accept"></div>');
 $('accept').append(action(old?'Atualizar na turma':'Adicionar à turma',()=>{
  db.friends=db.friends.filter(f=>f.id!==p.id).concat(p);if(selected){const g=db.groups.find(g=>g.id===selected);if(g&&!g.members.includes(p.id))g.members.push(p.id)}saveClub();closeModal();draw()
 },true))
}
function details(p){
 if(p.id===db.me.id)return edit();
 showModal('Cartão da turma',card(p)+'<p>Atualizado em '+stamp(p)+'. Peça um novo cartão para atualizar os minutos.</p><div id="manage"></div>');
 $('manage').append(action('Atualizar com link',add),action('Remover da turma',()=>{
  if(confirm('Remover este cartão do aparelho?')){db.friends=db.friends.filter(f=>f.id!==p.id);db.groups.forEach(g=>g.members=g.members.filter(v=>v!==p.id));saveClub();closeModal();draw()}
 }))
}
function draw(){
 const me=own(),group=db.groups.find(g=>g.id===selected);
 club.innerHTML='<div class="club-head"><h2>'+esc(group?.title||db.team)+'</h2></div><div class="periods"></div><div class="standings"></div><div class="club-actions"></div><p class="club-note"></p>';
 if(!group)q('.club-head').append(action('Editar perfil',()=>edit()));scopes(group);
 ['Hoje','Semana','Mês'].forEach((label,i)=>{
  const b=action(label,()=>{range=i;draw();q('.periods').children[i].focus({preventScroll:true})},range===i);
  b.setAttribute('aria-pressed',String(range===i));q('.periods').append(b)
 });
 const score=p=>p.keys[range]===me.keys[range]?p.totals[range]:-1;
 const all=[me,...db.friends.filter(p=>!group||group.members.includes(p.id))].sort((a,b)=>score(b)-score(a));
 let rank=0;
 all.forEach((p,i)=>{
  const n=score(p);
  if(!i||n!==score(all[i-1]))rank=i+1;
  const row=action('',()=>details(p));row.className='player'+(p===me?' myself':'');
  row.innerHTML='<b>'+(n<0?'–':rank+'º')+'</b>'+img(p)+'<span><b>'+esc(p.name)+(p===me?' · eu':'')+'</b><small>'+esc(p.goal)+'</small>'+(p===me?'':'<small>'+stamp(p)+'</small>')+'</span><b>'+(n<0?'Antigo':time(n))+'</b>';
  q('.standings').append(row)
 });
 q('.club-actions').append(action('Meu cartão',share,true),action('+ Adicionar',add));
 q('.club-note').textContent='Ranking local, sem verificação. '+(db.friends.length?'Totais enviados pelos amigos. Troquem novos cartões para atualizar.':'Troque cartões com amigos para comparar o tempo de foco.')+(range===1?' A semana começa na segunda.':'');
}
for(const [section,item] of Object.entries({shop:'gift',unlock:'coins',progress:'podium'})){const art=new Image();art.src='models/'+item+'.webp';art.alt='';art.className='club-art';q('#'+section+' .heading').append(art)}
heading.querySelector('h1').textContent='Ranking de foco';
heading.querySelector('p').textContent='Compare sessões concluídas na sua turma.';
heading.querySelector('.eyebrow').textContent='Turma e progresso';
if(window.mimoRoom)heading.querySelector('p').textContent='Compare o tempo de foco em cartões ou salas privadas.';
const label=document.createElement('h2');label.className='personal-title';label.textContent='Seu progresso';club.after(label);
const oldTab=tab;
tab=function(t){oldTab(t);if(t==='progress')draw()};window.mimoSetTab=tab;
window.addEventListener('focus',()=>{if(progress.classList.contains('active'))draw()});
function route(){
 const hash=location.hash;
 if(!/^#(turma$|perfil$|pet=[0-5]$|card=)/.test(hash))return;
 selected='';tab('progress');
 if(hash.startsWith('#card='))receive(hash);
 if(hash==='#perfil')edit();
 if(hash.startsWith('#pet='))edit(Number(hash.slice(-1)));
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
window.addEventListener('hashchange',route);route()
})();
