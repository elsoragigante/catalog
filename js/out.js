/* The Catalog: what leaves the app. Backups, the Excel files and the printed page.
   Personal notes are never in the Excel files or on the printed page. */
(function () {
'use strict';
const App = window.App;

const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
const slug = s => App.low(s).replace(/ /g, '-').slice(0, 60);

/* ---------- Images ----------
   One folder for each collection, files named by title. A list in the folder says which picture each file is,
   so they still match after a title is changed. */
const TOP = 'Catalog images', LIST = 'catalog-images.json', MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif' };
const fileName = s => s.normalize('NFC').replace(/\s*:\s+/g, ' - ').replace(/\s*[\\/:|]+\s*/g, '-').replace(/[?*"<>\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').replace(/^[\s.-]+/, '').slice(0, 120).replace(/[\s.]+$/, '') || 'Untitled';
/* { picture id: 'Games/Chrono Trigger (SNES).jpg' } */
App.imagePaths = () => {
  const out = {}, taken = new Set();
  for (const it of App.data.items) {
    if (!it.pic || out[it.pic]) continue;
    const ext = (/^data:image\/(png|webp|gif)/.exec(App.pics.get(it.pic)) || [0, 'jpg'])[1], base = `${fileName(App.col(it.cat).name)}/${fileName(it.title + (it.format ? ` (${it.format})` : ''))}`;
    let path = `${base}.${ext}`, n = 2;
    while (taken.has(path.toLowerCase())) path = `${base} ${n++}.${ext}`;
    taken.add(path.toLowerCase()); out[it.pic] = path;
  }
  return out;
};
/* Browsers will not let a page keep a folder up to date (Safari and Firefox), so this is one download with the folders inside. */
App.downloadImages = () => {
  const pics = App.pics.used(), paths = App.imagePaths(), files = {}, out = [];
  for (const [id, url] of Object.entries(pics)) { files[id] = paths[id]; out.push([`${TOP}/${paths[id]}`, Uint8Array.from(atob(url.slice(url.indexOf(',') + 1)), c => c.charCodeAt(0))]); }
  out.push([`${TOP}/${LIST}`, JSON.stringify({ app: 'catalog-images', savedAt: new Date().toISOString(), files }, null, 1)]);
  save(App.zip(out, 'application/zip'), `catalog-images-${App.today()}.zip`);
  App.imagesSaved();
  return out.length - 1;
};
/* Fill in missing pictures from a folder of files. Resolves to how many it found. */
App.loadImages = async list => {
  const byPath = new Map(), at = new Map(), all = {}, norm = s => s.normalize('NFC').toLowerCase(), pathOf = f => norm(f.webkitRelativePath || f.name);
  for (const f of list) { byPath.set(pathOf(f), f); at.set(pathOf(f).split('/').slice(-2).join('/'), f); }
  const lists = [];
  for (const f of list) if (f.name === LIST) { try { const d = JSON.parse(await f.text()); if (d.app === 'catalog-images' && d.files) lists.push({ d, dir: pathOf(f).slice(0, -LIST.length) }); } catch (e) { /* match by name instead */ } }
  lists.sort((a, b) => String(b.d.savedAt).localeCompare(String(a.d.savedAt)));
  const paths = App.imagePaths();
  for (const id of App.pics.missing()) {
    const listed = lists.map(l => typeof l.d.files[id] === 'string' && byPath.get(l.dir + norm(l.d.files[id]))).find(Boolean), f = listed || at.get(norm(paths[id]));
    const type = f && MIME[f.name.split('.').pop().toLowerCase()];
    if (!type) continue;
    try { all[id] = f.size > 3e5 ? await App.pics.shrink(f) : await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(new Blob([f], { type })); }); } catch (e) { /* stays missing */ }
  }
  const n = await App.pics.restore(all), when = lists.length ? new Date(lists[lists.length - 1].d.savedAt) : NaN;
  if (n && when > (Date.parse(App.meta.images) || 0)) App.imagesSaved(when.toISOString());
  return n;
};

/* ---------- Backup ----------
   Only the data. `images` says where each picture is in the images folder. Backups made before this had the pictures inside. */
App.backup = () => {
  const file = { app: 'catalog', version: App.VERSION, exportedAt: new Date().toISOString(), data: App.data, images: App.imagePaths() };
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
