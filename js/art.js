/* The Catalog: where covers come from, for the picture chooser.
   Game box art is from the libretro thumbnails project. The files in js/boxart hold only its lists of names,
   one per system, loaded when needed. The pictures themselves come from the web. */
(function () {
'use strict';
const App = window.App;

const N = 'Nintendo_-_', S = 'Sega_-_', P = 'Sony_-_PlayStation';
const BOX = App.BOX = {
  NES: ['nes', N + 'Nintendo_Entertainment_System'], SNES: ['snes', N + 'Super_Nintendo_Entertainment_System'], N64: ['n64', N + 'Nintendo_64'], GameCube: ['gamecube', N + 'GameCube'], Wii: ['wii', N + 'Wii'], 'Wii U': ['wiiu', N + 'Wii_U'],
  'Game Boy': ['gb', N + 'Game_Boy'], 'Game Boy Color': ['gbc', N + 'Game_Boy_Color'], GBA: ['gba', N + 'Game_Boy_Advance'], 'Nintendo DS': ['ds', N + 'Nintendo_DS'], 'Nintendo 3DS': ['3ds', N + 'Nintendo_3DS'],
  'Master System': ['sms', S + 'Master_System_-_Mark_III'], Genesis: ['genesis', S + 'Mega_Drive_-_Genesis'], 'Sega CD': ['segacd', S + 'Mega-CD_-_Sega_CD'], '32X': ['32x', S + '32X'], Saturn: ['saturn', S + 'Saturn'], Dreamcast: ['dreamcast', S + 'Dreamcast'], 'Game Gear': ['gamegear', S + 'Game_Gear'],
  PlayStation: ['psx', P], 'PlayStation 2': ['ps2', P + '_2'], 'PlayStation 3': ['ps3', P + '_3'], 'PlayStation 4': ['ps4', P + '_4'], PSP: ['psp', P + '_Portable'], 'PS Vita': ['vita', P + '_Vita'],
  Xbox: ['xbox', 'Microsoft_-_Xbox'], 'Xbox 360': ['x360', 'Microsoft_-_Xbox_360'], 'Atari 2600': ['atari2600', 'Atari_-_2600'], 'TurboGrafx-16': ['tg16', 'NEC_-_PC_Engine_-_TurboGrafx_16'], 'TurboGrafx-CD': ['tgcd', 'NEC_-_PC_Engine_CD_-_TurboGrafx-CD'], 'Neo Geo': ['neogeo', 'SNK_-_Neo_Geo'], 'Neo Geo CD': ['neogeocd', 'SNK_-_Neo_Geo_CD']
};
const lists = {}, waiting = {};
App.boxart = (k, text) => { lists[k] = text.split('\n').map(n => { const base = n.replace(/\s*[([].*$/, '').replace(/^(.*?), (The|A|An)\b/, '$2 $1'); return { n, base, key: App.titleKey(base), parts: base.split(' - ').map(App.titleKey) }; }); };
const load = k => lists[k] ? Promise.resolve(lists[k]) : waiting[k] = waiting[k] || new Promise((ok, no) => {
  const s = document.createElement('script'); s.src = `js/boxart/${k}.js`;
  s.onload = () => ok(lists[k] || []); s.onerror = () => { delete waiting[k]; s.remove(); no(new Error('missing list')); };
  document.head.append(s);
});
const EXTRA = new Set(['version', 'edition', 'the', 'a', 'of', 'and']);
/* Names on the box and names in the lists differ ("Persona 4", "Shin Megami Tensei - Persona 4 (USA)"), so score them. */
App.boxMatches = async (title, format) => {
  const b = BOX[format]; if (!b || !title.trim()) return [];
  const all = await load(b[0]), k = App.titleKey(title), words = k.split(' '), halves = title.split(/:| - /).map(App.titleKey).filter(Boolean), out = [];
  for (const g of all) {
    let s = 0; const gw = g.key.split(' ');
    if (g.key === k) s = 100;
    else if (g.parts.length > 1 && g.parts.includes(k)) s = 84;
    else if (words.every(w => gw.includes(w))) s = gw.every(w => words.includes(w) || EXTRA.has(w)) ? 82 : 50 - Math.min(20, gw.length - words.length);
    else if (halves.length > 1 && g.key === halves[0]) s = 78;
    else if (gw.length > 1 && gw.every(w => words.includes(w))) s = 40;
    if (!s) continue;
    const tail = g.n.slice(g.base.length), region = /USA/.test(tail) ? 9 : /World/.test(tail) ? 7 : /Europe/.test(tail) ? 4 : /Japan/.test(tail) ? 1 : 0;
    out.push({ rank: s + region - Math.max(0, (tail.match(/[([]/g) || []).length - 1) * 1.5, sure: s >= 78, label: g.n, url: `https://raw.githubusercontent.com/libretro-thumbnails/${b[1]}/master/Named_Boxarts/${encodeURIComponent(g.n)}.png` });
  }
  return out.sort((x, y) => y.rank - x.rank || x.label.localeCompare(y.label)).slice(0, 36);
};
/* The box to use without asking, or ''. */
App.bestBox = async (title, format) => { try { const m = (await App.boxMatches(title, format))[0]; return m && m.sure ? m.url : ''; } catch (e) { return ''; } };

/* Everything there is to choose from: [{url, label}]. A source that fails is left out. */
App.pictureOptions = async (it, title, sig) => {
  const S = App.SOURCES, jobs = [], on = !App.settings.offline, look = (src, cat) => S[src].search(title, sig, cat).then(r => r.filter(x => x.picUrl).map(x => ({ url: x.picUrl, label: [x.title, x.year].filter(Boolean).join(', ') })));
  if (!on) return [];
  if (it.cat === 'games') { jobs.push(App.boxMatches(title, it.format)); if (App.keys.rawg.trim()) jobs.push(look('rawg').then(r => r.slice(0, 4).map(x => ({ url: x.url, label: x.label + ' (screenshot)' })))); }
  if (it.cat === 'anime') jobs.push(look('anilist', 'anime'));
  if (it.cat === 'manga') jobs.push(S.openlibrary.pictures(title, sig, it), look('anilist', 'manga'));
  if (it.cat === 'books' || it.cat === 'guides') jobs.push(S.openlibrary.pictures(title, sig, it));
  if (it.cat === 'cds') jobs.push(S.musicbrainz.pictures(title, sig, it));
  if ((it.cat === 'movies' || it.cat === 'anime') && App.keys.tmdb.trim()) jobs.push(S.tmdb.pictures(title, sig, it));
  const done = await Promise.allSettled(jobs), seen = new Set(); if (sig.aborted) return [];
  const out = done.flatMap(d => d.status === 'fulfilled' ? d.value : []).filter(x => x.url && !seen.has(x.url) && seen.add(x.url)).slice(0, 60);
  out.failed = done.some(d => d.status === 'rejected');
  return out;
};
})();
