// The 2I studies share a mixture. Only the controls that change a study are shown.
type Row=Record<string,string>
type Translate=(ru:string,en:string)=>string
type NumberText=(v:number,d?:number)=>string
type Point=[number,number,string?,string?]
interface UI{
 tr:Translate
 num:NumberText
 table:(title:string,cols:string[],cells:string[][])=>string
 dots:(title:string,rows:Row[],labels:string[],series:[string,string][],step:number)=>string
 plot:(title:string,axis:string,x:number[],y:number[],lines:{label:string,points:Point[]}[])=>string
 legend:(names:string[])=>string
 report:(title:string,html:string,rows:Row[],files:string[],links:string)=>string
}

export function dustChoices(tr:Translate,num:NumberText,select:(id:string,label:string,pairs:string[][])=>string){
 const grain=select('shape',tr('Форма','Shape'),[['chain',tr('Цепь','Chain')],['tetra',tr('Тетраэдр','Tetrahedron')]])+
  select('carbon',tr('Объём графита','Graphite volume'),[['0','0%'],['0.25','25%']])+
  select('slope',tr('Показатель q','Exponent q'),['2.5','3.5','4.5'].map(x=>[x,num(+x)]))
 const portion=select('fraction',tr('Доля площади агрегатов','Aggregate area fraction'),[['0.2','20%'],['0.05','5%'],['0.5','50%']])
 const model=select('model',tr('Отклик','Response'),[['system',tr('Вся система','Full model')],['filter',tr('Только фильтр','Filter only')]])
 return {fors2:grain+portion,wavelengths:grain+portion+model,orientations:grain+portion+model,admixture:grain+model}
}

