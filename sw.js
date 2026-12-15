const version="2.0.0-beta.2";
const assets=["index.html","explorer.html","manifest.webmanifest","data/fit/sensitivity.csv","research/sources.csv","research/citations.dot","research/library.csl.json","research/library.ris","research/library.bib","data/mission/transfers.csv","data/mission/assists.csv","data/orbital/distances.csv","web/app.js","web/collection.js","web/data.js","web/icon-192.png","web/icon-512.png","web/orbit.svg","web/portal.css","web/portal.js","web/style.css","img/eso1737a.jpg","img/eso1737b.jpg","img/heic1918a.jpg","img/heic2509a.jpg","lab/assists.js","lab/flyby-en.html","lab/flyby-en.js","lab/flyby.html","lab/flyby.js","lab/galaxy-en.html","lab/galaxy-en.js","lab/galaxy.html","lab/galaxy.js","lab/lab.css","lab/matrix-en.html","lab/matrix-en.js","lab/matrix.html","lab/matrix.js","lab/mission-en.html","lab/mission-en.js","lab/mission.html","lab/mission.js","lab/paths.js","lab/photometry.js","lab/revision.js","lab/spin-en.html","lab/spin-en.js","lab/spin.html","lab/spin.js","lab/stellar.js","lab/transfers.js","figures/distance.svg","figures/orbit.svg","figures/photometry.svg","figures/residuals.svg","docs/plots/encounters.svg","docs/plots/fit.svg","docs/plots/gmos.svg","output/pdf/oumuamua-en.epub","output/pdf/oumuamua-en.pdf","output/pdf/oumuamua-ru.epub","output/pdf/oumuamua-ru.pdf"];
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
