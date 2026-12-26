// Alla siffror i Comet Co: världar, varor, priser, belöningar, väntan, stjärnor och köp. Inget annat ställe i koden har siffror
// som påverkar tempot. Filen laddas också av balansagenten i Node, så här får inget röra skärmen.

// ---------- världarna i målordning. km = avståndet som visas, xy = platsen på kartan (dalen ligger i 0,0) ----------
export const VARLDAR = [
  { k: 'moln', km: 10, sort: 'hojd', ravara: 'dagg' },
  { k: 'kant', km: 100, sort: 'hojd', ravara: 'stoft' },
  { k: 'station', km: 400, sort: 'docka', ravara: 'folie', xy: [9, 30], r: 2.2 },
  { k: 'mane', km: 384e3, sort: 'land', ravara: 'mansten', xy: [-16, 62], r: 5, g: 2.6 },
  { k: 'mars', km: 78e6, sort: 'land', ravara: 'rost', xy: [26, 112], r: 7, g: 3.4 },
  { k: 'balte', km: 270e6, sort: 'land', ravara: 'jarn', xy: [-28, 160], r: 4.4, g: 1.9 },
  { k: 'europa', km: 630e6, sort: 'land', ravara: 'blais', xy: [16, 212], r: 5, g: 2.4 },
  { k: 'saturn', km: 1.3e9, sort: 'land', ravara: 'ring', xy: [-32, 266], r: 5.4, g: 2.6 },
  { k: 'komet', km: 2.7e9, sort: 'land', ravara: 'svans', xy: [30, 322], r: 4, g: 1.7 },
  { k: 'port', km: 5.9e9, sort: 'land', ravara: 'karna', xy: [0, 384], r: 6, g: 2.2 },
];
// utflykterna: vid sidan av målen, öppnas när observatoriet har sett dem (steg = antal nådda världar som krävs)
export const UTFLYKTER = [
  { k: 'venus', steg: 5, xy: [-52, 40], r: 6, g: 3.2 },
  { k: 'merkurius', steg: 6, xy: [58, 26], r: 4, g: 2.6 },
  { k: 'uranus', steg: 8, xy: [-72, 300], r: 7, g: 2.8 },
  { k: 'neptunus', steg: 9, xy: [66, 372], r: 7, g: 3 },
  { k: 'pluto', steg: 9, xy: [-54, 392], r: 3.6, g: 1.8 },
];
// bakom Star Gate: nya världar, en för varje klarad resa (marken = antal stjärnmärken som krävs). xy räknas från portens andra sida
export const BAKOM = [
  { k: 'spegel', marken: 1, bakom: 1, km: 9e9, xy: [-18, 70], r: 6, g: 2.2 },
  { k: 'lykta', marken: 2, bakom: 1, km: 14e9, xy: [26, 118], r: 6, g: 2.5 },
  { k: 'vagga', marken: 3, bakom: 1, km: 22e9, xy: [-12, 176], r: 7, g: 1.9 },
];
// månadens himlahändelse: den 1–28 varje månad kommer en egen liten värld nära jorden, med tre fynd och en lack när alla är hittade
export const HANDELSER = [{ k: 'snoklot', lack: 'snokomet' }, { k: 'guldmane', lack: 'gyllene' }, { k: 'godis', lack: 'karamell' }].map((h) => ({ ...h, handelse: 1, steg: 3, xy: [-31, 31], r: 3.8, g: 1.8 }));
export const handelse = (ms = Date.now()) => { const d = new Date(ms); if (d.getDate() > 28) return null; const h = HANDELSER[(d.getFullYear() * 12 + d.getMonth()) % 3]; return { ...h, slut: new Date(d.getFullYear(), d.getMonth(), 29).getTime(), id: `${d.getFullYear()}-${d.getMonth() + 1}` }; };
// en ny resa: världarna och raketens delar börjar om. Hus, besättning, samling och forskning är kvar, och varje stjärnmärke höjer lönen
export const RESA = { lon: 0.15, varldstjarna: 1 };
// uppdragen på ytan: ett nytt om dagen så länge det finns något kvar att hjälpa till med på världen, annars ibland ett gammalt
export const YTTYPER = ['rover', 'grotta', 'astronaut'], YTA = { igen: 0.3, lon: 0.2, nyLon: 0.45, rav: 3, tid: 1.7 };
// veckans resa med vänner: allas turer fyller en gemensam tank, gåvan hämtas en gång i veckan
export const VECKA = { bas: 30, perVan: 30, max: 240, takPer: 120, stjarnor: 5, rav: 8 };
export const RAVAROR = VARLDAR.map((v) => v.ravara);
export const varld = (k) => VARLDAR.find((v) => v.k === k) || UTFLYKTER.find((v) => v.k === k) || BAKOM.find((v) => v.k === k) || HANDELSER.find((v) => v.k === k);
export const nrAv = (k) => VARLDAR.findIndex((v) => v.k === k);

