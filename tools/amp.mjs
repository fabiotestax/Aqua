// The ampersand, drawn the way the industry draws a sans ampersand (8 December 2026, third try):
// one continuous stroke on a designed centreline, thickened by the family's contrast (full stem
// standing up, thinner lying down), smooth curves throughout, flat cut ends.
// Path: from the foot at the lower right, a straight diagonal up to the loop; round the loop
// (left, over the top, down its right); crossing its own path into the lower bowl; round the
// bottom; up into the arm, which crosses the diagonal and ends with a cut.
//
//   node tools/amp.mjs     writes /tmp/amp.json and /tmp/amp.svg
import fs from 'fs';
import { E, K } from './fluid.mjs';
const { nrm } = K;
const th = s => 0.72 * s * K.contrastK(s);
// the ampersand's stroke: a stem at Light, lighter toward Black (a heavy & has no room)
const aw = s => s * (1.02 - 0.17 * (s - 53) / 53);

// the centreline, in font units (cap 715), with tangent directions and handle lengths
const P = (x, y, tx, ty, h0 = 0.42, h1 = 0.42) => ({ p: [x, y], t: nrm([tx, ty]), h0, h1 });
function centre(s, v = {}) {
  const w = aw(s), t = th(s), lean = v.lean || 0;
  const loopL = 84 + w / 2, loopR = 376 - w / 2, loopTop = 715 + 6 - t / 2, loopCy = 560;
  const bowlL = 18 + w / 2, bowlBot = -7 + t / 2;
  const nodes = [
    P(532, 18 + 0.3 * s, -0.63, 0.78, 0.33, 0.30),                 // the foot
    P(loopL + 116 + lean, 418, 0, 0, 0.36, 0.46),  // (tangent: the bisector of its two chords)                    // the diagonal reaches the loop
    P(loopL, 572, 0, 1, 0.50, 0.52),                                // the loop's left
    P(230, loopTop, 1, 0, 0.52, 0.52),                              // its top
    P(loopR, 578, 0, -1, 0.52, 0.42),                               // its right
    P(246, 438, -0.80, -0.60, 0.40, 0.40),                          // crossing back, down to the left
    P(bowlL, 205, 0, -1, 0.45, 0.45),                               // the lower bowl's left
    P(232, bowlBot, 1, 0, 0.55, 0.55),                              // its bottom
    P(v.armX || 455, 175, 0.50, 0.87, 0.45, 0.40),                  // rising to the right
    P((v.armX || 455) + 28, v.armY || 330, 0.12, 0.99, 0.30, 0.30), // the arm's end, cut
  ];
  nodes.forEach((n, i) => { if (n.t[0] || n.t[1]) return; const a = nodes[i - 1].p, b = nodes[i + 1].p;
    const u = nrm([n.p[0] - a[0], n.p[1] - a[1]]), w2 = nrm([b[0] - n.p[0], b[1] - n.p[1]]); n.t = nrm([u[0] + w2[0], u[1] + w2[1]]); });
  return nodes;
}
// width: the family's contrast, a little lighter where the stroke crosses itself (it never clogs)
function width(s) {
  const t = th(s), w = aw(s);
  return (u, n) => t + (w - t) * Math.abs(n[0]);
}
// one stroke, one outline, drawn in cubics directly (no sampling, no fitting): every centreline
// curve is halved, and each half offset to both sides by the Tiller–Hanson construction (the three
// legs of its control polygon moved out by the stroke's half-width there, the new handles where
// they meet). Same number of curves at every weight; the ends are flat cuts with small soft
// corners. Where the stroke crosses itself the two passes overlap and fill by winding.
const f2 = v => +v.toFixed(2);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const split = (c) => { const [p0, p1, p2, p3] = c, a = lerp(p0, p1, .5), b = lerp(p1, p2, .5), cc = lerp(p2, p3, .5), d = lerp(a, b, .5), e = lerp(b, cc, .5), m = lerp(d, e, .5);
  return [[p0, a, d, m], [m, e, cc, p3]]; };
