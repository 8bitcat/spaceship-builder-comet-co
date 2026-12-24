// Turen på skärmen: fingret, mätarna, tipsen första gången, paus och hemkomsten. Fysiken ligger i tur.js, bilden i flygvy.js.
import * as B from './balans.js';
import { dygn } from './program.js';
import { T } from './form.js';
import { Tur, DT, parHojd } from './tur.js';
import { Flygvy } from './flygvy.js';
import { $, satt, ik, nar, visa, bort, knapp, oppen, rida, studs, rakna } from './yta.js';
import { t, tal, km } from './text.js';
import { L } from './lag.js';
import { varldNamn, kapten } from './ord.js';
import { uppdragText } from './tavlor.js';
import { vannersHojd } from './rutor.js';
import * as Ljud from './ljud.js';
import { skaka, stat } from './mobil.js';
export let tur = null, vy = null; const in_ = { hall: false, x: 0, y: 0, slapp: false }; let finger = null, rest = 0, paus = false, tips = '', stoftNr = 0, slutT = 0, hackT = 0; const V = new T.Vector3();
export const prov = { auto: null };   // proven flyger med autopiloten genom samma väg som fingret
export const pausad = () => paus || !!oppen || !!tips;
export function borja(o) {
  const P = L.P, S = P.S; tur = new Tur({ mal: o.mal, dagens: o.dagens, kort: o.kort, skepp: P.skepp(), fro: o.dagens ? dygn() : Math.floor(Math.random() * 1e9), nabar: (k) => P.nabar(k), ropa: hande }); finger = null; in_.hall = false; in_.slapp = false; paus = false; tips = ''; slutT = 0; rest = 0; stoftNr = 0;
  const par = parHojd(tur.antalSteg, tur.dagens); vy = new Flygvy(tur, S, { vanner: o.dagens ? vannersHojd().map((v) => ({ y: v.km / 1000 * par, kod: v.kod })) : [] }); L.kamera(vy.kam); vy.steg(0.001); hud(true); Ljud.musik('flyg'); if (!o.kort) S.sett.flugit = (S.sett.flugit || 0) + 1;
}
// ---------- fingret: raketen följer det ----------
export function ner(e) { if (!tur || oppen) return; if (tips) { slappTips(); } finger = { id: e.pointerId, x: e.clientX, y: e.clientY }; } export function ror(e) { if (finger && e.pointerId === finger.id) { finger.x = e.clientX; finger.y = e.clientY; } } export function upp(e) { if (finger && (!e || e.pointerId === finger.id)) finger = null; }
function las() { in_.hall = !!finger; if (!finger) { in_.x = in_.y = 0; return; } const L_ = tur.lage; if (L_ === 'samla') V.set(tur.gx, 1, 0); else V.set(tur.x, tur.y + (L_ === 'rymd' ? 0 : 2), 0); V.project(vy.kam); const x = (V.x + 1) / 2 * innerWidth, y = (1 - V.y) / 2 * innerHeight, dx = finger.x - x, dy = y - finger.y; if (L_ === 'rymd') { const d = Math.hypot(dx, dy) || 1; in_.x = d < 24 ? 0 : dx / d; in_.y = d < 24 ? 0 : dy / d; } else { const k = Math.abs(dx) < 10 ? 0 : dx / 78; in_.x = Math.max(-1, Math.min(1, k)); in_.y = 0; } }
// ---------- mätarna ----------
function hud(ny) {
  const f = $('#fard'); if (ny) { const u = L.P.S.uppdrag; f.className = ''; satt(f, `<button id="fPaus" data-t="paus">${ik('las', 1, 'dold')}<i class="tva"></i><span>${t('paus')}</span></button><div id="fMal"><b></b><div class="stapel"><i></i></div><small></small></div><div id="fStoft">${ik('stoft', 28)}<b>0</b></div><div id="fUppdrag">${u && !tur.dagens && !tur.kort ? uppdragText(u) : ''}</div><div id="fBr"><div class="matare"><i></i><em></em></div><span>${t('bransle')}</span></div><button id="fSlapp" data-t="slapp"><b>${t('slappKnapp')}</b></button><div id="fLast">${ik(B.RAVAROR[Math.max(0, B.nrAv(tur.mal))], 34)}<b></b></div><button id="fHem" data-t="flygHem">${ik('upp', 26)}<span>${t('flygHemKnapp')}</span></button><div id="fRop"></div>`); }
  const l = tur.lage, S = tur.S, m = $('#fMal'); f.dataset.lage = l; let titel, del, text; if (tur.hojdtur) { const n = parHojd(tur.antalSteg, tur.dagens), k = Math.min(1.12, (l === 'upp' ? tur.y : tur.topp) / n), v = tur.dagens ? k * 1000 : S.rackvidd * k; titel = tur.dagens ? t('dagensRubrik') : varldNamn(tur.mal); del = tur.dagens ? k : v / tur.v.km; text = tur.dagens ? t('poangRad', Math.round(v)) : `${tal(v)} / ${km(tur.v.km)}`; } else { titel = varldNamn(tur.mal); del = l === 'upp' ? tur.y / 400 : l === 'rymd' ? 1 - tur.narmast / tur.start : 1; text = l === 'upp' ? t('lamnarLuften') : l === 'rymd' ? t('kvarRad', km(tur.v.km * Math.max(0, tur.narmast / tur.start) || tur.narmast * 1e6)) : l === 'landa' ? t(-tur.vy > 3.4 && tur.y < 13 ? 'forFort' : 'landaRad') : t('framme'); }
  $('b', m).textContent = titel; $('i', m).style.width = Math.max(2, Math.min(100, del * 100)) + '%'; $('small', m).textContent = text; m.classList.toggle('bradis', l === 'landa' && -tur.vy > 3.4 && tur.y < 13); const br = l === 'upp' ? tur.kvar : l === 'rymd' ? tur.bransle : l === 'samla' ? tur.syre / tur.syreMax : 0, e = $('#fBr'); e.classList.toggle('dold', l === 'ner' || l === 'landa' || l === 'klar'); $('i', e).style.height = br * 100 + '%'; const steg = l === 'upp' && tur.stegNr < tur.antalSteg - 1; $('em', e).style.height = steg ? S.slapp * 100 + '%' : '0'; e.classList.toggle('lagt', br < 0.25 && !steg); const sp = $('span', e), ord = t(l === 'samla' ? 'syre' : 'bransle'); if (sp.textContent !== ord) sp.textContent = ord;
  const b = $('#fSlapp'); b.classList.toggle('dold', !steg || !tur.lyft); b.classList.toggle('nu', steg && tur.kvar <= S.slapp && tur.kvar > 0); $('#fLast').classList.toggle('dold', l !== 'samla'); $('#fHem').classList.toggle('dold', l !== 'samla' && l !== 'rymd'); if (l === 'samla') { const q = $('#fLast b'), s = `${tur.last}/${S.last}`; if (q.textContent !== s) { q.textContent = s; studs($('#fLast')); } }
}
let ropT = 0; const rop = (text, k = '') => { const e = $('#fRop'); e.textContent = text; e.className = 'syns ' + k; clearTimeout(ropT); ropT = setTimeout(() => { e.className = ''; }, 1100); };
// ---------- händelserna ----------
function hande(n, d) {
  vy?.hande(n, d); const s = Ljud.spela; if (n === 'lyft') { s('tand'); s('jubel'); L.guide?.hande('lyft'); } if (n === 'slapp') { s(d.bra ? 'perfekt' : 'slapp'); rop(t(d.bra ? 'perfektSlapp' : 'slappt'), d.bra ? 'bra' : ''); skaka(d.bra ? 'HEAVY' : 'MEDIUM'); } if (n === 'stoft') { s('stoft', stoftNr++); $('#fStoft b').textContent = tur.stoft; studs($('#fStoft')); } if (n === 'kanna') { s('kanna'); rop(t('merBransle'), 'bra'); } if (n === 'ravara') { s('ravara'); skaka('MEDIUM'); } if (n === 'ring') { s('ring'); rop(t('fartring'), 'bra'); } if (n === 'krock') { s('krock'); skaka('HEAVY'); rop(t(d.skydd ? 'skoldenTog' : 'aj')); } if (n === 'topp') { s('skarm'); rop(d.framme ? t('nadde', varldNamn(tur.mal)) : tur.dagens ? t('poangRad', Math.round(tur.kvot * 1000)) : km(d.km), 'bra'); if (d.framme) s('fanfar'); L.guide?.hande('topp'); flygtips('ner'); } if (n === 'mark') { s('mark'); if (d.mjuk) { rop(t('mjukt'), 'bra'); s('jubel'); } } if (n === 'duns') s('duns'); if (n === 'studs') s('duns'); if (n === 'rymd') { Ljud.musik('rymd'); rop(t('iRymden'), 'bra'); flygtips('rymd'); } if (n === 'framme') { Ljud.musik('yta'); s('fanfar'); rop(varldNamn(d.k), 'bra'); flygtips('landa'); } if (n === 'samla') flygtips('samla'); if (n === 'utanfor') { s('tomt'); rop(t('utanfor')); } if (n === 'tomt') { s('tomt'); rop(t('slutBransle')); } if (n === 'klar') slutT = 0.9;
}
// ---------- tips: första gången något nytt händer stannar turen tills spelaren håller på skärmen ----------
function flygtips(id) { const q = (L.P.S.sett.tips ||= {}); if (q[id] || tur.kort) return; setTimeout(() => { if (!tur || tips || tur.klar || oppen) return; q[id] = 1; tips = id; finger = null; Ljud.motor(0); const e = $('#tips'); satt(e, `<div class="bubbla"><b>${t(`tips.${id}`)}</b><p>${t(`tips.${id}.om`)}</p></div><div class="hand ${id}"></div><small>${t('tryckFortsatt')}</small>`); e.className = 'syns ' + id; tipsT = performance.now(); }, id === 'slapp' ? 0 : 350); } let tipsT = 0;
function slappTips() { if (performance.now() - tipsT < 300) return; tips = ''; $('#tips').className = ''; }
// ---------- varje bildruta ----------
export function steg(dt) {
  if (!tur) return; if (pausad()) { Ljud.motor(0); vy.steg(0); return; } las(); if (tur.lage !== 'klar') { rest += dt; let n = 0; while (rest >= DT && n++ < 4 && !tur.klar) { if (prov.auto) Object.assign(in_, prov.auto(tur)); tur.steg(DT, in_); rest -= DT; } if (n > 4) rest = 0; }
  if (tur.lage === 'upp' && tur.stegNr === 0 && tur.antalSteg > 1 && tur.kvar < tur.S.slapp * 0.98) flygtips('slapp'); if (tur.lage === 'samla' && tur.borrar && (hackT -= dt) < 0) { hackT = 0.2; Ljud.spela('hacka'); } Ljud.motor(tur.brann && tur.lage !== 'samla' && !tur.klar ? 1 : 0, tur.lage === 'upp' ? 1 - Math.min(1, tur.y / 180) : tur.lage === 'landa' ? 0.4 : 0.15); vy.steg(dt); hud(); if (tur.klar && (slutT -= dt) <= 0) hemat();
}
let borta = false; function hemat() { if (borta) return; borta = true; const r = tur.klar, P = L.P, guidad = tur.kort; Ljud.motor(0); const D = r.dagens ? P.dagens(r) : null, ut = P.landat(r); L.spara(); if (P.S.raknat.turer === 1) stat('forsta_flygning'); if (ut.ny) { stat('varld_' + r.mal); if (P.S.nadd === 1) stat('forsta_vinst'); window.balans8?.niva(P.S.nadd); } if (r.dagens) L.sagTill(true); rida(() => { slut(); L.hem(); L.resultat(ut, D, guidad); borta = false; }); }
export function slut() { vy?.slut(); tur = null; vy = null; $('#fard').className = 'dold'; $('#tips').className = ''; tips = ''; Ljud.motor(0); }
export function pausa() { if (!tur || oppen || tur.klar) return; finger = null; Ljud.motor(0); visaPaus(); } let visaPaus = () => {}; export const vidPaus = (f) => { visaPaus = f; };
nar({ paus: () => pausa(), slapp: () => { if (tur) in_.slapp = true; }, flygHem: () => { if (tur && !oppen) tur.hem(); }, avbrytTur: () => { if (!tur) return; bort(true); tur.orsak = 'avbrot'; if (!tur.lyft) { rida(() => { slut(); L.hem(); }); return; } if (tur.hojdtur && tur.lage === 'upp') { tur.kvot = tur.topp / parHojd(tur.antalSteg, tur.dagens); tur.kmVid = tur.dagens ? 0 : tur.S.rackvidd * Math.min(1, tur.kvot); } tur.slut(); } });
// fingret nere på en knapp får inte styra raketen; släppknappen reagerar direkt vid nedtryck
document.addEventListener('pointerdown', (e) => { if (e.target.closest('#fSlapp') && tur && !pausad()) { in_.slapp = true; e.target.closest('#fSlapp').dataset.t = ''; setTimeout(() => { const b = $('#fSlapp'); if (b) b.dataset.t = 'slapp'; }, 400); } }, true);
export { visa, knapp, rakna, kapten };
