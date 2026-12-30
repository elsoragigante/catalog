/* The Catalog: free places to look things up. Nothing is sent anywhere except the title being searched for (and your key, to the site it belongs to). */
(function () {
'use strict';
const App = window.App;
const LANG = 'en-US';

const last = {};
const wait = (ms, sig) => new Promise((ok, no) => { const t = setTimeout(ok, ms); sig.addEventListener('abort', () => { clearTimeout(t); no(new DOMException('stopped', 'AbortError')); }); });
/* One polite request: at most one a second per site, given up after 12 seconds. */
async function ask(site, url, sig, opts) {
  const due = (last[site] || 0) + 1050, now = Date.now(); last[site] = Math.max(now, due);
  if (due > now) await wait(due - now, sig);
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 12000), pass = () => stop.abort();
  sig.addEventListener('abort', pass);
  try {
    const r = await fetch(url, Object.assign({ signal: stop.signal, credentials: 'omit', referrerPolicy: 'no-referrer' }, opts));
    if (r.status === 401 || r.status === 403) throw Object.assign(new Error('key'), { key: true });
    if (!r.ok) throw new Error('status ' + r.status);
    return await r.json();
  } catch (e) {
    if (sig.aborted) throw new DOMException('stopped', 'AbortError');
    throw e;
  } finally { clearTimeout(t); sig.removeEventListener('abort', pass); }
}
const q = o => new URLSearchParams(o).toString();
const yr = s => { const m = String(s || '').match(/\d{4}/); return m ? +m[0] : ''; };
const names = (a, n) => (a || []).map(x => typeof x === 'string' ? x : x && x.name).filter(Boolean).slice(0, n || 2).join(', ');

/* ---------- Games: RAWG ---------- */
const SYS = { 'Nintendo 64': 'N64', 'Game Boy Advance': 'GBA', 'SEGA Master System': 'Master System', 'SEGA CD': 'Sega CD', 'SEGA Saturn': 'Saturn', 'Wii': 'Wii', 'Nintendo Switch': 'Switch', 'PlayStation': 'PlayStation', 'SNES': 'SNES', 'NES': 'NES', 'Genesis': 'Genesis', 'Xbox One': 'Xbox One', 'Neo Geo': 'Neo Geo', 'PS Vita': 'PS Vita', 'SEGA 32X': '32X' };
const rawg = {
  name: 'RAWG', site: 'https://rawg.io', key: 'rawg',
  async search(text, sig) {
    const d = await ask('rawg', 'https://api.rawg.io/api/games?' + q({ key: App.keys.rawg.trim(), search: text, page_size: 12 }), sig);
    return (d.results || []).map(g => ({ id: g.id, title: g.name, year: yr(g.released), genre: names(g.genres, 1), systems: (g.platforms || []).map(p => p.platform && p.platform.name).filter(Boolean).map(n => SYS[n] || n), picUrl: App.webUrl(g.background_image), src: { name: 'RAWG', url: 'https://rawg.io/games/' + encodeURIComponent(g.slug) } }));
  },
  async more(r, sig) {
    const d = await ask('rawg', `https://api.rawg.io/api/games/${encodeURIComponent(r.id)}?` + q({ key: App.keys.rawg.trim() }), sig);
    return { by: names(d.developers), publisher: names(d.publishers, 1) };
  }
};

/* RAWG lacks some games, compilations above all, and then answers with others that share a word.
   So add the names in the box art lists, and put what really matches first. */
const games = {
  name: 'RAWG', also: 'RAWG and the box art lists', site: rawg.site, key: 'rawg',
  async search(text, sig) {
    const both = await Promise.allSettled([rawg.search(text, sig), App.findBoxes(text)]);
    if (both[0].status === 'rejected') throw both[0].reason;
    const found = both[0].value, plain = t => App.titleKey(String(t).replace(/\s*\(\d{4}\)\s*$/, '')), want = plain(text), words = want.split(' ');
    const fits = r => { const t = plain(r.title).split(' '); return words.every((w, i) => t.includes(w) || (i === words.length - 1 && t.some(x => x.startsWith(w)))); };
    const have = new Set(found.map(r => plain(r.title))), boxes = (both[1].value || []).filter(b => !have.has(plain(b.title))).slice(0, 8);
    const near = [...found.filter(fits), ...boxes], same = r => plain(r.title) === want;
    return [...near.filter(same), ...near.filter(r => !same(r)), ...found.filter(r => !fits(r))].slice(0, 20);
  },
  more: (r, sig) => r.box ? Promise.resolve({}) : rawg.more(r, sig)
};

/* ---------- Movies and TV: TMDB. Takes either kind of key it hands out. ---------- */
const tm = (path, params, sig) => {
  const k = App.keys.tmdb.trim(), long = k.length > 40;
  return ask('tmdb', 'https://api.themoviedb.org/3' + path + '?' + q(Object.assign({ language: LANG }, params, long ? {} : { api_key: k })), sig, long ? { headers: { Authorization: 'Bearer ' + k } } : {});
};
const poster = p => p ? 'https://image.tmdb.org/t/p/w342' + p : '';
const GEN = { 'Sci-Fi & Fantasy': 'Science fiction', 'Science Fiction': 'Science fiction', 'Action & Adventure': 'Action', 'War & Politics': 'War', 'Sci-Fi': 'Science fiction', 'Slice of Life': 'Slice of life' };
const gen = a => { const n = names(a, 1); return GEN[n] || n; };
const tmdb = {
  name: 'TMDB', site: 'https://www.themoviedb.org', key: 'tmdb',
  async search(text, sig) {
    const d = await tm('/search/multi', { query: text, include_adult: 'false' }, sig);
    const out = (d.results || []).filter(r => r.media_type === 'movie' || r.media_type === 'tv').slice(0, 12).map(r => {
      const tv = r.media_type === 'tv';
      return { id: r.id, kind: tv ? 'tv' : '', lang: r.original_language, animated: (r.genre_ids || []).includes(16), title: tv ? r.name : r.title, year: yr(tv ? r.first_air_date : r.release_date), sub: tv ? 'TV show' : 'Movie', picUrl: poster(r.poster_path), src: { name: 'TMDB', url: `https://www.themoviedb.org/${r.media_type}/${Number(r.id)}` } };
    });
    try {
      const c = await tm('/search/collection', { query: text }, sig);
      out.push(...(c.results || []).slice(0, 3).map(r => ({ id: r.id, kind: 'box', title: r.name, year: '', sub: 'Movie series, to start a box set from', picUrl: poster(r.poster_path), src: { name: 'TMDB', url: `https://www.themoviedb.org/collection/${Number(r.id)}` } })));
    } catch (e) { if (e.name === 'AbortError') throw e; }
    return out;
  },
  async more(r, sig) {
    if (r.kind === 'box') { const d = await tm('/collection/' + Number(r.id), {}, sig); return { films: (d.parts || []).map(p => ({ title: p.title, year: yr(p.release_date), done: false })).sort((a, b) => (a.year || 9999) - (b.year || 9999)) }; }
    if (r.kind === 'tv') { const d = await tm('/tv/' + Number(r.id), {}, sig); return { by: names(d.created_by), genre: gen(d.genres), total: d.number_of_seasons || '' }; }
    const d = await tm('/movie/' + Number(r.id), { append_to_response: 'credits' }, sig);
    return { by: names(((d.credits || {}).crew || []).filter(c => c.job === 'Director')), genre: gen(d.genres) };
  },
  async pictures(title, sig, it) {
    const lang = { include_image_language: 'en,null' }, from = it.src && it.src.url.match(/themoviedb\.org\/(movie|tv)\/(\d+)$/);
    let kind = from ? from[1] : it.kind === 'tv' ? 'tv' : '', id = from && from[2], out = [];
    if (!id || App.titleKey(title) !== App.titleKey(it.title)) {
      const d = await tm('/search/multi', { query: title, include_adult: 'false' }, sig), r = (d.results || []).filter(x => x.media_type === 'movie' || x.media_type === 'tv');
      out = r.filter(x => x.poster_path).slice(0, 10).map(x => ({ url: poster(x.poster_path), label: `${x.title || x.name}, ${yr(x.release_date || x.first_air_date)}` })); if (!r[0]) return out; kind = r[0].media_type; id = r[0].id;
    }
    const d = await tm(`/${kind}/${Number(id)}`, Object.assign({ append_to_response: 'images' }, lang), sig);
    return [...(d.seasons || []).filter(x => x.poster_path).map(x => ({ url: poster(x.poster_path), label: x.name })), ...((d.images || {}).posters || []).slice(0, 24).map(x => ({ url: poster(x.file_path), label: 'Poster' })), ...out];
  }
};

/* ---------- Tokusatsu: TMDB, and the shows in js/toku.js ----------
   TMDB covers these well but calls them Action & Adventure and lists every company, so the franchise fills in what it can.
   Without a key the shows known by heart still turn up, only without covers. */
const toku = {
  get name() { return App.keys.tmdb.trim() ? 'TMDB' : 'the built-in list of shows'; },
  get also() { return App.keys.tmdb.trim() ? 'TMDB or the built-in list of shows' : 'the built-in list of shows. A free TMDB key, in Settings, adds movies and covers'; },
  site: tmdb.site,
  async search(text, sig) {
    const mine = App.tokuShows(text).slice(0, 20); if (!App.keys.tmdb.trim()) return mine;
    let found; try { found = await tmdb.search(text, sig); } catch (e) { if (e.name === 'AbortError' || e.key || !mine.length) throw e; return mine; }
    const seen = new Set(), rank = r => r.kind === 'box' ? 2 : r.animated ? 3 : App.tokuOf(r.title) || r.lang === 'ja' ? 0 : 1;
    const out = found.map(r => { const f = App.tokuOf(r.title), s = r.kind === 'tv' && !r.animated && App.tokuShow(r.title, r.year); if (s) seen.add(s); const of = s ? s.of : r.animated || r.kind === 'box' ? null : f; return Object.assign({}, r, { sub: r.animated ? r.sub + ', animated' : r.sub, show: s || null, by: of && of.studio || '', genre: of && of.genre || '' }); });
    const at = n => out.filter(r => rank(r) === n);
    return [...at(0), ...mine.filter(r => !seen.has(r.show)).slice(0, 8), ...at(1), ...at(2), ...at(3)];
  },
  async more(r, sig) {
    if (!r.src || r.kind === 'box') return r.src ? tmdb.more(r, sig) : {};
    const tv = r.kind === 'tv', d = await tm(`/${tv ? 'tv' : 'movie'}/${Number(r.id)}`, tv ? {} : { append_to_response: 'credits' }, sig);
    return { by: App.tokuStudio((d.production_companies || []).map(c => c.name)), director: tv ? '' : names(((d.credits || {}).crew || []).filter(c => c.job === 'Director')), genre: gen(d.genres) };
  }
};

/* ---------- Anime and manga: AniList ---------- */
const director = m => [...new Set(((m.staff || {}).edges || []).filter(e => /^(chief |series |general )?director\b(?! of)(?!.*\beps? )/i.test(e.role)).map(e => e.node.name.full))].slice(0, 3).join(', ');
const anilist = {
  name: 'AniList', site: 'https://anilist.co',
  async search(text, sig, cat) {
    const query = 'query($s:String,$t:MediaType){Page(perPage:12){media(search:$s,type:$t,isAdult:false){id siteUrl volumes title{romaji english} startDate{year} genres coverImage{large} studios(isMain:true){nodes{name}} staff(perPage:12,sort:[RELEVANCE]){edges{role node{name{full}}}}}}}';
    const d = await ask('anilist', 'https://graphql.anilist.co', sig, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ query, variables: { s: text, t: cat === 'manga' ? 'MANGA' : 'ANIME' } }) });
    return ((((d.data || {}).Page) || {}).media || []).map(m => {
      const title = m.title.english || m.title.romaji, g = (m.genres || [])[0] || '';
      const crew = ((m.staff || {}).edges || []).filter(e => /story|art/i.test(e.role) && !/assist|touch|letter|translat/i.test(e.role)).map(e => e.node.name.full);
      return { id: m.id, title, sub: m.title.romaji !== title ? m.title.romaji : '', year: (m.startDate || {}).year || '', genre: GEN[g] || g, by: cat === 'manga' ? [...new Set(crew)].slice(0, 2).join(', ') : names((m.studios || {}).nodes, 1), director: cat === 'manga' ? '' : director(m), total: cat === 'manga' ? m.volumes || '' : '', picUrl: App.webUrl((m.coverImage || {}).large), src: { name: 'AniList', url: App.webUrl(m.siteUrl) } };
    });
  },
  /* Directors for anime added before the app kept them. ids in, Map of id to name out. */
  async directors(ids) {
    const out = new Map();
    for (let n = 0; n < ids.length; n += 50) {
      const d = await ask('anilist', 'https://graphql.anilist.co', new AbortController().signal, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ query: 'query($i:[Int]){Page(perPage:50){media(id_in:$i,type:ANIME){id staff(perPage:12,sort:[RELEVANCE]){edges{role node{name{full}}}}}}}', variables: { i: ids.slice(n, n + 50) } }) });
      for (const m of (((d.data || {}).Page) || {}).media || []) out.set(m.id, director(m));
    }
    return out;
  }
};

