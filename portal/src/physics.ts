import type {Lang} from './types'

const tables=collection.physics
const modes=['gas','ice','spin','orbit']
const repo='https://github.com/bormaxi8080/ouamuamua/blob/main/'
type Row=Record<string,string>
const field=(key:string)=>document.getElementById('phys-'+key) as HTMLInputElement
const value=(key:string)=>field(key).value
const n=(key:string)=>Number(value(key))
const num=(v:number)=>Number(v.toPrecision(9))
const exportLink=(name:string,data:unknown,label:string)=>
 `<a download="${name}.json" href="data:application/json;charset=utf-8,${encodeURIComponent(JSON.stringify({version:archive.version,experiment:name,data},null,2))}">${label} ↓</a>`

export function physics(id:string,lang:Lang){
 const tr=(ru:string,en:string)=>lang==='ru'?ru:en
 const key=modes.includes(id)?id:'gas'
 const fmt=(v:number|string,d=2)=>Number(v).toLocaleString(lang,{maximumFractionDigits:d,useGrouping:false})
 const sci=(v:number)=>{
  if(!v)return '0'
  const [m,e]=v.toExponential(2).split('e')
  return `${fmt(m)} × 10<sup>${Number(e)}</sup>`
 }
 const names=[tr('Отдача газа','Gas recoil'),tr('Водород во льду','Hydrogen in ice'),tr('Блеск и вращение','Light and spin'),tr('Орбита','Orbit')]
 const select=(id:string,label:string,choices:string[][])=>`<label>${label}<select id="phys-${id}">${choices.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`
 const range=(id:string,label:string,min:number,max:number,step:number,initial:number)=>
  `<label>${label} <b id="val-${id}">${fmt(initial)}</b><input id="phys-${id}" type="range" min="${min}" max="${max}" step="${step}" value="${initial}"></label>`
 const metric=(a:string,b:string)=>`<div><span>${a}</span><strong>${b}</strong></div>`
 const table=(caption:string,heads:string[],rows:string[][])=>`<div class="scroll" role="region" tabindex="0" aria-label="${caption}"><table><caption>${caption}</caption><thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(cells=>`<tr>${cells.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`
 const kg=tr('кг','kg'),meter=tr('м','m'),speed=meter+'/'+tr('с','s'),forceUnit=tr('Н','N')
 const methods=tr('Методика и ограничения','Method and limitations')
 const download=tr('Скачать расчёт','Download result')+' · JSON'
 const gas={
  title:tr('Хватит ли газа для ускорения?','Can the gas supply the acceleration?'),
  fields:()=>select('species',tr('Ориентир Spitzer','Spitzer benchmark'),[['H18','CO · H18 (2021)'],['O06','CO · O06 (2018)'],['CO2','CO₂ · O06 (2018)']])+
   range('D',tr('Диаметр','Diameter')+', '+meter,10,250,1,100)+range('rho',tr('Плотность','Density')+', '+kg+'/'+meter+'³',50,2000,50,500)+
   range('speed',tr('Скорость газа','Gas speed')+', '+speed,100,1500,25,500)+
   range('f',tr('Направленность','Directed fraction')+' f',.05,1,.05,1)+
   range('arm',tr('Плечо силы, % радиуса','Lever arm, % of radius'),-10,10,.5,1)+
   `<label class="phys-toggle"><input id="phys-residence" type="checkbox"> ${tr('Пересчитать предел по времени в апертуре','Scale limit by residence time')}</label>`,
  result:()=>{
   const D=n('D'),rho=n('rho'),v=n('speed'),f=n('f'),arm=n('arm')/100,scaled=field('residence').checked
   const source=value('species'),mass=Math.PI*D**3*rho/6,force=mass*4.92e-6/4
   const reference=source==='H18'?9e23:source==='CO2'?9e22:9e21
   const limit=reference*(scaled?v/500:1),q=force/(v*f*(source==='CO2'?44:28)*1.66054e-27)
   const ratio=q/limit,torque=force*arm*D/2,dcrit=D/Math.cbrt(ratio)
   const amount=fmt(ratio,ratio<.01?7:Math.abs(ratio-1)<.01?6:3)
   const state=ratio>1?tr('Требуемый расход превышает предел','Required production exceeds the limit'):tr('Совместимо только с проверкой импульса','Passes the momentum test only')
   const data={source,diameter_m:D,rho_kg_m3:rho,speed_m_s:v,direction:f,arm_R:arm,residence:scaled,
    distance_au:2,reference_speed_m_s:500,force_N:num(force),required_per_s:num(q),limit_per_s:num(limit),
    ratio:num(ratio),critical_D_m:num(dcrit),torque_Nm:num(torque),delta_L_day_Nms:num(torque*86400)}
   return `<div class="phys-ratio" data-ok="${ratio<=1}"><strong id="phys-ratio">${amount} ×</strong><p>${state}</p></div>
    <div class="phys-scale"><i style="left:${Math.min(100,Math.max(0,50+10*Math.log10(ratio)))}%"></i></div>
    <div class="phys-key"><span>≤ 10⁻⁵</span><span>1</span><span>≥ 10⁵</span></div>
    <div class="phys-metrics">
    ${metric(tr('Тяга','Thrust')+', '+forceUnit,fmt(force,3))}
    ${metric(tr('Критический диаметр','Critical diameter')+', '+meter,fmt(dcrit))}
    ${metric(tr('Нужно, молекул/с','Required, molecules/s'),sci(q))}
    ${metric(tr('Предел, молекул/с','Limit, molecules/s'),sci(limit))}
    ${metric(tr('Момент, Н·м','Torque, N·m'),fmt(torque,4))}
    ${metric(tr('ΔL за сутки, Н·м·с','Daily ΔL, N·m·s'),sci(torque*86400))}</div>
    <p>${tr('Логарифмическая шкала показывает отношение Q к пределу. Единица — граница. При 2 а.е. используем закон A₁/r². Постоянный знак момента принят на одни сутки.','The logarithmic scale shows required Q divided by the limit. Equality is 1. We use A₁/r² at 2 au and a constant torque sign for one day.')}</p>
    ${exportLink('gas',data,download)}`
  },
  note:tr('При учёте времени в апертуре предел Q растёт пропорционально скорости. 500 м/с — выбранная точка нормировки. Оба предела CO опираются на один сигнал Spitzer. Энергия, геометрия струи и блеск здесь не проверяются.','Residence scaling makes the limit proportional to speed. We choose 500 m/s as the reference. Both CO estimates share one Spitzer observation. Jet geometry, energy and brightness remain untested.'),
  links:['#claim/co-revised','#read/models/01'],files:['aperture','recoil']
 }
 const ice={
  title:tr('Когда прогревается лёд?','When does the ice warm up?'),
  fields:()=>select('k',tr('Теплопроводность, Вт/(м·K)','Conductivity, W/(m·K)'),[['0.1',fmt(.1)],['0.01',fmt(.01)]])+
   select('phase',tr('Состояние облучённого льда','Irradiated ice'),[['amorphous',tr('Аморфный','Amorphous')],['crystalline',tr('Кристаллический','Crystalline')]])+
   select('initial',tr('Исходный H₂ / H₂O','Initial H₂ / H₂O'),[['0','0'],['0.01','1%']])+
   select('formed',tr('Образовано H₂ / H₂O','Produced H₂ / H₂O'),[['0.1','10%'],['0.01','1%']])+
   select('retained',tr('Удержано','Retained'),[['1','100%'],['0.1','10%']])+
   select('escape',tr('Выходит на поверхность','Escapes'),[['1','100%'],['0.25','25%']])+
   select('depth',tr('Глубина, м','Depth, m'),[['T1_K','1'],['T05_K',fmt(.5)],['T2_K','2'],['T4_K','4'],['surface_K','0']]),
  result:()=>{
   const row=tables.inventory.find(r=>['k','phase','initial','formed','retained','escape'].every(k=>r[k]===value(k)))!
   const peaks=row.phase==='amorphous'?[25,80,110]:[25,110]
   const depth=value('depth'),profile=tables.heating.filter(r=>r.k===row.k),curve=profile.map(r=>+r[depth])
   const max=Math.ceil(Math.max(120,...curve)/50)*50
   const y=(t:number)=>178-152*t/max
   const points=curve.map((v,i)=>`${(45+i*373/616).toFixed(1)},${y(v).toFixed(2)}`).join(' ')
   return `<div class="phys-metrics">${metric(tr('Выход при равных долях','Equal weights')+', '+kg,fmt(row.equal_kg,0))}${metric(tr('Нужно за 80 суток','Needed for 80 days')+', '+kg,fmt(row.need_kg,0))}</div>
   <p>${tr('При других долях пиков','Range across peak weights')} · ${fmt(row.min_kg)} – ${fmt(row.max_kg)} ${kg}</p>
   <h3>${tr('Лаборатория H05 · области выхода H₂','H05 laboratory release regions')}</h3>
   <svg class="phys-plot" viewBox="0 0 436 66" role="img" aria-label="${peaks.join(', ')} K">
    <path d="M45 36H418" stroke="var(--dim)"/>
    ${peaks.map(t=>`<circle cx="${45+373*t/140}" cy="36" r="5" fill="var(--gold)"/><text x="${45+373*t/140}" y="21" text-anchor="middle">≈ ${t} K</text>`).join('')}
    <text x="45" y="59">0 K</text><text x="418" y="59" text-anchor="end">140 K</text>
   </svg>
   <h3>${tr('Расчёт для 1I · температура, K','Simulated 1I temperature, K')}</h3>
   <svg class="phys-plot" viewBox="0 0 436 212" role="img" aria-label="${tr('Температура от августа до января','Temperature from August to January')}">
    <rect x="224.2" y="26" width="193.8" height="152" fill="var(--mint)" opacity=".08"/>
    ${[0,max/2,max].map(t=>`<path d="M45 ${y(t)}h373" stroke="var(--rule)"/><text x="37" y="${y(t)+5}" text-anchor="end">${t}</text>`).join('')}
    <polyline points="${points}" fill="none" stroke="var(--mint)" stroke-width="2.7"/>
    <text x="45" y="202">01.08</text><text x="224" y="202" text-anchor="middle">14.10</text><text x="418" y="202" text-anchor="end">02.01</text>
   </svg>
   <div class="phys-key"><span>${tr('Минимум','Minimum')} ${fmt(Math.min(...curve))} K</span><span>${tr('Максимум','Maximum')} ${fmt(Math.max(...curve))} K</span></div>
   ${table(tr('Лаборатория H05 и глубина первого прогрева 1I','H05 markers and simulated first-crossing depth'),['H05 · K','14.10 · '+meter,'02.01 · '+meter],peaks.map(t=>[`≈ ${t}`,...[296,616].map(i=>fmt(profile[i]['front'+t+'_m'],3))]))}
   <p>${tr('Фон выделяет 80 суток с 14 октября 2017 года. Запас считаем по всем слоям. Выбор глубины меняет только график температуры.','Shading marks 80 days from 14 October 2017. The inventory spans all layers. Depth changes only the temperature plot.')}</p>
   ${exportLink('ice',{...row,markers_K:peaks,depth,series:profile.map(r=>[r.time_tdb,+r[depth]])},download)}`
  },
  note:tr('Сфера 100 м, половина массы в воде. Для H₂ приняты 1000 м/с и f = 0,5. H05 даёт области выхода при лабораторном нагреве. Доли пиков неизвестны. В модели нет охлаждения при истечении и задержки переноса.','100 m sphere, half water by mass. H₂ speed is 1000 m/s and f = 0.5. H05 gives laboratory release temperatures. Peak weights are unknown. The model omits gas cooling and transport delays.'),
  links:['#paper/H05','#read/models/05'],files:['heating','inventory','resolution']
 }
 const laws:Row={sphere:tr('Сфера','Sphere'),Lambert:tr('Ламберт','Lambert'),LS:tr('Ломмель — Зелигер','Lommel–Seeliger')}
 const spin={
  title:tr('Какой блеск предсказывает модель?','How bright will it be?'),
  fields:()=>select('instrument',tr('Инструмент и полоса','Instrument and band'),[['HST','Hubble · V'],['CFHT','CFHT · w']])+
   select('law',tr('Модель отражения','Scattering model'),['LS','Lambert','sphere'].map(k=>[k,laws[k]])),
  result:()=>{
   const instrument=value('instrument'),law=value('law')
   const scores=tables.skill.filter(r=>r.instrument===instrument)
   const score=scores.find(r=>r.law===law)!
   const test=tables.predictions.filter(r=>r.instrument===instrument&&r.split==='test')
   const rows=test.filter(r=>r.law===law)
   const base=test.filter(r=>r.law==='sphere')
   const start=+rows[0].mjd_utc,span=+rows[rows.length-1].mjd_utc-start
   const x=(r:Row)=>60+344*(+r.mjd_utc-start)/span
   const y=(mag:number)=>29+103*(mag-24.6)
   const line=(arr:Row[])=>arr.map(r=>`${x(r)},${y(+r.prediction)}`).join(' ')
   const date=(instrument==='HST'?'22':'23')+'.11.2017'
   return `<div class="phys-metrics">${metric('RMSE · mag',fmt(score.rmse_mag,3))}${metric(tr('Сфера · mag','Sphere · mag'),fmt(scores[0].rmse_mag,3))}</div>
   <p>${date} · ${score.train} ${tr('точек для подбора','training points')} · ${score.test} ${tr('для проверки','held out')}</p>
   <svg class="phys-plot" viewBox="0 0 436 230" role="img" aria-label="${tr('Блеск на второй дате, ярче вверху','Second date, brighter at the top')}">
    ${[24.6,25,25.4,25.8,26.2].map(t=>`<path d="M50 ${y(t)}h371" stroke="var(--rule)"/><text x="43" y="${y(t)+5}" text-anchor="end">${fmt(t)}</text>`).join('')}
    ${law==='sphere'?'':`<polyline points="${line(base)}" fill="none" stroke="var(--dim)" stroke-dasharray="6 5" stroke-width="2"/>`}
    <polyline points="${line(rows)}" fill="none" stroke="var(--mint)" stroke-width="2.5"/>
    ${rows.map(r=>`<path d="M${x(r)} ${y(+r.mag-Number(r.sigma))}v${+r.sigma*206}" stroke="var(--gold)" stroke-width="2"/><circle cx="${x(r)}" cy="${y(+r.mag)}" r="4" fill="var(--gold)"/>`).join('')}
    <text x="60" y="16">mag</text><text x="60" y="225">0</text><text x="404" y="225" text-anchor="end">${fmt(span*1440,1)} ${tr('мин','min')}</text>
   </svg>
   <div class="phys-key"><span style="color:var(--gold)">● ${tr('Данные','Data')} ± σ</span><span style="color:var(--mint)">━ ${tr('Прогноз','Prediction')}</span>${law==='sphere'?'':`<span>┄ ${laws.sphere}</span>`}</div>
   ${table(tr('Отложенные измерения, mag','Held-out magnitudes'),['MJD UTC',tr('Данные','Data'),'± σ',tr('Прогноз','Prediction'),'τz, '+forceUnit+'·'+meter],rows.map(r=>[r.mjd_utc,fmt(r.mag),fmt(r.sigma),fmt(r.prediction,3),fmt(r.torque_z_Nm,5)]))}
   <p>${tr('Фазовый угол','Phase angle')} ≈ ${fmt(rows[0].phase_deg,1)}°. ${tr('Выше на графике — ярче. Время отсчитывается от первой контрольной точки. Момент учитывает только поглощение света.','Brighter is higher. Time starts at the first test point. Torque includes absorbed sunlight only.')}</p>
   ${exportLink('spin',{score,rows,baseline:base},download)}`
  },
  note:tr('Период, фаза и нулевая точка подбираются на первой дате отдельно в каждой полосе. На второй дате у HST меньше ошибка Ломмеля — Зелигера, у CFHT лучше сфера. Эти данные не определяют форму 1I.','Period, phase and offset use only the first date in each band. Lommel–Seeliger has the lowest HST error and the sphere wins for CFHT. The shape of 1I remains uncertain.'),
  links:['#paper/O13','#read/spin'],files:['belton','predictions','skill','surface']
 }
 const variants:Row={base:tr('Исходная модель','Original fit'),solar:tr('+ поправки Солнца','+ solar corrections'),night:tr('+ общая ошибка ночи','+ night covariance'),catalogue:tr('+ смещения каталогов','+ catalogue offsets')}
 const orbit={
  title:tr('Как точно предсказаны позиции Hubble?','How accurate are the Hubble predictions?'),
  fields:()=>select('variant',tr('Накопленные поправки','Cumulative corrections'),Object.entries(variants)),
  result:()=>{
   const rows=tables.forecast.filter(r=>r.variant===value('variant'))
   const [g,a,,full]=rows
   return `<div class="phys-metrics">${metric(tr('Гравитация','Gravity'),fmt(g.HST_rms_arcsec,3)+'″')+metric(tr('С ускорением','With radial term'),fmt(a.HST_rms_arcsec,3)+'″')}</div>
   <p>${tr('RMS по 60 координатам Hubble. Все 30 позиций исключены из подбора.','RMS over 60 Hubble coordinates. All 30 positions were withheld.')}</p>
   ${[g,a].map((r,i)=>`<div class="phys-bar"><b style="width:${100*Number(r.HST_rms_arcsec)/3}%"></b><span>${i?'A₁':'A₁ = 0'}</span></div>`).join('')}
   <div class="phys-key"><span>0″</span><span>3″</span></div>
   ${table(tr('Оценка A₁ при 1 а.е., мкм/с²','Fitted A₁ at 1 au, μm/s²'),[tr('Выборка','Sample'),'N','A₁','σ'],[a,full].map((r,i)=>[i?tr('С Hubble','With Hubble'):tr('Земля','Ground'),r.n,fmt(r.A1,3),fmt(r.sigma_A1,3)]))}
   <p>${tr('Подгонка по всем позициям даёт меньшую ошибку. Она уже использует контрольные данные.','A fit including Hubble has smaller residuals because it already uses the test data.')}</p>
   ${exportLink('orbit',rows,download)}`
  },
  note:tr('179 наземных позиций образуют 49 групп по станции и местной ночи. Корреляция 0,30 и сдвиги каталогов с σ = 0,05″ — пробные допущения. Состав авторской выборки из 207 позиций пока не установлен.','The 179 ground positions span 49 station-night groups. A correlation of 0.30 and catalogue offsets with σ = 0.05″ are sensitivity assumptions. The original 207-row selection remains unresolved.'),
  links:['#paper/O05','#read/refit'],files:['forecast','forecast-rows','catalogue']
 }
 const scene=({ice,spin,orbit,gas} as Record<string,typeof gas>)[key]
 const folder=key==='orbit'?'fit':'physics'
 function panel(){
  return `<div class="phys"><div class="heading"><small>1I / ${tr('Физические модели','Physical models')}</small><h1>${scene.title}</h1></div>
    <div class="phys-tabs">${modes.map((m,i)=>`<a href="#physics/${m}" ${key===m?'aria-current="page"':''}>${names[i]}</a>`).join('')}</div>
    <div class="phys-grid"><div><div id="phys-fields">${scene.fields()}</div>
    <p class="phys-note">${scene.note}</p></div><div id="phys-result" aria-live="polite"></div></div>
    <div class="phys-links"><a href="${scene.links[1]}">${tr('Читать главу','Read chapter')} ↗</a><a href="${scene.links[0]}">${tr('Источник','Source')} ↗</a>
    <a href="${repo}data/${folder}/README.md">${methods} ↗</a>
    ${scene.files.map(file=>`<a download href="data/${folder}/${file}.csv">${file}.csv ↓</a>`).join('')}</div></div>`
 }
 function controls(){
  const fields=document.getElementById('phys-fields')!
  const update=()=>{
   for(const input of fields.querySelectorAll<HTMLInputElement>('[type=range]')){
    document.getElementById('val-'+input.id.slice(5))!.textContent=fmt(input.value)
   }
   document.getElementById('phys-result')!.innerHTML=scene.result()
  }
  fields.addEventListener('input',update)
  update()
 }
 return {panel,controls}
}
