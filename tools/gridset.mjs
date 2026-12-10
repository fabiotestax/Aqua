// Key glyphs on the construction grid, against today's drawings.
// Every glyph is rings of circles; the outline is straight tangents and true arcs, nothing else.
// Straight glyphs are written as polygons of edge lines with a radius per corner: each corner's
// circle sits tangent to both edges (inside the turn), so the lines stay exactly where they are
// drawn and only the corners round. Curved glyphs place their circles directly.
// The radii come from one set, in stems:  XS 0.08 (the exception: valleys, notches)
//   S 0.22 · M 0.30 · L 0.60 · XL 1.20 · and the big rounds of bowls by their own size.
import fs from 'fs';
import { createRequire } from 'module';
import { belt } from './grid.mjs';
const E = createRequire(import.meta.url)('../aqua/engine.js');
const K = E.KIT;
const CAP = 715, OV = 7, XH = 521;

// ── lines ──
const nrm = v => { const l = Math.hypot(v[0], v[1]); return [v[0] / l, v[1] / l]; };
const Ln = (p, q) => ({ p, u: nrm([q[0] - p[0], q[1] - p[1]]) });
const Hz = y => ({ p: [0, y], u: [1, 0] });
const off = (l, d) => ({ p: [l.p[0] - l.u[1] * d, l.p[1] + l.u[0] * d], u: l.u });   // + = to the line's left
const X = (a, b) => { const den = a.u[0] * b.u[1] - a.u[1] * b.u[0]; const t = ((b.p[0] - a.p[0]) * b.u[1] - (b.p[1] - a.p[1]) * b.u[0]) / den; return [a.p[0] + a.u[0] * t, a.p[1] + a.u[1] * t]; };
const xAt = (l, y) => l.p[0] + l.u[0] * (y - l.p[1]) / l.u[1];

// a polygon (ink on the left: outer rings counter-clockwise, holes clockwise) with a radius per corner
function poly(V, R) {
  const n = V.length;
  const ring = V.map((v, i) => {
    const a = V[(i + n - 1) % n], b = V[(i + 1) % n], e1 = Ln(a, v), e2 = Ln(v, b);
    const turn = e1.u[0] * e2.u[1] - e1.u[1] * e2.u[0], r = R[i];
    const sgn = turn > 0 ? 1 : -1, c = X(off(e1, sgn * r), off(e2, sgn * r));
    return { x: c[0], y: c[1], r, cut: turn < 0 };
  });
  return belt(ring);
}
const rot = (c, M) => ({ ...c, x: 2 * M[0] - c.x, y: 2 * M[1] - c.y });

// ── the glyphs; s is the stem ──
const G = {};
const T = s => { const k = K.contrastK(s); return { cs: 1.2 * s, bar: 0.68 * s * k, hk: 0.80 * s * k, dg: 0.98 * s, k,
  XS: 0.08 * s, S: 0.22 * s, M: 0.30 * s, L: 0.60 * s, XL: 1.20 * s }; };

G.H = s => { const t = T(s), W = 480, yb = 372 - t.bar / 2, yt = yb + t.bar, c = t.cs, cr = 0.36 * s;
  return { w: W, d: poly([[0, 0], [c, 0], [c, yb], [W - c, yb], [W - c, 0], [W, 0], [W, CAP], [W - c, CAP], [W - c, yt], [c, yt], [c, CAP], [0, CAP]],
    [t.M, t.M, cr, cr, t.M, t.M, t.M, t.M, cr, cr, t.M, t.M]) }; };

G.A = s => { const t = T(s), W = 520, ra = 0.62 * s, yb = 0.25 * CAP, yt = yb + t.bar, dg = 1.04 * s;
  // the apex is one circle: the two outer edges meet at a point above the cap, rounded so its top sits on the cap
  let Ya = CAP + 40; for (let i = 0; i < 8; i++) { const half = Math.atan2(W / 2, Ya); Ya = CAP - ra + ra / Math.sin(half); }
  const lo1 = Ln([0, 0], [W / 2, Ya]), lo2 = Ln([W, 0], [W / 2, Ya]), li1 = off(lo1, -dg), li2 = off(lo2, dg);
  const outer = poly([[0, 0], X(li1, Hz(0)), X(li1, Hz(yb)), X(li2, Hz(yb)), X(li2, Hz(0)), [W, 0], [W / 2, Ya]],
    [t.M, t.M, 0.36 * s, 0.36 * s, t.M, t.M, ra]);
  const hole = poly([X(li1, Hz(yt)), X(li1, li2), X(li2, Hz(yt))], [t.S, t.XS, t.S]);
  return { w: W, d: outer + hole }; };

