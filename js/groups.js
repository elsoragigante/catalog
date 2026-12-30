/* The Catalog: grouping, and the numbers behind the statistics page. */
(function () {
'use strict';
const App = window.App;
const decade = i => i.year ? `${Math.floor(i.year / 10) * 10}s` : '';
const people = v => v ? v.split(/\s*,\s*/).filter(Boolean) : [''];
/* What a thing can be grouped by, and filtered by: the Filter menus come from the same lists. `time` keeps years in order. */
const BY = {
  by: { of: i => i.cat === 'cds' || i.kind === 'box' ? [i.by] : people(i.by) }, director: { name: 'Director', of: i => people(i.director) }, publisher: { name: 'Publisher', of: i => [i.publisher] }, genre: { name: 'Genre', of: i => [i.genre] }, series: { name: 'Series', of: i => [App.sagaOf(i).name] },
  format: { name: 'Format', of: i => [i.format] }, decade: { name: 'Decade', of: i => [decade(i)], time: true }, year: { name: 'Year', of: i => [i.year ? String(i.year) : ''], time: true }, cat: { name: 'Collection', of: i => [App.col(i.cat).name] }
};
const FOR = { all: ['cat', 'genre', 'decade'], games: ['format', 'series', 'by', 'genre', 'decade'], guides: ['publisher', 'by', 'genre', 'format', 'decade'], movies: ['by', 'genre', 'format', 'decade', 'year'], toku: ['series', 'by', 'director', 'genre', 'format', 'decade'], anime: ['by', 'director', 'genre', 'format', 'decade'], manga: ['by', 'publisher', 'genre', 'format', 'decade'], books: ['by', 'genre', 'format', 'decade'], cds: ['by', 'genre', 'format', 'decade'], magazines: ['by', 'genre', 'decade'] };
App.groupName = (tab, k) => k === 'by' ? App.col(tab).made : k === 'format' && tab === 'games' ? 'System' : k === 'series' ? App.sagaWord(tab) : BY[k].name;
App.groupsFor = tab => (FOR[tab] || ['genre', 'decade']).map(k => [k, App.groupName(tab, k)]);
App.groupOf = (i, k) => BY[k].of(i);
/* Spelling and accents do not make a new group, but a name that is all signs, like "!!!", is still a name. */
const same = App.sameName = s => App.low(s) || String(s || '').trim();
/* rows in, [{name, items}] out. Items with nothing filled in come last, under ''. */
App.group = (items, k, order) => {
  const m = new Map(), seen = new Map();
  for (const i of items) for (const raw of BY[k].of(i)) { const id = same(raw); if (!seen.has(id)) seen.set(id, raw); const n = seen.get(id); if (!m.has(n)) m.set(n, []); const a = m.get(n); if (a[a.length - 1] !== i) a.push(i); }
  const c = new Intl.Collator(undefined, { numeric: true }).compare, az = (a, b) => c(App.sortKey(a.name), App.sortKey(b.name));
  return [...m].map(([name, items]) => ({ name, items })).sort((a, b) => !a.name - !b.name || (order === 'most' ? b.items.length - a.items.length : 0) || az(a, b));
};
App.isTime = k => !!BY[k].time;
})();
