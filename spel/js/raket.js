// Raketen: 60 delar (6 platser × 10 nivåer), polkanosen, topprydnaderna och målningarna. Varje del har sin egen form.
import { T, Form, PAL, ljus, blanda, LYSER } from './form.js';
const { PI, sin, cos, floor, abs } = Math;
// etappernas material: [kropp, accent, detalj, metall]
export const MATERIAL = [['#cfd3dc', '#e8583f', '#fff1d6', '#8f93a8'], ['#c98a55', '#7c4a33', '#f2b544', '#8d8796'], ['#d9824b', '#fff1d6', '#a34f36', '#e8b377'], ['#fff1d6', '#e8583f', '#f2b544', '#b9bccb'], ['#d8d2e4', '#7a4f6d', '#f2b544', '#9790ac'], ['#c9502f', '#ffd9a0', '#7b2d2c', '#e6a05e'], ['#6f7896', '#f2b544', '#333352', '#aab3cd'], ['#c4ecf5', '#4f9fce', '#ffffff', '#86b8d8'], ['#f2c65a', '#7b4b9c', '#fff1d6', '#c98b3a'], ['#463a78', '#ffd766', '#8fe3e0', '#a99be8']];
// målningarna: namn → [kropp, accent, detalj, mönster]. De åtta första köps med stjärnor, resten hör till Raketmålaren
export const LACKER = {
  himmel: ['#8ecdf0', '#ffffff', '#3f7fc0', 'moln'], mynta: ['#93dcbd', '#fff1d6', '#3d8f78', 'rand'], solros: ['#ffd152', '#7a4a2c', '#fff1d6', 'blad'], plommon: ['#7a4f8d', '#ffd0a6', '#4a2c60', 'ruta'], lingon: ['#d8314a', '#ffffff', '#7c1730', 'prick'], natt: ['#2b2a5c', '#ffd766', '#8f8ae0', 'prick'], guld: ['#f7c948', '#fff6d0', '#b97a1c', 'ring'], norrsken: ['#263a6b', '#63f0b6', '#c07bf0', 'snurr'],
  polka: ['#fff6ea', '#e6344c', '#c21f3c', 'snurr'], humla: ['#ffc93c', '#3a2c33', '#fff1d6', 'ring'], melon: ['#3f9d5a', '#a7dd7a', '#f0566a', 'blad'], ko: ['#fffaf0', '#4a3b46', '#ef9aa6', 'moln'], giraff: ['#f3c878', '#a8642f', '#fff1d6', 'moln'], zebra: ['#f8f5ee', '#33303f', '#e8583f', 'snurr'], schack: ['#fff1d6', '#2b2140', '#e8583f', 'ruta'], jordgubb: ['#ec4256', '#ffe28a', '#4fa55a', 'prick'], choklad: ['#7b4a34', '#ffe1bd', '#e78fa0', 'rand'], lakrits: ['#3b3547', '#ee7fb0', '#7fd6e0', 'rand'], cirkus: ['#e8433c', '#ffe9b8', '#3e63b8', 'blad'], glass: ['#ffc4d2', '#fff7e6', '#9a6b4c', 'ring'], hav: ['#2f8fa8', '#c9f2ee', '#174e78', 'moln'], skog: ['#4c8a55', '#d9c48a', '#6c4630', 'ruta'],
  eld: ['#f0632d', '#ffd84f', '#8d1f2b', 'snurr'], snö: ['#f4fbff', '#9fd2ee', '#5a93c8', 'prick'], rymd: ['#1f1b3c', '#8f7bf2', '#ffffff', 'prick'], koral: ['#ff8a70', '#fff0dc', '#2d8f94', 'rand'], lavendel: ['#b9a2e6', '#fff6ea', '#6a4aa0', 'blad'], senap: ['#d9a32c', '#344b6d', '#fff1d6', 'ruta'], tomat: ['#e14a34', '#5b9b50', '#fff1d6', 'ring'], regnbage: ['#fff6ea', 'regn', '#5a4a9c', 'ring'],
  snokomet: ['#eef7ff', '#e2563c', '#6fa9d8', 'rand'], gyllene: ['#ffd152', '#8a4fb0', '#fff0b0', 'prick'], karamell: ['#ffb3cd', '#ffffff', '#e8476f', 'snurr'],
};
export const STJARNLACK = Object.keys(LACKER).slice(0, 8), MALARLACK = Object.keys(LACKER).slice(8, 30), HANDELSELACK = Object.keys(LACKER).slice(30);
export const SPARFARG = { eld: ['#fff3b0', '#ffb13d', '#e8583f'], gnistor: ['#ffffff', '#ffe25a', '#ff9a2e'], bubblor: ['#ffffff', '#a8ecff', '#5fb8ee'], hjartan: ['#ffe3ea', '#ff8fae', '#e8476f'], stjarnfall: ['#fffbd6', '#c9b6ff', '#7d6bf0'], polka: ['#ffffff', '#ff6f7f', '#ffffff'], gron: ['#eaffb8', '#8fe05a', '#3fae6a'], konfetti: ['#ffd23f', '#46c7c0', '#ef5d8f'] };
const REGN = ['#ef5350', '#ff9f43', '#ffe066', '#66c96e', '#4fa8ea', '#8e6bd8'];
const monster = (typ, a, b) => (i, j) => { const B = b === 'regn' ? REGN[j % 6] : b; return { rand: i % 4 < 2, ruta: (floor(i / 2) + floor(j / 2)) % 2, ring: j % 3 === 1 || b === 'regn', snurr: ((i + j) % 6 + 6) % 6 < 3, prick: (i * 5 + j * 7) % 11 < 2, blad: i % 4 === 0 || j % 9 === 0, moln: sin(i * 1.7 + j * 2.3) + cos(j * 1.9 - i * 0.9) > 0.75 }[typ] ? B : a; };
// färgerna för en del på nivå e, med vald målning
function klader(e, lack) { const m = MATERIAL[e]; if (!lack || lack === 'original' || !LACKER[lack]) return { a: m[0], b: m[1], c: m[2], m: m[3], yta: null }; const l = LACKER[lack], b = l[1] === 'regn' ? '#ff9f43' : l[1]; return { a: l[0], b, c: l[2], m: m[3], yta: monster(l[3], l[0], l[1]) }; }
// en rund kropp där målningen följer med: l = profilpunkter [radie, höjd]
function kropp(F, C, l, n = 12, f = null) {
  const tat = [], g = n >= 9 ? 2 : 1; l.forEach((p, i) => { if (i) { const q = l[i - 1], k = C.yta ? Math.max(1, Math.round(abs(p[1] - q[1]) / 0.111)) : 1; for (let j = 1; j <= k; j++) tat.push([q[0] + (p[0] - q[0]) * j / k, q[1] + (p[1] - q[1]) * j / k]); } else tat.push(p); });
  F.svarv(tat, n * g, C.yta ? (x, y, z, t) => C.yta(floor(floor(floor(t / 2) / (tat.length - 1)) / g), floor(t / 2) % (tat.length - 1)) : typeof f === 'function' ? (x, y, z, i) => f(x, y, z, floor(i / g)) : f || C.a);
  const [r, y] = l[l.length - 1], [r0, y0] = l[0]; if (r > 0.1) { F.ror(r, r - 0.02, 0.02, n * g, ljus(C.m, 0.1), { y: y - 0.004 }); F.ring(r - 0.012, 0.018, ljus(C.m, -0.2), { y, rx: PI / 2, m: n * g, n: 4 }); } if (r0 > 0.1) F.ror(r0 - 0.02, r0, 0.02, n * g, ljus(C.m, -0.25), { y: y0 - 0.012 });   // lock i båda ändar, så att delen är hel på hyllan
}
const nitar = (F, r, y, n, f, s = 0.035) => { for (let i = 0; i < n; i++) F.klot(s, 1, f, { x: sin(i / n * 2 * PI) * r, z: cos(i / n * 2 * PI) * r, y }); };
const runt = (n, gor, v0 = 0) => { for (let i = 0; i < n; i++) gor(i / n * 2 * PI + v0, i); };
const fonster = (F, y, r, z, ram, n = 10) => { const m = n >= 10 ? 24 : n; F.ror(r * 1.08, r * 1.12, 0.2, m, ljus(ram, -0.12), { y, z: z - 0.02, rx: PI / 2, mitt: 1 }); F.ror(r, r, 0.02, m, '#4a3350', { y, z: z + 0.085, rx: PI / 2, mitt: 1 }); F.ror(r * 0.72, r * 0.72, 0.024, m, '#6b4a62', { x: r * 0.1, y: y - r * 0.12, z: z + 0.085, rx: PI / 2, mitt: 1 }); F.ring(r, r * 0.2, ram, { y, z: z + 0.09, m, n: 7 }); for (let i = 0; i < 6; i++) { const v = i / 6 * 2 * PI + 0.5; F.klot(r * 0.085, 0, ljus(ram, 0.4), { x: sin(v) * r, y: y + cos(v) * r, z: z + 0.09 + r * 0.19 }); } };

