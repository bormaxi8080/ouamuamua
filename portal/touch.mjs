// Optional browser-engine regression check. This does not exercise a screen reader.
import {chromium,webkit,devices} from 'playwright-core'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {pathToFileURL} from 'node:url'
import path from 'node:path'

const local=file=>pathToFileURL(path.resolve(file)).href
const root=mkdtempSync(path.join(tmpdir(),'oumuamua-epub-'))
try{
 for(const lang of ['ru','en']){
  execFileSync('python3',['-m','zipfile','-e','../output/pdf/oumuamua-'+lang+'.epub',path.join(root,lang)])
 }
 for(const [engine,profile,lang] of [[webkit,'iPhone 13','ru'],[chromium,'Pixel 5','en']]){
  const browser=await engine.launch({headless:true,executablePath:engine===chromium?process.env.CHROME:undefined})
  try{
   const p=await browser.newPage({...devices[profile],locale:lang,reducedMotion:'reduce'})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(8000)
   const base=local('../index.html')
   await p.goto(base+'#compare/retrieval')
   const cell=(x,y)=>p.locator('.cmp-water rect[data-x="'+x+'"][data-y="'+y+'"]')
   await cell(3,-2).tap()
   assert.match(await p.innerText('#cmp-pixel'),/x = 3, y = -2/)
   await cell(-4,5).tap()
   assert.match(await p.innerText('#cmp-pixel'),/x = -4, y = 5/)
   for(const [view,first,studies] of [
    ['calibration','block',['blocks','visits','influence','depth','scan','precision']],
    ['validation','sample',['noise','gls','lines','standards','exposures','filters','footprint','response','excitation','crossvisit','masking','precision23','ethane','dispersion','methane17','uvfield','swanfit','swanhistory','lyalpha','fors2','wavelengths','orientations','admixture','radii','scrambles','axis','fractions','strips','throughput','aperture','skyboxes','lebedev','tetra-runs','tetra-sizes','tetra-area']],
    ['systematics','kernel',['kernels','shifts','seasons','transport','neighbors','sampling']],
    ['repeat','solar',['timing','stars','pointings','edge','fluor','orders']]
   ]){
    await p.locator('main a[href="#compare/'+view+'"]').first().tap()
    await p.waitForSelector('#cmp-'+first)
    for(const mode of studies){
     await p.selectOption('#cmp-study',mode)
     assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),mode)
     for(const table of await p.locator('#cmp-result .scroll').all()){
      assert.ok(await table.evaluate(el=>{
       el.scrollLeft=el.scrollWidth
       const rect=el.getBoundingClientRect()
       const last=el.querySelector('tr:last-child td:last-child').getBoundingClientRect()
       const first=el.querySelector('tbody th[scope="row"]')
       if(first&&Math.abs(first.getBoundingClientRect().left-rect.left)>4)return false
       return Math.abs(last.right-rect.right)<4 || el.scrollWidth<=el.clientWidth
      }),mode)
     }
    }
   }
   assert.deepEqual(errors,[])
   // Load the actual EPUB markup, styles and images, independently of the web edition.
   const reader=await browser.newPage({viewport:{width:devices[profile].viewport.width,height:800}})
   for(const edition of ['ru','en']){
    await reader.goto(local(path.join(root,edition,'OPS/book.xhtml')))
    const state=await reader.evaluate(()=>({
     sections:document.querySelectorAll('section').length,
     missing:[...document.images].filter(img=>!img.naturalWidth||!img.alt).map(img=>img.alt),
     wide:[...document.images].filter(img=>img.getBoundingClientRect().right>innerWidth+1).length,
     links:['calibration','repeat','systematics','validation'].map(view=>document.querySelectorAll('a[href*="#compare/'+view+'"]').length)
    }))
    assert.equal(state.sections,37)
    assert.deepEqual(state.missing,[])
    assert.equal(state.wide,0)
    assert.ok(state.links.every(n=>n>=3))
   }
   console.log(engine.name(),profile,'touch map, fifty-three experiments, RU and EN EPUB markup OK')
  }finally{await browser.close()}
 }
}finally{rmSync(root,{recursive:true,force:true})}
