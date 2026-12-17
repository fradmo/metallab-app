const root=self.registration.scope,home=root+'index.html',key='metallab-'+root
const files=['app.webmanifest','icon-192.png?v=steel1','icon-512.png?v=steel1','android-192.png','android-512.png'].map(f=>root+f)
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(key)
 await cache.addAll([home,...files].map(url=>new Request(url,{cache:'no-cache'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET')return
 const url=req.url.split(/[?#]/)[0]
 const page=req.mode==='navigate'&&(url===root||url===home)
 const asset=files.find(file=>file.split('?')[0]===url)
 if(!page&&!asset)return
 event.respondWith((async()=>{
  const cache=await caches.open(key),target=page?home:asset
  const saved=await cache.match(target)
  if(saved)return saved
  const response=await fetch(req)
  if(response.ok&&!response.redirected)await cache.put(target,response.clone())
  return response
 })())
})
