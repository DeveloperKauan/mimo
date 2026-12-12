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
const avatar=p=>'<img alt="'+names[p.pet]+'" src="models/'+p.pet+'.webp">';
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
let room=null,peers=[],busy=false,sessionAtJoin='',lastSync=0;
function session(){return sessionStorage.getItem('mimo.plus.session')||''}
function resetRoom(){room=null;peers=[];sessionAtJoin='';lastSync=0}
async function joinRoom(op,code){
 if(busy)return;
 busy=true;
 try{
  const token=session();
  const result=await window.mimoRoom({op:op==='resume'?'sync':op,code,profile:own()});
  if(token!==session())return;
  if(op==='leave')resetRoom();
  else{room=result.code;peers=result.peers;sessionAtJoin=token;lastSync=Date.now()}
  if(op!=='sync')closeModal();
  draw()
 }catch(e){if(op!=='sync')toast('Confira o código, o acesso e a conexão.');else toast('Sem atualização da sala.')}
 finally{busy=false}
}
async function manageRoom(){
 if(!session()){tab('settings');toast('Entre com seu e-mail para usar as salas.');return}
 let info;
 try{info=await window.mimoRoom({op:'info'})}catch{toast('Não foi possível consultar a sala.');return}
 showModal('Sala por convite','<p>Ao entrar, você compartilha seu perfil, os totais de foco e a hora da atualização com até 49 colegas. Qualquer participante pode repassar o código. A sala atualiza a cada minuto enquanto a aba Turma estiver visível.</p><input class="field" aria-label="Código da sala" placeholder="Código da sala" id="room-code"><div id="room-actions"></div>');
 const field=$('room-code'),actions=$('room-actions');
 if(info.code){
  field.value=info.code;field.readOnly=true;field.onclick=()=>field.select();
  actions.append(action('Copiar convite',async()=>{try{await navigator.clipboard.writeText(info.code);toast('Código copiado')}catch{field.select()}}),
   action('Atualizar sala',()=>joinRoom('resume',info.code),true),
   action('Sair e apagar meu cartão da sala',()=>joinRoom('leave')))
 }else{
  resetRoom();
  actions.append(action('Entrar com código',()=>joinRoom('join',field.value.trim()),true),action('Criar sala',()=>joinRoom('create')))
 }
}
if(window.mimoRoom)setInterval(()=>{
 if(!room||document.hidden||!progress.classList.contains('active'))return;
 if(sessionAtJoin!==session()){resetRoom();draw();return}
 if(Date.now()-lastSync>=60000&&!$('modal').classList.contains('show'))joinRoom('sync',room)
},10000);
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
 colors.forEach((c,i)=>{
  const face=action('',()=>{pet=i;preview()});face.innerHTML=avatar({pet:i});$('faces').append(face);
  const tint=action('',()=>{color=i;preview()});tint.style.background=c;tint.setAttribute('aria-label',['Menta','Pêssego','Lilás','Rosa','Azul','Mel'][i]);$('tints').append(tint)
 });
 const form=q('.editor');form.oninput=preview;preview();
 form.onsubmit=e=>{
  e.preventDefault();Object.assign(db.me,{name:$('nick').value.trim()||'Estudante',goal:$('motto').value.trim(),pet,color});
  db.team=$('team').value.trim()||'Minha turma';saveClub();updateAvatar();closeModal();draw();toast('Perfil atualizado')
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
 ![pet,color].every(x=>Number.isInteger(x)&&x>=0&&x<6)||!Number.isSafeInteger(at)||at<1||at>Date.now()+300000||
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
  db.friends=db.friends.filter(f=>f.id!==p.id).concat(p);saveClub();closeModal();draw()
 },true))
}
function details(p){
 if(p.id===db.me.id)return edit();
 if(room){showModal('Colega de sala',card(p)+'<p>Atualizado em '+stamp(p)+'</p>');return}
 showModal('Cartão da turma',card(p)+'<p>Atualizado em '+stamp(p)+'. Peça um novo cartão para atualizar os minutos.</p><div id="manage"></div>');
 $('manage').append(action('Atualizar com link',add),action('Remover da turma',()=>{
  if(confirm('Remover este cartão do aparelho?')){db.friends=db.friends.filter(f=>f.id!==p.id);saveClub();closeModal();draw()}
 }))
}
function draw(){
 const me=own();
 club.innerHTML='<div class="club-head"><h2>'+esc(db.team)+'</h2></div><div class="periods"></div><div class="standings"></div><div class="club-actions"></div><p class="club-note"></p>';
 q('.club-head').append(action('Editar perfil',()=>edit()));
 ['Hoje','Semana','Mês'].forEach((label,i)=>{
  const b=action(label,()=>{range=i;draw();q('.periods').children[i].focus({preventScroll:true})},range===i);
  b.setAttribute('aria-pressed',String(range===i));q('.periods').append(b)
 });
 const score=p=>p.keys[range]===me.keys[range]?p.totals[range]:-1;
 if(room&&sessionAtJoin!==session())resetRoom();const all=[me,...(room?peers:db.friends)].sort((a,b)=>score(b)-score(a));
 let rank=0;
 all.forEach((p,i)=>{
  const n=score(p);
  if(!i||n!==score(all[i-1]))rank=i+1;
  const row=action('',()=>details(p));row.className='player'+(p===me?' myself':'');
  row.innerHTML='<b>'+(n<0?'–':rank+'º')+'</b>'+img(p)+'<span><b>'+esc(p.name)+(p===me?' · eu':'')+'</b><small>'+esc(p.goal)+'</small>'+(p===me?'':'<small>'+stamp(p)+'</small>')+'</span><b>'+(n<0?'Antigo':time(n))+'</b>';
  q('.standings').append(row)
 });
 q('.club-actions').append(action('Meu cartão',share,true),action('+ Adicionar',add));
 q('.club-note').textContent=(db.friends.length?'Totais enviados pelos amigos. Troquem novos cartões para atualizar.':'Troque cartões com amigos para comparar o tempo de foco.')+(range===1?' A semana começa na segunda.':'');
 if(window.mimoRoom){club.append(action(room?'Gerenciar sala':'Sala por convite',manageRoom));if(room){q('.club-actions').replaceChildren(action('Atualizar sala',()=>joinRoom('sync',room),true),action('Ver cartões',()=>{resetRoom();draw()}));q('.club-note').textContent='Sala por convite · última atualização '+new Date(lastSync).toLocaleTimeString('pt-BR');}}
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
 tab('progress');
 if(hash.startsWith('#card='))receive(hash);
 if(hash==='#perfil')edit();
 if(hash.startsWith('#pet='))edit(Number(hash.slice(-1)));
 try{history.replaceState(null,'',location.pathname+location.search)}catch{}
}
window.addEventListener('hashchange',route);route()
})();
