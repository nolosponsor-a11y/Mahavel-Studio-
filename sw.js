const CACHE='mahavel-studio-v0.5.6-viewport';
const CORE=['./','./index.html','./demarrage.html','./style-v056.css','./style-v055.css','./style-v050.css','./style.css','./js/app-v056.js','./js/app-v055.js','./js/app-v054.js','./js/app-v053.js','./js/app-v052.js','./js/app-v051.js','./js/app-v050.js','./js/app.js','./js/config.js','./js/service.js','./js/icons.js','./js/calls.js','./manifest.webmanifest','./assets/icon.svg'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(CORE.map(path=>new Request(path,{cache:'reload'})))} )()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('mahavel-studio-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);if(e.request.method!=='GET'||url.origin!==self.location.origin||url.pathname.includes('/auth/'))return;
 e.respondWith((async()=>{const cache=await caches.open(CACHE);try{const response=await fetch(e.request,{cache:'no-store'});if(response.ok)await cache.put(e.request,response.clone());return response;}catch{const saved=await cache.match(e.request);if(saved)return saved;if(e.request.mode==='navigate')return await cache.match('./index.html')||Response.error();return Response.error();}})());
});
