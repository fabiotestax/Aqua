// Capitals, signs and figures redrawn in the fluid constructed style (8 December 2026):
// B D G K N P Q R W Z ? & £ + V S 5 6.
//
// The language, shared with the 2, S and e drafts (tools/fluid.mjs):
//  - stems and walls: the capital stem (1.20 s) upright, the caps' bar (0.74 s × contrast) lying down;
//  - bowls: whole rounds on the open side, small rounds where they meet a stem;
//  - openings end in a round end, just past the curve;
//  - diagonals a little lighter than stems; every crotch kept open; joins soft;
//  - flat bars with round ends; feet and tops on soft rounds;
//  - outside edges fixed at every weight, one point structure per glyph.
//
//   node tools/caps.mjs [A,B,...]    writes /tmp/caps.json and the proof /tmp/caps.svg
import fs from 'fs';
import { E, K, poly, th, R, whole } from './fluid.mjs';
const { nrm, isect } = K;
const CAP = 715, ov = 7, y0 = -ov, y1 = CAP + ov;
const bs = s => 1.2 * s;                          // the capital stem
const wl = s => 1.10 * s;                         // a bowl's wall
const tc = s => 0.74 * s * K.contrastK(s);        // the capitals' horizontal
const ring = (x0, ya, x1, yb, r) => poly([[x0, yb], [x1, yb], [x1, ya], [x0, ya]], r);   // a counter (runs the other way)
const sh = (d, dx, dy) => K.shiftPath(d, dx, dy);
// glyphs drawn as overlapping strokes keep each contour's own direction: every stroke runs
// counter-clockwise, every counter clockwise (so an overlap is ink and a counter is white)
const area = d => { const n = d.match(/-?[\d.]+/g).map(Number); let a = 0; for (let i = 0; i + 3 < n.length; i += 6) a += n[i] * n[i + 7 > n.length ? 1 : i + 7] - 0; return a; };
function orient(d, ccw) {
  const pts = d.match(/-?[\d.]+/g).map(Number), P = []; for (let i = 0; i + 1 < pts.length; i += 2) P.push([pts[i], pts[i + 1]]);
  let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return (a > 0) === ccw ? d : reverse(d); }
function reverse(d) {   // reverse a single closed M/C/Z contour
  const tk = d.match(/[MCZ]|-?[\d.]+/g); const start = [+tk[1], +tk[2]]; const segs = []; let i = 3, cur = start;
  while (i < tk.length) { if (tk[i] === 'C') { const c1 = [+tk[i + 1], +tk[i + 2]], c2 = [+tk[i + 3], +tk[i + 4]], p = [+tk[i + 5], +tk[i + 6]]; segs.push([cur, c1, c2, p]); cur = p; i += 7; } else i++; }
  let out = `M${segs[segs.length - 1][3][0]} ${segs[segs.length - 1][3][1]}`;
  for (let k = segs.length - 1; k >= 0; k--) { const [p0, c1, c2] = segs[k]; out += `C${c2[0]} ${c2[1]} ${c1[0]} ${c1[1]} ${p0[0]} ${p0[1]}`; }
  return out + 'Z'; }
const outer = d => orient(d, true), hole = d => orient(d, false);

// a bowl on a stem (P, B, R, D): outside from xs (the stem's right edge) to xr, between ya and yb;
// returns the counter, round on the right, small rounds against the stem
const counterR = (s, xl, xr, ya, yb) => { const cw = xr - xl, ch = yb - ya, rr = Math.min(cw * 0.9, ch / 2);
  return ring(xl, ya, xr, yb, [[0.3 * s, 0.4], [rr, 0, 0.5], [rr, 0, 0.5], [0.3 * s, 0.4]].reverse()); };

