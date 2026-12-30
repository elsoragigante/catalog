/* The Catalog: symbols for collections, systems and formats, plus the drawn stand-in covers. */
(function () {
'use strict';
const App = window.App = window.App || {};
const C=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0Z`;
const R=(x,y,w,h,r)=>`M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${2*r-w}a${r} ${r} 0 0 1 ${-r} ${-r}v${2*r-h}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
const P=(x,y,s)=>`M${x-s/3} ${y-s}h${2*s/3}v${2*s/3}h${2*s/3}v${2*s/3}h${-2*s/3}v${2*s/3}h${-2*s/3}v${-2*s/3}h${-2*s/3}v${-2*s/3}h${2*s/3}Z`;
const PAD='M7.5 8h17q5 .5 6.2 9q.8 8-2.7 8q-3 0-5-6h-14q-2 6-5 6q-3.5 0-2.7-8q1.2-8.5 6.2-9Z';
const IC={
NES:['#c3c7cf',R(1.5,8,29,16,1.5),'#24272c',R(3.5,11.5,25,9.5,1),'#c3c7cf',P(8.5,16.3,3.3),'#e0252c',C(19.5,17.5,2)+C(25,17.5,2)],
SNES:['#a9acc0',C(8.7,16,7.5)+C(23.3,16,7.5)+'M8.7 8.500h14.600v11.500h-14.600Z','#383845',P(8.7,16,4),'#5b43ab',C(20.5,16,1.9)+C(23.3,18.9,1.9),'#8f78d6',C(23.3,13.1,1.9)+C(26.1,16,1.9)],
Genesis:['#1d1f24','M4 10.500q6-3.5 12-2.500q6-1 12 2.500q4.5 6 2 12q-4 3.5-8.5-2h-11q-4.5 5.5-8.5 2q-2.5-6 2-12Z','#7b818b',C(9,15,4),'#1d1f24',P(9,15,3),'#ffffff',C(18.8,17.4,1.6)+C(22.6,15.9,1.6)+C(26.3,14.1,1.6)],
PlayStation:['#aeb3bd',PAD,'#2b2e34',P(8.8,13.5,3.2),'#d6338a',C(21,13.5,1.3)+C(25.8,13.5,1.3),'#0e7c66',C(23.4,11.2,1.3)+C(23.4,15.8,1.3)],
'PlayStation 2':['#17191d',PAD,'#8d94a1',P(8.8,13.5,3.2)+C(12.6,18,1.9)+C(19.4,18,1.9),'#4f8dff',C(21,13.5,1.3)+C(25.8,13.5,1.3)+C(23.4,11.2,1.3)+C(23.4,15.8,1.3),'#4f8dff',R(14.5,11,3,1.5,.5)],
PSP:['#17191d',R(.8,8.5,30.4,15,6.5),'#79b7f2',R(8.5,10.5,15,11,.8),'#c3c7cf',P(4.9,15,2.5),'#c3c7cf',C(27.1,13,1)+C(27.1,17,1)+C(25.2,15,1)+C(29,15,1)],
GBA:['#5a47b8','M6 8h20q5 1 5 8t-5 8q-10 1.5-20 0q-5-1-5-8t5-8Z','#20232a',R(8.5,10,15,11.5,1.2),'#a9c4a0',R(10.5,11.5,11,8,.5),'#d9d4f5',P(5,15.5,2.5)+C(25.7,16.5,1.2)+C(28.3,14.5,1.2)],
'Game Boy':['#c9ccc9','M9 1.500h14q1.5 0 1.5 1.500v23q0 4.5-4.5 4.500h-11q-1.5 0-1.5-1.500v-26q0-1.5 1.5-1.500Z','#4a4f63',R(9.5,4,13,10.5,1),'#93a81c',R(11.5,5.5,9,7.5,.3),'#8c1f55',C(18,21.5,1.5)+C(21.7,19.7,1.5)+P(12.3,20.6,2.8)],
N64:['#9ba1ab','M3.5 9.500q12.5-5 25 0q3 4 2 10q-1 5.5-3.2 5.500t-3.8-7h-3.500l-1.7 10.500q-2.3 2.5-4.6 0l-1.7-10.500h-3.500q-1.6 7-3.8 7t-3.2-5.500q-1-6 2-10Z','#2b2e34',P(7,13.5,2.8)+C(16,19.5,2),'#f5c518',C(25.5,10.8,1.1)+C(25.5,14.8,1.1)+C(23.5,12.8,1.1)+C(27.5,12.8,1.1),'#1746d1',C(21.3,15.8,1.5)],
GameCube:['#7b6ad0','M16 2l12.5 6.500l-12.5 6.500l-12.5-6.500Z','#4a3a9c','M3.5 9.500l12 6.300v14.200l-12-6.300Z','#5f4fb8','M28.5 9.500l-12 6.300v14.200l12-6.300Z','#d9d4f5','M16 5.500l5.8 3l-5.8 3l-5.8-3Z'],
Saturn:['#30343b','M5 9q11-3 22 0q5 3 4 10q-1 6-5 5q-4-3-10-3t-10 3q-4 1-5-5q-1-7 4-10Z','#8d94a1',C(8.5,15,4),'#30343b',P(8.5,15,3),'#ffffff',C(19.5,16.7,1.4)+C(23,15.4,1.4)+C(26.4,13.9,1.4)+C(19.5,13,1)+C(22.6,11.8,1)+C(25.6,10.7,1)],
CD:['#b9c2cf',C(16,16,14),'#eef2f7','M16 16L8 4.500A14 14 0 0 1 20 2.600Z M16 16L24 27.500A14 14 0 0 1 12 29.400Z','#7d8898',C(16,16,5),'#ffffff',C(16,16,2.2)],
DVD:['#24272c',R(5,2,22,28,1.5),'#f2f3f5',R(8,4,17,24,.5),'#e8590c',C(16.5,17,6.5),'#f2f3f5',C(16.5,17,1.8)],
'Blu-ray':['#0b5ed7',R(5,2,22,28,3),'#cfe2ff',R(8,6.5,17,21,.5),'#0b5ed7',C(16.5,17,6.5),'#cfe2ff',C(16.5,17,1.8)+R(12,3.5,9,1.5,.5)],
VHS:['#24272c',R(1,7,30,18,1.5),'#f2f3f5',R(4,9.5,24,8.5,.8),'#e0252c',R(4,9.5,24,2.5,.5),'#8d94a1',C(9.5,21.5,2)+C(22.5,21.5,2)],
Book:['#8a2f3b','M6 3h19q1.5 0 1.5 1.500v24.500h-19.500q-3 0-3-3v-20q0-3 2-3Z','#f4efe4','M7.5 24h17.500v3.500h-17.500q-1.7 0-1.7-1.700t1.7-1.800Z','#f2c14e',R(10,8,12,2,.3)+R(10,12,8,1.5,.3),'#6d222d','M4 6q0-3 3-3h.8v20h-.8q-2 0-3 1.500Z'],
Manga:['#f7f7f4',R(5,2,22,28,1),'#17191d','M5 3q0-1 1-1h2.500v28h-2.500q-1 0-1-1Z'+R(11,21.5,13,2,.3)+R(11,25,9,1.5,.3),'#e0252c',C(17.5,11.5,6.5),'#ffffff','M13.5 9.500h8v4.500h-3.500l-2 2.500v-2.500h-2.500Z'],
Magazine:['#e0252c','M4 3h20v26h-20Z','#f7f7f4','M24 5h4v22.500q0 1.5-1.5 1.500h-2.500Z','#ffffff',R(6.5,5.5,15,4.5,.3),'#ffd23f',C(14,18.5,6)],
Games:['#24272c',PAD,'#ffffff',P(8.8,13.5,3.2),'#ff7a70',C(21.2,14.8,1.7),'#8fb4ff',C(25,12.2,1.7)],
Movies:['#24272c',R(3,12,26,17,1.5),'#24272c','M2.5 7.500l24.5-5l1 5l-24.5 5Z','#ffffff','M7.5 6.500l3.5-.7l2.5 3.900l-3.5 .7Z M15 5l3.5-.7l2.5 3.900l-3.5 .7Z','#ffffff','M13 16.500l7.5 4l-7.5 4Z'],
Tokusatsu:['#d1262f','M16 3q12 0 12 13q0 8-6 14h-12q-6-6-6-14q0-13 12-13Z','#dfe3ea','M8.500 21h15q-1 4-4 7h-7q-3-3-4-7Z','#17191d','M5.500 11.500l10.500 3l10.500-3v5q-1 3-4 3h-13q-3 0-4-3Z','#6fd0ff','M7.500 14l6.500 2v1.500h-4q-2 0-2.500-1.500Z M24.500 14l-6.500 2v1.500h4q2 0 2.500-1.500Z','#ffd23f','M16 0l2.500 9l-2.500 3l-2.500-3Z','#8d94a1',R(12,23.500,8,1.200,.3)+R(13,25.700,6,1.200,.3)],
Anime:['#0f766e',R(2,6,28,19,2.5),'#d7f5ef',R(4.5,8.5,23,14,1),'#0f766e','M13.5 11.500l7 4l-7 4Z','#0f766e',R(9,27,14,2,1)],
Everything:['#24272c',R(3,3,11.5,11.5,1.5),'#1746d1',R(17.5,3,11.5,11.5,1.5),'#e0252c',R(3,17.5,11.5,11.5,1.5),'#24272c',R(17.5,17.5,11.5,11.5,1.5)],
Note:['#fff3b8','M5 3h22v18l-8 8h-14Z','#d9a900','M27 21h-8v8Z','#6b5a12',R(9,9,14,1.8,.3)+R(9,13.5,14,1.8,.3),'#6b5a12',R(9,18,7,1.8,.3)]
};
const pad = (body, cross, b1, b2) => [body, PAD, cross, P(8.8, 13.5, 3.2), b1, C(21.2, 14.8, 1.7), b2, C(25, 12.2, 1.7)];
Object.assign(IC, {
Dreamcast: pad('#c9ced6', '#2b2e34', '#e8590c', '#1f6fc4'),
Xbox: pad('#1d1f24', '#6fbf3f', '#e0252c', '#f2c14e'),
'Xbox 360': pad('#d5d9df', '#4f8f2f', '#e0252c', '#2f73c9'),
'PlayStation 3': pad('#24272c', '#aeb3bd', '#e58fb4', '#7fb8e8'),
Switch: ['#24272c', R(6, 8, 20, 16, .5), '#19b5d6', R(1, 8, 6, 16, 2.5), '#ff4b4b', R(25, 8, 6, 16, 2.5), '#8fd3ff', R(8.5, 10, 15, 12, .5)],
Wii: ['#dfe3ea', R(11.5, 1.5, 9, 29, 2.5), '#7d8898', P(16, 7.5, 3), '#19a0d6', C(16, 15, 1.9), '#7d8898', C(16, 21, 1.4) + C(16, 25.5, 1.4)],
'Nintendo DS': ['#aeb6c4', R(4, 2, 24, 13, 1.5) + R(4, 17, 24, 13, 1.5), '#24272c', R(9, 4, 14, 9, .5) + R(9, 19, 14, 9, .5), '#24272c', C(6.4, 22, 1.3), '#e0252c', C(25.6, 22, 1.3)],
'Game Gear': ['#24272c', R(1, 8, 30, 16, 5), '#6fa8d6', R(10, 10.5, 12, 10, .8), '#aeb3bd', P(5.6, 15.5, 2.6), '#e0252c', C(25, 17.5, 1.5) + C(28, 14.5, 1.5)],
'Atari 2600': ['#24272c', R(5, 19, 22, 11, 2), '#4b3526', 'M14 4a2 2 0 0 1 4 0l1 15h-6Z', '#e0252c', C(9, 23, 2), '#e8a33d', R(5, 28, 22, 1.4, .3)],
PC: ['#c9ced6', R(2, 4, 28, 19, 1.5) + R(12, 23, 8, 4, .5) + R(8, 27, 16, 2, .5), '#24476f', R(4.5, 6.5, 23, 14, .5), '#8fd3ff', R(7, 9, 9, 1.6, .3) + R(7, 12.5, 13, 1.6, .3)],
Vinyl: ['#17191d', C(16, 16, 14), '#4a4f59', 'M16 16L9 4.5A13.5 13.5 0 0 1 15 2.600Z M16 16L23 27.500A13.5 13.5 0 0 1 17 29.400Z', '#e8590c', C(16, 16, 5), '#ffffff', C(16, 16, 1.2)],
Cassette: ['#e3d9c4', R(1.5, 6, 29, 20, 1.5), '#c33c2f', R(4.5, 9, 23, 9.5, 1), '#24272c', C(10.5, 13.8, 2.6) + C(21.5, 13.8, 2.6), '#6b5a4a', 'M8 26l1.500-5h13l1.500 5Z'],
Laserdisc: ['#d9a441', C(16, 16, 14.5), '#f7e3b0', 'M16 16L8 4A14.5 14.5 0 0 1 20 2Z M16 16L24 28A14.5 14.5 0 0 1 12 30Z', '#8a5a14', C(16, 16, 4), '#ffffff', C(16, 16, 1.6)]
});
IC['4K Blu-ray'] = ['#17191d', R(5, 2, 22, 28, 3), '#d6dae1', R(8, 6.5, 17, 21, .5), '#17191d', C(16.5, 17, 6.5), '#d6dae1', C(16.5, 17, 1.800) + R(12, 3.5, 9, 1.5, .5)];
IC.guides = ['#1f6f78', 'M6 3h19q1.500 0 1.500 1.500v24.500h-19.500q-3 0-3-3v-20q0-3 2-3Z', '#f4efe4', 'M7.500 24h17.500v3.500h-17.500q-1.700 0-1.700-1.700t1.700-1.800Z', '#ffffff', R(9, 8.5, 14, 10, 3), '#1f6f78', P(12.8, 13.5, 2.4) + C(19.6, 13.5, 1.5)];
const ALIAS = { games: 'Games', movies: 'Movies', toku: 'Tokusatsu', anime: 'Anime', manga: 'Manga', books: 'Book', cds: 'CD', magazines: 'Magazine', all: 'Everything', note: 'Note',
  Paperback: 'Book', Hardcover: 'Book', 'Game Boy Color': 'Game Boy', 'Game Boy Advance': 'GBA', 'Nintendo 3DS': 'Nintendo DS', 'PlayStation 4': 'PlayStation 3', 'PlayStation 5': 'Xbox 360', 'PS Vita': 'PSP', 'Wii U': 'Wii',
  'Sega CD': 'Genesis', '32X': 'Genesis', 'Master System': 'NES', 'Xbox One': 'Xbox', Omnibus: 'Manga', 'Neo Geo': 'Genesis', 'TurboGrafx-16': 'NES', LaserDisc: 'Laserdisc' };

const NS = 'http://www.w3.org/2000/svg';
/* `format` first, then the collection it belongs to, then a plain note. */
App.icon = function (name, size, fallback) {
  const pick = n => IC[n] || IC[ALIAS[n]];
  const v = pick(name) || pick(fallback) || IC.Note;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '-2 -2 36 36');
  svg.setAttribute('width', size); svg.setAttribute('height', size);
  svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('class', 'ic');
  for (let i = 0; i < v.length; i += 2) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', v[i + 1]); p.setAttribute('fill', v[i]);
    svg.appendChild(p);
  }
  return svg;
};

