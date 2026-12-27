import { readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const read = f => readFileSync('../'+f,'utf8')
const data = vm.runInNewContext(read('web/collection.js')+';collection')
const claims = JSON.parse(read('research/claims.json'))
const archive = vm.runInNewContext(read('web/data.js')+';archive')
assert.equal(archive.version,read('VERSION').trim())
assert.equal(Object.keys(data.articles).length,35)
assert.equal(claims.length,19)
for(const c of claims){
  assert.ok(data.articles[c.chapter],c.chapter)
  assert.ok(archive.sources.some(p=>p.id===c.source),c.source)
  assert.ok(existsSync('../'+c.calculation))
  if(c.data)assert.ok(existsSync('../'+c.data))
}
const claimLinks = lang=>Array.from(data.articles.evidence[lang].html.matchAll(/href="#claim\/([^"]+)"/g),m=>m[1])
assert.equal(new Set(claimLinks('en')).size,9)
assert.deepEqual(claimLinks('ru'),claimLinks('en'))
for(const lang of ['ru','en']){
  const comparison=data.articles.evidence[lang].html.split('</table>')[0]
  const cells=Array.from(comparison.matchAll(/<td><a href="#claim\/([^"]+)">([^<]+)<\/a><\/td>/g))
  assert.equal(cells.length,9)
  for(const [,id,label] of cells){
    const value=claims.find(c=>c.id===id).value
    if(id.startsWith('co-'))assert.ok(label.includes(id==='co-revised'?'10²³':'10²¹'),label)
    else assert.equal(parseFloat(label.replace(',','.')),value,id)
  }
}
for(const chapter of Object.values(data.articles)) for(const lang of ['ru','en']) {
  const {title,html} = chapter[lang]
  assert.ok(title && html.length>250,chapter.id)
  assert.ok(!/<script\b/i.test(html))
  for (const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if(url.startsWith('#read/')) assert.ok(data.articles[url.slice(6)],url)
    else if(url.startsWith('#claim/')) assert.ok(claims.some(c=>c.id===url.slice(7)),url)
    else if(url.startsWith('#paper/')) assert.ok(archive.sources.some(r=>r.id===url.slice(7)),url)
    else if(!url.startsWith('#')&&!url.startsWith('https:')) assert.ok(existsSync('../'+url.split('#')[0]),url)
  }
}
const page=read('index.html')
assert.doesNotMatch(page,/\{\{|\}\}/)
assert.ok(page.includes('href="web/portal.css?v='+archive.version+'"'))
const schema = page.match(/<script type="application\/ld\+json">(.*?)<\/script>/)
assert.equal(JSON.parse(schema[1]).url,'https://oumuamua.osintech.dev/')
const analytics = "<script>\nif (location.origin === 'https://oumuamua.osintech.dev') {\n  const beacon = document.createElement('script');\n  beacon.type = 'module';\n  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';\n  beacon.dataset.cfBeacon = '{\"token\":\"c270036584c448e7b79a396740996683\"}';\n  beacon.referrerPolicy = 'no-referrer';\n  document.head.append(beacon);\n}\n</script>"
assert.ok(page.includes(analytics))
assert.deepEqual([...page.replace(schema[0],'').replace(analytics,'').matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/g)].map(m=>m[0]),
 ['data','collection','portal'].map(name=>`<script defer src="web/${name}.js?v=${archive.version}"></script>`))
assert.equal(page.match(/class="coffee os-coffee"/g)?.length,1)
assert.match(page,/<noscript>.*oumuamua-ru\.pdf.*oumuamua-en\.pdf.*research\/sources\.csv.*<\/noscript>/s)
assert.match(read('index.html'),/<header[^>]*>.*?href="https:\/\/buymeacoffee\.com\/osintech".*?Buy Me a Coffee.*?<\/header>/s)
for (const entry of Object.values(data.meta)) for(const id of entry.cites) assert.ok(data.meta[id])
console.log('Checked article paths and citation targets in both languages.')

const obs=data.observations
assert.equal(obs.hst.length,45)
assert.equal(obs['niri-frames'].length,100)
assert.equal(obs['acam-stacks'].length,21)
assert.equal(obs.tails.length,288)
for(const key of ['gmos','acam','niri']){
  for(const row of obs[key+'-inputs'])assert.ok(row.url.startsWith('https://'))
}
assert.equal(data.stations.length,28)
assert.ok(data.stations.every(s=>s.name && s.count>0))
assert.equal(data.stations.reduce((n,r)=>n+r.count,0),209)
assert.ok(data.positions.every(p=>p.length===361 && p.every(x=>x.every(Number.isFinite))))

