/* The Catalog: what leaves the app. Backups, the Excel files and the printed page.
   Personal notes are never in the Excel files or on the printed page. */
(function () {
'use strict';
const App = window.App;

const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
const slug = s => App.low(s).replace(/ /g, '-').slice(0, 60);

/* ---------- Backup ---------- */
App.backup = () => {
  const file = { app: 'catalog', version: App.VERSION, exportedAt: new Date().toISOString(), data: App.data, pictures: App.pics.used() };
  save(new Blob([JSON.stringify(file)], { type: 'application/json' }), `catalog-${App.today()}.json`);
  App.backedUp();
};
/* Reads and checks a backup without changing anything. Throws a sentence to show. */
App.readBackup = text => {
  let f; try { f = JSON.parse(text); } catch (e) { throw new Error('That file is not a Catalog backup. It may be damaged, or a different kind of file.'); }
  if (!f || f.app !== 'catalog' || !f.data || !Array.isArray(f.data.items)) throw new Error('That file is not a Catalog backup.');
  if (!(f.version <= App.VERSION)) throw new Error('That backup was made by a newer version of the Catalog. Use that version to open it.');
  const data = App.cleanData(f.data);
  return { data, pictures: f.pictures, when: f.exportedAt, lost: f.data.items.length - data.items.length };
};
App.useBackup = async b => {
  let pics = true;
  try { await App.pics.restore(b.pictures); } catch (e) { pics = false; }
  App.loadedOk = true;
  App.commit(b.data);
  return pics;
};

/* ---------- Excel ---------- */
const status = it => it.owned ? 'Owned' : 'Wanted';
const yes = v => v ? 'Yes' : 'No';
const kinds = { '': 'Movie', tv: 'TV show', box: 'Box set' };
/* rows: [{item, film?}]. A box set is followed by its movies unless the row is already one of them. */
const sheet = (cat, rows) => {
  const c = App.col(cat), movies = cat === 'movies', kinded = App.hasKinds(cat), parts = cat === 'toku' ? 'Volumes' : movies ? 'Seasons' : c.parts && c.parts[0].toUpperCase() + c.parts.slice(1);
  const has = k => rows.some(r => r.item[k]), series = parts && rows.some(r => r.item.series);
  const cols = [['Title', r => r.film ? r.film.title : r.item.title]];
  if (kinded) cols.push(['Type', r => r.film ? 'Movie in a box set' : kinds[r.item.kind]], ['Box set', r => r.film ? r.item.title : '']);
  cols.push([cat === 'games' ? 'System' : 'Format', r => r.item.format], [movies ? 'Director or creator' : c.made, r => r.film ? '' : r.item.by], ['Year', r => r.film ? r.film.year : r.item.year]);
  if (has('director')) cols.push(['Director', r => r.item.director]);
  if (has('publisher')) cols.push(['Publisher', r => r.film ? '' : r.item.publisher]);
  if (App.hasSaga(cat) && rows.some(r => App.sagaOf(r.item).name)) cols.push([App.sagaWord(cat), r => App.sagaOf(r.item).name]);
  cols.push(['Genre', r => r.item.genre]);
  if (series) cols.push([`${parts} owned`, r => !r.film && r.item.series ? App.ranges(r.item.series.have) : ''], [`${parts} missing`, r => !r.film && r.item.series ? App.ranges(App.missing(r.item.series)) : '']);
  if (cat === 'guides') cols.push(['Game', r => (App.gameOf(r.item) || {}).title || '']);
  if (cat === 'games' && App.data.items.some(i => i.cat === 'guides')) cols.push(['Guide', r => { const g = App.guidesFor(r.item)[0]; return g ? status(g) : ''; }]);
  if (has('condition')) cols.push(['Condition', r => r.item.condition]);
  cols.push(['Status', r => status(r.item)], [c.done, r => yes(r.film ? r.film.done : App.isDone(r.item))]);
  const all = rows.flatMap(r => !r.film && r.item.films ? [r, ...r.item.films.map(film => ({ item: r.item, film }))] : [r]);
  return { name: c.name, columns: cols.map(x => x[0]), rows: all.map(r => cols.map(x => x[1](r))) };
};
const order = cats => [...App.COLLECTIONS.map(c => c.id).filter(id => cats.has(id)), ...[...cats].filter(id => !App.COLLECTIONS.some(c => c.id === id))];
App.sheetsOf = rows => order(new Set(rows.map(r => r.item.cat))).map(cat => sheet(cat, rows.filter(r => r.item.cat === cat)));
App.excelRows = (rows, name) => save(App.xlsx(App.sheetsOf(rows)), `catalog-${slug(name)}-${App.today()}.xlsx`);
App.excelAll = () => save(App.xlsx(App.sheetsOf(App.data.items.map(item => ({ item, at: App.titleOrder(item) })).sort((a, b) => App.byTitleOrder(a.at, b.at)))), `catalog-everything-${App.today()}.xlsx`);
const listRow = e => { const it = App.item(e.item); return it ? [it.title, App.col(it.cat).name, it.format, it.by, it.year, status(it), yes(e.done)] : [e.text, '', '', '', '', '', yes(e.done)]; };
App.listSheet = l => ({ name: l.name, columns: ['Title', 'Collection', 'System or format', 'Made by', 'Year', 'Status', 'Checked off'], rows: l.entries.map(listRow) });
App.excelList = l => save(App.xlsx([App.listSheet(l)]), `catalog-${slug(l.name) || 'list'}-${App.today()}.xlsx`);

/* ---------- Printed page ---------- */
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text !== undefined && text !== '') n.textContent = text; if (cls) n.className = cls; return n; };
const table = (cols, rows) => {
  const t = el('table'), hr = t.appendChild(el('thead')).appendChild(el('tr')), tb = t.appendChild(el('tbody'));
  cols.forEach(c => { const th = el('th', c.name); th.scope = 'col'; hr.appendChild(th); });
  rows.forEach(r => { const tr = tb.appendChild(el('tr')); cols.forEach((c, i) => { const td = tr.appendChild(el(i === 0 ? 'th' : 'td', undefined, c.cls ? (typeof c.cls === 'function' ? c.cls(r) : c.cls) : '')), v = c.get(r); (Array.isArray(v) ? v : [v]).forEach((x, j) => { if (x) td.appendChild(j ? el('small', x) : document.createTextNode(x)); }); }); });
  return t;
};
const show = (title, line, ...body) => {
  const p = document.getElementById('print'); p.replaceChildren(el('h1', title), el('p', line), ...body);
  const old = document.title; document.title = `Catalog, ${title}, ${App.today()}`;
  window.addEventListener('afterprint', () => { document.title = old; }, { once: true });
  window.print();
};
const extra = r => {
  const it = r.item, out = [r.film ? r.film.title : it.title];
  if (r.film) out.push(`In ${it.title}`);
  else {
    if (it.films && it.films.length) out.push(it.films.map(f => f.title).join(', '));
    if (it.series) { const miss = App.missing(it.series), w = App.partsWord(it); out.push(!it.series.have.length ? `None of ${it.series.total} ${w} yet` : miss.length ? `Has ${App.ranges(it.series.have)}. Missing ${App.ranges(miss)}` : `All ${it.series.total} ${w}`); }
  }
  return out;
};
const money = n => '$' + Number(n).toLocaleString(undefined, { maximumFractionDigits: 2 });
App.money = money;
/* parts: [{name, rows}] when the page is grouped. */
App.printRows = (rows, title, line, parts) => {
  const want = rows.some(r => !r.item.owned), have = rows.some(r => r.item.owned);
  const groups = order(new Set(rows.map(r => r.item.cat)));
  const cols = cat => [
    { name: 'Title', get: extra }, { name: cat === 'games' ? 'System' : 'Format', get: r => r.item.format }, { name: cat === 'movies' ? 'Director or creator' : App.col(cat).made, get: r => r.film ? '' : r.item.by },
    { name: 'Year', cls: 'n', get: r => String(r.film ? r.film.year : r.item.year) }, ...(rows.some(r => r.item.cat === cat && r.item.condition) ? [{ name: 'Condition', get: r => r.item.condition }] : []),
    ...(want && have ? [{ name: 'Status', cls: 'n', get: r => status(r.item) }] : []), ...(rows.some(r => r.item.cat === cat && !r.item.owned && r.item.max) ? [{ name: 'Most I would pay', cls: 'n', get: r => !r.item.owned && r.item.max ? money(r.item.max) : '' }] : [])
  ];
  if (parts && groups.length === 1) return show(title, line, ...parts.flatMap(p => [el('h2', p.name), table(cols(groups[0]), p.rows)]));
  show(title, line, ...groups.flatMap(cat => { const t = table(cols(cat), rows.filter(r => r.item.cat === cat)); return groups.length > 1 ? [el('h2', App.col(cat).name), t] : [t]; }));
};
App.printList = l => show(l.name, l.about || App.plural(l.entries.length, 'thing'), table([
  { name: '', cls: e => 'box' + (e.done ? ' y' : ''), get: () => '' },
  { name: 'Title', get: e => { const it = App.item(e.item); return it ? it.title : e.text; } },
  { name: 'System or format', get: e => (App.item(e.item) || {}).format || '' }, { name: 'Year', get: e => String((App.item(e.item) || {}).year || '') },
  { name: 'Status', get: e => App.item(e.item) ? status(App.item(e.item)) : '' }, ...(l.entries.some(e => { const i = App.item(e.item); return i && !i.owned && i.max; }) ? [{ name: 'Most I would pay', cls: 'n', get: e => { const i = App.item(e.item); return i && !i.owned && i.max ? money(i.max) : ''; } }] : [])
], l.entries.slice().sort((a, b) => a.done - b.done)));
})();
