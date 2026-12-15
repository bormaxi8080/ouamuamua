"use strict";
const $ = id => document.getElementById(id);
const series = archive.series;
let english = false;
let limit = 8;
const toggleText = Array.from(document.querySelectorAll('[data-en]'));
for (const el of toggleText) el.dataset.ru = el.textContent;
for (const el of document.querySelectorAll('[data-file]')) {
  if (location.protocol !== 'file:') el.href = 'https://github.com/bormaxi8080/ouamuamua/blob/main/' + el.dataset.file;
}
$('version').textContent = 'v' + archive.version;
$('epoch').max = series.length - 1;
$('epoch').value = 316;

function node(tag, content) {
  const el = document.createElement(tag);
  el.textContent = content;
  return el;
}
function element(tag, attributes, content) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k,v] of Object.entries(attributes)) el.setAttribute(k, v);
  if (content !== undefined) el.textContent = content;
  $('plot').append(el);
  return el;
}
let cursor, markers, x;
const y = d => 215 - d * 65;
function chart() {
  const svg = $('plot');
  svg.replaceChildren();
  const width = svg.clientWidth || 500;
  x = i => 30 + (width - 54) * i / (series.length - 1);
  for (let i=0; i<=3; i++) {
    element('line',{x1:30,x2:width-24,y1:y(i),y2:y(i),stroke:'#334d61'});
    element('text',{x:7,y:y(i)+4,fill:'#bfced9','font-size':13},i);
  }
  const ticks = width < 490 ? [0,244,488,616] : [0,124,244,368,488,616];
  for (const i of ticks) {
    const label = archive.times[i].slice(5,10).split('-').reverse().join('.');
    element('text',{x:x(i),y:240,'text-anchor':'middle',fill:'#bfced9','font-size':12},label);
  }
  const colors = ['#7ee6cf','#ffbb7d'];
  colors.forEach((stroke,n) => {
    const points = series.map((row,i)=>x(i).toFixed(2)+','+y(row[n]).toFixed(2)).join(' ');
    element('polyline',{points,stroke,fill:'none','stroke-width':2.5,'stroke-dasharray':n?'8 5':'none'});
  });
  cursor = element('line',{y1:12,y2:215,stroke:'#fafcff','stroke-dasharray':'2 3'});
  markers = colors.map(fill=>element('circle',{r:5,fill,stroke:'#09131e','stroke-width':1.5}));
  update();
}
function update() {
  const i = Number($('epoch').value);
  const row = series[i];
  const timestamp = archive.times[i].replace('T',' ') + ' TDB';
  $('date').textContent = timestamp;
  $('epoch').setAttribute('aria-valuetext',timestamp);
  const format = (v,n) => v.toLocaleString(english?'en-GB':'ru-RU',{minimumFractionDigits:n,maximumFractionDigits:n});
  $('km').textContent = format(row[2],2);
  $('au').textContent = format(row[0],3);
  $('sun').textContent = format(row[1],3);
  cursor.setAttribute('x1',x(i));
  cursor.setAttribute('x2',x(i));
  markers.forEach((el,n)=>{ el.setAttribute('cx',x(i)); el.setAttribute('cy',y(row[n])); });
  for (const button of document.querySelectorAll('[data-index]')) {
    button.setAttribute('aria-pressed',String(i === Number(button.dataset.index)));
  }
}
$('epoch').addEventListener('input',update);
for (const button of document.querySelectorAll('[data-index]')) {
  button.addEventListener('click',()=>{ $('epoch').value=button.dataset.index; update(); });
}
const figures = document.querySelectorAll('.plot-picker button');
for (const button of figures) {
  button.addEventListener('click', () => {
    for (const choice of figures) {
      choice.setAttribute('aria-pressed', String(choice === button));
      $(choice.getAttribute('aria-controls')).hidden = choice !== button;
    }
  });
}
const normalized = s => s.normalize('NFKC').toLowerCase();
function results() {
  const query = normalized($('query').value.trim());
  const group = $('section').value;
  const rows = archive.sources.filter(s=>s.id.startsWith(group) && normalized(Object.values(s).join(' ')).includes(query));
  $('count').textContent = (english?'Matches':'Найдено') + ' · ' + rows.length + ' / ' + archive.sources.length;
  $('results').replaceChildren();
  for (const s of rows.slice(0,limit)) {
    const item = document.createElement('article');
    item.append(node('small',[s.id,s.year].filter(Boolean).join(' · ')));
    const text = document.createElement('div');
    const link = node('a',english ? s.label_en : s.label_ru);
    link.href = s.url;
    text.append(link);
    const details = english ? [s.venue_crossref,s.note_en] : [s.kind_ru,s.use_ru];
    if (details.some(Boolean)) text.append(node('p',details.filter(Boolean).join(' · ')));
    if (s.additional_url) {
      const extra = node('a',english?'Open version ↗':'Открытая версия ↗');
      extra.href = s.additional_url;
      text.append(extra);
    }
    item.append(text);
    $('results').append(item);
  }
  $('more').hidden = rows.length <= limit;
}
$('more').addEventListener('click',()=>{ limit += 12; results(); });
for (const id of ['query','section']) $(id).addEventListener('input',()=>{limit=8;results();});
$('lang').addEventListener('click',()=>{
  english = !english;
  document.documentElement.lang = english?'en':'ru';
  $('lang').textContent = english?'Русский':'English';
  for (const el of toggleText) el.textContent = english?el.dataset.en:el.dataset.ru;
  update();
  results();
});
new ResizeObserver(chart).observe($('plot'));
chart();
results();