G.W = s => { const t = T(s), W = 750, tl = 0.92 * s, v1 = 0.27 * W, v2 = 0.73 * W, xm = W / 2, c1 = 0.065 * W;
  const L1 = Ln([c1, CAP], [v1, 0]), L2 = Ln([v1, 0], [xm, CAP]), L3 = Ln([xm, CAP], [v2, 0]), L4 = Ln([v2, 0], [W - c1, CAP]);
  const side = (l, west) => { const a = off(l, tl / 2), b = off(l, -tl / 2); return (xAt(a, 300) < xAt(b, 300)) === !!west ? a : b; };
  const w1 = side(L1, 1), e1 = side(L1, 0), w2 = side(L2, 1), e2 = side(L2, 0), w3 = side(L3, 1), e3 = side(L3, 0), w4 = side(L4, 1), e4 = side(L4, 0);
  const V = [X(w1, Hz(CAP)), X(w1, Hz(0)), X(e2, Hz(0)), X(e2, w3), X(w3, Hz(0)), X(e4, Hz(0)), X(e4, Hz(CAP)), X(w4, Hz(CAP)), X(w4, e3), X(e3, Hz(CAP)), X(w2, Hz(CAP)), X(w2, e1), X(e1, Hz(CAP))];
  if (process.env.DBG) console.log(V.map(p => p.map(Math.round)));
  return { w: W, d: poly(V, [t.M, t.M, t.M, 0.30 * s, t.M, t.M, t.M, t.M, t.XS * 1.5, t.M, t.M, t.XS * 1.5, t.M]) }; };

G['7'] = s => { const t = T(s), W = 370, h = t.hk, dg = 1.0 * s;
  const Dr = Ln([0.40 * W + dg * 0.6, 0], [W, CAP]), Dl = off(Dr, dg);
  return { w: W, d: poly([[0, CAP - h], X(Dl, Hz(CAP - h)), X(Dl, Hz(0)), X(Dr, Hz(0)), X(Dr, Hz(CAP)), [0, CAP]],
    [t.M, 0.45 * s, t.M, t.M, t.L, t.M]) }; };

// the S: the lower half placed, the upper half the same turned about the middle
G.S = s => { const t = T(s), W = 440, top = CAP + OV, bot = -OV, h = t.hk, v = 1.12 * s, M = [W / 2, (top + bot) / 2];
  const rt = 0.46 * h, xt = 0.16 * W, spine = 0.96 * s;           // the spine's thickness across, like a diagonal
  const R1 = 0.46 * W, R2 = 0.40 * W, rl = 0.31 * W - 0.30 * s;
  const B1 = { x: W - R1, y: bot + R1, r: R1 }, Cl = { x: W - v - rl, y: bot + h + rl, r: rl, cut: true };
  const T3 = { x: xt + rt, y: bot + rt, r: rt }, T4 = { x: xt + rt, y: bot + h - rt, r: rt };
  // the shoulder B2 rides up or down until the spine is as thick as asked (twice M's distance to its top edge)
  const thick = y => { const B2 = { x: W - R2, y, r: R2 }, Cu = rot(Cl, M);
    const ra = R2, rb = -Cu.r, dx = Cu.x - B2.x, dy = Cu.y - B2.y, L = Math.hypot(dx, dy), th = Math.atan2(dy, dx) - Math.asin(Math.max(-1, Math.min(1, (rb - ra) / L)));
    const n = [Math.sin(th), -Math.cos(th)], p = [B2.x + ra * n[0], B2.y + ra * n[1]];
    return 2 * Math.abs((M[0] - p[0]) * n[0] + (M[1] - p[1]) * n[1]); };
  let lo = bot + R1, hi = M[1] + 0.5 * R2;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (thick(mid) > spine) hi = mid; else lo = mid; }
  const B2 = { x: W - R2, y: (lo + hi) / 2, r: R2 };
  return { w: W, d: belt([T3, B1, B2, rot(Cl, M), rot(T4, M), rot(T3, M), rot(B1, M), rot(B2, M), Cl, T4]) }; };

// @: a closed ring and an a inside it whose stem stands on the ring; the space between is one
// hole, and every place it turns is a circle: fillets where the stem meets the ring and the bowl
const circlePath = (x, y, r, cw) => { const k = 0.5523 * r, f = v => Math.round(v * 100) / 100; return cw
  ? `M${f(x)} ${f(y + r)}C${f(x + k)} ${f(y + r)} ${f(x + r)} ${f(y + k)} ${f(x + r)} ${f(y)}C${f(x + r)} ${f(y - k)} ${f(x + k)} ${f(y - r)} ${f(x)} ${f(y - r)}C${f(x - k)} ${f(y - r)} ${f(x - r)} ${f(y - k)} ${f(x - r)} ${f(y)}C${f(x - r)} ${f(y + k)} ${f(x - k)} ${f(y + r)} ${f(x)} ${f(y + r)}Z`
  : `M${f(x)} ${f(y + r)}C${f(x - k)} ${f(y + r)} ${f(x - r)} ${f(y + k)} ${f(x - r)} ${f(y)}C${f(x - r)} ${f(y - k)} ${f(x - k)} ${f(y - r)} ${f(x)} ${f(y - r)}C${f(x + k)} ${f(y - r)} ${f(x + r)} ${f(y - k)} ${f(x + r)} ${f(y)}C${f(x + r)} ${f(y + k)} ${f(x + k)} ${f(y + r)} ${f(x)} ${f(y + r)}Z`; };
