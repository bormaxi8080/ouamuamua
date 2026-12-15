// Limit this service worker to this repository, including when the origin hosts other projects.
const base = new URL('./',self.location)
const family = 'ouamuamua-atlas:'+base.pathname+':'
const bucket = family+version
const urls = new Set(assets.map(path=>new URL(path,base).href))

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(bucket)
    const paths=[...urls]
    for(let i=0;i<paths.length;i+=6){
      const batch=paths.slice(i,i+6).map(url=>new Request(url,{cache:'reload'}))
      await cache.addAll(batch)
    }
  })())
})
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    const old=(await caches.keys()).filter(k=>k.startsWith(family)&&k!==bucket)
    await Promise.all(old.map(k=>caches.delete(k)))
    await self.clients.claim()
  })())
})
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||event.request.headers.has('Range'))return
  const url=new URL(event.request.url)
  if(url.origin!==base.origin || !url.pathname.startsWith(base.pathname))return
  url.hash='';url.search=''
  if(url.pathname===base.pathname)url.pathname+='index.html'
  if(!urls.has(url.href))return
  event.respondWith((async()=>{
    const cache=await caches.open(bucket)
    return (await cache.match(url.href))||fetch(event.request)
  })())
})
