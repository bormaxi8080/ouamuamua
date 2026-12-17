import {forsChoices,forsStudy} from './fors'
import {dustChoices,dustStudy} from './dust-bands'
import type {Lang} from './types'

type Row=Record<string,string>
type Point=[number,number,string?,string?]
type Series={label:string,points:Point[],scatter?:boolean,dx?:number}
const data=collection.comparison
const objects=['1I','2I','3I']
const colours=['var(--mint)','var(--gold)','var(--blue)']
const elem=(id:string)=>document.getElementById('cmp-'+id) as HTMLInputElement
const val=(id:string)=>elem(id).value
const interval=(a:string,b:string)=>a===b?a:a+' – '+b
const selected=(rows:Row[])=>rows.filter(r=>r.role==='primary')
const repo='https://github.com/bormaxi8080/ouamuamua/blob/main/data/comparison/README.md'

export function compare(id:string,lang:Lang,esc:(v:unknown)=>string){
 const tr=(a:string,b:string)=>lang==='ru'?a:b
 const tabs:Row={orbits:tr('Пролёты','Flybys'),chemistry:tr('Наблюдения','Observations'),dust:tr('Пыль 2I','2I dust'),
  validation:tr('Проверка моделей','Model validation'),systematics:tr('Источники ошибок','Systematic errors'),repeat:tr('Погрешности','Uncertainties'),calibration:tr('Калибровка','Calibration'),retrieval:tr('Физика комы','Coma physics'),reduction:tr('Повторный анализ','Reanalysis'),profiles:tr('Кома 3I','3I coma'),audit:tr('Проверка данных','Data checks'),questions:tr('Открытые вопросы','Open questions')}
 const [section,requestedStudy]=id.split('/')
 const mode=Object.hasOwn(tabs,section)?section:'orbits'
 const objNames=['1I / ʻOumuamua','2I / Borisov','3I / ATLAS']
 const au=tr('а.е.','au')
 const days=tr('Сутки от перигелия','Days from perihelion')
 const num=(n:number,d=3)=>n.toLocaleString(lang,{maximumFractionDigits:d,useGrouping:false})
 const fmt=(s:string)=>{
  if(!s)return ''
  if(Math.abs(+s)<1e6)return num(+s,5)
  const [m,e]=Number(s).toExponential().split('e')
  return `${num(+m)} × 10<sup>${Number(e)}</sup>`
 }
 const species=(s:string)=>s==='dust'?tr('пыль','dust'):esc(s).replace(/[234]/g,x=>'₀₁₂₃₄'[+x])
 const measure=(r:Row)=>r.quantity==='12C/13C'?'¹²C/¹³C · '+species(r.species):r.quantity==='ratio'?species(r.species)+'/'+species(r.denominator):esc(r.quantity)+' · '+species(r.species)
 const kinds:Row={interval:tr('Диапазон','Range'),missing:tr('Нет данных','No data'),estimate:tr('Оценка','Estimate'),upper:tr('Предел сверху','Upper bound'),lower:tr('Предел снизу','Lower bound')}
 const amount=(r:Row)=>r.kind==='interval'?interval(r.low,r.high):r.kind==='missing'?kinds.missing:
  (r.kind==='upper'?'&lt; ':r.kind==='lower'?'&gt; ':'')+fmt(r.value)+(r.sigma?' ± '+fmt(r.sigma):'')+(r.unit==='1'?'':' '+esc(r.unit))
 const link=(r:Row)=>`<a href="${esc(r.url)}">${esc(r.source)} · ${esc(r.page)} ↗</a>`
 const table=(title:string,cols:string[],rows:string[][])=>`<div class="scroll" role="region" aria-label="${title}" tabindex="0"><table>
  <caption>${title}</caption><thead><tr>${cols.map(c=>`<th scope="col">${c}</th>`).join('')}</tr></thead>
  <tbody>${rows.map(row=>`<tr>${row.map((c,i)=>(mode==='systematics'||mode==='validation')&&i===0?`<th scope="row">${c}</th>`:`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
 const select=(name:string,label:string,choices:string[][])=>`<label>${label}<select id="cmp-${name}">${choices.map(([value,text])=>
   `<option value="${esc(value)}">${esc(text)}</option>`).join('')}</select></label>`
 const slider=(name:string,label:string,min:number,max:number,v:number)=>
  `<label class="cmp-slider">${label} <b id="cmp-readout"></b><input type="range" id="cmp-${name}" min="${min}" max="${max}" value="${v}"></label>`
 const download=(ext:string,body:string)=>`<a download="atlas-${mode}-${archive.version}.${ext}" id="cmp-${ext}" href="data:${ext==='json'?'application/json':'text/csv'};charset=utf-8,${encodeURIComponent(body)}">${ext.toUpperCase()} ↓</a>`
 const json=(result:object)=>download('json',JSON.stringify({version:archive.version,mode,...result},null,2))
 const status=(s:string)=>{elem('status').textContent=s}

 // Shared coordinates for each stack, with distinct dash patterns as well as colours.
 function plot(title:string,xTitle:string,xs:number[],ys:number[],series:Series[],cursor?:number,logY=false){
  const panelWidth=elem('result').clientWidth
  const width=Math.max(302,Math.min(850,mode!=='profiles'&&innerWidth>800?(panelWidth-28)*.6:panelWidth))
  // Leave room for a shifted first marker beside the y-axis labels.
  const inset=series.some(s=>s.scatter&&(s.dx??0)<0)?8:0
  const x=(v:number)=>46+inset+(width-72-inset)*(v-xs[0])/(xs.at(-1)!-xs[0])
  const y=(v:number)=>155-140*(v-ys[0])/(ys.at(-1)!-ys[0])
  const ticks=ys.map(v=>`<path d="M46 ${y(v)}H${width-26}" stroke="var(--rule)"/><text text-anchor="end" x="39" y="${y(v)+4}">${logY?'1e'+v:num(v)}</text>`)
  const paths=series.map(({scatter,points,dx=0},i)=>{
   const color=colours[i]
   if(scatter)return points.map(([u,v,kind,tip])=>`<g transform="translate(${x(u)+dx} ${y(v)})" fill="${color}" stroke="${color}"><title>${esc(tip)}</title>${kind==='upper'?'<path d="M-5 -4H5L0 5Z" fill="var(--bg)" stroke-width="2"/>':i===1?'<rect x="-3" y="-3" width="6" height="6"/>':'<circle r="3.5"/>'}</g>`).join('')
   return `<polyline points="${points.map(([u,v])=>x(u).toFixed(2)+','+y(v).toFixed(2)).join(' ')}" fill="none" stroke="${color}" stroke-width="2.5" stroke-dasharray="${['none','9 4','3 3'][i]}"/>`
  })
  return `<figure><figcaption>${title}</figcaption><svg role="img" aria-label="${title} · ${xTitle}" viewBox="0 0 ${width} 185">
    ${ticks.join('')}${xs.map(v=>`<text x="${x(v)}" y="177" text-anchor="middle">${num(v)}</text>`).join('')}
    ${cursor===undefined?'':`<path class="cmp-cursor" d="M${x(cursor)} 9V159" stroke="var(--ink)" stroke-dasharray="4 3"/>`}
    ${paths.join('')}</svg><div class="cmp-axis">${xTitle}</div></figure>`
 }
 const legend=(names:string[])=>`<div class="phys-key">${names.map((name,i)=>`<strong style="color:${colours[i]}">${['━━','┅┅','····'][i]} ${name}</strong>`).join('')}</div>`
 const files=(...names:string[])=>names.map(n=>`<a download href="data/comparison/${n}.csv">${n}.csv ↓</a>`).join('')

 const flybyFields=()=>slider('day',days,-179,179,0)+select('gas',tr('Активность','Activity'),['H2O','CO','CO2'].map(s=>[s,species(s)]))
 function flyby(){
  const day=Number(val('day')), gas=val('gas')
  elem('readout').textContent=String(day)
  const series=objects.map(o=>data.orbits.filter(r=>r.object===o))
  const points=selected(data.atlas).filter(r=>r.quantity==='Q'&&r.species===gas&&r.kind!=='missing')
  const atDay=series.map(rows=>rows.find(r=>+r.day===day)!)
  const chart=(field:string)=>series.map((rows,i):Series=>({label:objects[i],points:rows.map(r=>[+r.day,+r[field]])}))
  const activity=objects.map((o):Series=>({label:o,scatter:true,points:points.filter(r=>r.object===o).map(r=>
    [+r.day,Math.log10(+r.value),r.kind,[o,r.start,r.instrument,r.kind,r.value].join(' · ')])}))
  const xs=[-179,-90,0,90,179]
  const title=tr('Расстояние до Солнца','Distance to Sun')+', '+au
  const velocity=tr('Скорость относительно Солнца, км/с','Heliocentric speed, km/s')
  const nearby=objects.map(o=>points.filter(r=>r.object===o&&Math.abs(+r.day-day)<=3))
  const earth=data.events.filter(r=>r.centre==='earth')
  const comparison=atDay.map((r,i)=>{
   const close=earth.find(e=>e.object===r.object.toLowerCase())!
   return [objNames[i],r.tdb.slice(0,10),num(+r.sun_au,4),num(+r.speed_km_s,2),num(+close.au,5)+' · '+close.tdb.slice(0,10)]
  })
  status(days+' '+day+' · '+species(gas))
  return legend(objNames)+`<div class="cmp-flight"><div>${plot(title,days,xs,[0,1,2,3,4,5,6,7],chart('sun_au'),day)}
   ${plot(velocity,days,xs,[0,30,60,90],chart('speed_km_s'),day)}
   ${plot('Q('+species(gas)+') · s⁻¹ · log',days,xs,[22,24,26,28,30],activity,day,true)}</div>
   <div>${atDay.map((r,i)=>`<section><h2 style="color:${colours[i]}">${objNames[i]}</h2>
    <div>${r.tdb.slice(0,10)} TDB</div><strong>${num(+r.sun_au,4)} ${au} · ${num(+r.speed_km_s,2)} ${tr('км/с','km/s')}</strong>
    <p>Q(${species(gas)}) · ±3 ${tr('суток','days')}</p>
    ${nearby[i].map(n=>`<div>${n.start} · ${esc(n.instrument)}<br>${amount(n)} · ${link(n)}</div>`).join('')||tr('Нет точек в этом окне','No points in this window')}</section>`).join('')}</div></div>
   ${table(days+' · '+day,[tr('Объект','Object'),'TDB','r · '+au,tr('Скорость · км/с','Speed · km/s'),tr('Минимум до Земли','Earth minimum')+' · '+au+' · TDB'],comparison)}
   <p>${tr('У каждого объекта свой нулевой день. Точки и квадраты показывают оценки, треугольники — верхние пределы. Пропуски не заполнены. Показаны основные варианты обработки. Окно ±3 суток отсчитывается от середины интервала UT с округлением вниз до даты.','Each object has its own day zero. Circles and squares show estimates, triangles upper bounds. Gaps are left blank. Only primary reductions are shown. The ±3 day window uses the midpoint UT date rounded down.')}</p>
   <p>${tr('Векторы JPL Horizons · интерполяция Эрмита','JPL Horizons vectors · Hermite interpolation')} · <a href="#compare/chemistry">${tr('Проверить измерения','Inspect measurements')} →</a></p>
   <div class="phys-links">${json({day,gas,method:'JPL Horizons · cubic Hermite · TDB',atDay,earthMinima:earth,windowDays:3,nearby:nearby.flat(),activity:points})}${files('orbits','atlas')}</div>`
 }

 const basis:Row={'none':tr('Без ±','No ±'),'statistical':tr('Статистическая','Statistical'),'baseline+1σ':tr('Фон и 1σ','Baseline and 1σ'),
  'total;calibration25':tr('Суммарная · SWAN','Total · SWAN'),'reported':tr('По статье','As published'),'PSG-fit':tr('Подгонка PSG · 1σ','PSG fit · 1σ')}
 const budget=(r:Row)=>r.error_basis==='none'?'':'<br><small>'+basis[r.error_basis]+
   (r.sigma_systematic?'<br>'+tr('В том числе калибровка','Includes calibration')+' · '+fmt(r.sigma_systematic):'')+'</small>'
 const filters:Row={object:tr('Объект','Object'),quantity:tr('Величина','Quantity'),species:tr('Компонент','Component'),
  denominator:tr('Знаменатель','Denominator'),instrument:tr('Прибор','Instrument'),aperture:tr('Апертура / луч','Aperture / beam'),
  error_basis:tr('Погрешность','Uncertainty'),version:tr('Версия работы','Study version'),kind:tr('Результат','Result')}
 const fields=[...Object.keys(filters),'role','from','to','min','max']
 const search=()=>Object.entries(filters).map(([key,label])=>select(key,label,[['',tr('Все','All')],
   ...[...new Set(data.atlas.map(r=>r[key]).filter(Boolean))].sort().map(v=>[v,key==='kind'?kinds[v]:key==='error_basis'?basis[v]:key==='species'?species(v):v==='12C/13C'?'¹²C/¹³C':v])])).join('')+
   select('role',tr('Варианты','Variants'),[['primary',tr('Основные','Primary')],['',tr('Все версии','All versions')],['alternative',tr('Другие','Alternatives')]])+
   [['from',tr('С даты','From')],['to',tr('По дату','To')],['min',tr('От','Min')+', '+au],['max',tr('До','Max')+', '+au]].map(([key,label],i)=>
   `<label>${label}<input id="cmp-${key}" ${i<2?'type="date"':'type="number" step="any" min="0"'}></label>`).join('')+`<button type="reset">${tr('Сбросить','Reset')}</button>`

 function cautions([a,b]:Row[]){
  const notes:string[]=[]
  if(!b)return tr('Отметьте две строки для проверки сопоставимости. При смене фильтра выбор сбрасывается.','Select two rows to check comparability. Changing filters clears the pair.')
  if(a.kind==='interval'||b.kind==='interval')notes.push(tr('Диапазон уже охватывает варианты фона и их статистические ошибки. У него нет единой σ.','The envelope includes the baseline choices and their statistical errors. It has no single σ.'))
  if([a,b].some(r=>r.error_basis==='PSG-fit'))notes.push(tr('У MIRI погрешность подгонки не включает неопределённость скорости газа.','MIRI fit errors exclude gas speed uncertainty.'))
  if(a.source==='C89'&&b.source==='C89')notes.push(tr('Общая абсолютная калибровка SWAN. Её вклад нельзя считать независимым.','SWAN shares an absolute calibration. Its contribution is correlated.'))
  if(a.kind==='missing'||b.kind==='missing')notes.push(tr('Измерение отсутствует. Подставлять ноль нельзя.','An observation is missing. Do not fill with zero.'))
  if([a,b].some(r=>['upper','lower'].includes(r.kind)))notes.push(tr('Граница не даёт точного значения. Сохраните направление неравенства.','A bound has no point estimate. Keep the inequality direction.'))
  if(a.quantity!==b.quantity||a.unit!==b.unit)notes.push(tr('Согласуйте величины и единицы. Проценты делят на 100 для перехода к доле. Для пересчёта потока в Q нужна модель.','Match quantities and units. Divide percent by 100 for a fraction. Converting flux to Q requires a model.'))
  if(a.species!==b.species)notes.push(tr('Разные компоненты. Для сравнения одного вещества выберите одинаковый носитель. Переход между молекулами требует химической модели.','Different components. Match the carrier to compare one substance. Converting between molecules needs a chemical model.'))
  if(a.denominator!==b.denominator)notes.push(tr('Сначала выразите отношения через одну опорную молекулу при согласованных апертурах.','First express both ratios relative to the same molecule at matched apertures.'))
  if(a.denominator&&a.denominator===b.denominator&&a.family===b.family)notes.push(tr('Общий знаменатель. Для ошибки частного требуется ковариация.','Shared denominator. Propagating errors requires covariance.'))
  if(a.family===b.family)notes.push(tr('Данные связаны. Версии и обработки одного наблюдения нельзя усреднять как независимые.','Shared data. Do not average versions and reductions of one observation as independent results.'))
  if(a.instrument!==b.instrument||a.aperture!==b.aperture||a.method!==b.method)notes.push(tr('Сверьте охват комы, метод и отклик прибора.','Match coma coverage, method and instrumental response.'))
  if(a.start!==b.start||a.end!==b.end||a.object!==b.object)notes.push(tr('Проверьте эпоху, расстояние и фазовый угол для каждого объекта.','Check the epoch, distance and phase angle of each object.'))
  return notes.join(' ')||tr('Поля согласованы. Проверьте общие систематические ошибки в первоисточниках.','Fields match. Check the papers for shared systematics.')
 }
 function exportRows(rows:Row[],pair:Row[]){
  const filters=Object.fromEntries(fields.map(key=>[key,val(key)]))
  const meta={release:archive.version,filters:JSON.stringify(filters),pair:pair.map(r=>r.id).join('|')}
  const quote=(s:string)=>'"'+s.replaceAll('"','""')+'"'
  const csv=[[...Object.keys(meta),...Object.keys(data.atlas[0])],...rows.map(r=>[...Object.values(meta),...Object.values(r)])]
  elem('exports').innerHTML=rows.length?json({filters,pair:pair.map(r=>r.id),rows})+download('csv',csv.map(line=>line.map(quote).join(',')).join('\r\n')+'\r\n'):''
  elem('warning').innerHTML=pair.map(r=>`<b>${esc(r.id)} · ${measure(r)} · ${amount(r)}</b><br>`).join('')+cautions(pair)
 }
 function observations(){
  const invalid=(val('from')&&val('to')&&val('from')>val('to'))||
    (val('min')&&val('max')&&+val('min')>+val('max'))||!elem('min').validity.valid||!elem('max').validity.valid
  const rows=invalid?[]:data.atlas.filter(r=>[...Object.keys(filters),'role'].every(k=>!val(k)||r[k]===val(k))&&
   (!val('from')||r.end>=val('from'))&&(!val('to')||r.start<=val('to'))&&
   (!val('min')||+r.r_max>=+val('min'))&&(!val('max')||+r.r_min<=+val('max')))
  status(invalid?tr('Проверьте границы диапазонов','Check the range boundaries'):tr('Строк в выборке','Matching rows')+' · '+rows.length+' / '+data.atlas.length)
  const result=elem('result')
  result.innerHTML=`<div id="cmp-exports" class="phys-links"></div><div id="cmp-warning" role="status"></div>`
  if(!rows.length){result.innerHTML+=tr('Измените фильтры или сбросьте выбор.','Change filters or reset the selection.');return}
  result.innerHTML+=table(tr('Даты UT · совпадение по пересечению интервалов','UT dates · intervals match on overlap'),
   [tr('Пара','Pair'),tr('Объект','Object')+' · UT',filters.quantity,filters.kind,filters.instrument+' · '+filters.aperture,
    tr('Метод · версия','Method · version'),tr('Источник','Source')],rows.map(r=>[
    `<input type="checkbox" value="${esc(r.id)}" aria-label="${tr('Сравнить','Compare')} ${esc(r.id)}">`,
    `<b>${r.object}</b> · ${interval(r.r_min,r.r_max)} ${au}<br>${interval(r.start,r.end)}${r.ut?' '+r.ut:''}`,
    measure(r),amount(r)+budget(r),`${esc(r.instrument)}<br>${esc(r.aperture)}`,
    `${esc(r.method)} ${r.phase_deg?r.phase_deg+'° '+r.flag:''}<br>${esc(r.version)}${r.role==='alternative'?' · '+tr('вариант','alternative'):''}`,link(r)]))
  const boxes=Array.from(result.querySelectorAll<HTMLInputElement>('input'))
  function check(){
   const pair=rows.filter((_,i)=>boxes[i].checked)
   boxes.forEach(b=>b.disabled=pair.length===2&&!b.checked)
   exportRows(rows,pair)
  }
  boxes.forEach(b=>b.onchange=check)
  check()
 }
 function dust(){
  const byArea=val('weight')==='area', field=byArea?'area_relative':'count_relative'
  const curves=['100','1000'].map((m):Series=>({label:m,points:data.dust.filter(r=>r.mode_um===m).map(r=>[Math.log10(+r.radius_um),+r[field]])}))
  return `<div class="cmp-flight"><div>${legend(['0.1 mm','1 mm'])}
   ${plot(byArea?'a² dn/da · relative':'dn/da · relative','log₁₀(a / μm)',[1,2,3,4],[0,.25,.5,.75,1],curves)}
   ${legend(['V','R','I'])}
   ${plot(tr('Поляризация Pᵣ, %','Polarisation Pᵣ, %'),tr('Фазовый угол, °','Phase angle, °'),[18,21,24,27,30],[-2,0,2,4,5],
     ['V','R','I'].map((label):Series=>({label,points:data.polarimetry.filter(r=>r.band===label).map((r):Point=>[+r.phase_deg,+r.Pr_pct]).sort((a,b)=>a[0]-b[0])})),28.2)}</div>
   <div>${table(tr('Интерполяция при 28,2°','Interpolation at 28.2°'),[tr('Фильтр','Band'),'α (°)','Pᵣ (%)'],
   data.phase.map(r=>[r.band,interval(r.from_deg,r.to_deg),num(+r.Pr_interpolated_pct,2)]))}
   <p>${tr('ALMA наблюдала 3 декабря 2019 года. Для этого угла интерполированы более поздние измерения VLT. Линии соединяют наблюдения одного фильтра. Для I одно наблюдение отмечено b.','ALMA observed on 3 December 2019. Later VLT data are interpolated at that angle. Lines join observations in one filter. One endpoint in I has flag b.')}</p>
   <p>${tr('Мода 1 мм лучше описывает миллиметровый спектр. Взвешивание по площади сдвигает максимум к 2,332 мм. Для вывода о поляризации нужна модель рассеяния.','The 1 mm mode fits the millimetre spectrum better. Area weighting shifts its peak to 2.332 mm. Predicting polarisation requires a scattering model.')}</p>
   <a href="https://arxiv.org/pdf/2104.13545v1#page=12">Yang et al. · S1 ↗</a> · <a href="https://www.nature.com/articles/s41467-021-22000-x#Tab1">Bagnulo et al. ↗</a></div></div>
   ${table('VLT/FORS2',['UT','α (°)',tr('Фильтр','Band'),'Pᵣ (%)',tr('Пометка','Flag')],data.polarimetry.map(r=>[r.date+' '+r.ut,r.phase_deg,r.band,r.Pr_pct+' ± '+r.error_pct,r.flag||'—']))}
   <p>${tr('a — часть экспозиций отброшена из-за звезды. b — плохое качество изображения и плотное звёздное поле.','a — exposures lost to a star. b — poor seeing in a crowded field.')}</p>
   <div class="phys-links">${json({field,method:'Divine · linear radius',phase:data.phase,polarimetry:data.polarimetry,dust:data.dust})}${files('phase','dust','polarimetry')}</div>`
 }

function profiles(){
  const j=+val('sector'),theta=-172.5+15*j
  elem('sector').setAttribute('aria-valuetext',num(theta)+'°')
  elem('readout').textContent=num(theta)+'°'
  const curves=['H2O','CO2','dust'].map((label):Series=>({label,points:data.miri.filter(r=>r.species===label).map(r=>[+r.azimuth_deg,+r.relative])}))
  const water=['miri-water1','swan-15'].map(key=>data.atlas.find(r=>r.id===key)!)
  return `${legend(curves.map(c=>species(c.label)+' · '+num(c.points[j][1])))}
   ${plot(tr('Относительная яркость','Relative brightness'),tr('Азимут от севера к востоку, °','Azimuth east of north, °'),[-180,-90,0,90,180],[.5,.6,.7,.8,.9,1],curves,theta)}
   <p>${tr('Кольцо радиусом 0,8–1,5″. У каждой кривой свой максимум. Вода измерена 16 декабря 2025 года, CO₂ и пыль — 27 декабря. Максимумы секторов приходятся на −52,5° для воды и пыли и −82,5° для CO₂. Разницу нельзя однозначно приписать химии.','Annulus at radii 0.8–1.5″. Each curve has its own peak. Water was observed on 16 December 2025, CO₂ and dust on 27 December. Water and dust peak at −52.5°, CO₂ at −82.5°. Chemistry alone cannot be inferred from this offset.')}
   <a href="https://arxiv.org/pdf/2601.22034v2#page=14">MIRI · ${tr('Рисунок','Fig.')} 7 ↗</a></p>
   ${table(tr('Вода · 16 декабря 2025','Water · 16 December 2025'),[filters.instrument,filters.aperture,'Q(H₂O)',tr('Источник','Source')],water.map(r=>[r.instrument,r.aperture,amount(r),link(r)]))}
   <p>${tr('Оценка SWAN выше в 2,99 раза. MIRI выделяет кольцо радиусом около 1300–1960 км. SWAN регистрирует водород на масштабах миллионов километров с запаздыванием. Делением этих величин нельзя измерить долю воды от удалённых зёрен.','SWAN gives a rate 2.99 times higher. MIRI samples a ring at about 1300–1960 km. SWAN detects hydrogen on scales of millions of kilometres with a time lag. Their quotient cannot measure the water fraction from distant grains.')}</p>
   <div class="phys-links">${json({method:'C106 Fig. 7 · 15° sectors · separate peak normalisation',theta,profile:data.miri,water})}${files('miri')}</div>`
 }
 const questions=[
  ['1I',tr('Какой газ мог остаться незамеченным?','Which gas could have escaped detection?'),
   tr('Spitzer ограничил поток в одном канале. Две конверсии в Q(CO) различаются в сто раз. Для оценки отдачи нужны время жизни молекул, скорость истечения и геометрия струи. Данных о D/H здесь нет.','Spitzer constrained one band. Two conversions to Q(CO) differ by a factor of 100. Recoil depends on lifetimes, outflow speed and jet geometry. No D/H measurement is available here.'),'claim/co-revised'],
  ['2I',tr('Могут ли одни зёрна объяснить оба сигнала?','Can the same grains explain both signals?'),
   tr('У 13 из 60 смесей знак поляризации в V при 18,06° отрицательный. Но даже лучшая по сумме квадратов модель плохо воспроизводит оптическую серию. Как повлияют форма и распределение состава?','13 of 60 mixtures give negative V polarisation at 18.06°. Even the lowest-scoring model fits the optical series poorly. How would grain shapes and material mixtures change it?'),'compare/reduction'],
  ['3I',tr('Какая часть воды образуется вдали от ядра?','How much water comes from extended sources?'),
   tr('Для MIRI сходный профиль дают насыщение линий у ядра и высвобождение воды вдали от него. Ноябрьская нормировка SWAN даёт медианную ошибку 58,2% в декабре при степенной истории и радиусе 5 млн км. Нужна совместная проверка по отдельным линиям и сенсорам.','Line saturation and extended water release can give similar MIRI profiles. A November scale misses December SWAN rates by a median absolute 58.2% with a power-law history and a 5 million km radius. Separate lines and sensors could help distinguish the cases.'),'compare/reduction'],
  ['3I',tr('Почему расходятся числа в одной статье?','Why do figures in one paper disagree?'),
   tr('В таблице 1 Roth и соавторов для 23 декабря CO₂/H₂O = 1,03 ± 0,08. Частное из §4.1 равно 42,4/44,4 ≈ 0,955. До уточнения используем таблицу и сохраняем обе версии. Для второй оценки неизвестна ковариация.','Roth et al. Table 1 gives CO₂/H₂O = 1.03 ± 0.08 on 23 December. Section 4.1 implies 42.4/44.4 ≈ 0.955. We use the table and retain both pending clarification. The second estimate lacks a covariance.'),'read/comparison']
 ]
 const studies:Row={carbon:tr('Изотопы углерода','Carbon isotopes'),methane:tr('Метан · четыре редакции','Methane · four editions'),
  co:tr('Спектр CO','CO spectrum'),water:tr('Вода · MIRI и SWAN','Water · MIRI and SWAN'),dust:tr('Пыль · ALMA и VLT','Dust · ALMA and VLT')}
 const reductions:Row={maps:tr('Карты SOHO/SWAN','SOHO/SWAN maps'),beam:tr('Размытие MIRI','MIRI blurring'),
  masks:tr('Веса и маски метана','Methane weights and masks'),grains:tr('Смеси пыли 2I','2I dust mixtures'),clock:tr('Время JWST','JWST timing'),
  ring:tr('Кольцо NIRSpec','NIRSpec annulus')}
 const retrievals:Row={temperature:tr('Карта воды','Water map'),ratio23:tr('CO₂ и вода','CO₂ and water'),
  isotopes:tr('Дейтерий в метане','Deuterium in methane'),star:tr('Звезда и кома','Star and coma'),
  hydrogen:tr('Водород SWAN','SWAN hydrogen'),cluster:tr('Агрегаты пыли 2I','2I dust aggregates')}
 const calibrations:Row={blocks:tr('Две обработки JWST','Two JWST reductions'),visits:tr('Пять визитов','Five visits'),
  influence:tr('Метан по каналам','Methane channels'),depth:tr('Линии MIRI','MIRI lines'),
  scan:tr('SWAN · архив 2.10','SWAN · 2.10 archive'),precision:tr('Поляризация 2I','2I polarisation')}
 const validation:Row={noise:tr('Прогноз шума','Noise prediction'),gls:tr('Вода и корреляции','Water and correlations'),
  crossvisit:tr('Перенос между визитами','Across visits'),masking:tr('Линии в полосе воды','Water band masks'),
  uvfield:tr('Поля и лучи SWAN','SWAN fields and rays'),swanfit:tr('Соседи и прогноз SWAN','SWAN field prediction'),
  swanhistory:tr('Отклик SWAN по годам','SWAN response over time'),lyalpha:tr('Вода и шкала Lyα','Water and the Lyα scale'),
  strips:tr('Два луча 2I','2I beam pair'),throughput:tr('Стандарты FORS2','FORS2 standards'),
  aperture:tr('Апертура кометы 2I','2I comet aperture'),skyboxes:tr('Фон кометы 2I','2I sky selection'),
  lebedev:tr('Тетраэдр · углы','Tetrahedron · angles'),'tetra-runs':tr('Тетраэдр · повороты','Tetrahedron · rotations'),
  'tetra-sizes':tr('Тетраэдр · радиусы','Tetrahedron · radii'),'tetra-area':tr('Тетраэдр · доля','Tetrahedron · fraction'),
  fors2:tr('Отклик FORS2','FORS2 response'),wavelengths:tr('Сетка длин волн 2I','2I wavelength grid'),
  radii:tr('Радиусы пыли 2I','2I dust radii'),scrambles:tr('Восемь серий 2I','Eight runs for 2I'),
  axis:tr('Ось цепочки 2I','2I chain axis'),fractions:tr('Доли в двух полосах 2I','2I fractions in both bands'),
  orientations:tr('Ориентации частиц 2I','2I particle orientations'),admixture:tr('Доля агрегатов 2I','2I aggregate fraction'),
  ethane:tr('Этан в спектре CH₃D','Ethane in the CH₃D spectrum'),
  dispersion:tr('Шкала NIRSpec','NIRSpec dispersion'),methane17:tr('Чувствительность D/H','D/H sensitivity'),
  precision23:tr('CO₂/H₂O и округление','CO₂/H₂O and rounding'),
  lines:tr('Совмещение линий','Line registration'),standards:tr('Прогноз SWAN','SWAN predictions'),
  exposures:tr('Экспозиции MIRI','MIRI exposures'),
  footprint:tr('Общее поле MIRI','Shared MIRI field'),response:tr('Ширина линий MIRI','MIRI line width'),
  excitation:tr('Тушение в коме','Coma quenching'),filters:tr('Полосы VLT','VLT passbands')}
 const systematics:Row={kernels:tr('Построение кубов JWST','JWST cube construction'),shifts:tr('Сдвиг примесей','Contaminant shifts'),
  seasons:tr('Сезоны и датчики SWAN','SWAN seasons and detectors'),transport:tr('Скорость и поглощение','Velocity and absorption'),
  neighbors:tr('Соседние линии','Nearby transitions'),sampling:tr('Размеры и состав пыли','Dust sizes and composition')}
 const repeats:Row={timing:tr('Время SWAN и Солнце','SWAN and the Sun'),stars:tr('Опорные звёзды','Reference stars'),
  pointings:tr('Четыре положения JWST','Four JWST pointings'),edge:tr('Край маски метана','Methane mask edge'),
  fluor:tr('Смеси линий MIRI','MIRI blends'),orders:tr('Пыль и ориентация','Dust orientation')}
 const analysisMode=mode==='reduction'||mode==='retrieval'||mode==='calibration'||mode==='repeat'||mode==='systematics'||mode==='validation'
 const menu=mode==='validation'?validation:mode==='systematics'?systematics:mode==='repeat'?repeats:mode==='calibration'?calibrations:mode==='retrieval'?retrievals:mode==='reduction'?reductions:studies
 const auditFields=()=>select('study',tr('Проверка','Study'),Object.entries(menu))+'<div id="cmp-settings"></div>'
 function configureStudy(){
  const list=(key:string,label:string,values:string[])=>select(key,label,values.map(s=>[s,s]))
  const centering=select('centering',tr('Центр','Centre'),[['profile',tr('По профилю','Fitted profile')],['integer',tr('С округлением','Rounded')],['alternate',tr('Другая полоса','Alternate band')]])
  const anchor=select('anchor',tr('Центр отсчёта','Registration'),[['peak',tr('По континууму','Continuum')],['track',tr('По FITS','FITS position')]])
  const model=select('model',tr('Ошибки','Noise model'),[['joint',tr('Совместная','Joint')],['clean',tr('Без повторных пиков при обучении','Peaks removed in training')],['diagonal',tr('Диагональная','Diagonal')]])
  const widths=['0.75','0.55','0.65','0.85','0.95']
  const sensors=[['1','SU+Z'],['-1','SU−Z']]
  const starChoice=select('field',tr('Звезда','Star'),[['10Lac','10 Lac'],['EtaUMa','η UMa']])
  const trials=[['aperture/0',tr('Апертура 2°','2° aperture')],...['flat','raw'].flatMap(k=>widths.map(w=>[k+'/'+w,
   (k==='raw'?tr('Исходные','Raw'):tr('С выравниванием','Pixel corrected'))+' · σ '+num(+w)+'°']))]
  const choices:Row={
   ...forsChoices(tr,select),
   ...dustChoices(tr,num,select),
   crossvisit:select('target',tr('Визиты','Visits'),[['71','007 → 071'],['72','007 → 072'],['73','007 → 073'],['74','007 → 074'],['6',tr('005 → 006 · фон','005 → 006 · sky')]])+
    select('part',tr('Диапазон','Band'),[['test',tr('Контрольный','Test')],['train',tr('Как при обучении','Training wavelengths')],['lines',tr('Полоса линий','Line band')]])+
    model+select('measure',tr('Масштаб','Scaling'),[['calibrated',tr('По опорному визиту','From reference visit')],['raw',tr('Без поправки','Unscaled')]]),
   masking:model+select('quantity',tr('Показатель','Quantity'),[['Q27','Q · 10²⁷ s⁻¹'],['opr','OPR'],['T_K','T · K'],['chi2_red','χ²ν']]),
   uvfield:starChoice+list('epoch',tr('Год','Year'),['2020','2015','2025'])+select('sensor',tr('Датчик','Sensor'),sensors)+
    select('band',tr('Полоса TD-1','TD-1 band'),[['1565',num(156.5)+' nm'],['1965',num(196.5)+' nm']]),
   swanfit:starChoice+select('sigma',tr('Ширина σ','Width σ'),widths.map(w=>[w,num(+w)+'°']))+
    select('pixels',tr('Элементы датчика','Detector pixels'),[['flat',tr('С выравниванием','Pixel corrected')],['raw',tr('Исходные','Raw')]])+
    select('band',tr('Модель соседей','Neighbour model'),[['uv1565',num(156.5)+' nm'],['uv1965',num(196.5)+' nm']]),
   swanhistory:select('trial',tr('Метод','Method'),trials),
   lyalpha:select('scale',tr('Шкала Lyα','Lyα scale'),[['paper/0',tr('По статье','Paper')+' · 3.2 / 4.1'],['map/0',tr('Исходная карта','Original map')],...trials])+
    select('sun',tr('Солнечный поток','Solar flux'),[['EXIS','EXIS'],['LYRA','LYRA'],['scaled',tr('LYRA с поправкой','Rescaled LYRA')]]),
   ethane:select('block',tr('Каналы CH₃D','CH₃D channels'),Array.from({length:11},(_,i)=>[String(100-i*10),(100-i*10)+'–'+(109-i*10)])),
   dispersion:select('profile',tr('Подгонка линий','Line fit'),[['linear',tr('Линейный фон','Linear baseline')+' · ±3.4 nm'],
    ['wide',tr('Широкое окно','Wide window')+' · ±4 nm'],['curve',tr('Квадратичный фон','Quadratic baseline')],['weighted',tr('Веса по ошибкам','Error weights')]]),
   methane17:select('input',tr('Вход CH₃D','CH₃D input'),[['archive',tr('Архив','Archive')],['flux',tr('Поток из кода','Notebook flux')],
    ['sigma',tr('Ошибки из кода','Notebook errors')],['both',tr('Оба из кода','Both from notebook')]])+
    select('mask',tr('Маска','Mask'),[['soft',tr('Веса архива','Archive weights')],['cut',tr('Убрать подавленные','Drop suppressed')],['edge',tr('Убрать также край','Also drop edge')]])+
    list('degree',tr('Степень фона','Baseline degree'),['2','3','4']),
   precision23:select('units',tr('Шкала','Units'),[['percent',tr('Проценты','Percent')],['fraction',tr('Отношение','Ratio')]]),
   footprint:anchor+list('feature','λ · μm',['6.391','6.049','6.117','6.185','6.345','6.492'])+
    select('blank',tr('Фон','Sky'),[['both',tr('Средний','Mean')],['first','1'],['second','2'],['none',tr('Без вычитания','None')]]),
   response:anchor+list('temp','T · K',['10','15','20','30','40'])+
    select('lsf',tr('Ширина','Width'),[['nebula','H I · 1.854 nm'],['low','H I · 1.751 nm'],['high','H I · 1.899 nm'],['free',tr('По комете','Comet fit')]])+
    select('region',tr('Апертура','Aperture'),[['ring',tr('Кольцо','Annulus')],['core',tr('Центр','Core')]]),
   excitation:select('rate',tr('Тушение, см³/с','Quenching, cm³/s'),[['1e-09','10⁻⁹'],['1e-10','10⁻¹⁰'],['0','0']])+
    select('nodes',tr('Узлы вдоль луча','Line of sight nodes'),[['128','128'],['64','64']]),
   noise:select('sample',tr('Участок спектра','Spectral interval'),[['test','2.525–2.560 μm'],['train','2.480–2.515 μm']]),
   gls:select('weight',tr('Модель шума','Noise model'),[['joint',tr('Совместная','Joint')],['separable',tr('Разделимая','Separable')],['diagonal',tr('Независимая','Independent')]]),
   lines:list('excitation','T · K',['34','27','41'])+list('fwhm','FWHM · nm',['1.32','1.2','1.44'])+
    list('poly',tr('Степень фона','Baseline degree'),['3','2']),
   standards:select('unit',tr('Датчик','Sensor'),[['1','SU+Z'],['-1','SU−Z']])+list('year',tr('Год','Year'),['2020','2015','2025'])+
    select('tilt',tr('Наклон отклика','Response tilt'),[['0','0'],['-0.25','−25%'],['0.25','+25%']]),
   exposures:list('feature','λ · μm',['6.391','6.049','6.117','6.185','6.345','6.492'])+
    select('blank',tr('Фон','Sky'),[['both',tr('Средний','Mean')],['first','1'],['second','2'],['none',tr('Без вычитания','None')]])+
    select('centre',tr('Сдвиг центра','Centre offset'),[['base','0'],['right','+x'],['left','−x'],['up','+y'],['down','−y']]),
   filters:select('grid',tr('Порядок / радиусы','Order / radii'),[['10/9','10 / 9'],['10/5','10 / 5'],['8/5','8 / 5']])+
    list('angles',tr('Ориентации','Rotations'),['256','128'])+
    select('dustpart',tr('Доля площади','Area share'),[['0.5','50%'],['0.2','20%'],['0.05','5%']]),
   kernels:select('kernel',tr('Интерполяция','Interpolation'),[['drizzle','Drizzle'],['emsm','EMSM'],['msm','MSM']])+
    select('kind',tr('Корреляция','Correlation'),[['both',tr('Пространство и спектр','Spatial and spectral')],['diagonal',tr('Без связи','Independent')],['space',tr('Пространство','Spatial')],['spectrum',tr('Спектр','Spectral')]]),
   shifts:select('species',tr('Сдвигать','Shift'),[['all',tr('Все примеси','All contaminants')],['CH3OH','CH₃OH'],['H2CO','H₂CO'],['OH','OH']])+
    select('interpolation',tr('Метод','Method'),[['linear',tr('Линейный','Linear')],['pchip','PCHIP']]),
   seasons:select('unit',tr('Датчик','Sensor'),[['1','SU+Z'],['-1','SU−Z']])+list('year',tr('Год','Year'),['2025','2015'])+
    list('detector',tr('Элемент','Pixel'),Array.from({length:25},(_,i)=>String(i)))+
    select('tilt',tr('Наклон отклика','Response tilt'),[['0','0'],['-0.25','−25%'],['0.25','+25%']]),
   transport:list('speed','b · km/s',['0.3','0.15','0.6'])+list('birth',tr('Масштаб, км','Scale, km'),['0','500','2000']),
   neighbors:list('cold','T · K',['10','50','100'])+list('resolution',tr('Ширина, нм','FWHM, nm'),['2','1.8','2.2'])+
    select('wings',tr('Профиль','Profile'),[['G',tr('Гауссов','Gaussian')],['wings',tr('С крыльями','With wings')]]),
   sampling:select('carbonvol',tr('Графит','Graphite'),[['0','0%'],['0.25','25%']])+
    select('quadrature',tr('Веса','Weights'),[['interval',tr('По ширине интервала','Interval width')],['nodes',tr('По узлам','Discrete nodes')]])+
    select('dustpart',tr('Доля площади','Area share'),[['0.5','50%'],['0.2','20%'],['0.05','5%']]),
   timing:select('solar',tr('Солнечный ряд','Solar series'),[['EXIS','GOES-18'],['LYRA','PROBA2 / LYRA'],['scaled',tr('LYRA с поправкой масштаба','Rescaled LYRA')]])+
    select('kappa','κ',[['adjusted',num(1.28)],['Q28','1']]),
   stars:select('sensor',tr('Датчик','Sensor'),[['both',tr('Оба','Both')],['1','SU+Z'],['-1','SU−Z']]),
   pointings:centering+select('quantity',tr('Величина','Quantity'),[['T_K','T · K'],['opr','OPR'],['Q27','Q · 10²⁷ s⁻¹']]),
   edge:centering+list('point',tr('Визит','Visit'),['7','71','72','73','74']),
   fluor:list('lsf',tr('Ширина, нм','FWHM, nm'),['2','1.8','2.2'])+
    select('halo',tr('Источник воды','Water release'),[['nucleus',tr('У ядра','Nucleus')],['km500','500 km'],['km2000','2 000 km']]),
   orders:select('geometry',tr('Форма','Shape'),[['tetra',tr('Тетраэдр','Tetrahedron')],['chain',tr('Цепочка','Chain')]])+
    select('mixture',tr('Радиусы, мкм','Radii, μm'),[['extended','0.08–0.28'],['previous','0.08–0.20'],['single_size','0.28']])+
    select('portion',tr('Доля площади','Area share'),[['0.5','50%'],['0.2','20%'],['0.05','5%']]),
   blocks:select('quantity',tr('Величина','Quantity'),[['T_K','T · K'],['opr','OPR'],['Q27','Q · 10²⁷ s⁻¹']])+
    list('block',tr('Сторона блока · 0,1″','Block side · 0.1″'),['4','1','2','6']),
   visits:list('poly',tr('Степень фона','Baseline degree'),['2','3'])+
    select('thin','CO₂',[['0',tr('С поглощением','With opacity')],['1',tr('Тонкий слой','Optically thin')]]),
   influence:select('floor',tr('Добавка к ошибке','Added uncertainty'),[['0','0%'],['0.02','2%'],['0.05','5%']])+
    select('rank',tr('Сортировка','Rank by'),[['delta_pp','|Δ D/H|'],['share','χ²']]),
   depth:list('rho','ρ · ″',['0.25','1.25'])+list('width','b · km/s',['0.3','0.15','0.6']),
   scan:list('goes','GOES',['18','19'])+
    select('lag',tr('Солнечная долгота','Solar longitude'),[['0',tr('Без сдвига','No shift')],['1',tr('Со сдвигом','Shifted')]])+
    select('scale','κ',[['adjusted',num(1.28)],['Q28','1']]),
   precision:select('geometry',tr('Форма','Shape'),[['tetra',tr('Тетраэдр','Tetrahedron')],['chain',tr('Цепочка','Chain')]])+
    select('graphite',tr('Графит','Graphite'),[['0','0%'],['0.25','25%']])+
    select('fraction',tr('Доля площади малых','Small grain area'),[['0.05','5%'],['0.2','20%'],['0.5','50%']]),
   temperature:select('layer',tr('Карта','Map'),[['T_K',tr('Температура, К','Temperature, K')],['opr',tr('Орто / пара','Ortho / para')],['N18','N · 10¹⁸ m⁻²']])+
    select('model',tr('Расчёт по зонам','Zone model'),[['base',tr('С поглощением','With opacity')],['thin',tr('Тонкий слой','Optically thin')],['cubic',tr('Кубический фон','Cubic baseline')],['raw',tr('Без сдвига','No shift')]]),
   ratio23:list('poly',tr('Степень фона','Baseline degree'),['2','3'])+
    select('heat','T (H₂O) · K',[[data.quotient[1].T_water,num(+data.quotient[1].T_water)],['10','10'],['17','17']])+
    select('opacity','CO₂',[['0',tr('С поглощением','With opacity')],['1',tr('Тонкий слой','Optically thin')]]),
   isotopes:select('error',tr('Добавка к ошибке','Added uncertainty'),[['all',tr('Все','All')],['0','0%'],['0.02','2%'],['0.05','5%']]),
   star:list('release',tr('Масштаб выделения, км','Release scale, km'),['0','500','2000','10000']),
   hydrogen:select('source',tr('Выход воды','Production'),[['power',tr('Степенной закон','Power law')],['steady',tr('Постоянный','Constant')]])+
    select('process',tr('Расчёт Q','Q model'),[['kappa',tr('Давление и κ','Pressure and κ')],['pressure',tr('Давление','Pressure')],['swings',tr('Эффект Свингса','Swings effect')],['fixed',tr('Центр линии','Line centre')],['middle',tr('Середина и κ','Midpoint and κ')]]),
   cluster:select('shape',tr('Геометрия','Geometry'),[['tetra',tr('Тетраэдр','Tetrahedron')],['chain',tr('Цепочка','Chain')],['single',tr('Сфера','Sphere')]])+
    list('fine',tr('Доля площади','Area fraction'),['0.05','0.01','0.2','0.5','0.8']),
   maps:list('aperture',tr('Радиус, млн км','Radius, million km'),['5','4','6'])+
     select('history',tr('Источник','Source'),[['power',tr('Степенной','Power law')],['steady',tr('Постоянный','Constant')]])+
     list('map-date',tr('Показать поле','Show field'),data.signal.filter(r=>r.radius_km==='5000000').map(r=>r.date)),
   beam:select('epoch',tr('Дата','Date'),[['6','2025-12-16'],['15','2025-12-27']])+list('tau',tr('Толщина τ при 0,25″','Opacity τ at 0.25″'),['0','0.3','1','3']),
   masks:list('order',tr('Степень фона','Baseline degree'),['2','3','4']),
   grains:list('void',tr('Доля пустот','Void fraction'),['0','0.4','0.7'])+list('median',tr('Медиана, мкм','Median, μm'),['0.2','0.1','0.4','0.8']),
   ring:list('polynomial',tr('Степень фона','Baseline degree'),['2','3'])+
    select('offset',tr('Сдвиг центра · 0,1″','Centre shift · 0.1″'),[['0,0',tr('Без сдвига','Centred')],['-1,0','−x'],['1,0','+x'],['0,-1','−y'],['0,1','+y']]),
   clock:'',carbon:select('carrier',tr('Молекула','Carrier'),[['CO2','CO₂'],['CO','CO']]),
   methane:select('degree',tr('Порядок полинома','Polynomial order'),['2','3','4'].map(s=>[s,s])),
   co:select('co-source',tr('Извлечение','Extraction'),[['median_mJy',tr('Медиана пяти','Median of five')],...['o007','o071','o072','o073','o074'].map(s=>[s,s])]),
   water:select('visit',tr('Наблюдение','Observation'),[['6','2025-12-16 · 1C'],['15','2025-12-27 · 1B']])+
    select('length',tr('Длина источника','Release scale')+' · km',['0','500','2000','10000','50000'].map(s=>[s,s])),
   dust:select('radius',tr('Мода','Mode')+' · μm',[['1000','1000'],['100','100']])+select('k','k',['0.1','0.03','0.3'].map(s=>[s,s]))}
  elem('settings').innerHTML=choices[val('study')]
 }
 function audit(){
  const study=val('study')
  const folder=['lebedev','tetra-runs','tetra-sizes','tetra-area'].includes(study)?'tetra':['strips','throughput','aperture','skyboxes'].includes(study)?'fors':['radii','scrambles','axis','fractions'].includes(study)?'radii':['fors2','wavelengths','orientations','admixture'].includes(study)?'bands':['uvfield','swanfit','swanhistory','lyalpha'].includes(study)?'swan':['ethane','dispersion','methane17'].includes(study)?'methane':['crossvisit','masking','precision23'].includes(study)?'transfer':['footprint','response','excitation'].includes(study)?'miri':analysisMode?mode:'audit'
  const refs='https://github.com/bormaxi8080/ouamuamua/blob/main/data/'+folder+'/README.md'
  const options=Object.fromEntries([...elem('settings').querySelectorAll('select')].map(el=>[el.id.slice(4),el.value]))
  const metric=(name:string,value:string)=>`<div><span>${name}</span><strong>${value}</strong></div>`
  const report=(title:string,body:string,rows:Row[],sources:string[],links:string)=>{
   const labels=[...elem('settings').querySelectorAll('select')].map(el=>
    (analysisMode?el.labels?.[0]?.firstChild?.textContent+' — ':'')+el.selectedOptions[0].text)
   status([menu[study],...labels].join(' · '))
   return `<h2>${title}</h2>${body}<div class="phys-links">${links}<a href="${refs}">${tr('Методика','Methods')} ↗</a>
    ${json({study,options,rows,sources,folder,methods:refs,...(study==='maps'?{field:data.fields.filter(r=>r.date===options['map-date'])}:{})})}
    ${sources.map(s=>`<a download href="data/${folder}/${s}.csv">${s}.csv ↓</a>`).join('')}</div>`
  }
  function skyMap(row:Row,field:Row[]){
   const {lon,lat,delta}=row
   const radius=Math.atan(+row.radius_km/(149597870.7*+delta))*180/Math.PI*22
   const cx=(5+ +lon-Math.floor(+lon))*22
   const cy=(6- +lat+Math.floor(+lat))*22
   const colors=['#3772bd','#305988','#263c58','#182535','#4b4528','#98702e','#feba4a','#fff8ba']
   const limits=[-30,-15,-5,5,15,30,60]
   const keys='m5 m4 m3 m2 m1 center p1 p2 p3 p4 p5'.split(' ')
   const pixels=field.flatMap(r=>keys.map((k,i)=>{
    const y=(5- +r.dy)*22,x=i*22
    const color=r[k]?colors[limits.filter(t=>+r[k]>=t).length]:'#000'
    return `<rect x="${x}" y="${y}" width="22" height="22" fill="${color}"/>${r[k]?'':`<path stroke="#aaa" d="M${x+3} ${y+19}l16 -16"/>`}`
   }))
   const center=field.find(r=>r.dy==='0')!.center
   const title=tr('После вычитания фона','Background subtracted')+' · '+row.mid_utc.slice(0,16).replace('T',' ')+' UTC'
   const label=tr('Центральная ячейка','Central cell')+' · '+(center?num(+center,1):'—')
   return `<figure class="cmp-field"><figcaption>${title}</figcaption>
    <svg viewBox="-10 0 262 290" role="img" aria-label="${title} · ${label}">
    ${pixels.join('')}
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#000" stroke-width="4"/>
    <circle cx="${cx}" cy="${cy}" r="${radius}" fill="none" stroke="#fff" stroke-width="2"/>
    ${colors.map((c,i)=>`<rect x="${1+i*30}" y="253" width="30" height="10" fill="${c}"/>`).join('')}
    ${limits.map((t,i)=>`<text text-anchor="middle" x="${31+i*30}" y="281">${t}</text>`).join('')}</svg>
    <p>${label} · λ ${num(+lon,2)}° · β ${num(+lat,2)}°</p>
    <p>${tr('Одна ячейка занимает 1° по долготе вправо и 1° по широте вверх. Круг показывает апертуру в середине наблюдения. Тёплые цвета означают избыток в единицах карты, синие — дефицит. Штрих отмечает пропуск.','Each cell spans 1° in longitude to the right and 1° in latitude upwards. The circle marks the mid-exposure aperture. Warm colours indicate excess in map units, blue tones a deficit. A slash marks missing data.')}</p></figure>`
  }
  const atlasLink='<a href="#read/atlas">3I / ATLAS →</a>'
  const waterLink='<a href="#read/comparison">G235H →</a>'
  const pointing=tr('Положение телескопа','Pointing')
  const numberCells=(r:Row,keys:string[])=>keys.map(k=>num(+r[k],4))
  // Use distinct point shapes for categories. The table below carries every exact value.
  const dots=(title:string,rows:Row[],labels:string[],series:[string,string][],step:number)=>{
   const valid=(r:Row,k:string)=>k!=='delta_nm'||r.flag!=='1'
   const values=rows.flatMap(r=>series.filter(([k])=>valid(r,k)).map(([k])=>+r[k]))
   const lo=Math.floor(Math.min(0,...values)/step)*step
   const hi=Math.max(step,Math.ceil(Math.max(0,...values)/step)*step)
   const levels=[lo,(lo+hi)/2,hi]
   if(lo<0&&hi>0){
    levels[1]=0
    if(folder==='radii'||folder==='tetra'){
     // Reserve at least a sixth of the plot for the smaller side of zero.
     const gap=Math.ceil((hi-lo)/5/step)*step
     levels[0]=Math.min(lo,-gap)
     levels[2]=Math.max(hi,gap)
    }
   }
   const key=series.map(([,name],i)=>`<strong style="color:${colours[i]}">${i?'■':'●'} ${name}</strong>`)
   const caption=labels.length===0?pointing:labels.map((name,i)=>String(i+1)+' · '+name).join('   /   ')
   const curves=series.map(([field,label],i):Series=>({label,scatter:true,dx:folder==='bands'||folder==='radii'||folder==='tetra'?(i?4:-4):0,
    points:rows.map((r,i):Point=>[i+1,+r[field],'',(labels[i]??pointing+' '+(i+1))+' · '+label+' '+num(+r[field],4)]).filter((_,i)=>valid(rows[i],field))}))
   return '<div class="phys-key">'+key.join('')+'</div>'+plot(title,caption,rows.map((_,i)=>i+1),levels,curves)
  }
  if(folder==='fors')return forsStudy(study,options,{tr,num,table,dots,plot,legend,report})
  if(folder==='bands'||folder==='radii'||folder==='tetra')return dustStudy(study,options,{tr,num,table,dots,plot,legend,report})
  const swanLinks='<a href="https://swan.projet.latmos.ipsl.fr/data/">SWAN ↗</a>'
  const uvLink='<a href="#compare/validation/swanfit">'+tr('Проверить модель','Test the fit')+' →</a>'
  if(study==='uvfield'){
   const star=val('field'),band=val('band')
   const rows=data.s18_rings.filter(r=>r.star===star&&r.band===band)
   const points=data.s18_examples.filter(r=>r.star===star&&r.date.startsWith(val('epoch'))&&r.side===val('sensor'))
   const sources=data.s18_td1.filter(r=>r.star===star&&r.target==='0'&&+r.r<=4&&+r['f'+band]>0)
   const bright=sources.sort((a,b)=>+b['f'+band]-+a['f'+band]).slice(0,3)
   const total=rows.slice(0,2).reduce((sum,r)=>sum+ +r.ratio,0)
   const a=tr('Лучи SWAN','SWAN rays'),b=tr('Соседи TD-1','TD-1 neighbours')
   const x=(p:Row)=>(158+ +p.east*35).toFixed(2),y=(p:Row)=>(158- +p.north*35).toFixed(2)
   const name=star==='10Lac'?'10 Lac':'η UMa'
   const group=points[0].date+' · '+name+' · '+(val('sensor')==='1'?'SU+Z':'SU−Z')
   const fields=tr('Восток вправо, север вверх. Круг радиусом 2° и кольцо фона 2,5–4°.','East right, north up. Aperture of 2° with a 2.5–4° sky annulus.')
   return report(tr('Какие звёзды попали в поле SWAN?','Which stars fall in the SWAN field?'),`
    <p>${tr('Первая общая карта для обеих звёзд в выбранной группе. В центре находится цель. Точки показывают направления лучей. Квадраты отмечают трёх самых ярких соседей с положительным потоком до 4°.','First shared map for both stars in the selected group. The target is at the centre. Dots mark ray directions. Squares mark the three brightest positive neighbours within 4°.')}</p>
    <div class="phys-metrics">${metric(a,String(points.length))}${metric(tr('Соседи / цель до 2°','Neighbours / target within 2°'),num(total,7))}</div>
    <div class="phys-key"><strong style="color:var(--mint)">● ${a}</strong><strong style="color:var(--gold)">■ ${b}</strong></div>
    <figure><figcaption>${group}</figcaption><svg style="max-width:420px;height:auto" role="img" aria-label="${group} · ${fields}" viewBox="0 0 316 316">
    <path d="M18 158H298 M158 18V298" fill="none" stroke="var(--rule)"/>
    ${[2,2.5,4].map(r=>`<circle cx="158" cy="158" r="${r*35}" fill="none" stroke="var(--ink)" stroke-opacity=".64" stroke-dasharray="${r===2?'none':'4 4'}"/>`).join('')}
    ${points.map(p=>`<circle cx="${x(p)}" cy="${y(p)}" r="1.9" fill="var(--mint)" fill-opacity=".75"><title>${p.packet} · ${p.pixel} · ${num(+p.cps,1)} s⁻¹</title></circle>`).join('')}
    ${bright.map((p,i)=>`<g transform="translate(${x(p)} ${y(p)})"><rect x="-4" y="-4" width="8" height="8" fill="var(--gold)" stroke="var(--bg)"/><title>${i+1} · HD ${p.hd} · ${num(+p.r)}°</title></g>`).join('')}
    <path d="M151 158H165 M158 151V165" stroke="var(--ink)" stroke-width="2.5"/>
    </svg><div class="cmp-axis">${fields}</div></figure>
    ${table(b,['№','HD',tr('Расстояние','Distance'),tr('Восток','East'),tr('Север','North')],bright.map((r,i)=>[String(i+1),r.hd||'—',...['r','east','north'].map(k=>num(+r[k])+'°')]))}
    ${table(tr('Кольца каталога','Catalogue rings'),['№','r · °',tr('Измерены','Measured'),tr('Сумма / цель','Sum / target')],rows.map((r,i)=>[String(i+1),num(+r.low)+'–'+num(+r.high),r.valid+' / '+r.n,num(+r.ratio,7)]))}
    <p>${tr('При смене года изменяется покрытие лучами. Каталог остаётся тем же. В суммах сохранены отрицательные измерения. У η UMa на 156,5 нм сумма до 2° согласуется с нулём.','Changing the year changes ray coverage. The catalogue stays fixed. Sums retain negative fluxes. For η UMa at 156.5 nm the sum within 2° is consistent with zero.')}</p>`,
    rows.map(r=>({...r,date:points[0].date,side:val('sensor'),rays:String(points.length)})),['rings','td1','examples','coverage','beams'],uvLink+swanLinks)
  }
  if(study==='swanfit'){
   const sample=data.s18_comparison.filter(r=>r.star===val('field')&&r.width===val('sigma')&&r.correction===val('pixels'))
   const rows:Row[]=sample.filter(r=>r.model===val('band')).sort((a,b)=>+a.year-+b.year||+b.side-+a.side).map(r=>({
    ...r,single:sample.find(s=>s.side===r.side&&s.year===r.year&&s.model==='single')!.ratio}))
   const names=rows.map(r=>r.year+(r.side==='1'?' +Z':' −Z'))
   const one=tr('Одна звезда','Single star'),many=tr('С соседями','With neighbours')
   return report(tr('Улучшают ли соседи прогноз?','Do neighbours improve the prediction?'),`
    <p>${tr('Сравниваем оценку потока с прогнозом по Сириусу и Веге. На графике единица означает совпадение. В последнем столбце таблицы указано число карт, на которых модель с соседями точнее предсказала лучи вне подгонки.','Compare the flux estimate with a prediction from Sirius and Vega. A value of one means agreement. The last column counts maps where the neighbour model predicts held-out rays more accurately.')}</p>
    ${dots(tr('Измерение / прогноз','Measured / predicted'),rows,names,[['single',one],['ratio',many]],.5)}
    ${table('SWAN · TD-1',['№',tr('Год и датчик','Year and sensor'),one,many,tr('Отношение ошибок','Error ratio'),tr('Улучшено','Improved')],rows.map((r,i)=>[String(i+1),names[i],...numberCells(r,['single','ratio','test_ratio']),r.wins+' / '+r.n]))}
    <p>${tr('Пакеты поочерёдно служат для подгонки и проверки. Отношение ошибок меньше единицы означает меньшую ошибку с соседями. Более точная общая яркость может сочетаться с худшим прогнозом отдельных лучей.','Alternating packets swap training and test roles. An error ratio below one favours the neighbour model. Closer agreement in total brightness can coincide with worse predictions of individual rays.')}</p>`,
    rows,['comparison','profiles','pixels','td1'],swanLinks+'<a href="#compare/validation/uvfield">TD-1 →</a>')
  }
  if(study==='swanhistory'){
   const rows=data.s18_history.filter(r=>r.method+'/'+r.width===val('trial')).sort((a,b)=>+a.year-+b.year||+b.side-+a.side)
   const series:Series[]=['1','-1'].map((side,i)=>({label:i?'SU−Z':'SU+Z',scatter:true,dx:i?4:-4,
    points:rows.filter(r=>r.side===side).map(r=>[+r.year,100*+r.relative,'',r.year+' · '+num(100*+r.relative,1)+'%'])}))
   return report(tr('Как менялся отклик SWAN?','How did the SWAN response change?'),`
    <p>${tr('Сириус и Вега задают масштаб для каждого датчика отдельно. На графике показана чувствительность относительно 2015 года. Коэффициент G переводит частоту отсчётов в яркость в рэлеях. Если G растёт, число отсчётов на единицу яркости падает.','Sirius and Vega set the scale separately for each sensor. The chart shows sensitivity relative to 2015. The coefficient G converts count rate to rayleighs. Larger G means fewer counts per unit brightness.')}</p>
    <div class="phys-key"><strong style="color:var(--mint)">● SU+Z</strong><strong style="color:var(--gold)">■ SU−Z</strong></div>
    ${plot(tr('Отклик к 2015 году, %','Response relative to 2015, %'),tr('Год','Year'),[2015,2020,2025],[0,50,100],series)}
    ${table('G · R / (s⁻¹)',['№',tr('Год','Year'),'SU','G',tr('Отклик, %','Response, %'),'P16–P84 · %',tr('Отсчёт HV','HV readout')],rows.map((r,i)=>[String(i+1),r.year,r.side==='1'?'+Z':'−Z',num(+r.gain,4),num(+r.relative*100,2),num(+r.lo*100,1)+'–'+num(+r.hi*100,1),num(+r.hv,2)]))}
    <p>${tr('Интервал показывает разброс при повторной выборке дат наблюдений. Напряжение не определяет полную чувствительность. Звёзды ограничивают широкополосный отклик, перенос на Lyα требует отдельного допущения.','The interval reflects resampling observing dates. Voltage does not determine total sensitivity. The stellar response is broadband. Transferring it to Lyα requires a separate assumption.')}</p>`,
    rows,['history','units','pixels','comparison'],swanLinks+'<a href="#compare/validation/lyalpha">Lyα →</a>')
  }
  if(study==='lyalpha'){
   const test=val('scale'),src=val('sun')
   const rows=data.s18_scenarios.filter(r=>r.method+'/'+r.width===test&&r.source===src)
   const errors=data.s18_errors.filter(r=>r.method+'/'+r.width===test&&r.source===src)
   const names=[tr('Расчёт','Estimate'),tr('Tan и соавт.','Tan et al.')]
   const curves:Series[]=['Q28','published'].map((k,i)=>({label:names[i],scatter:true,dx:i?2:-2,
    points:rows.map(r=>[+r.date.slice(8)+(r.date.slice(5,7)==='12'?30:0),+r[k],'',r.date+' · '+num(+r[k])])}))
   const top=Math.ceil(Math.max(...rows.flatMap(r=>[+r.Q28,+r.published])))
   const note=test==='map/0'?tr('Исходная яркость карты без дополнительного множителя.','Map brightness without further scaling.'):
    test==='paper/0'?tr('Для всех дат применяется один и тот же множитель 3,2 / 4,1.','Apply the same factor of 3.2 / 4.1 on all dates.'):
    tr('Сценарий предполагает, что отклик в Lyα менялся так же, как у звёзд. Опора 2020 года равна 3,8 Рл на отсчёт/с. Доля SU+Z оценена по пересечению апертуры с лучами.','This scenario assumes the Lyα response tracked the stars. The 2020 anchor is 3.8 R per count/s. The SU+Z share uses ray overlap with the aperture.')
   return report(tr('Как шкала Lyα влияет на расход воды?','How does the Lyα scale affect water production?'),`
    <p>${note} ${tr('Показана медиана абсолютных отклонений от опубликованных значений в процентах.','The figures give median absolute percentage differences from the published values.')}</p>
    <div class="phys-metrics">${errors.map(e=>metric(e.month==='all'?tr('Весь период','All dates'):e.month==='11'?tr('Ноябрь','November'):tr('Декабрь','December'),num(+e.medape,2)+'%')).join('')}</div>
    <div class="phys-key"><strong style="color:var(--mint)">● ${names[0]}</strong><strong style="color:var(--gold)">■ ${names[1]}</strong></div>
    ${plot('Q(H₂O) · 10²⁸ s⁻¹',tr('Номер дня с 1 ноября 2025, 31 = 1 декабря','Day from 1 November 2025, 31 = 1 December'),[13,20,27,34,41,47],[0,top/2,top],curves)}
    ${table('3I/ATLAS · 10²⁸ s⁻¹',['№','2025','SU+Z · %',tr('Множитель','Factor'),...names],rows.map((r,i)=>[String(i+1),r.date.slice(5),num(+r.share*100,1),...numberCells(r,['factor','Q28','published'])]))}
    <p>${tr('В выборке ESA за 2020 год 748 записей PHEBUS описывают температуру, ток и положение сканера. Исходных спектров для независимого измерения коэффициента в этой выборке нет.','The ESA sample for 2020 contains 748 PHEBUS records of temperature, current and scanner position. It supplies no spectra for an independent measurement of the coefficient.')}</p>`,
    rows,['scenarios','errors','history','phebus','collections','deposits','archive'],'<a href="https://doi.org/10.3847/PSJ/ad7502">Pryor et al. ↗</a><a href="https://arxiv.org/abs/2601.15443v2">Tan et al. ↗</a><a href="#compare/validation/swanhistory">SWAN →</a>')
  }
  const methaneLinks='<a href="https://doi.org/10.5281/zenodo.23246274">Zenodo ↗</a><a href="https://doi.org/10.1038/s41550-026-03002-5">C86 ↗</a>'
  const dhLink='<a href="#compare/validation/methane17">D/H →</a>'
  const rowIndex=tr('Номер строки','Row index')
  if(study==='ethane'){
   const first=+val('block')
   const rows=data.ch_replay.filter(r=>r.gas==='CH3D'&&+r.i>=first&&+r.i<first+10)
   const code=tr('Формула блокнота','Notebook formula'),archive=tr('Вход PSG','PSG input')
   const key=tr('Канал','Channel')
   const curves:Series[]=['notebook','flux'].map((k,i)=>({label:i?archive:code,scatter:true,dx:i?3:-3,
    points:rows.map((r,j)=>[j+1,+r[k],'',key+' '+r.i+' · '+num(+r[k])])}))
   const flux=rows.flatMap(r=>[+r.notebook,+r.flux])
   const low=Math.floor(Math.min(...flux)/5)*5,high=Math.ceil(Math.max(...flux)/5)*5
   const peak=rows.reduce((a,b)=>+a.ethane>+b.ethane?a:b)
   return report(tr('Сколько этана вычли из спектра?','How much ethane was subtracted?'),`
    <p>${tr('В формуле остатка блокнота CH₃D пропущен этан. Вычитание архивного шаблона C₂H₆ воспроизводит поток на входе PSG во всех 110 каналах. Максимальная разность в выбранной десятке','The CH₃D notebook residual omits ethane. Subtracting the archived C₂H₆ template reproduces all 110 PSG input fluxes. The largest difference in this group is')} <strong>${num(+peak.ethane,4)} μJy</strong> (${key} ${peak.i}).</p>
    <div class="phys-key"><strong style="color:var(--mint)">● ${code}</strong><strong style="color:var(--gold)">■ ${archive}</strong></div>
    ${plot('CH₃D · μJy',rowIndex,rows.map((_,i)=>i+1),[low,(low+high)/2,high],curves)}
    ${table('CH₃D · μJy',['№',key,'λ · μm',code,archive,'C₂H₆','σ · PSG',tr('Маска','Mask')],rows.map((r,i)=>[String(i+1),r.i,num(+r.um,7),...numberCells(r,['notebook','flux','ethane','sigma']),r.region==='open'?'—':r.region]))}
    <p>${tr('Для ошибок восстановлен коэффициент 0,128079 при шаблоне этана. Его подобрали на 38 открытых каналах и проверили на 38 других. Большие σ уменьшают вес каналов с маской. Участок 3,320–3,328 мкм сохранил обычные веса.','An inferred factor of 0.128079 on the ethane template predicts the errors on 38 open channels after fitting 38 others. Large σ downweights masked channels. The 3.320–3.328 μm interval retains regular weights.')}</p>`,
    rows,['replay','inputs','audit','files'],methaneLinks+dhLink)
  }
  if(study==='dispersion'){
   const fits=data.ch_centroids.filter(r=>r.mode===val('profile'))
   const slopes=data.ch_slopes.filter(r=>r.mode===val('profile'))
   const rows:Row[]=fits.filter(r=>r.pid==='1125').map(r=>{
    const other=fits.find(t=>t.pid==='1492'&&t.line===r.line)!
    return {...r,v2:other.v_kms,center2:other.center_um}
   })
   const unit=tr('Смещение, км/с','Offset, km/s')
   const curves:Series[]=['v_kms','v2'].map((k,i)=>({label:i?'1492':'1125',scatter:true,
    points:rows.map(r=>[+r.rest_um,+r[k],'',r.line+' · '+num(+r[k])])}))
   const speeds=rows.flatMap(r=>[+r.v_kms,+r.v2])
   const lo=Math.floor(Math.min(...speeds)/5)*5,hi=Math.ceil(Math.max(...speeds)/5)*5
   return report(tr('Насколько точно две линии предсказывают третью?','How well do two lines predict a third?'),`
    <p>${tr('В двух спектрах туманности SMP LMC 58 проводим прямую через переходы водорода 10 → 5 и 8 → 5. Для линии 9 → 5 у 3,30 мкм вычитаем прогноз из измерения.','In two spectra of the nebula SMP LMC 58, draw a line through hydrogen transitions 10 → 5 and 8 → 5. Subtract its prediction from the measured offset for 9 → 5 near 3.30 μm.')}</p>
    ${table('H I · 9 → 5',['ID',tr('Наклон, км/с на мкм','Slope, km/s per μm'),tr('Прогноз','Prediction'),tr('Измерение','Measured'),'Δ · km/s'],slopes.map(r=>[r.pid,...numberCells(r,['local_kms_um','predicted_kms','measured_kms','delta_kms'])]))}
    <div class="phys-key"><strong style="color:var(--mint)">● 1125 · 2022</strong><strong style="color:var(--gold)">■ 1492 · 2023</strong></div>
    ${plot(unit,'H I · λ₀ · μm',[2.8,3.4,4,4.6,5.2],[lo,(lo+hi)/2,hi],curves)}
    ${table(unit,['№','H I','λ₀ · μm','1125','1492'],rows.map((r,i)=>[String(i+1),r.line.replace('-',' → '),num(+r.rest_um,6),...numberCells(r,['v_kms','v2'])]))}
    <p>${tr('Скорость газа и форма линий влияют на смещения. Для метана проверяем только наклоны при линейном фоне. Перенос абсолютной скорости туманности на комету был бы ошибкой.','Gas velocity and line shape affect the offsets. We test only the linear-baseline slopes on methane. The absolute velocity of the nebula does not apply to the comet.')}</p>`,
    rows,['slopes','centroids','samples','references'],dhLink+'<a href="https://jwst-docs.stsci.edu/jwst-calibration-status/nirspec-calibration-status/nirspec-ifu-calibration-status">STScI ↗</a>')
  }
  if(study==='methane17'){
   const rows=data.ch_sensitivity.filter(r=>r.mode===val('input')&&r.mask===val('mask')&&r.degree===val('degree'))
   const labels=[tr('Весь диапазон','Full span'),tr('База','Baseline'),'1125','1492','−0.1','+0.1']
   const curve:Series={label:'D/H',scatter:true,points:rows.map((r,i)=>[i+1,+r.dh_pct,'',labels[i]+' · '+num(+r.dh_pct,6)])}
   const values=rows.map(r=>+r.dh_pct)
   const lo=Math.floor(Math.min(...values)*100)/100,hi=Math.ceil(Math.max(...values)*100)/100
   return report(tr('Меняется ли доля дейтерия в метане?','How sensitive is the deuterium fraction in methane?'),`
    <p>${tr('Сравните результат для всего диапазона с расчётом без крайних отсчётов. Меняйте вход CH₃D, маску и фон по одному. Дополнительная маска убирает участок 3,320–3,328 мкм.','Compare the full range with a fit that drops the endpoints. Change the CH₃D input, mask and baseline one at a time. The extra mask removes 3.320–3.328 μm.')}</p>
    <div class="phys-metrics">${metric(tr('Весь диапазон','Full range'),num(values[0],5)+'%')}${metric(tr('Без крайних точек','Without endpoints'),num(values[1],5)+'%')}</div>
    ${plot('D/H · %',rowIndex,[1,2,3,4,5,6],[lo,(lo+hi)/2,hi],[curve])}
    ${table('CH₄ + CH₃D',['№',tr('Шкала','Scale'),'CH₄','CH₃D','D/H · %',tr('Δ, п. п.','Δ, pp'),'χ²ν CH₄','χ²ν CH₃D'],rows.map((r,i)=>[String(i+1),labels[i],r.n4,r.n3d,num(+r.dh_pct,6),i?num(+r.delta_pp,6):'—',...numberCells(r,['chi4_red','chi3d_red'])]))}
    <p>${tr('Δ отсчитываем от строки 2. В строках 3 и 4 наклон шкалы взят по туманности, в 5 и 6 оба шаблона смещены на десятую долю канала. Состав каналов в строках 2–6 одинаков.','Δ is relative to row 2. Rows 3 and 4 apply slopes from the nebula. Rows 5 and 6 shift both templates by a tenth of a channel. Rows 2–6 use identical channels.')}</p>
    <p>${tr('Формы линий фиксированы, приведённое χ² велико. Это проверка чувствительности. По ней нельзя объяснить разницу между 3,33% в препринте и 3,18% в приложении.','Line shapes are fixed and reduced χ² is large. This sensitivity test cannot identify the cause of the difference between 3.33% in the preprint and 3.18% in the supplement.')}</p>`,
    rows,['sensitivity','slopes','replay'],methaneLinks+'<a href="#compare/validation/ethane">C₂H₆ →</a><a href="#compare/validation/dispersion">SMP LMC 58 →</a>')
  }
  if(study==='crossvisit'||study==='masking'){
   const test=study==='crossvisit'
   const sky=test&&val('target')==='6'
   const rows=test?data.c03_pairs.filter(r=>r.visit===val('target')&&r.part===val('part')&&r.model===val('model')):
    data.c03_water.filter(r=>r.model===val('model'))
   const full=rows.filter(r=>r.mask==='all'),cut=rows.filter(r=>r.mask==='trim')
   const field=test?val('measure'):val('quantity')
   const unit=test?tr('Разброс / прогноз','Scatter / prediction'):({Q27:'Q · 10²⁷ s⁻¹',T_K:'T · K',opr:'OPR',chi2_red:'χ²ν'} as Row)[field]
   const left=tr('Все каналы','All channels'),right=tr('После отбора','Retained')
   const axis=test?tr('Номер пары','Pair index'):pointing
   const values=rows.map(r=>+r[field])
   const step=test ? .1 : field==='Q27' ? .005 : field==='opr' ? .05 : field==='T_K' ? .2 : 1
   const lo=Math.max(0,Math.floor((Math.min(...values,...(test?[1]:[]))-step/2)/step)*step)
   const hi=Math.ceil((Math.max(...values,...(test?[1]:[]))+step/2)/step)*step
   const curves:Series[]=[full,cut].map((group,i)=>({label:i?right:left,dx:i?4:-4,scatter:true,points:group.map((r,j)=>[j+1,+r[field],'',num(+r[field],5)])}))
   if(test)curves.push({label:tr('Цель','Target'),points:[[1,1],[6,1]]})
   const median=(set:Row[])=>{
    const sorted=set.map(r=>+r[field]).sort((a,b)=>a-b),mid=sorted.length/2
    return num((sorted[mid-1]+sorted[mid])/2,4)
   }
   const bands:Row=sky?{train:'2.480–2.515',test:'2.525–2.560',lines:'2.571–2.759'}:{train:'3.180–3.240',test:'3.250–3.290',lines:'3.300–3.360'}
   const title=test?(sky?'G235H · 005 → 006':'G395H · 007 → 0'+val('target'))+' · '+bands[val('part')]+' μm':'G235H · 005 · H₂O'
   const info=test?tr('Сравните разброс разности двух экспозиций с прогнозом. Выше единицы остатки больше ожидаемых. Шесть пар используют четыре общих положения.','Compare the scatter of each exposure difference with its prediction. Above one, residuals exceed expectations. Six pairs share four pointings.')+
    ' '+(sky?tr('006 — смещённое поле фона. Центр задан заголовком FITS.','006 is an offset sky field centred on the FITS reference pixel.'):tr('Визиты на комету могут различаться по яркости и структуре комы.','Brightness and coma structure can change between visits.')):
    tr('Повторяем подгонку воды на самом визите 005. Исключение сильных линий убирает и часть полезного сигнала. Это проверка чувствительности.','Refit the water band in visit 005 itself. Removing strong lines removes some real signal. This is a sensitivity check.')
   return report(title,`
    <p>${info}</p>
    <div class="phys-metrics">${[full,cut].map((set,i)=>metric(tr('Медиана','Median')+' · '+(i?right:left)+' · '+unit,median(set))).join('')}</div>
    <p>${tr('Каналов до и после отбора','Channels before and after selection')} · <strong>${full[0].channels} → ${cut[0].channels}</strong>.
    ${tr('Один раз отмечаем пики и провалы, повторившиеся хотя бы в трёх из четырёх опорных экспозиций. Убираем эти каналы и по одному соседу с каждой стороны. Выбор модели отдельно меняет обучение.','Flag peaks and dips in at least three of four reference exposures once. Omit these channels and their immediate neighbours. Model choice controls training separately.')}</p>
    <div class="phys-key"><strong style="color:var(--mint)">● ${left}</strong><strong style="color:var(--gold)">■ ${right}</strong>${test?'<strong style="color:var(--blue)">··· 1</strong>':''}</div>
    ${plot(unit,axis,full.map((_,i)=>i+1),[lo,(lo+hi)/2,hi],curves)}
    ${table(unit,['№',...(test?[tr('Пара','Pair')]:[]),left,right,'Δ'],full.map((r,j)=>[String(j+1),...(test?[r.a+' − '+r.b]:[]),num(+r[field],5),num(+cut[j][field],5),num(+cut[j][field]- +r[field],5)]))}
    ${test?'<details open><summary>'+tr('Какой канал сильнее всего меняет χ²?','Which channel has the largest effect on χ²?')+'</summary><p>'+
     tr('Для каждой пары отдельно удаляем один канал. Указаны его длина волны и процент уменьшения χ² после повторной подгонки. Этот поиск не меняет маску.','Omit one channel at a time within each pair. The table gives its wavelength and the percentage decrease in χ² after refitting. This search leaves the original mask intact.')+'</p>'+
     table('λ · μm / Δχ² · %',[tr('Пара','Pair'),left,right],full.map((r,j)=>[r.a+' − '+r.b,...[r,cut[j]].map(s=>num(+s.peak_um,6)+' / '+num(+s.fraction*100,2)+'%')]))+'</details>':''}
    <p>${tr('Δ = после отбора минус до отбора.','Δ = retained minus all.')} ${test?tr('Для поправки каждую пару делим на её разброс в обучающей полосе опорного визита с тем же правилом отбора.','Scaling divides each pair by its scatter in the reference training band under the same selection rule.'):tr('OPR — отношение орто- и пара-воды. Q — число молекул в секунду.','OPR is the ortho-to-para ratio. Q counts molecules per second.')}</p>`,
    rows,test?['pairs','summary','masks','training','spectra','bands','centres','ranges','background']:['water','masks','spectra','bands'],test?'<a href="#read/comparison">NIRSpec →</a>':waterLink)
  }
  if(study==='precision23'){
   const rows=data.c03_ratios
   const factor=val('units')==='percent'?100:1
   const names=[tr('Табл. 1 · Q','Table 1 · Q'),tr('Табл. 1 · % CO','Table 1 · % CO'),'§4.1 · % CO']
   const unit='CO₂/H₂O'+(factor===100?' · %':'')
   const curves:Series[]=['low','high'].map(field=>({label:field,dx:field==='low'?-4:4,scatter:true,points:rows.map((p,i)=>[i+1,+p[field]*factor,'',names[i]])}))
   return report(tr('Объясняет ли округление разницу?','Can rounding explain the difference?'),`
    <p>${tr('В таблице 1 авторы приводят 103 ± 8%. В §4.1 доли CO₂ и воды относительно CO дают 95,5%. Для каждой пары меняем исходные числа на половину последнего разряда в противоположных направлениях.','Table 1 reports 103 ± 8%. The CO₂ and water shares relative to CO in §4.1 yield 95.5%. Move each pair of inputs by half a last digit in opposite directions.')}</p>
    <div class="phys-key"><strong style="color:var(--mint)">● min</strong><strong style="color:var(--gold)">■ max</strong></div>
    ${plot(unit,tr('Номер строки','Row index'),[1,2,3],[.95,1,1.05].map(v=>v*factor),curves)}
    ${table(unit,['№',tr('По данным','Input'),tr('Частное','Quotient'),'min','max'],rows.map((r,i)=>[String(i+1),names[i]+' · '+num(+r.carbon)+' / '+num(+r.water),...['ratio','low','high'].map(k=>num(+r[k]*factor,5))]))}
    <p>${tr('Диапазоны округления таблицы и текста не пересекаются. При этом 95,5% попадает в интервал 103 ± 8%. Точность печати и погрешность измерения отвечают на разные вопросы. Авторского разъяснения пока нет.','The table and text rounding ranges do not overlap. Yet 95.5% lies within 103 ± 8%. Printed precision and measurement uncertainty answer different questions. We have not found an author clarification.')}</p>`,
    rows,['ratios'],'<a href="https://iopscience.iop.org/article/10.3847/2041-8213/ae7443/pdf#page=5">C03 ↗</a><a href="#claim/dec-ratio">CO₂/H₂O →</a>')
  }
  if(study==='footprint'){
   const rows=data.mrs_overlap.filter(r=>r.anchor===val('anchor')&&r.line===val('feature')&&r.sky===val('blank'))
   const tiles=data.mrs_tiles.filter(r=>r.anchor===val('anchor'))
   const own=tr('Своя область','Individual field'),common=tr('Общая область','Shared field')
   const shared=rows.filter(r=>r.mask==='common')
   const pairs=shared.map(r=>({...r,individual:rows.find(x=>x.mask==='own'&&x.position===r.position)!.difference}))
   const pct=(x:string)=>num(100*+x,1)+'%'
   const maps=shared.map(r=>{
    const individual=rows.find(t=>t.mask==='own'&&t.position===r.position)!
    const title=tr('Положение ','Position ')+r.position+tr(' · покрытие кольца ',' · annulus coverage ')+pct(individual.f_ring)
    // Fractional bars within each tile distinguish shared from additional usable area.
    const cells=tiles.map(t=>{
     const x=(23- +t.col)*10,y=(23- +t.row)*10
     const a=10*+t.common/256,b=10*+t['p'+r.position]/256
     return `<rect x="${x}" y="${y}" width="9.6" height="9.6" fill="#283949"/>
      <rect x="${x}" y="${y}" width="${b}" height="9.6" fill="#ffc47d"/>
      <rect x="${x}" y="${y}" width="${a}" height="9.6" fill="#57cfbd"/>`
    }).join('')
    return `<figure><svg role="img" aria-label="${title}" viewBox="-4 -4 248 248">${cells}</svg>
     <figcaption>№ ${r.position} · ${pct(individual.f_ring)}</figcaption></figure>`
   }).join('')
   return report(tr('Сохраняется ли избыток на общем участке неба?','Does the excess persist on the same sky area?'),`
    <p>${tr('Четыре карты совмещены относительно кометы. Север сверху, восток слева. Бирюзовым отмечены общие площадки, жёлтым — дополнительные площадки данного кадра. Под картами указана доступная доля кольца.','Four fields registered to the comet, north up and east left. Teal marks the intersection. Gold adds the area unique to each exposure relative to the intersection. Each caption reports annulus coverage.')}</p>
    <div class="mrs-maps">${maps}</div>
    <p><strong>${common}</strong> · ${tr('центр','core')} ${pct(shared[0].f_core)} · ${tr('кольцо','annulus')} ${pct(shared[0].f_ring)}</p>
    <p>${tr('Каждый кадр сравнивается с пересечением всех четырёх полей. Требуем данные во всех шести окнах. Единый фон меняет яркость обеих областей поровну, поэтому их разность не меняется. Отрицательный остаток возможен после вычитания континуума.','Compare each exposure with the four-way intersection. All six wavelength windows must be valid. A uniform sky shifts both measurements equally and cancels in their difference. Continuum subtraction can leave a negative residual.')}</p>
    ${dots(tr('Кольцо минус центр','Annulus minus core')+' · MJy nm / sr',pairs,[],[['difference',common],['individual',own]],25)}
    ${[own,common].map((title,i)=>table(title+' · MJy nm / sr',['№',tr('Центр','Core'),tr('Кольцо','Annulus'),'Δ',tr('Доля кольца','Ring coverage')],rows.filter(r=>r.mask===(i?'common':'own')).map(r=>[r.position,...numberCells(r,['core','ring','difference']),pct(r.f_ring)]))).join('')}`,
    rows,['overlap','tiles','stability','matched','pixels','blanks','centres'],atlasLink)
  }
  if(study==='response'){
   const rows=data.mrs_forecast.filter(r=>r.anchor===val('anchor')&&r.region===val('region')&&r.T===val('temp')&&r.mode===val('lsf'))
   const refs=data.mrs_widths.filter(r=>r.radius_nm==='7'&&r.weighted==='0'&&r.line==='H13-7')
   return report(tr('Какую яркость дают другие линии воды?','What do the other water lines predict?'),`
    <p>${tr('Ширина H I 13–7 измерена по туманности SMP LMC 058. На общем участке четырёх полей подбираем амплитуду и сдвиг по 6,117 и 6,185 мкм. Окно 6,391 мкм оставляем для контроля. Собственная ширина линии туманности входит в оценку.','Widths come from H I 13–7 in SMP LMC 058. Fit the amplitude and shift at 6.117 and 6.185 μm on the common footprint. Reserve 6.391 μm for testing. The reference includes intrinsic nebular broadening.')}</p>
    ${dots('6.391 μm · MJy nm / sr',rows,[],[['measured',tr('Измерено','Observed')],['predicted',tr('Прогноз','Prediction')]],10)}
    ${table('6.391 μm · MJy nm / sr',['№','FWHM · nm',tr('Измерено','Observed'),tr('Прогноз','Prediction'),tr('Остаток','Residual')],rows.map(r=>[r.position,...numberCells(r,['width_nm','measured','predicted','residual'])]))}
    ${table('SMP LMC 058 · H I 13–7',['№','FWHM · nm','FWHM · km/s','δλ · nm'],refs.map(r=>[r.visit,...numberCells(r,['width_nm','kms','delta_nm'])]))}`,
    rows,['forecast','matched','widths','features','nebula'],atlasLink)
  }
  if(study==='excitation'){
   const rows=data.mrs_excitation.filter(r=>r.rate===val('rate')&&r.nodes===val('nodes'))
   const names:Row={peak:tr('По свету','Peak'),track:'FITS',full:tr('Поле','Full')}
   const series=['full','peak','track'].map((key):Series=>({label:names[key],points:rows.filter(r=>r.frame===key).map(r=>[+r.km,+r.ratio])}))
   return report(tr('Как влияют столкновения молекул воды?','How much does collisional quenching matter?'),`
    <p>${tr('Сравните полную апертуру и две общие маски с привязкой по континууму и координатам FITS. Расчёт для одного верхнего уровня учитывает солнечную накачку, движение газа и поглощение. Коэффициент тушения задан как сценарий. Влияние его выбора меньше максимальной разницы между двумя сетками.','Compare the full aperture and the shared masks registered by continuum and FITS coordinates. This one-upper-level test includes solar pumping, expansion and absorption. The assumed quenching rates have less effect than the largest change between numerical grids.')}</p>
    ${legend(series.map(r=>r.label))}
    ${plot(tr('Кольцо / центр','Annulus / core'),tr('Масштаб источника, км','Source scale, km'),[0,500,1000,1500,2000],[.2,.4,.6],series)}
    ${table('6.391 μm · '+tr('модель','model'),[tr('Маска','Mask'),'km',tr('Тонкий газ','Thin limit'),tr('Перенос','Transfer')],rows.map(r=>[names[r.frame],r.km,num(+r.thin,6),num(+r.ratio,6)]))}`,
    rows,['excitation','branches'],atlasLink)
  }
  if(study==='noise'){
   const rows=data.val_differences.filter(r=>r.part===val('sample'))
   const types=[['diagonal',tr('Без связей','Independent')],['separable',tr('По осям','Separable')],['joint',tr('Совместно','Joint')]]
   const series=types.map(([key,label]):Series=>({label,points:rows.filter(r=>r.method===key).map((r,i)=>[i+1,+r.scatter])}))
   const pairs=rows.filter(r=>r.method==='joint')
   return report(tr('Предсказывают ли ошибки разброс в соседней полосе?','Does the noise prediction transfer to another band?'),`
    <p>${tr('Цель — единица. На графике показан разброс разности двух экспозиций в единицах прогноза до поправки. В таблице второе число в ячейке учитывает масштаб, измеренный на 2,480–2,515 мкм. Поэтому на этом участке оно всегда равно единице. Шесть пар используют четыре общих положения.','The target is one. The chart shows the scatter of each exposure difference in predicted units before scaling. The second number in each cell applies the scale from 2.480–2.515 μm and is one there by construction. Six pairs share four positions.')}</p>
    ${legend(series.map(s=>s.label))}${plot(tr('Разброс / прогноз','Scatter / prediction'),tr('Номер пары','Pair index'),[1,2,3,4,5,6],[0,1,2,3],series)}
    ${table(tr('До и после поправки','Before and after scaling'),['№',tr('Пара','Pair'),...series.map(s=>s.label)],pairs.map((p,i)=>[String(i+1),p.a+' − '+p.b,...types.map(([key])=>{
     const r=rows.find(s=>s.a===p.a&&s.b===p.b&&s.method===key)!
     return num(+r.scatter)+' / '+num(+r.calibrated)
    })]))}`,rows,['differences','prediction','training','channels','covariance'],waterLink)
  }
  if(study==='gls'){
   const rows=data.val_gls.filter(r=>r.method===val('weight'))
   return report(tr('Как меняется оценка выделения воды?','How does the water production estimate change?'),`
    <p>${tr('Каждое положение даёт 474 канала. Меняйте матрицу ошибок и сравнивайте температуру, отношение орто- и пара-воды (OPR) и скорость выделения молекул Q. Даже при совместной модели приведённое χ² выше единицы.','Each pointing supplies 474 channels. Change the error matrix and compare temperature, the ortho-to-para ratio (OPR) and production rate Q. Even with joint correlations reduced χ² exceeds one.')}</p>
    ${dots(tr('Приведённое χ² по положениям','Reduced χ² by pointing'),rows,[],[['chi2_red','χ²ν']],2)}
    ${table('G235H · GLS',['№','T · K','OPR','Q · 10²⁷ s⁻¹','χ²ν','δλ · nm'],rows.map(r=>[r.position,...numberCells(r,['T_K','opr','Q27','chi2_red','shift_nm'])]))}`,
    rows,['gls','covariance','channels'],waterLink)
  }
  if(study==='lines'){
   const rows=data.val_offsets.filter(r=>r.T===val('excitation')&&r.width_nm===val('fwhm')&&r.degree===val('poly'))
   return report(tr('Какую примесь удаётся привязать по длине волны?','Which contaminant constrains the wavelength scale?'),`
    <p>${tr('Сравните общий и отдельные сдвиги трёх примесей за пределами метановой полосы. Ошибка σ формальная. Прочерк означает нулевую амплитуду или сдвиг на границе. Значения χ²ν и слабый сигнал OH ограничивают интерпретацию. Перенос на 3,3 мкм остаётся условным.','Compare shared and individual offsets outside the methane band. Errors are formal. Dashes indicate zero amplitude or a boundary solution. Large reduced χ² and weak OH limit the interpretation. Transfer to 3.3 μm remains conditional.')}</p>
    ${dots(tr('Сдвиг по длине волны, нм','Wavelength offset, nm'),rows,rows.map(r=>species(r.gas)),[['common_nm',tr('Общий','Shared')],['delta_nm',tr('Отдельный','Individual')]],.1)}
    ${table('G395H · 3.47–3.62 μm',[tr('Примесь','Gas'),tr('Общий · нм','Shared · nm'),'δλ · nm','σ · nm','χ²ν','Δχ² (0.399 nm)'],rows.map(r=>[species(r.gas),num(+r.common_nm,4),...(r.flag==='1'?['—','—']:numberCells(r,['delta_nm','formal_nm'])),num(+r.chi2_red),r.flag==='1'?'—':num(+r.penalty)]))}`,
    rows,['offsets','control','isotope','blends','responses'],atlasLink)
  }
  if(study==='standards'){
   const rows=data.val_stars.filter(r=>r.year===val('year')&&r.side===val('unit')&&r.tilt===val('tilt')&&r.training==='0')
   return report(tr('Насколько точен прогноз для других звёзд?','How well do two stars predict the others?'),`
    <p>${tr('Сириус и Вега задают масштаб. Для остальных звёзд сравниваем медианный сигнал с прогнозом. Единица означает совпадение. Для Lyα требуется отдельная калибровка.','Sirius and Vega set the scale. Compare each other star’s median signal with the prediction. One means agreement. Lyα requires its own calibration.')}</p>
    ${dots(tr('Сигнал / прогноз SWAN','SWAN signal / prediction'),rows.map(r=>({...r,reference:'1'})),rows.map(r=>esc(r.star)),[['ratio',tr('Отношение','Ratio')],['reference',tr('Совпадение','Agreement')]],.5)}
    ${table('SWAN · CALSPEC · '+tr('отсчёты · ср/с','counts · sr/s'),[tr('Звезда','Star'),'N',tr('Медиана','Median'),tr('Прогноз','Prediction'),tr('Отношение','Ratio')],rows.map(r=>[esc(r.star),r.n,...numberCells(r,['median','prediction','ratio'])]))}`,
    rows,['stars','colours','starlight','star_files'],atlasLink)
  }
  if(study==='exposures'){
   const rows=data.val_exposures.filter(r=>r.line===val('feature')&&r.sky===val('blank')&&r.centre===val('centre'))
   return report(tr('Повторяется ли избыток в кольце?','Does the annular excess repeat?'),`
    <p>${tr('Покрытие показывает, какая часть кольца вошла в расчёт. Меняйте фон и сдвиг центра на один пиксель. Сохраняем отрицательные остатки после вычитания континуума. При неположительном сигнале отношение не имеет физического смысла.','Coverage is the fraction of the full annulus sampled. Change the sky field or shift the centre by one pixel. We retain negative continuum residuals. Ratios with non-positive signals have no physical interpretation.')}</p>
    ${dots(tr('Яркость в окне','Window integral')+' · MJy nm / sr',rows,[],[['core',tr('Центр','Centre')],['ring',tr('Кольцо','Annulus')]],10)}
    ${table('MIRI · MJy nm / sr',['№',tr('Центр','Centre'),tr('Кольцо','Annulus'),tr('Кольцо / центр','Annulus / centre'),tr('Покрытие','Coverage')],rows.map(r=>[r.position,...numberCells(r,['core','ring','ratio']),num(100*+r.f_ring,1)+'%']))}`,
    rows,['exposures','miri_pixels','effective','pumping','miri_files'],atlasLink)
  }
  if(study==='filters'){
   const rows=data.val_polarisation.filter(r=>r.order+'/'+r.radii===val('grid')&&r.rotations===val('angles')&&r.fraction===val('dustpart'))
   const mono=rows.filter(r=>r.filter==='mono')
   return report(tr('Что меняется при учёте полос VLT?','What changes across the VLT passbands?'),`
    <p>${tr('Сначала усредняем интенсивности с учётом солнечного спектра и пропускания. Сравните поляризацию в центре полосы и по трём узлам фильтра. Угол фазы 18,06°. Ориентиры наблюдений — V = −1,05 ± 0,15% и R = −0,82 ± 0,13%.','We average intensities using sunlight and throughput weights. Compare monochromatic and three-node passband polarisation at phase 18.06°. Observed V = −1.05 ± 0.15% and R = −0.82 ± 0.13%.')}</p>
    ${dots(tr('Поляризация в полосах, %','Passband polarisation, %'),rows.filter(r=>r.filter==='band'),mono.map(r=>(r.shape==='chain'?tr('Цепь','Chain'):tr('Тетраэдр','Tetra'))+' '+num(+r.slope)),[['V','V'],['R','R']],1)}
    ${table('2I · FORS2 · P (%)',[tr('Форма · s','Shape · s'),'V₀','V','R₀','R'],mono.map(r=>{
     const b=rows.find(x=>x.filter==='band'&&x.slope===r.slope&&x.shape===r.shape)!
     return [(r.shape==='chain'?tr('Цепь','Chain'):tr('Тетраэдр','Tetra'))+' · '+num(+r.slope),num(+r.V),num(+b.V),num(+r.R),num(+b.R)]
    }))}`,rows,['polarisation','nodes','filters','scattering'],'<a href="#read/borisov">2I / Borisov →</a>')
  }
  if(study==='kernels'){
   const fits=data.sys_uncertainty.filter(r=>r.kernel===val('kernel'))
   const rows:Row[]=fits.filter(r=>r.kind===val('kind')).map(r=>{
    const base=fits.find(s=>s.position===r.position&&s.kind==='diagonal')!
    const meta=data.sys_kernels.find(s=>s.kernel===r.kernel&&s.position===r.position)!
    return {...r,...meta,factorQ:String(+r.sdQ/+base.sdQ),factorO:String(+r.sdOPR/+base.sdOPR)}
   })
   const factors=['factorO','factorQ'].map((k,i):Series=>({label:['σOPR','σQ'][i],points:rows.map(r=>[+r.position,+r[k]])}))
   const limit=Math.max(2,Math.ceil(Math.max(...rows.flatMap(r=>[+r.factorO,+r.factorQ]))))
   return report(tr('Как связаны ошибки соседних измерений?','How are neighbouring errors related?'),`
    <p>${tr('Сравните три способа построения куба по одним кадрам JWST. Каждая строка отвечает одному положению телескопа. Меняя модель шума, мы сохраняем веса исходной подгонки и повторяем её 128 раз.','Compare three ways to build cubes from the same JWST frames. Each row is one pointing. Changing the noise model preserves the baseline fit weights and repeats the fit 128 times.')}</p>
    ${table('G235H · 2025-12-22',['№','T · K','σT','OPR','σOPR','Q · 10²⁷ s⁻¹','σQ','r(OPR,Q)'],rows.map(r=>[r.position,...['T_K','sdT','opr','sdOPR','Q27','sdQ','corrOQ'].map(k=>num(+r[k],5))]))}
    <p>${tr('OPR — отношение орто- и пара-воды. Множители показывают изменение разброса относительно независимых ошибок. Шкала графика меняется вместе с выбором. Связи по x, y и длине волны оценены на соседних отсчётах континуума. Они могут включать остатки сигнала.','OPR is the ortho-to-para ratio of water. Factors compare scatter against independent errors. The plot scale adapts to the selection. The x, y and wavelength correlations come from adjacent continuum samples and may contain residual signal.')}</p>
    ${legend(factors.map(s=>s.label))}
    ${plot(tr('Разброс относительно независимого шума','Scatter relative to independent noise'),tr('Положение телескопа','Pointing'),[1,2,3,4],[0,limit/2,limit],factors)}
    ${table(tr('Связи и множители','Correlations and factors'),['№','rₓ','rᵧ','rλ','σOPR ×','σQ ×'],rows.map(r=>[r.position,...['rx','ry','rl','factorO','factorQ'].map(k=>num(+r[k]))]))}`,
    rows,['kernels','uncertainty','spectra','lags'],'<a href="#read/comparison">G235H →</a>')
  }
  if(study==='shifts'){
   const rows=data.sys_shifts.filter(r=>r.species===val('species')&&r.method===val('interpolation'))
   const names=['0%','2%','5%']
   const series=['0','0.02','0.05'].map((v,i):Series=>({label:names[i],points:rows.filter(r=>r.floor===v).map(r=>[+r.pixel,+r.DH_pct])}))
   return report(tr('Как сдвиг шаблонов влияет на D/H?','How does template alignment affect D/H?'),`
    <p>${tr('Положительный сдвиг перемещает примеси к длинным волнам. Цвет показывает добавочную ошибку в долях шаблона метана. Для всех вариантов оставили 91 канал.','Positive shifts move contaminants to longer wavelengths. Colours denote an extra error term relative to the methane template. All fits use the same 91 channels.')}</p>
    ${legend(names)}${plot('D/H, %',tr('Сдвиг в долях шага','Shift in samples'),[-.5,-.25,0,.25,.5],[3.6,4,4.4,4.8,5.2],series)}
    ${table('CH₄ + CH₃D',[tr('Шаги','Samples'),'Δλ, nm',tr('Ошибка','Term'),'T · K','D/H, %','χ²ν'],rows.map(r=>[num(+r.pixel),num(+r.nm,5),num(+r.floor*100)+'%',num(+r.T_K),num(+r.DH_pct,4),num(+r.reduced,2)]))}
    <p>${tr('Диапазон сдвигов задан для проверки. Причину расхождения с журналом установить пока нельзя.','These trial shifts do not establish the origin of the difference from the published value.')}</p>`,
    rows,['shifts','templates'],atlasLink)
  }
  if(study==='seasons'){
   const side=val('unit'),year=val('year')
   const maps=data.sys_seasons.filter(r=>r.date.startsWith(year)&&r.side===side)
   const count=(e:string)=>String(maps.filter(r=>r.ecliptic===e).reduce((a,r)=>a+ +r.matches,0))
   const pixels=data.sys_profiles.filter(r=>r.year===year&&r.side===side&&r.pixel===val('detector'))
   const stars=data.sys_standards.filter(r=>r.side===side&&r.tilt===val('tilt'))
   const rows=[...maps.map(r=>({...r,source:'seasons'})),...pixels.map(r=>({...r,source:'profiles'})),...stars.map(r=>({...r,source:'standards'}))]
   const profiles=['p25','median','p75'].map((k,i):Series=>({label:['p25','p50','p75'][i],points:pixels.map(r=>[(+r.lo+ +r.hi)/2,+r[k]])}))
   return report(tr('Звёзды в двух сезонах SWAN','Stellar checks in two SWAN seasons'),`
    <p>${tr('Из 200 ярчайших направлений каждой карты считаем совпадения со звёздами TD-1 в пределах 1°. Результат зависит от начала отсчёта поворота.','Count matches to TD-1 stars within 1° among the 200 brightest rays per map. The result depends on the roll reference.')}</p>
    <div class="phys-metrics">${metric(tr('Солнечный север','Solar north'),count('0'))+metric(tr('Север эклиптики','Ecliptic north'),count('1'))}</div>
    ${legend(profiles.map(s=>s.label))}
    ${plot(tr('Доля пика звезды по интервалам','Fraction of the stellar peak by bin'),tr('Расстояние до звезды, °','Separation from star, °'),[0,.5,1,1.5,2,2.5],[-.2,0,.5,1],profiles)}
    ${table(tr('Элемент ','Pixel ')+val('detector'),[tr('Угол, °','Angle, °'),'n','p25','p50','p75'],pixels.map(r=>[num(+r.lo)+'–'+num(+r.hi),r.n,...['p25','median','p75'].map(k=>num(+r[k],Math.abs(+r[k])<.001?5:3))]))}
    <p>${tr('Выше — доля пика звезды по расстоянию до центра. Ниже — отдельная проверка целого датчика. Наклон меняет пробный отклик на каждые 50 нм от Lyα. Сравните сигнал 2025/2015 и перевод отсчётов в рэлеи для обеих эпох.','Above, a fraction of the stellar peak by separation. Below, an independent check of the entire sensor. The tilt changes trial response per 50 nm from Lyα. Compare the 2025/2015 count ratio and the two conversions into rayleighs.')}</p>
    ${table('CALSPEC · R / (count s⁻¹)',[tr('Звезда','Star'),'2025/2015','2015','2025'],stars.map(r=>[r.star,...['ratio','gain15','gain25'].map(k=>num(+r[k]))]))}`,
    rows,['seasons','profiles','photometry','standards','response','sky_files'],atlasLink)
  }
  if(study==='transport'){
   const rows=data.sys_transfer.filter(r=>r.nodes==='192'&&r.km===val('birth')&&r.b_kms===val('speed'))
   return report(tr('Насколько ярким должно быть кольцо?','How bright should the ring be?'),`
    <p>${tr('Сравните отношение яркости кольца 1–1,5″ к центру до 0,5″. Учитываем проекцию скорости на луч зрения и поглощение в одной линии воды. b задаёт ширину линии на уровне 1/e.','Compare brightness in the 1–1.5″ ring to the central 0.5″. We account for projected expansion and absorption in one water line. The parameter b gives the line half-width at 1/e.')}</p>
    ${table('MIRI · H₂O',['λ · μm',tr('Прозрачная','Thin'),tr('Перенос','Transfer'),tr('Оценка 2.11','2.11 proxy'),tr('Измерено','Observed')],rows.map(r=>['um','thin','ratio','proxy','observed'].map(k=>num(+r[k],5))))}
    <p>${tr('Функция источника считается постоянной. Распределение возбуждённых молекул и вычитание фона остаются неопределёнными.','We assume a constant source function. Excitation and background subtraction remain uncertain.')}</p>`,rows,['transfer'],atlasLink)
  }
  if(study==='neighbors'){
   const rows=data.sys_neighbors.filter(r=>r.T_K===val('cold')&&r.width_nm===val('resolution')&&r.response===val('wings'))
   return report(tr('Что попадает в окно 6,391 мкм?','What falls in the 6.391 μm window?'),`
    <p>${tr('В окне ±4 нм считаем центры переходов, суммируем силы поглощения с учётом размытия и указываем длину волны наибольшего вклада. Для крыльев заменяем 10% площади профилем Лоренца.','Within ±4 nm count line centres, sum absorption strengths after blurring and locate the strongest weighted line. The wings option assigns 10% of the area to a Lorentzian.')}</p>
    ${table('HITRAN · 6.391 μm',[tr('Форма','Species'),'n','λ · μm',tr('см/молекулу','cm/molecule'),tr('Извне, %','Outside, %')],rows.map(r=>[r.gas==='H218O'?'H₂¹⁸O':species(r.gas),r.inside,num(+r.peak_um,6),(+r.strength).toExponential(3),num(100* +r.outside/+r.strength,3)]))}
    <p>${tr('Наличие перехода в каталоге не доказывает присутствия газа в коме. Для прогноза излучения нужны данные о количестве и возбуждении молекул.','A catalogue line does not establish a detection. Emission depends on abundances and excitation.')}</p>`,rows,['neighbors','molecules'],atlasLink)
  }
  if(study==='sampling'){
   const rows=data.sys_bands.filter(r=>r.carbon===val('carbonvol')&&r.weight===val('quadrature')&&r.fraction===val('dustpart'))
   return report(tr('Как влияют размеры и состав пыли 2I?','How do size and composition affect 2I dust?'),`
    <p>${tr('Усредняем по четырём независимым последовательностям поворотов. Сравните среднюю поляризацию и разброс в V и R с VLT при фазе 18,06°. Наклон задаёт распределение радиусов от 0,08 до 0,28 мкм.','We average four independently scrambled orientation sets. Compare the mean and scatter in V and R with VLT at 18.06°. The slope describes the radius distribution from 0.08 to 0.28 μm.')}</p>
    ${table('P · %',[tr('Форма','Shape'),tr('Наклон','Slope'),'V','SD V','R','SD R'],rows.map(r=>[r.shape==='chain'?tr('Цепочка','Chain'):tr('Тетраэдр','Tetrahedron'),...['slope','V','sdV','R','sdR'].map(k=>num(+r[k],4))]))}
    <p>VLT · V = −${num(1.05)} ± ${num(.15)}% · R = −${num(.82)} ± ${num(.13)}%</p>`,
    rows,['bands','ensemble','intensity'],'<a href="#read/borisov">2I / Borisov →</a>')
  }
  if(study==='timing'){
   const key=val('kappa')
   const rows:Row[]=data.repeat_rates.filter(r=>r.source===val('solar')).map(r=>({...r,...data.repeat_schedule.find(s=>s.date===r.date)}))
   const errors=rows.map(r=>100*Math.abs(+r[key]/+r.published-1)).sort((a,b)=>a-b)
   const names=[tr('Статья','Published'),tr('Модель','Model')]
   const series=['published',key].map((k,i):Series=>({label:names[i],points:rows.map(r=>[(Date.parse(r.utc+'Z')-Date.UTC(2025,10,1))/86400000,+r[k]])}))
   return report(tr('Когда SWAN наблюдал комету?','When did SWAN observe the comet?'),`
    <p>${tr('В версии 2.11 исправлена ориентация по звёздам TD-1. Время UTC взвешено по площади пересечения лучей с апертурой. Дата карты может отличаться. Показаны доли SU+Z и внешнего ряда обоих датчиков.','Version 2.11 corrects the roll reference using TD-1 stars. UTC is weighted by footprint overlap. The map date can differ. The table gives the shares of SU+Z and of edge pixels across both sensors.')}</p>
    <div class="phys-metrics">${metric(tr('Медиана |Q/Qст − 1|','Median |Q/Qpub − 1|'),num((errors[7]+errors[8])/2,2)+'%')+metric(tr('Масштаб Lyα','Lyα scale'),num(+rows[0].scale,5))}</div>
    ${legend(names)}${plot('Q · 10²⁸ s⁻¹',tr('Дни с 1 ноября 2025','Days since 1 Nov 2025'),[10,20,30,40,50],[0,2,4,6],series)}
    ${table('SWAN · Q · 10²⁸ s⁻¹',[tr('Карта','Map'),'UTC · 2025','+Z, %',tr('Край, %','Edge, %'),...names],rows.map(r=>[r.date.slice(5),r.utc.slice(5,16).replace('T',' '),num(+r.plus*100,1),num(+r.edge*100,1),num(+r.published),num(+r[key])]))}
    <p>${tr('Q делим на κ. У LYRA наблюдается деградация канала. После выравнивания по GOES-18 шкалы связаны. Подтвердить абсолютную калибровку или выбрать κ по этому сравнению нельзя.','Q is divided by κ. The LYRA channel has degraded. Scaling to GOES-18 ties their amplitudes together. This comparison cannot establish the absolute calibration or select κ.')}</p>`,
    rows,['schedule','rates','footprint','lyra'],atlasLink)
  }
  if(study==='stars'){
   const rows=data.repeat_alignment.filter(r=>val('sensor')==='both'||r.side===val('sensor'))
   const hits=(key:string)=>String(rows.filter(r=>r.ecliptic===key).reduce((s,r)=>s+ +r.matches,0))
   const solar=tr('Солнечный север','Solar north'),ecl=tr('Север эклиптики','Ecliptic north')
   const pairs=rows.filter(r=>r.ecliptic==='1').map(r=>{
    const old=rows.find(s=>s.date===r.date&&s.side===r.side&&s.ecliptic==='0')!
    return [r.date.slice(5),+r.side>0?'+Z':'−Z',old.matches,r.matches,num(+old.error*100,2),num(+r.error*100,2)]
   })
   return report(tr('Где должны быть видны 26 звёзд?','Where should 26 stars appear?'),`
    <div class="phys-metrics">${metric(solar,hits('0'))+metric(ecl,hits('1'))}</div>
    <p>${tr('Для каждой даты и датчика считаем, сколько из 200 ярчайших лучей попало в пределах 1° от звезды. Одну звезду можно увидеть многократно. Последние столбцы показывают ошибку относительно карты L2 для двух вариантов.','For each sensor and date, count how many of the 200 brightest rays fell within 1° of a reference star. One star can contribute repeatedly. The final columns give the two errors relative to the L2 map.')}</p>
    ${table('TD-1 · 2025',[tr('Дата','Date'),'SU',solar,ecl,'Δ₁, %','Δ₂, %'],pairs)}`,rows,['alignment','standards','offsets'],atlasLink)
  }
  if(study==='pointings'){
   const key=val('quantity'),rows=data.repeat_water.filter(r=>r.center===val('centering'))
   const ref=data.repeat_scatter.find(r=>r.quantity===key)!
   const mean=rows.reduce((a,r)=>a+ +r[key],0)/rows.length
   const sd=Math.sqrt(rows.reduce((a,r)=>a+(+r[key]-mean)**2,0)/(rows.length-1))
   return report(tr('Повторяется ли оценка по четырём спектрам?','Do four spectra agree?'),`
    <div class="phys-metrics">${metric(tr('Среднее','Mean'),num(mean,5))+metric(tr('Разброс','Sample SD'),num(sd,5))+metric(tr('ERR по профилю','ERR at fitted centre'),num(+ref.noise,5))}</div>
    ${table('G235H · 2025-12-22',['№','x','y','T · K','OPR','Q · 10²⁷ s⁻¹','χ²ν'],rows.map(r=>[r.position,...['cx','cy','T_K','opr','Q27','chi2'].map(k=>num(+r[k],5))]))}
    <p>${tr('Для центра по профилю есть 512 подгонок со случайным шумом. Они не учитывают корреляции. Отдельно сравниваем карты по 305 общим ячейкам. Интерполяция сглаживает шум.','The 512 refits at fitted centres assume independent errors. Separately, 305 matched cells test map registration. Interpolation smooths noise.')}</p>
    ${table(tr('Карты · выбранная величина','Maps · selected quantity'),[tr('Округление · RMS','Rounded RMS'),tr('Интерполяция · RMS','Interpolated RMS'),tr('Разброс средних','SD of means'),tr('Ошибка разности версий','SE across versions')],[['rms_integer','rms_profile','maps_sd','block4'].map(k=>num(+ref[k],5))])}`,
    rows,['water','scatter','cells','draws','inputs'],atlasLink)
  }
  if(study==='edge'){
   const rows=data.repeat_methane.filter(r=>r.center===val('centering')&&r.visit===val('point'))
   const values=rows.filter(r=>r.position==='1').map(r=>[r.offset,num(+r.um,8),+r.offset<0?tr('Да','Yes'):tr('Нет','No'),
    ...rows.filter(s=>s.offset===r.offset).map(s=>num(+s.raw_uJy,2))])
   return report(tr('Что видно у края маски?','What lies at the mask edge?'),`
    <p>${tr('Четыре экспозиции до вычитания примесей. Нулевой канал лежит на 3,31495139 мкм после сдвига +0,399 нм. Пять точек слева исключены из подгонки. Наклон сам по себе не указывает на дефект канала.','Four exposures before removing contaminants. Channel zero falls at 3.31495139 μm after a +0.399 nm shift. Five samples to the left are masked in the fit. A slope alone cannot identify a defective channel.')}</p>
    ${table('G395H · 2025-12-23 · μJy',['Δ','λ · μm',tr('Маска','Masked'),'1','2','3','4'],values)}`,
    rows,['methane','inputs'],atlasLink)
  }
  if(study==='fluor'){
   const rows=data.repeat_windows.filter(r=>r.width_nm===val('lsf'))
   return report(tr('Объясняет ли вода яркость кольца?','Can water explain the bright ring?'),`
    <p>${tr('Для каждого окна ±4 нм выбираем ширину спектрального отклика и масштаб выделения воды. Показываем число пиков, вклад за границами окна и отношение яркости кольца к центру после размытия по звезде.','Choose a spectral width and water release scale for each ±4 nm window. Compare peak counts, contributions from outside the window and ring-to-core ratios after stellar blurring.')}</p>
    ${table('MIRI · H₂O',['λ · μm',tr('Пики','Peaks'),tr('Извне, %','Leak, %'),'τ',tr('Модель','Model'),tr('Данные','Observed')],rows.map(r=>[num(+r.um),r.peaks,num(+r.leak*100,4),num(+r.tau),num(+r[val('halo')]),num(+r.measured)]))}
    <p>${tr('Оценка τ по двум расчётам PSG условно отнесена к радиусу 0,25″. Другие молекулы в расчёт не входят.','The optical depth inferred from two PSG runs is assigned to 0.25″ by assumption. Other molecules are omitted.')}</p>`,
    rows,['windows','fluorescence','spectrum'],atlasLink)
  }
  if(study==='orders'){
   const rows=data.repeat_polar.filter(r=>r.shape===val('geometry')&&r.grid===val('mixture')&&r.fraction===val('portion'))
   const values=rows.filter(r=>r.rotations==='512').map(r=>[r.band,+r.slope?num(+r.slope):'—',r.order,
    ...rows.filter(s=>s.band===r.band&&s.slope===r.slope&&s.order===r.order).map(s=>num(+s.pol_pct,4))])
   return report(tr('Устойчив ли знак поляризации?','Is the polarisation sign stable?'),`
    <p>${tr('Сравните предсказания для силиката при трёх числах поворотов. Порядок задаёт число мультиполей, наклон — распределение размеров. Для одного радиуса наклон не нужен.','Compare silicate predictions at three orientation counts. The order sets the multipole truncation and the slope sets the size distribution. Single-size models have no slope.')}</p>
    ${table('2I · P, % · 18.06°',[tr('Фильтр','Band'),tr('Наклон','Slope'),tr('Порядок','Order'),'512','1 024','2 048'],values)}
    <p>VLT · V = −${num(1.05)} ± ${num(.15)}% · R = −${num(.82)} ± ${num(.13)}%</p>`,
    rows,['polar','scattering'],'<a href="#read/borisov">2I / Borisov →</a>')
  }
  if(study==='blocks'){
   const rows=data.blocks.filter(r=>r.block===val('block')&&r.quantity===val('quantity'))
   const inner=rows.find(r=>r.lo==='0'&&r.hi==='10')!
   const lags=data.lags.filter(r=>r.lag==='1'||(+r.dx+ +r.dy)===1)
   return report(tr('Меняется ли вывод о воде при повторной обработке?','Does reprocessing change the water estimate?'),`
    <div class="phys-metrics">${metric(tr('В пределах 1″','Within 1″'),inner.n+tr(' ячеек',' cells'))+metric('Δ · 3.0.0 − 1.20.2',num(+inner.delta,4))+metric(tr('Ошибка Δ','SE of Δ'),num(+inner.se,4))}</div>
    <p>${tr('Для двух кубов G235H выбраны общие ячейки и длины волн. Вычитаем повторную обработку из архивной. Увеличьте блок, чтобы учесть связь соседних ячеек. Последняя строка объединяет три внутренних кольца.','Both G235H cubes use matched cells and wavelengths. We subtract the replay from the archive. Increase the block size to group nearby cells. The last row combines the inner three rings.')}</p>
    ${table('JWST · G235H',[tr('Радиус, ″','Radius, ″'),'n','1.20.2','3.0.0','Δ','SE','SE min','SE max'],rows.map(r=>[num(+r.lo/10)+'–'+num(+r.hi/10),r.n,...['replay','archive','delta','se','low','high'].map(k=>num(+r[k],4))]))}
    <p>${tr('Диапазон ошибки отражает только сдвиг границ блоков. Внизу показана медианная корреляция остатков между соседними спектрами или каналами. В неё входят погрешности модели.','The SE range reflects moving the block boundaries only. Median correlations of residuals between adjacent cells or channels below include model errors.')}</p>
    ${table(tr('Связь остатков','Residual correlations'),[tr('Версия','Version'),'Δx','Δy',tr('Каналы','Lag'),tr('Пары','Pairs'),'r'],lags.map(r=>[r.version,r.dx,r.dy,r.lag,r.pairs,num(+r.median)]))}`,
    rows,['blocks','lags','paired','ramps','references','dark1'],atlasLink)
  }
  if(study==='visits'){
   const rows=data.visits.filter(r=>r.degree===val('poly')&&r.thin===val('thin'))
   return report(tr('Как связаны измерения CO₂ и воды?','How do CO₂ and water vary together?'),`
    <p>${tr('Из пяти пар наблюдений 23 декабря составляем все 3 125 выборок с возвращением. Для отношения средних R сравните стандартную ошибку без связи и с учётом пар, затем границы центральных 68% выборок.','We enumerate all 3,125 resamples of the five paired observations on 23 December. For the ratio of means R, compare the independent and paired standard errors with the central 68% of resamples.')}</p>
    ${table('CO₂ / H₂O',['T · K','r','R',tr('Среднее отношений','Mean ratio'),tr('Без связи','Independent SE'),tr('Парная','Paired SE'),'p16','p84'],rows.map(r=>['T_K','corr','ratio','mean_ratio','naive','paired','p16','p84'].map(k=>num(+r[k],4))))}
    <p>${tr('Визиты покрывают часть кольца. Их разброс не объясняет, почему в таблице статьи указано 1,03, а в тексте получается 0,955.','The visits cover part of the annulus. Their scatter cannot resolve the difference between 1.03 in the published table and 0.955 from the text.')}</p>`,
    rows,['visits'],'<a href="#claim/dec-ratio">C03 →</a>')
  }
  if(study==='influence'){
   const rank=val('rank')
   const rows=data.influence.filter(r=>r.floor===val('floor')).sort((a,b)=>Math.abs(+b[rank])-Math.abs(+a[rank]))
   const base=data.blends.find(r=>r.floor===val('floor')&&r.species==='all')!
   return report(tr('Какой канал сильнее меняет D/H?','Which channel moves D/H most?'),`
    <div class="phys-metrics">${metric(tr('Все 92 канала','All 92 channels'),num(+base.DH_pct)+'%')+metric(tr('Первый в списке','Top sample'),num(+rows[0].um,6)+' μm')}</div>
    <p>${tr('Меняйте сортировку между сдвигом D/H при исключении одной точки и вкладом в χ² полного решения. Показаны первые десять из 92 каналов. Большое влияние само по себе не повод удалять точку.','Switch between D/H change after omitting a point and its contribution to the full χ². Ten of 92 channels are shown. High influence alone does not justify rejection.')}</p>
    ${table('CH₄ + CH₃D',['λ · μm','z','χ² · %',tr('Без точки, %','Omitted D/H, %'),tr('Δ, п.п.','Δ, pp')],rows.slice(0,10).map(r=>[num(+r.um,6),num(+r.z),num(+r.share*100),num(+r.omit_DH),num(+r.delta_pp,4)]))}
    <p>${tr('Проверка шаблонов с квадратичным фоном. В статье опубликовано 3,18 ± 0,30%.','Template test with a quadratic baseline. Published value 3.18 ± 0.30%.')}</p>`,
    rows,['influence','blends'],atlasLink)
  }
  if(study==='depth'){
   const rows=data.depth.filter(r=>r.rho_as===val('rho')&&r.b_kms===val('width'))
   const sky=data.background.filter(r=>+r.um===6.391&&r.common==='1'&&r.edge_nm==='6'&&r.sky==='median')
   return report(tr('Как различить поглощение и ошибку фона?','Opacity or baseline uncertainty?'),`
    <p>${tr('Для сильнейшего по интегральной интенсивности перехода в каждом окне оценена толщина в центре линии в холодном равновесном газе. Меняйте расстояние до ядра ρ и доплеровскую ширину b. Модель не учитывает флуоресценцию.','Line-centre depth assumes cold gas in equilibrium and uses the strongest integrated transition in each window. Vary the projected distance ρ and Doppler width b. Fluorescence is omitted.')}</p>
    ${table('H₂O · LTE',[tr('Окно, мкм','Window, μm'),'T · K','λ₀ · μm','J Kₐ Kc','τ₀'],rows.map(r=>[num(+r.um),num(+r.T_K),num(+r.rest_um,6),r.upper.replaceAll('_',' ')+' ← '+r.lower.replaceAll('_',' '),(+r.tau).toExponential(3)]))}
    <p>${tr('На 6,391 мкм доступно 223 из 236 ячеек кольца. Парабола вместо прямой уменьшает остаток в центре и меняет отношение.','At 6.391 μm, 223 of 236 annulus cells are available. A quadratic baseline reduces the central residual and changes the ratio.')}</p>
    ${table('6.391 μm · MJy/sr × nm',[tr('Степень','Degree'),tr('Центр','Core'),tr('Кольцо','Ring'),tr('Отношение','Ratio')],sky.map(r=>[r.degree,num(+r.core),num(+r.ring),num(+r.ratio)]))}`,
    rows,['depth','background'],atlasLink)
  }
  if(study==='scan'){
   const key=val('scale')
   const rows=data.scan.filter(r=>r.steps==='16'&&r.goes===val('goes')&&Boolean(+r.lag_d)===Boolean(+val('lag'))).sort((a,b)=>a.utc.localeCompare(b.utc))
   const errors=rows.map(r=>100*Math.abs(+r[key]/+r.published-1)).sort((a,b)=>a-b)
   const names=[tr('Статья','Published'),tr('Модель','Model')]
   const series=['published',key].map((k,i):Series=>({label:names[i],points:rows.map(r=>[(Date.parse(r.utc+'Z')-Date.UTC(2025,10,1))/86400000,+r[k]])}))
   return report(tr('Архив SWAN · версия 2.10','SWAN archive · version 2.10'),`
    <p><strong>${tr('В этой версии неверно выбрана ориентация аппарата. Сравнение со звёздами изменило времена и состав наблюдений.','The old pointing model used the wrong roll reference. Stellar registration changed the times and sensor assignments.')}</strong> <a href="#compare/repeat">${tr('Исправленные результаты','Corrected results')} →</a></p>
    <div class="phys-metrics">${metric(tr('Медиана |Q/Qст − 1|','Median |Q/Qpub − 1|'),num((errors[7]+errors[8])/2,1)+'%')+metric(tr('Максимум |Δt|, ч','Max |Δt|, h'),num(Math.max(...rows.map(r=>Math.abs(+r.shift_h))),2))}</div>
    <p>${tr('Вместо середины карты используем медиану времён попадания лучей в апертуру. Указаны датчик, сдвиг времени и сдвиг солнечного ряда в сутках. Q делится на κ. Сравните два спутника и допущение о вращении Солнца.','Use the median time of ray centres in the aperture. Compare sensors, offsets from map midpoint and solar series shifts in days. Divide Q by κ. Try both satellites and the solar rotation assumption.')}</p>
    ${legend(names)}${plot('Q · 10²⁸ s⁻¹',tr('Дни с 1 ноября 2025','Days since 1 Nov 2025'),[10,20,30,40,50],[0,2,4,6],series)}
    ${table('SWAN · Q · 10²⁸ s⁻¹',['UTC · 2025','SU','Δt · h','Δ☉ · d',...names],rows.map(r=>[r.utc.slice(5,16).replace('T',' '),+r.side>0?'+Z':'−Z',num(+r.shift_h,2),num(+r.lag_d,2),num(+r.published),num(+r[key])]))}
    <p>${tr('Расчёт условный. Два прибора EXIS могут иметь общую систематику. Время лучей приближённое, яркость взята из общей карты L2.','Conditional model. The EXIS instruments can share biases. Ray times are approximate and brightness comes from a merged L2 map.')}</p>`,
    rows,['scan','passages','gains','rays','goes19'],atlasLink)
  }
  if(study==='precision'){
   const rows=data.precision.filter(r=>r.shape===val('geometry')&&r.carbon===val('graphite')&&r.fraction===val('fraction'))
   const values=rows.filter(r=>r.rotations==='512').map(r=>{
    const sample=rows.filter(s=>r.slope===s.slope&&r.band===s.band)
    return [r.band+' · '+num(+r.slope),...sample.map(s=>num(+s.pol_pct,4)),num(+r.pol_pct- +sample[1].pol_pct,4)]
   })
   return report(tr('Сколько ориентаций достаточно?','How many orientations suffice?'),`
    <p>${tr('Каждая строка задаёт фильтр и показатель распределения размеров s. Слева направо растут порядок мультиполей и число ориентаций. Δ показывает изменение при переходе со 128 на 512 ориентаций в процентных пунктах.','Each row gives a filter and size exponent s. Multipole order and orientation count increase from left to right. Δ is the change from 128 to 512 orientations in percentage points.')}</p>
    ${table('P · % · 18.06°',[tr('Полоса · s','Band · s'),'5 / 128','8 / 128','8 / 512','Δ'],values)}
    <p>${tr('VLT измерил −1,05 ± 0,15% в V и −0,82 ± 0,13% в R. Все 72 расчёта при 512 ориентациях дают положительный знак. Сходимость для всей сетки не установлена.','VLT measured −1.05 ± 0.15% in V and −0.82 ± 0.13% in R. All 72 predictions at 512 orientations are positive. Convergence across the grid remains unproven.')}</p>`,
    rows,['precision','terms'],'<a href="#read/borisov">2I / Borisov →</a>')
  }
  if(study==='temperature'){
   const key=val('layer')
   const rows=data.zones.filter(r=>(r.thin==='1'?'thin':r.degree==='3'?'cubic':+r.shift_nm===0?'raw':'base')===val('model'))
   const colors=['#22385b','#27587c','#28818a','#3ba796','#86cab3','#f3dd8a','#ffad50','#e66b36']
   const limits=key==='opr'?[2,2.3,2.5,2.7,2.9,3.1,3.5]:key==='T_K'?[9,12,15,18,21,24,27]:[.3,.5,.7,.9,1.2,1.5,2]
   const caption=document.querySelector<HTMLSelectElement>('#cmp-layer')!.selectedOptions[0].text
   const pixels=data.spaxels.map(r=>{
    const fill=colors[limits.filter(n=>+r[key]>=n).length]
    return `<rect x="${(17+ +r.x)*8}" y="${(17- +r.y)*8}" width="8" height="8" fill="${fill}" data-x="${r.x}" data-y="${r.y}"/>`
   })
   return report(tr('Как меняется вода с расстоянием от ядра?','How does water change away from the nucleus?'),`
    <div class="phys-metrics">${metric('JWST · G235H','22.12.2025')+metric(tr('Орто / пара внутри 1″','Ortho / para within 1″'),num(2.699))+metric(tr('Q · 1,6–1,8″','Q · 1.6–1.8″'),num(+rows.at(-1)!.Q27)+' × 10²⁷ s⁻¹')}</div>
    <div class="cmp-flight"><figure class="cmp-water"><figcaption>${caption} · ${tr('основная модель','reference model')}</figcaption>
    <svg viewBox="-4 -4 288 328" role="img" aria-label="${caption} · 35 × 35 · 0.1″">
     ${pixels.join('')}<g id="cmp-marker" pointer-events="none"><circle r="6" fill="none" stroke="black" stroke-width="4"/><circle r="6" fill="none" stroke="white" stroke-width="2"/></g>
     ${colors.map((c,i)=>`<rect x="${i*35}" y="288" width="35" height="9" fill="${c}"/>`).join('')}
     ${limits.map((l,i)=>`<text x="${(i+1)*35}" y="315" text-anchor="middle">${num(l)}</text>`).join('')}
    </svg></figure><div class="cmp-probe"><h3>${tr('Параметры в точке','Pixel properties')}</h3>
    <p>${tr('Коснитесь карты или измените координаты стрелками на ползунках. Один шаг равен 0,1″. Начало координат в центре, x растёт вправо, y вверх.','Tap the map or use the arrow keys on the sliders. One step is 0.1″ from the centre, x right and y up.')}</p>
    ${['x','y'].map(axis=>`<label>${axis}<input id="cmp-${axis}" type="range" min="-17" max="17" value="0"></label>`).join('')}
    <output id="cmp-pixel" for="cmp-x cmp-y"></output>
    <p>${tr('Карта показывает 1 004 пространственных элемента. Две подгонки упираются в границу модели. В таблице заново подбираем параметры по среднему спектру каждой зоны. Переключатель расчёта меняет таблицу и Q над картой.','The map shows 1,004 spaxels. Two fits reach a model boundary. We refit each zone’s mean spectrum. The zone model changes the table and Q above the map.')}</p></div></div>
    ${table(tr('Средние спектры · Q в 10²⁷ с⁻¹','Zone spectra · Q in 10²⁷ s⁻¹'),['ρ · ″','T · K','N · 10¹⁸ m⁻²','OPR','Q','χ²ν'],
      rows.map(r=>[num(+r.inner_px/10)+'–'+num(+r.outer_px/10),...['T_K','N18','opr','Q27','chi2_red'].map(k=>num(+r[k]))]))}
    <p>${tr('Разброс OPR внутри 1″ равен 0,115. Соседние измерения связаны. Перевод плотности в Q предполагает стационарное изотропное истечение со скоростью 310 м/с.','OPR scatter within 1″ is 0.115. Neighbouring pixels are correlated. Converting column density to Q assumes steady isotropic outflow at 310 m/s.')}</p>`,
    rows,['spaxels','zones','g235','models'],atlasLink)
  }
  if(study==='ratio23'){
   const rows=data.quotient.filter(r=>r.degree===val('poly')&&r.T_water===val('heat')&&r.thin_CO2===val('opacity'))
   const sum=(k:string)=>rows.reduce((s,r)=>s+ +r[k],0)
   return report(tr('Почему два средних дают разные отношения?','Why do the two averages disagree?'),`
    <div class="phys-metrics">${metric(tr('Среднее отношений','Average of ratios'),num(sum('ratio')/rows.length))+metric(tr('Отношение средних','Ratio of averages'),num(sum('QC27')/sum('QW27')))}</div>
    <p>${tr('23 декабря 2025. В таблице 1 напечатано 1,03, в §4.1 указано 0,955. Деление сумм даёт больший вес визитам с более высоким выходом воды. Нет данных, чтобы приписать расхождение в статье этому эффекту.','23 December 2025. Table 1 prints 1.03 and §4.1 gives 0.955. Dividing sums gives greater weight to visits with higher water production. There is no evidence that this explains the published discrepancy.')}</p>
    ${table('Q · 10²⁷ s⁻¹',[tr('Визит','Visit'),'T (CO₂) · K','Q (CO₂)','Q (H₂O)','CO₂ / H₂O',tr('Граница','Boundary')],
     rows.map(r=>[r.visit,num(+r.T_CO2),num(+r.QC27),num(+r.QW27),num(+r.ratio),+r.boundary?tr('да','yes'):tr('нет','no')]))}
    <p>${tr('Спектры покрывают часть кольца. Температуру воды задаём по другому дню. Для сравнения нужны совместные ошибки и полная пространственная выборка.','The spectra cover part of an annulus. Water temperature comes from another day. Comparison requires joint errors and complete spatial coverage.')}</p>`,
    rows,['quotient','band_models'],'<a href="#claim/dec-ratio">C03 →</a>')
  }
  if(study==='isotopes'){
   const rows=data.joint.filter(r=>val('error')==='all'||r.floor===val('error'))
   return report(tr('Насколько устойчив D/H в метане?','How stable is methane D/H?'),`
    <p>${tr('Одна температура для CH₄ и CH₃D, 92 канала. К ошибкам добавляем в квадратуре долю яркости CH₄. Меняем знак остатков блоками по четыре канала 600 раз. Интервал охватывает центральные 68% реализаций.','CH₄ and CH₃D share a temperature across 92 channels. We add a fraction of CH₄ brightness in quadrature to the errors. We flip residual signs in blocks of four channels 600 times. The interval spans the central 68% of trials.')}</p>
    ${table(tr('Совместная подгонка','Joint fit'),[tr('Фон','Degree'),'σ +','T · K','D/H · %','16–84%','ρ(T, D/H)','χ²ν'],rows.map(r=>[r.degree,num(+r.floor*100)+'%',num(+r.T_K,2),num(+r.DH_pct,2),interval(num(+r.p16,2),num(+r.p84,2)),num(+r.corr_T_DH),num(+r.chi2_red,1)]))}
    <p>${tr('Даже минимальный приведённый χ² равен 13. Эти интервалы не учитывают всех систематических ошибок. Для сравнения используем журнальный результат 3,18 ± 0,30%.','Even the lowest reduced χ² is 13. These intervals omit systematic errors. We keep the journal value of 3.18 ± 0.30% for comparison.')}</p>`,
    rows,['joint','covariance'],'<a href="https://doi.org/10.1038/s41550-026-03002-5">C86 ↗</a>')
  }
  if(study==='star'){
   const rows=data.blur.filter(r=>r.length_km===val('release')).sort((a,b)=>+a.um- +b.um)
   const names=[tr('Измерение','Measured'),tr('Тонкий слой','Thin limit'),'τ = 3']
   const series=['measured','thin','tau3'].map((key,i):Series=>({label:names[i],scatter:true,points:rows.map(r=>[+r.um,+r[key],'',r.um+' μm · '+num(+r[key])])}))
   return report(tr('Сколько света попадает в кольцо?','How much light reaches the annulus?'),`
    <p>${tr('Делим среднюю яркость на 1–1,5″ на яркость внутри 0,5″. Для каждой длины волны измеряем размытие по звезде HD 163466. На графике два визита MIRI. Сравниваем с заданными оптическими толщинами при 0,25″.','Divide the mean brightness at 1–1.5″ by that inside 0.5″. We measure blurring at each wavelength on HD 163466. The chart combines two MIRI visits and compares assumed optical depths at 0.25″.')}</p>
    ${legend(names)}${plot(tr('Кольцо / центр','Annulus / core'),'λ · μm',[6,6.3,6.6,6.9],[0,.3,.6,.9,1.2],series)}
    ${table('JWST · MIRI',['λ · μm',tr('Визит','Visit'),'r₈₀ · ″',names[0],names[1],'τ = 0.3','τ = 1','τ = 3',tr('Подбор τ','Fitted τ')],
    rows.map(r=>[num(+r.um),r.visit,...['r80_as','measured','thin','tau03','tau1','tau3','tau_match'].map(k=>r[k]?num(+r[k]):'—')]))}
    <p>${tr('Прочерк означает, что при τ от 0 до 10 совпадения нет. Несколько распределений воды дают близкий профиль. Оптическая толщина конкретного перехода остаётся неизвестной.','A dash means no match for τ from 0 to 10. Different water distributions give similar profiles. The opacity of each transition remains unknown.')}</p>`,
    rows,['blur','psf'],atlasLink)
  }
  if(study==='hydrogen'){
   const key=val('process')
   const rows=data.hydrogen.filter(r=>r.history===val('source')).map(r=>({...r,gap_s:data.sensors.find(s=>s.date===r.date)!.gap_s}) as Row)
   const errors=rows.map(r=>100*Math.abs(+r[key]/+r.published-1)).sort((a,b)=>a-b)
   const names=[tr('Статья','Published'),tr('Модель','Model')]
   const series=['published',key].map((k,i):Series=>({label:names[i],points:rows.map(r=>[(Date.parse(r.date)-Date.UTC(2025,10,1))/86400000,+r[k]])}))
   return report(tr('Как движение атомов меняет оценку выхода воды?','How does atomic motion affect the water estimate?'),`
    <div class="phys-metrics">${metric(tr('Медиана |Q/Qст − 1|','Median |Q/Qpub − 1|'),num((errors[7]+errors[8])/2,1)+'%')+metric(tr('Частиц на момент','Particles per epoch'),'131 072')}</div>
    <p>${tr('Проверяем условную абсолютную шкалу без подгонки по ноябрю. Сравните центр солнечной линии Lyα с освещением движущихся атомов, затем добавьте давление света. В вариантах с κ делим Q на 1,28.','Test a conditional absolute scale without fitting November. Compare solar Lyα line centre with illumination of moving atoms, then add radiation pressure. Options with κ divide Q by 1.28.')}</p>
    ${legend(names)}${plot('Q · 10²⁸ s⁻¹',tr('Дни с 1 ноября 2025','Days since 1 Nov 2025'),[10,20,30,40,50],[0,2,4,6],series)}
    ${table('SOHO / SWAN · 2025',[tr('Дата','Date'),'vᵣ · km/s','g · 10⁻³ s⁻¹',names[0],names[1],tr('Разрыв, ч','Gap, h')],rows.map(r=>[r.date.slice(5),num(+r.vr_kms,2),num(+r.g_comet*1000),num(+r.published),num(+r[key]),num(+r.gap_s/3600,2)]))}
    <p>${tr('g дано для скорости ядра. Разрыв между отсчётами двух сенсоров 15 декабря достигает 15,91 ч. Поток взят с общей карты. Используем полосу GOES шириной 1 нм, без поправки на солнечную долготу.','g is shown at the nucleus velocity. The scan gap on 15 December reaches 15.91 h. Flux comes from the merged map. We use a 1 nm GOES band without a solar longitude correction.')}</p>`,
    rows,['hydrogen','solar','sensors'],atlasLink)
  }
  if(study==='cluster'){
   const rows=data.aggregate.filter(r=>r.shape===val('shape')&&r.fraction===val('fine'))
   const checks=data.orientations.filter(r=>r.shape===val('shape')&&r.fraction===val('fine'))
   const entry=(r:Row,b:string)=>checks.find(c=>c.band===b&&c.radius_um===r.radius_um&&r.coupled==='1')
   const pol=(r:Row,b:string)=>{
    const check=entry(r,b)
    return num(+r['P'+b+'18_06'],2)+(check?' / '+num(+check.sample1024,2):'')
   }
   return report(tr('Удаётся ли предсказать знак поляризации 2I?','Can we predict the sign of polarisation for 2I?'),`
    <p>${tr('Контроль при 18,06° даёт V = −1,05 ± 0,15% и R = −0,82 ± 0,13%. На 106 ГГц измерено 8 ± 6 мкЯн. Ни одна из этих точек не участвовала в настройке.','At 18.06° the controls give V = −1.05 ± 0.15% and R = −0.82 ± 0.13%. The flux at 106 GHz is 8 ± 6 μJy. All three points were withheld.')}</p>
    ${table('VLT · % / ALMA · μJy',[tr('Радиус, мкм','Radius, μm'),tr('Связь','Coupled'),'V · %','R · %','106 GHz','Σχ²'],rows.map(r=>[num(+r.radius_um),r.shape==='single'?'—':+r.coupled?tr('да','yes'):tr('нет','no'),pol(r,'V'),pol(r,'R'),num(+r.flux106,4),num(+r.score,1)]))}
    <p>${tr('Связь учитывает повторное рассеяние между четырьмя сферами. Через косую черту даны результаты для 256 и 1 024 ориентаций. Знак может зависеть от сетки. Сумма квадратов нормированных отклонений относится к семи оптическим и трём радиоточкам. Даже минимум превышает 1 270.','Coupling allows multiple scattering between four spheres. A slash separates results for 256 and 1,024 orientations. The sign can depend on sampling. The squared normalised residuals sum over seven optical and three radio points. Even the minimum exceeds 1,270.')}</p>`,
    rows.map(r=>({...r,V1024:entry(r,'V')?.sample1024||'',R1024:entry(r,'R')?.sample1024||''})),
    ['aggregate','orientations','phase','indices','continuum'],'<a href="#read/borisov">2I / Borisov →</a>')
  }
  if(study==='maps'){
   const rows=data.recovery.filter(r=>+r.radius_km===+val('aperture')*1e6&&r.history===val('history'))
   const test=rows.filter(r=>r.train==='0')
   const errors=test.map(r=>Math.abs(+r.relative_error)*100).sort((a,b)=>a-b)
   const names=[tr('Статья','Published'),tr('Расчёт','Scaled estimate')]
   const series=['published','scaled_Q'].map((key,i):Series=>({label:names[i],points:rows.map(r=>[(Date.parse(r.date)-Date.UTC(2025,10,1))/86400000,+r[key]])}))
   const result=rows.map(r=>({...r,...data.signal.find(s=>s.date===r.date&&s.radius_km===r.radius_km)}))
   const field=data.fields.filter(r=>r.date===val('map-date'))
   const selectedMap=result.find(r=>r.date===val('map-date'))!
   return report(tr('Можно ли перенести ноябрьскую шкалу на декабрь?','Does the November scale transfer to December?'),`
    <div class="phys-metrics">${metric(tr('Карт для настройки','Calibration maps'),'7')+metric(tr('Для проверки','Test maps'),'9')+metric(tr('Медианная ошибка по модулю','Median absolute error'),num(errors[4],1)+'%')}</div>
    <p>${tr('Взяли сигнал вдоль пути кометы в картах Lyα и настроили общий масштаб по первым семи датам. После вертикальной линии шкала фиксирована. Показатели степенного закона взяты из статьи. Абсолютный выход воды требует раздельной калибровки сенсоров и солнечного спектра.','We measured Lyα along the comet track and set the scale on the first seven dates. The scale stays fixed after the vertical line. Power-law exponents come from the paper. Absolute rates require separate sensor calibration and the solar spectrum.')}</p>
    <div class="cmp-flight"><div>${legend(names)}${plot('Q · 10²⁸ s⁻¹',tr('Сутки с 1 ноября 2025 г. (1 ноября = 0)','Days since 1 November 2025 (1 Nov = 0)'),[10,20,30,40,50],[0,2,4,6],series,30)}</div>
    ${skyMap(selectedMap,field)}</div>
    ${table(tr('Карты SWAN · 2025','SWAN maps · 2025'),['UTC',tr('Сигнал','Signal'),tr('Контроль','Control'),'Q · Tan','Q · '+tr('расчёт','scaled'),'Δ (%)'],
     result.map(r=>[r.mid_utc.slice(5,16).replace('T',' '),num(+r.signal,1),num(+r.control,1),num(+r.published),num(+r.scaled_Q),num(100*+r.relative_error,1)]))}
    <p>${tr('Сигнал и медиана шести контрольных апертур даны в единицах карты × градус². Δ — отклонение расчёта от публикации.','Signal and median of six controls in map units × deg². Δ is relative to the paper.')}</p>`,
    result,['signal','recovery','maps','soho','fields'],'<a href="#claim/swan-15">SWAN · C89 →</a>')
  }
  if(study==='beam'){
   const rows=data.transfer.filter(r=>r.visit===val('epoch')&&r.tau===val('tau'))
   const ideal=rows.filter(r=>r.psf==='0'),blur=rows.filter(r=>r.psf==='1')
   const observed=+data.water.find(r=>r.visit===val('epoch'))!.line_ratio
   return report(tr('Что меняет яркость кольца?','What changes the ring brightness?'),`
    <div class="phys-metrics">${metric(tr('Измерено','Measured'),num(observed))}${metric(tr('У ядра · с размытием','Direct release · blurred'),num(+blur[0].ratio))}</div>
    <p>${tr('Сравните яркость в кольце 1–1,5″ и круге радиусом 0,5″. Увеличьте оптическую толщину τ и проверьте, может ли насыщение линий имитировать отложенный выход воды. L — длина высвобождения воды.','Compare a 1–1.5″ ring with a disc of radius 0.5″. Increase optical depth τ to test whether saturation can mimic delayed water release. L is the release length.')}</p>
    ${table(tr('Кольцо / центр','Ring / centre'),['L · km',tr('Без размытия','Ideal'),tr('С размытием','Blurred'),tr('Отклонение','Difference')],
     ideal.map((r,i)=>[r.length_km,num(+r.ratio),num(+blur[i].ratio),num(+blur[i].ratio-observed)]))}`,
    rows.map(r=>({...r,observed:String(observed)})),['transfer'],'<a href="#read/atlas">3I / ATLAS →</a>')
  }
  if(study==='masks'){
   const rows=data.weights.filter(r=>r.degree===val('order'))
   const label:Row={archive:tr('Архив','Archive'),cut:tr('Вырезание','Cut'),instrument:tr('Только прибор','Instrument only')}
   return report(tr('D/H метана и границы спектра','Methane D/H and the spectral window'),`
    <p>${tr('Линии фиксированы по данным авторов. В полной выборке 98 каналов CH₄ и 110 CH₃D. В общей части остаётся по 98. Вырезание убирает каналы с пониженными весами. В последнем варианте на тех же оставшихся каналах берём только приборный шум.','We hold the line shapes fixed. Full windows include 98 CH₄ and 110 CH₃D channels. The overlap contains 98 each. Cutting removes downweighted channels. Instrument-only weights use the same remaining channels.')}</p>
    ${table(tr('Подгонка при одной температуре','Fixed-temperature fits'),[tr('Окно','Window'),tr('Веса','Weights'),'CH₄','CH₃D','D/H (%)','Δ v3 · '+tr('п.п.','pp')],
     rows.map(r=>[r.grid==='shared'?tr('Общее','Shared'):tr('Полное','Full'),label[r.weights],r.n4,r.n3d,num(+r.dh_pct),num(+r.delta_v3_pp)]))}
    <p>${tr('Шкала задана по журнальной таблице. Различия показывают чувствительность расчёта. Для объяснения сдвига относительно v3 нужны исходные настройки той редакции.','The journal rates set the scale. These differences test sensitivity. Explaining the shift from v3 requires its original fit settings.')}</p>`,rows,
    ['weights','channels'],'<a href="#claim/methane-journal">CH₄ · C86 →</a>')
  }
  if(study==='grains'){
   const rows=data.mixtures.filter(r=>r.void===val('void')&&r.median_um===val('median'))
   return report(tr('Какая смесь воспроизводит знак поляризации?','Which mixture recovers the sign of polarisation?'),`
    <p>${tr('Меняйте пористость и медианный радиус мелкой пыли. В строках меняется её доля в площади. Минимум суммы квадратов остатков выбирали без данных 106 ГГц и 18,06°. Даже наилучший результат плохо описывает оптическую серию.','Change the porosity and median radius of the fine grains. Rows vary their area fraction. We withheld 106 GHz and 18.06° when ranking fits. Even the lowest score gives a poor optical fit.')}</p>
    <div class="phys-metrics">${metric('V · '+num(18.06)+'°',num(-1.05)+' ± '+num(0.15)+'%')+metric('R · '+num(18.06)+'°',num(-0.82)+' ± '+num(0.13)+'%')+metric('106 GHz','8 ± 6 μJy')}</div>
    ${table(tr('Прогноз для контрольных точек','Held-out predictions'),[tr('Доля','Area'),'106 GHz · μJy','V (%)','R (%)','Σχ²'],
     rows.map(r=>[num(100*+r.fraction)+'%',num(+r.flux106,2),num(+r.PV18_06,2),num(+r.PR18_06,2),num(+r.score,0)]))}`,rows,
    ['mixtures'],'<a href="#read/borisov">2I / Borisov →</a>')
  }
  if(study==='ring'){
   const rows=data.ring.filter(r=>r.order===val('polynomial')&&r.dx+','+r.dy===val('offset'))
   const maps=rows.map(r=>{
    const cells=[]
    let n=0
    for(let y=17;y>=-17;y--)for(let x=-17;x<=17;x++){
     const r2=x*x+y*y
     if(r2<16**2||r2>=18**2)continue
     const filled=r.mask[n++]==='1'
     cells.push(`<rect x="${(17+x)*4}" y="${(17-y)*4}" width="3.7" height="3.7" fill="${filled?'var(--mint)':'none'}" stroke="${filled?'none':'var(--dim)'}" stroke-width=".65"/>`)
    }
    const title=tr('Визит ','Visit ')+r.visit+' · '+r.paired+'/'+r.total
    return `<figure><svg role="img" aria-label="${title}" viewBox="-2 -2 144 144">${cells.join('')}
     <text x="70" y="75" text-anchor="middle">${num(100*+r.paired/+r.total,1)}%</text></svg><figcaption>${title}</figcaption></figure>`
   })
   return report(tr('Какая часть кольца доступна в двух обработках?','How much of the annulus survives both reductions?'),`
    <p>${tr('20 кадров NRS2, по четыре на визит. В кольце 1,6–1,8″ оставляем ячейки с общими каналами в обеих полосах. Закрашенные квадраты вошли в расчёт, пустые обозначают пропуски. На схеме север вверху, восток слева. Меняйте центр на один пиксель и сравнивайте результаты.','Four NRS2 exposures per visit, 20 total. Filled squares in the 1.6–1.8″ annulus have enough shared channels in both bands. Outlines mark gaps. North is up and east is left. Shift the aperture by one pixel to test sensitivity.')}</p>
    <div class="cmp-rings">${maps.join('')}</div>
    ${table(tr('Изменение при возврате к калибровке статьи','Change on returning to the paper’s calibration'),
      [tr('Визит','Visit'),tr('Общие','Paired'),'Δ CO₂ (%)','Δ H₂O (%)',tr('Δ отношения (%)','Δ ratio (%)')],
      rows.map(r=>[r.visit,r.paired+'/'+r.total,num(+r.change_c_pct,2),num(+r.change_w_pct,2),num(+r.ratio_change_pct,2)]))}
    <p>${tr('Δ сравнивает среднюю амплитуду спектрального шаблона в обработке 1.20.2 с архивной 3.0.0. Последняя колонка показывает изменение отношения двух средних. Шаблоны фиксированы. Для перехода к расходу газа нужны температура, оптическая толщина и модель возбуждения молекул.','Δ compares mean template amplitudes from pipeline 1.20.2 with archive 3.0.0. The last column compares the ratios of the two means. The templates stay fixed. Production rates require temperature, opacity and molecular excitation modelling.')}</p>`,
    rows,['ring','pixels','cube_centers','detector','dark'],'<a href="#read/comparison">NIRSpec · C03 →</a>')
  }
  if(study==='clock'){
   const rows=data.clocks
   return report(tr('Начало визита и первый кадр','Visit start and first science exposure'),`
    <p>${tr('Все пять времён из таблицы 2 совпадают с часом и минутой VSTSTART. Научные кадры начались позже. В визитах 72–74 детектор NRS2 начал запись на 64 мс позже NRS1. Разница часов не объясняет расхождение CO₂/H₂O между текстом и таблицей 1.','All five times in Table 2 match the hour and minute of VSTSTART. Science exposures started later. In visits 72–74 NRS2 started 64 ms after NRS1. This timing difference cannot resolve the CO₂/H₂O discrepancy between the text and Table 1.')}</p>
    ${table('NIRSpec · 2025-12-23 · UTC',[tr('Визит','Visit'),'C03','VSTSTART','DATE-BEG','Δ · min'],
      rows.map(r=>[r.visit,r.table_utc,r.visit_utc,r.science_utc,num(+r.lag_s/60,2)]))}`,
    rows,['clocks','detector','dark'],'<a href="#claim/dec-ratio">CO₂/H₂O · C03 →</a>')
  }
  if(study==='carbon'){
   const gas=val('carrier')
   const rows=data.carbon.filter(r=>r.carrier===gas)
   const low=Math.min(...rows.map(r=>+r.ratio-Number(r.stat_sigma)))
   const high=Math.max(...rows.map(r=>+r.ratio+Number(r.stat_sigma)))
   const range=rows.map(r=>+r.ratio)
   return report('¹²C/¹³C · '+species(gas),`<div class="phys-metrics">${metric(tr('Отдельные оценки','Central estimates'),Math.min(...range)+' – '+Math.max(...range))}
    ${metric(tr('С учётом ±1σ','Including ±1σ'),low+' – '+high)}</div>
    <p>${tr('Порядки 1–5 описывают спектральный фон. В каждой строке показана статистическая погрешность. Для общего диапазона берём минимум R − σ и максимум R + σ. Вероятность попадания в этот диапазон не задана.','Orders 1–5 describe the spectral baseline. Each row has a statistical uncertainty. The envelope uses the smallest R − σ and largest R + σ. No coverage probability is assigned.')}</p>
    <p>${gas==='CO2'?tr('В варианте omit-P исключена полоса 4,380–4,445 мкм.','The omit-P variant masks 4.380–4.445 μm.'):tr('В варианте high-J исключены плохо описанные линии CO с высокими J.','The high-J mask excludes poorly modelled high-J CO lines.')}</p>
    ${table('JWST/NIRSpec · 2025-12-23',[tr('Маска','Mask'),tr('Порядок','Order'),'R ± σ','χ²ᵣ'],rows.map(r=>[r.mask,r.order,r.ratio+' ± '+r.stat_sigma,num(+r.reduced_chi2)]))}`,rows,['carbon'],
    '<a href="https://arxiv.org/pdf/2603.06911v1#page=24">C104 · 24 ↗</a>')
  }
  if(study==='methane'){
   const rows=data.methane.filter(r=>r.order===val('degree'))
   return report('D/H · CH₄',table('Q · 10²⁵ s⁻¹',[tr('Редакция','Edition'),'Q(CH₄)','Q(CH₃D)','D/H (%)','25 Q₃ᴅ/Q₄ (%)'],
    rows.map(r=>[r.version,r.ch4_1e25+' ± '+r.ch4_error,r.ch3d_1e25+' ± '+r.ch3d_error,r.dh_pct+' ± '+r.dh_error,num(25*+r.ch3d_1e25/+r.ch4_1e25)]))+
    `<p>${tr('Последний столбец рассчитан по округлённым темпам выделения. У метана четыре позиции для замещения водорода. Все редакции используют одну серию. Для проверки аннотации выберите порядок 2.','The final column uses rounded production rates. Methane has four hydrogen sites. All editions use one series. Choose order 2 to check the abstract.')}</p>`,rows,['methane','zenodo'],
    `<a href="#claim/methane-journal">${tr('Приложение журнала','Journal supplement')} →</a>`)
  }
  if(study==='co'){
   const key=val('co-source'), rows=data.co
   const a=rows.map(r=>+r.author_mJy),b=rows.map(r=>+r[key])
   const avg=(v:number[])=>v.reduce((x,y)=>x+y,0)/v.length
   const ac=avg(a),bc=avg(b)
   const rho=avg(a.map((x,i)=>(x-ac)*(b[i]-bc)))/Math.sqrt(avg(a.map(x=>(x-ac)**2))*avg(b.map(x=>(x-bc)**2)))
   const names=['Zenodo',key==='median_mJy'?tr('Медиана','Median'):key]
   const series=[a,b].map((values,i):Series=>({label:names[i],points:values.map((y,j)=>[+rows[j].wavelength_um,y])}))
   const top=Math.ceil(Math.max(...a,...b)/5)*5
   return report('NIRSpec · CO · 2025-12-23',legend(names)+plot('Fν · mJy','λ · μm',[4.55,4.6,4.65,4.7,4.75,4.8],[0,top/2,top],series)+
    `<div class="phys-metrics">${metric(tr('Каналы','Channels'),String(a.length))}${metric(tr('Корреляция Пирсона','Pearson correlation'),num(rho,6))}</div>
    <p>${tr('Одна серия, две обработки в круге радиусом 0,75″. Сходство формы спектра не определяет абсолютную калибровку или отношение CO₂/H₂O в другом кольце.','Two reductions of the same data within a 0.75″ radius. A similar spectral shape cannot establish absolute calibration or CO₂/H₂O in a different annulus.')}</p>`,rows,['co','annulus','log','products'],
    '<a href="https://doi.org/10.5281/zenodo.23246274">Zenodo ↗</a><a href="#claim/dec-ratio">C03 →</a>')
  }
  if(study==='water'){
   const rows=data.water.filter(r=>r.visit===val('visit')),m=rows.find(r=>r.length_km===val('length'))!
   return report(tr('Внешнее кольцо и центр','Outer ring and centre'),`<div class="phys-metrics">
    ${metric(tr('Линии воды','Water lines'),num(+m.line_ratio))}${metric(tr('Континуум','Continuum'),num(+m.continuum_ratio))}
    ${metric(tr('Модель · кольцо / центр','Model · ring / centre'),num(+m.model_outer))}${metric(tr('Средняя задержка H, сут','Mean H delay, days'),num(+m.mean_days,2))}</div>
    <p>${tr('Сопоставлены средние яркости кольца 1–1,5″ и диска r < 0,5″. Длина L задаёт расстояние до высвобождения воды. Модель игнорирует оптическую толщину и размытие телескопом. Две даты охватывают разные линии.','Mean brightness at 1–1.5″ is divided by the mean inside 0.5″. L sets the release scale. This model omits optical depth and telescope blur. The dates cover different lines.')}</p>
    ${table(tr('Модельный отклик водорода','Model hydrogen response'),['L · km',tr('Кольцо / центр','Ring / centre'),tr('За 3 дня','Within 3 days'),tr('За 10 дней','Within 10 days')],rows.map(r=>[r.length_km,num(+r.model_outer),num(100*+r.within3,1)+'%',num(100*+r.within10,1)+'%']))}
    <p>${tr('Задержка относится к отклику водорода в модели. Опубликованные темпы SWAN уже восстановлены с учётом времени. Для 27 декабря здесь нет измерения SWAN.','The delay applies to model hydrogen emission. Published SWAN rates already include a time-dependent inversion. No 27 December SWAN measurement is used here.')}</p>`,rows,['miri','water'],
    '<a href="#claim/miri-water1">C106 →</a><a href="#claim/swan-15">C89 →</a>')
  }
  const mm=data.emission.filter(r=>r.mode_um===val('radius')&&r.k===val('k'))
  const opt=data.reflection.filter(r=>r.k===val('k'))
  return report(tr('Одна модель для двух приборов','One model for two instruments'),
   table('ALMA · μJy',['GHz',tr('Поток ± шум','Flux ± noise'),tr('Модель','Model'),'Δ / RMS'],
    mm.map(r=>[r.GHz,r.measured_uJy+' ± '+r.rms_uJy,num(+r.predicted_uJy,2),num(+r.residual_rms,2)]))+
   `<p>${tr('Точка 106 ГГц с низким отношением сигнала к шуму исключена из подгонки. Изменение размера влияет на тепловое излучение. В приближении внешнего отражения поляризация зависит только от угла и показателя преломления.','The low-significance 106 GHz point was withheld. Size changes thermal emission. With external reflection alone, polarisation depends only on angle and refractive index.')}</p>
   ${table('VLT/FORS2 · %',['UT','α (°)',tr('Фильтр','Band'),'Pᵣ',tr('Модель','Model')],opt.map(r=>[r.date,r.angle,r.band,r.measured_pct+' ± '+r.stat_pct,num(+r.predicted_pct,2)]))}
   <p>${tr('При 18,06° знак расходится во всех вариантах. Крупные зёрна могут присутствовать, но простого отражения от гладкой поверхности недостаточно.','Every variant misses the sign at 18.06°. Large grains remain possible, but smooth-surface reflection alone is insufficient.')}</p>`,[...mm,...opt],['emission','reflection','alma'],
   '<a href="#read/borisov">2I / Borisov →</a>')
 }
 function panel(){
  const controls:Record<string,()=>string>={orbits:flybyFields,chemistry:search,
   dust:()=>select('weight',tr('Взвешивание по','Weight by'),[['count',tr('Числу частиц','Particle count')],['area',tr('Площади','Area')]]),
   audit:auditFields,reduction:auditFields,retrieval:auditFields,calibration:auditFields,repeat:auditFields,validation:auditFields,systematics:auditFields,profiles:()=>slider('sector',tr('Центр сектора','Sector centre'),0,23,8),questions:()=>''}
  return `<div class="phys cmp" data-view="${mode}"><div class="heading"><small>1I / 2I / 3I</small><h1>${tr('Сравнительный атлас','Comparison atlas')}</h1></div>
   <div class="phys-tabs">${Object.entries(tabs).map(([key,name])=>`<a href="#compare/${key}" ${mode===key?'aria-current="page"':''}>${name}</a>`).join('')}</div>
   ${mode==='chemistry'?`<p>${tr('12C/13C — диапазон по моделям фона или отдельная подгонка. Q — молекул в секунду, ratio — отношение темпов, D/H — атомное отношение, Pr — поляризация, flux — плотность потока. Чтобы увидеть прежние редакции и другие обработки, выберите «Все версии».','12C/13C shows a baseline envelope or an individual fit. Q is molecules per second, ratio compares rates, D/H is atomic, Pr is polarisation and flux is flux density. Select “All versions” for previous editions and alternative reductions.')}</p>`:''}
   <form id="cmp-fields">${controls[mode]()}</form><div role="status" id="cmp-status"></div><div id="cmp-result"></div>
   ${analysisMode?'<p class="cmp-scroll-note">'+tr('В таблице можно перемещаться клавишами со стрелками после перехода к ней с помощью Tab.','Press Tab to focus the table, then use the arrow keys to scroll.')+'</p>':''}
   <div class="phys-links"><a href="#read/comparison">${tr('Читать главу','Read chapter')} →</a>
    ${analysisMode?'':`<a href="${repo}">${tr('Методика и данные','Methods and data')} ↗</a>`}</div></div>`
 }
 function probe(){
  const readPixel=()=>{
   const x=+val('x'),y=+val('y')
   const pixel=data.spaxels.find(p=>+p.x===x&&+p.y===y)
   elem('marker').setAttribute('transform',`translate(${140+x*8} ${140-y*8})`)
   elem('pixel').textContent=`x = ${x}, y = ${y} · `+(pixel?
    `T = ${num(+pixel.T_K,2)} K · OPR = ${num(+pixel.opr)} · N = ${num(+pixel.N18)} × 10¹⁸ m⁻² · χ²ν = ${num(+pixel.chi2_red,2)}`+
    (+pixel.boundary?tr(' · граница',' · boundary'):''):tr('нет данных','no data'))
  }
  elem('x').oninput=elem('y').oninput=readPixel
  elem('result').onclick=e=>{
   if(!(e.target instanceof SVGRectElement)||!e.target.dataset.x)return
   elem('x').value=e.target.dataset.x
   elem('y').value=e.target.dataset.y!
   readPixel()
  }
  readPixel()
 }
 function controls(){
  const form=elem('fields')
  function update(){
   if(mode==='chemistry'){observations();return}
   elem('result').innerHTML=mode==='orbits'?flyby():mode==='dust'?dust():mode==='profiles'?profiles():(mode==='audit'||analysisMode)?audit():
    questions.map(([o,title,desc,route])=>`<section><h2>${o} · ${title}</h2><p>${desc}</p><a href="#${route}">${tr('Подробнее','Read more')} · ${o} →</a></section>`).join('')
   if(mode==='retrieval'&&val('study')==='temperature')probe()
   else elem('result').onclick=null
  }
  form.oninput=e=>{
   if(e.target===elem('study')){
    configureStudy()
    if(mode==='systematics'||mode==='validation'){
     const route='compare/'+mode+'/'+val('study')
     history.replaceState(null,'','#'+route)
     const main=document.querySelector('main')
     if(main)main.dataset.route=route
    }
   }
   if((e.target===elem('version')&&val('version')||e.target===elem('error_basis')&&val('error_basis')==='statistical')&&val('role')==='primary')elem('role').value=''
   update()
  }
  if((mode==='systematics'||mode==='validation')&&requestedStudy&&Object.hasOwn(menu,requestedStudy))elem('study').value=requestedStudy
  if(mode==='audit'||analysisMode)configureStudy()
  form.onsubmit=e=>e.preventDefault()
  form.onreset=()=>queueMicrotask(update)
  update()
 }
 return {panel,controls}
}
