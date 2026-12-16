// Network-only: never cache games, login, API responses or outdated builds.
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method==='GET'&&e.request.mode==='navigate'&&new URL(e.request.url).origin===self.location.origin)e.respondWith(fetch(e.request).catch(()=>new Response('PIXEL GAMES: conecte-se à internet e recarregue.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}})));});
