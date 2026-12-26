// Köpen i App Store (StoreKit 2 genom @capgo/native-purchases). ?testkop=1 låtsas köpa i proven.
import { BUNDLE } from './config.js';
import { FRAGA, tillagg, stat8 } from './mobil.js';
// usd visas bara på webben. I appen står … tills App Store har svarat. en = engångsköp som kan återställas
export const VAROR = { start: { usd: '$2.99', sek: 29, en: true }, verkstad: { usd: '$5.99', sek: 59, en: true }, ramp: { usd: '$4.99', sek: 49, en: true }, malare: { usd: '$3.99', sek: 39, en: true }, allt: { usd: '$9.99', sek: 119, en: true }, stj45: { usd: '$0.99', sek: 12 }, stj1200: { usd: '$19.99', sek: 249 } };
const PRE = BUNDLE + '.', pris = {}, np = () => tillagg('NativePurchases'), prov = FRAGA.has('testkop'); let K = { ge() {}, har: () => false, bokford() {}, ager: () => false }, igang = false;
export const koppla = (o) => { K = { ...K, ...o }; };
export const prisFor = (k) => pris[k] || (np() ? '…' : VAROR[k].usd);
const summa = (k) => { const p = prisFor(k), m = p.replace(/[^\d.,]/g, '').match(/^(.*?)(?:[.,](\d{2}))?$/), v = +((m?.[1] || '').replace(/[.,]/g, '') + '.' + (m?.[2] || 0)); return [v || VAROR[k].sek, p.replace(/[\d.,\s…]/g, '').slice(0, 3) || 'USD']; };
export const kopFinns = () => !!np() || prov;
function ta(tx) { const id = String(tx?.productIdentifier || ''), k = id.startsWith(PRE) ? id.slice(PRE.length) : '', nr = String(tx?.transactionId || tx?.id || ''); if (!VAROR[k] || tx.revocationDate || (nr && K.har(nr))) return null; if (nr) K.bokford(nr); K.ge(k); return k; }
// → ok | avbrutet | vantar | fel | webb | agt
export async function kop(k, plats) {
  const v = VAROR[k]; if (!v) return 'fel'; if (v.en && K.ager(k)) return 'agt'; if (igang) return 'avbrutet'; stat8('kopStart', k, plats);
  if (!np()) { if (!prov) return 'webb'; K.ge(k); stat8('kop', k, v.sek, 'SEK', plats); return 'ok'; }
  igang = true;
  try { const tx = await np().purchaseProduct({ productIdentifier: PRE + k, productType: 'inapp', quantity: 1, isConsumable: !v.en }); if (!ta(tx) && !tx?.transactionId) K.ge(k); stat8('kop', k, ...summa(k), plats); return 'ok'; } catch (e) { const m = String(e?.message || e || ''); if (/pending|deferred/i.test(m)) { stat8('kopVantar', k, plats); return 'vantar'; } if (/cancel/i.test(m)) { stat8('kopAvbrutet', k, plats, 'avbrot'); return 'avbrutet'; } stat8('kopFel', k, plats, m.slice(0, 80)); return 'fel'; } finally { igang = false; }
}
// → antalet köp som kom tillbaka, eller webb/fel
export async function aterstall(tyst) { if (!np()) return prov ? 0 : 'webb'; try { if (!tyst) { stat8('aterstall'); await np().restorePurchases(); } const s = await np().getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true }); return (s?.purchases || []).map(ta).filter(Boolean).length; } catch { return 'fel'; } }
export function oppnaButiken(andrat) {
  const n = np(); if (!n) return; n.addListener?.('transactionUpdated', (tx) => { const k = ta(tx); if (k) { if (!igang) stat8('kop', k, ...summa(k), 'sent'); andrat(k); } });
  n.getProducts({ productIdentifiers: Object.keys(VAROR).map((k) => PRE + k), productType: 'inapp', vantaTills: true }).then((r) => { for (const p of r?.products || []) { const k = String(p.identifier || p.productIdentifier || '').slice(PRE.length); if (VAROR[k] && p.priceString) pris[k] = String(p.priceString).replace(/[\u00a0\u202f\u2009]/g, ' '); } andrat(null); }).catch(() => {});
  setTimeout(() => aterstall(true).then((q) => { if (q > 0) andrat(null); }), 3000);
}
// vad n stjärnor motsvarar i riktiga pengar (räknat på det lilla paketet), skrivet som App Store skriver priset
export function iPengar(n) { const p = prisFor('stj45'), m = p.match(/\d[\d.,\s]*\d|\d/); if (!m) return ''; const hel = !/[.,]\d{2}$/.test(m[0]), v = summa('stj45')[0] / 45 * n; return '≈ ' + p.replace(m[0], hel ? String(Math.max(1, Math.round(v))) : Math.max(0.01, v).toFixed(2).replace('.', m[0].at(-3))); }
export const sparProcent = (delar, paket) => { const a = delar.map((k) => summa(k)[0]).reduce((x, y) => x + y, 0), p = summa(paket)[0]; return delar.concat(paket).some((k) => prisFor(k) === '…') ? 0 : Math.max(0, Math.floor((1 - p / a) * 100)); };
export const merAn = () => Math.floor((1200 / summa('stj1200')[0] / (45 / summa('stj45')[0]) - 1) * 100) || 0;