/* ---------- Books, manga editions and game guides: Open Library ---------- */
const COVER = n => n ? `https://covers.openlibrary.org/b/id/${Number(n)}-L.jpg` : '';
const PUBS = /dark horse|viz|kodansha comics|kodansha usa|yen press|seven seas|tokyopop|vertical|titan|udon|denpa|square enix manga/i;
const pub = (a, like) => { a = (a || []).filter(p => /\w\w/.test(p)); return a.find(p => like && like.test(p)) || a[0] || ''; };
const books = async (text, sig, limit) => {
  const url = 'https://openlibrary.org/search.json?' + q({ q: text, limit, fields: 'key,title,subtitle,author_name,first_publish_year,cover_i,subject,publisher' });
  try { return (await ask('openlibrary', url, sig)).docs || []; } catch (e) { if (e.name === 'AbortError') throw e; await wait(1200, sig); return (await ask('openlibrary', url, sig)).docs || []; }
};
const VOL = /^(.*?\S)[\s,:;(\u2013-]*(?:\b(?:vol(?:ume)?|book|bk)\b\.?|#)?\s*\(?(\d{1,3})\)?\s*$/i;
/* "Trigun Maximum Deluxe Edition Volume 1" to "\u2026 Volume 5" become one series of five. */
const editions = (docs, text) => {
  const words = App.titleKey(text).split(' '), sets = new Map(), out = [];
  for (const b of docs) {
    const t = String(b.title || '').replace(/[\u3010\u3000\u2015\uFF08\uFF09]/g, ' ').trim(), m = t.match(VOL), comic = (b.subject || []).some(s => /manga|comic|graphic novel/i.test(s)), name = m ? m[1].replace(/[\s,:;(\u2013\u2015-]+$/, '').replace(/[\s,]*\bvol(ume)?\.?$/i, '') : t;
    if (m && /[#\d]\s*$|#\d/.test(name)) continue;
    const k = App.titleKey(name), kw = k.split(' '); if (!words.every(w => kw.includes(w) || (m && w === m[2]))) continue;
    if (m) { const s = sets.get(k) || sets.set(k, { name, n: new Map(), comic: false }).get(k); s.comic = s.comic || comic; if (!s.n.has(+m[2])) s.n.set(+m[2], b); }
    else if (comic) out.push({ b, name });
  }
  const latin = n => (/[a-z]{2}/i.test(n) ? n.replace(/[^\x20-\u024F]+/g, ' ').replace(/\s+/g, ' ').trim() : n);
  const made = (b, title, extra) => Object.assign({ id: b.key, title, by: names((b.author_name || []).slice(0, 1)), year: b.first_publish_year || '', genre: '', publisher: pub(b.publisher, PUBS), picUrl: COVER(b.cover_i), format: /deluxe/i.test(title) ? 'Deluxe hardcover' : /omnibus|vizbig|3-in-1|2-in-1/i.test(title) ? 'Omnibus' : 'Manga', src: { name: 'Open Library', url: 'https://openlibrary.org' + b.key } }, extra);
  const series = [...sets.values()].filter(s => s.n.size > 1 || s.comic).map(s => { const ns = [...s.n.keys()].sort((a, b) => a - b), first = s.n.get(ns[0]), pic = ns.map(n => s.n.get(n)).find(b => b.cover_i), total = ns[ns.length - 1]; return made(first, latin(s.name), { total, picUrl: COVER(pic && pic.cover_i), sub: `${total} ${total === 1 ? 'volume' : 'volumes'}${ns.length < total ? ' or more' : ''}` }); });
  return [...series.sort((a, b) => b.total - a.total), ...out.filter((o, i) => out.findIndex(x => App.titleKey(x.name) === App.titleKey(o.name)) === i).map(o => made(o.b, o.name, { sub: 'Single book' }))].map(r => Object.assign(r, { sub: [r.sub, r.publisher].filter(Boolean).join(', ') }));
};
/* AniList knows series, Open Library knows the editions that were printed. Ask both. */
const manga = {
  name: 'AniList and Open Library',
  async search(text, sig) {
    const both = await Promise.allSettled([anilist.search(text, sig, 'manga'), books(text, sig, 60).then(d => editions(d, text))]);
    if (sig.aborted) throw new DOMException('stopped', 'AbortError');
    if (both.every(b => b.status === 'rejected')) throw both[0].reason;
    const [a, o] = both.map(b => b.status === 'fulfilled' ? b.value : []), words = App.titleKey(text).split(' '), fits = r => words.every(w => (App.titleKey(r.title) + ' ' + App.titleKey(r.sub)).split(' ').some(x => x.startsWith(w)));
    const near = a.filter(fits); return [...near.slice(0, 5), ...o.slice(0, 8), ...near.slice(5), ...a.filter(r => !fits(r))].slice(0, 16);
  }
};

/* ---------- Books: Open Library ---------- */
const openlibrary = {
  name: 'Open Library', site: 'https://openlibrary.org',
  async search(text, sig, cat) {
    const guide = cat === 'guides', docs = await books(guide && !/\bguide\b/i.test(text) ? text + ' guide' : text, sig, guide ? 20 : 12);
    const known = App.col('books').genres;
    const want = App.titleKey(text).split(' ').filter(w => !/^(guide|official|strategy|the|of)$/.test(w)), near = guide ? docs.filter(b => { const t = ` ${App.titleKey(`x ${b.title} ${b.subtitle || ''}`)} `; return want.every(w => t.includes(` ${w} `)); }) : docs;
    return (near.length ? near : docs).map(b => ({ id: b.key, title: b.title.replace(/\(r\)/gi, '') + (guide && b.subtitle ? `: ${b.subtitle}` : ''), publisher: guide ? pub(b.publisher) : '', sub: guide ? pub(b.publisher) : '', by: names(b.author_name), year: b.first_publish_year || '', genre: guide ? 'Strategy guide' : known.filter(g => g !== 'Fiction').find(g => (b.subject || []).some(s => App.low(s) === App.low(g))) || '', picUrl: COVER(b.cover_i), src: { name: 'Open Library', url: 'https://openlibrary.org' + b.key } }));
  },
  /* Covers of the matching books, and of the other printings of the one this came from. */
  async pictures(title, sig, it) {
    const work = it.src && (it.src.url.match(/openlibrary\.org(\/works\/\w+)$/) || [])[1];
    const [found, prints] = await Promise.allSettled([books(title, sig, 40), work ? ask('openlibrary', `https://openlibrary.org${work}/editions.json?limit=60`, sig) : Promise.resolve({})]);
    if (found.status === 'rejected' && prints.status === 'rejected') throw found.reason;
    return [...((prints.value || {}).entries || []).filter(e => (e.covers || [])[0] > 0).map(e => ({ url: COVER(e.covers[0]), label: [(e.publishers || [])[0], yr(e.publish_date)].filter(Boolean).join(', ') || e.title })), ...(found.value || []).filter(b => b.cover_i).map(b => ({ url: COVER(b.cover_i), label: [b.title, b.first_publish_year].filter(Boolean).join(', ') }))];
  }
};

/* ---------- CDs: MusicBrainz, covers from the Cover Art Archive ---------- */
const musicbrainz = {
  name: 'MusicBrainz', site: 'https://musicbrainz.org',
  async search(text, sig) {
    /* Every word may match the album or the artist, so "portishead dummy" works as well as "dummy". */
    const words = App.low(text).split(' ').filter(Boolean), last = words.length - 1;
    const all = words.map((w, i) => { const t = i === last && w.length > 2 ? w + '*' : w; return `(releasegroup:${t} OR artist:${t})`; }).join(' AND ') ;
    const query = `(releasegroup:"${words.join(' ')}"^6 OR (${all})) AND primarytype:(album OR ep)`;
    const url = 'https://musicbrainz.org/ws/2/release-group?' + q({ query, fmt: 'json', limit: 25 });
    let d;
    /* It answers "busy, try again" fairly often, so do. */
    for (let left = 3; !d; left--) { try { d = await ask('musicbrainz', url, sig); } catch (e) { if (e.name === 'AbortError' || !/503/.test(e.message) || !left) throw e; await wait(1000, sig); } }
    return (d['release-groups'] || []).map(g => {
      const tag = (g.tags || []).slice().sort((a, b) => b.count - a.count)[0];
      return { id: g.id, title: g.title, by: (g['artist-credit'] || []).map(a => a.name + (a.joinphrase || '')).join(''), year: yr(g['first-release-date']), genre: tag ? tag.name.charAt(0).toUpperCase() + tag.name.slice(1) : '', sub: (g['secondary-types'] || []).join(', '), picUrl: `https://coverartarchive.org/release-group/${encodeURIComponent(g.id)}/front-250`, src: { name: 'MusicBrainz', url: 'https://musicbrainz.org/release-group/' + encodeURIComponent(g.id) } };
    });
  },
  async pictures(title, sig, it) {
    let id = it.src && (it.src.url.match(/release-group\/([\w-]+)$/) || [])[1], out = [];
    if (!id || App.titleKey(title) !== App.titleKey(it.title)) { const r = await this.search([title, it.by].filter(Boolean).join(' '), sig); if (!r[0]) return []; id = r[0].id; out = r.slice(1, 8).map(x => ({ url: x.picUrl, label: `${x.title}, ${x.by}` })); }
    const d = await ask('musicbrainz', 'https://musicbrainz.org/ws/2/release?' + q({ 'release-group': id, fmt: 'json', limit: 60 }), sig);
    return [{ url: `https://coverartarchive.org/release-group/${id}/front-250`, label: 'Main cover' }, ...(d.releases || []).filter(r => (r['cover-art-archive'] || {}).front).slice(0, 30).map(r => ({ url: `https://coverartarchive.org/release/${r.id}/front-250`, label: [r.country, yr(r.date)].filter(Boolean).join(', ') })), ...out];
  }
};
App.SOURCES = { games, rawg, tmdb, toku, anilist, manga, openlibrary, musicbrainz };
/* The source for a collection, or why there is none right now. */
App.sourceFor = cat => {
  const s = App.SOURCES[App.col(cat).source];
  if (!s) return { why: 'There is no free place to look these up, so you type them in.' };
  if (App.settings.offline) return { why: 'Offline mode is on, so nothing is looked up. You can turn it off in Settings.' };
  if (s.key && !App.keys[s.key].trim()) return { why: `To look these up, add a free ${s.name} key in Settings. Until then, type the details in here.` };
  if (navigator.onLine === false) return { why: 'You are not online, so type the details in here.' };
  return { source: s };
};
})();
