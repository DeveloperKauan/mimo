/* Mimo Worldscapes — nine independent, deterministic scene choreographies.
   Canvas2D draws the actual backdrop sampled by the shared Liquid Glass renderer.
   No asset requests, timers, per-frame random numbers or external dependencies. */
window.MimoWorldscapes=(()=>{
 'use strict';
 const TAU=Math.PI*2,PI=Math.PI;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const wrap=(x,n)=>((x%n)+n)%n;
 const hash=(i,s)=>{const v=Math.sin(i*12.9898+s*78.233)*43758.5453;return v-Math.floor(v)};
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const rgba=(h,a)=>'rgba('+hex(h).join(',')+','+clamp(a,0,1)+')';
 const tint=(a,b,t)=>'#'+hex(a).map((v,i)=>Math.round(v+(hex(b)[i]-v)*t).toString(16).padStart(2,'0')).join('');
 const ink={light:{text:'#172e35',muted:'#3d535c',panel:'#f7fbf7',control:'#e5eee9',selected:'#23594f',selectedText:'#ffffff'},dark:{text:'#f5f8fc',muted:'#c1d0da',panel:'#121b28',control:'#283947',selected:'#b5e6d6',selectedText:'#142e2b'}};
 const meta={
  lagoon:{name:'Lagoa de vidro',motion:'Cardumes, bolhas e reflexos de água.',icon:'fish'},
  meadow:{name:'Jardim secreto',motion:'Borboletas, sementes ao vento e folhas que balançam.',icon:'leaf'},
  library:{name:'Biblioteca noturna',motion:'Páginas virando, luz de leitura e poeira dourada.',icon:'book'},
  rio:{name:'Pôr do sol no Rio',motion:'Ondas, reflexos do pôr do sol e aves em voo.',icon:'sun'},
  stadium:{name:'São Januário',motion:'Bandeiras cruzmaltinas, refletores e papel picado.',icon:'flag'},
  cosmos:{name:'Órbita lunar',motion:'Planetas em órbita, estrelas pulsantes e meteoros.',icon:'star'},
  snow:{name:'Vila de inverno',motion:'Flocos de neve, vento e fumaça das chaminés.',icon:'snow'},
  japan:{name:'Sakura',motion:'Pétalas em espiral, galhos ao vento e lanternas.',icon:'flower'},
  deep:{name:'Reino do oceano',motion:'Águas-vivas luminosas, arraias e partículas bioluminescentes.',icon:'jellyfish'}
 };
 // A content-zone tint has to pass contrast even over pure white or black.
 // The glass shader leaves only its outer 8 CSS px more transparent.
 const material=(dark,strong=false,role='card')=>{
  const v=dark?ink.dark:ink.light;
  const rgb=dark?[.07,.105,.155]:[.97,.985,.97];
  let opacity=dark?.84:.86;
  if(role==='nav'||role==='compact')opacity+=.035;
  if(strong)opacity=Math.max(opacity,.955);
  return {rgb,tint:Math.min(.98,opacity),text:v.text,muted:v.muted};
 };
 function contrast(fg,bg){
  const norm=v=>typeof v==='string'?hex(v).map(c=>c/255):v;
  const lum=v=>norm(v).reduce((a,c,i)=>a+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4)),0);
  const a=lum(fg),b=lum(bg);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 }
 function contrastAudit(){const out=[];for(const dark of [false,true])for(const strong of [false,true])for(const role of ['card','hero','compact','nav']){const m=material(dark,strong,role);const extreme=m.rgb.map(v=>v*m.tint+(dark?1-m.tint:0));out.push({mode:dark?'dark':'light',strong,role,text:contrast(m.text,extreme),muted:contrast(m.muted,extreme)})}return out}
 const disc=(c,x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
 const oval=(c,x,y,rx,ry,fill,rot=0)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);c.fill()};
 const line=(c,stroke,width,fn)=>{c.strokeStyle=stroke;c.lineWidth=width;c.lineCap='round';c.lineJoin='round';c.beginPath();fn(c);c.stroke()};
 const path=(c,fill,fn)=>{c.fillStyle=fill;c.beginPath();fn(c);c.closePath();c.fill()};
 const grad=(c,x,y,x2,y2,stops)=>{const g=c.createLinearGradient(x,y,x2,y2);for(const [k,v]of stops)g.addColorStop(k,v);return g};
 const glow=(c,x,y,r,color,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(color,a));g.addColorStop(1,rgba(color,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)};
 const iso=(c,x,y,s,rot,fn)=>{c.save();c.translate(x,y);c.rotate(rot);c.scale(s,s);fn(c);c.restore()};
 function star(c,x,y,r,col,alpha=1){c.save();c.globalAlpha=alpha;path(c,col,p=>{for(let i=0;i<8;i++){const a=-PI/2+i*PI/4,rr=i%2?r*.24:r;const xx=x+Math.cos(a)*rr,yy=y+Math.sin(a)*rr;i?p.lineTo(xx,yy):p.moveTo(xx,yy)}});c.restore()}
 function fish(c,x,y,s,dir,col,phase,alpha=1){
  c.save();c.translate(x,y);c.scale(dir*s,s);c.globalAlpha=alpha;
  const f=Math.sin(phase*4)*5;
  path(c,tint(col,'#203e47',.22),p=>{p.moveTo(-16,-1);p.bezierCurveTo(-24,-4,-34,-13+f,-38,-12+f);p.quadraticCurveTo(-32,0,-38,12-f);p.bezierCurveTo(-28,11-f,-22,3,-16,1)});
  path(c,tint(col,'#fff7db',.18),p=>{p.moveTo(-9,-7);p.quadraticCurveTo(2,-21,10,-9);p.lineTo(13,-5)});
  const g=grad(c,-3,-11,5,13,[[0,tint(col,'#fff9d7',.35)],[.44,col],[1,tint(col,'#243e48',.25)]]);
  path(c,g,p=>{p.moveTo(-20,0);p.bezierCurveTo(-15,-11,2,-15,16,-8);p.quadraticCurveTo(31,0,16,8);p.bezierCurveTo(1,15,-16,10,-20,0)});
  oval(c,-2,-4,11,3,rgba('#ffffff',.23),-.22);
  path(c,tint(col,'#173b45',.17),p=>{p.moveTo(-2,0);p.quadraticCurveTo(-9,12,-15,7);p.quadraticCurveTo(-8,-1,-2,0)});
  line(c,rgba('#153e47',.28),.9,p=>{p.moveTo(9,-7);p.quadraticCurveTo(3,0,9,6)});
  disc(c,15,-2.5,2.05,'#203c48');disc(c,14.5,-3.1,.72,'#fff8e7');c.restore();
 }
 function ripple(c,x,y,rx,ry,col,alpha){c.save();c.globalAlpha=alpha;line(c,col,1.1,p=>p.ellipse(x,y,rx,ry,0,0,TAU));c.restore()}
 function waterReeds(c,w,h,t,col){
  const n=w>700?9:5;
  for(let i=0;i<n;i++){const x=w*(i%2?.94:.05)+(hash(i,8)-.5)*90,y=h+12,len=45+hash(i,3)*110,dx=Math.sin(t*.65+i*.8)*12;
   path(c,rgba(col,.17),p=>{p.moveTo(x-4,y);p.quadraticCurveTo(x-20,y-len*.6,x+dx,y-len);p.quadraticCurveTo(x+19,y-len*.42,x+4,y)});
  }
 }
 function lagoon(c,w,h,t,p,dark){
  // Shallow aquarium: a school follows a shared current; tails and trails have phase offsets.
  waterReeds(c,w,h,t,p.fish[1]);const n=w>700?12:8,span=w+180;
  for(let i=0;i<n;i++){const shoal=i%2,dir=shoal?-1:1,offset=hash(i,3)*span,dist=wrap(offset+t*(13+shoal*8+hash(i,9)*8),span),x=dir>0?dist-90:w+90-dist;
   const y=h*(.14+.75*hash(i,5))+Math.sin(t*.5+i)*12;
   fish(c,x,y,(.74+hash(i,6)*1.02)*(w>700?1.23:1),dir,p.fish[i%4],t+i,.82);
   if(i%3===0){for(let j=0;j<3;j++){const r=1.8+j*1.25,by=y-15-j*9-Math.sin(t*.4+i)*5;ripple(c,x-dir*(19+j*8),by,r,r*1.06,dark?'#b7e9ef':'#f7ffff',.5)}}
  }
  for(let i=0;i<7;i++){let a=wrap(t*.085+hash(i,1),1),x=w*(.10+hash(i,4)*.8),y=h*(.16+hash(i,11)*.68);ripple(c,x,y,12+a*33,4+a*11,p.fish[1],Math.sin(a*PI)*.21)}
  for(let i=0;i<4;i++){let x=w*(.16+i*.25)+Math.sin(t*.29+i)*w*.06;path(c,rgba('#d9fff1',dark?.035:.085),q=>{q.moveTo(x-18,0);q.lineTo(x+20,0);q.lineTo(x-40,h*.68);q.lineTo(x-105,h*.69)})}
 }
 function jelly(c,x,y,s,col,t,dark){
  iso(c,x,y,s,Math.sin(t*.55)*.08,p=>{
   const pulse=.92+.08*Math.sin(t*1.7),bell=grad(p,0,-26,0,7,[[0,rgba(col,.82)],[.62,rgba(col,.57)],[1,rgba(col,.25)]]);
   p.save();p.scale(1/pulse,pulse);path(p,bell,q=>{q.moveTo(-28,4);q.bezierCurveTo(-30,-34,25,-38,28,4);q.quadraticCurveTo(20,12,13,5);q.quadraticCurveTo(6,11,0,5);q.quadraticCurveTo(-7,10,-13,4);q.quadraticCurveTo(-21,11,-28,4)});
   oval(p,-7,-14,13,4,rgba('#e8f9ff',.23),-.28);p.restore();
   for(let i=0;i<6;i++){let a=-23+i*9;line(p,rgba(col,.56),1.15,q=>{q.moveTo(a,8);q.bezierCurveTo(a+Math.sin(t*1.8+i)*13,20,a-Math.cos(t*1.3+i)*12,33,a+Math.sin(t+i)*9,54+i%3*6)})}
   if(dark)glow(p,0,-7,38,col,.12);
  });
 }
 function ray(c,x,y,s,dir,col,t){
  c.save();c.translate(x,y);c.scale(dir*s,s);const wing=Math.sin(t*2.3)*11;
  path(c,grad(c,-12,-26,10,26,[[0,tint(col,'#bde9ed',.23)],[1,tint(col,'#153851',.32)]]),q=>{q.moveTo(19,0);q.quadraticCurveTo(3,-5,-15,-32+wing);q.quadraticCurveTo(-34,-25+wing,-24,0);q.quadraticCurveTo(-34,25-wing,-15,32-wing);q.quadraticCurveTo(3,5,19,0)});
  line(c,rgba(col,.75),1.4,q=>{q.moveTo(-23,0);q.bezierCurveTo(-40,-2,-49,Math.sin(t)*8,-61,Math.sin(t+1)*10)});disc(c,10,-3,1.7,'#14303f');disc(c,10,3,1.7,'#14303f');c.restore();
 }
 function deep(c,w,h,t,p,dark){
  const n=w>700?6:4;for(let i=0;i<n;i++){const y=wrap(h*(.1+hash(i,4)*.85)-t*(6+hash(i,6)*6)+110,h+220)-110,x=w*(.13+hash(i,3)*.74)+Math.sin(t*.45+i*1.4)*28;jelly(c,x,y,.74+hash(i,2)*.8,p.fish[i%4],t+i*.74,dark)}
  for(let i=0;i<2;i++){const dir=i?-1:1,d=wrap(t*(11+i*6)+hash(i,14)*(w+200),w+200),x=dir>0?d-100:w+100-d;ray(c,x,h*(.27+i*.44)+Math.sin(t*.3+i)*20,1.0+i*.23,dir,p.fish[(i+1)%4],t+i)}
  for(let i=0;i<28;i++){const x=w*hash(i,9)+Math.sin(t*.6+i)*14,y=wrap(h*hash(i,10)-t*(3+hash(i,8)*5),h),v=.18+.42*(.5+.5*Math.sin(t*1.7+i));disc(c,x,y,.7+hash(i,4)*1.7,rgba(p.fish[i%4],v));if(i%7===0)glow(c,x,y,15,p.fish[i%4],v*.12)}
 }
 function butterfly(c,x,y,s,col,t,dir=1){
  c.save();c.translate(x,y);c.scale(dir*s,s);c.rotate(Math.sin(t*.7)*.24);const flap=.22+.78*Math.abs(Math.sin(t*7));
  for(const sign of [-1,1]){c.save();c.scale(sign*flap,1);
   path(c,rgba(col,.82),q=>{q.moveTo(0,0);q.bezierCurveTo(5,-24,29,-22,22,-8);q.quadraticCurveTo(16,0,0,0)});
   path(c,rgba(tint(col,'#c8a457',.19),.84),q=>{q.moveTo(0,0);q.quadraticCurveTo(23,-2,18,12);q.quadraticCurveTo(10,18,0,0)});
   line(c,rgba('#665b4a',.4),.7,q=>{q.moveTo(1,0);q.lineTo(17,-12);q.moveTo(1,1);q.lineTo(13,8)});
   oval(c,14,-10,3,4,rgba('#fff7c4',.52),-.45);c.restore();
  }
  line(c,rgba('#3d5146',.86),1.6,q=>{q.moveTo(0,-6);q.lineTo(0,8);q.moveTo(0,-5);q.quadraticCurveTo(2,-10,6,-12);q.moveTo(0,-5);q.quadraticCurveTo(-2,-10,-5,-11)});c.restore();
 }
 function grass(c,w,h,t,col){
  for(let i=0;i<23;i++){let edge=i<12?-1:1,x=edge<0?w*.04+hash(i,6)*w*.18:w*.96-hash(i,6)*w*.18,y=h+12,hh=25+hash(i,2)*99,sw=Math.sin(t*.9+i*.4)*14;
   path(c,rgba(col,.13+hash(i,4)*.13),p=>{p.moveTo(x-2,y);p.quadraticCurveTo(x-12,y-hh*.62,x+sw,y-hh);p.quadraticCurveTo(x+7,y-hh*.37,x+3,y)});
  }
 }
 function meadow(c,w,h,t,p,dark){
  grass(c,w,h,t,p.fish[1]);for(let i=0;i<(w>700?8:5);i++){const span=w+140,x=wrap(hash(i,12)*span+t*(10+i%3*4),span)-70,y=h*(.15+.65*hash(i,2))+Math.sin(t*1.15+i)*27+Math.sin(t*.31+i)*18;butterfly(c,x,y,.7+hash(i,8)*.75,p.fish[i%4],t+i)}
  for(let i=0;i<16;i++){const x=wrap(w*hash(i,3)+t*(8+hash(i,7)*12),w),y=wrap(h*hash(i,4)-t*2+Math.sin(t*.7+i)*13,h),z=1.4+hash(i,9)*1.7;
   c.save();c.translate(x,y);c.rotate(Math.sin(t+i)*.6);line(c,rgba(dark?'#e0e5ae':'#fcfff0',.7),.7,q=>{q.moveTo(0,6);q.lineTo(0,-1);for(let j=-2;j<=2;j++){q.moveTo(0,-1);q.lineTo(j*z,-6+Math.abs(j))}});c.restore()}
 }
 function book(c,x,y,s,col,t){
  iso(c,x,y,s,Math.sin(t*.36)*.12,p=>{
   const open=.35+.65*Math.abs(Math.sin(t*.55));
   path(p,tint(col,'#3e3033',.23),q=>{q.moveTo(-29,-8);q.quadraticCurveTo(-15,-19,0,-8);q.quadraticCurveTo(16,-19,29,-8);q.lineTo(29,14);q.quadraticCurveTo(13,7,0,17);q.quadraticCurveTo(-14,7,-29,14)});
   path(p,'#eee0bf',q=>{q.moveTo(-27,-11);q.quadraticCurveTo(-12,-21,0,-10);q.quadraticCurveTo(14,-21,27,-11);q.lineTo(27,10);q.quadraticCurveTo(11,3,0,13);q.quadraticCurveTo(-14,3,-27,10)});
   for(let k=0;k<4;k++){line(p,rgba('#967b60',.45),.6,q=>{q.moveTo(-22,-7+k*3);q.quadraticCurveTo(-11,-13+k*3,-4,-5+k*3);q.moveTo(4,-5+k*3);q.quadraticCurveTo(13,-12+k*3,22,-7+k*3)})}
   path(p,rgba('#ffefd1',.93),q=>{q.moveTo(0,-10);q.quadraticCurveTo(8*open,-26,26*open,-16);q.lineTo(25*open,5);q.quadraticCurveTo(9*open,0,0,13)});
   line(p,rgba('#8b7158',.56),.75,q=>{q.moveTo(0,-10);q.lineTo(0,13)});
  })
 }
 function library(c,w,h,t,p,dark){
  for(let i=0;i<3;i++){const x=w*(.16+i*.35),y=h*(.18+.28*(i%2))+Math.sin(t*.42+i)*11;glow(c,x,y,w*.20,'#efbd78',dark?.15:.11);path(c,rgba('#f6d397',dark?.032:.075),q=>{q.moveTo(x-15,0);q.lineTo(x+20,0);q.lineTo(x+100,h*.8);q.lineTo(x-95,h*.8)})}
  for(let i=0;i<(w>700?6:4);i++){const x=wrap(w*hash(i,5)+t*(6+hash(i,7)*6)+80,w+160)-80,y=h*(.19+.65*hash(i,3))+Math.sin(t*.55+i)*13;book(c,x,y,.65+hash(i,2)*.85,p.fish[i%4],t+i*2)}
  for(let i=0;i<25;i++){const x=wrap(w*hash(i,8)+t*3,w),y=wrap(h*hash(i,9)+Math.sin(t*.35+i)*13+t*1.2,h),z=.8+hash(i,10)*1.8;disc(c,x,y,z,rgba('#f4d695',.20+.35*(.5+.5*Math.sin(t*.8+i))))}
 }
 function gull(c,x,y,s,col,t){iso(c,x,y,s,Math.sin(t*.5)*.06,p=>{const flap=Math.sin(t*3)*8;line(p,col,2.05,q=>{q.moveTo(-23,-5-flap);q.quadraticCurveTo(-9,-13+flap,0,3);q.quadraticCurveTo(11,-13+flap,23,-5-flap)});line(p,rgba('#fff5e2',.46),.9,q=>{q.moveTo(-22,-6-flap);q.quadraticCurveTo(-10,-13+flap,-2,0);q.moveTo(2,0);q.quadraticCurveTo(11,-13+flap,22,-6-flap)})})}
 function rio(c,w,h,t,p,dark){
  const sx=w*.76,sy=h*.18,sr=Math.min(w,h)*.11;glow(c,sx,sy,sr*2.3,'#ffb36c',dark?.19:.20);disc(c,sx,sy,sr,rgba('#ffcf8e',dark?.51:.67));
  // Long moving wave crests and sunlit streaks are distinct from pond ripples.
  for(let i=0;i<7;i++){const yy=h*(.58+i*.075);path(c,rgba(i%2?'#8abfc9':'#e8b4a8',dark?.11:.15),q=>{q.moveTo(-20,yy);for(let x=0;x<=w+20;x+=18)q.lineTo(x,yy+Math.sin(x*.017+t*(.55+i*.05)+i*.8)*(7+i*.8));q.lineTo(w+20,h+10);q.lineTo(-20,h+10)});line(c,rgba('#fff3db',.25),1.1,q=>{for(let x=-10;x<=w+20;x+=15){const y=yy+Math.sin(x*.017+t*(.55+i*.05)+i*.8)*(7+i*.8);x===-10?q.moveTo(x,y):q.lineTo(x,y)}})}
  for(let i=0;i<13;i++){const y=h*(.58+hash(i,8)*.41),x=sx+(hash(i,5)-.5)*w*.26+Math.sin(t*.8+i)*14;oval(c,x,y,7+hash(i,1)*36,1.1,rgba('#fff4cb',.19+.17*Math.sin(t*.6+i)**2))}
  for(let i=0;i<(w>700?7:4);i++){const x=wrap(t*(14+i%2*5)+hash(i,4)*(w+160),w+160)-80,y=h*(.13+hash(i,5)*.38)+Math.sin(t*.48+i)*13;gull(c,x,y,.65+hash(i,3)*.65,rgba(dark?'#eed8d3':'#536f80',.62),t+i)}
 }
 function flag(c,x,y,s,t,dark){
  iso(c,x,y,s,Math.sin(t*.45)*.04,p=>{
   line(p,rgba(dark?'#dfeced':'#31464c',.84),1.7,q=>{q.moveTo(-25,28);q.lineTo(-25,-22)});disc(p,-25,-23,2,'#e6c58e');
   const wave=(v,base)=>base+Math.sin(v*.12+t*2.2)*4+Math.sin(v*.08-t*.8)*2;
   const a=-24,b=25,top=-21,bot=8;
   path(p,'#192b32',q=>{q.moveTo(a,wave(a,top));for(let u=a;u<=b;u+=2)q.lineTo(u,wave(u,top));for(let u=b;u>=a;u-=2)q.lineTo(u,wave(u,bot))});
   p.save();p.beginPath();qflag(p,a,b,top,bot,wave);p.clip();path(p,'#f5f2e8',q=>{q.moveTo(-19,-28);q.lineTo(-5,-28);q.lineTo(18,16);q.lineTo(4,16)});p.restore();
   const yy=wave(10,-6);p.fillStyle='#b6424e';p.fillRect(8,yy-6,4,12);p.fillRect(4,yy-2,12,4);
   line(p,rgba('#ffffff',.33),.7,q=>{q.moveTo(a,wave(a,top));for(let u=a;u<=b;u+=3)q.lineTo(u,wave(u,top))})
  })
 }
 function qflag(q,a,b,top,bot,wave){q.moveTo(a,wave(a,top));for(let u=a;u<=b;u+=2)q.lineTo(u,wave(u,top));for(let u=b;u>=a;u-=2)q.lineTo(u,wave(u,bot));q.closePath()}
 function stadium(c,w,h,t,p,dark){
  // A quiet match-night atmosphere: sweeping floodlights and a waving fan banner.
  for(let i=0;i<2;i++){const x=i?w*.91:w*.09,dx=Math.sin(t*.25+i*PI)*w*.19;glow(c,x,h*.1,65,'#e4f1dd',dark?.14:.12);path(c,rgba('#f3f9e6',dark?.09:.12),q=>{q.moveTo(x-4,h*.08);q.lineTo(x+7,h*.08);q.lineTo(w*.5+dx+94,h*.82);q.lineTo(w*.5+dx-80,h*.82)});for(let j=0;j<3;j++)disc(c,x+j*7-7,h*.08,2.8,rgba('#fff6d6',.67))}
  line(c,rgba(dark?'#9cc8ac':'#3c8063',.20),1.2,q=>{q.moveTo(w*.12,h*.78);q.lineTo(w*.88,h*.78);q.lineTo(w*.98,h*1.05);q.lineTo(w*.02,h*1.05);q.closePath();q.moveTo(w*.5,h*.78);q.lineTo(w*.5,h);q.ellipse(w*.5,h*.9,w*.13,h*.046,0,0,TAU)});
  for(let i=0;i<(w>700?6:4);i++){const x=w*(.15+.70*hash(i,3))+Math.sin(t*.42+i)*9,y=h*(.21+.61*hash(i,4));flag(c,x,y,.8+hash(i,7)*.8,t+i,dark)}
  for(let i=0;i<16;i++){const x=wrap(w*hash(i,7)+t*(3+i%3*3),w),y=wrap(h*hash(i,8)+t*(5+hash(i,3)*9),h);iso(c,x,y,1,t*.5+i,q=>{q.fillStyle=rgba(i%5===0?'#b34e61':i%2?'#ebf0e4':'#21393b',.55);q.fillRect(-2,-3,4,6)})}
 }
 function planet(c,x,y,r,col,t,ring){
  c.save();if(ring){c.translate(x,y);c.rotate(-.35);line(c,rgba('#d8bcf3',.34),4,q=>q.ellipse(0,0,r*1.72,r*.53,0,PI,TAU));c.rotate(.35);c.translate(-x,-y)}
  const g=c.createRadialGradient(x-r*.36,y-r*.4,r*.12,x,y,r);g.addColorStop(0,tint(col,'#fff7ed',.45));g.addColorStop(.6,col);g.addColorStop(1,tint(col,'#1c274a',.35));disc(c,x,y,r,g);
  c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();for(let j=0;j<3;j++){const yy=y-r*.55+j*r*.42;line(c,rgba(tint(col,'#e7dbff',.65),.22),r*.16,q=>{q.moveTo(x-r*1.1,yy);q.quadraticCurveTo(x,y-r*.12+j*r*.32+Math.sin(t*.25+j)*r*.15,x+r*1.1,yy+r*.12)})}c.restore();
  if(ring){c.translate(x,y);c.rotate(-.35);line(c,rgba('#e7d4f6',.63),3.5,q=>q.ellipse(0,0,r*1.72,r*.53,0,0,PI))}c.restore();
 }
 function cosmos(c,w,h,t,p,dark){
  const cx=w*.72,cy=h*.24,r=Math.min(w,h)*.088;
  for(let i=0;i<27;i++){const x=w*hash(i,2),y=h*hash(i,3),pulse=.22+.64*(.5+.5*Math.sin(t*.9+i*1.5));if(i%5===0)star(c,x,y,2.5+hash(i,4)*3.5,dark?'#eee6ff':p.fish[i%4],pulse);else disc(c,x,y,.7+hash(i,6)*1.4,rgba(dark?'#eee6ff':'#8f88b9',pulse))}
  glow(c,cx,cy,r*2.3,p.fish[0],dark?.18:.14);planet(c,cx,cy,r,p.fish[0],t,true);
  const ox=w*.28,oy=h*.65;line(c,rgba(p.fish[1],.22),1,q=>q.ellipse(ox,oy,w*.18,h*.07,-.3,0,TAU));planet(c,ox,oy,r*.63,p.fish[1],t,false);
  const a=t*.19,px=ox+Math.cos(a)*w*.17,py=oy+Math.sin(a)*h*.07;planet(c,px,py,r*.19,p.fish[2],t,false);
  for(let i=0;i<2;i++){const a=wrap(t*.095+i*.51,1);if(a>.21)continue;const f=a/.21,x=w*(.12+i*.46)+f*w*.46,y=h*(.07+i*.28)+f*h*.22,tail=64+25*i;line(c,grad(c,x-tail,y-tail*.43,x,y,[[0,rgba(p.fish[2],0)],[1,rgba('#fff5d6',.68*Math.sin(f*PI))]]),2,q=>{q.moveTo(x-tail,y-tail*.43);q.lineTo(x,y)});star(c,x,y,3.8,'#fff6d5',Math.sin(f*PI))}
 }
 function flake(c,x,y,r,rot,col,op){
  iso(c,x,y,1,rot,p=>{p.globalAlpha=op;line(p,col,1,q=>{for(let i=0;i<6;i++){const a=i*TAU/6,dx=Math.cos(a),dy=Math.sin(a),ex=r*dx,ey=r*dy;q.moveTo(0,0);q.lineTo(ex,ey);for(const s of [-1,1]){q.moveTo(ex*.64,ey*.64);q.lineTo(ex*.44+Math.cos(a+s*.95)*r*.34,ey*.44+Math.sin(a+s*.95)*r*.34)}}})})
 }
 function fir(c,x,y,h,col){
  for(let k=0;k<3;k++)path(c,rgba(col,.15+k*.06),q=>{const a=y-h+k*h*.23,w=h*(.16+k*.12);q.moveTo(x,a);q.lineTo(x-w,a+h*.48);q.quadraticCurveTo(x,a+h*.53,x+w,a+h*.48)});
 }
 function snow(c,w,h,t,p,dark){
  for(let i=0;i<7;i++){const x=i%2?w*.98-hash(i,3)*w*.13:w*.02+hash(i,3)*w*.13;fir(c,x,h+12,50+hash(i,7)*100,dark?'#c3e2e9':'#557f96')}
  const n=w>700?34:23;for(let i=0;i<n;i++){const z=1.5+hash(i,2)*4,fall=7+hash(i,4)*13,y=wrap(h*hash(i,5)+t*fall+30,h+60)-30,x=wrap(w*hash(i,9)+t*3+Math.sin(t*.6+i)*19,w);if(i%4===0)flake(c,x,y,z+1,t*.14+i,dark?'#f2fbff':'#ffffff',.82);else disc(c,x,y,z*.42,rgba('#ffffff',.38+hash(i,6)*.38))}
  for(let i=0;i<3;i++){const x=w*(.15+i*.32),y=h*.88;const col=dark?'#7f9cb0':'#8caabd';c.fillStyle=rgba(col,.39);c.fillRect(x-16,y+11,35,23);path(c,rgba(dark?'#afc7d7':'#f1f9ff',.62),q=>{q.moveTo(x-22,y+13);q.lineTo(x+1,y-5);q.lineTo(x+25,y+13)});c.fillStyle=rgba(col,.64);c.fillRect(x+9,y-9,7,13);c.fillStyle=rgba('#f1cd8e',.65);c.fillRect(x-7,y+20,7,8);for(let j=0;j<4;j++){const a=wrap(t*.16+j*.25+i*.15,1);oval(c,x+12+Math.sin(a*TAU)*12,y-9-a*56,5+a*9,3+a*5,rgba(dark?'#dbe6ee':'#e6f6ff',.19*(1-a)))}} 
 }
 function petal(c,x,y,s,col,t,angle){
  iso(c,x,y,s,angle,p=>{const v=.5+.5*Math.abs(Math.cos(t*1.8));p.scale(v,1);path(p,grad(p,-7,-7,6,8,[[0,tint(col,'#fff5ec',.48)],[1,col]]),q=>{q.moveTo(0,9);q.bezierCurveTo(-16,-1,-10,-12,-3,-7);q.quadraticCurveTo(0,-4,3,-8);q.bezierCurveTo(12,-13,13,1,0,9)});line(p,rgba('#a75578',.24),.6,q=>{q.moveTo(0,8);q.lineTo(0,-3)})})
 }
 function branch(c,x,y,s,t,col){
  iso(c,x,y,s,Math.sin(t*.35)*.035,p=>{line(p,rgba(col,.38),4,q=>{q.moveTo(-25,-50);q.quadraticCurveTo(-3,-19,64,26)});line(p,rgba(col,.34),2,q=>{q.moveTo(16,-5);q.quadraticCurveTo(24,-20,53,-22);q.moveTo(39,10);q.quadraticCurveTo(52,-2,71,-2)});for(let j=0;j<7;j++){const a=j*.77;for(let k=0;k<5;k++){const ang=k*TAU/5;oval(p,7+j*9+Math.cos(ang)*5, -7+j*4+Math.sin(a)*7+Math.sin(ang)*5,4.6,3.2,rgba('#eaa1bf',.64),ang)}disc(p,7+j*9,-7+j*4+Math.sin(a)*7,2,'#d996b5')}})
 }
 function lantern(c,x,y,s,t,col){
  iso(c,x,y,s,Math.sin(t*.75)*.11,p=>{line(p,rgba('#543d52',.64),1,q=>{q.moveTo(0,-40);q.lineTo(0,-16)});glow(p,0,0,37,col,.19);oval(p,0,0,15,18,rgba(col,.74));for(let i=-2;i<=2;i++)line(p,rgba('#915d6c',.43),.7,q=>{q.moveTo(i*4,-15);q.quadraticCurveTo(i*7,0,i*4,15)});p.fillStyle='#6f5665';p.fillRect(-11,-18,22,3);p.fillRect(-10,15,20,3);line(p,rgba('#74526d',.7),1,q=>{q.moveTo(0,18);q.lineTo(0,25)})})
 }
 function japan(c,w,h,t,p,dark){
  branch(c,w*.01,h*.05,1.4,t,'#77546e');c.save();c.translate(w,h*.11);c.scale(-1,1);branch(c,0,0,1.25,t+2,'#77546e');c.restore();
  for(let i=0;i<2;i++)lantern(c,w*(i?.84:.17),h*(.17+i*.1),.78+i*.2,t+i,p.fish[0]);
  const n=w>700?26:18;
  for(let i=0;i<n;i++){const y=wrap(h*hash(i,4)+t*(7+hash(i,6)*11)+30,h+60)-30,x=wrap(w*hash(i,3)+t*(5+hash(i,5)*6)+Math.sin(t*.9+i*1.5)*25,w+50)-25;petal(c,x,y,.36+hash(i,7)*.7,p.fish[i%2],t+i,t*.5+i)}
 }
 const scenes={lagoon,meadow,library,rio,stadium,cosmos,snow,japan,deep};
 // Cache the broad background colors per world/size. The animation shares its
 // phase across preview frames but every world has its own physical movement.
 function createPainter(canvas){
  const c=canvas.getContext('2d',{alpha:false});
  let base=null,key='';
  function paint({w,h,t,pw,ph,id,palette,dark,enabled=true}){
   if(!c||!w||!h)return;
   const cols=dark?palette.dark:palette.light,k=[w,h,pw,ph,id,dark,cols.join(',')].join('|');
   if(k!==key){key=k;base=document.createElement('canvas');base.width=pw;base.height=ph;const b=base.getContext('2d',{alpha:false});b.setTransform(pw/w,0,0,ph/h,0,0);
    b.fillStyle=grad(b,0,0,w,h,[[0,cols[0]],[.55,cols[1]],[1,cols[2]]]);b.fillRect(0,0,w,h);
    glow(b,w*.23,h*.17,Math.max(w,h)*.65,dark?palette.fish[2]:'#ffffff',dark?.10:.32);glow(b,w*.88,h*.79,Math.max(w,h)*.54,palette.fish[1],dark?.12:.13);
   }
   c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.drawImage(base,0,0);if(!enabled)return;
   c.setTransform(pw/w,0,0,ph/h,0,0);(scenes[id]||scenes.lagoon)(c,w,h,t,palette,dark);c.globalAlpha=1;
  }
  return {paint};
 }
 return {createPainter,meta,material,contrast,contrastAudit,scenes:Object.keys(scenes)};
})();
