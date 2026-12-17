const root=self.registration.scope,key='metallab-'+root,home=root+'index.html'
const assets=['app.webmanifest','icon-192.png','icon-512.png'].map(x=>root+x)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(key)
 await c.addAll([home,...assets].map(x=>new Request(x,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const req=e.request
 if(req.method!=='GET')return
 const url=req.url.split(/[?#]/)[0],nav=req.mode==='navigate'&&(url===root||url===home)
 if(!nav&&!assets.includes(url))return
 e.respondWith((async()=>{
  const c=await caches.open(key),target=nav?home:url
  try{
   const res=await fetch(req,{cache:'no-cache'})
   if(res.ok&&!res.redirected)await c.put(target,res.clone())
   return res
  }catch(err){return await c.match(target)||Response.error()}
 })())
})

