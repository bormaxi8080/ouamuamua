import DOMPurify from 'dompurify'
import type {Chapter, Lang, Paper} from './types'

const $ = <T extends HTMLElement = HTMLElement>(id:string)=>document.getElementById(id) as T
const main = $('main')
const dialog = $<HTMLDialogElement>('dialog')
const repo = 'https://github.com/bormaxi8080/ouamuamua'
const escape = (value:unknown)=> String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!))
function store(key:string, value?:string) {
  try {
    if(value!==undefined) localStorage.setItem('1i.'+key,value)
    return localStorage.getItem('1i.'+key)
  } catch { return null }
}
let lang:Lang = store('lang')==='en'?'en':'ru'
const tr=(ru:string,en:string)=>lang==='ru'?ru:en
const docs=collection.articles
const all=Object.values(docs)
const papers=archive.sources
const groups:Record<string,[string,string]>={
  observe:['Наблюдения','Observations'],theory:['Динамика и гипотезы','Dynamics and hypotheses'],
  objects:['Другие объекты','Other visitors'],labs:['Методика расчётов','Methods'],
  reference:['Справочник','Reference'],models:['12 объяснений и проверок','12 explanations and tests']
}
const experiments:Record<string,[string,string,string,string]>={
  flyby:['Три пролёта','Three flybys','Траектории и восемь планет','Trajectories and eight planets'],
  matrix:['Матрица гипотез','Evidence matrix','Сопоставьте 12 объяснений','Compare 12 explanations'],
  spin:['Форма и блеск','Shape and brightness','Пять моделей вращения','Five spinning meshes'],
  galaxy:['Звёздные сближения','Stellar encounters','29 звёзд Gaia DR2','29 Gaia DR2 stars'],
  mission:['Перехват 1I','Intercepting 1I','8 938 вариантов перелёта','8,938 direct transfers']
}
const icons:Record<string,string>={
 search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/>',
 moon:'<path d="M21 14a9 9 0 0 1-11-11 9.5 9.5 0 1 0 11 11Z"/>',
 next:'<path d="M3 12h17m-7-7 7 7-7 7"/>',up:'<path d="M5 19 19 5M6 5h13v13"/>',
 book:'<path d="M4 4q4-2 8 1 4-3 8-1v16q-4-2-8 1-4-3-8-1ZM12 5v16"/>',
 bookmark:'<path d="M5 3h14v18l-7-5-7 5Z"/>',
 orbit:'<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="12" ry="3.5" transform="rotate(-35 12 12)"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="M5 5l14 14M5 19 19 5"/>'
}
const icon=(id:string)=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24">${icons[id]}</svg>`
const tool=(id:string,label:string,pic=id)=>`<button id="${id}" aria-label="${label}" title="${label}" class="tool">${icon(pic)}</button>`
const link=(url:string,label:string,style='')=>`<a href="${escape(url)}" class="${style}">${label}</a>`
const chapter=(id:string,label?:string,style='')=>link('#read/'+id,label||escape(docs[id][lang].title),style)
const exp=(id:string)=>`lab/${id}.html?lang=${lang}`
const title=(key:string,label:string,lead='')=>`<div class="heading"><small>${key}</small><h1>${label}</h1>${lead?'<p>'+lead+'</p>':''}</div>`
const row=(url:string,name:string,extra='')=>link(url,`<span>${name}</span><span>${extra} ${icon('next')}</span>`,'row')
const route=()=>location.hash.slice(1)||'home'
function navigation(){
  document.documentElement.lang=lang
  document.documentElement.dataset.theme=store('theme')||'night'
  const items:Record<string,string>={
    objects:tr('Объекты','Objects'),chapters:tr('Исследования','Research'),lab:tr('Лаборатория','Lab'),
    library:tr('Библиотека','Library'),about:tr('О проекте','About')
  }
  const active=route().split('/')[0]
  $('header').innerHTML=`<div class="wrap bar">
    <a class="brand" href="#home"><img alt="" src="web/orbit.svg">ʻOumuamua</a>
    <nav id="links">${Object.entries(items).map(([id,name])=>link('#'+id,name,active===id?'on':'')).join('')}</nav>
    <div class="tools">${tool('search',tr('Поиск','Search')+' (/)')}
    ${tool('theme',tr('Сменить тему','Toggle theme'),store('theme')==='light'?'moon':'sun')}
    <button id="lang">${tr('EN','RU')}</button>${tool('menu',tr('Меню','Menu'))}</div></div>`
  $('menu').onclick=()=>{const state=$('links').classList.toggle('open');$('menu').setAttribute('aria-expanded',String(state))}
  $('theme').onclick=()=>{store('theme',store('theme')==='light'?'night':'light');navigation()}
  $('lang').onclick=()=>{lang=lang==='ru'?'en':'ru';store('lang',lang);render()}
  $('search').onclick=search
  $('footer').innerHTML=`<span>ʻOumuamua · v${archive.version}</span>${link('#about',tr('О проекте','About'))}${link(repo+'/blob/main/RIGHTS.md','CC BY 4.0 · MIT')}${link(repo+'/blob/main/CHANGELOG.md','Changelog')}${link(repo,'GitHub '+icon('up'))}`
  document.querySelector('.skip')!.textContent=tr('К содержанию','Skip to content')
}
function home(){
 const metric=(value:string,unit:string,label:string)=>`<div><small>${label}</small><b>${value} <i>${unit}</i></b></div>`
 return `<section class="hero"><div class="scene"></div>
 <div class="wrap">
 <div class="copy"><small class="eyebrow">1I / 2017 U1 <em></em> ${tr('Межзвёздный объект','Interstellar object')}</small>
 <h1>ʻOumuamua</h1>
 <p>${tr('Первый межзвёздный объект, замеченный в Солнечной системе. Что удалось узнать по одной движущейся точке?','The first interstellar visitor spotted in our Solar System. What can we learn from a single moving point of light?')}</p>
 <div class="actions">${link('#lab/flyby',icon('orbit')+tr('Изучить пролёт','Explore the flyby'),'primary')}${chapter('discovery',tr('Как его открыли','The discovery')+icon('next'),'secondary')}</div></div>
 <a class="credit" href="https://www.eso.org/public/images/eso1737a/">${tr('Реконструкция','Artist’s impression')} · ESO/M. Kornmesser ${icon('up')}</a>
 </div></section>
 <div class="wrap metrics">
 ${metric(tr('19 окт 2017','19 Oct 2017'),'',tr('Дата открытия','Discovery'))}
 ${metric(tr('0,256','0.256'),tr('а.е.','au'),tr('Перигелий','Perihelion'))}
 ${metric(tr('24,2','24.2'),tr('млн км','million km'),tr('Сближение с Землёй','Earth approach'))}
 ${metric(tr('1,201','1.201'),'',tr('Эксцентриситет','Eccentricity'))}</div>
 <div class="wrap lower"><div class="line"><h2>${tr('Межзвёздные гости','Interstellar visitors')}</h2>${chapter('comparison',tr('Сравнить объекты','Compare objects')+icon('next'))}</div>
 ${objects()}
 <div class="line"><h2>${tr('С чего начать','Where to start')}</h2>${link('#chapters',tr('Все главы','All chapters')+icon('next'))}</div>
 ${['acceleration','hypotheses','origins','mission'].map(id=>row('#read/'+id,escape(docs[id][lang].title))).join('')}</div>`
}
function objects(){
 return '<div class="grid">'+[
 ['discovery','1I','ʻOumuamua','2017','eso1737b','ESO/K. Meech et al.'],
 ['borisov','2I','Borisov','2019','heic1918a','NASA, ESA, D. Jewitt (UCLA)'],
 ['atlas','3I','ATLAS','2025','heic2509a','NASA, ESA, D. Jewitt, J. DePasquale']
 ].map(([id,num,name,year,img,credit])=>chapter(id,`<img src="img/${img}.jpg" alt="${name} · ${credit}"><div><small>${num} / ${year}</small><h3>${name} ${icon('next')}</h3><span>${credit}</span></div>`,'card')).join('')+'</div>'
}
function index(){
 return title('01 — 34',tr('Исследования','Research'))+Object.entries(groups).map(([g,labels])=>`<h2>${tr(...labels)}</h2>${all.filter(d=>d.group===g).map(d=>row('#read/'+d.id,escape(d[lang].title))).join('')}`).join('')
}
function read(c:Chapter){
 if(!c?.[lang])return missing()
 const doc=c[lang]
 const siblings=all.filter(d=>d.group===c.group)
 const n=siblings.indexOf(c)
 return `<article><div class="crumb">${link('#chapters',tr('Исследования','Research'))} / ${tr(...groups[c.group])}</div>
 <h1>${escape(doc.title)}</h1>${DOMPurify.sanitize(doc.html)}
 <div class="actions">${chapter(siblings[(n+1)%siblings.length].id,undefined,'secondary')}</div></article>`
}
function laboratory(id:string){
 if(!Object.hasOwn(experiments,id)) return title('01 — 05',tr('Лаборатория','Laboratory'))+
 Object.entries(experiments).map(([key,[a,b,c,d]])=>row('#lab/'+key,tr(a,b),tr(c,d))).join('')
 const [a,b]=experiments[id]
 return `<div class="line"><h2>${tr(a,b)}</h2>${link(exp(id),tr('На весь экран','Full screen')+icon('up'))}</div>
 <iframe id="experiment" title="${tr(a,b)}" src="${exp(id)}"></iframe>
 <div class="actions">${chapter(id,tr('Методика и данные','Method and data'),'primary')}${link('#lab',tr('Все модели','All models'),'secondary')}</div>`
}
function paper(id:string){
 const r=papers.find(p=>p.id===id)
 if(!r)return missing()
 return `<article>${link('#library',tr('← Библиотека','← Library'))}
 ${title(r.id+' / '+escape(r.year),escape(r['label_'+lang]))}
 <p>${escape(r.venue_crossref)}</p><p>${escape(tr(r.use_ru,r.note_en))}</p>
 <div class="actions">${link(r.url,tr('Источник','Source')+icon('up'),'primary')}${r.additional_url?link(r.additional_url,tr('Открытая версия','Open version'),'secondary'):''}</div></article>`
}
function library(){
 return title('01 — '+papers.length,tr('Библиотека','Library'))+papers.map(p=>row('#paper/'+p.id,escape(p['label_'+lang]),p.id)).join('')
}
function about(){
 return title('v'+archive.version,tr('О проекте','About the project'),tr('Открытый атлас наблюдений, гипотез и воспроизводимых расчётов.','An open atlas of observations, competing explanations and reproducible calculations.'))+
 row('explorer.html',tr('Путеводитель и эфемериды','Guide and ephemeris'))+
 row(repo+'/blob/main/analysis/README.md',tr('Воспроизведение расчётов','Reproduction guide'))+
 row(repo+'/blob/main/img/CREDITS.md',tr('Авторы изображений','Image credits'))+
 row(repo+'/blob/main/RIGHTS.md',tr('Лицензии','Licences'))+
 row(repo+'/blob/main/TODO.md','TODO')+row(repo,'GitHub')
}
function missing(){return title('404',tr('Раздел не найден','Section not found'))+link('#home',tr('На главную','Home'),'primary')}
function search(){
 dialog.innerHTML=`<div class="line"><h2 id="dialogTitle">${tr('Поиск','Search')}</h2>${tool('close',tr('Закрыть','Close'))}</div>
 <input id="query" type="search" autofocus placeholder="Gaia, 2I, Hubble…" aria-labelledby="dialogTitle"><div id="hits"></div>`
 $('close').onclick=()=>dialog.close()
 const q=$<HTMLInputElement>('query')
 q.oninput=()=>{
   const v=q.value.toLowerCase().trim()
   $('hits').innerHTML=all.filter(c=>c[lang].title.toLowerCase().includes(v)).map(c=>row('#read/'+c.id,escape(c[lang].title))).join('')
 }
 q.dispatchEvent(new Event('input'))
 dialog.showModal()
}
function render(){
 dialog.close()
 navigation()
 const [key,...rest]=route().split('/'),id=rest.join('/')
 if(key==='main'){history.replaceState(null,'','#home');render();return}
 if(['pass','atlas','guide'].includes(key)){location.replace('explorer.html#'+key);return}
 const views:Record<string,()=>string>={
   home,top:home,objects:()=>title('1I / 2I / 3I',tr('Межзвёздные гости','Interstellar visitors'))+objects()+row('#read/comparison',tr('Сравнение','Comparison'))+row('#read/meteors',tr('Метеоры-кандидаты','Meteor candidates')),
   chapters:index,lab:()=>laboratory(id),library,read:()=>read(docs[id]),paper:()=>paper(id),about
 }
 const content=Object.hasOwn(views,key)?views[key]():missing()
 main.innerHTML=['home','top'].includes(key)?content:'<div class="wrap lower">'+content+'</div>'
 document.title=(main.querySelector('h1,h2')?.textContent||'1I')+' · ʻOumuamua'
 main.focus({preventScroll:true})
 scrollTo(0,0)
}
document.querySelector('.skip')!.addEventListener('click',event=>{event.preventDefault();main.focus()})
window.addEventListener('hashchange',render)
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!dialog.open&&!/INPUT|TEXTAREA/.test((e.target as HTMLElement)?.tagName)){e.preventDefault();search()}
 if(e.key==='Escape')$('links').classList.remove('open')
})
dialog.addEventListener('click',e=>{if((e.target as Element).closest('a'))dialog.close()})
render()