const PAL = [['#c9431d','#ffd9a0','#3a1420'],['#1f6f78','#f3e6c8','#0c2b33'],['#f2b632','#c33c2f','#3b1a12'],['#7a3b69','#f4b6a6','#2a1026'],['#2f4b9c','#f6d15b','#141f4a'],['#d9d2c3','#d1432f','#26221d'],['#ef8fa3','#5b1f3d','#5b1f3d'],['#3a744a','#efe3b1','#142d1d']];
const INK = ['#ffffff','#ffffff','#3b1a12','#ffffff','#ffffff','#26221d','#4a1531','#ffffff'];
const hash = s => { let n = 7; for (const ch of String(s)) n = (n * 31 + ch.codePointAt(0)) >>> 0; return n; };
/* A cover drawn from the title, so an item without a picture always looks the same. */
App.cover = function (title) {
  const n = hash(title), i = n % 8, [a, b, c] = PAL[i], base = `linear-gradient(${a},${a})`;
  const art = [
    `radial-gradient(circle at 68% 66%, ${b} 0 28%, transparent 28.5%), ${base}`,
    `linear-gradient(0deg, ${b} 0 9%, transparent 9% 15%, ${b} 15% 24%, transparent 24% 30%, ${b} 30% 39%, transparent 39%), ${base}`,
    `conic-gradient(from 145deg at 50% 48%, ${b} 0 70deg, transparent 70deg), ${base}`,
    `radial-gradient(circle at 50% 110%, ${c} 0 32%, ${b} 32.5% 52%, transparent 52.5%), ${base}`,
    `linear-gradient(118deg, transparent 0 66%, ${b} 66.3% 80%, ${c} 80.3%), ${base}`,
    `radial-gradient(circle at 25% 84%, ${b} 0 20%, transparent 20.5%), radial-gradient(circle at 72% 84%, ${c} 0 20%, transparent 20.5%), ${base}`
  ][(n >>> 5) % 6];
  return { art, ink: INK[i] };
};
})();
