// Exercise all parameter combinations in the local publication without a network.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'

const validation=process.argv.includes('--validation')
const counts=validation?{noise:2,gls:3,lines:18,standards:18,exposures:120,filters:18,footprint:48,response:80,excitation:6,crossvisit:90,masking:12,precision23:2,ethane:11,dispersion:4,methane17:36,uvfield:24,swanfit:40,swanhistory:11,lyalpha:39,fors2:36,wavelengths:72,orientations:72,admixture:24,radii:72,scrambles:72,axis:36,fractions:24,strips:16,throughput:4,aperture:40,skyboxes:34,lebedev:36,'tetra-runs':36,'tetra-sizes':36,'tetra-area':12}:{kernels:12,shifts:8,seasons:300,transport:9,neighbors:18,sampling:12}
const url=pathToFileURL(path.resolve('../index.html')).href+'#compare/'+(validation?'validation':'systematics')
const browser=await chromium.launch({executablePath:process.env.CHROME,headless:true})

async function sweep(study){
 const settings=[...document.querySelectorAll('#cmp-settings select')]
 let count=0
 async function visit(i){
  if(i<settings.length){
   const selector=settings[i]
   for(const option of selector.options){
    selector.value=option.value
    await visit(i+1)
   }
   return
  }
  settings.at(-1).dispatchEvent(new Event('input',{bubbles:true}))
  const panel=document.querySelector('#cmp-result')
  const data=await (await fetch(panel.querySelector('#cmp-json').href)).json()
  const selected=Object.fromEntries(settings.map(s=>[s.id.slice(4),s.value]))
  const expected={noise:18,gls:4,lines:3,standards:5,exposures:4,filters:12,footprint:8,response:4,excitation:9,crossvisit:12,masking:8,precision23:3,ethane:10,dispersion:13,methane17:6,uvfield:5,swanfit:6,swanhistory:6,lyalpha:16,fors2:8,wavelengths:5,orientations:5,admixture:5,radii:5,scrambles:11,axis:6,fractions:selected.shape==='chain'?7:5,strips:1,throughput:6,aperture:17,skyboxes:54,lebedev:7,'tetra-runs':10,'tetra-sizes':7,'tetra-area':8,kernels:4,shifts:15,seasons:selected.year==='2015'?33:41,transport:10,neighbors:10,sampling:6}
  const valid=data.study===study&&data.rows.length===expected[study]&&
   Object.entries(selected).every(([key,value])=>data.options[key]===value)&&
   !/Infinity|undefined|NaN/.test(panel.innerText)&&document.documentElement.scrollWidth<=innerWidth+1&&
   [...panel.querySelectorAll('table')].every(t=>t.querySelector('tbody tr td'))
  if(data.mode==='validation'){
   const svg=panel.querySelector('figure svg[role="img"]')
   if(!svg?.getAttribute('aria-label')||/NaN|Infinity|undefined/.test(svg.outerHTML))throw Error('Invalid plot '+study)
   for(const th of panel.querySelectorAll('tr th:first-child')){
    const words=th.innerText.trim().split(/\s+/)
    if(th.scrollWidth>th.clientWidth+1)throw Error('Clipped heading '+th.innerText)
    if(words.length===1){
     const range=document.createRange()
     range.selectNodeContents(th)
     if(range.getClientRects().length>1)throw Error('Split label '+th.innerText)
    }
   }
   if(['footprint','response','excitation'].includes(study)){
    if(data.folder!=='miri'||data.rows.some(r=>!Object.entries(selected).every(([k,v])=>
       r[({feature:'line',blank:'sky',temp:'T',lsf:'mode'})[k]||k]===v)))throw Error('Wrong selection '+study)
    if([...panel.querySelectorAll('svg')].some(t=>/NaN|Infinity|undefined/.test(t.outerHTML)))throw Error('Invalid geometry')
    if(study==='footprint'&&panel.querySelectorAll('.mrs-maps svg').length!==4)throw Error('Missing sky coverage')
   }
   if(['strips','throughput','aperture','skyboxes'].includes(study)){
    if(data.folder!=='fors'||data.rows.some(r=>Object.entries(selected).some(([k,v])=>r[k]!==v)))throw Error('FORS2 selection')
    if(study==='strips'){
     if(panel.querySelectorAll('.fors-pair svg circle').length!==4||!panel.querySelector('a[href$="'+data.rows[0].file+'"]'))throw Error('Beam pair')
    }else{
     const ticks=[...svg.querySelectorAll('text[text-anchor="end"]')].map(t=>t.getBBox()).sort((a,b)=>a.y-b.y)
     if(ticks.some((t,i)=>i&&ticks[i-1].y+ticks[i-1].height>=t.y))throw Error('FORS2 axis labels')
    }
    if(study==='aperture'&&data.rows.some((r,i)=>+r.radius!==4+2*i))throw Error('Growth grid')
    if(study==='skyboxes'){
     if(svg.querySelectorAll('circle').length!==11||data.rows.filter(r=>r.quiet==='1'&&r.valid==='1').length!==11)throw Error('Sky window selection')
     if(data.rows.filter(r=>r.valid==='0').length*4!==(panel.innerText.match(/—/g)||[]).length)throw Error('Sky invalids')
    }
   }
   const tetra=['lebedev','tetra-runs','tetra-sizes','tetra-area'].includes(study)
   if(tetra||['radii','scrambles','axis','fractions'].includes(study)){
    if(tetra&&data.rows.some(r=>r.shape!=='tetra'))throw Error('Unexpected geometry '+study)
    if(data.folder!==(tetra?'tetra':'radii')||data.rows.some(r=>Object.entries(selected).some(([k,v])=>r[k]!==v)))
     throw Error('Wrong size or rotation selection '+study)
    const region=panel.querySelector('.scroll')
    if(innerWidth===320&&region.scrollWidth>region.clientWidth&&!panel.querySelector('.dust-scroll')?.offsetHeight)
     throw Error('Hidden scroll hint '+study)
    const ticks=[...svg.querySelectorAll('text[text-anchor="end"]')].map(t=>t.getBBox()).sort((a,b)=>a.y-b.y)
    if(ticks.length<2||ticks.some((t,i)=>i&&ticks[i-1].y+ticks[i-1].height>=t.y))throw Error('Overlapping ticks '+study)
    if(tetra&&study!=='tetra-area'){
     const left=svg.querySelector('g circle').getBoundingClientRect().left
     if([...svg.querySelectorAll('text[text-anchor="end"]')].some(t=>t.getBoundingClientRect().right>=left))
      throw Error('Marker near axis label '+study)
    }
    if(study==='axis'&&data.rows.some(r=>r.shape!=='chain'))throw Error('Only chains have a symmetry axis')
    if(study==='fractions'||study==='tetra-area'){
     for(const r of data.rows){
      const ok=r.vlo!==''&&r.rlo!==''&&Math.max(+r.vlo,+r.rlo)<=Math.min(+r.vhi,+r.rhi)
      if(ok!==(r.lo!==''&&r.hi!==''))throw Error('Inconsistent intersection')
     }
    }else if(data.rows.some(r=>![r.V,r.R].every(x=>x!==''&&Number.isFinite(+x))))throw Error('Missing polarisation')
   }
   if(['fors2','wavelengths','orientations','admixture'].includes(study)){
    if(data.folder!=='bands'||data.rows.some(r=>Object.entries(selected).some(([k,v])=>r[k]!==v)))
     throw Error('Wrong dust selection '+study)
    if(study==='fors2'&&data.rows.some(r=>r.nodes!=='129'||r.radii!=='9'))throw Error('Wrong spectrum')
    if(study==='wavelengths'&&data.rows.some((r,j)=>+r.nodes!==1+8*2**j))throw Error('Wrong grid')
    if(study==='admixture'&&data.rows.some(r=>r.lo!==''&&(+r.lo<0||+r.hi>1||+r.lo>+r.hi)))throw Error('Invalid interval')
   }
   if(['uvfield','swanfit','swanhistory','lyalpha'].includes(study)){
    if(data.folder!=='swan')throw Error('Wrong SWAN directory')
    for(const r of data.rows){
     if(study==='uvfield'&&(r.side!==selected.sensor||!r.date.startsWith(selected.epoch)||r.band!==selected.band||r.star!==selected.field||+r.rays<20))throw Error('Wrong field')
     if(study==='swanfit'&&(r.width!==selected.sigma||r.star!==selected.field||r.correction!==selected.pixels||r.model!==selected.band))throw Error('Wrong profile')
     if(study==='swanhistory'&&r.method+'/'+r.width!==selected.trial)throw Error('Wrong time series')
     if(study==='lyalpha'&&(r.method+'/'+r.width!==selected.scale||r.source!==selected.sun||Math.abs(r.Q28-r.original*r.factor)>1e-7))throw Error('Wrong water scenario')
    }
   }
   if(['ethane','dispersion','methane17'].includes(study)){
    if(data.folder!=='methane')throw Error('Wrong source for '+study)
    if(study==='ethane'&&data.rows.some((r,i)=>+r.i!==+selected.block+i||r.gas!=='CH3D'||Math.abs(+r.notebook-r.flux-r.ethane)>1e-7))throw Error('Ethane replay')
    if(study==='dispersion'&&data.rows.some(r=>r.mode!==selected.profile||!(+r.v2>0)))throw Error('Missing pair')
    if(study==='methane17'&&data.rows.some(r=>r.mode!==selected.input||r.mask!==selected.mask||r.degree!==selected.degree))throw Error('Methane settings')
   }
   if(['crossvisit','masking','precision23'].includes(study)){
    if(data.folder!=='transfer')throw Error('Source directory '+study)
    if(study!=='precision23'&&data.rows.some(r=>r.model!==selected.model))throw Error('Covariance choice')
    if(study==='crossvisit'&&data.rows.some(r=>r.visit!==selected.target||r.part!==selected.part))throw Error('Test visit')
    if(study!=='precision23'&&new Set(data.rows.map(r=>r.mask)).size!==2)throw Error('Missing cut')
   }
   if(study==='lines'){
    const hidden=data.rows.filter(r=>r.flag==='1').length
    if(svg.querySelectorAll('rect').length!==3-hidden)throw Error('Unconstrained shifts plotted')
   }
  }
  if(study==='seasons'&&[...panel.querySelectorAll('td')].some(cell=>cell.innerText==='-0'))throw Error('Rounded to negative zero')
  if(!valid)throw Error(study+' '+JSON.stringify(selected)+' rows='+data.rows.length)
  count++
 }
 await visit(0)
 return count
}

try{
 for(const [width,locale] of [[320,'ru'],[1280,'en']]){
  const page=await browser.newPage({viewport:{width,height:860},reducedMotion:'reduce',locale})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(url)
  await page.waitForSelector('#cmp-study')
  if(await page.locator('html').getAttribute('lang')!==locale)await page.click('#lang')
  assert.equal(await page.locator('html').getAttribute('lang'),locale)
  const visited={}
  for(const study of Object.keys(counts)){
   await page.selectOption('#cmp-study',study)
   visited[study]=await page.evaluate(sweep,study)
   await page.reload()
   await page.waitForSelector('#cmp-study')
   assert.equal(await page.inputValue('#cmp-study'),study)
  }
  assert.deepEqual(errors,[])
  assert.deepEqual(visited,counts)
  console.log(locale,width,Object.values(visited).reduce((a,x)=>a+x,0),'combinations,',Object.keys(visited).length,'reloads')
  await page.close()
 }
}finally{
 await browser.close()
}
