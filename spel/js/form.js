// Verktyget för all low poly-grafik: former läggs ihop till ett enda nät med färg per yta. Inga bilder, inga modellfiler.
import * as T from '../vendor/three.module.js';
export { T };
const M = new T.Matrix4(), Q = new T.Quaternion(), EU = new T.Euler(), P = new T.Vector3(), S = new T.Vector3(), V = new T.Vector3(), farger = new Map();
export const farg = (h) => { if (!farger.has(h)) farger.set(h, new T.Color(h)); return farger.get(h); };
export const blanda = (a, b, k) => '#' + new T.Color(a).lerp(new T.Color(b), k).getHexString();
export const ljus = (a, k) => (k >= 0 ? blanda(a, '#fff6e0', k) : blanda(a, '#2b2140', -k));
let nr = 1; const brus = () => { nr = (nr * 16807) % 2147483647; return nr / 2147483647 - 0.5; };
export const PAL = { natt: '#2b2140', plommon: '#7a4f6d', gradde: '#fff1d6', rod: '#e8583f', gul: '#f2b544', tra: '#a5683f', tramork: '#74452f', gras: '#5f9a4e', grasljus: '#86b957', grasmork: '#3f7450', metall: '#b9bccb', morkmetall: '#5d5a74', glas: '#8fdcec', sten: '#8d86a0', hud: '#f3c29a', koppar: '#d5814a', rosa: '#ef9aa6', bla: '#4f7fc4', mynta: '#7fcfae' };