// ---------- 200 köp, fördelade på tio etapper. Etapp e börjar när värld e−1 är nådd ----------
export const ANTAL = [4, 9, 12, 18, 22, 25, 27, 28, 28, 27];
export const SLOTT = ['motor', 'tank', 'kabin', 'nos', 'fena', 'borr'];
export const HUS = ['laktare', 'sondramp', 'album', 'labb', 'lager', 'vader', 'garage', 'parabol', 'vaxthus', 'kikare', 'gethage', 'hus'];
export const FOLK = ['tilda', 'komet', 'ruth', 'pim', 'bosse', 'wren', 'knut', 'ada', 'otto', 'mio'];
const HUSETAPP = [1, 2, 2, 2, 2, 1, 1, 1, 0, 0], FOLKETAPP = [0, 1, 1, 1, 1, 1, 1, 1, 1, 1];
export const MK = 3, HUSMAX = 4;
// varans nyckel: «motor.3» = nivå 3-motorn (nivå 0 har man från början), «motor.3+» höjer den till Mk 2 och Mk 3, «h.labb», «f.ruth»
export const ETAPPER = (() => {
  const ut = [], husNr = {}; let h = 0, f = 1;
  const plus = (e) => { const l = []; for (let m = 2; m <= MK; m++) for (const s of SLOTT) l.push(`${s}.${e}+${m}`); return l; };
  const husPlus = () => { const k = HUS.slice(0, h).sort((a, b) => husNr[a] - husNr[b] || HUS.indexOf(a) - HUS.indexOf(b))[0]; husNr[k]++; return `h.${k}+${husNr[k]}`; };
  for (let e = 0; e < 10; e++) {
    const nya = e ? SLOTT.map((s) => `${s}.${e}`) : [], hus = HUS.slice(h, h + HUSETAPP[e]).map((k) => `h.${k}`), folk = FOLK.slice(f, f + FOLKETAPP[e]).map((k) => `f.${k}`), hoj = plus(e), l = [];
    for (let i = h; i < h + HUSETAPP[e]; i++) husNr[HUS[i]] = 1; h += HUSETAPP[e]; f += FOLKETAPP[e];
    // blandar sorterna så att det alltid finns något nytt att se fram emot
    const kvar = [...hus, ...folk], fyll = ANTAL[e] - nya.length - kvar.length, hojs = hoj.slice(0, Math.max(0, fyll)), hp = []; for (let i = hojs.length; i < fyll; i++) hp.push(husPlus());
    const rest = []; while (hojs.length || hp.length) { if (hojs.length) rest.push(hojs.shift()); if (hojs.length) rest.push(hojs.shift()); if (hp.length) rest.push(hp.shift()); }
    const N = ANTAL[e], var2 = Math.max(1, Math.floor(N / (kvar.length + 0.5)));
    while (l.length < N) { if (kvar.length && (l.length % var2 === (e ? var2 >> 1 : 2) || (!nya.length && !rest.length))) l.push(kvar.shift()); else if (nya.length && (l.length < 3 || l.length % 2 === 0 || !rest.length || rest[0].includes('+3'))) l.push(nya.shift()); else if (rest.length && !(rest[0].includes('+') && SLOTT.some((s) => rest[0].startsWith(s) && nya.includes(rest[0].split('+')[0])))) l.push(rest.shift()); else if (nya.length) l.push(nya.shift()); else l.push(kvar.shift() || rest.shift()); }
    ut.push(l);
  }
  return ut;
})();
export const ALLA = ETAPPER.flat(), ETAPPAV = Object.fromEntries(ETAPPER.flatMap((l, e) => l.map((k, i) => [k, [e, i]])));
export const TOTALT = ANTAL.reduce((a, b) => a + b, 0);

