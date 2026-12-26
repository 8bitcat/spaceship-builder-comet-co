// Bilden man kan dela: raketen, besättningen och hur långt man har kommit. Samma kod ritar slutbilden efter Star Gate.
import { T, Form, PAL, dod, ljus } from './form.js';
import { raket, laga } from './raket.js';
import { person, huvud } from './folk.js';
import { ramp } from './hus.js';
import { planet, YTOR, DEKOR } from './himlar.js';
import { gran, tuva, blomma } from './vaxter.js';
import { Himmel, stjarnfalt, ljuset, kullar, mark, moln } from './scen.js';
import { t, km } from './text.js';
import { varldNamn } from './ord.js';
import { VARLDAR } from './balans.js';
import { APP_STORE_ID } from './config.js';
import { tillagg, stat } from './mobil.js';
import { L } from './lag.js';
const { sin, cos, max, min, abs, PI } = Math, BR = 1080, HO = 1350;
const pilot = (r, k) => { if (k === 'komet') { const h = person('komet').huvud; h.scale.setScalar(0.85); h.position.set(0, r.fonsterY - 0.05, 0.44); r.add(h); } else { const h = huvud(k); h.scale.setScalar(0.62); h.position.set(0, r.fonsterY - 0.02, 0.47); r.add(h); } };
const rad = (scen, folk, y, z, b, st, hjalm) => folk.forEach((k, i) => { const n = folk.length, q = person(k, { hjalm }), u = n > 1 ? i / (n - 1) * 2 - 1 : 0; q.scale.setScalar(st * (k === 'komet' ? 0.95 : 1)); q.position.set(u * b, y, z - abs(u) * -0.5 + (i % 2) * -0.5); q.rotation.y = -u * 0.35; q.ror(i * 1.7, 0, i % 3 === 2 ? 0 : 1); scen.add(q); });
function scenen(sort) {
  const P = L.P, S = P.S, scen = new T.Scene(), kam = new T.PerspectiveCamera(32, BR / HO, 0.5, 300), slut = sort === 'slut', folk = P.folk().filter((k) => k !== S.pilot || k === 'komet'), mal = VARLDAR[max(0, S.nadd - 1)].k;
  const r = raket(S.monterat, { steg: P.skepp().steg, lack: S.lack, prydnad: S.prydnad, mk: { tank: P.mk('tank', P.hog('tank')) } }); pilot(r, S.pilot); const him = slut ? new Himmel(['#120d30', '#2c2167', '#5643a8', '#a48cf0']) : new Himmel(['#2b2154', '#6d4a84', '#d9777c', '#ffc685']); scen.add(him.m); him.sken(slut ? 0 : 0.45, slut ? 0.2 : 0.35, 1.5, 0.45, slut ? '#a48cf0' : '#ffb070'); ljuset(scen, { vid: [-6, 10, 12], rymd: 2, styrka: 2.8, skugga: 14 });
  const st = stjarnfalt(320, 60, 44, 0, 0.26); st.position.set(0, 16, -40); scen.add(st);
  if (slut) {
    const p = planet('port', 1); p.scale.setScalar(6.1); p.position.set(0, 8.2, -12); p.scale.setScalar(5.6); scen.add(p); const [, , m1, m2] = YTOR.port, hj = (x, z) => sin(x * 0.6 + z) * 0.1 + max(0, -z - 3) * 0.06; scen.add(mark(60, 26, 60, 26, -3, hj, (x, z, y, c) => (c > 0.3 ? ljus(m1, 0.12) : c > -0.2 ? m1 : m2), 0.035)); const D = new Form(4); for (let i = 0; i < 10; i++) { const x = (i % 2 ? 1 : -1) * (4.6 + (i * 7 % 5) * 0.8), z = -1 - (i * 3 % 7); D.vid(x, hj(x, z), z, i, 1.5); DEKOR.stjarnor(D, i); } scen.add(D.nat({ vra: false }));
    const s = 5.2 / r.hojd; r.scale.set(s * 1.15, s, s * 1.15); r.position.set(0.3, 4.6, -4); r.rotation.set(-0.35, 0.3, -0.28); const e = laga(S.spar); e.scale.set(1.3, 1.7, 1.3); e.position.y = 0.05; r.add(e); scen.add(r); rad(scen, [S.pilot, ...folk.filter((k) => k !== S.pilot)].slice(0, 7), 0, 3.2, 3.5, 1.45, 1); kam.position.set(0, 5, 26); kam.lookAt(0, 4.35, 0);
  } else {
    if (!['moln', 'kant'].includes(mal)) { const p = planet(mal, 1); p.scale.setScalar(mal === 'port' ? 2.7 : 3.2); p.position.set(-5.2, 11, -16); p.rotation.y = 0.15; scen.add(p); } for (const [b, h, z, f, y, n, o] of [[90, 9, -34, '#8a5f92', -1, 15, { sno: '#ffe3d6', dis: '#d88a8c' }], [70, 5, -22, '#6f9a5c', 0, 9, { typ: 'kulle', trad: '#4a7f5e', akrar: ['#7fae58', '#93bb5e', '#e2bd62', '#6f9f58', '#a9c46a', '#b98fc0'] }]]) { const k = kullar(b, h, 2, f, b, n, o); k.position.set(0, y, z); scen.add(k); }
    scen.add(mark(50, 26, 60, 32, -5, () => 0, (x, z, y, c) => (Math.hypot(x, z * 1.2) < 3 + c * 0.4 ? (c > 0.1 ? '#e9bf88' : '#dcae76') : c > 0.42 ? '#a3cc64' : c > 0.1 ? PAL.grasljus : c > -0.24 ? '#74ab54' : PAL.gras), 0.035)); const D = new Form(4), G = [gran(1), gran(2)], U = [tuva(1), tuva(2)], B = ['#ffe08a', '#ffffff', '#ffb0bf'].map(blomma); for (let i = 0; i < 16; i++) D.klon(G[i % 2], (i % 2 ? 1 : -1) * (6 + (i * 37 % 50) / 10), 0, -6 - (i * 53 % 70) / 10, 1.8 + (i % 3) * 0.3, i); for (let i = 0; i < 90; i++) { const x = sin(i * 12.9) * 9, z = 6 - (i * 29 % 120) / 10; if (Math.hypot(x, z) > 3.2) D.klon(i % 3 ? U[i % 2] : B[i % 9 / 3 | 0], x, 0, z, 1.5, i); } scen.add(D.nat({ vra: false })); for (let i = 0; i < 4; i++) { const m = moln(i + 2, '#ffd9c4'); m.position.set([-7, 7, 2, -3][i], [8, 9.6, 14, 6.4][i], -20); m.scale.setScalar(0.9 + i % 2 * 0.3); scen.add(m); }
    const s = 7.4 / r.hojd, w = s ** 0.55 * 1.0 + s * 0.42; r.scale.set(w, s, w); r.position.y = 0.7; r.rotation.y = 0.3; scen.add(r); const q = ramp(5.4); q.scale.setScalar(1.25); q.position.set(0, -0.03, -0.3); scen.add(q); rad(scen, folk.slice(0, 6), 0, 3.6, 3.3, 1.6, 0); kam.position.set(0, 5.6, 25.5); kam.lookAt(0, 4.3, 0);
  }
  return { scen, kam, mal };
}
const skriv = (c, text, y, st, f, kant, typ = 'Coiny', bredd = 960) => { c.font = `${typ === 'Coiny' ? 400 : 700} ${st}px ${typ}`; const w = c.measureText(text).width; if (w > bredd) c.font = c.font.replace(/\d+px/, `${Math.floor(st * bredd / w)}px`); c.lineJoin = 'round'; c.textAlign = 'center'; c.textBaseline = 'middle'; if (kant) { c.lineWidth = st * 0.2; c.strokeStyle = kant; c.strokeText(text, BR / 2, y); } c.fillStyle = f; c.fillText(text, BR / 2, y); };
export async function vykort(sort = 'raket') {
  const ut = document.createElement('canvas'), c = ut.getContext('2d'); ut.width = BR; ut.height = HO; const duk = document.createElement('canvas'), rit = new T.WebGLRenderer({ canvas: duk, antialias: true, preserveDrawingBuffer: true }); rit.setPixelRatio(1); rit.setSize(BR, HO, false); rit.shadowMap.enabled = true; rit.shadowMap.type = T.PCFSoftShadowMap;
  const { scen, kam, mal } = scenen(sort); rit.render(scen, kam); c.drawImage(duk, 0, 0); dod(scen); rit.dispose(); rit.forceContextLoss?.();
  const g = c.createLinearGradient(0, HO - 230, 0, HO); g.addColorStop(0, '#2b214000'); g.addColorStop(0.4, '#2b2140d8'); g.addColorStop(1, '#2b2140'); c.fillStyle = g; c.fillRect(0, HO - 230, BR, 330); skriv(c, 'Comet Co', 92, 104, '#fff1d6', '#2b2140');
  skriv(c, sort === 'slut' ? t('genomPorten') : t('kortNadde', varldNamn(mal)), HO - 142, 66, '#ffe08a', '#2b2140'); skriv(c, `${t('kortLangt', km(VARLDAR[max(0, L.P.S.nadd - 1)].km))}`, HO - 76, 36, '#fff1d6', null, 'Signika'); skriv(c, 'Spaceship Builder: Comet Co · App Store', HO - 30, 25, '#cdbfe0', null, 'Signika');
  const blob = await new Promise((r) => ut.toBlob(r, 'image/jpeg', 0.92)); return { blob, url: URL.createObjectURL(blob), sort };
}
const bas64 = (b) => new Promise((r) => { const l = new FileReader(); l.onload = () => r(String(l.result).split(',')[1]); l.readAsDataURL(b); });
// → 'delad' | 'avbruten' | 'fel'. I appen: filen skrivs i cachen och går till iPhones delningsruta
export async function delaKort(k) {
  stat('dela_bild', { plats: k.sort }); const text = `${t('delaKortText')} https://apps.apple.com/app/id${APP_STORE_ID}`, Fi = tillagg('Filesystem'), Sh = tillagg('Share');
  try { if (Fi && Sh) { const f = await Fi.writeFile({ path: 'comet-co.jpg', data: await bas64(k.blob), directory: 'CACHE' }); await Sh.share({ text, files: [f.uri] }); return 'delad'; } const fil = new File([k.blob], 'comet-co.jpg', { type: 'image/jpeg' }); if (navigator.canShare?.({ files: [fil] })) { await navigator.share({ files: [fil], text }); return 'delad'; } } catch (e) { return /cancel|abort/i.test(String(e?.message || e?.name)) ? 'avbruten' : 'fel'; }
  if (Sh) return 'fel'; const a = document.createElement('a'); a.href = k.url; a.download = 'comet-co.jpg'; a.click(); return 'delad';
}
