const cacheName='pg-fallback-070',fallback=new URL('offline.html',self.registration.scope).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const res=await fetch(fallback,{cache:'reload'});
 if(!res.ok||!res.headers.get('content-type')?.includes('text/html'))throw Error('Tela de conexão indisponível');
 await (await caches.open(cacheName)).put(fallback,res);await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
 const req=e.request,u=new URL(req.url);
 if(req.mode!=='navigate'||req.method!=='GET'||u.origin!==location.origin||req.destination==='iframe')return;
 e.respondWith((async()=>{
 let reason='network',response;
 try{
  response=await fetch(req,{signal:AbortSignal.timeout(13000)});
  if(response.status<500&&response.status!==408&&response.status!==429)return response;
  reason='server'
 }catch{}
 const saved=await (await caches.open(cacheName)).match(fallback);
 return saved?new Response((await saved.text()).replace('PG_OFFLINE_KIND',reason),{status:503,headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}}):response||new Response('PIXEL GAMES · Confira a conexão.',{status:503})
 })())
});
