const cacheName='aura-reading-1'
const assets=['/offline.html','/dm-400.woff','/dm-700.woff','/jacket-s.webp','/reader-icon.svg']
self.addEventListener('install',event=>event.waitUntil(caches.open(cacheName).then(c=>c.addAll(assets))))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const r=event.request,url=new URL(r.url)
 if(r.method!=='GET'||url.origin!==self.location.origin||url.search||r.headers.has('authorization'))return
 if(r.mode==='navigate'&&/^\/(index|club|catalogue|product|characters|explore|community|unboxing|policies|track)?(\.html)?$/.test(url.pathname)){
  event.respondWith(fetch(r).catch(()=>caches.match('/offline.html')))
 }else if(assets.includes(url.pathname)||/^\/read[1-4]\.webp$/.test(url.pathname)){
  event.respondWith(caches.open(cacheName).then(async cache=>{
   const saved=await cache.match(r)
   if(saved)return saved
   const res=await fetch(r)
   if(res.ok&&res.status===200)await cache.put(r,res.clone()).catch(()=>{})
   return res
  }))
 }
})
