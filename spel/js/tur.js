// En tur med raketen: upp → (skärm ner | rymd → landa → samla) → klar. Bara siffror här, bilden ritas i flygvy.js.
// Styrningen är densamma hela tiden: håll = motorn, dra i sidled (i rymden: åt alla håll) = riktning. Balansagenten flyger med autopilot().
import { VARLDAR, UTFLYKTER, BAKOM, HANDELSER, YTA, nrAv, varld } from './balans.js';
import { slump } from './program.js';
const { sin, cos, abs, max, min, hypot, atan2, PI, floor, sign, exp } = Math;
const klam = (v, a, b) => max(a, min(b, v)), vinkel = (a) => atan2(sin(a), cos(a));
export const DT = 1 / 60;
const HALV = 1.9;                                     // raketens halva längd i rymden
export const BANA = 7.2;                              // halva bredden på banan upp
const FARTER = [5, 5, 5, 6.6, 9, 11.5, 14, 16.5, 19, 22, 23];
export const KROPPAR = [{ k: 'dal', xy: [0, 0], r: 6 }, { k: 'sol', xy: [0, -58], r: 13 }, { k: 'jupiter', xy: [44, 214], r: 15 }, { k: 'saturnus', xy: [-54, 270], r: 12 }, ...VARLDAR.filter((v) => v.xy), ...UTFLYKTER, ...HANDELSER];
export const ANDRASIDAN = [{ k: 'port', hem: 1, xy: [0, 0], r: 6 }, ...BAKOM];   // himlen på andra sidan Star Gate

