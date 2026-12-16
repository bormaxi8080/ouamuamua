import { readFileSync, existsSync } from 'node:fs'
import assert from 'node:assert/strict'
import vm from 'node:vm'
const read = f => readFileSync('../'+f,'utf8')
const data = vm.runInNewContext(read('web/collection.js')+';collection')
const archive = vm.runInNewContext(read('web/data.js')+';archive')
assert.equal(archive.version,read('VERSION').trim())
assert.equal(Object.keys(data.articles).length,35)
for(const chapter of Object.values(data.articles)) for(const lang of ['ru','en']) {
  const {title,html} = chapter[lang]
  assert.ok(title && html.length>250,chapter.id)
  assert.ok(!/<script\b/i.test(html))
  for (const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if(url.startsWith('#read/')) assert.ok(data.articles[url.slice(6)],url)
    else if(url.startsWith('#paper/')) assert.ok(archive.sources.some(r=>r.id===url.slice(7)),url)
    else if(!url.startsWith('#')&&!url.startsWith('https:')) assert.ok(existsSync('../'+url.split('#')[0]),url)
  }
}
assert.ok(read('index.html').includes('web/portal.js?v='+archive.version))
assert.match(read('index.html'),/<header[^>]*>.*?href="https:\/\/buymeacoffee\.com\/osintech".*?Buy Me a Coffee.*?<\/header>/s)
for (const entry of Object.values(data.meta)) for(const id of entry.cites) assert.ok(data.meta[id])
console.log('Checked article paths and citation targets in both languages.')

assert.equal(data.stations.length,28)
assert.ok(data.stations.every(s=>s.name && s.count>0))
assert.equal(data.stations.reduce((n,r)=>n+r.count,0),209)
assert.ok(data.positions.every(p=>p.length===361 && p.every(x=>x.every(Number.isFinite))))
