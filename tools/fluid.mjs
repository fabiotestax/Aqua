// The fluid drawing kit shared by the newer drafts (figures, capitals, signs): a polygon with a
// soft round at every vertex, in the fluid style (rounds larger, curvature easing in and out),
// with per-vertex control: r may be a number or [radius, softness, the share of a side it may take].
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
export const E = require('../aqua/engine.js');
export const K = E.KIT;
const { nrm } = K;
export const ST = { term: 0.50, termSoft: 0, join: 0.75, foot: 0.45, cap: 0.40, bar: 0.50, counter: 0.48, soft: 0.40 };
export const th = s => 0.72 * s * K.contrastK(s);
export const R = s => ({ term: [ST.term * s, 0], join: ST.join * s, foot: ST.foot * s, cap: ST.cap * s, bar: ST.bar * th(s) });
export const whole = (v, side) => [v, 0, side ? 0.9 : 0.48];   // a whole round: no softening; 'side' lets it take most of a side
// a polygon with a round at every vertex; 'soft' lengthens each round's reach and its handles
export function poly(V, r) {
  const n = V.length, f = v => +v.toFixed(2); let d = '';
  const P = [];
  for (let i = 0; i < n; i++) {
    const a = V[(i - 1 + n) % n], b = V[i], c = V[(i + 1) % n];
    const d1 = nrm([b[0] - a[0], b[1] - a[1]]), d2 = nrm([c[0] - b[0], c[1] - b[1]]);
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const dot = -(d1[0] * d2[0] + d1[1] * d2[1]), ang = Math.acos(Math.max(-1, Math.min(1, dot)));
    let ri = Array.isArray(r) ? r[i] : r, sf = ST.soft, cap = 0.48;
    if (Array.isArray(ri)) { sf = ri[1]; cap = ri[2] || 0.48; ri = ri[0]; }   // [radius, softness, how much of a side it may take]
    const k = 1 + sf, tn = Math.tan(ang / 2);
    ri = Math.max(0.6, Math.min(ri, cap * l1 * tn / k, cap * l2 * tn / k));
    const L = ri / tn * k, h = (4 / 3) * Math.tan((Math.PI - ang) / 4) * ri * (1 + 1.6 * sf);
    const A = [b[0] - d1[0] * L, b[1] - d1[1] * L], B = [b[0] + d2[0] * L, b[1] + d2[1] * L];
    P.push({ A, B, h1: [A[0] + d1[0] * h, A[1] + d1[1] * h], h2: [B[0] - d2[0] * h, B[1] - d2[1] * h] });
  }
  const C = (p1, p2, p3) => `C${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])} ${f(p3[0])} ${f(p3[1])}`;
  d = `M${f(P[0].A[0])} ${f(P[0].A[1])}`;
  for (let i = 0; i < n; i++) {
    const q = P[i], nx = P[(i + 1) % n];
    d += C(q.h1, q.h2, q.B);
    d += C([q.B[0] + (nx.A[0] - q.B[0]) / 3, q.B[1] + (nx.A[1] - q.B[1]) / 3], [q.B[0] + 2 * (nx.A[0] - q.B[0]) / 3, q.B[1] + 2 * (nx.A[1] - q.B[1]) / 3], nx.A);
  }
  return d + 'Z';
}