const G = {
  // P: the stem, and a bowl whose right side is one whole round; where the bowl's underside
  // meets the stem, a soft join
  P: s => { const r = R(s), b = bs(s), w = wl(s), t = tc(s), W = 450, yP = 0.42 * CAP, rr = Math.min(W - b, CAP - yP) / 2;
    return poly([[0, 0], [b, 0], [b, yP], [W, yP], [W, CAP], [0, CAP]], [r.foot, r.foot, [r.join, 0.5], whole(rr, 1), whole(rr, 1), r.cap])
         + counterR(s, b, W - w, yP + t, CAP - t); },
  // R: the P with a leg falling from the bowl's underside to the baseline, cut flat like the x
  R: s => { const r = R(s), b = bs(s), w = wl(s), t = tc(s), W = 460, Wl = 490, yP = 0.42 * CAP, rr = Math.min(W - b, CAP - yP) / 2;
    const lw = 1.05 * s, xT = 0.52 * W, dl = nrm([Wl - lw - xT, -yP]);
    const Q = isect([xT + lw, yP], dl, [0, yP], [1, 0]);             // the leg's right edge, on the bowl's underside
    return poly([[0, 0], [b, 0], [b, yP], [xT, yP], [Wl - lw, 0], [Wl, 0], [xT + lw, yP], [W, yP], [W, CAP], [0, CAP]],
                [r.foot, r.foot, [r.join, 0.5], [r.join * 0.8, 0.5], r.foot, r.foot, [r.join, 0.5], whole(rr, 1), whole(rr, 1), r.cap])
         + counterR(s, b, W - w, yP + t, CAP - t); },
  // B: two bowls on the stem, the upper narrower; on the right the outline runs up the lower
  // bowl, pinches in at the waist and swells into the upper one (the 8's waist)
  B: s => { const r = R(s), b = bs(s), w = wl(s), t = tc(s), Wb = 470, Wt = 440, yM = 0.53 * CAP;
    const rl = Math.min(Wb - b, yM) / 2, ru = Math.min(Wt - b, CAP - yM) / 2;
    const lo = [Wb, yM - 0.30 * yM], pinch = [Wt - 0.20 * s - 14, yM], up = [Wt, yM + 0.30 * (CAP - yM)];
    return poly([[0, 0], [Wb, 0], lo, pinch, up, [Wt, CAP], [0, CAP]], [r.foot, whole(rl, 1), 260, 420, 260, whole(ru, 1), r.cap])
         + counterR(s, b, Wt - w, yM + t / 2, CAP - t) + counterR(s, b, Wb - w, t, yM - t / 2); },
  // D: the stem and one bowl, its right side a single round from the top to the baseline
  D: s => { const r = R(s), b = bs(s), w = wl(s), t = tc(s), W = 500, rr = Math.min(W - b, CAP) * 0.48;
    return poly([[0, 0], [W, 0], [W, CAP], [0, CAP]], [r.foot, whole(rr, 1), whole(rr, 1), r.cap]) + counterR(s, b, W - w, t, CAP - t); },
  // G: the round hook family's C: whole rounds, the opening at the upper right ending round; below,
  // the wall rises to a short bar turned inward
  G: s => { const r = R(s), w = wl(s), t = tc(s), W = 520, ro = W / 2, ci = (W - 2 * w) / 2;
    const yTo = y1 - 0.30 * (y1 - y0), yG = 0.46 * CAP, xG = 0.56 * W;
    return poly([[W, yTo], [W, y1], [0, y1], [0, y0], [W, y0], [W, yG], [xG, yG], [xG, yG - t], [W - w, yG - t], [W - w, y0 + t], [w, y0 + t], [w, y1 - t], [W - w, y1 - t], [W - w, yTo]],
                [r.term, whole(ro, 1), whole(ro), whole(ro), whole(ro * 0.75, 1), [0.3 * t, 0.3], r.bar, r.bar, [r.join, 0.5], whole(ci * 0.8, 1), whole(ci), whole(ci), whole(ci, 1), r.term]); },
  // Q: the O's whole rounds, and a short tail crossing its lower right, ending round below the line
  Q: s => { const w = wl(s), t = tc(s), W = 540, ro = W / 2, ci = (W - 2 * w) / 2, tw = 1.0 * s;
    const O = poly([[0, y0], [W, y0], [W, y1], [0, y1]], [whole(ro), whole(ro), whole(ro), whole(ro)]) + ring(w, y0 + t, W - w, y1 - t, [whole(ci), whole(ci), whole(ci), whole(ci)]);
    const a = [W + 40, -120], b2 = [0.58 * W, 150], d = nrm([b2[0] - a[0], b2[1] - a[1]]), n = [-d[1], d[0]];
    const tail = poly([[a[0] - n[0] * tw / 2, a[1] - n[1] * tw / 2], [a[0] + n[0] * tw / 2, a[1] + n[1] * tw / 2], [b2[0] + n[0] * tw / 2, b2[1] + n[1] * tw / 2], [b2[0] - n[0] * tw / 2, b2[1] - n[1] * tw / 2]],
                      [[tw * 0.49, 0], [tw * 0.49, 0], [0.3 * s, 0.3], [0.3 * s, 0.3]]);
    return O + tail; },
  // K: the stem, an arm to the top right, and a leg branching from the arm (never the stem), the
  // arm a little lighter than the leg; flat cuts at the cap and the baseline
  K: s => { const r = R(s), b = bs(s), W = 470, Wl = 500, wa = 0.92 * s, wlg = 1.05 * s;
    const A2 = [b, 0.30 * CAP], dA = nrm([W - A2[0], CAP - A2[1]]), upper = [W - wa, CAP];
    const A1 = isect([b, 0], [0, 1], upper, dA), Cc = [A2[0] + dA[0] * (60 + 1.4 * s), A2[1] + dA[1] * (60 + 1.4 * s)];
    const dL = nrm([Wl - Cc[0], -Cc[1]]), J = isect([Wl - wlg, 0], dL, A2, dA);
    return poly([[0, 0], [b, 0], A2, J, [Wl - wlg, 0], [Wl, 0], Cc, [W, CAP], upper, A1, [b, CAP], [0, CAP]],
                [r.foot, r.foot, [0.55 * s, 0.45], [0.55 * s, 0.45], r.foot, r.foot, [0.16 * s, 0], [0.22 * s, 0.2], [0.22 * s, 0.2], [0.22 * s, 0], r.cap, r.cap]); },
  // N: two stems and a diagonal from the top left to the bottom right, a little lighter than
  // the stems; each acute crotch kept open
  N: s => { const r = R(s), b = bs(s), W = 540, dw = (0.86 - 0.16 * (s - 53) / 53) * b, hJ = 1.5 * s;
    const lo = nrm([W - b - b, -(CAP - hJ)]);                         // the diagonal's underside, from the left stem down to the right stem's foot
    // dw is the diagonal's thickness across the stroke (8 December: it was taken along the cap
    // line, and with the drop hJ under it the diagonal came out 1.4 stems thick: the dark N)
    const nl = [-lo[1], lo[0]], nn = nl[0] < 0 ? [-nl[0], -nl[1]] : nl;
    const L0 = [b, CAP - hJ], D1 = [W - b, 0], U1 = [b + Math.max(0.12 * s, (dw - hJ * nn[1]) / nn[0]), CAP], U2 = isect(U1, lo, [W - b, 0], [0, 1]);
    return poly([[0, 0], [b, 0], L0, D1, [W, 0], [W, CAP], [W - b, CAP], U2, U1, [0, CAP]],
                [r.foot, r.foot, [0.18 * s, 0], [0.3 * s, 0.3], r.foot, r.cap, r.cap, [0.18 * s, 0], [r.cap, 0.3], r.cap]); },
  // V: two diagonals meeting on a small flat vertex, cut flat at the cap, lighter than stems
  V: s => { const r = R(s), W = 520, dw = 0.98 * bs(s), f = 0.40 * s, cx = W / 2;
    const dR = nrm([cx - f / 2, -CAP]), dL = [-dR[0], dR[1]], inner = isect([dw, CAP], dR, [W - dw, CAP], dL);
    return poly([[0, CAP], [dw, CAP], inner, [W - dw, CAP], [W, CAP], [cx + f / 2, 0], [cx - f / 2, 0]],
                [r.cap, r.cap, [0.16 * s, 0], r.cap, r.cap, [0.5 * f, 0.2], [0.5 * f, 0.2]]); },
  // W: two V's, the middle apex lower, diagonals lighter still, each vertex a small flat
  W: s => { const r = R(s), W = 760, dw = 0.80 * bs(s), f = 0.34 * s, yA = 0.80 * CAP, x1 = 0.24 * W, x2 = 0.76 * W, mx = W / 2;
    const V1L = [x1 - f / 2, 0], V1R = [x1 + f / 2, 0], V2L = [x2 - f / 2, 0], V2R = [x2 + f / 2, 0];
    const d1 = nrm([V1L[0] - 0, V1L[1] - CAP]);                              // diagonal 1, down to the right
    const AL = [mx - f / 2, yA], AR = [mx + f / 2, yA];
    const d2 = nrm([AL[0] + dw - V1R[0], yA - 0]);                           // diagonal 2, up to the apex
    const C1 = isect([dw, CAP], d1, AL, d2), IA = isect(V1R, d2, V2L, [-d2[0], d2[1]]), C2 = isect([W - dw, CAP], [-d1[0], d1[1]], AR, [-d2[0], d2[1]]);
    return poly([[0, CAP], [dw, CAP], C1, AL, AR, C2, [W - dw, CAP], [W, CAP], V2R, V2L, IA, V1R, V1L],
                [r.cap, r.cap, [0.15 * s, 0], [0.4 * f, 0.2], [0.4 * f, 0.2], [0.15 * s, 0], r.cap, r.cap, [0.5 * f, 0.2], [0.5 * f, 0.2], [0.15 * s, 0], [0.5 * f, 0.2], [0.5 * f, 0.2]]); },
  // Z: two bars and the diagonal between them, the diagonal a little heavier than the bars,
  // its joins soft
  Z: s => { const r = R(s), t = tc(s), W = 480, dw = 1.05 * s;
    const d = nrm([-(W - dw), -(CAP - 2 * t)]), a = isect([W, CAP - t], d, [0, t], [1, 0]), b2 = [W - dw, CAP - t];
    return poly([[0, 0], [W, 0], [W, t], a, [W, CAP - t], [W, CAP], [0, CAP], [0, CAP - t], b2, [0, t]],
                [r.bar, r.bar, r.bar, [0.5 * s, 0.4], [0.3 * s, 0.3], r.bar, r.bar, r.bar, [0.5 * s, 0.4], [0.3 * s, 0.3]]); },
  // ?: the 2's round hook on top, its right side turning into a short stem at the middle that ends
  // round; the period's dot below
  '?': s => { const r = R(s), w = 1.0 * s, t = 0.72 * s * K.contrastK(s), W = 360, yS = 0.40 * CAP, cx = W / 2 + 10, ro = W / 2, ci = (W - 2 * w) / 2;
    const yP = 0.62 * CAP, yTo = y1 - 0.70 * (y1 - yP);
    const hook = poly([[cx - w / 2, yS], [cx + w / 2, yS], [cx + w / 2, yP - 40], [W, yP + 20], [W, y1], [0, y1], [0, yTo], [w, yTo], [w, y1 - t], [W - w, y1 - t], [W - w, yP + 60], [cx - w / 2, yP - 60]],
                      [[w * 0.49, 0], [w * 0.49, 0], [0.9 * s, 0.5], [1.2 * s, 0.5], whole(ro), whole(ro, 1), r.term, r.term, whole(ci, 1), whole(ci), [1.0 * s, 0.5], [0.8 * s, 0.5]]);
    const rd = 0.62 * s;                                              // a round dot, the stem's width and a little more
    return hook + poly([[cx - rd, 0], [cx + rd, 0], [cx + rd, 2 * rd], [cx - rd, 2 * rd]], [whole(rd), whole(rd), whole(rd), whole(rd)]); },
  // +: two flat bars crossing, round ends, the four inside corners soft
  '+': s => { const t = 0.80 * s * K.contrastK(s) + 0.2 * s, L = 440, c = L / 2, yc = 300, h = t / 2, re = [h * 0.98, 0], rj = [0.30 * s, 0.4];
    return poly([[0, yc - h], [c - h, yc - h], [c - h, yc - c], [c + h, yc - c], [c + h, yc - h], [L, yc - h], [L, yc + h], [c + h, yc + h], [c + h, yc + c], [c - h, yc + c], [c - h, yc + h], [0, yc + h]],
                [re, rj, re, re, rj, re, re, rj, re, re, rj, re]); },
  // £: the round hook at the top right running down the left as a stem to a flat base, and a
  // flat bar across the stem
  '£': s => { const r = R(s), b = 1.05 * s, t = tc(s), W = 460, xs = 90, ro = (W - xs) / 2, ci = ro - b, yTo = y1 - 0.30 * (y1 - 0.5 * CAP);
    const stem = poly([[W, yTo], [W, y1], [xs, y1], [xs, t * 0.5], [xs + b, t * 0.5], [xs + b, y1 - t], [W - b, y1 - t], [W - b, yTo]],
                      [r.term, whole(ro, 1), whole(ro), [0.3 * s, 0], [0.3 * s, 0], whole(ci), whole(ci, 1), r.term]);
    const base = poly([[0, 0], [W + 10, 0], [W + 10, t], [0, t]], [r.bar, r.bar, r.bar, r.bar]);
    const bar = poly([[10, 0.42 * CAP - t / 2], [0.70 * W, 0.42 * CAP - t / 2], [0.70 * W, 0.42 * CAP + t / 2], [10, 0.42 * CAP + t / 2]], [r.bar, r.bar, r.bar, r.bar]);
    return stem + base + bar; },
  // &: a small round loop on top; its left side runs down into a round cup that swings under and
  // up the right to an arm ending round; from the loop's lower right a diagonal falls to a flat
  // foot at the bottom right, crossing the cup
  '&': s => { const r = R(s), w = 1.0 * s, t = 0.72 * s * K.contrastK(s), Wu = 450, W = 560, xL = 0, yL = 440, xR = 300;
    const lo = Math.min(xR - xL, y1 - yL) / 2;
    const loop = poly([[xL, yL], [xR, yL], [xR, y1], [xL, y1]], [[0.3 * s, 0.3], whole(lo), whole(lo), whole(lo)])   // its lower left square, so the cup's wall runs straight up into it
               + ring(xL + w, yL + t, xR - w, y1 - t, [whole(lo - w * 0.6), whole(lo - w * 0.6), whole(lo - w * 0.6), whole(lo - w * 0.6)]);
    const yT = 290, ro = Wu / 2, ci = (Wu - 2 * w) / 2;
    const cup = poly([[Wu, yT], [Wu, y0], [0, y0], [0, yL + 60], [w, yL + 60], [w, y0 + t], [Wu - w, y0 + t], [Wu - w, yT]],
                     [r.term, whole(ro, 1), whole(ro, 0.5), [1, 0], [1, 0], whole(ci, 0.5), whole(ci, 1), r.term]);
    const a = [200, yL + 40], b2 = [W - 0.5 * s, 0], dg = nrm([b2[0] - a[0], b2[1] - a[1]]), n = [-dg[1], dg[0]], hw = 0.52 * s;
    const leg = poly([[b2[0] - n[0] * hw - 0.3 * s, 0], [b2[0] + 0.5 * s, 0], [a[0] + n[0] * hw, a[1] + n[1] * hw], [a[0] - n[0] * hw, a[1] - n[1] * hw]],
                     [r.foot, r.foot, [0.3 * s, 0.3], [0.3 * s, 0.3]]);
    return outer(loop.split('Z')[0] + 'Z') + hole(loop.split('Z')[1] + 'Z') + outer(cup) + outer(leg); },
};

