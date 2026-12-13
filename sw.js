const root=self.registration.scope;
const prefix='skto-play:'+root+':';
const cacheName=prefix+'v23';
const index=root+'index.html';
const files=['index.html','manifest.webmanifest','favicon.ico','icon-180.png','icon-192.png','icon-512.png','maskable.png'].map(file=>root+file);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 url.search='';url.hash='';
 const key=url.href===root?index:url.href;
 if(!files.includes(key))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  try{
   const response=await fetch(event.request,{cache:'no-cache'});
   if(response.ok){await cache.put(key,response.clone());return response}
   return (await cache.match(key))||response;
  }catch(error){return (await cache.match(key))||Response.error()}
 })());
});
