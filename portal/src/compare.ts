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
  profiles:tr('Кома 3I','3I coma'),questions:tr('Открытые вопросы','Open questions')}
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
 const measure=(r:Row)=>r.quantity==='ratio'?species(r.species)+'/'+species(r.denominator):esc(r.quantity)+' · '+species(r.species)
 const kinds:Row={missing:tr('Нет данных','No data'),estimate:tr('Оценка','Estimate'),upper:tr('Предел сверху','Upper bound'),lower:tr('Предел снизу','Lower bound')}
 const amount=(r:Row)=>r.kind==='missing'?kinds.missing:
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

const filters:Row={object:tr('Объект','Object'),quantity:tr('Величина','Quantity'),species:tr('Компонент','Component'),
  denominator:tr('Знаменатель','Denominator'),instrument:tr('Прибор','Instrument'),aperture:tr('Апертура / луч','Aperture / beam'),
  version:tr('Версия работы','Study version'),kind:tr('Результат','Result')}
 const fields=[...Object.keys(filters),'role','from','to','min','max']
 const search=()=>Object.entries(filters).map(([key,label])=>select(key,label,[['',tr('Все','All')],
   ...[...new Set(data.atlas.map(r=>r[key]).filter(Boolean))].sort().map(v=>[v,key==='kind'?kinds[v]:key==='species'?species(v):v])])).join('')+
   select('role',tr('Варианты','Variants'),[['primary',tr('Основные','Primary')],['',tr('Все версии','All versions')],['alternative',tr('Другие','Alternatives')]])+
   [['from',tr('С даты','From')],['to',tr('По дату','To')],['min',tr('От','Min')+', '+au],['max',tr('До','Max')+', '+au]].map(([key,label],i)=>
   `<label>${label}<input id="cmp-${key}" ${i<2?'type="date"':'type="number" step="any" min="0"'}></label>`).join('')+`<button type="reset">${tr('Сбросить','Reset')}</button>`

 function cautions([a,b]:Row[]){
  const notes:string[]=[]
  if(!b)return tr('Отметьте две строки для проверки сопоставимости. При смене фильтра выбор сбрасывается.','Select two rows to check comparability. Changing filters clears the pair.')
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
    measure(r),amount(r),`${esc(r.instrument)}<br>${esc(r.aperture)}`,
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
 function panel(){
  const controls:Record<string,()=>string>={orbits:flybyFields,chemistry:search,
   dust:()=>select('weight',tr('Взвешивание по','Weight by'),[['count',tr('Числу частиц','Particle count')],['area',tr('Площади','Area')]]),
   profiles:()=>slider('sector',tr('Центр сектора','Sector centre'),0,23,8),questions:()=>''}
  return `<div class="phys cmp"><div class="heading"><small>1I / 2I / 3I</small><h1>${tr('Сравнительный атлас','Comparison atlas')}</h1></div>
   <div class="phys-tabs">${Object.entries(tabs).map(([key,name])=>`<a href="#compare/${key}" ${mode===key?'aria-current="page"':''}>${name}</a>`).join('')}</div>
   ${mode==='chemistry'?`<p>${tr('Q — молекул в секунду, ratio — отношение темпов, D/H — атомное отношение, Pr — поляризация, flux — плотность потока. Чтобы увидеть прежние редакции и другие обработки, выберите «Все версии».','Q is molecules per second, ratio compares rates, D/H is atomic, Pr is polarisation and flux is flux density. Select “All versions” for previous editions and alternative reductions.')}</p>`:''}
   <form id="cmp-fields">${controls[mode]()}</form><div role="status" id="cmp-status"></div><div id="cmp-result"></div>
   <div class="phys-links"><a href="#read/comparison">${tr('Читать главу','Read chapter')} →</a>
    <a href="${repo}">${tr('Методика и данные','Methods and data')} ↗</a></div></div>`
 }
 function controls(){
  const form=elem('fields')
  function update(){
   if(mode==='chemistry'){observations();return}
   elem('result').innerHTML=mode==='orbits'?flyby():mode==='dust'?dust():mode==='profiles'?profiles():
    questions.map(([o,title,desc,route])=>`<section><h2>${o} · ${title}</h2><p>${desc}</p><a href="#${route}">${tr('Подробнее','Read more')} · ${o} →</a></section>`).join('')
  }
  form.oninput=e=>{
   if(e.target===elem('version')&&val('version')&&val('role')==='primary')elem('role').value=''
   update()
  }
  form.onsubmit=e=>e.preventDefault()
  form.onreset=()=>queueMicrotask(update)
  update()
 }
 return {panel,controls}
}
