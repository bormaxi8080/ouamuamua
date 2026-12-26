// Limit this service worker to this repository, including when the origin hosts other projects.
const base = new URL('./',self.location)
const family = 'ouamuamua-atlas:'+base.pathname+':'
const bucket = family+version+'-nav1'
const urls = new Set(assets.map(path=>new URL(path,base).href))

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(bucket)
    const paths=[...urls]
    for(let i=0;i<paths.length;i+=6){
      const batch=paths.slice(i,i+6).map(url=>new Request(url,{cache:'reload'}))
      await cache.addAll(batch)
    }
    // Keep the open document intact. The next navigation can use the complete new cache.
    await self.skipWaiting()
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
  if(event.request.method!=='GET')return
  const url=new URL(event.request.url)
  if(url.origin!==base.origin || !url.pathname.startsWith(base.pathname))return
  url.hash='';url.search=''
  if(url.pathname===base.pathname)url.pathname+='index.html'
  if(!urls.has(url.href))return
  event.respondWith((async()=>{
    const cache=await caches.open(bucket)
    const response=await cache.match(url.href)
    if(!response)return fetch(event.request)
    const range=event.request.headers.get('Range')
    if(!range)return response
    // A single byte range allows the built-in viewer to seek through a cached PDF.
    const parts=/^bytes=(\d*)-(\d*)$/.exec(range)
    if(!parts||(!parts[1]&&!parts[2]))return response
    const body=await response.blob()
    const size=body.size
    const start=parts[1]?Number(parts[1]):Math.max(0,size-Number(parts[2]))
    const end=parts[1]&&parts[2]?Math.min(Number(parts[2]),size-1):size-1
    if(start>end||start>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}})
    return new Response(body.slice(start,end+1),{status:206,headers:{
      'Content-Type':body.type,'Accept-Ranges':'bytes','Content-Length':String(end-start+1),
      'Content-Range':`bytes ${start}-${end}/${size}`
    }})
  })())
})
