/* The fitting room owns a draft. Only an explicit confirmation can spend coins. */
(()=>{
'use strict';
const root=$('shop'),panel=document.createElement('div');
panel.id='atelier';$('realm-tabs').after(panel);
const slotsUI={animal:'Pets',outfit:'Roupas',head:'Cabeça',buddy:'Amigos'};
panel.innerHTML=`<div id="mirror">
 <div class="at-top"><button id="at-reset">Desfazer</button><span id="at-mode"></span><button id="at-pet">Meu pet</button></div>
 <div id="runway"><button id="at-prev" aria-label="Opção anterior">‹</button><div id="model"></div><button id="at-next" aria-label="Próxima opção">›</button></div>
 <div id="at-name" aria-live="polite"></div>
 <div id="at-actions"><button id="at-summary">Ver conjunto</button><button id="at-apply" class="primary"></button></div>
 </div>
 <div id="at-tabs" class="seg">${Object.entries(slotsUI).map(([key,v])=>'<button data-rack="'+key+'">'+v+'</button>').join('')}</div>
 <div id="at-meta"><span id="at-count"></span><button id="at-owned">Minha coleção</button><button id="at-team">Vasco</button></div>
 <div id="rack"></div><div id="at-hint">Deslize no pet ou segure e arraste pelas opções. Solte para experimentar.</div>`;
const mini=document.createElement('button');mini.id='at-minibar';panel.append(mini);
mini.onclick=()=>window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'});
if('IntersectionObserver' in window){
 const observer=new IntersectionObserver(()=>{
  panel.classList.toggle('browsing',$('mirror').getBoundingClientRect().bottom<100&&$('rack').getBoundingClientRect().bottom>110)
 },{rootMargin:'-98px 0px 0px'});
 observer.observe($('mirror'));observer.observe($('rack'))
}
let draft=null,signature='',slot='animal',filter='',list=[],pending=null;
const reduced=()=>state.settings.motion===false||matchMedia('(prefers-reduced-motion: reduce)').matches;
const animate=(el,frames,ms=280)=>{if(!reduced()&&el.animate)el.animate(frames,{duration:ms,easing:'cubic-bezier(.2,.85,.26,1.15)'})};
const snapshot=()=>JSON.stringify([state.world.wear,petActive(),state.equip]);
const equipped=()=>state.world.wear;
const owns=i=>state.world.owned.includes(i.id);
const first=i=>!petActive()&&i.slot==='animal';
const price=i=>owns(i)||first(i)?0:i.price;
const changes=()=>petSlots.map(k=>itemBy(draft[k])).filter(i=>i.id!==equipped()[i.slot]||first(i));
const cost=()=>changes().reduce((n,i)=>n+price(i),0);
const legacy=w=>w.head!==equipped().head&&['crown','star','space'].includes(state.equip)?'classic':state.equip;
function portrait(w){
 return '<svg class="actor" viewBox="0 -29 240 189" role="img" aria-label="'+esc(itemBy(w.animal).name)+'">'+petLayer(w,legacy(w))+buddyArt(w.buddy)+'</svg>'
}
function paint(id=draft[slot],motion=true){
 const item=itemBy(id);if(!item)return;
 const w={...draft,[slot]:id},model=$('model');
 if(model.dataset.wear!==JSON.stringify(w)+state.equip){
  model.innerHTML=portrait(w);model.dataset.wear=JSON.stringify(w)+state.equip;
  if(motion)animate(model.firstChild,[{transform:'scale(.945) rotate(-2deg)'},{transform:'scale(1.025) rotate(1deg)',offset:.65},{transform:'none'}],240)
 }
 $('at-name').textContent=item.name+(price(item)?' · '+item.price+' moedas':first(item)?' · grátis':'');
 for(const b of $('rack').children){
  b.setAttribute('aria-pressed',String(b.dataset.look===id))
 }
 if(mini.dataset.look!==model.dataset.wear+id){
  mini.dataset.look=model.dataset.wear+id;mini.innerHTML=portrait(w)+'<span>'+esc(item.name)+'</span><b>Ver conjunto ↑</b>'
 }
 const total=cost(),changed=changes().length,apply=$('at-apply');
 $('at-mode').textContent=!petActive()?'1º pet grátis':changed?'Experimentando':state.name;
 $('at-reset').disabled=!changed||!petActive()&&petSlots.every(k=>draft[k]===equipped()[k]);
 $('at-pet').textContent=petActive()?'Meu pet':'Como usar';
 apply.disabled=!changed;
 apply.textContent=!changed?'Em uso':total?'Revisar · '+total+' moedas':petActive()?'Equipar':'Adotar grátis';
 $('at-summary').textContent=changed?'Conjunto ('+changed+')':'Ver conjunto'
}
function fill(){
 list=catalog.filter(i=>i.slot===slot&&(!filter||(filter==='owned'?owns(i):i.tag==='vasco')));
 list.sort((a,b)=>Number(owns(b))-Number(owns(a)));
 if(filter==='vasco'&&!list.length){filter='';return fill()}
 for(const b of $('at-tabs').querySelectorAll('[data-rack]')){
  const on=b.dataset.rack===slot;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))
 }
 $('at-owned').setAttribute('aria-pressed',String(filter==='owned'));
 $('at-team').setAttribute('aria-pressed',String(filter==='vasco'));
 $('at-team').hidden=slot==='animal';
 $('at-count').textContent=list.length+' opções';
 $('rack').innerHTML=list.map(i=>{
  const w={...draft,[slot]:i.id},label=first(i)?'Grátis':owns(i)?i.id===equipped()[slot]?'Em uso':'Seu':i.price+' moedas';
  const art=slot==='buddy'&&!i.id.startsWith('none-')?itemPreview(i):portrait(w);
  return '<button data-look="'+i.id+'"><span class="miniature">'+art+'</span><b>'+esc(i.name)+'</b><small>'+label+'</small></button>'
 }).join('');
 paint(draft[slot],false)
}
function sync(isPet){
 root.classList.toggle('fitting',isPet);
 if(!isPet){cancel();return}
 if(signature!==snapshot()){draft={...equipped()};signature=snapshot();filter=''}
 fill();window.MimoMenus.refresh()
}
function tryOn(id){
 if(!list.some(x=>x.id===id))return;
 draft[slot]=id;paint();

}
function next(dir){
 const i=list.findIndex(x=>x.id===draft[slot]);if(!list.length)return;
 tryOn(list[(i<0?dir<0?list.length-1:0:(i+dir+list.length)%list.length)].id)
}
function reset(){draft={...equipped()};filter='';fill()}
function apply(){
 if(signature!==snapshot()){sync(true);toast('O conjunto mudou. Confira antes de aplicar.');return}
 const w=state.world,amount=cost(),items=changes(),adopting=!petActive();
 if(!items.length)return;
 if(amount&&!coinChange(-amount,'Provador · '+items.filter(price).map(i=>i.name).join(', '))){toast('Saldo insuficiente.');return}
 for(const i of items){if(!owns(i))w.owned.push(i.id)}
 state.equip=legacy(draft);
 for(const key of petSlots)w.wear[key]=draft[key];
 if(adopting){
  w.petAdopted=true;w.adoptedAtFocus=totalFocusMinutes();
  if(!w.journeyClaims.includes('pet'))w.journeyClaims.push('pet')
 }
 save();closeModal();shopRenderKey='';renderAll();
 toast(!storageOK?'Sem espaço para salvar neste aparelho.':adopting?'Seu pet chegou!':amount?'Conjunto comprado e equipado.':'Conjunto equipado.');
 if(amount||adopting)window.mimoCelebrate?.(amount?'purchase':'adopt')
}
function review(){
 const amount=cost(),balance=state.world.coins-(state.world.pending?.cost||0);
 showModal('Seu conjunto','<div id="closet-summary">'+portrait(draft)+petSlots.map(k=>{
  const i=itemBy(draft[k]);return '<button data-undo="'+k+'" '+(draft[k]===equipped()[k]?'disabled':'')+'><span>'+esc(i.name)+'</span><b>'+(price(i)?i.price+' moedas':'')+'</b><small>'+(draft[k]===equipped()[k]?'':'Desfazer')+'</small></button>'
 }).join('')+'<p>Saldo disponível · '+balance+' moedas</p><button id="at-confirm" class="primary" '+(!changes().length?'disabled':'')+'>'+(balance<amount?'Focar para ganhar '+(amount-balance)+' moedas':amount?'Comprar e equipar por '+amount:petActive()?'Equipar':'Adotar grátis')+'</button></div>');
 $('closet-summary').onclick=e=>{
  const k=e.target.closest('[data-undo]')?.dataset.undo;
  if(k){draft[k]=equipped()[k];fill();review()}
 };
 $('at-confirm').onclick=()=>{if(balance<amount){closeModal();tab('focus')}else apply()}
}
$('at-summary').onclick=review;$('at-apply').onclick=()=>cost()?review():apply();
$('at-reset').onclick=reset;
$('at-pet').onclick=()=>{
 if(!petActive()){showModal('O primeiro pet é grátis','<p>Escolha qualquer um dos '+adoptionIds.length+' pets. Você já tem uma jardineira, um boné e um brotinho. Experimente as peças antes de confirmar. Cada minuto de foco rende duas moedas, além dos bônus.</p>');return}
 const bond=bondProgress();
 showModal(state.name,'<div id="pet-profile">'+portrait(equipped())+'<h3>'+bond.label+'</h3><p>'+(bond.next?bond.remaining+' min para '+bond.next:'Vínculo máximo')+'</p><button class="secondary" id="pat">Carinho</button> <button id="pet-rename-btn" class="secondary">Renomear</button></div>');
 $('pat').onclick=()=>{animate($('pet-profile').firstChild,[{transform:'scale(1)'},{transform:'translateY(-16px) rotate(-8deg)'},{transform:'scale(1)'}],420);toast('♡ '+state.name)}
};
$('at-owned').onclick=()=>{filter=filter==='owned'?'':'owned';fill()};
$('at-team').onclick=()=>{filter=filter==='vasco'?'':'vasco';fill()};
$('at-prev').onclick=()=>next(-1);$('at-next').onclick=()=>next(1);
$('at-tabs').onclick=e=>{const v=e.target.closest('[data-rack]')?.dataset.rack;if(v&&v!==slot){slot=v;fill()}};
window.MimoMenus.attach($('at-tabs'),'[data-rack]');
const rack=$('rack'),stage=$('model');
let blocked=0;
rack.onclick=e=>{if(e.isTrusted&&e.detail&&performance.now()<blocked)return;const b=e.target.closest('[data-look]');if(b)tryOn(b.dataset.look)};
function cancel(){
 if(!pending)return;
 clearTimeout(pending.timer);pending=null;panel.classList.remove('scrubbing');$('model').style.transform='';paint(draft[slot],false)
}
function start(e){
 if(!e.isPrimary||e.button!==0||pending)return;
 const onGrid=e.currentTarget===rack,b=e.target.closest('[data-look]');
 if(onGrid&&!b)return;
 const touch={id:e.pointerId,grid:onGrid,el:e.currentTarget,x:e.clientX,y:e.clientY,chosen:b?.dataset.look||draft[slot],idx:list.findIndex(x=>x.id===draft[slot]),drag:false};
 pending=touch;
 touch.hold=()=>{
  if(pending!==touch||touch.drag)return;
  touch.drag=true;panel.classList.add('scrubbing');
  try{touch.el.setPointerCapture(e.pointerId)}catch{}
  paint(touch.chosen,false)
 };
 touch.timer=setTimeout(touch.hold,220)
}
function move(e){
 const p=pending;if(!p||p.id!==e.pointerId)return;
 const dx=e.clientX-p.x,dy=e.clientY-p.y;
 if(!p.drag&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){cancel();return}
 if(!p.drag&&Math.abs(dx)>6)p.hold();
 if(!p.drag)return;
 if(e.cancelable)e.preventDefault();
 const cell=p.grid?document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-look]'):null;
 const i=Math.max(0,Math.min(list.length-1,p.idx-Math.round(dx/48)));
 const id=p.grid?cell?.dataset.look:list[i]?.id;
 if(id&&id!==p.chosen){p.chosen=id;paint(id,false);if(state.settings.haptics!==false)nativeSend({type:'haptic'})}
 if(!reduced())stage.style.transform='translateX('+Math.max(-13,Math.min(13,dx*.1))+'px) rotate('+Math.max(-4,Math.min(4,dx*.035))+'deg) scale(1.055)'
}
function finish(e){
 const p=pending;if(!p||p.id!==e.pointerId)return;
 const rect=p.el.getBoundingClientRect();
 const commit=p.drag&&e.clientY>=rect.top-42&&e.clientY<=rect.bottom+42&&e.clientX>=rect.left-25&&e.clientX<=rect.right+25;
 if(p.drag)blocked=performance.now()+260;
 clearTimeout(p.timer);pending=null;panel.classList.remove('scrubbing');stage.style.transform='';
 if(commit)tryOn(p.chosen);else if(p.drag)paint(draft[slot],false)
}
for(const el of [rack,stage]){
 el.addEventListener('pointerdown',start);
 el.addEventListener('contextmenu',e=>e.preventDefault());
 el.addEventListener('lostpointercapture',e=>{if(e.target===el)cancel()})
}
document.addEventListener('pointermove',move,{passive:false});
document.addEventListener('pointerup',finish);
document.addEventListener('pointercancel',cancel);
window.addEventListener('blur',cancel);
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancel()});
window.mimoAtelier={sync};
$('pet-name').onclick=()=>{chooseRealm('pet');tab('shop')};
if($('world-collection'))$('world-collection').onclick=()=>{chooseRealm('world');tab('shop')};
if(activeTab==='shop'){shopRenderKey='';renderShop()}
})();

