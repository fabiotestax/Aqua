// The k, drawn as one outline with designed joins (8 December 2026).
//
// What type designers do at a k, written as rules:
//  - the three strokes do not crash into one point: the arm meets the stem, the leg branches off
//    the arm, so the join never clogs;
//  - diagonals are corrected optically: the arm (rising, read heavier) is drawn thinner than the
//    leg, and both lighter than a straight stem;
//  - the crotch between arm and leg is kept open (a tighter round, cut in a little);
//  - every join is drawn, not left to a union: a concave join is a soft blend whose size is set
//    in stems, an acute crotch a small round; ends are cut flat like the x's, with its corners;
//  - one point structure at every weight; outside edges stay put, the ink grows inward.
//
//   node tools/k.mjs            writes /tmp/k.json and /tmp/k.svg (the proof, with curvature combs)
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const E = require('../aqua/engine.js');
const K = E.KIT;
const XH = 521, ASC = 751;
const f = v => +v.toFixed(2);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1]], add = (a, b) => [a[0] + b[0], a[1] + b[1]], mul = (a, k) => [a[0] * k, a[1] * k];
const nrm = K.nrm, isect = K.isect, neg = a => [-a[0], -a[1]];

// a join: the corner at V between an edge arriving along d1 and one leaving along d2, rounded with
// radius r; 'soft' lengthens the handles so the curvature eases in (close to G2) instead of
// jumping, the way a drawn join flows
function join(V, d1, d2, r, soft = 0) {
  const dot = -(d1[0] * d2[0] + d1[1] * d2[1]), ang = Math.acos(Math.max(-1, Math.min(1, dot)));
  const L = r / Math.tan(ang / 2), hC = (4 / 3) * Math.tan((Math.PI - ang) / 4) * r;
  const a = sub(V, mul(d1, L * (1 + soft))), b = add(V, mul(d2, L * (1 + soft)));
  const h = hC * (1 + 1.6 * soft);
  return { a, b, c: [add(a, mul(d1, h)), sub(b, mul(d2, h)), b] };
}
const C = (p1, p2, p3) => `C${f(p1[0])} ${f(p1[1])} ${f(p2[0])} ${f(p2[1])} ${f(p3[0])} ${f(p3[1])}`;
const line = (a, b) => C(add(a, mul(sub(b, a), 1 / 3)), add(a, mul(sub(b, a), 2 / 3)), b);

const RULE = {
  W: 366, Wl: 384,          // where the arm and the leg end (outside edges: fixed at every weight)
  arm: 0.80, leg: 0.94,      // stroke widths across, in stems: the arm thinner than the leg
  meet: 0.34,               // the arm's underside meets the stem at this part of the x-height
  branchAt: 40, branchS: 1.55, // the leg leaves the arm this far along its underside: 40 units + 1.55 stems
  rTop: 0.22,               // the x's corners on every flat cut, in stems
  rCrotch: 0.16,            // the open crotch between arm and leg
  rAbove: 0.22,             // the acute corner above the arm, against the stem
  rValley: 0.55, soft: 0.45 // the concave joins under the arm: soft, flowing
};

function kOutline(s, R = RULE) {
  const wa = R.arm * s, wl = R.leg * s;
  const A2 = [s, R.meet * XH];                          // the arm's underside meets the stem
  const dA = nrm(sub([R.W, XH], A2));                   // the arm rises along its underside
  const upper = [R.W - wa, XH];                         // the arm's upper edge runs through here
  const A1 = isect([s, 0], [0, 1], upper, dA);          // and meets the stem here
  const Cc = add(A2, mul(dA, R.branchAt + R.branchS * s));   // the crotch: further along as the strokes thicken, so the join never clogs
  const dL = nrm(sub([R.Wl, 0], Cc));                   // the leg's upper edge falls to its outer foot
  const J = isect([R.Wl - wl, 0], dL, A2, dA);          // its lower edge meets the arm's underside
  const rT = R.rTop * s;
  const P = [];
  const j1 = join(A1, [0, -1], dA, R.rAbove * s);
  const j2 = join(upper, dA, [1, 0], rT);
  const j3 = join([R.W, XH], [1, 0], neg(dA), rT);
  const j4 = join(Cc, neg(dA), dL, R.rCrotch * s);
  const j5 = join([R.Wl, 0], dL, [-1, 0], rT);
  const j6 = join([R.Wl - wl, 0], [-1, 0], neg(dL), rT);
  const j7 = join(J, neg(dL), neg(dA), R.rValley * s, R.soft);
  const j8 = join(A2, neg(dA), [0, -1], R.rValley * s, R.soft);
  // the l's own stem: its top and foot exactly, its right edge replaced by the arm and the leg
  const l = E.outline('l', s).split(/(?=[MCZ])/).map(t => t.trim());
  const start = l[0].slice(1).trim().split(/\s+/).map(Number);            // top of the stem's right edge
  const foot = l[1].slice(1).trim().split(/\s+/).map(Number).slice(4);    // where its foot begins
  let d = `M${f(start[0])} ${f(start[1])}`, cur = start;
  for (const j of [j1, j2, j3, j4, j5, j6, j7, j8]) { d += line(cur, j.a) + C(...j.c); cur = j.b; }
  d += line(cur, foot) + l.slice(2, 9).join('');
  return d + 'Z';
}