export class Tur {
  // o: { mal, skepp, fro, dagens, ropa, nabar(k) }
  constructor(o) {
    Object.assign(this, { mal: o.mal, S: o.skepp, dagens: !!o.dagens, kort: !!o.kort, ropa: o.ropa || (() => {}), nabar: o.nabar || (() => true), fro: o.fro || 1 });
    this.R = slump(this.fro); this.t = 0; this.lage = 'upp'; this.klar = null; this.stoft = 0; this.stoftMax = 1; this.perfekt = 0; this.krockar = 0; this.skarm = this.S.skarm; this.skak = 0; this.last = 0; this.mjuk = false; this.osarbar = 0;
    this.v = varld(this.mal); this.nr = nrAv(this.mal); this.kroppar = this.v.bakom ? ANDRASIDAN : KROPPAR.filter((k) => !k.handelse || k.k === this.S.handelse); this.hojdtur = this.dagens || this.v.sort === 'hojd'; this.borjaUpp();
  }
  // ==================== upp genom luften ====================
  borjaUpp() {
    const s = this.S, n = this.dagens ? 2 : s.steg; this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; this.a = 0; this.stegNr = 0; this.antalSteg = n; this.stegTid = this.kort ? 7 : this.hojdtur ? [13, 7.2, 5][n - 1] : [7, 3.9, 2.8][n - 1]; this.kvar = 1; this.brann = false; this.tomt = 0; this.lyft = false; this.topp = 0;
    this.saker = []; const R = this.R, H = this.hojdtur ? 330 : 170; let y = 14, sida = R() < 0.5 ? -1 : 1;
    while (y < H) {                                    // stoft i slingor som man följer, hinder emellan
      const x0 = (R() * 2 - 1) * 4.4, vag = 1 + R() * 2, m = 5; for (let i = 0; i < m; i++) this.saker.push({ s: 'stoft', x: klam(x0 + sin(i / m * PI) * vag * 2 * sida, -6, 6), y: y + i * 2.6, r: 0.5 }); y += m * 2.6 + 6; sida = -sida;
      if (y > 40 && R() < (this.dagens ? 0.6 : 0.42)) { const luft = y / H; this.saker.push({ s: luft < 0.35 ? 'fagel' : luft < 0.7 ? 'askmoln' : 'skrot', x: (R() * 2 - 1) * 5, y: y - 2, r: luft < 0.35 ? 0.8 : 1.35, f: R() * 6 }); }
      if (R() < 0.22 && y > 30) this.saker.push({ s: 'ring', x: (R() * 2 - 1) * 4, y: y + 2, r: 1.7 });
      if (this.hojdtur && !this.dagens && y > 60 && this.saker.filter((o) => o.s === 'rav').length < 9) this.saker.push({ s: 'rav', x: (R() * 2 - 1) * 4.5, y: y + 3, r: 0.7 });
      y += 5 + R() * 4;
    }
    this.vindar = [0, 1, 2].map(() => [0.02 + R() * 0.03, R() * 6, 0.5 + R() * 0.8]); this.stoftMax = this.hojdtur ? 42 : 20;
  }
  vind(y) { let w = 0; for (const [f, p, s] of this.vindar) w += sin(y * f + p) * s; return w * 1.5 * this.S.vind * min(1, y / 30); }
  slapp() {
    if (this.lage !== 'upp' || this.stegNr >= this.antalSteg - 1 || !this.lyft) return null; const bra = this.kvar <= this.S.slapp && this.kvar > 0;
    this.stegNr++; this.kvar = 1; this.tomt = 0; if (bra) { this.perfekt++; this.vy += 11; this.skak = 0.25; } else this.vy += 2; this.ropa('slapp', { bra }); return bra;
  }
  upp(dt, in_) {
    const hall = in_.hall && this.kvar > 0, S = this.S; if (hall && !this.lyft) { this.lyft = true; this.ropa('lyft'); } if (!this.lyft) return;
    this.brann = hall; if (hall) this.kvar = max(0, this.kvar - dt / this.stegTid); const sista = this.stegNr >= this.antalSteg - 1;
    if (this.kvar <= 0) { this.tomt += dt; if (!sista && this.tomt > 1.1) this.slapp(); }
    const till = klam(in_.x || 0, -1, 1) * 0.6; this.a += (till - this.a) * min(1, dt * 7 * S.styr);
    this.vx += (sin(this.a) * 20 * S.styr + this.vind(this.y) - this.vx) * min(1, dt * 4); this.x += this.vx * dt; if (abs(this.x) > BANA) { this.x = sign(this.x) * BANA; this.vx *= -0.2; }
    const slut = sista && this.kvar <= 0; this.vy += ((hall ? 25 * cos(this.a) + this.stegNr * 1.5 : 0) - (slut ? 17 : 8.5) - this.vy * abs(this.vy) * 0.0145) * dt; this.y += this.vy * dt; if (this.y < 0) { this.y = 0; this.vy = max(0, this.vy); } this.topp = max(this.topp, this.y);
    this.plocka(dt, this.x, this.y);
    if (!this.hojdtur) { if (slut && this.tomt > 0.25) this.borjaRymd(); return; }
    if (slut && this.vy <= 0) { this.kvot = this.topp / (this.kort ? this.topp * 0.9 : parHojd(this.antalSteg, this.dagens)); this.borjaNer(); }
  }
  plocka(dt, x, y) {
    this.osarbar = max(0, this.osarbar - dt);
    for (const o of this.saker) {
      if (o.tagen) continue; if (o.fart) { o.x += o.fart[0] * dt; o.y += o.fart[1] * dt; o.fart[0] *= 1 - dt * 0.8; o.fart[1] *= 1 - dt * 0.8; } let dx = o.x - x, dy = o.y - y; if (abs(dy) > 9 || abs(dx) > 9) continue;
      if (o.s === 'sten') { const hx = sin(this.a), hy = cos(this.a), l = klam(dx * hx + dy * hy, -HALV, HALV); dx -= hx * l; dy -= hy * l; }   // raketen är lång: nosen tar emot, inte mitten
      const d = hypot(dx, dy);
      if (o.s === 'stoft' || o.s === 'kanna' || o.s === 'rav') { const m = this.S.magnet + 0.9; if (d < m + 1.6) { const k = min(1, dt * 9 * (1 - d / (m + 1.7)) + (d < m ? dt * 9 : 0)); o.x -= dx * k; o.y -= dy * k; } if (d < 1.15) { o.tagen = 1; if (o.s === 'kanna') { this.bransle = min(1, this.bransle + this.S.kanna); this.ropa('kanna', o); } else if (o.s === 'rav') { this.last++; this.ropa('ravara', o); } else { this.stoft++; this.ropa('stoft', o); } } } else if (o.s === 'ring') { if (d < o.r + 0.3) { o.tagen = 1; if (this.lage === 'rymd') { const v = hypot(this.vx, this.vy) || 1; this.vx *= 1 + 5 / v; this.vy *= 1 + 5 / v; } else this.vy += 6; this.ropa('ring', o); } } else if (d < o.r + 0.75 && this.osarbar <= 0) { this.krock(o, dx, dy, d); }
    }
  }
  krock(o, dx, dy, d) { this.osarbar = 1.1; this.skak = 0.5; this.krockar++; const skydd = this.skarm > 0; if (skydd) this.skarm--; const f = skydd ? 0.8 : 0.5; if (this.lage === 'rymd') { const nx = dx / (d || 1), ny = dy / (d || 1), in_ = max(0, this.vx * nx + this.vy * ny), ut = o.r + 0.8 - d; this.vx = (this.vx - nx * in_) * f - nx * (3.5 + in_ * (skydd ? 0.55 : 0.3)); this.vy = (this.vy - ny * in_) * f - ny * (3.5 + in_ * (skydd ? 0.55 : 0.3)); if (ut > 0) { this.x -= nx * ut; this.y -= ny * ut; } o.fart = [nx * (4 + in_ * 0.9), ny * (4 + in_ * 0.9)]; } else { this.vy *= f; this.vx -= sign(dx || 1) * 5; } this.ropa('krock', { ...o, skydd }); }
  // ==================== ner med fallskärm ====================
  borjaNer() { const M = this.v, mal = this.dagens ? 9999 : M.km; this.kmVid = this.dagens ? 0 : this.S.rackvidd * min(1.12, this.kvot); this.framme = !this.dagens && this.kmVid >= mal * 0.999; this.lage = 'ner'; this.hojd = this.kort ? 30 : 46; this.y = this.hojd; this.vy = -5.4; this.vx = 0; this.a = 0; this.brann = false; this.x = (this.R() < 0.5 ? -1 : 1) * (3.5 + this.R() * 2.5); this.plats = -sign(this.x) * this.R() * 3; this.vindar = this.vindar.map(([f, p, s]) => [f * 4, p, s]); this.saker = []; for (let i = 0; i < 6; i++) this.saker.push({ s: 'stoft', x: this.x + (this.plats - this.x) * (i / 6) + (this.R() - 0.5) * 3, y: this.hojd - 6 - i * (this.kort ? 3.6 : 6), r: 0.5 }); this.ropa('topp', { km: this.kmVid, framme: this.framme }); }
  ner(dt, in_) { this.vx += ((in_.hall ? klam(in_.x || 0, -1, 1) * 6 : 0) + this.vind(this.y * 3) * 0.6 - this.vx) * min(1, dt * 3); this.x = klam(this.x + this.vx * dt, -8, 8); this.a = -this.vx * 0.05; this.y += this.vy * dt; this.plocka(dt, this.x, this.y); if (this.y <= 0) { this.y = 0; this.mjuk = abs(this.x - this.plats) < 1.9; this.ropa('mark', { mjuk: this.mjuk }); this.slut(); } }
  // ==================== fri flygning i solsystemet ====================
  borjaRymd() {
    this.lage = 'rymd'; const v = this.v, d = hypot(...v.xy); this.kurs = atan2(v.xy[0], v.xy[1]); this.a = this.kurs; this.x = sin(this.a) * 7.5; this.y = cos(this.a) * 7.5; const e = this.S.etapp; this.vmax = FARTER[min(10, e)] * this.S.fart; const v0 = this.vmax * (0.55 + 0.12 * this.perfekt); this.vx = sin(this.a) * v0; this.vy = cos(this.a) * v0;
    const a = e < 3 ? 13 : hypot(...VARLDAR[min(e, 10) - 1].xy), b = e > 9 ? 430 : hypot(...VARLDAR[max(2, e)].xy), rack = v.bakom ? d + 24 : a + (b - a) * this.S.andel; this.ring = rack + 1 + this.perfekt * 1.5; this.bransletid = max(5, max(rack, d) / this.vmax * 1.35 + 2.5); this.bransle = 1; this.start = d; this.narmast = d; this.rutor = new Map(); this.ruta = 5.5 + this.vmax * 0.42; this.saker = []; this.stoftMax += 5 + d / this.ruta * 1.5; this.drivit = 0; this.brann = false; this.ropa('rymd');
  }
  // sakerna i rymden ligger i ett rutnät som räknas fram när man kommer nära, så man kan flyga vart som helst
  fyllRymd() {
    const q = this.ruta, X = floor(this.x / q), Y = floor(this.y / q);
    for (let i = X - 3; i <= X + 3; i++) for (let j = Y - 4; j <= Y + 4; j++) {
      const id = i * 1000 + j; if (this.rutor.has(id)) continue; const R = slump(((i * 73856093) ^ (j * 19349663) ^ (this.fro * 83492791)) >>> 0), l = [], x = (i + 0.2 + R() * 0.6) * q, y = (j + 0.2 + R() * 0.6) * q, s = R(); this.rutor.set(id, l);
      if (this.kroppar.some((k) => hypot(k.xy[0] - x, k.xy[1] - y) < k.r + 4)) continue; const balte = abs(hypot(x, y + 58) - 218) < 14;
      if (s < 0.4) { const v = R() * 6.3, b = (R() - 0.5) * 0.9; for (let n = 0; n < 5; n++) l.push({ s: 'stoft', x: x + sin(v + b * n) * n * 1.7, y: y + cos(v + b * n) * n * 1.7, r: 0.5 }); } else if (s < (balte ? 0.86 : 0.62)) l.push({ s: 'sten', x, y, r: 0.9 + R() * 1.1, f: R() * 6 }); else if (s < 0.9 && s > 0.86) l.push({ s: 'kanna', x, y, r: 0.6 }); else if (s >= 0.94) l.push({ s: 'ring', x, y, r: 1.9 });
      this.saker.push(...l);
    }
    if (this.rutor.size > 260) { this.saker = this.saker.filter((o) => hypot(o.x - this.x, o.y - this.y) < q * 6); for (const id of this.rutor.keys()) { const j = ((id % 1000) + 1500) % 1000 - 500, i = (id - j) / 1000; if (abs(i - X) > 5 || abs(j - Y) > 6) this.rutor.delete(id); } }
  }
  rymd(dt, in_) {
    this.fyllRymd(); const ute = hypot(this.x, this.y) > this.ring; if (ute && !this.utanfor) this.ropa('utanfor'); this.utanfor = ute; if (ute) this.bransle = max(0, this.bransle - dt / 0.5); const m = hypot(in_.x || 0, in_.y || 0), hall = in_.hall && this.bransle > 0; this.brann = hall;
    if (in_.hall && m > 0.15) this.a += klam(vinkel(atan2(in_.x, in_.y) - this.a), -1, 1) * min(1, dt * 6.5 * this.S.styr);
    if (hall) { this.bransle = max(0, this.bransle - dt / this.bransletid); const A = this.vmax * 2; this.vx += sin(this.a) * A * dt; this.vy += cos(this.a) * A * dt; }
    let f = hypot(this.vx, this.vy); const br = ute ? 2.8 : hall ? 1.1 : 0.42; if (f > 0) { const k = exp(-br * dt), gr = this.vmax * (hall ? 1 : 1.02); this.vx *= k; this.vy *= k; f *= k; if (f > gr) { const j = 1 - min(1, dt * 1.6) * (1 - gr / f); this.vx *= j; this.vy *= j; } }
    // planeterna drar lite, så att det går att svänga runt dem
    for (const K of this.kroppar) { const dx = K.xy[0] - this.x, dy = K.xy[1] - this.y, d = hypot(dx, dy); if (d < K.r * 3.2 && d > 0.1) { const g = K.r * 1.1 * (1 - d / (K.r * 3.2)); this.vx += dx / d * g * dt; this.vy += dy / d * g * dt; } if (d < K.r + 1.3) { if (K.k !== 'dal' && K.k !== 'sol' && !K.hem && varld(K.k)?.xy && this.nabar(K.k)) { this.mal = K.k; this.v = varld(K.k); this.nr = nrAv(K.k); this.borjaLanda(); return; } this.x = K.xy[0] - dx / d * (K.r + 1.35); this.y = K.xy[1] - dy / d * (K.r + 1.35); const n = (this.vx * dx + this.vy * dy) / d; if (n > 0) { this.vx -= dx / d * n * 1.6; this.vy -= dy / d * n * 1.6; if (n > 2) this.ropa('studs', { k: K.k }); } } }
    this.x += this.vx * dt; this.y += this.vy * dt; this.plocka(dt, this.x, this.y); this.narmast = min(this.narmast, max(0, hypot(this.v.xy[0] - this.x, this.v.xy[1] - this.y) - this.v.r));
    if (this.bransle <= 0) { this.drivit += dt; if (this.drivit > 2 && !(this.narmast < 5 && !ute && this.drivit < 5)) { this.orsak = 'bransle'; this.ropa('tomt'); this.slut(); } } else this.drivit = 0;
  }
  // ==================== landa ====================
  borjaLanda() { const v = this.v; this.lage = 'landa'; this.g = v.g || 1.5; this.x = klam((this.R() * 2 - 1) * 9, -9, 9); this.y = 27; this.vx = -sign(this.x) * 1.5; this.vy = -4.5; this.a = 0; this.plats = klam(-this.x * (0.3 + this.R() * 0.6), -8, 8); this.plats0 = this.plats; this.rorlig = v.sort === 'docka'; this.landT = 0; this.studsar = 0; this.saker = []; for (let i = 0; i < 5; i++) { const k = (i + 1) / 6; this.saker.push({ s: 'stoft', x: this.x + (this.plats - this.x) * k + sin(k * 6) * 1.5, y: 26 - k * 21, r: 0.5 }); } this.stoftMax += 5; this.brann = false; this.ropa('framme', { k: this.mal }); }
  landa(dt, in_) {
    this.landT += dt; if (this.rorlig) this.plats = this.plats0 + sin(this.landT * 0.7) * 2.5; const hall = !!in_.hall; this.brann = hall; this.vy += ((hall ? 9.5 : 0) - this.g * 1.7) * dt; this.vy = klam(this.vy, -11, 3.5); this.vx += ((hall ? klam(in_.x || 0, -1, 1) * 7.5 * this.S.styr : this.vx * 0.9) - this.vx) * min(1, dt * 3); this.x = klam(this.x + this.vx * dt, -11, 11); this.a = this.vx * 0.045; this.y = min(30, this.y + this.vy * dt); this.plocka(dt, this.x, this.y);
    if (this.y <= 0) { this.y = 0; const fart = -this.vy; if (fart > 6.5 && this.studsar < 2) { this.studsar++; this.krockar++; this.skak = 0.4; this.vy = fart * 0.42; this.ropa('duns'); return; } this.mjuk = fart < 3.4 && abs(this.x - this.plats) < 2.4 && !this.studsar; this.ropa('mark', { mjuk: this.mjuk, fart }); this.borjaSamla(); }
  }
  // ==================== samla till fots eller med månbil ====================
  borjaSamla() {
    this.lage = 'samla'; this.framme = true; this.skepX = this.x; this.gx = this.x + 1.6; this.gv = 0; this.hallT = 0; this.syre = this.syreMax = this.S.syre; this.bil = this.S.manbil > 0 && this.v.sort !== 'docka'; this.vand = 1; const R = this.R; this.brott = []; let vx = this.x + 5, hx = this.x - 5; const n = 11;
    for (let i = 0; i < n; i++) { const at = i % 2 ? (hx -= 3.6 + R() * 3) : (vx += 3.6 + R() * 3); this.brott.push({ x: i % 2 ? at + 2 : at - 2, n: i > 6 ? 3 : 1 + floor(R() * 2.4), kvar: 0, f: R() * 6 }); } for (const b of this.brott) b.kvar = b.n; const y = this.S.yta?.(this.mal); this.yta = y ? { ...y, x: this.skepX + (R() < 0.5 ? -1 : 1) * (12 + R() * 3), tid: 0, gjort: 0, med: 0 } : null; if (this.yta) for (const b of this.brott) if (abs(b.x - this.yta.x) < 3.4) b.x += sign(b.x - this.skepX) * 5.5; this.borrar = null; this.framsteg = 0; this.brann = false; this.ropa('samla');
  }
  samla(dt, in_) {
    const till = in_.hall ? klam((in_.x || 0) * 1.6, -1, 1) : 0, v = (this.bil ? 9 + this.S.manbil * 0.6 : 6.2); if (abs(till) > 0.15) this.vand = sign(till); this.gv += (till * v - this.gv) * min(1, dt * 9); this.gx += this.gv * dt; this.syre = max(0, this.syre - dt);
    let b = null; for (const q of this.brott) if (q.kvar > 0 && abs(q.x - this.gx) < 1.5) { b = q; break; } if (b !== this.borrar) { this.borrar = b; this.framsteg = 0; }
    if (b && abs(this.gv) < v * 0.75) { this.framsteg += dt * this.S.borr / 0.62; if (this.framsteg >= 1) { this.framsteg = 0; b.kvar--; this.last++; this.ropa('ravara', { x: b.x, kvar: b.kvar }); } }
    const y = this.yta; if (y && !y.gjort) {
      if (y.med) y.x += (this.gx - this.vand * 1.7 - y.x) * min(1, dt * 7); else if (y.typ === 'astronaut') { if (abs(this.gx - y.x) < 1.7) { y.med = 1; this.ropa('ytan', y); } } else if (abs(this.gx - y.x) < 2.1 && abs(this.gv) < v * 0.75) { y.tid += dt * this.S.borr / YTA.tid; if (y.tid >= 1) { y.tid = 1; y.gjort = 1; this.ropa('ytan', y); } }
    }
    if (this.last >= this.S.last) { this.orsak = 'full'; this.slut(); } else if (this.syre <= 0) { this.orsak = 'syre'; this.slut(); }
  }
  hem() { if (this.lage === 'samla') { this.orsak = 'hem'; this.slut(); } else if (this.lage === 'rymd') { this.orsak = 'avbrot'; this.slut(); } }
  // ==================== slutet ====================
  slut() {
    if (this.klar) return; let del = 1, km; if (this.hojdtur) { del = this.dagens ? 1 : min(1, this.kmVid / this.v.km); km = this.dagens ? Math.round(this.kvot * 1000) : this.kmVid; } else { del = this.framme ? 1 : klam(1 - this.narmast / max(1, this.start - this.v.r - 7), 0, 0.99); km = this.v.km ? this.v.km * del : 0; }
    this.klar = { mal: this.mal, framme: !!this.framme, del, km, kvot: this.kvot || 0, stoft: this.stoft * (this.S.meteor > 1 ? this.S.meteor : 1), stoftMax: this.stoftMax, perfekt: this.perfekt, mjuk: this.mjuk, last: this.last, krockar: this.krockar, orsak: this.orsak || '', tid: this.t, yta: this.yta ? { typ: this.yta.typ, ny: this.yta.ny, gjort: !!(this.yta.gjort || this.yta.med) } : null, dagens: this.dagens }; this.klar.stoft = Math.round(this.klar.stoft); this.lage = 'klar'; this.ropa('klar', this.klar);
  }
  steg(dt, in_) { if (this.klar) return; this.t += dt; this.skak = max(0, this.skak - dt); if (in_.slapp) { this.slapp(); in_.slapp = false; } this[this.lage](dt, in_); }
}
const pars = {};
// höjden som en bra pilot når utan bonusar. Räckvidden gäller den höjden
export function parHojd(steg, dagens) { const id = steg + (dagens ? 'd' : ''); if (pars[id]) return pars[id]; pars[id] = 1; const t = new Tur({ mal: 'moln', dagens, fro: 1, skepp: { ...GRUND, steg } }); t.saker = []; t.vindar = []; const P = autopilot(1, () => 0.5); while (t.lage === 'upp' && t.t < 60) t.steg(DT, P(t)); return (pars[id] = t.topp * 0.9); }
export const GRUND = { etapp: 0, andel: 0, steg: 1, fart: 1, styr: 1, magnet: 1.2, skarm: 2, syre: 15, last: 8, borr: 1, slapp: 0.13, kanna: 0.08, vind: 1, manbil: 0, meteor: 1, rackvidd: 5 };

