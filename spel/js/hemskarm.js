// Hemma i dalen: räknarna, nästa mål, knapparna och lapparna ovanför husen.
import * as B from './balans.js';
import { $, satt, ik, stapel, rakna, oppen } from './yta.js';
import { t, tal, km, klocka } from './text.js';
import { L } from './lag.js';
import { varldNamn, kropp, albumTot, dagarKvar } from './ord.js';
const prick = (pa) => (pa ? '<i class="prick"></i>' : '');
export const butikOppen = () => L.P.S.pass >= B.ERBJUDANDE.butikFranPass;
export function malRad(P = L.P) { const v = P.nastaVarld(); if (!v && P.kanResa()) return { k: 'port', titel: t('allaNadda'), del: 1, text: t('nyResa'), resa: 1 }; if (!v) return { k: 'port', titel: t('allaNadda'), del: 1, text: t('albumRaknat', Object.keys(P.S.album).length, albumTot()) }; const r = P.rackvidd(); return { k: v.k, titel: t('malTill', varldNamn(v.k)), del: Math.min(1, r / v.km), text: `${tal(r)} / ${km(v.km)}`, redo: P.andel() >= 0.9, delar: P.andel() }; }
export function redoAttBygga() { const P = L.P; return P.synliga().filter((k) => P.lage(k) === 'kop').length; }
export function rita() {
  const P = L.P, S = P.S, m = malRad(), n = redoAttBygga(), M = P.nabar(S.mal) ? S.mal : (S.mal = B.VARLDAR[Math.min(9, S.nadd)].k); kassor();
  satt($('#malet'), `${ik(m.k === 'moln' || m.k === 'kant' ? m.k + '.0' : 'p:' + m.k, 46)}<div><b>${m.titel}</b>${stapel(m.del, m.redo ? 'gron' : '')}<small>${m.redo && P.nastaVarld() ? t('redoAttFlyga') : m.text}</small></div>`);
  satt($('#bBygg'), `${ik('skruvnyckel', 40)}<span>${t('bygg')}</span>${n ? `<i class="antal">${n}</i>` : ''}`); $('#bBygg').classList.toggle('lockar', n > 0);
  satt($('#bFlyg'), `${ik(['moln', 'kant'].includes(M) ? 'upp' : 'p:' + M, 44)}<span>${t('flyg')}<small>${varldNamn(M)}</small></span>`); $('#bFlyg').classList.toggle('lockar', !n);
  const nav = [['karta', 'karta', S.nadd >= 1 || P.antal >= 6, 0], ['uppdrag', 'lista', P.oppet('uppdrag'), P.malVantar() || (P.oppet('dagens') && S.dagens.dag !== idag())], ['album', 'bok', P.finns('album'), !!S.sett.nyttFynd], ['vanner', 'van', S.nadd >= 1, !!S.sett.vanNytt], ['butik', 'butik', butikOppen(), !!S.sett.nyttErbj]];
  satt($('#nav'), nav.filter((q) => q[2]).map(([k, b, , p]) => `<button data-t="${k}">${ik(b, 34)}<span>${t('nav.' + k)}</span>${prick(p)}</button>`).join(''));
  satt($('#sido'), (P.gavaVantar() ? `<button data-t="gava" id="bGava" class="lockar">${ik('gava', 44)}<span>${t('gava')}</span>${prick(1)}</button>` : '') + (P.meteor() ? `<div class="skylt">${ik('kant.2', 34)}<span>${t('meteor')}</span></div>` : '') + (P.kanResa() ? `<button data-t="nyResa">${ik('resa', 44)}<span>${t('nyResa')}</span></button>` : '') + (P.handelse() ? `<button data-t="handelse">${ik(kropp(P.handelse().k), 40)}<span>${dagarKvar(P.handelse())}</span></button>` : '')); lappar(true);
}
const idag = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
export function kassor() { const S = L.P.S; rakna($('#rMynt b'), S.mynt, tal); rakna($('#rStj b'), S.stj, tal); }
// lapparna: det som är klart eller pågår vid ett hus
let lappId = ''; export function lappar(om) {
  if (!L.dal || L.var !== 'hem') return; const P = L.P, S = P.S, nu = Date.now(), l = [];
  if (P.har('h.sondramp')) { const hem = S.sonder.find((s) => s.slut <= nu); if (hem) l.push(['sondramp', 'sond', t('hamta'), 1]); else if (P.kanSonda()) l.push(['sondramp', 'sond', t('skicka'), 1]); else if (S.sonder.length) l.push(['sondramp', 'klocka', klocka((Math.min(...S.sonder.map((s) => s.slut)) - nu) / 1000), 0]); }
  if (P.har('h.labb')) { if (S.forskar) l.push(['labb', 'klocka', klocka((S.forskar.slut - nu) / 1000), 0]); else if (P.forskbara().some((f) => P.kanForska(f))) l.push(['labb', 'forska', t('forska'), 1]); } if (P.har('h.vaxthus')) { if (S.odling && S.odling.slut <= nu) l.push(['vaxthus', 'stj', t('skorda'), 1]); else if (!S.odling && (S.odlat.dag !== idag() || S.odlat.n < B.VAXTHUS.perDag)) l.push(['vaxthus', 'port.2', t('plantera'), 1]); } if (P.har('h.parabol') && P.satellitMynt() > P.lon() * 0.5) l.push(['parabol', 'mynt', t('hamta'), 1]);
  const id = JSON.stringify(l.map((q) => [q[0], q[1], q[3]])), e = $('#lappar'); if (id !== lappId || om) { lappId = id; satt(e, l.map(([k, b, x, akt]) => `<button data-t="hus" data-v="${k}" class="${akt ? 'akt' : ''}">${ik(b, 24)}<span>${x}</span></button>`).join('')); } [...e.children].forEach((b, i) => { const q = l[i]; if (!q) return; const s = $('span', b); if (s.textContent !== q[2]) s.textContent = q[2]; });
}
export function flyttaLappar() { const e = $('#lappar'); if (!e.children.length) return; const bh = e.firstElementChild.offsetHeight, golv = [($('#sido')?.lastElementChild?.getBoundingClientRect().bottom || 0) + bh * 1.5 + 6, $('#bBygg').getBoundingClientRect().top + bh * 0.5 - 8]; for (const b of e.children) { const [x, y] = L.dal.skarm(b.dataset.v), w = b.offsetWidth / 2 + 6; b.style.transform = `translate(${Math.round(Math.max(w, Math.min(innerWidth - w, x)))}px,${Math.round(Math.max(golv[0], Math.min(golv[1], y)))}px) translate(-50%,-150%)`; } }
