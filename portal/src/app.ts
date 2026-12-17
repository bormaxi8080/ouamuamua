import DOMPurify from 'dompurify'
import {compare} from './compare'
import {physics} from './physics'
import {observations} from './observations'
import {evidence} from './evidence'
import claims from '../../research/claims.json'
import {supportLink, supportPanel} from './support.js'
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
const facts=()=>evidence(lang,escape)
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
    library:tr('Библиотека','Library'),explore:tr('Ещё','Explore')
  }
  const active=route().split('/')[0]
  const support=['home','top'].includes(active)
    ? `<div class="give"><span>${tr('Поддержать проект','Support the project')}</span>${supportLink(lang)}</div>`
    : ''
  $('header').innerHTML=`<div class="wrap bar">
    <a class="brand" href="#home"><img alt="" src="web/orbit.svg">ʻOumuamua</a>
    <nav id="links">${Object.entries(items).map(([id,name])=>link('#'+id,name,active===id?'on':'')).join('')}</nav>
    <div class="tools">${tool('search',tr('Поиск','Search')+' (/)')}
    ${tool('theme',tr('Сменить тему','Toggle theme'),store('theme')==='light'?'moon':'sun')}
    <button id="lang">${tr('EN','RU')}</button>${tool('menu',tr('Меню','Menu'))}</div>${support}</div>`
  $('menu').setAttribute('aria-controls','links')
  $('menu').setAttribute('aria-expanded','false')
  $('menu').onclick=()=>{const state=$('links').classList.toggle('open');$('menu').setAttribute('aria-expanded',String(state))
    if(state)$('links').querySelector('a')?.focus()}
  $('theme').onclick=()=>{store('theme',store('theme')==='light'?'night':'light');navigation()}
  $('lang').onclick=()=>{lang=lang==='ru'?'en':'ru';store('lang',lang);render()}
  $('search').onclick=search
  $('footer').innerHTML=`<span>ʻOumuamua · v${archive.version}</span>${link("#explore",tr("Разделы","Explore"))}${link('#about',tr('О проекте','About'))}${link(repo+'/blob/main/RIGHTS.md','CC BY 4.0 · MIT')}${link(repo+'/blob/main/CHANGELOG.md','Changelog')}${link(repo,'GitHub '+icon('up'))}${supportLink(lang,true)}`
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
 <div class="wrap lower"><div class="line"><h2>${tr('Межзвёздные гости','Interstellar visitors')}</h2>${link('#compare',tr('Сравнительный атлас','Comparison atlas')+icon('next'))}</div>
 ${objects()}
 <div class="actions shortcuts">${link('#compare/validation/lebedev',tr('Тетраэдры 2I','2I tetrahedra')+icon('next'))}${link('#compare/validation/strips',tr('Два луча 2I','2I beam pair')+icon('next'))}${link('#compare/validation/radii',tr('Пыль Борисова','Borisov dust')+icon('next'))}${link('#compare/validation/uvfield',tr('Поля SWAN','SWAN fields')+icon('next'))}${link('#compare/validation/ethane',tr('Метан и этан','Methane and ethane')+icon('next'))}${link('#compare/validation/crossvisit',tr('Визиты NIRSpec','NIRSpec visits')+icon('next'))}${link('#compare/validation/footprint',tr('Общее поле MIRI','Shared MIRI field')+icon('next'))}${link('#compare/validation',tr('Проверка моделей','Model validation')+icon('next'))}${link('#compare/systematics',tr('Систематические ошибки','Systematic errors')+icon('next'))}${link('#compare/repeat',tr('Погрешности','Uncertainties')+icon('next'))}${link('#compare/calibration',tr('Калибровка','Calibration')+icon('next'))}${link('#compare/retrieval',tr('Физика комы','Coma physics')+icon('next'))}${link('#compare/reduction',tr('Повторный анализ данных','Reanalyse observations')+icon('next'))}${link('#physics',tr('Физические модели','Physical models')+icon('next'))}${link('#observations',tr('Шкала наблюдений','Observation timeline')+icon('next'))}${link('#claims',tr('Проверка чисел','Evidence explorer')+icon('next'))}${link('#gallery',tr('Галерея','Gallery')+icon('next'))}${link('#graph',tr('Граф цитирования','Citation graph')+icon('next'))}${link('#faq',tr('Вопросы и заблуждения','Questions and misconceptions')+icon('next'))}${link('#downloads',tr('PDF и EPUB','PDF and EPUB')+icon('next'))}</div>
 ${motionPanel()}
 <div class="line"><h2>${tr('С чего начать','Where to start')}</h2>${link('#chapters',tr('Все главы','All chapters')+icon('next'))}</div>
 ${['evidence','acceleration','hypotheses','origins','mission'].map(id=>row('#read/'+id,escape(docs[id][lang].title))).join('')}</div>`
}
function objects(){
 return '<div class="grid">'+[
 ['discovery','1I','ʻOumuamua','2017','eso1737b','ESO/K. Meech et al.'],
 ['borisov','2I','Borisov','2019','heic1918a','NASA, ESA, D. Jewitt (UCLA)'],
 ['atlas','3I','ATLAS','2025','heic2509a','NASA, ESA, D. Jewitt, J. DePasquale']
 ].map(([id,num,name,year,img,credit])=>chapter(id,`<img src="img/${img}.jpg" alt="${name} · ${credit}"><div><small>${num} / ${year}</small><h3>${name} ${icon('next')}</h3><span>${credit}</span></div>`,'card')).join('')+'</div>'
}
function readingMode(){
 const advanced=store('depth')==='advanced'
 const ids=advanced?['refit','robustness','gmos','backtrack','mission']:['discovery','orbit','physical-properties','hypotheses','comparison']
 return `<div class="actions"><button id="startMode" aria-pressed="${!advanced}">${tr('Для знакомства','Getting started')}</button><button id="deepMode" aria-pressed="${advanced}">${tr('Методы и расчёты','Methods and analysis')}</button></div>
 <div class="path">${ids.map((id,i)=>row('#read/'+id,(i+1)+' · '+escape(docs[id][lang].title))).join('')}</div>`
}
function index(){
 return title('01 — '+all.length,tr('Исследования','Research'))+readingMode()+Object.entries(groups).map(([g,labels])=>`<h2>${tr(...labels)}</h2>${all.filter(d=>d.group===g).map(d=>row('#read/'+d.id,escape(d[lang].title))).join('')}`).join('')
}
function read(c:Chapter){
 if(!c?.[lang])return missing()
 const doc=c[lang]
 const siblings=all.filter(d=>d.group===c.group)
 const n=siblings.indexOf(c)
 return `<article><div class="crumb">${link('#chapters',tr('Исследования','Research'))} / ${tr(...groups[c.group])}</div>
 <h1>${escape(doc.title)}</h1>${saveButton('read/'+c.id)}${DOMPurify.sanitize(doc.html)}${facts().refs(c.id,true)}
 <div class="actions">${chapter(siblings[(n+1)%siblings.length].id,undefined,'secondary')}</div></article>`
}
function laboratory(id:string){
 if(!Object.hasOwn(experiments,id)) return title('1I',tr('Лаборатория','Laboratory'))+row('#physics',tr('Сравнение физических моделей','Compare physical models'),tr('Четыре опыта','Four tests'))+row('#stations',tr('Обсерватории','Observatories'),'MPC')+
 Object.entries(experiments).map(([key,[a,b,c,d]])=>row('#lab/'+key,tr(a,b),tr(c,d))).join('')
 const [a,b]=experiments[id]
 const table:Record<string,string>={galaxy:'galaxy/encounters',mission:'mission/transfers',spin:'photometry/bannister',flyby:'flyby/events'}
 const data=table[id]?link('data/'+table[id]+'.csv',tr('Таблица CSV','CSV table'),'secondary'):''
 return `<div class="line"><h2>${tr(a,b)}</h2>${link(exp(id),tr('На весь экран','Full screen')+icon('up'))}</div>
 <iframe id="experiment" title="${tr(a,b)}" src="${exp(id)}"></iframe>
 <div class="actions">${chapter(id==='galaxy'?'backtrack':id,tr('Методика и данные','Method and data'),'primary')}${data}${link('#lab',tr('Все модели','All models'),'secondary')}</div>`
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
 ${id==='C43'?link('https://doi.org/10.1038/s41550-021-01367-3',tr('Поправка об аффилиации','Author affiliation correction')):''}
 ${id==='O06'?link('#paper/H18',tr('Пересмотр предела CO в H18','Revised CO conversion in H18')):''}
 ${id==='H18'?chapter('physical-properties',tr('Проверка импульса','Momentum test')):''}
 ${id==='C86'?chapter('atlas',tr('Версии оценки D/H','Compare D/H versions')):''}
 <div class="actions">${link(r.url,tr('Источник','Source')+icon('up'),'primary')}${r.additional_url?link(r.additional_url,tr('Открытая версия','Open version'),'secondary'):''}${saveButton('paper/'+id)}</div>
 ${facts().refs(id)}${facts().changes(id)}
 ${meta[id]?`<h2>${tr('Связи в каталоге','Within this catalogue')}</h2><p>${tr('Ссылается на','References')} · ${cites.length}</p>${refs(cites)}
 <p>${tr('Цитируют','Cited by')} · ${citedBy.length}</p>${refs(citedBy.map(p=>p.id))}
 <p>${link('#graph/'+id,tr('Открыть граф','Show graph'))}</p><p class="muted">${tr('Только связи DOI из Crossref внутри этой подборки.','Only Crossref DOI matches within this collection.')}</p>`:''}</article>`
}
const selectors=['year','topic_ru','object','author'] as const
const state:Record<string,string>={year:'',object:'',author:'',topic_ru:'',filter:''}
function filterField(key:string,label:string,values:string[]){
 return `<label>${label}<select id="${key}"><option value="">${tr('Все','All')}</option>${values.map(v=>`<option value="${escape(v)}">${escape(key==='topic_ru'?topic(v):v)}</option>`).join('')}</select></label>`
}
function library(){
 const distinct=(values:string[])=>[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,lang))
 return title(papers.length+' · '+tr('Источников','Records'),tr('Библиотека','Library'))+`
 <div class="actions">${link('#claims',tr('Проверка чисел','Evidence explorer'))} ${link('#graph','↗ '+tr('Граф цитирования','Citation graph'))} ${link('#authors',tr('Авторы','Authors'))} ${link('#bookmarks',icon('bookmark')+tr('Закладки','Saved'),'secondary')}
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
const claimIndex=claims.map(c=>fold([c.id,c.source,c.version,c.object,c.quantity,c.value,
 String(c.value).replace('.',','),c.unit,c.instrument,c.ru.title,c.en.title,c.ru.note,c.en.note].join(' ')))
function search(){
 dialog.innerHTML=`<div class="line"><h2 id="dialogTitle">${tr('Поиск','Search')}</h2>${tool('close',tr('Закрыть','Close'))}</div>
 <input id="query" type="search" autofocus placeholder="Gaia, 2I, Hubble…" aria-labelledby="dialogTitle"><div id="hits"></div>`
 $('close').onclick=()=>dialog.close()
 const q=$<HTMLInputElement>('query')
 q.oninput=()=>{
   const v=q.value.trim()
   const hits=all.filter(c=>match(contents[c.id],v)).sort((a,b)=>Number(match(fold(b[lang].title),v))-Number(match(fold(a[lang].title),v)))
   const found=papers.filter(p=>match(corpus[p.id],v))
   const numbers=claims.filter((_,i)=>match(claimIndex[i],v))
   $('hits').innerHTML=`<small>${tr('Главы','Chapters')} · ${hits.length}</small>${hits.map(c=>row('#read/'+c.id,escape(c[lang].title))).join('')}
     <small>${tr('Проверка чисел','Evidence explorer')} · ${numbers.length}</small>${numbers.map(c=>row('#claim/'+c.id,escape(c[lang].title),c.source)).join('')}
     <small>${tr('Библиотека','Library')} · ${found.length}</small>${found.map(p=>row('#paper/'+p.id,escape(p.label_en),p.id)).join('')}`
 }
 q.dispatchEvent(new Event('input'))
 dialog.showModal()
}
function downloads(){
 const books=['ru','en'].map(code=>'<h2>'+(code==='ru'?'Русский':'English')+'</h2>'+
   row('output/pdf/oumuamua-'+code+'.pdf',tr('Для печати','Print edition'),'PDF')+
   row('output/pdf/oumuamua-'+code+'.epub',tr('Для электронной книги','Reflowable edition'),'EPUB')).join('')
 return title('v'+archive.version,tr('Книги и данные','Books and data'),tr('В каждом издании 35 глав и карточек. При первом посещении дождитесь сохранения файлов перед отключением сети.','35 chapters and cards per edition. Wait for the offline files to finish downloading before disconnecting.'))+
 '<p role="status" id="offline"></p>'+books+supportPanel(lang,'downloads')+'<h2>'+tr('Материалы','Resources')+'</h2>'+
 row(repo+'/archive/refs/tags/v'+archive.version+'.zip',tr('Полный репозиторий','Complete source archive'),'ZIP')+
 row('#compare/validation/strips',tr('Два луча кометы','Comet beam pair'),'2I · VLT')+
 row('#compare/validation/throughput',tr('Стандарты FORS2','FORS2 standards'),'2I · VLT')+
 row('#compare/validation/aperture',tr('Апертура кометы','Comet aperture'),'2I · VLT')+
 row('#compare/validation/skyboxes',tr('Выбор фона','Sky selection'),'2I · VLT')+
 row('#compare/validation/lebedev',tr('Углы тетраэдра','Tetrahedron angles'),'2I · V/R')+
 row('#compare/validation/tetra-runs',tr('Методы усреднения','Orientation averages'),'2I · V/R')+
 row('#compare/validation/tetra-sizes',tr('Радиусы до шага 2,5 нм','Radii down to 2.5 nm spacing'),'2I · V/R')+
 row('#compare/validation/tetra-area',tr('Доля тетраэдров','Tetrahedron area fraction'),'2I · V/R')+
 row('#compare/validation/radii',tr('Радиусы пыли','Dust radii'),'2I · VLT')+
 row('#compare/validation/scrambles',tr('Восемь серий','Eight runs'),'2I · VLT')+
 row('#compare/validation/axis',tr('Ось цепочки','Chain axis'),'2I · VLT')+
 row('#compare/validation/fractions',tr('Доли в V и R','Fractions in V and R'),'2I · VLT')+
 row('#compare/validation/fors2',tr('Отклик FORS2','FORS2 response'),'2I · VLT')+
 row('#compare/validation/wavelengths',tr('Сетка длин волн','Wavelength grid'),'2I · VLT')+
 row('#compare/validation/orientations',tr('Ориентации частиц','Particle orientations'),'2I · VLT')+
 row('#compare/validation/admixture',tr('Доля агрегатов','Aggregate fraction'),'2I · VLT')+
 row('#compare/validation/lyalpha',tr('Вода и шкала Lyα','Water and the Lyα scale'),'3I · SOHO/SWAN')+
 row('#compare/validation/methane17',tr('Метан и доля дейтерия','Deuterium in methane'),'3I · CH₃D')+
 row('#compare/validation/crossvisit',tr('От визита к визиту','Between visits'),'3I · JWST NIRSpec')+
 row('#compare/validation/footprint',tr('Общее поле MIRI','Shared MIRI field'),'3I · 6.391 μm')+
 row('#compare/validation',tr('Проверка моделей','Model validation'),'G235H · G395H · SWAN · MIRI · FORS2')+
 row('#compare/systematics',tr('Систематические ошибки','Systematic errors'),'NIRSpec · SWAN · MIRI · VLT')+
 row('#compare/repeat',tr('Погрешности','Uncertainties'),'JWST · TD-1 · LYRA · VLT')+
 row('#compare/calibration',tr('Калибровка','Calibration'),'JWST · SWAN · VLT')+
 row('#compare/retrieval',tr('Физика комы','Coma physics'),'3I / ATLAS · 2I / Borisov')+
 row('#compare/reduction',tr('Повторный анализ наблюдений','Reanalyse observations'),'JWST · SWAN · ALMA · VLT')+
 row('#compare/chemistry',tr('Сравнительный атлас','Comparison atlas'),'CSV · JSON')+
 row('#physics',tr('Сравнение физических моделей','Compare physical models'),'CSV · JSON')+
 row('data/physics/recoil.csv',tr('Проверка отдачи газа','Gas recoil scenarios'),'CSV')+
 row('#observations',tr('Архивная фотометрия','Archive photometry'),'WHT · Gemini · HST')+
 row('research/claims.json',tr('Реестр чисел','Numerical claims'),'JSON')+
 row('research/relations.json',tr('Версии и поправки','Versions and corrections'),'JSON')+
 row('research/fulltext.csv',tr('Указатель текстов','Full-text index'),'CSV')+
 row('research/candidate-review.csv',tr('Проверка кандидатов','Candidate review'),'CSV')+
 row('research/doi-status.csv','OpenAlex','CSV')+row('research/crossref-status.csv','Crossref','CSV')+
 row('output/pdf/SHA256SUMS',tr('Контрольные суммы книг','Book checksums'),'SHA-256')+
 row('research/sources.csv',tr('Каталог','Catalogue'),'CSV')+row('research/library.csl.json','CSL JSON')+
 row('research/library.bib','BibTeX')+row('research/library.ris','RIS')
}
let cached=false
function cacheStatus(){
 if(!$('offline'))return
 $('offline').textContent=location.protocol==='file:'?tr('Архив открыт локально.','Reading the extracted archive.'):
 cached?tr('Книги, главы и модели доступны без сети. Внешние источники требуют подключения.','Books, chapters and models are available offline. External references require a connection.'):
 tr('Автономная копия ещё не подтверждена. Для ручной установки доступен ZIP.','Offline storage is unconfirmed. A ZIP is available for manual use.')
}
function about(){
 return title('v'+archive.version,tr('О проекте','About the project'),tr('Открытый атлас наблюдений, гипотез и воспроизводимых расчётов.','An open atlas of observations, competing explanations and reproducible calculations.'))+
 row('explorer.html',tr('Путеводитель и эфемериды','Guide and ephemeris'))+
 row(repo+'/blob/main/analysis/README.md',tr('Воспроизведение расчётов','Reproduction guide'))+
 row(repo+'/blob/main/img/CREDITS.md',tr('Авторы изображений','Image credits'))+
 row(repo+'/blob/main/RIGHTS.md',tr('Лицензии','Licences'))+
 row(repo+'/blob/main/research/portal-dependencies.md',tr('Зависимости сайта и проверка сборки','Site dependencies and build checks'))+
 row('web/dependencies.json',tr('Состав сборки и контрольные суммы','Build inventory and checksums'),'JSON')+
 row(repo+'/blob/main/research/roadmap.md',tr('План развития','Research roadmap (Russian)'))+
 row(repo+'/blob/main/TODO.md','TODO')+row(repo,'GitHub')+supportPanel(lang,'about')
}
function explore(){
 return title('ʻOumuamua',tr('Все разделы','Explore the archive'))+
 [
 ['compare','Сравнительный атлас','Comparison atlas'],['physics','Физические модели','Physical models'],['observations','Шкала наблюдений','Observation timeline'],['claims','Проверка чисел','Evidence explorer'],['read/evidence','Проверка источников','Source review'],['timeline','Хронология наблюдений','Timeline'],['gallery','Снимки и реконструкции','Image gallery'],['graph','Граф цитирования','Citation graph'],
 ['authors','Каталог исследователей','Researcher index'],['stations','Обсерватории и измерения','Observatories and measurements'],
 ['read/glossary','Словарь','Glossary'],['faq','Вопросы и заблуждения','Questions and misconceptions'],
 ['downloads','Скачать книги и данные','Download books and data'],['bookmarks','Закладки','Bookmarks'],['about','О проекте','About']
 ].map(([id,a,b])=>row('#'+id,tr(a,b))).join('')
}
function motionPanel(){
 return `<div class="line"><h2>${tr('Пролёт 2017 года','The 2017 flyby')}</h2>${link('#timeline',tr('Хронология','Timeline')+icon('next'))}</div>
 <section class="motion"><canvas id="track" width="840" height="440" aria-label="${tr('Проекция на эклиптику','Ecliptic projection')}"></canvas><div>
 <small>JPL Horizons · TDB</small><h3 id="stamp"></h3><p id="distance"></p>
 <input id="day" type="range" aria-label="${tr('Дата','Date')}" min="0" max="360" value="216">
 <div class="actions"><button id="move">${tr('Пуск','Play')}</button>${link('#lab/flyby',tr('3D-модель','3D model')+icon('up'))}<a href="img/1i-flyby.gif" download>${tr('Скачать GIF','Download GIF')}</a></div>
 </div></section>`
}
function animateOrbit(){
 const c=$<HTMLCanvasElement>('track'),ctx=c.getContext('2d')!
 const [iso,earth]=collection.positions
 const day=$<HTMLInputElement>('day')
 const extent=(j:number)=>Math.max(...iso.concat(earth).map(v=>Math.abs(v[j])))
 const scale=Math.min(372/extent(0),177/extent(1))
 const xy=([x,y]:number[])=>[c.width/2+scale*x,c.height/2-scale*y]
 const draw=()=>{
   const i=Number(day.value)
   ctx.clearRect(0,0,c.width,c.height)
   const point=(v:number[],color:string,name:string)=>{
     const [x,y]=xy(v)
     ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()
     ctx.font='23px system-ui';ctx.textAlign=x>735?'right':'left';ctx.fillText(name,x+(x>735?-13:13),y-12)
   }
   for(const [n,set] of [iso,earth].entries()){
     const col=n?'#7abaff':'#68e1ca'
     ctx.beginPath()
     set.forEach(v=>{const [x,y]=xy(v);ctx.lineTo(x,y)})
     ctx.strokeStyle=col+'90';ctx.lineWidth=2;ctx.stroke()
     point(set[i],col,n?tr('Земля','Earth'):'1I')
   }
   point([0,0],'#f4c176',tr('Солнце','Sun'))
   $('stamp').textContent=new Date(Date.UTC(2017,8,9+i-180)).toLocaleDateString(lang,{month:'long',day:'numeric',year:'numeric',timeZone:'UTC'})
   $('distance').textContent=tr('От Земли','From Earth')+' · '+Math.hypot(...iso[i].map((v,j)=>v-earth[i][j])).toFixed(3)+tr(' а.е.',' au')
 }
 let running=false,then=0
 const tick=(t:number)=>{
   if(!running||!c.isConnected)return
   if(t-then>85){then=t;day.value=String((+day.value+1)%361);draw()}
   requestAnimationFrame(tick)
 }
 $('move').onclick=()=>{
   running=!running;$('move').textContent=running?tr('Пауза','Pause'):tr('Пуск','Play')
   if(running)requestAnimationFrame(tick)
 }
 day.oninput=draw;draw()
}
const dates=[
 ['2017-09-09','1I','Прохождение перигелия','Perihelion','orbit'],
 ['2017-10-14','1I','Архивный кадр Catalina','Catalina precovery','discovery'],
 ['2017-10-19','1I','Открытие Pan-STARRS1','Pan-STARRS1 discovery','discovery'],
 ['2017-10-25','1I','Классификация меняется после кадров VLT','VLT images change the classification','discovery'],
 ['2017-10-29','1I','Фотометрия Gemini North','Gemini North photometry','gmos'],
 ['2017-11-06','1I','Введено межзвёздное обозначение','Interstellar designation introduced','discovery'],
 ['2017-11-21','1I','Ограничение потока Spitzer','Spitzer flux limit','physical-properties'],
 ['2017-11-28','1I','Радиопоиск MWA','MWA radio search','technosignatures'],
 ['2019-08-30','2I','Геннадий Борисов открывает комету','Gennady Borisov discovers a comet','borisov'],
 ['2019-10-12','2I','Hubble снимает кому','Hubble images the coma','comparison'],
 ['2019-12-08','2I','Перигелий за орбитой Марса','Perihelion beyond Mars','borisov'],
 ['2019-12-15','2I','ALMA наблюдает CO и HCN','ALMA observes CO and HCN','comparison'],
 ['2019-12-28','2I','Минимальное расстояние до Земли','Earth approach','borisov'],
 ['2025-07-01','3I','Первое сообщение ATLAS','First report from ATLAS','atlas'],
 ['2025-07-21','3I','Наблюдения Hubble','Hubble imaging','atlas'],
 ['2025-08-06','3I','Первые спектры JWST в сравнении','First JWST epoch in our comparison','comparison'],
 ['2025-10-29','3I','Перигелий','Perihelion','atlas'],
 ['2025-12-19','3I','Сближение с Землёй','Earth approach','atlas'],
 ['2025-12-22','3I','Повторный спектр NIRSpec','Second NIRSpec epoch','comparison']
]
function timeline(){
 return title('2017 — 2025',tr('Хронология','Timeline'))+row('#observations',tr('Шкала наблюдений 1I','Observation timeline for 1I'),'WHT · Gemini · HST')+filterField('when',tr('Объект','Visitor'),['1I','2I','3I'])+'<div id="events"></div>'
}
function timelineControls(){
 const select=$<HTMLSelectElement>('when')
 const draw=()=>{$('events').innerHTML=dates.filter(r=>!select.value||r[1]===select.value).map(([date,obj,a,b,id])=>
  row('#read/'+id,`<small>${obj} · ${date}</small>${tr(a,b)}`)).join('')}
 select.onchange=draw;draw()
}
const pictures=[
 ['img/eso1737b.jpg','1I · VLT + Gemini South','ESO/K. Meech et al.','https://www.eso.org/public/images/eso1737b/'],
 ['img/heic1918a.jpg','2I · Hubble','NASA, ESA, D. Jewitt (UCLA)','https://esahubble.org/images/heic1918a/'],
 ['img/heic2509a.jpg','3I · Hubble','NASA, ESA, D. Jewitt (UCLA), J. DePasquale (STScI)','https://esahubble.org/images/heic2509a/'],
 ['img/eso1737a.jpg','1I · ESO','ESO/M. Kornmesser','https://www.eso.org/public/images/eso1737a/'],
 ['docs/plots/gmos.svg','Gemini North · GMOS','Col-OSSOS · 2017','#read/gmos'],
 ['docs/plots/fit.svg','1I · A₁','Micheli et al. · 2018','#read/refit'],
 ['figures/orbit.svg','1I · JPL Horizons','JPL · 2017','#read/orbit'],
 ['figures/photometry.svg','1I · Gemini / WHT','Bannister et al. · 2017','#read/physical-properties'],
 ['docs/plots/encounters.svg','Gaia · DR2','ESA / DPAC','#read/backtrack']
]
const kind=(i:number)=>i<3?tr('Наблюдение','Observation'):i===3?tr('Реконструкция','Artist’s impression'):tr('Расчёт','Analysis')
function gallery(){
 return title('01 — 09',tr('Галерея','Gallery'),tr('Выберите изображение для просмотра целиком и перехода к источнику.','Select an image for the full view and source.'))+
 '<div class="grid">'+pictures.map(([file,name,credit],i)=>`<button class="card" data-image="${i}"><img src="${file}" alt="${name}"><div><small>${kind(i)}</small><h3>${name}</h3><span>${credit}</span></div></button>`).join('')+'</div>'
}
function galleryControls(){
 for(const button of document.querySelectorAll<HTMLButtonElement>('[data-image]'))button.onclick=()=>{
  const i=Number(button.dataset.image)
  const [file,name,credit,url]=pictures[i]
  dialog.className='wide'
  dialog.innerHTML=`<div class="line"><h2 id="dialogTitle">${name}</h2>${tool('close',tr('Закрыть','Close'))}</div>
  <img src="${file}" alt="${name}"><p>${kind(i)} · ${credit} ${i<4?link('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0'):''}</p>
  <div class="actions">${link(url,tr('Источник и описание','Source and context'),'primary')}${link(file,tr('Оригинал','Full size'))}</div>`
  $('close').onclick=()=>dialog.close()
  dialog.addEventListener('close',()=>dialog.className='',{once:true})
  dialog.showModal()
 }
}
function authors(){
 return title('Crossref · ORCID',tr('Исследователи','Researchers'),tr('Авторы по написанию имени в каталоге. Тёзки и варианты написания требуют сверки.','Names follow the metadata. Check spelling variants and homonyms before attributing work.'))+
 `<input id="authorq" type="search" aria-label="${tr('Имя','Name')}" placeholder="Micheli, Jewitt…"><div id="people"></div>`
}
function authorsList(){
 const index=new Map<string,number>()
 for(const p of papers)for(const s of new Set(names(p)))index.set(s,(index.get(s)||0)+1)
 const people=[...index].sort(([a,n],[b,m])=>m-n||a.localeCompare(b))
 const q=$<HTMLInputElement>('authorq')
 const draw=()=>{$('people').innerHTML=people.filter(([a])=>match(fold(a),q.value)).map(([a,n])=>row('#library/author/'+encodeURIComponent(a),escape(a),String(n))).join('')}
 q.oninput=draw;draw()
}
function stations(){
 return title('MPC · 209',tr('Обсерватории','Observatories'),tr('Принятые измерения и амплитуда ускорения при исключении каждой станции.','Accepted observations and acceleration fitted after omitting each station.'))+
 `<div class="scroll" tabindex="0"><table><thead><tr><th>MPC</th><th>${tr('Площадка','Site')}</th><th>N</th><th>A₁ ± σ (μm/s²)</th></tr></thead><tbody>${collection.stations.map(r=>`<tr><td>${r.code}</td><td>${escape(r.name)}</td><td>${r.count}</td><td>${(+r.a).toFixed(3)} ± ${(+r.error).toFixed(3)}</td></tr>`).join('')}</tbody></table></div>
 <div class="actions">${chapter('robustness',tr('Как считали','Methods'))}${link('https://minorplanetcenter.net/iau/lists/ObsCodes.html','MPC')}${link('data/fit/sensitivity.csv','CSV')}</div>`
}
function graph(id:string){
 const root=Object.hasOwn(meta,id)?id:'O05'
 const input=papers.filter(p=>meta[p.id])
 return title('Crossref · '+input.length+' DOI',tr('Граф цитирования','Citation graph'),tr('Бирюзовые линии ведут к источникам выбранной работы. Золотые показывают, кто на неё ссылается. На схеме до 12 узлов с каждой стороны. Полные списки доступны в карточке.','Teal links lead to references. Gold links show papers citing the selection. The graph shows up to 12 on each side. Open the record for all links.'))+
 `<select aria-label="DOI" id="focus">${input.map(p=>`<option ${p.id===root?'selected':''} value="${p.id}">${p.id} · ${escape(p.label_en)}</option>`).join('')}</select>${facts().changes(root,true)}<div id="network"></div>`
}
function graphControls(id:string){
 const field=$<HTMLSelectElement>('focus')
 field.onchange=()=>location.hash='graph/'+field.value
 const root=field.value
 const inbound=papers.filter(p=>meta[p.id]?.cites.includes(root)).map(p=>p.id)
 const outbound=meta[root].cites
 let svg='',cards=''
 for(const [i,set] of [inbound,outbound].entries()){
  const x=i?615:85,c=i?'var(--mint)':'var(--gold)'
  const list=set.slice(0,12)
  for(const [j,k] of list.entries()){
   const y=270+(j-(list.length-1)/2)*43
   svg+=`<path d="M350 270 Q${i?521:179} 270 ${x} ${y}" stroke="${c}" fill="none" opacity=".72" stroke-width="2"/>`
   cards+=`<a href="#graph/${k}"><title>${escape(papers.find(p=>p.id===k)!.label_en)}</title><rect x="${x-49}" y="${y-17}" rx="8" width="98" height="34" stroke="${c}" fill="var(--panel)"/><text x="${x}" y="${y+7}">${k}</text></a>`
  }
 }
 $('network').innerHTML=`<div class="line"><span>${tr('Цитируют','Cited by')} · ${inbound.length}</span><span>${tr('Источники','References')} · ${outbound.length}</span></div>
 <svg role="group" aria-label="${root}" viewBox="0 0 700 540" text-anchor="middle">${svg}${cards}<a href="#paper/${root}"><circle cx="350" cy="270" r="55" fill="var(--panel)" stroke="var(--ink)"/><text x="350" y="277">${root}</text></a></svg>
 ${row('#paper/'+root,escape(papers.find(r=>r.id===root)!.label_en))}
 <p class="muted">${tr('Учитываются только совпадения DOI в этой библиотеке. Число рёбер зависит от полноты метаданных.','Only DOI matches within this library are counted. Counts depend on metadata coverage.')}</p>${link('research/citations.dot','Graphviz · DOT')}`
}
function faq(){
 const qa=[
 ['Есть ли фотография поверхности?','Has the surface been photographed?','Телескопы зарегистрировали точку. Рельеф и очертания на популярных иллюстрациях придуманы художниками.','The source was unresolved. Surface detail and outline in popular artwork are illustrative.','physical-properties'],
 ['Гипербола доказывает искусственное происхождение?','Does a hyperbola prove artificial origin?','Она помогает восстановить путь из межзвёздного пространства. Происхождение и устройство тела — отдельные вопросы.','It supports an interstellar path. Origin and construction are separate questions.','orbit'],
 ['Ускорение означает работающий двигатель?','Does extra acceleration mean propulsion?','Наблюдаются отклонения положений от прогноза. Газ и свет тоже переносят импульс.','The positions depart from a gravity prediction. Gas and light can also carry momentum.','hypotheses'],
 ['Почему встречаются разные размеры?','Why are sizes different?','Один и тот же блеск возможен у меньшей светлой и большей тёмной поверхности. Измерения в ИК дают дополнительные ограничения.','A small bright surface can resemble a large dark one. Thermal limits narrow the possibilities.','physical-properties'],
 ['Какая звезда была родительской?','Which star was the parent?','Надёжно установить её не удалось. Результат зависит от лучевых скоростей и модели Галактики.','No host is securely identified. Radial velocities and the Galactic field affect the reconstruction.','backtrack']
 ]
 return title('FAQ',tr('Вопросы и заблуждения','Questions and misconceptions'))+qa.map(([q,e,a,b,id])=>`<details class="qa"><summary>${tr(q,e)}</summary><p>${tr(a,b)}</p>${chapter(id)}</details>`).join('')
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
 const views:Record<string,()=>string>={downloads,bookmarks,explore,gallery,authors,timeline,stations,faq,graph:()=>graph(id),
   home,top:home,objects:()=>title('1I / 2I / 3I',tr('Межзвёздные гости','Interstellar visitors'))+row('#compare',tr('Сравнительный атлас','Comparison atlas'),'1I · 2I · 3I')+objects()+row('#read/comparison',tr('Сравнение','Comparison'))+row('#read/meteors',tr('Метеоры-кандидаты','Meteor candidates')),
   compare:()=>compare(id,lang,escape).panel(),
   physics:()=>physics(id,lang).panel(),
   observations:()=>observations(id,lang,escape).panel(),
   claims:()=>facts().list(id),claim:()=>facts().single(id)||missing(),
   chapters:index,lab:()=>laboratory(id),library,read:()=>read(docs[id]),paper:()=>paper(id),about
 }
 const content=Object.hasOwn(views,key)?views[key]():missing()
 main.innerHTML=['home','top'].includes(key)?content:'<div class="wrap lower">'+content+'</div>'
 document.title=(main.querySelector('h1,h2')?.textContent||'1I')+' · ʻOumuamua'
 if(key==='chapters'){
   for(const id of ['startMode','deepMode'])$(id).onclick=()=>{store('depth',id==='deepMode'?'advanced':'intro');render();$(id).focus()}
 }
 if(key==='downloads')cacheStatus()
 if(key==='library')catalogue()
 if(key==='authors')authorsList()
 if(key==='graph')graphControls(id)
 if(key==='timeline')timelineControls()
 if(key==='compare')compare(id,lang,escape).controls()
 if(key==='physics')physics(id,lang).controls()
 if(key==='observations')observations(id,lang,escape).controls()
 if(key==='gallery')galleryControls()
 if($('track'))animateOrbit()
 main.dataset.route=route()
 main.focus({preventScroll:true})
 scrollTo(0,0)
}
document.querySelector('.skip')!.addEventListener('click',event=>{event.preventDefault();main.focus()})
window.addEventListener('hashchange',render)
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!dialog.open&&!/INPUT|TEXTAREA/.test((e.target as HTMLElement)?.tagName)){e.preventDefault();search()}
 if(e.key==='Escape'&&$('links').classList.contains('open')&&!dialog.open){
   $('links').classList.remove('open')
   $('menu').setAttribute('aria-expanded','false')
   $('menu').focus()
 }
})
dialog.addEventListener('click',e=>{if((e.target as Element).closest('a'))dialog.close()})
render()

if(location.protocol!=='file:'&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{
   cached=true
   cacheStatus()
 }).catch(()=>cacheStatus())
}
