const CACHE='mimo-world-v13';const ASSETS=['./study.js?v=13','./models/gift.webp','./models/coins.webp','./models/podium.webp','./foco.html', './club.css?v=13', './club.js?v=13', './models/reef.webp', './models/3.webp', './models/1.webp', './models/2.webp', './models/4.webp', './models/0.webp', './models/5.webp', './models/nunito.woff2', './models/plus-jakarta-sans.woff2','./studio.js?v=13','./studio.css?v=11','./','./index.html','./mimo-worldscapes.js?v=10.2','./mimo-optics.js?v=10.2','./mimo-atmosphere.js?v=10.2','./mimo-menus.js?v=10.2','./mimo-atmosphere.css?v=10.2','./icon.svg','./icon-180.png','./icon-192.png','./icon-512.png','./favicon.ico','./manifest.webmanifest','./icon-180.png?v=6','./icon-192.png?v=6','./icon-512.png?v=6','./favicon.ico?v=6'];self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mimo-world-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;if(e.request.mode==='navigate'){
 const key=u.pathname.endsWith('/foco.html')?'./foco.html':'./index.html';
 e.respondWith(fetch(e.request).then(r=>{
  if(r.ok&&r.headers.get('Content-Type')?.includes('text/html')){
   const copy=r.clone();caches.open(CACHE).then(c=>c.put(key,copy)).catch(()=>{})
  }
  return r
 }).catch(()=>caches.match(key).then(r=>r||Response.error())));return
}e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
