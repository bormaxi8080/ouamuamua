import type {Lang} from './types'

type Row=Record<string,string>
type Status='measurement'|'weak'|'empty'|'position'|'absent'
type Entry={id:string,code:string,start:number,mid:number,end:number,pub?:number,
  status:Status,value:string,unit:string,info:string,members:Row[],bar:number}

const devices=[
 ['acam','WHT · ACAM','4,6,8','6'],
 ['niri','Gemini · NIRI','5,7,9,12,15','9'],
 ['gmos','Gemini · GMOS','6','6'],
 ['hst','Hubble · WFC3','2,3,5','3']
]
const iso=(mjd:number)=>new Date(Math.round((mjd-40587)*86400000)).toISOString()
const time=(mjd:number)=>iso(mjd).slice(11,19)
const day=(mjd:number)=>iso(mjd).slice(0,10)
const mean=(v:number[])=>v.reduce((a,b)=>a+b,0)/v.length
const sec=(s:string)=>s.split(':').reduce((a,b)=>60*a+Number(b),0)
const labels:Record<Status,[string,string]>={
 measurement:['Измерение','Measurement'],weak:['Ниже порога','Below threshold'],
 empty:['Нет регистрации в статье','Not detected in paper'],
 position:['Есть позиция','Position matched'],absent:['Нет позиции','No position']
}
const base='data/observations/'
const report='https://github.com/bormaxi8080/ouamuamua/blob/main/data/observations/README.md'
const input=collection.observations

