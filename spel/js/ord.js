// Namn och beskrivningar på varor, världar och folk. Allt som behöver både siffror och text.
import * as B from './balans.js';
import { t, tal, km } from './text.js';
import { varubild } from './portratt.js';
import { L } from './lag.js';
export const dela = (k) => { const [s, r] = k.split('.'), [n, m] = r.split('+'); return { s, n, m: +m || 0, sort: s === 'h' ? 'hus' : s === 'f' ? 'folk' : 'del' }; };
export const namn = (k) => { const d = dela(k); return d.sort === 'hus' ? t('h.' + d.n) + (d.m ? ` ${d.m}` : '') : d.sort === 'folk' ? t('f.' + d.n) : `${t('d.' + d.s)}${d.m ? ` Mk ${d.m}` : ''}`; };
export const serie = (k) => { const d = dela(k); return d.sort === 'del' ? t('serie.' + d.n) : d.sort === 'folk' ? t('nyastronaut') : d.m ? t('nyniva') : t('nyttHus'); };
export const verkan = (k) => { const d = dela(k), e = B.ETAPPAV[k][0], a = e ? B.VARLDAR[e - 1].km : 4, steg = (B.VARLDAR[e].km - a) / B.ANTAL[e]; const r = `+${km(steg)}`; return d.sort === 'hus' && !d.m ? t(`h.${d.n}.om`) : d.sort === 'folk' ? t(`f.${d.n}.om`) : d.sort === 'hus' ? t(`h.${d.n}.upp`) : t('rackviddOkar', r); };
export const bildAv = (k) => varubild(k);
export const varldNamn = (k) => t('v.' + k), fyndNamn = (id) => t('x.' + id), ravNamn = (r) => t('r.' + r);
export const mal = () => L.P.nastaVarld();
// bilden av en världskropp i listorna, och hur många fynd som går att hitta just nu
export const kropp = (k) => (k === 'moln' || k === 'kant' ? k + '.0' : 'p:' + k);
export const albumTot = () => { const P = L.P, A = P.S.album; return [...B.VARLDAR, ...B.UTFLYKTER, ...(P.S.marken ? B.BAKOM : []), ...B.HANDELSER.filter((h) => P.nabar(h.k) || Object.keys(A).some((f) => f.startsWith(h.k + '.')))].reduce((a, v) => a + B.FYND[v.k].length, 0); };
export const dagarKvar = (h) => t('dagarKvar', Math.max(1, Math.ceil((h.slut - Date.now()) / 864e5)));
// «ungefär två turer till» för det som saknas
export const turerKvar = (p) => Math.max(1, Math.ceil(p / Math.max(L.P.S.snitt || 0, L.P.lon() * L.P.faktor() * 0.6)));
const KAPTENER = ['Juno', 'Pixel', 'Turbo', 'Waffle', 'Nova', 'Pickle', 'Bingo', 'Comet', 'Biscuit', 'Ziggy', 'Mango', 'Pepper', 'Orbit', 'Noodle', 'Luna', 'Rocket', 'Tofu', 'Sprocket', 'Peanut', 'Cosmo', 'Button', 'Maple', 'Astro', 'Muffin', 'Echo', 'Pumpkin', 'Dash', 'Olive', 'Blip', 'Clover', 'Rusty', 'Kiwi', 'Bolt', 'Poppy', 'Zero', 'Honey', 'Fizz', 'Marble', 'Skye', 'Toffee'];
// vännerna heter efter sin kod, likadant i bådas telefoner. Ingen skriver något eget namn
export const kapten = (kod) => t('kapten', KAPTENER[(+kod * 7 + 3) % KAPTENER.length]);