// curvature comb: for every curve, lines along the normal sized by curvature
function comb(d, scale = 9000, step = 24) {
  const segs = E.flatPath ? null : null; let out = '';
  const tk = d.match(/[MCZ]|-?[\d.]+/g); let i = 0, cur = null;
  while (i < tk.length) {
    if (tk[i] === 'M') { cur = [+tk[i + 1], +tk[i + 2]]; i += 3; continue; }
    if (tk[i] === 'Z') { i++; continue; }
    const p0 = cur, p1 = [+tk[i + 1], +tk[i + 2]], p2 = [+tk[i + 3], +tk[i + 4]], p3 = [+tk[i + 5], +tk[i + 6]]; i += 7; cur = p3;
    const len = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]); if (len < 1) continue;
    const straight = Math.abs((p1[0] - p0[0]) * (p3[1] - p0[1]) - (p1[1] - p0[1]) * (p3[0] - p0[0])) < 1 && Math.abs((p2[0] - p0[0]) * (p3[1] - p0[1]) - (p2[1] - p0[1]) * (p3[0] - p0[0])) < 1;
    if (straight) continue;
    const n = Math.max(6, Math.round(len / 6)); let pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, mt = 1 - t;
      const x = mt ** 3 * p0[0] + 3 * mt * mt * t * p1[0] + 3 * mt * t * t * p2[0] + t ** 3 * p3[0];
      const y = mt ** 3 * p0[1] + 3 * mt * mt * t * p1[1] + 3 * mt * t * t * p2[1] + t ** 3 * p3[1];
      const dx = 3 * (mt * mt * (p1[0] - p0[0]) + 2 * mt * t * (p2[0] - p1[0]) + t * t * (p3[0] - p2[0]));
      const dy = 3 * (mt * mt * (p1[1] - p0[1]) + 2 * mt * t * (p2[1] - p1[1]) + t * t * (p3[1] - p2[1]));
      const ddx = 6 * (mt * (p2[0] - 2 * p1[0] + p0[0]) + t * (p3[0] - 2 * p2[0] + p1[0]));
      const ddy = 6 * (mt * (p2[1] - 2 * p1[1] + p0[1]) + t * (p3[1] - 2 * p2[1] + p1[1]));
      const sp = Math.hypot(dx, dy) || 1, kap = (dx * ddy - dy * ddx) / sp ** 3;
      const L = Math.max(-60, Math.min(60, kap * scale));
      const e = [x - dy / sp * L, y + dx / sp * L];
      out += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(e[0])}" y2="${f(e[1])}"/>`; pts.push(e);
    }
    out += `<polyline points="${pts.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="none"/>`;
  }
  return out;
}

const black = kOutline(106), regular = kOutline(78), light = kOutline(53);
const n = d => (d.match(/C/g) || []).length;
console.log('points', n(black), n(regular), n(light), E.sameSkeleton(black, light).ok ? 'same structure' : 'MISMATCH');
fs.writeFileSync('/tmp/k.json', JSON.stringify({ black, light, regular }));

const sc = 0.5; let svg = '';
const cell = (d, x, y, col, withComb) => `<g transform="translate(${x},${y}) scale(${sc},-${sc})"><path d="${d}" fill="${col}" fill-rule="nonzero"/>${withComb ? `<g stroke="#e0457b" stroke-width="1.2">${comb(d)}</g>` : ''}</g>`;
[[106, 'Black'], [78, 'Regular'], [53, 'Light']].forEach(([s, name], i) => {
  const x = 40 + i * 260;
  svg += `<text x="${x}" y="30" font-family="Helvetica" font-size="15" fill="#666">${name}</text>`;
  svg += cell(E.outline('k', s), x, 440, '#a5a5aa', true);
  svg += cell({ 106: black, 78: regular, 53: light }[s], x, 900, '#1d1d1f', true);
});
svg += `<text x="820" y="260" font-family="Helvetica" font-size="15" fill="#666">k now</text><text x="820" y="720" font-family="Helvetica" font-size="15" fill="#666">k drawn with rules</text>`;
fs.writeFileSync('/tmp/k.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="960" height="960"><rect width="100%" height="100%" fill="#f6f6f7"/>${svg}</svg>`);
