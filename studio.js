(()=>{
'use strict';
// Set only after deploying the billing service.
const api='';
if(api)window.mimoRoom=payload=>call('/room',payload);
const one=s=>document.querySelector(s);
function button(label,action){
 const b=document.createElement('button');
 b.className='studio-button';b.textContent=label;b.type='button';b.onclick=action;return b
}
const root=document.body,modal=$('modal'),homeTitle=document.title;
const solo=button('Concentrar',()=>setSolo(!root.classList.contains('solo')));
one('.timer-context').append(solo);
function setSolo(on){
 root.classList.toggle('solo',on);
 solo.textContent=on?'Sair do modo foco':'Concentrar';
 solo.setAttribute('aria-pressed',String(on));
 window.scrollTo(0,0)
}
const back=button('',()=>{tab('focus');solo.focus({preventScroll:true})});
back.id='return-clock';root.append(back);
function sync(){
 const away=!$('focus').classList.contains('active');
 if(away&&root.classList.contains('solo'))setSolo(false);
 const t=state.timer,live=t.end||t.remaining!==t.total;
 const label=$('time').textContent+' · '+$('timer-caption').textContent;
 back.hidden=!away||!live||modal.classList.contains('show');
 if(!back.hidden)back.textContent='↩ '+label;
 const title=live?label+' · Mimo':homeTitle;
 if(document.title!==title)document.title=title
}
const watch=new MutationObserver(sync);
for(const el of [$('focus'),modal,$('progress')])watch.observe(el,{attributes:true,attributeFilter:['class']});
for(const el of [$('time'),$('timer-caption')])watch.observe(el,{subtree:true,childList:true,characterData:true});
sync();
const slider=$('slide-start');
const caption=slider.querySelector('.slide-caption');
caption.textContent='Toque ou deslize';
slider.setAttribute('aria-label','Iniciar foco com Enter, toque no texto ou deslize');
let tap;
slider.addEventListener('pointerdown',e=>{tap=e.isPrimary&&e.button===0&&e.clientX-slider.getBoundingClientRect().left>slider.querySelector('.slide-thumb').offsetWidth+24?e:null});
slider.addEventListener('pointercancel',()=>tap=null);
slider.addEventListener('pointerup',e=>{
 if(tap&&tap.pointerId===e.pointerId&&Math.hypot(e.clientX-tap.clientX,e.clientY-tap.clientY)<8)
 slider.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',cancelable:true}));
 tap=null
});
let previous;
modal.setAttribute('aria-labelledby','modal-title');
new MutationObserver(()=>{
 const open=modal.classList.contains('show');
 if(open&&!previous)previous=document.activeElement;
 if(!one('.app').contains(modal))one('.app').inert=open;
 if(open&&!modal.contains(document.activeElement))$('close-modal').focus({preventScroll:true});
 if(!open){previous?.focus({preventScroll:true});previous=null}
}).observe(modal,{attributes:true,attributeFilter:['class'],childList:true,subtree:true});
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented)return;
 if(modal.classList.contains('show')){
  if(e.key==='Escape'){$('close-modal').click();return}
  if(e.key!=='Tab')return;
  const list=[...modal.querySelectorAll('button,input,textarea,select,a[href],[tabindex="0"]')].filter(x=>!x.disabled&&x.getClientRects().length);
  if(list.length&&document.activeElement===(e.shiftKey?list[0]:list.at(-1))){
   e.preventDefault();(e.shiftKey?list.at(-1):list[0]).focus()
  }
 }else if(e.key==='Escape'&&root.classList.contains('solo'))setSolo(false)
});
one('#unlock h1').textContent='Tempo livre';
one('#unlock .heading p').textContent='Ganhe minutos com desafios ou use suas moedas.';
one('#unlock .market .heading p').remove();
one('#unlock .market .eyebrow').textContent='Moedas de foco';
one('#shop .shop-heading p').textContent='Adote um pet com 30 minutos de foco. Use moedas para personalizar seu mundo.';
one('#settings .heading p').textContent='Aparência, sessões e preferências.';
const report=document.createElement('div');
report.className='card studio-report';
one('#progress .mini-grid').after(report);
function week(){
 const days=Array.from({length:14},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i-13);return {key:dateKey(d),name:'DSTQQSS'[d.getDay()],minutes:0}});
 for(const h of state.history)if(h.type==='focus'){
  const day=days.find(d=>d.key===dateKey(new Date(h.at)));if(day)day.minutes+=Number(h.minutes)||0
 }
 const sum=a=>a.reduce((s,x)=>s+x.minutes,0),current=days.slice(7),total=sum(current),diff=total-sum(days.slice(0,7)),max=Math.max(1,...current.map(x=>x.minutes));
 report.innerHTML='<div class="eyebrow">Últimos 7 dias</div><h2>'+total+' min de foco</h2><div class="week-bars">'+current.map(x=>'<div aria-label="'+x.key+', '+x.minutes+' minutos">'+x.minutes+'<i class="'+(x.minutes?'':'empty')+'" style="height:'+Math.max(3,80*x.minutes/max)+'px"></i>'+x.name+'</div>').join('')+'</div><p class="small">'+(total||diff?(diff>0?'+':'')+diff+' min em relação aos 7 dias anteriores.':'Complete uma sessão para começar seu histórico.')+'</p>'
}
new MutationObserver(()=>{if($('progress').classList.contains('active'))week()}).observe($('progress'),{attributes:true,attributeFilter:['class']});
week();
// Plus uses a separate session. Local focus history stays usable offline.
const panel=document.createElement('div');
panel.className='card studio-report';
one('#settings .heading').after(panel);
const sessionKey='mimo.plus.session';
let session=api&&sessionStorage.getItem(sessionKey)||'';
const openPlan=()=>{tab('settings');panel.scrollIntoView({block:'center'})};
const more=button(api?'Relatório de 28 dias · Plus':'Conhecer o Mimo Plus',openPlan);
more.style.gridColumn='1/-1';report.after(more);
const note=document.createElement('p');note.setAttribute('role','status');
function view(title,text){
 panel.innerHTML='<div class="eyebrow">Mimo Plus</div><h2></h2><p class="small"></p>';
 panel.querySelector('h2').textContent=title;panel.querySelector('p').textContent=text;
 note.textContent='';panel.append(note)
}
async function call(path,data={}){
 const r=await fetch(api+path,{method:'POST',headers:{'Content-Type':'application/json',...(session?{Authorization:'Bearer '+session}:{})},body:JSON.stringify(data),signal:AbortSignal.timeout(18000)});
 if(!r.ok){
  if(r.status===401&&session){forget();login();throw Error('Entre novamente para continuar.')}
  throw Error(({401:'Código inválido ou expirado.',429:'Muitas tentativas. Tente mais tarde.',409:'Assinatura já encontrada. Atualize o plano.',403:'Confira se sua assinatura está ativa.'})[r.status]||'Serviço indisponível. Tente novamente.')
 }
 return r.json()
}
function forget(){session='';sessionStorage.removeItem(sessionKey);window.dispatchEvent(new Event('mimo-auth'))}
function action(label,fn,primary=false){
 const b=button(label,async()=>{
  if(panel.getAttribute('aria-busy')==='true')return;
  panel.setAttribute('aria-busy','true');b.disabled=true;note.textContent='Aguarde…';
  try{await fn();if(note.textContent==='Aguarde…')note.textContent=''}
  catch(e){note.textContent=e instanceof TypeError?'Verifique sua conexão e tente novamente.':e.message}
  finally{b.disabled=false;panel.removeAttribute('aria-busy')}
 });
 if(primary)b.className='primary';panel.insertBefore(b,note);return b
}
function field(label,type){
 const input=document.createElement('input');input.type=type;input.className='field';input.placeholder=label;input.setAttribute('aria-label',label);input.required=true;
 panel.insertBefore(input,note);return input
}
function login(){
 view('Seu progresso em 28 dias','Entre para ver o preço ou recuperar sua assinatura. Enviaremos um código por e-mail. O foco e o resumo semanal continuam gratuitos.');
 const email=field('Seu e-mail','email');email.autocomplete='email';
 const send=action('Receber código',async()=>{
  if(!email.reportValidity())return;
  const address=email.value.trim();
  await call('/code',{email:address});
  view('Confira seu e-mail','Digite o código enviado para '+address+'. Ele vale por 10 minutos.');
  const code=field('Código de 6 dígitos','text');code.autocomplete='one-time-code';code.inputMode='numeric';code.maxLength=6;code.pattern='[0-9]{6}';
  const verify=action('Entrar',async()=>{
   if(!code.reportValidity())return;
   const result=await call('/verify',{email:address,code:code.value});
   session=result.token;sessionStorage.setItem(sessionKey,session);window.dispatchEvent(new Event('mimo-auth'));await account()
  },true);
  code.onkeydown=e=>{if(e.key==='Enter')verify.click()};code.focus();
  action('Trocar e-mail ou reenviar',login)
 },true);
 email.onkeydown=e=>{if(e.key==='Enter')send.click()}
}
function analysis(values){
 const totals=Array.from({length:4},(_,i)=>values.slice(i*7,i*7+7).reduce((a,b)=>a+b,0));
 const days=values.filter(Boolean).length;
 const total=totals.reduce((a,b)=>a+b,0),peak=Math.max(...totals);
 view(total+' min em '+days+' dias ativos',days?'Média de '+Math.round(total/days)+' min por dia ativo. Melhor semana com '+peak+' min.':'Quando você concluir sessões, poderá comparar quatro semanas aqui.');
 const chart=document.createElement('div');
 totals.forEach((n,i)=>{
  const row=document.createElement('div');row.className='studio-row';
  row.textContent=['Há 3 semanas','Há 2 semanas','Semana anterior','Últimos 7 dias'][i]+' · '+n+' min';
  const bar=document.createElement('progress');bar.max=peak||1;bar.value=n;row.append(bar);chart.append(row)
 });
 panel.insertBefore(chart,note);
 action(api?'Voltar à assinatura':'Voltar à prévia',api?account:preview)
}
function preview(){
 view('Quatro semanas em perspectiva','Prévia gratuita do Plus. Compare semanas, dias ativos e tempo médio com seu histórico neste dispositivo. Assinaturas ainda indisponíveis.');
 action('Ver meu relatório local',()=>analysis(Object.values(localDays())))
}
function localDays(){
 const result={};
 for(let i=27;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);result[dateKey(d)]=0}
 for(const h of state.history)if(h.type==='focus'){
  const key=dateKey(new Date(h.at));if(Object.hasOwn(result,key))result[key]=Math.min(1440,result[key]+Math.round(h.minutes))
 }
 return result
}
async function redirect(path){
 const url=new URL((await call(path)).url);
 if(url.protocol!=='https:'||!['checkout.stripe.com','billing.stripe.com'].includes(url.hostname))throw Error('Endereço de pagamento inválido.');
 location.assign(url.href)
}
async function account(){
 view('Minha assinatura','Consulte seu plano e gerencie o acesso.');
 action('Atualizar plano',account);action('Sair',logout);
 const a=await call('/account');
 if(a.billingDisabled){view('Conta conectada','Abra Turma para gerenciar amigos e grupos.');action('Sair',logout);return}
 const price=(a.price/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
 view(a.active?'Plus ativo':a.existing?'Confira sua assinatura':price+' por mês',a.active?'Ao atualizar, enviamos só datas e minutos de foco dos últimos 28 dias. Para a mesma data guardamos o maior total entre aparelhos. As tarefas ficam aqui.':a.existing?'Consulte a situação do pagamento no portal.':'Relatório de 28 dias com totais salvos na conta. Renovação mensal automática. Cancele pelo portal de assinatura.');
 if(a.active)action('Atualizar e abrir relatório',async()=>{
  const days=Object.fromEntries(Object.entries(localDays()).filter(([,n])=>n>0));
  analysis((await call('/report',{day:today(),days})).minutes)
 },true);
 if(!a.existing)action('Assinar por '+price+'/mês',()=>redirect('/checkout'),true);
 if(a.portal)action('Gerenciar ou cancelar assinatura',()=>redirect('/portal'));
 action('Atualizar plano',account);
 action('Excluir totais da nuvem',async()=>{
  if(confirm('Excluir os totais da nuvem? Seu histórico local e sua assinatura serão mantidos.')){await call('/erase');note.textContent='Totais excluídos.'}
 });
 action('Sair',logout)
}
async function logout(){try{await call('/logout')}finally{forget();login()}}
if(!api)preview();
else if(!session)login();
else account().catch(e=>note.textContent=e.message);
if(location.hash==='#plus')openPlan()
})();
