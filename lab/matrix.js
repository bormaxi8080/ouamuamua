const get = id => document.getElementById(id);
const rows = [...document.querySelectorAll('tbody tr')];
function select(row) {
  for (const r of rows) {
    const b = r.querySelector('button');
    get(b.getAttribute('aria-controls')).hidden = r !== row;
    b.setAttribute('aria-pressed', String(r === row));
  }
}
function update() {
  const group = get('group').value, mark = get('mark').value;
  for (const row of rows) {
    row.hidden = !!((group && row.dataset.group !== group) ||
      (mark && row.dataset.marks[get('col').selectedIndex] !== mark));
  }
  const visible = rows.filter(row => !row.hidden);
  document.querySelector('output').textContent = 'Строк · ' + visible.length;
  select(visible[0]);
}
for (const row of rows) row.querySelector('button').onclick = () => {
  select(row);
  document.querySelector('article:not([hidden])').scrollIntoView({block:'nearest'});
};
for (const filter of document.querySelectorAll('select')) filter.onchange = update;
update();