// & redrawn after the reference forms (8 December 2026): the classic ampersand, an 8 whose lower
// bowl opens at the upper right into an arm, and a diagonal leg that leaves the loop's lower right
// and crosses the arm to a flat foot. Built on the 8's construction: the left side runs up the
// lower bowl, pinches at the waist and swells into the smaller loop; the strokes thin toward the
// crossing so it never clogs. 'bar': the arm is a flat bar right through the leg instead of the
// bowl's own round end.
function amp(s, o = {}) {
  const r = R(s), w = 1.0 * s, t = 0.72 * s * K.contrastK(s), yW = 0.58 * CAP, d = 40, Wu = 320, Wl = 480, W = 580, yArm = 0.44 * CAP;
  const rl = Wl / 2, ru = (Wu - d) / 2, ciL = (Wl - 2 * w) / 2, ciU = (Wu - d - 2 * w) / 2;
  const lo = [0, yW - 0.30 * (yW - y0)], pinch = [d + 0.2 * s + 12, yW], up = [d, yW + 0.30 * (y1 - yW)];
  const body = poly([[Wl, yArm], [Wl, y0], [0, y0], lo, pinch, up, [d, y1], [Wu, y1], [Wu, yW - t / 2],
                     [w, yW - t / 2], [w, y0 + t], [Wl - w, y0 + t], [Wl - w, yArm]],
                    [o.bar ? [0.3 * s, 0.3] : r.term, whole(rl, 1), whole(rl, 1), 260, 380, 260, whole(ru), whole(ru, 1), [0.5 * s, 0.4],
                     [0.9 * s, 0.5], whole(ciL, 1), whole(ciL, 1), o.bar ? [0.3 * s, 0.3] : r.term]);
  const eye = ring(d + w, yW + t / 2, Wu - w, y1 - t, [whole(ciU * 0.6), whole(ciU * 0.6), whole(ciU), whole(ciU)]);
  // the leg: from inside the loop's lower right down to a flat foot at the bottom right, lighter as it crosses
  const a = [Wu - 0.55 * w, yW + 0.15 * s], b2 = [W - 0.55 * s, 0], dg = nrm([b2[0] - a[0], b2[1] - a[1]]), n = [-dg[1], dg[0]], hw = 0.47 * s;
  const leg = poly([[b2[0] - n[0] * hw - 0.25 * s, 0], [b2[0] + 0.55 * s, 0], [a[0] + n[0] * hw, a[1] + n[1] * hw], [a[0] - n[0] * hw, a[1] - n[1] * hw]],
                   [r.foot, r.foot, [0.3 * s, 0.3], [0.3 * s, 0.3]]);
  const parts = [outer(body), hole(eye), outer(leg)];
  if (o.bar) parts.push(outer(poly([[Wl - w, yArm - t], [W + 10, yArm - t], [W + 10, yArm], [Wl - w, yArm]], [r.bar, r.bar, r.bar, r.bar])));
  return parts.join('');
}
G['&'] = s => amp(s);
G['&b'] = s => amp(s, { bar: true });