// ---------- autopiloten: skick 0–1. Lägre skick = sen reaktion, sämre sikte och missade steg ----------
export function autopilot(skick = 1, R = Math.random) {
  const in_ = { hall: true, x: 0, y: 0, slapp: false }; let nasta = 0, slappVid = -1, fel = 0, vill = null;
  return (t) => {
    if (t.t >= nasta) { nasta = t.t + 0.07 + (1 - skick) * 0.22 * (0.5 + R()); fel = (R() - 0.5) * (1 - skick) * 1.4; vill = tank(t, skick, R); }
    const w = vill || { x: 0, hall: true }; in_.x = klam(w.x + fel, -1, 1); in_.y = w.y || 0; in_.hall = w.hall; in_.slapp = false;
    if (t.lage === 'upp' && t.stegNr < t.antalSteg - 1) { if (slappVid < 0) slappVid = R() < 0.25 + skick * 0.7 ? t.S.slapp * (0.15 + R() * 0.7) : (R() < 0.5 ? 0.3 : 0); if (t.kvar <= slappVid) { in_.slapp = true; slappVid = -1; } } return in_;
  };
}
function tank(t, skick, R) {
  if (t.lage === 'upp' || t.lage === 'ner') {
    const fram = t.lage === 'upp' ? 1 : -1, L = t.lage === 'upp' ? 6 + t.vy * 0.45 : 10; let mx = t.lage === 'ner' ? t.plats : 0, b = 1e9; for (const o of t.saker) { if (o.tagen) continue; const d = (o.y - t.y) * fram; if ((o.s === 'stoft' || o.s === 'ring' || o.s === 'rav') && d > 1 && d < L * 1.3 && d < b && (t.lage === 'upp' || t.y > 9)) { b = d; mx = o.x; } }
    for (const o of t.saker) if (!o.tagen && ['fagel', 'askmoln', 'skrot'].includes(o.s) && (o.y - t.y) * fram > -1 && (o.y - t.y) * fram < L && abs(o.x - mx) < o.r + 1.4) mx = o.x + (mx >= o.x ? 1 : -1) * (o.r + 1.7);
    return { x: klam((mx - t.x) * 0.45 - t.vx * 0.07, -1, 1), hall: true };
  }
  if (t.lage === 'rymd') {
    const v = t.v.xy; let dx = v[0] - t.x, dy = v[1] - t.y, d = hypot(dx, dy); dx /= d; dy /= d; const f = hypot(t.vx, t.vy) || 1; let b = 1e9, bo = null;
    if (d > 16) for (const o of t.saker) { if (o.tagen || (o.s !== 'stoft' && o.s !== 'kanna')) continue; const ox = o.x - t.x, oy = o.y - t.y, od = hypot(ox, oy); if (od < t.ruta * 1.5 && od > 1 && (ox * dx + oy * dy) / od > 0.75 && od < b) { b = od; bo = [ox / od, oy / od]; } } if (bo) { dx = dx * 0.35 + bo[0]; dy = dy * 0.35 + bo[1]; }
    const undvik = (x, y, r, kraft) => { const ox = x - t.x, oy = y - t.y, od = hypot(ox, oy), lang = (ox * t.vx + oy * t.vy) / f; if (lang > 0 && od < r + 4 + f * 0.7) { const sid = (ox * t.vy - oy * t.vx) / f; if (abs(sid) < r + 1.7) { const s = (sid >= 0 ? 1 : -1) * kraft; dx -= t.vy / f * s; dy += t.vx / f * s; } } };
    if (R() < 0.5 + skick * 0.5) for (const o of t.saker) if (!o.tagen && o.s === 'sten') undvik(o.x, o.y, o.r, 1.6); for (const K of t.kroppar) if (K.k !== t.mal) undvik(K.xy[0], K.xy[1], K.r + 1, 2.2);
    const n = hypot(dx, dy) || 1, spara = f > t.vmax * 0.8 && t.bransle < 0.25 + 0.5 * d / t.start && abs(vinkel(atan2(dx, dy) - atan2(t.vx, t.vy))) < 0.2; return { x: dx / n, y: dy / n, hall: !spara };
  }
  if (t.lage === 'landa') { const fart = 1.6 + t.y * 0.24, ut = t.plats - t.x; return { x: klam(ut * 0.3 - t.vx * 0.05, -1, 1), hall: -t.vy > fart || (abs(ut) > 2 && t.vy < 0.4 && t.y < 9 + abs(ut)) }; }
  if (t.lage === 'samla') { const y = t.yta; if (y && !y.gjort && !y.med && t.syre > 4 && t.last < t.S.last - 2) return abs(y.x - t.gx) < 1.5 && y.typ !== 'astronaut' ? { x: 0, hall: false } : { x: sign(y.x - t.gx), hall: true }; if (t.borrar) return { x: 0, hall: false }; let b = 1e9, mx = null; for (const q of t.brott) if (q.kvar > 0 && abs(q.x - t.gx) < b) { b = abs(q.x - t.gx); mx = q.x; } return mx == null ? { x: 0, hall: false } : { x: sign(mx - t.gx), hall: true }; }
  return { x: 0, hall: false };
}
export function flygSjalv(o, skick, R = Math.random) { const t = new Tur(o), P = autopilot(skick, R); while (!t.klar && t.t < 180) t.steg(DT, P(t)); if (!t.klar) { t.orsak = 'tid'; t.slut(); } return t; }