export function observations(id:string, lang:Lang, esc:(s:unknown)=>string){
 const [key,instrument,radii,initial]=devices.find(d=>d[0]===id)||devices[0]
 const tr=(ru:string,en:string)=>lang==='ru'?ru:en
 const label=(s:Status)=>tr(...labels[s])
 const fmt=(v:number|string,places=2)=>Number(v).toLocaleString(lang,{maximumFractionDigits:places,useGrouping:false})
 const options=(values:string[],selected='')=>values.map(v=>`<option value="${esc(v)}" ${selected===v?'selected':''}>${esc(v)}</option>`).join('')
 const heading=tr('Шкала наблюдений','Observation timeline')
 const data=input[key]
 const published=input.bannister.filter(r=>r.instrument===({acam:'ACAM',niri:'NIRI',gmos:'GMOS-N'} as Row)[key])
 const sizes=key==='hst'?45:key==='gmos'?6:key==='niri'?3:7
 const descriptions:Record<string,string>={
   acam:tr('Семь серий и пять опубликованных точек. Полосы показывают сигнал в единицах шума фона. Звёздная величина показана при сигнале выше 3σ.','Seven runs and five published points. Bars show signal in units of sky noise. Magnitudes require a signal above 3σ.'),
   niri:tr('Три суммы в J. Полосы показывают сигнал после вычитания фона. Сравните 9 и 15 пикселей.','Three J stacks. Bars show the sky-subtracted signal. Compare 9 and 15 pixels.'),
   gmos:tr('Шесть экспозиций со слежением. Полосы показывают число электронов в апертуре. Зелёный и красный фильтры сравнивайте отдельно.','Six tracked exposures. Bars show electrons in the aperture. Compare green and red filters separately.'),
   hst:tr('45 экспозиций, 30 астрометрических позиций. Полосы показывают разброс фоновых сумм в электронах. Поток цели не определён.','45 exposures, 30 astrometric positions. Bars show sky scatter in electrons. Target flux is undetermined.')
 }
 const links:Record<string,string[]>={
   acam:['acam-stacks','acam','acam-stars'],niri:['niri-frames','niri-stacks','niri','niri-zp','niri-combinations'],
   gmos:['gmos','tails'],hst:['hst','hst-sky','hst-archive']
 }

 function entries(radius:string):Entry[]{
   if(key==='hst')return data.map(r=>{
     const sky=input['hst-sky'].find(s=>s.id===r.id&&s.radius_px===radius)!
     return {id:r.id,code:r.visit+' · '+r.id,start:+r.start_mjd,mid:+r.mid_mjd,end:+r.end_mjd,
       status:r.source_row?'position':'absent',bar:+sky.sky_sigma_e,value:fmt(sky.sky_sigma_e)+' e⁻',unit:'σ '+tr('фона','sky'),
       info:`HST ${r.proposal} · F350LP · 380 s · DQ ${fmt(r.flagged_pct)}% · ${tr('Контроли','Controls')} ${sky.used}/${sky.attempted}. `+
        (r.source_row?`${tr('Строка','Row')} ${r.source_row} · Δt ${fmt(r.position_minus_mid_s,5)} s`:tr('В таблице нет позиции для этой экспозиции.','The table gives no position for this exposure.')),
       members:[r]}
   })
   if(key==='gmos')return data.filter(r=>r.counts_e).map((r,i)=>{
     const start=58055+sec(r.ut)/86400
     return {id:r.frame,code:r.filter[0]+' · S'+r.frame,start,mid:start+150/86400,end:58055+sec(r.end)/86400,
       pub:+published[i].mjd,status:'measurement',bar:+r.counts_e,value:fmt(r.counts_e,0),unit:'e⁻',
       info:`CANFAR ${fmt(r.canfar_e)} e⁻ · Δ ${fmt(r.change_pct,4)}%. UTEND − UTSTART = ${fmt(sec(r.end)-sec(r.ut),3)} s. ${tr('Середина рассчитана по номинальным 300 с.','Midpoint uses the nominal 300 s.')}`,
       members:[r]}
   })
   return input[key+'-stacks'].filter(r=>r.radius_px===radius).map((s,i)=>{
     const niri=key==='niri'
     const members=data.filter(r=>niri?r.group===s.stack&&r.status==='used':r.run===s.run)
     const midpoints=members.map(r=>+(niri?r.mid_ut:r.mid_mjd))
     const half=(niri?120.001:100.01)/172800
     const pub=published[i]
     const code=niri?'J · '+s.stack:['r₁','g','r₂','i','r₃','z','r₄'][i]
     const reference=pub?`${tr('В статье','Paper')} ${fmt(pub.mag)} ± ${fmt(pub.sigma_mag)} mag. `:''
     return {id:String(i+1),code,start:midpoints[0]-half,end:midpoints.at(-1)!+half,mid:mean(midpoints),
       pub:pub?+pub.mjd:undefined,status:niri||s.mag_ps1?'measurement':pub?'weak':'empty',
       bar:niri?+s.counts:+s.snr_sky,unit:niri?tr('отсчётов','counts'):'σ',
       value:fmt(niri?s.counts:s.snr_sky),members,
       info:reference+(niri?
         `J ≈ ${fmt(s.j_mko,3)} ± ${fmt(s.partial_sigma,3)} mag (MKO). ${tr('Среднее отдельных кадров','Mean of individual frames')} ${fmt(s.mean_counts)}. σ = ${fmt(s.sky_sigma)}.`:
         `${s.mag_ps1?'PS1 ≈ '+fmt(s.mag_ps1,3)+' ± '+fmt(s.mag_noise,3)+' mag. ':tr('Величина не определена. ','Magnitude undetermined. ')}F₂₅ = ${fmt(s.flux25)} ± ${fmt(s.sky_sigma25)}. ${tr('Восстановлено при','Recovered at')} m = 23 · ${s.recovered_23}/${s.validation}. ${tr('Ложные срабатывания','False positives')} · ${s.false}/${s.validation}.`)}
   })
 }

 function panel(){
   return `<div class="heading"><small>1I / 2017 — 2018</small><h1>${heading}</h1>
    <p>${tr('Выберите прибор и радиус апертуры. Откройте строку, чтобы увидеть время, измерения и ссылки на кадры.','Select an instrument and aperture radius. Open a row for times, measurements and source files.')}</p></div>
    <div class="fact-tabs obs-tabs">${devices.map(([k,v])=>`<a href="#observations/${k}" ${k===key?'aria-current="page"':''}>${v}</a>`).join('')}</div>
    <section class="obs"><div class="obs-tools">
     <label>${tr('Радиус, пиксели','Radius, pixels')}<select id="radius" ${key==='gmos'?'disabled':''}>${options(radii.split(','),initial)}</select></label>
     <label>${tr('Результат','Result')}<select id="outcome"></select></label>
     <label>${tr('Дата UTC','UTC date')}<select id="obsdate"></select></label>
    </div><p>${descriptions[key]}</p>
    <div id="obscount" role="status"></div><div id="obslist"></div></section>
    <div id="analysis-panels"></div>
    <h2>${tr('Данные и методика','Data and methods')}</h2>
    <div class="actions fact-links"><a href="#read/${key==='gmos'?'gmos':'archives'}">${tr('Читать главу','Read chapter')}</a>
    <a href="${report}">${tr('Методика на GitHub','Method on GitHub')} ↗</a>
    <a href="#timeline">${tr('Хронология открытий','Discovery timeline')}</a>
    ${[...links[key],key+'-inputs'].map(v=>`<a href="${base+v}.csv" download>${v}.csv</a>`).join('')}</div>`
 }
 function clock(r:Entry){
   const span=r.end-r.start
   const left=(v:number)=>100*(v-r.start)/span
   const gaps=r.members.map(m=>{
     if(!m.mid_ut&&!m.mid_mjd)return ''
     const mid=Number(m.mid_ut||m.mid_mjd)
     const width=(r.members.length===1?span:(m.mid_ut?120.001:100.01)/86400)
     return `<span style="left:${Math.max(0,left(mid-width/2))}%;width:${width/span*100}%"></span>`
   }).join('')
   const pub=r.pub
   const last=Math.max(r.end,r.mid,pub||0)
   return `<div class="obs-clock" aria-hidden="true">
     <div style="width:${100*span/(last-r.start)}%">${gaps||'<span style="width:100%"></span>'}
     <i style="left:${left(r.mid)}%"></i>${pub?`<em style="left:${left(pub)}%"></em>`:''}</div>
    </div><div class="obs-key">${time(r.start)} <span>● ${tr('Середина','Midpoint')}</span>
     ${pub?`<b>◆ ${tr('Статья','Paper')}</b>`:''} ${time(last)}</div>`
 }

 function frameData(r:Entry,radius:string){
   const rows=input['niri-frames'].filter(f=>f.stack===r.id&&f.radius_px===radius)
   return `<div class="scroll" tabindex="0"><table>
     <caption>${tr('Вычитание фона по кадрам','Per-frame background subtraction')} · r = ${radius} px</caption>
     <thead><tr><th>${tr('Кадр','Frame')}</th><th>UT</th><th>Σ</th><th>${tr('Фон / px','Sky / px')}</th><th>px</th><th>${tr('Сигнал','Signal')}</th></tr></thead>
     <tbody>${rows.map(f=>{
      const row=r.members.find(m=>m.frame===f.frame)!
      return `<tr><th scope="row">S${f.frame.padStart(4,'0')}</th><td>${row.start_utc}</td><td>${fmt(f.aperture_sum,1)}</td>
        <td>${fmt(f.background_per_px)}</td><td>${f.pixels}</td><td>${fmt(f.counts,1)}</td></tr>`
     }).join('')}</tbody></table></div>`
 }
 function details(r:Entry,radius:string){
   const diff=r.pub!==undefined?(r.mid-r.pub)*86400:null
   const metric=(name:string,text:string)=>`<div><dt>${name}</dt><dd>${text}</dd></div>`
   const members=r.members.map(m=>{
     if(m.mast)return `<a href="${esc(m.mast)}">MAST · ${esc(m.id)} FLC ↗</a>`
     const file=m.name||'N20171029S'+m.frame.padStart(4,'0')+'.fits'
     const path=input[key+'-inputs'].find(rec=>rec.file===file)!
     const stamp=m.start_utc|| (m.mid_mjd?time(+m.mid_mjd):m.ut)
     return `<a href="${esc(path.url)}">${esc(file)} · ${stamp} ↗</a>`
   }).join('')
   return `<div class="obs-body"><p>${r.info}</p>${clock(r)}<dl>
   ${metric(tr('Начало','Start'),time(r.start))}
   ${metric(tr('Среднее время','Mean midpoint'),time(r.mid))}
   ${metric(tr('Конец','End'),time(r.end))}
   ${metric(tr('В статье','Paper'),r.pub?time(r.pub):'—')}
   ${metric('MJD · UTC',fmt(r.mid,7))}
   ${diff!==null?metric('Δt · s',fmt(diff,2)):''}</dl>
   ${key==='niri'?frameData(r,radius):''}
   <div class="fact-links">${members}</div></div>`
 }
 function heatmap(){
   const trls=input.tails
   const names=[...new Set(trls.map(r=>r.frame))]
   return `<h2>${tr('Можно ли заметить хвост?','Would a tail be visible?')}</h2>
   <p>${tr('Добавили к точке узкий хвост. В ячейке — процент восстановлений на 58 контрольных участках. Угол отсчитывается на детекторе. Заголовки столбцов показывают поток хвоста относительно потока в апертуре точки.','A narrow tail was added to a point source. Cells show percent recovered in 58 test patches. Angles are in detector coordinates. Columns give added flux relative to the point core.')}</p>
   <label>${tr('Кадр','Frame')} <select id="tail-frame">${options(names,'0071')}</select></label>
   <div id="tail-map"></div>`
 }
 function drawMap(frame:string){
   const trials=input.tails.filter(r=>r.frame===frame)
   const control=trials[0]
   const ratios=['0.05','0.1','0.2','0.4','0.8']
   const lines=Array.from({length:8},(_,i)=>{
     const cells=ratios.map(ratio=>{
       const t=trials.find(t=>t.tail_ratio===ratio&&+t.angle_deg===i*45)!
       const rate=+t.detections/+t.validation
       return `<td><b>${fmt(100*rate,1)}%</b><span class="muted">${fmt(t.peak_e_arcsec2,0)}</span><div class="obs-track"><i style="width:${rate*100}%"></i></div></td>`
     })
     return `<tr><th scope="row">${45*i}°</th>${cells.join('')}</tr>`
   })
   document.getElementById('tail-map')!.innerHTML=`<p>${tr('Под процентом — пиковая яркость добавки в e⁻/arcsec². Ложные срабатывания','Peak added brightness in e⁻/arcsec² below each percentage. False positives')} · ${control.detections}/${control.validation}.</p>
    <div class="scroll" tabindex="0"><table><thead><tr><th scope="col">°</th>${ratios.map(r=>`<th scope="col">+${Number(r)*100}%</th>`).join('')}</tr></thead>
    <tbody>${lines.join('')}</tbody></table></div>
    <p>${tr('Ни один из шести кадров цели не превысил порог. Опыт проверяет только эту модель хвоста.','The target stayed below threshold in all six frames. This test only covers the injected morphology.')}</p>`
 }
 function controls(){
   const radius=document.querySelector<HTMLSelectElement>('#radius')!
   const status=document.querySelector<HTMLSelectElement>('#outcome')!
   const date=document.querySelector<HTMLSelectElement>('#obsdate')!
   const all=`<option value="">${tr('Все','All')}</option>`
   const extra=document.getElementById('analysis-panels')!
   const notes:Record<string,string>={
     acam:tr('Время начала и конца охватывает всю серию. Δt — среднее время середин экспозиций минус эпоха статьи. Ошибки PS1 учитывают только фон. Авторы применяли систему SDSS.','The interval spans the entire run. Δt is the mean exposure midpoint minus the published epoch. PS1 errors include sky noise only. The authors used SDSS.'),
     niri:tr('Время по UT. При использовании MJD_OBS середина сдвигается примерно на 191 с, что воспроизводит опубликованные эпохи. S0048 отсутствует в серии CANFAR. S0052 исключён по результатам реконструкции. Погрешности частичные.','Times use UT. Using MJD_OBS shifts midpoints by about 191 s and reproduces the published epochs. S0048 is outside the CANFAR sequence. The reconstruction excludes S0052. Errors are partial.'),
     hst:tr('Номера слева обозначают посещение и экспозицию. В заголовках 380 с, в статье 370 с. Средняя метка сверена с таблицей астрометрии.','The left column gives set and exposure IDs. Headers give 380 s and the paper gives 370 s. Midpoints were checked against the astrometry table.'),
     gmos:tr('Для S0045 и S0046 время окончания в заголовке отличается от ожидаемого. Величина Δt сравнивает середину номинальной выдержки с меткой статьи.','The recorded end differs from expectation for S0045 and S0046. Δt compares nominal midpoint with the published time.')
   }
   extra.innerHTML=`<p class="obs-note">${notes[key]}</p>`+(key==='gmos'?heatmap():'')
   if(key==='gmos'){
     const selector=document.querySelector<HTMLSelectElement>('#tail-frame')!
     selector.onchange=()=>drawMap(selector.value)
     drawMap(selector.value)
   }
   const first=entries(initial)
   date.innerHTML=all+options([...new Set(first.map(r=>day(r.start)))])
   const draw=()=>{
     const rows=entries(radius.value)
     const current=status.value
     status.innerHTML=all+[...new Set(rows.map(r=>r.status))].map(s=>`<option value="${s}">${label(s)}</option>`).join('')
     if(rows.some(r=>r.status===current))status.value=current
     const max=Math.max(...rows.map(r=>r.bar))
     const list=rows.filter(r=>(!status.value||r.status===status.value)&&(!date.value||day(r.start)===date.value))
     const opened=document.querySelector<HTMLDetailsElement>('.obs-row[open]')?.dataset.id
     document.getElementById('obscount')!.textContent=instrument+' · '+list.length+' / '+sizes+' · UTC'
     const table=document.getElementById('obslist')!
     table.innerHTML=list.map((r,i)=>{
       const first=i===0||day(r.start)!==day(list[i-1].start)
       return (first?`<h3>${day(r.start)}</h3>`:'')+`<details data-id="${r.id}" class="obs-row ${r.status}" ${opened===r.id?'open':''}>
        <summary><span><b>${r.code}</b><time datetime="${iso(r.mid)}">${time(r.mid)}</time></span>
        <span class="obs-track" aria-hidden="true"><i style="width:${Math.max(0,r.bar/max*100)}%"></i></span>
        <span class="obs-value">${r.value} ${r.unit}</span><span class="obs-mark">${label(r.status)}</span></summary>
        ${details(r,radius.value)}</details>`
     }).join('')||`<p>${tr('Совпадений нет. Измените дату или результат.','No matches. Change the date or result.')}</p>`
   }
   radius.onchange=status.onchange=date.onchange=draw
   draw()
 }
 return {panel,controls}
}
