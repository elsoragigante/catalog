/* The Catalog: tokusatsu. Which franchise a title belongs to, and the TV shows it knows by heart, because no free database is made for them.
   To add a show, copy a line in its franchise: the title, the year, and words its other titles have in common (left out, it is the last word).
   studio and genre fill in the form.   any: words that put a title in the franchise even when the show is not listed.
   us: American versions, which are only moved over from Movies and TV if you tick them. */
(function () {
'use strict';
const App = window.App, low = App.low;

const TOKU = App.TOKU = [
  { name: 'Super Sentai', studio: 'Toei', genre: 'Superhero', any: 'sentai', shows: `Himitsu Sentai Gorenger|1975
J.A.K.Q. Dengekitai|1977|j a k q,jakq,dengekitai
Battle Fever J|1979|battle fever
Denshi Sentai Denjiman|1980|denjiman,denziman
Taiyo Sentai Sun Vulcan|1981|sun vulcan
Dai Sentai Goggle-V|1982|goggle v,goggle five,goggle 5
Kagaku Sentai Dynaman|1983
Choudenshi Bioman|1984
Dengeki Sentai Changeman|1985
Choushinsei Flashman|1986
Hikari Sentai Maskman|1987
Choujuu Sentai Liveman|1988
Kousoku Sentai Turboranger|1989
Chikyuu Sentai Fiveman|1990
Choujin Sentai Jetman|1991
Kyoryu Sentai Zyuranger|1992
Gosei Sentai Dairanger|1993
Ninja Sentai Kakuranger|1994
Chouriki Sentai Ohranger|1995
Gekisou Sentai Carranger|1996
Denji Sentai Megaranger|1997
Seijuu Sentai Gingaman|1998
Kyuukyuu Sentai GoGoFive|1999|gogofive,gogo five,go go five
Mirai Sentai Timeranger|2000
Hyakujuu Sentai Gaoranger|2001
Ninpuu Sentai Hurricaneger|2002|hurricaneger,hurricanger
Bakuryuu Sentai Abaranger|2003
Tokusou Sentai Dekaranger|2004
Mahou Sentai Magiranger|2005
GoGo Sentai Boukenger|2006
Juken Sentai Gekiranger|2007
Engine Sentai Go-Onger|2008|go onger,goonger
Samurai Sentai Shinkenger|2009
Tensou Sentai Goseiger|2010
Kaizoku Sentai Gokaiger|2011
Tokumei Sentai Go-Busters|2012|go busters,gobusters
Zyuden Sentai Kyoryuger|2013
Ressha Sentai ToQger|2014
Shuriken Sentai Ninninger|2015
Doubutsu Sentai Zyuohger|2016
Uchu Sentai Kyuranger|2017
Kaitou Sentai Lupinranger VS Keisatsu Sentai Patranger|2018|lupinranger,patranger
Kishiryu Sentai Ryusoulger|2019
Mashin Sentai Kiramager|2020
Kikai Sentai Zenkaiger|2021
Avataro Sentai Donbrothers|2022
Ohsama Sentai King-Ohger|2023|king ohger,kingohger
Bakuage Sentai Boonboomger|2024
No.1 Sentai Gozyuger|2025` },
  { name: 'Kamen Rider', studio: 'Toei', genre: 'Superhero', any: 'kamen rider,masked rider', whole: true, shows: `Kamen Rider|1971
Kamen Rider V3|1973
Kamen Rider X|1974
Kamen Rider Amazon|1974
Kamen Rider Stronger|1975
Kamen Rider Skyrider|1979|skyrider
Kamen Rider Super-1|1980
Kamen Rider Black|1987
Kamen Rider Black RX|1988|black rx
Kamen Rider Kuuga|2000|kuuga
Kamen Rider Agito|2001|agito
Kamen Rider Ryuki|2002|ryuki
Kamen Rider 555|2003|kamen rider 555,faiz
Kamen Rider Blade|2004
Kamen Rider Hibiki|2005|hibiki
Kamen Rider Kabuto|2006
Kamen Rider Den-O|2007|den o
Kamen Rider Kiva|2008|kiva
Kamen Rider Decade|2009
Kamen Rider W|2009|kamen rider w,kamen rider double
Kamen Rider OOO|2010|ooo
Kamen Rider Fourze|2011|fourze
Kamen Rider Wizard|2012
Kamen Rider Gaim|2013|gaim
Kamen Rider Drive|2014
Kamen Rider Ghost|2015
Kamen Rider Ex-Aid|2016|ex aid
Kamen Rider Amazons|2016
Kamen Rider Build|2017
Kamen Rider Zi-O|2018|zi o
Kamen Rider Zero-One|2019|zero one
Kamen Rider Saber|2020
Kamen Rider Revice|2021|revice
Kamen Rider Black Sun|2022|black sun
Kamen Rider Geats|2022|geats
Kamen Rider Gotchard|2023|gotchard
Kamen Rider Gavv|2024|gavv
Kamen Rider ZEZTZ|2025|zeztz
Kamen Rider MY-TH|2026|my th` },
  { name: 'Ultraman', studio: 'Tsuburaya', genre: 'Giant hero', any: 'ultraman,ultraseven,ultra seven,ultra q,ultra fight,ultra galaxy', whole: true, shows: `Ultra Q|1966
Ultraman|1966
Ultraseven|1967|ultraseven,ultra seven
Return of Ultraman|1971|return of ultraman,ultraman jack
Ultraman Ace|1972
Ultraman Taro|1973
Ultraman Leo|1974
Ultraman 80|1980
Ultraman Tiga|1996
Ultraman Dyna|1997
Ultraman Gaia|1998
Ultraman Neos|2000
Ultraman Cosmos|2001
Ultraman Nexus|2004
Ultraman Max|2005
Ultraman Mebius|2006
Ultraseven X|2007
Ultraman Ginga|2013
Ultraman Ginga S|2014
Ultraman X|2015
Ultraman Orb|2016
Ultraman Orb: The Origin Saga|2016|origin saga
Ultraman Geed|2017
Ultraman R/B|2018
Ultraman Taiga|2019
Ultraman Z|2020
Ultraman Trigger|2021
Ultraman Decker|2022
Ultraman Blazar|2023
Ultraman Arc|2024
Ultraman Omega|2025
Ultraman Teo|2026` },
  { name: 'Metal Heroes', studio: 'Toei', genre: 'Superhero', any: 'space sheriff,metal hero,metal heroes', shows: `Space Sheriff Gavan|1982
Space Sheriff Sharivan|1983
Space Sheriff Shaider|1984
Mega Beast Investigator Juspion|1985
Dimensional Warrior Spielban|1986
Super Android Metalder|1987
Olympic Ninja Jiraiya|1988|ninja jiraiya,ninja sen jiraiya
Mobile Cop Jiban|1989|cop jiban,keiji jiban
Special Rescue Police Winspector|1990
Super Rescue Solbrain|1991
Special Rescue Exceedraft|1992
Robot Investigator Janperson|1993
Blue SWAT|1994|blue swat
Beetle Fighter|1995|beetle fighter,b fighter
Beetle Fighter Kabuto|1996|beetle fighter kabuto,b fighter kabuto
B-Robo Kabutack|1997
Ironclad Detective Robotack|1998
Super Space Sheriff Gavan Infinity|2026|gavan infinity` },
  { name: 'Godzilla', studio: 'Toho', genre: 'Kaiju', any: 'godzilla,mechagodzilla,mothra,rodan,ghidorah,ebirah,invasion of astro monster,destroy all monsters,all monsters attack' },
  { name: 'Gamera', studio: 'Daiei', genre: 'Kaiju', any: 'gamera' },
  { name: 'Daimajin', studio: 'Daiei', genre: 'Kaiju', any: 'daimajin' },
  { name: 'Other Toho monsters', studio: 'Toho', genre: 'Kaiju', any: 'war of the gargantuas,frankenstein conquers the world,frankenstein vs baragon,king kong escapes,space amoeba,the mysterians,varan,matango,atragon,gorath,dogora,battle in outer space' },
  { name: 'Garo', genre: 'Superhero', any: 'garo' },
  { name: 'Gridman', studio: 'Tsuburaya', genre: 'Giant hero', any: 'gridman' },
  { name: 'Kikaider', studio: 'Toei', genre: 'Superhero', any: 'kikaider,hakaider' },
  { name: 'Power Rangers', genre: 'Superhero', any: 'power rangers', us: true }
];
/* Tokusatsu for sure, but not part of a franchise. */
const ALONE = 'spectreman,lion maru,ambassador magma,inazuman,robot detective,iron king,zubat,johnny sokko,zone fighter,cybercop,zaborgar,red baron super robot,super robot red baron,super robot mach baron,gransazer,justirisers,sazer x,ryukendo,akibaranger,tokusatsu'.split(',');

const split = s => s ? s.split(',') : [];
for (const f of TOKU) {
  f.shows = split(f.shows && f.shows.replace(/,/g, ';').replace(/\n/g, ',')).map(l => { const [title, year, words] = l.replace(/;/g, ',').split('|'); return { title, year: +year, of: f, words: [low(title), ...(words ? split(words) : f.whole ? [] : [low(title).split(' ').pop()])] }; });
  f.any = [...new Set([...split(f.any), ...(f.whole ? [] : f.shows.flatMap(s => s.words))])];
}
const where = (t, words) => ` ${t} `.indexOf(` ${words} `);
/* The franchise named first in the title, so "Gokaiger vs. Space Sheriff Gavan" is Super Sentai. */
App.tokuOf = title => {
  const t = low(title); let best = null, at = Infinity;
  for (const f of TOKU) for (const w of f.any) { const n = where(t, w); if (n >= 0 && n < at) { best = f; at = n; } }
  return best;
};
/* The listed show that a TV show from elsewhere is. Titles vary a lot, so the year has to agree too. */
const showOf = (title, year) => {
  const t = low(title); let best = null, size = 0;
  for (const f of TOKU) for (const s of f.shows) if (year && Math.abs(s.year - year) <= 1) for (const w of s.words) if (w.length > size && where(t, w) >= 0) { best = s; size = w.length; }
  return best;
};
App.tokuShows = text => {
  const words = low(text).split(' ').filter(Boolean); if (!words.length) return [];
  const all = TOKU.flatMap(f => f.shows).map(s => ({ s, t: low([s.title, s.of.name, ...s.words].join(' ')).split(' ') }));
  return all.filter(({ t }) => words.every((w, i) => t.includes(w) || i === words.length - 1 && t.some(x => x.startsWith(w)))).map(({ s }) => ({ id: 'toku:' + s.title, show: s, kind: 'tv', title: s.title, year: s.year, by: s.of.studio, genre: s.of.genre, sub: 'TV show', picUrl: '', src: null }));
};
App.tokuShow = showOf;

/* One name for each studio, so that grouping by studio works. */
const STUDIOS = [[/\btoei\b/i, 'Toei'], [/tsuburaya/i, 'Tsuburaya'], [/\btoho\b/i, 'Toho'], [/\bdaiei\b/i, 'Daiei'], [/p[ .-]*productions?$/i, 'P Productions'], [/tohokushinsha/i, 'Tohokushinsha'], [/nikkatsu/i, 'Nikkatsu'], [/shochiku/i, 'Shochiku'], [/kadokawa/i, 'Kadokawa']];
App.tokuStudio = companies => { for (const [re, name] of STUDIOS) if (companies.some(c => re.test(c))) return name; return companies[0] || ''; };

/* ---------- Moving over from Movies and TV ----------
   There, "made by" is a director or a creator. Here it is the studio, so the names change places. */
App.toToku = it => {
  const f = App.tokuOf(it.title) || {}, o = { cat: 'toku', genre: f.genre || it.genre };
  if (it.kind === 'box') return Object.assign(o, { by: it.by || f.studio || '' });
  Object.assign(o, { by: f.studio || '', director: it.kind === 'tv' ? '' : it.by });
  if (it.kind === 'tv' && it.by) o.notes = [it.notes, `Created by ${it.by}`].filter(Boolean).join('\n');
  if (it.kind === 'tv' && it.series && !it.partsName) o.partsName = 'seasons';
  return o;
};
/* Hollywood made these, and one of them shares its name with the first film. */
const hollywood = it => /\b(vs|x)\b.*\bkong\b|kong skull/.test(low(it.title)) && it.year >= 2010 || /godzilla/.test(low(it.title)) && [1998, 2014, 2019].includes(it.year);
App.looksToku = it => {
  if (it.genre === 'Animation') return false;
  const f = App.tokuOf(it.title); if (f) return !f.us && !hollywood(it);
  return ALONE.some(w => where(low(it.title), w) >= 0) || !!it.films && it.films.length > 0 && it.films.filter(x => App.tokuOf(x.title)).length * 2 > it.films.length;
};
App.moveToToku = ids => App.commit({ items: App.data.items.map(i => ids.has(i.id) && i.cat === 'movies' ? App.cleanItem(Object.assign({}, i, App.toToku(i))) : i) });
})();
