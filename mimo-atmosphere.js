/* Mimo live world compositor. Upstream optical shaders live in mimo-optics.js. */
(()=>{'use strict';
const {CARD_VERTEX,CARD_FRAGMENT,WAVE_VERTEX,WAVE_FRAGMENT,duration,waveFront,newFront,rimLumps,oklab,makeParticles,particleAt}=window.MimoOptics;
const palettes={
 lagoon:{label:'Lagoa de vidro',light:['#c1e6dc','#96cfc6','#e3eee3'],dark:['#122f34','#1c5556','#101e2c'],fish:['#f1ab5c','#3d9c98','#e38b95','#84b89e'],accent:'#268e7d',night:false,kind:'bubble'},
 meadow:{label:'Jardim secreto',light:['#d8e9b9','#b6d7b5','#fff0cc'],dark:['#1c3427','#385840','#303625'],fish:['#daba64','#79ae83','#e5a0aa','#a5ba6c'],accent:'#537f58',night:false,kind:'leaf'},
 library:{label:'Biblioteca noturna',light:['#e9d6c2','#c7a7a8','#f3e7cf'],dark:['#251e2a','#533c45','#242c36'],fish:['#e4b56e','#ac91ce','#d78f85','#7faeaa'],accent:'#bc986b',night:true,kind:'dust'},
 rio:{label:'Pôr do sol no Rio',light:['#ffd9ae','#e8afbb','#c2dce1'],dark:['#34233a','#703f48','#26394c'],fish:['#f59e66','#e27896','#efc96d','#62b9c4'],accent:'#b86863',night:false,kind:'sun'},
 stadium:{label:'São Januário',light:['#cbd9d6','#b2c9c4','#e8ebe3'],dark:['#192729','#364e4b','#232833'],fish:['#f5f0e3','#586b67','#ba5363','#81ad87'],accent:'#346858',night:false,kind:'flag'},
 cosmos:{label:'Órbita lunar',light:['#d1cbed','#aaaad8','#e9dff2'],dark:['#171b39','#343264','#25233d'],fish:['#bda4f3','#70b9ed','#f6d88a','#e89dd7'],accent:'#9482de',night:true,kind:'star'},
 snow:{label:'Vila de inverno',light:['#dbeef8','#b2d9e5','#f1f8fc'],dark:['#1a2e42','#3a5367','#202b3d'],fish:['#91c8db','#e8e9ff','#c4a6e3','#75adae'],accent:'#5289aa',night:false,kind:'snow'},
 japan:{label:'Sakura',light:['#f7d8e3','#e0b2cf','#e5e9dc'],dark:['#312539','#553e56','#322d46'],fish:['#eb9abc','#f5c1a2','#a996dc','#8abda0'],accent:'#b47094',night:false,kind:'petal'},
 deep:{label:'Reino do oceano',light:['#b5e3ed','#84c8d5','#d9ede8'],dark:['#0a253d','#174966','#12293b'],fish:['#53c9d8','#bbadf3','#f1b66b','#83d9b3'],accent:'#55a6c3',night:true,kind:'bubble'}
};
const root=document.documentElement,systemDark=matchMedia('(prefers-color-scheme: dark)'),reduced=matchMedia('(prefers-reduced-motion: reduce)'),reducedGlass=matchMedia('(prefers-reduced-transparency: reduce)'),mobile=matchMedia('(pointer:coarse)');
const modes=new Set(['world','system','light','dark']);
function chooseTheme(mode,world,os){return mode==='dark'||mode==='system'&&os||mode==='world'&&!!palettes[world]?.night?'dark':'light'}
function current(){const id=state.world?.wear?.habitat||'lagoon',p=palettes[id]||palettes.lagoon,mode=modes.has(state.settings.appearance)?state.settings.appearance:'world';return {id,p,mode,dark:chooseTheme(mode,id,systemDark.matches)==='dark'}}
function hex(h){return [parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]}
const bound=(n,a,b)=>Math.max(a,Math.min(b,n)),alpha=(h,a)=>'rgba('+hex(h).join(',')+','+a+')',shade=(h,k)=>'#'+hex(h).map(x=>Math.round(x*k).toString(16).padStart(2,'0')).join(''),lighten=(h,k)=>'#'+hex(h).map(x=>Math.round(x+(255-x)*k).toString(16).padStart(2,'0')).join('');
let theme=current(),themeKey='',dirty=true,raf=0,lastFrame=0,clock=0,sweep=null,rects=[],lastMeasure=0,ambient=true;
const scene=document.createElement('canvas'),glass=document.createElement('canvas'),waveCanvas=document.createElement('canvas');
scene.id='mimo-atmosphere';glass.id='mimo-live-glass';waveCanvas.id='mimo-sweep-canvas';const particleCanvas=document.createElement('canvas');particleCanvas.id='mimo-particles';const particleCtx=particleCanvas.getContext('2d');
for(const el of [scene,glass,waveCanvas,particleCanvas]){el.setAttribute('aria-hidden','true');document.body.prepend(el)}
const ctx=scene.getContext('2d',{alpha:false});
let W=1,H=1,pw=1,ph=1;
function makeProgram(canvas,vs,fs){
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false});
 if(!gl)return null;
 const compile=(type,src)=>{const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));return sh};
 const v=compile(gl.VERTEX_SHADER,vs),f=compile(gl.FRAGMENT_SHADER,fs),p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.bindAttribLocation(p,0,'aPos');gl.linkProgram(p);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));gl.useProgram(p);
 const quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 const locations=new Map();const u=n=>{if(!locations.has(n))locations.set(n,gl.getUniformLocation(p,n));return locations.get(n)};
 const texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
 function upload(source){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);gl.generateMipmap(gl.TEXTURE_2D)}
 return {gl,p,u,one:(n,x)=>gl.uniform1f(u(n),x),int:(n,x)=>gl.uniform1i(u(n),x),two:(n,a,b)=>gl.uniform2f(u(n),a,b),three:(n,a)=>gl.uniform3fv(u(n),a),upload,draw:()=>gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
}
let gpu=null,waveGPU=null;
try{gpu=makeProgram(glass,CARD_VERTEX,CARD_FRAGMENT)}catch(err){console.warn('Mimo Card fallback:',err.message)}
try{waveGPU=makeProgram(waveCanvas,WAVE_VERTEX,WAVE_FRAGMENT)}catch(err){console.warn('Mimo Sweep fallback:',err.message)}
root.classList.toggle('mimo-live-gpu',!!gpu);
const surfaceSelector='.card,.stat,.mini-tile,.item-card,.site,.reward,.market-ritual,.home-quest,.wallet-teaser,.notice,.achieve-item,.journey-step,.nav';
let surfaces=[],surfaceDirty=true;
function refreshSurfaces(){const candidates=[...document.querySelectorAll(surfaceSelector)].filter(el=>!el.closest('#modal')&&!el.closest('[hidden]')&&!el.parentElement?.closest(surfaceSelector));for(const el of surfaces)if(!candidates.includes(el))el.classList.remove('live-optic-card');surfaces=candidates;for(const el of surfaces)el.classList.toggle('live-optic-card',!!gpu);surfaceDirty=false}
function measure(){
 if(surfaceDirty)refreshSurfaces();rects=[];
 for(const el of surfaces){const r=el.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>H||r.right<0||r.left>W||!el.getClientRects().length)continue;const st=getComputedStyle(el);if(st.visibility==='hidden'||st.display==='none')continue;rects.push({x:r.left,y:r.top,w:r.width,h:r.height,r:Math.min(parseFloat(st.borderTopLeftRadius)||22,r.width/2,r.height/2),nav:el.classList.contains('nav'),hero:el.classList.contains('hero')||el.classList.contains('world-hero')})}
}
function resize(){const w=Math.max(1,window.innerWidth),hh=Math.max(1,window.innerHeight),scale=Math.min(mobile.matches?1:1.15,Math.sqrt(1050000/(w*hh)),window.devicePixelRatio||1),a=Math.max(1,Math.round(w*scale)),b=Math.max(1,Math.round(hh*scale));if(W===w&&H===hh&&pw===a&&ph===b)return;W=w;H=hh;pw=a;ph=b;for(const c of [scene,glass,waveCanvas,particleCanvas]){c.width=pw;c.height=ph}dirty=true;lastMeasure=0}
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(frame)}
function refreshTheme(){
 const t=current(),key=t.id+'|'+t.mode+'|'+t.dark+'|'+String(state.settings.ambient!==false);
 if(key!==themeKey){theme=t;themeKey=key;root.dataset.appearance=t.dark?'dark':'light';root.dataset.worldTheme=t.id;root.style.setProperty('--world-fish',t.p.fish[0]);root.style.setProperty('--world-accent',t.p.accent);root.style.setProperty('--world-page',(t.dark?t.p.dark:t.p.light)[0]);root.style.setProperty('--world-brand',t.dark?lighten(t.p.accent,.42):shade(t.p.accent,.72));const meta=document.querySelector('meta[name=theme-color]');if(meta)meta.content=(t.dark?t.p.dark:t.p.light)[0];dirty=true}
 ambient=state.settings.ambient!==false&&state.settings.motion!==false&&!reduced.matches;
 document.querySelectorAll('[data-theme-choice]').forEach(el=>{const on=el.dataset.themeChoice===t.mode;el.classList.toggle('selected',on);el.setAttribute('aria-pressed',String(on))});
 $('appearance-description').textContent=t.mode==='world'?'Tema '+(t.dark?'escuro':'claro')+' de '+t.p.label+'.':t.mode==='system'?'Segue o tema do seu aparelho.':'Tema '+(t.dark?'escuro':'claro')+' · cores de '+t.p.label+'.';
 $('ambient-toggle').setAttribute('aria-checked',String(state.settings.ambient!==false));$('haptic-toggle').setAttribute('aria-checked',String(state.settings.haptics!==false));schedule();
}
function rand(i,s){const x=Math.sin(i*12.9898+s*78.233)*43758.5453;return x-Math.floor(x)}
function fish(x,y,size,dir,col,phase,opacity){
 ctx.save();ctx.translate(x,y);ctx.scale(dir*size,size);ctx.globalAlpha=opacity;
 const flex=Math.sin(phase*2.4)*6;ctx.fillStyle=shade(col,.76);ctx.beginPath();ctx.moveTo(-13,-1);ctx.bezierCurveTo(-23,-6,-31,-14+flex,-35,-11+flex);ctx.quadraticCurveTo(-34,0,-36,11-flex);ctx.bezierCurveTo(-29,15-flex,-20,4,-13,2);ctx.fill();
 ctx.fillStyle=lighten(col,.10);ctx.beginPath();ctx.moveTo(-6,-8);ctx.quadraticCurveTo(-3,-18,9,-11);ctx.lineTo(13,-5);ctx.fill();
 const g=ctx.createLinearGradient(-8,-12,8,12);g.addColorStop(0,lighten(col,.24));g.addColorStop(.49,col);g.addColorStop(1,shade(col,.78));ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(0,0,21,11.4,0,0,Math.PI*2);ctx.fill();
 ctx.fillStyle=alpha(lighten(col,.4),.54);ctx.beginPath();ctx.ellipse(-3,-3,12,4,-.18,0,Math.PI*2);ctx.fill();ctx.strokeStyle=alpha(shade(col,.6),.45);ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(7,-7);ctx.quadraticCurveTo(2,0,7,7);ctx.stroke();
 ctx.fillStyle=shade(col,.9);ctx.beginPath();ctx.moveTo(-2,1);ctx.quadraticCurveTo(-7,10,-14,6);ctx.quadraticCurveTo(-8,-1,-2,1);ctx.fill();
 ctx.fillStyle='#243a40';ctx.beginPath();ctx.arc(12.5,-2.7,1.9,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff9ed';ctx.beginPath();ctx.arc(12,-3.3,.7,0,Math.PI*2);ctx.fill();ctx.restore();
}
function paint(t){
 if(!ctx)return;ctx.setTransform(pw/W,0,0,ph/H,0,0);const p=theme.p,cols=theme.dark?p.dark:p.light,g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,cols[0]);g.addColorStop(.5,cols[1]);g.addColorStop(1,cols[2]);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 const glow=ctx.createRadialGradient(W*.22,H*.16,0,W*.22,H*.16,Math.max(W,H)*.75);glow.addColorStop(0,alpha(theme.dark?p.fish[2]:'#ffffff',theme.dark?.08:.33));glow.addColorStop(1,'transparent');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
 // Every habitat has a different set of colored fish and small moving details.
 // Sizes are intentional: the fish remain visible through frosted surfaces.
 if(state.settings.ambient===false)return;
 const count=W>=800?12:8;
 for(let i=0;i<count;i++){const dir=i%2===0?1:-1,s=(W>=800?1.4:1.1)*(.72+rand(i,1)*1.2),speed=12+rand(i,2)*16,span=W+220,travel=(rand(i,3)*span+t*speed)%span,x=dir>0?travel-110:W+110-travel,y=H*(.10+.83*rand(i,4))+Math.sin(t*.6+i*1.7)*(8+rand(i,5)*12);fish(x,y,s,dir,p.fish[i%4],t+i,theme.dark?.82:.79)}
 for(let i=0;i<(W>700?24:15);i++){let x=rand(i,7)*W,y=(rand(i,8)*H+(p.kind==='bubble'?-1:1)*t*(5+rand(i,9)*10))%H;if(y<0)y+=H;x+=Math.sin(t*.4+i)*12;const z=1.7+rand(i,11)*3;ctx.save();ctx.translate(x,y);ctx.globalAlpha=theme.dark?.5:.60;ctx.fillStyle=p.fish[i%4];ctx.strokeStyle=theme.dark?'#c7eff3':'#ffffff';ctx.lineWidth=.85;
 switch(p.kind){case'bubble':ctx.beginPath();ctx.arc(0,0,z+1.5,0,Math.PI*2);ctx.stroke();break;case'star':ctx.rotate(t*.18+i);ctx.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4,r=j%2?z*.3:z*1.5;j?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r)}ctx.closePath();ctx.fill();break;case'petal':case'leaf':ctx.rotate(t*.28+i);ctx.beginPath();ctx.ellipse(0,0,z*1.3,z*.65,0,0,Math.PI*2);ctx.fill();break;case'flag':ctx.rotate(.2*Math.sin(t+i));ctx.fillRect(-z,-z*.6,z*2,z*1.2);break;default:ctx.beginPath();ctx.arc(0,0,z*.7,0,Math.PI*2);ctx.fill()}ctx.restore();
 }
}
function renderCards(){if(!gpu||reducedGlass.matches)return;const {gl,one,int,two,three,upload,draw}=gpu;if(gl.isContextLost()){disableGPU();return}gl.useProgram(gpu.p);gl.viewport(0,0,pw,ph);gl.disable(gl.SCISSOR_TEST);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);upload(scene);int('uScene',0);two('uViewport',W,H);two('uPixels',pw,ph);two('uRadial',W*.065,H*.065);one('uBendCurve',12);one('uEdgeBand',.245);one('uBodyX',0);one('uCssPx',1);one('uDark',theme.dark?1:0);three('uTintColor',theme.dark?hex(shade(theme.p.dark[0],.94)).map(n=>n/255):[.985,.995,.98]);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.SCISSOR_TEST);
 for(const r of rects){const sx=Math.max(0,Math.floor(r.x*pw/W)),sy=Math.max(0,Math.floor((H-r.y-r.h)*ph/H)),ex=Math.min(pw,Math.ceil((r.x+r.w)*pw/W)),ey=Math.min(ph,Math.ceil((H-r.y)*ph/H));if(ex<=sx||ey<=sy)continue;gl.scissor(sx,sy,ex-sx,ey-sy);two('uCenter',r.x+r.w/2,r.y+r.h/2);two('uHalf',r.w/2,r.h/2);one('uRadius',r.r);one('uTint',theme.dark?(r.nav?.76:r.hero?.49:.62):(r.nav?.82:r.hero?.58:.71));draw()}gl.disable(gl.SCISSOR_TEST);gl.disable(gl.BLEND);
}
function disableGPU(){gpu=null;root.classList.remove('mimo-live-gpu');for(const el of surfaces)el.classList.remove('live-optic-card');glass.style.display='none'}
glass.addEventListener('webglcontextlost',e=>{e.preventDefault();disableGPU()});
waveCanvas.addEventListener('webglcontextlost',e=>{e.preventDefault();waveGPU=null;endSweep()});
function frame(now){raf=0;if(document.hidden)return;const moving=ambient&&!reduced.matches&&state.settings.motion!==false;if(!dirty&&!sweep&&moving&&now-lastFrame<(mobile.matches?32:24)){schedule();return}resize();if(dirty||now-lastMeasure>180||sweep){measure();lastMeasure=now}const dt=lastFrame?Math.min(.065,(now-lastFrame)/1000):0;lastFrame=now;if(moving)clock+=dt;paint(clock);try{renderCards()}catch(err){console.warn('Mimo glass fallback:',err.message);disableGPU()}if(sweep){try{drawSweep(now)}catch(err){console.warn('Mimo sweep fallback:',err.message);endSweep()}}dirty=false;if(moving||sweep)schedule()}
function invalidate(){dirty=true;surfaceDirty=true;schedule()}
function frameChanged(){dirty=true;schedule()}
window.addEventListener('resize',frameChanged,{passive:true});window.addEventListener('scroll',frameChanged,{passive:true});
if('ResizeObserver'in window){const ro=new ResizeObserver(frameChanged);ro.observe(document.querySelector('.app'));ro.observe(document.body)}
const observer=new MutationObserver(m=>{if(m.some(v=>[...v.addedNodes,...v.removedNodes].some(n=>n.nodeType===1)))invalidate()});
observer.observe(document.querySelector('main'),{subtree:true,childList:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0;lastFrame=0;endSweep()}else{refreshTheme();invalidate()}});
systemDark.addEventListener?.('change',refreshTheme);reduced.addEventListener?.('change',()=>{refreshTheme();invalidate()});reducedGlass.addEventListener?.('change',invalidate);
$('appearance-options').addEventListener('click',e=>{const btn=e.target.closest('[data-theme-choice]');if(!btn||!modes.has(btn.dataset.themeChoice))return;state.settings.appearance=btn.dataset.themeChoice;save();refreshTheme();invalidate()});
$('ambient-toggle').onclick=()=>{state.settings.ambient=state.settings.ambient===false;save();refreshTheme();invalidate()};
$('haptic-toggle').onclick=()=>{state.settings.haptics=state.settings.haptics===false;save();refreshTheme()};
$('motion-toggle').addEventListener('click',()=>{refreshTheme();if(state.settings.motion===false)endSweep();invalidate()});
const oldHero=renderHero;renderHero=function(){oldHero();refreshTheme()};
const oldSettings=renderSettings;renderSettings=function(){oldSettings();refreshTheme()};
const oldTab=tab;tab=function(t){oldTab(t);invalidate()};window.mimoSetTab=tab;
const oldAll=renderAll;renderAll=function(){oldAll();refreshTheme();invalidate()};
// Original Sweep front model + transparent wave/rim shader. The live HTML
// is blurred under the travelling wave and receives a physical impulse.
const SWEEP_STYLE={type:'center',anticipation:.15,travel:2.15,launchGap:0,linger:-.38,rimFade:1.7,returnSpeed:1.45,pull:14.4,inhale:33.6,gatherGlow:0,gatherDots:0,amplitude:26,lensWidth:95,aberration:.48,swell:13.2,blur:13,blurAhead:54,blurBehind:144,lead:100,tail:205,strength:.83,rimWidth:15,rimUnevenness:1,rimStrength:.83,rimSoftness:180,cornerRadius:30,rimPulse:.65,hairlineWidth:1.5,hairlineOpacity:.85,hairlineWhite:.9,hairlineLinger:.12,hairlineFade:1.7,orientation:.5,particleCount:48,particleSize:1.8,particleReach:95,particleFlight:18,particleGap:11,particleLife:1.8,particleSpread:.64};
const band=document.createElement('div'),shock=document.createElement('div');band.className='mimo-wave-band';shock.className='mimo-shock-rim';for(const el of [band,shock]){el.setAttribute('aria-hidden','true');document.body.append(el)}
let shockAnim=null,navAnim=null,cssFallback=null;
function endSweep(){if(!sweep)return;sweep=null;root.classList.remove('mimo-sweeping');band.style.opacity='0';waveCanvas.style.opacity='0';if(particleCtx){particleCtx.setTransform(1,0,0,1,0,0);particleCtx.clearRect(0,0,pw,ph)}if(waveGPU){const g=waveGPU.gl;g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT)}shock.classList.remove('active');cssFallback?.remove();cssFallback=null}
function haptic(kind){if(state.settings.haptics===false)return;const strong=kind!=='start'&&kind!=='mission';if(hasNative()){nativeSend({type:'haptic',kind:strong?'success':'light'});return}try{navigator.vibrate?.(strong?[24,35,32,42,18]:[12,22,16])}catch{}}
function celebrate(kind='focus',source){
 haptic(kind);if(reduced.matches||state.settings.motion===false||document.hidden)return;
 if(sweep&&performance.now()-sweep.at<350)return;endSweep();resize();
 let rect=source?.getBoundingClientRect?.();if(!rect&&kind==='focus')rect=document.querySelector('.clock')?.getBoundingClientRect();if(!rect&&kind==='start')rect=$('slide-start')?.getBoundingClientRect();if(!rect||rect.width===0||rect.bottom<0||rect.top>H)rect={left:W*.5-25,top:H*.55-25,width:50,height:50};
 const x=bound(rect.left+rect.width/2,18,W-18),y=bound(rect.top+rect.height/2,18,H-18);
 const palette=kind==='adopt'||kind==='journey'?['#dfac55','#7fcbac','#a9b4f8','#fff5cc']:kind==='mission'||kind==='task'?['#299b88','#7dd5b3','#ebc672','#e9fae6']:[theme.p.accent,theme.p.fish[0],theme.p.fish[2],lighten(theme.p.fish[1],.65)];
 const style={...SWEEP_STYLE,travel:kind==='start'?1.65:2.05,particleLife:kind==='start'?1.45:1.8};
 sweep={at:performance.now(),kind,x,y,style,source:{x:x-11,y:y-11,w:22,h:22},palette,field:new Float32Array(19),particles:makeParticles(style),spot:{x:0,y:0,a:0}};
 root.classList.add('mimo-sweeping');waveCanvas.style.opacity=waveGPU?'1':'0';band.style.opacity='1';shock.style.setProperty('--shock-color',palette[1]);shock.classList.remove('active');void shock.offsetWidth;shock.classList.add('active');
 const target=document.querySelector('.app'),nav=document.querySelector('.nav'),amp=kind==='start'?2.5:4.5;
 shockAnim?.cancel();navAnim?.cancel();if(target.animate){shockAnim=target.animate([{transform:'scale(1)'},{transform:'translate('+amp+'px,-2px) scale(.989)',offset:.09},{transform:'translate('+(-amp*.9)+'px,2px) scale(1.008)',offset:.19},{transform:'translate('+amp*.58+'px,-1px) scale(.996)',offset:.32},{transform:'translate(-1px,0px) scale(1.003)',offset:.48},{transform:'scale(1)',offset:1}],{duration:630,easing:'cubic-bezier(.22,.75,.22,1)'});navAnim=nav.animate([{opacity:1},{opacity:.85,offset:.2},{opacity:1}],{duration:420})}
 if(!waveGPU){cssFallback=document.createElement('div');cssFallback.className='mimo-sweep-fallback';cssFallback.style.setProperty('--wave-a',palette[0]);cssFallback.style.setProperty('--wave-b',palette[1]);cssFallback.style.setProperty('--wave-c',palette[2]);document.body.append(cssFallback)}dirty=true;schedule();
}
function drawSweep(now){
 const s=sweep;if(!s)return;const elapsed=(now-s.at)/1000,total=duration(s.style);if(elapsed>=total){endSweep();return}const t=bound(elapsed/total,0,1),f=waveFront(t,s.source,W,H,s.style,null,s.front||(s.front=newFront())),radius=Math.max(0,f.radius),bw=bound(90*(1-t)+24,25,95);
 band.style.setProperty('--wave-x',s.x+'px');band.style.setProperty('--wave-y',s.y+'px');band.style.setProperty('--wave-r',radius+'px');band.style.setProperty('--wave-width',bw+'px');band.style.opacity=String(bound(f.glow*.62,0,.62));
 if(cssFallback){cssFallback.style.setProperty('--wave-x',s.x+'px');cssFallback.style.setProperty('--wave-y',s.y+'px');cssFallback.style.setProperty('--wave-r',radius+'px');cssFallback.style.opacity=String(bound(f.glow*.85+f.rim*.25,0,1))}
 if(particleCtx){particleCtx.setTransform(1,0,0,1,0,0);particleCtx.clearRect(0,0,pw,ph);particleCtx.setTransform(pw/W,0,0,ph/H,0,0);for(let i=0;i<s.particles.length;i++){const p=s.particles[i],q=particleAt(p,f,s.source,s.style,s.spot);if(q.a<=.01||q.x<0||q.y<0||q.x>W||q.y>H)continue;particleCtx.globalAlpha=q.a*.8;particleCtx.fillStyle=s.palette[i%4];particleCtx.beginPath();particleCtx.arc(q.x,q.y,p.size*1.3,0,Math.PI*2);particleCtx.fill();}particleCtx.globalAlpha=1;}
 if(!waveGPU)return;const a=waveGPU,{gl,one,int,two,three,draw}=a;gl.useProgram(a.p);gl.viewport(0,0,pw,ph);gl.disable(gl.BLEND);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 if(!s.pal){s.pal=new Float32Array(27);s.palette.forEach((c,i)=>s.pal.set(oklab(hex(c)),i*3));s.ahead=oklab(hex(s.palette[3]));s.behind=oklab(hex(s.palette[0]))}
 const z=s.style;s.field.set([f.ox,f.oy,f.spine,f.radius,f.squash,f.time,0,f.swell,f.width,f.height,0,f.glow,f.clearRadius,f.rim,f.tilt,1,0,f.launched?1:0,f.hairClearRadius]);
 if(!s.uploaded){a.upload(scene);s.uploaded=true;for(const k of ['uC0','uC1','uC2','uR0','uR1','uR2'])int(k,0)}
 two('uSize',W,H);two('uPx',pw,ph);gl.uniform1fv(a.u('uF[0]'),s.field);
 for(const [k,v] of Object.entries({uLive:1,uContent:0,uRevealed:0,uLens:0,uSame:1,uRound:1,uPalCount:4}))int(k,v);
 for(const [k,v] of Object.entries({uFloor:0,uRelease:0,uAmplitude:z.amplitude,uLensWidth:z.lensWidth,uAberration:z.aberration,uBlur:0,uBlurAhead:z.blurAhead,uBlurBehind:z.blurBehind,uNear:7,uLead:z.lead,uTail:z.tail,uStrength:z.strength,uRimWidth:z.rimWidth,uRimSoftness:z.rimSoftness,uCorner:z.cornerRadius,uUneven:z.rimUnevenness,uPulse:z.rimPulse,uHairW:z.hairlineWidth,uHairO:z.hairlineOpacity,uHairWhite:z.hairlineWhite}))one(k,v);
 gl.uniform3fv(a.u('uPal[0]'),s.pal);three('uAhead',s.ahead);three('uBehind',s.behind);gl.uniform3fv(a.u('uLumps[0]'),rimLumps(elapsed,W,H,z.cornerRadius,z.rimPulse));draw();
}
window.mimoCelebrate=celebrate;window.mimoGlassStatus=()=>({gpu:!!gpu,sweepGPU:!!waveGPU,theme:root.dataset.appearance,world:theme.id,visibleCards:rects.length});
root.classList.add('mimo-atmosphere-ready');refreshTheme();invalidate();
})();
