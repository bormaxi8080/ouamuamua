import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'

const mime={html:'text/html',js:'text/javascript',css:'text/css',webmanifest:'application/manifest+json',svg:'image/svg+xml',
  jpg:'image/jpeg',png:'image/png',pdf:'application/pdf',epub:'application/epub+zip'}
const root=path.resolve('..')
const server=http.createServer((req,res)=>{
  const pathname=new URL(req.url,'http://localhost').pathname
  if(pathname==='/ouamuamua/previous.js'){
    // Simulate a returning visitor whose older worker serves a cached home page.
    res.setHeader('Content-Type','text/javascript')
    res.end(`self.onactivate=e=>e.waitUntil(self.clients.claim())
      self.onfetch=e=>{if(e.request.mode==='navigate')e.respondWith(new Response('Previous edition'))}`)
    return
  }
  const file=path.resolve(root,pathname.slice('/ouamuamua/'.length)||'index.html')
  if(!pathname.startsWith('/ouamuamua/')||!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){
    res.writeHead(404);res.end();return
  }
  res.setHeader('Content-Type',mime[file.split('.').at(-1)]||'application/octet-stream')
  fs.createReadStream(file).pipe(res)
})
server.listen(0,'127.0.0.1')
await new Promise(r=>server.once('listening',r))
const b=await chromium.launch({executablePath:process.env.CHROME})
try{
 const context=await b.newContext()
 const p=await context.newPage()
 p.setDefaultTimeout(15000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const base='http://127.0.0.1:'+server.address().port+'/ouamuamua/'
 const fresh=await b.newPage()
 await fresh.goto(base)
 await fresh.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/sw.js'))
 await fresh.close()
 const previous=await context.newPage()
 await previous.goto(base+'web/cup.svg')
 await previous.evaluate(()=>navigator.serviceWorker.register('../previous.js'))
 await previous.waitForFunction(()=>navigator.serviceWorker.controller)
 await p.goto(base)
 assert.match(await p.innerText('body'),/Previous edition/)
 await p.evaluate(()=>navigator.serviceWorker.register('./sw.js'))
 await p.waitForFunction(()=>navigator.serviceWorker.controller?.scriptURL.endsWith('/sw.js'))
 await previous.close()
 assert.ok(await p.evaluate(async()=> (await navigator.serviceWorker.ready).scope.endsWith('/ouamuamua/')))
 await p.context().setOffline(true)
 await p.reload({waitUntil:'load'})
 await p.waitForSelector('#search')
 assert.equal(await p.locator('header .coffee').getAttribute('href'),'https://buymeacoffee.com/osintech')
 await p.click('.hero .secondary')
 await p.waitForSelector('article h1')
 await p.goto(base+'index.html#read/evidence')
 await p.waitForSelector('main[data-route="read/evidence"]')
 const evidence=await p.evaluate(async()=>Promise.all([...document.querySelectorAll('article a[href$=".csv"]')].map(async a=>(await fetch(a.href)).ok)))
 assert.ok(evidence.length>=6 && evidence.every(Boolean))
 await p.goto(base+'index.html#observations/gmos')
 await p.waitForSelector('#tail-frame')
 await p.selectOption('#tail-frame','0070')
 assert.equal(await p.locator('#tail-map tbody tr').count(),8)
 assert.equal(await p.evaluate(async()=> (await fetch('data/observations/tails.csv')).ok),true)
 await p.goto(base+'index.html#claim/residual-sheet')
 await p.waitForSelector('[data-claim="residual-sheet"] details[open]')
 for(const file of ['data/astrometry/residuals.csv','research/claims.json','scripts/claims.py','research/fulltext.csv']){
  assert.ok(await p.evaluate(async file=>(await fetch(file)).ok,file),file)
 }
 for(const page of ['gas','ice','spin','orbit']){
  await p.goto(base+'index.html#physics/'+page)
  await p.waitForSelector('#phys-result a[download="'+page+'.json"]')
  const ok=await p.evaluate(async()=>Promise.all([...document.querySelectorAll('.phys-links a[download]')].map(async a=>(await fetch(a.href)).ok)))
  assert.ok(ok.length>=2 && ok.every(Boolean))
 }
 for(const mode of ['orbits','chemistry','dust','profiles','audit','reduction','retrieval']){
  await p.goto(base+'index.html#compare/'+mode)
  await p.waitForSelector('#cmp-json')
  assert.ok(await p.evaluate(async()=> (await (await fetch(document.querySelector('#cmp-json').href)).json()).version))
 }
 for(const study of ['temperature','ratio23','isotopes','star','hydrogen','cluster']){
  await p.selectOption('#cmp-study',study)
  const links=await p.locator('#cmp-result a[download]').evaluateAll(items=>Promise.all(items.map(async a=>(await fetch(a.href)).ok)))
  assert.ok(links.length>=3&&links.every(Boolean),study)
 }
 for(const [view,first,studies] of [
  ['calibration','block',['blocks','visits','influence','depth','scan','precision']],
  ['repeat','solar',['timing','stars','pointings','edge','fluor','orders']],
  ['validation','sample',['noise','gls','lines','standards','exposures','filters','footprint','response','excitation','crossvisit','masking','precision23','ethane','dispersion','methane17','uvfield','swanfit','swanhistory','lyalpha','fors2','wavelengths','orientations','admixture','radii','scrambles','axis','fractions','strips','throughput','aperture','skyboxes','lebedev','tetra-runs','tetra-sizes','tetra-area']],
  ['systematics','kernel',['kernels','shifts','seasons','transport','neighbors','sampling']]
 ]){
  await p.goto(base+'index.html#compare/'+view)
  await p.waitForSelector('#cmp-'+first)
  for(const study of studies){
   await p.selectOption('#cmp-study',study)
   const links=await p.locator('#cmp-result a[download]').evaluateAll(items=>Promise.all(items.map(async a=>{
    const res=await fetch(a.href)
    if(!res.ok)return false
    return a.id==='cmp-json'?(await res.json()).study===document.querySelector('#cmp-study').value:(await res.text()).split('\n').length>2
   })))
   assert.ok(links.length>=2&&links.every(Boolean),study)
  }
 }
 await p.goto(base+'index.html#compare/validation/exposures')
 await p.waitForSelector('#cmp-feature')
 assert.equal(await p.inputValue('#cmp-study'),'exposures')
 await p.goto(base+'index.html#compare/systematics/transport')
 await p.waitForSelector('#cmp-birth')
 assert.equal(await p.inputValue('#cmp-study'),'transport')
 for(const name of ['ring','cube_centers','pixels','fields','clocks','dark','detector','weights','channels','signal','maps','soho','transfer','recovery','mixtures']){
  assert.ok(await p.evaluate(async name=>(await fetch('data/reduction/'+name+'.csv')).ok,name))
 }
 for(const name of ['co','annulus','carbon','log','products','water','miri','methane','zenodo','alma','reflection','emission']){
  assert.ok(await p.evaluate(async name=>(await fetch('data/audit/'+name+'.csv')).ok,name))
 }
 for(const name of ['orbits','atlas','miri','dust','phase','polarimetry','observations']){
  assert.ok(await p.evaluate(async name=>(await fetch('data/comparison/'+name+'.csv')).ok,name))
 }
 await p.goto(base+'index.html#lab/spin')
 await p.frameLocator('iframe').locator('#advanced').check()
 await p.goto(base+'index.html#about')
 await p.waitForSelector('main a[href="web/dependencies.json"]')
 const inventory=await p.evaluate(async()=> (await fetch('web/dependencies.json')).json())
 assert.deepEqual(inventory,JSON.parse(fs.readFileSync('../web/dependencies.json','utf8')))
 await p.goto(base+'index.html#downloads')
 await p.waitForSelector('a[href$=".epub"]')
 await p.locator('.support .coffee img').evaluate(img=>img.decode())
 assert.equal(await p.locator('footer .coffee').getAttribute('href'),'https://buymeacoffee.com/osintech')
 const sizes=await p.evaluate(async()=>Promise.all([...document.querySelectorAll('a[href$=".epub"],a[href$=".pdf"]')].map(async a=>(await (await fetch(a.href)).blob()).size)))
 assert.equal(sizes.length,4)
 assert.ok(sizes.every(size=>size>100000))
 const partial=await p.evaluate(async()=>{
  const url=document.querySelector('a[href$=".pdf"]').href
  const read=range=>fetch(url,{headers:{Range:'bytes='+range}})
  const prefix=await read('0-4'),suffix=await read('-6'),past=await read('99999999-')
  return [prefix.status,await prefix.text(),suffix.status,(await suffix.text()).trim(),past.status]
 })
 assert.deepEqual(partial,[206,'%PDF-',206,'%%EOF',416])
 assert.deepEqual(errors,[])
 console.log('Offline upgrade with another tab open, reload, deep link, experiment and downloads verified under /ouamuamua/')
}finally{await b.close();server.close()}
