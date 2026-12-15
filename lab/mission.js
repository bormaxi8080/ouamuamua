const $=id=>document.getElementById(id), ctx=$('chart').getContext('2d');
for(const [start] of transfers)$('start').add(new Option(start,start));
$('start').selectedIndex=4;
const solarRadius=695700/149597870.7;
function show(){
  const branch=1+$('arc').selectedIndex, i=+$('years').value-5;
  const [start,samples]=transfers[$('start').selectedIndex];
  const [v,u,r,d]=samples[i][branch],end=samples[i][0];
  const years=(Date.parse(end)-Date.parse(start))/31557600000;
  $('metrics').textContent=start+' → '+end+' · '+years.toFixed(2)+' г. · '+d.toFixed(1)+' а.е. · v∞ '+
    v.toFixed(2)+' км/с · встреча '+u.toFixed(2)+' км/с · C₃ '+(v*v).toFixed(0)+' км²/с²';
  $('notice').textContent='Минимум до центра Солнца '+r.toFixed(4)+' а.е. '+(r<=solarRadius?
    'Пересечение Солнца. Траектория физически невозможна.':r<.1?
    'Очень близкий проход. Тепловая нагрузка не оценена.':'Техническая реализуемость не проверена.');
  $('notice').style.color=r<=solarRadius?'#ff8b80':'';
  const scale=10*Math.ceil(Math.max(...samples.flatMap(a=>a[branch].slice(0,2)))/10);
  const x=k=>75+23*k, y=value=>365-value/scale*330;
  ctx.clearRect(0,0,1040,420);ctx.font='18px system-ui';ctx.lineWidth=2;
  for(let k=0;k<=4;k++){
    ctx.fillStyle='#adc2d7';ctx.fillText((scale*k/4).toFixed(1),8,y(scale*k/4)+5);
    ctx.fillStyle='#284556';ctx.fillRect(75,y(scale*k/4),920,1);
  }
  for(let k=0;k<samples.length;k++){
    if(k%5===0){ctx.fillStyle='#adc2d7';ctx.fillText(k+5,x(k)-7,400);}
    if(samples[k][branch][2]<=solarRadius){ctx.fillStyle='#fa645a';ctx.fillRect(x(k)-6,370,12,6);}
  }
  for(const k of [0,1]){
    ctx.strokeStyle=k?'#ffc47c':'#72ddca';ctx.beginPath();
    samples.forEach((a,j)=>ctx.lineTo(x(j),y(a[branch][k])));ctx.stroke();
  }
  ctx.fillStyle='#fff';ctx.fillRect(x(i),27,1.5,335);
}
$('best').onclick=()=>{
  let min=Infinity;
  transfers.forEach(([,data],i)=>data.forEach((sample,j)=>{
    for(const k of [1,2])if(sample[k][2]>solarRadius && sample[k][0]<min){
      min=sample[k][0];$('start').selectedIndex=i;$('arc').selectedIndex=k-1;$('years').value=j+5;
    }
  }));
  show();
};
$('chart').onclick=e=>{$('years').value=5+Math.round((1040*e.offsetX/$('chart').clientWidth-75)/23);show();};
for(const input of document.querySelectorAll('input,select'))input.oninput=show;
show();

for(const [i,r] of assists.entries())$('assist').add(new Option((i+1)+' · '+r[0]+' → '+r[1]+' → '+r[2],i))
function jupiter(){
  const r=assists[$('assist').selectedIndex], ve=+$('exhaust').value, d=+$('zone').value;
  if(!(ve>=1&&ve<=100&&d>=1&&d<=1e8)){$('jovian').textContent='—';return;}
  $('jovian').textContent='v∞ '+r[5]+' km/s · rₚ '+r[6]+' R♃ · Δv '+r[7]+' km/s · m₂/m₁ '+
    Math.exp(-r[7]/ve).toFixed(3)+' · 1I '+r[8]+' km/s · 2R/v '+(2*d/r[8]).toFixed(1)+' s · T ≈ '+Math.round(278/Math.sqrt(r[9]))+' K';
}
for(const key of ['assist','exhaust','zone'])$(key).oninput=jupiter;
jupiter();
