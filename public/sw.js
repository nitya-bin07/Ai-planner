// Never put authenticated API responses or planner records in the HTTP cache.
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.mode!=='navigate'||req.method!=='GET'||!['/','/planner','/vision','/notes','/habits','/wellness','/goals','/analytics','/sync'].includes(new URL(req.url).pathname))return;
  event.respondWith(fetch(req).catch(()=>new Response(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dayline</title><body style="background:#171529;color:#fff1ca;font:18px system-ui;padding:12vw"><h1>✦ dayline.</h1><p>You’re offline. Reconnect to open your planner.</p><button style="padding:12px 24px;border-radius:20px" onclick="location.reload()">Try again</button>`,{headers:{'Content-Type':'text/html; charset=utf-8'}})))
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(self.clients.openWindow('/planner'))
});
