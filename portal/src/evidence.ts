import type {Lang} from './types'
import claims from '../../research/claims.json'
import relations from '../../research/relations.json'

type Claim=typeof claims[number]
const groups=[
 ['physical-properties','Spitzer · CO','Spitzer · CO'],
 ['acceleration','Орбита','Orbit'],
 ['atlas','Изотопы','Isotopes'],
 ['comparison','Газ и вода','Gas and water'],
 ['technosignatures','Радиопоиск','Radio search']
]
const kinds:Record<string,string[]>={
 upper:['Верхний предел','Upper limit'],lower:['Нижний предел','Lower limit'],
 measurement:['Измерение','Measurement'],reported:['По статье','Reported'],
 recalculated:['Пересчёт','Recalculated']
}
const relationsKey:Record<string,string[]>={
 correction:['Поправка издателя','Publisher correction'],conversion:['Пересчёт','Reanalysis'],
 erratum:['Исправление в тексте','In-document correction'],sample:['Отбор данных','Sample selection'],
 model:['Варианты модели','Model variants'],versions:['Версии статьи','Paper versions']
}

export function evidence(lang:Lang, esc:(v:unknown)=>string){
 const tr=(ru:string,en:string)=>lang==='ru'?ru:en
 const label=(labels:string[])=>labels[lang==='ru'?0:1]
 const name=tr('Откуда это известно?','How do we know?')
 const catalogue=tr('Проверка чисел','Evidence explorer')
 const format=(x:number)=>x.toLocaleString(lang,{maximumFractionDigits:5,useGrouping:false})
 function result(c:Claim){
   const prefix=c.kind==='upper'?'&lt; ':c.kind==='lower'?'&gt; ':''
   const plus=c.error_plus, minus=c.error_minus
   const scientific=(x:number)=>x>=1e6?x.toExponential().split('e+').map((s,i)=>i?' × 10<sup>'+s+'</sup>':format(Number(s))).join(''):format(x)
   const errors=plus===null||minus===null?'':plus===minus?' ± '+scientific(plus):' +'+format(plus)+' / −'+format(minus)
   const unit=c.unit==='1'?'':c.unit==='positions'?tr('позиций','positions'):c.unit==='molecules/s'?tr('молекул/с','molecules/s'):c.unit
   return prefix+scientific(c.value)+errors+' '+esc(unit)
 }
 function ref(c:Claim){
   return `<a class="fact-ref" href="#claim/${c.id}">${esc(c[lang].title)} <b>${result(c)}</b></a>`
 }
 function card(c:Claim,single=false){
   const fields=[
     [tr('Версия','Version'),c.version],
     [tr('Где искать','Locator'),c.locator],
     [tr('Наблюдения','Observation'),c.epoch],
     [tr('Инструмент','Instrument'),c.instrument],
     [tr('Апертура или канал','Aperture or channel'),c.aperture??tr('Не применяется','Not applicable')],
     [tr('Модель','Model'),c.model],
     [tr('Уровень','Level'),c.confidence??tr('Не указан для этой величины','Not specified for this quantity')],
     [tr('Дата сверки','Checked'),c.checked]
   ]
   const data='data:application/json;charset=utf-8,'+encodeURIComponent(JSON.stringify(c,null,2))
   return `<section class="fact" data-claim="${c.id}">
    <div class="stamp"><small>${c.object} · ${c.source}</small><strong>${label(kinds[c.kind])}</strong></div>
    <h2><a href="#claim/${c.id}">${esc(c[lang].title)}</a></h2>
    <div class="number">${result(c)}</div>
    <details ${single?'open':''}><summary>${name}</summary>
     <p class="formula">${esc(c.excerpt)}<br><b>${esc(c.formula)}</b></p>
     <p>${esc(c[lang].note)}</p>
     <dl>${fields.map(([field,value])=>`<div><dt>${field}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
     <div class="fact-links"><a href="${esc(c.url)}">${tr('Первоисточник','Original source')} ↗</a>
       <a href="#paper/${c.source}">${tr('Статья','Paper')} ${c.source}</a>
       <a href="#read/${c.chapter}">${tr('Глава','Chapter')}</a>
       ${c.chapter==='comparison'?'<a href="#compare/audit">'+tr('Проверка данных','Data checks')+'</a>':''}
       ${c.id==='methane-journal'?'<a href="https://static-content.springer.com/esm/art%3A10.1038%2Fs41550-026-03002-5/MediaObjects/41550_2026_3002_MOESM1_ESM.pdf#page=5">'+tr('Таблица 2','Table 2')+' ↗</a><a href="https://doi.org/10.5281/zenodo.23246274">Zenodo ↗</a>':''}
       ${c.data?`<a href="${esc(c.data)}">CSV</a>`:''}
     </div>
     <p>${tr('Выполните команду из корня распакованного','Run from the root of the extracted')} <a href="#downloads">${tr('архива проекта','project archive')} (ZIP)</a></p>
     <code>python3 scripts/claims.py ${c.id}</code>
     <div class="fact-links"><a href="${esc(c.calculation)}" download>${tr('Скачать код','Download code')}</a>
       <a href="research/claims.json" download>${tr('Все данные','All data')}</a>
       <a href="${data}" download="${c.id}.json">↓ JSON · ${c.id}</a></div>
     ${c.related.length?`<h3>${tr('Сопоставить','Compare')}</h3>${c.related.map(k=>ref(claims.find(r=>r.id===k)!)).join('')}`:''}
    </details>
   </section>`
 }
 function list(group:string){
   const active=groups.find(g=>g[0]===group)
   const subset=claims.filter(c=>!active||c.chapter===group)
   return `<div class="heading"><small>1I · 3I / ${subset.length}</small><h1>${catalogue}</h1>
     <p>${tr('Раскройте карточку, чтобы сверить число с источником и повторить расчёт. Знаки < и > обозначают границы.','Open a card to check the source and repeat the calculation. The symbols < and > mark bounds.').replace('<','&lt;')}</p></div>
     <div class="fact-tabs">${[['',tr('Все','All'),'All'],...groups].map(([key,ru,en])=>
       `<a href="#claims${key?'/'+key:''}" ${key===(active?.[0]||'')?'aria-current="page"':''}>${tr(ru,en)}</a>`).join('')}</div>
     <div class="fact-grid">${subset.map(c=>card(c)).join('')}</div>
     <div class="actions"><a href="#read/evidence">${tr('Как менялись выводы','Source review')}</a>
      <a href="research/fulltext.csv" download>${tr('Указатель текстов','Full-text index')} · CSV</a>
      <a href="research/candidate-review.csv" download>${tr('Кандидаты','Candidate review')} · CSV</a>
      <a href="https://github.com/bormaxi8080/ouamuamua/blob/main/research/review.md">${tr('Протокол','Review log')}</a></div>`
 }
 function single(id:string){
   const c=claims.find(item=>item.id===id)
   if(!c)return ''
   return `<div class="fact-single"><a href="#claims">← ${catalogue}</a><h1>${esc(c.quantity)}</h1>${card(c,true)}</div>`
 }
 function refs(id:string,chapter=false){
   const subset=claims.filter(c=>chapter?c.chapter===id:c.source===id)
   if(!subset.length)return ''
   return `<div class="references"><h2>${name}</h2>${subset.map(ref).join('')}<a href="#claims">${catalogue} ↗</a></div>`
 }
 function changes(id:string,graph=false){
   const relevant=relations.filter(r=>r.source===id||r.target===id)
   if(!graph&&!relevant.length)return ''
   const items=graph?[...relevant,...relations.filter(r=>!relevant.includes(r))]:relevant
   return `<details class="history"><summary>${tr('Поправки, версии и пересчёты','Corrections, versions and reanalyses')} · ${items.length}</summary>
     <p class="muted">${tr('Эти связи показаны отдельно и не увеличивают счётчик цитирований.','These links are separate from the citation count.')}</p>
     ${items.map(r=>`<div class="revision"><small>${label(relationsKey[r.kind])}</small>
      <a href="#paper/${r.source}">${r.source}</a>${r.target?` → <a href="#paper/${r.target}">${r.target}</a>`:''}
      <p>${esc(r[lang])}</p>
      <div class="fact-links"><a href="${esc(r.url)}">${tr('Сверить источник','Check source')} ↗</a>
      ${[r.first,r.second].map(key=>key?`<a href="#claim/${key}">${esc(claims.find(c=>c.id===key)![lang].title)}</a>`:'').join('')}</div></div>`).join('')}
    </details>`
 }
 return {list,single,refs,changes}
}
