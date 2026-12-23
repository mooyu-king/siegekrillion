const cache='siege-3ef60c925bca47',urls=["/404.html","/about/","/app.mjs","/bank.mjs","/contact/","/img/siegekrillion-base.webp","/img/siegekrillion-bolt.webp","/img/siegekrillion-clutch.webp","/img/siegekrillion-crystal.webp","/img/siegekrillion-icon-180.png","/img/siegekrillion-icon-192.png","/img/siegekrillion-icon-32.png","/img/siegekrillion-icon-512.png","/img/siegekrillion-lock.webp","/img/siegekrillion-outpost.webp","/img/siegekrillion-radio.webp","/img/siegekrillion-rank.webp","/img/siegekrillion-rare.webp","/img/siegekrillion-social.webp","/img/siegekrillion-squad.webp","/img/siegekrillion-symbol-0.webp","/img/siegekrillion-symbol-1.webp","/img/siegekrillion-symbol-2.webp","/img/siegekrillion-symbol-3.webp","/img/siegekrillion-symbol-4.webp","/img/siegekrillion-symbol-5.webp","/img/siegekrillion-symbol-6.webp","/img/siegekrillion-symbol-7.webp","/img/siegekrillion-team.webp","/img/siegekrillion-terms.webp","/img/siegekrillion-watch.webp","/img/siegekrillion-wordmark.webp","/","/kpop-krillion/","/manifest.webmanifest","/pool.mjs","/privacy-policy/","/rules.mjs","/scout.mjs","/site.css","/terms/","/ui.mjs","/winter/player.css","/winter/player.js","/winter/siegekrillion-kpop-krillion-1.webp","/winter/siegekrillion-kpop-krillion-2.webp","/winter/siegekrillion-kpop-krillion-3.webp","/winter/siegekrillion-kpop-krillion-4.webp","/winter/siegekrillion-kpop-krillion-cover.webp","/winter/siegekrillion-kpop-krillion-icon.png"]
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const store=await caches.open(cache)
 for(let i=0;i<urls.length;i+=12)await store.addAll(urls.slice(i,i+12))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('siege-')&&key!==cache)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==location.origin||e.request.method!=='GET')return
 if(/^\/img\/siegekrillion-q\d+\.webp$/.test(u.pathname)){
   e.respondWith((async()=>{
    const c=await caches.open(cache)
    const saved=await c.match(u.pathname)
    if(saved)return saved
    const r=await fetch(e.request)
    if(r.ok)await c.put(u.pathname,r.clone()).catch(()=>{})
    return r
   })())
   return
 }
 if(!urls.includes(u.pathname))return
 e.respondWith(caches.open(cache).then(c=>c.match(u.pathname)).then(r=>r||fetch(e.request)))
})