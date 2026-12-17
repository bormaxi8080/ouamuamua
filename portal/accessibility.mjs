import assert from 'node:assert/strict'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import axe from 'axe-core'
import {sampleContrast} from './contrast.mjs'

const b=await chromium.launch({executablePath:process.env.CHROME})
const violations=[]
let checked=0, manual=0
const review=new Set()
const url=file=>pathToFileURL(path.resolve('..',file)).href
async function audit(p,id){
 const result=await p.evaluate(async()=>{
  const {violations,incomplete}=await window.axe.run(document,{
   runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']},
   resultTypes:['violations','incomplete']
  })
  return {issues:violations.map(v=>[v.id,v.nodes.length,v.nodes[0].target,v.nodes[0].failureSummary]),targets:incomplete.filter(v=>v.id==='color-contrast').map(v=>v.nodes[0].target[0]),manual:incomplete.map(v=>v.id+" "+v.nodes[0].target.join("/"))}
 })
 for(const issue of result.issues)violations.push([id,...issue])
 if(process.env.CONTRAST==='1'){
  for(const target of result.targets){
   const sample=await sampleContrast(p,target)
   console.log('Contrast',id,target,JSON.stringify(sample))
   if(!sample || sample.min<4.5)violations.push([id,'review text background',target,sample])
  }
 }
 manual+=result.manual.length
 for(const id of result.manual)review.add(id)
 checked++
}
try{
 for(const width of [1280,320]){
  const p=await b.newPage({viewport:{width,height:880}, reducedMotion:'reduce'})
  await p.goto(url('index.html'))
  if(width===320){
   await p.click('#lang')
   await p.click('#theme')
  }
  await p.addScriptTag({content:axe.source})
  for(const route of ['home','chapters','read/archives','read/evidence','read/physical-properties','library','paper/O06','graph/O05','claims','claim/co-revised','claim/orbit-sheet','observations/acam','observations/niri','observations/gmos','observations/hst','physics/gas','physics/ice','physics/spin','physics/orbit','compare/orbits','compare/chemistry','compare/dust','compare/profiles','compare/audit','compare/reduction','compare/retrieval','compare/calibration','compare/repeat','compare/systematics','compare/validation','compare/questions','stations','downloads','about','lab']){
   await p.evaluate(s=>location.hash=s,route)
   await p.waitForFunction(s=>document.querySelector('main').dataset.route===s,route)
   if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))violations.push([width,route,'page overflow'])
   if(route.startsWith('observations/'))await p.locator('.obs-row summary').first().click()
   if(route==='stations'){
    const table=p.locator('.scroll')
    await table.focus()
    assert.ok(await table.evaluate(el=>document.activeElement===el))
    if(width===320){
     await p.keyboard.press('ArrowRight')
     await p.waitForFunction(()=>document.querySelector('.scroll').scrollLeft>0)
    }
   }
   await audit(p,width+' #'+route)
   if(process.env.CONTRAST==='1')await p.evaluate(()=>scrollTo(0,0))
   if(route==='compare/audit'||route==='compare/reduction'||route==='compare/retrieval'||route==='compare/calibration'||route==='compare/repeat'||route==='compare/systematics'||route==='compare/validation'){
    const studies=route==='compare/validation'?['gls','lines','standards','exposures','filters','footprint','response','excitation','crossvisit','masking','precision23','ethane','dispersion','methane17','uvfield','swanfit','swanhistory','lyalpha','fors2','wavelengths','orientations','admixture','radii','scrambles','axis','fractions','strips','throughput','aperture','skyboxes','lebedev','tetra-runs','tetra-sizes','tetra-area']:route==='compare/systematics'?['shifts','seasons','transport','neighbors','sampling']:route==='compare/repeat'?['stars','pointings','edge','fluor','orders']:route==='compare/calibration'?['visits','influence','depth','scan','precision']:route==='compare/retrieval'?['ratio23','isotopes','star','hydrogen','cluster']:route==='compare/audit'?['methane','co','water','dust']:['beam','masks','grains','clock','ring']
    for(const study of studies){
     await p.selectOption('#cmp-study',study)
     if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))violations.push([width,study,'page overflow'])
     await audit(p,width+' #'+route+' '+study)
    }
   }
  }
  await p.keyboard.press('/')
  await p.waitForSelector('#query:focus')
  await audit(p,width+' search')
  await p.keyboard.press('Escape')
  for(const name of ['matrix','flyby','spin','mission','galaxy']){
   await p.goto(url('lab/'+name+(width===320?'-en':'')+'.html'))
   await p.addScriptTag({content:axe.source})
   await audit(p,width+' '+name)
  }
  await p.close()
 }
 console.log({axe:axe.version,chromium:b.version(),checked,manual,review:[...review],violations:violations.length})
 if(violations.length)console.log(JSON.stringify(violations))
 assert.equal(violations.length,0)
}finally{await b.close()}
