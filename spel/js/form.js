// Verktyget för all low poly-grafik: former läggs ihop till ett enda nät med färg per yta. Inga bilder, inga modellfiler.
import * as T from '../vendor/three.module.js';
export { T };
const M = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(), V = new T.Vector3(), farger = new Map();
export const farg = (h) => { if (!farger.has(h)) farger.set(h, new T.Color(h)); return farger.get(h); };
export const blanda = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString();
export const ljus = (a, k) => (k >= 0 ? blanda(a, '#fff6e0', k) : blanda(a, '#2b2140', -k));
let nr = 1; const brus = () => { nr = (nr * 16807) % 2147483647; return nr / 2147483647 - 0.5; };
export const PAL = { natt: '#2b2140', plommon: '#7a4f6d', gradde: '#fff1d6', rod: '#e8583f', gul: '#f2b544', tra: '#a5683f', tramork: '#74452f', gras: '#5f9a4e', grasljus: '#86b957', grasmork: '#3f7450', metall: '#b9bccb', morkmetall: '#5d5a74', glas: '#8fdcec', sten: '#8d86a0', hud: '#f3c29a', koppar: '#d5814a', rosa: '#ef9aa6', bla: '#4f7fc4', mynta: '#7fcfae' };

export class Form {
  constructor(fro = 1) { this.p = []; this.c = []; this.l = []; this.m = null; nr = fro * 7919 + 13; }
  // allt som läggs till efter detta flyttas så här. Utan argument: tillbaka till mitten
  vid(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { this.m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(s, s, s)); return this; }
  geo(g, f, o = {}) {
    if (g.index) g = g.toNonIndexed(); EU.set(o.rx || 0, o.ry || 0, o.rz || 0); Q.setFromEuler(EU); P.set(o.x || 0, o.y || 0, o.z || 0); const s = o.s ?? 1; S.set((o.sx ?? 1) * s, (o.sy ?? 1) * s, (o.sz ?? 1) * s); M.compose(P, Q, S); if (this.m) M.premultiply(this.m);
    const a = g.attributes.position, till = o.lyser ? this.l : null, j = o.j ?? 0.035;
    for (let i = 0; i < a.count; i += 3) {
      let mx = 0, my = 0, mz = 0; for (let k = 0; k < 3; k++) { mx += a.getX(i + k) / 3; my += a.getY(i + k) / 3; mz += a.getZ(i + k) / 3; }
      const h = typeof f === 'function' ? f(mx, my, mz, i / 3 | 0) : f, c = farg(h), b = 1 + brus() * 2 * j;
      for (let k = 0; k < 3; k++) { V.set(a.getX(i + k), a.getY(i + k), a.getZ(i + k)).applyMatrix4(M); if (till) till.push(V.x, V.y, V.z, c.r, c.g, c.b); else { this.p.push(V.x, V.y, V.z); this.c.push(c.r * b, c.g * b, c.b * b); } }
    } g.dispose(); return this;
  }
  lada(w, h, d, f, o) { return this.geo(new T.BoxGeometry(w, h, d), f, { ...o, y: (o?.y || 0) + (o?.mitt ? 0 : h / 2) }); }
  ror(r1, r2, h, n, f, o) { return this.geo(new T.CylinderGeometry(r2, r1, h, n, o?.led || 1), f, { ...o, y: (o?.y || 0) + (o?.mitt ? 0 : h / 2) }); }   // r1 nertill, r2 upptill
  kon(r, h, n, f, o) { return this.ror(r, 0, h, n, f, o); }
  klot(r, n, f, o) { return this.geo(new T.IcosahedronGeometry(r, n), f, o); }
  kula(r, a, b, f, o) { return this.geo(new T.SphereGeometry(r, a, b), f, o); }
  ring(r, t, f, o) { return this.geo(new T.TorusGeometry(r, t, o?.n || 5, o?.m || 14, o?.bage || 6.2832), f, o); }
  svarv(l, n, f, o) { return this.geo(new T.LatheGeometry(l.map(([x, y]) => new T.Vector2(x, y)), n), f, o); }
  // en platt form med tjocklek: punkter i x/y
  skiva(l, d, f, o) { const s = new T.Shape(l.map(([x, y]) => new T.Vector2(x, y))); return this.geo(new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), f, o); }
  tak(w, h, d, f, o) { return this.skiva([[-w / 2, 0], [w / 2, 0], [0, h]], d, f, o); }
  // ojämn klump: samma punkt flyttas alltid lika mycket, så att skarvarna håller
  klump(r, n, f, o = {}) { const g = new T.IcosahedronGeometry(r, n), a = g.attributes.position, m = new Map(), k0 = o.ojamn ?? 0.22; for (let i = 0; i < a.count; i++) { const id = [a.getX(i), a.getY(i), a.getZ(i)].map((v) => v.toFixed(3)).join(); if (!m.has(id)) m.set(id, 1 + brus() * 2 * k0); const k = m.get(id); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k, a.getZ(i) * k); } return this.geo(g, f, o); }
  pinne(a, b, r, f, o = {}) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), g = new T.CylinderGeometry(o.r2 ?? r, r, d.length(), o.n || 5); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); const m = A.add(B).multiplyScalar(0.5); g.translate(m.x, m.y, m.z); return this.geo(g, f, o); }
  // → Mesh, eller en grupp med en lysande del
  nat(o = {}) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, o.mat || MATT); m.castShadow = o.skugga ?? true; m.receiveShadow = o.tar ?? true;
    if (this.l.length) { const n = this.l.length / 6, a = new Float32Array(n * 3), c = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { a[i * 3 + k] = this.l[i * 6 + k]; c[i * 3 + k] = this.l[i * 6 + 3 + k]; } const h = new T.BufferGeometry(); h.setAttribute('position', new T.BufferAttribute(a, 3)); h.setAttribute('color', new T.BufferAttribute(c, 3)); m.add(new T.Mesh(h, LYSER)); }
    return m;
  }
}
export const MATT = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
export const LYSER = new T.MeshBasicMaterial({ vertexColors: true });
export const GENOM = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, opacity: 0.42, depthWrite: false });
export const dod = (o) => o.traverse((n) => { n.geometry?.dispose(); });
export const former = (gor, fro, o) => { const F = new Form(fro); gor(F); return F.nat(o); };
