/* The Catalog: collections, the data itself, saving, undo, and "do I already have this?". */
(function () {
'use strict';
const App = window.App = window.App || {};

/* ---------- Collections ----------
   Items point at a collection by id. A later version can let you add your own:
   the data file already carries an (empty) `collections` list for them. */
App.COLLECTIONS = [
  { id: 'games', name: 'Games', one: 'game', made: 'Developer', done: 'Beaten', left: 'Only games I have not beaten', ratio: '5 / 7', source: 'games',
    formats: ['NES', 'SNES', 'N64', 'GameCube', 'Wii', 'Switch', 'Game Boy', 'Game Boy Color', 'GBA', 'Nintendo DS', 'Nintendo 3DS', 'Master System', 'Genesis', 'Sega CD', 'Saturn', 'Dreamcast', 'Game Gear', 'PlayStation', 'PlayStation 2', 'PlayStation 3', 'PlayStation 4', 'PlayStation 5', 'PSP', 'PS Vita', 'Xbox', 'Xbox 360', 'Atari 2600', 'TurboGrafx-16', 'Neo Geo', 'PC'],
    genres: ['Action', 'Adventure', 'Fighting', 'Platformer', 'Puzzle', 'Racing', 'RPG', 'Shooter', 'Sports', 'Strategy'] },
  { id: 'guides', name: 'Game Guides', one: 'game guide', made: 'Author', done: 'Read', left: 'Only guides I have not read', ratio: '3 / 4', source: 'openlibrary',
    formats: ['Paperback', 'Hardcover', 'Magazine'], genres: ['Strategy guide', 'Player\u2019s guide', 'Hint book', 'Art book'] },
  { id: 'movies', name: 'Movies and TV', one: 'movie', made: 'Director', done: 'Watched', left: 'Only movies I have not watched', ratio: '5 / 7', source: 'tmdb', kinds: true,
    formats: ['DVD', 'Blu-ray', '4K Blu-ray', 'VHS', 'LaserDisc'],
    genres: ['Action', 'Animation', 'Comedy', 'Crime', 'Documentary', 'Drama', 'Fantasy', 'Horror', 'Martial arts', 'Mystery', 'Romance', 'Science fiction', 'Thriller', 'War', 'Western'] },
  { id: 'toku', name: 'Tokusatsu', one: 'tokusatsu disc', made: 'Studio', done: 'Watched', left: 'Only tokusatsu I have not watched', ratio: '5 / 7', source: 'toku', kinds: true, saga: 'Franchise',
    formats: ['DVD', 'Blu-ray', '4K Blu-ray', 'VHS', 'LaserDisc'],
    genres: ['Superhero', 'Giant hero', 'Kaiju', 'Action', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Martial arts', 'Science fiction'] },
  { id: 'anime', name: 'Anime', one: 'anime', made: 'Studio', done: 'Watched', left: 'Only anime I have not watched', ratio: '5 / 7', source: 'anilist', parts: 'volumes',
    formats: ['DVD', 'Blu-ray', '4K Blu-ray', 'VHS', 'LaserDisc'],
    genres: ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 'Mecha', 'Mystery', 'Romance', 'Science fiction', 'Slice of life', 'Sports'] },
  { id: 'manga', name: 'Manga', one: 'manga', made: 'Author', done: 'Read', left: 'Only manga I have not read', ratio: '2 / 3', source: 'manga', parts: 'volumes',
    formats: ['Manga', 'Omnibus', 'Deluxe hardcover'],
    genres: ['Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Historical', 'Horror', 'Mystery', 'Romance', 'Science fiction', 'Slice of life', 'Sports'] },
  { id: 'books', name: 'Books', one: 'book', made: 'Author', done: 'Read', left: 'Only books I have not read', ratio: '2 / 3', source: 'openlibrary',
    formats: ['Paperback', 'Hardcover'],
    genres: ['Biography', 'Crime', 'Fantasy', 'Fiction', 'History', 'Horror', 'Humor', 'Mystery', 'Nonfiction', 'Science', 'Science fiction', 'Thriller'] },
  { id: 'cds', name: 'CDs', one: 'CD', made: 'Artist', done: 'Listened to', left: 'Only CDs I have not listened to', ratio: '1 / 1', source: 'musicbrainz',
    formats: ['CD', 'Vinyl', 'Cassette'],
    genres: ['Ambient', 'Blues', 'Classical', 'Country', 'Electronic', 'Folk', 'Hip hop', 'Jazz', 'Metal', 'Pop', 'Punk', 'R&B', 'Rock', 'Soul', 'Soundtrack', 'Trip hop'] },
  { id: 'magazines', name: 'Magazines', one: 'magazine', made: 'Publisher', done: 'Read', left: 'Only magazines I have not read', ratio: '3 / 4', source: '', parts: 'issues',
    formats: ['Magazine'], genres: ['Games', 'Film', 'Music', 'Science', 'Comics', 'Computers'] }
];
App.col = id => App.COLLECTIONS.find(c => c.id === id) || { id, name: 'Other', one: 'item', made: 'Made by', done: 'Finished', left: 'Only things I have not finished', ratio: '3 / 4', source: '', formats: ['Other'], genres: [] };
App.notDone = c => 'Not ' + c.done.toLowerCase();
/* Movies, TV shows and box sets of movies, all in one collection. Movies and TV is one of these, Tokusatsu is another. */
App.hasKinds = cat => !!App.col(cat).kinds;
App.hasDirector = cat => cat === 'anime' || cat === 'toku';
/* Games go in a series, tokusatsu in a franchise. */
App.hasSaga = cat => cat === 'games' || cat === 'toku';
App.sagaWord = cat => App.col(cat).saga || 'Series';
App.madeBy = it => it.cat === 'toku' ? 'Studio' : it.kind === 'tv' ? 'Created by' : it.kind === 'box' ? 'Studio' : App.col(it.cat).made;
/* Discs come out as seasons, volumes, sets and so on, so an item can say which. */
App.PARTS = ['volumes', 'seasons', 'sets', 'box sets', 'discs', 'parts'];
App.partsWord = it => it.partsName ? it.partsName : it.cat === 'magazines' ? 'issues' : it.kind === 'tv' && it.cat !== 'toku' ? 'seasons' : 'volumes';
/* Things that come in numbered parts: manga volumes, magazine issues, TV seasons. */
App.hasParts = it => !!App.col(it.cat).parts || App.hasKinds(it.cat) && it.kind === 'tv';
App.CONDITIONS = ['New', 'Like new', 'Very good', 'Good', 'Fair', 'Complete', 'With case', 'Disc or cart only'];

/* ---------- Text ---------- */
const low = App.low = s => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/['\u2019]/g, '').replace(/&/g, ' and ').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12, xiii: 13, xiv: 14, xv: 15 };
/* "Shawscope Vol. 1" and "Shawscope Volume One" come out the same. */
const key = App.titleKey = s => {
  const words = low(s).split(' ').map(w => w === 'vol' ? 'volume' : Object.prototype.hasOwnProperty.call(NUM, w) ? String(NUM[w]) : w);
  if (words.length > 1 && /^(the|a|an)$/.test(words[0])) words.shift();
  return words.join(' ');
};
App.sortKey = s => low(s).replace(/^(the|a|an) (?=.)/, '');
App.plural = (n, one, many) => `${n.toLocaleString()} ${n === 1 ? one : many || one + 's'}`;
App.ranges = list => {
  const a = [...new Set(list)].sort((x, y) => x - y), out = [];
  for (let i = 0; i < a.length;) { let j = i; while (a[j + 1] === a[j] + 1) j++; out.push(i === j ? `${a[i]}` : `${a[i]}${j === i + 1 ? ', ' : '\u2013'}${a[j]}`); i = j + 1; }
  return out.join(', ');
};
App.parseRanges = (text, max) => {
  const out = new Set();
  for (const part of String(text).split(/[,;\s]+(?![-\u2013])/)) {
    const m = part.match(/^(\d+)\s*(?:[-\u2013]\s*(\d+))?$/);
    if (!m) continue;
    for (let n = +m[1], end = Math.min(+(m[2] || m[1]), max); n <= end; n++) if (n >= 1) out.add(n);
  }
  return [...out].sort((a, b) => a - b);
};
App.missing = s => Array.from({ length: s.total }, (_, i) => i + 1).filter(n => !s.have.includes(n));
App.parseFilms = (text, before) => String(text).split('\n').map(l => l.trim()).filter(Boolean).slice(0, 500).map(l => {
  const m = l.match(/^(.*\S)\s*\((\d{4})\)$/), title = m ? m[1] : l, year = m ? +m[2] : '';
  const old = (before || []).find(f => key(f.title) === key(title));
  return { title, year: year || (old ? old.year : ''), done: old ? old.done : false };
});
App.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
App.today = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
App.webUrl = u => { try { return new URL(u).protocol === 'https:' ? String(u) : ''; } catch (e) { return ''; } };

/* ---------- Shape of the data ---------- */
/* 2 added game guides, the game a guide goes with, and names for the parts of a series. 3 added anime directors. 4 added the series a game is in (`saga`, because `series` is the numbered parts) and its place there. 5 added tokusatsu, which has kinds, box sets and a franchise (kept in `saga`). Older data loads as it is. */
App.VERSION = 5;
const str = (v, n) => typeof v === 'string' ? v.slice(0, n || 500) : typeof v === 'number' ? String(v) : '';
const int = (v, a, b) => { const n = Math.floor(Number(v)); return v !== '' && v != null && n >= a && n <= b ? n : ''; };
const cleanItem = App.cleanItem = r => {
  if (!r || typeof r !== 'object' || !str(r.title).trim()) return null;
  const cat = str(r.cat, 60) || 'games', total = r.series ? int(r.series.total, 1, 999) : '';
  const films = Array.isArray(r.films) ? r.films.filter(f => f && str(f.title).trim()).slice(0, 500).map(f => ({ title: str(f.title).trim(), year: int(f.year, 1000, 2999), done: !!f.done })) : null;
  const kind = !App.hasKinds(cat) ? '' : r.kind === 'box' ? 'box' : r.kind === 'tv' ? 'tv' : '';
  return {
    id: str(r.id, 60) || App.uid(), cat, kind, title: str(r.title).trim(), format: str(r.format, 80).trim(), year: int(r.year, 1000, 2999),
    by: str(r.by).trim(), director: App.hasDirector(cat) ? str(r.director).trim() : '', publisher: str(r.publisher).trim(), genre: str(r.genre, 80).trim(), condition: str(r.condition, 80),
    owned: r.owned !== false, done: !!r.done, notes: str(r.notes, 20000), max: Number(r.max) > 0 ? Math.min(Number(r.max), 1e7) : '',
    series: total ? { total, have: Array.isArray(r.series.have) ? [...new Set(r.series.have.filter(n => Number.isInteger(n) && n >= 1 && n <= total))].sort((a, b) => a - b) : [] } : null,
    partsName: total && App.PARTS.includes(r.partsName) ? r.partsName : '', edition: total ? str(r.edition, 60) : '', game: cat === 'guides' ? str(r.game, 60) : '',
    saga: App.hasSaga(cat) ? str(r.saga, 80).trim() : '', place: cat === 'games' && r.place !== '' && r.place != null && Number(r.place) >= 0 && Number(r.place) <= 999 ? Number(r.place) : '',
    films: kind === 'box' ? films || [] : null, pic: str(r.pic, 60), picUrl: App.webUrl(r.picUrl),
    src: r.src && App.webUrl(r.src.url) ? { name: str(r.src.name, 60), url: App.webUrl(r.src.url) } : null,
    added: str(r.added, 40) || new Date().toISOString()
  };
};
const cleanData = App.cleanData = d => {
  const seen = new Set(), items = (Array.isArray(d.items) ? d.items : []).map(cleanItem).filter(i => i && !seen.has(i.id) && seen.add(i.id));
  const lists = (Array.isArray(d.lists) ? d.lists : []).filter(l => l && str(l.name).trim()).map(l => ({
    id: str(l.id, 60) || App.uid(), name: str(l.name, 200).trim(), about: str(l.about, 1000), marks: !!l.marks,
    entries: (Array.isArray(l.entries) ? l.entries : []).filter(e => e && (seen.has(e.item) || str(e.text).trim())).map(e => ({ id: str(e.id, 60) || App.uid(), item: seen.has(e.item) ? e.item : '', text: str(e.text), note: str(e.note, 2000), done: !!e.done }))
  }));
  return { items, lists, collections: Array.isArray(d.collections) ? d.collections : [] };
};
const isDone = App.isDone = it => it.films ? it.films.length > 0 && it.films.every(f => f.done) : it.done;

/* ---------- Saving ---------- */
const K = App.KEYS = { data: 'theCatalog.data', meta: 'theCatalog.meta', set: 'theCatalog.settings', keys: 'theCatalog.keys', bad: 'theCatalog.unreadable' };
const read = (k, dflt) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : dflt; } catch (e) { return dflt; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); App.saveProblem = ''; return true; } catch (e) { App.saveProblem = 'This browser could not save your last change. Its storage may be full. Back up now so you do not lose it.'; return false; } };

App.loadedOk = true;
const loadData = () => {
  let raw = null;
  try { raw = localStorage.getItem(K.data); } catch (e) { App.loadedOk = false; App.saveProblem = 'This browser is not letting the Catalog save. Private windows and strict settings can cause that.'; }
  if (!raw) return cleanData({});
  try {
    const v = JSON.parse(raw);
    if (v.version > App.VERSION) { App.loadedOk = false; App.readOnly = true; App.saveProblem = 'This data was saved by a newer version of the Catalog. Open it with that version. Nothing you do here will be saved.'; }
    return cleanData(v);
  } catch (e) {
    App.loadedOk = false;
    try { localStorage.setItem(K.bad, raw); } catch (e2) { /* nothing more to do */ }
    App.saveProblem = 'Your saved data could not be read, so the Catalog opened empty. Restore your last backup in Settings.';
    return cleanData({});
  }
};
App.data = loadData();
App.settings = Object.assign({ theme: 'denim', offline: false, keepOpen: false }, read(K.set, {}));
App.keys = Object.assign({ rawg: '', tmdb: '' }, read(K.keys, {}));
App.meta = Object.assign({ changes: 0, since: '', backup: '', later: '', images: '' }, read(K.meta, {}));
App.saveSettings = () => write(K.set, App.settings);
App.saveKeys = () => write(K.keys, App.keys);
const saveMeta = () => write(K.meta, App.meta);
const saveData = () => App.readOnly ? false : write(K.data, Object.assign({ app: 'catalog', version: App.VERSION }, App.data));

const undo = [], redo = [];
App.onchange = () => {};
/* Every change goes through here with a fresh `data`, never an edited one, so undo only has to keep the old. */
App.commit = (next, opts) => {
  opts = opts || {};
  if (!opts.quiet) { undo.push(App.data); if (undo.length > 60) undo.shift(); redo.length = 0; }
  App.data = Object.assign({}, App.data, next);
  const ok = saveData();
  if (!opts.quiet) { App.meta.changes++; if (!App.meta.since) App.meta.since = new Date().toISOString(); saveMeta(); }
  if (!ok || !opts.still) App.onchange();
};
const step = (from, to) => { if (!from.length) return false; to.push(App.data); App.data = from.pop(); App.meta.changes++; saveData(); saveMeta(); App.onchange(); return true; };
App.undo = () => step(undo, redo);
App.redo = () => step(redo, undo);
App.backedUp = () => { App.meta = Object.assign({}, App.meta, { changes: 0, since: '', backup: new Date().toISOString(), later: '' }); saveMeta(); App.onchange(); };
App.imagesSaved = when => { App.meta.images = when || new Date().toISOString(); saveMeta(); App.onchange(); };
App.backupDue = () => {
  const m = App.meta, from = m.backup && m.since && m.backup > m.since ? m.backup : m.since;
  if (!m.changes || !from || m.later === App.today()) return 0;
  const days = Math.floor((Date.now() - new Date(from)) / 864e5);
  return days >= 7 ? days : 0;
};
App.later = () => { App.meta.later = App.today(); saveMeta(); App.onchange(); };
/* The same catalog open in another tab. */
window.addEventListener('storage', e => {
  if (e.key === K.data && e.newValue) { App.data = loadData(); undo.length = redo.length = 0; App.meta = Object.assign(App.meta, read(K.meta, {})); App.onchange(); }
  if (e.key === K.meta) { App.meta = Object.assign(App.meta, read(K.meta, {})); App.onchange(); }
  if (e.key === K.set) { App.settings = Object.assign(App.settings, read(K.set, {})); App.onchange(); }
});

/* ---------- Changing things ---------- */
App.item = id => App.data.items.find(i => i.id === id);
/* The game a guide goes with: the one that was picked, or else the longest game title found whole in the guide's title.
   A number right after it means a different game: "Final Fantasy" is not the game in "Final Fantasy X". */
const inText = s => key('zz ' + s).slice(3);
let links = { items: null };
const gameKeys = () => { if (links.items !== App.data.items) links = { items: App.data.items, games: App.data.items.filter(i => i.cat === 'games').map(item => ({ item, k: key(item.title) })).sort((x, y) => y.k.length - x.k.length || y.item.owned - x.item.owned), guides: null }; return links; };
App.gameIn = title => { const t = ` ${inText(title)} `; const g = gameKeys().games.find(({ k }) => { const at = k ? t.indexOf(` ${k} `) : -1; return at >= 0 && !/^\d{1,2} /.test(t.slice(at + k.length + 2)); }); return g && g.item; };
App.gameOf = guide => guide.game === 'none' ? undefined : App.data.items.find(i => i.id === guide.game && i.cat === 'games') || App.gameIn(guide.title);
/* Every guide for this game. The same game on another system counts too. */
App.guidesFor = game => {
  const l = gameKeys();
  if (!l.guides) { l.guides = new Map(); for (const i of l.items) if (i.cat === 'guides') { const g = App.gameOf(i); if (g) { const k = key(g.title); l.guides.set(k, [...(l.guides.get(k) || []), i]); } } }
  return (l.guides.get(key(game.title)) || []).slice().sort((x, y) => y.owned - x.owned);
};
/* A list that marks things finished always agrees with the item itself. */
const syncLists = (lists, id, done) => lists.map(l => l.marks && l.entries.some(e => e.item === id && e.done !== done) ? Object.assign({}, l, { entries: l.entries.map(e => e.item === id ? Object.assign({}, e, { done }) : e) }) : l);
App.patch = (id, change, opts) => {
  const items = App.data.items.map(i => i.id === id ? Object.assign({}, i, change) : i), it = items.find(i => i.id === id);
  if (it) App.commit({ items, lists: syncLists(App.data.lists, id, isDone(it)) }, opts);
};
App.add = (item, entry) => {
  const it = cleanItem(item); let lists = App.data.lists;
  if (entry) lists = lists.map(l => l.id === entry.list ? Object.assign({}, l, { entries: l.entries.map(e => e.id === entry.id ? Object.assign({}, e, { item: it.id }) : e) }) : l);
  App.commit({ items: [...App.data.items, it], lists: syncLists(lists, it.id, isDone(it)) });
  return it;
};
/* List entries for a deleted item stay, as plain words, so their notes are not lost. */
App.remove = id => { const it = App.item(id); App.commit({ items: App.data.items.filter(i => i.id !== id), lists: App.data.lists.map(l => Object.assign({}, l, { entries: l.entries.map(e => e.item === id ? Object.assign({}, e, { item: '', text: it.title }) : e) })) }); };
App.patchList = (id, change, opts) => App.commit({ lists: App.data.lists.map(l => l.id === id ? Object.assign({}, l, change) : l) }, opts);
App.tick = (list, entryId) => {
  const e = list.entries.find(x => x.id === entryId), done = !e.done;
  let lists = App.data.lists.map(l => l.id === list.id ? Object.assign({}, l, { entries: l.entries.map(x => x.id === entryId ? Object.assign({}, x, { done }) : x) }) : l), items = App.data.items;
  if (list.marks && e.item) {
    items = items.map(i => i.id !== e.item ? i : Object.assign({}, i, i.films ? { films: i.films.map(f => Object.assign({}, f, { done })) } : { done }));
    lists = syncLists(lists, e.item, done);
  }
  App.commit({ items, lists });
};

/* ---------- Do I already have this? ---------- */
const alike = (a, b) => { const x = low(a), y = low(b); if (!x || !y) return true; const w = new Set(x.split(' ').filter(t => t.length > 2)); return x === y || y.split(' ').some(t => w.has(t)); };
/* A tokusatsu movie may be filed under Movies and TV, so those two count as one place to look. */
const kin = (a, b) => a === b || App.hasKinds(a) && App.hasKinds(b);
const near = (a, b) => !a || !b || Math.abs(a - b) <= 1;
/* probe: {title, cat, by, year, format, id}. Returns what is already in the catalog, closest first. */
App.matches = probe => {
  const k = key(probe.title); if (!k) return [];
  const out = [];
  for (const it of App.data.items) {
    if (it.id === probe.id) continue;
    if (key(it.title) === k) {
      const same = kin(it.cat, probe.cat);
      if (!same && [it.cat, probe.cat].sort().join() === 'games,guides') continue;
      const other = same && ((it.cat === 'cds' || it.cat === 'books' || it.cat === 'guides') && !alike(it.by, probe.by) || App.hasKinds(it.cat) && !near(it.year, probe.year));
      if (!other) out.push({ item: it, same, rank: (same ? 0 : 4) + (it.owned ? 0 : 1) + (probe.format && it.format !== probe.format ? .5 : 0) });
    }
    if (it.films) for (const f of it.films) if (key(f.title) === k && (!App.hasKinds(probe.cat) || near(f.year, probe.year))) out.push({ item: it, film: f, same: App.hasKinds(probe.cat), rank: (App.hasKinds(probe.cat) ? 0 : 4) + (it.owned ? .2 : 1.2) });
  }
  return out.sort((a, b) => a.rank - b.rank);
};
const A = w => /^[aeiou]/i.test(w) ? 'an ' + w : 'a ' + w;
App.matchText = (m, short) => {
  const it = m.item, noun = it.kind === 'tv' ? 'TV show' : it.kind === 'box' ? 'box set' : App.col(it.cat).one, on = `on ${it.format}`;
  const where = m.film ? `in ${it.title}` : ['manga', 'books', 'guides', 'magazines'].includes(it.cat) ? (it.format && it.format !== 'Manga' && it.format !== 'Magazine' ? `in ${it.format.toLowerCase()}` : '') : it.format ? on : '';
  const tail = where ? ' ' + where : '';
  if (!m.same) return it.owned ? `You own ${A(noun)} with this title` : `${A(noun).replace(/^a/, 'A')} with this title is on your wish list`;
  if (it.owned) return `You own this${tail}`;
  return short ? 'On your wish list' : `This is already on your wish list${tail}`;
};
})();
