import fs from 'node:fs'
import path from 'node:path'
import { marked } from 'marked'
import { build } from 'esbuild'
import { inventory } from './dependencies.mjs'
import { supportLink } from './src/support.js'

const read = file => fs.readFileSync('../'+file,'utf8')
const write = (file,s) => fs.writeFileSync('../'+file,s)
const root = 'https://github.com/bormaxi8080/ouamuamua/blob/main/'
const articles = {}
const groups = {
  observe: 'discovery orbit physical-properties archives gmos acceleration',
  theory: 'hypotheses matrix technosignatures origins refit robustness',
  objects: 'comparison borisov atlas meteors',
  labs: 'flyby spin backtrack mission',
  reference: 'evidence glossary media'
}
const filenames = new Map()
for (const [section,list] of Object.entries(groups)) {
  for(const id of list.split(' ')) filenames.set(id,section)
}
for(let i=1;i<=12;i++) filenames.set('models/'+String(i).padStart(2,'0'),'models')

function rewrite(href,src) {
  const site = 'https://bormaxi8080.github.io/ouamuamua/'
  if (href.startsWith(site) && /^#(claims|claim\/[a-z0-9-]+|compare(?:\/(?:orbits|chemistry|dust|profiles|questions|audit|reduction|retrieval|calibration|repeat|validation(?:\/(?:noise|gls|lines|standards|exposures|filters|footprint|response|excitation|crossvisit|masking|precision23|ethane|dispersion|methane17|uvfield|swanfit|swanhistory|lyalpha|fors2|wavelengths|orientations|admixture|radii|scrambles|axis|fractions|strips|throughput|aperture|skyboxes|lebedev|tetra-runs|tetra-sizes|tetra-area))?|systematics(?:\/(?:kernels|shifts|seasons|transport|neighbors|sampling))?))?|physics(?:\/(?:gas|ice|spin|orbit))?|observations(?:\/(?:hst|niri|acam|gmos))?)$/.test(href.slice(site.length))) return href.slice(site.length)
  if (href.startsWith("https://") || href.startsWith("#")) return href
  if (/^[a-z]+:/i.test(href)) throw new Error('Unexpected protocol in '+src)
  const [file,fragment] = href.split('#')
  const target = path.posix.normalize(path.posix.join(path.posix.dirname(src), file))
  if(target.startsWith('../') || !fs.existsSync('../'+target)) throw Error(src+' → '+target)
  const chapter = target.replace(/^docs\/(en\/)?/,'').replace(/\.md$/,'')
  if(filenames.has(chapter)) return '#read/'+chapter
  if(target==='research/bibliography.md') return fragment ? '#paper/'+fragment.toUpperCase() : '#library'
  if(['README.ru.md','README.md'].includes(target)) return '#home'
  if(['docs/en/index.md','docs/en/guide.md'].includes(target)) return '#chapters'
  if(target.endsWith('.md')||target.endsWith('.py')||target.endsWith('.ipynb')) return root+target+(fragment?'#'+fragment:'')
  return target+(fragment?'#'+fragment:'')
}
for (const [id,group] of filenames) {
  const chapter = {group,id}
  for(const lang of ['ru','en']){
    const src = 'docs/'+(lang==='ru'?'':'en/')+id+'.md'
    const [heading,...rest]=read(src).split('\n')
    const title=heading.slice(2).trim()
    const html=marked.parse(rest.join('\n').replace(/^\[English contents\].+$/m,''))
      .replace(/(href|src)="([^"]+)"/g,(_,attr,link)=>attr+'="'+rewrite(link,src)+'"')
      .replaceAll('<table>','<div class="scroll" tabindex="0"><table>').replaceAll('</table>','</table></div>')
    chapter[lang]={title,html}
  }
  articles[id]=chapter
}
// Numeric CSVs with fixed columns and no quoted delimiters.
const records = (name,skip=1)=>read('data/'+name+'.csv').trim().split('\n').slice(skip).map(s=>s.split(','))
const stationNames=JSON.parse(read('data/fit/stations.json'))
const stats=records('astrometry/stations').slice(1)
const stations=records('fit/sensitivity').slice(3).map(([key,,a,error])=>{
  const code=key.slice(5)
  return {code,name:stationNames[code],count:Number(stats.find(r=>r[0]===code)[1]),a,error}
})
const paths=records('flyby/vectors')
const positions=['1i','1i-earth'].map(code=>paths.filter(r=>r[0]===code).map(r=>r.slice(2,5).map(Number)))
// These exports have simple fields. Fail the build if a new field needs CSV quoting.
const observations={}
for(const table of ['acam','acam-stacks','acam-inputs','gmos','gmos-inputs','tails','hst','hst-sky','niri','niri-frames','niri-stacks','niri-inputs','bannister']){
  const [header,...items]=records((table==='bannister'?'photometry/':'observations/')+table,0)
  observations[table]=items.map(cells=>{
    if(cells.length!==header.length||cells.some(c=>c.includes('"')))throw Error('Unexpected CSV field in '+table)
    return Object.fromEntries(header.map((key,i)=>[key,cells[i]]))
  })
}
function tables(files){
 const data={}
 for(const file of files){
  const [header,...items]=records(file,0)
  data[file.split('/')[1]]=items.map(row=>{
    if(row.length!==header.length||row.some(c=>c.includes('"')))throw Error('Unexpected CSV field in '+file)
    return Object.fromEntries(header.map((name,i)=>[name,row[i]]))
  })
 }
 return data
}
const comparison=tables(['orbits','atlas','miri','phase','dust','polarimetry'].map(name=>'comparison/'+name))
Object.assign(comparison,tables(['flyby/events','audit/co','audit/carbon','audit/methane','audit/water','audit/emission','audit/reflection']))
Object.assign(comparison,tables(['weights','signal','recovery','mixtures','transfer','clocks','fields','ring'].map(name=>'reduction/'+name)))
const tetra=tables(['angles','rotations','steps','bounds'].map(name=>'tetra/'+name))
for(const [name,rows] of Object.entries(tetra))comparison['t23_'+name]=rows
const fors=tables(['positions','maps','standards','geometry','growth','scan'].map(name=>'fors/'+name))
for(const [name,rows] of Object.entries(fors))comparison['f22_'+name]=rows
const radii=tables(['steps','series','angles','bounds'].map(name=>'radii/'+name))
for(const [name,rows] of Object.entries(radii))comparison['r21_'+name]=rows
const bands=tables(['models','replicas','weights','allowed'].map(name=>'bands/'+name))
for(const [name,rows] of Object.entries(bands))comparison['d19_'+name]=rows
const swan=tables(['rings','td1','examples','comparison','history','scenarios','errors'].map(name=>'swan/'+name))
for(const [name,rows] of Object.entries(swan))comparison['s18_'+name]=rows
const methane=tables(['replay','centroids','slopes','sensitivity'].map(name=>'methane/'+name))
for(const [name,rows] of Object.entries(methane))comparison['ch_'+name]=rows
const c03=tables(['pairs','water','ratios'].map(name=>'transfer/'+name))
for(const [name,rows] of Object.entries(c03))comparison['c03_'+name]=rows
const miri=tables(['overlap','tiles','widths','forecast','excitation'].map(name=>'miri/'+name))
miri.overlap=miri.overlap.filter(r=>r.samples==='16')
for(const [name,rows] of Object.entries(miri))comparison['mrs_'+name]=rows
const validation=tables(['differences','gls','offsets','stars','exposures','polarisation'].map(name=>'validation/'+name))
// Join the fraction of usable annulus pixels without shipping individual channels in JS.
const coverage=new Map()
const exposureKey=r=>[r.position,r.centre,r.line].join('/')
for(const r of tables(['validation/miri_pixels']).miri_pixels){
 const key=exposureKey(r)
 if(coverage.has(key)&&coverage.get(key)!==r.f_ring)throw Error('Different pixel masks for '+key)
 coverage.set(key,r.f_ring)
}
for(const r of validation.exposures){
 if(!coverage.has(exposureKey(r)))throw Error('Missing MIRI mask')
 r.f_ring=coverage.get(exposureKey(r))
}
for(const [name,rows] of Object.entries(validation))comparison['val_'+name]=rows
const systematic=tables(['kernels','uncertainty','shifts','profiles','seasons','standards','neighbors','transfer','bands'].map(name=>'systematics/'+name))
for(const [name,rows] of Object.entries(systematic))comparison['sys_'+name]=rows
const repeat=tables(['water','scatter','methane','alignment','schedule','rates','windows','polar'].map(name=>'repeat/'+name))
for(const [name,rows] of Object.entries(repeat))comparison['repeat_'+name]=rows
Object.assign(comparison,tables(['blocks','lags','visits','blends','influence','depth','background','scan','precision'].map(name=>'calibration/'+name)))
Object.assign(comparison,tables(['spaxels','zones','quotient','joint','hydrogen','sensors','blur','aggregate','orientations'].map(name=>'retrieval/'+name)))
// Keep a compact coverage mask per visit, degree and shift. Full fits are a separate download.
const pairs=new Set(records('reduction/pixels').map(row=>row.slice(0,4).join(',')))
for(const row of comparison.ring){
 const cells=[]
 for(let y=17;y>=-17;y--)for(let x=-17;x<=17;x++){
  const r2=x*x+y*y
  if(r2<16**2||r2>=18**2)continue
  const key=[row.visit,row.order,x+(+row.dx),y+(+row.dy)].join(',')
  cells.push(pairs.has(key)?'1':'0')
 }
 if(cells.length!==+row.total||cells.filter(v=>v==='1').length!==+row.paired)throw Error('NRS2 coverage mismatch')
 row.mask=cells.join('')
}
const physics=tables(['physics/heating','physics/inventory','physics/predictions','physics/skill','fit/forecast'])
const collection={comparison,physics,observations,articles,stations,positions,meta:JSON.parse(read('research/metadata.json'))}
write('web/collection.js','const collection = '+JSON.stringify(collection)+';\n')
const result=await build({entryPoints:['src/app.ts'],bundle:true,format:'iife',outfile:'../web/portal.js',
  legalComments:'eof',charset:'utf8',target:'es2022',metafile:true,write:false})

