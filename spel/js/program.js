// Rymdprogrammet: allt spelaren äger och allt som händer på marken. Ingen skärm och inget ljud här; händelser går ut genom `ropa`.
import * as B from './balans.js';
const { max, min, floor, round } = Math;
export const dygn = (ms = Date.now()) => { const d = new Date(ms); return floor((ms - d.getTimezoneOffset() * 6e4) / 864e5); };
export const slump = (fro) => { let s = (fro * 2654435761) >>> 0 || 7; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const nyttProgram = () => ({
  v: 1, mynt: B.BORJA.mynt, stj: B.BORJA.stjarnor, rav: {}, ager: {}, nadd: 0, rekord: 0, monterat: Object.fromEntries(B.SLOTT.map((s) => [s, 0])), prydnad: '', prydnader: [],
  lack: 'original', lacker: ['original'], spar: 'eld', sparen: ['eld'], pilot: 'tilda', pilot2: '', mal: 'moln', sonder: [], tankas: 0, forskat: [], forskar: null, album: {}, sidor: {}, prover: 0,
  odling: null, odlat: { dag: 0, n: 0 }, sattid: 0, gava: { n: 0, dag: 0, svit: 0 }, dagsmal: null, dagens: { dag: 0, km: 0, medalj: 0 }, uppdrag: null, kopt: {}, kvitton: [], sett: {}, hoppat: 0,
  raknat: { turer: 0, landat: 0, perfekt: 0, stoft: 0, rav: 0, mjuka: 0, sonder: 0 }, resa: 0, marken: 0, hogst: 0, stil: {}, ytan: {}, pass: 0, senast: Date.now(), extraSond: 0, extraBadd: 0, vangava: { dag: 0, fick: 0 },
});

export class Program {
  constructor(S, ropa = () => {}) { this.S = S; this.ropa = ropa; }
  // ---------- vad man äger ----------
  har(k) { return !!this.S.ager[k]; }
  get antal() { return Object.keys(this.S.ager).length; }
  get etapp() { return min(this.S.nadd, 10); }
  iEtapp(e = this.etapp) { return (B.ETAPPER[e] || []).filter((k) => this.har(k)).length; }
  hog(slott) { let n = 0; for (let e = 1; e < 10; e++) if (this.har(`${slott}.${e}`)) n = e; return n; }
  mk(slott, niva) { return this.har(`${slott}.${niva}+3`) ? 3 : this.har(`${slott}.${niva}+2`) ? 2 : 1; }
  hus(k) { let n = this.har('h.' + k) ? 1 : 0; while (n && this.har(`h.${k}+${n + 1}`)) n++; return n; }
  folk() { return B.FOLK.filter((k) => k === 'tilda' || this.har('f.' + k) || (k === 'komet' && this.S.kopt.start)); }
  oppet(k) { return max(this.antal, this.S.hogst || 0) >= (B.OPPNAR[k] ?? 0); }
  finns(k) { const v = B.oppnasAv[k]; return !v || this.har(v) || (k === 'folk' && this.S.kopt.start); }
  rackvidd() { return B.rackvidd(this.etapp, this.iEtapp()); }
  andel() { return this.etapp > 9 ? 1 : this.iEtapp() / B.ANTAL[this.etapp]; }          // hur nära nästa värld räckvidden är
  nastaVarld() { return B.VARLDAR[this.S.nadd] || null; }
  // ---------- lön ----------
  lon() { const e = this.etapp; return e > 9 ? B.lon(9, 99) * B.LONKLAR : B.lon(e, this.iEtapp()); }
  faktor() { return (this.S.kopt.verkstad ? B.KOPEN.verkstad.lon : 1) * (1 + this.hus('laktare') * B.LAKTARE) * (1 + (this.kraft('lon') || 0)) * (1 + (this.S.marken || 0) * B.RESA.lon); }
  kraft(vad) { let n = 0; for (const p of [this.S.pilot, this.hus('hus') ? this.S.pilot2 : '']) n += B.KRAFT[p]?.[vad] || 0; for (const f of this.S.forskat) n += B.FORSKNING.find((q) => q.k === f)?.av[vad] || 0; return n; }
  // ---------- skeppets egenskaper för flygningen ----------
  skepp() {
    const e = this.etapp, S = this.S, set = Object.values(S.monterat), sats = set.every((x) => x === set[0]) && set[0] > 0;
    return {
      etapp: e, andel: this.andel(), rackvidd: this.rackvidd(), steg: e >= 5 ? 3 : e >= 1 ? 2 : 1, sats, fart: 1 + this.kraft('fart'), styr: 1 + this.kraft('styr') + this.mk('fena', this.hog('fena')) * 0.03, magnet: 1.2 + this.kraft('magnet') + this.hog('nos') * 0.05,
      skarm: 2 + this.kraft('skarm'), syre: 15 + this.kraft('syre') + e * 0.4, last: 8 + this.kraft('last') + this.hus('lager') + (sats ? 1 : 0) + floor(this.hog('kabin') / 2), borr: 1 + this.kraft('borr') + this.hog('borr') * 0.05,
      slapp: 0.13 + this.kraft('slapp'), kanna: 0.08 + this.kraft('bransle'), vind: 1 - this.hus('vader') * 0.15, manbil: this.hus('garage'), meteor: this.meteor() ? B.METEOR.stoft : 1, handelse: this.handelse()?.k, yta: (k) => this.ytuppdrag(k),
    };
  }
  meteor() { const d = new Date().getDay(); return this.oppet('meteor') && (d === 0 || d === 6); }
  handelse() { return this.S.nadd >= B.HANDELSER[0].steg || this.S.resa ? B.handelse() : null; }
  nabar(k) { const i = B.nrAv(k); if (i >= 0) return i <= this.S.nadd; const u = B.varld(k); if (u?.bakom) return this.S.nadd >= 10 && this.S.marken >= u.marken; if (u?.handelse) return this.handelse()?.k === k; return !!u && this.har('h.kikare') && this.S.nadd >= u.steg; }
  besokt(k) { const i = B.nrAv(k); return i >= 0 ? i < this.S.nadd : !!this.S.sett['v_' + k]; }
  // ---------- uppdragen på ytan: laga en rover, öppna en grotta eller hämta hem en strandad astronaut ----------
  ytuppdrag(k) {
    const S = this.S, v = B.varld(k); if (!v || v.sort === 'hojd' || !this.besokt(k)) return null; const l = Object.keys(B.FYND).indexOf(k), kvar = B.YTTYPER.map((_, i) => B.YTTYPER[(i + l) % 3]).filter((q) => !S.ytan[`${k}.${q}`]);
    if (kvar.length && S.sett.ytDag !== dygn()) return { typ: kvar[0], ny: 1 }; return Math.random() < B.YTA.igen ? { typ: B.YTTYPER[floor(Math.random() * 3)], ny: 0 } : null;
  }
  // ---------- veckans resa med vänner ----------
  vecka() { const S = this.S, id = floor((dygn() + 3) / 7); if (S.vecka?.id !== id) S.vecka = { id, n: 0, tagen: 0 }; return S.vecka; }
  tanken(vanner) { const v = this.vecka(), mal = min(B.VECKA.max, B.VECKA.bas + B.VECKA.perVan * vanner.length), n = min(mal, v.n + vanner.reduce((a, q) => a + min(B.VECKA.takPer, q.turer || 0), 0)); return { mal, n, tagen: !!v.tagen, full: n >= mal, till: B.VARLDAR[v.id % 10].k, dagar: 7 - (dygn() + 3) % 7 }; }
  taVecka(vanner) { const q = this.tanken(vanner); if (!vanner.length || !q.full || q.tagen) return null; this.vecka().tagen = 1; const r = B.RAVAROR[min(9, max(0, this.S.nadd - 1))]; this.S.rav[r] = (this.S.rav[r] || 0) + B.VECKA.rav; this.stjarnor(B.VECKA.stjarnor, 'vecka'); return { stj: B.VECKA.stjarnor, rav: [r, B.VECKA.rav] }; }
  // ---------- en ny resa genom porten ----------
  kanResa() { return this.S.nadd >= 10; }
  nyResa() {
    if (!this.kanResa()) return false; const S = this.S; S.hogst = max(S.hogst || 0, this.antal); S.resa = (S.resa || 0) + 1; for (const s of B.SLOTT) S.stil[s] = max(S.stil[s] || 0, this.hog(s)); for (const k of Object.keys(S.ager)) if (B.SLOTT.includes(k.split('.')[0])) delete S.ager[k];
    S.monterat = Object.fromEntries(B.SLOTT.map((s) => [s, S.monterat[s] === 'polka' ? 'polka' : 0])); S.nadd = 0; S.mynt = 0; S.snitt = 0; S.langst = max(S.langst || 0, S.rekord); S.rekord = 0; S.mal = 'moln'; S.uppdrag = null; S.dagsmal = null; this.ropa('resa', { nr: S.resa }); return true;
  }
  // ---------- uppdraget på tavlan: ett i taget, nytt efter varje klar tur ----------
  uppdraget() {
    const S = this.S; if (!this.oppet('uppdrag')) return null; if (S.uppdrag) return S.uppdrag;
    const l = [{ k: 'stoft', n: 14 + min(16, S.nadd * 2) }, { k: 'mjuk', n: 1 }]; if (S.nadd >= 1) l.push({ k: 'perfekt', n: 1 }); if (S.nadd >= 3) l.push({ k: 'last', n: 6 + floor(S.nadd / 2) }, { k: 'krock', n: 0 });
    const kvar = l.filter((q) => q.k !== S.sett.sistUppdrag); S.uppdrag = kvar[floor(Math.random() * kvar.length)]; S.sett.sistUppdrag = S.uppdrag.k; return S.uppdrag;
  }
  uppdragKlart(r) { const u = this.S.uppdrag; if (!u) return false; return { stoft: r.stoft >= u.n, mjuk: r.mjuk, perfekt: r.perfekt >= 1, last: r.last >= u.n, krock: r.framme && r.krockar === 0 }[u.k] || false; }
  // ---------- hemkomst efter en tur. r kommer från tur.js ----------
  landat(r) {
    const S = this.S, i = B.nrAv(r.mal), nu = Date.now(), ut = { mynt: 0, rader: [], rav: {}, fynd: null, ny: false, prov: false, uppdrag: false, stj: 0, r };
    const bas = this.lon() * this.faktor(), T = B.TUR; let f;
    if (r.dagens) f = T.lagre; else if (i < 0) f = r.framme ? T.utflykt : T.halvvags; else if (!r.framme) f = T.halvvags * (0.6 + 0.4 * min(1, r.del)); else if (i >= S.nadd) f = T.nytt; else f = max(T.lagst, i === S.nadd - 1 ? T.framme : T.lagre ** (S.nadd - 1 - i));
    ut.ny = r.framme && !r.dagens && (i >= 0 ? i === S.nadd : !S.sett['v_' + r.mal]);
    const rad = (k, v) => { v = round(v); if (v > 0) { ut.rader.push([k, v]); ut.mynt += v; } };
    rad(r.framme ? 'framme' : 'fard', bas * f * T.grund); rad('stoft', bas * f * T.stoft * min(1.4, r.stoft / r.stoftMax * 1.25)); if (r.mjuk) rad('mjuk', bas * f * T.mjuk); if (r.perfekt) rad('steg', bas * f * T.steg * r.perfekt); if (r.last) rad('last', bas * f * T.last * min(1, r.last / 10)); const yt = r.yta?.gjort ? r.yta : null; if (yt) { rad('yta', bas * f * (yt.ny ? B.YTA.nyLon : B.YTA.lon)); S.raknat.hjalpt = (S.raknat.hjalpt || 0) + 1; if (yt.ny) { S.ytan[`${r.mal}.${yt.typ}`] = 1; S.sett.ytDag = dygn(); } ut.yta = yt; this.ropa('ytan', { k: `${r.mal}.${yt.typ}`, ny: yt.ny }); }
    if (!S.raknat.turer) rad('start', max(0, B.pris(B.ALLA[0]) - S.mynt - ut.mynt));   // första turen räcker alltid till första delen
    if (this.uppdragKlart(r) && !r.dagens) { rad('uppdrag', bas * T.uppdrag); ut.uppdrag = true; S.uppdrag = null; this.mal('uppdrag'); }
    this.mynt(ut.mynt, 'tur');
    const lastat = r.last + (yt ? B.YTA.rav : 0); if (lastat && i >= 0) { const n = lastat, q = B.RAVAROR[r.framme ? i : max(0, i - 1)]; if (r.framme || i > 0) { S.rav[q] = (S.rav[q] || 0) + n; ut.rav[q] = n; S.raknat.rav += n; this.mal('rav', n); } } else if (lastat) { const k = B.RAVAROR[max(0, S.nadd - 1)], n = lastat + 2; S.rav[k] = (S.rav[k] || 0) + n; ut.rav[k] = n; }
    ut.forr = S.rekord; S.raknat.turer++; this.vecka().n++; S.raknat.stoft += r.stoft; if (r.framme) S.raknat.landat++; if (r.perfekt) S.raknat.perfekt += r.perfekt; if (r.mjuk) S.raknat.mjuka++; this.mal('turer'); this.mal('stoft', r.stoft); if (r.perfekt) this.mal('perfekt', r.perfekt);
    S.rekord = max(S.rekord, r.km || 0);
    if (ut.ny) { if (i >= 0) { S.nadd++; S.mal = B.VARLDAR[min(9, S.nadd)].k; } else S.sett['v_' + r.mal] = 1; const vs = i >= 0 && S.resa ? B.RESA.varldstjarna : B.VARLDSTJARNA; this.stjarnor(vs, 'varld'); ut.stj += vs; if (r.mal === 'port') { S.marken = (S.marken || 0) + 1; ut.marke = S.marken; } this.ropa('varld', { k: r.mal, nr: S.nadd }); if (i >= 0 || B.varld(r.mal).handelse || B.varld(r.mal).bakom) ut.fynd = this.fynd(r.mal, 0); }
    else if (r.framme && !r.dagens && this.finns('album')) {   // dagens första landning ger alltid något man inte har, om det finns kvar där
      const d = dygn(), H = B.varld(r.mal).handelse, dk = H ? 'fyndDagH' : 'fyndDag', j = S.sett[dk] === d ? -1 : (B.FYND[r.mal] || []).findIndex((_, q) => !S.album[`${r.mal}.${q}`]); if (j >= 0) { S.sett[dk] = d; ut.fynd = this.fynd(r.mal, j); } else if (!H && Math.random() < B.PROVCHANS + this.kraft('prov')) ut.fynd = this.fynd(r.mal);
    }
    S.senast = nu; if (!r.dagens) S.snitt = S.snitt ? S.snitt * 0.5 + ut.mynt * 0.5 : ut.mynt; return ut;
  }
  // dagens uppskjutning: samma vind och stoft för alla
  dagens(r) { const S = this.S, d = dygn(); if (S.dagens.dag !== d) S.dagens = { dag: d, km: 0, medalj: 0 }; const D = S.dagens, ut = { forr: D.km, km: r.km, stj: 0 }; D.km = max(D.km, r.km); let m = 0; B.DAGENS.medalj.forEach((x, i) => { if (r.kvot >= x) m = i + 1; }); for (let i = D.medalj; i < m; i++) ut.stj += B.DAGENS.stjarnor[i]; D.medalj = max(D.medalj, m); if (m >= 3) S.raknat.guld = (S.raknat.guld || 0) + 1; S.raknat.dagsbast = max(S.raknat.dagsbast || 0, r.km); ut.medalj = m; if (ut.stj) this.stjarnor(ut.stj, 'dagens'); return ut; }
  // ---------- fynd och album ----------
  fynd(v, bestamt) {
    const S = this.S, vikt = B.FYND[v]; if (!vikt) return null; let i = bestamt; if (i == null) { let x = Math.random() * vikt.reduce((a, b) => a + b, 0); i = vikt.findIndex((q) => (x -= q) < 0); }
    const id = `${v}.${i}`, ny = !S.album[id]; S.album[id] = (S.album[id] || 0) + 1; if (ny) { this.stjarnor(B.FYNDSTJARNA, 'fynd'); S.sett.nyttFynd = (S.sett.nyttFynd || 0) + 1; }
    if (ny && B.nrAv(v) >= 0 && vikt.every((_, j) => S.album[`${v}.${j}`])) { S.sidor[v] = 1; const p = B.PRYDNAD[B.nrAv(v)]; S.prydnader.push(p); this.stjarnor(B.SIDSTJARNA, 'sida'); this.ropa('sida', { v, p }); }
    const H = B.varld(v)?.handelse && B.varld(v); if (ny && H && vikt.every((_, j) => S.album[`${v}.${j}`]) && !S.lacker.includes(H.lack)) { S.lacker.push(H.lack); this.ropa('handelse', { k: v, lack: H.lack }); }
    return { id, ny };
  }
  // ---------- köpa ----------
  synliga() { return B.ETAPPER.slice(0, min(10, this.S.nadd + 1)).flat().filter((k) => !this.har(k) && this.forr(k)); }
  forr(k) { const m = k.match(/^(.*)\+(\d)$/); if (!m) return true; return this.har(+m[2] === 2 ? m[1] : `${m[1]}+${m[2] - 1}`) || (+m[2] === 2 && /\.0$/.test(m[1])); }
  lage(k) { if (this.har(k)) return 'ager'; if (B.ETAPPAV[k][0] > this.S.nadd) return 'last'; if (!this.forr(k)) return 'forst'; if (this.S.mynt < B.pris(k)) return 'mynt'; for (const [r, n] of Object.entries(B.ravaraFor(k))) if ((this.S.rav[r] || 0) < n) return 'rav'; return 'kop'; }
  kop(k) {
    if (this.lage(k) !== 'kop') return null; const S = this.S, p = B.pris(k); S.mynt -= p; for (const [r, n] of Object.entries(B.ravaraFor(k))) S.rav[r] -= n; S.ager[k] = 1;
    const [s, n] = k.split('.'); if (B.SLOTT.includes(s) && !n.includes('+')) { S.monterat[s] = +n; S.sett.nyDel = k; } this.mal('kop'); this.ropa('kopt', { k, p }); for (const [f, a] of Object.entries(B.OPPNAR)) if (a === this.antal && !S.resa) this.ropa('oppnat', { k: f }); return { k, p };
  }
  // billigaste varan som går att köpa nu, och den man sparar till
  tips() { const l = this.synliga().sort((a, b) => B.pris(a) - B.pris(b)); return { kop: l.find((k) => this.lage(k) === 'kop') || null, nasta: l[0] || null }; }
  mynt(n, vad) { this.S.mynt += n; this.ropa('mynt', { n, vad }); } stjarnor(n, vad) { this.S.stj += n; this.ropa('stj', { n, vad }); }
  // ---------- sonder ----------
  sondplatser() { return B.SONDPLATSER + (this.S.kopt.ramp ? 1 : 0) + this.S.extraSond + (this.hus('sondramp') >= 3 ? 1 : 0); }
  kanSonda() { return this.har('h.sondramp') && this.S.nadd > 0 && this.S.sonder.length < this.sondplatser() && this.S.tankas <= Date.now(); }
  sonda(k, till) { if (!this.kanSonda()) return false; const q = B.SONDER.find((s) => s.k === k); this.S.sonder.push({ k, till, slut: Date.now() + q.sek * 1000, tot: q.sek }); this.S.raknat.sonder++; this.mal('sond'); this.ropa('sond', { k, till }); return true; }
  sondlon(q) { return this.lon() * q.lon * (1 + (this.hus('sondramp') - 1) * 0.05) * (this.S.kopt.ramp ? B.KOPEN.ramp.sondlon : 1); }
  sondHem(s) {
    if (s.slut > Date.now()) return null; const S = this.S, q = B.SONDER.find((x) => x.k === s.k), i = max(0, B.nrAv(s.till)); S.sonder.splice(S.sonder.indexOf(s), 1); S.tankas = Date.now() + B.TANKA * 1000;
    const m = round(this.sondlon(q)); this.mynt(m, 'borta'); const n = q.rav + i % 3; S.rav[B.RAVAROR[i]] = (S.rav[B.RAVAROR[i]] || 0) + n; const fynd = []; if (this.finns('album')) for (let j = 0; j < q.prov + (this.kraft('prov') >= 1 ? 1 : 0); j++) if (Math.random() < 0.6) fynd.push(this.fynd(s.till)); return { mynt: m, rav: [B.RAVAROR[i], n], fynd };
  }
  // ---------- forskning ----------
  forskbara() { return this.har('h.labb') ? B.FORSKNING.filter((f) => !this.S.forskat.includes(f.k) && f.etapp <= this.S.nadd) : []; }
  kanForska(f) { return !this.S.forskar && Object.entries(f.rav).every(([r, n]) => (this.S.rav[r] || 0) >= n); }
  forska(k) { const f = B.FORSKNING.find((q) => q.k === k); if (!this.kanForska(f)) return false; for (const [r, n] of Object.entries(f.rav)) this.S.rav[r] -= n; const sek = f.sek * (1 - (this.hus('labb') - 1) * 0.08); this.S.forskar = { k, slut: Date.now() + sek * 1000, tot: sek }; this.ropa('forskar', { k }); return true; }
  // ---------- hoppa över väntan ----------
  hoppPris(slut) { const s = (slut - Date.now()) / 1000; return s <= 0 ? 0 : this.S.hoppat ? B.hoppPris(s) : 0; }
  hoppa(sak) { const p = this.hoppPris(sak.slut); if (this.S.stj < p) return false; if (p) this.stjarnor(-p, 'hopp'); this.S.hoppat++; sak.slut = Date.now(); this.steg(); return true; }
  // ---------- satelliter, växthus ----------
  satellitMynt() { if (!this.har('h.parabol')) return 0; const S = this.S, tim = min(B.SATELLIT.max, (Date.now() - (S.sattid || Date.now())) / 36e5); return round(this.lon() * 60 * B.SATELLIT.andel * min(1, tim / B.SATELLIT.max) * (1 + (this.hus('parabol') - 1) * 0.1)); }
  tomSatelliter() { const n = this.satellitMynt(); this.S.sattid = Date.now(); if (n) this.mynt(n, 'borta'); return n; }
  baddar() { return 1 + this.S.extraBadd; }
  sa() { const S = this.S; if (!this.har('h.vaxthus') || S.odling) return false; if (S.odlat.dag !== dygn()) S.odlat = { dag: dygn(), n: 0 }; if (S.odlat.n >= B.VAXTHUS.perDag) return false; S.odling = { slut: Date.now() + B.VAXTHUS.sek * 1000, tot: B.VAXTHUS.sek }; return true; }
  skorda() { const S = this.S; if (!S.odling || S.odling.slut > Date.now()) return 0; S.odling = null; S.odlat.n++; const n = B.VAXTHUS.stjarnor * this.baddar(); this.stjarnor(n, 'skord'); this.mal('skord'); return n; }
  // ---------- gåvan, dagsmålen ----------
  gavaVantar() { return this.oppet('gava') && this.S.gava.dag < dygn(); }
  taGava() {
    if (!this.gavaVantar()) return null; const g = this.S.gava, d = dygn(); g.svit++; const q = B.GAVA[g.n % 7], ut = { nr: g.n % 7, svit: g.svit }; g.dag = d; g.n++;
    if (q.s) { ut.stj = q.s; this.stjarnor(q.s, 'gava'); } if (q.m) { ut.mynt = round(this.lon() * q.m * (1 + min(B.SVITMAX, g.svit * B.SVIT))); this.mynt(ut.mynt, 'gava'); } if (q.r) { const r = B.RAVAROR[max(0, this.S.nadd - 1)]; this.S.rav[r] = (this.S.rav[r] || 0) + q.r; ut.rav = [r, q.r]; } return ut;
  }
  dagsmalen() {
    const S = this.S, d = dygn(); if (S.dagsmal?.dag === d) return S.dagsmal; const r = slump(d * 31 + 5), l = [['turer', 4], ['stoft', 60]]; if (B.ETAPPER.slice(0, min(10, S.nadd + 1)).flat().filter((k) => !this.har(k)).length >= 3) l.push(['kop', 3]); if (S.nadd >= 1) l.push(['perfekt', 3]); if (S.nadd >= 3) l.push(['rav', 15]); if (this.har('h.sondramp')) l.push(['sond', 1]); if (this.har('h.vaxthus')) l.push(['skord', 1]);
    while (l.length > B.DAGSMAL.antal) l.splice(floor(r() * l.length), 1); return (S.dagsmal = { dag: d, l: l.map(([k, n]) => ({ k, n, har: 0, tagen: 0 })), alla: 0 });
  }
  mal(k, n = 1) { if (!this.oppet('dagsmal')) return; for (const m of this.dagsmalen().l) if (m.k === k && m.har < m.n) { m.har = min(m.n, m.har + n); if (m.har >= m.n) this.ropa('dagsmal', m); } }
  taMal(i) { const D = this.dagsmalen(), m = D.l[i]; if (!m || m.tagen || m.har < m.n) return 0; m.tagen = 1; let n = B.DAGSMAL.stjarnor; if (D.l.every((q) => q.tagen) && !D.alla) { D.alla = 1; n += B.DAGSMAL.alla; } this.stjarnor(n, 'dagsmal'); return n; }
  malVantar() { return this.oppet('dagsmal') && this.dagsmalen().l.some((m) => !m.tagen && m.har >= m.n); }
  // ---------- stjärnköp och riktiga köp ----------
  agerLack(k) { const S = this.S; return k === 'original' || S.lacker.includes(k) || (B.LACKPRIS[k] ? !!S.kopt.allt : !!S.kopt.malare); }
  delarKvar() { return B.KOPEN.allt.ger.filter((k) => !this.S.kopt[k]).length; }   // Whole Company visas bara när minst två delar saknas
  kopStj(sort, k, p) { const S = this.S; if (S.stj < p) return false; if (sort === 'lack') { if (S.lacker.includes(k)) return false; S.lacker.push(k); S.lack = k; } else if (sort === 'spar') { if (S.sparen.includes(k)) return false; S.sparen.push(k); S.spar = k; } else if (sort === 'sond') S.extraSond = 1; else if (sort === 'badd') S.extraBadd = 1; else return false; this.stjarnor(-p, 'kopstj'); return true; }
  gePaket(k) { const S = this.S, P = B.KOPEN[k]; if (!P) return; if (['start', 'verkstad', 'ramp', 'malare', 'allt'].includes(k)) { const forsta = !S.kopt[k]; S.kopt[k] = 1; for (const g of P.ger || []) S.kopt[g] = 1; if (P.stjarnor && forsta) this.stjarnor(P.stjarnor, 'kop'); if (k === 'start' && forsta) { S.monterat.nos = 'polka'; } } else this.stjarnor(P.stjarnor, 'kop'); }
  // ---------- klockan ----------
  steg() { const S = this.S, nu = Date.now(); if (S.forskar && S.forskar.slut <= nu) { const k = S.forskar.k; S.forskar = null; S.forskat.push(k); this.ropa('forskat', { k }); } if (this.har('h.parabol') && !S.sattid) S.sattid = nu; }
  borta() { const S = this.S, sek = max(0, (Date.now() - S.senast) / 1000); this.steg(); const hemma = S.sonder.filter((s) => s.slut <= Date.now()); S.senast = Date.now(); return { sek, hemma, sat: this.satellitMynt() }; }
  spara() { this.S.senast = Date.now(); return this.S; }
}
