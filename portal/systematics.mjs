// Exercise all parameter combinations in the local publication without a network.
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'

const counts={kernels:12,shifts:8,seasons:300,transport:9,neighbors:18,sampling:12}
const url=pathToFileURL(path.resolve('../index.html')).href+'#compare/systematics'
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
  const expected={kernels:4,shifts:15,seasons:selected.year==='2015'?33:41,transport:10,neighbors:10,sampling:6}
  const valid=data.study===study&&data.rows.length===expected[study]&&
   Object.entries(selected).every(([key,value])=>data.options[key]===value)&&
   !/Infinity|undefined|NaN/.test(panel.innerText)&&document.documentElement.scrollWidth<=innerWidth+1&&
   [...panel.querySelectorAll('table')].every(t=>t.querySelector('tbody tr td'))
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
  console.log(locale,width,Object.values(visited).reduce((a,x)=>a+x,0),'combinations and six reloads')
  await page.close()
 }
}finally{
 await browser.close()
}