// S, 5, 6: the figures' construction (tools/figures2.mjs) in the round hook language. The S's
// spine corners are whole rounds too, so the spine is one S-curve, not a flat bar between boxes.
G.S = s => { const r = R(s), t = th(s) * 1.04, W = 440, yM = 0.52 * CAP, ru = W / 2, rl = W / 2;
  const yUo = y1 - 0.70 * (y1 - yM), yLo = y0 + 0.70 * (yM - y0), ci = (W - 2 * s) / 2, rs = [W * 0.32, 0, 0.6];
  return poly([[W, yUo], [W, y1], [0, y1], [0, yM - t / 2], [W - s, yM - t / 2], [W - s, y0 + t], [s, y0 + t], [s, yLo],
               [0, yLo], [0, y0], [W, y0], [W, yM + t / 2], [s, yM + t / 2], [s, y1 - t], [W - s, y1 - t], [W - s, yUo]],
              [r.term, whole(ru, 1), whole(ru), rs, [ci * 0.7, 0, 0.6], whole(ci), whole(ci, 1), r.term, r.term, whole(rl, 1), whole(rl), rs, [ci * 0.7, 0, 0.6], whole(ci), whole(ci, 1), r.term]); };
// S2 (10 December, Fabio: the S's thick and thin too far apart, sharp where the spine turns):
// curves a little heavier at Light (0.62 + 0.24·k stems instead of 0.75·k), the spine's corners
// softened like the rest (0.45) and a touch larger
G.S2 = s => { const r = R(s), t = s * (0.62 + 0.24 * K.contrastK(s)), W = 440, yM = 0.52 * CAP, ru = W / 2, rl = W / 2;
  const yUo = y1 - 0.70 * (y1 - yM), yLo = y0 + 0.70 * (yM - y0), ci = (W - 2 * s) / 2, rs = [W * 0.30, 0.40, 0.44], rsi = [ci * 0.75, 0.40, 0.5];
  return poly([[W, yUo], [W, y1], [0, y1], [0, yM - t / 2], [W - s, yM - t / 2], [W - s, y0 + t], [s, y0 + t], [s, yLo],
               [0, yLo], [0, y0], [W, y0], [W, yM + t / 2], [s, yM + t / 2], [s, y1 - t], [W - s, y1 - t], [W - s, yUo]],
              [r.term, [ru, 0, 0.78], whole(ru), rs, rsi, whole(ci), whole(ci, 1), r.term, r.term, [rl, 0, 0.78], whole(rl), rs, rsi, whole(ci), whole(ci, 1), r.term]); };
