'use strict';
const $ = id => document.getElementById(id), canvas = $('space'), ctx = canvas.getContext('2d');
const tau=2*Math.PI, rad=tau/360;
const palette=['#83edce','#f2ad73','#cbadff'];
const planets={199:'Меркурий',299:'Венера',earth:'Земля',499:'Марс',599:'Юпитер',699:'Сатурн',799:'Уран',899:'Нептун'};
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const norm=p=>Math.hypot(...p);
const date=jd=>new Date((jd-2440587.5)*86400000).toISOString().slice(0,10);
const selected=()=>paths[$('visitor').selectedIndex];
const sky=p=>[(Math.atan2(p[1],p[0])/rad+360)%360,Math.asin(p[2]/norm(p))/rad];
function minimum(geo) {
  const body=selected();
  const d=body.iso.map((p,i)=>norm(geo?sub(p,body.earth[i]):p));
  return d.indexOf(Math.min(...d));
}
// A separate readout at the reception epoch. The displayed sky map stays geometric.
function apparent(body,i){
  const lat=+$('latitude').value, lon=+$('longitude').value;
  if(i===0||Math.abs(lat)>90||Math.abs(lon)>180)return '—';
  const phi=lat*rad, lambda=(280.46061837+360.98564736629*(body.jd+i-69.184/86400-2451545)+lon)*rad;
  const e=23.4392911*rad, tilt=([x,y,z])=>[x,y*Math.cos(e)+z*Math.sin(e),z*Math.cos(e)-y*Math.sin(e)];
  const R=6378.137/149597870.7, xy=R*Math.cos(phi);
  const site=[xy*Math.cos(lambda),xy*Math.sin(lambda),R*Math.sin(phi)];
  const vel=tilt([-site[1]*tau*1.0027379,site[0]*tau*1.0027379,0]);
  const obs=body.earth[i].map((v,j)=>v+tilt(site)[j]);
  const before=body.earth[i-1],after=body.earth[Math.min(i+1,360)];
  const u=after.map((x,j)=>((x-before[j])/(i===360?1:2)+vel[j])/173.1446327);
  let dt=0,d;
  for(let k=0;k<4;k++){
    d=sub(body.iso[i].map((x,j)=>x*(1-dt)+body.iso[i-1][j]*dt),obs);
    dt=norm(d)/173.1446327;
  }
  const n=d.map(x=>x/norm(d)), proj=n.reduce((s,x,j)=>s+x*u[j],0);
  const [l,b]=sky(n.map((x,j)=>x+u[j]-x*proj));
  return 'λ ≈ '+l.toFixed(3)+'° · β ≈ '+b.toFixed(3)+'° · Δt ≈ '+(dt*86400).toFixed(0)+' s';
}
function draw() {
  const i=+$('time').value, body=selected(), camera=$('camera').selectedIndex;
  const n=$('visitor').selectedIndex, earth=body.earth[i], target=body.iso[i];
  $('topo').textContent=apparent(body,i);
  $('exact').textContent=events1I.slice(2*n,2*n+2).map(r=>r.centre+' · '+r.tdb+' TDB · '+r.au+' au').join(' / ');
  const a=$('yaw').value*rad, b=$('pitch').value*rad, zoom=Math.exp(+$('zoom').value);
  const origin=camera===1?target:[0,0,0];
  const w=canvas.width, h=canvas.height, size=Math.min(w,h);
  const [lon,lat]=sky(sub(target,earth));
  ctx.clearRect(0,0,w,h);
  ctx.font='20px system-ui';
  const project=(p,observer=earth)=>{
    if(camera===2) {
      const [l,t]=sky(sub(p,observer));
      return [w/2+(((l-lon+540)%360)-180)*w*zoom/360, h/2-(t-lat)*w*zoom/360];
    }
    const [x,y,z]=sub(p,origin), scale=zoom*size/5.8;
    return [w/2+scale*(x*Math.cos(a)-y*Math.sin(a)),
      h/2-scale*((y*Math.cos(a)+x*Math.sin(a))*Math.sin(b)+z*Math.cos(b))];
  };
  const line=(pts,color,width=1,dash=[])=>{
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dash);ctx.beginPath();
    pts.forEach(([x,y],j)=>{
      if(!j||(camera===2 && Math.abs(x-pts[j-1][0])>w*zoom/2)) ctx.moveTo(x,y);
      else ctx.lineTo(x,y);
    });ctx.stroke();ctx.setLineDash([]);
  };
  const labels=[];
  const dot=([x,y],r,c,label)=>{
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,tau);ctx.fill();
    if(x>=0 && x<w && y>=0 && y<h) labels.push({x,y,r,c,label});
  };
  if(camera!==2){
    for(const r of [0.5,1,2,5,10,20,30]){
      const ring=Array.from({length:161},(_,j)=>project([r*Math.cos(tau*j/160),r*Math.sin(tau*j/160),0]));
      line(ring,'#284053');if(r*zoom>.4){ctx.fillStyle='#809bb4';ctx.fillText(r,...ring[0]);}
    }
  }else{
    for(let i=-6;i<=6;i++){
      const d=i*w*zoom/12;
      line([[0,h/2+d],[w,h/2+d]],'#253c50');line([[w/2+d,0],[w/2+d,h]],'#253c50');
    }
  }
  for(const [key,label] of Object.entries(planets)){
    if(camera===2 && key==='earth') continue;
    const c=key==='earth'?'#6bb6ff':'#95a9ba';
    if(camera!==2) line(body[key].map(p=>project(p)),c+'75',1.4);
    dot(project(body[key][i]),key==='earth'?6:3,c,label);
  }
  dot(project([0,0,0]),9,'#ffd67d','Солнце');
  paths.forEach((set,k)=>{
    if(k!==n && (camera===2||!$('compare').checked))return;
    const track=set.iso.map((p,j)=>project(p,set.earth[j]));
    line(track,palette[k],k===n?3:2,k===n?[]:[7,7]);
    dot(track[i],k===n?7:5,palette[k],(k+1)+'I');
  });
  const boxes=[[0,0,230,42]];
  ctx.setLineDash([]);
  for(const {x,y,r,c,label} of labels.reverse()){
    const tw=ctx.measureText(label).width;
    const candidates=[[x+r+6,y-12],[x-tw-r-6,y-12],[x+8,y-39],[x+8,y+10],[x-tw-8,y+10],[x-tw-8,y-39],[x+8,y-64],[x+8,y+38]];
    for(const [u,v] of candidates){
      if(u<1||u+tw>w-1||v<0||v+25>h)continue;
      if(boxes.some(([l,t,z,b])=>u<z && u+tw>l && v<b && v+25>t))continue;
      if(labels.some(p=>p.x+p.r>u-3 && p.x-p.r<u+tw+3 && p.y+p.r>v && p.y-p.r<v+25))continue;
      boxes.push([u-5,v-3,u+tw+5,v+28]);
      ctx.strokeStyle=c+'90';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x,y);
      ctx.lineTo(u>x?u:u+tw,v+12);ctx.stroke();
      ctx.fillStyle='#06111de0';ctx.fillRect(u-2,v,tw+4,25);
      ctx.fillStyle=c;ctx.fillText(label,u,v+19);break;
    }
  }
  ctx.fillStyle='#b4cddd';ctx.fillText(camera===2?'λ →    β ↑    /    сетка 30°':'XY · эклиптика J2000',18,32);
  $('status').textContent=date(body.jd+i)+' TDB   ·   Δt '+(i-180)+' д   ·   Солнце '+norm(target).toFixed(3)+' а.е.   ·   Земля '+norm(sub(target,earth)).toFixed(3)+' а.е.   ·   λ '+lon.toFixed(2)+'°   β '+lat.toFixed(2)+'°';
  for(const id of ['yaw','pitch','compare']) $(id).disabled=camera===2;
}
let last=0,active=false,fraction=0,drag;
function tick(now){
  if(!active)return;
  fraction+=Math.min((now-last)/1000,.25)*Number($('speed').value);last=now;
  if(fraction>=1){
    $('time').value=(+$('time').value+Math.floor(fraction))%361;
    fraction%=1;draw();
  }
  requestAnimationFrame(tick);
}
$('play').onclick=()=>{active=!active;$('play').textContent=active?'Пауза':'Пуск';
  if(active){last=performance.now();requestAnimationFrame(tick);}
};
for(const input of document.querySelectorAll('input,select'))input.oninput=draw;
$('q').onclick=()=>{$('time').value=minimum(false);draw();};
$('near').onclick=()=>{$('time').value=minimum(true);draw();};
$('found').onclick=()=>{
  const epoch=['2017-10-19','2019-08-30','2025-07-01'][$('visitor').selectedIndex];
  $('time').value=Math.round(Date.parse(epoch)/86400000+2440587.5-selected().jd);draw();
};
$('reset').onclick=()=>{$('zoom').value=0;$('yaw').value=20;$('pitch').value=34;$('camera').selectedIndex=0;draw();};
canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY,+$('yaw').value,+$('pitch').value];canvas.setPointerCapture(e.pointerId);};
canvas.onpointermove=e=>{
  if(drag && $('camera').selectedIndex!==2){
    $('yaw').value=drag[2]+(e.clientX-drag[0])*.5;
    $('pitch').value=drag[3]+(e.clientY-drag[1])*.5;draw();
  }
};
canvas.onpointerup=canvas.onpointercancel=()=>drag=null;
draw();
