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
const { poly, nrm, isect } = K;

const F = { W: 380, top: 715, ov: 7, SL: 0.34 };
const th = s => 0.72 * s * K.contrastK(s);
const R = s => ({
  term: 0.26 * s,                 // a terminal's corners
  join: 0.22 * s,                 // inside a junction
  foot: 0.30 * s, cap: 0.20 * s,  // a stem's foot, a top corner
  bar: 0.30 * th(s),              // a bar's ends
});
// a bowl's outside round and a counter's round, from their boxes
const outR = (w, h) => Math.min(0.5 * w, 0.46 * h);
const inR = (w, h) => Math.min(0.40 * w, 0.46 * h);
const box = (x0, y0, x1, y1, r) => poly([[x0, y1], [x1, y1], [x1, y0], [x0, y0]], [r, r, r, r]);   // a counter (runs the other way)

const G = {
  // 0: the o's construction, tall
  '0': s => { const { W, top, ov } = F, t = th(s), y0 = -ov, y1 = top + ov, ro = outR(W, y1 - y0);
    return poly([[0, y0], [W, y0], [W, y1], [0, y1]], [ro, ro, ro, ro]) + box(s, y0 + t, W - s, y1 - t, inR(W - 2 * s, y1 - y0 - 2 * t)); },

  // 1: a stem with a foot, and a flag falling to the left from its top, cut flat
  '1': s => { const r = R(s), t = th(s), x0 = 190, fw = 150, fd = 150;
    return poly([[x0, 0], [x0 + s, 0], [x0 + s, F.top], [x0 - 0.10 * s, F.top], [x0 - fw, F.top - fd], [x0 - fw, F.top - fd - 1.15 * t], [x0, F.top - fd + 0.2 * s]],
                [r.foot, r.foot, r.cap, r.join, r.bar, r.bar, r.join]); },

  // 2: the upper bowl opened on the left with the c's cut, its right wall running into a
  // diagonal that lands on a flat base
  '2': s => { const r = R(s), t = th(s), { W, top, ov, SL } = F, y1 = top + ov, yB = 0.42 * top;
    const ro = outR(W, y1 - yB) * 0.95, yTo = top - 0.36 * (top - yB), yTi = yTo - SL * s;
    const dl = nrm([0 - (W - s), t - (yB + 0.20 * s)]);                // the diagonal's left edge, down from the inner right wall
    const L0 = [W - s, yB + 0.20 * s], Lb = isect(L0, dl, [0, t], [1, 0]);
    const w = 1.0 * s, R0 = isect([L0[0] + w, L0[1]], dl, [W, 0], [0, 1]), Rb = isect([L0[0] + w, L0[1]], dl, [0, t], [1, 0]);
    const ci = inR(W - 2 * s, y1 - t - yB);
    return poly([[0, 0], [W, 0], [W, t], Rb, R0, [W, y1], [0, y1], [0, yTo], [s, yTi], [s, y1 - t], [W - s, y1 - t], L0, [Math.max(Lb[0], 0.5), t + 0.5]],
                [r.bar, r.bar, r.bar, r.join, r.join * 2.2, ro, ro, r.term, r.term, ci, ci, r.join, r.join]); },

  // 3: two bowls opened on the left, the lower one wider, sharing a middle bar that ends in a
  // short tongue; both openings cut like the c
  '3': s => { const r = R(s), t = th(s), { W, top, ov, SL } = F, y0 = -ov, y1 = top + ov, yM = 0.53 * top, d = 26, xN = 0.34 * W;
    const ru = outR(W - d, y1 - yM), rl = outR(W, yM - y0), yUo = yM + 0.40 * (y1 - yM), yLo = y0 + 0.42 * (yM - y0);
    const ciU = inR(W - d - 2 * s, y1 - t - yM - t / 2), ciL = inR(W - 2 * s, yM - t / 2 - y0 - t);
    return poly([[0, yLo], [0, y0], [W, y0], [W, yM], [W - d, yM], [W - d, y1], [0, y1], [0, yUo],
                 [s, yUo - SL * s], [s, y1 - t], [W - d - s, y1 - t], [W - d - s, yM + t / 2], [xN, yM + t / 2], [xN, yM - t / 2],
                 [W - s, yM - t / 2], [W - s, y0 + t], [s, y0 + t], [s, yLo - SL * s]],
                [r.term, rl, rl, rl * 0.5, rl * 0.5, ru, ru, r.term, r.term, ciU, ciU, ciU, r.bar, r.bar, ciL, ciL, ciL, r.term]); },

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
    const yHo = y1 - 0.30 * (y1 - yB), ci = inR(W - 2 * s, yB - t - y0 - t), ch = inR(W - 2 * s, (y1 - t) - yB);
    return poly([[0, y0], [W, y0], [W, yB], [s, yB], [s, y1 - t], [W - s, y1 - t], [W - s, yHo - SL * s], [W, yHo], [W, y1], [0, y1]],
                [rl, rl, rl, r.join, ch, ch, r.term, r.term, rh, rh])
         + box(s, y0 + t, W - s, yB - t, ci); },

  // 7: a flat top bar and a straight diagonal falling from its right end to the baseline
  '7': s => { const r = R(s), t = th(s), W = F.W, xb = 0.26 * W, wd = 1.0 * s;
    const dD = nrm([xb + wd - W, -F.top]), dU = [-dD[0], -dD[1]], lTop = isect([xb, 0], dU, [0, F.top - t], [1, 0]);
    return poly([[0, F.top], [W, F.top], [xb + wd, 0], [xb, 0], lTop, [0, F.top - t]],
                [r.bar, r.cap, r.foot, r.foot, r.join, r.bar]); },

  // 8: two rounded-box bowls, the upper one narrower, stepping in at the waist with two equal
  // rounds on both sides (the B's waist, on both sides)
  '8': s => { const t = th(s), { W, top, ov } = F, y0 = -ov, y1 = top + ov, yM = 0.53 * top, d = 26;
    const rl = outR(W, yM - y0), ru = outR(W - 2 * d, y1 - yM), rw = 0.49 * d;
    const ciU = inR(W - 2 * d - 2 * s, y1 - t - yM - t / 2), ciL = inR(W - 2 * s, yM - t / 2 - y0 - t);
    return poly([[0, y0], [W, y0], [W, yM], [W - d, yM], [W - d, y1], [d, y1], [d, yM], [0, yM]], [rl, rl, rw, rw, ru, ru, rw, rw])
         + box(d + s, yM + t / 2, W - d - s, y1 - t, ciU) + box(s, y0 + t, W - s, yM - t / 2, ciL); },

  // S: two rounded-box bowls in one stroke: the upper opened at the lower right, the lower at the
  // upper left, both with the c's cut, the spine a flat bar between them
  'S': s => { const r = R(s), t = th(s) * 1.04, { ov, SL } = F, W = 440, top = 715, y0 = -ov, y1 = top + ov, yM = 0.52 * top;
    const ru = outR(W, y1 - yM), rl = outR(W, yM - y0), yUo = yM + 0.36 * (y1 - yM), yLo = y0 + 0.62 * (yM - y0);
    const ciU = inR(W - 2 * s, y1 - t - yM - t / 2), ciL = inR(W - 2 * s, yM - t / 2 - y0 - t), rs = Math.min(ru, rl) * 0.85;
    return poly([[W, yUo], [W, y1], [0, y1], [0, yM - t / 2], [W - s, yM - t / 2], [W - s, y0 + t], [s, y0 + t], [s, yLo + SL * s],
                 [0, yLo], [0, y0], [W, y0], [W, yM + t / 2], [s, yM + t / 2], [s, y1 - t], [W - s, y1 - t], [W - s, yUo - SL * s]],
                [r.term, ru, ru, rs, ciL, ciL, ciL, r.term, r.term, rl, rl, rs, ciU, ciU, ciU, r.term]); },
};
// 9: the 6 turned half round
G['9'] = s => K.flipPath(G['6'](s), F.W, F.top);