// 5: a flat top bar, a stem standing on the lower bowl, the bowl a whole round hook ending round
// at the lower left
G['5'] = s => { const r = R(s), t = th(s), W = 380, yB = 0.58 * CAP, rl = W / 2, ci = (W - 2 * s) / 2, yLo = y0 + 0.66 * (yB - y0);
  return poly([[0, yLo], [0, y0], [W, y0], [W, yB], [s, yB], [s, CAP - t], [W - 6, CAP - t], [W - 6, CAP], [0, CAP], [0, yB - t],
               [s, yB - t], [W - s, yB - t], [W - s, y0 + t], [s, y0 + t], [s, yLo]],
              [r.term, whole(rl, 1), whole(rl), whole(rl * 0.9, 1), [0.5 * s, 0.4], [0.4 * s, 0.4], r.bar, r.bar, r.cap, [0.3 * s, 0.3],
               [0.3 * s, 0.3], whole(ci * 0.9, 1), whole(ci), whole(ci, 1), r.term]); };
// 6: a whole round bowl, its left side rising into a round hook over the top that ends round at the
// upper right, just past the curve
G['6'] = s => { const r = R(s), t = th(s), W = 380, yB = 0.60 * CAP, ro = W / 2, ci = (W - 2 * s) / 2, yHo = y1 - 0.70 * (y1 - yB);
  return poly([[0, y0], [W, y0], [W, yB], [s, yB], [s, y1 - t], [W - s, y1 - t], [W - s, yHo], [W, yHo], [W, y1], [0, y1]],
              [whole(ro), whole(ro), whole(ro * 0.9, 1), [0.6 * s, 0.4], whole(ci), whole(ci, 1), r.term, r.term, whole(ro, 1), whole(ro)])
       + ring(s, y0 + t, W - s, yB - t, [whole(ci), whole(ci), whole(ci, 1), whole(ci, 1)]); };

