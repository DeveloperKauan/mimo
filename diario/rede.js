// Só habilitar na implantação com serviço próprio e consentimento de participação.
const SERVICE_URL=''
let lastSent=null,sending=false
async function roomRequest(body){
 const token=sessionStorage.getItem('mimo.plus.session')
 if(!SERVICE_URL||!token)throw Error('Sessão indisponível')
 const r=await fetch(SERVICE_URL+'/room',{method:'POST',redirect:'error',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error('Serviço indisponível')
 return r.json()
}
async function presence(force=false){
 if(!SERVICE_URL||!data.presence||sending)return
 const live=!!(data.session?.end>Date.now())
 if(!force&&lastSent===live)return
 sending=true
 try{
 await roomRequest({op:'pulse',live})
 lastSent=live
 }catch{lastSent=null}finally{sending=false}
 if(live!==!!(data.session?.end>Date.now()))presence()
}
async function onlineRanks(){
 try{
 const info=await roomRequest({op:'info'})
 if(!info.enrolled)throw Error()
 const opts=[{gid:'friends',title:'Amigos'},...info.groups]
 open('Ranking online','<p>O servidor conta apenas o tempo conectado. Horário de Brasília.</p><select id="liveGroup" aria-label="Grupo online">'+opts.map((g,i)=>'<option value="'+i+'">'+esc(g.title)+'</option>').join('')+'</select><div id="scores"></div><button class="plain" id="refreshOnline">Atualizar</button><button class="prime" id="presence"></button><p class="sub">Ao ativar, seus grupos verão sua presença e seu tempo de estudo. O diário não é enviado.</p><a class="plain" href="../foco.html#turma">Convites e participação</a>')
 const field=$('liveGroup'),scores=$('scores'),btn=$('presence')
 const describe=()=>btn.textContent=data.presence?'Desativar presença':'Ativar presença'
 describe()
 btn.onclick=async()=>{
 btn.disabled=true
 try{
 if(data.presence){data.presence=false;save();await roomRequest({op:'pulse',live:false});lastSent=false}
 else{data.presence=true;if(save())await presence(true)}
 }catch{scores.textContent='Sem conexão. O envio local foi desativado.'}finally{describe();btn.disabled=false}
 }
 async function update(){
 const idx=field.value
 try{
 const {rows}=await roomRequest({op:'rank',gid:opts[idx].gid})
 if(idx!==field.value)return
 const i=data.range??1
 scores.innerHTML='<p class="sub">'+['Hoje','Semana','Mês'][i]+'</p>'+rows.sort((a,b)=>b.totals[i]-a.totals[i]).map(p=>'<div class="row"><div>'+esc(p.name)+(p.live?'<small>Em foco</small>':'')+'</div><b>'+duration(p.totals[i]*60)+'</b></div>').join('')
 }catch{scores.textContent='Não foi possível atualizar.'}
 }
 field.onchange=update;$('refreshOnline').onclick=update;update()
 }catch{open('Entre na sua turma','<p>Confira a conexão e sua participação no grupo.</p><a class="prime sp" href="../foco.html#turma">Acessar salas</a>')}
}
if(SERVICE_URL)setInterval(()=>{if(data.session?.end||lastSent===true)presence(true)},30000)