const want = process.argv[2] ? [...process.argv[2]] : Object.keys(G);
const out = {};
for (const ch of want) {
  const black = K.windNonzero(G[ch](106)), light = K.windNonzero(G[ch](53));
  const same = E.sameSkeleton(black, light).ok;
  console.log(ch, (black.match(/C/g) || []).length, 'points', same ? 'same structure' : 'MISMATCH');
  out[ch] = { black, light };
}
const prev = (() => { try { return JSON.parse(fs.readFileSync('/tmp/figures2.json', 'utf8')); } catch { return {}; } })();
fs.writeFileSync('/tmp/figures2.json', JSON.stringify(Object.assign(prev, out)));
const all = Object.assign(prev, out), keys = Object.keys(G).filter(k => all[k]), sc = 0.3; let svg = '';
[106, 53].forEach((s, row) => { let x = 20;
  for (const ch of keys) { svg += `<g transform="translate(${x},${40 + row * 290 + 230}) scale(${sc},-${sc})"><path d="${s === 106 ? all[ch].black : all[ch].light}"/></g>`; x += ch === 'S' ? 170 : 150; } });
fs.writeFileSync('/tmp/figures2.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${keys.length * 152 + 60}" height="620"><rect width="100%" height="100%" fill="#fff"/>${svg}</svg>`);
