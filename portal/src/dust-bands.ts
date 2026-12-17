// The 2I studies share a mixture. Only the controls that change a study are shown.
type Row=Record<string,string>
type Translate=(ru:string,en:string)=>string
type NumberText=(v:number,d?:number)=>string
type Point=[number,number,string?,string?]
export interface UI{
 tr:Translate
 num:NumberText
 table:(title:string,cols:string[],cells:string[][])=>string
 dots:(title:string,rows:Row[],labels:string[],series:[string,string][],step:number)=>string
 plot:(title:string,axis:string,x:number[],y:number[],lines:{label:string,points:Point[],scatter?:boolean}[])=>string
 legend:(names:string[])=>string
 report:(title:string,html:string,rows:Row[],files:string[],links:string)=>string
}

export function dustChoices(tr:Translate,num:NumberText,select:(id:string,label:string,pairs:string[][])=>string){
 const shape=select('shape',tr('Форма','Shape'),[['chain',tr('Цепь','Chain')],['tetra',tr('Тетраэдр','Tetrahedron')]])
 const composition=select('carbon',tr('Объём графита','Graphite volume'),[['0','0%'],['0.25','25%']])+
  select('slope',tr('Показатель q','Exponent q'),['2.5','3.5','4.5'].map(x=>[x,num(+x)]))
 const grain=shape+composition
 const portion=select('fraction',tr('Доля площади агрегатов','Aggregate area fraction'),[['0.2','20%'],['0.05','5%'],['0.5','50%']])
 const model=select('model',tr('Отклик','Response'),[['system',tr('Вся система','Full model')],['filter',tr('Только фильтр','Filter only')]])
 return {fors2:grain+portion,wavelengths:grain+portion+model,orientations:grain+portion+model,admixture:grain+model,
  radii:grain+portion+model,scrambles:grain+portion+model,axis:composition+portion+model,fractions:grain+model,
  lebedev:composition+portion+model,'tetra-runs':composition+portion+model,
  'tetra-sizes':composition+portion+model,'tetra-area':composition+model}
}