const nl = (a, b) => { const d = K.nrm([b[0] - a[0], b[1] - a[1]]); return [-d[1], d[0]]; };
// offset a cubic to one side: ends moved along their normals by the half-width there, handles kept
// in direction and scaled by the curvature (1 − w·κ), so the offset bends exactly with the centreline
function offsetCubic(c, hw, side) {
  const [p0, p1, p2, p3] = c, sub = (a, b) => [a[0] - b[0], a[1] - b[1]], cr = (a, b) => a[0] * b[1] - a[1] * b[0], len = v => Math.hypot(v[0], v[1]);
  const kap = (a, b, cc) => { const d1 = sub(b, a), d2 = sub(cc, b), L = len(d1) || 1; return (2 / 3) * cr(d1, d2) / (L * L * L); };
  const n0 = nl(p0, p1), n3 = nl(p2, p3), w0 = hw(n0) * side, w3 = hw(n3) * side;
  const k0 = kap(p0, p1, p2), k3 = -kap(p3, p2, p1);
  const q0 = [p0[0] + n0[0] * w0, p0[1] + n0[1] * w0], q3 = [p3[0] + n3[0] * w3, p3[1] + n3[1] * w3];
  const f0 = 1 - w0 * k0, f3 = 1 - w3 * k3;
  return [q0, [q0[0] + (p1[0] - p0[0]) * f0, q0[1] + (p1[1] - p0[1]) * f0], [q3[0] + (p2[0] - p3[0]) * f3, q3[1] + (p2[1] - p3[1]) * f3], q3];
}
function cubics(nodes) {
  const out = [];
  for (let i = 0; i + 1 < nodes.length; i++) { const a = nodes[i], b = nodes[i + 1], ch = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]);
    const c = [a.p, [a.p[0] + a.t[0] * a.h0 * ch, a.p[1] + a.t[1] * a.h0 * ch], [b.p[0] - b.t[0] * b.h1 * ch, b.p[1] - b.t[1] * b.h1 * ch], b.p];
    out.push(c); }   // one piece per centreline curve; split only where the offset fit misses
  return out;
}
// the width: the family's contrast by direction, eased (n_x² rather than |n_x|, so it has no
// corner where the stroke lies flat: that corner was a kink in the outline)
const TERM = 0.50;   // the fluid style's terminal softness (ST.term)
const easeN = nx => { const e = 0.08, q = Math.sqrt(nx * nx + e * e) - e; return q / (Math.sqrt(1 + e * e) - e); };
const bez = (c, u) => { const m = 1 - u; return [0, 1].map(i => m * m * m * c[0][i] + 3 * m * m * u * c[1][i] + 3 * m * u * u * c[2][i] + u * u * u * c[3][i]); };
const dbez = (c, u) => { const m = 1 - u; return [0, 1].map(i => 3 * m * m * (c[1][i] - c[0][i]) + 6 * m * u * (c[2][i] - c[1][i]) + 3 * u * u * (c[3][i] - c[2][i])); };
// the true offset of a centreline cubic, sampled, then one cubic fitted to it (ends and end
// tangents fixed from the true offset, handle lengths by least squares): every join between two
// pieces is exactly as smooth as the offset itself
function offsetFit(c, hwOf, side) {
  const N = 48, pts = [], us = [];
  const at = u => { const d = dbez(c, u), L = Math.hypot(d[0], d[1]) || 1, n = [-d[1] / L, d[0] / L], h = hwOf(n) * side, p = bez(c, u); return [p[0] + n[0] * h, p[1] + n[1] * h]; };
  for (let i = 0; i <= N; i++) { const u = i / N; pts.push(at(u)); }
  // chord-length parameters
  let acc = 0; us.push(0); for (let i = 1; i <= N; i++) { acc += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); us.push(acc); }
  for (let i = 0; i <= N; i++) us[i] /= acc;
  const e = 1e-4, a0 = at(e), a1 = at(1 - e);
  const t0 = K.nrm([a0[0] - pts[0][0], a0[1] - pts[0][1]]), t1 = K.nrm([a1[0] - pts[N][0], a1[1] - pts[N][1]]);
  const P0 = pts[0], P3 = pts[N];
  let best = null;
  for (let it = 0; it < 6; it++) {
    let c11 = 0, c12 = 0, c22 = 0, x1 = 0, x2 = 0;
    for (let i = 0; i <= N; i++) { const u = us[i], m = 1 - u, b1 = 3 * m * m * u, b2 = 3 * m * u * u;
      const A1 = [t0[0] * b1, t0[1] * b1], A2 = [t1[0] * b2, t1[1] * b2];
      const base = [0, 1].map(k => (m * m * m + b1) * P0[k] + (b2 + u * u * u) * P3[k]);
      const r = [pts[i][0] - base[0], pts[i][1] - base[1]];
      c11 += A1[0] * A1[0] + A1[1] * A1[1]; c12 += A1[0] * A2[0] + A1[1] * A2[1]; c22 += A2[0] * A2[0] + A2[1] * A2[1];
      x1 += A1[0] * r[0] + A1[1] * r[1]; x2 += A2[0] * r[0] + A2[1] * r[1]; }
    const det = c11 * c22 - c12 * c12, ch = Math.hypot(P3[0] - P0[0], P3[1] - P0[1]);
    let al = det ? (x1 * c22 - x2 * c12) / det : ch / 3, be = det ? (c11 * x2 - c12 * x1) / det : ch / 3;
    if (!(al > ch * 0.05) || !(be > ch * 0.05)) { al = be = ch / 3; }
    best = [P0, [P0[0] + t0[0] * al, P0[1] + t0[1] * al], [P3[0] + t1[0] * be, P3[1] + t1[1] * be], P3];
    // reparameterise (one Newton step per sample)
    for (let i = 1; i < N; i++) { const u = us[i], q = bez(best, u), d1 = dbez(best, u), r = [q[0] - pts[i][0], q[1] - pts[i][1]];
      const den = d1[0] * d1[0] + d1[1] * d1[1]; if (den) us[i] = Math.min(1, Math.max(0, u - (r[0] * d1[0] + r[1] * d1[1]) / den)); }
  }
  let err = 0; for (let i = 0; i <= N; i++) { const q = bez(best, us[i]); err = Math.max(err, Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])); }
  offsetFit.err = Math.max(offsetFit.err || 0, err);
  return best;
}
function amp(s, v) {
  const t = th(s), w = aw(s), hw = n => (t + (w - t) * easeN(n[0])) / 2;
  // a centreline curve is halved only where either side's fit, at either weight, misses by > 0.8
  const C = [];
  cubics(centre(s, v)).forEach((c, i) => { if (SPLIT.has(i)) C.push(...split(c)); else C.push(c); });
  const Lc = C.map(c => offsetFit(c, hw, 1)), Rc = C.map(c => offsetFit(c, hw, -1));
  const seg = c => `C${f2(c[1][0])} ${f2(c[1][1])} ${f2(c[2][0])} ${f2(c[2][1])} ${f2(c[3][0])} ${f2(c[3][1])}`;
  const line = (a, b) => `C${f2(a[0] + (b[0] - a[0]) / 3)} ${f2(a[1] + (b[1] - a[1]) / 3)} ${f2(a[0] + 2 * (b[0] - a[0]) / 3)} ${f2(a[1] + 2 * (b[1] - a[1]) / 3)} ${f2(b[0])} ${f2(b[1])}`;
  // the ends: cut across, each corner rounded (radius TERM of the stroke's width there), the way
  // the family's fluid ends are; the same commands at every weight
  const trimEnd = (c, r) => {   // keep [0, u] of c, u where the arc length from the end is r
    let L = 0, prev = bez(c, 1), u = 1;
    for (let i = 199; i >= 0; i--) { const uu = i / 200, q = bez(c, uu); L += Math.hypot(q[0] - prev[0], q[1] - prev[1]); prev = q; if (L >= r) { u = uu; break; } }
    const A = lerp(c[0], c[1], u), B = lerp(c[1], c[2], u), Cc = lerp(c[2], c[3], u), D = lerp(A, B, u), Ee = lerp(B, Cc, u), M = lerp(D, Ee, u);
    return [c[0], A, D, M]; };
  const rev = c => [c[3], c[2], c[1], c[0]];
  const tan = c => nrm([c[3][0] - c[2][0], c[3][1] - c[2][1]]);
  const corner = (p, tIn, q, tOut) => { const k = 0.55 * Math.hypot(q[0] - p[0], q[1] - p[1]) / Math.SQRT2 * 1.2;
    return `C${f2(p[0] + tIn[0] * k)} ${f2(p[1] + tIn[1] * k)} ${f2(q[0] - tOut[0] * k)} ${f2(q[1] - tOut[1] * k)} ${f2(q[0])} ${f2(q[1])}`; };
  const L = Lc.slice(), R = Rc.slice(), n = L.length;
  const wA = Math.hypot(L[n - 1][3][0] - R[n - 1][3][0], L[n - 1][3][1] - R[n - 1][3][1]), rA = TERM * wA * 0.96;
  const wF = Math.hypot(L[0][0][0] - R[0][0][0], L[0][0][1] - R[0][0][1]), rF = TERM * wF * 0.96;
  L[n - 1] = trimEnd(L[n - 1], rA); R[n - 1] = trimEnd(R[n - 1], rA);
  L[0] = rev(trimEnd(rev(L[0]), rF)); R[0] = rev(trimEnd(rev(R[0]), rF));
  // the cut lines, shortened by the radius at both corners
  const cutA = nrm([Rc[n - 1][3][0] - Lc[n - 1][3][0], Rc[n - 1][3][1] - Lc[n - 1][3][1]]);
  const cutF = nrm([Lc[0][0][0] - Rc[0][0][0], Lc[0][0][1] - Rc[0][0][1]]);
  const a1 = [Lc[n - 1][3][0] + cutA[0] * rA, Lc[n - 1][3][1] + cutA[1] * rA], a2 = [Rc[n - 1][3][0] - cutA[0] * rA, Rc[n - 1][3][1] - cutA[1] * rA];
  const f1 = [Rc[0][0][0] + cutF[0] * rF, Rc[0][0][1] + cutF[1] * rF], f0 = [Lc[0][0][0] - cutF[0] * rF, Lc[0][0][1] - cutF[1] * rF];
  let d = `M${f2(f0[0])} ${f2(f0[1])}`;
  d += corner(f0, cutF, L[0][0], nrm([L[0][1][0] - L[0][0][0], L[0][1][1] - L[0][0][1]]));
  d += L.map(seg).join('');
  d += corner(L[n - 1][3], tan(L[n - 1]), a1, cutA) + line(a1, a2) + corner(a2, cutA, R[n - 1][3], [-tan(R[n - 1])[0], -tan(R[n - 1])[1]]);
  d += R.slice().reverse().map(c => seg(rev(c))).join('');
  const r0 = rev(R[0]), tR = nrm([r0[3][0] - r0[2][0], r0[3][1] - r0[2][1]]);
  d += corner(R[0][0], tR, f1, cutF) + line(f1, f0) + 'Z';
  return d;
}
let SPLIT = new Set();
function plan(v) {   // find which curves need halving, judged at both weights
  const need = new Set();
  [106, 53].forEach(s => { const t = th(s), w = aw(s), hw = n => (t + (w - t) * easeN(n[0])) / 2;
    cubics(centre(s, v)).forEach((c, i) => { [1, -1].forEach(sd => { offsetFit.err = 0; offsetFit(c, hw, sd); if (offsetFit.err > 0.8) need.add(i); }); }); });
  SPLIT = need; offsetFit.err = 0;
}
const build = v => { plan(v); return build0(v); };
const build0 = v => { const b = amp(106, v), l = amp(53, v); return { black: b, light: l, points: (b.match(/C/g) || []).length }; };
const out = { a: build({}) };
console.log('a', out.a.points, 'worst fit', offsetFit.err.toFixed(2));
fs.writeFileSync('/tmp/amp.json', JSON.stringify(out));
let svg = '';
[out.a.black, out.a.light].forEach((d, i) => { svg += `<g transform="translate(${30 + i * 460},560) scale(0.7,-0.7)"><path d="${d}" fill-rule="nonzero"/></g>`; });
fs.writeFileSync('/tmp/amp.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="940" height="600"><rect width="100%" height="100%" fill="#fff"/>${svg}</svg>`);
