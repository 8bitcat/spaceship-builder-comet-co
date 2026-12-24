// Språken. t('nyckel', värden): {0} byts mot ett värde och {0#ett|flera} böjs efter talet (polskan har tre former).
import { minne, FRAGA } from './mobil.js';
export const SPRAKEN = { en: 'English', sv: 'Svenska', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano', pt: 'Português', nl: 'Nederlands', da: 'Dansk', nb: 'Norsk', fi: 'Suomi', pl: 'Polski', tr: 'Türkçe', id: 'Bahasa Indonesia', ms: 'Bahasa Melayu' };
const gissa = () => { const l = [FRAGA.get('sprak'), minne.las('sprak'), ...(navigator.languages || [navigator.language])]; for (const q of l) { let k = String(q || '').toLowerCase().slice(0, 2); if (k === 'no' || k === 'nn') k = 'nb'; if (SPRAKEN[k]) return k; } return 'en'; };
export let SPR = gissa(); let O = {}, R = {}, regel;
export async function las(l = SPR) { SPR = l; regel = new Intl.PluralRules(l); R = (await import('./sprak/en.js')).default; O = l === 'en' ? R : (await import(`./sprak/${l}.js`)).default; document.documentElement.lang = l; }
const komma = (n, d) => n.toLocaleString(SPR, { maximumFractionDigits: d });
// 1 234 · 45,6k · 7,89M · 1,2B. Tal bryts aldrig över två rader
export const tal = (n) => { n = Math.round(n); const a = Math.abs(n); for (const [g, b] of [[1e12, 'T'], [1e9, 'B'], [1e6, 'M'], [1e4, 'k']]) if (a >= g) { const v = n / (b === 'k' ? 1e3 : g); return komma(v, Math.abs(v) < 100 ? 1 : 0) + b; } return komma(n, 0).replace(/\s/g, '\u00a0'); };
export const km = (n) => t('km', tal(n < 10 ? Math.round(n) : n));
export function t(k, ...v) {
  const r = O[k] ?? R[k]; if (r == null) { console.warn('text saknas:', k); return k; } if (!v.length) return r;
  return r.replace(/\{(\d)(?:#([^}]*))?\}/g, (_, i, f) => { const x = v[i]; if (f == null) return typeof x === 'number' ? tal(x) : x ?? ''; const l = f.split('|'), q = regel.select(+x); return l[l.length > 2 ? (q === 'one' ? 0 : q === 'few' ? 1 : 2) : q === 'one' ? 0 : 1]; });
}
export const harText = (k) => (O[k] ?? R[k]) != null;
export function klocka(s) { s = Math.max(0, Math.ceil(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return s >= 172800 ? t('tid.d', Math.ceil(s / 86400)) : h ? (m ? t('tid.hm', h, m) : t('tid.h', h)) : m ? (m < 5 && s % 60 ? t('tid.ms', m, s % 60) : t('tid.m', m)) : t('tid.s', s); }
