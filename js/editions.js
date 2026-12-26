/* The Catalog: DVD and Blu-ray sets it knows by heart, because no free database lists them.
   To add one, copy a line. `first` is the first episode of each set, `last` the last episode of all. Titles must match exactly. */
(function () {
'use strict';
const App = window.App;
App.EDITIONS = [
  { id: 'db-seasons-dvd', title: 'Dragon Ball', name: 'Season sets, DVD', format: 'DVD', publisher: 'Funimation', parts: 'seasons', first: [1, 32, 62, 93, 123], last: 153 },
  { id: 'dbz-seasons-dvd', title: 'Dragon Ball Z', name: 'Season sets, DVD', format: 'DVD', publisher: 'Funimation', parts: 'seasons', first: [1, 40, 75, 108, 140, 166, 195, 220, 254], last: 291 },
  { id: 'dbgt-seasons-dvd', title: 'Dragon Ball GT', name: 'Season sets, DVD', format: 'DVD', publisher: 'Funimation', parts: 'seasons', first: [1, 35], last: 64 },
  { id: 'bleach-sets-bluray', title: 'Bleach', name: 'Sets, Blu-ray', format: 'Blu-ray', publisher: 'Viz Media', parts: 'sets', first: [1, 28, 56, 84, 112, 140, 168, 196, 224, 252, 280, 309, 338], last: 366 }
];
App.editionsOf = title => { const k = App.titleKey(title); return k ? App.EDITIONS.filter(e => App.titleKey(e.title) === k) : []; };
/* "Episodes 62–92" for set 3, or ''. */
App.partText = (it, n) => { const e = it.edition && App.EDITIONS.find(x => x.id === it.edition); return e && it.series && it.series.total === e.first.length && n <= e.first.length ? `Episodes ${e.first[n - 1]}\u2013${n < e.first.length ? e.first[n] - 1 : e.last}` : ''; };
})();