// ---------- motorerna: y=0 är toppen, allt hänger nedåt. Returnerar munnens höjd ----------
const MOTOR = [
  (F, C) => { F.ror(0.4, 0.44, 0.2, 20, C.m, { y: -0.2 }); F.ror(0.36, 0.2, 0.34, 20, '#4c4659', { y: -0.54 }); F.ring(0.36, 0.035, C.b, { y: -0.53, rx: PI / 2 }); F.pinne([0.42, -0.1, 0], [0.56, -0.38, 0], 0.04, C.m); return -0.54; },
  (F, C) => { F.ror(0.42, 0.46, 0.24, 8, C.b, { y: -0.24 }); runt(3, (v) => { F.ror(0.2, 0.09, 0.32, 8, C.m, { x: sin(v) * 0.2, z: cos(v) * 0.2, y: -0.56 }); }); F.ring(0.45, 0.035, C.c, { y: -0.12, rx: PI / 2 }); return -0.56; },
  (F, C) => { F.svarv([[0.46, 0], [0.34, -0.16], [0.17, -0.28], [0.26, -0.46], [0.42, -0.66]].reverse(), 24, (x, y) => (y < -0.3 ? '#7a3d2c' : C.a)); F.ring(0.2, 0.04, C.b, { y: -0.27, rx: PI / 2 }); runt(4, (v) => F.pinne([sin(v) * 0.4, -0.02, cos(v) * 0.4], [sin(v) * 0.2, -0.42, cos(v) * 0.2], 0.025, C.m)); return -0.66; },
  (F, C) => { F.ror(0.44, 0.44, 0.16, 24, C.b, { y: -0.16 }); F.svarv([[0.42, -0.72], [0.3, -0.44], [0.2, -0.16]], 24, (x, y, z, i) => (i % 8 < 4 ? C.m : ljus(C.m, 0.35))); F.ring(0.42, 0.03, C.c, { y: -0.7, rx: PI / 2 }); return -0.72; },
  (F, C) => { F.klump(0.42, 1, C.m, { y: -0.14, sy: 0.55, ojamn: 0.08 }); runt(4, (v) => F.ror(0.19, 0.1, 0.34, 7, C.b, { x: sin(v) * 0.27, z: cos(v) * 0.27, y: -0.62, rx: -cos(v) * 0.2, rz: sin(v) * 0.2 }), 0.78); return -0.62; },
  (F, C) => { F.ror(0.36, 0.46, 0.2, 18, C.c, { y: -0.2 }); F.ror(0.46, 0.2, 0.5, 18, C.a, { y: -0.7 }); runt(9, (v) => F.lada(0.05, 0.48, 0.05, C.m, { x: sin(v) * 0.36, z: cos(v) * 0.36, y: -0.68, rx: cos(v) * -0.45, rz: sin(v) * 0.45 })); return -0.7; },
  (F, C) => { F.ror(0.48, 0.48, 0.26, 6, C.c, { y: -0.26 }); nitar(F, 0.46, -0.13, 6, C.b, 0.06); runt(2, (v) => { F.ror(0.27, 0.14, 0.44, 8, C.m, { x: cos(v) * 0.24, y: -0.7 }); F.ring(0.27, 0.03, C.b, { x: cos(v) * 0.24, y: -0.69, rx: PI / 2 }); }); return -0.7; },
  (F, C) => { F.ror(0.42, 0.46, 0.18, 8, C.m, { y: -0.18 }); runt(7, (v) => F.kon(0.12, 0.5, 5, C.a, { x: sin(v) * 0.3, z: cos(v) * 0.3, y: -0.18, rx: PI + cos(v) * 0.3, rz: -sin(v) * 0.3 })); F.ror(0.28, 0.16, 0.44, 8, C.b, { y: -0.62 }); return -0.62; },
  (F, C) => { F.kula(0.4, 24, 10, C.a, { y: -0.16, sy: 0.6 }); F.ring(0.5, 0.06, C.b, { y: -0.2, rx: PI / 2, m: 36 }); F.svarv([[0.4, -0.76], [0.2, -0.5], [0.24, -0.3]], 24, C.m); F.ring(0.4, 0.045, C.c, { y: -0.74, rx: PI / 2 }); return -0.76; },
  (F, C) => { F.ror(0.3, 0.46, 0.22, 8, C.a, { y: -0.22 }); F.ror(0.5, 0.18, 0.5, 8, C.m, { y: -0.76 }); F.ror(0.44, 0.12, 0.5, 8, C.c, { y: -0.79, lyser: 1 }); runt(4, (v) => F.skiva([[0.2, 0], [0.56, -0.3], [0.62, -0.72], [0.4, -0.5]], 0.06, C.b, { ry: v, y: -0.06 })); return -0.78; },
];
// ---------- tankarna: 1,15 höga, y från 0 ----------
const TANK = [
  (F, C) => { kropp(F, C, [[0.4, 0], [0.5, 0.06], [0.5, 0.82], [0.36, 1.02], [0.44, 1.15]]); F.ring(0.505, 0.03, C.m, { y: 0.14, rx: PI / 2 }); F.ring(0.505, 0.03, C.b, { y: 0.74, rx: PI / 2 }); for (const s of [-1, 1]) F.ring(0.13, 0.03, C.m, { x: s * 0.5, y: 0.82, ry: PI / 2 }); },
  (F, C) => { kropp(F, C, [[0.42, 0], [0.53, 0.35], [0.54, 0.6], [0.52, 0.85], [0.42, 1.15]], 12, (x, y, z, i) => (floor(i / 2) % 2 ? C.a : ljus(C.a, 0.14))); for (const [y, r] of [[0.14, 0.475], [0.4, 0.545], [0.76, 0.54], [1.02, 0.465]]) F.ring(r, 0.03, C.m, { y, rx: PI / 2 }); F.ror(0.06, 0.06, 0.1, 6, C.c, { z: 0.52, y: 0.56, rx: PI / 2 }); },
  (F, C) => { kropp(F, C, [[0.4, 0], [0.5, 0.12], [0.5, 0.95], [0.4, 1.15]]); nitar(F, 0.5, 0.18, 10, C.m); nitar(F, 0.5, 0.9, 10, C.m); F.pinne([0.56, 0.05, 0.1], [0.56, 0.95, 0.1], 0.05, C.c); F.pinne([-0.5, 0.2, 0.3], [-0.5, 0.75, 0.3], 0.04, C.c); F.ror(0.13, 0.13, 0.05, 20, C.b, { z: 0.5, y: 0.56, rx: PI / 2 }); F.lada(0.02, 0.09, 0.02, C.c, { z: 0.56, y: 0.55, rz: 0.6 }); },
  (F, C) => { kropp(F, C, [[0.48, 0], [0.48, 1.15]], 12, (x, y, z, i) => C.a); F.ror(0.5, 0.5, 0.2, 24, C.b, { y: 0.16 }); F.ror(0.5, 0.5, 0.2, 24, C.b, { y: 0.8 }); F.lada(0.2, 0.32, 0.05, C.c, { z: 0.47, y: 0.42 }); nitar(F, 0.5, 0.46, 8, C.m, 0.028); },
  (F, C) => { kropp(F, C, [[0.4, 0], [0.4, 1.15]], 10); runt(4, (v) => { F.ror(0.19, 0.19, 0.82, 8, C.b, { x: sin(v) * 0.42, z: cos(v) * 0.42, y: 0.12 }); F.kula(0.19, 16, 8, C.m, { x: sin(v) * 0.42, z: cos(v) * 0.42, y: 0.94 }); }, 0.78); F.ring(0.5, 0.05, C.c, { y: 0.5, rx: PI / 2 }); },
  (F, C) => { const l = [[0.44, 0]]; for (let i = 0; i < 5; i++) l.push([0.53, 0.06 + i * 0.22], [0.53, 0.17 + i * 0.22], [0.45, 0.22 + i * 0.22]); kropp(F, C, l, 10, (x, y) => ((y % 0.22) > 0.05 && (y % 0.22) < 0.18 ? C.a : C.c)); F.lada(0.3, 0.5, 0.1, C.b, { z: 0.5, y: 0.32 }); F.lada(0.3, 0.05, 0.12, C.c, { z: 0.51, y: 0.55 }); },
  (F, C) => { kropp(F, C, [[0.52, 0], [0.52, 1.15]], 6); F.ror(0.56, 0.56, 0.12, 6, C.c, { y: 0.06 }); F.ror(0.56, 0.56, 0.12, 6, C.c, { y: 0.96 }); nitar(F, 0.55, 0.12, 6, C.b, 0.055); nitar(F, 0.55, 1.02, 6, C.b, 0.055); for (let i = 0; i < 4; i++) F.lada(0.5, 0.07, 0.03, i % 2 ? C.c : C.b, { z: 0.46, y: 0.34 + i * 0.12 }); },
  (F, C) => { kropp(F, C, [[0.42, 0], [0.5, 0.15], [0.46, 0.5], [0.52, 0.8], [0.4, 1.15]], 8); runt(5, (v, i) => F.kon(0.09, 0.42, 5, C.c, { x: sin(v) * 0.47, z: cos(v) * 0.47, y: 0.1 + (i % 2) * 0.3, rx: cos(v) * 0.35, rz: -sin(v) * 0.35 })); F.ring(0.47, 0.045, C.b, { y: 0.5, rx: PI / 2 }); },
  (F, C) => { F.ror(0.3, 0.3, 1.15, 20, C.m); if (C.yta) kropp(F, C, [[0.46, 0.02], [0.52, 0.28], [0.46, 0.55], [0.52, 0.84], [0.42, 1.12]]); else for (const y of [0.3, 0.84]) F.kula(0.47, 24, 11, C.a, { y, sy: 0.62 }); F.ring(0.62, 0.05, C.b, { y: 0.3, rx: PI / 2 - 0.25, m: 36 }); F.ring(0.62, 0.05, C.b, { y: 0.84, rx: PI / 2 + 0.25, m: 36 }); },
  (F, C) => { kropp(F, C, [[0.36, 0], [0.54, 0.4], [0.5, 0.8], [0.4, 1.15]], 8); runt(4, (v) => { F.lada(0.06, 0.8, 0.05, C.c, { x: sin(v) * 0.5, z: cos(v) * 0.5, y: 0.2, ry: v, lyser: 1 }); }, 0.4); F.skiva(stjarna(0.2, 0.09), 0.05, C.b, { z: 0.54, y: 0.56 }); F.ring(0.43, 0.04, C.b, { y: 1.08, rx: PI / 2 }); },
];
function stjarna(r, i, n = 5) { const l = []; for (let k = 0; k < n * 2; k++) { const v = k / n * PI, q = k % 2 ? i : r; l.push([sin(v) * q, cos(v) * q]); } return l; }
export { stjarna };
// ---------- kabinerna: 0,8 höga med fönster framåt (+z), där piloten syns ----------
const KABIN = [
  (F, C) => { kropp(F, C, [[0.44, 0], [0.48, 0.1], [0.46, 0.7], [0.4, 0.8]], 10, C.c); fonster(F, 0.42, 0.24, 0.43, C.b); F.lada(0.62, 0.07, 0.1, PAL.tra, { y: 0.08, z: 0.42 }); },
  (F, C) => { F.lada(0.8, 0.72, 0.8, (x, y, z, i) => C.a); for (const x of [-0.4, 0.4]) F.lada(0.09, 0.74, 0.09, C.c, { x, z: 0.4 }); F.lada(0.98, 0.09, 0.98, C.b, { y: 0.71 }); F.lada(0.52, 0.5, 0.04, C.c, { y: 0.13, z: 0.4 }); F.lada(0.4, 0.38, 0.05, '#6b4a2e', { y: 0.19, z: 0.405 }); },
  (F, C) => { kropp(F, C, [[0.42, 0], [0.54, 0.22], [0.54, 0.55], [0.38, 0.8]]); fonster(F, 0.4, 0.27, 0.49, C.b, 8); nitar(F, 0.55, 0.12, 9, C.m); },
  (F, C) => { kropp(F, C, [[0.48, 0], [0.48, 0.55], [0.4, 0.8]]); F.ror(0.5, 0.5, 0.1, 24, C.b, {}); fonster(F, 0.4, 0.26, 0.44, C.c, 12); for (const s of [-1, 1]) F.ror(0.1, 0.1, 0.06, 8, C.m, { x: s * 0.46, y: 0.4, rz: PI / 2, mitt: 1 }); },
  (F, C) => { kropp(F, C, [[0.42, 0], [0.55, 0.3], [0.5, 0.62], [0.36, 0.8]], 10); F.kula(0.33, 20, 11, C.m, { y: 0.4, z: 0.28, sz: 0.75 }); fonster(F, 0.4, 0.25, 0.5, C.c, 8); F.lada(0.12, 0.3, 0.12, C.b, { x: 0.5, y: 0.25 }); F.lada(0.12, 0.3, 0.12, C.b, { x: -0.5, y: 0.25 }); },
  (F, C) => { kropp(F, C, [[0.46, 0], [0.52, 0.16], [0.52, 0.6], [0.44, 0.8]], 8); F.lada(0.68, 0.44, 0.08, C.c, { y: 0.2, z: 0.47 }); F.lada(0.56, 0.32, 0.1, '#6b4a2e', { y: 0.26, z: 0.47 }); F.lada(0.74, 0.08, 0.2, C.b, { y: 0.64, z: 0.46 }); },
  (F, C) => { kropp(F, C, [[0.52, 0], [0.56, 0.4], [0.44, 0.8]], 6); fonster(F, 0.4, 0.26, 0.49, C.b, 6); for (const s of [-1, 1]) { F.ror(0.1, 0.1, 0.34, 6, C.c, { x: s * 0.54, y: 0.2 }); F.klot(0.09, 0, C.b, { x: s * 0.54, y: 0.62, lyser: 1 }); } },
  (F, C) => { kropp(F, C, [[0.4, 0], [0.56, 0.36], [0.36, 0.8]], 7); F.klot(0.35, 1, C.c, { y: 0.4, z: 0.22 }); fonster(F, 0.4, 0.27, 0.54, C.b, 7); },
  (F, C) => { kropp(F, C, [[0.4, 0], [0.5, 0.2], [0.52, 0.45], [0.36, 0.8]]); F.ring(0.66, 0.07, C.b, { y: 0.24, rx: PI / 2 - 0.12, m: 36 }); fonster(F, 0.48, 0.25, 0.44, C.c, 12); runt(6, (v) => F.klot(0.05, 0, C.c, { x: sin(v) * 0.66, z: cos(v) * 0.66, y: 0.3, lyser: 1 })); },
  (F, C) => { kropp(F, C, [[0.42, 0], [0.56, 0.3], [0.5, 0.6], [0.3, 0.8]], 8); fonster(F, 0.38, 0.28, 0.51, C.b, 8); F.ring(0.36, 0.025, C.c, { y: 0.38, z: 0.5, m: 16, lyser: 1 }); for (const s of [-1, 1]) F.skiva([[0, 0], [0.34, 0.12], [0.42, 0.42], [0.05, 0.4]], 0.07, C.b, { x: s * 0.48, y: 0.12, ry: s < 0 ? PI : 0 }); },
];
// ---------- nosarna: y från 0 ----------
const NOS = [
  (F, C) => { kropp(F, C, [[0.46, 0], [0.4, 0.12], [0.08, 0.52], [0.08, 0.72]], 10, C.b); return 0.72; },
  (F, C) => { F.kon(0.58, 0.62, 4, C.yta ? (x, y, z, i) => (i % 2 ? C.a : C.b) : (x, y, z, i) => (i % 2 ? C.b : ljus(C.b, 0.12)), { ry: PI / 4 }); F.klot(0.09, 0, C.c, { y: 0.63 }); return 0.7; },
  (F, C) => { kropp(F, C, [[0.42, 0], [0.4, 0.24], [0.28, 0.46], [0.02, 0.58]]); F.ror(0.07, 0.07, 0.14, 8, C.c, { y: 0.55 }); F.kula(0.09, 16, 9, C.b, { y: 0.74 }); F.ring(0.42, 0.04, C.b, { y: 0.04, rx: PI / 2 }); return 0.82; },
  (F, C) => { kropp(F, C, [[0.44, 0], [0.36, 0.34], [0.2, 0.66], [0, 0.86]], 12, C.b); F.ring(0.44, 0.03, C.c, { y: 0.03, rx: PI / 2 }); return 0.86; },
  (F, C) => { kropp(F, C, [[0.42, 0], [0.46, 0.2], [0.34, 0.5], [0.12, 0.66], [0, 0.68]], 9); for (const [v, y] of [[0.3, 0.3], [2.2, 0.36], [4.1, 0.26], [5.4, 0.48]]) F.klot(0.09, 0, C.b, { x: sin(v) * (0.45 - y * 0.32), z: cos(v) * (0.45 - y * 0.32), y }); return 0.68; },
  (F, C) => { F.ror(0.46, 0.36, 0.2, 8, C.c); kropp(F, C, [[0.36, 0.2], [0.26, 0.6], [0, 1.1]], 8); runt(4, (v) => F.skiva([[0.1, 0.1], [0.42, 0.16], [0.16, 0.62]], 0.05, C.b, { ry: v })); return 1.1; },
  (F, C) => { kropp(F, C, [[0.46, 0], [0.38, 0.3], [0.38, 0.4]], 6); for (let i = 0; i < 4; i++) F.kon(0.36 - i * 0.075, 0.24, 6, i % 2 ? C.b : C.m, { y: 0.38 + i * 0.17, ry: i * 0.5 }); return 1.12; },
  (F, C) => { F.ror(0.42, 0.34, 0.12, 7, C.b); if (C.yta) kropp(F, C, [[0.34, 0.1], [0.2, 0.7], [0, 1]], 7); F.kon(0.3, 0.92, 6, C.a, { y: 0.1 }); runt(5, (v) => F.kon(0.12, 0.46, 5, C.c, { x: sin(v) * 0.24, z: cos(v) * 0.24, y: 0.08, rx: cos(v) * 0.4, rz: -sin(v) * 0.4 })); return 1.02; },
  (F, C) => { F.ror(0.38, 0.2, 0.24, 24, C.m); if (C.yta) kropp(F, C, [[0.1, 0.2], [0.32, 0.36], [0.32, 0.62], [0.05, 0.8]]); else F.kula(0.32, 24, 12, C.a, { y: 0.48 }); F.ring(0.48, 0.055, C.b, { y: 0.48, rx: PI / 2 - 0.35, m: 36 }); F.kon(0.08, 0.26, 6, C.c, { y: 0.78 }); return 1.04; },
  (F, C) => { kropp(F, C, [[0.36, 0], [0.32, 0.3], [0.14, 0.62], [0.06, 0.8]], 8); F.skiva(stjarna(0.32, 0.14), 0.12, C.b, { y: 1.02, lyser: 1 }); F.ring(0.36, 0.035, C.c, { y: 0.06, rx: PI / 2, lyser: 1 }); return 1.3; },
];
const POLKA = (F) => { kropp(F, { yta: monster('snurr', '#fff6ea', '#e6344c') }, [[0.44, 0], [0.4, 0.3], [0.24, 0.66], [0, 0.88]]); F.klot(0.1, 1, PAL.gul, { y: 0.92 }); F.ring(0.44, 0.04, '#e6344c', { y: 0.03, rx: PI / 2 }); return 1; };
// ---------- fenorna: form i sidled [ut, upp], y=0 är tankens botten ----------
const FENA = [
  [3, [[0, 0], [0.42, -0.2], [0.42, 0.02], [0, 0.44]], 0.07, (F, C, v) => { F.skiva([[0.44, 0.02], [0.8, -0.24], [0.8, 0], [0.44, 0.42]], 0.07, PAL.tra, { ry: v }); }],
  [4, [[0.4, 0], [0.86, -0.24], [0.86, 0.3], [0.5, 0.62]], 0.1, (F, C, v) => { F.skiva([[0.46, 0.06], [0.84, -0.14], [0.84, -0.04], [0.46, 0.18]], 0.13, C.c, { ry: v }); }],
  [3, [[0.4, 0], [0.76, -0.34], [0.94, -0.28], [0.86, 0.1], [0.46, 0.6]], 0.06, (F, C, v) => { F.pinne([sin(v + PI / 2) * 0.5, 0.42, cos(v + PI / 2) * 0.5], [sin(v + PI / 2) * 0.86, -0.2, cos(v + PI / 2) * 0.86], 0.035, C.m); }],
  [4, [[0.4, 0], [0.9, -0.42], [0.9, -0.1], [0.44, 0.6]], 0.08, () => {}],
  [3, [[0.4, 0.1], [0.72, 0.2], [0.98, -0.1], [0.98, -0.5], [0.8, -0.5], [0.72, -0.12], [0.4, -0.06]], 0.12, (F, C, v) => { F.ror(0.13, 0.13, 0.07, 7, C.m, { x: sin(v + PI / 2) * 0.89, z: cos(v + PI / 2) * 0.89, y: -0.56 }); }],
  [4, [[0.42, 0.1], [0.98, 0.34], [0.8, -0.02], [1, -0.4], [0.44, -0.12]], 0.07, () => {}],
  [6, [[0.44, 0], [0.78, -0.2], [0.78, 0.2], [0.5, 0.46]], 0.1, (F, C, v) => { F.klot(0.06, 0, C.b, { x: sin(v + PI / 2) * 0.78, z: cos(v + PI / 2) * 0.78, y: 0.02 }); }],
  [5, [[0.4, 0], [0.64, -0.5], [0.96, -0.62], [0.72, 0], [0.46, 0.72]], 0.09, () => {}],
  [4, [[0.44, 0.02], [0.7, -0.3], [1, -0.26], [1.08, 0.04], [0.88, 0.16], [0.86, -0.04], [0.7, 0], [0.5, 0.5]], 0.09, (F, C, v) => { F.klot(0.07, 0, C.c, { x: sin(v + PI / 2) * 0.97, z: cos(v + PI / 2) * 0.97, y: -0.08, lyser: 1 }); }],
  [5, [[0.42, 0], [1.06, -0.58], [0.84, 0], [1, 0.36], [0.48, 0.66]], 0.08, (F, C, v) => { F.skiva([[0.56, 0.08], [0.92, -0.36], [0.76, 0.02], [0.88, 0.24]], 0.1, C.c, { ry: v, lyser: 1 }); }],
];
// ---------- redskapen på sidan: y=0 vid fästet, sticker ut mot +x ----------
const BORR = [
  (F, C) => { F.pinne([0.5, -0.4, 0.2], [0.56, 0.5, 0.2], 0.035, PAL.tra); F.skiva([[-0.12, 0], [0.12, 0], [0.1, -0.24], [0, -0.32], [-0.1, -0.24]], 0.05, C.m, { x: 0.49, y: -0.38, z: 0.2 }); },
  (F, C) => { F.pinne([0.58, -0.5, 0.1], [0.58, 0.5, 0.1], 0.035, PAL.tra); F.lada(0.3, 0.05, 0.05, C.m, { x: 0.58, y: -0.5, z: 0.1 }); for (const d of [-0.13, 0, 0.13]) F.kon(0.03, 0.3, 4, C.m, { x: 0.58 + d, y: -0.5, z: 0.1, rx: PI }); },
  (F, C) => { F.ror(0.09, 0.09, 0.3, 8, C.b, { x: 0.62, y: 0 }); for (let i = 0; i < 5; i++) F.ring(0.09 - i * 0.012, 0.025, C.m, { x: 0.62, y: -0.06 - i * 0.09, rx: PI / 2 + 0.3, m: 16 }); F.kon(0.03, 0.5, 5, C.m, { x: 0.62, rx: PI }); },
  (F, C) => { F.pinne([0.5, 0.1, 0], [0.82, 0.24, 0], 0.045, C.m); F.pinne([0.82, 0.24, 0], [0.8, -0.24, 0], 0.045, C.m); for (const s of [-1, 1]) F.pinne([0.8, -0.24, 0], [0.8 + s * 0.12, -0.46, 0], 0.03, C.b); F.klot(0.07, 0, C.b, { x: 0.82, y: 0.24 }); },
  (F, C) => { F.ror(0.13, 0.13, 0.34, 8, C.b, { x: 0.62, y: 0 }); F.kon(0.17, 0.42, 6, C.m, { x: 0.62, rx: PI }); F.ring(0.14, 0.03, C.c, { x: 0.62, y: 0.02, rx: PI / 2 }); },
  (F, C) => { F.pinne([0.5, 0, 0], [0.8, 0.02, 0], 0.06, C.c); runt(8, (v) => F.kon(0.05, 0.13, 4, C.m, { x: 0.84 + sin(v) * 0.24, y: cos(v) * 0.24, rz: -v })); F.ror(0.24, 0.24, 0.07, 8, C.b, { x: 0.84, rx: PI / 2, mitt: 1 }); },
  (F, C) => { for (const y of [-0.2, 0.2]) F.lada(0.3, 0.07, 0.1, C.c, { x: 0.62, y }); F.ror(0.14, 0.14, 0.62, 6, C.m, { x: 0.76, y: -0.3 }); for (let i = 0; i < 3; i++) F.kon(0.17 - i * 0.045, 0.2, 6, i % 2 ? C.b : C.c, { x: 0.76, y: -0.28 - i * 0.13, rx: PI }); },
  (F, C) => { F.ror(0.1, 0.12, 0.4, 7, C.m, { x: 0.64, y: -0.1 }); F.kon(0.12, 0.5, 6, C.c, { x: 0.64, y: -0.1, rx: PI, lyser: 1 }); F.ring(0.13, 0.03, C.b, { x: 0.64, y: -0.08, rx: PI / 2 }); },
  (F, C) => { F.ring(0.22, 0.05, C.b, { x: 0.76, y: 0.1, m: 24 }); F.kula(0.1, 16, 9, C.c, { x: 0.76, y: 0.1, lyser: 1 }); F.pinne([0.76, -0.12, 0], [0.76, -0.52, 0], 0.05, C.m, { r2: 0.01 }); },
  (F, C) => { F.pinne([0.5, 0.1, 0], [0.8, 0.2, 0], 0.05, C.m); F.skiva(stjarna(0.24, 0.09, 4), 0.08, C.b, { x: 0.84, y: 0.2 }); F.pinne([0.84, 0.05, 0], [0.84, -0.56, 0], 0.05, C.c, { r2: 0.015, lyser: 1 }); },
];
const PRYD = {
  tupp: (F) => { F.pinne([0, 0, 0], [0, 0.3, 0], 0.02, PAL.morkmetall); F.skiva([[-0.2, 0.34], [-0.26, 0.56], [-0.1, 0.44], [0.04, 0.46], [0.08, 0.6], [0.18, 0.6], [0.24, 0.52], [0.16, 0.5], [0.12, 0.34], [0, 0.26]], 0.05, PAL.rod); F.klot(0.05, 0, PAL.gul, { x: 0.24, y: 0.53 }); },
  antenn: (F) => { F.pinne([0, 0, 0], [0, 0.5, 0], 0.02, PAL.metall); for (let i = 0; i < 3; i++) F.pinne([-0.2 + i * 0.05, 0.18 + i * 0.12, 0], [0.2 - i * 0.05, 0.18 + i * 0.12, 0], 0.016, PAL.metall); F.klot(0.05, 0, PAL.rod, { y: 0.54, lyser: 1 }); },
  vindsnurra: (F) => { F.pinne([0, 0, 0], [0, 0.4, 0], 0.02, PAL.tra); runt(4, (v, i) => F.skiva([[0, 0], [0.26, 0.04], [0.2, 0.18]], 0.03, i % 2 ? PAL.rod : PAL.gradde, { y: 0.4, z: 0.04, rz: v })); F.klot(0.05, 0, PAL.gul, { y: 0.4, z: 0.07 }); },
  mane: (F) => { const l = []; for (let i = 0; i <= 8; i++) l.push([sin(i / 8 * PI) * 0.26, -cos(i / 8 * PI) * 0.26]); for (let i = 8; i >= 0; i--) l.push([sin(i / 8 * PI) * 0.12, -cos(i / 8 * PI) * 0.26]); F.skiva(l, 0.09, '#ffe08a', { y: 0.3, x: -0.08, lyser: 1 }); F.pinne([0, 0, 0], [0, 0.06, 0], 0.03, PAL.metall); },
  flagga: (F) => { F.pinne([0, 0, 0], [0, 0.6, 0], 0.02, PAL.tra); F.skiva([[0, 0], [0.4, 0.06], [0.36, 0.16], [0.4, 0.26], [0, 0.24]], 0.03, PAL.rod, { y: 0.34 }); },
  drake: (F) => { F.skiva([[0, -0.24], [0.2, 0.04], [0, 0.24], [-0.2, 0.04]], 0.04, (x) => (x < 0 ? PAL.gul : PAL.rod), { y: 0.34 }); for (let i = 0; i < 3; i++) F.klot(0.035, 0, PAL.bla, { x: 0.05 * (i % 2 ? 1 : -1), y: 0.08 - i * 0.08 }); },
  snoflinga: (F) => { runt(3, (v) => F.lada(0.06, 0.56, 0.05, '#dff6ff', { y: 0.32, rz: v / 2, mitt: 1, lyser: 1 })); F.klot(0.07, 0, '#8fd0f0', { y: 0.32 }); },
  ring: (F) => { F.kula(0.14, 20, 10, '#f2c65a', { y: 0.3 }); F.ring(0.26, 0.04, '#7b4b9c', { y: 0.3, rx: PI / 2 - 0.4, m: 32 }); },
  svans: (F) => { F.klump(0.14, 1, '#c8f0ff', { y: 0.3 }); for (let i = 0; i < 3; i++) F.kon(0.07, 0.4 - i * 0.07, 5, ['#8fe3e0', '#b7a6f5', '#ffe08a'][i], { y: 0.36 - i * 0.05, x: 0.06, rz: -1 - i * 0.35, lyser: 1 }); },
  stjarna: (F) => { F.skiva(stjarna(0.28, 0.12), 0.1, '#ffe08a', { y: 0.34, lyser: 1 }); F.pinne([0, 0, 0], [0, 0.12, 0], 0.03, PAL.gul); },
};
export const PRYDNADER = PRYD;
// en ensam del, till ikoner och hangarens hyllor
export function del(slott, niva, lack) { const F = new Form(niva === 'polka' ? 12 : niva + 3); if (niva === 'polka') { POLKA(F); return F.nat(); } const C = klader(niva, lack); if (slott === 'motor') MOTOR[niva](F, C); if (slott === 'tank') TANK[niva](F, C); if (slott === 'kabin') KABIN[niva](F, C); if (slott === 'nos') NOS[niva](F, C); if (slott === 'borr') { BORR[niva](F, C); } if (slott === 'fena') enFena(F, C, niva); return F.nat(); }
// den ljusare plattan mitt på fenan
const platta = (F, l, d, f, o) => { const n = l.length, x = l.reduce((a, q) => a + q[0], 0) / n, y = l.reduce((a, q) => a + q[1], 0) / n; F.skiva(l.map(([a, c]) => [x + (a - x) * 0.6, y + (c - y) * 0.6]), d + 0.03, ljus(f, 0.17), o); };
function enFena(F, C, e, y = 0) { const [n, l, d, extra] = FENA[e]; runt(n, (v) => { F.skiva(l, d, C.b, { ry: v, y }); platta(F, l, d, C.b, { ry: v, y }); if (y) F.vid(0, y, 0); extra(F, C, v); F.vid(); }, n === 4 || n === 3 ? 0 : 0.2); }
// hela raketen. m = monterat { motor, tank, … }, steg = antal steg. Origo är motorns mun.
// → grupp med .delar (steg som faller av), .munnar (höjder), .hojd, .fonster (platsen för piloten)
export function raket(m, { steg = 1, lack = '', prydnad = '', mk = {} } = {}) {
  const G = new T.Group(), C = (s) => klader(m[s] === 'polka' ? 0 : m[s], lack); G.munnar = []; G.delar = []; let y = 0;
  for (let i = 0; i < steg; i++) {
    const F = new Form(i + 2), sista = i === steg - 1, sk = 1 + (steg - 1 - i) * 0.17, sy = [1, 0.74, 0.66][steg - 1 - i], mun = MOTOR[m.motor](new Form(), C('motor')), bas = -mun * sk, start = y;
    F.vid(0, bas, 0, 0, sk); MOTOR[m.motor](F, C('motor')); F.vid(0, bas, 0, 0, sk); TANK[m.tank](F, C('tank')); if (mk.tank > 1) F.ring(0.52, 0.03, PAL.gul, { y: 0.5, rx: PI / 2 }); if (mk.tank > 2) F.ring(0.52, 0.03, PAL.gul, { y: 0.62, rx: PI / 2 });
    if (i === 0) { const Cf = C('fena'), [n, l, d, extra] = FENA[m.fena]; runt(n, (v) => { F.skiva(l, d, Cf.b, { ry: v, y: 0.12 }); platta(F, l, d, Cf.b, { ry: v, y: 0.12 }); F.vid(0, bas + 0.12 * sk, 0, 0, sk); extra(F, Cf, v); F.vid(0, bas, 0, 0, sk); }, n < 5 ? 0 : 0.2); }
    let topp = bas + 1.15 * sk;
    if (sista) { F.vid(0, topp, 0); KABIN[m.kabin](F, C('kabin')); G.fonsterY = topp + 0.4; F.vid(0, topp - 0.2, 0); BORR[m.borr](F, C('borr')); topp += 0.8; F.vid(0, topp, 0); const h = m.nos === 'polka' ? POLKA(F) : NOS[m.nos](F, C('nos')); topp += h; if (prydnad && PRYD[prydnad]) { F.vid(0, topp - 0.03, 0); PRYD[prydnad](F); topp += 0.3; } } else { F.vid(0, topp, 0); F.ror(0.46 * sk, 0.4, 0.12, 20, PAL.morkmetall); topp += 0.1; }
    const n = F.nat(); n.scale.y = sy; n.position.y = start; G.add(n); G.delar.push(n); G.munnar.push(start); y = start + topp * sy; if (sista) G.fonsterY += start;
  }
  G.hojd = y; return G;
}
// lågan: tre lager som skalas av flygvyn
export function laga(spar = 'eld') { const [a, b, c] = SPARFARG[spar] || SPARFARG.eld, F = new Form(), l = (r, h) => [[0, -h], [r * 0.3, -h * 0.72], [r * 0.78, -h * 0.4], [r, -h * 0.14], [r * 0.8, 0], [0, 0.02]]; F.svarv(l(0.32, 1.55), 12, c, { lyser: 1 }); for (let i = 0; i < 5; i++) F.kon(0.09, 0.55, 5, c, { x: sin(i * 1.257) * 0.24, y: -0.72 - (i % 2) * 0.12, z: cos(i * 1.257) * 0.24, rx: PI, lyser: 1 }); F.svarv(l(0.22, 1.1), 12, b, { z: 0.12, lyser: 1 }); F.svarv(l(0.125, 0.66), 10, a, { z: 0.24, lyser: 1 }); return F.nat(); }
