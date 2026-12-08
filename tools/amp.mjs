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
  return [
    P(532, 18 + 0.3 * s, -0.60, 0.80, 0.30, 0.30),                 // the foot
    P(196 + lean, 468, -0.60, 0.80, 0.36, 0.30),                    // the diagonal reaches the loop
    P(loopL, 585, 0, 1, 0.42, 0.40),                                // the loop's left
    P(230, loopTop, 1, 0, 0.55, 0.55),                              // its top
    P(loopR, 590, 0, -1, 0.42, 0.42),                               // its right
    P(246, 438, -0.80, -0.60, 0.40, 0.40),                          // crossing back, down to the left
    P(bowlL, 205, 0, -1, 0.45, 0.45),                               // the lower bowl's left
    P(232, bowlBot, 1, 0, 0.55, 0.55),                              // its bottom
    P(v.armX || 455, 175, 0.50, 0.87, 0.45, 0.40),                  // rising to the right
    P((v.armX || 455) + 28, v.armY || 330, 0.12, 0.99, 0.30, 0.30), // the arm's end, cut
  ];
}
// width: the family's contrast, a little lighter where the stroke crosses itself (it never clogs)
function width(s) {
  const t = th(s), w = aw(s);
  return (u, n) => (t + (w - t) * Math.abs(n[0])) * (1 - 0.10 * Math.exp(-Math.pow((u - 0.47) / 0.05, 2)));
}
// two strokes, each a simple outline: the diagonal and the loop (nodes 0–4), then the crossing,
// the bowl and the arm (nodes 4–9); they overlap at the loop's right, so they read as one
function amp(s, v) {
  const c = centre(s, v), wf = width(s);
  const A = K.strokePath(c.slice(0, 6), (u, n) => wf(u * 0.5, n)), B = K.strokePath(c.slice(4), (u, n) => wf(0.5 + u * 0.5, n));
  return [A, B];
}
const build = v => {
  const Bs = amp(106, v), Ls = amp(53, v); let black = '', light = '', points = 0;
  for (let i = 0; i < Bs.length; i++) {
    if (process.env.RAW) { black += Bs[i]; light += Ls[i]; continue; }
    const o = { tol: 0.8, corner: 60, span: 6 }, b = E.simplifyPath(Bs[i], o), l = E.simplifyPath(Ls[i], o, b.plan);
    black += b.d; light += l.d; points += (b.d.match(/C/g) || []).length;
  }
  return { black, light, points };
};
const out = { a: build({}), b: build({ armX: 470, armY: 300 }) };
console.log('a', out.a.points, 'b', out.b.points);
fs.writeFileSync('/tmp/amp.json', JSON.stringify(out));
let svg = '';
[out.a.black, out.a.light].forEach((d, i) => { svg += `<g transform="translate(${30 + i * 460},560) scale(0.7,-0.7)"><path d="${d}" fill-rule="nonzero"/></g>`; });
fs.writeFileSync('/tmp/amp.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="940" height="600"><rect width="100%" height="100%" fill="#fff"/>${svg}</svg>`);
