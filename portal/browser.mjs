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
  await p.click('#hits a:first-child')
  await p.waitForSelector('article img')
  await checkSize()
  await visit('library')
  await checkSize()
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
