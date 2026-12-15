import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'
const executablePath=process.env.CHROME
const b=await chromium.launch({executablePath,headless:true})
const errors=[]
try {
 for(const width of [1360,390]){
  const p=await b.newPage({viewport:{width,height:940},reducedMotion:'reduce'})
  p.setDefaultTimeout(5000)
  p.on('pageerror',e=>errors.push(e.message))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  const base=process.env.BASE||pathToFileURL(path.resolve('../index.html')).href
  const visit=async id=>{
   await p.goto(base+'#'+id)
   await p.waitForFunction(hash=>location.hash==='#'+hash, id)
   await p.waitForTimeout(65)
  }
  const checkSize=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url())
  await visit('home')
  await p.waitForSelector('#search')
  if(process.env.SCREEN) await p.screenshot({path:'../../front-'+width+'.png'})
  await checkSize()
  await p.click('.hero .secondary')
  await p.waitForSelector('article h1')
  await checkSize()
  await p.click('#lang')
  assert.match(await p.innerText('article h1'),/Three dates/)
  await p.click('#theme')
  assert.equal(await p.getAttribute('html','data-theme'),'light')
  await p.click('#search')
  await p.fill('#query','Gemini')
  await p.locator('#hits a').first().click()
  await p.waitForSelector('article img')
  await checkSize()
  await visit('library')
  await checkSize()
  await p.fill('#filter','10.3847/2041-8213/ab4422')
  assert.equal(await p.locator('#papers a').count(),1)
  const received=p.waitForEvent('download')
  await p.click('#json')
  const file=await (await received).path()
  const {readFileSync}=await import('node:fs')
  assert.deepEqual(JSON.parse(readFileSync(file,'utf8')).map(r=>r.id),['H23'])
  await p.click('#reset')
  await p.selectOption('#object','3I')
  assert.ok(await p.locator('#papers a').count()>=44)
  await p.click('#reset')
  await visit('paper/H23')
  await p.click('.pin')
  await visit('bookmarks')
  assert.equal(await p.locator('main .row').count(),1)
  await visit('paper/H23')
  await p.click('.names a:first-child')
  await p.waitForSelector('#papers a')
  assert.ok(await p.inputValue('#author'))
  await visit('paper/H23')
  await p.waitForSelector('article')
  await visit('lab/flyby')
  await p.frameLocator('iframe').locator('#near').click()
  await checkSize()
  await p.close()
 }
 assert.deepEqual(errors,[])
 console.log('Desktop and phone checks passed.')
} finally {await b.close()}
