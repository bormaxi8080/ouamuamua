import type {UI} from './dust-bands'
type Row=Record<string,string>
type Translate=UI['tr']
type Point=[number,number]

export function forsChoices(tr:Translate,select:(id:string,label:string,pairs:string[][])=>string){
 const band=select('band',tr('Полоса','Band'),[['V','V · v_HIGH'],['R','R · R_SPECIAL']])
 const exposure=select('i',tr('Экспозиция','Exposure'),Array.from({length:8},(_,i)=>[String(i+1),String(i+1)]))
 const star=select('star',tr('Стандарт','Standard'),[['WD','WD 1620-391'],['Vela','Vela1 95']])
 const sky=select('sky',tr('Область фона','Sky region'),[
  ['left',tr('Слева','Left')],['right',tr('Справа','Right')],['both',tr('Обе стороны','Both sides')],
  ['near',tr('Ближние области','Inner regions')],['quiet',tr('11 тихих окон','11 quiet boxes')]])
 const method=select('method',tr('Метод','Method'),[
  ['wd',tr('Поправка WD','WD correction')],['vela',tr('Поправка Vela','Vela correction')],
  ['raw',tr('Без поправки','No correction')],['ratio',tr('Двойное отношение','Double ratio')]])
 const radius=select('radius',tr('Радиус в пикселях','Radius in pixels'),[8,4,6,...Array.from({length:14},(_,i)=>10+2*i)].map(x=>[String(x),String(x)]))
 return {strips:band+exposure,throughput:band+star,aperture:band+sky+method,skyboxes:band+radius}
}

function maps(samples:Row[],position:Row,{tr,num}:UI){
 const palette=['#101b30','#183455','#1d5075','#226e84','#328c8d','#56a88b','#95c47d','#d6d574','#ffeb96','#fff8d8']
 const low=Math.min(+position.oleft,+position.eleft)
 const peak=Math.max(...samples.flatMap(r=>Array.from({length:41},(_,i)=>+r['c'+i])))
 const range=Math.min(peak-low,position.band==='V'?6000:12500)
 const figures=['o','e'].map(beam=>{
  const paths=palette.map(()=>'')
  for(const r of samples.filter(r=>r.beam===beam)){
   for(let i=0;i<41;i++){
    const level=Math.sqrt(Math.max(0,(+r['c'+i]-low)/range))
    paths[Math.min(palette.length-1,Math.floor(level*palette.length))]+='M'+i+' '+(20-+r.y)+'h1v1h-1Z'
   }
  }
  const x=20.5+(+position[beam+'x']-1023.5)/2
  const y=20.5-(+position[beam+'y']-(beam==='o'?167.5:76.5))/2
  const title=beam==='o'?tr('Верхний луч o','Upper beam o'):tr('Нижний луч e','Lower beam e')
  const alt=title+' · '+tr('Фотоцентр в пикселях','Photocentre in pixels')+' · x '+num(+position[beam+'x'],2)+' · y '+num(+position[beam+'y'],2)
  return `<figure><figcaption>${title}</figcaption><svg role="img" aria-label="${alt}" viewBox="0 0 41 41">
   <g shape-rendering="crispEdges">${paths.map((d,i)=>d?'<path d="'+d+'" fill="'+palette[i]+'"/>':'').join('')}</g>
   <circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#000" stroke-width=".55"/>
   <circle cx="${x}" cy="${y}" r="4" fill="none" stroke="#fff" stroke-width=".24"/></svg></figure>`
 }).join('')
 return '<div class="fors-pair">'+figures+'</div><p>'+tr('Общая шкала яркости, ADU на пиксель','Shared intensity scale, ADU per pixel')+
  ' · '+num(low,0)+' – '+num(low+range,0)+'. '+tr('Светлее означает ярче. Круг показывает радиус 8 пикселей. Каждая ячейка объединяет 2 × 2 пикселя.',
  'Lighter cells are brighter. The circle has an eight-pixel radius. Each cell averages 2 × 2 pixels.')+'</p>'
}

