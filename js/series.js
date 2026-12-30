/* The Catalog: which series a game belongs to, and where it goes in it.
   Worked out from the title, so games you already have need nothing filled in. What you type in Edit wins. */
(function () {
'use strict';
const App = window.App, low = App.low;

/* Series it knows by heart. To add one, copy a line. The first name is what the group is called; the rest are other ways its titles start.
   A number after the name is found by itself, so list only the exceptions in `at`: words in the title, and the place they get.
   null means no number, which puts it after the numbered ones, by release year.
   years: the whole series goes by release year.   x: a lone X means ten.   on: numbers that were different on one system. */
const at = (names, places, more) => Object.assign({ names, at: places }, more), yearly = (...names) => ({ names, at: {}, years: true }), plain = (...names) => ({ names, at: {} });
App.SERIES = [
  /* Collections of older games go where the first game in them goes. */
  at(['Final Fantasy'], { origins: 1, chronicles: 4, 'crystal chronicles': null, anthology: 5, tactics: 9.5, 'lightning returns': 13.3 }, { x: true, on: { SNES: { 2: 4, 3: 6 } } }),
  at(['Dragon Quest', 'Dragon Warrior'], {}, { x: true }),
  at(['Chrono', 'Chrono Trigger', 'Chrono Cross'], { 'chrono trigger': 1, 'chrono cross': 2 }),
  at(['Kingdom Hearts'], { 'chain of memories': 1.5, 'hd 1 5': 1, 'hd 2 5': 2, '358 2 days': 2.1, 'birth by sleep': 2.2, 're coded': 2.3, 'dream drop distance': 2.4, 'hd 2 8': 2.8 }),
  at(['Persona', 'Shin Megami Tensei: Persona', 'Revelations: Persona'], {}),
  at(['Shin Megami Tensei'], { nocturne: 3 }),
  yearly('Tales', 'Tales of'),
  at(['Star Ocean'], { 'first departure': 1, 'second story': 2, 'second evolution': 2, 'blue sphere': 2.5, 'till the end of time': 3, 'last hope': 4, 'integrity and faithlessness': 5, 'divine force': 6 }),
  at(['Ys'], { origin: 0, 'ark of napishtim': 6, 'oath in felghana': 3, 'memories of celceta': 4, book: 1, books: 1 }, { x: true }),
  at(['Lunar', 'Lunar: The Silver Star', 'Lunar: Silver Star', 'Lunar 2', 'Lunar: Eternal Blue', 'Lunar: Dragon Song', 'Lunar Legend'], { 'silver star': 1, 'lunar legend': 1, 'eternal blue': 2, 'dragon song': null }),
  at(['Arc the Lad'], { collection: 1, 'twilight of the spirits': 4, 'end of darkness': 5 }),
  at(['Shadow Hearts'], { covenant: 2, 'from the new world': 3 }),
  at(['Valkyrie Profile'], { lenneth: 1, silmeria: 2 }),
  at(['Wild Arms'], { 'alter code f': 1 }),
  at(['.hack', '.hack//Infection', '.hack//Mutation', '.hack//Outbreak', '.hack//Quarantine', '.hack//G.U.', 'Dot Hack'], { infection: 1, mutation: 2, outbreak: 3, quarantine: 4, 'g u vol 1': 5, 'g u vol 2': 6, 'g u vol 3': 7, 'g u last recode': 5 }),
  at(['EarthBound', 'Mother', 'Mother 3'], { beginnings: 1, earthbound: 2 }),
  at(['Golden Sun'], { 'lost age': 2, 'dark dawn': 3 }),
  at(['Baten Kaitos'], { 'eternal wings': 1, origins: 2 }),
  at(['Etrian Odyssey'], {}, { x: true }),
  yearly('Mana', 'Secret of Mana', 'Trials of Mana', 'Legend of Mana', 'Sword of Mana', 'Children of Mana', 'Dawn of Mana', 'Heroes of Mana', 'Visions of Mana'),
  yearly('SaGa', 'SaGa Frontier', 'Romancing SaGa', 'Unlimited Saga', 'SaGa Scarlet Grace'),
  yearly('The Legend of Heroes', 'Trails of Cold Steel', 'Trails in the Sky'),
  yearly('Pok\u00e9mon'), yearly('Ogre Battle', 'Tactics Ogre'), yearly('Fire Emblem'),
  plain('Suikoden'), plain('Breath of Fire'), plain('Grandia'), plain('Phantasy Star'), plain('Xenosaga'), plain('Xenoblade Chronicles'), plain('Front Mission'), plain('Parasite Eve'), at(['Disgaea'], { 'hour of darkness': 1, 'afternoon of darkness': 1 }), plain('Shining Force'), plain('Drakengard'), plain('Digimon World'), plain('Monster Hunter'), plain('Harvest Moon'), plain('Rune Factory'), plain('Dark Cloud'), plain('Dark Souls'), plain('Wizardry'), plain('Ultima'), plain('Alundra'),

  at(['Super Mario', 'Super Mario Bros.', 'New Super Mario Bros.'], { 'new super mario bros': null, 'new super mario bros 2': null }),
  yearly('Mario Kart', 'Super Mario Kart'), yearly('Mario Tennis'), yearly('Mario Golf'), yearly('Paper Mario'), yearly('Mario & Luigi'),
  at(['Mario Party', 'Super Mario Party'], { 'super mario party': null }),
  at(['The Legend of Zelda', 'Zelda'], {}),
  at(['Metroid', 'Super Metroid'], { 'super metroid': 3, 'metroid fusion': 4, 'metroid dread': 5, 'zero mission': 1, 'samus returns': 2 }),
  plain('Donkey Kong Country'), plain('Donkey Kong'), yearly('Kirby', 'Kirby\u2019s'), plain('Star Fox'), plain('Pikmin'), plain('Luigi\u2019s Mansion'), yearly('F-Zero'), yearly('WarioWare'), yearly('Wario Land'), yearly('Super Smash Bros.'), yearly('Animal Crossing'), yearly('Punch-Out!!'),
  at(['Advance Wars'], { 'black hole rising': 2, 'dual strike': 3, 'days of ruin': 4 }),
  at(['Banjo-Kazooie', 'Banjo-Tooie'], { tooie: 2, 'nuts and bolts': 3 }),
  at(['Mega Man X'], { 'maverick hunter': 1 }), plain('Mega Man Zero'), plain('Mega Man Battle Network'), plain('Mega Man Star Force'), at(['Mega Man Legends', 'The Misadventures of Tron Bonne'], { 'tron bonne': null }), plain('Mega Man'),
  at(['Castlevania', 'Super Castlevania'], {}),
  at(['Contra', 'Super Contra', 'Super C'], { 'super contra': 2, 'super c': 2 }),
  at(['Sonic the Hedgehog', 'Sonic'], { 'sonic cd': 2.5, 'sonic and knuckles': 3.5 }),
  at(['Panzer Dragoon'], { zwei: 2, saga: 3, orta: 4 }),
  plain('Streets of Rage'), plain('Golden Axe'), plain('Thunder Force'), plain('Gradius'), plain('R-Type'), plain('Double Dragon'), plain('Ninja Gaiden'), yearly('Bomberman', 'Super Bomberman'), plain('Shenmue'), plain('Crazy Taxi'), plain('Virtua Fighter'), plain('Virtua Cop'), plain('The House of the Dead'), plain('Time Crisis'), plain('Space Channel 5'),

  yearly('Metal Gear', 'Metal Gear Solid'),
  at(['Resident Evil'], { zero: 0, 'code veronica': 3.5, village: 8, 'directors cut': 1 }),
  at(['Silent Hill'], { origins: 0 }),
  at(['Grand Theft Auto', 'GTA'], { 'london 1969': 1.5, 'vice city': 3.1, 'san andreas': 3.2, 'liberty city stories': 3.3, 'vice city stories': 3.4, trilogy: 3, 'episodes from liberty city': 4.1, 'chinatown wars': 4.2 }),
  at(['Onimusha'], { warlords: 1, 'dawn of dreams': 4, 'blade warriors': null }),
  at(['Armored Core'], { 'project phantasma': 1.1, 'master of arena': 1.2, 'another age': 2.1, 'silent line': 3.1, nexus: 3.2, 'nine breaker': 3.3, 'last raven': 3.4, 'for answer': 4.1 }),
  at(['Ace Combat', 'Air Combat'], {}),
  at(['Spyro'], { 'spyro the dragon': 1, 'riptos rage': 2, 'year of the dragon': 3 }),
  at(['Crash Bandicoot', 'Crash Team Racing', 'Crash Nitro Kart', 'Crash Tag Team Racing', 'Crash Bash'], { 'team racing': null, 'nitro kart': null, 'tag team racing': null, 'crash bash': null }),
  at(['Jak and Daxter', 'Jak', 'Daxter'], { 'precursor legacy': 1, 'jak x': 4, 'lost frontier': null, daxter: null, 'jak and daxter collection': 1 }),
  at(['Ratchet & Clank'], { 'going commando': 2, 'up your arsenal': 3, deadlocked: 4 }),
  at(['Sly Cooper', 'Sly'], { 'thievius raccoonus': 1, 'thieves in time': 4 }),
  at(['Uncharted'], { 'drakes fortune': 1, 'nathan drake collection': 1, 'lost legacy': 4.5 }),
  at(['Ridge Racer', 'Rage Racer'], { revolution: 2, 'rage racer': 3, 'type 4': 4 }),
  at(['Burnout'], { revenge: 4, paradise: 5 }),
  at(['Wipeout'], { xl: 2, 2097: 2 }),
  at(['Assassin\u2019s Creed'], { brotherhood: 2.1, revelations: 2.2, liberation: 3.1 }),
  at(['Fallout'], { 'new vegas': 3.5 }), at(['The Elder Scrolls'], { morrowind: 3, oblivion: 4, skyrim: 5 }), at(['Dragon Age'], { origins: 1, inquisition: 3 }), at(['BioShock'], { infinite: 3 }), at(['Borderlands'], { 'pre sequel': 2.5 }), at(['Halo'], { 'combat evolved': 1, odst: 3.5 }),
  at(['Ace Attorney', 'Phoenix Wright: Ace Attorney', 'Apollo Justice'], { 'attorney trilogy': 1, 'justice for all': 2, 'trials and tribulations': 3, 'apollo justice': 4, 'dual destinies': 5, 'spirit of justice': 6, investigations: null }),
  yearly('Legacy of Kain', 'Blood Omen', 'Soul Reaver'), yearly('Oddworld'), yearly('Prince of Persia'), yearly('Splinter Cell'), yearly('Rainbow Six'), yearly('Ghost Recon'), yearly('Call of Duty'), yearly('Medal of Honor'), yearly('Battlefield'), yearly('Professor Layton'), yearly('Katamari', 'Katamari Damacy', 'We Love Katamari', 'Me & My Katamari', 'Beautiful Katamari'),
  plain('Tomb Raider'), plain('Gran Turismo'), plain('Twisted Metal'), at(['Need for Speed'], { 'v rally': null, 'high stakes': 4, 'porsche unleashed': 5 }), plain('Devil May Cry'), plain('Dino Crisis'), plain('Clock Tower'), plain('Fatal Frame'), at(['Tenchu'], { 'stealth assassins': 1, 'birth of the stealth assassins': 2, 'wrath of heaven': 3 }), plain('Syphon Filter'), plain('God of War'), plain('Mass Effect'), plain('Dead Space'), plain('Gears of War'), plain('Diablo'), plain('Doom'), plain('Quake'), plain('Rayman'), plain('Ape Escape'), at(['Klonoa'], { 'door to phantomile': 1 }), plain('Tony Hawk', 'Tony Hawk\u2019s', 'Tony Hawk\u2019s Pro Skater'), plain('Guitar Hero'), plain('Rock Band'), plain('LittleBigPlanet'), plain('Dynasty Warriors'), plain('Samurai Warriors'),
  at(['Romance of the Three Kingdoms'], {}, { x: true }),

  at(['Marvel vs. Capcom', 'X-Men vs. Street Fighter', 'Marvel Super Heroes vs. Street Fighter'], { 'x men vs street fighter': 0, 'marvel super heroes vs street fighter': 0 }),
  plain('Street Fighter'), at(['Mortal Kombat'], { trilogy: 3.5 }, { x: true }), plain('Tekken'), at(['Soulcalibur', 'Soul Calibur', 'Soul Blade'], { 'soul blade': 0 }), plain('Dead or Alive'), yearly('The King of Fighters'), plain('Fatal Fury'), plain('Samurai Shodown'), yearly('Guilty Gear'), plain('Bloody Roar'),
  /* Names with a number that is not a place, and names that only start like a series above. */
  plain('Ben 10'), plain('Big Hero 6'), plain('Doom Troopers'), plain('Uncharted Waters'),
  yearly('Madden NFL', 'Madden', 'John Madden Football'), yearly('FIFA'), yearly('NBA Live'), yearly('NBA 2K'), yearly('NFL 2K'), yearly('NHL'), yearly('NBA Jam'), yearly('NFL Blitz')
];

const LAST = 1e6, bare = s => App.sortKey(s);
/* Longest name first, so Mega Man X is not taken for Mega Man. The names in VAGUE are for the group only: too many other titles start with them. */
const VAGUE = new Set(['chrono', 'tales', 'lunar', 'hack', 'mana', 'saga', 'mother', 'katamari']);
const NAMES = App.SERIES.flatMap(s => { s.places = Object.entries(s.at).sort((a, b) => b[0].length - a[0].length); return s.names.map(n => ({ k: bare(n), s })); }).filter(n => !VAGUE.has(n.k)).sort((a, b) => b.k.length - a.k.length);
const ends = (t, i) => i >= t.length || /[ \d]/.test(t[i]);
const find = t => {
  const n = NAMES.find(n => t.startsWith(n.k) && ends(t, n.k.length)); if (n) return { s: n.s, rest: t.slice(n.k.length), first: true };
  /* "Crisis Core: Final Fantasy VII". One word is too little to go on. */
  for (const n of NAMES) if (n.k.includes(' ') && n.k === bare(n.s.names[0])) { const i = t.indexOf(' ' + n.k); if (i >= 0 && ends(t, i + 1 + n.k.length)) return { s: n.s, rest: t.slice(i + 1 + n.k.length) }; }
  return null;
};
const ROMAN = ['', 'i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii', 'xiii', 'xiv', 'xv', 'xvi', 'xvii', 'xviii', 'xix', 'xx'];
/* Bigger numbers are years, or the 64 in Mario Kart 64. */
const num = (w, x) => /^\d{1,2}$/.test(w) ? (+w <= 30 ? +w : null) : w === 'x' && !x ? null : ROMAN.indexOf(w) > 0 ? ROMAN.indexOf(w) : null;
/* The number that starts what comes after the name, or null. "X-2" is 10.2. */
const lead = (rest, title, x) => {
  const w = rest.trim().split(' ').filter(p => !/^(vol|volume|episode|part|chapter)$/.test(p)); if (!w[0]) return null;
  const n = num(w[0], x); if (n === null) return null;
  return /^\d$/.test(w[1]) && new RegExp(`\\b${w[0]}-${w[1]}\\b`, 'i').test(title) ? n + w[1] / 10 : n;
};
const has = (t, words) => (' ' + t + ' ').includes(' ' + words + ' ');

/* Any other title with a number at its end or before its subtitle: "Jet Moto 3", "Alundra 2: A New Legend Begins". */
const numbered = title => {
  const m = title.match(/^(.*?[^\s:,-])[\s:,-]+((?:vol(?:ume)?|episode|part)\.?\s+)?(\d{1,2}|[IVX]+)(?=\s*$|\s*[:(]|\s+[-\u2013\u2014]\s)/i); if (!m || /^0/.test(m[3]) || !/\p{L}{2}/u.test(m[1])) return null;
  const n = num(m[3].toLowerCase()); return n > 1 || n === 1 && m[2] ? { name: m[1], n } : null;
};
/* "Jet Moto" itself has no number, but belongs with them once a numbered one is in the catalog. */
let kept = { items: null };
const roots = () => {
  if (kept.items !== App.data.items) { kept = { items: App.data.items, m: new Map() }; for (const i of kept.items) if (i.cat === 'games' && !find(bare(i.title))) { const g = numbered(i.title), k = g && bare(g.name); if (g && !kept.m.has(k)) kept.m.set(k, g.name); } }
  return kept.m;
};
const guess = title => {
  const k = bare(title), f = find(k); if (f) return f.s.names[0];
  const g = numbered(title); if (g) return roots().get(bare(g.name)) || g.name;
  const start = title.split(/:|\s[-\u2013\u2014]\s/)[0]; return roots().get(k) || roots().get(bare(start)) || '';
};
const placeIn = (it, name) => {
  const t = bare(it.title), f = find(t);
  if (f && bare(f.s.names[0]) === bare(name)) {
    if (f.s.years) return LAST;
    const p = f.s.places.find(([w]) => has(t, w)); if (p) return p[1] === null ? LAST : p[1];
    if (!f.rest.trim()) return f.first ? 1 : LAST;
    const n = lead(f.rest, it.title, f.s.x); return n === null ? LAST : ((f.s.on || {})[it.format] || {})[n] || n;
  }
  const g = numbered(it.title), k = bare(name); if (t === k) return 1;
  if (g) return g.n;
  const n = t.startsWith(k + ' ') ? lead(t.slice(k.length), it.title) : null; return n === null ? LAST : n;
};
/* {name, place}. `saga` is '' to go by the title, '-' for no series, or a name typed in. `place` is '' to go by the title.
   A place of App.UNNUMBERED means after the numbered ones, by release year. */
App.UNNUMBERED = LAST;
App.sagaOf = it => {
  const name = !App.hasSaga(it.cat) || it.saga === '-' ? '' : it.saga || (it.cat === 'toku' ? (App.tokuOf(it.title) || {}).name || '' : guess(it.title));
  /* A franchise goes by release year. */
  if (it.cat === 'toku') return { name, place: LAST };
  return { name, place: !name ? LAST : typeof it.place === 'number' ? it.place : placeIn(it, name) };
};

/* ---------- Title order ----------
   Plain A to Z. With `series`, a series stays together under its own name, in its own order, and everything else goes by title. */
const cmp = new Intl.Collator(undefined, { numeric: true }).compare;
App.titleOrder = (it, film, series) => { const s = film || !series ? { name: '' } : App.sagaOf(it), t = App.sortKey(film ? film.title : it.title); return { k: s.name ? App.sortKey(s.name) : t, place: s.name ? s.place : 0, year: (film || it).year || 9999, t }; };
App.byTitleOrder = (a, b) => cmp(a.k, b.k) || a.place - b.place || a.year - b.year || cmp(a.t, b.t);
})();
