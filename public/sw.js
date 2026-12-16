// Only public, credential-free documents and their versioned assets belong here.
// Planner data is stored separately by PlannerProvider, scoped to the account.
const routes = ['/', '/planner', '/habits', '/wellness', '/notes', '/goals', '/analytics', '/vision', '/sync', '/today', '/login', '/onboarding', '/welcome', '/journal','/wrapped','/wheel'];
const extras = ['/manifest.webmanifest', '/icons/192', '/icons/512', '/icons/180'];
const prefix = 'dayline-shell-v1-';
const cacheName = prefix + (new URL(self.location.href).searchParams.get('build') || 'local');

async function installShell() {
  const assets = new Set(extras);
  const cache = await caches.open(cacheName);
  async function store(path, document) {
    const response = await fetch(path, {credentials:'omit', cache:'no-store', redirect:'error'});
    const type = response.headers.get('content-type') || '';
    if (!response.ok || (document ? !type.includes('text/html') : type.includes('text/html'))) {
      throw new Error('Dayline resource unavailable');
    }
    if (document) {
      const html = await response.clone().text();
      if (!html.includes('dayline.') || !html.includes('/_next/static/')) throw new Error('Unexpected page');
      for (const match of html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+)"/g)) {
        assets.add(match[1].replaceAll('&amp;', '&'));
      }
    }
    await cache.put(path, response);
  }
  await Promise.all(routes.map(path=>store(path,true)));
  await Promise.all([...assets].map(path=>store(path,false)));
  await self.skipWaiting();
}
self.addEventListener('install', event=>event.waitUntil(installShell()));
self.addEventListener('activate', event=>event.waitUntil((async()=>{
  await self.clients.claim();
  for (const name of await caches.keys()) {
    if (name.startsWith(prefix) && name!==cacheName) await caches.delete(name);
  }
})()));

async function cached(path) {
  const cache = await caches.open(cacheName);
  return cache.match(path,{ignoreVary:true});
}
async function navigate(req,path) {
  try {
    const response=await fetch(req);
    if (response.status<500) return response;
    return await cached(path) || response;
  } catch {
    return await cached(path) || new Response('Reconnect to download Dayline again.',{status:503});
  }
}
self.addEventListener('fetch',event=>{
  const req=event.request;
  const url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin)return;
  if(req.mode==='navigate' && routes.includes(url.pathname)){
    event.respondWith(navigate(req,url.pathname));
  } else if(url.pathname.startsWith('/_next/static/') || extras.includes(url.pathname)){
    event.respondWith(cached(req.url).then(hit=>hit||fetch(req),()=>fetch(req)));
  }
});
self.addEventListener('message',event=>{
  if(event.data!=='dayline-check'||!event.ports[0])return;
  event.waitUntil((async()=>{
    const checks=await Promise.all(routes.map(path=>cached(path)));
    event.ports[0].postMessage(checks.every(Boolean));
  })());
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/planner'))
});
