// Träd, stenar, tuvor och blommor. Var och en ritas en gång som Form och ställs sedan ut på många platser med F.klon().
import { Form, PAL, ljus } from './form.js';
const { PI, sin, cos, abs } = Math;
export function gran(n = 1) {
  const F = new Form(n + 20), f = ['#3f7450', '#4b8560', '#56906a'][n % 3], H = 2.1 + (n % 2) * 0.25; F.ror(0.1, 0.065, 0.55, 7, PAL.tramork); for (let i = 0; i < 3; i++) F.klump(0.07, 0, '#8d86a0', { x: sin(i * 2.1) * 0.15, y: 0.03, z: cos(i * 2.1) * 0.15, sy: 0.7 });
  for (let i = 0; i < 4; i++) { const r = 0.62 - i * 0.135, y = 0.38 + i * 0.4, l = 9 - i; F.svarv([[0, 0.12], [r * 0.6, 0.05], [r, 0], [r * 0.5, 0.32], [0.02, 0.68]], l, (a, b, c, k) => ljus(f, 0.04 + i * 0.05 + ((k >> 1) % 2) * 0.05), { y, ry: i * 0.7 }); }
  F.klot(0.03, 0, ljus(f, 0.3), { y: H }); return F;
}
export function lovtrad(f = PAL.grasljus, n = 1) {
  const F = new Form(n + 30); F.ror(0.11, 0.065, 0.8, 7, PAL.tramork); F.pinne([0, 0.55, 0], [0.24, 0.9, 0.06], 0.035, PAL.tramork); F.pinne([0, 0.6, 0], [-0.22, 0.95, 0], 0.03, PAL.tramork);
  for (const [x, y, z, r] of [[0, 1.2, 0, 0.44], [-0.34, 1.02, 0.08, 0.31], [0.35, 1.06, 0.04, 0.32], [0.04, 1.02, 0.3, 0.3], [0.02, 1.02, -0.3, 0.3], [0.06, 1.52, -0.02, 0.29]]) F.klump(r, 1, (a, b, c, i) => ljus(f, b > r * 0.4 ? 0.17 : (i % 3) * 0.03), { x, y, z, ojamn: 0.12 });
  for (let i = 0; i < 4; i++) F.klump(0.035, 0, ljus(f, 0.2), { x: sin(i * 1.9) * 0.4, y: 0.015, z: cos(i * 1.9) * 0.35, sy: 0.3 }); return F;
}
export function sten(n = 1) { const F = new Form(n + 40), G = '#a99bb0'; F.klump(0.24, 1, (x, y) => ljus(G, y > 0.09 ? 0.22 : -0.02), { y: 0.1, sy: 0.78, sx: 1.15, ojamn: 0.13 }); F.klump(0.13, 1, (x, y) => ljus('#9a8ca4', y > 0.05 ? 0.2 : 0), { x: 0.24, y: 0.05, z: 0.08, ojamn: 0.13 }); if (n % 2) F.klump(0.1, 0, '#8fb563', { x: -0.06, y: 0.27, z: 0.02, sy: 0.3, sx: 1.4 }); return F; }
export function tuva(n = 1) { const F = new Form(n + 50); for (let i = 0; i < 5; i++) { const v = i * 2.4 + n; F.kon(0.028, 0.17 + (i % 3) * 0.055, 3, [PAL.grasljus, '#74ab54', PAL.gras][i % 3], { x: sin(v) * 0.055, z: cos(v) * 0.045, rz: -sin(v) * 0.4, rx: cos(v) * 0.3, y: -0.01 }); } return F; }
export function blomma(f = '#ffe08a') { const F = new Form(60); for (let n = 0; n < 3; n++) { const x = sin(n * 2.1) * 0.08, z = cos(n * 2.1) * 0.07, h = 0.13 + n * 0.035; F.pinne([x, 0, z], [x, h, z], 0.01, PAL.grasmork, { n: 3 }); for (let p = 0; p < 4; p++) F.klot(0.024, 0, f, { x: x + sin(p * PI / 2) * 0.03, y: h, z: z + cos(p * PI / 2) * 0.03, sy: 0.5 }); F.klot(0.018, 0, f === '#ffe08a' ? '#d98a3a' : PAL.gul, { x, y: h + 0.012, z }); } F.kon(0.025, 0.12, 3, PAL.gras, { x: 0.05, z: -0.04, rz: -0.4 }); return F; }