const want = process.argv[2] ? process.argv[2].split(',') : Object.keys(G);
const prev = (() => { try { return JSON.parse(fs.readFileSync('/tmp/caps.json', 'utf8')); } catch { return {}; } })();
for (const ch of want) {
  const AS_DRAWN = new Set(['&', '&b']);
  const fix = d => AS_DRAWN.has(ch) ? d : K.windNonzero(d);
  const black = fix(G[ch](106)), light = fix(G[ch](53));
  const ok = E.sameSkeleton(black, light).ok;
  console.log(ch, (black.match(/C/g) || []).length, 'points', ok ? 'same structure' : 'MISMATCH');
  prev[ch] = { black, light };
}
fs.writeFileSync('/tmp/caps.json', JSON.stringify(prev));
const keys = want, sc = 0.24; let svg = '';
[106, 53].forEach((s, row) => { let x = 20;
  for (const ch of keys) { svg += `<g transform="translate(${x},${40 + row * 240 + 180}) scale(${sc},-${sc})"><path d="${s === 106 ? prev[ch].black : prev[ch].light}" fill-rule="nonzero"/></g>`; x += 0.24 * 800 * (ch === 'W' ? 1.05 : 0.8); } });
fs.writeFileSync('/tmp/caps.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="${40 + keys.length * 160}" height="520"><rect width="100%" height="100%" fill="#fff"/>${svg}</svg>`);
