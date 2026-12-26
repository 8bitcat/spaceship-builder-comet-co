// Menyernas grund: tavlan (den enda rutan som kan vara öppen), kön, tryck, lappar, belöningar som flyger och konfetti.
import { ik } from './portratt.js';
import { t } from './text.js';
import { skaka } from './mobil.js';
import * as Ljud from './ljud.js';
export { ik };
export const $ = (q, r = document) => r.querySelector(q);
export const satt = (e, html) => { if (e && e.sist !== html) { e.innerHTML = html; e.sist = html; } };
// ---------- tryck: data-t="namn" data-v="värde". Ett tryck räknas en gång, på click ----------
const GOR = {}, vakter = []; let sparr = 0; export const nar = (o) => Object.assign(GOR, o); export const vakt = (f) => vakter.push(f);
document.addEventListener('click', (e) => {
  const k = e.target.closest('[data-t]'); if (!k) { for (const v of vakter) v(null, e); return; } if (vakter.some((v) => v(k, e) === false)) return; if (performance.now() < sparr && !k.closest('#visare')) return;
  if (k.classList.contains('gra') && !GOR['gra:' + k.dataset.t]) { neka(k); return; } Ljud.spela(k.dataset.t === 'stang' ? 'stang' : 'klick'); skaka(); (GOR[k.dataset.t] || (() => console.warn('inget gör', k.dataset.t)))(k.dataset.v, k);
});
export const neka = (e) => { Ljud.spela('nej'); skaka('MEDIUM'); e?.animate([{ transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(-4px)' }, { transform: 'none' }], 260); };
// ---------- tavlan ----------
export let oppen = null; const nyoppnad = []; export const vidOppen = (f) => nyoppnad.push(f);
// o: { id, titel, bild, sort: 'blad' | 'hel' | 'ruta', inne(), fot(), stang(), utanKryss }
export function visa(o) {
  const samma = oppen && oppen.id === o.id && oppen.sort === o.sort; if (oppen) bort(true, true); const e = document.createElement('section'); e.className = `tavla ${o.sort || 'blad'} ${o.klass || ''} ${samma ? 'samma' : ''}`; e.innerHTML = `<div class="skiva"><header>${o.bild ? ik(o.bild, 38) : ''}<h2></h2>${o.utanKryss ? '' : `<button class="kryss" data-t="stang" aria-label="${t('stang')}"></button>`}</header>${o.flikar ? '<nav class="flikar"></nav>' : ''}<div class="inne"></div><footer></footer></div>`;
  oppen = Object.assign(o, { e, om(helt) { satt($('h2', e), o.titel); if (o.flikar) satt($('.flikar', e), o.flikar()); const i = $('.inne', e), y = i.scrollTop; satt(i, o.inne()); i.scrollTop = helt ? 0 : y; satt($('footer', e), o.fot?.() || ''); mer(i); o.efter?.(e); } }); $('#tavlor').append(e); oppen.om(true); sparr = performance.now() + 300; $('.inne', e).addEventListener('scroll', (q) => mer(q.target), { passive: true }); if (o.sort === 'ruta') e.addEventListener('click', (q) => { if (q.target === e && !o.utanKryss && performance.now() > sparr) GOR.stang(); }); document.body.classList.add('tavla-uppe', 'sort-' + (o.sort || 'blad')); for (const f of nyoppnad) f(o.id); return oppen;
}
const mer = (i) => { const kvar = i.scrollHeight - i.clientHeight - i.scrollTop; i.classList.toggle('finns-mer', kvar > 14); };
export function bort(tyst, byte) { const o = oppen; if (!o) return; oppen = null; o.stang?.(byte); if (!byte) document.body.classList.remove('tavla-uppe', 'sort-blad', 'sort-hel', 'sort-ruta'); else document.body.classList.remove('sort-blad', 'sort-hel', 'sort-ruta'); if (byte) o.e.remove(); else { o.e.classList.add('ut'); setTimeout(() => o.e.remove(), 190); } if (!byte) for (const f of nyoppnad) f(null); if (!byte && !tyst) nasta(); }
nar({ stang: () => bort() });
// ---------- kön: allt som öppnar sig själv går hit och visas en i taget när det är lugnt ----------
const ko = []; let fri = () => true, tidigast = 0, puls = 0; export const nasteFri = (f) => { fri = f; }; export const iKo = () => ko.length;
export function sedan(id, f, prio = 5) { if (ko.some((q) => q.id === id)) return; ko.push({ id, f, prio }); ko.sort((a, b) => a.prio - b.prio); nasta(); } export const tomKo = () => { ko.length = 0; }; export const vantaKo = (ms) => { tidigast = performance.now() + ms; };
export function nasta() { clearTimeout(puls); if (!ko.length) return; const v = tidigast - performance.now(); if (v > 0 || oppen || !fri()) { puls = setTimeout(nasta, Math.max(350, v)); return; } const q = ko.shift(); q.f(); if (ko.length) puls = setTimeout(nasta, 600); }
// ---------- lappen: en kort rad som inte tar tryck ----------
let lappT = 0; export function lapp(text, bild = 'larm') { const e = $('#lapp'); e.innerHTML = `${ik(bild, 34)}<span>${text}</span>`; e.className = 'inne-lapp'; clearTimeout(lappT); lappT = setTimeout(() => { e.className = ''; }, 2800); }
// ---------- belöningar flyger till sin räknare ----------
export function flygTill(fran, sak, n, till) {
  const a = fran?.getBoundingClientRect ? fran.getBoundingClientRect() : { left: fran?.[0] ?? innerWidth / 2, top: fran?.[1] ?? innerHeight / 2, width: 0, height: 0 }, m = $(till); if (!m) return; const b = m.getBoundingClientRect(), x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + 20, y1 = b.top + b.height / 2, k = Math.min(10, Math.max(3, n));
  for (let i = 0; i < k; i++) { const e = document.createElement('div'); e.className = 'flygande'; e.innerHTML = ik(sak, 30); $('#flygande').append(e); const sx = x0 + (Math.random() - 0.5) * 90, sy = y0 + (Math.random() - 0.5) * 70; const an = e.animate([{ transform: `translate(${x0}px,${y0}px) scale(.3)`, opacity: 0 }, { transform: `translate(${sx}px,${sy}px) scale(1.1)`, opacity: 1, offset: 0.3 }, { transform: `translate(${(sx + x1) / 2 + 30}px,${(sy + y1) / 2}px) scale(1)`, offset: 0.65 }, { transform: `translate(${x1}px,${y1}px) scale(.7)`, opacity: 1 }], { duration: 680 + i * 55, easing: 'ease-in-out' }); an.onfinish = () => { e.remove(); studs(m); if (i % 2 === 0) Ljud.spela(sak === 'mynt' ? 'mynt' : 'stjarna'); }; }
}
export const studs = (e) => e?.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.14)' }, { transform: 'scale(1)' }], 220);
// konfettin faller bakom den öppna rutan, så att texten går att läsa direkt
export function konfetti(n = 46) { setTimeout(() => regna(n), 30); }
function regna(n) { let ut = $('#flygande'); if (oppen) { ut = $('.konfetti', oppen.e); if (!ut) { ut = document.createElement('div'); ut.className = 'konfetti'; oppen.e.prepend(ut); } } const f = ['#e8583f', '#f2b544', '#fff1d6', '#8fe3c0', '#8a63b8', '#5f92d6']; for (let i = 0; i < n; i++) { const e = document.createElement('i'); e.className = 'flaga'; e.style.background = f[i % 6]; ut.append(e); const x = Math.random() * innerWidth, d = (Math.random() - 0.5) * 160; e.animate([{ transform: `translate(${x}px,-20px) rotate(0)` }, { transform: `translate(${x + d}px,${innerHeight + 30}px) rotate(${600 * Math.random() + 300}deg)` }], { duration: 1700 + Math.random() * 1500, delay: Math.random() * 400, easing: 'cubic-bezier(.3,.2,.6,1)' }).onfinish = () => e.remove(); } }
// tal som räknar upp
export function rakna(e, till, skriv, ms = 500) { if (!e) return; const fr = e.tal ?? till; e.tal = till; const t0 = performance.now(); cancelAnimationFrame(e.raf); const f = (n) => { const k = Math.min(1, (n - t0) / ms); e.textContent = skriv(fr + (till - fr) * (1 - (1 - k) ** 3)); if (k < 1) e.raf = requestAnimationFrame(f); }; if (fr === till) e.textContent = skriv(till); else e.raf = requestAnimationFrame(f); }
export const stapel = (k, klass = '') => `<div class="stapel ${klass}"><i style="width:${Math.max(3, Math.min(100, k * 100)).toFixed(1)}%"></i></div>`;
export const knapp = (gor, text, o = {}) => `<button class="knapp ${o.k || ''}" data-t="${gor}" ${o.v != null ? `data-v="${o.v}"` : ''}>${o.ik ? ik(o.ik, o.st || 28) : ''}<span>${text}</span></button>`;
// skärmbyten tonas genom en ridå
export function rida(f, ms = 190) { const r = $('#rida'); r.classList.add('ner'); setTimeout(() => { f(); requestAnimationFrame(() => requestAnimationFrame(() => r.classList.remove('ner'))); }, ms); }