export function dustStudy(study:string,options:Row,{tr,num,table,dots,plot,legend,report}:UI){
 const data=collection.comparison
 const tetra=['lebedev','tetra-runs','tetra-sizes','tetra-area'].includes(study)
 const recent=tetra||['radii','scrambles','axis','fractions'].includes(study)
 const rowsFor=(name:string)=>data[(tetra?'t23_':recent?'r21_':'d19_')+name].filter(r=>Object.entries(options).every(([key,value])=>r[key]===value))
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
 const scrollHint='<p class="dust-scroll">'+tr('Прокрутите таблицу вправо, чтобы увидеть все столбцы.','Scroll the table to the right to see all columns.')+'</p>'
 const names:Row={first:tr('Первые 4','First 4'),last:tr('Новые 4','New 4'),all:tr('Все 8','All 8'),
  old129:'2.19 · 129 λ',old65:'2.19 · 65 λ',axis21:tr('Ось · 21','Axis · 21'),axis41:tr('Ось · 41','Axis · 41')}
 const rule=tr('Квадратура','Quadrature')
 const run=(r:Row)=>names[r.run]??r.run
 if(tetra){
  for(const n of [11,21,41,81])names['r'+n]=rule+' · '+n
  names.d29=tr('Степень 29','Degree 29')
  names.s12=tr('12 углов','12 spins')
  names.wave33='33 λ'
 }
 if(study==='lebedev'||study==='tetra-runs'||study==='tetra-sizes'){
  const angular=study==='lebedev',rotations=study==='tetra-runs'
  const source=angular?'angles':rotations?'rotations':'steps'
  const sample=rowsFor(source)
  const ref=sample.at(-1)!
  const rows=sample.map(r=>diff(r,ref))
  const label=(r:Row)=>angular?r.degree+' × '+r.spins:rotations?run(r):r.radii
  const title=angular?tr('Сколько направлений нужно тетраэдру?','How many directions does a tetrahedron need?'):
   rotations?tr('Что изменит другой способ усреднения?','What changes with the averaging method?'):
   tr('Достаточно ли шага 5 нм?','Is a 5 nm step small enough?')
  const heading=angular?tr('Степень × углы','Degree × spins'):rotations?tr('Серия','Run'):tr('Радиусы','Radii')
  const intro=angular?tr('Четыре сферы образуют правильный тетраэдр. Меняем направление света и поворачиваем вокруг него плоскость рассеяния. В строках 1–4 и 7 сравниваем степени квадратуры Лебедева. В строках 5–7 меняем число поворотов. Везде 41 радиус.',
   'Four spheres form a regular tetrahedron. We vary the incident direction and rotate the scattering plane around it. Rows 1–4 and 7 vary the Lebedev degree. Rows 5–7 vary the number of spins. All use 41 radii.'):
   rotations?tr('Первые восемь строк показывают серии Соболя по 256 поворотов. В девятой объединены их интенсивности. В десятой использованы 590 направлений и 24 угла вокруг луча. Во всех строках 21 радиус и 65 длин волн.',
   'The first eight rows use 256 Sobol rotations each. Row 9 pools their intensities. Row 10 uses 590 directions and 24 spins per ray. Every row uses 21 radii and 65 wavelengths.'):
   tr('При одной угловой сетке меняем радиусы малых сфер от 80 до 280 нм. В сетках из 5, 9 и 17 точек шаг неодинаков. В сетках из 11, 21, 41 и 81 точки он равен 20, 10, 5 и 2,5 нм.',
   'With the same angular grid we vary small sphere radii from 80 to 280 nm. The 5, 9 and 17 point grids use uneven spacing. The 11, 21, 41 and 81 point grids use 20, 10, 5 and 2.5 nm steps.')
  const route=angular?next('tetra-runs','Серии поворотов','Rotation runs'):rotations?
   next('tetra-sizes','Шаг по радиусу','Radius spacing'):next('tetra-area','Доли в двух полосах','Two-band fractions')
  const files=angular?['rule','controls','spectrum']:rotations?['bounds','angles']:['spectrum','midpoints']
  const check=angular?rows[3]:rows.at(-2)!
  const comparison=angular?tr('Степень 29 → 41','Degree 29 → 41'):rotations?
   tr('Восемь серий → квадратура','Eight runs → quadrature'):tr('Шаг 5 → 2,5 нм','Step 5 → 2.5 nm')
  const stable=Math.abs(+check.dV)<=.015&&Math.abs(+check.dR)<=.013
  const verdict=stable?tr('В обеих полосах сдвиг не превышает десятой части ошибки наблюдения.',
   'Both shifts are within one tenth of the observational error.'):
   tr('Хотя бы в одной полосе сдвиг больше десятой части ошибки наблюдения.',
   'At least one shift exceeds one tenth of the observational error.')
  return report(title,`
   <p>${intro}</p><p>${tr('Разности отсчитаны от последней строки','Differences are relative to the final row')} · ${pair(+ref.V,+ref.R)}.</p>
   ${dots(unit,rows,rows.map(label),labels,.01)}
   ${scrollHint}${table(tr('Поляризация и сдвиг в п. п.','Polarisation and shifts in percentage points'),
    ['№',heading,'V %','R %','ΔV','ΔR'],rows.map((r,i)=>[String(i+1),label(r),...values(r,'V','R'),num(+r.dV,7),num(+r.dR,7)]))}
   <p><strong>${comparison}</strong> · |ΔV| ${num(Math.abs(+check.dV),7)} · |ΔR| ${num(Math.abs(+check.dR),7)} ${tr('п. п.','percentage points')}. ${verdict}</p>
   ${observed}`,rows,[source,'stability',...files],paper+route)
 }
 if(study==='radii'){
  const sample=rowsFor('steps')
  const fine=sample.at(-1)!
  const rows=sample.map(r=>diff(r,fine))
  return report(tr('Как влияет шаг по радиусу?','Does radius spacing matter?'),`
   <p>${tr('От 80 до 280 нм. Сравните пять сеток при одних и тех же 2048 поворотах и 65 длинах волн. Разности отсчитаны от шага 10 нм.',
    'From 80 to 280 nm. Five grids share 2,048 rotations and 65 wavelengths. Differences are relative to 10 nm spacing.')}</p>
   ${dots(unit,rows,rows.map(r=>r.radii),labels,.01)}
   ${scrollHint}${table(tr('Поляризация и отклонение от 21 узла','Polarisation and difference from 21 radii'),['№',tr('Радиусы','Radii'),'V %','R %','ΔV','ΔR'],
    rows.map((r,i)=>[String(i+1),r.radii,...values(r,'V','R','dV','dR')]))}
   <p>${tr('В исходной сетке из девяти радиусов последние интервалы вдвое шире остальных. В третьей строке добавлены 220 и 260 нм. В четвёртой пополам делится каждый старый интервал. При усреднении учитываем ширину интервала и площадь частицы.',
    'The last two intervals in the nine-radius grid are twice as wide as the others. Row 3 adds 220 and 260 nm. Row 4 bisects each old interval. The average accounts for interval width and particle area.')}</p>${observed}`,
   rows,['steps','spectrum','stability','reference','controls'],paper+next('scrambles','Восемь серий','Eight runs'))
 }
 if(study==='scrambles'){
  const rows=rowsFor('series')
  const fine=rowsFor('steps').at(-1)!
  return report(tr('Насколько расходятся серии поворотов?','How much do rotation runs vary?'),`
   <p>${tr('У каждой серии своё начальное число. Первые 128 поворотов входят в 256. В последних трёх строках объединяем интенсивности четырёх исходных серий, четырёх новых и всех восьми. Во всех строках 21 радиус.',
    'Each run has its own seed. The first 128 rotations form a subset of 256. The final three rows pool intensities for the original four runs, the four new ones and all eight. All rows use 21 radii.')}</p>
   ${dots(tr('Поляризация при 256 поворотах на серию, %','Polarisation with 256 rotations per run, %'),rows,rows.map(run),[['V','V'],['R','R']],.5)}
   ${scrollHint}${table(tr('Серии и их объединения, %','Individual and pooled runs, %'),['№',tr('Серия','Run'),'V 128','V 256','R 128','R 256'],
    rows.map((r,i)=>[String(i+1),run(r),...values(r,'V128','V','R128','R')]))}
   <p>${tr('Стандартное отклонение между восемью сериями, п. п.','Standard deviation across eight runs, percentage points')} · V ${num(+fine.sdV,5)}, R ${num(+fine.sdR,5)}.
   ${tr('Этот разброс характеризует численный расчёт. Наблюдательная ошибка приведена отдельно.','This spread measures numerical variation. Observational errors are given separately.')}</p>${observed}`,
   rows,['series','steps','spectrum','singles','stability'],paper+next('axis','Ось цепочки','Chain axis'))
 }
 if(study==='axis'){
  const sample=rowsFor('angles')
  const rows=sample.map(r=>diff(r,sample.at(-1)!))
  const method=(r:Row)=>r.method==='sobol'?tr('Соболь','Sobol'):tr('Ось','Axis')
  return report(tr('Как усреднить направления цепочки?','How should chain directions be averaged?'),`
   <p>${tr('Цепочка из четырёх сфер при повороте вокруг оси не меняется. Поэтому можно задать направления оси по угловой сетке и обойтись без случайного выбора. Все разности отсчитаны от последней строки.',
    'A chain of four spheres is invariant under rotation around its axis. An angular grid therefore suffices without random sampling. Differences are relative to the final row.')}</p>
   ${dots(unit,rows,rows.map(r=>r.radii+' × '+r.directions),labels,.01)}
   ${scrollHint}${table(tr('Радиусы и направления оси','Radii and axis directions'),['№',tr('Метод','Method'),tr('Радиусы','Radii'),tr('Направления','Directions'),'V %','R %','ΔV','ΔR'],
    rows.map((r,i)=>[String(i+1),method(r),r.radii,r.directions,...values(r,'V','R','dV','dR')]))}
   <p>${tr('Строки 1 и 3 различаются способом усреднения. Строки 2, 3 и 6 меняют только шаг по радиусу. Последние три строки показывают, как меняется результат на 41 радиусе при увеличении числа направлений.',
    'Rows 1 and 3 change the averaging method. Rows 2, 3 and 6 vary only radius spacing. The last three rows show the effect of more directions at 41 radii.')}</p>${observed}`,
   rows,['angles','axis','axis_checks','refinement','stability','spectrum'],paper+next('fractions','Доли в V и R','Fractions in V and R'))
 }
 const rows=rowsFor(recent?'bounds':'allowed')
 const all=rows.at(-1)!
 const range=(r:Row,b:string)=>r[b+'lo']===''?tr('нет','none'):num(+r[b+'lo']*100,3)+'–'+num(+r[b+'hi']*100,3)
 const common=all.lo===''?tr('Общей доли нет.','No common fraction.'):
  tr('Общая доля','Common fraction')+' · '+range(all,'')+'%'
 const context=tetra?'<p>'+tr('Сначала объединяем восемь серий поворотов на 21 радиусе. Затем используем квадратуру. В строках 4–6 на 41 радиусе отдельно меняем степень, число поворотов и число длин волн. График показывает последнюю строку с шагом 2,5 нм.',
  'First we pool eight rotation runs on 21 radii, then switch to quadrature. Rows 4–6 use 41 radii and separately vary the degree, spins and wavelengths. The graph shows the final row with 2.5 nm spacing.')+'</p>':recent?'<p>'+tr('В первых двух строках девять радиусов и четыре серии при разном числе длин волн. Далее используем 65 длин волн и 21 радиус. Для цепочки отдельно проверяем 21 и 41 радиус при 1600 направлениях оси.',
  'The first two rows use nine radii and four runs with different wavelength counts. We then use 65 wavelengths and 21 radii. For chains we also test 21 and 41 radii with 1,600 axis directions.')+'</p>':''
 const lines=['v','r'].map(b=>({label:b.toUpperCase(),points:Array.from({length:101},(_,i):Point=>{
  const mix=(k:string)=>i*+all[b+k]+(100-i)*+all[b+k.toUpperCase()]
  const s=mix('s'),p=mix('p')
  return [i,100*(s-p)/(s+p)]
 })}))
 const vals=lines.flatMap(l=>l.points.map(p=>p[1]))
 const limits=[Math.floor(Math.min(...vals,-1.2)),0,Math.ceil(Math.max(...vals,1))]
 return report(tr('Есть ли общая доля для V и R?','Can one fraction fit both V and R?'),`
  ${observed}${context}<p><strong>${recent?run(all):seed(all.seed)} · ${common}</strong> ${tr('Допустимая доля площади, %','Allowed area fraction, %')} · V ${range(all,'v')} · R ${range(all,'r')}</p>
  ${legend(['V','R'])}${plot(tr('Поляризация, %','Polarisation, %'),tr('Доля площади агрегатов, %','Aggregate area fraction, %'),[0,25,50,75,100],limits,lines)}
  ${scrollHint}${table(tr('Допустимая доля площади, %','Allowed area fraction, %'),['№',tr('Серия','Run'),'V','R','V ∩ R'],
    rows.map((r,i)=>[String(i+1),recent?run(r):seed(r.seed),range(r,'v'),range(r,'r'),range(r,'')]))}
  <p>${tr('Границы получены решением неравенств для интенсивностей. Совпадение требует одной и той же доли в обеих полосах. Это проверка при заданных составе, форме и распределении размеров. Доля площади не равна доле массы.',
   'Bounds come from intensity inequalities. Both bands must admit the same fraction for the selected composition, shape and size law. Area fraction differs from mass fraction.')}</p>`,
  rows,tetra?['bounds','rotations','steps','angles','stability']:recent?['bounds','singles','stability','series','angles']:['allowed','replicas','models','intensity'],
  paper+(tetra?next('lebedev','Угловая сетка','Angular grid'):recent?next('fors2','Отклик FORS2','FORS2 response'):next('radii','Радиусы пыли','Dust radii')))
}
