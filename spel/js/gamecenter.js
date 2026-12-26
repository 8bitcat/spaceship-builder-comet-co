// Game Center: två topplistor och 15 prestationer. Tillägget är vårt eget (app/plugins/game-center) och finns från bygge 3;
// i äldre byggen och på webben gör allt här ingenting. Samma id i App Store Connect: tools/asc-gamecenter.mjs.
import * as B from './balans.js';
import { minne, tillagg, stat, FRAGA } from './mobil.js';
const PRE = 'io.eightbitcat.cometco.', plugin = () => tillagg('GameCenter');
const nadd = (S) => (S.marken || S.resa ? 10 : S.nadd), nHus = (S) => B.HUS.filter((k) => S.ager['h.' + k]).length;
export const PRESTATIONER = [
  ['moln', (S) => nadd(S) >= 1], ['rymd', (S) => nadd(S) >= 2], ['mane', (S) => nadd(S) >= 4], ['mars', (S) => nadd(S) >= 5], ['saturn', (S) => nadd(S) >= 8], ['port', (S) => nadd(S) >= 10], ['resa', (S) => S.resa >= 1],
  ['sida', (S) => Object.keys(S.sidor).length >= 1], ['samlare', (S) => Object.keys(S.album).length >= 40], ['folk', (S, P) => P.folk().length >= B.FOLK.length], ['hus', (S) => nHus(S) >= B.HUS.length],
  ['hjalp', (S) => (S.raknat.hjalpt || 0) >= 10], ['mjuk', (S) => S.raknat.mjuka >= 25], ['guld', (S) => (S.raknat.guld || 0) >= 1], ['gast', (S) => B.HANDELSER.some((h) => S.lacker.includes(h.lack))],
];
let inne = false, fragat = false, haller = false;
export const gcMojlig = () => !!plugin() || FRAGA.has('gc');
async function loggaIn() { const G = plugin(); if (!G) return false; if (inne || fragat) return inne; fragat = true; try { inne = !!(await G.loggaIn())?.inloggad; } catch { inne = false; } if (inne) stat('gc_inloggad'); return inne; }
// efter en tur eller vid start: skickar det som är nytt sedan sist. Apples ruta kommer tidigast när första världen är nådd
export async function gcKolla(P) {
  const G = plugin(), S = P.S; if (!G || haller || nadd(S) < 1) return; haller = true; try {
    if (!(await loggaIn())) return; const b = minne.las('gc', {}) || {}; b.pres ||= []; const poang = { dagens: Math.round(S.raknat.dagsbast || 0), langst: Math.round(Math.max(S.langst || 0, S.rekord || 0, S.marken ? B.varld('port').km : 0)) };
    for (const [k, v] of Object.entries(poang)) if (v > (b[k] || 0)) { await G.skickaPoang({ lista: PRE + 'topp.' + k, poang: v }); b[k] = v; minne.spara('gc', b); }
    for (const [k, f] of PRESTATIONER) if (!b.pres.includes(k) && f(S, P)) { await G.prestation({ id: PRE + 'pres.' + k, procent: 100 }); b.pres.push(k); minne.spara('gc', b); stat('gc_pres_' + k); }
  } catch { /* försöker igen efter nästa tur */ } finally { haller = false; }
}
export async function visaGC() { const G = plugin(); if (!G) return false; if (!inne) { fragat = false; await loggaIn(); } if (!inne) return false; stat('gc_visa'); try { await G.visa({}); return true; } catch { return false; } }