G['@'] = s => { const t = T(s), W = 704, O = [352, 262], Ro = 352, tr = 0.64 * s * t.k + 0.10 * s, Ri = Ro - tr;
  // a closed ring, and an a inside it whose stem ends in a curved tail, a serif that sweeps out
  // and runs into the ring like a Q's tail. The space round the a is one hole; every turn of it
  // is a circle: where the tail meets the ring the fillets touch the ring's own inside.
  const pol = (r, a) => ({ x: O[0] + r * Math.cos(a), y: O[1] + r * Math.sin(a) });
  const stem = 1.0 * s, sr = O[0] + 0.375 * Ri, sx = sr - stem, aTop = O[1] + 0.64 * Ri, aBase = O[1] - 0.56 * Ri, h = 0.74 * s * t.k;
  const rfi = 0.30 * s, th1 = -0.50, th2 = th1 - (1.05 * s + 2 * rfi) / Ri;   // where the tail's two sides meet the ring
  const rc = 1.15 * s, fr = Math.min(0.9 * s, 66);
  const Rsh = 1.15 * s, xt = sx - 1.3 * s - 30, rtt = 0.40 * h, rca = 0.28 * s;
  const hole = belt([
    { x: O[0], y: O[1], r: Ri, cut: true },                                       // the ring's inside
    { ...pol(Ri - rfi, th1), r: rfi, cut: true },                                  // the tail's top runs into the ring
    { x: sr + rc, y: aBase + 0.25 * s + rc, r: rc, cut: true },                    // the curl: the tail leaving the stem
    { x: sr - Rsh, y: aTop - Rsh, r: Rsh },                                        // the a's shoulder
    { x: xt + rtt, y: aTop - rtt - 0.06 * s, r: rtt }, { x: xt + rtt, y: aTop - h + rtt - 0.10 * s, r: rtt },   // its top terminal
    { x: sx - rca, y: aTop - h - rca, r: rca, cut: true },                         // under the arch, into the stem
    { x: sx + fr, y: aBase + fr - 0.30 * s, r: fr },                               // the stem's foot, rounding into the tail
    { ...pol(Ri - rfi, th2), r: rfi, cut: true },                                  // the tail's underside runs into the ring
  ]);
  // the a's bowl: a rounded box tucked into the stem, its counter clear of it
  const bl = O[0] - 0.62 * Ri, bt = O[1] + 0.12 * Ri, wall = 0.80 * s, hb = 0.62 * s * t.k, ht = 0.52 * s * t.k;
  const bowl = poly([[bl, aBase], [sr - 6, aBase], [sr - 6, bt], [bl, bt]], [0.46 * (bt - aBase), 4, 4, 0.40 * (bt - aBase)]);
  const ci = [bl + wall, aBase + hb, sx - 0.10 * s, bt - ht];
  const cr = Math.min(0.48 * (ci[3] - ci[1]), 0.48 * (ci[2] - ci[0]));
  const counter = poly([[ci[0], ci[1]], [ci[0], ci[3]], [ci[2], ci[3]], [ci[2], ci[1]]], [cr, cr, 0.6 * cr, 0.6 * cr]);
  return { w: W, d: circlePath(O[0], O[1], Ro, false) + hole + bowl + counter, nonzero: true }; };
// a circle of radius r touching circles A and B from outside, on the side away from the ink (left)
const touching = (A, B, r) => { const a = A.r + r, b = B.r + r, dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy);
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)), ux = dx / d, uy = dy / d;
  const p1 = { x: A.x + ux * x - uy * h, y: A.y + uy * x + ux * h }, p2 = { x: A.x + ux * x + uy * h, y: A.y + uy * x - ux * h };
  return p1.x < p2.x ? p1 : p2; };
const xy = p => ({ x: p[0], y: p[1] });