export function dustStudy(study:string,options:Row,{tr,num,table,dots,plot,legend,report}:UI){
 const data=collection.comparison
 const rowsFor=(name:string)=>data['d19_'+name].filter(r=>Object.entries(options).every(([key,value])=>r[key]===value))
 const next=(id:string,ru:string,en:string)=>'<a href="#compare/validation/'+id+'">'+tr(ru,en)+' →</a>'
 const paper='<a href="https://www.nature.com/articles/s41467-021-22000-x#Tab1">Bagnulo et al. ↗</a>'
 const seed=(v:string)=>v==='all'?tr('Вместе','Pooled'):v
 const pair=(a:number,b:number)=>'V '+num(a,4)+'% · R '+num(b,4)+'%'
 const observed='<p>'+tr('20 марта 2020 · фаза 18,06°. Наблюдения в V дали −1,05 ± 0,15%, в R −0,82 ± 0,13%.',
  '20 March 2020 · phase 18.06°. Observed polarisation was −1.05 ± 0.15% in V and −0.82 ± 0.13% in R.')+'</p>'
 const unit=tr('Изменение поляризации, п. п.','Change in polarisation, percentage points')
 const diff=(r:Row,ref:Row):Row=>({...r,dV:String(+r.V-+ref.V),dR:String(+r.R-+ref.R)})
 const values=(r:Row,...keys:string[])=>keys.map(k=>num(+r[k],5))
 const labels:[string,string][]=[['dV','V'],['dR','R']]
 if(study==='fors2'){
  const names:Row={filter:tr('Фильтр','Filter'),air:tr('Атмосфера','Air'),mirrors:tr('Зеркала','Mirrors'),
   detector:'Thor',system:tr('Вместе','Combined'),belenos:tr('Замена на Belenos','With Belenos'),
   blue:tr('Синий наклон','Blue tilt'),red:tr('Красный наклон','Red tilt')}
  const sample=rowsFor('models').filter(r=>r.nodes==='129'&&r.radii==='9')
  const ref=sample.find(r=>r.model==='filter')!
  const rows=sample.map((r):Row=>{
   const mean=(b:string)=>data.d19_weights.find(w=>w.band===b&&w.model===r.model)!.nm
   return {...diff(r,ref),nmV:mean('V'),nmR:mean('R')}
  })
  const system=rows.find(r=>r.model==='system')!
  return report(tr('Как меняют результат оптика и воздух?','How do optics and air affect the result?'),`
    <p>${tr('Поляризация с фильтром и солнечным спектром','Polarisation with filter and solar spectrum')} · ${pair(+ref.V,+ref.R)}.
    ${tr('С атмосферой, зеркалами и матрицей','With air, mirrors and detector')} · ${pair(+system.V,+system.R)}.</p>
    ${dots(unit,rows,rows.map(r=>names[r.model]),labels,.01)}
    ${table(tr('Отклик относительно фильтра','Response relative to filter'),['№',tr('Вес','Weight'),'λ̄ V · nm','λ̄ R · nm','V %','R %','ΔV','ΔR'],
      rows.map((r,i)=>[String(i+1),names[r.model],num(+r.nmV,2),num(+r.nmR,2),...values(r,'V','R','dV','dR')]))}
    <p>${tr('Строки 2–4 добавляют к фильтру по одному множителю. Строка 5 объединяет все три. В строках 6–8 меняется матрица или вводится наклон ±10% на 100 нм. Воздушная масса известна из 16 экспозиций. Два отражения от алюминия и средняя прозрачность Паранала приближённые.',
     'Rows 2–4 add one factor each to the filter. Row 5 combines all three. Rows 6–8 replace the detector or apply a tilt of ±10% per 100 nm. Airmass comes from 16 exposures. Two aluminium reflections and mean Paranal transmission are approximations.')}</p>${observed}`,
    rows,['weights','curves','exposures','settings','headers','sources','exposure_effects','models','stability'],paper+next('wavelengths','Сетка длин волн','Wavelength grid'))
 }
 if(study==='wavelengths'){
  const rows=rowsFor('models').filter(r=>+r.nodes>=9&&r.radii==='9'&&r.order==='10').sort((a,b)=>+a.nodes-+b.nodes)
  const last=rows.at(-1)!
  const sample=rows.map(r=>diff(r,last))
  const coarse=rowsFor('models').find(r=>r.nodes==='3')
  const old=coarse?'<p>'+tr('Три гауссовых узла на полосу','Three Gaussian nodes per band')+' · '+pair(+coarse.V,+coarse.R)+'.</p>':''
  return report(tr('Достаточно ли длин волн?','How fine should the wavelength grid be?'),`
   <p>${tr('От 340 до 880 нм удваиваем число интервалов. Сопоставляем каждый результат с самым подробным расчётом. В нём 129 узлов и девять радиусов.',
    'We double the number of intervals between 340 and 880 nm. Differences are relative to the finest run with 129 wavelengths and nine radii.')}</p>
   ${dots(unit,sample,rows.map(r=>r.nodes),labels,.01)}
   ${table(tr('Проверка шага','Grid refinement'),['№',tr('Узлы','Nodes'),'V %','R %','ΔV','ΔR'],
    sample.map((r,i)=>[String(i+1),r.nodes,...values(r,'V','R','dV','dR')]))}
   ${old}<p>${tr('Сначала интерполируем интенсивности на точки фильтра, затем складываем их с фотонными весами. Нулевое отклонение в последней строке задано выбором отсчёта.',
    'We interpolate intensities to filter samples before folding in photon weights. The last row has zero difference by construction.')}</p>${observed}`,
   sample,['models','stability','intensity','reference','control'],paper+next('orientations','Ориентации','Orientations'))
 }
 if(study==='orientations'){
  const rows=rowsFor('replicas')
  const all=rows.find(r=>r.seed==='all')!
  const model=rowsFor('models').find(r=>r.nodes==='129'&&r.radii==='9')!
  return report(tr('Что меняет поворот частиц?','How much do particle rotations matter?'),`
   <p>${tr('Четыре серии по 256 ориентаций. В каждой серии первые 128 входят в полный набор. Последняя строка объединяет интенсивности до вычисления поляризации.',
    'Four runs of 256 orientations. Each includes its first 128 as a subset. The final row pools intensities before calculating polarisation.')}</p>
   ${dots(tr('Поляризация при 256 поворотах, %','Polarisation for 256 rotations per run, %'),rows,rows.map(r=>seed(r.seed)),[['V','V'],['R','R']],.5)}
   ${table(tr('Ориентации · поляризация в %','Rotations · polarisation in %'),['№',tr('Серия','Run'),'V 128','V 256','R 128','R 256'],
     rows.map((r,i)=>[String(i+1),seed(r.seed),...values(r,'V128','V','R128','R')]))}
   <p>${tr('Общая оценка','Pooled result')} · ${pair(+all.V,+all.R)}.
   ${tr('Стандартное отклонение между сериями в процентных пунктах','Between-run standard deviation in percentage points')} · V ${num(+model.sdV,4)}, R ${num(+model.sdR,4)}.</p>${observed}`,
   rows,['replicas','models','intensity','control'],paper+next('admixture','Диапазон долей','Allowed fractions'))
 }
 const rows=rowsFor('allowed')
 const all=rows.find(r=>r.seed==='all')!
 const range=(r:Row,b:string)=>r[b+'lo']===''?tr('нет','none'):num(+r[b+'lo']*100,3)+'–'+num(+r[b+'hi']*100,3)
 const common=all.lo===''?tr('Для объединённых серий общей доли нет.','The pooled runs have no common fraction.'):
  tr('Общая доля для объединённых серий','Common fraction for the pooled runs')+' · '+range(all,'')+'%'
 const lines=['v','r'].map(b=>({label:b.toUpperCase(),points:Array.from({length:101},(_,i):Point=>{
  const mix=(k:string)=>i*+all[b+k]+(100-i)*+all[b+k.toUpperCase()]
  const s=mix('s'),p=mix('p')
  return [i,100*(s-p)/(s+p)]
 })}))
 const vals=lines.flatMap(l=>l.points.map(p=>p[1]))
 const limits=[Math.floor(Math.min(...vals,-1.2)),0,Math.ceil(Math.max(...vals,1))]
 return report(tr('Есть ли общая доля для V и R?','Can one fraction fit both V and R?'),`
  ${observed}<p><strong>${common}</strong> ${tr('Допустимая доля площади, %','Allowed area fraction, %')} · V ${range(all,'v')} · R ${range(all,'r')}</p>
  ${legend(['V','R'])}${plot(tr('Поляризация, %','Polarisation, %'),tr('Доля площади агрегатов, %','Aggregate area fraction, %'),[0,25,50,75,100],limits,lines)}
  ${table(tr('Допустимая доля площади, %','Allowed area fraction, %'),['№',tr('Серия','Run'),'V','R','V ∩ R'],
    rows.map((r,i)=>[String(i+1),seed(r.seed),range(r,'v'),range(r,'r'),range(r,'')]))}
  <p>${tr('Границы получены решением неравенств для интенсивностей. Совпадение требует одной и той же доли в обеих полосах. Это проверка при заданных составе, форме и распределении размеров. Доля площади не равна доле массы.',
   'Bounds come from intensity inequalities. Both bands must admit the same fraction for the selected composition, shape and size law. Area fraction differs from mass fraction.')}</p>`,
  rows,['allowed','replicas','models','intensity'],paper+next('fors2','Отклик FORS2','FORS2 response'))
}
