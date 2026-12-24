// Folket i dalen: tio astronauter med eget utseende, geten Komet och byborna på läktaren. Leder: huvud, armar och ben rör sig.
import { T, Form, PAL, ljus } from './form.js';
const { PI, sin, cos } = Math;
// hy, hår, frisyr, kläder, accent, extra
export const FOLKET = {
  tilda: ['#f2bd94', '#b5532c', 'tofs', '#f2b544', '#fff1d6', 'glasogon'], komet: ['get'], ruth: ['#8a5a3c', '#e9e4ee', 'knut', '#5a87a8', '#fff1d6', 'halsduk'], pim: ['#f6cfa8', '#3a2c33', 'kort', '#e8583f', '#fff1d6', 'keps'], bosse: ['#eab38c', '#c98a3a', 'skagg', '#5f8a55', '#7c4a33', 'halm'],
  wren: ['#6b4530', '#2b2140', 'lockar', '#8a63b8', '#ffd766', 'orhange'], knut: ['#f3c4a0', '#8d8796', 'skallig', '#7c4a33', '#f2b544', 'mustasch'], ada: ['#d99e72', '#33262f', 'page', '#3d9a94', '#fff1d6', 'bok'], otto: ['#f5c9a6', '#e8a33c', 'rufs', '#46557f', '#e8583f', 'hjalmlampa'], mio: ['#b87a50', '#4a2c33', 'flata', '#ef8f9c', '#fff1d6', 'stjarna'],
};
const HAR = {
  tofs: (F, c) => { F.klot(0.31, 1, c, { y: 0.05, z: -0.05, sy: 0.98 }); F.klump(0.15, 1, c, { x: -0.02, y: 0.34, z: -0.12, ojamn: 0.12 }); F.lada(0.4, 0.09, 0.12, c, { y: 0.17, z: 0.2, rx: -0.3 }); },
  knut: (F, c) => { F.klot(0.31, 1, c, { y: 0.06, z: -0.06 }); F.klot(0.14, 1, c, { y: 0.24, z: -0.26 }); }, kort: (F, c) => { F.klot(0.305, 1, c, { y: 0.06, z: -0.05 }); },
  skagg: (F, c) => { F.klot(0.3, 1, c, { y: 0.06, z: -0.07 }); F.klump(0.2, 1, c, { y: -0.17, z: 0.14, sy: 0.9, ojamn: 0.12 }); }, lockar: (F, c) => { for (let i = 0; i < 11; i++) F.klump(0.14, 0, c, { x: sin(i * 1.3) * 0.24, y: 0.08 + (i % 4) * 0.075, z: cos(i * 1.3) * 0.2 - 0.12, ojamn: 0.1 }); },
  skallig: (F, c) => { for (const s of [-1, 1]) F.klump(0.1, 0, c, { x: s * 0.26, y: 0, z: -0.06, sy: 1.4 }); }, page: (F, c) => { F.klot(0.32, 1, c, { y: 0.05, z: -0.05 }); for (const s of [-1, 1]) F.lada(0.1, 0.3, 0.24, c, { x: s * 0.27, y: -0.2, z: -0.02 }); F.lada(0.44, 0.1, 0.08, c, { y: 0.1, z: 0.25, rx: -0.2 }); },
  rufs: (F, c) => { F.klot(0.3, 1, c, { y: 0.06, z: -0.06 }); for (let i = 0; i < 6; i++) F.kon(0.09, 0.22, 4, c, { x: sin(i) * 0.18, y: 0.25, z: cos(i) * 0.12 - 0.05, rz: -sin(i) * 0.8, rx: cos(i) * 0.6 }); }, flata: (F, c) => { F.klot(0.31, 1, c, { y: 0.05, z: -0.05 }); for (let i = 0; i < 4; i++) F.klot(0.09 - i * 0.01, 0, c, { x: 0.27, y: -0.12 - i * 0.12, z: -0.04 }); F.klot(0.04, 0, PAL.rod, { x: 0.27, y: -0.54, z: -0.04 }); },
};
const EXTRA = {
  glasogon: (F, a, h) => { if (h) return; for (const s of [-1, 1]) F.ring(0.095, 0.022, '#7c4a33', { x: s * 0.12, y: 0.2, z: 0.24, m: 8, rx: -0.35 }); F.lada(0.6, 0.04, 0.42, '#7c4a33', { y: 0.17, z: -0.03 }); }, halsduk: (F, a) => { F.ring(0.17, 0.07, PAL.rod, { y: -0.29, rx: PI / 2, m: 8 }); },
  keps: (F, a, h) => { if (h) return; F.ror(0.31, 0.24, 0.17, 9, '#46557f', { y: 0.15, z: -0.03 }); F.lada(0.36, 0.04, 0.24, '#46557f', { y: 0.15, z: 0.34 }); }, halm: (F, a, h) => { if (h) return; F.ror(0.52, 0.5, 0.045, 10, '#eec877', { y: 0.17 }); F.ror(0.28, 0.22, 0.2, 9, '#e3b65c', { y: 0.2 }); F.ror(0.29, 0.28, 0.06, 9, PAL.rod, { y: 0.21 }); },
  orhange: (F, a) => { for (const s of [-1, 1]) F.klot(0.045, 0, a, { x: s * 0.29, y: -0.12, lyser: 1 }); }, mustasch: (F) => { for (const s of [-1, 1]) F.kon(0.05, 0.2, 5, '#8d8796', { x: s * 0.09, y: -0.17, z: 0.27, rz: -s * 1.9 }); }, bok: () => {},
  hjalmlampa: (F, a, h) => { if (h) return; F.kula(0.33, 9, 5, '#f2b544', { y: 0.1, z: -0.03, sy: 0.85 }); F.klot(0.075, 0, '#fffbe0', { y: 0.22, z: 0.27, lyser: 1 }); }, stjarna: (F) => { F.klot(0.05, 0, '#ffe08a', { x: -0.2, y: 0.24, z: 0.2, lyser: 1 }); },
};
const oga = (F, x, y, z, r = 0.042) => { F.klot(r, 1, '#33222e', { x, y, z, j: 0 }); F.klot(r * 0.4, 0, '#ffffff', { x: x + r * 0.35, y: y + r * 0.45, z: z + r * 0.75, lyser: 1 }); };
export function huvud(k, hjalm) {
  const [hy, har, fris, , acc, ex] = FOLKET[k], F = new Form(5); F.klot(0.28, 2, hy, { j: 0.012 }); for (const s of [-1, 1]) { oga(F, s * 0.1, 0.01, 0.262); F.klot(0.05, 0, ljus('#ee8f7c', 0.15), { x: s * 0.175, y: -0.075, z: 0.21, sz: 0.4 }); F.klot(0.06, 0, hy, { x: s * 0.28, y: -0.01 }); }
  F.klot(0.038, 0, ljus(hy, -0.12), { y: -0.04, z: 0.285 }); F.ring(0.055, 0.013, '#8a3440', { y: -0.1, z: 0.262, bage: PI, rz: PI, m: 6, n: 4, rx: 0.25 }); HAR[fris](F, har); EXTRA[ex](F, acc, hjalm); return F.nat();
}
// hjälmen: en krage och en glaskupa med blänk
const kupa = (r = 0.42) => { const F = new Form(); F.kula(r, 12, 8, '#cfefff', { j: 0 }); const m = F.nat({ mat: GLAS, skugga: false, tar: false }); const B = new Form(); B.lada(0.04, 0.2, 0.02, '#ffffff', { x: -r * 0.5, y: r * 0.2, z: r * 0.76, rz: -0.5, lyser: 1 }); const b = B.nat(); m.add(b); return m; };
const GLAS = new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.26, depthWrite: false });
export function person(k, { hjalm = 0 } = {}) {
  if (k === 'komet') return get({ hjalm }); const G = new T.Group(), [hy, , , kl, acc] = FOLKET[k] || k, drakt = hjalm ? '#fff1d6' : kl, F = new Form(3);
  F.svarv([[0.2, 0], [0.25, 0.08], [0.23, 0.3], [0.13, 0.46], [0, 0.47]], 8, drakt, { y: 0.24 }); if (hjalm) { F.lada(0.3, 0.34, 0.16, kl, { y: 0.3, z: -0.24 }); F.lada(0.17, 0.11, 0.05, kl, { y: 0.42, z: 0.235, rx: -0.2 }); F.ror(0.24, 0.22, 0.07, 9, acc, { y: 0.66 }); } else { F.lada(0.24, 0.2, 0.05, ljus(kl, 0.18), { y: 0.35, z: 0.225, rx: -0.2 }); for (const s of [-1, 1]) F.klot(0.028, 0, acc, { x: s * 0.09, y: 0.56, z: 0.22 }); if (k === 'ada') { F.lada(0.2, 0.26, 0.07, PAL.rod, { x: 0.32, y: 0.24, z: 0.1, ry: 0.4 }); } }
  G.kropp = F.nat(); G.add(G.kropp); G.huvud = huvud(k, hjalm); G.huvud.position.y = 0.94; G.add(G.huvud); if (hjalm) G.huvud.add(kupa());
  G.armar = [-1, 1].map((s) => { const A = new Form(); A.ror(0.08, 0.075, 0.28, 6, drakt, { y: -0.28 }); A.klot(0.085, 0, hjalm ? acc : hy, { y: -0.31 }); const m = A.nat(); m.position.set(s * 0.23, 0.63, 0); m.rotation.z = s * 0.35; m.s = s; G.add(m); return m; });
  G.ben = [-1, 1].map((s) => { const A = new Form(); A.ror(0.095, 0.1, 0.2, 6, drakt, { y: -0.2 }); A.lada(0.17, 0.11, 0.25, hjalm ? kl : '#6b4030', { y: -0.28, z: 0.04 }); const m = A.nat(); m.position.set(s * 0.115, 0.28, 0); m.s = s; G.add(m); return m; });
  G.ror = (t, gang = 0, jubel = 0) => { for (const b of G.ben) b.rotation.x = sin(t * 11) * b.s * 0.75 * gang; for (const a of G.armar) { a.rotation.x = -sin(t * 11) * a.s * 0.7 * gang; a.rotation.z = a.s * (0.35 + jubel * (2.1 + sin(t * 13 + a.s) * 0.3)); } G.huvud.rotation.z = sin(t * 1.6) * 0.05; G.huvud.position.y = 0.94 + sin(t * 2.4) * 0.008 + Math.abs(sin(t * 11)) * 0.03 * gang; };
  return G;
}
export function get({ hjalm = 0 } = {}) {
  const G = new T.Group(), v = '#fbf4ea', m = '#cdbfc9', F = new Form(8); F.klump(0.33, 1, v, { y: 0.5, sz: 1.35, sy: 0.92, ojamn: 0.07 }); F.kon(0.09, 0.2, 5, v, { y: 0.62, z: -0.46, rx: -0.7 }); F.klump(0.2, 1, v, { y: 0.74, z: 0.34, ojamn: 0.08 }); F.ring(0.2, 0.045, PAL.rod, { y: 0.78, z: 0.37, rx: 1.1, m: 8 }); F.klot(0.07, 0, PAL.gul, { y: 0.66, z: 0.55 }); if (hjalm) { F.lada(0.42, 0.24, 0.42, PAL.rod, { y: 0.66, z: -0.08 }); F.ror(0.09, 0.09, 0.3, 6, PAL.metall, { y: 0.88, z: -0.08, rz: PI / 2, mitt: 1 }); } G.kropp = F.nat(); G.add(G.kropp);
  const H = new Form(6); H.klot(0.22, 1, v, { sz: 1.05 }); H.klot(0.15, 1, '#f3dccf', { y: -0.07, z: 0.18, sz: 0.95 }); for (const s of [-1, 1]) { oga(H, s * 0.13, 0.05, 0.185, 0.045); H.kon(0.08, 0.26, 4, m, { x: s * 0.2, y: 0.02, z: -0.02, rz: -s * 1.9, sz: 0.5 }); H.kon(0.05, 0.24, 5, '#a58b7a', { x: s * 0.09, y: 0.16, z: -0.05, rx: -0.5, rz: -s * 0.25 }); H.klot(0.018, 0, '#7d4a50', { x: s * 0.045, y: -0.04, z: 0.325 }); } H.kon(0.06, 0.18, 5, m, { y: -0.18, z: 0.2, rx: PI }); H.klump(0.09, 0, v, { y: 0.19, z: 0.04 });
  G.huvud = H.nat(); G.huvud.position.set(0, 1.0, 0.48); G.add(G.huvud); if (hjalm) G.huvud.add(kupa(0.42)); G.armar = [];
  G.ben = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([x, z]) => { const A = new Form(); A.ror(0.05, 0.075, 0.26, 5, v, { y: -0.26 }); A.ror(0.06, 0.055, 0.07, 5, '#6b4a55', { y: -0.33 }); const n = A.nat(); n.position.set(x * 0.17, 0.33, z * 0.26); n.s = x * z; G.add(n); return n; });
  G.ror = (t, gang = 0, jubel = 0) => { for (const b of G.ben) b.rotation.x = sin(t * 13) * b.s * 0.7 * gang; G.huvud.rotation.z = sin(t * 1.3) * 0.08; G.huvud.rotation.x = sin(t * 0.9) * 0.08 - jubel * 0.4 * Math.abs(sin(t * 9)); G.kropp.position.y = jubel * Math.abs(sin(t * 9)) * 0.1; };
  return G;
}
// bybor till läktaren: enkla, många och billiga
export function bybo(i) { const hy = ['#f2bd94', '#8a5a3c', '#f6cfa8', '#d99e72', '#6b4530'][i % 5], kl = ['#e8583f', '#5a87a8', '#f2b544', '#5f8a55', '#8a63b8', '#ef9aa6', '#fff1d6'][i % 7], h = ['#4a2c33', '#c98a3a', '#e9e4ee', '#b5532c', '#2b2140'][i * 3 % 5], F = new Form(i + 1); F.ror(0.2, 0.13, 0.4, 6, kl); F.klot(0.18, 1, hy, { y: 0.54 }); if (i % 4 === 0) { F.ror(0.32, 0.3, 0.04, 8, '#eec877', { y: 0.63 }); F.ror(0.18, 0.13, 0.13, 7, '#e3b65c', { y: 0.66 }); } else F.klot(0.19, 1, h, { y: 0.59, z: -0.04 }); for (const s of [-1, 1]) { F.klot(0.028, 0, '#33222e', { x: s * 0.06, y: 0.54, z: 0.17 }); F.pinne([s * 0.17, 0.32, 0], [s * 0.3, i % 3 ? 0.56 : 0.2, 0.05], 0.045, kl); F.klot(0.05, 0, hy, { x: s * 0.31, y: i % 3 ? 0.6 : 0.17, z: 0.05 }); } if (i % 5 === 1) { F.pinne([0.31, 0.6, 0.05], [0.33, 1, 0.05], 0.015, PAL.tra); F.skiva([[0, 0], [0.26, 0.08], [0, 0.17]], 0.02, i % 2 ? PAL.rod : PAL.gul, { x: 0.33, y: 0.82, z: 0.05 }); } return F.nat({ tar: false }); }
