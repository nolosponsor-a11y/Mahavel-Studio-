const CACHE='mahavel-studio-v0.6.0-personal-calendar';
const CORE=['./index.html','./style-v060.css','./js/app-v060.js','./js/config.js','./js/service.js','./js/icons.js','./js/calls.js','./manifest.webmanifest','./assets/icon.svg'];
self.addEventListener('install',e=>e.waitUntil((async()=>{const cache=await caches.open(CACHE);await cache.addAll(CORE.map(path=>new Request(path,{cache:'reload'})));})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('mahavel-studio-')&&key!==CACHE)await caches.delete(key);await self.clients.claim()})()));
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',e=>{const url=new URL(e.request.url);if(e.request.method!=='GET'||url.origin!==self.location.origin||url.pathname.includes('/auth/'))return;e.respondWith((async()=>{const cache=await caches.open(CACHE);try{const r=await fetch(e.request,{cache:'no-store'});if(r.ok)await cache.put(e.request,r.clone());return r;}catch{const saved=await cache.match(e.request);if(saved)return saved;if(e.request.mode==='navigate')return await cache.match('./index.html')||Response.error();return Response.error();}})());});

self.addEventListener('message',e=>{if(e.data?.type==='STUDIO_PUSH_READY')e.ports[0]?.postMessage({pushReady:true,version:'0.6.0'});});
self.addEventListener('push',e=>{
 let data={};try{data=e.data?.json()||{}}catch{}
 const page=['chat','tasks','files','settings'].includes(data.page)?data.page:'chat';
 const title=typeof data.title==='string'?data.title.slice(0,100):'MAHAVEL Studio';
 const body=typeof data.body==='string'?data.body.slice(0,200):'Nouvelle activité dans votre espace.';
 e.waitUntil(self.registration.showNotification(title,{body,icon:new URL('./assets/icon.svg',self.registration.scope).href,tag:typeof data.tag==='string'?data.tag.slice(0,150):'studio-activity',data:{page}}));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();const page=['chat','tasks','files','settings'].includes(e.notification.data?.page)?e.notification.data.page:'chat';
 const target=new URL('./',self.registration.scope);target.searchParams.set('open',page);
 e.waitUntil((async()=>{
  const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  const client=windows.find(c=>c.url.startsWith(self.registration.scope));
  if(client){try{await client.focus();client.postMessage({type:'STUDIO_OPEN_PAGE',page});return;}catch{}}
  await self.clients.openWindow(target.href);
 })());
});
