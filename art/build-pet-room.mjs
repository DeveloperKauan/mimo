import * as k from './vendor/iso-kit.mjs';
import {writeFileSync} from 'node:fs';
function makePetRoom(k){
 const base={x:-76,y:-48,w:152,d:96,r:9},P=k.fitProjection([...k.boxCorners(base,-4,9),[-54,19,53],[35,-35,47]],320,190,{pad:14,azimuth:42,elevation:36});
 const colors={base:['#8eada2','#a9c1b4','#c1d6c6','#dae7d8','#edf2e4','#728f82'],wood:['#a8987d','#bdad92','#d2c2a8','#e0d1b9','#ebdfc9','#95856d'],green:['#7ba396','#8fb6a4','#a5c7b1','#b9d7bc','#d3e6cd','#72978a'],cream:['#c3c8b6','#d4d8c4','#e3e7d5','#ebedde','#f8f5e8','#a8b4a3'],metal:['#839d9c','#a2bab5','#c2d4cc','#dce6db','#f0f4e8','#698a85'],gold:['#b99562','#cba875','#debf88','#e8cf9d','#f7e3b7','#ae8d59']};
 const path=(d,f,extra='')=>d?'<path d="'+d+'" fill="'+f+'" '+extra+'/>':'';
 const stroke=(d,c='#8da395',w=.55,op=1)=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round" stroke-linecap="round" opacity="'+op+'"');
 let pieces=0;
 const solid=(q,mat)=>{pieces++;const c=colors[mat];return path(q.fill,c[3])+q.shades.map((d,i)=>path(d,c[i])).join('')+path(q.top,c[4])+stroke(q.crease,c[5],.45,.56)+stroke(q.bevel,c[4],.5,.85)+stroke(q.outline,c[5],.6,.9)};
 const slab=(x,y,w,d,r,z,height,mat,bevel=.4)=>solid(k.slabOf({x,y,w,d,r},z,height,P,3,bevel),mat);
 const cyl=(x,y,r,z,height,mat,bevel=.25)=>solid(k.cylinder(x,y,r,z,height,P,24,bevel),mat);
 const mark=(x,y,z,r=.65,c='#7c9589')=>{const a=k.iso([x,y,z],P);return '<circle cx="'+a[0].toFixed(1)+'" cy="'+a[1].toFixed(1)+'" r="'+r+'" fill="'+c+'"/>'};
 let before='<ellipse cx="160" cy="157" rx="121" ry="21" fill="#7b9d8b" opacity=".12"/>';
 for(const [x,y] of [[-62,-34],[-62,34],[62,-34],[62,34]].sort((a,b)=>k.depthOf([...a,0],P)-k.depthOf([...b,0],P)))before+=cyl(x,y,5,-4,4,'wood');
 before+=slab(-76,-48,152,96,9,0,5,'base',1)+slab(-72,-44,144,88,8,5,2,'cream',.5);
 before+=stroke(k.planOutline({x:-69,y:-41,w:138,d:82,r:7},7,P,4),'#b0c0b0',.75);
 for(const [x,y] of [[-65,-37],[-65,37],[65,-37],[65,37]])before+=mark(x,y,7,.85);
 // A timber scratch post sits on the left. Separate foot, column, rope bands, cap.
 before+=slab(-69,14,30,27,5,7,3,'wood')+cyl(-54,27,8,10,2,'green')+cyl(-54,27,5.6,12,32,'wood');
 for(let z=13;z<43;z+=3)before+=cyl(-54,27,5.8,z,1.6,'cream',0);
 before+=cyl(-54,27,7,44,2,'wood')+slab(-68,14,28,26,5,46,4,'wood')+slab(-66,16,24,22,4,50,2,'green');
 // Back-right low storage shelf, drawers, legs and two stacks of supplies.
 for(const [x,y] of [[25,-40],[25,-19],[56,-40],[56,-19]])before+=slab(x,y,3.8,3.8,.7,7,4,'wood');
 before+=slab(21,-43,40,28,2.4,11,2,'wood')+slab(21,-43,3,28,.7,13,19,'wood')+slab(58,-43,3,28,.7,13,19,'wood')+slab(24,-43,34,2.4,.5,13,19,'wood')+slab(24,-41,34,24,1,13,9,'cream')+slab(24,-41,34,24,1,23,9,'green')+slab(20,-44,42,30,2.5,32,3,'wood');
 for(const z of [17,27])before+=stroke(k.segment([36,-16.6,z],[46,-16.6,z],P),'#778d80',1.7);
 before+=slab(26,-38,11,10,1.4,35,2,'green')+slab(27,-38,10,9,1.2,37,2,'cream')+slab(28,-37,9,8,.9,39,2,'gold');
 before+=cyl(51,-29,5.4,35,6,'cream')+cyl(51,-29,5.7,41,1.6,'wood')+cyl(51,-29,2.5,42.6,2.4,'green');
 // A quilted oval-ish mat under the pet. Rims and stitch marks lie on the cushion.
 before+=slab(-22,-14,50,39,12,7,2,'green')+slab(-20,-12,46,35,11,9,2.4,'cream');
 before+=stroke(k.planOutline({x:-18,y:-10,w:42,d:31,r:9},11.4,P,5),'#a2b9a9',.65,.75);
 for(let x=-14;x<22;x+=5)before+=stroke(k.lineOnTop([x,18],[x+1.5,18],11.4,P),'#a2b9a9',.58,.85);
 const a=k.iso([3,5,11.4],P);
 // Water and food dishes on the front-right, clear of the character's anchor.
 let after=slab(44,20,24,20,5,7,1,'wood')+cyl(50,30,7,8,2,'metal')+cyl(50,30,6.2,10,1.1,'cream')+cyl(50,30,4.8,11.1,.4,'green')+cyl(63,30,6.3,8,2,'metal')+cyl(63,30,5.5,10,1.1,'cream')+cyl(63,30,4.1,11.1,.4,'gold');
 for(const [x,y] of [[62,29],[64,31],[62.5,32]])after+=mark(x,y,11.5,.55,'#a88a60');
 return {before,after,anchor:a.map(x=>Math.round(x*100)/100),pieces,width:320,height:190};
}
const room=makePetRoom(k);
writeFileSync(new URL('./pet-room-data.json',import.meta.url),JSON.stringify(room,null,2)+'\n');
writeFileSync(new URL('./pet-room.svg',import.meta.url),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 190">'+room.before+room.after+'</svg>');
console.log('Anatomy room:',room.pieces,'solids');
