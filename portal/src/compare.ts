import type {Lang} from './types'

type Row=Record<string,string>
type Point=[number,number,string?,string?]
type Series={label:string,points:Point[],scatter?:boolean}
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
  profiles:tr('Кома 3I','3I coma'),audit:tr('Проверка данных','Data checks'),questions:tr('Открытые вопросы','Open questions')}
 const mode=Object.hasOwn(tabs,id)?id:'orbits'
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
  <tbody>${rows.map(row=>`<tr>${row.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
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
  const x=(v:number)=>46+(width-72)*(v-xs[0])/(xs.at(-1)!-xs[0])
  const y=(v:number)=>155-140*(v-ys[0])/(ys.at(-1)!-ys[0])
  const ticks=ys.map(v=>`<path d="M46 ${y(v)}H${width-26}" stroke="var(--rule)"/><text text-anchor="end" x="39" y="${y(v)+4}">${logY?'1e'+v:num(v)}</text>`)
  const paths=series.map(({scatter,points},i)=>{
   const color=colours[i]
   if(scatter)return points.map(([u,v,kind,tip])=>`<g transform="translate(${x(u)} ${y(v)})" fill="${color}" stroke="${color}"><title>${esc(tip)}</title>${kind==='upper'?'<path d="M-5 -4H5L0 5Z" fill="var(--bg)" stroke-width="2"/>':i===1?'<rect x="-3" y="-3" width="6" height="6"/>':'<circle r="3.5"/>'}</g>`).join('')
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
   tr('Поляризация чувствительна к структуре рассеивающих частиц, миллиметровое излучение — к крупным зёрнам. Нужна проверка одной модели пористости и показателя преломления на обеих сериях при согласованной геометрии.','Polarisation probes scattering structure while millimetre emission traces large grains. Test one porosity and refractive index model on both series with matched geometry.'),'compare/dust'],
  ['3I',tr('Какая часть воды образуется вдали от ядра?','How much water comes from extended sources?'),
   tr('Нужно согласовать временной отклик SWAN и спектральную апертуру MIRI. В ноябре ACA дала нижний предел D/H воды, в декабре JWST — оценку. Нижний предел нельзя подставить вместо измерения. Для метана D/H сравнивают отдельно.','Match the time response of SWAN to the MIRI spectral aperture. ACA gave a November lower bound on water D/H and JWST a December estimate. A lower bound cannot stand in for a detection. Treat methane D/H separately.'),'compare/profiles'],
  ['3I',tr('Почему расходятся числа в одной статье?','Why do figures in one paper disagree?'),
   tr('В таблице 1 Roth и соавторов для 23 декабря CO₂/H₂O = 1,03 ± 0,08. Частное из `4.1 равно 42,4/44,4 ≈ 0,955. До уточнения используем таблицу и сохраняем обе версии. Для второй оценки неизвестна ковариация.','Roth et al. Table 1 gives CO₂/H₂O = 1.03 ± 0.08 on 23 December. Section 4.1 implies 42.4/44.4 ≈ 0.955. We use the table and retain both pending clarification. The second estimate lacks a covariance.'),'read/comparison']
 ]
 const studies:Row={carbon:tr('Изотопы углерода','Carbon isotopes'),methane:tr('Метан · четыре редакции','Methane · four editions'),
  co:tr('Спектр CO','CO spectrum'),water:tr('Вода · MIRI и SWAN','Water · MIRI and SWAN'),dust:tr('Пыль · ALMA и VLT','Dust · ALMA and VLT')}
 const auditFields=()=>select('study',tr('Проверка','Study'),Object.entries(studies))+'<div id="cmp-settings"></div>'
 function configureStudy(){
  const choices:Row={carbon:select('carrier',tr('Молекула','Carrier'),[['CO2','CO₂'],['CO','CO']]),
   methane:select('degree',tr('Порядок полинома','Polynomial order'),['2','3','4'].map(s=>[s,s])),
   co:select('co-source',tr('Извлечение','Extraction'),[['median_mJy',tr('Медиана пяти','Median of five')],...['o007','o071','o072','o073','o074'].map(s=>[s,s])]),
   water:select('visit',tr('Наблюдение','Observation'),[['6','2025-12-16 · 1C'],['15','2025-12-27 · 1B']])+
    select('length',tr('Длина источника','Release scale')+' · km',['0','500','2000','10000','50000'].map(s=>[s,s])),
   dust:select('radius',tr('Мода','Mode')+' · μm',[['1000','1000'],['100','100']])+select('k','k',['0.1','0.03','0.3'].map(s=>[s,s]))}
  elem('settings').innerHTML=choices[val('study')]
 }
 function audit(){
  const study=val('study')
  const refs='https://github.com/bormaxi8080/ouamuamua/blob/main/data/audit/README.md'
  const options=Object.fromEntries([...elem('settings').querySelectorAll('select')].map(el=>[el.id.slice(4),el.value]))
  const metric=(name:string,value:string)=>`<div><span>${name}</span><strong>${value}</strong></div>`
  const report=(title:string,body:string,rows:Row[],sources:string[],links:string)=>{
   const labels=[...elem('settings').querySelectorAll('select')].map(el=>el.selectedOptions[0].text)
   status(studies[study]+' · '+labels.join(' · '))
   return `<h2>${title}</h2>${body}<div class="phys-links">${links}<a href="${refs}">${tr('Методика','Methods')} ↗</a>
    ${json({study,options,rows,sources,methods:refs})}
    ${sources.map(s=>`<a download href="data/audit/${s}.csv">${s}.csv ↓</a>`).join('')}</div>`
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
   audit:auditFields,profiles:()=>slider('sector',tr('Центр сектора','Sector centre'),0,23,8),questions:()=>''}
  return `<div class="phys cmp"><div class="heading"><small>1I / 2I / 3I</small><h1>${tr('Сравнительный атлас','Comparison atlas')}</h1></div>
   <div class="phys-tabs">${Object.entries(tabs).map(([key,name])=>`<a href="#compare/${key}" ${mode===key?'aria-current="page"':''}>${name}</a>`).join('')}</div>
   ${mode==='chemistry'?`<p>${tr('12C/13C — диапазон по моделям фона или отдельная подгонка. Q — молекул в секунду, ratio — отношение темпов, D/H — атомное отношение, Pr — поляризация, flux — плотность потока. Чтобы увидеть прежние редакции и другие обработки, выберите «Все версии».','12C/13C shows a baseline envelope or an individual fit. Q is molecules per second, ratio compares rates, D/H is atomic, Pr is polarisation and flux is flux density. Select “All versions” for previous editions and alternative reductions.')}</p>`:''}
   <form id="cmp-fields">${controls[mode]()}</form><div role="status" id="cmp-status"></div><div id="cmp-result"></div>
   <div class="phys-links"><a href="#read/comparison">${tr('Читать главу','Read chapter')} →</a>
    <a href="${repo}">${tr('Методика и данные','Methods and data')} ↗</a></div></div>`
 }
 function controls(){
  const form=elem('fields')
  function update(){
   if(mode==='chemistry'){observations();return}
   elem('result').innerHTML=mode==='orbits'?flyby():mode==='dust'?dust():mode==='profiles'?profiles():mode==='audit'?audit():
    questions.map(([o,title,desc,route])=>`<section><h2>${o} · ${title}</h2><p>${desc}</p><a href="#${route}">${tr('Подробнее','Read more')} · ${o} →</a></section>`).join('')
  }
  form.oninput=e=>{
   if(e.target===elem('study'))configureStudy()
   if((e.target===elem('version')&&val('version')||e.target===elem('error_basis')&&val('error_basis')==='statistical')&&val('role')==='primary')elem('role').value=''
   update()
  }
  if(mode==='audit')configureStudy()
  form.onsubmit=e=>e.preventDefault()
  form.onreset=()=>queueMicrotask(update)
  update()
 }
 return {panel,controls}
}
