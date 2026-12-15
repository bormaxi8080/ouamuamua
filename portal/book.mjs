// Build both print and reflowable editions from the same archived HTML.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import path from 'node:path'
import {pathToFileURL} from 'node:url'
import vm from 'node:vm'
import {chromium} from 'playwright-core'
import {execFileSync} from 'node:child_process'
import {tmpdir} from 'node:os'

const data=vm.runInNewContext(fs.readFileSync('../web/collection.js','utf8')+';collection')
const version=fs.readFileSync('../VERSION','utf8').trim()
const site='https://bormaxi8080.github.io/ouamuamua/'
const target='../output/pdf'
const base=pathToFileURL(path.resolve('..')+'/').href
const keys=Object.keys(data.articles)
const title='ʻOumuamua'
const work=fs.mkdtempSync(path.join(tmpdir(),'1i-book-'))
fs.mkdirSync(target,{recursive:true})
const b=await chromium.launch({executablePath:process.env.CHROME,headless:true})
try {
 for(const lang of ['ru','en']){
  const tr=(ru,en)=>lang==='ru'?ru:en
  const p=await b.newPage()
  await p.goto(base+'web/orbit.svg')
  await p.route(/^https?:/,route=>route.abort())
  const subtitle=tr('Атлас межзвёздных объектов','Atlas of interstellar visitors')
  const stamp=tr('Научное издание','Research edition')+'  /  '+version
  const book=keys.map((id,n)=>({...data.articles[id][lang],id,n:String(n+1).padStart(2,'0')}))
  const html=`<!DOCTYPE html><html lang="${lang}"><head><meta charset="utf-8">
  <base href="${base}"><title>${title} · ${subtitle}</title>
  <style>${fs.readFileSync('print.css','utf8')}</style></head><body>
  <section class="cover"><small>1I / 2017 U1 &nbsp; &nbsp; · &nbsp; &nbsp; ${stamp}</small>
  <h1>${title}</h1><h2>${subtitle}</h2>
  <img src="img/eso1737a.jpg" alt="ESO/M. Kornmesser">
  <p>${tr('Художественная реконструкция','Artist’s impression')} · <a href="https://www.eso.org/public/images/eso1737a/">ESO/M. Kornmesser</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
  <p>${tr('Тексты','Text')} © 2026 bormaxi8080 ${tr('и авторы проекта','and contributors')} · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a><br>
  <a href="${site}">${site}</a> · <a href="https://github.com/bormaxi8080/ouamuamua/blob/v${version}/img/CREDITS.md">${tr('Авторы иллюстраций','Image credits')}</a></p></section>
  <nav id="contents"><h1>${tr('Содержание','Contents')}</h1>
  ${book.map(c=>`<a href="#c${c.n}"><b>${c.n}</b>${c.title}</a>`).join('')}</nav>
  ${book.map(c=>`<section id="c${c.n}"><small>1I / ʻOUMUAMUA &nbsp; &nbsp; / &nbsp; &nbsp; ${c.n} &nbsp; · &nbsp; <a href="#contents">${tr('Содержание','Contents')}</a></small><h1>${c.title}</h1>${c.html}</section>`).join('')}</body></html>`
  await p.goto(base+'explorer.html')
  await p.setContent(html)
  const source=await p.evaluate(async({book,site})=>{
   document.querySelectorAll('script').forEach(s=>s.remove())
   document.querySelectorAll('ul').forEach(list=>{if(list.previousElementSibling?.textContent==='Sources and further reading')list.className='refsList'})
   for(const a of document.querySelectorAll('a[href]')){
     const href=a.getAttribute('href')
     if(href.startsWith('https://')||/^#(contents|c[0-9]+)$/.test(href))continue
     const doc=book.find(c=>href==='#read/'+c.id)
     a.setAttribute('href',doc?'#c'+doc.n:site+href)
   }
   for(const el of document.querySelectorAll('p')){
     if(el.textContent.length<190 && el.querySelectorAll('a').length>=2 && !el.querySelector('strong'))el.classList.add('refs')
   }
   document.querySelectorAll('section').forEach(section=>{
    const items=section.querySelectorAll('li')
    for(const li of items)if(li.firstChild?.nodeName==='A')li.classList.add('refs')
   })
   await Promise.all(Array.from(document.images).map(im=>im.decode()))
   await document.fonts.ready
   const cloned=document.body.cloneNode(true)
   return {body:new XMLSerializer().serializeToString(cloned),images:[...new Set(Array.from(document.images).map(im=>im.getAttribute('src')))]}
  },{book,site})
  await p.emulateMedia({media:'print'})
  // Resolve internal PDF links in the document, not against a local filesystem path.
  await p.evaluate(()=>{
    document.querySelector('base').remove()
    document.querySelectorAll('a[href^="#"]').forEach(a=>a.href=location.href.split('#')[0]+a.getAttribute('href'))
  })
  const dest='oumuamua-'+lang
  await p.pdf({path:target+'/'+dest+'.pdf',format:'A4',printBackground:true,outline:true,tagged:true,
    margin:{top:'18mm',right:'19mm',bottom:'19mm',left:'19mm'},displayHeaderFooter:true,headerTemplate:'<span></span>',
    footerTemplate:`<div style="display:flex;justify-content:space-between;width:100%;padding:0 19mm;font:10px Arial;color:#40606c"><span>1I / ʻOumuamua &nbsp; · &nbsp; v${version}</span><span class="pageNumber"></span></div>`})
  const json=path.join(work,dest+'.json')
  fs.writeFileSync(json,JSON.stringify({...source,toc:book.map(c=>[c.n,c.title]),lang,version,title:title+' · '+subtitle}))
  execFileSync('python3',['epub.py',json,target+'/'+dest+'.epub'],{stdio:'inherit'})
  fs.unlinkSync(json)
  await p.close()
 }
} finally {await b.close()}

const books=['en','ru'].flatMap(lang=>['epub','pdf'].map(ext=>`oumuamua-${lang}.${ext}`))
fs.writeFileSync(target+'/SHA256SUMS',books.map(name=>
  createHash('sha256').update(fs.readFileSync(target+'/'+name)).digest('hex')+'  '+name+'\n'
).join(''))
