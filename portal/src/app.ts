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
const exp=(id:string)=>`lab/${id}${lang==='en'?'-en':''}.html`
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
 <h1>${escape(doc.title)}</h1>${saveButton('read/'+c.id)}${DOMPurify.sanitize(doc.html)}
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
const meta=collection.meta
const names=(p:Paper)=>(meta[p.id]?.authors||[]).map(a=>a.literal||[a.given,a.family].filter(Boolean).join(' '))
const fold=(s:string)=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036fʻʽʼ’‘']/g,'').replace(/ё/g,'е')
const match=(hay:string,s:string)=>fold(s).trim().split(/\s+/).every(v=>hay.includes(v))
const clean=(s:string)=>new DOMParser().parseFromString(s,'text/html').body.textContent||''
const contents=Object.fromEntries(all.map(c=>[c.id,fold(c.ru.title+' '+c.en.title+' '+clean(c.ru.html+c.en.html))]))
const corpus=Object.fromEntries(papers.map(p=>[p.id,fold([...Object.values(p),...names(p),...(meta[p.id]?.authors||[]).map(a=>a.ORCID||'')].join(' '))]))
const topics:Record<string,string>={
 '3I · траектория и активность':'3I · Orbit and activity','2I · ядро и морфология':'2I · Nucleus and morphology','3I · химия':'3I · Chemistry',
 '2I · спектры и летучие вещества':'2I · Spectra and volatiles','Эволюция формы':'Shape evolution','Миссии':'Missions','Родительские системы':'Parent systems',
 'Ускорение':'Acceleration','Данные':'Data','Кинематический возраст':'Kinematic age','Контекст':'Context','Фотометрия 1I':'1I photometry','Хронология':'Timeline',
 'Водород':'Hydrogen','Льды':'Ices','Форма':'Shape','Происхождение':'Origins','Сравнение':'Comparison','Динамика и проверка гипотез':'Dynamics and tests',
 'Отбор и численность':'Selection and populations','Иллюстрации':'Illustrations','Обзор':'Review','Давление света':'Radiation pressure','Техносигнатуры':'Technosignatures',
 'Аналоги':'Analogues','Медиа':'Media','Поверхность':'Surface','Состав':'Composition','Обзоры неба':'Surveys','Поиск сигналов':'Signal searches'
}
const topic=(s:string)=>tr(s,topics[s]||s)
const saved=new Set((store('saved')||'').split(',').filter(Boolean))
function saveButton(id:string){
 return `<button class="pin" data-save="${id}" aria-pressed="${saved.has(id)}">${icon('bookmark')} ${saved.has(id)?tr('В закладках','Saved'):tr('Сохранить','Save')}</button>`
}
function bookmarks(){
 const entries=[...saved].map(url=>{
  const [type,id]=url.split('/')
  const name=type==='paper'?papers.find(p=>p.id===id)?.['label_'+lang]:docs[url.slice(5)]?.[lang]?.title
  return name?row('#'+url,escape(name)):''
 }).join('')
 return title(tr('На этом устройстве','On this device'),tr('Закладки','Bookmarks'))+(entries||tr('Откройте главу или публикацию и нажмите «Сохранить».','Open a chapter or paper and choose Save.'))
}
function paper(id:string){
 const r=papers.find(p=>p.id===id)
 if(!r)return missing()
 const citedBy=papers.filter(p=>meta[p.id]?.cites.includes(id))
 const cites=meta[id]?.cites||[]
 const labels=names(r)
 const refs=(list:string[])=>list.map(k=>link('#paper/'+k,k,'chip')).join(' ')
 return `<article>${link('#library',tr('← Библиотека','← Library'))}
 ${title(r.id+' · '+escape(r.year)+' · '+escape(topic(r.topic_ru)),escape(r['label_'+lang]))}
 ${labels.length?'<details open><summary>'+tr('Авторы','Authors')+' ('+labels.length+')</summary><div class="names">'+labels.map((a,i)=>{
   const orcid=meta[id].authors[i].ORCID
   return link('#library/author/'+encodeURIComponent(a),escape(a))+(orcid?.startsWith('https://orcid.org/')?' '+link(orcid,'ORCID','idlink'):'')
 }).join(' · ')+'</div></details>':''}
 <p>${escape(r.venue_crossref)} ${r.doi?' · DOI '+escape(r.doi):''}</p><p>${escape(tr(r.use_ru,r.note_en))}</p>
 <div class="actions">${link(r.url,tr('Источник','Source')+icon('up'),'primary')}${r.additional_url?link(r.additional_url,tr('Открытая версия','Open version'),'secondary'):''}${saveButton('paper/'+id)}</div>
 ${meta[id]?`<h2>${tr('Связи в каталоге','Within this catalogue')}</h2><p>${tr('Ссылается на','References')} · ${cites.length}</p>${refs(cites)}
 <p>${tr('Цитируют','Cited by')} · ${citedBy.length}</p>${refs(citedBy.map(p=>p.id))}
 <p class="muted">${tr('Только связи DOI из Crossref внутри этой подборки.','Only Crossref DOI matches within this collection.')}</p>`:''}</article>`
}
const selectors=['year','topic_ru','object','author'] as const
const state:Record<string,string>={year:'',object:'',author:'',topic_ru:'',filter:''}
function filterField(key:string,label:string,values:string[]){
 return `<label>${label}<select id="${key}"><option value="">${tr('Все','All')}</option>${values.map(v=>`<option value="${escape(v)}">${escape(key==='topic_ru'?topic(v):v)}</option>`).join('')}</select></label>`
}
function library(){
 const distinct=(values:string[])=>[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,lang))
 return title(papers.length+' · '+tr('Источников','Records'),tr('Библиотека','Library'))+`
 <div class="actions">${link('#bookmarks',icon('bookmark')+tr('Закладки','Saved'),'secondary')}
 ${link('research/library.bib','BibTeX')} ${link('research/library.ris','RIS')} ${link('research/library.csl.json','CSL JSON')}</div>
 <div class="filters"><input id="filter" type="search" aria-label="${tr('Поиск работ','Find works')}" placeholder="${tr('Название, аннотация, DOI, автор…','Title, annotation, DOI, author…')}">
 ${filterField('object',tr('Объект','Visitor'),['1I','2I','3I'])}
 ${filterField('year',tr('Год','Year'),distinct(papers.map(r=>r.year)).reverse())}
 ${filterField('topic_ru',tr('Тема или гипотеза','Topic or hypothesis'),distinct(papers.map(r=>r.topic_ru)))}
 ${filterField('author',tr('Автор','Author'),distinct(papers.flatMap(names)))}</div>
 <div class="line results"><span id="total" role="status"></span><div><button id="reset">${tr('Сбросить','Reset')}</button> <button id="csv">↓ CSV</button> <button id="json">↓ JSON</button></div></div>
 <div id="papers"></div>`
}
function catalogue(){
 if(route().startsWith('library/author/')){
  try{state.author=decodeURIComponent(route().slice(15))}catch{state.author=''}
  for(const key of ['filter','topic_ru','year','object'])state[key]=''
 }
 let filtered:Paper[]=[]
 const draw=()=>{
   filtered=papers.filter(p=>{
    if(!match(corpus[p.id]+' '+fold(topic(p.topic_ru)),state.filter))return false
    if(state.year&&state.year!==p.year||state.topic_ru&&state.topic_ru!==p.topic_ru)return false
    if(state.author&&!names(p).includes(state.author))return false
    const text=fold([p.label_en,p.label_ru,p.topic_ru].join(' '))
    return !state.object||({ '1I':/oumuamua|\b1i\b|2017 u1/.test(text),
      '2I':/borisov|\b2i\b/.test(text),'3I':/\b3i\b|2025 n1/.test(text)} as Record<string,boolean>)[state.object]
   })
   $('total').textContent=tr('Найдено','Results')+' · '+filtered.length+' / '+papers.length
   $('papers').innerHTML=filtered.map(p=>row('#paper/'+p.id,`<small>${p.id} · ${escape(p.year)} · ${escape(topic(p.topic_ru))}</small>${escape(p['label_'+lang])}`)).join('')||tr('Измените запрос или сбросьте фильтры.','Change the query or reset filters.')
   for(const id of ['csv','json'])$<HTMLButtonElement>(id).disabled=!filtered.length
 }
 const init=()=>{
   for(const key of [...selectors,'filter']){
     const el=$<HTMLInputElement>(key)
     el.value=state[key]
     el.oninput=()=>{state[key]=el.value;draw()}
   }
   draw()
 }
 $('reset').onclick=()=>{for(const key in state)state[key]='';init()}
 for(const type of ['csv','json'])$(type).onclick=()=>{
    const data=filtered.map(p=>({...p,authors:names(p).join(' | ')}))
    const csv=(s:string)=>'"'+s.replace(/^(\s*[=+\-@])/,"'$1").replaceAll('"','""')+'"'
    const body=type==='json'?JSON.stringify(data,null,2):'\ufeff'+[Object.keys(data[0]),...data.map(r=>Object.values(r))].map(row=>row.map(csv).join(',')).join('\r\n')
    const a=document.createElement('a')
    a.download='oumuamua-'+archive.version+'.'+type
    a.href=URL.createObjectURL(new Blob([body],{type:type==='csv'?'text/csv;charset=utf-8':'application/json'}))
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 init()
}
function search(){
 dialog.innerHTML=`<div class="line"><h2 id="dialogTitle">${tr('Поиск','Search')}</h2>${tool('close',tr('Закрыть','Close'))}</div>
 <input id="query" type="search" autofocus placeholder="Gaia, 2I, Hubble…" aria-labelledby="dialogTitle"><div id="hits"></div>`
 $('close').onclick=()=>dialog.close()
 const q=$<HTMLInputElement>('query')
 q.oninput=()=>{
   const v=q.value.trim()
   const hits=all.filter(c=>match(contents[c.id],v)).sort((a,b)=>Number(match(fold(b[lang].title),v))-Number(match(fold(a[lang].title),v)))
   const found=papers.filter(p=>match(corpus[p.id],v))
   $('hits').innerHTML=`<small>${tr('Главы','Chapters')} · ${hits.length}</small>${hits.map(c=>row('#read/'+c.id,escape(c[lang].title))).join('')}
     <small>${tr('Библиотека','Library')} · ${found.length}</small>${found.map(p=>row('#paper/'+p.id,escape(p.label_en),p.id)).join('')}`
 }
 q.dispatchEvent(new Event('input'))
 dialog.showModal()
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
main.addEventListener('click',e=>{
 const button=(e.target as HTMLElement).closest<HTMLButtonElement>('button[data-save]')
 if(!button)return
 const id=button.dataset.save!
 if(saved.has(id))saved.delete(id)
 else saved.add(id)
 store('saved',[...saved].join(','))
 button.outerHTML=saveButton(id)
 main.querySelector<HTMLButtonElement>('button[data-save]')?.focus()
})
function render(){
 dialog.close()
 navigation()
 const [key,...rest]=route().split('/'),id=rest.join('/')
 if(key==='main'){history.replaceState(null,'','#home');render();return}
 if(['pass','atlas','guide'].includes(key)){location.replace('explorer.html#'+key);return}
 const views:Record<string,()=>string>={bookmarks,
   home,top:home,objects:()=>title('1I / 2I / 3I',tr('Межзвёздные гости','Interstellar visitors'))+objects()+row('#read/comparison',tr('Сравнение','Comparison'))+row('#read/meteors',tr('Метеоры-кандидаты','Meteor candidates')),
   chapters:index,lab:()=>laboratory(id),library,read:()=>read(docs[id]),paper:()=>paper(id),about
 }
 const content=Object.hasOwn(views,key)?views[key]():missing()
 main.innerHTML=['home','top'].includes(key)?content:'<div class="wrap lower">'+content+'</div>'
 document.title=(main.querySelector('h1,h2')?.textContent||'1I')+' · ʻOumuamua'
 if(key==='library')catalogue()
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