// Printed chapters and the two site languages must expose the same twelve views.
for(const lang of ['ru','en']){
 const text=['comparison','borisov','atlas'].map(key=>data.articles[key][lang].html).join('')
 for(const id of ['aug-ratio','dec-ratio','miri-water1','swan-15'])assert.ok(text.includes('href="#claim/'+id+'"'),id)
 const views=new Set(Array.from(text.matchAll(/href="#compare\/([a-z]+)"/g),m=>m[1]))
 assert.deepEqual([...views].sort(),['audit','calibration','chemistry','dust','orbits','profiles','questions','reduction','repeat','retrieval','systematics','validation'])
 for(const study of ['gls','lines','standards','exposures','filters','footprint','response','excitation','crossvisit','masking','precision23','ethane','dispersion','methane17','uvfield','swanfit','swanhistory','lyalpha','fors2','wavelengths','orientations','admixture','radii','scrambles','axis','fractions','strips','throughput','aperture','skyboxes','lebedev','tetra-runs','tetra-sizes','tetra-area'])assert.ok(text.includes('href="#compare/validation/'+study+'"'),study)
 for(const study of ['shifts','seasons','transport','neighbors','sampling'])assert.ok(text.includes('href="#compare/systematics/'+study+'"'),study)
 for(const plot of ['flybys','borisov-dust','miri','co-audit','carbon','miri-rings','swan-recovery','swan-fields','miri-transfer','methane-window','mixtures','nrs2-coverage','spin-water','joint-dh','star-blur','swan-scale','dust-clusters','paired-blocks','channel-shifts','water-depth','scan-clock','dust-orders','dither-water','mask-edge','stellar-clock','fluor-rings','polar-grid','cube-errors','blend-offsets','swan-decade','expanding-water','nearby-lines','dust-weights','noise-transfer','water-gls','line-registration','swan-colour','miri-positions','vlt-bands','dust-response','dust-resolution','dust-rotations','dust-fractions','radii-steps','radii-runs','radii-axis','radii-bounds','fors-pair','fors-standards','fors-growth','fors-sky','tetra-angles','tetra-runs','tetra-steps','tetra-bounds','miri-shared','miri-predict','miri-quench'])assert.ok(text.includes('docs/plots/'+plot+'.svg'))
}
for(const r of data.comparison.atlas){
 assert.ok(archive.sources.some(source=>source.id===r.source),r.id)
 assert.ok(r.url.startsWith('https://')&&r.version&&r.page&&r.method,r.id)
}
for(const table of ['orbits','atlas','miri','dust','phase','polarimetry']){
 assert.ok(read('sw.js').includes('data/comparison/'+table+'.csv'))
}

// Keep spectra and covariance diagonals out of the JS payload. The offline cache holds the CSV files.
const counts={kernels:12,uncertainty:48,shifts:120,profiles:500,seasons:120,standards:12,neighbors:180,transfer:180,bands:72}
const systematics=Object.keys(data.comparison).filter(n=>n.startsWith('sys_')).map(n=>n.slice(4))
assert.deepEqual(systematics.sort(),Object.keys(counts).sort())
for(const [key,n] of Object.entries(counts))assert.equal(data.comparison['sys_'+key].length,n,key)
for(const name of [...systematics,'intensity','ensemble','sky_files','photometry','response','templates','molecules','spectra','lags']){
 const path='data/systematics/'+name+'.csv'
 assert.ok(existsSync('../'+path)&&read('sw.js').includes(path),path)
}

const experiments={differences:36,gls:12,offsets:54,stars:126,exposures:480,polarisation:216}
assert.deepEqual(Object.keys(data.comparison).filter(k=>k.startsWith('val_')).sort(),Object.keys(experiments).map(k=>'val_'+k).sort())
for(const [key,n] of Object.entries(experiments))assert.equal(data.comparison['val_'+key].length,n,key)
assert.ok(data.comparison.val_exposures.every(r=>+r.f_ring>0&&+r.f_ring<=1))

for(const [key,n] of Object.entries({angles:252,rotations:360,steps:252,bounds:96})){
 assert.equal(data.comparison['t23_'+key].length,n,key)
 assert.ok(read('sw.js').includes('data/tetra/'+key+'.csv'))
}
for(const [key,n] of Object.entries({positions:16,maps:1312,standards:24,geometry:2,growth:680,scan:1836})){
 assert.equal(data.comparison['f22_'+key].length,n,key)
 assert.ok(read('sw.js').includes('data/fors/'+key+'.csv'))
}
for(const [key,n] of Object.entries({steps:360,series:792,angles:216,bounds:144})){
 assert.equal(data.comparison['r21_'+key].length,n,key)
 assert.ok(read('sw.js').includes('data/radii/'+key+'.csv'))
}
for(const [key,n] of Object.entries({models:792,weights:16,replicas:360,allowed:120})){
 assert.equal(data.comparison['d19_'+key].length,n,key)
 assert.ok(read('sw.js').includes('data/bands/'+key+'.csv'))
}
for(const [key,n] of Object.entries({td1:408,rings:40,examples:3611,comparison:720,history:66,scenarios:624,errors:117})){
 assert.equal(data.comparison['s18_'+key].length,n,key)
 assert.ok(read('sw.js').includes('data/swan/'+key+'.csv'))
}
for(const [key,n] of Object.entries({replay:208,centroids:104,slopes:8,sensitivity:216})){
 assert.equal(data.comparison['ch_'+key].length,n,key)
 assert.ok(read('sw.js').includes('data/methane/'+key+'.csv'))
}
for(const [key,n] of Object.entries({pairs:540,water:24,ratios:3})){
 assert.equal(data.comparison['c03_'+key].length,n,key)
 assert.ok(read('sw.js').includes('data/transfer/'+key+'.csv'))
}
for(const [key,n] of Object.entries({tiles:744,overlap:384,widths:60,forecast:320,excitation:54})){
 assert.equal(data.comparison['mrs_'+key].length,n,key)
 assert.ok(read('sw.js').includes('data/miri/'+key+'.csv'))
}
