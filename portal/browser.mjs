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
  p.setDefaultTimeout(process.env.BASE ? 20000 : 7000)
  p.on('pageerror',e=>{console.error(p.url(), e.message);errors.push(e.message)})
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  const base=process.env.BASE||pathToFileURL(path.resolve('../index.html')).href
  const visit=async id=>{
   await p.goto(base+'#'+id)
   await p.waitForFunction(hash=>location.hash==='#'+hash, id)
   await p.waitForFunction(id=>document.querySelector('main')?.dataset.route===id,id)
  }
  const lab=async id=>{
   await visit('lab/'+id)
   const frame=p.frameLocator('iframe')
   await frame.locator('output:not(:empty)').first().waitFor({state:'attached'})
   return frame
  }
  const checkSize=async()=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),p.url())
  // Never contact the payment service. Only keyboard activation should open its URL.
  const requests=[]
  const url='https://buymeacoffee.com/osintech'
  await p.context().route('https://buymeacoffee.com/**',async route=>{
   requests.push(route.request().url())
   await route.fulfill({contentType:'text/html',body:'<title>External link test</title>'})
  })
  await visit('home')
  await p.waitForSelector('#search')
  assert.equal(await p.locator('footer .coffee').getAttribute('href'),url)
  for(const language of ['ru','en']){
   const label=language==='ru'?'Поддержать проект':'Support the project'
   if(await p.getAttribute('html','lang')!==language)await p.click('#lang')
   await visit('home')
   const top=p.locator('header .coffee')
   assert.equal(await top.getAttribute('href'),url)
   assert.match(await top.innerText(),/Buy Me a Coffee/)
   assert.ok((await top.getAttribute('aria-label')).includes(label))
   for(const w of width===390?[320,390,600,601]:[980,1150,1151,1360]){
    await p.setViewportSize({width:w,height:568})
    await checkSize()
    assert.ok(await top.evaluate(el=>{
     const r=el.getBoundingClientRect()
     return scrollY===0 && r.top>=0 && r.bottom<=innerHeight && r.left>=0 && r.right<=innerWidth &&
       r.height>=44 && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    }),language+' support link at '+w)
   }
   await p.setViewportSize({width,height:940})
   for(const id of ['about','downloads']){
    await visit(id)
    await checkSize()
    assert.equal(await p.locator('.support h2').innerText(),label)
    if(id==='downloads')assert.equal(await p.locator('main a[href$=".pdf"],main a[href$=".epub"]').count(),4)
    for(const selector of ['footer .coffee','main .coffee']){
     const link=p.locator(selector)
     assert.equal(await link.getAttribute('href'),url)
     assert.equal(await link.getAttribute('target'),'_blank')
     assert.equal(await link.getAttribute('rel'),'noopener noreferrer')
     assert.ok((await link.getAttribute('aria-label')).includes(label))
     await link.locator('img').evaluate(img=>img.decode())
     assert.ok((await link.boundingBox()).height>=44)
    }
    await p.click('#theme')
   }
  }
  assert.deepEqual(requests,[])
  await p.locator('main .coffee').focus()
  await p.keyboard.press('Shift+Tab')
  await p.keyboard.press('Tab')
  assert.ok(await p.locator('main .coffee').evaluate(el=>el.matches(':focus-visible')))
  const opened=p.context().waitForEvent('page')
  await p.keyboard.press('Enter')
  const tab=await opened
  await tab.waitForLoadState()
  assert.deepEqual(requests,[url])
  assert.deepEqual(await tab.evaluate(()=>[window.opener===null,document.referrer]),[true,''])
  await tab.close()
  await p.click('#lang')
  await visit('home')
  if(process.env.SCREEN) await p.screenshot({path:'../../front-'+width+'.png'})
  await checkSize()
  await p.keyboard.press('/')
  await p.waitForSelector('#query:focus')
  await p.keyboard.press('Escape')
  await p.waitForSelector('#dialog',{state:'hidden'})
  if(width<850){
   await p.click('#menu')
   await p.waitForSelector('#links.open a:focus')
   await p.keyboard.press('Escape')
   assert.equal(await p.getAttribute('#menu','aria-expanded'),'false')
   await p.keyboard.press('Enter')
   await p.click('#links a[href="#chapters"]')
   await p.waitForSelector('#startMode')
   await visit('home')
  }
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
  await visit('timeline')
  await p.selectOption('#when','3I')
  assert.equal(await p.locator('#events a').count(),6)
  await visit('gallery')
  await p.click('[data-image="3"]')
  await p.waitForSelector('#dialog img')
  await p.keyboard.press('Escape')
  await visit('graph/O05')
  await p.waitForSelector('#network svg path')
  await checkSize()
  await visit('stations')
  assert.equal(await p.locator('tbody tr').count(),28)
  await visit('chapters')
  await p.click('#deepMode')
  assert.equal(await p.locator('.path .row').first().getAttribute('href'),'#read/refit')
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
  await visit('paper/O06')
  await p.click('article > a[href="#paper/H18"]')
  await p.waitForSelector('article > a[href="#read/physical-properties"]')
  await visit('paper/C43')
  assert.ok(await p.locator('article a[href$="01367-3"]').count())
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
  const field=await lab('flyby')
  await field.locator('#near').click()
  assert.match(await field.locator('#topo').innerText(),/Δt/)
  assert.equal(await field.locator('#play').innerText(),'Play')
  await lab('mission')
  await field.locator('#assist').selectOption('1')
  assert.match(await field.locator('#jovian').innerText(),/m₂/)
  await lab('spin')
  await field.locator('#advanced').check()
  await field.locator('#shape').selectOption({index:2})
  await field.locator('#torque').fill('3')
  assert.doesNotMatch(await field.locator('#read').innerText(),/NaN|Infinity/)
  await lab('galaxy')
  assert.equal(await p.getAttribute('main .primary','href'),'#read/backtrack')
  await field.locator('#star').selectOption('2502921019565490176')
  assert.match(await field.locator('#revision').innerText(),/1.04560/)
  await lab('matrix')
  await field.locator('#group').selectOption({index:2})
  assert.equal(await field.locator('tbody tr:visible').count(),1)
  await checkSize()
  await field.locator('article:visible a').first().click()
  await p.waitForSelector('main[data-route^="read/models/"]')
  if(width<850){
   for(const language of ['en','ru']){
    await visit('chapters')
    if(await p.getAttribute('html','lang')!==language)await p.click('#lang')
    const routes=await p.locator('main a[href^="#read/"]').evaluateAll(as=>Array.from(new Set(as.map(a=>a.hash.slice(1)))))
    assert.equal(routes.length,35)
    for(const id of routes){
     await visit(id)
     await p.waitForSelector('article h1')
     await checkSize()
    }
   }
  }
  await p.close()
 }
 assert.deepEqual(errors,[])
 console.log('Desktop and phone checks passed.')
} finally {await b.close()}
