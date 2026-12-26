// Comet Co startar här: sparfilen, bilden, vyerna, händelserna och loopen.
import { T } from './form.js';
import * as B from './balans.js';
import { Program, nyttProgram, dygn } from './program.js';
import { FRAGA, minne, stat, tillagg } from './mobil.js';
import { VERSION, STATS_APP } from './config.js';
import { SPR, las, t } from './text.js';
import { $, bort, nar, oppen, sedan, nasta, nasteFri, vidOppen, lapp, rida, vantaKo, visa, tomKo } from './yta.js';
import { L } from './lag.js';
import { Dalen } from './dalen.js';
import * as Hem from './hemskarm.js';
import * as Tavlor from './tavlor.js';
import * as Rutor from './rutor.js';
import * as Fard from './farden.js';
import * as Visare from './visare.js';
import * as Ljud from './ljud.js';
import { varldNamn, namn } from './ord.js';
import { bild as ikBild } from './portratt.js';
import { oppnaButiken } from './shop.js';
import { startaNotiser, sagTill } from './notify.js';
import { gcKolla } from './gamecenter.js';
import { startaUppdatering } from './appupdate.js';
await Promise.all([las(), document.fonts.load('20px Coiny'), document.fonts.load('600 16px Signika'), document.fonts.load('700 16px Signika')]);
// ---------- sparfilen ----------
const gammal = minne.las('spel'), tom = nyttProgram(), S0 = gammal ? { ...tom, ...gammal, monterat: { ...tom.monterat, ...gammal.monterat }, raknat: { ...tom.raknat, ...gammal.raknat }, sett: { ...gammal.sett } } : tom;
const P = L.P = new Program(S0, (h, d) => { if (h === 'oppnat' && d.k === 'gava') return; if (h === 'oppnat') { stat('oppnat_' + d.k); sedan('op_' + d.k, () => lapp(t('oppnat', t('op.' + d.k)), { gava: 'gava', uppdrag: 'lista', dagsmal: 'bock', dagens: 'dagens', lack: 'malare', system: 'karta', meteor: 'kant.2', utflykt: 'p:venus' }[d.k]), 6); } if (h === 'sond') L.dal?.sondUpp(); if (h === 'sida') sedan('sida' + d.v, () => Rutor.sidan(d.v, d.p), 3); if (h === 'handelse') sedan('lack' + d.lack, () => Rutor.nyLack(d.lack), 3); if (h === 'forskat') { Ljud.spela('klar'); sedan('fo' + d.k, () => lapp(t('forskatKlart', t('fo.' + d.k)), 'fo.' + d.k), 5); } if (h === 'dagsmal') sedan('dm' + d.k, () => lapp(t('malKlart'), 'bock'), 6); if (h === 'mynt' || h === 'stj') Hem.kassor(); });
const S = P.S; L.spara = () => minne.spara('spel', P.spara()); const borta = P.borta(); S.pass++; if (S.sett.sistDag !== dygn()) { S.sett.sistDag = dygn(); S.sett.dagar = (S.sett.dagar || 0) + 1; }
// ---------- bilden: storleken sätts bara när den ändras ----------
const duk = $('#rymden'), rit = new T.WebGLRenderer({ canvas: duk, antialias: true, powerPreference: 'high-performance' }); rit.setPixelRatio(Math.min(2, devicePixelRatio || 1)); rit.shadowMap.enabled = true; rit.shadowMap.type = T.PCFSoftShadowMap; let bredd = 0, hojd = 0;
L.kamera = (k) => { k.aspect = innerWidth / innerHeight; k.updateProjectionMatrix(); }; const storlek = () => { if (innerWidth === bredd && innerHeight === hojd) return; bredd = innerWidth; hojd = innerHeight; rit.setSize(bredd, hojd, false); if (L.dal) L.kamera(L.dal.kam); if (Fard.vy) L.kamera(Fard.vy.kam); }; addEventListener('resize', storlek); storlek();
// ---------- hemma och ut ----------
L.dal = new Dalen(P); L.kamera(L.dal.kam); L.guide = Visare; L.hemOm = () => { if (L.var === 'hem') Hem.rita(); }; L.bygga = (f) => Tavlor.bygga(f); L.gavan = () => Rutor.gavan(); L.butik = (k) => { if (Hem.butikOppen()) Rutor.butiken('stil', k); else lapp(t('butikSen'), 'butik'); }; L.sondHem = Rutor.sondHem; L.sagTill = sagTill; L.fortsatt = () => {}; L.guideIgen = () => { if (L.var === 'flyg') { S.sett.tips = {}; lapp(t('tipsIgen'), 'lista'); return; } Visare.spelaIgen(); };
L.hem = () => { L.var = 'hem'; L.dal.uppdatera(); L.dal.titta(null); $('#hem').classList.remove('dold'); Hem.rita(); Ljud.musik('dal'); };
L.flyg = (o) => { if (L.var === 'flyg' || L.byter) return; if (Visare.aktiv() && Visare.steget() === 'flyg2') { Visare.hande('flog'); } L.byter = true; bort(true); rida(() => { L.byter = false; L.var = 'flyg'; $('#hem').classList.add('dold'); Fard.borja(o); }); };
L.resultat = (ut, D) => { if (ut.ny && ut.r.mal === 'port') { Rutor.slutbild(() => Rutor.resultat(ut, D)); return; } Rutor.resultat(ut, D); Visare.hande('hem'); };
// när resultatet är stängt: högst en sak som öppnar sig själv, i den här ordningen
L.efterTur = (ut) => { gcKolla(P); if (Visare.aktiv()) return; const r = ut.r, H = P.handelse(); if (P.kanResa() && (S.sett.resaVisad || 0) <= S.resa) { sedan('resa', Rutor.resaFraga, 4); return; } if (S.nadd >= 1 && !S.sett.notisFragad) { sedan('notis', Rutor.notisFraga, 5); return; } if (ut.ny || r.perfekt >= 2 || (r.framme && r.mjuk && S.raknat.mjuka % 8 === 0)) Rutor.glad(ut.ny ? 'varld' : 'landning'); if (H && S.sett.handelseSett !== H.id) { sedan('handelse', Rutor.handelsen, 5); return; } if (!r.framme && !r.dagens) return; if (S.nadd >= 1 && Rutor.erbjud('start', 'efter_vinst')) return; if (S.nadd >= 3 && Rutor.erbjud('verkstad', 'efter_vinst')) return; if (S.nadd >= 4 && P.delarKvar() >= 2 && Rutor.erbjud('allt', 'efter_vinst')) return; if (S.sonder.length >= P.sondplatser() && P.har('h.sondramp')) Rutor.erbjud('ramp', 'sond'); };
nasteFri(() => L.var === 'hem' && !Visare.aktiv() && !L.byter); vidOppen((id) => { Visare.hande('tavla', id); Ljud.dampa(!!id && L.var === 'flyg'); }); Fard.vidPaus(() => Rutor.menyn(true));
nar({ flyg: () => L.flyg({ mal: S.mal }), menyn: () => Rutor.menyn(false) });
L.bytSprak = async (l) => { minne.spara('sprak', l); await las(l); stat('sprak', { plats: l }); bort(true); ord(); if (L.var === 'hem') Hem.rita(); sagTill(true); };
for (const k of ['mynt', 'stj']) $('.ik-' + k).style.backgroundImage = `url(${ikBild(k)})`;
const ord = () => { $('#bMeny span').textContent = t('meny'); }; 
// ---------- fingret ----------
let fx = 0, fy = 0, drar = false; duk.addEventListener('pointerdown', (e) => { Ljud.vakna(); fx = e.clientX; fy = e.clientY; drar = true; if (L.var === 'flyg') { try { duk.setPointerCapture(e.pointerId); } catch { /* prov */ } Fard.ner(e); } }); duk.addEventListener('pointermove', (e) => { if (L.var === 'flyg') Fard.ror(e); else if (drar && !Visare.aktiv() && !oppen) { L.dal.panX = Math.max(-2.2, Math.min(2.2, L.dal.panX - e.movementX * 0.012)); } });
for (const n of ['pointerup', 'pointercancel']) duk.addEventListener(n, (e) => { drar = false; if (L.var === 'flyg') { Fard.upp(e); return; } if (n === 'pointerup' && L.var === 'hem' && !Visare.aktiv() && Math.hypot(e.clientX - fx, e.clientY - fy) < 12) { if (oppen) { if (oppen.sort !== 'ruta') bort(); return; } const k = L.dal.traff(e.clientX, e.clientY); if (!k) return; Ljud.spela(k === 'f:komet' ? 'bra' : 'klick'); if (k === 'raket') Tavlor.bygga('stil'); else if (k === 'hangar') Tavlor.bygga(); else if (k.startsWith('f:')) { if (k === 'f:komet') { L.dal.flis.puff(...L.dal.folket.children.find((p) => p.k === k).position.toArray(), 10, 2, ['#ffb0bf', '#fff1d6'], 0.09, 0.8, { upp: 2 }); } else Tavlor.bygga('folk'); } else Tavlor.huset(k); } });
document.addEventListener('pointerdown', () => Ljud.vakna(), { capture: true, passive: true }); for (const n of ['contextmenu', 'gesturestart', 'dblclick']) document.addEventListener(n, (e) => e.preventDefault());
// ---------- loopen ----------
let forr = performance.now(), sek = 0, sparT = 0, nr = 0; function bild(nu) {
  requestAnimationFrame(bild); const dt = Math.max(0, Math.min(0.05, (nu - forr) / 1000)); forr = nu; if (document.hidden || window.stilla) return; nr++; sek += dt; sparT += dt; window.balans8?.tick(dt); if (sek > 0.5) { sek = 0; P.steg(); if (L.var === 'hem') { if (!oppen) Hem.lappar(); else Tavlor.ticka(); } } if (sparT > 10) { sparT = 0; if (S.sett.guide) L.spara(); }
  if (L.var === 'flyg' && Fard.vy) { Fard.steg(dt); if (Fard.vy) rit.render(Fard.vy.scen, Fard.vy.kam); } else if (L.var === 'hem') { const hel = oppen?.sort === 'hel'; L.dal.lyft = oppen?.sort === 'blad' ? 0.285 : 0.085; if (!hel || nr % 8 === 0) { L.dal.steg(hel ? Math.min(0.1, dt * 8) : dt); rit.render(L.dal.scen, L.dal.kam); } if (!hel) Hem.flyttaLappar(); } Visare.steg();
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { L.spara(); Fard.pausa(); Ljud.tystna(true); } else { forr = performance.now(); Ljud.tystna(false); const b = P.borta(); if (L.var === 'hem' && !oppen) { Hem.rita(); if (b.hemma.length) lapp(t('sondHemma'), 'sond'); } } });
// ---------- start ----------
Rutor.kopplaKop(); ord(); window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false }); const guidad = Visare.borja(); if (guidad && Visare.steget() === 'flyg1') { L.var = 'flyg'; $('#hem').classList.add('dold'); Fard.borja({ mal: 'moln', kort: true }); } else L.hem();
if (!guidad) { vantaKo(1400); if (P.gavaVantar()) sedan('gava', () => Rutor.gavan(), 1); else if (borta.hemma.length) sedan('sondhemma', () => { const s = S.sonder.find((q) => q.slut <= Date.now()); if (s) Rutor.sondHem(s); }, 1); else if (P.handelse() && S.sett.handelseSett !== P.handelse().id) sedan('handelse', Rutor.handelsen, 2); else if (borta.sat > P.lon() * 0.5) sedan('sat', () => lapp(t('satVantar'), 'station.2'), 2); }
L.spara(); $('#rida').classList.remove('ner'); requestAnimationFrame(bild); oppnaButiken((k) => { if (k) Rutor.tack(k); else if (oppen?.id === 'butik' || oppen?.id === 'erbjud') oppen.om(); });
startaNotiser({ lage: () => { const s = [...S.sonder].sort((a, b) => a.slut - b.slut)[0]; return { sond: s?.slut || 0, var: s ? varldNamn(s.till) : '', forska: S.forskar?.slut || 0 }; }, jag: () => ({ rang: S.nadd, svit: S.gava.svit, idag: S.dagens.dag === dygn() ? S.dagens.km : 0 }) }); startaUppdatering(); if (S.nadd >= 1 && !guidad) setTimeout(() => gcKolla(P), 4000); if (S.nadd >= 1) setTimeout(() => Rutor.hamtaVanner(), 2500); try { tillagg('SplashScreen')?.hide(); tillagg('StatusBar')?.hide?.(); } catch { /* saknas */ }
// länken cometco://gast från händelsen i App Store öppnar månadens gäst (från bygge 4)
const lank = (u) => { if (!/^cometco:\/\/gast/.test(u || '') || Visare.aktiv() || !P.handelse()) return; stat('handelselank'); sedan('handelse', Rutor.handelsen, 1); };
try { const A = tillagg('App'); A?.addListener?.('appUrlOpen', (e) => lank(e?.url)); A?.getLaunchUrl?.().then((e) => lank(e?.url)).catch(() => {}); } catch { /* saknas */ }
if (FRAGA.has('prov')) Object.assign(window, { autopilot: (await import('./tur.js')).autopilot, L, B, P, Fard, Visare, Tavlor, Rutor, Hem, Ljud, visaRuta: visa, sedan, nasta, tomKo, lank, varvid: () => oppen?.id || null, SPR, namn });
window.klar = 1;
