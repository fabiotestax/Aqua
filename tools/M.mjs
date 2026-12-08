// The capital M, drawn as one outline with designed joins (8 December 2026).
//
// Rules, from type-design practice and Aqua's capitals:
//  - the capital's stems (1.20 s), corners 0.20 s at the top and 0.30 s at the feet;
//  - the diagonals are a little lighter than the stems, and taper toward the vertex, so the
//    point where they meet never reads as a dark spot;
//  - the vertex is cut flat and sits a little above the baseline, as in many geometric sans;
//  - the three pockets of white (the two under the diagonals and the one between them) are
//    balanced, and each acute crotch keeps a small open round;
//  - the diagonals leave the stems from a flat top wider than the stem, so the top joins are
//    corners of the cut, not pinches;
//  - outside edges fixed at every weight; one point structure.
//
//   node tools/M.mjs     writes /tmp/M.json and /tmp/M.svg (now | drawn with rules, with curvature combs)
import { createRequire } from 'module';
import fs from 'fs';
import { comb } from './comb.mjs';
const require = createRequire(import.meta.url);
const E = require('../aqua/engine.js');
const K = E.KIT;
const CAP = 715;

const RULE = {
  W: 600,
  thick: [0.88, 0.54], // the diagonal's thickness near the top, across the stroke, of the capital stem:
                       // at Light, at Black (heavier weights have less room, so the diagonals give way)
  taper: 0.74,    // and near the vertex, of that
  leave: 1.45,    // the diagonal's underside leaves the stem this many stems under the cap
  vertex: 0.07,   // the vertex sits this part of the cap above the baseline
  flat: 0.36,     // the vertex is cut flat, this many stems wide
  rApex: 0.16, rPocket: 0.16,   // the acute crotches stay open: small rounds, in stems
};

function M(s, R = RULE) {
  const bs = K.capStem(s), r = K.CAPR(s), W = R.W, cx = W / 2;
  const yV = R.vertex * CAP, VL = [cx - R.flat * s / 2, yV], VR = [cx + R.flat * s / 2, yV];
  const Q = [bs, CAP - R.leave * s], Q2 = [W - bs, CAP - R.leave * s];
  // the diagonal is drawn by its thickness across: its underside runs from Q to the vertex, its
  // upper side is set off from that by the thickness, less toward the vertex (the taper)
  const d = K.nrm([VL[0] - Q[0], VL[1] - Q[1]]), nn = [-d[1], d[0]];          // normal, up and to the right
  const tT = (R.thick[0] + (R.thick[1] - R.thick[0]) * (s - 53) / 53) * bs, tB = tT * R.taper;
  const U1 = [Q[0] + nn[0] * tT, Q[1] + nn[1] * tT], U2 = [VL[0] + nn[0] * tB, VL[1] + nn[1] * tB];
  const du = K.nrm([U2[0] - U1[0], U2[1] - U1[1]]);
  const T = K.isect(U1, du, [0, CAP], [1, 0]), T2 = [W - T[0], CAP];
  const VI = K.isect(U1, du, [cx, 0], [0, 1]);
  return K.poly([[0, 0], [bs, 0], Q, VL, VR, Q2, [W - bs, 0], [W, 0], [W, CAP], T2, VI, T, [0, CAP]],
                [r.f, r.f, R.rPocket * s, r.f, r.f, R.rPocket * s, r.f, r.f, r.t, r.t, R.rApex * s, r.t, r.t]);
}

const black = M(106), regular = M(78), light = M(53);
const n = d => (d.match(/C/g) || []).length;
console.log('points', n(black), n(regular), n(light), E.sameSkeleton(black, light).ok ? 'same structure' : 'MISMATCH');
fs.writeFileSync('/tmp/M.json', JSON.stringify({ black, light, regular }));
const sc = 0.4, f = v => +v.toFixed(2); let svg = '';
const cell = (d, x, y, col) => `<g transform="translate(${x},${y}) scale(${sc},-${sc})"><path d="${d}" fill="${col}"/><g stroke="#e0457b" stroke-width="1.4">${comb(d)}</g></g>`;
[[106, 'Black'], [78, 'Regular'], [53, 'Light']].forEach(([s, name], i) => {
  const x = 30 + i * 280;
  svg += `<text x="${x}" y="28" font-family="Helvetica" font-size="15" fill="#666">${name}</text>`;
  svg += cell(E.outline('M', s), x, 350, '#a5a5aa');
  svg += cell({ 106: black, 78: regular, 53: light }[s], x, 720, '#1d1d1f');
});
svg += `<text x="880" y="200" font-family="Helvetica" font-size="15" fill="#666">M now</text><text x="880" y="570" font-family="Helvetica" font-size="15" fill="#666">M drawn with rules</text>`;
fs.writeFileSync('/tmp/M.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="760"><rect width="100%" height="100%" fill="#f6f6f7"/>${svg}</svg>`);