const version=read('VERSION').trim()
if(!/^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/.test(version))throw Error('Invalid VERSION')
const bundle=result.outputFiles[0].contents
const report=inventory(result.metafile,bundle,JSON.parse(read('portal/package.json')),read('portal/package-lock.json'),version)
write('web/portal.js',bundle)
write('web/dependencies.json',JSON.stringify(report,null,2)+'\n')
const template=fs.readFileSync('src/pages/index.html.in','utf8').trimEnd()
const html=template.replaceAll('{{version}}',version).replace('{{support}}',()=>supportLink('ru'))
write('index.html',html)
const assets=['web/dependencies.json','scripts/claims.py','data/astrometry/residuals.csv','research/claims.json','research/relations.json',
 'research/candidate-review.csv','research/fulltext.csv','index.html','explorer.html','manifest.webmanifest','output/pdf/SHA256SUMS','data/fit/sensitivity.csv',
 'data/photometry/bannister.csv','data/photometry/niri-apertures.csv','data/photometry/manifest.csv',
 'data/photometry/acam-timing.csv','data/fit/forecast.csv','data/fit/forecast-rows.csv','data/fit/catalogue.csv','data/fit/pair-counts.csv','data/fit/pair-checks.csv',
 'research/doi-status.csv','research/crossref-status.csv','data/flyby/events.csv','data/galaxy/encounters.csv',
 'research/sources.csv','research/citations.dot','research/library.csl.json','research/library.ris','research/library.bib',
 'data/mission/transfers.csv','data/mission/assists.csv','data/orbital/distances.csv']
