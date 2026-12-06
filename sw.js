// حصون المتشابهات: يعمل بلا إنترنت بعد أول فتح.
// الشبكة أولًا (فتصل التحديثات فورًا)، وعند انقطاعها أو بطئها (٤ ثوانٍ) تُعرض النسخة المحفوظة.
const CACHE='hosoun-v1';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())); });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); });
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET'||new URL(r.url).origin!==location.origin) return;
  const cached=()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match('./index.html'));
  const net=fetch(r).then(res=>{ if(res&&res.ok){ const cp=res.clone(); caches.open(CACHE).then(c=>c.put(r,cp)); } return res; });
  const slow=new Promise(ok=>setTimeout(ok,4000)).then(()=>cached()).then(x=>x||net);
  e.respondWith(Promise.race([net.catch(()=>cached()),slow]));
});
