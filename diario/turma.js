// Cartões locais compatíveis com o formato do club.js original.
const clubKey='mimo.club.1'
function getClub(){
 const db=JSON.parse(localStorage.getItem(clubKey)||'null')||{me:{id:uid().replaceAll('-','').slice(0,20),name:'Estudante',goal:'Um passo por vez',pet:0,color:0},team:'Minha turma',friends:[]}
 db.groups??=[]
 return db
}
function writeClub(db){
 try{localStorage.setItem(clubKey,JSON.stringify(db));return true}
 catch{open('Sem espaço','<p>Libere espaço para salvar sua turma.</p>');return false}
}
function periods(){return [day(),day(-((new Date().getDay()+6)%7)),day().slice(0,7)]}
function makeCard(me){
 const keys=periods()
 const totals=keys.map((k,i)=>Math.min([1440,10080,44640][i],Math.floor(data.logs.filter(x=>x.day>=k&&x.day<=day()).reduce((s,x)=>s+x.sec,0)/60)))
 return {id:me.id,name:me.name,goal:me.goal||'',pet:me.pet,color:me.color,animal:data.animal,look:data.look,at:Date.now(),keys,totals}
}
function cardURL(payload){
 const code=btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(payload))))
 return new URL('./',location.href).href+'#card='+code
}
function decodeCard(input){
 const code=input.trim().split('#card=')[1]
 if(!code||code.length>1800)throw Error()
 const {id,name,goal,pet,color,animal,look,at,keys,totals}=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code),c=>c.charCodeAt(0))))
 const integer=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max
 if(typeof id!=='string'||!/^[a-f0-9]{20}$/.test(id)||typeof name!=='string'||!name.trim()||name.length>22||typeof goal!=='string'||goal.length>56||!integer(pet,128)||!integer(color,5)||!integer(at,Date.now()+300000))throw Error()
 if(!Array.isArray(keys)||keys.length!==3||keys.some((v,i)=>typeof v!=='string'||!(i===2?/^\d{4}-\d\d$/:/^\d{4}-\d\d-\d\d$/).test(v)))throw Error()
 if(!Array.isArray(totals)||totals.length!==3||totals.some((n,i)=>!integer(n,[1440,10080,44640][i])))throw Error()
 return {id,name,goal,pet,color,at,keys,totals,...(integer(animal,2)&&integer(look,2)?{animal,look}:{})}
}
function createCard(){
 const db=getClub()
 sheetForm('Meu cartão',field('Apelido','name',db.me.name,'required maxlength="22"')+field('Lema','goal',db.me.goal,'maxlength="56"')+'<p class="sub">O cartão mostra seu pet, apelido, lema, horário e minutos de hoje, semana e mês. Tarefas e diário ficam privados.</p>',v=>{
 if(!v.name.trim())return
 Object.assign(db.me,{name:v.name.trim(),goal:v.goal.trim()})
 if(!writeClub(db))return
 const card=makeCard(db.me),url=cardURL(card)
 open('Confira antes de enviar','<div class="working">'+pet()+'<b>'+esc(card.name)+'</b></div><p>'+esc(card.goal)+'</p><p class="sub">Hoje · '+card.totals[0]+' min<br>Semana · '+card.totals[1]+' min<br>Mês · '+card.totals[2]+' min</p><p>Quem tiver o link pode ler esta versão. Ele não expira e não se atualiza sozinho.</p><input id="shareUrl" aria-label="Link do cartão" readonly><button class="prime sp" id="copyCard">Copiar link</button>'+(navigator.share?'<button class="plain" id="sendCard">Compartilhar</button>':''))
 $('shareUrl').value=url
 $('copyCard').onclick=async()=>{try{await navigator.clipboard.writeText(url);$('copyCard').textContent='Copiado'}catch{$('shareUrl').select()}}
 if($('sendCard'))$('sendCard').onclick=()=>navigator.share({title:'Meu Mimo',url}).catch(()=>{})
 },'Ver cartão')
}
function pasteCard(){
 sheetForm('Adicionar amigo',field('Link do cartão','url','','required maxlength="2200" autocomplete="off"'),v=>previewFriend(v.url),'Conferir cartão')
}
function previewFriend(url){
 let p
 try{p=decodeCard(url)}catch{return open('Cartão inválido','<p>Peça um novo link ao seu amigo.</p>')}
 const db=getClub(),old=db.friends.find(f=>f.id===p.id)
 if(p.id===db.me.id||old?.at>=p.at)return open('Cartão já conhecido','<p>Você já tem este cartão ou uma versão mais recente.</p>')
 open(old?'Atualizar amigo?':'Adicionar amigo?', '<div class="working">'+(p.animal!=null?pet(p.animal,p.look):'')+'<b>'+esc(p.name)+'</b></div><p>'+esc(p.goal)+'</p><p class="sub">'+p.totals[1]+' min na semana do envio · '+new Date(p.at).toLocaleDateString('pt-BR')+'</p><button id="accept" class="prime">Salvar nos amigos</button>')
 $('accept').onclick=()=>{db.friends=db.friends.filter(f=>f.id!==p.id).concat(p);if(writeClub(db)){data.group=0;save();closeSheet();page='group';render()}}
}
function groupEditor(index=-1){
 const db=getClub(),current=db.groups[index]
 sheetForm(current?'Editar grupo':'Criar grupo',field('Nome','title',current?.title||'','required maxlength="32"')+field('Meta semanal conjunta em minutos','target',current?.target||'','type="number" min="1" max="100000" placeholder="Opcional"')+'<p class="sub">Grupo neste aparelho. Marque os cartões que deseja comparar.</p>'+db.friends.map((p,i)=>'<label class="import"><input type="checkbox" name="member'+i+'" '+(current?.members.includes(p.id)?'checked':'')+'>'+esc(p.name)+'</label>').join(''),v=>{
 if(!v.title.trim())return
 const next={id:current?.id||uid().replaceAll('-','').slice(0,20),title:v.title.trim(),target:+v.target,members:db.friends.filter((p,i)=>v['member'+i]).map(p=>p.id)}
 const pos=current?index:db.groups.length
 db.groups[pos]=next
 if(writeClub(db)){data.group=pos+1;data.range=1;persist()}
 })
 if(current)$('sheet').insertAdjacentHTML('beforeend','<button class="plain discard" id="removeGroup">Excluir grupo</button>')
 if(current)$('removeGroup').onclick=()=>{if(confirm('Excluir só o grupo e manter os amigos?')){db.groups.splice(index,1);if(writeClub(db)){data.group=0;persist()}}}
}
function renderClub(){
 const db=getClub(),group=db.groups[data.group-1],range=data.range??1,k=periods()[range]
 const friends=db.friends.filter(f=>!group||group.members.includes(f.id))
 const me={mine:true,name:'Você',animal:data.animal,look:data.look,seconds:data.logs.filter(x=>x.day>=k&&x.day<=day()).reduce((s,x)=>s+x.sec,0)}
 const all=[me,...friends.map(p=>({...p,seconds:p.keys[range]===k?p.totals[range]*60:-1}))].sort((a,b)=>b.seconds-a.seconds)
 const sum=all.reduce((v,p)=>v+Math.max(0,p.seconds),0)
 const portraits=friends.filter(p=>p.animal!=null).slice(0,2).map(p=>pet(p.animal,p.look))
 const controls='<select aria-label="Grupo" onchange="data.group=+this.value;save();renderClub()">'+['Amigos',...db.groups.map(g=>g.title)].map((title,i)=>'<option value="'+i+'" '+(data.group===i?'selected':'')+'>'+esc(title)+'</option>').join('')+'</select><div class="chips">'+['Hoje','Semana','Mês'].map((n,i)=>'<button aria-label="Período · '+n+'" aria-pressed="'+(range===i)+'" onclick="data.range='+i+';save();renderClub()">'+n+'</button>').join('')+'</div>'
 const rows=all.map(p=>'<div class="row"><b>'+(p.seconds<0?'–':all.findIndex(x=>x.seconds===p.seconds)+1)+'</b>'+(p.animal!=null?pet(p.animal,p.look):'')+'<div>'+esc(p.name)+(p.mine?'':'<small>Cartão de '+new Date(p.at).toLocaleDateString('pt-BR')+'</small>')+'</div><b>'+(p.seconds<0?'Atualizar':duration(p.seconds))+'</b></div>').join('')
 const progress=group?.target&&range===1?'<label>Meta · '+group.target+' min<progress max="'+group.target+'" value="'+sum/60+'"></progress></label>':''
 $('body').innerHTML='<h1>Turma</h1><p class="sub">'+(friends.length?'Ranking por cartões. Envie de novo para atualizar.':'Adicione um cartão para estudar em companhia.')+'</p>'+controls+'<div class="friends"><div class="land"></div>'+MimoArt.sky()+'<div class="trio">'+(portraits[0]||'')+pet()+(portraits[1]||'')+'</div></div><div class="collective"><b>Tempo juntos</b><h1>'+duration(sum)+'</h1></div>'+progress+rows+'<button class="prime sp" onclick="createCard()">Meu cartão</button><div class="extras">'+action('Adicionar amigo','pasteCard()')+(SERVICE_URL?action('Ranking online','onlineRanks()'):'')+action('Criar grupo','groupEditor()')+(group?action('Editar grupo','groupEditor('+(data.group-1)+')'):'')+'<a href="../foco.html#turma">Gerenciar amigos e salas ↗</a></div>'
}
function incoming(){
 if(location.hash.startsWith('#card=')){
 const url=location.href;history.replaceState(null,'',location.pathname);previewFriend(url)
 }
}
