// Menyernas bilder är spelets egna modeller, fotograferade en gång var. ik('mynt') ger en <i> med bilden som bakgrund.
import { T, dod } from './form.js';
import { del, raket, laga } from './raket.js';
import { hus, lada } from './hus.js';
import { huvud, person } from './folk.js';
import { planet } from './himlar.js';
import { sak, SAKER } from './saker.js';
const ST = 176, klara = new Map(); let rit = null, scen, kam;
function satt() { const c = document.createElement('canvas'); rit = new T.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); rit.setPixelRatio(1); rit.setSize(ST, ST, false); scen = new T.Scene(); scen.add(new T.HemisphereLight('#fff3e2', '#8a6a9a', 2.2)); const s = new T.DirectionalLight('#ffe6bc', 2.7); s.position.set(-3, 5, 6); scen.add(s); kam = new T.OrthographicCamera(-1, 1, 1, -1, -60, 120); }
const GOR = {
  d: (k) => { const [s, n] = k.split('.'); return [del(s, n === 'polka' ? n : +n), -0.45]; }, h: (k) => { const [q, n] = k.split('.'); return [q === 'hangar' ? lada() : hus(q, +n || 1), -0.5]; }, f: (k) => [k === 'komet' ? person(k).huvud : huvud(k), -0.35], F: (k) => [person(k, { hjalm: 1 }), -0.4], p: (k) => [planet(k), 0], s: (k) => [sak(k), -0.35], r: (k) => { const [lack, pryd, ...m] = k.split('/'); return [raket(Object.fromEntries(['motor', 'tank', 'kabin', 'nos', 'fena', 'borr'].map((q, i) => [q, m[i] === 'polka' ? 'polka' : +(m[i] || 0)])), { lack, prydnad: pryd }), -0.4]; }, e: (k) => [laga(k), 0],
};
export function bild(id) {
  if (klara.has(id)) return klara.get(id); if (!rit) satt(); const [sort, k] = id.includes(':') ? id.split(/:(.*)/s) : ['s', id]; if (sort === 's' && !SAKER[k]) { console.warn('bild saknas', id); return ''; } const [o, v] = GOR[sort](k), g = new T.Group(); g.add(o); o.rotation.y = v; if (sort === 'e') o.rotation.z = 0.5; scen.add(g); g.updateMatrixWorld(true); const b = new T.Box3().setFromObject(g), m = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()), lut = ['p', 'f', 'e'].includes(sort) ? 0 : 0.28, r = Math.max(z.x, z.y * Math.cos(lut) + z.z * Math.sin(lut)) * 0.535; kam.left = kam.bottom = -r; kam.right = kam.top = r; kam.position.copy(m).add(new T.Vector3(0, Math.sin(lut) * 9, Math.cos(lut) * 9)); kam.lookAt(m); kam.updateProjectionMatrix(); rit.render(scen, kam); scen.remove(g); dod(g);
  const d = atob(rit.domElement.toDataURL('image/png').split(',')[1]), u = new Uint8Array(d.length); for (let i = 0; i < d.length; i++) u[i] = d.charCodeAt(i); const url = URL.createObjectURL(new Blob([u], { type: 'image/png' })); klara.set(id, url); return url;
}
// en större bild av samma modell (Game Centers prestationer)
export function storbild(id, st) { bild('stj'); rit.setSize(st, st, false); klara.delete(id); const u = bild(id); klara.delete(id); rit.setSize(ST, ST, false); return u; }
export const ik = (id, st = 28, klass = '') => `<i class="ik ${klass}" style="--s:${st}px;background-image:url(${bild(id)})"></i>`;
// bilden för en vara i butikslistan
export const varubild = (k, n = 1) => { const [s, r] = k.split('.'); return s === 'h' ? `h:${r.split('+')[0]}.${r.split('+')[1] || n}` : s === 'f' ? `f:${r}` : `d:${s}.${r.split('+')[0]}`; };
