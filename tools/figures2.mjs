// S and the figures 0–9, constructed like the letters (8 December 2026, second attempt: the
// first, pen strokes with round ends, read as handwriting).
//
// The figures use the letters' own vocabulary:
//  - bowls are rounded boxes, as in the o, b, d, p: full rounds outside, round-cornered counters;
//  - a bowl opens with the c's terminal: cut on the family's 0.34 slant, corners 0.26 s;
//  - bars are flat, at the horizontal weight (0.72 s × contrast), ends rounded on 0.30 of it;
//  - stems are a full stem wide; feet and tops take the capitals' corners;
//  - where two parts meet, a designed join: 0.22 s inside a junction, two equal rounds at a waist;
//  - outside edges fixed at every weight, the ink grows inward; one point structure per figure.
// Each figure is one outline (plus its counters), drawn as a polygon with a true round at every
// vertex, so nothing is unioned and nothing is left to chance.
//
//   node tools/figures2.mjs [chars]     writes /tmp/figures2.json and the proof /tmp/figures2.svg
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const E = require('../aqua/engine.js');
const K = E.KIT;
const { nrm, isect } = K;
// Two styles share one construction: 'built' (the base structure) and 'fluid' (FLUID=1): the same
// outlines with the water in them: every round larger, and every round soft, its handles drawn
// out so the curvature eases in and out (close to G2) instead of starting and stopping at once.
const FLUID = !!process.env.FLUID;
const ST = FLUID ? { term: 0.50, termSoft: 0, join: 0.75, foot: 0.45, cap: 0.40, bar: 0.50, counter: 0.48, out: 1.0, soft: 0.40, waist: 46 }
                 : { term: 0.26, termSoft: 0, join: 0.22, foot: 0.30, cap: 0.20, bar: 0.30, counter: 0.40, out: 1.0, soft: 0, waist: 26 };
