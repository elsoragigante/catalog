/* The Catalog: pictures. They are shrunk and kept in this browser's IndexedDB, apart from the text data.
   They leave the browser through Download images, in out.js. */
(function () {
'use strict';
const App = window.App;
const mem = new Map();
let db = null;
const OK = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;

const opening = new Promise(done => {
  try {
    const r = indexedDB.open('theCatalog', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('pics');
    r.onsuccess = () => { db = r.result; db.onversionchange = () => db.close(); done(); };
    r.onerror = r.onblocked = () => done();
  } catch (e) { done(); }
});
const run = (mode, fn) => new Promise((ok, no) => {
  if (!db) return no(new Error('no picture storage'));
  try { const t = db.transaction('pics', mode), q = fn(t.objectStore('pics')); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); } catch (e) { no(e); }
});

const Pics = App.pics = {
  get: id => id ? mem.get(id) || '' : '',
  async load() {
    await opening;
    if (!db) return;
    try {
      const keys = await run('readonly', s => s.getAllKeys()), vals = await run('readonly', s => s.getAll());
      keys.forEach((k, i) => mem.set(k, vals[i]));
      /* Forget pictures nothing uses any more. Only day-old ones, so Undo still works, and never if the data failed to load. */
      if (App.loadedOk && App.data.items.length) {
        const used = new Set(App.data.items.map(i => i.pic)), dayAgo = Date.now() - 864e5;
        const old = keys.filter(k => !used.has(k) && parseInt(String(k).slice(1, 9), 36) < dayAgo);
        if (old.length) { await run('readwrite', s => { old.forEach(k => s.delete(k)); }); old.forEach(k => mem.delete(k)); }
      }
    } catch (e) { /* the drawn covers stand in */ }
  },
  /* Resolves to the new id, or rejects if the browser would not keep it. */
  async keep(url) { const id = 'p' + App.uid(); await opening; await run('readwrite', s => s.put(url, id)); mem.set(id, url); return id; },
  async restore(all) {
    await opening;
    const list = Object.entries(all || {}).filter(([k, v]) => /^[\w-]{1,60}$/.test(k) && typeof v === 'string' && OK.test(v));
    if (list.length) { await run('readwrite', s => { list.forEach(([k, v]) => s.put(v, k)); }); list.forEach(([k, v]) => mem.set(k, v)); }
    return list.length;
  },
  /* Pictures the items ask for that this browser does not have, as after restoring a backup somewhere new. */
  missing: () => [...new Set(App.data.items.filter(i => i.pic && !mem.has(i.pic)).map(i => i.pic))],
  /* How many were added after the images were last downloaded. An id starts with the time it was made. */
  fresh: () => { const at = Date.parse(App.meta.images) || 0; return Object.keys(Pics.used()).filter(k => !(parseInt(k.slice(1, 9), 36) <= at)).length; },
  /* Download missing online covers again. Resolves to how many came back. */
  async again() {
    const all = {};
    for (const id of Pics.missing()) { const it = App.data.items.find(i => i.pic === id && i.picUrl), data = it && await Pics.bring(it.picUrl); if (data) all[id] = data; }
    return Pics.restore(all);
  },
  used() { const out = {}; for (const i of App.data.items) if (i.pic && mem.has(i.pic)) out[i.pic] = mem.get(i.pic); return out; },
  shrink: blob => new Promise((ok, no) => {
    const fr = new FileReader();
    fr.onerror = () => no(new Error('unreadable'));
    fr.onload = () => {
      const im = new Image();
      im.onerror = () => no(new Error('not a picture'));
      im.onload = () => {
        const s = Math.min(1, 400 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(im.naturalWidth * s)); c.height = Math.max(1, Math.round(im.naturalHeight * s));
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height);
        try { ok(c.toDataURL('image/jpeg', .82)); } catch (e) { no(e); }
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(blob);
  }),
  /* An online picture as a small local one, or '' if the site will not share it. */
  async bring(url) { try { const r = await fetch(url, { referrerPolicy: 'no-referrer', credentials: 'omit' }); return r.ok ? await Pics.shrink(await r.blob()) : ''; } catch (e) { return ''; } },
  /* Bring an online cover home so it still shows offline. If the site refuses, the item keeps the web address. */
  async fetchFor(id, url) {
    try {
      const data = await Pics.bring(url); if (!data) return;
      const pic = await Pics.keep(data), it = App.item(id);
      if (it && !it.pic && it.picUrl === url) App.patch(id, { pic }, { quiet: true });
    } catch (e) { /* shown from the web while online */ }
  }
};
})();