// Compact drag selectors that can be recreated by the planner or profile form.
(()=>{
 const moving=()=>state.settings.motion!==false&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 let hold,block;
 function finish(e,canceled){
  if(!hold||e&&e.pointerId!==hold.id)return;
  const {root,initial,option,moved,sw,x,box}=hold;hold=null;
  root.classList.remove('gliding');root.style.removeProperty('--travel');
  option?.classList.remove('under-finger');
  if(!moved)return;
  block={root,until:performance.now()+180};
  if(canceled||e.clientX<box.left-36||e.clientX>box.right+36||e.clientY<box.top-44||e.clientY>box.bottom+44)return;
  if(sw){
   if((e.clientX>x)!==(root.getAttribute('aria-checked')==='true'))root.click()
  }else if(option)option.click()
 }
 document.addEventListener('pointerdown',e=>{
  const initial=e.target.closest('button'),root=initial?.closest('.periods,#faces,#tints,#appearance-options,.switch');
  if(!root||hold||e.isPrimary===false||e.button!==0)return;
  const sw=root.classList.contains('switch');
  hold={root,sw,id:e.pointerId,initial,option:initial,x:e.clientX,y:e.clientY,box:root.getBoundingClientRect(),buttons:sw?[]:[...root.querySelectorAll('button')].map(btn=>[btn,btn.getBoundingClientRect()])}
 });
 document.addEventListener('pointermove',e=>{
  if(!hold||e.pointerId!==hold.id)return;
  const {root,sw,x,y,buttons}=hold,dx=e.clientX-x,dy=e.clientY-y;
  if(!hold.moved){
   if(Math.abs(dy)>8&&Math.abs(dx)<Math.abs(dy))return finish(e,true);
   if(Math.abs(dx)<6)return;
   hold.moved=true;root.classList.add('gliding');try{root.setPointerCapture(e.pointerId)}catch{}
  }
  if(sw){
   const start=root.getAttribute('aria-checked')==='true'?20:0;
   root.style.setProperty('--travel',Math.max(0,Math.min(20,start+dx))+'px')
  }else{
   const dest=buttons.reduce((best,el)=>Math.abs(el[1].left+el[1].width/2-e.clientX)<Math.abs(best[1].left+best[1].width/2-e.clientX)?el:best)[0];
   hold.option.classList.remove('under-finger');hold.option=dest;dest.classList.add('under-finger');
  }
 },{passive:true});
 document.addEventListener('pointerup',e=>finish(e,false));
 document.addEventListener('pointercancel',e=>finish(e,true));
 window.addEventListener('blur',()=>finish(null,true));
 document.addEventListener('click',e=>{
  if(e.isTrusted&&e.detail&&block&&performance.now()<block.until&&block.root.contains(e.target)){e.stopImmediatePropagation();e.preventDefault()}
 },true);
 let last=activeTab;
 const previousTab=tab;
 tab=function(t){
  const dir=Math.sign(['focus','unlock','shop','progress','settings'].indexOf(t)-['focus','unlock','shop','progress','settings'].indexOf(last));
  previousTab(t);
  if(dir&&moving()&&$(t)?.animate)$(t).animate([{opacity:.72,transform:'translate3d('+(dir*13)+'px,0,0)'},{opacity:1,transform:'none'}],{duration:235,easing:'cubic-bezier(.18,.85,.27,1)'});
  last=activeTab
 };
 window.mimoSetTab=tab;
 const drawer=document.querySelector('.sheet');
 new MutationObserver(()=>{
  if(moving()&&$('modal').classList.contains('show')&&drawer?.animate)
   drawer.animate([{opacity:.56,translate:'0 28px',scale:'.975'},{opacity:1,translate:'0 0',scale:'1'}],{duration:270,easing:'cubic-bezier(.22,1,.36,1)'})
 }).observe($('modal'),{attributes:true,attributeFilter:['class']});
})();
(()=>{
 const companion=document.createElement('button');
 companion.id='at-companion';
 companion.onclick=()=>{chooseRealm('pet');tab('shop')};
 $('timer-prop').after(companion);
 let last='';
 function update(){
  const w=state.world.wear,key=JSON.stringify([w,petActive(),state.equip]);
  if(last===key)return;
  last=key;
  companion.setAttribute('aria-label',petActive()?'Personalizar meu pet':'Adotar meu pet grátis');
  companion.innerHTML=petActive()?'<svg viewBox="0 -28 240 188">'+petLayer(w,state.equip)+'</svg>':'<img src="models/0.webp" alt="">'
 }
 const before=renderWorldPet;renderWorldPet=function(){before();update()};update();
 const tabs=document.createElement('div');tabs.id='at-world';tabs.className='seg';
 tabs.innerHTML=realmWorld();
 function realmWorld(){return ['Cenário','Decoração','Luz','Meus'].map((label,i)=>'<button data-world-slot="'+['habitat','decor','light','owned'][i]+'">'+label+'</button>').join('')}
 $('realm-tabs').after(tabs);
 const extras=document.createElement('div');extras.id='at-world-more';
 extras.innerHTML='<button class="chip" data-filter-shortcut="vasco">Coleção Vasco</button>';
 $('world-hero').after(extras);
 function sync(){
  tabs.querySelectorAll('[data-world-slot]').forEach(b=>{
   const on=b.dataset.worldSlot===shopFilter;
   b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on))
  })
 }
 tabs.onclick=e=>{
  const b=e.target.closest('[data-world-slot]');if(!b)return;
  shopFilter=b.dataset.worldSlot;shopRenderKey='';renderShop()
 };
 const old=window.mimoAtelier.sync;
 window.mimoAtelier.sync=function(isPet){old(isPet);if(!isPet)sync()};
 sync();window.MimoMenus.attach(tabs,'[data-world-slot]')
})();