const F = { W: 380, top: 715, ov: 7, SL: FLUID ? 0 : 0.34 };   // fluid: the opening ends square to the wall, rounded right through (a drop's end)
// a polygon with a round at every vertex; 'soft' lengthens each round's reach and its handles
function poly(V, r) {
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

const th = s => 0.72 * s * K.contrastK(s);
const R = s => ({
  term: [ST.term * s, ST.termSoft],      // a terminal's corners: in the fluid style, a round end
  join: ST.join * s,                     // inside a junction
  foot: ST.foot * s, cap: ST.cap * s,    // a stem's foot, a top corner
  bar: ST.bar * th(s),                   // a bar's ends
});
// a bowl's outside round and a counter's round, from their boxes
const outR = (w, h) => Math.min(0.5 * w, 0.46 * h);
const inR = (w, h) => Math.min(ST.counter * w, 0.46 * h);
// the waist of the 3 and the 8, on the right side: the lower bowl's wall bends in to a pinch at
// the middle and out again to the upper bowl's wall; three vertices, each with a large round
const WAIST = { d: 22 };
function waist(s, W, d, yM, y0, y1) {
  const pd = 0.20 * s + 16;                       // how far the pinch goes in from the upper wall
  return { lo: [W, yM - 0.30 * (yM - y0)], pinch: [W - d - pd, yM], up: [W - d, yM + 0.30 * (y1 - yM)],
           r: 260, rp: 420 };   // obtuse turns need big rounds to spread: these are capped by the sides   // rounds set mostly in units, so the waist flows at Light too
}
const box = (x0, y0, x1, y1, r) => poly([[x0, y1], [x1, y1], [x1, y0], [x0, y0]], [r, r, r, r]);   // a counter (runs the other way)

const G = {
  // 0: the o's construction, tall
  '0': s => { const { W, top, ov } = F, t = th(s), y0 = -ov, y1 = top + ov, ro = outR(W, y1 - y0);
    return poly([[0, y0], [W, y0], [W, y1], [0, y1]], [ro, ro, ro, ro]) + box(s, y0 + t, W - s, y1 - t, inR(W - 2 * s, y1 - y0 - 2 * t)); },

  // 1: a stem with a foot, and a flag falling to the left from its top, cut flat
  '1': s => { const r = R(s), t = th(s), x0 = 190, fw = 150, fd = 150;
    return poly([[x0, 0], [x0 + s, 0], [x0 + s, F.top], [x0 - 0.10 * s, F.top], [x0 - fw, F.top - fd], [x0 - fw, F.top - fd - 1.15 * t], [x0, F.top - fd + 0.2 * s]],
                [r.foot, r.foot, r.cap, r.join, r.bar, r.bar, r.join]); },

  // 2: one sweep. The bowl's right wall rolls over into the diagonal on a long soft curve (no
  // corner anywhere on that side), the diagonal lands on the base with a liquid fillet, the bowl
  // opens at the upper left with a round end. Inside, the counter's lower right turns into the
  // diagonal's upper edge on the same long curve, so the stroke keeps its width through the turn.
  '2': (s, o = {}) => { const r = R(s), t = th(s), { W, top, ov, SL } = F, y1 = top + ov, tb = 1.04 * t;
    const yP = (o.turn || 0.50) * top;                                       // where the right wall turns into the diagonal
    const ro = o.round ? W / 2 : outR(W, (y1 - yP) * 1.6), yTo = y1 - (o.open || 0.40) * (y1 - yP), yTi = o.angled ? yTo + o.angled * s : yTo - SL * s;   // angled: the opening cut rises toward the inside, facing down and out
    const xF = 0;                                                // the diagonal's inner edge lands on the base's left end, so the corner is clean
    const dl = nrm([xF - (W - s), tb - yP]);                     // the diagonal, falling to the left
    const w = 0.98 * s;                                           // its width, across horizontally
    const L0 = [W - s, yP], Lb = isect(L0, dl, [0, tb], [1, 0]);
    const R0 = isect([L0[0] + w, L0[1]], dl, [W, 0], [0, 1]), Rb = isect([L0[0] + w, L0[1]], dl, [0, tb], [1, 0]);
    const ci = o.round ? (W - 2 * s) / 2 : inR(W - 2 * s, y1 - t - yP);
    const sweep = [W * 0.9, 0.55], land = [W * 0.6, 0.6];        // the long soft turns
    return poly([[0, 0], [W, 0], [W, tb], Rb, R0, [W, y1], [0, y1], [0, yTo], [s, yTi], [s, y1 - t], [W - s, y1 - t], L0, Lb],
                [r.bar, r.bar, r.bar, land, sweep, o.round ? [ro, 0] : ro, o.round ? [ro, 0, 0.9] : ro, r.term, r.term, o.round ? [ci, 0, 0.9] : ci, o.round ? [ci, 0] : ci, sweep, [0.35 * s, 0.2]]); },

  // 3: the 8's right side (two bowls, the upper narrower, meeting at a waist that pinches in
  // and out again) with the left opened twice: round-ended openings above and below, and the
  // middle bar running left into a short tongue
  '3': s => { const r = R(s), t = th(s), { W, top, ov, SL } = F, y0 = -ov, y1 = top + ov, yM = 0.53 * top, d = WAIST.d, xN = 0.30 * W;
    const ru = outR(W - d, y1 - yM), rl = outR(W, yM - y0), yUo = yM + 0.40 * (y1 - yM), yLo = y0 + 0.42 * (yM - y0);
    const ciU = inR(W - d - 2 * s, y1 - t - yM - t / 2), ciL = inR(W - 2 * s, yM - t / 2 - y0 - t);
    const w = waist(s, W, d, yM, y0, y1);
    return poly([[0, yLo], [0, y0], [W, y0], w.lo, w.pinch, w.up, [W - d, y1], [0, y1], [0, yUo],
                 [s, yUo - SL * s], [s, y1 - t], [W - d - s, y1 - t], [W - d - s, yM + t / 2], [xN, yM + t / 2], [xN, yM - t / 2],
                 [W - s, yM - t / 2], [W - s, y0 + t], [s, y0 + t], [s, yLo - SL * s]],
                [r.term, rl, rl, w.r, w.rp, w.r, ru, ru, r.term, r.term, ciU, ciU, ciU, r.bar, r.bar, ciL, ciL, ciL, r.term]); },

  // 4: an upright stem, a flat bar through it, and a diagonal from the stem's top down to the
  // bar's left end: one outline with a triangular counter
  '4': s => { const r = R(s), t = th(s), W = F.W, xs = 0.62 * W, yb = 0.24 * F.top, dW = 0.95 * s;
    const dO = nrm([xs, F.top - (yb + t)]), dN = [-dO[0], -dO[1]];
    const yStar = yb + t + ((xs - dW) / xs) * (F.top - yb - t);
    return poly([[xs + s, F.top], [xs + s, yb + t], [W, yb + t], [W, yb], [xs + s, yb], [xs + s, 0], [xs, 0], [xs, yb], [0, yb], [0, yb + t], [xs, F.top]],
                [r.cap, r.join, r.bar, r.bar, r.join, r.foot, r.foot, r.join, r.bar, r.join, r.cap * 1.6])
         + poly([[xs, yStar], [xs, yb + t], [dW, yb + t]], [r.join, r.join, r.join]); },

  // 5: a flat top bar, a stem down the left standing on the lower bowl, the bowl opened at the
  // lower left with the c's cut
  '5': s => { const r = R(s), t = th(s), { W, top, ov, SL } = F, y0 = -ov, yB = 0.56 * top, rl = outR(W, yB - y0), yLo = y0 + 0.40 * (yB - y0);
    const ci = inR(W - 2 * s, yB - t - y0 - t);
    return poly([[0, yLo], [0, y0], [W, y0], [W, yB], [s, yB], [s, top - t], [W - 8, top - t], [W - 8, top], [0, top], [0, yB - t],
                 [s, yB - t], [W - s, yB - t], [W - s, y0 + t], [s, y0 + t], [s, yLo - SL * s]],
                [r.term, rl, rl, rl, r.join, r.join, r.bar, r.bar, r.cap, r.foot, ci * 0.5, ci, ci, ci, r.term]); },

  // 6: the lower bowl closed; its left side rises into a hook over the top that ends at the
  // upper right with the c's cut
  '6': s => { const r = R(s), t = th(s), { W, top, ov, SL } = F, y0 = -ov, y1 = top + ov, yB = 0.58 * top, rl = outR(W, yB - y0), rh = outR(W, y1 - yB) * 0.9;
    const yHo = y1 - (FLUID ? 0.56 : 0.30) * (y1 - yB), ci = inR(W - 2 * s, yB - t - y0 - t), ch = inR(W - 2 * s, (y1 - t) - yB);
    return poly([[0, y0], [W, y0], [W, yB], [s, yB], [s, y1 - t], [W - s, y1 - t], [W - s, yHo - SL * s], [W, yHo], [W, y1], [0, y1]],
                [rl, rl, rl, r.join, ch, ch, r.term, r.term, rh, rh])
         + box(s, y0 + t, W - s, yB - t, ci); },

  // 7: a flat top bar and a straight diagonal falling from its right end to the baseline
  '7': s => { const r = R(s), t = th(s), W = F.W, xb = 0.26 * W, wd = 1.0 * s;
    const dD = nrm([xb + wd - W, -F.top]), dU = [-dD[0], -dD[1]], lTop = isect([xb, 0], dU, [0, F.top - t], [1, 0]);
    return poly([[0, F.top], [W, F.top], [xb + wd, 0], [xb, 0], lTop, [0, F.top - t]],
                [r.bar, r.cap, r.foot, r.foot, r.join, r.bar]); },

  // 8: two rounded-box bowls, the upper one narrower; on each side the outline runs up the
  // lower bowl, pinches in at the waist and swells out into the upper bowl, one continuous curve
  '8': s => { const t = th(s), { W, top, ov } = F, y0 = -ov, y1 = top + ov, yM = 0.53 * top, d = WAIST.d;
    const rl = outR(W, yM - y0), ru = outR(W - 2 * d, y1 - yM);
    const ciU = inR(W - 2 * d - 2 * s, y1 - t - yM - t / 2), ciL = inR(W - 2 * s, yM - t / 2 - y0 - t);
    const w = waist(s, W, d, yM, y0, y1), m = p => [W - p[0], p[1]];
    return poly([[0, y0], [W, y0], w.lo, w.pinch, w.up, [W - d, y1], [d, y1], m(w.up), m(w.pinch), m(w.lo)],
                [rl, rl, w.r, w.rp, w.r, ru, ru, w.r, w.rp, w.r])
         + box(d + s, yM + t / 2, W - d - s, y1 - t, ciU) + box(s, y0 + t, W - s, yM - t / 2, ciL); },

  // S: two rounded-box bowls in one stroke: the upper opened at the lower right, the lower at the
  // upper left, both with the c's cut, the spine a flat bar between them
  'S': (s, o = {}) => { const r = R(s), t = th(s) * 1.04, { ov, SL } = F, W = 440, top = 715, y0 = -ov, y1 = top + ov, yM = 0.52 * top;
    const H = !!o.hook;                                                    // the 2's round hook on both bowls
    const ru = H ? W / 2 : outR(W, y1 - yM), rl = H ? W / 2 : outR(W, yM - y0);
    const yUo = H ? y1 - (o.open || 0.70) * (y1 - yM) : yM + 0.36 * (y1 - yM), yLo = H ? y0 + (o.open || 0.70) * (yM - y0) : y0 + 0.62 * (yM - y0);
    const ciU = H ? (W - 2 * s) / 2 : inR(W - 2 * s, y1 - t - yM - t / 2), ciL = H ? (W - 2 * s) / 2 : inR(W - 2 * s, yM - t / 2 - y0 - t);
    const rs = Math.min(outR(W, y1 - yM), outR(W, yM - y0)) * 0.85;
    // a hook's rounds are whole: no softening, and the round beside the opening may take most of its side
    const hk = (v, side) => H ? [v, 0, side ? 0.9 : 0.48] : v;
    return poly([[W, yUo], [W, y1], [0, y1], [0, yM - t / 2], [W - s, yM - t / 2], [W - s, y0 + t], [s, y0 + t], [s, yLo + SL * s],
                 [0, yLo], [0, y0], [W, y0], [W, yM + t / 2], [s, yM + t / 2], [s, y1 - t], [W - s, y1 - t], [W - s, yUo - SL * s]],
                [r.term, hk(ru, 1), hk(ru), rs, ciL, hk(ciL), hk(ciL, 1), r.term, r.term, hk(rl, 1), hk(rl), rs, ciU, hk(ciU), hk(ciU, 1), r.term]); },
};
// 2, second option: the top a true half round (outside and counter), shorter, turning into the
// diagonal right under it; the opening lower on the left, at the bowl's middle
G['2b'] = s => G['2'](s, { turn: 0.56, round: true, open: 0.72 });
// third option: the same round top, the opening a little lower and cut on a gentle slant
G['2c'] = s => G['2'](s, { turn: 0.52, round: true, open: 0.80, angled: 0.40 });
// e: the round hook family at the x-height. Whole rounds top and bottom (the o's width), a flat
// bar across, the lower stroke rolling round the bottom and ending round just past the curve,
// as the 2 and the S end. The eye is round on top and meets the bar on small rounds.
G['e'] = (s, o = {}) => { const r = R(s), t = th(s), W = 379, xh = 521, ov = 7, y0 = -ov, y1 = xh + ov;
  const yBar = (o.bar || 0.54) * xh, yB = yBar - t / 2, yT = yBar + t / 2;
  const ro = W / 2, rbr = (o.tail || 0.80) * W / 2, ci = (W - 2 * s) / 2;
  const yLo = o.open ? y0 + o.open * (yB - y0) : y0 + rbr / 0.9 + 4;             // the opening: just past the bottom-right round
  const whole = (v, side) => [v, 0, side ? 0.9 : 0.48];
  return poly([[W, yLo], [W, y0], [0, y0], [0, y1], [W, y1], [W, yB], [s, yB], [s, y0 + t], [W - s, y0 + t], [W - s, yLo]],
              [r.term, whole(rbr, 1), whole(ro), whole(ro, 1), whole(ro, 1), r.bar, [r.join, 0.4], whole(ci, 1), [ci * 0.8, 0, 0.55], r.term])
       + poly([[s, yT], [W - s, yT], [W - s, y1 - t], [s, y1 - t]], [[0.35 * s, 0.3], [0.35 * s, 0.3], [ci, 0, 0.62], [ci, 0, 0.62]]); };   // the eye: round on top, small rounds on the bar
// S with the 2's round hook on both bowls
G['Sb'] = s => G['S'](s, { hook: true });
// 9: the 6 turned half round
G['9'] = s => K.flipPath(G['6'](s), F.W, F.top);

const want = process.argv[2] ? process.argv[2].split(',') : Object.keys(G);
const out = {};
for (const ch of want) {
  const black = K.windNonzero(G[ch](106)), light = K.windNonzero(G[ch](53));
  const same = E.sameSkeleton(black, light).ok;
  console.log(ch, (black.match(/C/g) || []).length, 'points', same ? 'same structure' : 'MISMATCH');
  out[ch] = { black, light };
}
const prev = (() => { try { return JSON.parse(fs.readFileSync((FLUID ? '/tmp/figures3.json' : '/tmp/figures2.json'), 'utf8')); } catch { return {}; } })();
fs.writeFileSync((FLUID ? '/tmp/figures3.json' : '/tmp/figures2.json'), JSON.stringify(Object.assign(prev, out)));
const all = Object.assign(prev, out), keys = Object.keys(G).filter(k => all[k]), sc = 0.3; let svg = '';
[106, 53].forEach((s, row) => { let x = 20;
  for (const ch of keys) { svg += `<g transform="translate(${x},${40 + row * 290 + 230}) scale(${sc},-${sc})"><path d="${s === 106 ? all[ch].black : all[ch].light}"/></g>`; x += ch === 'S' ? 170 : 150; } });
fs.writeFileSync((FLUID ? '/tmp/figures3.svg' : '/tmp/figures2.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="${keys.length * 152 + 60}" height="620"><rect width="100%" height="100%" fill="#fff"/>${svg}</svg>`);
