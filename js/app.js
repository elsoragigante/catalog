/* The Catalog: the screens. */
(function () {
'use strict';
const App = window.App, { col, low, titleKey, plural, isDone } = App;

/* ---------- Building the page ----------
   Text always goes in as text, never as HTML, because titles can come from other sites. */
function h(tag, props, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'class') n.className = v;
    else if (k === 'style') Object.assign(n.style, v);
    else if (k === 'value' || k === 'checked' || k === 'disabled' || k === 'selected') n[k] = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kids.flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== ''));
  if (tag === 'select' && props && props.value !== undefined) n.value = props.value;
  return n;
}
const $ = id => document.getElementById(id);
const stroke = (d, size) => { const t = document.createElement('template'); t.innerHTML = `<svg aria-hidden="true" width="${size || 24}" height="${size || 24}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="${d}"></path></svg>`; return t.content.firstChild; };
/* Redraw part of the page and put the cursor and scrolling back where they were. */
function redraw(box, kids) {
  const a = document.activeElement, k = a && box.contains(a) ? a.dataset.k : '', sel = k && 'selectionStart' in a ? (() => { try { return [a.selectionStart, a.selectionEnd]; } catch (e) { return null; } })() : null;
  const scrolls = [...box.querySelectorAll('[data-scroll]')].map(n => [n.dataset.scroll, n.scrollTop, n.scrollLeft]);
  box.replaceChildren(...kids.flat(9).filter(Boolean));
  for (const [s, y, x] of scrolls) { const n = box.querySelector(`[data-scroll="${s}"]`); if (n) { n.scrollTop = y; n.scrollLeft = x; } }
  if (k) { const n = [...box.querySelectorAll('[data-k]')].find(e => e.dataset.k === k); if (n) { n.focus({ preventScroll: true }); if (sel && sel[0] !== null) { try { n.setSelectionRange(sel[0], sel[1]); } catch (e) { /* not a text box */ } } } }
}
const seg = (name, opts, cur, pick) => h('div', { class: 'seg', role: 'group', 'aria-label': name }, opts.map(([v, t]) => h('button', { type: 'button', 'aria-pressed': String(v === cur), 'data-k': `${name}:${v}`, onClick: () => pick(v) }, t)));
const select = (name, opts, cur, pick, cls) => h('select', { class: cls || 'fld', 'aria-label': name, 'data-k': name, value: cur, onChange: e => pick(e.target.value) }, opts.map(([v, t]) => h('option', { value: v }, t)));
const btn = (text, go, cls, props) => h('button', Object.assign({ type: 'button', class: 'btn' + (cls ? ' ' + cls : ''), 'data-k': 'b:' + text, onClick: go }, props), text);
const field = (label, input, hint) => h('label', { class: 'lab' }, label, input, hint && h('small', null, hint));

function toast(text, undo) {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const host = [...document.querySelectorAll('dialog[open]')].pop() || document.body;
  const t = h('div', { class: 'toast', role: 'status' }, text, undo && h('button', { type: 'button', onClick: () => { t.remove(); App.undo(); } }, 'Undo'));
  host.append(t); setTimeout(() => t.remove(), undo ? 9000 : 6000);
}

