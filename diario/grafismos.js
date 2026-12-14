// Formas compartilhadas entre os estados do aplicativo e o guia de marca.
const MimoArt=(()=>{
 const svg=(box,cls,content)=>'<svg class="'+cls+'" viewBox="'+box+'" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">'+content+'</svg>'
 const symbols={
 today:'<g class="dawn"><circle class="paint" cx="18" cy="20" r="9"/><path d="M18 3v4M6 8l3 3m21-3-3 3M2 19h3m26 0h3"/></g><path fill="var(--paper)" stroke="none" d="M3 23h30v11H3z"/><path d="M4 23q7-2 14 0t14 0M10 29q4-1 8 0t8 0"/>',
 group:'<g class="buddy"><path class="paint" d="M15 9q6-6 14-2 8 5 2 14l1 6-7-3-6-1Z"/></g><path fill="var(--paper)" d="M6 27C-4 12 16 5 23 15c6 9-3 16-11 14l-7 3Z"/><path d="M9 19v1m8-1v1m-6 4q2 2 4 0"/>',
 stats:'<path class="paint" d="m2 30 9-14 4 5 7-10 12 19Z"/><path d="m10 29 5-8m3-4 4 3 4-3"/><g class="flag"><path d="M22 11V2l9 3-9 3"/></g>'}
 function nav(k){return svg('0 0 36 36','glyph '+k,symbols[k])}
 const flare='<path fill="currentColor" stroke="none" d="M0 -10Q1 -1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10"/>'
 const spark=(x,y,z)=>'<g transform="translate('+x+' '+y+') scale('+z+')"><g class="flash">'+flare+'</g></g>'
 function sky(){
 return svg('0 0 400 160','air','<g class="birds" stroke-width="1.9"><path d="M181 43q7-2 12 4 1-8 10-10m-39 20q5-1 9 3 1-6 7-7m34-28q4-1 8 2 1-4 6-5"/></g><g color="var(--paper)">'+spark(246,81,.74)+spark(327,45,.55)+spark(222,102,.42)+spark(343,34,.32)+'<path d="M239 107h15m-23 6h10m40-16h19" stroke-width="1.4"/></g>')
 }
 function shore(){
 return '<svg class="shore" viewBox="0 0 400 48" preserveAspectRatio="none" aria-hidden="true"><path fill="var(--ink)" d="M0 4Q64 0 138 13T257 42L0 48Z"/><path fill="var(--blue)" opacity=".6" d="M0 4Q64 0 138 13T257 42Q150 10 0 20Z"/></svg>'
 }
 function foliage(){
 return svg('0 0 215 50','grass','<path fill="var(--ink)" stroke="none" d="M0 47V12q14 2 16 15Q12 12 17 3q11 10 10 27Q33 14 43 14l-9 18Q52 19 57 24l-8 11 28 7q99 2 102-11l-3-9 10 7q-2-10 4-17 5 5 3 16l12-9-6 14 16 15Z"/><path d="M26 40Q27 21 38 9m-4 31q0-12 16-15m122 19q-3-10-14-15" stroke="var(--light)"/><g color="var(--yellow)">'+spark(38,10,.95)+spark(51,23,.55)+spark(158,29,.61)+'</g>')
 }
 function rays(){return svg('0 0 52 52','rays','<path d="M5 20Q19 20 32 26Q15 25 5 20M27 4l12 16q-9-6-12-16M9 40l24-5Q22 41 9 40Z" fill="currentColor" stroke-width="1.8"/>')}
 function burst(){return svg('0 0 200 100','burst',spark(18,40,.9)+spark(41,18,.6)+spark(169,24,1)+spark(177,62,.6)+'<path d="m31 64-9 4m139 7 10 8" stroke-width="4"/>')}
 function horizon(){return svg('0 0 172 66','horizon','<circle cx="110" cy="31" r="24" fill="var(--light)" stroke="none"/><path d="M3 52Q25 29 45 43T90 47q33-29 78-1M11 58q38-9 72 0t78-2M51 15q6-2 10 5 2-8 11-8"/>'+spark(26,27,.8)+spark(150,21,.65))}
 return {nav,sky,shore,foliage,rays,burst,horizon}
})()
