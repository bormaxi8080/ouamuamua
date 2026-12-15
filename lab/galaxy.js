const $=id=>document.getElementById(id), ctx=$('sky').getContext('2d');
for(const r of galaxy.stars)$('star').add(new Option(r.name||'DR2 '+r.source_id,r.source_id));
$('star').value='2525688198820543360';
function current(){return galaxy.stars[$('star').selectedIndex];}
function draw(){
  const r=current(), i=+$('epoch').value;
  const axes=[[0,1],[0,2],[1,2]][$('plane').selectedIndex];
  const keys=['Sun',r.source_id,'1I'], cols=['#a9bcd3','#ffbf77','#66e9d3'];
  const origin=galaxy.tracks['1I'];
  const series=keys.map(k=>galaxy.tracks[k].map((p,j)=>axes.map(a=>p[a]-origin[$('fixed').checked?j:0][a])));
  const cloud=series.flat();
  const ext=[0,1].map(a=>[Math.min(...cloud.map(p=>p[a])),Math.max(...cloud.map(p=>p[a]))]);
  const scale=Math.min(...ext.map(([lo,hi],n)=>(n?400:870)/Math.max(.1,hi-lo)));
  ctx.clearRect(0,0,1000,540);ctx.font='19px system-ui';
  for(let n=0;n<3;n++){
    const line=series[n].map(p=>p.map((v,k)=>(v-(ext[k][0]+ext[k][1])/2)*scale*(k?-1:1)+(k?260:500)));
    ctx.beginPath();ctx.strokeStyle=ctx.fillStyle=cols[n];ctx.lineWidth=2.4;
    for(const p of line)ctx.lineTo(...p);
    ctx.stroke();ctx.beginPath();ctx.arc(...line[i],n===2?6:9,0,2*Math.PI);ctx.fill();
    ctx.fillText(['Солнце',r.name||r.source_id,'1I'][n],[36,275,900][n],34);
  }
  ctx.fillStyle='#abc2d2';ctx.fillRect(36,495,100,2);
  ctx.fillText((100/scale).toPrecision(3)+' пк',36,522);
  const d=Math.hypot(...galaxy.tracks[r.source_id][i].map((x,j)=>x-origin[i][j]));
  $('time').textContent=(i/20).toFixed(2)+' млн лет назад · расстояние '+d.toFixed(3)+' пк';
  const f=k=>(+r[k]).toFixed(2);
  const revised = revision[r.source_id];
  $('revision').textContent = revised ? 'DR3 · '+revised.dr3+' · p50 '+revised.p50_pc+' pc · log '+revised.alternate_pc+' pc · RUWE '+revised.ruwe : 'DR3 · —';
  $('quantiles').textContent='Gaia DR2 '+r.source_id+' · медиана минимума '+f('distance_pc_p50')+
    ' пк (5–95%: '+f('distance_pc_p05')+'–'+f('distance_pc_p95')+') · '+f('lookback_myr_p50')+
    ' млн лет назад · '+f('speed_kms_p50')+' км/с. Альтернативная модель даёт '+f('log_p50_pc')+' пк.';
}
function jump(){$('epoch').value=Math.round(20*current().lookback_myr_nominal);draw();}
$('star').onchange=$('jump').onclick=jump;
$('fixed').onchange=$('plane').onchange=$('epoch').oninput=draw;
jump();