// en låda med fasade kanter: 6 sidor, 12 kanter och 8 hörn. Kanterna fångar ljuset, så att lådan ser byggd ut
function fasad(w, h, d, b) {
  const p = [], X = w / 2, Y = h / 2, Z = d / 2, tri = (a, c, e, n) => { const ux = c[0] - a[0], uy = c[1] - a[1], uz = c[2] - a[2], vx = e[0] - a[0], vy = e[1] - a[1], vz = e[2] - a[2]; if ((uy * vz - uz * vy) * n[0] + (uz * vx - ux * vz) * n[1] + (ux * vy - uy * vx) * n[2] < 0) p.push(...a, ...e, ...c); else p.push(...a, ...c, ...e); }, fyr = (a, c, e, f, n) => { tri(a, c, e, n); tri(a, e, f, n); };
  for (const s of [-1, 1]) { fyr([s * X, -Y + b, -Z + b], [s * X, Y - b, -Z + b], [s * X, Y - b, Z - b], [s * X, -Y + b, Z - b], [s, 0, 0]); fyr([-X + b, s * Y, -Z + b], [X - b, s * Y, -Z + b], [X - b, s * Y, Z - b], [-X + b, s * Y, Z - b], [0, s, 0]); fyr([-X + b, -Y + b, s * Z], [X - b, -Y + b, s * Z], [X - b, Y - b, s * Z], [-X + b, Y - b, s * Z], [0, 0, s]); }
  for (const s of [-1, 1]) for (const t of [-1, 1]) { fyr([s * X, t * (Y - b), -Z + b], [s * X, t * (Y - b), Z - b], [s * (X - b), t * Y, Z - b], [s * (X - b), t * Y, -Z + b], [s, t, 0]); fyr([s * X, -Y + b, t * (Z - b)], [s * X, Y - b, t * (Z - b)], [s * (X - b), Y - b, t * Z], [s * (X - b), -Y + b, t * Z], [s, 0, t]); fyr([-X + b, s * Y, t * (Z - b)], [X - b, s * Y, t * (Z - b)], [X - b, s * (Y - b), t * Z], [-X + b, s * (Y - b), t * Z], [0, s, t]); for (const q of [-1, 1]) tri([q * X, s * (Y - b), t * (Z - b)], [q * (X - b), s * Y, t * (Z - b)], [q * (X - b), s * (Y - b), t * Z], [q, s, t]); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); return g;
}
// inbakad skugga: ytor som ligger nära andra ytor blir mörkare och svalare. Räknas i ett rutnät över modellen
function vrar(p, c) {
  let ax = 1e9, ay = 1e9, az = 1e9, bx = -1e9, by = -1e9, bz = -1e9; for (let i = 0; i < p.length; i += 3) { ax = Math.min(ax, p[i]); bx = Math.max(bx, p[i]); ay = Math.min(ay, p[i + 1]); by = Math.max(by, p[i + 1]); az = Math.min(az, p[i + 2]); bz = Math.max(bz, p[i + 2]); }
  const stor = Math.max(bx - ax, by - ay, bz - az), r = Math.max(0.028, stor / 40), m = r * 5; ax -= m; ay -= m; az -= m; const nx = Math.ceil((bx - ax + m) / r), ny = Math.ceil((by - ay + m) / r), nz = Math.ceil((bz - az + m) / r), G = new Uint8Array(nx * ny * nz), id = (x, y, z) => ((z - az) / r | 0) * nx * ny + ((y - ay) / r | 0) * nx + ((x - ax) / r | 0);
  for (let i = 0; i < p.length; i += 9) { const e = Math.max(Math.hypot(p[i + 3] - p[i], p[i + 4] - p[i + 1], p[i + 5] - p[i + 2]), Math.hypot(p[i + 6] - p[i], p[i + 7] - p[i + 1], p[i + 8] - p[i + 2]), Math.hypot(p[i + 6] - p[i + 3], p[i + 7] - p[i + 4], p[i + 8] - p[i + 5])), n = Math.min(44, Math.ceil(e / r)); for (let a = 0; a <= n; a++) for (let b = 0; b <= n - a; b++) { const u = a / n, v = b / n, w = 1 - u - v; G[id(p[i] * w + p[i + 3] * u + p[i + 6] * v, p[i + 1] * w + p[i + 4] * u + p[i + 7] * v, p[i + 2] * w + p[i + 5] * u + p[i + 8] * v)] = 1; } }
  const hojd = by - ay - m || 1;
  for (let i = 0; i < p.length; i += 9) {
    const ux = p[i + 3] - p[i], uy = p[i + 4] - p[i + 1], uz = p[i + 5] - p[i + 2], vx = p[i + 6] - p[i], vy = p[i + 7] - p[i + 1], vz = p[i + 8] - p[i + 2]; let X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; const l = Math.hypot(X, Y, Z) || 1; X /= l; Y /= l; Z /= l; const q = Math.hypot(ux, uy, uz) || 1, tx = ux / q, ty = uy / q, tz = uz / q, sx = Y * tz - Z * ty, sy = Z * tx - X * tz, sz = X * ty - Y * tx, cx = (p[i] + p[i + 3] + p[i + 6]) / 3, cy = (p[i + 1] + p[i + 4] + p[i + 7]) / 3, cz = (p[i + 2] + p[i + 5] + p[i + 8]) / 3;
    for (let k = 0; k < 9; k += 3) { const x = p[i + k] * 0.8 + cx * 0.2 + X * r * 1.9, y = p[i + k + 1] * 0.8 + cy * 0.2 + Y * r * 1.9, z = p[i + k + 2] * 0.8 + cz * 0.2 + Z * r * 1.9; let t = 0; for (const [a, b] of RIKT) { const dx = X + tx * a + sx * b, dy = Y + ty * a + sy * b, dz = Z + tz * a + sz * b; if (G[id(x + dx * r * 0.7, y + dy * r * 0.7, z + dz * r * 0.7)]) t += 1; else if (G[id(x + dx * r * 1.8, y + dy * r * 1.8, z + dz * r * 1.8)]) t += 0.6; }
      const o = 1 - Math.min(0.5, t * 0.115), g = 0.88 + 0.2 * Math.min(1, (p[i + k + 1] - ay - m) / hojd * 1.15); c[i + k] *= o * g; c[i + k + 1] *= o * g; c[i + k + 2] *= o ** 0.72 * (0.93 + g * 0.07); }
  }
}
const RIKT = [[0, 0], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]];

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
  lada(w, h, d, f, o) { const m = Math.min(w, h, d); return this.geo(m < 0.045 || o?.lyser || o?.ratt ? new T.BoxGeometry(w, h, d) : fasad(w, h, d, Math.min(0.045, m * 0.2)), f, { ...o, y: (o?.y || 0) + (o?.mitt ? 0 : h / 2) }); }
  ror(r1, r2, h, n, f, o) { return this.geo(new T.CylinderGeometry(r2, r1, h, n, o?.led || 1), f, { ...o, y: (o?.y || 0) + (o?.mitt ? 0 : h / 2) }); }   // r1 nertill, r2 upptill
  kon(r, h, n, f, o) { return this.ror(r, 0, h, n, f, o); }
  klot(r, n, f, o) { return this.geo(new T.IcosahedronGeometry(r, n), f, o); }
  kula(r, a, b, f, o) { return this.geo(new T.SphereGeometry(r, a, b), f, o); }
  ring(r, t, f, o) { return this.geo(new T.TorusGeometry(r, t, o?.n || 5, o?.m || 22, o?.bage || 6.2832), f, o); }
  svarv(l, n, f, o) { return this.geo(new T.LatheGeometry(l.map(([x, y]) => new T.Vector2(x, y)), n), f, o); }
  // en platt form med tjocklek: punkter i x/y
  skiva(l, d, f, o) { const s = new T.Shape(l.map(([x, y]) => new T.Vector2(x, y))), b = Math.min(0.028, d * 0.24), fas = d >= 0.05 && !o?.ratt; return this.geo(new T.ExtrudeGeometry(s, fas ? { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 1, curveSegments: 1 } : { depth: d, bevelEnabled: false }).translate(0, 0, fas ? b - d / 2 : -d / 2), f, o); }
  tak(w, h, d, f, o) { return this.skiva([[-w / 2, 0], [w / 2, 0], [0, h]], d, f, o); }
  // ojämn klump: samma punkt flyttas alltid lika mycket, så att skarvarna håller
  klump(r, n, f, o = {}) { const g = new T.IcosahedronGeometry(r, n), a = g.attributes.position, m = new Map(), k0 = o.ojamn ?? 0.22; for (let i = 0; i < a.count; i++) { const id = [a.getX(i), a.getY(i), a.getZ(i)].map((v) => v.toFixed(3)).join(); if (!m.has(id)) m.set(id, 1 + brus() * 2 * k0); const k = m.get(id); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k, a.getZ(i) * k); } return this.geo(g, f, o); }
  pinne(a, b, r, f, o = {}) { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), g = new T.CylinderGeometry(o.r2 ?? r, r, d.length(), o.n || 5); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())); const m = A.add(B).multiplyScalar(0.5); g.translate(m.x, m.y, m.z); return this.geo(g, f, o); }
  // en färdig form (med inbakad skugga) kopieras in: träd, blommor och stenar ritas en gång och ställs ut på många platser
  bakad() { if (!this.klar) { this.klar = 1; if (this.p.length) vrar(this.p, this.c); } return this; }
  klon(f, x, y, z, s = 1, ry = 0, sy = s) { f.bakad(); const c = Math.cos(ry), q = Math.sin(ry), p = f.p; for (let i = 0; i < p.length; i += 3) { this.p.push(x + (p[i] * c + p[i + 2] * q) * s, y + p[i + 1] * sy, z + (p[i + 2] * c - p[i] * q) * s); this.c.push(f.c[i], f.c[i + 1], f.c[i + 2]); } for (let i = 0; i < f.l.length; i += 6) this.l.push(x + (f.l[i] * c + f.l[i + 2] * q) * s, y + f.l[i + 1] * sy, z + (f.l[i + 2] * c - f.l[i] * q) * s, f.l[i + 3], f.l[i + 4], f.l[i + 5]); return this; }
  // → Mesh, eller en grupp med en lysande del
  nat(o = {}) {
    if (o.vra !== false && this.p.length) vrar(this.p, this.c); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.computeVertexNormals(); const m = new T.Mesh(g, o.mat || MATT); m.castShadow = o.skugga ?? true; m.receiveShadow = o.tar ?? true;
    if (this.l.length) { const n = this.l.length / 6, a = new Float32Array(n * 3), c = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { a[i * 3 + k] = this.l[i * 6 + k]; c[i * 3 + k] = this.l[i * 6 + 3 + k]; } const h = new T.BufferGeometry(); h.setAttribute('position', new T.BufferAttribute(a, 3)); h.setAttribute('color', new T.BufferAttribute(c, 3)); m.add(new T.Mesh(h, LYSER)); }
    return m;
  }
}
// kantljuset: en varm rand där ytan viker undan från kameran
const kantljus = (m) => { m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', 'float kl = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 2.6); outgoingLight += (diffuseColor.rgb * 0.55 + vec3(0.10, 0.06, 0.07)) * kl * clamp(normal.y * 0.6 + 0.55, 0.0, 1.0);\n#include <opaque_fragment>'); }; return m; };
export const MATT = kantljus(new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
export const MARK = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true });
export const LYSER = new T.MeshBasicMaterial({ vertexColors: true });
export const GENOM = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, transparent: true, opacity: 0.42, depthWrite: false });
export const dod = (o) => o.traverse((n) => { n.geometry?.dispose(); });
export const former = (gor, fro, o) => { const F = new Form(fro); gor(F); return F.nat(o); };