// ---------- pengar. Under en etapp växer priset ×4 och lönen ×2,35. Nästa värld betalar ×1,7 och återställer tempot ----------
export const LON0 = 40, LONVAXT = 2.35, PRISVAXT = 4, NYVARLD = 1.7;
export const lonStart = (e) => LON0 * (LONVAXT * NYVARLD) ** e;
export const PRISTAKT = [0.95, 1.35, 1.9, 2.3, 2.55, 2.7, 2.8, 2.85, 2.9, 2.9];   // första varan i etappen kostar så här många turer
const snygg = (n) => { const p = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1); return Math.round(n / p) * p; };
export const pris = (k) => { const [e, i] = ETAPPAV[k]; return snygg(lonStart(e) * PRISTAKT[e] * PRISVAXT ** (i / ANTAL[e])); };
// materialet: värld e−1:s råvara till etapp e. Var tredje vara kostar också av råvaran från världen innan
export const ravaraFor = (k) => { const [e, i] = ETAPPAV[k]; if (!e) return {}; const ut = { [RAVAROR[e - 1]]: 2 + Math.floor(5 * i / ANTAL[e]) }; if (e > 1 && i % 3 === 2) ut[RAVAROR[e - 2]] = 2; return ut; };
export const lon = (etapp, kopta) => lonStart(etapp) * LONVAXT ** (Math.min(kopta, ANTAL[etapp] ?? 28) / (ANTAL[etapp] ?? 28));
export const LONKLAR = 1.25;                         // när porten är nådd fortsätter lönen så här mycket högre
// vad en tur betalar: grunden × målet × hur bra man flög
export const TUR = { framme: 1, nytt: 2.2, halvvags: 0.62, lagre: 0.8, lagst: 0.45, utflykt: 1.05, mjuk: 0.1, steg: 0.05, stoft: 0.32, last: 0.16, uppdrag: 0.25, folk: 0.06, grund: 0.72 };
export const LAKTARE = 0.02;                          // läktaren: + per nivå

// ---------- räckvidd ----------
export const rackvidd = (etapp, kopta) => { const e = Math.min(etapp, 9), a = e ? VARLDAR[e - 1].km : 4, b = VARLDAR[e].km, f = Math.min(1, kopta / ANTAL[e]); return etapp > 9 ? b * 1.2 : a + (b - a) * f; };

// ---------- väntan ----------
export const SONDER = [{ k: 'kort', sek: 2700, lon: 0.55, prov: 1, rav: 3 }, { k: 'djup', sek: 21600, lon: 1.6, prov: 2, rav: 6 }];
export const TANKA = 60, SONDPLATSER = 1;
export const HOPP = [[60, 2], [600, 6], [2700, 15], [7200, 29], [21600, 62]];
export const hoppPris = (sek) => { if (sek <= 0) return 0; let a = [1, 1]; for (const b of HOPP) { if (sek <= b[0]) { const f = Math.log(sek / a[0]) / Math.log(b[0] / a[0]); return Math.max(1, Math.round(a[1] * (b[1] / a[1]) ** f)); } a = b; } return Math.round(62 * (sek / 21600) ** 0.7); };
// forskningen: 8 små (10 min) och 8 stora (2 h). etapp = när den går att välja, av = vad den ger
const F = (k, etapp, stor, av, n) => ({ k, etapp, sek: stor ? 7200 : 600, stor, av, rav: { [RAVAROR[Math.max(0, etapp - 1)]]: n } });
export const FORSKNING = [
  F('magnet1', 2, 0, { magnet: 0.35 }, 8), F('skarm1', 2, 0, { skarm: 1 }, 8), F('syre1', 3, 0, { syre: 3 }, 9), F('styr1', 3, 0, { styr: 0.12 }, 9),
  F('last1', 3, 1, { last: 2 }, 14), F('tur1', 4, 0, { slapp: 0.04 }, 10), F('magnet2', 4, 1, { magnet: 0.35 }, 16), F('sond1', 4, 1, { prov: 1 }, 16),
  F('syre2', 5, 0, { syre: 3 }, 11), F('kanna', 5, 1, { bransle: 0.06 }, 18), F('last2', 6, 0, { last: 2 }, 12), F('skarm2', 6, 1, { skarm: 1 }, 20),
  F('styr2', 7, 0, { styr: 0.12 }, 12), F('borr1', 7, 1, { borr: 0.25 }, 20), F('last3', 8, 1, { last: 3 }, 22), F('syre3', 9, 1, { syre: 4 }, 24),
];
export const SATELLIT = { andel: 0.012, max: 8 };      // parabolen: en tur per timme × andel, högst åtta timmar
export const VAXTHUS = { sek: 600, stjarnor: 1, perDag: 3 };
export const BORTATAK = 0.9;                          // satelliterna och sonderna ger aldrig mer än så här många turer åt gången