export function forsStudy(study:string,options:Row,ui:UI){
 const {tr,num,table,plot,legend,report}=ui
 const data=collection.comparison
 const selected=(name:string)=>data['f22_'+name].filter(r=>Object.entries(options).every(([k,v])=>r[k]===v))
 const next=(id:string,ru:string,en:string)=>'<a href="#compare/validation/'+id+'">'+tr(ru,en)+' →</a>'
 const paper='<a href="https://www.nature.com/articles/s41467-021-22000-x#Tab1">Bagnulo et al. ↗</a>'
 const radius=tr('Радиус, пиксели','Radius, pixels')
 const geometry=data.f22_geometry.find(r=>r.band===options.band)!
 const observation=tr('Публикация, 20 марта 2020','Published, 20 March 2020')+' · Pᵣ '+num(+geometry.observed)+' ± '+num(+geometry.error)+'%.'
 const hint='<p class="dust-scroll">'+tr('Прокрутите таблицу вправо, чтобы увидеть все столбцы.','Scroll the table to the right to see all columns.')+'</p>'
 const numbers=(r:Row,...keys:string[])=>keys.map(k=>r[k]===''?'—':num(+r[k],4))
 if(study==='strips'){
  const rows=selected('positions'),r=rows[0]
  const labels=[tr('Верхний','Upper'),tr('Нижний','Lower')]
  return report(tr('Где находится комета на матрице?','Where is the comet on the detector?'),`
   <p>CHIP1 · Thor · ${r.utc.slice(11,19)} UTC · ${tr('Пластинка','Retarder')} ${num(+r.angle)}°. ${tr('Расстояние по вертикали','Vertical separation')} <strong>${num(+r.separation,2)} px</strong>.</p>
   ${maps(selected('maps'),r,ui)}
   ${hint}${table(tr('Центры FITS и фон в ADU','FITS centres and sky in ADU'),[tr('Луч','Beam'),'x','y',tr('Слева','Left'),tr('Справа','Right')],
     ['o','e'].map((k,i)=>[k, ...numbers(r,k+'x',k+'y',k+'left',k+'right')]))}
   <p>${labels[0]} · o. ${labels[1]} · e. ${tr('Переключайте экспозиции. Соседние звёзды движутся относительно кометы. Координаты начинаются с единицы и растут вправо и вверх. Снимки показаны после вычитания смещения, до вычитания фона.',
    'Switch exposures to see field stars move relative to the comet. Coordinates start at one and increase rightwards and upwards. These are bias-subtracted images before sky subtraction.')}</p>`,
   rows,['positions','maps','centres','frames','sky','bias','bias_stats','night','manifest'],
   '<a href="https://dataportal.eso.org/dataPortal/file/'+r.file+'">ESO FITS.Z ↗</a>'+next('throughput','Стандарты','Standards'))
 }
 if(study==='throughput'){
  const rows=selected('standards')
  const ref=rows.find(r=>r.radius==='8')!
  const low=Math.min(0,...rows.map(r=>+r.excess)),high=Math.max(.1,...rows.map(r=>+r.excess))
  const a=Math.floor(low*10)/10,b=Math.ceil(high*10)/10
  return report(tr('Одинаков ли отклик двух лучей?','Do the two beams respond equally?'),`
   <p>${tr('При радиусе 8 пикселей отношение откликов','At an eight-pixel radius the beam ratio is')} <strong>${num(+ref.g,5)} ± ${num(+ref.err,5)}</strong>.
   ${tr('Единица означает равные отклики. Поворот пластинки на 45° меняет знак сигнала и позволяет выделить постоянную разницу лучей.',
    'One means equal responses. A 45° retarder rotation reverses the signal and isolates a constant imbalance.')}</p>
   ${plot(tr('Разница откликов, 100(g − 1), %','Beam imbalance, 100(g − 1), %'),radius,[6,8,10,12,14,16],[a,(a+b)/2,b],
     [{label:'g',points:rows.map((r):Point=>[+r.radius,+r.excess])}])}
   ${hint}${table(tr('Стандарт и размер апертуры','Standard and aperture size'),['px','g Q','g U','g','σ g','P %','θ °'],
     rows.map(r=>[r.radius,...numbers(r,'gq','gu','g','err','p','theta')]))}
   <p>${options.star==='WD'?tr('Для слабополяризованного стандарта угол не указан. Отношение для 8 пикселей используется в основном расчёте кометы.',
    'The angle is omitted for this low-polarisation star. Its eight-pixel ratio is used in the reference comet reduction.'):
    tr('В V в одном луче есть яркое пятно в 13,69 пикселя от центра. В R один пик достигает 61443 ADU. Угол показан в системе прибора.',
    'In V a bright patch lies 13.69 pixels from the centre of one beam. In R one peak reaches 61,443 ADU. Angles are in the instrument frame.')}</p>
   <p>${tr('Оценка включает свойства детектора и апертуры. Ошибка учитывает только статистику измерения.','The ratio includes detector and aperture effects. The error covers measurement statistics only.')}</p>`,
   rows,['standards','halo','centres','flux','geometry','frames'], '<a href="https://www.eso.org/sci/facilities/paranal/instruments/fors/inst/pola.html">ESO ↗</a>'+next('aperture','Апертура','Aperture'))
 }
 if(study==='aperture'){
  const rows=selected('growth')
  const ref=rows.find(r=>r.radius==='8')!
  const values=rows.flatMap(r=>[+r.pr,+r.nq])
  const limits=[Math.floor(Math.min(...values,+geometry.observed)*2)/2,0,Math.max(.5,Math.ceil(Math.max(...values)*2)/2)]
  const keys=['Pᵣ','NQ',tr('Статья','Paper')]
  return report(tr('Что меняет размер апертуры?','Does the aperture size matter?'),`
   <p>${observation} ${tr('Повторный расчёт при 8 пикселях','Replay at eight pixels')} · <strong>Pᵣ ${num(+ref.pr)}%</strong> · NQ ${num(+ref.nq)}%.</p>
   ${legend(keys)}${plot(tr('Поляризация и нулевая проверка, %','Polarisation and null check, %'),radius,[4,12,20,28,36],limits,
    ['pr','nq','observed'].map((k,i)=>({label:keys[i],points:rows.map((r):Point=>[+r.radius,+(r[k]??geometry[k])])})))}
   ${hint}${table(tr('Два цикла по четыре угла, %','Two cycles of four angles, %'),['px','Pᵣ','σ Pᵣ','Uᵣ','σ Uᵣ','NQ','NU','ΔPᵣ'],
    rows.map(r=>[r.radius,...numbers(r,'pr','sp','ur','su','nq','nu','delta')]))}
   <p>${tr('NQ и NU — полуразности двух циклов. Они должны быть близки к нулю. Большое отклонение предупреждает о систематической ошибке. ΔPᵣ дано относительно статьи. Формальные ошибки не включают выбор фона. В статье выбрано плато кривой, здесь показаны все радиусы.',
    'NQ and NU are half-differences between cycles. A large departure from zero warns of systematics. ΔPᵣ is relative to the paper. Formal errors omit sky selection. The authors chose a plateau. All radii are shown here.')}</p>`,
   rows,['growth','controls','geometry','pointing','signal','flux','sky','quiet'],paper+next('skyboxes','Проверка фона','Sky check'))
 }
 const rows=selected('scan')
 const quiet=rows.filter(r=>r.quiet==='1'&&r.valid==='1')
 const valid=rows.filter(r=>r.valid==='1')
 const vals=quiet.map(r=>+r.pr).sort((a,b)=>a-b)
 const lo=Math.floor(Math.min(...vals,+geometry.observed)*2)/2,hi=Math.max(.5,Math.ceil(Math.max(...vals)*2)/2)
 const names=[tr('Окна','Boxes'),tr('Статья','Paper')]
 const points=quiet.map((r):Point=>[+r.box,+r.pr])
 return report(tr('Насколько важен выбор фона?','How much does sky selection matter?'),`
  <p>${observation} ${tr('Положительный поток в обоих лучах при всех углах','Positive flux in both beams at every angle')} · ${valid.length} / 54.</p>
  <p>${tr('Диапазон Pᵣ для 11 окон с наименьшим разбросом','Pᵣ range for the 11 lowest-scatter boxes')} · <strong>${num(vals[0])}% … ${num(vals.at(-1)!)}%</strong>.</p>
  <div class="phys-key"><strong style="color:var(--mint)">● ${names[0]}</strong><strong style="color:var(--gold)">┅┅ ${names[1]}</strong></div>${plot(tr('Pᵣ для каждого тихого окна, %','Pᵣ by quiet box, %'),tr('Номер окна','Box number'),[1,14,27,40,54],[lo,0,hi],
    [{label:names[0],points,scatter:true},{label:names[1],points:[[1,+geometry.observed],[54,+geometry.observed]]}])}
  <p>${tr('Ранг 1 означает наименьший разброс. Для каждого окна размером 17 × 17 пикселей сравниваем разброс по всем 16 изображениям полосы и берём наибольший. В таблице прочерк означает неположительный поток хотя бы в одном луче. Смещения указаны в пикселях.',
   'Rank 1 means the smallest scatter. For each 17 × 17 pixel box we take the largest robust scatter across all 16 images in the band. A dash flags nonpositive flux in at least one beam. Offsets are in pixels.')}</p>
  ${hint}${table(tr('Все положения фона','All sky positions'),['№','Δx','Δy',tr('Ранг','Rank'),'ADU','Pᵣ %','Uᵣ %','NQ %','NU %'],
   rows.map(r=>[r.box,r.dx,r.dy,r.rank,...numbers(r,'score','pr','ur','nq','nu')]))}
  <p>${tr('Каждая точка использует одно окно. В режиме «11 тихих окон» сначала берётся медиана фонов, затем вычисляется поляризация. Эти две процедуры могут дать разные ответы.',
   'Each point uses one box. The 11 quiet boxes option takes the median sky first and then calculates polarisation. The two procedures can differ.')}</p>`,
  rows,['scan','windows','quiet','controls','growth'],paper+next('strips','Изображения','Images'))
}
