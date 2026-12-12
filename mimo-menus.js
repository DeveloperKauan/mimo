/* Local, bounded press-and-drag lenses. No card snapshots or page-sized glass.
   The active HTML option stays authoritative; dragging previews only. */
window.MimoMenus=(()=>{
 'use strict';
 const reduced=()=>state.settings.motion===false||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const nearest=(boxes,p)=>boxes.reduce((best,b,i)=>Math.abs(b.x+b.w/2-p)<Math.abs(boxes[best].x+boxes[best].w/2-p)?i:best,0);
 function geometry(center,width,container,pad=3){const w=clamp(width,0,Math.max(0,container-2*pad));return {x:clamp(center-w/2,pad,Math.max(pad,container-pad-w)),w}}
 function intent(dx,dy){return Math.abs(dy)>9&&Math.abs(dy)>Math.abs(dx)*1.25?'scroll':Math.abs(dx)>5&&Math.abs(dx)>Math.abs(dy)*1.1?'drag':'wait'}
 const registry=new WeakMap();let current=null,dynamic=null;
 function attach(root,selector){
  if(!root||registry.has(root))return registry.get(root);
  if(root.id==='duration-options'&&dynamic)dynamic.destroy();
  root.classList.add('mimo-lens-group');root.querySelector(':scope > .glass-lens')?.remove();
  const lens=document.createElement('span');lens.className='glass-lens mimo-menu-lens';lens.setAttribute('aria-hidden','true');const movingLabel=document.createElement('span');movingLabel.className='mimo-lens-content';lens.append(movingLabel);root.prepend(lens);
  const abort=new AbortController(),opts={signal:abort.signal};
  let boxes=[],buttons=[],width=0,selected=-1,preview=-1,center=0,target=0,w=0,tw=0,v=0,wv=0,last=0,raf=0,down=null,initialized=false,blocked=0,labelIndex=-2,labelSource=null;
  const chosen=()=>buttons.findIndex(b=>b.classList.contains('active')||b.classList.contains('selected')||b.getAttribute('aria-pressed')==='true'||b.getAttribute('aria-current')==='page');
  function wrapLabel(button){
   let label=button.querySelector(':scope > .mimo-menu-label');
   if(!label){label=document.createElement('span');label.className='mimo-menu-label';while(button.firstChild)label.append(button.firstChild);button.append(label)}
   return label;
  }
  function setLabel(i){
   const button=buttons[i];if(!button){if(labelIndex!==-1){labelIndex=-1;labelSource=null;movingLabel.replaceChildren()}return}
   if(labelIndex===i&&labelSource===button)return;
   labelIndex=i;labelSource=button;const copy=wrapLabel(button).cloneNode(true);
   copy.removeAttribute('id');copy.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
   movingLabel.replaceChildren(copy);
   if(!reduced()&&movingLabel.animate)movingLabel.animate([{opacity:.55,transform:'scale(.94)'},{opacity:1,transform:'scale(1)'}],{duration:140,easing:'ease-out'});
  }
  function draw(){
   const g=geometry(center,w,width);root.style.setProperty('--lens-x',g.x.toFixed(2)+'px');root.style.setProperty('--lens-w',g.w.toFixed(2)+'px');
   root.style.setProperty('--lens-glint',clamp(42+v*.035,18,82)+'%');
   root.style.setProperty('--lens-scale','1');root.style.setProperty('--lens-squash','1');
   const i=down?preview:selected;setLabel(i);
   if(down&&down.tip){
    const tip=down.tip;
    const tx=clamp(down.left+g.x+g.w/2,58,window.innerWidth-58);
    tip.style.transform='translate3d('+tx+'px,'+down.tipY+'px,0) translate(-50%,-100%)';
    if(tip.dataset.choice!==String(i)){
     tip.dataset.choice=String(i);
     tip.textContent=buttons[i]?.innerText?.trim()||buttons[i]?.textContent||'';
     if(!reduced())tip.animate([{scale:'.87',opacity:.7},{scale:'1.04',opacity:1},{scale:1}],{duration:180});
    }
   }
   root.style.setProperty('--label-shift',(reduced()?0:clamp(v*.012,-3.4,3.4)).toFixed(2)+'px');
   root.style.setProperty('--label-tilt',(reduced()?0:clamp(v*.009,-3.2,3.2)).toFixed(2)+'deg');
   root.style.setProperty('--label-stretch',String(1+Math.min(Math.abs(v)*.00006,.045)));
   root.style.setProperty('--lens-height',String(down?1+Math.min(Math.abs(v)*.000045,.07):1));
   // The moving label is inside the actual lens, not a stationary button.
   for(let j=0;j<buttons.length;j++){
    const b=boxes[j],overlap=Math.max(0,Math.min(b.x+b.w,g.x+g.w)-Math.max(b.x,g.x))/Math.max(1,b.w);
    buttons[j].style.setProperty('--base-label-opacity',(i<0?1:j===i?0:clamp(1-overlap*.95,.08,1)).toFixed(3));
   }
  }
  function frame(t){
   raf=0;if(!root.isConnected||document.hidden)return;
   const dt=last?clamp((t-last)/1000,.001,.025):1/60;last=t;
   if(reduced()){center=target;w=tw;v=wv=0}
   else{v+=down?((target-center)*1450-v*62)*dt:((target-center)*530-v*36)*dt;center+=v*dt;wv+=((tw-w)*540-wv*41)*dt;w+=wv*dt;
    if(Math.abs(center-target)<.08&&Math.abs(v)<.7){center=target;v=0}if(Math.abs(w-tw)<.08&&Math.abs(wv)<.7){w=tw;wv=0}}
   draw();if(v||wv||Math.abs(target-center)>.08||Math.abs(tw-w)>.08)raf=requestAnimationFrame(frame);
  }
  function schedule(){if(reduced()){center=target;w=tw;draw();return}if(!raf){last=0;raf=requestAnimationFrame(frame)}}
  function measure(){
   const r=root.getBoundingClientRect();if(r.width<10||!root.isConnected)return false;
   width=root.clientWidth;buttons=[...root.querySelectorAll(selector)].filter(b=>!b.disabled);
   if(!buttons.length)return false;
   buttons.forEach(wrapLabel);boxes=buttons.map(b=>{const z=b.getBoundingClientRect();return {x:z.left-r.left-root.clientLeft,w:z.width}});
   if(boxes.some(b=>b.w<1))return false;
   selected=chosen();
   if(!down){
    const b=boxes[Math.max(0,selected)];target=b.x+b.w/2;tw=b.w;
    if(!initialized){center=target;w=tw;initialized=true;draw()}
    root.classList.toggle('lens-empty',selected<0);
    root.classList.add('glass-ready');schedule();
   }
   return true;
  }
  function mark(i){if(preview===i&&buttons[i]?.classList.contains("glass-preview"))return;preview=i;buttons.forEach((b,j)=>b.classList.toggle('glass-preview',j===i))}
  function follow(e){
   const px=e.clientX-down.left,i=nearest(boxes,px);
   const b=boxes[i];target=clamp(px,boxes[0].x+boxes[0].w/2,boxes.at(-1).x+boxes.at(-1).w/2);tw=Math.min(width-6,b.w*1.14+Math.min(8,Math.abs(e.clientX-down.last)*.18));down.last=e.clientX;
   mark(i);schedule();
  }
  function start(e){
   if(e.isPrimary===false||e.button!==0||!e.target.closest(selector)||!measure()||current)return;
   const i=buttons.indexOf(e.target.closest(selector));if(i<0)return;
   const box=root.getBoundingClientRect();
   down={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,drag:false,pressed:i,left:box.left+root.clientLeft,box};
   if(e.pointerType==='touch'||e.pointerType==='pen'||e.pointerType==='mouse'){
    const press=down;
    press.lift=()=>{
     if(down!==press||press.tip||!root.isConnected)return;
     const tip=document.createElement('div');
     tip.className='mimo-finger-tip';tip.setAttribute('aria-hidden','true');
     press.tip=tip;press.tipY=box.top>104?box.top-17:box.bottom+64;
     document.body.append(tip);root.classList.add('lens-lifted');schedule()
    };
    press.delay=setTimeout(press.lift,175)
   }current={root,move,end,cancel:()=>end({pointerId:down?.id},true)};
   const b=boxes[i];target=b.x+b.w/2;tw=Math.min(width-6,b.w*1.12);mark(i);root.classList.add('glass-hold');root.classList.remove('lens-empty');schedule();
  }
  function move(e){
   if(!down||e.pointerId!==down.id)return;
   if(!down.drag){const kind=intent(e.clientX-down.x,e.clientY-down.y);if(kind==='scroll'){end(e,true);return}if(kind!=='drag')return;down.drag=true;down.lift?.();root.classList.add('glass-drag');try{root.setPointerCapture(e.pointerId)}catch{}}
   follow(e);if(e.cancelable)e.preventDefault();
  }
  function end(e,cancel=false){
   if(!down||e.pointerId!==down.id)return;
   const {box,tip,delay}=down;
   if(delay)clearTimeout(delay);
   if(tip){if(!reduced()&&tip.animate){const bye=tip.animate([{opacity:1,scale:1},{opacity:0,scale:.81}],{duration:155,fill:'forwards'});bye.onfinish=()=>tip.remove()}else tip.remove()}
   root.classList.remove('lens-lifted');
   if(!cancel&&down.drag&&Number.isFinite(e.clientY)){
    cancel=e.clientY<box.top-100||e.clientY>box.bottom+86||e.clientX<box.left-50||e.clientX>box.right+50;
    if(!cancel)follow(e)
   }
   const dragged=down.drag,i=preview,previous=selected;down=null;current=null;
   root.classList.remove('glass-hold','glass-drag');buttons.forEach(b=>b.classList.remove('glass-preview'));
   if(dragged){blocked=performance.now()+100;try{if(root.hasPointerCapture(e.pointerId))root.releasePointerCapture(e.pointerId)}catch{}
    if(!cancel&&i>=0){buttons[i].click();if(i!==previous&&state.settings.haptics!==false)nativeSend({type:'haptic'});root.classList.remove('lens-landed');void lens.offsetWidth;root.classList.add('lens-landed')}
   }
   // For a normal tap, the browser's own click chooses; the mutation observer
   // follows the actual selected state. Canceled/vertical gestures return.
   measure();
  }
  root.addEventListener('pointerdown',start,opts);
  root.addEventListener('contextmenu',e=>e.preventDefault(),opts);
  root.addEventListener('lostpointercapture',e=>{if(e.target===root)end(e,true)},opts);
  root.addEventListener('click',e=>{if(e.isTrusted&&performance.now()<blocked&&e.detail!==0){e.preventDefault();e.stopImmediatePropagation()}}, {...opts,capture:true});
  root.addEventListener('keydown',e=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||!e.target.closest(selector)||!measure())return;
   e.preventDefault();const i=e.key==='Home'?0:e.key==='End'?buttons.length-1:clamp((selected<0?0:selected)+(e.key==='ArrowLeft'?-1:1),0,buttons.length-1);buttons[i].click();buttons[i].focus();measure();
  },opts);
  const observer=new MutationObserver(records=>{if(!down&&records.some(x=>x.target!==root&&x.target!==lens))measure()});observer.observe(root,{subtree:true,attributes:true,attributeFilter:['class','aria-pressed','aria-current','disabled']});
  const ro='ResizeObserver'in window?new ResizeObserver(measure):null;ro?.observe(root);
  const api={measure,destroy(){if(current?.root===root)current.cancel();abort.abort();observer.disconnect();ro?.disconnect();cancelAnimationFrame(raf);lens.remove();registry.delete(root)}};
  registry.set(root,api);if(root.id==='duration-options')dynamic=api;measure();
  return api;
 }
 document.addEventListener('pointermove',e=>current?.move(e),{passive:false,capture:true});
 document.addEventListener('pointerup',e=>current?.end(e,false),true);
 document.addEventListener('pointercancel',e=>current?.end(e,true),true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&current)current.cancel();else refresh()});
 const stable=[['.nav','[data-tab]'],['#mode-buttons','[data-mode]'],['#realm-tabs','[data-realm]']].map(([r,s])=>attach(document.querySelector(r),s)).filter(Boolean);
 function refresh(){stable.forEach(x=>x.measure());dynamic?.measure()}
 window.addEventListener('resize',refresh,{passive:true});
 const tabBefore=tab;tab=function(t){tabBefore(t);setCategory(false);requestAnimationFrame(refresh)};window.mimoSetTab=tab;
 function setCategory(open){const root=document.getElementById('shop-tabs'),trigger=root?.querySelector('[data-category-toggle]'),list=root?.querySelector('.category-inner');if(!trigger||!list)return;root.classList.toggle('category-open',!!open);trigger.setAttribute('aria-expanded',String(!!open));list.inert=!open;if(!open&&list.contains(document.activeElement))trigger.focus({preventScroll:true})}
 function toggleCategory(){const root=document.getElementById('shop-tabs');setCategory(!root?.classList.contains('category-open'))}
 document.addEventListener('click',e=>{const root=document.getElementById('shop-tabs');if(root?.classList.contains('category-open')&&!root.contains(e.target))setCategory(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')setCategory(false)});
 // The status-bar safe area is reserved, and the keyboard never floats the nav
 // over a form. No scroll-coordinate calculations are used for card drawing.
 const nav=document.querySelector('.nav'),vv=window.visualViewport;
 function syncViewport(){const focused=document.activeElement?.matches('input:not([type=range]),textarea,select');const keyboard=!!focused&&vv&&Math.abs((window.innerHeight-vv.height))>125;document.documentElement.classList.toggle('mimo-keyboard',!!keyboard)}
 vv?.addEventListener('resize',syncViewport,{passive:true});document.addEventListener('focusin',syncViewport);document.addEventListener('focusout',()=>requestAnimationFrame(syncViewport));
 window.addEventListener('blur',()=>current?.cancel());
 document.addEventListener('keydown',e=>{if(e.key==='Escape')current?.cancel()});
 return {attach,refresh,toggleCategory,setCategory,geometry,nearest,intent};
})();