// g: Aqua's double-storey g. Its charm is the waist: where the upper bowl lets go of the neck on
// the left there is a valley on the smallest circle, then the neck swells out before the loop.
G.g = s => { const t = T(s), k = t.k, side = 0.92 * s, top = XH + OV - 10, D = -164, Wd = 405;
  const R = 170, U = { x: 199, y: top - R, r: R };                      // the upper bowl: one round
  const ru = R - side, dv = Math.max(0, side - 0.80 * s * k);           // its counter: two rounds, thinner top and bottom
  const cu = belt([{ x: U.x, y: U.y - dv, r: ru, cut: true }, { x: U.x, y: U.y + dv + 1e-3, r: ru, cut: true }]);
  const hl = 0.60 * s * k, lt = 70 + 0.2 * s, hb = 0.52 * s * k + 0.08 * s;   // the link's thickness and top, the loop's floor
  const rv = Math.max(4, 0.10 * s);                          // the valley: the exception circle
  const rn = Math.min(0.62 * s, 48), rr = Math.min(0.90 * s, 70), rb = 112, rcr = Math.min(0.62 * s, 50);
  const N = { x: 30 + rn, y: lt + 0.30 * s + 14, r: rn };
  const outer = belt([
    U,
    { ...touching(U, N, rv), r: rv, cut: true },                          // the valley where the bowl lets go: touches both
    N,                                                                    // the neck swells out
    { x: rb, y: D + rb, r: rb },                                          // the loop's bottom, left
    { x: Wd - rb, y: D + rb, r: rb },                                     // and right
    { x: Wd - rr, y: lt - rr, r: rr },                                    // the loop's top right
    { x: U.x - 0.40 * R, y: U.y - Math.sqrt((R + rcr + 2) ** 2 - (0.40 * R) ** 2), r: rcr, cut: true },   // the link meets the bowl
  ]);
  const yi = lt - hl, yb = D + hb, xl = 1.0 * s + 8, xr = Wd - 0.95 * s, rq = 0.46 * (yi - yb);
  const cl = poly([[xl, yi], [xr, yi], [xr, yb], [xl, yb]], [rq, rq, rq, rq]);
  return { w: Wd, d: outer + cu + cl, nonzero: true }; };

// %: two small rounded rings on the grid, and a capsule between them
G['%'] = s => { const t = T(s), W = 560, r = 128, tr = 0.80 * s * t.k + 0.08 * s;
  const ring = (x, y) => circlePath(x, y, r, false) + circlePath(x, y, r - tr, true);
  const rc = 0.50 * s, sl = belt([{ x: 455, y: CAP - rc, r: rc }, { x: 105, y: rc, r: rc }]);
  return { w: W, d: ring(r + 12, CAP - r + OV) + ring(W - r - 12, r - OV) + sl, nonzero: true }; };

// ── the plate: today's drawing against the grid's, at Light, Regular and Black ──
export { G, poly, Ln, off, X, Hz, touching };
if (!(process.argv[1] || '').endsWith('gridset.mjs')) { } else {
const CH = (process.argv[2] || 'SHAW7@%').split('');
const today = (c, s) => { const f = E.chooseForms([c])[0], g = E.glyph(f, s); return { d: g.d, w: g.w + g.lsb + g.rsb, x: g.lsb, nz: E.fillRule(f) === 'nonzero' }; };
let svg = '', y = 70; const sc = 0.13, gap = 34;
const rows = [['today', today], ['grid', (c, s) => { const g = G[c](s); return { d: g.d, w: g.w + 60, x: 30, nz: true }; }]];
for (const [lab, fn] of rows) for (const [wl, s] of [['Light', 53], ['Regular', 78], ['Black', 106]]) {
  y += 1000 * sc + 14;
  svg += `<text x="20" y="${y - 40}" font-family="sans-serif" font-size="14" fill="${lab === 'grid' ? '#2a4fa0' : '#999'}">${lab} · ${wl}</text>`;
  let x = 170;
  for (const c of CH) { const g = fn(c, s); svg += `<g transform="translate(${x + g.x * sc},${y}) scale(${sc},${-sc})"><path d="${g.d}" fill="${lab === 'grid' ? '#111' : '#777'}" fill-rule="${g.nz ? 'nonzero' : 'evenodd'}"/></g>`; x += g.w * sc + gap; }
  if (lab === 'today' && wl === 'Black') y += 30;
}
fs.writeFileSync('/tmp/gridset.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="1300" height="${y + 60}"><rect width="100%" height="100%" fill="#fff"/>${svg}</svg>`);
// big construction views at Regular
let big = '', bx = 30;
for (const c of CH) { const g = G[c](78); big += `<g transform="translate(${bx},780) scale(0.9,-0.9)"><path d="${g.d}" fill="#111" fill-rule="nonzero"/></g>`; bx += g.w * 0.9 + 60; }
fs.writeFileSync('/tmp/gridset-big.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${bx}" height="860"><rect width="100%" height="100%" fill="#fff"/>${big}</svg>`);
console.log('ok');
}