// ---------- vad som öppnas när (antal köp) ----------
export const OPPNAR = { gava: 1, uppdrag: 3, dagsmal: 5, dagens: 18, lack: 6, system: 12, meteor: 30, utflykt: 64 };
export const oppnasAv = { sond: 'h.sondramp', album: 'h.album', forska: 'h.labb', folk: 'f.komet', vader: 'h.vader', satellit: 'h.parabol', vaxthus: 'h.vaxthus', kikare: 'h.kikare', manbil: 'h.garage' };

// ---------- fynden i albumet: tre per värld och två per utflykt. Vikten säger hur ofta de dyker upp ----------
export const FYND = Object.fromEntries([...VARLDAR.map((v) => [v.k, [6, 3, 1]]), ...UTFLYKTER.map((v) => [v.k, [3, 1]]), ...[...BAKOM, ...HANDELSER].map((v) => [v.k, [6, 3, 1]])]);
export const PRYDNAD = ['tupp', 'antenn', 'vindsnurra', 'mane', 'flagga', 'drake', 'snoflinga', 'ring', 'svans', 'stjarna'];   // en full sida ger en topprydnad
export const PROVCHANS = 0.42;                        // chansen att en landning ger ett okänt prov

// ---------- folket: vad de gör i raketen (en i taget) ----------
export const KRAFT = { tilda: { slapp: 0.02 }, komet: { magnet: 0.4 }, ruth: { lon: 0.04 }, pim: { fart: 0.05 }, bosse: { syre: 3 }, wren: { skarm: 1 }, knut: { last: 2 }, ada: { prov: 0.12 }, otto: { borr: 0.3 }, mio: { styr: 0.15 } };

// ---------- stjärnor ----------
export const BORJA = { mynt: 0, stjarnor: 10 };
export const GAVA = [{ s: 3 }, { m: 1.2 }, { s: 3 }, { r: 6 }, { s: 5 }, { m: 2 }, { s: 10 }];
export const SVIT = 0.05, SVITMAX = 0.35;             // + mynt i gåvan för varje hämtad gåva. En missad dag tar inget
export const DAGSMAL = { antal: 3, stjarnor: 1, alla: 1 };
export const DAGENS = { stjarnor: [1, 1, 2], medalj: [0.7, 0.88, 1.02] };   // brons, silver, guld i dagens uppskjutning
export const FYNDSTJARNA = 1, SIDSTJARNA = 4, VARLDSTJARNA = 4;
export const LACKPRIS = { himmel: 25, mynta: 30, solros: 40, plommon: 45, lingon: 55, natt: 65, guld: 75, norrsken: 90 }, SPARPRIS = { gnistor: 35, bubblor: 45, hjartan: 60, stjarnfall: 75 }, EXTRASOND = 240, EXTRABADD = 80;
export const ALLTFORSTJARNOR = Object.values(LACKPRIS).reduce((a, b) => a + b, 0) + Object.values(SPARPRIS).reduce((a, b) => a + b, 0) + EXTRASOND + EXTRABADD;

// ---------- köpen i App Store. Inget köp ger mynt eller låser upp en värld ----------
export const KOPEN = {
  start: { stjarnor: 60, folk: 'komet', nos: 'polka' }, verkstad: { lon: 1.5 }, ramp: { sond: 1, sondlon: 1.25 }, malare: { lacker: 30 },
  stj45: { stjarnor: 45 }, stj1200: { stjarnor: 1200 }, allt: { stjarnor: 150, ger: ['verkstad', 'ramp', 'malare'] },
};
export const ERBJUDANDE = { pass: 3, butikFranPass: 2 };
// meteorregnet: varje lördag och söndag, från dag 6
export const METEOR = { stoft: 1.6 };
export const GAVA_VAN = 3;                             // råvaror i en gåva från en vän
