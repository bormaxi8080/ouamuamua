'use strict';
const $=id=>document.getElementById(id), val=id=>Number($(id).value);
const tau=Math.PI*2, angle=id=>val(id)*tau/360;
const body=$('body').getContext('2d'), chart=$('light').getContext('2d');
const bands=[...new Set(photometry.map(d=>d.instrument+' / '+d.filter))];
for(const band of bands)$('band').add(new Option(band,band));
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=([x,y,z],[a,b,c])=>x*a+y*b+z*c;
const cross=([x,y,z],[a,b,c])=>[y*c-z*b,z*a-x*c,x*b-y*a];
const rz=([x,y,z],a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z];
const ry=([x,y,z],a)=>[x*Math.cos(a)+z*Math.sin(a),y,z*Math.cos(a)-x*Math.sin(a)];
let faces=[], centers=[], index, reference, scale, ratio, observations, curve;
function mesh(){
  index=$('shape').selectedIndex;
  const [a,b,c]=[[.22,.22,1],[1,1,.16],[.67,.51,.93],[.28,.28,.28],[1,1,.008]][index];
  ratio=index===3?1.8:((a*a+b*b)/2+c*c)/(a*a+b*b);
  centers=index===3?[[0,0,0],[.53,0,.2],[-.5,.23,.16],[.14,-.48,-.38],[-.13,.16,-.6],[-.06,-.28,.55]]:[[0,0,0]];
  faces=[];
  for(const center of centers){
    const N=index===3?7:16;
    function point(i,j){
      const u=i*Math.PI/N,v=j*Math.PI/N;
      const k=index===2?1+.13*Math.sin(3*v+u)*Math.sin(u)+.07*Math.cos(5*u):1;
      const p=[a*Math.sin(u)*Math.cos(v),b*Math.sin(u)*Math.sin(v),c*Math.cos(u)];
      return p.map((x,n)=>center[n]+k*x);
    }
    function tri(p,q,r){
      const normal=cross(sub(q,p),sub(r,p)), area=Math.hypot(...normal)/2;
      if(area<1e-9)return;
      faces.push({pts:[p,q,r],normal:normal.map(x=>x/(2*area)),area,center,
        mid:p.map((x,i)=>(x+q[i]+r[i])/3)});
    }
    for(let i=0;i<N;i++)for(let j=0;j<2*N;j++){
      const p=point(i,j),q=point(i+1,j),r=point(i+1,j+1),s=point(i,j+1);
      tri(p,q,r);tri(p,r,s);
    }
  }
}
// Body rates in rad/h. A unit quaternion rotates body vectors into the inertial frame.
let attitudes=[];
function integrateSpin(){
  const [a,b,c]=[[.22,.22,1],[1,1,.16],[.67,.51,.93],[.65,.6,.7],[1,1,.008]][index];
  const inertia=[b*b+c*c,a*a+c*c,a*a+b*b];
  const omega=tau/Math.max(1,Math.min(val('period'),80)), beta=angle('tilt');
  const torque=val('torque')*.0001;
  function rhs([x,y,z,w,i,j,k]){
    const [A,B,C]=inertia;
    return [((B-C)*y*z+torque)/A,(C-A)*z*x/B,(A-B)*x*y/C,
      -(i*x+j*y+k*z)/2,(w*x+j*z-k*y)/2,(w*y+k*x-i*z)/2,(w*z+i*y-j*x)/2];
  }
  let q=[omega*Math.sin(beta),0,omega*Math.cos(beta),1,0,0,0];
  const step=1/240;
  const advance=(deriv,f)=>q.map((x,j)=>x+deriv[j]*step*f);
  attitudes=[];
  for(let ii=0;ii<=720*4;ii++){
    if(ii%4===0)attitudes.push(q.slice(3));
    const k1=rhs(q),k2=rhs(advance(k1,.5)),k3=rhs(advance(k2,.5)),k4=rhs(advance(k3,1));
    q=advance(k1.map((v,j)=>(v+2*k2[j]+2*k3[j]+k4[j])/6),1);
    const len=Math.hypot(...q.slice(3));
    for(let j=3;j<7;j++)q[j]/=len;
  }
}
function rotateQuaternion([s,...u],v){
  const a=cross(u,v),b=cross(u,a);
  return v.map((x,i)=>x+2*(s*a[i]+b[i]));
}
function flux(minutes,display=false){
  const beta=angle('tilt'), incl=angle('aspect');
  const phi=minutes*tau/(60*Math.max(1,Math.min(val('period'),80)));
  const psi=phi*(ratio-1)*Math.cos(beta);
  const advanced=$('advanced').checked, gloss=val('shine')/100;
  const start=angle('start');
  const q=attitudes[Math.round(minutes)];
  const transform=advanced?p=>ry(rz(rotateQuaternion(q,p),start),incl):
    p=>ry(rz(ry(rz(p,psi),beta),phi+start),incl);
  const sun=[Math.sin(angle('phase')),0,Math.cos(angle('phase'))];
  const stars=centers.map(transform);
  let sum=0;
  const visible=[];
  for(const face of faces){
    const n=transform(face.normal);
    if(n[2]<=0)continue;
    let light=Math.max(0,dot(n,sun));
    const mid=transform(face.mid);
    if(index===3){
      // Test ray intersections against each of the other spherical grains.
      function blocked(d){
        return stars.some((star,i)=>{
          if(centers[i]===face.center)return false;
          const v=sub(star,mid), h=dot(v,d);
          return h>0 && dot(v,v)-h*h<.28*.28;
        });
      }
      if(blocked([0,0,1]))continue;
      if(blocked(sun))light=0;
    }
    if(light>0 && gloss){
      const reflect=Math.max(0,2*light*n[2]-sun[2]);
      light*=1-gloss+gloss*17*reflect**32;
    }
    sum+=light*n[2]*face.area;
    if(display)visible.push({depth:mid[2],light,pts:face.pts.map(transform)});
  }
  if(display){
    body.clearRect(0,0,900,360);
    for(const f of visible.sort((a,b)=>a.depth-b.depth)){
      body.beginPath();
      for(const [x,y] of f.pts)body.lineTo(450+156*x,180-156*y);
      body.closePath();
      body.fillStyle=body.strokeStyle='hsl(189,28%,'+(12+Math.min(1,f.light)*68)+'%)';
      body.fill();body.stroke();
    }
    body.fillStyle='#ffcd85';body.font='21px system-ui';body.fillText('☀  '+val('phase')+'°',756,45);
    body.fillStyle='#b9dbe6';body.fillText($('shape').selectedOptions[0].text,20,45);
  }
  return sum;
}
function reset(){
  mesh();
  if($('advanced').checked)integrateSpin();
  $('torque').disabled=!$('advanced').checked;
  reference=flux(0);
  if(reference<1e-8){
    curve=[]; observations=[];
    draw();
    return;
  }
  const sample=photometry.filter(r=>r.instrument+' / '+r.filter===$('band').value);
  observations=sample.map(r=>{
    const f=10**(.4*(sample[0].mag-r.mag));
    return [1440*(r.mjd-sample[0].mjd),f,.4*Math.log(10)*f*r.sigma_mag];
  });
  curve=Array.from({length:241},(_,i)=>flux(i*3)/reference);
  scale=250/Math.max(1.1,...curve,...observations.map(p=>p[1]+p[2]));
  draw();
}
function draw(){
  const t=val('clock'), raw=flux(t,true);
  if(reference<1e-8){
    chart.clearRect(0,0,1000,340);
    $('read').textContent='Нулевой начальный поток. Измените фазу или наклон для нормировки.';
    return;
  }
  const f=raw/reference;
  $('read').textContent='t = '+t+' мин · поток '+f.toFixed(3)+' · '+observations.length+' изм. · наклон '+val('tilt')+'° · вид '+val('aspect')+'°';
  const x=t=>75+1.23*t,y=f=>286-scale*f;
  chart.clearRect(0,0,1000,340);
  chart.font='18px system-ui';chart.fillStyle='#b5cddb';
  function line(a,b,c,d,color){
    chart.strokeStyle=color;chart.beginPath();chart.moveTo(a,b);chart.lineTo(c,d);chart.stroke();
  }
  for(let i=0;i<=4;i++){
    line(75,286-i*62.5,961,286-i*62.5,'#274456');
    chart.fillText((i*62.5/scale).toFixed(1),10,292-i*62.5);
  }
  for(let h=0;h<=12;h+=2)chart.fillText(h+' ч',x(h*60)-10,317);
  chart.lineWidth=2.5;
  curve.slice(1).forEach((v,i)=>line(x(i*3),y(curve[i]),x((i+1)*3),y(v),'#83edce'));
  line(x(t),18,x(t),286,'#fa8383');
  for(const [u,v,e] of observations){
    line(x(u),y(v-e),x(u),y(v+e),'#ffca79');
    chart.fillStyle='#ffca79';chart.beginPath();chart.arc(x(u),y(v),5,0,tau);chart.fill();
  }
}
let timer;
$('go').onclick=()=>{
  if(timer){clearInterval(timer);timer=null;$('go').textContent='Пуск';}
  else{timer=setInterval(()=>{$('clock').value=(val('clock')+2)%721;draw();},40);$('go').textContent='Пауза';}
};
$('light').onclick=e=>{$('clock').value=((e.offsetX/$('light').clientWidth)*1000-75)/1.23;draw();};
for(const input of document.querySelectorAll('input,select'))input.onchange=reset;
$('clock').oninput=draw;
reset();