/* ---------- Pictures ---------- */
const picOf = it => App.pics.get(it.pic) || (it.picUrl && !App.settings.offline ? it.picUrl : '');
const imgOf = src => src && h('img', { src, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer', onError: e => e.target.remove() });
/* The big cover takes the shape of its picture, because boxes come in many shapes. */
const shaped = n => { n.style.setProperty('--r', n.style.aspectRatio); const im = n.querySelector('img'); if (im) im.addEventListener('load', () => { if (im.naturalWidth > 20) { const r = String(Math.min(1.6, Math.max(.55, im.naturalWidth / im.naturalHeight))); n.style.aspectRatio = r; n.style.setProperty('--r', r); } }); return n; };
const cover = (it, title) => { const c = App.cover(title || it.title); return shaped(h('div', { class: 'cover' + (it.cat === 'cds' ? ' cd' : ''), 'aria-hidden': 'true', style: { aspectRatio: col(it.cat).ratio, background: c.art, color: c.ink } }, h('b', null, title || it.title), !title && imgOf(picOf(it)))); };
const thumb = (it, title) => h('span', { class: 'thumb' + (it.cat === 'cds' ? ' sq' : ''), 'aria-hidden': 'true' }, h('span', { style: { background: App.cover(title || it.title).art } }, !title && imgOf(picOf(it))));

/* ---------- Small menus ----------
   One can be open at a time. It stays open through a redraw, and closes on Escape or a click elsewhere. */
let pop = '';
const setPop = p => { pop = p; renderMain(); if (p) { const n = document.querySelector('.pop button, .pop input'); if (n) n.focus({ preventScroll: true }); } };
const popper = (id, cls, face, props, kids) => h('div', { class: 'pops', 'data-pop': id }, h('button', Object.assign({ type: 'button', class: cls, 'aria-expanded': String(pop === id), 'data-k': 'pop:' + id, onClick: () => setPop(pop === id ? '' : id) }, props), face), pop === id && h('div', { class: 'pop ' + id }, kids()));
/* Closing takes only the menu away. A full redraw in the middle of a click would swallow the click. */
const shutPop = () => { document.querySelectorAll('.pop').forEach(n => { n.parentNode.firstChild.setAttribute('aria-expanded', 'false'); n.remove(); }); pop = ''; };
document.addEventListener('mousedown', e => { if (pop && !e.target.closest('.pops')) shutPop(); });
document.addEventListener('focusin', e => { if (pop && !e.target.closest('.pops')) shutPop(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop) { const p = pop; shutPop(); const n = document.querySelector(`[data-k="pop:${p}"]`); if (n) n.focus(); } });
const moreMenu = acts => popper('more', 'btn dots', stroke('M5 12h.01M12 12h.01M19 12h.01'), { 'aria-label': 'More', title: 'More' }, () => acts.filter(Boolean).map(([t, sub, go]) => h('button', { type: 'button', class: 'act', 'data-k': 'act:' + t, onClick: () => { shutPop(); go(); } }, h('b', null, t), sub && h('span', { class: 'mute' }, sub))));

/* ---------- What is on screen ---------- */
/* `f` holds the filters that share their names with Group by, such as { format: 'SNES' }. '' means nothing filled in. Replace it, never change it in place. */
const fresh = { sort: 'title', dir: 1, by: null, path: [], q: '', st: '', done: '', f: {}, kind: '', gap: false, more: false };
const V = Object.assign({ tab: 'all', scope: 'all' }, fresh);
const go = tab => { pop = ''; Object.assign(V, fresh, { tab }); render(); window.scrollTo(0, 0); };
const curList = () => App.data.lists.find(l => 'list:' + l.id === V.tab);
const allTab = () => V.tab === 'all' ? App.data.items : App.data.items.filter(i => i.cat === V.tab);
/* Grouping: the choice is remembered for each collection. V.by is one that only lasts until you leave.
   V.path is the groups that are open, one inside the other: SNES, then Final Fantasy. Inside a group, grouping starts as nothing.
   The view is remembered too: tiles once things are grouped, else the list, until you choose. */
const S = () => App.settings, last = () => V.path[V.path.length - 1], opened = k => V.path.some(p => p.k === k), groupChoices = () => App.groupsFor(V.tab).filter(g => !opened(g[0]));
const by = () => { const k = V.by === null && !last() ? (S().groupBy || {})[V.tab] : V.by; return groupChoices().some(g => g[0] === k) ? k : ''; };
const remember = (what, v) => { S()[what] = Object.assign({}, S()[what], { [V.tab]: v }); App.saveSettings(); };
const tiled = () => ((S().view || {})[V.tab] || (last() || by() ? 'tiles' : 'list')) === 'tiles';
const isIn = (i, k, name) => App.groupOf(i, k).some(x => App.sameName(x) === App.sameName(name));
const inTab = () => allTab().filter(i => V.path.every(p => isIn(i, p.k, p.name)));
/* Series order counts only where a series is what you are looking at. Everywhere else a title is just a title. */
const inSeries = () => by() === 'series' || opened('series') || !!V.f.series;
/* An open group goes from oldest to newest, but a series has an order of its own. */
const inside = () => inSeries() ? 'title' : 'year';
const regroup = k => { if (last()) V.by = k; else { remember('groupBy', k); V.by = null; } V.more = false; if (k === 'series') Object.assign(V, { sort: 'title', dir: 1 }); renderMain(); };
const filterBy = (k, name) => { const f = Object.assign({}, V.f); if (name === null) delete f[k]; else f[k] = name; Object.assign(V, { f, more: false }, k === 'series' && name && { sort: 'title', dir: 1 }); renderMain(); };
const enterGroup = (k, name) => {
  const f = Object.assign({}, V.f); if (k in f && App.sameName(f[k]) === App.sameName(name)) delete f[k];
  Object.assign(V, { f, path: [...V.path, { k, name, was: { by: V.by, sort: V.sort, dir: V.dir } }], by: null, q: '', more: false, dir: 1 }); V.sort = inside();
};
const leaveGroup = () => { const p = last(); Object.assign(V, p.was, { path: V.path.slice(0, -1), q: '', more: false }); };
const openGroup = (tab, k, name, o) => { Object.assign(V, fresh, { tab, by: k }, o); enterGroup(k, name); render(); window.scrollTo(0, 0); };
const noName = (tab, k) => k === 'series' ? `Not in a ${App.sagaWord(tab).toLowerCase()}` : `No ${App.groupName(tab, k).toLowerCase()} filled in`;
const pathNames = () => V.path.map(p => p.name || noName(V.tab, p.k));
/* The details an item could still use. A box art match has only the title, system and cover. */
const gaps = i => [[i.year, 'year'], [i.by, App.madeBy(i).toLowerCase()], [i.genre, 'genre']].filter(x => !x[0]).map(x => x[1]);
const hits = (words, hay) => words.every(w => (' ' + hay).includes(' ' + w));
const doneCol = () => V.tab === 'all' ? { done: 'Finished' } : col(V.tab);

const okDone = d => !V.done || d === (V.done === 'yes'), okKind = i => !V.kind || App.hasKinds(i.cat) && (V.kind === 'movie' ? !i.kind : i.kind === V.kind);
/* Every filter but the ones a movie inside a box set answers for itself. `skip` leaves one out, to count what choosing it would show. */
const passes = (i, skip) => (!V.st || (V.st === 'own') === i.owned) && (!V.gap || gaps(i).length > 0) && Object.entries(V.f).every(([k, name]) => k === skip || isIn(i, k, name));
function rowsNow() {
  const words = low(V.q).split(' ').filter(Boolean), loose = words.length > 1 ? titleKey(V.q).split(' ') : null;
  const found = (title, rest) => hits(words, low(title) + ' ' + rest) || (loose && hits(loose, titleKey(title)));
  const out = [];
  for (const i of inTab()) {
    if (!passes(i)) continue;
    if (okKind(i) && okDone(isDone(i)) && (!words.length || found(i.title, low([i.format, i.by, i.director, i.publisher, i.genre, i.year, i.notes, App.sagaOf(i).name].join(' '))))) out.push({ item: i, title: i.title, year: i.year, n: -1 });
    if (words.length && i.films && (!V.kind || V.kind === 'movie')) i.films.forEach((f, n) => { if (okDone(f.done) && found(f.title, '')) out.push({ item: i, film: f, title: f.title, year: f.year, n }); });
  }
  const get = { title: () => 0, format: r => low(r.item.format), by: r => low(r.item.by), year: r => r.year || 9999, cond: r => low(r.item.condition), st: r => r.item.owned ? 0 : 1 }[V.sort];
  const cmp = new Intl.Collator(undefined, { numeric: true }).compare, series = inSeries(), keyed = out.map(r => [get(r), App.titleOrder(r.item, r.film, series), r]), title = V.sort === 'title' ? V.dir : 1;
  return keyed.sort((a, b) => (typeof a[0] === 'number' ? a[0] - b[0] : cmp(a[0], b[0])) * V.dir || App.byTitleOrder(a[1], b[1]) * title).map(x => x[2]);
}
const under = r => {
  const i = r.item;
  if (r.film) return { text: `In ${i.title}`, in: true };
  if (V.gap) return { text: 'Missing ' + gaps(i).join(', '), in: true };
  if (i.kind === 'box') return { text: `Box set, ${plural(i.films.length, 'movie')}` };
  if (i.series) return { text: `${i.kind === 'tv' ? 'TV show, ' : ''}${i.series.have.length} of ${i.series.total} ${App.partsWord(i)}` };
  return i.kind === 'tv' ? { text: 'TV show' } : null;
};
const heading = () => { const l = curList(); return l ? l.name : last() ? pathNames().pop() : V.tab === 'all' ? 'Everything' : V.tab === 'stats' ? 'Statistics' : V.tab === 'settings' ? 'Settings' : col(V.tab).name; };
/* What is on, as [which, words]. */
const kindWord = () => ({ movie: 'Movies', tv: 'TV shows', box: 'Box sets' })[V.kind], doneWord = () => V.done && (V.done === 'yes' ? doneCol().done : App.notDone(doneCol()));
const filtersOn = () => [['kind', kindWord()], ...Object.entries(V.f).map(([k, name]) => ['f:' + k, name || noName(V.tab, k)]), ['done', doneWord()], ['gap', V.gap && 'Missing details']].filter(x => x[1]);
const filterWords = () => [...pathNames().slice(0, -1), V.st && (V.st === 'own' ? 'Owned' : 'Wanted'), ...filtersOn().map(x => x[1]), V.q.trim() && `Search: ${V.q.trim()}`].filter(Boolean);
/* One menu for each thing you can group by. Each counts what choosing it would show with the other filters as they are. */
function filterMenus() {
  const all = inTab(), rank = col(V.tab).formats, place = n => rank.indexOf(n) + 1 || 99;
  return groupChoices().map(([k, label]) => {
    const on = k in V.f, groups = App.group(all.filter(i => passes(i, k) && okKind(i) && okDone(isDone(i))), k), cur = on && groups.find(g => App.sameName(g.name) === App.sameName(V.f[k]));
    if (on && !cur) groups.unshift({ name: V.f[k], items: [] });
    if (!on && groups.length < 2) return null;
    if (k === 'format') groups.sort((a, b) => !a.name - !b.name || place(a.name) - place(b.name));
    return field(label, select(label, [['', 'Any'], ...groups.map(g => ['=' + g.name, `${g.name || noName(V.tab, k)} (${g.items.length.toLocaleString()})`])], on ? '=' + (cur ? cur.name : V.f[k]) : '', v => filterBy(k, v ? v.slice(1) : null)));
  }).filter(Boolean);
}

/* ---------- Side ---------- */
function renderSide() {
  const n = c => App.data.items.filter(i => i.owned && (c === 'all' || i.cat === c)).length, m = App.meta;
  const nav = (tab, text, count, icon) => h('button', { type: 'button', 'aria-current': V.tab === tab && 'page', 'data-k': tab, onClick: () => go(tab) }, icon && App.icon(icon, 26), h('span', null, text), h('span', { class: 'num' }, String(count)));
  redraw($('side'), [
    h('h1', null, 'Catalog'),
    h('nav', { class: 'nav', 'aria-label': 'Collections' }, nav('all', 'Everything', n('all'), 'all'), App.COLLECTIONS.map(c => nav(c.id, c.name, n(c.id), c.id))),
    h('nav', { class: 'nav', 'aria-label': 'Lists' }, h('div', { class: 'side-h' }, h('h2', null, 'Lists'), h('button', { type: 'button', class: 'plus', 'aria-label': 'New list', title: 'New list', 'data-k': 'newlist', onClick: () => listForm() }, stroke('M12 5v14M5 12h14', 20))), App.data.lists.map(l => nav('list:' + l.id, l.name, l.entries.filter(e => !e.done).length))),
    h('div', { class: 'side-end' },
      h('nav', { class: 'nav', 'aria-label': 'More' }, [['stats', 'Statistics', 'M5 20v-8M12 20V4M19 20v-5'], ['settings', 'Settings', 'M4 7h9M19 7h1M4 17h1M11 17h9M16 4.5v5M8 14.5v5']].map(([t, name, d]) => h('button', { type: 'button', 'data-k': t, 'aria-current': V.tab === t && 'page', onClick: () => go(t) }, h('i', null, stroke(d, 20)), h('span', null, name)))),
      h('div', { class: 'saved' }, h('span', null, m.changes ? `${plural(m.changes, 'change')} not backed up` : m.backup ? 'Everything is backed up' : 'Nothing to back up yet'), h('button', { type: 'button', class: m.changes ? 'side-btn full' : 'side-btn', 'data-k': 'backup', onClick: backup }, 'Back up')))
  ]);
}
function backup() { flushNotes(); if (!App.data.items.length && !App.data.lists.length) return toast('There is nothing to back up yet.'); App.backup(); const n = App.pics.fresh(); toast('Backup downloaded. Keep the file somewhere safe.' + (n ? ` It has no images. ${plural(n, 'image is', 'images are')} not in your images folder yet: see Settings.` : '')); }
/* ---------- The images folder ---------- */
const imagesHere = () => { const n = App.pics.missing().length; toast(n ? `${plural(n, 'image is', 'images are')} still missing. Those items show the online cover or a drawn one.` : 'All your images are here.'); };
function downloadImages() {
  const go = () => toast(`Downloaded ${plural(App.downloadImages(), 'image')}. Put the Catalog images folder somewhere safe, in place of any older one.`), miss = App.pics.missing().length;
  if (!Object.keys(App.pics.used()).length) return toast('There are no images to download yet.');
  if (miss) return confirmBox('Some images are missing', `${plural(miss, 'image is', 'images are')} missing from this browser, so they will not be in the download. Do not replace an older images folder with it.`, 'Download anyway', go);
  go();
}
const loadImages = () => pickFolder(async files => {
  const n = await App.loadImages(files).catch(() => -1); render();
  if (n < 0) return toast('This browser could not keep the images.');
  if (!n) return toast('None of the missing images are in that folder. Choose the one called Catalog images.');
  imagesHere();
});
async function onlineImages() { toast('Getting covers again. This can take a few minutes.'); await App.pics.again().catch(() => 0); render(); imagesHere(); }

/* ---------- Main ---------- */
const notices = () => {
  const due = App.backupDue();
  return [App.saveProblem && h('div', { class: 'note bad', role: 'alert' }, h('span', { class: 'grow' }, App.saveProblem), btn('Back up now', backup)),
    due && !App.saveProblem && h('div', { class: 'note' }, h('span', { class: 'grow' }, `You have changes from the last ${due} days that are not backed up.`), btn('Back up now', backup, 'go'), btn('Later', App.later))];
};
function renderMain() {
  const l = curList();
  if (V.tab.startsWith('list:') && !l) { V.tab = 'all'; return render(); }
  redraw($('main'), [notices(), V.tab === 'settings' ? settingsView() : V.tab === 'stats' ? statsView() : l ? listView(l) : catalogView()]);
}
function catalogView() {
  while (last() && !inTab().length) leaveGroup();
  const all = inTab(), c = doneCol(), one = V.tab === 'all' ? '' : V.tab;
  if (!all.length) return [
    h('div', { class: 'head' }, h('h2', null, heading()), h('div', { class: 'row' }, btn('Add item', () => itemForm({ cat: one }), 'go'))),
    h('div', { class: 'empty' }, h('h3', null, App.data.items.length ? `No ${low(col(V.tab).name) === 'cds' ? 'CDs' : col(V.tab).name === 'Movies and TV' ? 'movies or TV shows' : col(V.tab).name.toLowerCase()} yet` : 'Your catalog is empty'),
      h('p', null, App.data.items.length ? 'Add the first one, whether you own it or only want it.' : 'Add the first thing you own, or something you are hunting for. If you already have a backup file, restore it instead.'),
      h('div', { class: 'row' }, btn('Add the first one', () => itemForm({ cat: one }), 'go'), V.tab === 'toku' && hasMovies() && btn('Move some from Movies and TV', tokuMover), !App.data.items.length && btn('Restore a backup', restore)))];
  const set = o => { Object.assign(V, o); renderMain(); };
  const th = (cls, w, sort, text) => h('th', { scope: 'col', class: cls, style: { width: w }, 'aria-sort': V.sort === sort ? (V.dir > 0 ? 'ascending' : 'descending') : undefined }, h('button', { type: 'button', 'data-k': 'sort:' + sort, onClick: () => set({ dir: V.sort === sort ? -V.dir : 1, sort }) }, text, V.sort === sort ? (V.dir > 0 ? ' \u2191' : ' \u2193') : ''));
  const count = o => all.filter(i => i.owned === o).length.toLocaleString(), tag = (t, n) => [t, h('span', { class: 'n' }, n)];
  const active = filtersOn().length;
  const g = by(), up = last(), menus = pop === 'filter' ? filterMenus() : [], whole = { all: 'of it', cds: 'CDs', movies: 'movies and TV' }[V.tab] || col(V.tab).name.toLowerCase();
  const back = up && up.was.by !== '' && (up.was.by || V.path.length === 1 && (S().groupBy || {})[V.tab]), names = pathNames();
  const box = h('div', { id: 'results', class: 'stack' });
  const view = [
    up && h('button', { type: 'button', class: 'link back', 'data-k': 'back', onClick: () => { leaveGroup(); render(); } }, `\u2190 ${V.path.length > 1 ? names[names.length - 2] : `All ${whole}`}${back ? ` by ${App.groupName(V.tab, back).toLowerCase()}` : ''}`),
    h('div', { class: 'head main' }, h('h2', null, heading()),
      h('input', { class: 'fld q', type: 'search', 'aria-label': 'Search', placeholder: `Search ${V.tab === 'all' ? 'everything' : V.tab === 'cds' ? 'CDs' : V.tab === 'movies' ? 'movies and TV' : col(V.tab).name.toLowerCase()}`, 'data-k': 'q', value: V.q, onInput: e => { V.q = e.target.value; V.more = false; results(box); } }),
      btn('Add item', () => itemForm({ cat: one }), 'go'),
      moreMenu([['Pick something for me', 'A random one you own', () => picker()], ['Print', 'What is showing now', () => printNow()], ['Export to Excel', 'What is showing now', () => excelNow()], V.tab === 'toku' && hasMovies() && ['Move from Movies and TV', 'Discs you already added there', tokuMover]])),
    h('div', { class: 'bar' }, seg('Owned or wanted', [['', tag('All', all.length.toLocaleString())], ['own', tag('Owned', count(true))], ['want', tag('Wanted', count(false))]], V.st, st => set({ st })),
      popper('filter', 'btn' + (active ? ' on' : ''), active ? `Filter: ${active} on` : 'Filter', {}, () => [
        App.hasKinds(V.tab) && h('div', { class: 'stack' }, h('b', null, 'Kind'), seg('Kind', [['', 'All'], ['movie', 'Movies'], ['tv', 'TV shows'], ['box', 'Box sets']], V.kind, kind => set({ kind }))),
        menus.length > 0 && h('div', { class: 'two-up menus' }, menus),
        h('div', { class: 'stack' }, h('b', null, 'Finished'), seg('Finished', [['', 'Either'], ['yes', c.done], ['no', App.notDone(c)]], V.done, done => set({ done }))),
        h('label', { class: 'tick' }, h('input', { type: 'checkbox', checked: V.gap, 'data-k': 'gap', onChange: e => set({ gap: e.target.checked }) }), h('span', null, 'Only items missing details'), h('span', { class: 'mute num', style: { marginLeft: 'auto', fontWeight: 400 } }, String(all.filter(i => gaps(i).length).length))),
        h('div', { class: 'row foot' }, active > 0 && h('button', { type: 'button', class: 'link', 'data-k': 'popclear', onClick: () => set({ kind: '', f: {}, done: '', gap: false }) }, 'Clear'), h('span', { class: 'grow' }), btn('Done', () => setPop(''), 'go'))]),
      h('label', { class: 'pick' }, 'Group by', select('Group by', [['', 'Nothing'], ...groupChoices()], g, regroup, 'fld auto')),
      g && !App.isTime(g) && h('label', { class: 'pick' }, 'Order', select('Order', [['', 'A to Z'], ['most', 'Most first']], S().groupSort || '', x => { S().groupSort = x; App.saveSettings(); renderMain(); }, 'fld auto')),
      !g && tiled() && h('label', { class: 'pick' }, 'Sort by', select('Sort by', [['title', inSeries() ? (V.tab === 'toku' ? 'Release order' : 'Series order') : 'Title'], ['year', 'Year'], ['by', V.tab === 'all' ? 'Made by' : c.made], ['st', 'Owned first']], ['title', 'year', 'by', 'st'].includes(V.sort) ? V.sort : 'title', sort => set({ sort, dir: 1 }), 'fld auto')),
      h('div', { class: 'view' }, seg('View', [['tiles', 'Tiles'], ['list', 'List']], tiled() ? 'tiles' : 'list', x => { remember('view', x); renderMain(); }))),
    h('div', { id: 'clear', class: 'row' }),
    V.tab === 'anime' && (g === 'director' || opened('director')) && fillDirectors(),
    box
  ];
  const clearIn = view.find(n => n && n.id === 'clear');
  results(box, th, clearIn);
  return view;
}
let headCells = null, bare = true;
function results(box, th, clearBox) {
  if (th) headCells = bare => h('tr', null, th('c-title', bare ? '40%' : '34%', 'title', 'Title'), th('c-fmt', '19%', 'format', V.tab === 'games' ? 'System' : V.tab === 'all' ? 'System or format' : 'Format'), th('c-by', '21%', 'by', V.tab === 'all' ? 'Made by' : col(V.tab).made), th('c-year', '9%', 'year', 'Year'), !bare && th('c-cond', '10%', 'cond', 'Condition'), th('c-stat', '11%', 'st', ''));
  const rows = rowsNow(), shown = V.more ? rows : rows.slice(0, 200), clear = clearBox || $('clear');
  bare = !rows.some(r => r.item.condition);
  const on = filtersOn();
  if (clear) clear.replaceChildren(...on.map(([k, t]) => h('button', { type: 'button', class: 'onchip', 'aria-label': `Stop filtering by ${t}`, 'data-k': 'off:' + k, onClick: () => { if (k.startsWith('f:')) return filterBy(k.slice(2), null); V[k] = ''; renderMain(); } }, t, stroke('M6 6l12 12M18 6L6 18', 16))), ...(on.length || V.q.trim() ? [h('span', { class: 'mute', 'aria-live': 'polite' }, plural(rows.length, 'match', 'matches'))] : []));
  const k = by(), split = !!k, tiles = tiled(), covers = tiles && !split;
  let left = V.more ? Infinity : 200;
  redraw(box, [
    rows.length > 0 && tiles && split && groupTiles(rows, k),
    rows.length > 0 && covers && shelfOf(shown),
    rows.length > 0 && !tiles && h('div', { class: 'scroll', 'data-scroll': 'rows' }, h('table', { class: 't' }, h('thead', null, headCells(bare)), split ? grouped(rows, k).map(p => { const some = p.rows.slice(0, Math.max(0, left)); left -= p.rows.length; return some.length > 0 && h('tbody', null, groupRow(p, k), some.map(rowEl)); }) : h('tbody', null, shown.map(rowEl)))),
    rows.length > shown.length && !(tiles && split) && h('div', null, btn(`Show all ${rows.length.toLocaleString()}`, () => { V.more = true; results(box); })),
    !rows.length && h('div', { class: 'stack', style: { alignItems: 'flex-start' } }, h('p', { style: { fontSize: '17px' } }, V.gap ? 'Nothing here is missing details.' : 'Nothing matches those filters.'), h('div', { class: 'row' }, btn('Clear filters', () => { Object.assign(V, fresh, { by: V.by, path: V.path, sort: V.sort, dir: V.dir }); renderMain(); })), V.q.trim() && h('div', { class: 'row' }, V.tab !== 'all' && btn('Search every collection', () => { const q = V.q; Object.assign(V, fresh, { tab: 'all', q }); render(); }), btn(`Add \u201c${V.q.trim()}\u201d`, () => itemForm({ cat: V.tab === 'all' ? '' : V.tab, title: V.q.trim() })))),
  ]);
}
/* The rows on screen, split into their groups and still in the order the columns are sorted. */
const grouped = (rows, k) => { const at = new Map(); rows.forEach(r => at.set(r.item, [...(at.get(r.item) || []), r])); return App.group([...at.keys()], k, App.isTime(k) ? '' : S().groupSort).map(g => ({ name: g.name || noName(V.tab, k), id: g.name, items: g.items, rows: g.items.flatMap(i => at.get(i)) })); };
const tally = items => { const own = items.filter(i => i.owned).length, want = items.length - own; return [own && `${own.toLocaleString()} owned`, want && `${want.toLocaleString()} wanted`].filter(Boolean).join(', '); };
/* A collection opens as itself, and takes the filters along so it shows what its group counted. */
const enter = (id, k) => {
  if (k === 'cat') { const f = Object.assign({}, V.f); delete f.cat; Object.assign(V, fresh, { tab: App.COLLECTIONS.find(c => c.name === id).id, st: V.st, done: V.done, gap: V.gap, f }); } else enterGroup(k, id);
  render(); window.scrollTo(0, 0);
};
const groupIcon = (id, k, size) => k === 'cat' ? App.icon((App.COLLECTIONS.find(c => c.name === id) || {}).id, size) : k === 'format' && id && App.icon(id, size, V.tab);
const groupRow = (p, k) => h('tr', { class: 'grp', onClick: () => enter(p.id, k) }, h('th', { class: 'c-title', scope: 'rowgroup' }, h('span', { class: 'cell' }, groupIcon(p.id, k, 26), h('button', { type: 'button', 'data-k': 'g:' + p.id, onClick: e => { e.stopPropagation(); enter(p.id, k); } }, p.name), h('span', { class: 'mute' }, tally(p.items)))), ['fmt', 'by', 'year', !bare && 'cond', 'stat'].filter(Boolean).map(c => h('td', { class: 'c-' + c })));
const groupTiles = (rows, k) => h('div', { class: 'groups' }, grouped(rows, k).map(({ name, id, items }) => {
  const pics = items.slice().sort((a, b) => !!b.pic - !!a.pic || b.owned - a.owned).slice(0, 3);
  return h('button', { type: 'button', 'data-k': 'g:' + id, onClick: () => enter(id, k) }, h('span', { class: 'fan n' + pics.length }, pics.map(i => cover(i)).reverse()), h('span', { class: 'gname' }, groupIcon(id, k, 28), h('b', null, name)), h('span', { class: 'mute' }, tally(items)));
}));
/* Covers, like a shelf of one artist's albums. */
const shelfOf = rows => h('div', { class: 'shelf' }, rows.map(r => { const i = r.item, u = (r.film || V.gap) && under(r); return h('button', { type: 'button', class: i.owned ? '' : 'w', 'data-k': 'c:' + i.id + ':' + r.n, onClick: () => itemView(i.id, r.n) }, h('span', { class: 'stand' }, cover(i, r.film && r.film.title)), h('span', { class: 'cap' }, h('b', null, r.title), u && h('span', { class: 'mute' }, u.text), h('span', { class: 'mute' }, [r.year, !opened('format') && i.format].filter(Boolean).join(', ')), !i.owned && h('span', { class: 'stat w' }, 'Wanted'))); }));

/* Anime added before the app kept directors can catch up in one go. */
const aniId = i => +((i.src && i.src.url.match(/anilist\.co\/anime\/(\d+)/)) || [])[1] || 0;
let filling = false;
function fillDirectors() {
  const need = App.data.items.filter(i => i.cat === 'anime' && !i.director && aniId(i)); if (!need.length || App.settings.offline) return null;
  return h('div', { class: 'row' }, btn(filling ? 'Asking AniList\u2026' : `Fill in directors for ${plural(need.length, 'anime', 'anime')}`, async () => {
    filling = true; renderMain();
    try {
      const got = await App.SOURCES.anilist.directors(need.map(aniId)); filling = false; let n = 0;
      const items = App.data.items.map(i => { const d = i.cat === 'anime' && !i.director && got.get(aniId(i)); if (!d) return i; n++; return Object.assign({}, i, { director: d }); });
      if (n) App.commit({ items }); else renderMain();
      toast(n ? `Filled in directors for ${n} anime.` : 'AniList does not list directors for these. You can type them in with Edit.', n > 0);
    } catch (e) { filling = false; renderMain(); toast('AniList did not answer. Try again in a minute.'); }
  }, '', { disabled: filling, 'data-k': 'filldir' }));
}

function rowEl(r) {
  const i = r.item, u = under(r), open = () => itemView(i.id, r.n), k = i.id + ':' + r.n;
  return h('tr', { onClick: open },
    h('th', { scope: 'row', class: 'c-title' }, h('span', { class: 'cell' }, thumb(i, r.film && r.film.title), h('button', { type: 'button', class: 'name', 'data-k': 'r:' + k, title: r.title, onClick: e => { e.stopPropagation(); open(); } }, r.title, u && h('span', { class: u.in ? 'in' : '' }, u.text)))),
    h('td', { class: 'c-fmt' }, h('span', { class: 'cell', title: i.format }, App.icon(i.format, 30, i.cat), h('span', null, i.format))),
    h('td', { class: 'c-by', title: i.by }, i.by), h('td', { class: 'c-year num' }, String(r.year)), !bare && h('td', { class: 'c-cond' }, i.condition),
    h('td', { class: 'c-stat' }, !i.owned && h('button', { type: 'button', class: 'pill' + (i.owned ? '' : ' w'), 'data-k': 's:' + k, 'aria-label': `${i.title}: ${i.owned ? 'owned. Mark as wanted' : 'wanted. Mark as owned'}`, onClick: e => { e.stopPropagation(); setOwned(i, !i.owned); } }, i.owned ? 'Owned' : 'Wanted')));
}
/* Marking something as owned is also a moment to say "you already had one". */
function setOwned(i, owned) {
  App.patch(i.id, { owned });
  const had = owned && App.matches(i).find(m => m.same && m.item.owned);
  toast(owned ? `${i.title} is in your collection now.${had ? ` ${had.film ? `You also own it in ${had.item.title}.` : `You also own it${had.item.format ? ` as ${had.item.format}` : ''}.`}` : ''}` : `${i.title} is on your wish list now.`, true);
}
const nothing = () => toast('There is nothing showing to export.');
function printNow() { const rows = rowsNow(), k = by(); if (!rows.length) return nothing(); const w = filterWords(); App.printRows(rows, V.st === 'want' && !V.q ? `${heading()} wish list` : heading(), [...w, plural(rows.length, 'item'), new Date().toLocaleDateString(undefined, { dateStyle: 'long' })].join(', '), k && k !== 'cat' && grouped(rows, k)); }
function excelNow() { const rows = rowsNow(); if (!rows.length) return nothing(); App.excelRows(rows, [heading(), ...filterWords()].join(' ')); toast('Excel file downloaded. Your notes are not in it.'); }

/* ---------- Dialogs ---------- */
const views = [];
function dialog(cls, label, build, opts) {
  opts = opts || {};
  const d = h('dialog', { class: cls, 'aria-label': label }), v = { d, close: () => d.close(), draw: () => redraw(d, [build(v)].flat()) };
  let down = null;
  d.addEventListener('mousedown', e => { down = e.target; });
  d.addEventListener('click', e => { if (e.target === d && down === d && opts.easy) d.close(); });
  d.addEventListener('cancel', e => { if (opts.stop && opts.stop()) e.preventDefault(); });
  d.addEventListener('close', () => { if (opts.closed) opts.closed(); const at = views.indexOf(v); if (at >= 0) views.splice(at, 1); d.remove(); });
  document.body.append(d); v.live = opts.live; views.push(v); v.draw(); d.showModal();
  const first = d.querySelector('[data-first]'); if (first) first.focus();
  return v;
}
const closeBtn = go => h('button', { type: 'button', class: 'close', 'aria-label': 'Close', 'data-k': 'close', onClick: go }, stroke('M5 5l14 14M19 5L5 19'));
const dlgHead = (title, go) => h('div', { class: 'dlg-head' }, h('h2', null, title), closeBtn(go));
const confirmBox = (title, text, yes, go, risk) => dialog('slim', title, v => h('div', { class: 'dlg' }, h('h2', null, title), h('p', null, text), h('div', { class: 'row' }, btn(yes, () => { v.close(); go(); }, risk ? 'risk' : 'go'), btn('Cancel', v.close, '', { 'data-first': true }))), { easy: true });
const pickFolder = go => { const i = h('input', { type: 'file', webkitdirectory: '', multiple: true, style: { display: 'none' }, onChange: () => { const f = [...i.files]; i.remove(); if (f.length) go(f); } }); i.addEventListener('cancel', () => i.remove()); document.body.append(i); i.click(); };
const pickFile = (accept, go) => { const i = h('input', { type: 'file', accept, style: { display: 'none' }, onChange: () => { const f = i.files[0]; i.remove(); if (f) go(f); } }); i.addEventListener('cancel', () => i.remove()); document.body.append(i); i.click(); };

/* ---------- Choosing a picture ----------
   done({data, url}): a small local copy, or only the web address if the site will not share the picture. */
function pictureBox(it, title, has, done, remove) {
  const c = col(it.cat), online = !App.settings.offline; let q = title, opts = [], state = '', stop = null, timer = 0, busy = '';
  const look = wait => {
    clearTimeout(timer); if (stop) stop.abort(); if (!online || !q.trim()) { opts = []; state = ''; return v.draw(); }
    const mine = stop = new AbortController(); state = 'busy';
    timer = setTimeout(async () => { const r = await App.pictureOptions(it, q.trim(), mine.signal); if (mine.signal.aborted || !v.d.isConnected) return; opts = r; state = r.length ? '' : r.failed ? 'down' : 'none'; v.draw(); }, wait);
    if (v.d.isConnected) v.draw();
  };
  const use = r => { v.close(); done(r); };
  const file = async f => { try { use({ data: await App.pics.shrink(f), url: '' }); } catch (e) { toast('That is not a picture this browser can open.'); } };
  const link = async url => {
    if (!App.webUrl(url) || busy) return; busy = url; v.draw();
    const data = await App.pics.bring(url); if (!v.d.isConnected) return; if (data) return use({ data, url });
    const im = new Image(); im.referrerPolicy = 'no-referrer';
    im.onload = () => { if (!v.d.isConnected) return; use({ data: '', url }); toast('That site does not let the Catalog keep a copy, so this picture only shows while you are online.'); };
    im.onerror = () => { busy = ''; if (v.d.isConnected) { v.draw(); toast('That address is not a picture. Try copying the picture itself, then paste it here.'); } };
    im.src = url;
  };
  const take = (data, e) => {
    const f = [...data.files].find(x => x.type.startsWith('image/')), t = (data.getData('text/uri-list') || data.getData('text/plain') || '').trim().split('\n')[0];
    if (f) { e.preventDefault(); file(f); } else if (/^https:\/\/\S+$/.test(t)) { e.preventDefault(); link(t); }
  };
  const words = () => [q.trim(), it.cat === 'games' ? `${it.format} box art` : it.cat === 'anime' || App.hasKinds(it.cat) ? `${it.format} cover` : it.cat === 'cds' ? 'album cover' : 'cover'].join(' ');
  const none = it.cat === 'games' && !App.BOX[it.format] ? `There is no free box art for ${it.format || 'this system'}. ` : it.cat === 'magazines' ? '' : 'Nothing found by that name. ';
  const v = dialog('mid', 'Choose a picture', () => h('div', { class: 'dlg' }, dlgHead('Choose a picture', () => v.close()),
    online && it.cat !== 'magazines' && field('Search for', h('input', { class: 'fld', 'data-k': 'picq', autocomplete: 'off', value: q, onInput: e => { q = e.target.value; look(600); } })),
    opts.length > 0 && h('div', { class: 'picks' + (busy ? ' off' : ''), 'data-scroll': 'picks' }, opts.map((o, n) => h('button', { type: 'button', 'data-k': 'pick' + n, title: o.label, 'aria-busy': busy === o.url && 'true', onClick: () => link(o.url) }, h('span', null, h('img', { src: o.url, alt: '', loading: 'lazy', referrerpolicy: 'no-referrer', onError: e => e.target.closest('button').remove() })), h('small', null, o.label)))),
    h('p', { class: 'mute', role: 'status' }, busy ? 'Getting the picture\u2026' : state === 'busy' ? 'Looking for pictures\u2026' : state === 'none' ? none + 'You can search the web, copy a picture, and paste it here.' : state === 'down' ? 'The picture sources did not answer. You can still use your own.' : 'You can also paste a copied picture with Cmd+V, or drag one onto this window.'),
    h('div', { class: 'row' }, btn('Use a picture from this computer', () => pickFile('image/*', file)), online && h('a', { class: 'btn', target: '_blank', rel: 'noopener noreferrer', href: 'https://www.google.com/search?udm=2&q=' + encodeURIComponent(words()) }, 'Search the web'), has && h('span', { class: 'grow' }), has && btn('Remove picture', () => { v.close(); remove(); }))
  ), { easy: true, closed: () => { clearTimeout(timer); if (stop) stop.abort(); } });
  v.d.addEventListener('paste', e => take(e.clipboardData, e));
  v.d.addEventListener('dragover', e => e.preventDefault());
  v.d.addEventListener('drop', e => { e.preventDefault(); take(e.dataTransfer, e); });
  if (it.cat !== 'magazines') look(0);
}

/* ---------- Details ---------- */
let notes = null;
function flushNotes() { if (!notes) return; const n = notes; notes = null; clearTimeout(n.t); const it = App.item(n.id); if (it && it.notes !== n.text) { App.patch(n.id, { notes: n.text }, { still: true }); renderSide(); } }
window.addEventListener('pagehide', flushNotes);
document.addEventListener('visibilitychange', () => { if (document.hidden) flushNotes(); });

function itemView(id, film) {
  const order = rowsNow().filter(r => !r.film).map(r => r.item.id), list = order.includes(id) ? order : null;
  const move = n => { flushNotes(); id = list[(list.indexOf(id) + n + list.length) % list.length]; film = -1; view.draw(); view.d.scrollTop = 0; };
  const view = dialog('wide', 'Details', v => {
    const i = App.item(id);
    if (!i) { queueMicrotask(() => v.close()); return []; }
    const c = col(i.cat), pic = picOf(i), patch = (o, m) => { flushNotes(); App.patch(id, o); if (m) toast(m, true); };
    v.d.setAttribute('aria-label', i.title);
    const facts = [[i.kind === 'box' ? 'Set released' : i.cat === 'games' ? 'Released' : 'Year', i.year], [App.madeBy(i), i.by, 'by'], ['Director', i.director, 'director'], ['Publisher', i.publisher], [App.sagaWord(i.cat), App.sagaOf(i).name, 'series'], ['Genre', i.genre], [i.owned ? 'Condition' : 'Condition I want', i.condition], ['Most I would pay', !i.owned && i.max ? App.money(i.max) : '']].filter(f => f[1]);
    const others = App.matches(i).filter(m => m.same), game = i.cat === 'guides' && App.gameOf(i), guides = i.cat === 'games' && App.guidesFor(i), jump = x => { flushNotes(); itemView(x.id, -1); }, word = App.partsWord(i), kind = { box: ', box set', tv: ', TV show' }[i.kind] || '';
    return h('div', { class: 'det' },
      h('div', { class: 'det-pic' }, cover(i), !pic && btn('Add a picture', () => pictureBox(i, i.title, pic, async r => { try { flushNotes(); App.patch(i.id, { pic: r.data ? await App.pics.keep(r.data) : '', picUrl: r.url }); } catch (e) { toast('This browser could not keep that picture.'); } }, () => { App.patch(i.id, { pic: '', picUrl: '' }); toast('Picture removed.', true); })),
        i.src && h('a', { href: i.src.url, target: '_blank', rel: 'noopener noreferrer', style: { color: 'inherit' } }, `Details from ${i.src.name}`)),
      h('div', { class: 'det-body' },
        h('div', { class: 'dlg-head' }, h('div', null, h('h2', null, i.title), h('div', { class: 'sub' }, App.icon(i.format, 32, i.cat), `${i.format}${kind}`)), list && list.length > 1 && [['Previous', 'M15 5l-7 7 7 7', -1], ['Next', 'M9 5l7 7-7 7', 1]].map(([t, d, n]) => h('button', { type: 'button', class: 'close', 'aria-label': t, title: t, 'data-k': t, onClick: () => move(n) }, stroke(d))), closeBtn(v.close)),
        others.length > 0 && h('p', { class: 'warn' }, others[0].item.owned && i.owned ? `You also own this${others[0].film ? ' in ' + others[0].item.title : ` as ${others[0].item.format}`}.` : others[0].item.owned ? `${App.matchText(others[0])}.` : `This is also on your wish list${others[0].item.format ? ` (${others[0].item.format})` : ''}.`),
        h('div', { class: 'row' }, seg('Owned or wanted', [[true, 'Owned'], [false, 'Wanted']], i.owned, o => { if (o !== i.owned) { flushNotes(); setOwned(i, o); } }), !i.films && h('label', { class: 'tick', style: { padding: '0 6px' } }, h('input', { type: 'checkbox', checked: i.done, 'data-k': 'done', onChange: () => patch({ done: !i.done }) }), c.done)),
        facts.length > 0 && h('dl', { class: 'facts' }, facts.map(([k, x, g]) => h('div', null, h('dt', null, k), h('dd', null, g && App.groupsFor(i.cat).some(y => y[0] === g) ? App.groupOf(i, g).map((name, n) => [n > 0 && ', ', h('button', { type: 'button', class: 'link', 'data-k': 'more' + g + n, title: `See everything ${g === 'series' ? 'in' : 'by'} ${name}`, onClick: () => { flushNotes(); views.slice().forEach(w => w.close()); openGroup(i.cat, g, name); } }, name)]) : String(x))))),
        i.cat === 'guides' && h('p', null, game ? ['Goes with ', h('button', { type: 'button', class: 'link', 'data-k': 'togame', onClick: () => jump(game) }, game.title), `, ${game.owned ? `which you own${game.format ? ` on ${game.format}` : ''}` : 'which is on your wish list'}.`] : 'Not linked to a game in your catalog. Edit this guide to choose one.'),
        guides && h('div', { class: 'row guides' }, h('b', null, guides.some(g => g.owned) ? 'Guide you own:' : guides.length ? 'Guide you want:' : 'No guide for this yet.'),
          guides.map(g => h('div', { class: 'row' }, h('button', { type: 'button', class: 'link', 'data-k': 'guide' + g.id, onClick: () => jump(g) }, g.title), guides.length > 1 && h('span', { class: 'mute' }, g.owned ? 'Owned' : 'Wanted'))),
          h('button', { type: 'button', class: 'link plain', 'data-k': 'addguide', onClick: () => { flushNotes(); itemForm({ cat: 'guides', title: i.title, game: i.id }); } }, guides.length ? 'Add another' : 'Add one')),
        i.films && h('div', { class: 'stack' }, h('b', null, i.films.length ? `${plural(i.films.length, 'movie')} in this set. Tick the ones you have watched.` : 'No movies in this set yet.'),
          h('div', { class: 'films' }, i.films.map((f, n) => h('label', { class: n === film ? 'hit' : '' }, h('input', { type: 'checkbox', checked: f.done, 'data-k': 'film' + n, onChange: () => patch({ films: i.films.map((x, m) => m === n ? Object.assign({}, x, { done: !x.done }) : x) }) }), h('span', null, f.title), h('i', { class: 'num' }, String(f.year))))),
          filmAdder(i, patch)),
        i.series && h('div', { class: 'stack' }, h('div', { class: 'row' }, h('b', null, `${i.series.have.length} of ${i.series.total} ${word}. Click one when you get it.`), i.series.have.length < i.series.total && h('button', { type: 'button', class: 'link', 'data-k': 'allparts', onClick: () => patch({ series: { total: i.series.total, have: App.parseRanges('1-' + i.series.total, i.series.total) } }, `All ${i.series.total} ${word} marked.`) }, 'I have them all')),
          h('div', { class: 'parts', 'data-scroll': 'parts' }, Array.from({ length: i.series.total }, (_, n) => n + 1).map(n => { const on = i.series.have.includes(n); return h('button', { type: 'button', 'aria-pressed': String(on), title: App.partText(i, n), 'aria-label': [n, App.partText(i, n), on ? 'owned' : 'missing'].filter(Boolean).join(', '), 'data-k': 'part' + n, onClick: () => patch({ series: { total: i.series.total, have: on ? i.series.have.filter(x => x !== n) : [...i.series.have, n].sort((a, b) => a - b) } }) }, String(n)); })),
          App.partText(i, 1) && i.series.have.length < i.series.total && h('p', { class: 'mute' }, 'Still missing: ' + App.missing(i.series).slice(0, 4).map(n => `${n} (${App.partText(i, n).toLowerCase()})`).join(', ') + (App.missing(i.series).length > 4 ? ` and ${App.missing(i.series).length - 4} more` : ''))),
        field('Notes', h('textarea', { class: 'fld', rows: 2, placeholder: 'Anything you want to remember', 'data-k': 'notes', value: notes && notes.id === id ? notes.text : i.notes, onInput: e => { if (notes) clearTimeout(notes.t); notes = { id, text: e.target.value, t: setTimeout(flushNotes, 800) }; } })),
        h('div', { class: 'row' }, h('button', { type: 'button', class: 'link risky', 'data-k': 'delete', onClick: () => { flushNotes(); const gone = () => { v.close(); App.remove(id); toast(`${i.title} was deleted.`, true); }; if (S().noAsk) return gone(); let never = false; const q = dialog('slim', 'Delete this?', () => h('div', { class: 'dlg' }, h('h2', null, `Delete ${i.title}?`), h('p', null, 'Its notes and picture go too. You can still undo right after.'), h('label', { class: 'tick' }, h('input', { type: 'checkbox', 'data-k': 'never', onChange: e => { never = e.target.checked; } }), 'Never ask again'), h('div', { class: 'row' }, btn('Delete', () => { if (never) { S().noAsk = true; App.saveSettings(); } q.close(); gone(); }, 'risk'), btn('Cancel', () => q.close(), '', { 'data-first': true }))), { easy: true }); } }, 'Delete'), h('span', { class: 'grow' }), btn('Edit', () => { flushNotes(); itemForm({ edit: App.item(id) }); }))));
  }, { easy: true, live: true, closed: flushNotes });
}
function filmAdder(i, patch) {
  const box = h('input', { class: 'fld grow', 'aria-label': 'Add a movie to this set', placeholder: 'Add a movie to this set', 'data-k': 'addfilm' });
  const add = () => {
    const f = App.parseFilms(box.value)[0]; if (!f) return;
    const m = App.matches({ title: f.title, year: f.year, cat: 'movies' }).find(x => x.same), here = m && m.item.id === i.id; box.value = '';
    if (here && m.film) return toast(`${f.title} is already in this set.`);
    patch({ films: [...i.films, f] }, m ? `Added ${f.title}. ${App.matchText(m)}.` : undefined);
  };
  box.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
  return h('div', { class: 'row', style: { flexWrap: 'nowrap' } }, box, btn('Add', add));
}

/* ---------- Add and edit ---------- */
const OTHER = 'Something else\u2026';
const blank = (cat, title) => ({ cat, kind: '', title: title || '', format: '', other: false, year: '', by: '', director: '', publisher: '', genre: '', saga: null, place: null, condition: '', max: '', total: '', have: '', partsName: '', edition: '', game: '', films: '', pic: '', newPic: '', picUrl: '', src: null });
function itemForm(o) {
  const edit = o.edit, last = App.settings.lastCat && App.COLLECTIONS.some(c => c.id === App.settings.lastCat) ? App.settings.lastCat : 'games';
  let f, extra = !!edit, typing = !!edit, res = [], state = '', stop = null, timer = 0, filling = false, tried = false, start = '';
  const setup = (cat, title) => { f = blank(cat, title); f.format = (App.settings.formats || {})[cat] || col(cat).formats[0]; };
  if (edit) f = Object.assign(blank(edit.cat, edit.title), { kind: edit.kind, format: edit.format, year: edit.year, by: edit.by, director: edit.director, publisher: edit.publisher, genre: edit.genre, saga: edit.saga === '-' ? '' : edit.saga || null, place: edit.place === '' ? null : String(edit.place), condition: edit.condition, max: edit.max, total: edit.series ? edit.series.total : '', have: edit.series ? App.ranges(edit.series.have).replace(/\u2013/g, '-') : '', films: (edit.films || []).map(x => x.title + (x.year ? ` (${x.year})` : '')).join('\n'), partsName: edit.partsName, edition: edit.edition, game: edit.game, pic: edit.pic, picUrl: edit.picUrl, src: edit.src });
  else { setup(o.cat || last, o.title); f.game = o.game || ''; }
  let auto = !edit, shot = '';
  /* Games get their real box: the one for this system. Stops as soon as a picture is chosen by hand. */
  const boxFor = async () => {
    const me = f, t = f.title, s = f.format; if (f.cat !== 'games' || !auto || App.settings.offline) return;
    const url = await App.bestBox(t, s); if (me !== f || !auto || f.title !== t || f.format !== s || !v.d.open) return;
    const now = url || shot; if (now === f.picUrl) return; f.picUrl = now; if (typing) paint();
  };
  const mark = () => JSON.stringify([f, typing]); start = mark();
  const cur = () => App.sourceFor(f.cat), halt = () => { if (stop) stop.abort(); stop = null; clearTimeout(timer); };
  const probe = () => ({ id: edit && edit.id, title: f.title, cat: f.cat, by: f.by, year: +f.year || '', format: f.format });

  const look = now => {
    halt(); const src = cur().source, text = f.title.trim();
    if (!src || typing || text.length < 2) { res = []; state = ''; return paint(); }
    state = 'busy'; if (!res.length) paint();
    timer = setTimeout(async () => {
      const mine = stop = new AbortController(), cat = f.cat;
      try { const r = await src.search(text, mine.signal, cat); if (mine.signal.aborted) return; res = r; state = r.length ? 'ok' : 'none'; }
      catch (e) { if (e.name === 'AbortError' && mine.signal.aborted) return; res = []; state = e.key ? 'key' : 'down'; }
      paint();
    }, now ? 0 : 500);
  };
  const choose = async r => {
    halt(); typing = true; const src = cur().source, me = f;
    Object.assign(f, { title: r.title, kind: r.kind || '', year: r.year || '', by: r.by || '', director: r.director || '', genre: r.genre || '', saga: null, place: null, total: r.total || '', partsName: '', edition: '', picUrl: r.picUrl || '', src: r.src, fromBox: !!r.box, publisher: r.publisher || '', films: '', have: '' });
    if (r.systems && r.systems.length && !r.systems.includes(f.format)) f.format = r.systems.find(s => col('games').formats.includes(s)) || r.systems[0];
    if (r.format) f.format = r.format;
    auto = true; shot = r.box ? '' : f.picUrl; boxFor();
    if (!src || !src.more) return v.draw();
    filling = true; v.draw();
    try {
      stop = new AbortController(); const m = await src.more(r, stop.signal);
      if (me === f) { for (const k of ['by', 'director', 'publisher', 'genre', 'total']) if (m[k] && !f[k]) f[k] = m[k]; if (m.films && !f.films) f.films = m.films.map(x => x.title + (x.year ? ` (${x.year})` : '')).join('\n'); }
    } catch (e) { /* the form is there to finish by hand */ }
    if (me === f && v.d.open) { filling = false; v.draw(); }
  };
  const save = (owned, sure) => {
    f.title = f.title.trim(); tried = true;
    if (!f.title) { v.draw(); const t = v.d.querySelector('[data-k=title]'); t.focus(); return; }
    halt();
    const total = App.hasParts(f) ? Math.min(999, Math.floor(+f.total) || 0) : 0;
    const item = Object.assign({}, edit ? App.item(edit.id) || edit : {}, { cat: f.cat, kind: App.hasKinds(f.cat) ? f.kind : '', title: f.title, format: (f.format === OTHER ? '' : f.format).trim(), year: f.year, by: f.by, director: f.director, publisher: f.publisher, genre: f.genre, saga: f.saga === null ? '' : f.saga.trim() || '-', place: f.place === null ? '' : f.place.trim(), condition: f.condition, owned, max: owned ? (edit ? edit.max : '') : String(f.max).replace(/[^0-9.]/g, ''),
      series: total ? { total, have: App.parseRanges(f.have, total) } : null, partsName: f.partsName, edition: f.edition, game: f.game, films: App.hasKinds(f.cat) && f.kind === 'box' ? App.parseFilms(f.films, edit && edit.films) : null, pic: f.pic, picUrl: f.picUrl, src: f.src });
    const finish = async () => {
      if (f.cat === 'games' && auto && !f.newPic && !f.pic && !App.settings.offline && !f.picUrl) item.picUrl = await App.bestBox(f.title, item.format);
      if (f.newPic) { try { item.pic = await App.pics.keep(f.newPic); } catch (e) { toast('This browser could not keep the picture.'); } }
      App.settings.lastCat = f.cat; App.settings.formats = Object.assign({}, App.settings.formats, { [f.cat]: item.format }); App.saveSettings();
      let it;
      if (edit) { it = App.cleanItem(item); if (!it.owned && f.max === '') it.max = ''; App.patch(edit.id, it); toast('Saved.', true); }
      else { it = App.add(item, o.entry); }
      if (it.picUrl && !it.pic && !App.settings.offline) App.pics.fetchFor(it.id, it.picUrl);
      if (edit) return v.close();
      if (App.settings.keepOpen && !o.entry) { setup(f.cat, ''); auto = true; shot = ''; typing = false; res = []; state = ''; tried = false; start = mark(); v.draw(); const t = v.d.querySelector('[data-k=title]'); if (t) t.focus(); }
      else v.close();
      toast(owned ? `Added ${it.title}.` : `Added ${it.title} to your wish list.`, true);
    };
    finish();
  };

  const warnBox = h('div', { 'aria-live': 'polite' }), below = h('div', { class: 'stack' }), acts = h('div', { class: 'stack' });
  /* The series and the place are worked out from the title until something is typed over them. */
  const saga = () => { const s = App.sagaOf({ cat: f.cat, title: f.title, format: f.format, saga: f.saga === null ? '' : f.saga.trim() || '-', place: '' }); return { saga: s.name, place: s.name && s.place !== App.UNNUMBERED ? String(s.place) : '' }; };
  const sagaIn = (k, props) => h('input', Object.assign({ class: 'fld', 'data-k': k, value: f[k] === null ? saga()[k] : f[k], onInput: e => { f[k] = e.target.value; warn(); } }, props));
  const warn = () => {
    for (const k of ['saga', 'place']) { const n = f[k] === null && below.querySelector(`[data-k=${k}]`); if (n) n.value = saga()[k]; }
    const ms = App.matches(probe()), kids = [], see = m => h('button', { type: 'button', onClick: () => itemView(m.item.id, m.film ? m.item.films.indexOf(m.film) : -1) }, 'See it');
    if (ms.length) { const m = ms[0]; kids.push(h('p', { class: 'warn' }, App.matchText(m), '. ', see(m), ms.length > 1 && h('small', null, 'Also: ' + ms.slice(1, 5).map(x => { const t = App.matchText(x); return t.charAt(0).toLowerCase() + t.slice(1); }).join('; ') + '.'))); }
    if (f.kind === 'box' && App.hasKinds(f.cat)) {
      const have = App.parseFilms(f.films).map(x => [x, App.matches({ id: edit && edit.id, title: x.title, year: x.year, cat: 'movies' }).find(m => m.same && m.item.owned)]).filter(x => x[1]);
      if (have.length) kids.push(h('p', { class: 'warn', style: { marginTop: kids.length ? '10px' : 0 } }, `You already own ${plural(have.length, 'movie')} from this set.`, h('small', null, have.slice(0, 12).map(([x, m]) => `${x.title} (${m.film ? 'in ' + m.item.title : m.item.format})`).join(', '))));
    }
    warnBox.replaceChildren(...kids);
    const dupe = ms.find(m => m.same), own = dupe && dupe.item.owned;
    /* Rebuilding these buttons in the middle of a click would swallow the click. */
    const sort = [typing, !!own, !!dupe].join(); if (acts.dataset.is === sort) return; acts.dataset.is = sort;
    acts.replaceChildren(...(edit ? [h('div', { class: 'row' }, btn('Save changes', () => save(edit.owned), 'go'), btn('Cancel', v.close))] : typing ? [
      h('div', { class: 'row' }, btn(own ? 'Add another copy' : 'Add to collection', () => save(true), 'go'), btn(dupe ? 'Add to wish list anyway' : 'Add to wish list', () => save(false), 'soft')),
      !o.entry && h('label', { class: 'tick' }, h('input', { type: 'checkbox', checked: App.settings.keepOpen, onChange: e => { App.settings.keepOpen = e.target.checked; App.saveSettings(); } }), 'Keep this open so I can add more')].filter(Boolean) : []));
  };
  /* The part under the title: search results, or the form. */
  const paint = () => { if (!v.d.isConnected) return; redraw(below, typing ? formBits() : resultBits()); warn(); };
  /* Movies keep the director under made by. Tokusatsu keeps the studio there, and the director on a line of its own. */
  const swapMakers = to => {
    if (f.cat === 'movies' && to === 'toku') { const o = App.toToku(f); Object.assign(f, { by: o.by, director: o.director || '', genre: o.genre }); if (o.partsName && f.total) f.partsName = o.partsName; }
    else if (f.cat === 'toku' && to === 'movies' && f.kind !== 'box') Object.assign(f, { by: f.director, director: '' });
  };
  const byHand = () => { halt(); typing = true; v.draw(); const n = v.d.querySelector('[data-k=format]'); if (n) n.focus(); };
  const resultBits = () => {
    const s = cur();
    if (!s.source) { typing = true; return formBits(); }
    const said = { busy: `Looking on ${s.source.name}\u2026`, none: s.source.also ? `Nothing by that name on ${s.source.also}.` : `${s.source.name} has nothing by that name.`, down: `${s.source.name} did not answer. You can type the details in yourself.${s.source.key ? ' If this keeps happening, check your key in Settings.' : ''}`, key: `${s.source.name} did not accept your key. Check it in Settings.`, ok: `From ${s.source.also || s.source.name}.` }[state] || `Results from ${s.source.name} show up as you type.`;
    return [res.length > 0 && h('div', { class: 'res' }, res.map((r, n) => {
      const m = App.matches({ title: r.title, cat: f.cat, by: r.by, year: r.year })[0], p = { cat: f.cat, title: r.title, picUrl: r.picUrl }, sys = r.systems || [];
      return h('button', { type: 'button', 'data-k': 'res' + n, onClick: () => choose(r) }, thumb(p), h('span', { class: 'grow' }, h('b', null, r.title), h('span', { class: 'mute' }, [r.sub, r.year, r.by, sys.slice(0, 5).join(', ') + (sys.length > 5 ? ` and ${sys.length - 5} more` : '')].filter(Boolean).join(', '))), m && h('span', { class: 'stat' + (m.item.owned ? '' : ' w') }, App.matchText(m, true)));
    })), h('div', { class: 'row' }, btn('Type it in myself', byHand), h('span', { class: 'mute', role: 'status' }, said))];
  };
  const formBits = () => {
    const c = col(f.cat), s = cur(), used = [...new Set(App.data.items.filter(i => i.cat === f.cat && i.format).map(i => i.format))], known = [...new Set([...c.formats, ...used, ...(f.format && f.format !== OTHER ? [f.format] : [])])];
    const put = k => e => { f[k] = e.target.value; warn(); }, text = (k, label, props) => field(label, h('input', Object.assign({ class: 'fld', 'data-k': k, value: String(f[k]), onInput: put(k) }, props)));
    const gid = 'genres-' + f.cat, genres = [...new Set([...c.genres, ...App.data.items.filter(i => i.cat === f.cat && i.genre).map(i => i.genre)])].sort((a, b) => a.localeCompare(b));
    const src = f.newPic || App.pics.get(f.pic) || (App.settings.offline ? '' : f.picUrl), w = App.partsWord(f), eds = f.cat === 'anime' ? App.editionsOf(f.title) : [], guess = () => App.gameIn(f.title), conds = [...new Set([...App.CONDITIONS, ...(f.condition ? [f.condition] : [])])];
    const pic = f.title.trim() || src ? cover({ cat: f.cat, title: f.title.trim() || ' ' }) : h('div', { class: 'cover none', style: { aspectRatio: c.ratio } });
    if (src) { pic.append(imgOf(src)); shaped(pic); }
    return [
      filling && h('p', { class: 'mute', role: 'status' }, 'Getting the rest of the details\u2026'),
      App.hasKinds(f.cat) && h('div', null, seg('What it is', [['', 'Movie'], ['tv', 'TV show'], ['box', 'Box set of movies']], f.kind, k => { f.kind = k; paint(); })),
      h('div', { class: 'form' },
        h('div', { class: 'form-pic' }, pic, btn(src ? 'Change picture' : 'Add picture', () => { const me = f; pictureBox({ cat: f.cat, kind: f.kind, title: f.title, format: f.format, by: f.by, src: f.src }, f.title, src, r => { if (me !== f) return; auto = false; f.newPic = r.data; f.pic = ''; f.picUrl = r.url; paint(); }, () => { auto = false; f.newPic = f.pic = f.picUrl = ''; paint(); }); })),
        h('div', { class: 'form-grid' },
          field(f.cat === 'games' ? 'System' : 'Format', f.other ? h('input', { class: 'fld', 'data-k': 'format', value: f.format, placeholder: 'Type it here', onInput: put('format') }) : select('format', [...known, OTHER].map(x => [x, x]), f.format, x => { if (x === OTHER) { f.other = true; f.format = ''; paint(); const n = v.d.querySelector('[data-k=format]'); n.focus(); } else { f.format = x; warn(); boxFor(); } })),
          text('year', 'Year', { inputmode: 'numeric', maxlength: 4 }), text('by', App.madeBy(f)), App.hasDirector(f.cat) && !(f.cat === 'toku' && f.kind) && text('director', 'Director'),
          field('Genre', [h('input', { class: 'fld', 'data-k': 'genre', list: gid, value: f.genre, onInput: put('genre') }), h('datalist', { id: gid }, genres.map(g => h('option', { value: g })))]),
          (!edit || !edit.owned) && field('Most I would pay', h('input', { class: 'fld', inputmode: 'decimal', 'data-k': 'max', value: String(f.max), onInput: put('max') }), edit ? '' : 'Kept for wish list items'),
          !extra && h('div', { class: 'wide' }, h('button', { type: 'button', class: 'link', 'data-k': 'extra', onClick: () => { extra = true; paint(); } }, f.cat === 'games' ? 'More: publisher, series, condition' : f.cat === 'toku' ? 'More: publisher, franchise, condition' : 'More: publisher, condition')),
          extra && text('publisher', 'Publisher'),
          extra && App.hasSaga(f.cat) && field(App.sagaWord(f.cat), [sagaIn('saga', { list: 'sagas', autocomplete: 'off' }), h('datalist', { id: 'sagas' }, [...new Set([...App.data.items.filter(i => i.cat === f.cat).map(i => App.sagaOf(i).name).filter(Boolean), ...(f.cat === 'toku' ? App.TOKU.map(t => t.name) : App.SERIES.map(s => s.names[0]))])].sort((a, b) => a.localeCompare(b)).map(g => h('option', { value: g })))]),
          extra && f.cat === 'games' && field('Place in the series', sagaIn('place', { inputmode: 'decimal', maxlength: 5 }), 'Use 7.5 to go between 7 and 8'),
          extra && field('Condition', select('condition', [['', 'Not set'], ...conds.map(x => [x, x])], f.condition, x => { f.condition = x; })),
          f.cat === 'guides' && h('div', { class: 'two' }, field('Goes with', select('game', [['', guess() ? `${guess().title} (found by its title)` : 'Find it by its title'], ['none', 'No game'], ...App.data.items.filter(i => i.cat === 'games').map(i => [App.titleOrder(i), i]).sort((a, b) => App.byTitleOrder(a[0], b[0])).map(([, i]) => [i.id, [i.title, i.format && `(${i.format})`, !i.owned && 'wanted'].filter(Boolean).join(' ')])], App.item(f.game) || f.game === 'none' ? f.game : '', x => { f.game = x; }))))),
      App.hasParts(f) && h('div', { class: 'stack' },
        eds.length > 0 && h('div', { class: 'stack' }, h('b', null, 'Is it one of these?'), h('div', { class: 'chips' }, eds.map(e => h('button', { type: 'button', 'aria-pressed': String(f.edition === e.id), 'data-k': 'ed:' + e.id, onClick: () => { if (f.edition === e.id) f.edition = ''; else Object.assign(f, { edition: e.id, total: e.first.length, partsName: e.parts, format: e.format, other: false, publisher: e.publisher }); paint(); } }, App.icon(e.format, 24, f.cat), `${e.name}: ${e.first.length} from ${e.publisher}`)))),
        h('div', { class: 'three' },
          f.cat !== 'magazines' && field('It comes in', select('partsName', App.PARTS.map(x => [x, x]), w, x => { f.partsName = x; paint(); })), text('total', `How many ${w} there are`, { inputmode: 'numeric', maxlength: 3 }), field(`Which ${w} you have`, h('input', { class: 'fld', 'data-k': 'have', value: f.have, placeholder: '1-5, 8', onInput: put('have') }))),
        f.cat === 'anime' && !f.edition && h('p', { class: 'mute' }, 'Count the boxes in the version you collect, not the episodes. ', !App.settings.offline && f.title.trim() && web('https://www.google.com/search?q=' + encodeURIComponent(`${f.title.trim()} ${f.format} box set list how many ${w}`), 'Look up how many there are')),
        f.cat === 'toku' && !String(f.total).trim() && h('p', { class: 'mute' }, 'Leave these empty if the whole show comes in one box.')),
      App.hasKinds(f.cat) && f.kind === 'box' && (() => { const n = h('small', null, plural(App.parseFilms(f.films).length, 'movie') + ' in this set'); return h('label', { class: 'lab' }, 'Movies in the set, one on each line', h('textarea', { class: 'fld', rows: 6, 'data-k': 'films', placeholder: 'Paste or type the titles. A year in brackets is optional, like Chinatown Kid (1977)', value: f.films, onInput: e => { f.films = e.target.value; n.textContent = plural(App.parseFilms(f.films).length, 'movie') + ' in this set'; warn(); } }), n); })(),
      !edit && h('div', { class: 'row' }, s.source && btn('Back to search', () => { typing = false; v.draw(); look(true); }), h('span', { class: 'mute' }, s.source ? (f.src ? `Filled in from ${f.src.name}. Check the format and change anything that is wrong.` : f.fromBox ? 'Filled in from the box art lists, which have only the title, system and cover. Add the rest if you want it.' : '') : s.why))
    ];
  };
  const v = dialog('', edit ? 'Edit' : 'Add an item', () => {
    queueMicrotask(paint);
    return h('div', { class: 'dlg' }, dlgHead(edit ? `Edit ${edit.title}` : 'Add an item', () => { if (!guard()) v.close(); }),
      h('label', { class: 'pick' }, 'Collection', App.icon(f.cat, 30), select('Collection', App.COLLECTIONS.map(c => [c.id, c.name]), f.cat, x => { const c = col(x); if (f.cat === c.id) return; halt(); const std = col(f.cat).formats; swapMakers(c.id); f.cat = c.id; if (!c.kinds) f.kind = ''; if (!c.formats.includes(f.format) || !std.length) f.format = (App.settings.formats || {})[c.id] || c.formats[0]; f.other = false; res = []; state = ''; if (!edit && !f.src) typing = false; v.draw(); look(true); }, 'fld auto')),
      field('Title', h('input', { class: 'fld', style: { height: '52px', fontSize: '18px' }, 'data-k': 'title', 'data-first': true, placeholder: 'Start typing a title', autocomplete: 'off', value: f.title, onInput: e => { f.title = e.target.value; warn(); if (!typing) look(); }, onChange: () => { if (typing) boxFor(); }, onKeydown: e => { if (e.key === 'Enter' && !typing) look(true); } }), tried && !f.title.trim() ? 'Give it a title first.' : ''),
      below, warnBox, acts);
  }, { stop: () => guard(), closed: halt });
  const guard = () => { if (mark() === start || !typing) return false; confirmBox('Close without saving?', edit ? 'Your edits will be lost.' : 'What you typed in will be lost.', 'Close it', v.close, true); return true; };
  if (!edit && f.title) look(true);
}

/* ---------- Moving tokusatsu out of Movies and TV ---------- */
const hasMovies = () => App.data.items.some(i => i.cat === 'movies');
function tokuMover() {
  const c = new Intl.Collator(undefined, { numeric: true }).compare, all = App.data.items.filter(i => i.cat === 'movies').sort((a, b) => c(App.sortKey(a.title), App.sortKey(b.title)));
  const likely = all.filter(App.looksToku), rest = all.filter(i => !likely.includes(i)), on = new Set(likely.map(i => i.id));
  const row = i => h('label', { class: 'tick' }, h('input', { type: 'checkbox', checked: on.has(i.id), 'data-k': 'mv:' + i.id, onChange: e => { if (e.target.checked) on.add(i.id); else on.delete(i.id); v.draw(); } }), h('span', { class: 'grow' }, i.title, h('span', { class: 'mute', style: { fontWeight: 400 } }, ' ' + [i.year, i.format, !i.owned && 'wanted'].filter(Boolean).join(', '))));
  const v = dialog('mid', 'Move from Movies and TV', () => h('div', { class: 'dlg' }, dlgHead('Move from Movies and TV', () => v.close()),
    h('p', null, likely.length ? 'These look like tokusatsu by their titles. Untick any that are not, and tick any that were missed.' : 'None of the titles look like tokusatsu. Tick the ones that are.'),
    h('div', { class: 'stack movers', 'data-scroll': 'movers' }, likely.map(row), likely.length > 0 && rest.length > 0 && h('b', null, 'Everything else in Movies and TV'), rest.map(row)),
    h('p', { class: 'mute' }, 'Covers, notes, lists and what you have watched all come along. Studio and genre are filled in where the franchise is known.'),
    h('div', { class: 'row' }, btn(on.size ? `Move ${plural(on.size, 'title')}` : 'Move', () => { const n = on.size; v.close(); App.moveToToku(on); toast(`Moved ${plural(n, 'title')} to Tokusatsu.`, true); }, 'go', { disabled: !on.size, 'data-k': 'move' }), btn('Cancel', () => v.close()))), { easy: true });
}

/* ---------- Lists ---------- */
function listForm(l) {
  const f = l ? { name: l.name, about: l.about, marks: l.marks } : { name: '', about: '', marks: false };
  const save = () => {
    f.name = f.name.trim(); if (!f.name) return v.d.querySelector('[data-k=name]').focus();
    if (l) App.patchList(l.id, Object.assign({}, f, f.marks && !l.marks ? { entries: l.entries.map(e => App.item(e.item) ? Object.assign({}, e, { done: isDone(App.item(e.item)) }) : e) } : {}));
    else { const n = Object.assign({ id: App.uid(), entries: [] }, f); App.commit({ lists: [...App.data.lists, n] }); go('list:' + n.id); }
    v.close();
  };
  const v = dialog('slim', l ? 'Edit list' : 'New list', () => h('div', { class: 'dlg' }, dlgHead(l ? 'Edit list' : 'New list', () => v.close()),
    field('Name', h('input', { class: 'fld', 'data-k': 'name', 'data-first': true, value: f.name, placeholder: 'JRPG to beat', onInput: e => { f.name = e.target.value; }, onKeydown: e => { if (e.key === 'Enter') save(); } })),
    field('What it is for (optional)', h('textarea', { class: 'fld', rows: 2, value: f.about, onInput: e => { f.about = e.target.value; } })),
    h('label', { class: 'tick', style: { alignItems: 'flex-start' } }, h('input', { type: 'checkbox', checked: f.marks, onChange: e => { f.marks = e.target.checked; } }), h('span', null, 'Checking something off also marks it finished', h('span', { class: 'mute', style: { display: 'block', fontWeight: 400 } }, 'Good for a list of games to beat or books to read.'))),
    h('div', { class: 'row' }, btn(l ? 'Save changes' : 'Make the list', save, 'go'), h('span', { class: 'grow' }), l && btn('Delete list', () => { v.close(); V.tab = 'all'; App.commit({ lists: App.data.lists.filter(x => x.id !== l.id) }); toast(`${l.name} was deleted. The items in it are still in your catalog.`, true); }, 'risk'))));
}
let adding = '';
function listView(l) {
  const sug = h('div', { class: 'chips' });
  const put = e => { adding = ''; App.patchList(l.id, { entries: [...l.entries, Object.assign({ id: App.uid(), item: '', text: '', note: '', done: false }, e)] }); const n = $('addline'); if (n) n.focus(); };
  const fill = () => {
    const words = low(adding).split(' ').filter(Boolean);
    const found = words.length ? App.data.items.filter(i => hits(words, low(i.title + ' ' + i.format)) && !l.entries.some(e => e.item === i.id)).slice(0, 8) : [];
    const has = adding.trim() && l.entries.some(e => titleKey(e.item ? (App.item(e.item) || {}).title : e.text) === titleKey(adding));
    sug.replaceChildren(...found.map(i => h('button', { type: 'button', onClick: () => put({ item: i.id, done: l.marks && isDone(i) }) }, App.icon(i.format, 24, i.cat), `${i.title}${i.format ? ` (${i.format})` : ''}${i.owned ? '' : ', wanted'}`)), ...(adding.trim() ? [h('button', { type: 'button', onClick: () => put({ text: adding.trim() }) }, App.icon('note', 24), `Just the words \u201c${adding.trim()}\u201d`)] : []), ...(has ? [h('span', { class: 'mute', style: { alignSelf: 'center' } }, 'That title is already on this list.')] : []));
  };
  fill();
  const change = (e, o) => App.patchList(l.id, { entries: l.entries.map(x => x.id === e.id ? Object.assign({}, x, o) : x) });
  const some = l.entries.length > 0;
  return [
    h('div', { class: 'head' }, h('div', { class: 'grow', style: { flexBasis: '300px' } }, h('h2', null, l.name), l.about && h('p', { style: { marginTop: '6px', maxWidth: '60ch' } }, l.about)),
      h('div', { class: 'row' }, moreMenu([['Edit list', 'Name, purpose, check-offs', () => listForm(l)], some && ['Print', '', () => App.printList(l)], some && ['Export to Excel', '', () => { App.excelList(l); toast('Excel file downloaded. Your notes are not in it.'); }]]))),
    h('div', { class: 'stack' }, h('label', { for: 'addline', style: { fontWeight: 700 } }, 'Add to this list'), h('input', { id: 'addline', class: 'fld', style: { height: '50px', fontSize: '17px' }, 'data-k': 'addline', autocomplete: 'off', placeholder: 'Find something in your catalog, or type anything', value: adding, onInput: e => { adding = e.target.value; fill(); }, onKeydown: e => { if (e.key === 'Enter' && adding.trim()) sug.querySelector('button').click(); } }), sug),
    some && h('ul', { class: 'entries' }, l.entries.slice().sort((a, b) => a.done - b.done).map(e => {
      const i = App.item(e.item), t = i ? i.title : e.text, m = !i && App.matches({ title: t })[0];
      return h('li', { class: e.done ? 'off' : '' }, h('input', { type: 'checkbox', checked: e.done, 'aria-label': 'Done: ' + t, 'data-k': 'e:' + e.id, onChange: () => App.tick(l, e.id) }), App.icon(i ? i.format : 'note', 32, i && i.cat),
        h('div', { class: 'what' }, i ? h('button', { type: 'button', class: 'name', onClick: () => itemView(i.id, -1) }, t) : h('b', null, t), i && h('div', { class: 'mute' }, [i.format, i.year].filter(Boolean).join(', ')),
          h('input', { class: 'jot', 'aria-label': 'Note about ' + t, placeholder: 'Add a note', value: e.note, 'data-k': 'j:' + e.id, onChange: x => change(e, { note: x.target.value }), onKeydown: x => { if (x.key === 'Enter') x.target.blur(); } })),
        i ? !i.owned && h('span', { class: 'stat w' }, 'Wanted') : [m && h('button', { type: 'button', class: 'link', onClick: () => change(e, { item: m.item.id, done: l.marks ? isDone(m.item) : e.done }), title: 'Use the item from your catalog here' }, foundText(m)), btn('Add to catalog', () => itemForm({ title: t, entry: { list: l.id, id: e.id } }), '', { 'data-k': 'w:' + e.id })],
        h('button', { type: 'button', class: 'x mute', 'aria-label': `Remove ${t} from this list`, onClick: () => { App.patchList(l.id, { entries: l.entries.filter(x => x.id !== e.id) }); toast(`Removed ${t} from this list.`, true); } }, stroke('M6 6l12 12M18 6L6 18')));
    })),
    !some && h('p', { class: 'mute', style: { fontSize: '17px' } }, 'Nothing here yet. Add things from your catalog, or type a title you do not want to forget.'),
    l.marks && some && h('p', { class: 'mute' }, 'Checking something off here also marks it finished in your catalog.')
  ];
}
const foundText = m => `${m.film ? `In ${m.item.title}` : `${m.item.format || col(m.item.cat).name}`}, ${m.item.owned ? 'owned' : 'wanted'}. Link it`;

/* ---------- Pick something for me ---------- */
function picker() {
  const listOf = s => App.data.lists.find(l => 'list:' + l.id === s);
  const chosen = k => V.f[k] || (V.path.find(p => p.k === k) || {}).name || '';
  const k = { from: V.tab === 'movies' && V.kind === 'tv' ? 'tv' : V.tab, genre: chosen('genre'), format: chosen('format'), left: false, at: '' };
  const base = () => (listOf(k.from) ? listOf(k.from).entries.filter(e => !e.done).map(e => App.item(e.item)).filter(Boolean) : App.data.items.filter(i => k.from === 'all' || (k.from === 'tv' ? i.cat === 'movies' && i.kind === 'tv' : i.cat === k.from && !(i.cat === 'movies' && i.kind === 'tv')))).filter(i => i.owned).flatMap(i => i.films && i.films.length ? i.films.map((x, n) => ({ item: i, film: x, n, id: i.id + n, title: x.title, done: x.done })) : [{ item: i, n: -1, id: i.id, title: i.title, done: isDone(i) }]);
  const pool = () => base().filter(x => (!k.genre || x.item.genre === k.genre) && (!k.format || x.item.format === k.format) && (!k.left || !x.done));
  const roll = o => { Object.assign(k, o); const p = pool(), q = p.length > 1 ? p.filter(x => x.id !== k.at) : p; k.at = q.length ? q[Math.floor(Math.random() * q.length)].id : ''; v.draw(); };
  const lists = App.data.lists.filter(l => l.entries.filter(e => (App.item(e.item) || {}).owned).length * 2 > l.entries.length);
  const v = dialog('mid', 'Pick something for me', () => {
    const b = base(), p = pool(), x = p.find(y => y.id === k.at), uniq = (f, any) => [['', any], ...[...new Set(b.map(y => y.item[f]).filter(Boolean))].sort((m, n) => m.localeCompare(n)).map(g => [g, g])];
    const names = [['all', 'Everything I own'], ...App.COLLECTIONS.flatMap(c => c.id === 'movies' ? [['movies', 'My movies'], ['tv', 'My TV shows']] : [[c.id, 'My ' + (c.id === 'cds' ? 'CDs' : c.name.toLowerCase())]]), ...lists.map(l => ['list:' + l.id, 'List: ' + l.name])];
    return h('div', { class: 'dlg' }, dlgHead('Pick something for me', () => v.close()),
      h('div', { class: 'three' }, field('Pick from', select('Pick from', names, k.from, from => roll({ from, genre: '', format: '' }))), field('Genre', select('Genre', uniq('genre', 'Any genre'), k.genre, genre => roll({ genre }))), field('System or format', select('System or format', uniq('format', 'Any'), k.format, format => roll({ format })))),
      h('label', { class: 'tick' }, h('input', { type: 'checkbox', checked: k.left, 'data-k': 'left', onChange: e => roll({ left: e.target.checked }) }), k.from === 'tv' ? 'Only shows I have not watched' : col(k.from).left),
      x ? h('div', { class: 'picked', 'aria-live': 'polite' }, cover(x.item, x.film && x.title), h('div', { class: 'stack grow', style: { flexBasis: '260px' } }, h('h3', null, x.title), h('div', { class: 'sub' }, App.icon(x.item.format, 36, x.item.cat), x.film ? `${x.item.format}, in ${x.item.title}` : [x.item.format, x.item.by].filter(Boolean).join(', ')), btn('See details', () => { v.close(); itemView(x.item.id, x.n); })))
        : h('p', { style: { padding: '26px', border: '1.5px dashed var(--fld)', borderRadius: '8px', fontSize: '18px' } }, 'You do not own anything that fits. Try a different genre or format.'),
      h('div', { class: 'row' }, btn('Pick another', () => roll({}), 'go', { disabled: p.length < 2 }), h('span', { class: 'mute' }, `${plural(p.length, 'thing')} you own ${p.length === 1 ? 'fits' : 'fit'}`)));
  }, { easy: true });
  roll({});
}

/* ---------- Statistics ---------- */
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
/* A row that is a name, a bar and a number. Clicking it shows those things. */
const bars = (rows, max) => h('ul', { class: 'bars' }, rows.map(r => h('li', null, h('button', { type: 'button', title: r.tip, onClick: r.go }, h('span', { class: 'bn' }, r.icon, h('span', null, r.name)), h('span', { class: 'track' + (r.of ? ' of' : '') }, h('i', { style: { width: (r.n ? Math.max(1, (r.n / (r.of || max)) * 100) : 0) + '%' } })), h('span', { class: 'num' }, r.text || String(r.n))))));
const columns = (cols, tip) => { const max = Math.max(1, ...cols.map(c => c.n)); return h('div', { class: 'cols' }, cols.map(c => h('button', { type: 'button', title: tip(c), 'aria-label': tip(c), disabled: !c.go || !c.n, onClick: c.go }, h('span', { class: 'num' }, c.n ? String(c.n) : ''), h('i', { style: { height: c.n ? Math.max(2, c.n / max * 150) + 'px' : '0' } }), h('small', null, c.name)))); };
function donut(parts, total, word) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), at = a => [100 + 78 * Math.sin(a), 100 - 78 * Math.cos(a)];
  svg.setAttribute('viewBox', '0 0 200 200'); svg.setAttribute('aria-hidden', 'true'); let a = 0;
  parts.forEach((p, n) => {
    const b = a + p.n / total * Math.PI * 2, gap = parts.length > 1 ? .014 : 0, e = document.createElementNS(NS, 'path'), s = at(a + gap), t = at(Math.max(a + gap + .004, Math.min(b - gap, a + Math.PI * 2 - .001))), tip = document.createElementNS(NS, 'title');
    e.setAttribute('d', `M${s[0]} ${s[1]}A78 78 0 ${b - a > Math.PI ? 1 : 0} 1 ${t[0]} ${t[1]}`); e.setAttribute('class', 'c' + (n < 5 ? n + 1 : 0)); tip.textContent = `${p.name}: ${p.n}, ${pct(p.n, total)}%`; e.append(tip); e.addEventListener('click', p.go); svg.append(e); a = b;
  });
  return h('div', { class: 'donut' }, h('div', { class: 'ring' }, svg, h('p', null, h('b', null, total.toLocaleString()), word)),
    h('ul', { class: 'key' }, parts.map((p, n) => h('li', null, h('button', { type: 'button', onClick: p.go }, h('i', { class: 'c' + (n < 5 ? n + 1 : 0) }), p.icon, h('span', { class: 'grow' }, p.name), h('span', { class: 'num' }, String(p.n)), h('span', { class: 'num mute' }, pct(p.n, total) + '%'))))));
}
function statsView() {
  if (!App.data.items.length) return [h('h2', null, 'Statistics'), h('p', { style: { fontSize: '17px' } }, 'Add a few things and their numbers show up here.')];
  if (V.scope !== 'all' && !App.data.items.some(i => i.cat === V.scope)) V.scope = 'all';
  const tab = V.scope, everything = tab === 'all', items = App.data.items.filter(i => everything || i.cat === tab), own = items.filter(i => i.owned), want = items.filter(i => !i.owned), c = everything ? { done: 'Finished' } : col(tab), done = own.filter(isDone).length;
  const names = c => c === 'cds' ? 'CDs' : col(c).name, used = App.COLLECTIONS.filter(c => App.data.items.some(i => i.cat === c.id));
  const mine = { st: 'own' }, show = (t, o) => { Object.assign(V, fresh, { tab: t, by: '', st: 'own' }, o); render(); window.scrollTo(0, 0); };
  const block = (cls, title, note, ...kids) => h('section', { class: 'chart ' + cls }, h('h3', null, title), note && h('p', { class: 'mute' }, note), kids);
  const nItems = (n, t) => plural(n, t === 'all' || !t ? 'item' : col(t).one);
  const pie = t => App.group(App.data.items.filter(i => i.owned && i.cat === t && i.format), 'format', 'most').map(g => ({ name: g.name, n: g.items.length, icon: App.icon(g.name, 24, t), go: () => t === 'games' ? openGroup(t, 'format', g.name, mine) : show(t, { f: { format: g.name } }) }));
  const decs = App.group(own.filter(i => i.year), 'decade'), span = decs.length ? Array.from({ length: (parseInt(decs[decs.length - 1].name) - parseInt(decs[0].name)) / 10 + 1 }, (_, n) => `${parseInt(decs[0].name) + n * 10}s`) : [];
  const dec = columns(span.map(name => { const g = decs.find(d => d.name === name); return { name, n: g ? g.items.length : 0, go: () => openGroup(tab, 'decade', name, mine) }; }), x => `${x.name}: ${nItems(x.n, tab)}`);
  const now = new Date(), months = Array.from({ length: 12 }, (_, n) => { const d = new Date(now.getFullYear(), now.getMonth() - 11 + n, 1), k = `${d.getFullYear()}-${d.getMonth()}`; return { name: d.toLocaleDateString(undefined, { month: 'short' }), long: d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' }), n: own.filter(i => { const a = new Date(i.added); return `${a.getFullYear()}-${a.getMonth()}` === k; }).length }; });
  const makers = (everything ? ['cds', 'games', 'movies', 'books'] : [tab]).filter(t => own.some(i => i.cat === t));
  const top = (t, k, n) => { const g = App.group(own.filter(i => i.cat === t && i.kind !== 'box'), k, 'most').filter(x => x.name).slice(0, n || 6); return g.length > 1 && bars(g.map(x => ({ name: x.name, n: x.items.length, tip: `${x.name}: ${nItems(x.items.length, t)}`, go: () => openGroup(t, k, x.name, mine) })), g[0].items.length); };
  const runs = own.filter(i => i.series && i.series.have.length && i.series.have.length < i.series.total).sort((a, b) => (a.series.total - a.series.have.length) - (b.series.total - b.series.have.length)).slice(0, 6), genres = !everything && top(tab, 'genre', 8);
  const cost = want.reduce((a, i) => a + (+i.max || 0), 0), games = own.filter(i => i.cat === 'games'), guided = games.filter(g => App.guidesFor(g).some(x => x.owned));
  const thisYear = own.filter(i => new Date(i.added).getFullYear() === now.getFullYear()).length;
  const big = (n, t, go) => h('button', { type: 'button', onClick: go }, h('b', null, n), h('span', null, t)), first = pie(everything ? 'games' : tab);
  return [
    h('div', { class: 'head' }, h('h2', null, 'Statistics'), h('label', { class: 'pick' }, 'for', select('Which collection', [['all', 'Everything'], ...used.map(c => [c.id, c.name])], tab, x => { V.scope = x; renderMain(); }, 'fld auto'))),
    h('div', { class: 'bigs' }, big(own.length.toLocaleString(), 'owned', () => show(tab)), big(want.length.toLocaleString(), 'wanted', () => show(tab, { st: 'want' })), big(pct(done, own.length) + '%', everything ? 'finished' : c.done.toLowerCase(), () => show(tab, { done: 'yes' })), big(thisYear.toLocaleString(), 'added this year', () => show(tab)), cost > 0 && big(App.money(cost), 'most your wish list could cost', () => show(tab, { st: 'want' }))),
    h('div', { class: 'charts' },
      first.length > 1 && block('wide', everything || tab === 'games' ? 'Games by system' : `${names(tab)} by format`, '', donut(first, first.reduce((a, p) => a + p.n, 0), everything || tab === 'games' ? 'games' : App.hasKinds(tab) ? 'titles' : names(tab).toLowerCase() === 'cds' ? 'CDs' : names(tab).toLowerCase())),
      everything && block('', 'What you own', '', bars(used.map(c => [c, own.filter(i => i.cat === c.id).length]).sort((a, b) => b[1] - a[1]).map(([c, n], _, all) => ({ name: c.name, n, icon: App.icon(c.id, 24), go: () => show(c.id) })), Math.max(...used.map(c => own.filter(i => i.cat === c.id).length)))),
      genres && block('', 'By genre', '', genres),
      everything && block('', 'How much you have finished', '', bars(used.map(c => { const o = own.filter(i => i.cat === c.id), d = o.filter(isDone).length; return { name: c.name, n: d, of: o.length || 1, text: `${d} of ${o.length}`, icon: App.icon(c.id, 24), go: () => show(c.id, { done: 'no' }) }; }))),
      block('', everything ? 'What decade it is from' : 'By decade', '', dec),
      makers.map(t => { const x = top(t, 'by'); return x && block('', `Most ${{ cds: 'albums', games: 'games', movies: 'movies and shows', toku: 'tokusatsu', books: 'books', anime: 'anime', manga: 'manga', guides: 'guides', magazines: 'magazines' }[t]} by ${col(t).made.toLowerCase()}`, '', x); }),
      tab === 'toku' && (x => x && block('', 'Most tokusatsu by franchise', '', x))(top('toku', 'series')),
      tab === 'anime' && (x => x && block('', 'Most anime by director', '', x))(top('anime', 'director')),
      runs.length > 0 && block('', 'Closest to complete', 'Sets and series you have started. The ones with the fewest left come first.', bars(runs.map(i => ({ name: i.title, n: i.series.have.length, of: i.series.total, text: `${i.series.have.length} of ${i.series.total}`, tip: `Missing ${App.ranges(App.missing(i.series))}`, go: () => itemView(i.id, -1) })))),
      block('', 'Added in the last 12 months', '', columns(months, x => `${x.long}: ${nItems(x.n, tab)}`)),
      tab === 'games' && guided.length > 0 && block('', 'Games with a guide', '', bars([{ name: 'You own the guide', n: guided.length, of: games.length, text: `${guided.length} of ${games.length}`, go: () => show('guides') }])))
  ];
}

/* ---------- Settings ---------- */
const THEMES = [['denim', 'Denim', '#3b5b8c', '#ffffff', '#2c4a78'], ['seaglass', 'Sea glass', '#bfe0da', '#ffffff', '#0b6358'], ['console', 'Console gray', '#d7d8e2', '#ffffff', '#5b43ab'], ['brick', 'Brick', '#a63a28', '#ffffff', '#a63a28'], ['midnight', 'Midnight', '#0f131b', '#1a202b', '#86b4ff'], ['plum', 'Plum', '#1d1224', '#2a1c33', '#ff9dbd']];
const web = (url, text) => h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, text);
function settingsView() {
  const S = App.settings, set = o => { Object.assign(S, o); App.saveSettings(); render(); };
  const key = (k, name, url) => h('div', { class: 'row', style: { flexWrap: 'nowrap' } }, h('input', { class: 'fld', type: 'password', autocomplete: 'off', 'aria-label': name + ' key', placeholder: 'Paste your free key', 'data-k': 'key:' + k, value: App.keys[k], onInput: e => { App.keys[k] = e.target.value.trim(); App.saveKeys(); } }), web(url, 'Get one'));
  const line = (a, b, c) => h('tr', null, h('th', { scope: 'row' }, a), h('td', null, b), h('td', null, c));
  return [
    h('h2', null, 'Settings'),
    h('section', { class: 'set first' }, h('h3', null, 'Colors'), h('div', { class: 'themes' }, THEMES.map(([id, name, a, b, c]) => h('button', { type: 'button', 'aria-pressed': String(S.theme === id), 'data-k': 'th:' + id, onClick: () => set({ theme: id }) }, h('i', { 'aria-hidden': 'true' }, h('b', { style: { background: a } }), h('u', { style: { background: b } }, h('s', { style: { background: c } }))), h('span', null, name))))),
    h('section', { class: 'set' }, h('h3', null, 'Your data'), h('p', { class: 'mute' }, 'Everything lives in this browser, on this computer. A backup is one small file with all your items, notes and lists, and it can be restored in any browser.'),
      h('div', { class: 'row' }, btn('Back up now', backup, 'go'), btn('Restore a backup', restore), btn('Export everything to Excel', () => { if (!App.data.items.length) return toast('There is nothing to export yet.'); App.excelAll(); toast('Excel file downloaded. Your notes are not in it.'); })),
      h('p', { class: 'mute' }, 'The Excel file has one tab for each collection. To export only some things, filter a collection and choose Export to Excel from its … menu.'),
      App.meta.backup && h('p', null, `Last backup: ${new Date(App.meta.backup).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' })}`)),
    imagesSection(),
    h('section', { class: 'set' }, h('h3', null, 'Tidying up'), (n => h('div', { class: 'row' }, h('span', null, n ? `${plural(n, 'item is', 'items are')} missing a year, maker or genre.` : 'Every item has its details filled in.'), n > 0 && btn('Show them', () => { go('all'); V.gap = true; render(); })))(App.data.items.filter(i => gaps(i).length).length),
      h('label', { class: 'tick' }, h('input', { type: 'checkbox', checked: !S.noAsk, 'data-k': 'ask', onChange: e => set({ noAsk: !e.target.checked }) }), 'Ask before deleting an item')),
    h('section', { class: 'set' }, h('h3', null, 'Filling in details'),
      h('label', { class: 'tick', style: { fontSize: '17px', fontWeight: 700 } }, h('input', { type: 'checkbox', checked: S.offline, 'data-k': 'offline', onChange: e => set({ offline: e.target.checked }) }), h('span', null, 'Offline mode', h('span', { class: 'mute', style: { display: 'block', fontSize: '15px', fontWeight: 400 } }, 'Never look anything up. Adding an item always opens the form you fill in yourself.'))),
      h('div', { class: 'keys two-keys' + (S.offline ? ' off' : '') }, field('RAWG key, for games', key('rawg', 'RAWG', 'https://rawg.io/apidocs')), field('TMDB key, for movies, TV and tokusatsu', key('tmdb', 'TMDB', 'https://www.themoviedb.org/settings/api'))),
      h('p', null, 'Anime, manga, books, game guides and CDs look things up without a key. Tokusatsu finds the big TV shows without one, and movies and covers with a TMDB key. You type magazines in yourself.'),
      h('p', { class: 'mute' }, 'Without a key, or when a source does not answer, you get the form to fill in yourself. Keys stay in this browser and are left out of your backup file. Only the title you search for is sent, and only while you are adding something or choosing a picture.')),
    h('section', { class: 'set' }, h('h3', null, 'Credits'),
      !S.offline && h('img', { src: 'https://www.themoviedb.org/assets/2/v4/logos/v2/blue_short-8e7b30f73a4020692ccca9c88bafe5dcb6f8a62a4c6bc55cd9ba82bb2cd95f6c.svg', alt: 'TMDB', width: 130, style: { background: '#fff', borderRadius: '4px', padding: '6px' }, onError: e => e.target.remove() }),
      h('p', { class: 'mute' }, 'This product uses the TMDB API but is not endorsed or certified by TMDB. Game details and pictures come from ', web('https://rawg.io', 'RAWG'), '; box art from the ', web('https://github.com/libretro-thumbnails/libretro-thumbnails', 'libretro thumbnails'), ' project, anime and manga from ', web('https://anilist.co', 'AniList'), ', music from ', web('https://musicbrainz.org', 'MusicBrainz'), ' and the ', web('https://coverartarchive.org', 'Cover Art Archive'), ', and books, guides and manga editions from ', web('https://openlibrary.org', 'Open Library'), '. The typeface is Instrument Sans.'))
  ];
}
function imagesSection() {
  const all = Object.keys(App.pics.used()).length, fresh = App.pics.fresh(), miss = App.pics.missing(), online = !App.settings.offline && App.data.items.some(i => i.picUrl && miss.includes(i.pic));
  return h('section', { class: 'set' }, h('h3', null, 'Your images'),
    h('p', { class: 'mute' }, 'Images are not in the backup. Download them now and then, and keep the Catalog images folder with your backups. It has a folder for each collection, with files named by title.'),
    miss.length > 0 && h('div', { class: 'note' }, h('span', { class: 'grow' }, `${plural(miss.length, 'image is', 'images are')} missing from this browser.`), btn('Choose your images folder', loadImages, 'go'), online && btn('Get online covers again', onlineImages)),
    h('div', { class: 'row' }, btn('Download images', downloadImages, fresh ? 'go' : ''), h('span', null, !all ? 'No images yet.' : fresh ? `${plural(fresh, 'image')} not downloaded yet.` : `All ${plural(all, 'image')} downloaded.`)),
    App.meta.images && h('p', null, `Last downloaded: ${new Date(App.meta.images).toLocaleString(undefined, { dateStyle: 'long', timeStyle: 'short' })}`));
}
function restore() {
  pickFile('.json,application/json', async file => {
    let b; try { b = App.readBackup(await file.text()); } catch (e) { return toast(e.message); }
    const n = b.data.items.length, when = b.when && !isNaN(new Date(b.when)) ? ` from ${new Date(b.when).toLocaleDateString(undefined, { dateStyle: 'long' })}` : '', have = App.data.items.length;
    const use = async () => { const ok = await App.useBackup(b); go('all'); toast(ok ? `Restored ${plural(n, 'item')}.` : `Restored ${plural(n, 'item')}, but this browser could not keep the pictures.`, true);
      const miss = ok ? App.pics.missing().length : 0;
      if (miss) confirmBox('Bring back your images?', `Restored ${plural(n, 'item')}. ${plural(miss, 'image is', 'images are')} not in this browser. Choose your Catalog images folder to bring them back, or do it later in Settings.`, 'Choose the folder', loadImages); };
    if (!have && !App.data.lists.length) return use();
    confirmBox('Replace what is here?', `The backup${when} has ${plural(n, 'item')} and ${plural(b.data.lists.length, 'list')}. It will replace the ${plural(have, 'item')} and ${plural(App.data.lists.length, 'list')} in this browser now.${b.lost ? ` ${plural(b.lost, 'damaged entry', 'damaged entries')} in the file will be skipped.` : ''}`, 'Replace', use, true);
  });
}

/* ---------- Go ---------- */
function render() { document.documentElement.dataset.th = App.settings.theme; renderSide(); renderMain(); }
App.onchange = () => { render(); views.filter(v => v.live && v.d.isConnected).forEach(v => { flushNotes(); v.draw(); }); };
document.addEventListener('keydown', e => {
  const mod = e.metaKey || e.ctrlKey, k = e.key.toLowerCase(), typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) && e.target.type !== 'checkbox';
  if (mod && k === 's') { e.preventDefault(); backup(); }
  else if (mod && k === 'z' && !typing && !views.some(v => !v.live)) { e.preventDefault(); flushNotes(); if (!(e.shiftKey ? App.redo() : App.undo())) toast(e.shiftKey ? 'Nothing to redo.' : 'Nothing to undo.'); }
  else if (mod && k === 'y' && !typing && !views.length) { e.preventDefault(); App.redo(); }
  else if (e.key === '/' && !typing && !mod && !views.length) { const q = document.querySelector('#main .q'); if (q) { e.preventDefault(); q.focus(); } }
});
render();
App.pics.load().then(render);
if (navigator.storage && navigator.storage.persist && App.data.items.length) navigator.storage.persist().catch(() => {});
})();