for(const folder of ['bands','radii','fors','tetra'])for(const f of fs.readdirSync('../data/'+folder).sort()){
  if(f.endsWith('.csv'))assets.push('data/'+folder+'/'+f)
}
for(const f of fs.readdirSync('../data/swan').sort()){
  if(f.endsWith('.csv'))assets.push('data/swan/'+f)
}
for(const f of fs.readdirSync('../data/methane').sort()){
  if(f.endsWith('.csv'))assets.push('data/methane/'+f)
}
for(const f of fs.readdirSync('../data/transfer').sort()){
  if(f.endsWith('.csv'))assets.push('data/transfer/'+f)
}
for(const f of fs.readdirSync('../data/miri').sort()){
  if(f.endsWith('.csv'))assets.push('data/miri/'+f)
}
for(const f of fs.readdirSync('../data/validation').sort()){
  if(f.endsWith('.csv'))assets.push('data/validation/'+f)
}
for(const f of fs.readdirSync('../data/systematics').sort()){
  if(f.endsWith('.csv'))assets.push('data/systematics/'+f)
}
for(const f of fs.readdirSync('../data/repeat').sort()){
  if(f.endsWith('.csv'))assets.push('data/repeat/'+f)
}
for(const f of fs.readdirSync('../data/calibration').sort()){
  if(f.endsWith('.csv'))assets.push('data/calibration/'+f)
}
for(const f of fs.readdirSync('../data/retrieval').sort()){
  if(f.endsWith('.csv')&&!['water_grid.csv','bands.csv','methane_grid.csv'].includes(f))assets.push('data/retrieval/'+f)
}
for(const f of fs.readdirSync('../data/reduction').sort()){
  if(f.endsWith('.csv'))assets.push('data/reduction/'+f)
}
for(const f of fs.readdirSync('../data/audit').sort()){
  if(f.endsWith('.csv'))assets.push('data/audit/'+f)
}
for(const f of fs.readdirSync('../data/comparison').sort()){
  if(f.endsWith('.csv'))assets.push('data/comparison/'+f)
}
for(const f of fs.readdirSync('../data/physics').sort()){
  if(f.endsWith('.csv'))assets.push('data/physics/'+f)
}
for(const f of fs.readdirSync('../data/observations').sort()){
  if(f.endsWith('.csv'))assets.push('data/observations/'+f)
}
for(const folder of ['web','img','lab','figures','docs/plots','output/pdf']){
 for(const f of fs.readdirSync('../'+folder).sort()){
  if(/\.(?:css|svg|html|js|jpg|pdf|epub|png|gif)$/.test(f))assets.push(folder+'/'+f)
 }
}
write('sw.js','const version='+JSON.stringify(version)+';\nconst assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('src/sw.js','utf8'))
