// Aqua — the typeface as a plain module.
//
// Everything that draws a glyph lives here: the contrast law, the shared primitives, one
// buildX(s) per parametric glyph, the anisotropic offset for the g, the drawn masters and
// their interpolation, the spacing tables, the SVG export and the reimport diff.
// Aqua.dc.html and the Studio both load this file; neither owns any geometry of its own.
//
// Loads as a classic <script> (window.AquaEngine) and as a CommonJS module (require).
// No dependencies. Only samplePath() touches the DOM, and only when called.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.AquaEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
'use strict';
const SRC = "M254 -174Q214 -173 176.0 -161.5Q138 -150 108.0 -131.0Q78 -112 62.5 -88.0Q47 -64 53 -39Q60 -10 95 15Q108 25 121.5 33.5Q135 42 134 50Q134 58 122.5 64.5Q111 71 99 79Q75 93 59.0 110.0Q43 127 42 145Q41 163 55.5 181.5Q70 200 92 215Q105 224 117.0 232.0Q129 240 129 249Q130 258 120.0 268.0Q110 278 100 289Q66 325 63 362Q61 391 76.0 420.0Q91 449 118.0 473.5Q145 498 179.0 512.5Q213 527 249 528Q285 529 319.5 515.0Q354 501 381.0 477.0Q408 453 423.0 423.5Q438 394 436 363Q434 327 409.0 294.0Q384 261 347.0 239.5Q310 218 273 217Q264 216 255.0 217.0Q246 218 237 220Q228 221 219.0 222.5Q210 224 201 223Q185 220 169.0 209.5Q153 199 142.5 184.0Q132 169 133 155Q133 138 148.0 124.0Q163 110 185.0 101.5Q207 93 227 91Q239 90 249.5 91.5Q260 93 271 94Q282 96 293.5 97.0Q305 98 316 97Q351 95 385.5 74.5Q420 54 443.5 24.5Q467 -5 470 -36Q473 -74 442.5 -106.0Q412 -138 361.5 -157.0Q311 -176 254 -174ZM250 465Q215 465 190.5 438.5Q166 412 166 375Q166 338 190.5 311.5Q215 285 250 285Q285 285 309.5 311.5Q334 338 334 375Q334 412 309.5 438.5Q285 465 250 465ZM261 28Q218 28 187.5 6.0Q157 -16 157 -47Q157 -78 187.5 -100.0Q218 -122 261 -122Q304 -122 334.5 -100.0Q365 -78 365 -47Q365 -16 334.5 6.0Q304 28 261 28Z";

const REF22 = "M132.9 49.1C132.9 95 42.5 93.5 42.5 147.8C42.5 201.2 128.2 203.3 128.2 251.7C128.2 298.4 63.1 319.9 63.1 370.4C63.1 462.6 171.1 527.9 254.3 527.9C337.4 527.9 436 460 436 370.5C436 263.1 326 219.7 237.6 219.7C197.7 219.7 133.5 213.4 133.5 157.6C133.5 110.7 198.2 90.8 236 90.8C258.8 90.8 281.1 97.3 304 97.3C376.9 97.3 470 36.7 470 -42.9C470 -137.7 340.3 -174.1 264.7 -174.1C195.5 -174.1 51.8 -146 51.8 -54.3C51.8 -2 132.9 4.6 132.9 49.1ZM250 465C202.1 465 166 421.2 166 375C166 328.8 202.1 285 250 285C297.9 285 334 328.8 334 375C334 421.2 297.9 465 250 465ZM261 28C217.4 28 157 4.5 157 -47C157 -98.5 217.4 -122 261 -122C304.6 -122 365 -98.5 365 -47C365 4.5 304.6 28 261 28Z";

const REF28 = "M82.5 -111.6C66.3 -96.3 51.3 -76.4 51.3 -53.1C51.3 -19.3 78.7 3.5 103.8 21.6C112.5 27.8 134.1 36.7 134.1 49.2C134.1 61.8 116.7 67.6 107.9 73.2C81.9 89.7 41.9 111.7 41.9 147.3C41.9 179.6 74.9 202.9 98.4 219.4C109.2 227 129.1 235 129.1 250.4C129.1 265.7 108.4 279.4 99.1 289.9C79.5 312.3 62.8 337.8 62.8 368.7C62.8 460.4 171.4 528.1 254.1 528.1C336.1 528.1 436.2 459 436.2 370.3C436.2 285.4 343.2 216.5 263.6 216.5C244.9 216.5 226.9 223.4 208.3 223.4C177.3 223.4 132.9 191.2 132.9 157.9C132.9 112.3 198.6 90.6 236 90.6C259.1 90.6 281.7 97.5 304.8 97.5C375.2 97.5 470.3 34.6 470.3 -42.7C470.3 -73.3 452.5 -98.3 430.2 -117.7C385.7 -156.3 323.5 -174.2 265.4 -174.2C202 -174.2 129.8 -156.2 82.5 -111.6ZM250 465C201.6 465 166 421.6 166 375C166 328.4 201.6 285 250 285C298.4 285 334 328.4 334 375C334 421.6 298.4 465 250 465ZM261 28C217.8 28 157 4.5 157 -47C157 -98.5 217.8 -122 261 -122C304.2 -122 365 -98.5 365 -47C365 4.5 304.2 28 261 28Z";

// Contrast is a function of weight, not a constant. As the stem thins the horizontals thin
// FASTER than the verticals, so the light cuts keep the drawn, watery character instead of
// flattening into a geometric sans. thin/stem runs 0.49 at Black to 0.35 at Regular
// (the curve is defined down to 0.28 so the axis can be extended later without a refit).
const thinRatio = s => 0.28 + 0.21 * (Math.max(26, Math.min(106, s)) - 26) / 80;
const contrastK = s => thinRatio(s) / 0.49;
const CONTRAST = 0.50;
// One angle for the whole family: every cut terminal climbs 0.34 to the right across its
// own stem, so the h, the exclam and anything derived from them share a single slope.
const SLANT = 0.34;
const SL = (() => { const L = Math.hypot(1, SLANT); return [1 / L, SLANT / L]; })();
// shallow down-left tangent used where the a's sole hands over to the bowl's underside
const TUCK = (() => { const L = Math.hypot(1, 0.30); return [-1 / L, -0.30 / L]; })();

// Solved against the polished outline so the neck holds its 0.65 ratio to the stem.
const NECK_TABLE = [[0, 1], [11, 0.573], [19, 0.571], [26, 0.575], [33, 0.574], [39, 0.576]];
function neckComp(d) {
  if (d <= 0) return 1;
  for (let i = 1; i < NECK_TABLE.length; i++) {
    const [x0, y0] = NECK_TABLE[i-1], [x1, y1] = NECK_TABLE[i];
    if (d <= x1) return y0 + (y1 - y0) * (d - x0) / (x1 - x0);
  }
  return NECK_TABLE[NECK_TABLE.length - 1][1];
}
const inNeck = p => p[0] < 250 && p[1] > 20 && p[1] < 280;

function offsetPath(d0, amount, fixNeck) {
  const tk = d0.match(/[MCZ]|-?[\d.]+/g);
  const cs = []; let cur = null, c = null, i = 0;
  while (i < tk.length) {
    const t = tk[i];
    if (t === 'M') { cur = [+tk[i+1], +tk[i+2]]; c = { segs: [] }; cs.push(c); i += 3; }
    else if (t === 'C') {
      c.segs.push([cur, [+tk[i+1], +tk[i+2]], [+tk[i+3], +tk[i+4]], [+tk[i+5], +tk[i+6]]]);
      cur = [+tk[i+5], +tk[i+6]]; i += 7;
    } else i++;
  }
  const sub = (a, b) => [a[0]-b[0], a[1]-b[1]], add = (a, b) => [a[0]+b[0], a[1]+b[1]];
  const mul = (a, s) => [a[0]*s, a[1]*s], len = a => Math.hypot(a[0], a[1]);
  const unit = a => { const l = len(a) || 1; return [a[0]/l, a[1]/l]; };
  const f = v => Math.round(v*10)/10;
  let out = '';
  cs.forEach(cc => {
    const segs = cc.segs, n = segs.length;
    const tan = segs.map(S => { let t = sub(S[1], S[0]); if (len(t) < 1e-6) t = sub(S[3], S[0]); return unit(t); });
    const comp = fixNeck === false ? 1 : neckComp(amount);
    // horizontals thin faster than verticals, and the gap widens as the weight drops. The
    // neck band keeps the flat 0.50 it was solved against, so its 0.65 ratio still holds.
    const CH = Math.max(0.5, 0.80 - 0.0058 * amount);
    const A = segs.map((S, k) => {
      const t = tan[k], nk = inNeck(S[0]);
      const c = nk ? CONTRAST : CH;
      let fac = c + (1 - c) * Math.abs(t[1]);
      if (nk) fac *= comp;
      return add(S[0], mul([t[1], -t[0]], amount * fac));
    });
    const nu = segs.map((S, k) => {
      const a = A[k], b = A[(k+1) % n];
      const ratio = len(sub(b, a)) / (len(sub(S[3], S[0])) || 1);
      const t1 = unit(sub(S[1], S[0])), t2 = unit(sub(S[2], S[3]));
      return [a, add(a, mul(t1, len(sub(S[1], S[0])) * ratio)), add(b, mul(t2, len(sub(S[2], S[3])) * ratio)), b];
    });
    out += `M${f(nu[0][0][0])} ${f(nu[0][0][1])}`;
    nu.forEach(S => { out += `C${f(S[1][0])} ${f(S[1][1])} ${f(S[2][0])} ${f(S[2][1])} ${f(S[3][0])} ${f(S[3][1])}`; });
    out += 'Z';
  });
  return out;
}

const H_PATH = "M106 698C106 652.1 106 606.1 106 560.2C106 510.5 120.3 470.1 138 470.1C204.3 470.1 204.3 528 258.5 528C325.1 528 379 474.1 379 407.5C379 289.3 379 171.2 379 53C379 23.7 355.3 0 326 0C296.7 0 273 23.7 273 53C273 158.1 273 263.1 273 368.2C273 414.3 235.6 451.7 189.5 451.7C143.4 451.7 106 414.3 106 368.2C106 263.1 106 158.1 106 53C106 23.7 82.3 0 53 0C23.7 0 0 23.7 0 53C0 268 0 483 0 698C0 727.3 23.7 751 53 751C82.3 751 106 727.3 106 698Z";

const A_PATH = "M192 528C290.3 528 370 480.5 370 422C370 321.3 370 220.7 370 120C370 49.9 273.9 -7 155.4 -7C69.6 -7 0 59.7 0 142C0 223.7 86.6 289.8 193.4 289.8C230.7 289.8 261 341.9 261 406.1C261 430.2 190.9 443.2 104.4 443.2C81 443.2 62 462.2 62 485.6C62 509 81 528 104.4 528C133.6 528 162.8 528 192 528ZM109 141.4C109 95.7 146.8 58.7 193.4 58.7C240 58.7 277.8 96.5 277.8 143.1C277.8 150.8 277.8 158.5 277.8 166.2C277.8 198.2 240 224.1 193.4 224.1C146.8 224.1 109 187.1 109 141.4Z";

const EXCL_PATH = "M4 698C4 727.3 27.7 751 57 751C86.3 751 110 727.3 110 698C110 551.3 110 404.7 110 258C110 228.7 86.3 205 57 205C27.7 205 4 228.7 4 258C4 404.7 4 551.3 4 698ZM0.8 56.2C0.8 87.2 26 112.4 57 112.4C88 112.4 113.2 87.2 113.2 56.2C113.2 25.2 88 0 57 0C26 0 0.8 25.2 0.8 56.2Z";

// ink width and left edge shrink predictably: every horizontal extreme has a vertical
// tangent, so it moves by exactly the offset — except the g's left edge, which is inside
// the compensated neck band.
const WORD = [
  { key: 'h', p: H_PATH, w0: 379.1, minX0: 0, neck: false, extra: 0 },
  { key: 'a', p: A_PATH, w0: 370.4, minX0: 0, neck: false, extra: 0 },
  { key: 'g', p: null,   w0: 427.5, minX0: 42.5, neck: true, extra: 0 },
  { key: '!', p: EXCL_PATH, w0: 112, minX0: 0, neck: false, extra: 10 }
];

// Glyphs are CONSTRUCTED at each weight, not offset from the Black master. Terminals are
// true semicircular caps of radius s/2, so they stay round all the way down instead of
// shrinking to spikes. Every point sits on an extremum; every handle is the circle
// constant on quarter turns, so a lump cannot occur.
const KC = 0.5523, fx = v => Math.round(v * 10) / 10;
const TV = [0, 1], TVd = [0, -1], THr = [1, 0], THl = [-1, 0];
function contour(P) {
  let out = `M${fx(P[0].p[0])} ${fx(P[0].p[1])}`;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length];
    // a point may carry a separate INCOMING tangent (tin) — that is the only way to put a
    // real corner in the outline (the slant-cut terminal needs one)
    const bt = b.tin || b.t;
    const t0 = a.t, t1 = [-bt[0], -bt[1]];
    const dx = b.p[0] - a.p[0], dy = b.p[1] - a.p[1];
    const collinear = Math.abs(t0[0] * (-t1[0]) + t0[1] * (-t1[1]) - 1) < 1e-6;
    const chordPar = Math.abs(t0[0] * dy - t0[1] * dx) < 0.01;
    const perp = Math.abs(t0[0] * t1[0] + t0[1] * t1[1]) < 0.5;
    let h0, h1;
    if (collinear && chordPar) { h0 = h1 = Math.hypot(dx, dy) / 3; }
    else if (perp) { h0 = KC * Math.abs(t0[0] ? dx : dy); h1 = KC * Math.abs(t1[0] ? dx : dy); }
    // (floor applied below — a zero-length handle has an undefined tangent and breaks
    //  interpolation, so no handle may fall under 15% of its own chord)
    else {
      // S-curve. Scale off the tangent axis, but never below half the chord — otherwise a
      // chord running perpendicular to its own tangents collapses the handles to a cusp.
      const sp = Math.max(Math.abs(t0[0] ? dx : dy), Math.hypot(dx, dy) * 0.5);
      h0 = (a.k0 ?? 0.55) * sp; h1 = (b.k1 ?? 0.45) * sp;
    }
    const floor = Math.hypot(dx, dy) * 0.15;
    h0 = Math.max(h0, floor); h1 = Math.max(h1, floor);
    // an explicit handle length wins over the solver — that is how a true circular fillet
    // on a diagonal join is expressed (see corner())
    if (a.hx != null) h0 = a.hx;
    if (b.hn != null) h1 = b.hn;
    out += `C${fx(a.p[0] + t0[0] * h0)} ${fx(a.p[1] + t0[1] * h0)} ${fx(b.p[0] + t1[0] * h1)} ${fx(b.p[1] + t1[1] * h1)} ${fx(b.p[0])} ${fx(b.p[1])}`;
  }
  return out + 'Z';
}
// A stem, top and bottom, shared by h/n/b/u/m/w so every one of them ends the same way:
// the ascender is an angled cut on SLANT with softened corners, the foot is a rounded
// square — a flat sole with generous corners, not a semicircular cap.
function cutTop(x0, s, asc) {
  const fr = 0.34 * s, fr2 = 0.28 * s, ascL = asc - SLANT * s;
  return [
    { p: [x0, ascL - fr], t: TV },
    { p: [x0 + fr * SL[0], ascL + fr * SL[1]], t: SL },
    { p: [x0 + s - fr2 * SL[0], asc - fr2 * SL[1]], t: SL }];
}
function foot(x0, s) {
  const rb = 0.30 * s;
  return [
    { p: [x0 + s, rb], t: TVd }, { p: [x0 + s - rb, 0], t: THl },
    { p: [x0 + rb, 0], t: THl }, { p: [x0, rb], t: TV }];
}
// the arch that carries h, n, m and (mirrored) u. armX/armY set where it leaves the stem,
// oaX/oaY its crown; the crown is a horizontal, so it takes the weight's contrast.
function arch(x0, s, W, k, xh, ov) {
  const armY = xh - 0.48 * s, armX = x0 + s + 32;
  const oaY = xh + ov, oaX = (armX + x0 + W) / 2, iaY = oaY - 0.72 * s * k, iaX = x0 + W / 2;
  const spring = iaY - (W - 2 * s) / 2;
  return { armY, armX, oaY, oaX, iaY, iaX, spring };
}
function buildH(s) {
  const asc = 751, xh = 521, ov = 7, W = 379, k = contrastK(s), fr2 = 0.28 * s;
  const A = arch(0, s, W, k, xh, ov), rise = 0.85 * s;
  return contour([
    { p: [s, asc - fr2], t: TVd }, { p: [s, Math.min(A.armY + rise, asc - fr2 - 1)], t: TVd },
    { p: [A.armX, A.armY], t: THr, k0: 0.55 }, { p: [A.oaX, A.oaY], t: THr, k1: 0.45 },
    { p: [W, A.oaY - (W - A.oaX)], t: TVd },
    ...foot(W - s, s),
    { p: [W - s, A.spring], t: TV },
    { p: [A.iaX, A.iaY], t: THl }, { p: [s, A.spring], t: TVd },
    ...foot(0, s),
    ...cutTop(0, s, asc)]);
}
function buildA(s) {
  const xh = 521, ov = 7, W = 370, top = xh + ov, bot = -ov;
  // The outer silhouette is FIXED — no term below depends on s. Only the inner edges move,
  // each one offset from its own outer edge by the stroke it carries, so every weight is the
  // same shape eroded by ink and the masters interpolate without any compensation table.
  const bowlTop = 285, ltx = 118, tx = 62, lean = 106 - s;
  // The shoulder's turn eases wider than the stroke as the weight drops, and the arm's top
  // edge runs all the way to where that turn begins — so the shoulder is a TRUE quarter
  // circle. Holding the apex at a fixed x made it a flattened ellipse that broke into a
  // visible corner where it met the stem.
  const shR = s + 0.45 * lean, shX = W - shR;
  // the stem stops short of the baseline in a small squared foot and the bowl tucks under it
  // — the flick the artwork ends on. Outer geometry, so it is identical at every weight.
  const tipY = 44, tipR = 40, k = contrastK(s);
  const armTt = 0.62 * s * k;        // arm at the terminal = the thin stroke
  const rise = 0.24 * s;             // arm top climbs from terminal to shoulder, so the arm
  const underY = top - rise - armTt; // tapers by its top edge while the underside stays flat
  // the arm narrows toward the terminal, then stops in a true semicircle:
  // no cut, no corner anywhere on the a
  const capR = armTt / 2;  // the arm's top edge leaves the terminal on the chord to the shoulder, so the climb is one
  // monotone arc — leaving it horizontal made it run flat and then hump into the shoulder
  const TOPT = (() => { const L = Math.hypot(shX - tx - capR, rise); return [(shX - tx - capR) / L, rise / L]; })();
  const inX = W - s;                 // stem inner edge = aperture's right wall
  // Aperture is a parallel slot, not a lens: a straight run of inner edge with a rounded
  // corner at each end. The old single tangency point pinched it shut as the stroke thinned.
  const slot = underY - bowlTop;
  // The arm does not turn a corner into the stem, it pours into it: the aperture's top turn
  // is a large sweep taken off the slot's own height, so the inside answers the outer
  // shoulder instead of reading as a right angle with a small fillet on it.
  const cr = Math.min(0.62 * slot, 0.45 * (inX - tx - capR));
  // the aperture's floor is one continuous arch from the bowl's left shoulder up into the
  // stem — a flat run across the top of the bowl is what made the light weights read squared
  const cr2 = Math.min(0.30 * s + 26, 0.45 * slot);
  // Counter = the bowl inset by its own walls. It is a TRUE ELLIPSE (four points, circle
  // constant on every quarter) so it can never read squared — a circle at Black, opening
  // toward the lower left as the stroke thins, exactly as the artwork does.
  // The side walls ease off the stroke as the weight drops, which keeps the counter close
  // to round instead of letting the fixed outer width stretch it wide.
  const cl = s + 0.10 * lean, crF = W - 0.87 * s - 0.18 * lean;
  // a touch of lift on the bottom wall at the light end keeps the bowl from pinching
  // where the counter passes the tuck
  const cb = bot + 0.62 * s * k + 0.06 * lean, ct = bowlTop - 0.54 * s * k;
  const cmx = (cl + crF) / 2, cmy = (cb + ct) / 2;

  return contour([
    { p: [tx + capR, top - rise], t: TOPT },
    { p: [shX, top], t: THr },
    { p: [W, top - shR], t: TVd },
    { p: [W, tipY + tipR], t: TVd },
    { p: [W - tipR, tipY], t: THl },
    { p: [286, 6], t: TUCK, k0: 0.34 },
    { p: [0.42 * W, bot], t: THl },
    { p: [0, 150], t: TV },
    { p: [ltx, bowlTop], t: THr },
    { p: [inX, bowlTop + cr2], t: TV },
    { p: [inX, underY - cr], t: TV },
    { p: [inX - cr, underY], t: THl },
    { p: [tx + capR, underY], t: THl },
    { p: [tx, underY + capR], t: TV }])
    + contour([
    { p: [cl, cmy], t: TVd }, { p: [cmx, cb], t: THr },
    { p: [crF, cmy], t: TV }, { p: [cmx, ct], t: THl }]);
}
function buildExcl(s) {
  const asc = 751, w = s / 2, cx = w + 4, yB = 205, r = 0.53 * s;
  const x0 = cx - w, rb = 0.30 * s, fr2 = 0.28 * s;
  // same cut top and rounded-square sole as the h, lifted to the bar's baseline
  const sole = foot(x0, s).map(p => ({ ...p, p: [p.p[0], p.p[1] + yB] }));
  return contour([
    { p: [x0 + s, asc - fr2], t: TVd }, ...sole, ...cutTop(x0, s, asc)])
    + contour([{ p: [cx - r, r], t: TV }, { p: [cx, 2 * r], t: THr },
               { p: [cx + r, r], t: TVd }, { p: [cx, 0], t: THl }]);
}

// ── Derived from the h ────────────────────────────────────────────────────────
// Everything below reuses the h's three parts: cutTop for the terminal, foot for the
// sole, arch for the shoulder. No new proportions are invented — only where those
// parts are placed.

// n: the h with the ascender taken off. The stem's cut terminal now sits on the
// x-height and the shoulder springs straight off it.
function buildN(s) {
  const xh = 521, ov = 7, W = 379, k = contrastK(s);
  const A = arch(0, s, W, k, xh, ov);
  return contour([
    { p: [A.oaX, A.oaY], t: THr, k1: 0.45 },
    { p: [W, A.oaY - (W - A.oaX)], t: TVd },
    ...foot(W - s, s),
    { p: [W - s, A.spring], t: TV },
    { p: [A.iaX, A.iaY], t: THl },
    { p: [s, A.spring], t: TVd },
    ...foot(0, s),
    ...cutTop(0, s, xh).map((p, i) => i === 2 ? { ...p, k0: 0.30 } : p)]);
}

// b: the h's ascender and shoulder, with the shoulder's joint mirrored at the
// baseline to close the bowl. Counter is an ellipse, like the a's.
function buildB(s) {
  const asc = 751, xh = 521, ov = 7, W = 379, k = contrastK(s), fr2 = 0.28 * s;
  const top = xh + ov, bot = -ov, th = 0.72 * s * k;
  const rB = Math.min(0.48 * (W - s), 0.44 * (top - bot));
  const jf = 0.34 * s, rb = 0.30 * s;
  const cl = s, cr = W - s, cb = bot + th, ct = top - th;
  const rc = Math.min((cr - cl) / 2, (ct - cb) / 2);
  return contour([
    { p: [s, asc - fr2], t: TVd },
    { p: [s, top + 1.05 * jf], t: TVd },
    // the flick: the bowl leaves the stem on a small ledge before it settles onto its own
    // top edge, which is the droplet the artwork hangs on every joint
    { p: [s + jf, top + 0.16 * s], t: THr },
    { p: [s + 2.1 * jf, top], t: THr },
    { p: [W - rB, top], t: THr },
    { p: [W, top - rB], t: TVd },
    { p: [W, bot + rB], t: TVd },
    { p: [W - rB, bot], t: THl },
    { p: [s + jf, bot], t: THl },
    { p: [s, bot + jf], t: THl },
    { p: [s - jf, bot], t: THl },
    { p: [rb, bot], t: THl },
    { p: [0, bot + rb], t: TV },
    ...cutTop(0, s, asc)])
    + contour([
      { p: [cl, cb + rc], t: TVd }, { p: [cl + rc, cb], t: THr },
      { p: [cr - rc, cb], t: THr }, { p: [cr, cb + rc], t: TV },
      { p: [cr, ct - rc], t: TV }, { p: [cr - rc, ct], t: THl },
      { p: [cl + rc, ct], t: THl }, { p: [cl, ct - rc], t: TVd }]);
}
function buildD(s) { return flipPath(buildB(s), 379, null); }

// u: the n's bowl, righted. Symmetric rather than a flipped n — the shoulder's spur
// only makes sense hanging off a stem, not holding one up — so both stems take the
// cut terminal and the bowl is a true half-round.
function buildU(s) {
  const xh = 521, ov = 7, W = 379, k = contrastK(s), fr2 = 0.28 * s;
  const cx = W / 2, ro = -ov + cx, ib = -ov + 0.72 * s * k, ri = ib + (cx - s);
  return contour([
    ...cutTop(0, s, xh),
    { p: [s, xh - fr2], t: TVd }, { p: [s, ri], t: TVd },
    { p: [cx, ib], t: THr },
    { p: [W - s, ri], t: TV },
    ...cutTop(W - s, s, xh),
    { p: [W, xh - fr2], t: TVd }, { p: [W, ro], t: TVd },
    { p: [cx, -ov], t: THl }, { p: [0, ro], t: TV }]);
}

// m: two of the n's arches on a compressed width, meeting in a valley the same depth
// as the n's own shoulder joint.
function buildM(s) {
  const xh = 521, ov = 7, Wa = 330, k = contrastK(s), oaY = xh + ov;
  const x1 = Wa - s, Wm = 2 * Wa - s;
  const A1 = arch(0, s, Wa, k, xh, ov), A2 = arch(x1, s, Wa, k, xh, ov);
  return contour([
    { p: [A1.oaX, oaY], t: THr, k1: 0.45 },
    { p: [(x1 + s + A2.armX) / 2, A1.armY], t: THr, k0: 0.5, k1: 0.5 },
    { p: [A2.oaX, oaY], t: THr, k1: 0.45 },
    { p: [Wm, oaY - (Wm - A2.oaX)], t: TVd },
    ...foot(Wm - s, s),
    { p: [Wm - s, A2.spring], t: TV },
    { p: [A2.iaX, A2.iaY], t: THl },
    { p: [x1 + s, A2.spring], t: TVd },
    ...foot(x1, s),
    { p: [x1, A1.spring], t: TV },
    { p: [A1.iaX, A1.iaY], t: THl },
    { p: [s, A1.spring], t: TVd },
    ...foot(0, s),
    ...cutTop(0, s, xh).map((p, i) => i === 2 ? { ...p, k0: 0.30 } : p)]);
}

// w: the m turned over — two of the u's bowls on the m's width, meeting under a
// middle stem. Three cut terminals across the top, no feet.
function buildW(s) {
  const xh = 521, ov = 7, Wu = 330, k = contrastK(s), fr2 = 0.28 * s;
  const Wm = 2 * Wu - s, c1 = Wu / 2, c2 = Wm - Wu / 2, xp = Wu - s / 2;
  // The two bowls are circles of one radius, and the middle stem stands where they would
  // cross: the peak is that crossing height, so the junction carries the bowls' own weight.
  // Landing them on the stem's edges instead made the wall taper to nothing as it rose.
  // Each bowl is the u's bowl, whole: same radius, same counter. They overlap under the
  // middle stem and the letter's vertex is exactly where the two circles cross, so the wall
  // keeps the u's thickness right through the junction instead of tapering into it.
  const R = Wu / 2, ro = -ov + R, ib = -ov + 0.72 * s * k, ri = ib + (R - s);
  const dxj = (Wu - s) / 2, hy = Math.sqrt(R * R - dxj * dxj), yj = ro - hy;
  const TJa = [-hy / R, -dxj / R], TJb = [-hy / R, dxj / R], kj = 0.39;
  return contour([
    ...cutTop(0, s, xh),
    { p: [s, xh - fr2], t: TVd }, { p: [s, ri], t: TVd },
    { p: [c1, ib], t: THr },
    { p: [Wu - s, ri], t: TV },
    ...cutTop(Wu - s, s, xh),
    { p: [Wu, xh - fr2], t: TVd }, { p: [Wu, ri], t: TVd },
    { p: [c2, ib], t: THr },
    { p: [Wm - s, ri], t: TV },
    ...cutTop(Wm - s, s, xh),
    { p: [Wm, xh - fr2], t: TVd }, { p: [Wm, ro], t: TVd },
    { p: [c2, -ov], t: THl, k0: kj },
    { p: [xp, yj], t: TJa, tin: TJb, k0: kj, k1: kj },
    { p: [c1, -ov], t: THl, k1: kj }, { p: [0, ro], t: TV }]);
}

// ── Three more parts ──────────────────────────────────────────────────────────
// cutBot is cutTop turned over: the same 0.34 slope, so a stroke that ends pointing DOWN
// (the r's arm) is cut on the family angle rather than rounded off.
function cutBot(x0, s, base) {
  const fr = 0.34 * s, fr2 = 0.28 * s, hi = base + SLANT * s, nSL = [-SL[0], -SL[1]];
  return [
    { p: [x0 + s, hi + fr], t: TVd },
    { p: [x0 + s - fr * SL[0], hi - fr * SL[1]], t: nSL },
    { p: [x0 + fr2 * SL[0], base + fr2 * SL[1]], t: nSL }];
}
// A true circular fillet between two straight edges: trim each by r/tan(θ/2) and hand
// contour() the exact handle length. The generic solver assumes axis-aligned tangents, so
// on a diagonal join — the v's vertex, the s has none, the t's bar does — it would guess a
// quarter ellipse and put a visible flat on the inside of the turn.
function corner(V, d1, d2, r) {
  const dot = -(d1[0] * d2[0] + d1[1] * d2[1]);
  const ang = Math.acos(Math.max(-1, Math.min(1, dot)));
  const L = r / Math.tan(ang / 2), h = (4 / 3) * Math.tan((Math.PI - ang) / 4) * r;
  return [
    { p: [V[0] - d1[0] * L, V[1] - d1[1] * L], t: d1, hx: h },
    { p: [V[0] + d2[0] * L, V[1] + d2[1] * L], t: d2, tin: d2, hn: h }];
}
function isect(p, d, q, e) {
  const rx = q[0] - p[0], ry = q[1] - p[1], det = -d[0] * e[1] + e[0] * d[1];
  const a = (-rx * e[1] + e[0] * ry) / det;
  return [p[0] + d[0] * a, p[1] + d[1] * a];
}
const nrm = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };

// The s is the one letter with no straight edge and no extremum to hang a corner on, so it
// is drawn as a CENTRELINE with a width rule rather than as an outline. Width follows the
// normal: s where the stroke stands up, thin where it lies down — the same contrast law the
// rest of the family gets from contrastK, applied continuously instead of at four points.
function strokePath(nodes, wFn) {
  const B = (p0,p1,p2,p3,t) => { const u=1-t; return [u*u*u*p0[0]+3*u*u*t*p1[0]+3*u*t*t*p2[0]+t*t*t*p3[0], u*u*u*p0[1]+3*u*u*t*p1[1]+3*u*t*t*p2[1]+t*t*t*p3[1]]; };
  const D = (p0,p1,p2,p3,t) => { const u=1-t; return [3*u*u*(p1[0]-p0[0])+6*u*t*(p2[0]-p1[0])+3*t*t*(p3[0]-p2[0]), 3*u*u*(p1[1]-p0[1])+6*u*t*(p2[1]-p1[1])+3*t*t*(p3[1]-p2[1])]; };
  const S = [], N = 22, segs = nodes.length - 1;
  for (let i = 0; i < segs; i++) {
    const a = nodes[i], b = nodes[i + 1];
    const ch = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]);
    const h0 = (a.h0 ?? 0.40) * ch, h1 = (b.h1 ?? 0.40) * ch;
    const p1 = [a.p[0] + a.t[0] * h0, a.p[1] + a.t[1] * h0];
    const p2 = [b.p[0] - b.t[0] * h1, b.p[1] - b.t[1] * h1];
    for (let j = i ? 1 : 0; j <= N; j++) {
      const t = j / N;
      S.push({ p: B(a.p, p1, p2, b.p, t), d: D(a.p, p1, p2, b.p, t), u: (i + t) / segs });
    }
  }
  const L = [], R = [];
  S.forEach(sm => {
    const l = Math.hypot(sm.d[0], sm.d[1]) || 1, n = [-sm.d[1] / l, sm.d[0] / l];
    const w = wFn(sm.u, n) / 2;
    L.push([sm.p[0] + n[0] * w, sm.p[1] + n[1] * w]);
    R.push([sm.p[0] - n[0] * w, sm.p[1] - n[1] * w]);
  });
  // the ends are cut square, with both corners softened on the family's 0.34 — the same
  // corner every cut terminal in the set carries
  const K = 4;   // samples that give way to the corner at each end — the same number at every weight
  const cap = (pe, u, n, h, back) => {
    const r = Math.min(0.68 * h, 0.9 * back, 0.9 * h), pts = [];   // 0.34 of the stroke: the family's corner
    const CL = [pe[0] + n[0] * h, pe[1] + n[1] * h], CR = [pe[0] - n[0] * h, pe[1] - n[1] * h];
    const c1 = [CL[0] - u[0] * r - n[0] * r, CL[1] - u[1] * r - n[1] * r], c2 = [CR[0] - u[0] * r + n[0] * r, CR[1] - u[1] * r + n[1] * r];
    for (let i = 0; i <= 4; i++) { const a = i / 4 * Math.PI / 2; pts.push([c1[0] + (n[0] * Math.cos(a) + u[0] * Math.sin(a)) * r, c1[1] + (n[1] * Math.cos(a) + u[1] * Math.sin(a)) * r]); }
    for (let i = 0; i <= 4; i++) { const a = i / 4 * Math.PI / 2; pts.push([c2[0] + (u[0] * Math.cos(a) - n[0] * Math.sin(a)) * r, c2[1] + (u[1] * Math.cos(a) - n[1] * Math.sin(a)) * r]); }
    return { pts, r };
  };
  const first = S[0], last = S[S.length - 1];
  const uE = (() => { const l = Math.hypot(last.d[0], last.d[1]) || 1; return [last.d[0] / l, last.d[1] / l]; })(), nE = [-uE[1], uE[0]];
  const uS = (() => { const l = Math.hypot(first.d[0], first.d[1]) || 1; return [-first.d[0] / l, -first.d[1] / l]; })(), nS = [-uS[1], uS[0]];
  const hE = Math.hypot(L[L.length - 1][0] - last.p[0], L[L.length - 1][1] - last.p[1]), hS = Math.hypot(L[0][0] - first.p[0], L[0][1] - first.p[1]);
  const along = (P, pe, u) => -((P[0] - pe[0]) * u[0] + (P[1] - pe[1]) * u[1]);
  const backE = Math.min(along(L[L.length - 1 - K], last.p, uE), along(R[R.length - 1 - K], last.p, uE));
  const backS = Math.min(along(L[K], first.p, uS), along(R[K], first.p, uS));
  const capE = cap(last.p, uE, nE, hE, backE), capS = cap(first.p, uS, nS, hS, backS);
  const Lk = L.slice(K, L.length - K), Rk = R.slice(K, R.length - K);
  const ring = [...Lk, ...capE.pts, ...Rk.slice().reverse(), ...capS.pts];
  const f = v => Math.round(v * 10) / 10;
  let d = `M${f(ring[0][0])} ${f(ring[0][1])}`;
  for (let i = 1; i < ring.length; i++) d += `L${f(ring[i][0])} ${f(ring[i][1])}`;
  return d + 'Z';
}

// The ring, from your artwork: NOT an ellipse. The outer walls run dead straight for the
// middle 36% of the height and the caps are elliptical quarters onto them; the counter is a
// rounded rectangle — straight sides, straight top and bottom, one radius on all four
// corners. That pairing is what makes it read as water held in a shape rather than a circle.
function buildRing(W, bot, top, s, th, thT) {
  const cx = W / 2, cy = (top + bot) / 2, hs = 0.18 * (top - bot);
  const xl = s, xr = W - s, yb = bot + th, yt = top - (thT ?? th);
  const cr = Math.min(0.40 * (xr - xl), 0.34 * (yt - yb));
  return contour([
    { p: [0, cy + hs], t: TVd }, { p: [0, cy - hs], t: TVd }, { p: [cx, bot], t: THr },
    { p: [W, cy - hs], t: TV }, { p: [W, cy + hs], t: TV }, { p: [cx, top], t: THl }])
    + contour([
    { p: [xl, yb + cr], t: TVd }, { p: [xl + cr, yb], t: THr }, { p: [xr - cr, yb], t: THr },
    { p: [xr, yb + cr], t: TV }, { p: [xr, yt - cr], t: TV }, { p: [xr - cr, yt], t: THl },
    { p: [xl + cr, yt], t: THl }, { p: [xl, yt - cr], t: TVd }]);
}
function buildO(s) { return buildRing(379, -7, 528, s, 0.72 * s * contrastK(s)); }
function buildZero(s) { return buildRing(330, -7, 700, s, 0.72 * s * contrastK(s)); }

// 1: the stem, with a flag cut off the top-left corner. The flag runs on its own 0.71 slope
// — steeper than the family's 0.34 terminal cut, which it meets at the stem's top-left — and
// ends on a vertical cut, because a slanted cut on a stroke already this steep reads as a rip.
function buildOne(s) {
  const fig = 700, k = contrastK(s), th = 0.72 * s * k, thF = 0.86 * th;
  const x0 = 118, W = x0 + s + 46, fr2 = 0.28 * s;
  const d = nrm([-0.815, -0.579]), dU = [-d[0], -d[1]], sl = 0.579 / 0.815;
  const yTL = fig - SLANT * s, drop = thF / 0.815;
  const Tt = [0, yTL - sl * x0], Tb = [0, Tt[1] - drop];
  const J1 = [x0, Tb[1] + sl * x0];
  return contour([
    { p: [x0 + s, fig - fr2], t: TVd },
    ...foot(x0, s),
    ...corner(J1, TV, d, 0.26 * s),
    ...corner(Tb, d, TV, 0.32 * thF),
    ...corner(Tt, TV, dU, 0.32 * thF),
    ...corner([x0, yTL], dU, SL, 0.30 * s),
    { p: [x0 + s - fr2 * SL[0], fig - fr2 * SL[1]], t: SL }]);
}

// e: the o with a bar laid across the middle and the ring cut open below it. The bar's top
// edge is the counter's floor; its underside is the aperture's ceiling and belongs to the
// outer contour, which is why the e is one loop and one counter rather than two counters.
function buildE(s) {
  const xh = 521, ov = 7, W = 379, k = contrastK(s);
  const top = xh + ov, bot = -ov, cx = W / 2, cy = (top + bot) / 2;
  const hs = 0.18 * (top - bot), th = 0.72 * s * k;
  const xl = s, xr = W - s, yb = bot + th, yt = top - th;
  const barT = cy + 46, barB = barT - th, fr = 0.20 * s, nSL = [-SL[0], -SL[1]];
  // the counter's top corners are radiused off its WIDTH, not its height. Off the height
  // they went square at the light end and drove into the cap, leaving a wall of ten units
  // where the shoulder should be thickest.
  const cr = Math.min(0.42 * (xr - xl), 0.85 * (yt - barT));
  const cr2 = Math.min(0.42 * (xr - xl), 0.85 * (barB - yb));
  const crR = Math.max(0.10 * s, Math.min(cr2, (cy - hs - SLANT * s - yb) - 0.28 * s));
  // the terminal lands exactly where the outer wall stops running straight, so the cap arc
  // ends on it and the cut is the family's 0.34 with nothing else to reconcile
  return contour([
    ...corner([W, barB], THr, TV, fr),
    { p: [W, cy + hs], t: TV }, { p: [cx, top], t: THl },
    { p: [0, cy + hs], t: TVd }, { p: [0, cy - hs], t: TVd }, { p: [cx, bot], t: THr },
    ...corner([W, cy - hs], TV, nSL, 0.26 * s),
    ...corner([xr, cy - hs - SLANT * s], nSL, TVd, 0.26 * s),
    { p: [xr, yb + crR], t: TVd }, { p: [xr - crR, yb], t: THl },
    { p: [xl + cr2, yb], t: THl }, { p: [xl, yb + cr2], t: TV },
    { p: [xl, barB - fr], t: TV }, { p: [xl + fr, barB], t: THr }])
    + contour([
      { p: [xl, barT + fr], t: TV }, { p: [xl, yt - cr], t: TV }, { p: [xl + cr, yt], t: THr },
      { p: [xr - cr, yt], t: THr }, { p: [xr, yt - cr], t: TVd }, { p: [xr, barT + fr], t: TVd },
      { p: [xr - fr, barT], t: THl }, { p: [xl + fr, barT], t: THl }]);
}

// s: two bowls of one radius joined by a spine, drawn as a single centreline. The bowls'
// outer edges are pinned to 0 and to W at every weight, so the silhouette holds while the
// ink erodes inward — the same rule the a follows.
function buildS(s) {
  const top = 528, bot = -7, k = contrastK(s), th = 0.72 * s * k;
  const cxU = 168, yU = 385, cxL = 172, yL = 120;
  const a = 168 - s / 2, bU = 143 - th / 2, bL = 127 - th / 2;
  const E = (cx, cy, ra, rb, deg) => { const t = deg * Math.PI / 180; return { p: [cx + ra * Math.cos(t), cy + rb * Math.sin(t)], d: [-ra * Math.sin(t), rb * Math.cos(t)] }; };
  const up = d => nrm(d), dn = d => nrm([-d[0], -d[1]]);
  const n1 = E(cxU, yU, a, bU, -16), n2 = E(cxU, yU, a, bU, 90), n3 = E(cxU, yU, a, bU, 180), n4 = E(cxU, yU, a, bU, 228);
  const n6 = E(cxL, yL, a, bL, 44), n7 = E(cxL, yL, a, bL, 0), n8 = E(cxL, yL, a, bL, -90), n9 = E(cxL, yL, a, bL, -195);
  const nodes = [
    { p: n1.p, t: up(n1.d) }, { p: n2.p, t: up(n2.d) }, { p: n3.p, t: up(n3.d) }, { p: n4.p, t: up(n4.d) },
    { p: [(n4.p[0] + n6.p[0]) / 2, (n4.p[1] + n6.p[1]) / 2], t: nrm([n6.p[0] - n4.p[0], n6.p[1] - n4.p[1]]) },
    { p: n6.p, t: dn(n6.d) }, { p: n7.p, t: dn(n7.d) }, { p: n8.p, t: dn(n8.d) }, { p: n9.p, t: dn(n9.d) }];
  return strokePath(nodes, (u, n) => {
    const taper = 0.74 + 0.26 * Math.min(1, Math.min(u, 1 - u) / 0.13);
    return (th + (s - th) * Math.abs(n[0])) * taper;
  });
}

// r: the n's shoulder, stopped. The arm ends in a cutBot terminal, so the r's only new
// decision is where to stop it — 0.72 of a stem below the shoulder's own joint.
function buildR(s) {
  const xh = 521, ov = 7, W = 300, k = contrastK(s);
  const A = arch(0, s, W, k, xh, ov), base = A.spring - 0.72 * s;
  return contour([
    { p: [A.oaX, A.oaY], t: THr, k1: 0.45 },
    { p: [W, A.oaY - (W - A.oaX)], t: TVd },
    ...cutBot(W - s, s, base),
    { p: [W - s, base + 0.28 * s], t: TV },
    { p: [W - s, A.spring], t: TV },
    { p: [A.iaX, A.iaY], t: THl },
    { p: [s, A.spring], t: TVd },
    ...foot(0, s),
    ...cutTop(0, s, xh).map((p, i) => i === 2 ? { ...p, k0: 0.30 } : p)]);
}

// t: the stem with a bar. Every junction is filleted rather than mitred — the inside of the
// cross is where a rounded family gives itself away if it uses a corner.
function buildT(s) {
  const xh = 521, k = contrastK(s), th = 0.72 * s * k, ascT = 646;
  const x0 = 62, W = 158 + s, barT = xh, barB = xh - th;
  const fr3 = 0.22 * s, rb2 = 0.32 * th, fr2 = 0.28 * s;
  // your skeleton turns the t's foot out to the right instead of sitting it flat; the tail
  // is one quarter in, one quarter out, and a vertical cut across the thin stroke
  const xT = W - 22, rr = 0.30 * th;
  const Ri = xT - rr - (x0 + s), Ro = xT - rr - x0;
  const tail = [
    { p: [x0 + s, th + 0.85 * Ri], t: TVd },
    { p: [xT - rr, th], t: THr },
    { p: [xT, th - rr], t: TVd }, { p: [xT, rr], t: TVd },
    { p: [xT - rr, 0], t: THl },
    { p: [x0, 0.85 * Ro], t: TV }];
  return contour([
    ...cutTop(x0, s, ascT),
    { p: [x0 + s, ascT - fr2], t: TVd },
    { p: [x0 + s, barT + fr3], t: TVd },
    { p: [x0 + s + fr3, barT], t: THr },
    { p: [W - rb2, barT], t: THr },
    { p: [W, barT - rb2], t: TVd },
    { p: [W, barB + rb2], t: TVd },
    { p: [W - rb2, barB], t: THl },
    { p: [x0 + s + fr3, barB], t: THl },
    { p: [x0 + s, barB - fr3], t: TVd },
    ...tail,
    { p: [x0, barB - fr3], t: TV },
    { p: [x0 - fr3, barB], t: THl },
    { p: [rb2, barB], t: THl },
    { p: [0, barB + rb2], t: TV },
    { p: [0, barT - rb2], t: TV },
    { p: [rb2, barT], t: THr },
    { p: [x0 - fr3, barT], t: THr },
    { p: [x0, barT + fr3], t: TV }]);
}

// f: the t's bar under a hook. The hook's terminal is cut square to the stroke instead of on
// the family slant — the stroke is horizontal there, so a 0.34 cut would read as a droop.
function buildF(s) {
  const asc = 751, xh = 521, k = contrastK(s), th = 0.72 * s * k;
  const x0 = 62, Ro = 150 + 0.24 * s, W = Math.max(158 + s, x0 + Ro + 9);
  const barT = xh, barB = xh - th, fr3 = 0.22 * s, rb2 = 0.32 * th, rb3 = 0.30 * th;
  return contour([
    { p: [x0, asc - Ro], t: TV },
    { p: [x0 + Ro - rb3, asc], t: THr },
    { p: [x0 + Ro, asc - rb3], t: TVd },
    { p: [x0 + Ro, asc - th + rb3], t: TVd },
    { p: [x0 + Ro - rb3, asc - th], t: THl },
    { p: [x0 + s, asc - Ro + 26], t: TVd },
    { p: [x0 + s, barT + fr3], t: TVd },
    { p: [x0 + s + fr3, barT], t: THr },
    { p: [W - rb2, barT], t: THr },
    { p: [W, barT - rb2], t: TVd },
    { p: [W, barB + rb2], t: TVd },
    { p: [W - rb2, barB], t: THl },
    { p: [x0 + s + fr3, barB], t: THl },
    { p: [x0 + s, barB - fr3], t: TVd },
    ...foot(x0, s),
    { p: [x0, barB - fr3], t: TV },
    { p: [x0 - fr3, barB], t: THl },
    { p: [rb2, barB], t: THl },
    { p: [0, barB + rb2], t: TV },
    { p: [0, barT - rb2], t: TV },
    { p: [rb2, barT], t: THr },
    { p: [x0 - fr3, barT], t: THr },
    { p: [x0, barT + fr3], t: TV }]);
}

// i: the exclam's stem at x-height, with the same dot.
function buildI(s) {
  const xh = 521, r = 0.53 * s, cy = xh + 66 + r, fr2 = 0.28 * s;
  return contour([{ p: [s, xh - fr2], t: TVd }, ...foot(0, s), ...cutTop(0, s, xh)])
    + contour([{ p: [s / 2 - r, cy], t: TV }, { p: [s / 2, cy + r], t: THr },
               { p: [s / 2 + r, cy], t: TVd }, { p: [s / 2, cy - r], t: THl }]);
}

// l: constructed against the logotype's own l (the source logotype's vector, path 10; artwork no longer in the repo).
// A straight stem of width s with the family foot and the family shoulder — but the top is
// not a chisel cut. Measured off the artwork: the cut rises from the left shoulder, CRESTS
// at ~0.72 s across, then rounds down to the right corner ~0.20 s below the crest. A drop
// settling, not a plane. The crest is an explicit horizontal-tangent point so the extreme
// sits on-curve, and every landmark is a function of s so the shape survives the axis.
function buildL(s) {
  const asc = 751, ascL = asc - SLANT * s;
  // shoulder radius 0.22 s (the family's 0.34 s cut-shoulder is for a plane; a dome wants
  // the left edge to climb almost to the top and turn over short and full)
  const frL = 0.22 * s, crestX = 0.72 * s, dropR = 0.18 * s;
  return contour([
    { p: [s, asc - dropR], t: TVd },                        // top-right corner, softened
    ...foot(0, s),
    { p: [0, ascL - frL], t: TV },                           // left edge, up to the shoulder
    { p: [frL * SL[0], ascL + frL * SL[1]], t: SL },         // shoulder onto the family slant
    { p: [crestX, asc], t: THr, k0: 0.50 },                  // the crest
  ]);
}

// v: the only letter in the set built from straight edges. Four cut terminals' worth of
// geometry reduces to two: both tops take the family's 0.34 cut, and both vertices are true
// circular fillets. The apex is dropped by the fillet's own set-back so the rounded point
// still lands on the baseline overshoot rather than floating above it.
function buildV(s) {
  const xh = 521, k = contrastK(s), W = 340;
  const wL = s, wR = s * (0.52 + 0.28 * k);
  const rOut = 0.20 * s, rIn = 0.30 * s, rT = 0.24 * s;
  const Vo = [0.46 * W, -7 - 2.6 * rOut];
  const dLo = nrm([Vo[0], Vo[1] - xh]), dRo = nrm([W - Vo[0], xh - Vo[1]]);
  const dLu = [-dLo[0], -dLo[1]], dRd = [-dRo[0], -dRo[1]];
  const B = [wL, xh], D = [W, xh];
  const A = isect([0, xh], dLo, B, SL);
  const C = isect([W - wR, xh], dRd, D, SL);
  const Vi = isect(B, dLo, [W - wR, xh], dRd);
  return contour([
    ...corner(A, dLu, SL, rT),
    ...corner(B, SL, dLo, rT),
    ...corner(Vi, dLo, dRo, rIn),
    ...corner(C, dRo, SL, rT),
    ...corner(D, SL, dRd, rT),
    ...corner(Vo, dRd, dLu, rOut)]);
}

// ── From your skeleton ────────────────────────────────────────────────────────
const DESC = -230;
// A p is a b turned over and a q is that turned again — same points, same order, same
// count, so nothing new has to hold across the axis.
function flipPath(d, kx, ky) {
  const tk = d.match(/[MCLZ]|-?[\d.]+/g);
  let out = '', i = 0;
  const X = v => kx == null ? +v : kx - +v, Y = v => ky == null ? +v : ky - +v;
  while (i < tk.length) {
    if (tk[i] === 'M') { out += `M${fx(X(tk[i+1]))} ${fx(Y(tk[i+2]))}`; i += 3; }
    else if (tk[i] === 'L') { out += `L${fx(X(tk[i+1]))} ${fx(Y(tk[i+2]))}`; i += 3; }
    else if (tk[i] === 'C') {
      out += `C${fx(X(tk[i+1]))} ${fx(Y(tk[i+2]))} ${fx(X(tk[i+3]))} ${fx(Y(tk[i+4]))} ${fx(X(tk[i+5]))} ${fx(Y(tk[i+6]))}`;
      i += 7;
    } else { out += 'Z'; i++; }
  }
  return out;
}

// ── Round trip ────────────────────────────────────────────────────────────────
// Every glyph goes out as a plain path on a font grid — y already flipped into SVG's
// downward axis so no transform is attached and nothing is baked when it comes back.
// Cell origin is the baseline at the left sidebearing: x = X − ox, y = oy − Y.
const GNAME = { '!':'exclam', '.':'period', ',':'comma', '0':'zero', '1':'one', '2':'two',
                '3':'three', '4':'four', '5':'five', '6':'six', '7':'seven', '8':'eight',
                '9':'nine', B:'B.cap' };
function mapPath(d, ox, oy) {
  const tk = d.match(/[MCLZ]|-?[\d.]+/g);
  let out = '', i = 0;
  const X = v => fx(ox + +v), Y = v => fx(oy - +v);
  while (i < tk.length) {
    if (tk[i] === 'M') { out += `M${X(tk[i+1])} ${Y(tk[i+2])}`; i += 3; }
    else if (tk[i] === 'L') { out += `L${X(tk[i+1])} ${Y(tk[i+2])}`; i += 3; }
    else if (tk[i] === 'C') { out += `C${X(tk[i+1])} ${Y(tk[i+2])} ${X(tk[i+3])} ${Y(tk[i+4])} ${X(tk[i+5])} ${Y(tk[i+6])}`; i += 7; }
    else { out += 'Z'; i++; }
  }
  return out;
}
function exportSVG(stem) {
  const cols = 6, cw = 1150, chh = 1300, chars = allChars();
  const rows = Math.ceil(chars.length / cols);
  let glyphs = '', guides = '';
  chars.forEach((ch, i) => {
    const c = i % cols, r = (i / cols) | 0;
    const ox = c * cw + 90, oy = r * chh + 1000;
    const g = glyph(ch, stem), dd = g.d, w = g.w, minX = g.minX, lsb = g.lsb, rsb = g.rsb;
    const name = GNAME[ch] || ch;
    glyphs += `  <path id="glyph.${name}"${g.fill === 'nonzero' ? ' fill-rule="nonzero"' : ''} d="${mapPath(dd, ox - minX, oy)}"/>\n`;
    const L = ox - lsb, R = ox + w + rsb;
    guides +=
      `  <g opacity="0.5"><rect x="${fx(L)}" y="${fx(oy - 751)}" width="${fx(R - L)}" height="981" fill="none" stroke="#c8c8c8"/>` +
      `<path d="M${fx(L - 30)} ${fx(oy)}H${fx(R + 30)}M${fx(L - 30)} ${fx(oy - 521)}H${fx(R + 30)}M${fx(L - 30)} ${fx(oy + 230)}H${fx(R + 30)}" stroke="#e0a08c" fill="none"/>` +
      `<text x="${fx(L)}" y="${fx(oy + 300)}" font-family="monospace" font-size="46" fill="#b0aca2">${name}</text></g>\n`;
  });
  const W = cols * cw + 120, H = rows * chh + 200;
  return `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">\n` +
    `<!-- Aqua · stem ${Math.round(stem)}u · upm 1000 · x-height 521 · ascender 751 · descender -230\n` +
    `     One path per glyph, id="glyph.<name>". Coordinates are already in SVG axis (y down);\n` +
    `     the baseline of each cell sits on the middle pink rule. Edit the outlines freely, but:\n` +
    `     keep the ids, keep each glyph inside its own cell, and flatten/expand any transform\n` +
    `     before saving so the path data is absolute. Delete nothing from #guides - it is ignored. -->\n` +
    `<rect width="${W}" height="${H}" fill="#ffffff"/>\n<g id="guides" stroke-width="2">\n${guides}</g>\n` +
    `<g id="outlines" fill="#111111" fill-rule="evenodd">\n${glyphs}</g>\n</svg>\n`;
}
function buildP(s) { return flipPath(buildB(s), null, 521); }
function buildQ(s) { return flipPath(buildP(s), 379, null); }

// c: the ring opened across the whole straight run of its right wall. Both terminals take
// the family's 0.34 cut — the wall is vertical where they land, so nothing is reconciled.
function buildC(s) {
  const xh = 521, ov = 7, W = 379, k = contrastK(s);
  const top = xh + ov, bot = -ov, cx = W / 2, cy = (top + bot) / 2;
  const hs = 0.18 * (top - bot), th = 0.72 * s * k, nSL = [-SL[0], -SL[1]];
  const xl = s, xr = W - s, yb = bot + th, yt = top - th, rt = 0.26 * s;
  const yTi = cy - hs - SLANT * s, yTo = cy + hs - SLANT * s;
  const crT = Math.min(0.42 * (xr - xl), 0.85 * (yt - yb));
  const crB = Math.max(0.10 * s, Math.min(crT, (yTi - yb) - 0.28 * s));
  return contour([
    ...corner([W, cy + hs], SL, TV, rt),
    { p: [cx, top], t: THl }, { p: [0, cy + hs], t: TVd },
    { p: [0, cy - hs], t: TVd }, { p: [cx, bot], t: THr },
    ...corner([W, cy - hs], TV, nSL, rt),
    ...corner([xr, yTi], nSL, TVd, rt),
    { p: [xr, yb + crB], t: TVd }, { p: [xr - crB, yb], t: THl },
    { p: [xl + crB, yb], t: THl }, { p: [xl, yb + crB], t: TV },
    { p: [xl, yt - crT], t: TV }, { p: [xl + crT, yt], t: THr },
    { p: [xr - crT, yt], t: THr }, { p: [xr, yt - crT], t: TVd },
    ...corner([xr, yTo], TVd, SL, rt)]);
}

// k: the stem, plus an arm and a leg that are pure straight strokes. Both terminals are cut
// vertically — a 0.34 cut on a stroke already climbing at 45° reads as a slip — and the
// crotch is a circular fillet solved from the two edge directions, not a guessed quarter.
function buildK(s) {
  const asc = 751, xh = 521, W = 350, fr2 = 0.28 * s;
  const vA = 1.02 * s, vL = 1.10 * s, aTop = 0.52 * xh, lBot = 0.44 * xh;
  const dA = nrm([W - s, xh - aTop]), dL = nrm([W - s, -lBot]);
  const nA = [-dA[0], -dA[1]], nL = [-dL[0], -dL[1]];
  const crotch = isect([s, aTop - vA], dA, [s, lBot + vL], dL);
  const r1 = 0.22 * s, r2 = 0.20 * s;
  return contour([
    { p: [s, asc - fr2], t: TVd },
    ...corner([s, aTop], TVd, dA, r1),
    ...corner([W, xh], dA, TVd, r2),
    ...corner([W, xh - vA], TVd, nA, r2),
    ...corner(crotch, nA, dL, r1),
    ...corner([W, vL], dL, TVd, r2),
    ...corner([W, 0], TVd, nL, r2),
    ...corner([s, lBot], nL, TVd, r1),
    ...foot(0, s),
    ...cutTop(0, s, asc)]);
}

// x: two straight strokes and four crotches, every one of them found by intersecting the
// edge lines rather than placed by hand, so the junctions hold as the strokes thicken.
function buildX(s) {
  const xh = 521, W = 340, w = 0.92 * s, r = 0.22 * s;
  const dA = nrm([W - w, -xh]), dB = [-dA[0], dA[1]];
  const nA = [-dA[0], -dA[1]], nB = [-dB[0], -dB[1]];
  const A2 = [w, xh], B2 = [W - w, xh], A1 = [0, xh], B1 = [W, xh];
  return contour([
    ...corner([0, xh], nA, THr, r), ...corner(A2, THr, dA, r),
    ...corner(isect(A2, dA, B2, dB), dA, nB, r),
    ...corner(B2, nB, THr, r), ...corner(B1, THr, dB, r),
    ...corner(isect(A2, dA, B1, dB), dB, dA, r),
    ...corner([W, 0], dA, THl, r), ...corner([W - w, 0], THl, nA, r),
    ...corner(isect(A1, dA, B1, dB), nA, dB, r),
    ...corner([w, 0], dB, THl, r), ...corner([0, 0], THl, nB, r),
    ...corner(isect(A1, dA, B2, dB), nB, nA, r)]);
}

// y: the u, with its right stem carried through the baseline into a tail. The bowl's outer
// underside runs into the tail's own left edge, so the two are one curve and the junction
// never has to be drawn.
function buildY(s) {
  const xh = 521, ov = 7, W = 379, k = contrastK(s), fr2 = 0.28 * s;
  const th = 0.72 * s * k, desc = DESC;
  const ibY = -ov + th, cxi = W / 2, cxb = 0.44 * W;
  const riL = ibY + (cxi - s), riR = ibY + (W - s - cxi);
  const yJ = -ov - 0.55 * s, ro = -ov + cxb;
  const Rt = 175, rr = 0.30 * th, xT = 0.42 * W;
  return contour([
    { p: [s, xh - fr2], t: TVd }, { p: [s, riL], t: TVd },
    { p: [cxi, ibY], t: THr }, { p: [W - s, riR], t: TV },
    ...cutTop(W - s, s, xh),
    { p: [W, xh - fr2], t: TVd }, { p: [W, desc + Rt], t: TVd },
    { p: [xT + rr, desc], t: THl },
    { p: [xT, desc + rr], t: TV }, { p: [xT, desc + th - rr], t: TV },
    { p: [xT + rr, desc + th], t: THr },
    { p: [W - s, desc + 0.80 * Rt], t: TV }, { p: [W - s, yJ], t: TV },
    { p: [cxb, -ov], t: THl }, { p: [0, ro], t: TV },
    ...cutTop(0, s, xh)]);
}

// j: the i's stem and dot, carried down into the same tail the y uses.
function buildJ(s) {
  const xh = 521, k = contrastK(s), th = 0.72 * s * k, desc = DESC;
  const x0 = 96, fr2 = 0.28 * s, r = 0.53 * s, cy = xh + 66 + r;
  const Rt = 190, rr = 0.30 * th;
  return contour([
    { p: [x0 + s, xh - fr2], t: TVd }, { p: [x0 + s, desc + Rt], t: TVd },
    { p: [rr, desc], t: THl },
    { p: [0, desc + rr], t: TV }, { p: [0, desc + th - rr], t: TV },
    { p: [rr, desc + th], t: THr },
    { p: [x0, desc + 0.78 * Rt], t: TV },
    ...cutTop(x0, s, xh)])
    + contour([{ p: [x0 + s / 2 - r, cy], t: TV }, { p: [x0 + s / 2, cy + r], t: THr },
               { p: [x0 + s / 2 + r, cy], t: TVd }, { p: [x0 + s / 2, cy - r], t: THl }]);
}

// z: two bars and a diagonal. The bar ends are rounded on the horizontal stroke's own
// thickness; the two diagonal joints are fillets solved from the diagonal's real angle.
function buildZ(s) {
  const xh = 521, k = contrastK(s), th = 0.72 * s * k, W = 340;
  const hz = 1.06 * s, r = 0.30 * th, rc = 0.24 * s;
  const d = nrm([-(W - hz), -(xh - 2 * th)]), dU = [-d[0], -d[1]];
  return contour([
    ...corner([0, xh], TV, THr, r), ...corner([W, xh], THr, TVd, r),
    ...corner([W, xh - th], TVd, d, rc), ...corner([hz, th], d, THr, rc),
    ...corner([W, th], THr, TVd, r), ...corner([W, 0], TVd, THl, r),
    ...corner([0, 0], THl, TV, r), ...corner([0, th], TV, dU, rc),
    ...corner([W - hz, xh - th], dU, THl, rc), ...corner([0, xh - th], THl, TV, rc)]);
}

// ── Punctuation: water, not dots ──────────────────────────────────────────────
// The full stop is a droplet rather than a disc — the mass sits low and right and the crown
// pulls left, which is what a drop does when it lands. The comma is the same drop with the
// tail it leaves behind.
function buildPeriod(s) {
  const r = 0.56 * s, cx = r, cy = r;
  return contour([
    { p: [cx - r, cy + 0.10 * r], t: TV },
    { p: [cx - 0.24 * r, cy + 1.32 * r], t: THr, k0: 0.62, k1: 0.52 },
    { p: [cx + r, cy], t: TVd },
    { p: [cx, cy - r], t: THl }]);
}
function buildComma(s) {
  const r = 0.56 * s, cx = r, cy = 1.16 * r;
  return contour([
    { p: [cx - r, cy + 0.08 * r], t: TV },
    { p: [cx - 0.22 * r, cy + 1.28 * r], t: THr, k0: 0.62, k1: 0.52 },
    { p: [cx + r, cy], t: TVd },
    { p: [cx - 0.12 * r, cy - 2.5 * r], tin: nrm([-0.5, -1]), t: nrm([-0.14, 1]) }]);
}

// ── Capital B ─────────────────────────────────────────────────────────────────
// Two rounded-rectangle counters on one stem, the lower one wider, with the waist pinched
// rather than mitred — the outer wall runs in and back out across the bar in one curve.
// Constructed against the logotype's B (the source logotype's vector, path 0; artwork no longer in the repo). Measured at
// s = 106: ink width 453, cap 715, stem 129 (a capital carries ~1.2 s), bar 72 thick centred
// at 0.515 cap, upper bowl out to 427 and lower to the full 453, waist pinched to 312,
// counters 189×236 over 213×249, top-left corner ~0.2 s and bottom-left ~0.47 s.
// Widths are fixed to the artwork; every stroke thickness is a function of s and contrast.
function buildCapB(s) {
  const cap = 715, bot = 0, W = 453, k = contrastK(s);
  const bs = 1.20 * s;                                   // the B's stem
  const th = 0.68 * s * k;                               // the bar (horizontal: takes contrast)
  const tTop = 0.75 * s * k, tBot = 0.77 * s * k;        // top and bottom walls
  const yM = 0.515 * cap, yBT = yM + th / 2, yBB = yM - th / 2;
  const W1 = 0.943 * W, Wn = 0.69 * W;                   // upper bowl reach, waist
  const wr1 = 1.02 * s, wr2 = 1.04 * s;                  // right walls, upper / lower
  const rcT = 0.20 * s, rcB = 0.47 * s;                  // outer stem corners, top / bottom
  const r1 = Math.min(0.45 * (W1 - bs), 0.45 * (cap - yBT));
  const r3 = Math.min(0.45 * (W - bs), 0.45 * (yBB - bot));
  const cu = [bs, W1 - wr1, yBT, cap - tTop], cd = [bs, W - wr2, bot + tBot, yBB];
  const box = ([xl, xr, yb, yt]) => {
    const r = Math.min(0.38 * (xr - xl), 0.38 * (yt - yb));
    return contour([
      { p: [xl, yb + r], t: TVd }, { p: [xl + r, yb], t: THr },
      { p: [xr - r, yb], t: THr }, { p: [xr, yb + r], t: TV },
      { p: [xr, yt - r], t: TV }, { p: [xr - r, yt], t: THl },
      { p: [xl + r, yt], t: THl }, { p: [xl, yt - r], t: TVd }]);
  };
  return contour([
    { p: [0, cap - rcT], t: TV }, { p: [rcT, cap], t: THr },
    { p: [W1 - r1, cap], t: THr }, { p: [W1, cap - r1], t: TVd },
    { p: [W1, yBT + 0.62 * r1], t: TVd },
    { p: [Wn, yM], t: TVd },                               // the waist, one smooth S in and out
    { p: [W, yBB - 0.62 * r3], t: TVd },
    { p: [W, bot + r3], t: TVd }, { p: [W - r3, bot], t: THl },
    { p: [rcB, bot], t: THl }, { p: [0, bot + rcB], t: TV }])
    + box(cu) + box(cd);
}

// ── Figures ───────────────────────────────────────────────────────────────────
const FIG = 700;
function figW(s, th) {
  return (u, n) => (th + (s - th) * Math.abs(n[0])) * (0.80 + 0.20 * Math.min(1, Math.min(u, 1 - u) / 0.09));
}
function ell(cx, cy, a, b) {
  return deg => {
    const t = deg * Math.PI / 180;
    return { p: [cx + a * Math.cos(t), cy + b * Math.sin(t)],
             cw: nrm([a * Math.sin(t), -b * Math.cos(t)]),
             ccw: nrm([-a * Math.sin(t), b * Math.cos(t)]) };
  };
}
function build2(s) {
  const W = 330, k = contrastK(s), th = 0.72 * s * k, cx = W / 2;
  const a = cx - s / 2, yT = FIG - 195, b = FIG - th / 2 - yT, E = ell(cx, yT, a, b);
  const p1 = E(198), p2 = E(90), p3 = E(-8), by = th / 2, xL = s / 2 + 6, xR = W - s / 2;
  return strokePath([
    { p: p1.p, t: p1.cw }, { p: p2.p, t: p2.cw }, { p: p3.p, t: p3.cw },
    { p: [cx + 4, 0.40 * FIG], t: nrm([-0.62, -1]) },
    { p: [xL + 40, by], t: THr, h1: 0.30 },
    { p: [xR, by], t: THr }], figW(s, th));
}
function build3(s) {
  const W = 330, k = contrastK(s), th = 0.72 * s * k, cx = W / 2;
  const yU = FIG - 178, yL = 178, a = cx - s / 2 - 6;
  const EU = ell(cx, yU, a, FIG - th / 2 - yU), EL = ell(cx, yL, a, yL - th / 2);
  const u1 = EU(192), u2 = EU(90), u3 = EU(-34), l1 = EL(34), l2 = EL(-90), l3 = EL(188);
  return strokePath([
    { p: u1.p, t: u1.cw }, { p: u2.p, t: u2.cw }, { p: u3.p, t: u3.cw },
    { p: [cx - 14, 0.50 * FIG], t: TVd, h0: 0.34, h1: 0.34 },
    { p: l1.p, t: l1.cw }, { p: l2.p, t: l2.cw }, { p: l3.p, t: l3.cw }], figW(s, th));
}
function build4(s) {
  const W = 360, k = contrastK(s), th = 0.72 * s * k;
  const xs = 0.60 * W, yb = 0.25 * FIG, dW = 0.82 * s;
  const fr3 = 0.22 * s, rb = 0.30 * th, r = 0.22 * s;
  const dO = nrm([xs, FIG - (yb + th)]), dN = [-dO[0], -dO[1]];
  const yStar = yb + th + ((xs - dW) / xs) * (FIG - yb - th);
  return contour([
    ...corner([xs + s, FIG], THr, TVd, rb),
    { p: [xs + s, yb + th + fr3], t: TVd },
    { p: [xs + s + fr3, yb + th], t: THr },
    { p: [W - rb, yb + th], t: THr },
    { p: [W, yb + th - rb], t: TVd },
    { p: [W, yb + rb], t: TVd },
    { p: [W - rb, yb], t: THl },
    { p: [xs + s + fr3, yb], t: THl },
    { p: [xs + s, yb - fr3], t: TVd },
    ...foot(xs, s),
    { p: [xs, yb - fr3], t: TV },
    { p: [xs - fr3, yb], t: THl },
    { p: [rb, yb], t: THl },
    { p: [0, yb + rb], t: TV },
    ...corner([0, yb + th], TV, dO, r),
    ...corner([xs, FIG], dO, THr, rb)])
    + contour([
      ...corner([dW, yb + th], dN, THr, r),
      ...corner([xs, yb + th], THr, TV, r),
      ...corner([xs, yStar], TV, dN, r)]);
}
function build5(s) {
  const W = 330, k = contrastK(s), th = 0.72 * s * k, cx = W / 2;
  const xL = s / 2 + 8, xR = W - s / 2, topY = FIG - th / 2, yB = 186;
  const E = ell(cx - 4, yB, cx - s / 2 - 4, yB - th / 2);
  const b1 = E(24), b2 = E(-90), b3 = E(190);
  return strokePath([
    { p: [xR, topY], t: THl },
    { p: [xL, topY], t: THl, h0: 0.20, h1: 0.14 },
    { p: [xL + 6, 0.54 * FIG], t: TVd, h0: 0.30 },
    { p: [cx - 26, yB + (yB - th / 2)], t: THr },
    { p: b1.p, t: b1.cw }, { p: b2.p, t: b2.cw }, { p: b3.p, t: b3.cw }], figW(s, th));
}
// 6: the ring with its top-left corner drawn up into a stem. One outer contour, one
// counter — the stem grows out of the bowl instead of being laid over it, so nothing
// overlaps and nothing has to be unioned.
function build6(s) {
  const W = 330, k = contrastK(s), th = 0.72 * s * k, bot = -7;
  const bT = 0.62 * FIG, xl = s, xr = W - s, yb = bot + th, yt = bT - th;
  const cr = Math.min(0.42 * (xr - xl), 0.85 * (yt - yb));
  const c2 = Math.min(0.42 * W, 0.42 * (bT - bot));
  const xT = 0.92 * W, fr2 = 0.28 * s;
  return contour([
    ...cutTop(xT - s, s, FIG),
    { p: [xT, FIG - fr2], t: TVd },
    { p: [0.62 * W, bT + 0.34 * (FIG - bT)], t: nrm([-0.5, -0.87]) },
    ...corner([0.46 * W, bT], nrm([-0.5, -0.87]), THr, 0.26 * s),
    { p: [W - c2, bT], t: THr },
    { p: [W, bT - c2], t: TVd }, { p: [W, bot + c2], t: TVd },
    { p: [W - c2, bot], t: THl }, { p: [c2, bot], t: THl },
    { p: [0, bot + c2], t: TV }, { p: [0, 0.40 * FIG], t: TV }])
    + contour([
      { p: [xl, yb + cr], t: TVd }, { p: [xl + cr, yb], t: THr },
      { p: [xr - cr, yb], t: THr }, { p: [xr, yb + cr], t: TV },
      { p: [xr, yt - cr], t: TV }, { p: [xr - cr, yt], t: THl },
      { p: [xl + cr, yt], t: THl }, { p: [xl, yt - cr], t: TVd }]);
}
function build9(s) { return flipPath(build6(s), 330, 693); }
function build7(s) {
  const W = 330, k = contrastK(s), th = 0.72 * s * k;
  const rb = 0.30 * th, xb = 0.30 * W, wd = 1.02 * s;
  const dD = nrm([xb + wd - W, -FIG]), dU = [-dD[0], -dD[1]];
  const lTop = isect([xb, 0], dU, [0, FIG - th], THr);
  return contour([
    { p: [0, FIG - rb], t: TV }, { p: [rb, FIG], t: THr },
    { p: [W - rb, FIG], t: THr }, { p: [W, FIG - rb], t: TVd },
    ...corner([xb + wd, 0], dD, THl, 0.26 * s),
    ...corner([xb, 0], THl, dU, 0.26 * s),
    ...corner(lTop, dU, THl, 0.26 * s),
    { p: [rb, FIG - th], t: THl },
    { p: [0, FIG - th - rb], t: TVd }]);
}
// 8: one silhouette with a pinched waist rather than two rings stacked — stacking them
// makes the waist twice as heavy and leaves a seam where the two outlines meet.
function build8(s) {
  const W = 330, k = contrastK(s), th = 0.72 * s * k, bot = -7, cx = W / 2;
  const au = 0.365 * W, al = 0.44 * W, an = 0.255 * W;
  const yU = FIG - 0.235 * FIG, yM = 0.48 * FIG, yL = 0.185 * FIG;
  const box = (xl, xr, yb, yt) => {
    const r = Math.min(0.46 * (xr - xl), 0.46 * (yt - yb));
    return contour([
      { p: [xl, yb + r], t: TVd }, { p: [xl + r, yb], t: THr },
      { p: [xr - r, yb], t: THr }, { p: [xr, yb + r], t: TV },
      { p: [xr, yt - r], t: TV }, { p: [xr - r, yt], t: THl },
      { p: [xl + r, yt], t: THl }, { p: [xl, yt - r], t: TVd }]);
  };
  return contour([
    { p: [cx, FIG], t: THr },
    { p: [cx + au, yU], t: TVd }, { p: [cx + an, yM], t: TVd }, { p: [cx + al, yL], t: TVd },
    { p: [cx, bot], t: THl },
    { p: [cx - al, yL], t: TV }, { p: [cx - an, yM], t: TV }, { p: [cx - au, yU], t: TV }])
    + box(cx - au + s, cx + au - s, yM + th / 2, FIG - th)
    + box(cx - al + s, cx + al - s, bot + th, yM - th / 2);
}

// ── Spacing ───────────────────────────────────────────────────────────────────
// Sidebearings are set by what the edge DOES, not by the letter: a flat edge takes the full
// bearing, a round one 0.80 of it, an open or diagonal one 0.62. That alone fixes most of
// the colour; the kern table below only handles pairs where the two shapes lean apart.
const SHAPE = { h:'ff', a:'rf', n:'ff', b:'fr', u:'ff', m:'ff', w:'oo', o:'rr', e:'rr',
                s:'rr', v:'oo', r:'fo', t:'ff', f:'ff', i:'ff', g:'rr', '!':'ff',
                '0':'rr', '1':'of', c:'ro', j:'of', k:'fo', p:'fr', q:'rf', d:'rf',
                l:'ff', x:'oo', y:'oo', z:'ff', B:'ff', '.':'oo', ',':'oo',
                '2':'rf', '3':'rr', '4':'or', '5':'fr', '6':'rr', '7':'or', '8':'rr', '9':'rr' };
// The three classes were spread too far apart: flat|flat opened to 94u while open|open
// closed to 59u, so the same word held two different rhythms. Narrowed to 64–85u at the
// same average colour, which lets the kern table shrink correspondingly (see kS).
const SBK = { f: 0.90, r: 0.82, o: 0.68 };
const KERN = {
  ma:-24, na:-18, ua:-16, ha:-14, ba:-10, oa:-10, ea:-12, ra:-26, va:-30, wa:-30, ta:-14, ga:-10, sa:-10,
  av:-24, aw:-24, an:-4, ab:-4,
  ro:-18, rs:-14, rt:-20, rv:-30, rg:-14, rn:-8, ru:-8, re:-16, rm:-8, rf:-14,
  fo:-14, fi:-8, ft:-20, fs:-10, fe:-12, fa:-14, fu:-8,
  ov:-16, ow:-16, of:-10, os:-8, on:-4,
  to:-12, ts:-8, te:-10, tv:-14, tw:-14,
  si:-6, se:-6, so:-6, st:-6, iv:-12, ib:-4,
  ge:-8, be:-10, ee:-6, eo:-4, ef:-6, es:-6, nt:-6, ur:-6, mb:-4, br:-6, bu:-4, hu:-2, um:-2, we:-14, wo:-14,
  ya:-30, yo:-16, ye:-16, ys:-12, xa:-10, xe:-8, za:-14, ze:-8, ka:-16, ke:-14, ko:-12, ky:-20,
  ca:-4, ce:-4, ck:-6, co:-4, ct:-8, pa:-8, pe:-6, po:-4, py:-16, qu:-6, jo:-6, ju:-6,
  ax:-8, ay:-20, ey:-14, oy:-14, ny:-14, my:-14, ty:-14, ry:-24, iy:-8, uy:-8, gy:-10, by:-14,
  ap:-6, aq:-6, oc:-4, ec:-4, sc:-6, tc:-6,
  // pairs the shape classes can't see: a diagonal or a stem set deep inside its own advance
  vc:-16, vo:-14, ve:-14, vs:-10, et:-14, st:-14, gl:-12, gt:-10, da:-14, de:-8, do:-8,
  tz:-16, az:-10, oz:-10, ez:-10, ol:-10, al:-10, ul:-8, il:-6,
  oj:-8, aj:-8, ej:-8, uj:-6, ja:-6
};
function glyphWidth(ch, s) {
  if (RESHAPE_W[ch] != null) return RESHAPE_W[ch];
  if (ch === 'f') return Math.max(158 + s, 62 + (150 + 0.24 * s) + 9);
  const W = { h:379, a:370, n:379, b:379, u:379, m:2*330-s, w:2*330-s, o:379, e:379,
              s:340, v:340, r:300, t:158+s, i:s, '0':330, '1':164+s,
              l:s, c:379, j:100+s, k:380, p:379, q:379, d:379, x:340, y:379, z:340,
              B:400, '.':1.12*s, ',':1.12*s,
              '2':330, '3':330, '4':360, '5':330, '6':330, '7':330, '8':330, '9':330 };
  if (W[ch] != null) return W[ch];
  if (EXT_BASE[ch]) return glyphWidth(EXT_BASE[ch], s);
  return EXT_W[ch];
}
const BUILD = { h: buildH, a: buildA, n: buildN, b: buildB, u: buildU, m: buildM, w: buildW,
                o: buildO, e: buildE, s: buildS, v: buildV, r: buildR, t: buildT, f: buildF,
                i: buildI, l: buildL, '!': buildExcl, '0': buildZero, '1': buildOne,
                c: buildC, j: buildJ, k: buildK, p: buildP, q: buildQ, d: buildD,
                x: buildX, y: buildY, z: buildZ, B: buildCapB,
                '.': buildPeriod, ',': buildComma,
                '2': build2, '3': build3, '4': build4, '5': build5,
                '6': build6, '7': build7, '8': build8, '9': build9 };

// ── The construction, extended ────────────────────────────────────────────────
// Capitals, punctuation, signs, accents and the composed letters, built from the parts the
// thirty already use: stems with the family's corners, bars on the bar's own radius,
// diagonals joined with true circular fillets, rings and bowls on the ring's rule, curved
// strokes drawn as centrelines under the contrast law. A new glyph therefore carries the
// family's weight, contrast and terminals at every stem width, and interpolates by
// construction. It is a start for Fabio to edit, drawn the way the set is drawn.
//
// The capital's rules come from the B, the one capital in the artwork: a capital stem is
// 1.20 s, a bar 0.68 s·k, a bowl's walls 1.03 s and its top and bottom 0.76 s·k. Tops are
// cornered at 0.20 s and feet at 0.30 s (the family foot), the inside of a junction at
// 0.22 s (the t's rule), a bar end on 0.30 of its own thickness (the z's rule).
const CAP = 715, CAPOV = 722;
const capStem = s => 1.20 * s, capBar = s => 0.68 * s * contrastK(s);
const capWall = s => 1.03 * s, capTop = s => 0.76 * s * contrastK(s);
const CAPR = s => ({ t: 0.20 * s, f: 0.30 * s, j: 0.22 * s });
// a closed polygon with a circular fillet at every vertex (r: one radius, or one per vertex;
// 0 = sharp). Radii are clamped to what the two edges at a vertex can carry.
function poly(V, r) {
  const n = V.length, pts = [];
  for (let i = 0; i < n; i++) {
    const a = V[(i - 1 + n) % n], b = V[i], c = V[(i + 1) % n];
    const d1 = nrm([b[0] - a[0], b[1] - a[1]]), d2 = nrm([c[0] - b[0], c[1] - b[1]]);
    const l1 = Math.hypot(b[0] - a[0], b[1] - a[1]), l2 = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const cross = d1[0] * d2[1] - d1[1] * d2[0];
    if (Math.abs(cross) < 1e-6) { pts.push({ p: b, t: d2, tin: d1 }); continue; }
    const dot = -(d1[0] * d2[0] + d1[1] * d2[1]), ang = Math.acos(Math.max(-1, Math.min(1, dot)));
    let ri = Array.isArray(r) ? r[i] : r;
    ri = Math.min(ri, 0.48 * l1 * Math.tan(ang / 2), 0.48 * l2 * Math.tan(ang / 2));
    if (ri < 0.5) { pts.push({ p: b, t: d2, tin: d1 }); continue; }
    pts.push(...corner(b, d1, d2, ri));
  }
  return contour(pts);
}
const rrect = (x0, y0, x1, y1, r) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], r);
// a straight stroke from a to b, w wide, with its ends rounded on r
function bar(a, b, w, r) {
  const d = nrm([b[0] - a[0], b[1] - a[1]]), n = [-d[1] * w / 2, d[0] * w / 2];
  return poly([[a[0] + n[0], a[1] + n[1]], [a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]]], r);
}
// lines as [point, direction]; a line moved w to its left; where two lines cross
const line = (p, d) => [p, d];
const offL = (L, w) => [[L[0][0] - L[1][1] * w, L[0][1] + L[1][0] * w], L[1]];
const X = (A, B) => isect(A[0], A[1], B[0], B[1]);
const hline = y => [[0, y], THr], vline = x => [[x, 0], TV];
// a rounded box — every counter of a capital bowl is one (the B's rule)
function box(xl, xr, yb, yt, r) {
  const rc = Math.min(r, 0.49 * (xr - xl), 0.49 * (yt - yb));
  return contour([
    { p: [xl, yb + rc], t: TVd }, { p: [xl + rc, yb], t: THr },
    { p: [xr - rc, yb], t: THr }, { p: [xr, yb + rc], t: TV },
    { p: [xr, yt - rc], t: TV }, { p: [xr - rc, yt], t: THl },
    { p: [xl + rc, yt], t: THl }, { p: [xl, yt - rc], t: TVd }]);
}
const boxR = (xl, xr, yb, yt) => Math.min(0.38 * (xr - xl), 0.38 * (yt - yb));
// move or scale a path
function scalePath(d, k) { const tk = d.match(/[MCLZ]|-?[\d.]+/g); return tk.map(t => /^[MCLZ]$/.test(t) ? (t === 'M' ? '\nM' : t === 'Z' ? 'Z' : t) : fx(+t * k)).join(' ').replace(/\n/g, '').replace(/([MCLZ]) /g, '$1').replace(/ Z/g, 'Z').trim(); }
function shiftPath(d, dx, dy) {
  const tk = d.match(/[MCLZ]|-?[\d.]+/g); let out = '', i = 0;
  while (i < tk.length) {
    const t = tk[i];
    if (t === 'M' || t === 'L') { out += `${t}${fx(+tk[i + 1] + dx)} ${fx(+tk[i + 2] + dy)}`; i += 3; }
    else if (t === 'C') { out += `C${fx(+tk[i + 1] + dx)} ${fx(+tk[i + 2] + dy)} ${fx(+tk[i + 3] + dx)} ${fx(+tk[i + 4] + dy)} ${fx(+tk[i + 5] + dx)} ${fx(+tk[i + 6] + dy)}`; i += 7; }
    else { out += 'Z'; i++; }
  }
  return out;
}

// ── capitals: the straight ones, as polygons ──
function buildCapI(s) { const r = CAPR(s); return poly([[0, 0], [capStem(s), 0], [capStem(s), CAP], [0, CAP]], [r.f, r.f, r.t, r.t]); }
function buildCapL(s) { const bs = capStem(s), th = capBar(s), W = 400, r = CAPR(s), rb = 0.30 * th;
  return poly([[0, 0], [W, 0], [W, th], [bs, th], [bs, CAP], [0, CAP]], [r.f, rb, rb, r.j, r.t, r.t]); }
function buildCapE(s) { const bs = capStem(s), th = capBar(s), W = 410, Wm = 372, r = CAPR(s), rb = 0.30 * th, yB = 0.515 * CAP - th / 2;
  return poly([[0, 0], [W, 0], [W, th], [bs, th], [bs, yB], [Wm, yB], [Wm, yB + th], [bs, yB + th], [bs, CAP - th], [W, CAP - th], [W, CAP], [0, CAP]],
              [r.f, rb, rb, r.j, r.j, rb, rb, r.j, r.j, rb, rb, r.t]); }
function buildCapF(s) { const bs = capStem(s), th = capBar(s), W = 400, Wm = 362, r = CAPR(s), rb = 0.30 * th, yB = 0.515 * CAP - th / 2;
  return poly([[0, 0], [bs, 0], [bs, yB], [Wm, yB], [Wm, yB + th], [bs, yB + th], [bs, CAP - th], [W, CAP - th], [W, CAP], [0, CAP]],
              [r.f, r.f, r.j, rb, rb, r.j, r.j, rb, rb, r.t]); }
function buildCapH(s) { const bs = capStem(s), th = capBar(s), W = 480, r = CAPR(s), yB = 0.515 * CAP - th / 2;
  return poly([[0, 0], [bs, 0], [bs, yB], [W - bs, yB], [W - bs, 0], [W, 0], [W, CAP], [W - bs, CAP], [W - bs, yB + th], [bs, yB + th], [bs, CAP], [0, CAP]],
              [r.f, r.f, r.j, r.j, r.f, r.f, r.t, r.t, r.j, r.j, r.t, r.t]); }
function buildCapT(s) { const bs = capStem(s), th = capBar(s), W = 440, cx = W / 2, r = CAPR(s), rb = 0.30 * th;
  return poly([[cx - bs / 2, 0], [cx + bs / 2, 0], [cx + bs / 2, CAP - th], [W, CAP - th], [W, CAP], [0, CAP], [0, CAP - th], [cx - bs / 2, CAP - th]],
              [r.f, r.f, r.j, rb, rb, rb, rb, r.j]); }

// ── capitals: the diagonal ones. Outer edges are placed, inner edges are the outer ones
// moved in by the stroke, and every junction is where two edges cross. ──
function buildCapA(s) {
  const W = 520, th = capBar(s), dw = 1.08 * s, r = CAPR(s), cx = W / 2, apex = 0.62 * capStem(s);
  const oL = line([0, 0], nrm([cx - apex, CAP])), oR = line([W, 0], nrm([-(W - cx - apex), CAP]));
  const iL = offL(oL, -dw), iR = offL(oR, dw);
  const yB = 0.24 * CAP, base = hline(0), b0 = hline(yB), b1 = hline(yB + th), top = hline(CAP);
  return poly([[0, 0], X(iL, base), X(iL, b0), X(iR, b0), X(iR, base), [W, 0], X(oR, top), X(oL, top)], [r.f, r.j, r.j, r.j, r.j, r.f, r.t, r.t])
       + poly([X(iL, b1), X(iR, b1), X(iL, iR)], r.j);
}
function buildCapV(s) {
  const W = 500, k = contrastK(s), dwL = 1.08 * s, dwR = s * (0.62 + 0.30 * k), r = CAPR(s), Vo = [0.5 * W, -7];
  const oL = line([0, CAP], nrm([Vo[0], Vo[1] - CAP])), oR = line([W, CAP], nrm([Vo[0] - W, Vo[1] - CAP]));
  const iL = offL(oL, dwL), iR = offL(oR, -dwR), top = hline(CAP);
  return poly([X(oL, top), Vo, X(oR, top), X(iR, top), X(iL, iR), X(iL, top)], [r.t, r.f, r.t, r.t, r.j, r.t]);
}
function buildCapW(s) {
  const W = 720, k = contrastK(s), dw = 1.0 * s, dwT = s * (0.62 + 0.30 * k), r = CAPR(s);
  const V1 = [0.27 * W, -7], V2 = [0.73 * W, -7], M = [0.5 * W, 0.94 * CAP];
  // e1 and e4 are the outer edges of the outside strokes, e2 and e3 the outer edges of the
  // middle pair (they meet at the peak M); every inner edge is its outer edge moved in
  const e1 = line([0, CAP], nrm([V1[0], V1[1] - CAP])), e2 = line(V1, nrm([M[0] - V1[0], M[1] - V1[1]]));
  const e3 = line(M, nrm([V2[0] - M[0], V2[1] - M[1]])), e4 = line(V2, nrm([W - V2[0], CAP - V2[1]]));
  const R1 = offL(e1, dw), L2 = offL(e2, dwT), R3 = offL(e3, dw), L4 = offL(e4, dwT), top = hline(CAP);
  return poly([[0, CAP], V1, M, V2, [W, CAP], X(L4, top), X(L4, R3), X(R3, top), X(L2, top), X(L2, R1), X(R1, top)],
              [r.t, r.f, r.j, r.f, r.t, r.t, r.j, r.t, r.t, r.j, r.t]);
}
function buildCapX(s) {
  const W = 470, k = contrastK(s), dwA = 1.06 * s, dwB = s * (0.66 + 0.30 * k), r = CAPR(s);
  // A rises to the right, B to the left; A2 and B2 are their second edges, moved in by the stroke
  const A = line([0, 0], nrm([W - 1.1 * dwA, CAP])), B = line([W, 0], nrm([-(W - 1.1 * dwB), CAP]));
  const A2 = offL(A, -dwA), B2 = offL(B, dwB), base = hline(0), top = hline(CAP);
  return poly([X(A, base), X(A2, base), X(A2, B2), X(B2, base), X(B, base), X(B, A2), X(A2, top), X(A, top), X(A, B), X(B, top), X(B2, top), X(B2, A)],
              [r.f, r.f, r.j, r.f, r.f, r.j, r.t, r.t, r.j, r.t, r.t, r.j]);
}
function buildCapY(s) {
  const W = 470, k = contrastK(s), bs = capStem(s), dwL = 1.04 * s, dwR = s * (0.66 + 0.30 * k), r = CAPR(s), cx = W / 2, yJ = 0.44 * CAP;
  const oL = line([0, CAP], nrm([cx - bs / 2, yJ - CAP])), oR = line([W, CAP], nrm([cx + bs / 2 - W, yJ - CAP]));
  const iL = offL(oL, dwL), iR = offL(oR, -dwR), top = hline(CAP), sL = vline(cx - bs / 2), sR = vline(cx + bs / 2);
  return poly([[cx - bs / 2, 0], [cx + bs / 2, 0], X(sR, oR), X(oR, top), X(iR, top), X(iL, iR), X(iL, top), X(oL, top), X(sL, oL)],
              [r.f, r.f, r.j, r.t, r.t, r.j, r.t, r.t, r.j]);
}
function buildCapZ(s) {
  const W = 440, th = capBar(s), dw = 1.02 * s, r = CAPR(s), rb = 0.30 * th;
  const D = line([W, CAP - th], nrm([-(W - dw), -(CAP - 2 * th)])), D2 = offL(D, -dw);
  const b0 = hline(0), b1 = hline(th), t0 = hline(CAP - th), t1 = hline(CAP);
  return poly([[0, 0], [W, 0], [W, th], X(D, b1), [W, CAP - th], [W, CAP], [0, CAP], [0, CAP - th], X(D2, t0), [0, th]],
              [rb, rb, rb, r.j, rb, rb, rb, rb, r.j, rb]);
}
function buildCapN(s) {
  const W = 490, bs = capStem(s), dwv = 1.30 * s, r = CAPR(s);
  const D = line([bs, CAP], nrm([W - 2 * bs, -(CAP - dwv)])), D2 = offL(D, -dwv * (W - 2 * bs) / Math.hypot(W - 2 * bs, CAP - dwv));
  const L1 = vline(bs), L2 = vline(W - bs), top = hline(CAP), base = hline(0);
  return poly([[0, 0], [bs, 0], X(L1, D2), X(D2, base), [W, 0], [W, CAP], [W - bs, CAP], X(L2, D), [bs, CAP], [0, CAP]],
              [r.f, r.f, r.j, r.j, r.f, r.t, r.t, r.j, r.t, r.t]);
}
function buildCapM(s) {
  const W = 590, bs = capStem(s), dwv = 1.24 * s, r = CAPR(s), cx = W / 2, Vo = [cx, 0.10 * CAP];
  const oL = line([bs, CAP - dwv], nrm([Vo[0] - bs, Vo[1] - CAP + dwv])), oR = line([W - bs, CAP - dwv], nrm([Vo[0] - W + bs, Vo[1] - CAP + dwv]));
  const uL = line([bs, CAP], oL[1]), uR = line([W - bs, CAP], oR[1]);
  return poly([[0, 0], [bs, 0], [bs, CAP - dwv], Vo, [W - bs, CAP - dwv], [W - bs, 0], [W, 0], [W, CAP], [W - bs, CAP], X(uL, uR), [bs, CAP], [0, CAP]],
              [r.f, r.f, r.j, r.f, r.j, r.f, r.f, r.t, r.t, r.j, r.t, r.t]);
}
function buildCapK(s) {
  const W = 470, bs = capStem(s), r = CAPR(s), vA = 1.12 * s, vL = 1.22 * s, aTop = 0.53 * CAP, lBot = 0.42 * CAP;
  const dA = nrm([W - bs, CAP - aTop]), dL = nrm([W - bs, -lBot]), nA = [-dA[0], -dA[1]], nL = [-dL[0], -dL[1]];
  const crotch = isect([bs, aTop - vA], dA, [bs, lBot + vL], dL);
  return contour([
    { p: [bs, CAP - r.t], t: TVd },
    ...corner([bs, aTop], TVd, dA, r.j), ...corner([W, CAP], dA, TVd, r.t), ...corner([W, CAP - vA], TVd, nA, r.t),
    ...corner(crotch, nA, dL, r.j), ...corner([W, vL], dL, TVd, r.f), ...corner([W, 0], TVd, nL, r.f),
    ...corner([bs, lBot], nL, TVd, r.j), ...corner([bs, 0], TVd, THl, r.f), ...corner([0, 0], THl, TV, r.f),
    ...corner([0, CAP], TV, THr, r.t), { p: [bs - r.t, CAP], t: THr }]);
}

// ── capitals: the round ones, on the ring's and the bowl's rules ──
// the ring opened on the right with the family's cut terminals (the c's construction)
function ringOpen(W, bot, top, wall, th, s) {
  const cx = W / 2, cy = (top + bot) / 2, hs = 0.18 * (top - bot), nSL = [-SL[0], -SL[1]];
  const xl = wall, xr = W - wall, yb = bot + th, yt = top - th, rt = 0.26 * s;
  const yTi = cy - hs - SLANT * wall, yTo = cy + hs - SLANT * wall;
  const crT = Math.min(0.42 * (xr - xl), 0.85 * (yt - yb));
  const crB = Math.max(0.10 * s, Math.min(crT, (yTi - yb) - 0.28 * s));
  return contour([
    ...corner([W, cy + hs], SL, TV, rt),
    { p: [cx, top], t: THl }, { p: [0, cy + hs], t: TVd },
    { p: [0, cy - hs], t: TVd }, { p: [cx, bot], t: THr },
    ...corner([W, cy - hs], TV, nSL, rt),
    ...corner([xr, yTi], nSL, TVd, rt),
    { p: [xr, yb + crB], t: TVd }, { p: [xr - crB, yb], t: THl },
    { p: [xl + crB, yb], t: THl }, { p: [xl, yb + crB], t: TV },
    { p: [xl, yt - crT], t: TV }, { p: [xl + crT, yt], t: THr },
    { p: [xr - crT, yt], t: THr }, { p: [xr, yt - crT], t: TVd },
    ...corner([xr, yTo], TVd, SL, rt)]);
}
function buildCapC(s) { return ringOpen(470, -7, CAPOV, capWall(s), capTop(s), s); }
function buildCapO(s) { return buildRing(500, -7, CAPOV, capWall(s), capTop(s)); }
function buildCapQ(s) { return buildCapO(s) + bar([0.58 * 500, 0.16 * CAP], [0.88 * 500, -0.16 * CAP], 1.02 * s, 0.30 * s); }
function buildCapG(s) {
  const W = 500, wall = capWall(s), th = capTop(s), r = CAPR(s), bot = -7, top = CAPOV;
  const cx = W / 2, cy = (top + bot) / 2, hs = 0.18 * (top - bot), xl = wall, xr = W - wall, yb = bot + th, yt = top - th, rt = 0.26 * s;
  const crT = Math.min(0.42 * (xr - xl), 0.85 * (yt - yb)), crB = Math.min(crT, 0.85 * (0.44 * CAP - yb));
  const thB = capBar(s), yBT = 0.47 * CAP, yBB = yBT - thB, xBar = 0.52 * W, rb = 0.30 * thB, yTo = cy + hs - SLANT * wall;
  return contour([
    ...corner([W, cy + hs], SL, TV, rt),
    { p: [cx, top], t: THl }, { p: [0, cy + hs], t: TVd }, { p: [0, cy - hs], t: TVd }, { p: [cx, bot], t: THr },
    { p: [W, cy - hs], t: TV }, { p: [W, yBT - rb], t: TV }, { p: [W - rb, yBT], t: THl },
    { p: [xBar + rb, yBT], t: THl }, { p: [xBar, yBT - rb], t: TVd }, { p: [xBar, yBB + rb], t: TVd }, { p: [xBar + rb, yBB], t: THr },
    { p: [xr - r.j, yBB], t: THr }, { p: [xr, yBB - r.j], t: TVd },
    { p: [xr, yb + crB], t: TVd }, { p: [xr - crB, yb], t: THl },
    { p: [xl + crB, yb], t: THl }, { p: [xl, yb + crB], t: TV },
    { p: [xl, yt - crT], t: TV }, { p: [xl + crT, yt], t: THr },
    { p: [xr - crT, yt], t: THr }, { p: [xr, yt - crT], t: TVd },
    ...corner([xr, yTo], TVd, SL, rt)]);
}
function buildCapD(s) {
  const bs = capStem(s), W = 480, wall = capWall(s), tt = capTop(s), r = CAPR(s);
  const R = Math.min(0.48 * (W - bs), 0.42 * CAP);
  const cl = bs, cr = W - wall, cb = tt, ct = CAP - tt;
  return contour([
    { p: [0, CAP - r.t], t: TV }, { p: [r.t, CAP], t: THr }, { p: [W - R, CAP], t: THr }, { p: [W, CAP - R], t: TVd },
    { p: [W, R], t: TVd }, { p: [W - R, 0], t: THl }, { p: [r.f, 0], t: THl }, { p: [0, r.f], t: TV }])
    + box(cl, cr, cb, ct, Math.min(0.49 * (cr - cl), 0.42 * (ct - cb)));
}
function buildCapU(s) {
  const W = 470, bs = capStem(s), tt = capTop(s), r = CAPR(s), cx = W / 2, ro = -7 + cx, ib = -7 + tt, ri = ib + (cx - bs);
  return contour([
    { p: [0, CAP - r.t], t: TV }, { p: [r.t, CAP], t: THr }, { p: [bs - r.t, CAP], t: THr }, { p: [bs, CAP - r.t], t: TVd },
    { p: [bs, ri], t: TVd }, { p: [cx, ib], t: THr }, { p: [W - bs, ri], t: TV },
    { p: [W - bs, CAP - r.t], t: TV }, { p: [W - bs + r.t, CAP], t: THr }, { p: [W - r.t, CAP], t: THr }, { p: [W, CAP - r.t], t: TVd },
    { p: [W, ro], t: TVd }, { p: [cx, -7], t: THl }, { p: [0, ro], t: TV }]);
}
function buildCapJ(s) {
  const W = 320, bs = capStem(s), tt = capTop(s), r = CAPR(s), x0 = W - bs, bot = -7, Rt = 0.36 * CAP, rr = 0.30 * tt;
  return contour([
    { p: [W, CAP - r.t], t: TVd }, { p: [W, bot + Rt], t: TVd },
    { p: [rr, bot], t: THl }, { p: [0, bot + rr], t: TV }, { p: [0, bot + tt - rr], t: TV }, { p: [rr, bot + tt], t: THr },
    { p: [x0, bot + 0.78 * Rt], t: TV }, { p: [x0, CAP - r.t], t: TV }, { p: [x0 + r.t, CAP], t: THr }, { p: [W - r.t, CAP], t: THr }]);
}
function buildCapP(s) {
  const bs = capStem(s), W = 440, wall = capWall(s), tt = capTop(s), r = CAPR(s), yBB = 0.42 * CAP;
  const R = Math.min(0.45 * (W - bs), 0.45 * (CAP - yBB));
  const cl = bs, cr = W - wall, cb = yBB + tt, ct = CAP - tt;
  return contour([
    { p: [0, CAP - r.t], t: TV }, { p: [r.t, CAP], t: THr }, { p: [W - R, CAP], t: THr }, { p: [W, CAP - R], t: TVd },
    { p: [W, yBB + R], t: TVd }, { p: [W - R, yBB], t: THl }, { p: [bs + r.j, yBB], t: THl }, { p: [bs, yBB - r.j], t: TVd },
    { p: [bs, r.f], t: TVd }, { p: [bs - r.f, 0], t: THl }, { p: [r.f, 0], t: THl }, { p: [0, r.f], t: TV }])
    + box(cl, cr, cb, ct, boxR(cl, cr, cb, ct));
}
function buildCapR(s) {
  const bs = capStem(s), W = 510, W1 = 420, wall = capWall(s), tt = capTop(s), r = CAPR(s), yBB = 0.44 * CAP, legw = 1.10 * s;
  const R = Math.min(0.45 * (W1 - bs), 0.45 * (CAP - yBB));
  const cl = bs, cr = W1 - wall, cb = yBB + tt, ct = CAP - tt;
  // the leg leaves the bowl's right wall just above the underside and lands on the far right;
  // its inner edge is the outer one moved in by the stroke
  const Lo = line([W1, yBB + 0.12 * R], nrm([W - W1, -(yBB + 0.12 * R)])), dLeg = Lo[1], nLeg = [-dLeg[0], -dLeg[1]];
  const Li = offL(Lo, -legw), base = hline(0), under = hline(yBB);
  return contour([
    { p: [0, CAP - r.t], t: TV }, { p: [r.t, CAP], t: THr }, { p: [W1 - R, CAP], t: THr }, { p: [W1, CAP - R], t: TVd },
    ...corner(Lo[0], TVd, dLeg, r.j),
    ...corner([W, 0], dLeg, THl, r.f), ...corner(X(Li, base), THl, nLeg, r.f),
    ...corner(X(Li, under), nLeg, THl, r.j),
    { p: [bs + r.j, yBB], t: THl }, { p: [bs, yBB - r.j], t: TVd },
    { p: [bs, r.f], t: TVd }, { p: [bs - r.f, 0], t: THl }, { p: [r.f, 0], t: THl }, { p: [0, r.f], t: TV }])
    + box(cl, cr, cb, ct, boxR(cl, cr, cb, ct));
}
// the s's construction at any size: two bowls of one radius joined by a spine, as a
// centreline under the contrast law (the s itself keeps its own numbers)
function sCurve(W, top, bot, wall, th, taperK) {
  const span = top - bot, cxU = 0.494 * W, yU = bot + 0.733 * span, cxL = 0.506 * W, yL = bot + 0.237 * span;
  const a = 0.494 * W - wall / 2, bU = 0.267 * span - th / 2, bL = 0.237 * span - th / 2;
  const E = (cx, cy, ra, rb, deg) => { const t = deg * Math.PI / 180; return { p: [cx + ra * Math.cos(t), cy + rb * Math.sin(t)], d: [-ra * Math.sin(t), rb * Math.cos(t)] }; };
  const up = d => nrm(d), dn = d => nrm([-d[0], -d[1]]);
  const n1 = E(cxU, yU, a, bU, -16), n2 = E(cxU, yU, a, bU, 90), n3 = E(cxU, yU, a, bU, 180), n4 = E(cxU, yU, a, bU, 228);
  const n6 = E(cxL, yL, a, bL, 44), n7 = E(cxL, yL, a, bL, 0), n8 = E(cxL, yL, a, bL, -90), n9 = E(cxL, yL, a, bL, -195);
  const nodes = [
    { p: n1.p, t: up(n1.d) }, { p: n2.p, t: up(n2.d) }, { p: n3.p, t: up(n3.d) }, { p: n4.p, t: up(n4.d) },
    { p: [(n4.p[0] + n6.p[0]) / 2, (n4.p[1] + n6.p[1]) / 2], t: nrm([n6.p[0] - n4.p[0], n6.p[1] - n4.p[1]]) },
    { p: n6.p, t: dn(n6.d) }, { p: n7.p, t: dn(n7.d) }, { p: n8.p, t: dn(n8.d) }, { p: n9.p, t: dn(n9.d) }];
  return strokePath(nodes, (u, n) => (th + (wall - th) * Math.abs(n[0])) * (0.74 + 0.26 * Math.min(1, Math.min(u, 1 - u) / (taperK || 0.13))));
}
function buildCapS(s) { return sCurve(430, CAPOV, -7, 1.08 * s, capTop(s)); }

// ── punctuation and signs ──
// the family's own width law for a centreline stroke, tapered toward its ends like the s
const lawW = (s, th, taper) => (u, n) => (th + (s - th) * Math.abs(n[0])) * (taper ? (0.80 + 0.20 * Math.min(1, Math.min(u, 1 - u) / taper)) : 1);
const drop = (s, x, y) => shiftPath(buildPeriod(s), x, y);
function buildQuestion(s) {
  const k = contrastK(s), th = 0.72 * s * k, W = 330, cx = W / 2, R = 0.26 * CAP, yc = CAP - R;
  const E = ell(cx, yc, cx - s / 2 - 4, R - th / 2);
  const a = E(180), b = E(90), c = E(0);
  const stroke = strokePath([
    { p: a.p, t: a.cw }, { p: b.p, t: b.cw }, { p: c.p, t: c.cw },
    { p: [cx + 8, 0.40 * CAP], t: nrm([-0.45, -1]), h0: 0.36 }, { p: [cx, 0.30 * CAP], t: TVd, h1: 0.40 }, { p: [cx, 0.22 * CAP], t: TVd }], lawW(s, th, 0.10));
  return stroke + drop(s, cx - 0.56 * s, 0);
}
function buildQuestionDown(s) { return flipPath(buildQuestion(s), 330, 521); }
function buildExclamDown(s) { return flipPath(buildExcl(s), null, 521); }
function buildColon(s) { const r = 0.56 * s; return buildPeriod(s) + drop(s, 0, 521 - 2.3 * r); }
function buildSemicolon(s) { const r = 0.56 * s; return buildComma(s) + drop(s, 0, 521 - 2.3 * r); }
function buildEllipsis(s) { const w = 1.12 * s; return buildPeriod(s) + drop(s, w + 0.8 * s, 0) + drop(s, 2 * (w + 0.8 * s), 0); }
function buildMiddot(s) { const r = 0.56 * s; return drop(s, 0, 0.5 * 521 - r); }
function buildBullet(s) { const r = 0.42 * 521 / 2 + 0.2 * s, cx = r, cy = 0.5 * 521; return contour([{ p: [cx - r, cy], t: TV }, { p: [cx, cy + r], t: THr }, { p: [cx + r, cy], t: TVd }, { p: [cx, cy - r], t: THl }]); }
function buildQuoteSingle(s) { const w = 0.92 * s, h = 0.30 * CAP; return rrect(0, CAP - h, w, CAP, [0.34 * w, 0.34 * w, 0.20 * s, 0.20 * s]); }
function buildQuoteDbl(s) { const w = 0.92 * s, gap = 0.72 * s; return buildQuoteSingle(s) + shiftPath(buildQuoteSingle(s), w + gap, 0); }
// the comma raised to the cap line is the closing quote; turned round it is the opening one
function buildQuoteRight(s) { const r = 0.56 * s; return shiftPath(buildComma(s), 0, CAP - 2.44 * r); }
function buildQuoteLeft(s) { const r = 0.56 * s; return shiftPath(flipPath(buildComma(s), 2 * r, 1.10 * r), 0, CAP - 2.44 * r); }
function buildQuoteDblRight(s) { return buildQuoteRight(s) + shiftPath(buildQuoteRight(s), 1.72 * s, 0); }
function buildQuoteDblLeft(s) { return buildQuoteLeft(s) + shiftPath(buildQuoteLeft(s), 1.72 * s, 0); }
function dash(W, s) { const k = contrastK(s), th = 0.72 * s * k, y = 0.53 * 521; return rrect(0, y - th / 2, W, y + th / 2, 0.30 * th); }
function buildHyphen(s) { return dash(210, s); }
function buildEndash(s) { return dash(480, s); }
function buildEmdash(s) { return dash(920, s); }
function buildMinus(s) { return dash(360, s); }
function buildUnderscore(s) { const k = contrastK(s), th = 0.72 * s * k; return rrect(0, -0.62 * th - 60, 460, 0.38 * th - 60, 0.30 * th); }
function buildParenLeft(s) {
  const k = contrastK(s), th = 0.72 * s * k, w = 0.86 * s, top = CAP + 40, bot = DESC - 20, W = 230;
  const E = ell(W - w / 2, (top + bot) / 2, W - w, (top - bot) / 2 - th / 2 + 18);
  const a = E(112), b = E(180), c = E(248);
  return strokePath([{ p: a.p, t: a.ccw }, { p: b.p, t: b.ccw }, { p: c.p, t: c.ccw }], lawW(s * 0.9, th, 0));
}
function buildParenRight(s) { return flipPath(buildParenLeft(s), 230, null); }
function buildBracketLeft(s) { const w = 0.88 * s, k = contrastK(s), th = 0.72 * s * k, W = 220, r = CAPR(s), rb = 0.30 * th, top = CAP + 40, bot = DESC - 20;
  return poly([[0, bot], [W, bot], [W, bot + th], [w, bot + th], [w, top - th], [W, top - th], [W, top], [0, top]], [r.t, rb, rb, r.j, r.j, rb, rb, r.t]); }
function buildBracketRight(s) { return flipPath(buildBracketLeft(s), 220, null); }
function buildBraceLeft(s) {
  const k = contrastK(s), th = 0.72 * s * k, W = 260, top = CAP + 40, bot = DESC - 20, yM = (top + bot) / 2, cx = W - 0.44 * W, rr = 0.20 * (top - bot);
  return strokePath([
    { p: [W, top - th / 2], t: THl, h0: 0.55 }, { p: [cx, top - rr], t: TVd, h0: 0.40, h1: 0.40 }, { p: [cx, yM + 0.6 * rr], t: TVd, h0: 0.30 },
    { p: [0.36 * cx, yM], t: nrm([-1, -0.35]), h0: 0.30, h1: 0.30 }, { p: [cx, yM - 0.6 * rr], t: TVd, h1: 0.30, h0: 0.40 },
    { p: [cx, bot + rr], t: TVd, h1: 0.40 }, { p: [W, bot + th / 2], t: THr, h1: 0.55 }], lawW(0.9 * s, th, 0));
}
function buildBraceRight(s) { return flipPath(buildBraceLeft(s), 260, null); }
function buildSlash(s) { const dw = 1.0 * s, W = 360, top = CAP + 20, bot = DESC + 30; const d = nrm([W - dw, top - bot]); const dwh = dw / d[1]; return poly([[0, bot], [dwh, bot], [W, top], [W - dwh, top]], 0.26 * s); }
function buildBackslash(s) { return flipPath(buildSlash(s), 360, null); }
function buildBarV(s) { const w = 0.9 * s; return rrect(0, DESC - 20, w, CAP + 40, 0.20 * s); }
function chevron(W, yM, h, th, s, open) {
  // two bars meeting at a point on the left (open = 'left') or right
  const r = CAPR(s), tip = [0, yM], top = [W, yM + h], bot = [W, yM - h];
  const eT = line(tip, nrm([W, h])), eB = line(tip, nrm([W, -h]));
  const iT = offL(eT, -th), iB = offL(eB, th), right = vline(W);
  const d = poly([tip, X(eB, right), X(iB, right), X(iT, iB), X(iT, right), X(eT, right)], [r.j, 0.30 * th, 0.30 * th, r.j, 0.30 * th, 0.30 * th]);
  return open === 'right' ? flipPath(d, W, null) : d;
}
function buildLess(s) { const k = contrastK(s), th = 0.78 * s * k; return chevron(360, 0.53 * 521, 0.42 * 521, th, s, 'left'); }
function buildGreater(s) { const k = contrastK(s), th = 0.78 * s * k; return chevron(360, 0.53 * 521, 0.42 * 521, th, s, 'right'); }
function rotateChevronUp(s) {
  const k = contrastK(s), th = 0.66 * s * k, r = CAPR(s), W = 300, h = 0.30 * CAP, cx = W / 2, apexY = CAP;
  const eL = line([0, apexY - h], nrm([cx, h])), eR = line([cx, apexY], nrm([cx, -h]));
  const iL = offL(eL, -th), iR = offL(eR, -th), base = hline(apexY - h);
  return poly([[0, apexY - h], X(iL, base), X(iL, iR), X(iR, base), [W, apexY - h], [cx, apexY]], [0.30 * th, 0.30 * th, r.j, 0.30 * th, 0.30 * th, r.j]);
}
function buildPlus(s) { const k = contrastK(s), th = 0.78 * s * k, W = 360, cy = 0.53 * 521, r = 0.30 * th, j = 0.22 * s, cx = W / 2, h = 0.78 * s;
  return poly([[cx - h / 2, cy - W / 2], [cx + h / 2, cy - W / 2], [cx + h / 2, cy - th / 2], [W, cy - th / 2], [W, cy + th / 2], [cx + h / 2, cy + th / 2], [cx + h / 2, cy + W / 2], [cx - h / 2, cy + W / 2], [cx - h / 2, cy + th / 2], [0, cy + th / 2], [0, cy - th / 2], [cx - h / 2, cy - th / 2]],
              [r, r, j, r, r, j, r, r, j, r, r, j]); }
function buildEqual(s) { const k = contrastK(s), th = 0.78 * s * k, W = 360, cy = 0.53 * 521, g = 0.42 * 521 / 2;
  return rrect(0, cy - g - th / 2, W, cy - g + th / 2, 0.30 * th) + rrect(0, cy + g - th / 2, W, cy + g + th / 2, 0.30 * th); }
function buildMultiply(s) { const k = contrastK(s), th = 0.78 * s * k, W = 330, cy = 0.53 * 521, h = W / 2;
  return bar([0, cy - h], [W, cy + h], th, 0.30 * th) + bar([0, cy + h], [W, cy - h], th, 0.30 * th); }
function buildDivide(s) { const k = contrastK(s), th = 0.72 * s * k, r = 0.56 * s, cy = 0.53 * 521; return buildMinus(s) + drop(s, 180 - r, cy + th / 2 + 0.36 * s) + drop(s, 180 - r, cy - th / 2 - 0.36 * s - 2.32 * r); }
function buildNumberSign(s) { const k = contrastK(s), th = 0.78 * s * k, W = 470, r = 0.30 * th, y1 = 0.30 * CAP, y2 = 0.66 * CAP;
  const dw = 0.94 * s, lean = 0.18 * CAP;
  return rrect(0, y1 - th / 2, W, y1 + th / 2, r) + rrect(0, y2 - th / 2, W, y2 + th / 2, r)
       + bar([0.28 * W, 0], [0.28 * W + lean, CAP], dw, 0.30 * dw) + bar([0.66 * W, 0], [0.66 * W + lean, CAP], dw, 0.30 * dw); }
function buildAsterisk(s) { const k = contrastK(s), th = 0.80 * s * k, W = 330, cx = W / 2, cy = CAP - W / 2, R = W / 2;
  let d = ''; for (let i = 0; i < 3; i++) { const a = (90 + i * 60) * Math.PI / 180; d += bar([cx - R * Math.cos(a), cy - R * Math.sin(a)], [cx + R * Math.cos(a), cy + R * Math.sin(a)], th, 0.36 * th); } return d; }
function buildPercent(s) { const k = contrastK(s), th = 0.66 * s * k, W = 560, rw = 0.66 * s, D = 0.40 * CAP;
  const ring = (x, y) => circleRing(x + D / 2, y + D / 2, D / 2, rw, th);
  return ring(0, CAP - D) + ring(W - D, 0) + bar([0.22 * W, -7], [0.78 * W, CAP + 7], 0.84 * s, 0.30 * s); }
function buildAmpersand(s) {
  const k = contrastK(s), th = 0.72 * s * k, W = 580;
  const EU = ell(0.40 * W, 0.735 * CAP, 0.24 * W, 0.235 * CAP), EL = ell(0.42 * W, 0.315 * CAP, 0.36 * W, 0.315 * CAP);
  const u1 = EU(-30), u2 = EU(90), u3 = EU(180), l1 = EL(-12), l2 = EL(-90), l3 = EL(180), l4 = EL(120);
  return strokePath([
    { p: u1.p, t: u1.ccw }, { p: u2.p, t: u2.ccw }, { p: u3.p, t: u3.ccw },
    { p: [0.52 * W, 0.47 * CAP], t: nrm([1, -0.85]), h0: 0.36, h1: 0.36 },
    { p: l1.p, t: l1.cw }, { p: l2.p, t: l2.cw }, { p: l3.p, t: l3.cw }, { p: l4.p, t: l4.cw },
    { p: [W, 0.34 * CAP], t: nrm([1, 0.25]), h1: 0.40 }], lawW(s, th, 0.06));
}
function buildAt(s) {
  const k = contrastK(s), th = 0.66 * s * k, W = 640, cx = W / 2, cy = 0.42 * CAP, ry = 0.58 * CAP, rx = cx - 0.45 * s;
  const E = ell(cx, cy, rx, ry), o = [E(-55), E(-90), E(180), E(90), E(0), E(-30)];
  const outer = strokePath(o.map(q => ({ p: q.p, t: q.cw })), lawW(0.82 * s, 0.9 * th, 0.05));
  // the a inside is Aqua's own a, at three quarters, sitting on the curl's middle
  const a = basePath('a', s), kk = 0.74, ab = bbox(a);
  return outer + shiftPath(scalePath(a, kk), cx + 0.04 * W - kk * (ab.xmin + ab.xmax) / 2, cy - kk * (ab.ymin + ab.ymax) / 2);
}
function buildDollar(s) { const W = 400, k = contrastK(s); return sCurve(W, CAP + 4, -7, 0.94 * s, 0.72 * s * k) + rrect(W / 2 - 0.30 * s, -0.11 * CAP, W / 2 + 0.30 * s, CAP + 0.11 * CAP, 0.30 * s); }
function buildEuro(s) { const k = contrastK(s), th = 0.66 * s * k, W = 470, top = CAPOV, y1 = 0.42 * CAP, y2 = 0.58 * CAP;
  return ringOpen(W, -7, top, capWall(s), capTop(s), s) + rrect(-40, y1 - th / 2, 0.62 * W, y1 + th / 2, 0.30 * th) + rrect(-40, y2 - th / 2, 0.62 * W, y2 + th / 2, 0.30 * th); }
function buildSterling(s) {
  const k = contrastK(s), th = 0.72 * s * k, W = 420, xs = 0.34 * W, R = 0.22 * CAP;
  const E = ell(xs + R, CAP - R, R, R - th / 2);
  const a = E(0), b = E(90), c = E(180);
  return strokePath([{ p: a.p, t: a.ccw }, { p: b.p, t: b.ccw }, { p: c.p, t: c.ccw },
    { p: [xs, 0.30 * CAP], t: TVd, h0: 0.40 }, { p: [0.10 * W, th / 2 + 10], t: nrm([-0.9, -1]), h0: 0.30, h1: 0.40 }, { p: [W, th / 2], t: THr, h1: 0.40 }], lawW(s, th, 0.06))
    + rrect(0.06 * W, 0.44 * CAP - th / 2, 0.66 * W, 0.44 * CAP + th / 2, 0.30 * th);
}
// the wave: two bends of one radius, wide enough for the stroke at Black to turn inside them
function buildTilde(s) { const k = contrastK(s), th = 0.66 * s * k, W = 440, y = 0.53 * 521, h = 0.16 * 521;
  return strokePath([{ p: [0, y - 0.55 * h], t: nrm([1, 0.75]), h0: 0.42 }, { p: [0.29 * W, y + h], t: THr, h0: 0.42, h1: 0.42 }, { p: [0.71 * W, y - h], t: THr, h0: 0.42, h1: 0.42 }, { p: [W, y + 0.55 * h], t: nrm([1, 0.75]), h1: 0.42 }], lawW(0.86 * s, th, 0.08)); }
function buildDegree(s) { const D = 0.30 * CAP, k = contrastK(s), th = 0.56 * s * k; return circleRing(D / 2, CAP - D / 2, D / 2, 0.60 * s, th); }
function buildGuillemetLeft(s) { const k = contrastK(s), th = 0.66 * s * k, one = chevron(190, 0.5 * 521, 0.26 * 521, th, s, 'left'); return one + shiftPath(one, 200, 0); }
function buildGuillemetRight(s) { return flipPath(buildGuillemetLeft(s), 390, null); }

// ── accents: the marks, placed on a base ──
// A mark is drawn at x = 0 with its bottom at y = 0 and placed by placeMark: centred on the
// base's ink (on the stem for i and j) and lifted above it by the i's own dot gap.
const MARK_GAP = 66;
function markAcute(s) { const k = contrastK(s), w = 0.78 * s; return bar([-0.05 * s, 0], [0.62 * s + 20, 0.72 * (0.30 * 521)], w, 0.42 * w); }
function markGrave(s) { return flipPath(markAcute(s), 0, null); }
function markCircumflex(s) { const k = contrastK(s), th = 0.62 * s * k, r = CAPR(s), hw = 0.26 * 521, h = 0.30 * 521 * 0.72;
  const eL = line([-hw, 0], nrm([hw, h])), eR = line([0, h], nrm([hw, -h])), iL = offL(eL, -th), iR = offL(eR, -th), base = hline(0);
  return poly([[-hw, 0], X(iL, base), X(iL, iR), X(iR, base), [hw, 0], [0, h]], [0.30 * th, 0.30 * th, r.j, 0.30 * th, 0.30 * th, r.j]); }
function markCaron(s) { return flipPath(markCircumflex(s), null, 0.30 * 521 * 0.72); }
function markDot(s) { const r = 0.53 * s; return contour([{ p: [-r, r], t: TV }, { p: [0, 2 * r], t: THr }, { p: [r, r], t: TVd }, { p: [0, 0], t: THl }]); }
function markDieresis(s) { const r = 0.50 * s, g = r + 0.22 * s; return shiftPath(markDot(s), -g, 0) + shiftPath(markDot(s), g, 0); }
function markTilde(s) { const k = contrastK(s), th = 0.60 * s * k, W = 0.52 * 521, h = 0.07 * 521;
  return strokePath([{ p: [-W / 2, 0 + h * 0.2], t: nrm([1, 1.2]), h0: 0.40 }, { p: [-0.20 * W, 2 * h + h * 0.2], t: THr, h0: 0.36, h1: 0.36 }, { p: [0.20 * W, 0 + h * 0.2], t: THr, h0: 0.36, h1: 0.36 }, { p: [W / 2, 2 * h + h * 0.2], t: nrm([1, 1.2]), h1: 0.40 }], lawW(0.86 * s, th, 0.08)); }
// a small true ring: outer circle and inner circle, the wall carrying the contrast
function circleRing(cx, cy, R, wall, th) {
  const ring = (r, rx, ry) => contour([{ p: [cx - rx, cy], t: TV }, { p: [cx, cy + ry], t: THr }, { p: [cx + rx, cy], t: TVd }, { p: [cx, cy - ry], t: THl }]);
  return ring(R, R, R) + ring(0, R - wall, R - th);
}
function markRing(s) { const D = 0.36 * 521, k = contrastK(s), th = 0.56 * s * k; return circleRing(0, D / 2, D / 2, 0.60 * s, th); }
function markMacron(s) { const k = contrastK(s), th = 0.60 * s * k, W = 0.50 * 521; return rrect(-W / 2, 0, W / 2, th, 0.30 * th); }
function markCedilla(s) { const k = contrastK(s), th = 0.62 * s * k, R = 0.13 * 521;
  return strokePath([{ p: [0, 8], t: TVd, h0: 0.30 }, { p: [R * 0.9, -R], t: TVd, h0: 0.40, h1: 0.40 }, { p: [0, -2 * R], t: THl, h1: 0.40 }, { p: [-R * 0.8, -1.6 * R], t: TV, h1: 0.40 }], lawW(0.8 * s, th, 0.10)); }
const MARKS = { acute: markAcute, grave: markGrave, circumflex: markCircumflex, caron: markCaron, dot: markDot, dieresis: markDieresis, tilde: markTilde, ring: markRing, macron: markMacron, cedilla: markCedilla };
// the base glyph's outline as it is now (edits included), dot dropped for i and j
function baseFor(ch, s) {
  const d = outline(ch, s); if (!d) return null;
  if (ch === 'i' || ch === 'j') { const subs = parsePath(d); return serializePath([subs[0]]); }
  return d;
}
function compose(base, mark, opts = {}) {
  return s => {
    const d = baseFor(base, s); if (!d) return null;
    const b = bbox(d), caps = /[A-Z]/.test(base);
    let cx = (b.xmin + b.xmax) / 2;
    if (base === 'i' || base === 'j') cx = base === 'i' ? s / 2 : 96 + s / 2;
    if (opts.cx) cx = opts.cx(s, b);
    let m = MARKS[mark](s);
    if (mark === 'tilde' || mark === 'cedilla') m = polishPath('mark:' + mark, m, () => MARKS[mark](106));
    if (mark === 'cedilla') return d + shiftPath(m, cx + (opts.dx || 0), 0);
    const y = (caps ? CAP : 521) + MARK_GAP * (caps ? 0.55 : 1) + (opts.dy || 0);
    return d + shiftPath(m, cx + (opts.dx || 0), y);
  };
}
function buildFi(s) { const f = glyph('f', s); return outline('f', s) + shiftPath(baseFor('i', s), f.w - 0.1 * s, 0) + shiftPath(markDot(s), f.w - 0.1 * s + s / 2, 521 + MARK_GAP); }
function buildFl(s) { const f = glyph('f', s); return outline('f', s) + shiftPath(outline('l', s), f.w - 0.1 * s, 0); }

// ── the table: builder, advance width, spacing class, production name, what it is ──
// nz: contours overlap and the glyph fills by winding; stroke: drawn as a centreline and
// polished into cubics (see polished()).
const EXT = {
  A: [buildCapA, 520, 'oo', 'A', 'two diagonals meeting at a flat apex, and a bar'],
  C: [buildCapC, 470, 'ro', 'C', 'the ring opened on the right, cut on the family angle'],
  D: [buildCapD, 480, 'fr', 'D', 'a stem and one big bowl'],
  E: [buildCapE, 410, 'ff', 'E', 'a stem and three bars'],
  F: [buildCapF, 400, 'ff', 'F', 'a stem and two bars'],
  G: [buildCapG, 500, 'rf', 'G', 'the open ring with a bar into it'],
  H: [buildCapH, 480, 'ff', 'H', 'two stems and a bar'],
  I: [buildCapI, 127, 'ff', 'I', 'one stem'],
  J: [buildCapJ, 320, 'of', 'J', 'a stem that turns into a tail'],
  K: [buildCapK, 470, 'fo', 'K', 'a stem, an arm up and a leg down'],
  L: [buildCapL, 400, 'ff', 'L', 'a stem and a bar'],
  M: [buildCapM, 590, 'ff', 'M', 'two stems and a V between them'],
  N: [buildCapN, 490, 'ff', 'N', 'two stems and a diagonal'],
  O: [buildCapO, 500, 'rr', 'O', 'the ring at capital height'],
  P: [buildCapP, 440, 'fr', 'P', 'a stem and a bowl at the top'],
  Q: [buildCapQ, 500, 'rr', 'Q', 'the ring with a tail', true],
  R: [buildCapR, 510, 'fo', 'R', 'a stem, a bowl at the top and a leg'],
  S: [buildCapS, 430, 'rr', 'S', 'the s at capital height', false, true],
  T: [buildCapT, 440, 'oo', 'T', 'a bar and a stem'],
  U: [buildCapU, 470, 'ff', 'U', 'two stems joined by a round bottom'],
  V: [buildCapV, 500, 'oo', 'V', 'two diagonals meeting at the bottom'],
  W: [buildCapW, 720, 'oo', 'W', 'four diagonals'],
  X: [buildCapX, 470, 'oo', 'X', 'two diagonals that cross'],
  Y: [buildCapY, 470, 'oo', 'Y', 'two diagonals meeting on a stem'],
  Z: [buildCapZ, 440, 'ff', 'Z', 'a bar, a diagonal and a bar'],
  '?': [buildQuestion, 'ink', 'ro', 'question', 'a hook over a short stem, and the drop', false, true],
  '¿': [buildQuestionDown, 'ink', 'or', 'questiondown', 'the question mark turned over', false, true],
  '¡': [buildExclamDown, 112, 'ff', 'exclamdown', 'the exclamation mark turned over'],
  ':': [buildColon, 1.12 * 106, 'oo', 'colon', 'two drops'],
  ';': [buildSemicolon, 1.12 * 106, 'oo', 'semicolon', 'a drop over a comma'],
  '…': [buildEllipsis, 3 * 1.12 * 106 + 2 * 0.8 * 106, 'oo', 'ellipsis', 'three drops'],
  '·': [buildMiddot, 1.12 * 106, 'oo', 'periodcentered', 'a drop at the middle'],
  '•': [buildBullet, 0.42 * 521 + 0.4 * 106, 'rr', 'bullet', 'a full round'],
  "'": [buildQuoteSingle, 0.92 * 106, 'ff', 'quotesingle', 'a short stem at the top'],
  '"': [buildQuoteDbl, 2 * 0.92 * 106 + 0.72 * 106, 'ff', 'quotedbl', 'two short stems at the top'],
  '’': [buildQuoteRight, 1.12 * 106, 'oo', 'quoteright', 'the comma, raised'],
  '‘': [buildQuoteLeft, 1.12 * 106, 'oo', 'quoteleft', 'the comma, raised and turned'],
  '”': [buildQuoteDblRight, 2 * 1.12 * 106 + 0.6 * 106, 'oo', 'quotedblright', 'two raised commas'],
  '“': [buildQuoteDblLeft, 2 * 1.12 * 106 + 0.6 * 106, 'oo', 'quotedblleft', 'two raised commas, turned'],
  '-': [buildHyphen, 210, 'ff', 'hyphen', 'a short bar'],
  '–': [buildEndash, 480, 'ff', 'endash', 'a bar'],
  '—': [buildEmdash, 920, 'ff', 'emdash', 'a long bar'],
  '−': [buildMinus, 360, 'ff', 'minus', 'a bar'],
  '_': [buildUnderscore, 460, 'ff', 'underscore', 'a bar under the line'],
  '(': [buildParenLeft, 'ink', 'or', 'parenleft', 'one curve, open to the right', false, true],
  ')': [buildParenRight, 'ink', 'ro', 'parenright', 'one curve, open to the left', false, true],
  '[': [buildBracketLeft, 220, 'ff', 'bracketleft', 'a stem with two short bars'],
  ']': [buildBracketRight, 220, 'ff', 'bracketright', 'a stem with two short bars'],
  '{': [buildBraceLeft, 'ink', 'or', 'braceleft', 'a stem that pinches in the middle', false, true],
  '}': [buildBraceRight, 'ink', 'ro', 'braceright', 'a stem that pinches in the middle', false, true],
  '/': [buildSlash, 360, 'oo', 'slash', 'one diagonal'],
  '\\': [buildBackslash, 360, 'oo', 'backslash', 'one diagonal'],
  '|': [buildBarV, 0.9 * 106, 'ff', 'bar', 'one tall stem'],
  '<': [buildLess, 360, 'of', 'less', 'two bars meeting on the left'],
  '>': [buildGreater, 360, 'fo', 'greater', 'two bars meeting on the right'],
  '^': [rotateChevronUp, 300, 'oo', 'asciicircum', 'two bars meeting at the top'],
  '+': [buildPlus, 360, 'ff', 'plus', 'a bar and a stem crossing'],
  '=': [buildEqual, 360, 'ff', 'equal', 'two bars'],
  '×': [buildMultiply, 330, 'oo', 'multiply', 'two bars crossing', true],
  '÷': [buildDivide, 360, 'ff', 'divide', 'a bar between two drops'],
  '#': [buildNumberSign, 470, 'ff', 'numbersign', 'two bars and two slanted stems', true],
  '*': [buildAsterisk, 330, 'oo', 'asterisk', 'three bars through one point', true],
  '%': [buildPercent, 560, 'ro', 'percent', 'two small rings and a diagonal'],
  '&': [buildAmpersand, 'ink', 'ro', 'ampersand', 'a loop over a loop, and the arm out to the right', true, true],
  '@': [buildAt, 'ink', 'rr', 'at', 'the a inside a big open curve', false, true],
  '$': [buildDollar, 400, 'rr', 'dollar', 'the S with a stem through it', true, true],
  '€': [buildEuro, 'ink', 'ro', 'Euro', 'the open ring with two bars', true],
  '£': [buildSterling, 'ink', 'ro', 'sterling', 'a hooked stem, a foot and a bar', true, true],
  '~': [buildTilde, 'ink', 'oo', 'asciitilde', 'one wave', false, true],
  '°': [buildDegree, 0.30 * CAP, 'rr', 'degree', 'a small ring at the top'],
  '«': [buildGuillemetLeft, 390, 'oo', 'guillemotleft', 'two small chevrons'],
  '»': [buildGuillemetRight, 390, 'oo', 'guillemotright', 'two small chevrons'],
  '´': [s => shiftPath(markAcute(s), 0.3 * s, 521 + MARK_GAP), 'ink', 'oo', 'acute', 'the acute accent alone'],
  '`': [s => shiftPath(markGrave(s), 0.6 * s, 521 + MARK_GAP), 'ink', 'oo', 'grave', 'the grave accent alone'],
  'ˆ': [s => shiftPath(markCircumflex(s), 0.26 * 521, 521 + MARK_GAP), 0.52 * 521, 'oo', 'circumflex', 'the circumflex alone'],
  '¨': [s => shiftPath(markDieresis(s), 0.5 * 106 + 0.22 * 106, 521 + MARK_GAP), 'ink', 'oo', 'dieresis', 'the dieresis alone'],
  '˜': [s => shiftPath(markTilde(s), 0.26 * 521, 521 + MARK_GAP), 0.52 * 521, 'oo', 'tilde', 'the tilde alone', false, true],
  '˚': [s => shiftPath(markRing(s), 0.18 * 521, 521 + MARK_GAP), 0.36 * 521, 'oo', 'ring', 'the ring alone'],
  '¸': [s => shiftPath(markCedilla(s), 0.13 * 521, 0), 'ink', 'oo', 'cedilla', 'the cedilla alone', false, true],
  '¯': [s => shiftPath(markMacron(s), 0.25 * 521, 521 + MARK_GAP), 0.50 * 521, 'oo', 'macron', 'the macron alone'],
  'ˇ': [s => shiftPath(markCaron(s), 0.26 * 521, 521 + MARK_GAP), 0.52 * 521, 'oo', 'caron', 'the caron alone'],
  'ﬁ': [buildFi, 158 + 106 + 106 - 0.1 * 106 + 0, 'ff', 'fi', 'the f and the i, joined', true],
  'ﬂ': [buildFl, 158 + 106 + 106 - 0.1 * 106, 'ff', 'fl', 'the f and the l, joined', true]
};
// the composed letters: base + mark, named the standard way
const COMPOSED = {
  à: ['a', 'grave', 'agrave'], á: ['a', 'acute', 'aacute'], â: ['a', 'circumflex', 'acircumflex'], ä: ['a', 'dieresis', 'adieresis'], ã: ['a', 'tilde', 'atilde'], å: ['a', 'ring', 'aring'],
  ç: ['c', 'cedilla', 'ccedilla'],
  è: ['e', 'grave', 'egrave'], é: ['e', 'acute', 'eacute'], ê: ['e', 'circumflex', 'ecircumflex'], ë: ['e', 'dieresis', 'edieresis'],
  ì: ['i', 'grave', 'igrave'], í: ['i', 'acute', 'iacute'], î: ['i', 'circumflex', 'icircumflex'], ï: ['i', 'dieresis', 'idieresis'],
  ñ: ['n', 'tilde', 'ntilde'],
  ò: ['o', 'grave', 'ograve'], ó: ['o', 'acute', 'oacute'], ô: ['o', 'circumflex', 'ocircumflex'], ö: ['o', 'dieresis', 'odieresis'], õ: ['o', 'tilde', 'otilde'],
  ù: ['u', 'grave', 'ugrave'], ú: ['u', 'acute', 'uacute'], û: ['u', 'circumflex', 'ucircumflex'], ü: ['u', 'dieresis', 'udieresis'],
  ý: ['y', 'acute', 'yacute'], ÿ: ['y', 'dieresis', 'ydieresis'],
  À: ['A', 'grave', 'Agrave'], Á: ['A', 'acute', 'Aacute'], Â: ['A', 'circumflex', 'Acircumflex'], Ä: ['A', 'dieresis', 'Adieresis'], Ã: ['A', 'tilde', 'Atilde'], Å: ['A', 'ring', 'Aring'],
  Ç: ['C', 'cedilla', 'Ccedilla'],
  È: ['E', 'grave', 'Egrave'], É: ['E', 'acute', 'Eacute'], Ê: ['E', 'circumflex', 'Ecircumflex'], Ë: ['E', 'dieresis', 'Edieresis'],
  Ì: ['I', 'grave', 'Igrave'], Í: ['I', 'acute', 'Iacute'], Î: ['I', 'circumflex', 'Icircumflex'], Ï: ['I', 'dieresis', 'Idieresis'],
  Ñ: ['N', 'tilde', 'Ntilde'],
  Ò: ['O', 'grave', 'Ograve'], Ó: ['O', 'acute', 'Oacute'], Ô: ['O', 'circumflex', 'Ocircumflex'], Ö: ['O', 'dieresis', 'Odieresis'], Õ: ['O', 'tilde', 'Otilde'],
  Ù: ['U', 'grave', 'Ugrave'], Ú: ['U', 'acute', 'Uacute'], Û: ['U', 'circumflex', 'Ucircumflex'], Ü: ['U', 'dieresis', 'Udieresis'],
  Ý: ['Y', 'acute', 'Yacute']
};
const MARK_WORDS = { grave: 'a grave accent', acute: 'an acute accent', circumflex: 'a circumflex', dieresis: 'a dieresis', tilde: 'a tilde', ring: 'a ring', cedilla: 'a cedilla', caron: 'a caron', macron: 'a macron', dot: 'a dot' };
// a cedilla hangs into the letter's foot: the two overlap, so the letter fills by winding (with
// even-odd the overlap was cut out as a white notch where the cedilla meets the c)
for (const ch in COMPOSED) { const [base, mark, name] = COMPOSED[ch]; EXT[ch] = [compose(base, mark), null, null, name, `the ${base} with ${MARK_WORDS[mark]}`, mark === 'cedilla', false, base]; }
const EXT_W = {}, EXT_SHAPE = {}, EXT_NAME = {}, EXT_DESC = {}, NONZERO = new Set(), POLISH = new Set(['s', '2', '3', '5']), EXT_BASE = {};
for (const ch in EXT) {
  const [fn, w, shape, name, desc, nz, stroke, base] = EXT[ch];
  BUILD[ch] = nz ? (f => x => windNonzero(f(x)))(fn) : fn; EXT_W[ch] = w; EXT_SHAPE[ch] = shape; EXT_NAME[ch] = name; EXT_DESC[ch] = desc; GNAME[ch] = name;
  if (nz) NONZERO.add(ch); if (stroke) POLISH.add(ch); if (base) EXT_BASE[ch] = base;
}
// A glyph that fills by winding must run every hole the other way round from the contour
// that holds it: even depth one way, odd depth the other.
function windNonzero(d) {
  const subs = parsePath(d); if (subs.length < 2) return d;
  const flat = subs.map(sub => sub.flatMap(sg => sg[4] === 'L' ? [sg[0]] : [0, 0.25, 0.5, 0.75].map(t => bezAt([sg[0], sg[1], sg[2], sg[3]], t))));
  const area = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  const inside = (pt, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const out = subs.map((sub, i) => {
    let depth = 0; for (let j = 0; j < subs.length; j++) if (j !== i && inside(flat[i][0], flat[j])) depth++;
    const ccw = area(flat[i]) > 0, want = depth % 2 === 0;
    if (ccw === want) return sub;
    return sub.slice().reverse().map(sg => [sg[3], sg[2], sg[1], sg[0], sg[4]]);
  });
  return serializePath(out);
}
function describeGlyph(ch) { return EXT_DESC[ch] || null; }
// Every centreline stroke (the s, the 2 3 5, the ?, the &, ...) comes out of strokePath as
// a polyline of hundreds of pieces. It is polished into cubics with a point at every corner
// and extreme, with the splits found once at Black and replayed at every other weight, so
// the outline is a drawing and still blends. See simplifyPath.
const POLISH_OPTS = { tol: 1.2, corner: 60, span: 6, K: 8, onlyLines: true }, PLAN = {};
function polishPath(key, d, at106) {
  if (!d) return d;
  if (!PLAN[key]) PLAN[key] = simplifyPath(at106(), POLISH_OPTS).plan;
  return simplifyPath(d, POLISH_OPTS, PLAN[key]).d;
}
// ── Drawn masters ────────────────────────────────────────────────────────────
// Outlines that came back redrawn from Illustrator. These glyphs stop being parametric:
// the axis interpolates them point-for-point between the two drawn weights, the way the
// g already interpolates by offset. Everything else is still built from parameters.
const MASTERS = {
  'c': { ch: 'c', black: "M360.3 350.4C371.5 354.2 379 364.7 379 376.5C379 460.2 294.2 528 189.5 528C84.8 528 0 451.4 0 356.8C0 292.6 0 228.4 0 164.2C0 69.6 84.8 -7 189.5 -7C294.2 -7 379 52.4 379 125.7C379 144.6 360.4 157.9 342.6 151.8C325.6 146 308.6 140.3 291.7 134.5C280.5 130.7 273 120.2 273 108.4C273 108.4 273 108.4 273 108.4C273 86.8 255.5 69.3 233.9 69.3C215.5 69.3 197 69.3 178.6 69.3C138.5 69.3 106 101.8 106 141.9C106 221.8 106 301.6 106 381.5C106 420.3 137.4 451.7 176.1 451.7C185 451.7 194 451.7 202.9 451.7C241.6 451.7 273 420.3 273 381.5C273 374.1 273 366.7 273 359.2C273 340.4 291.6 327.1 309.4 333.1C326.4 338.9 343.4 344.7 360.3 350.4Z", regular: "M369.7 353.6C375.2 355.5 379 360.8 379 366.7C379 455.8 294.2 528 189.5 528C84.8 528 0 451.4 0 356.8C0 292.6 0 228.4 0 164.2C0 69.6 84.8 -7 189.5 -7C294.2 -7 379 61 379 145C379 154.4 369.7 161 360.8 158C352.3 155.1 343.8 152.2 335.3 149.4C329.8 147.5 326 142.2 326 136.3C326 138 326 139.6 326 141.2C326 74.4 271.9 20.3 205.1 20.3C205.9 20.3 206.6 20.3 207.4 20.3C122.1 20.3 53 89.4 53 174.7C53 245.2 53 315.5 53 386C53 449.3 104.3 500.7 167.7 500.7C182.2 500.7 196.8 500.7 211.3 500.7C274.7 500.7 326 449.3 326 386C326 376.7 326 367.4 326 358C326 348.6 335.3 341.9 344.2 345C352.7 347.9 361.2 350.7 369.7 353.6Z" },
  'e': { ch: 'e', black: "M357.8 230.2C369.5 230.2 379 239.7 379 251.4C379 286.5 379 321.7 379 356.8C379 451.4 294.2 528 189.5 528C84.8 528 0 451.4 0 356.8C0 292.6 0 228.4 0 164.2C0 69.6 84.8 -7 189.5 -7C294.2 -7 379 52.4 379 125.7C379 144.6 360.4 157.9 342.6 151.8C325.6 146 308.6 140.3 291.7 134.5C280.5 130.7 273 120.2 273 108.4C273 108.4 273 108.4 273 108.4C273 86.8 255.5 69.3 233.9 69.3C214.6 69.3 195.4 69.3 176.1 69.3C137.4 69.3 106 100.7 106 139.5C106 162.7 106 185.8 106 209C106 220.7 115.5 230.2 127.2 230.2C204.1 230.2 280.9 230.2 357.8 230.2ZM106 327.7C106 345.6 106 363.6 106 381.5C106 420.3 137.4 451.7 176.1 451.7C185 451.7 194 451.7 202.9 451.7C241.6 451.7 273 420.3 273 381.5C273 363.6 273 345.6 273 327.7C273 316 263.5 306.5 251.8 306.5C210.3 306.5 168.7 306.5 127.2 306.5C115.5 306.5 106 316 106 327.7Z", regular: "M368.4 279.2C374.3 279.2 379 283.9 379 289.8C379 312.1 379 334.5 379 356.8C379 451.4 294.2 528 189.5 528C84.8 528 0 451.4 0 356.8C0 292.6 0 228.4 0 164.2C0 69.6 84.8 -7 189.5 -7C294.2 -7 379 61 379 145C379 154.4 369.7 161 360.8 158C352.3 155.1 343.8 152.2 335.3 149.4C329.8 147.5 326 142.2 326 136.3C326 138 326 139.6 326 141.2C326 74.4 271.9 20.3 205.1 20.3C192.5 20.3 180.1 20.3 167.7 20.3C104.3 20.3 53 71.7 53 135C53 179.6 53 224 53 268.6C53 274.4 57.7 279.2 63.6 279.2C165.2 279.2 266.8 279.2 368.4 279.2ZM53 317.1C53 340.1 53 363 53 386C53 449.3 104.3 500.7 167.7 500.7C182.2 500.7 196.8 500.7 211.3 500.7C274.7 500.7 326 449.3 326 386C326 363 326 340.1 326 317.1C326 311.2 321.3 306.5 315.4 306.5C231.5 306.5 147.5 306.5 63.6 306.5C57.7 306.5 53 311.2 53 317.1Z" },
  'y': { ch: 'y', black: "M106 491.3C106 378.5 106 265.7 106 152.8C106 106.7 143.4 69.3 189.5 69.3C235.6 69.3 273 106.7 273 152.8C273 251.5 273 350.2 273 448.9C273 475.2 289.3 490.5 307.1 496.6C321.7 501.5 336.3 506.5 350.9 511.4C365.6 516.4 379 502.4 379 491.3C379 309.2 379 127.1 379 -55C379 -151.7 290.8 -230 182.1 -230C169.4 -230 159.2 -219.7 159.2 -207.1C159.2 -196.9 159.2 -186.8 159.2 -176.6C159.2 -163.9 169.4 -153.7 182.1 -153.7C232.3 -153.7 273 -125.2 273 -90C273 -81.8 273 -37.3 273 -29.1C273 37.2 225.4 -7 166.8 -7C74.7 -7 0 67.7 0 159.8C0 256.1 0 352.5 0 448.9C0 475.2 16.3 490.5 34.1 496.6C48.7 501.5 63.3 506.5 77.9 511.4C92.6 516.4 106 502.4 106 491.3Z", regular: "M53 506.2C53 389.7 53 273.3 53 156.8C53 81.4 114.1 20.3 189.5 20.3C264.9 20.3 326 81.4 326 156.8C326 266.2 326 375.6 326 485C326 498.1 334.1 505.7 343.1 508.8C350.4 511.3 357.7 513.7 364.9 516.2C372.3 518.7 379 511.7 379 506.2C379 319.1 379 132.1 379 -55C379 -151.7 284.3 -230 167.4 -230C162.9 -230 159.2 -226.3 159.2 -221.8C159.2 -218.2 159.2 -214.5 159.2 -210.9C159.2 -206.3 162.9 -202.7 167.4 -202.7C255 -202.7 326 -152.2 326 -90C326 -72 326 -17.9 326 0C326 58.4 254.7 -7 166.8 -7C74.7 -7 0 67.7 0 159.8C0 268.2 0 376.6 0 485C0 498.1 8.1 505.7 17.1 508.8C24.4 511.3 31.7 513.7 38.9 516.2C46.3 518.7 53 511.7 53 506.2Z" },
  'k': { ch: 'k', black: "M106 721.3C106 590.3 106 459.2 106 328.2C106 307.3 131.4 297 146 311.9C201.9 369.2 257.8 426.5 313.6 483.7C326.9 497.3 350 487.9 350 468.9C350 453.1 350 437.3 350 421.5C350 416 347.8 410.7 344 406.7C301.2 362.9 258.5 319.1 215.8 275.3C206.7 266 207 251 216.5 242C258.8 202.3 329.5 134.1 371.8 94.4C376.1 90.4 378.5 84.8 378.5 78.9C378.5 59.5 378.5 40 378.5 20.5C378.5 1.9 356.3 -7.7 342.8 5.1C286.5 58 201.6 139.4 145.3 192.3C130.4 206.3 106 195.8 106 175.3C106 127.5 106 79.6 106 31.8C106 14.2 91.8 0 74.2 0C60.1 0 45.9 0 31.8 0C14.2 0 0 14.2 0 31.8C0 247.5 0 463.2 0 678.9C0 705.2 16.3 720.5 34.1 726.6C48.7 731.5 63.3 736.5 77.9 741.4C92.6 746.4 106 732.4 106 721.3Z", regular: "M53 736.2C53 589.4 53 442.7 53 296C53 286.1 64.6 280.7 72.2 287.1C159 360.1 245.8 433.2 332.6 506.3C339.5 512.1 350 507.2 350 498.2C350 489.4 350 480.7 350 471.9C350 468.7 348.6 465.8 346.2 463.8C266.8 396.9 187.3 330 107.9 263.1C102.2 258.3 102.4 249.4 108.2 244.9C187.5 183.8 280.8 108.5 360 47.4C362.6 45.4 364.1 42.3 364.1 39C364.1 28.5 364.1 18 364.1 7.5C364.1 -1.3 354 -6.3 347 -0.9C260 66.3 158.8 147.6 71.8 214.7C64.1 220.7 53 215.2 53 205.5C53 142.3 53 79.1 53 15.9C53 7.1 45.9 0 37.1 0C30 0 23 0 15.9 0C7.1 0 0 7.1 0 15.9C0 248.9 0 481.9 0 715C0 728.1 8.1 735.7 17.1 738.8C24.4 741.3 31.7 743.7 38.9 746.2C46.3 748.7 53 741.7 53 736.2Z" },
  'comma': { ch: ',', black: "M0 73.6C0 112.9 20.7 144.8 46.3 144.8C86.3 144.8 118.7 110.8 118.7 68.9C118.7 -12.8 100.3 -79.5 52.2 -79.5C3.4 -67.4 0 37.2 0 73.6Z", regular: "M0 36.8C0 56.5 10.4 72.4 23.2 72.4C43.1 72.4 59.4 55.4 59.4 34.4C59.4 -6.4 43.4 -40.5 26.1 -39.8C8.9 -37.9 0 18.6 0 36.8Z" },
  'r': { ch: 'r', black: "M219 528C263.7 528 300 491.7 300 447C300 432.5 300 418 300 403.4C300 377.1 283.7 361.9 265.9 355.8C251.3 350.8 236.7 345.9 222.1 340.9C207.4 335.9 194 349.9 194 361C194 376.6 194 392.1 194 407.7C194 432 174.3 451.7 150 451.7C125.7 451.7 106 432 106 407.7C106 282.4 106 157.1 106 31.8C106 14.2 91.8 0 74.2 0C60.1 0 45.9 0 31.8 0C14.2 0 0 14.2 0 31.8C0 170.8 0 338.9 0 477.9C0 504.2 28.5 489 46.3 495.1C60.9 500 63.3 506.5 77.9 511.4C118 525.1 155.5 528 219 528Z", regular: "M192.5 528C251.9 528 300 479.9 300 420.5C300 414.2 300 407.9 300 401.6C300 388.4 291.9 380.8 282.9 377.7C275.6 375.3 268.3 372.8 261.1 370.3C253.7 367.8 247 374.8 247 380.4C247 388.1 247 395.9 247 403.7C247 457.2 203.6 500.7 150 500.7C96.4 500.7 53 457.2 53 403.7C53 274.4 53 145.2 53 15.9C53 7.1 45.9 0 37.1 0C30 0 23 0 15.9 0C7.1 0 0 7.1 0 15.9C0 172.3 0 341.1 0 497.5C0 510.6 13.7 504.1 22.7 507.2C30 509.7 31.7 513.7 38.9 516.2C82.6 531.1 123.4 528 192.5 528Z" },
  'a': { ch: 'a', black: "M84.4 486.7C168.2 527.1 187.9 528 264 528C322.5 528 370 480.5 370 422C370 309.3 370 196.7 370 84C370 61.9 352.1 44 330 44C305.8 44 305 11.7 286 6C243.5 -6.8 214.2 -7 155.4 -7C69.6 -7 0 63.3 0 150C0 224.6 52.8 285 118 285C198.6 285 264 310.9 264 342.8C264 348.8 264 354.8 264 360.7C264 402.8 229.9 436.8 187.9 436.8C156.9 436.8 133.5 433 103.9 423.8C86.5 418.4 68.1 428.2 62.7 445.5C57.4 462.8 68 478.8 84.4 486.7ZM106 143.2C106 96.6 144.5 58.7 191.9 58.7C239.3 58.7 277.8 96.6 277.8 143.2C277.8 189.9 239.3 227.8 191.9 227.8C144.5 227.8 106 189.9 106 143.2Z", regular: "M70.9 498.5C186.5 532.9 194.4 528 293.2 528C335.6 528 370 493.6 370 451.2C370 328.8 370 206.4 370 84C370 61.9 352.1 44 330 44C305.8 44 305 11.7 286 6C243.5 -6.8 214.2 -7 155.4 -7C69.6 -7 0 63.3 0 150C0 224.6 52.8 285 118 285C227.9 285 317 296.4 317 326.9C317 345.4 317 363.8 317 382.3C317 442.7 268 491.7 207.5 491.7C163 491.7 119.8 485.7 76.3 475.5C70 474 63.6 477.9 62.2 484.3C60.7 490.6 64.7 496.6 70.9 498.5ZM58.3 142.1C58.3 74.5 115.6 19.7 186.3 19.7C257 19.7 314.3 74.5 314.3 142.1C314.3 209.7 257 264.5 186.3 264.5C115.6 264.5 58.3 209.7 58.3 142.1Z" },
  'b': { ch: 'b', black: "M106 721.3C106 669.5 106 617.7 106 565.8C106 528.3 163.8 528 181.7 528C203.8 528 225.9 528 248 528C320.3 528 379 469.3 379 397C379 306 379 215 379 124C379 51.7 320.3 -7 248 -7C212.7 -7 227.3 -7 192 -7C139.7 -7 122.2 29 106 29C86.2 29 86.2 -7 70 -7C57.2 -7 44.5 -7 31.8 -7C14.2 -7 0 7.2 0 24.8C0 242.8 0 460.9 0 678.9C0 705.2 16.3 720.5 34.1 726.6C48.7 731.5 63.3 736.5 77.9 741.4C92.6 746.4 106 732.4 106 721.3ZM106 152.8C106 106.7 143.4 69.3 189.5 69.3C189.5 69.3 189.5 69.3 189.5 69.3C235.6 69.3 273 106.7 273 152.8C273 224.6 273 296.4 273 368.2C273 414.3 235.6 451.7 189.5 451.7C189.5 451.7 189.5 451.7 189.5 451.7C143.4 451.7 106 414.3 106 368.2C106 296.4 106 224.6 106 152.8Z", regular: "M53 736.2C53 673.1 53 610 53 546.9C53 524.3 81.9 528 90.8 528C134.7 528 178.6 528 222.5 528C308.9 528 379 457.9 379 371.5C379 297.5 379 223.5 379 149.5C379 63.1 308.9 -7 222.5 -7C172 -7 171.5 -7 121 -7C80.2 -7 61.1 11 53 11C43.1 11 43.1 -7 35 -7C28.6 -7 22.3 -7 15.9 -7C7.1 -7 0 0.1 0 8.9C0 244.3 0 479.6 0 715C0 728.1 8.1 735.7 17.1 738.8C24.4 741.3 31.7 743.7 38.9 746.2C46.3 748.7 53 741.7 53 736.2ZM53 156.8C53 81.4 114.1 20.3 189.5 20.3C189.5 20.3 189.5 20.3 189.5 20.3C264.9 20.3 326 81.4 326 156.8C326 225.9 326 295.1 326 364.2C326 439.6 264.9 500.7 189.5 500.7C189.5 500.7 189.5 500.7 189.5 500.7C114.1 500.7 53 439.6 53 364.2C53 295.1 53 225.9 53 156.8Z" },
  'h': { ch: 'h', black: "M106 721.3C106 667.6 106 613.9 106 560.2C106 510.5 120.3 470.1 138 470.1C173.9 470.1 178.4 528 258.5 528C325.1 528 379 474.1 379 407.5C379 282.3 379 157 379 31.8C379 14.2 364.8 0 347.2 0C333.1 0 318.9 0 304.8 0C287.2 0 273 14.2 273 31.8C273 143.9 273 256.1 273 368.2C273 414.3 235.6 451.7 189.5 451.7C143.4 451.7 106 414.3 106 368.2C106 256.1 106 143.9 106 31.8C106 14.2 91.8 0 74.2 0C60.1 0 45.9 0 31.8 0C14.2 0 0 14.2 0 31.8C0 247.5 0 463.2 0 678.9C0 705.2 16.3 720.5 34.1 726.6C48.7 731.5 63.3 736.5 77.9 741.4C92.6 746.4 106 732.4 106 721.3Z", regular: "M53 736.2C53 671 53 605.8 53 540.6C53 515.7 67.3 495.6 85 495.6C135.5 495.6 140 528 232 528C313.2 528 379 462.2 379 381C379 259.3 379 137.6 379 15.9C379 7.1 371.9 0 363.1 0C356 0 349 0 341.9 0C333.1 0 326 7.1 326 15.9C326 132 326 248.1 326 364.2C326 439.6 264.9 500.7 189.5 500.7C114.1 500.7 53 439.6 53 364.2C53 248.1 53 132 53 15.9C53 7.1 45.9 0 37.1 0C30 0 23 0 15.9 0C7.1 0 0 7.1 0 15.9C0 248.9 0 481.9 0 715C0 728.1 8.1 735.7 17.1 738.8C24.4 741.3 31.7 743.7 38.9 746.2C46.3 748.7 53 741.7 53 736.2Z" },
  'p': { ch: 'p', black: "M106 -200.3C106 -148.5 106 -96.7 106 -44.8C106 -3.5 163.8 -7 181.7 -7C203.8 -7 225.9 -7 248 -7C320.3 -7 379 51.7 379 124C379 215 379 306 379 397C379 469.3 320.3 528 248 528C212.7 528 227.3 528 192 528C128.6 528 122.2 492 106 492C86.2 492 86.2 528 70 528C57.2 528 44.5 528 31.8 528C14.2 528 0 513.8 0 496.2C0 278.2 0 60.1 0 -157.9C0 -184.2 16.3 -199.5 34.1 -205.6C48.7 -210.5 63.3 -215.5 77.9 -220.4C92.6 -225.4 106 -211.4 106 -200.3ZM106 368.2C106 414.3 143.4 451.7 189.5 451.7C189.5 451.7 189.5 451.7 189.5 451.7C235.6 451.7 273 414.3 273 368.2C273 296.4 273 224.6 273 152.8C273 106.7 235.6 69.3 189.5 69.3C189.5 69.3 189.5 69.3 189.5 69.3C143.4 69.3 106 106.7 106 152.8C106 224.6 106 296.4 106 368.2Z", regular: "M53 -215.2C53 -152.1 53 -89 53 -25.9C53 -7.6 81.9 -7 90.8 -7C134.7 -7 178.6 -7 222.5 -7C308.9 -7 379 63.1 379 149.5C379 223.5 379 297.5 379 371.5C379 457.9 308.9 528 222.5 528C172 528 171.5 528 121 528C81.1 528 61.1 510 53 510C43.1 510 43.1 528 35 528C28.6 528 22.3 528 15.9 528C7.1 528 0 520.9 0 512.1C0 276.7 0 41.4 0 -194C0 -207.1 8.1 -214.7 17.1 -217.8C24.4 -220.3 31.7 -222.7 38.9 -225.2C46.3 -227.7 53 -220.7 53 -215.2ZM53 364.2C53 439.6 114.1 500.7 189.5 500.7C189.5 500.7 189.5 500.7 189.5 500.7C264.9 500.7 326 439.6 326 364.2C326 295.1 326 225.9 326 156.8C326 81.4 264.9 20.3 189.5 20.3C189.5 20.3 189.5 20.3 189.5 20.3C114.1 20.3 53 81.4 53 156.8C53 225.9 53 295.1 53 364.2Z" },
  'd': { ch: 'd', black: "M273 721.3C273 669.5 273 617.7 273 565.8C273 528 215.2 528 197.3 528C175.2 528 153.1 528 131 528C58.7 528 0 469.3 0 397C0 306 0 215 0 124C0 51.7 58.7 -7 131 -7C166.3 -7 151.7 -7 187 -7C241.4 -7 256.8 29 273 29C292.8 29 292.8 -7 309 -7C321.8 -7 334.5 -7 347.2 -7C364.8 -7 379 7.2 379 24.8C379 242.8 379 460.9 379 678.9C379 705.2 362.7 720.5 344.9 726.6C330.3 731.5 315.7 736.5 301.1 741.4C286.4 746.4 273 732.4 273 721.3ZM273 152.8C273 106.7 235.6 69.3 189.5 69.3C189.5 69.3 189.5 69.3 189.5 69.3C143.4 69.3 106 106.7 106 152.8C106 224.6 106 296.4 106 368.2C106 414.3 143.4 451.7 189.5 451.7C189.5 451.7 189.5 451.7 189.5 451.7C235.6 451.7 273 414.3 273 368.2C273 296.4 273 224.6 273 152.8Z", regular: "M326 736.2C326 673.1 326 610 326 546.9C326 541.2 319.2 528 288.2 528C244.3 528 200.4 528 156.5 528C70.1 528 0 457.9 0 371.5C0 297.5 0 223.5 0 149.5C0 63.1 70.1 -7 156.5 -7C207 -7 207.5 -7 258 -7C304 -7 317.9 11 326 11C335.9 11 335.9 -7 344 -7C350.4 -7 356.7 -7 363.1 -7C371.9 -7 379 0.1 379 8.9C379 244.3 379 479.6 379 715C379 728.1 370.9 735.7 361.9 738.8C354.6 741.3 347.3 743.7 340.1 746.2C332.7 748.7 326 741.7 326 736.2ZM326 156.8C326 81.4 264.9 20.3 189.5 20.3C189.5 20.3 189.5 20.3 189.5 20.3C114.1 20.3 53 81.4 53 156.8C53 225.9 53 295.1 53 364.2C53 439.6 114.1 500.7 189.5 500.7C189.5 500.7 189.5 500.7 189.5 500.7C264.9 500.7 326 439.6 326 364.2C326 295.1 326 225.9 326 156.8Z" },
  'q': { ch: 'q', black: "M273 -200.3C273 -148.5 273 -96.7 273 -44.8C273 -9.8 215.2 -7 197.3 -7C175.2 -7 153.1 -7 131 -7C58.7 -7 0 51.7 0 124C0 215 0 306 0 397C0 469.3 58.7 528 131 528C166.3 528 151.7 528 187 528C241.4 528 256.8 492 273 492C292.8 492 292.8 528 309 528C321.8 528 334.5 528 347.2 528C364.8 528 379 513.8 379 496.2C379 278.2 379 60.1 379 -157.9C379 -184.2 362.7 -199.5 344.9 -205.6C330.3 -210.5 315.7 -215.5 301.1 -220.4C286.4 -225.4 273 -211.4 273 -200.3ZM273 368.2C273 414.3 235.6 451.7 189.5 451.7C189.5 451.7 189.5 451.7 189.5 451.7C143.4 451.7 106 414.3 106 368.2C106 296.4 106 224.6 106 152.8C106 106.7 143.4 69.3 189.5 69.3C189.5 69.3 189.5 69.3 189.5 69.3C235.6 69.3 273 106.7 273 152.8C273 224.6 273 296.4 273 368.2Z", regular: "M326 -215.2C326 -152.1 326 -89 326 -25.9C326 -5.9 297.1 -7 288.2 -7C244.3 -7 200.4 -7 156.5 -7C70.1 -7 0 63.1 0 149.5C0 223.5 0 297.5 0 371.5C0 457.9 70.1 528 156.5 528C207 528 207.5 528 258 528C301.7 528 317.9 510 326 510C335.9 510 335.9 528 344 528C350.4 528 356.7 528 363.1 528C371.9 528 379 520.9 379 512.1C379 276.7 379 41.4 379 -194C379 -207.1 370.9 -214.7 361.9 -217.8C354.6 -220.3 347.3 -222.7 340.1 -225.2C332.7 -227.7 326 -220.7 326 -215.2ZM326 364.2C326 439.6 264.9 500.7 189.5 500.7C189.5 500.7 189.5 500.7 189.5 500.7C114.1 500.7 53 439.6 53 364.2C53 295.1 53 225.9 53 156.8C53 81.4 114.1 20.3 189.5 20.3C189.5 20.3 189.5 20.3 189.5 20.3C264.9 20.3 326 81.4 326 156.8C326 225.9 326 295.1 326 364.2Z" },
  'f': { ch: 'f', black: "M62 575.6C62 672.5 130.3 751 214.5 751C227.2 751 237.4 740.7 237.4 728.1C237.4 717.9 237.4 707.8 237.4 697.6C237.4 684.9 227.2 674.7 214.5 674.7C188.8 674.7 168 641.9 168 601.6C168 582.5 168 563.4 168 544.3C168 531.4 178.4 521 191.3 521C207.4 521 213.5 521 229.6 521C243.1 521 254 510.1 254 496.6C254 487.4 254 478.3 254 469.1C254 455.6 243.1 444.7 229.6 444.7C213.5 444.7 207.4 444.7 191.3 444.7C178.4 444.7 168 434.2 168 421.4C168 291.5 168 161.7 168 31.8C168 14.2 153.8 0 136.2 0C122.1 0 107.9 0 93.8 0C76.2 0 62 14.2 62 31.8C62 161.7 62 291.5 62 421.4C62 434.2 51.6 444.7 38.7 444.7C33.9 444.7 29.2 444.7 24.4 444.7C10.9 444.7 0 455.6 0 469.1C0 478.3 0 487.4 0 496.6C0 510.1 10.9 521 24.4 521C29.2 521 33.9 521 38.7 521C51.6 521 62 531.4 62 544.3C62 554.7 62 565.1 62 575.6Z", regular: "M62 588.3C62 678.2 131.2 751 216.5 751C221 751 224.7 747.3 224.7 742.8C224.7 739.2 224.7 735.5 224.7 731.9C224.7 727.3 221 723.7 216.5 723.7C160.5 723.7 115 674.7 115 614.3C115 587.1 115 559.9 115 532.7C115 526.2 120.2 521 126.7 521C159.4 521 182.2 521 215 521C219.8 521 223.7 517.1 223.7 512.3C223.7 509 223.7 505.7 223.7 502.4C223.7 497.6 219.8 493.7 215 493.7C182.2 493.7 159.4 493.7 126.7 493.7C120.2 493.7 115 488.5 115 482C115 326.6 115 171.3 115 15.9C115 7.1 107.9 0 99.1 0C92 0 85 0 77.9 0C69.1 0 62 7.1 62 15.9C62 171.3 62 326.6 62 482C62 488.5 56.8 493.7 50.3 493.7C36.5 493.7 22.6 493.7 8.7 493.7C3.9 493.7 0 497.6 0 502.4C0 505.7 0 509 0 512.3C0 517.1 3.9 521 8.7 521C22.6 521 36.5 521 50.3 521C56.8 521 62 526.2 62 532.7C62 551.2 62 569.7 62 588.3Z" },
  'i': { ch: 'i', black: "M106 491.3C106 338.1 106 185 106 31.8C106 14.2 91.8 0 74.2 0C60.1 0 45.9 0 31.8 0C14.2 0 0 14.2 0 31.8C0 170.8 0 309.9 0 448.9C0 475.2 16.3 490.5 34.1 496.6C48.7 501.5 63.3 506.5 77.9 511.4C92.6 516.4 106 502.4 106 491.3ZM-11.6 643.2C-11.6 678.9 17.3 707.8 53 707.8C88.7 707.8 117.6 678.8 117.6 643.2C117.6 607.5 88.7 578.6 53 578.6C17.3 578.6 -11.6 607.6 -11.6 643.2Z", regular: "M53 506.2C53 342.7 53 179.3 53 15.9C53 7.1 45.9 0 37.1 0C30 0 23 0 15.9 0C7.1 0 0 7.1 0 15.9C0 172.3 0 328.6 0 485C0 498.1 8.1 505.7 17.1 508.8C24.4 511.3 31.7 513.7 38.9 516.2C46.3 518.7 53 511.7 53 506.2ZM-5.8 615.1C-5.8 632.9 8.7 647.4 26.5 647.4C44.3 647.4 58.8 632.9 58.8 615.1C58.8 597.3 44.3 582.8 26.5 582.8C8.7 582.8 -5.8 597.3 -5.8 615.1Z" },
  'j': { ch: 'j', black: "M202 491.3C202 314.2 202 137.1 202 -40C202 -144.9 121.8 -230 22.9 -230C10.3 -230 0 -219.7 0 -207.1C0 -196.9 0 -186.8 0 -176.6C0 -163.9 10.3 -153.7 22.9 -153.7C63.3 -153.7 96 -121.5 96 -81.8C96 95.1 96 272 96 448.9C96 475.2 112.3 490.5 130.1 496.6C144.7 501.5 159.3 506.5 173.9 511.4C188.6 516.4 202 502.4 202 491.3ZM84.4 643.2C84.4 678.9 113.3 707.8 149 707.8C184.7 707.8 213.6 678.8 213.6 643.2C213.6 607.5 184.7 578.6 149 578.6C113.3 578.6 84.4 607.6 84.4 643.2Z", regular: "M149 506.2C149 324.1 149 142.1 149 -40C149 -144.9 86 -230 8.2 -230C3.7 -230 0 -226.3 0 -221.8C0 -218.2 0 -214.5 0 -210.9C0 -206.3 3.7 -202.7 8.2 -202.7C56.7 -202.7 96 -148.6 96 -81.8C96 107.1 96 296 96 485C96 498.1 104.1 505.7 113.1 508.8C120.4 511.3 127.7 513.7 134.9 516.2C142.3 518.7 149 511.7 149 506.2ZM90.2 615.1C90.2 632.9 104.7 647.4 122.5 647.4C140.3 647.4 154.8 632.9 154.8 615.1C154.8 597.3 140.3 582.8 122.5 582.8C104.7 582.8 90.2 597.3 90.2 615.1Z" }
};
function makeMaster(bd, rd) {
  const lit = bd.split(/-?[\d.]+/), bn = bd.match(/-?[\d.]+/g).map(Number), rn = rd.match(/-?[\d.]+/g).map(Number);
  return s => {
    const t = Math.max(0, Math.min(1, (s - 53) / 53));
    let out = lit[0];
    for (let i = 0; i < bn.length; i++) out += fx(rn[i] + (bn[i] - rn[i]) * t) + lit[i + 1];
    return out;
  };
}
// The rules as written, kept before the drawn masters overwrite them: the Studio's Compare
// tool shows them, and an import in one weight builds the other master from them.
const RULES = { ...BUILD };
Object.keys(MASTERS).forEach(n => { BUILD[MASTERS[n].ch] = makeMaster(MASTERS[n].black, MASTERS[n].regular); });

// ── The December 2026 reshape ────────────────────────────────────────────────
// Decided with Fabio on 7–8 December 2026 (see DESIGN-LOG.md). Each glyph below replaces the
// one built above it. Every one can be switched back on its own: set its line in RESHAPE to
// false and the earlier design returns, untouched. The previous state of the whole typeface
// is commit 52345d2.
//
// The shared idea: water, not wobble. Strokes run on a centreline with the family's contrast
// law (full stem standing up, thin lying down); a stroke's free start swells a little into a
// round end, its free finish thins into a tail; bowls are rounder and wider, after the g; the
// d is the o with a stem. Overlapping strokes fill by winding and stay overlapping (so both
// weights keep the same points); every contour here is drawn in the direction it should fill.
const RESHAPE = { s: true, d: true, '3': true, '@': true, '*': true, '&': true,
  // the figures in the 3's manner (8 Dec 2026); the 6 is provisional until Fabio picks one
  '0': true, '1': true, '4': true, '5': true, '6': true, '7': true, '8': true, '9': true };
var RESHAPE_W = {};                   // advance widths that changed with the new drawings
const WIND_AS_DRAWN = new Set();      // glyphs whose contour directions the font must keep as drawn
const S_ALT = '';               // the second s: round end at the bottom (glyph name s.alt)

// a centreline stroke with round ends, sampled the same way at every weight
function strokeRound(nodes, wFn) {
  const B = (p0, p1, p2, p3, t) => { const u = 1 - t; return [u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0], u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]]; };
  const D = (p0, p1, p2, p3, t) => { const u = 1 - t; return [3*u*u*(p1[0]-p0[0]) + 6*u*t*(p2[0]-p1[0]) + 3*t*t*(p3[0]-p2[0]), 3*u*u*(p1[1]-p0[1]) + 6*u*t*(p2[1]-p1[1]) + 3*t*t*(p3[1]-p2[1])]; };
  const S = [], N = 30, segs = nodes.length - 1;
  for (let i = 0; i < segs; i++) {
    const a = nodes[i], b = nodes[i + 1], ch = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]);
    const p1 = [a.p[0] + a.t[0] * (a.h0 ?? 0.4) * ch, a.p[1] + a.t[1] * (a.h0 ?? 0.4) * ch], p2 = [b.p[0] - b.t[0] * (b.h1 ?? 0.4) * ch, b.p[1] - b.t[1] * (b.h1 ?? 0.4) * ch];
    for (let j = i ? 1 : 0; j <= N; j++) { const t = j / N; S.push({ p: B(a.p, p1, p2, b.p, t), d: D(a.p, p1, p2, b.p, t), u: (i + t) / segs }); }
  }
  const L = [], R = [], W = [];
  S.forEach(sm => { const l = Math.hypot(sm.d[0], sm.d[1]) || 1, n = [-sm.d[1] / l, sm.d[0] / l], w = wFn(sm.u, n) / 2; W.push(w);
    L.push([sm.p[0] + n[0] * w, sm.p[1] + n[1] * w]); R.push([sm.p[0] - n[0] * w, sm.p[1] - n[1] * w]); });
  const cap = (sm, w, sign) => { const l = Math.hypot(sm.d[0], sm.d[1]) || 1, u = [sign * sm.d[0] / l, sign * sm.d[1] / l], n = [-sm.d[1] / l, sm.d[0] / l], pts = [];
    for (let i = 1; i < 16; i++) { const a = i / 16 * Math.PI, c = Math.cos(a), s2 = Math.sin(a), nn = sign > 0 ? [n[0] * c, n[1] * c] : [-n[0] * c, -n[1] * c];
      pts.push([sm.p[0] + nn[0] * w + u[0] * s2 * w, sm.p[1] + nn[1] * w + u[1] * s2 * w]); } return pts; };
  const ring = [...L, ...cap(S[S.length - 1], W[W.length - 1], 1), ...R.slice().reverse(), ...cap(S[0], W[0], -1)];
  // every stroke runs counter-clockwise: an outer contour, whatever overlaps it
  let ar = 0; for (let i = 0; i < ring.length; i++) { const p = ring[i], q = ring[(i + 1) % ring.length]; ar += p[0] * q[1] - q[0] * p[1]; }
  if (ar < 0) ring.reverse();
  const f = v => Math.round(v * 10) / 10;
  return 'M' + ring.map(p => `${f(p[0])} ${f(p[1])}`).join('L') + 'Z';
}
const reTh = s => 0.72 * s * contrastK(s);
const reLaw = s => n => reTh(s) + (s - reTh(s)) * Math.abs(n[0]);
// a free start swells (e0 > 0) or thins (e0 < 0); the same for the finish (e1)
const reEnds = (e0, e1) => u => (1 + e0 * Math.max(0, 1 - u / 0.14) ** 2) * (1 + e1 * Math.max(0, 1 - (1 - u) / 0.16));
const reStroke = (s, nodes, e0 = 0, e1 = 0) => strokeRound(nodes, (u, n) => reLaw(s)(n) * reEnds(e0, e1)(u));
const RE_TOP = 0.14, RE_TAIL = -0.28;
// nodes along an ellipse, degrees, either direction, with circular-arc handles
function reArc(cx, cy, rx, ry, a0, a1, step) {
  const n = Math.max(1, Math.round(Math.abs(a1 - a0) / step)), th = (a1 - a0) / n * Math.PI / 180;
  const fr = Math.abs(4 / 3 * Math.tan(th / 4) / (2 * Math.sin(Math.abs(th) / 2))), out = [], sg = Math.sign(a1 - a0);
  for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180;
    out.push({ p: [cx + rx * Math.cos(a), cy + ry * Math.sin(a)], t: nrm([-rx * Math.sin(a) * sg, ry * Math.cos(a) * sg]), h0: fr, h1: fr }); }
  return out;
}
const reRing = (s, cx, cy, a, b) => reStroke(s, reArc(cx, cy, a - s / 2, b - reTh(s) / 2, 90, 450, 40));
const reNode = (x, y, tx, ty, h = 0.4) => ({ p: [x, y], t: nrm([tx, ty]), h0: h, h1: h });
const reMap = (d, fn) => d.replace(/(-?\d*\.?\d+) (-?\d*\.?\d+)/g, (m, x, y) => { const p = fn(parseFloat(x), parseFloat(y)); return `${fx(p[0])} ${fx(p[1])}`; });

// s: two bowls drawn as one stroke, rounder, the lower one heavier, the waist pinched.
// The s has a round end at the top and thins at the bottom; s.alt is the other way round.
// Running text uses them in turn (contextual alternates), so a double s never repeats.
const RE_S1 = { up: 0.92, upH: 1.0, lo: 1.06, lean: 6, belly: -0.18, bw: 0.09, grav: 0.10, tEnd: -26, bEnd: -200, ends: [0.30, -0.42, 0.22] };
const RE_S2 = { up: 0.92, upH: 1.0, lo: 1.06, lean: 6, belly: -0.18, bw: 0.09, grav: 0.10, tEnd: -14, bEnd: -212, ends: [-0.40, 0.30, 0.22] };
function reS(s, P) {
  const k = contrastK(s), th = 0.72 * s * k, a0 = 168 - s / 2, aU = a0 * P.up, aL = a0 * P.lo;
  const bU = (143 - th / 2) * P.up * P.upH, bL = (127 - th / 2) * P.lo, cxL = 172, yL = 120 + (P.lo - 1) * 40;
  const cxU = 168 + P.lean, yU = 528 - s / 2 - bU + 13;
  const Ef = (cx, cy, ra, rb, deg) => { const t = deg * Math.PI / 180; return { p: [cx + ra * Math.cos(t), cy + rb * Math.sin(t)], d: [-ra * Math.sin(t), rb * Math.cos(t)] }; };
  const up = d => nrm(d), dn = d => nrm([-d[0], -d[1]]);
  const n1 = Ef(cxU, yU, aU, bU, P.tEnd), n2 = Ef(cxU, yU, aU, bU, 90), n3 = Ef(cxU, yU, aU, bU, 180), n4 = Ef(cxU, yU, aU, bU, 228);
  const n6 = Ef(cxL, yL, aL, bL, 44), n7 = Ef(cxL, yL, aL, bL, 0), n8 = Ef(cxL, yL, aL, bL, -90), n9 = Ef(cxL, yL, aL, bL, P.bEnd);
  const nodes = [{ p: n1.p, t: up(n1.d) }, { p: n2.p, t: up(n2.d) }, { p: n3.p, t: up(n3.d) }, { p: n4.p, t: up(n4.d) },
    { p: [(n4.p[0] + n6.p[0]) / 2, (n4.p[1] + n6.p[1]) / 2], t: nrm([n6.p[0] - n4.p[0], n6.p[1] - n4.p[1]]) },
    { p: n6.p, t: dn(n6.d) }, { p: n7.p, t: dn(n7.d) }, { p: n8.p, t: dn(n8.d) }, { p: n9.p, t: dn(n9.d) }];
  return strokeRound(nodes, (u, n) => {
    const end = u < 0.5 ? 1 + P.ends[0] * Math.max(0, 1 - u / P.ends[2]) : 1 + P.ends[1] * Math.max(0, 1 - (1 - u) / P.ends[2]);
    const belly = 1 + P.belly * Math.exp(-Math.pow((u - 0.5) / P.bw, 2));
    const grav = 1 + P.grav * Math.exp(-Math.pow((u - 0.72) / 0.16, 2));
    return (th + (s - th) * Math.abs(n[0])) * end * belly * grav;
  });
}

// d: the o with a stem. The bowl's outside is the o's own left half, the counter is the o's
// counter with its two corners on the stem side drawn tighter (half the o's radius at the
// bottom, four-fifths at the top). The foot is one soft turn, no slab; the top of the stem
// is a round drop. Same points at every weight: 15 on the outline, 8 in the counter.
const D_BEFORE = BUILD.d;
function reD(s) {
  const R = v => Math.round(v * 10) / 10;
  const g = D_BEFORE(s), z = g.indexOf('Z');
  const C = g.slice(g.indexOf('C'), z).split('C').filter(Boolean).map(c => c.trim().split(/ +/).map(Number));
  const top = 528, bot = -7, x0 = 379 - s, cx1 = C[1][4], xb1 = C[6][4];
  const o = BUILD.o(s), oz = o.indexOf('Z');
  const oc = o.slice(o.indexOf('C'), oz).split('C').filter(Boolean).map(c => c.trim().split(/ +/).map(Number));
  const cx = oc[1][4];
  // bowl: the o's left half
  C[2] = [cx1 - (cx1 - cx) / 3, top, cx + (cx1 - cx) / 3, top, cx, top];
  C[3] = oc[5]; C[4] = oc[0]; C[5] = oc[1];
  C[6] = [cx + (xb1 - cx) / 3, bot, xb1 - (xb1 - cx) / 3, bot, xb1, bot];
  // foot: the bowl rises into a soft valley, the stem ends in one round turn
  const Vx = x0 + 0.06 * s, Vy = 0.18 * s, fxx = x0 + 0.58 * s, ry = 0.5 * s + 7;
  C[7] = [xb1 + 0.55 * (Vx - xb1), bot, Vx - 0.30 * s, Vy, Vx, Vy];
  C[8] = [Vx + 0.22 * s, Vy, fxx - 0.30 * s, bot, fxx, bot];
  C[9] = [fxx + 0.01 * s, bot, fxx + 0.02 * s, bot, fxx + 0.03 * s, bot];
  const fx2 = fxx + 0.03 * s, rx = 379 - fx2;
  C[10] = [fx2 + 0.5523 * rx, bot, 379, bot + ry - 0.5523 * ry, 379, bot + ry];
  // stem top: a round drop
  const tp = 741, r = s / 2, cxs = 379 - s / 2, yc = tp - r, k = 0.5523, y11 = bot + ry;
  C[11] = [379, y11 + (yc - y11) / 3, 379, y11 + 2 * (yc - y11) / 3, 379, yc];
  C[12] = [379, yc + k * r, cxs + k * r, tp, cxs, tp];
  C[13] = [cxs - k * r, tp, x0, yc + k * r, x0, yc];
  C[14] = [x0, yc, x0, yc, x0, yc];
  C[0] = [x0, yc + (C[0][5] - yc) / 3, x0, yc + 2 * (C[0][5] - yc) / 3, x0, C[0][5]];
  // counter: the o's, tighter on the stem side
  const n = o.slice(oz + 1).match(/-?\d*\.?\d+/g).map(Number);
  const xl = n[0], cr = n[6] - xl, yb = n[7], xr = 379 - s, yt = 528 - (yb + 7);
  const r2 = 0.5 * cr, r3 = 0.8 * cr;
  const cnt = `M${R(xl)} ${R(yb + cr)}C${R(xl)} ${R(yb + cr - k * cr)} ${R(xl + cr - k * cr)} ${R(yb)} ${R(xl + cr)} ${R(yb)}` +
    `C${R(xl + cr + (xr - r2 - xl - cr) / 3)} ${R(yb)} ${R(xr - r2 - (xr - r2 - xl - cr) / 3)} ${R(yb)} ${R(xr - r2)} ${R(yb)}` +
    `C${R(xr - r2 + k * r2)} ${R(yb)} ${R(xr)} ${R(yb + r2 - k * r2)} ${R(xr)} ${R(yb + r2)}` +
    `C${R(xr)} ${R(yb + r2 + (yt - r3 - yb - r2) / 3)} ${R(xr)} ${R(yt - r3 - (yt - r3 - yb - r2) / 3)} ${R(xr)} ${R(yt - r3)}` +
    `C${R(xr)} ${R(yt - r3 + k * r3)} ${R(xr - r3 + k * r3)} ${R(yt)} ${R(xr - r3)} ${R(yt)}` +
    `C${R(xr - r3 - (xr - r3 - xl - cr) / 3)} ${R(yt)} ${R(xl + cr + (xr - r3 - xl - cr) / 3)} ${R(yt)} ${R(xl + cr)} ${R(yt)}` +
    `C${R(xl + cr - k * cr)} ${R(yt)} ${R(xl)} ${R(yt - cr + k * cr)} ${R(xl)} ${R(yt - cr)}` +
    `C${R(xl)} ${R(yt - cr - (yt - 2 * cr - yb) / 3)} ${R(xl)} ${R(yb + cr + (yt - 2 * cr - yb) / 3)} ${R(xl)} ${R(yb + cr)}Z`;
  return `M${R(x0)} ${R(yc)}` + C.map(c => 'C' + c.map(R).join(' ')).join('') + 'Z' + cnt;
}

// 3: after the g. A small round upper bowl, a pinched neck, a wide heavy lower bowl; it
// starts at the top with a round end and finishes at the bottom in a thin tail.
const RE_3 = { W: 380, neck: 388, yU: 565, aU: 136, bU: 138, lean: -4, yL: 176, aL: 192, bL: 183, tA: 166, uEnd: -50, lStart: 52, bA: 194, tongue: 26, pinch: 0.32, grav: 0.10, e0: 0.14, e1: -0.28 };
function re3(s) {
  const P = RE_3, th = reTh(s), cx = P.W / 2, yM = P.neck;
  const EU = ell(cx + P.lean, P.yU, P.aU - s / 2, P.bU - th / 2), EL = ell(cx, P.yL, P.aL - s / 2, P.bL - th / 2);
  const u = [P.tA, 90, 0, P.uEnd].map(EU), l = [P.lStart, 0, -90, P.bA].map(EL), uw = 0.5;
  const endsF = g => (1 + P.e0 * Math.max(0, 1 - g / 0.14) ** 2) * (1 + P.e1 * Math.max(0, 1 - (1 - g) / 0.16));
  const wf = (u0, u1) => (uu, n) => { const g = u0 + uu * (u1 - u0);
    return (th + (s - th) * Math.abs(n[0])) * endsF(g) * (1 - P.pinch * Math.exp(-Math.pow((g - uw) / 0.06, 2))) * (g > 0.5 ? 1 + P.grav * Math.min(1, (g - 0.5) / 0.25) : 1); };
  const wn = { p: [cx - P.tongue, yM], t: [0, -1], h0: 0.34, h1: 0.34 };
  return strokeRound([...u.map(e => ({ p: e.p, t: e.cw })), wn], wf(0, uw)) + strokeRound([wn, ...l.map(e => ({ p: e.p, t: e.cw }))], wf(uw, 1));
}

// @: the a, slightly smaller, inside one lighter stroke that grows out of the a's stem, runs
// once round the outside and ends in a thin tail.
function reAt(s) {
  const a = windNonzero(BUILD.a(s)), sc = 0.70, H = 528 * sc, xs = a.match(/-?\d*\.?\d+/g).map(Number).filter((v, i) => i % 2 === 0);
  const xmin = Math.min(...xs), xmax = Math.max(...xs), Wa = (xmax - xmin) * sc, cx = 340, cy = 262, ox = cx - Wa / 2 - 6, oy = cy - H / 2 - 20;
  const aS = reMap(a, (x, y) => [ox + (x - xmin) * sc, oy + y * sc]);
  const stemX = ox + Wa - s * sc / 2, sr = 0.78 * s;
  const R = ell(cx, cy, 352 - sr / 2, 365 - reTh(sr) / 2), arc = [-12, 0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 318].map(R);
  return aS + reStroke(sr, [{ p: [stemX, oy + 120], t: [0, -1], h0: 0.4, h1: 0.4 }, { p: [stemX + 110, oy + 10], t: nrm([1, 0.1]), h0: 0.45, h1: 0.45 }, ...arc.map(e => ({ p: e.p, t: e.ccw }))], 0, RE_TAIL);
}

// *: five drops on short stalks from a soft centre, each arm its own angle and length
const RE_STAR = { R: 175, arms: [[92, 1.0, 0.95], [22, 0.86, 0.85], [-50, 0.95, 0.9], [-128, 0.84, 0.82], [160, 0.92, 0.88]] };
function reStar(s) {
  const V = RE_STAR, cy = CAP - V.R, cx = V.R + 10;
  return V.arms.map(([deg, len, w]) => { const r = deg * Math.PI / 180, L = V.R * len, dir = [Math.cos(r), Math.sin(r)], sw = s * w;
    return strokeRound([{ p: [cx, cy], t: dir, h0: 0.33, h1: 0.33 }, { p: [cx + dir[0] * L, cy + dir[1] * L], t: dir, h0: 0.33, h1: 0.33 }], u => sw * (0.62 + 0.5 * u * u)); }).join('');
}

// &: geometry, not wobble. A closed ring on top, one straight diagonal to the foot, one clean
// elliptical bowl, and a straight arm that runs through the diagonal.
const RE_AMP = { lx: 255, ly: 560, rx: 125, ry: 155, dA: 215, fx: 485, fy: 20, sA: -40, bx: 225, by: 205, bxr: 205, byr: 212, bA: [150, 180, 225, 270, 315, 350], adir: [0.6, 0.8], alen: 175 };
function reAmp(s) {
  const V = RE_AMP, T = reTh(s);
  const rx = V.rx + 0.28 * (s - 53), ry = V.ry + 0.12 * (s - 53), ly = V.ly - 0.05 * (s - 53);
  const L = ell(V.lx, ly, rx - s / 2, ry - T / 2), from = L(V.dA).p, dir = nrm([V.fx - from[0], V.fy - from[1]]);
  const Bl = ell(V.bx, V.by, V.bxr - s / 2, V.byr - T / 2), arc = V.bA.map(Bl), start = L(V.sA);
  const last = arc[arc.length - 1].p, ad = nrm(V.adir);
  return reRing(s, V.lx, ly, rx, ry)
    + reStroke(s, [{ p: from, t: dir, h0: 0.33, h1: 0.33 }, { p: [V.fx, V.fy], t: dir, h0: 0.33, h1: 0.33 }], 0, RE_TAIL * 0.6)
    + reStroke(s, [{ p: start.p, t: start.cw, h0: 0.4, h1: 0.4 }, ...arc.map(e => ({ p: e.p, t: e.ccw }))])
    + reStroke(s, [{ p: last, t: ad, h0: 0.33, h1: 0.33 }, { p: [last[0] + ad[0] * V.alen, last[1] + ad[1] * V.alen], t: ad, h0: 0.33, h1: 0.33 }], 0, 0.12);
}

// The figures in the 3's manner: round ends, the contrast law, rounder and wider bowls after
// the g, a free start that swells a little, a free finish that thins. 1, 5, 6 and 7 kept simple
// at Fabio's request. Every figure is 380 wide, like the 3; the 2 is unchanged.
const reL = (a, b, h = 0.33) => { const t = nrm([b[0] - a[0], b[1] - a[1]]); return [{ p: a, t, h0: h, h1: h }, { p: b, t, h0: h, h1: h }]; };
const reJoin = (...parts) => { const o = []; parts.forEach(pp => pp.forEach((n, i) => { if (o.length && i === 0) { const l = o[o.length - 1]; if (Math.hypot(l.p[0] - n.p[0], l.p[1] - n.p[1]) < 0.5) return; } o.push(n); })); return o; };
const RE_FIG = {
  '0': s => reRing(s, 190, 350, 190, 357),
  '1': s => reStroke(s, reL([95, 585], [205, 692])) + reStroke(s, reL([215, 692], [215, 0])),
  '4': s => reStroke(s, reJoin(reL([255, 700], [35, 235]), reL([35, 235], [380, 235]).slice(1)), 0, RE_TAIL * 0.7) + reStroke(s, reL([262, 690], [262, 0])),
  '5': s => { const T = reTh(s), EL = ell(185, 205, 188 - s / 2, 212 - T / 2), b = [110, 40, -10, -90, 200].map(EL);
    return reStroke(s, reL([355, 700 - T / 2], [95, 700 - T / 2]), RE_TOP, 0)
      + reStroke(s, [{ p: [88, 700 - T / 2], t: nrm([-0.05, -1]), h0: 0.4, h1: 0.4 }, { p: [78, 420], t: nrm([0.05, -1]), h0: 0.4, h1: 0.5 }, ...b.map(e => ({ p: e.p, t: e.cw }))], 0, RE_TAIL); },
  '7': s => { const T = reTh(s); return reStroke(s, reL([40, 700 - T / 2], [345, 700 - T / 2]), RE_TOP, 0)
      + reStroke(s, [{ p: [352, 690], t: nrm([-0.15, -1]), h0: 0.4, h1: 0.4 }, { p: [255, 380], t: nrm([-0.3, -1]), h0: 0.4, h1: 0.4 }, { p: [175, 10], t: nrm([-0.1, -1]), h0: 0.4, h1: 0.4 }], 0, RE_TAIL); },
  '8': s => reRing(s, 190, 541, 142, 157) + reRing(s, 190, 192, 185, 199),
  '9': s => { const T = ell(172, 330, 208 - s / 2, 330 - reTh(s) / 2), tl = [0, -40, -80, -118].map(T);
    return reRing(s, 190, 478, 190, 229) + reStroke(s, [{ p: [380 - s / 2 - 2, 478], t: [0, -1], h0: 0.3, h1: 0.3 }, ...tl.map(e => ({ p: e.p, t: e.cw }))], 0, RE_TAIL); },
};
// 6, provisional: the new 9 turned round (option A of three; B and C are in DESIGN-LOG.md)
RE_FIG['6'] = s => reMap(RE_FIG['9'](s), (x, y) => [380 - x, 707 - y]);
for (const c of Object.keys(RE_FIG)) if (RESHAPE[c]) {
  BUILD[c] = RE_FIG[c]; POLISH.add(c); NONZERO.add(c); WIND_AS_DRAWN.add(c); RESHAPE_W[c] = 380;
  EXT_DESC[c] = 'drawn in the manner of the 3: round ends, rounder bowls after the g' + (c === '6' ? ' (provisional: the 9 turned round)' : '');
}
// glyphs that show in the Studio's grid and the font from the start, without switching them on
const RESHAPE_SHOWN = [S_ALT, '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '@', '*', '&'];

if (RESHAPE.s) {
  BUILD.s = s => reS(s, RE_S1); POLISH.add('s');
  BUILD[S_ALT] = s => reS(s, RE_S2); POLISH.add(S_ALT);
  EXT_W[S_ALT] = 340; EXT_SHAPE[S_ALT] = 'rr'; EXT_NAME[S_ALT] = 's.alt'; GNAME[S_ALT] = 's.alt';
  EXT_DESC[S_ALT] = 'the second s: its round end at the bottom; running text uses it for every other s';
}
if (RESHAPE.d) BUILD.d = reD;
if (RESHAPE['3']) { BUILD['3'] = re3; POLISH.add('3'); NONZERO.add('3'); WIND_AS_DRAWN.add('3'); RESHAPE_W['3'] = 380; EXT_DESC['3'] = 'after the g: a small round bowl on a wide one, a pinched neck, a round start and a thin tail'; }
if (RESHAPE['@']) { BUILD['@'] = reAt; POLISH.add('@'); NONZERO.add('@'); WIND_AS_DRAWN.add('@'); EXT_DESC['@'] = 'the a inside one lighter stroke that grows from its stem and ends in a thin tail'; }
if (RESHAPE['*']) { BUILD['*'] = reStar; POLISH.add('*'); NONZERO.add('*'); WIND_AS_DRAWN.add('*'); EXT_W['*'] = 'ink'; EXT_DESC['*'] = 'five round drops on stalks, every arm a little different'; }
if (RESHAPE['&']) { BUILD['&'] = reAmp; POLISH.add('&'); NONZERO.add('&'); WIND_AS_DRAWN.add('&'); EXT_DESC['&'] = 'a ring on top, a straight diagonal, a round bowl and an arm through the diagonal'; }

// The s and s.alt take turns: an s becomes s.alt when a plain s stands one, two or three
// lowercase letters before it, inside the same word. The font's calt feature runs the same
// three rules, left to right, so the Studio and the font agree.
// Ligatures poured in the Create room: a run of characters typed together is drawn as one
// glyph. 'always' ones (like f_i) are on in every text; 'asked' ones (conceptual) only when
// a text asks for them, as a font's discretionary ligatures are.
var LIGA = { asked: false };
function setLigatures(o) { Object.assign(LIGA, o || {}); }
function ligatureList() {
  const out = [], all = newGlyphs();
  for (const k in all) { const g = all[k]; if (g.use !== false && g.ligatureOf && g.ch && (g.liga !== 'asked' || LIGA.asked)) out.push(g); }
  return out.sort((a, b) => [...b.ligatureOf].length - [...a.ligatureOf].length);
}
function ligate(chars) {
  const L = ligatureList(); if (!L.length) return chars;
  const out = [];
  for (let i = 0; i < chars.length;) {
    const hit = L.find(g => [...g.ligatureOf].every((c, k) => chars[i + k] === c));
    if (hit) { out.push(hit.ch); i += [...hit.ligatureOf].length; } else out.push(chars[i++]);
  }
  return out;
}
// Which drawing a glyph uses in text, set per glyph in the Studio (doc.inText[ch]):
//   { mode: 'one', pick: 'base' | key }       one drawing everywhere, the others archived
//   { mode: 'turns', picks: ['base', key…] }  they take turns, in that order, through a line
// A key names a poured variation (doc.newGlyphs). No entry: the glyph as it is.
// The official drawings (Fabio, 8 December 2026): these drafts stand in for their glyphs in
// text and in the font at every weight; the earlier drawing stays as an archived variation. A
// document's own In text choice for the glyph wins (pick 'base' to bring the earlier one back).
const OFFICIAL = { e: 'e.draft3', k: 'k.draft3', M: 'M.draft1',
  B: 'B.draft3', D: 'D.draft1', G: 'G.draft1', K: 'K.draft1', N: 'N.draft1', P: 'P.draft1', Q: 'Q.draft1', R: 'R.draft1',
  V: 'V.draft1', W: 'W.draft1', Z: 'Z.draft1', S: 'S.draft5', '?': 'question.draft1', '&': 'ampersand.draft4', '£': 'sterling.draft1', '+': 'plus.draft1', '$': 'dollar.draft1',
  '2': 'two.draft3', '0': 'zero.draft2', '1': 'one.draft2', '3': 'three.draft2', '4': 'four.draft2', '5': 'five.draft3',
  '6': 'six.draft3', '7': 'seven.draft2', '8': 'eight.draft2', '9': 'nine.draft2' };
function inTextOf(ch) { const t = (DOC.inText && DOC.inText[ch]) || (OFFICIAL[ch] && BUILTIN_GLYPHS[OFFICIAL[ch]] ? { mode: 'one', pick: OFFICIAL[ch] } : null);
  return t && (t.mode === 'one' || t.mode === 'turns') ? t : null; }
function formOf(ch, id) { if (id === 'base' || id == null) return ch; const g = newGlyphs()[id]; return g && g.use !== false && g.ch ? g.ch : ch; }
function isArchived(ch) {
  const g = newGlyphFor(ch); if (!g || !g.alternateOf) return false;
  const t = inTextOf(g.alternateOf); if (!t) return !!g.draft;
  const key = Object.keys(newGlyphs()).find(k => newGlyphs()[k] === g);
  return t.mode === 'one' ? t.pick !== key : !(t.picks || []).includes(key);
}
function chooseForms(chars) {
  const seen = {};
  return chars.map((c, i) => {
    const t = inTextOf(c); if (!t) return c;
    if (t.mode === 'one') return formOf(c, t.pick);
    const P = (t.picks || []).filter(id => id === 'base' || newGlyphs()[id]); if (!P.length) return c;
    // as the font does it: a glyph takes the next turn when the last one stood at most three
    // letters before, in the same word; otherwise it starts again from the first
    const last = seen[c];
    const k = last && i - last.at <= 4 && !chars.slice(last.at + 1, i).some(x => x === ' ') ? (last.k + 1) % P.length : 0;
    seen[c] = { at: i, k }; return formOf(c, P[k]);
  });
}
// the glyph a form stands for (for kerning and spacing)
function baseOfForm(ch) { const g = newGlyphFor(ch); return g && g.alternateOf ? g.alternateOf : ch; }
function alternateS(chars) {
  if (!RESHAPE.s) return chars;
  const out = chars.slice(), lc = c => c >= 'a' && c <= 'z' && c !== 's';
  for (let i = 0; i < out.length; i++) {
    if (out[i] !== 's') continue;
    if (out[i - 1] === 's' || (out[i - 2] === 's' && lc(out[i - 1])) || (out[i - 3] === 's' && lc(out[i - 1]) && lc(out[i - 2]))) out[i] = S_ALT;
  }
  return out;
}
const CHARSET = 'a b c d e f g h i j k l m n o p q r s t u v w x y z · B · ! . ,';
const ORDER = 'abcdefghijklmnopqrstuvwxyzB!.,';
// the grid the returned SVGs were drawn on — section 08 still maps their cells
const ORDER_V1 = 'abcdefghijkmnopqrstuvwxyzB0123456789!.,';
function layout(str, s, noKern) {
  const sb = bearing(s), kS = 0.40 + 0.32 * s / 106;
  let cur = 0, prev = null;
  const glyphs = [], pairs = [];
  for (const ch of chooseForms(alternateS(ligate([...str])))) {
    if (ch === ' ') { cur += 4.0 * sb; prev = null; continue; }
    const g = glyph(ch, s);
    if (!g) continue;
    const kb = c => c === S_ALT ? 's' : baseOfForm(c), kv = prev && !noKern ? kernOf(kb(prev) + kb(ch)) * kS : 0;
    if (prev) { cur += kv; pairs.push({ p: prev + ch, k: Math.round(kv) }); }
    glyphs.push({ key: ch, d: g.d, tf: `translate(${(cur + g.lsb - g.minX).toFixed(1)},0)`, x: cur, ox: cur + g.lsb - g.minX, adv: g.lsb + g.w + g.rsb, lsb: g.lsb, rsb: g.rsb, after: prev, kern: Math.round(kv) });
    cur += g.lsb + g.w + g.rsb;
    prev = ch;
  }
  return { glyphs, w: Math.round(cur), pairs };
}


// ── Comparing a returned SVG against the generator ───────────────────────────
// Flattens both outlines to point sets and measures the largest distance from either
// curve to the other, so a glyph Illustrator merely re-serialised reads as unchanged.
function flatPath(d) {
  const tk = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || [];
  let i = 0, cx = 0, cy = 0, sx = 0, sy = 0, px = 0, py = 0, cmd = '';
  const P = [], num = () => parseFloat(tk[i++]), push = (x, y) => P.push([x, y]);
  const cub = (x1, y1, x2, y2, x, y) => {
    for (let t = 1; t <= 10; t++) {
      const u = t / 10, m = 1 - u;
      push(m*m*m*cx + 3*m*m*u*x1 + 3*m*u*u*x2 + u*u*u*x,
           m*m*m*cy + 3*m*m*u*y1 + 3*m*u*u*y2 + u*u*u*y);
    }
    px = x2; py = y2; cx = x; cy = y;
  };
  while (i < tk.length) {
    if (/[a-zA-Z]/.test(tk[i])) cmd = tk[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    if (C === 'M') { const x = num(), y = num(); cx = rel ? cx + x : x; cy = rel ? cy + y : y; sx = cx; sy = cy; px = cx; py = cy; push(cx, cy); cmd = rel ? 'l' : 'L'; }
    else if (C === 'L') { const x = num(), y = num(); cx = rel ? cx + x : x; cy = rel ? cy + y : y; px = cx; py = cy; push(cx, cy); }
    else if (C === 'H') { const x = num(); cx = rel ? cx + x : x; px = cx; py = cy; push(cx, cy); }
    else if (C === 'V') { const y = num(); cy = rel ? cy + y : y; px = cx; py = cy; push(cx, cy); }
    else if (C === 'C') { const a = num(), b = num(), c = num(), e = num(), f = num(), g = num();
      cub(rel ? cx + a : a, rel ? cy + b : b, rel ? cx + c : c, rel ? cy + e : e, rel ? cx + f : f, rel ? cy + g : g); }
    else if (C === 'S') { const c = num(), e = num(), f = num(), g = num();
      cub(2*cx - px, 2*cy - py, rel ? cx + c : c, rel ? cy + e : e, rel ? cx + f : f, rel ? cy + g : g); }
    else if (C === 'Q') { const a = num(), b = num(), c = num(), e = num();
      const qx = rel ? cx + a : a, qy = rel ? cy + b : b, ex = rel ? cx + c : c, ey = rel ? cy + e : e;
      cub(cx + 2/3*(qx - cx), cy + 2/3*(qy - cy), ex + 2/3*(qx - ex), ey + 2/3*(qy - ey), ex, ey); }
    else if (C === 'Z') { cx = sx; cy = sy; px = cx; py = cy; }
    else i++;
  }
  return P;
}
// Sampling through the browser's own path engine rather than a hand-rolled flattener:
// the returned files are Illustrator's relative-command output and the engine reads them exactly.
function samplePath(d, dx, dy) {
  const ns = 'http://www.w3.org/2000/svg';
  let host = document.getElementById('aqua-measure');
  if (!host) {
    host = document.createElementNS(ns, 'svg');
    host.id = 'aqua-measure';
    host.setAttribute('width', '0'); host.setAttribute('height', '0');
    host.style.position = 'absolute'; host.style.opacity = '0'; host.style.pointerEvents = 'none';
    document.body.appendChild(host);
  }
  const p = document.createElementNS(ns, 'path');
  p.setAttribute('d', d); host.appendChild(p);
  const L = p.getTotalLength(), N = 320, out = [];
  for (let i = 0; i < N; i++) { const pt = p.getPointAtLength(L * i / N); out.push([pt.x + dx, pt.y + dy]); }
  p.remove();
  return out;
}
function devOneWay(A, B) {
  let mx = 0;
  for (let i = 0; i < A.length; i += 2) {
    const a = A[i]; let best = Infinity;
    for (let j = 0; j < B.length; j++) {
      const dx = a[0] - B[j][0], dy = a[1] - B[j][1], d2 = dx*dx + dy*dy;
      if (d2 < best) best = d2;
    }
    if (best > mx) mx = best;
  }
  return Math.sqrt(mx);
}
function parseExport(stem) {
  const re = /<path id="glyph\.([A-Za-z.]+)" d="([^"]*)"/g, svg = exportSVG(stem), o = {};
  let m; while ((m = re.exec(svg))) o[m[1]] = m[2];
  return o;
}
function cellOrigins(order) {
  const cols = 6, cw = 1150, chh = 1300, o = {};
  order.split('').forEach((ch, i) => {
    o[GNAME[ch] || ch] = { ox: (i % cols) * cw + 90, oy: ((i / cols) | 0) * chh + 1000 };
  });
  return o;
}
// Glyphs you drew in one weight only: the same point-for-point move was carried onto the
// other master, so that weight no longer matches the file it came back in — by design.
const MIRRORED = { c: 'regular', e: 'regular', h: 'regular', y: 'black' };
function buildDiffs(ed) {
  const gen = { black: parseExport(106), regular: parseExport(53) };
  const cells = cellOrigins(ORDER), was = cellOrigins(ORDER_V1), out = [];
  for (const name of Object.keys(ed.black.glyphs)) {
    const cl = cells[name];
    if (!cl) continue; // dropped from the set since that export — the digits
    const w0 = was[name], dx = cl.ox - w0.ox, dy = cl.oy - w0.oy;
    const it = { name, shift: 'translate(' + dx + ',' + dy + ')' };
    let worst = 0;
    for (const k of ['black', 'regular']) {
      const mine = gen[k][name], theirs = ed[k].glyphs[name].d;
      if (!mine) { it[k + 'Mine'] = ''; it[k + 'Theirs'] = theirs; it[k + 'DevLabel'] = 'new glyph'; worst = 999; continue; }
      const A = samplePath(mine, 0, 0), B = samplePath(theirs, dx, dy);
      const dv = Math.max(devOneWay(A, B), devOneWay(B, A));
      it[k + 'Mine'] = mine; it[k + 'Theirs'] = theirs;
      if (MIRRORED[name] === k) { it[k + 'DevLabel'] = 'carried over from the weight you drew'; continue; }
      it[k + 'DevLabel'] = dv < 2 ? 'unchanged' : Math.round(dv) + 'u moved';
      worst = Math.max(worst, dv);
    }
    it.dev = Math.round(worst);
    it.devLabel = worst < 2 ? 'identical' : Math.round(worst) + 'u';
    it.vb = (cl.ox - 150) + ' ' + (cl.oy - 830) + ' 780 1130';
    if (worst >= 2 || MIRRORED[name]) out.push(it);
  }
  out.sort((a, b) => b.dev - a.dev);
  return out;
}

// ── The document: edits laid over the typeface ────────────────────────────────
// The Studio edits without touching this file. Its document is:
//   { glyphs: { [ch]: { use: 0, variants: [{ name, light: { [node]: { d: [dx, dy], r } },
//                                                     black: { ... } }] } },
//     masters: { [ch]: { black, regular } } }          // drawings brought in from SVG
// A node edit moves the on-curve point and its two handles by d, and scales those handles
// about the point by r (roundness). Light and Black each hold their own; any weight in
// between blends them, so an edit made "in both weights" holds across the axis.
// tools/bake_edits.mjs writes a document into this file for good.
const BAKED = { glyphs: {}, masters: {}, spacing: {} };
let DOC = { glyphs: {}, masters: {}, spacing: null, newGlyphs: null, extra: null };
function setDoc(doc) { DOC = { glyphs: (doc && doc.glyphs) || {}, masters: (doc && doc.masters) || {}, spacing: (doc && doc.spacing) || null, newGlyphs: (doc && doc.newGlyphs) || null, extra: (doc && doc.extra) || null, inText: (doc && doc.inText) || null }; }
function getDoc() { return DOC; }
const fxp = v => fx(v);
function serializePath(subs) {
  let out = '';
  for (const sub of subs) {
    if (!sub.length) continue;
    out += `M${fxp(sub[0][0][0])} ${fxp(sub[0][0][1])}`;
    for (const [, c1, c2, p3, kind] of sub) {
      out += kind === 'L' ? `L${fxp(p3[0])} ${fxp(p3[1])}`
        : `C${fxp(c1[0])} ${fxp(c1[1])} ${fxp(c2[0])} ${fxp(c2[1])} ${fxp(p3[0])} ${fxp(p3[1])}`;
    }
    out += 'Z';
  }
  return out;
}
// The two drawn weights of a glyph as the axis sees them now: an imported drawing, the
// MASTERS entry, or the rules built at 53 and 106. Both come back through one serializer,
// so makeMaster can pair them.
function masterPair(ch) {
  const m = DOC.masters[ch] || BAKED.masters[ch];
  if (m) return { black: m.black, regular: m.regular, source: m.source || 'imported' };
  for (const n in MASTERS) if (MASTERS[n].ch === ch) return { black: MASTERS[n].black, regular: MASTERS[n].regular, source: 'drawn' };
  const at = s => ch === 'g' ? offsetPath(REF22, Math.max(0, (107.4 - s) / 2.09), true) : RULES[ch] ? (POLISH.has(ch) ? polishPath('rules:' + ch, RULES[ch](s), () => RULES[ch](106)) : RULES[ch](s)) : null;
  const b = at(106), r = at(53);
  return b && r ? { black: serializePath(parsePath(b)), regular: serializePath(parsePath(r)), source: ch === 'g' ? 'offset' : 'rules' } : null;
}
const masterFns = {};
function basePath(ch, s) {
  const ng = newGlyphFor(ch); if (ng) return ng.kind === 'water' ? waterOutline(ng, s) : dropsOutline(ng, s);
  const m = DOC.masters[ch] || BAKED.masters[ch];
  if (m) {
    const key = m.black + '\u0000' + m.regular;
    if (!masterFns[key]) masterFns[key] = makeMaster(m.black, m.regular);
    return masterFns[key](s);
  }
  if (ch === 'g') return offsetPath(REF22, Math.max(0, (107.4 - s) / 2.09), true);
  if (!BUILD[ch]) return null;
  const d = BUILD[ch](s);
  return POLISH.has(ch) ? polishPath(ch, d, () => BUILD[ch](106)) : d;
}
function nodeEdits(ch, variant) {
  const g = DOC.glyphs[ch] || BAKED.glyphs[ch];
  if (!g || !g.variants || !g.variants.length) return null;
  const v = g.variants[variant == null ? (g.use || 0) : variant] || g.variants[0];
  const has = o => o && Object.keys(o).length;
  return has(v.light) || has(v.black) || has(v.regular) || (v.ops && v.ops.length) ? v : null;
}
// Structural edits shared by both weights: insert a point on a segment (the curve keeps its
// shape — de Casteljau split) or remove a point (its two segments become one). Applied
// before the nudges, identically at every weight, so the point counts stay matched.
function applyOps(subs, ops, t) {
  for (const op of ops || []) {
    if (op.op === 'addsub') {
      // a contour pasted in, given at both weights; here it is blended to this one
      const L = parsePath(op.light), B = parsePath(op.black), tt = t == null ? 1 : t;
      L.forEach((sub, si) => { const bsub = B[si] || sub; subs.push(sub.map((sg, j) => { const bg = bsub[j] || sg; return [0, 1, 2, 3].map(k => [sg[k][0] + (bg[k][0] - sg[k][0]) * tt, sg[k][1] + (bg[k][1] - sg[k][1]) * tt]).concat([sg[4]]); })); });
      continue;
    }
    if (op.op === 'insert') {
      const sub = subs[op.sub]; if (!sub || !sub[op.seg]) continue;
      const [p0, c1, c2, p3, k] = sub[op.seg], t = Math.max(0.05, Math.min(0.95, op.t)), u = 1 - t;
      const L = (a, b) => [a[0] * u + b[0] * t, a[1] * u + b[1] * t];
      const q0 = L(p0, c1), q1 = L(c1, c2), q2 = L(c2, p3), r0 = L(q0, q1), r1 = L(q1, q2), m = L(r0, r1);
      if (k === 'L') sub.splice(op.seg, 1, [p0, L(p0, [p0[0] + (m[0] - p0[0]) / 3, p0[1] + (m[1] - p0[1]) / 3]), [p0[0] + 2 * (m[0] - p0[0]) / 3, p0[1] + 2 * (m[1] - p0[1]) / 3], m, 'L'], [m, [m[0] + (p3[0] - m[0]) / 3, m[1] + (p3[1] - m[1]) / 3], [m[0] + 2 * (p3[0] - m[0]) / 3, m[1] + 2 * (p3[1] - m[1]) / 3], p3, 'L']);
      else sub.splice(op.seg, 1, [p0, q0, r0, m, 'C'], [m, r1, q2, p3, 'C']);
    } else if (op.op === 'delete') {
      // global node index → subpath and position
      let i = op.node, si = 0; while (si < subs.length && i >= subs[si].length) { i -= subs[si].length; si++; }
      const sub = subs[si]; if (!sub || sub.length < 3) continue;
      const prev = sub[(i + sub.length - 1) % sub.length], cur = sub[i];
      const merged = [prev[0], prev[1], cur[2], cur[3], prev[4] === 'C' || cur[4] === 'C' ? 'C' : 'L'];
      sub.splice(i, 1); sub[(i + sub.length - 1) % sub.length] = merged;
    }
  }
  return subs;
}
// Point edits live per master: Light (t = 0), Black (t = 1) and, once a point has been moved
// there, Regular (stem 78, t = TM). A point Regular has not touched follows the straight
// blend of Light and Black; one it has touched is blended piecewise Light → Regular → Black,
// so each of the three drawings can be set on its own, as in a three-master font editor.
const TM = (78 - 53) / 53;
function editAt(el, er, eb, t, k, def) {
  const a = el && el[k] != null ? el[k] : def, c = eb && eb[k] != null ? eb[k] : def;
  const mix = (x, y, u) => Array.isArray(def) ? [x[0] + (y[0] - x[0]) * u, x[1] + (y[1] - x[1]) * u] : x + (y - x) * u;
  if (!er) return mix(a, c, t);
  const m = er[k] != null ? er[k] : mix(a, c, TM);
  return t <= TM ? mix(a, m, t / TM) : mix(m, c, (t - TM) / (1 - TM));
}
function applyEdits(d, light, black, t, ops, mid) {
  const subs = applyOps(parsePath(d), ops, t);
  const L = light || {}, B = black || {}, M = mid || {};
  let i = 0;
  for (const sub of subs) {
    const n = sub.length;
    for (let j = 0; j < n; j++, i++) {
      const el = L[i], eb = B[i], er = M[i];
      if (!el && !eb && !er) continue;
      const [dx, dy] = editAt(el, er, eb, t, 'd', [0, 0]);
      const r = editAt(el, er, eb, t, 'r', 1);
      const cur = sub[j], prev = sub[(j + n - 1) % n];
      const p = cur[0], np = [p[0] + dx, p[1] + dy];
      cur[0] = np; prev[3] = np;
      if (cur[4] === 'C') cur[1] = [np[0] + (cur[1][0] - p[0]) * r, np[1] + (cur[1][1] - p[1]) * r];
      else cur[1] = [np[0] + (cur[3][0] - np[0]) / 3, np[1] + (cur[3][1] - np[1]) / 3];
      if (prev[4] === 'C') prev[2] = [np[0] + (prev[2][0] - p[0]) * r, np[1] + (prev[2][1] - p[1]) * r];
      else prev[2] = [prev[0][0] + 2 * (np[0] - prev[0][0]) / 3, prev[0][1] + 2 * (np[1] - prev[0][1]) / 3];
      if (cur[4] === 'L') cur[2] = [np[0] + 2 * (cur[3][0] - np[0]) / 3, np[1] + 2 * (cur[3][1] - np[1]) / 3];
      if (prev[4] === 'L') prev[1] = [prev[0][0] + (np[0] - prev[0][0]) / 3, prev[0][1] + (np[1] - prev[0][1]) / 3];
      // a handle pulled on its own: 'ho' moves the handle leaving this point, 'hi' the one
      // arriving at it. Offsets, not positions, so they ride along with any later change.
      if (cur[4] === 'C') { const o = editAt(el, er, eb, t, 'ho', [0, 0]); cur[1] = [cur[1][0] + o[0], cur[1][1] + o[1]]; }
      if (prev[4] === 'C') { const o = editAt(el, er, eb, t, 'hi', [0, 0]); prev[2] = [prev[2][0] + o[0], prev[2][1] + o[1]]; }
    }
  }
  return serializePath(subs);
}
// The outline the Studio, the page and the export all draw: the base at this stem with the
// document's edits laid on. With no edits it is the base string itself, untouched.
function outline(ch, s, variant) {
  const d = basePath(ch, s);
  if (!d) return null;
  if (newGlyphFor(ch)) return d;
  const v = nodeEdits(ch, variant);
  if (!v) return d;
  return applyEdits(d, v.light, v.black, Math.max(0, Math.min(1, (s - 53) / 53)), v.ops, v.regular);
}
// Where on the outline a point (font units) falls: the nearest segment and its parameter,
// plus the distance — for the Add-point tool.
function nearestOnPath(d, x, y) {
  const subs = parsePath(d); let best = null;
  subs.forEach((sub, si) => sub.forEach(([p0, c1, c2, p3], j) => {
    for (let k = 0; k <= 24; k++) { const t = k / 24, u = 1 - t;
      const px = u*u*u*p0[0] + 3*u*u*t*c1[0] + 3*u*t*t*c2[0] + t*t*t*p3[0], py = u*u*u*p0[1] + 3*u*u*t*c1[1] + 3*u*t*t*c2[1] + t*t*t*p3[1];
      const dd = Math.hypot(px - x, py - y); if (!best || dd < best.dist) best = { sub: si, seg: j, t, dist: dd, p: [px, py] }; }
  }));
  return best;
}
// Any SVG path (absolute or relative M L H V C S Q T Z; arcs are skipped) → absolute
// M / C / L / Z. Illustrator writes relative commands; this reads them exactly.
function normalizeSVGPath(d) {
  const tk = d.match(/[MmLlHhVvCcSsQqTtZzAa]|[-+]?(?:\d+\.\d*|\.\d+|\d+)(?:[eE][-+]?\d+)?/g) || [];
  const subs = []; let seg = [], cur = null, start = null, prevC = null, cmd = null, i = 0;
  const num = n => { const v = []; for (let k = 0; k < n; k++) v.push(+tk[i++]); return v; };
  const line = (a, b) => seg.push([a, [a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3], [a[0] + 2 * (b[0] - a[0]) / 3, a[1] + 2 * (b[1] - a[1]) / 3], b, 'L']);
  const close = () => { if (cur && start && (Math.abs(cur[0] - start[0]) > 1e-6 || Math.abs(cur[1] - start[1]) > 1e-6)) line(cur, start); if (seg.length) subs.push(seg); seg = []; cur = start; prevC = null; };
  while (i < tk.length) {
    if (/[A-Za-z]/.test(tk[i])) { cmd = tk[i++]; if (cmd === 'Z' || cmd === 'z') { close(); continue; } }
    if (cmd == null) { i++; continue; }
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase();
    if (C === 'M') { let [x, y] = num(2); if (rel && cur) { x += cur[0]; y += cur[1]; } if (seg.length) subs.push(seg); seg = []; cur = start = [x, y]; cmd = rel ? 'l' : 'L'; prevC = null; }
    else if (C === 'L') { let [x, y] = num(2); if (rel) { x += cur[0]; y += cur[1]; } line(cur, [x, y]); cur = [x, y]; prevC = null; }
    else if (C === 'H') { let [x] = num(1); if (rel) x += cur[0]; line(cur, [x, cur[1]]); cur = [x, cur[1]]; prevC = null; }
    else if (C === 'V') { let [y] = num(1); if (rel) y += cur[1]; line(cur, [cur[0], y]); cur = [cur[0], y]; prevC = null; }
    else if (C === 'C') { let [x1, y1, x2, y2, x, y] = num(6); if (rel) { x1 += cur[0]; y1 += cur[1]; x2 += cur[0]; y2 += cur[1]; x += cur[0]; y += cur[1]; } seg.push([cur, [x1, y1], [x2, y2], [x, y], 'C']); prevC = [x2, y2]; cur = [x, y]; }
    else if (C === 'S') { let [x2, y2, x, y] = num(4); if (rel) { x2 += cur[0]; y2 += cur[1]; x += cur[0]; y += cur[1]; } const c1 = prevC ? [2 * cur[0] - prevC[0], 2 * cur[1] - prevC[1]] : cur; seg.push([cur, c1, [x2, y2], [x, y], 'C']); prevC = [x2, y2]; cur = [x, y]; }
    else if (C === 'Q' || C === 'T') {
      let qx, qy, x, y;
      if (C === 'Q') { [qx, qy, x, y] = num(4); if (rel) { qx += cur[0]; qy += cur[1]; x += cur[0]; y += cur[1]; } }
      else { [x, y] = num(2); if (rel) { x += cur[0]; y += cur[1]; } [qx, qy] = prevC ? [2 * cur[0] - prevC[0], 2 * cur[1] - prevC[1]] : cur; }
      seg.push([cur, [cur[0] + 2 / 3 * (qx - cur[0]), cur[1] + 2 / 3 * (qy - cur[1])], [x + 2 / 3 * (qx - x), y + 2 / 3 * (qy - y)], [x, y], 'C']);
      prevC = [qx, qy]; cur = [x, y];
    }
    else if (C === 'A') { const a = num(7); let x = a[5], y = a[6]; if (rel) { x += cur[0]; y += cur[1]; } line(cur, [x, y]); cur = [x, y]; prevC = null; }
    else i++;
  }
  if (seg.length) subs.push(seg);
  return serializePath(subs);
}
// A sheet path (SVG axis, cell origin ox / oy) → font units, as mapPath does in reverse.
function toFontUnits(d, ox, oy) {
  return serializePath(parsePath(d).map(sub => sub.map(([p0, c1, c2, p3, k]) => [p0, c1, c2, p3].map(p => [p[0] - ox, oy - p[1]]).concat([k]))));
}
function translatePath(d, dx, dy) {
  return serializePath(parsePath(d).map(sub => sub.map(([p0, c1, c2, p3, k]) => [p0, c1, c2, p3].map(p => [p[0] + dx, p[1] + dy]).concat([k]))));
}
// Same point structure? (outline count, pieces per outline, curve-or-line order) — what
// interpolation needs, and what "move points, never add or delete them" protects.
function sameSkeleton(a, b) {
  const A = parsePath(a), B = parsePath(b);
  if (A.length !== B.length) return { ok: false, why: `${A.length} vs ${B.length} outlines` };
  for (let i = 0; i < A.length; i++) {
    if (A[i].length !== B[i].length) return { ok: false, why: `outline ${i + 1} has ${A[i].length} points, the current one ${B[i].length}` };
    for (let j = 0; j < A[i].length; j++) if (A[i][j][4] !== B[i][j][4]) return { ok: false, why: `outline ${i + 1}, point ${j + 1}: a curve where a straight run was, or the reverse` };
  }
  return { ok: true, why: 'ok' };
}

// ── New letters from drops ────────────────────────────────────────────────────
// A new letter is strokes of drops: each stroke a run of points on the tile grid. The engine
// draws a smooth spine through the drops (Catmull-Rom, tension = roundness) and thickens it
// with the family's contrast — full stem where the stroke stands up, thinner where it lies
// down — ending in a round cap (a drop) or a flat cut. Strokes overlap where they meet, so a
// drops letter fills nonzero; the font build unions them.
//   doc.newGlyphs[key] = { ch, name, height: 'small'|'caps'|'tall', thick: 1, ends: 'round'|'flat',
//                          round: 0.5, strokes: [[[x, y], ...], ...], use: true }
const TILE = 40;
function spine(pts, tension) {
  // A smooth spine through the drops: at each drop the tangent runs along the bisector of
  // the two chords and is no longer than the shorter of them (scaled by the roundness), so
  // a sharp corner with unequal drop spacing turns tightly instead of curling into a hook.
  // tension 0 = straight lines, 1 = full curves.
  const n = pts.length; if (n < 2) return [];
  const unit = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const T = pts.map((p, i) => {
    const prev = i > 0 ? pts[i - 1] : null, next = i < n - 1 ? pts[i + 1] : null;
    const lp = prev ? Math.hypot(p[0] - prev[0], p[1] - prev[1]) : 0, ln = next ? Math.hypot(next[0] - p[0], next[1] - p[1]) : 0;
    if (prev && next) { const a = unit([p[0] - prev[0], p[1] - prev[1]]), b = unit([next[0] - p[0], next[1] - p[1]]); const bis = unit([a[0] + b[0], a[1] + b[1]]); const m = 1.5 * tension * Math.min(lp, ln); return Math.hypot(a[0] + b[0], a[1] + b[1]) < 1e-6 ? [0, 0] : [bis[0] * m, bis[1] * m]; }
    if (next) { const b = unit([next[0] - p[0], next[1] - p[1]]); return [b[0] * 1.5 * tension * ln, b[1] * 1.5 * tension * ln]; }
    const a = unit([p[0] - prev[0], p[1] - prev[1]]); return [a[0] * 1.5 * tension * lp, a[1] * 1.5 * tension * lp];
  });
  const segs = [];
  for (let i = 0; i < n - 1; i++) segs.push([pts[i], [pts[i][0] + T[i][0] / 3, pts[i][1] + T[i][1] / 3], [pts[i + 1][0] - T[i + 1][0] / 3, pts[i + 1][1] - T[i + 1][1] / 3], pts[i + 1]]);
  return segs;
}
function spinePath(pts, tension) {
  const f = v => Math.round(v * 10) / 10, segs = spine(pts, tension); if (!segs.length) return '';
  return `M${f(segs[0][0][0])} ${f(segs[0][0][1])}` + segs.map(sg => `C${f(sg[1][0])} ${f(sg[1][1])} ${f(sg[2][0])} ${f(sg[2][1])} ${f(sg[3][0])} ${f(sg[3][1])}`).join('');
}
// N points per spine segment, with the tangent at each: what the stroker thickens and what
// the liquid joins measure.
function spineSamples(segs, N) {
  const B = (p0, p1, p2, p3, t) => { const u = 1 - t; return [u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0], u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]]; };
  const Dv = (p0, p1, p2, p3, t) => { const u = 1 - t; return [3*u*u*(p1[0]-p0[0]) + 6*u*t*(p2[0]-p1[0]) + 3*t*t*(p3[0]-p2[0]), 3*u*u*(p1[1]-p0[1]) + 6*u*t*(p2[1]-p1[1]) + 3*t*t*(p3[1]-p2[1])]; };
  const S = [];
  segs.forEach((sg, i) => { for (let j = i ? 1 : 0; j <= N; j++) { const t = j / N; let d = Dv(...sg, t); if (Math.hypot(d[0], d[1]) < 1e-6) d = [sg[3][0] - sg[0][0], sg[3][1] - sg[0][1]]; S.push({ p: B(...sg, t), d }); } });
  return S;
}
function strokeDrops(pts, s, opt) {
  const w = s * (opt.thick || 1), th = 0.72 * w * contrastK(s), N = 6;
  const segs = spine(pts, opt.round == null ? 0.5 : opt.round);
  if (!segs.length) {
    // a single drop: a circle of the stem's width
    const [cx, cy] = pts[0], r = w / 2, kc = 0.5523 * r, f = v => Math.round(v * 10) / 10;
    return `M${f(cx - r)} ${f(cy)}C${f(cx - r)} ${f(cy + kc)} ${f(cx - kc)} ${f(cy + r)} ${f(cx)} ${f(cy + r)}C${f(cx + kc)} ${f(cy + r)} ${f(cx + r)} ${f(cy + kc)} ${f(cx + r)} ${f(cy)}C${f(cx + r)} ${f(cy - kc)} ${f(cx + kc)} ${f(cy - r)} ${f(cx)} ${f(cy - r)}C${f(cx - kc)} ${f(cy - r)} ${f(cx - r)} ${f(cy - kc)} ${f(cx - r)} ${f(cy)}Z`;
  }
  const S = spineSamples(segs, N);
  const width = n => th + (w - th) * Math.abs(n[0]);
  const L = [], R = [];
  const norms = S.map(sm => { const l = Math.hypot(sm.d[0], sm.d[1]) || 1; return [-sm.d[1] / l, sm.d[0] / l]; });
  // the width follows the contrast law, eased along the stroke so a corner does not step
  // from stem to thin in one sample
  const raw = norms.map(n => width(n) / 2), half = raw.map((h, i) => { let sum = 0, k = 0; for (let j = Math.max(0, i - 6); j <= Math.min(raw.length - 1, i + 6); j++) { sum += raw[j]; k++; } return sum / k; });
  S.forEach((sm, i) => { const n = norms[i], h = half[i]; L.push([sm.p[0] + n[0] * h, sm.p[1] + n[1] * h]); R.push([sm.p[0] - n[0] * h, sm.p[1] - n[1] * h]); });
  const f = v => Math.round(v * 10) / 10;
  const cap = (centre, from, to, dir) => {
    // a half circle from `from` round to `to`, bulging in direction dir (unit, along the stroke)
    if (opt.ends === 'flat') return [];
    const r = Math.hypot(to[0] - from[0], to[1] - from[1]) / 2, out = [];
    const a0 = Math.atan2(from[1] - centre[1], from[0] - centre[0]);
    // sweep the short way that passes through centre + dir*r
    const mid = [centre[0] + dir[0] * r, centre[1] + dir[1] * r];
    const a1 = Math.atan2(to[1] - centre[1], to[0] - centre[0]), am = Math.atan2(mid[1] - centre[1], mid[0] - centre[0]);
    let sweep = a1 - a0; while (sweep <= -Math.PI) sweep += 2 * Math.PI; while (sweep > Math.PI) sweep -= 2 * Math.PI;
    let test = am - a0; while (test <= -Math.PI) test += 2 * Math.PI; while (test > Math.PI) test -= 2 * Math.PI;
    if (Math.sign(test) !== Math.sign(sweep)) sweep = sweep - Math.sign(sweep) * 2 * Math.PI;
    for (let i = 1; i < 8; i++) { const a = a0 + sweep * i / 8; out.push([centre[0] + r * Math.cos(a), centre[1] + r * Math.sin(a)]); }
    return out;
  };
  const first = S[0], last = S[S.length - 1];
  const dEnd = (() => { const l = Math.hypot(last.d[0], last.d[1]) || 1; return [last.d[0] / l, last.d[1] / l]; })();
  const dStart = (() => { const l = Math.hypot(first.d[0], first.d[1]) || 1; return [-first.d[0] / l, -first.d[1] / l]; })();
  const ring = [...L, ...cap(last.p, L[L.length - 1], R[R.length - 1], dEnd), ...R.slice().reverse(), ...cap(first.p, R[0], L[0], dStart)];
  // At a sharp turn the inner side folds over itself and the ring crosses. Where it does,
  // the smaller loop is gathered onto the crossing point — the true corner — so the outline
  // never crosses itself and every weight keeps the same number of points.
  const n = ring.length;
  for (let pass = 0; pass < 12; pass++) {
    let found = null;
    for (let i = 0; i < n && !found; i++) {
      const a = ring[i], b = ring[(i + 1) % n];
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        const c = ring[j], d = ring[(j + 1) % n];
        const den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]); if (Math.abs(den) < 1e-9) continue;
        const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den, u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den;
        if (t > 1e-6 && t < 1 - 1e-6 && u > 1e-6 && u < 1 - 1e-6) { found = { i, j, x: [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])] }; break; }
      }
    }
    if (!found) break;
    const { i, j, x } = found, inner = j - i, outer = n - inner;
    if (inner <= outer) { for (let k = i + 1; k <= j; k++) ring[k] = x; }
    else { for (let k = j + 1; k < n; k++) ring[k] = x; for (let k = 0; k <= i; k++) ring[k] = x; }
  }
  let d = `M${f(ring[0][0])} ${f(ring[0][1])}`;
  for (let i = 1; i < ring.length; i++) d += `L${f(ring[i][0])} ${f(ring[i][1])}`;
  return d + 'Z';
}
// ── Built-in variations ──────────────────────────────────────────────────────
// Variations that ship with the engine, listed under their letter like a poured one and
// chosen the same way ("In text"). The water k v x z e, 8 December 2026: each letter as it is,
// at Light and at Black, with its joins filled and its corners and ends rounded as water
// would (a closing then an opening, radii 0.38 and 0.20 of the stem, so the water grows with
// the weight), then both weights paired into one point structure (tools/melt.mjs:
// node tools/melt.mjs k '{"join":0.38,"round":0.2,"neat":0.7,"tol":1}').
// The document's own new glyphs override one of these by key.
const BUILTIN_GLYPHS = {
  'k.water': { ch: '\uE900', name: 'k.water', alternateOf: 'k', kind: 'water', builtin: true, use: true, strokes: [], shape: 'rr', category: 'Letters',
    masters: { black: 'M81.7 741.7C73.1 741.7 48.4 732.1 39.2 728.7C4.7 715.9 0 700.3 0 665.8C0 502.4 0 339 0 175.5C0 143.3 0 111.1 0 79C0 65.4 -2.3 30.7 2.2 19.8C6 10.8 14.4 3.5 23.8 0.9C29.9 -0.9 46.4 0.3 53.5 0.3C60.6 0.3 77 -0.8 83.1 1C107.6 8.2 106.4 29.7 106.4 50C106.4 76.6 104.9 105.3 106.4 131.7C107 143.5 107.2 149.7 114.7 159.5C122.5 169.8 133.9 175.3 146.8 175.3C158.2 175.3 165.2 171.5 174 165C183 158.2 192.4 147.2 200.7 139.3C231.1 110.3 261.7 81.3 292.4 52.6C305 40.8 317.4 28.7 330.1 16.9C336 11.5 345.3 0.5 354.1 0.5C382.7 0.5 378.4 24.6 378.4 44.7C378.4 55.7 380.3 79.8 376 88.9C372 97.2 347 117.8 339.1 125.3C312.2 150.9 285.7 176.9 258.9 202.5C249.4 211.4 234.2 223.2 226.6 233.1C219.8 242.1 217.4 249.4 217.4 260.7C217.4 271.5 221.5 279.4 228.1 287.7C233.3 294.2 242.6 302.8 248.6 309.1C267.3 328.7 286.7 348.3 305.8 367.4C316.1 377.7 345.9 405 349.6 417.2C351.5 423.5 350.4 439.7 350.4 446.9C350.4 460.2 353.2 489.4 331.8 489.4C317.4 489.4 316.3 485.8 306.6 476.6C295.8 466.2 285.9 455.3 275.6 444.6C251.8 419.6 226.5 395.6 202.6 370.6C193.5 361 181.9 346.4 171.3 339C161.4 332.1 155.4 330.7 143.5 330.7C134.7 330.7 123.1 336.9 117.2 343.2C105.3 355.9 106.4 369 106.4 385C106.4 454.3 106.4 523.7 106.4 593C106.4 620.2 106.4 647.5 106.4 674.7C106.4 685.3 108.3 718.5 105 726.6C100.8 736.8 92.5 741.7 81.7 741.7Z', light: 'M52.1 736.5C49.6 747.8 41.3 746.1 32.4 744.4C-11.3 736.1 0 699.9 0 665.7C0 502.5 0 339.2 0 175.9C0 143.6 0 111.3 0 79C0 59.1 -1 37.9 0 18.2C0.9 1.3 8 0.9 22.7 0.9C37.8 0.9 49.2 -3.5 52.2 15.8C53.1 21.9 52.2 33.9 52.2 40.9C52.2 48.2 52.2 55.5 52.2 62.9C52.2 87.1 52.2 111.3 52.2 135.6C52.2 152 46.3 198.9 65.3 205.7C83.4 212.1 128.7 169.8 144.7 157.3C149.4 153.6 154.1 149.9 158.9 146.2C167.9 139.1 176.9 132 185.9 124.9C219.1 98.9 252.1 72.6 285.3 46.6C299.1 35.8 312.8 25 326.7 14.3C331.9 10.2 347 -3.1 353.1 -3.1C367.9 -3.1 366.5 37.5 362.7 44.5C359.8 49.7 342.1 61.8 335.7 66.8C327 73.6 318.2 80.4 309.5 87.3C281.1 109.7 252.8 132.2 224.3 154.5C209.3 166.3 194.3 178.2 179.3 190.1C165.8 200.8 110.6 238.5 110.6 254.1C110.6 270.4 159.1 305.7 172.6 317.1C182.2 325.3 191.9 333.4 201.5 341.6C223.2 359.9 244.9 378.1 266.6 396.4C279.4 407.2 292.4 418.1 305.3 428.9C311.4 433.9 317.4 439.2 323.5 444.3C332.7 451.9 376.2 508 339.3 508C331.6 508 312.3 489.7 305.7 484.1C294.1 474.3 282.6 464.5 271.1 454.7C244.2 432 217.2 409.3 190.2 386.8C180 378.2 169.8 369.7 159.6 361.2C154.4 356.8 149.4 352.4 144.2 348.1C132.8 338.5 91.5 297.9 79.2 295.8C41.1 289.1 52.2 358.3 52.2 381.9C52.2 452 52.2 522 52.2 592.1C52.2 619.4 52.2 646.8 52.2 674.2C52.2 684.1 52.2 694 52.2 704C52.2 711.8 53.3 730.6 52.1 736.5Z' } },
  'v.water': { ch: '\uE901', name: 'v.water', alternateOf: 'v', kind: 'water', builtin: true, use: true, strokes: [], shape: 'rr', category: 'Letters',
    masters: { black: 'M87.9 513.8C78.9 513.8 39.8 500 30.9 495.7C21.4 491.1 14.2 484.3 14.2 473C14.2 462.3 19 449.5 21.8 439C27.8 416.5 33.9 394 39.9 371.5C63.1 284.7 86.7 198 109.8 111.1C115.7 88.6 121.9 66.1 127.9 43.6C130.6 33.3 133.1 19.4 136.8 9.8C141.1 -1.1 146.9 -6.5 159.1 -6.5C178.4 -6.5 183.3 21.6 187.6 35.9C195.8 62.9 204.5 90 213 116.9C239.5 201 265.9 285.2 292.4 369.3C299.9 393.1 307.4 416.9 314.9 440.7C318.2 451.2 325.6 468.6 325.6 479C325.6 492.8 316.8 505.8 301.9 505.8C289.7 505.8 254.6 494.5 246.5 485.5C240.6 478.9 237.7 466.7 235 458.1C229 439.1 218.2 391.8 204.6 379.8C196.9 373 187.3 369.8 177.1 369.8C167.4 369.8 157 374 149.9 380.8C136.4 393.6 126.7 445.1 121.2 465C116 484 113.9 513.8 87.9 513.8Z', light: 'M57.4 507.4C53.5 517 48.2 518.6 37.5 516.1C27.3 513.7 7.4 508.9 7.4 496.1C7.4 487 14.1 469.4 16.7 459.9C23.2 436.5 29.9 413.3 36.4 390C61.7 299.7 87.5 209.6 112.6 119.3C119.1 96 125.8 72.8 132.3 49.5C135.6 38 138.8 26.4 142 14.9C144.3 6.4 146.2 -8.9 157.8 -8.9C169.9 -8.9 177.6 28.4 180.9 38.5C190.3 66.6 200.2 94.8 209.1 123C236.9 210.6 266.5 298 295.5 385.2C303.8 409.9 312 434.7 320.3 459.4C323.1 468 332.6 492.5 332.6 500C332.6 507.3 327.4 513.2 319.9 513.2C292.3 513.2 290.1 486.8 283.2 466.1C281.4 460.6 279.5 455 277.6 449.4C264.5 410.1 251.7 370.7 238.6 331.4C229.6 304.2 195 166.7 168.1 166.7C140.7 166.7 112.3 311.9 104.9 338.3C94 377 82.9 415.5 72.2 454.2C67.6 470.6 63.2 492.7 57.4 507.4Z' } },
  'x.water': { ch: '\uE902', name: 'x.water', alternateOf: 'x', kind: 'water', builtin: true, use: true, strokes: [], shape: 'rr', category: 'Letters',
    masters: { black: 'M13.4 494.6C13.4 486.6 30.6 454.4 34.8 445.5C54.7 403.5 74.4 361.1 93.6 318.9C101.3 302 116.3 277.2 116.3 259.1C116.3 244.4 101.2 218.7 94.7 204.6C73.6 159.2 52.8 113.5 31.3 68.3C26.3 57.8 13.3 34.4 13.3 23.8C13.3 -1.3 35.5 0 53.2 0C62.2 0 83.1 -1.5 90.6 1.4C112.3 9.8 123.3 70 141.8 87.9C149.9 95.7 160.1 99 171.2 99C181.6 99 192.8 93.8 199.8 86.1C208.1 77.2 216.6 55 221.9 43.3C225.9 34.5 232.7 16.6 238.5 9.6C248.4 -2.4 259.1 0 273 0C282.1 0 296.8 -1.3 305.3 0.1C320.2 2.4 326.6 11.4 326.6 26.1C326.6 33.5 313.6 57.7 309.9 65.6C287.7 112.4 265.8 159.6 244.2 206.7C237 222.5 223.7 244.6 223.7 261.6C223.7 276.9 242.7 310.8 249.8 325.9C268.9 366.4 287.1 407.3 306.3 447.7C311.5 458.7 326.7 486.2 326.7 497.1C326.7 522 305.3 521.4 287.2 521.4C277.4 521.4 258.2 522.9 249.7 519.8C227.5 511.5 217 451.9 198.2 433.6C190.2 425.9 179.9 422.4 168.9 422.4C158.4 422.4 147.3 427.5 140.2 435.2C131.1 445 121.7 469.8 115.7 482.8C111.4 491.9 105.2 509.2 97.7 515.5C88.6 523 77.8 521.4 66.8 521.4C58.2 521.4 42.5 522.7 34.6 521.2C20.3 518.6 13.4 508.7 13.4 494.6Z', light: 'M8.3 507.9C8.3 499.4 29.8 466.4 34.8 457.6C58.7 414.9 82.4 372.1 106.5 329.5C114.1 315.9 141.7 271.4 141.7 259.7C141.7 249 115.8 208.6 109 196.2C83.5 149.9 57.2 104 31.8 57.7C26.6 48.4 8.2 20.3 8.2 11.4C8.2 -7.3 45.7 -4.8 57.8 15.3C63.2 24.2 67.9 33.4 72.9 42.4C86.6 66.8 100.4 91.1 114 115.6C123.6 133 150.7 194.4 170.1 194.4C189.4 194.4 215 135.3 224.6 118.3C234.3 101.2 243.7 84 253.2 66.8C256.3 61.2 259.5 55.7 262.7 50.2C265.4 45.3 268 40.2 270.8 35.4C274.7 28.5 286.6 4.2 292.4 1.2C299.8 -2.7 331.4 -3.2 331.4 11.6C331.4 20 316.2 43.5 311.4 51.9C284.4 99.2 258.4 147.3 231.8 194.8C225 206.8 198 248.9 198 259.9C198 272.3 228.2 319.8 235.9 333.5C259 374.8 281.9 416 304.9 457.3C309.8 466.2 331.4 499.6 331.4 508.3C331.4 527.7 294.1 524.8 282.2 505.7C276.8 497 271.9 487.5 266.9 478.5C253.6 454.2 239.7 430 226.2 405.7C216.3 387.8 190 326.8 169.6 326.8C151 326.8 123.5 388.2 114.2 405C103.5 424.4 92.6 443.7 81.7 463.1C78.7 468.4 75.7 473.7 72.8 479C69.9 484.2 66.9 489.3 64.1 494.5C53.9 512.8 57.7 516.5 36.9 520.2C26.7 522 8.3 522.1 8.3 507.9Z' } },
  'z.water': { ch: '\uE903', name: 'z.water', alternateOf: 'z', kind: 'water', builtin: true, use: true, strokes: [], shape: 'rr', category: 'Letters',
    masters: { black: 'M0 484.9C0 456.3 3 444 35.5 444C47.4 444 58.9 445 70.8 445C88.6 445 106.1 444 123.9 444C134.4 444 149.3 445.2 159.3 443.7C169.4 442.1 177.9 437.7 184.6 429.8C191.4 421.7 194 413 194 402.6C194 383.5 169.9 352.1 159.6 335.1C131 288 101.7 241.3 72.8 194.5C58.3 171.1 43.8 147.7 29.4 124.3C21.5 111.5 11.2 97.3 4.6 84.1C-1.3 72.4 0 68.3 0 55.6C0 40.6 -4.1 15.4 8.7 5.2C17.8 -2.1 31.8 0 42.9 0C107.8 0 172.7 0 237.7 0C259.3 0 280.9 0 302.6 0C312.2 0 323 -1.6 331.1 4.6C341.9 13 340.4 25.3 340.4 37.2C340.4 74.5 333.9 76.4 298.6 76.4C271.1 76.4 243.5 76.4 216 76.4C205.5 76.4 190.6 75.2 180.6 76.6C170.5 78.1 161.8 82.5 155.1 90.2C148.4 98 145.4 107.2 145.4 117.4C145.4 136.6 169.3 167.8 179.8 184.8C218 246.7 256.2 308.7 294.4 370.6C303.7 385.6 313.2 400.5 322.4 415.7C326.9 423.2 334.4 433.1 337.5 441C341.5 450.9 340.4 459.7 340.4 470.1C340.4 486.6 344.6 508.7 327.2 518.2C318.7 522.8 307.6 521.4 298.2 521.4C235.3 521.4 172.3 521.4 109.3 521.4C85.7 521.4 62.1 521.4 38.5 521.4C28.7 521.4 18.4 522.8 9.9 516.9C-2 508.5 0 497.6 0 484.9Z', light: 'M27.6 494C36.4 494 45.2 494 54 494C59.6 494 65.3 494 70.9 494C88.2 494 105.5 494 122.8 494C137.8 494 152.8 494 167.8 494C183.5 494 246 498.5 256.9 490.8C282.9 472.5 241 424.1 229.4 405C212.9 377.9 196.3 350.8 179.8 323.7C151.2 276.6 122.5 229.6 93.9 182.5C79.6 158.9 65.1 135.3 50.8 111.7C43.3 99.1 35.5 86.6 27.8 74.1C24.1 67.9 20.5 61.7 16.7 55.5C9.4 43.5 -11.4 14.6 5.1 1.9C9.5 -1.6 35.6 0 42.4 0C107.3 0 172.1 0 237 0C258.7 0 280.4 0 302.1 0C307.2 0 329.3 -1.6 333 1.2C354.9 17.6 329.2 27.2 312.7 27.2C303.3 27.2 293.8 27.2 284.4 27.2C261.8 27.2 239.1 27.2 216.5 27.2C201.8 27.2 187.2 27.2 172.5 27.2C156.9 27.2 96.4 22.8 85.1 29.5C55.7 47.2 98.1 95.3 110 114.9C126.5 142.1 143.2 169.2 159.6 196.5C197.3 258.8 235.3 321 273.4 383.1C282.6 398.2 291.5 413.5 300.8 428.6C305.1 435.7 309.5 442.7 313.8 449.8C317.9 456.6 322 463.4 326.1 470.1C334.2 483.4 352.1 512 328.4 520.1C324.2 521.6 303.9 520.2 298.6 520.2C235.5 520.2 172.5 520.2 109.5 520.2C85.6 520.2 61.8 520.2 38 520.2C33.5 520.2 12.4 521.9 8.5 519.8C-16.8 506.3 8.7 494.1 27.6 494Z' } },
  'e.water': { ch: '\uE904', name: 'e.water', alternateOf: 'e', kind: 'water', builtin: true, use: true, strokes: [], shape: 'rr', category: 'Letters',
    masters: { black: 'M188.7 528.4C110.1 528.4 29.9 479.9 6.5 402.4C0.6 382.7 0 364.2 0 343.8C0 300.4 0 256.9 0 213.5C0 191.4 -1.9 164.1 1.1 142.5C11 72.4 68.5 17.7 135.3 0C154.9 -5.2 173.6 -7 193.9 -7C266.1 -7 379.2 36.9 379.2 123.4C379.2 141.1 367.8 153.4 349.9 153.4C341.2 153.4 324.7 146 316 143C306.4 139.7 290.8 136.2 283.2 129.8C270.9 119.4 275.1 110.7 270.5 97.7C266.4 86.1 258.7 77.2 247.2 72.4C237.6 68.4 228.1 69.4 218 69.4C201.4 69.4 180.8 67.8 164.8 70.8C124.1 78.3 106.4 108.9 106.4 148C106.4 161.8 104.7 182.2 106.7 195.3C108.3 205.5 112.8 214 120.7 220.6C133.3 231.2 144.7 230 159.9 230C209.3 230 258.6 230 308 230C322.3 230 336.4 227 349.1 227C376.5 227 379.4 247.2 379.4 268.3C379.4 278.2 379.4 288.1 379.4 298C379.4 307.8 379.4 317.7 379.4 327.6C379.4 356.5 379.6 381.5 370 409.4C344.1 483.9 265.1 528.4 188.7 528.4ZM181.7 451C191.1 451 202.4 451.8 211.6 450.8C240 447.8 264.4 425.1 270.7 397.4C273 387.3 273 378 273 367.7C273 356.8 274.3 343.4 270.7 333.1C262.3 309.7 244.5 306.4 222.5 306.4C204.2 306.4 185.9 306.4 167.6 306.4C156.7 306.4 143.3 305.1 133 308.8C123.4 312.2 115.6 318.7 110.9 327.8C105.7 337.8 106.4 346.3 106.4 357C106.4 366.4 105.6 377.7 106.4 386.9C110.2 428.2 142.3 451 181.7 451Z', light: 'M189.1 527.2C109.3 527.2 30.9 482.5 6.5 403C0.8 384.6 0 363.3 0 344C0 300.4 0 256.8 0 213.2C0 189.3 -0.7 166 1.9 142.3C9.8 71.4 69.9 17.2 136.4 -0.6C154.8 -5.5 176.1 -6.7 195.2 -6.7C273.1 -6.7 378.2 48.5 378.2 136.8C378.2 147.7 379.7 158.2 364.7 158.2C351 158.2 329.9 150.7 326 136.8C323.9 129.3 323.7 118.8 321.5 110.5C319.9 104.1 317.3 97.9 314.6 92C305.2 71.3 292.1 55 273.3 42.2C264.8 36.4 241.3 23.9 230.7 23.9C210.4 23.9 189.5 19.1 166.9 20.2C103.1 23.4 52.9 72.3 52.9 137.1C52.9 156.6 52.2 176.4 52.2 196C52.2 214.9 46.6 265.4 62.8 276.5C73.7 283.9 134.2 280 150.8 280C200.4 280 250.1 280 299.8 280C306 280 312.3 280 318.5 280C326.7 280 334.9 280 343 280C361 280 371.3 273.9 378.2 292.6C379.8 296.9 378.2 318.8 378.2 323.4C378.2 351.9 380.3 379 371.3 406.4C345.6 484.5 267.8 527.2 189.1 527.2ZM181.3 501C193.7 501 205.9 501.5 218.2 500.1C270.4 494.2 311.3 462.6 322.7 409.9C326.1 394.5 326 383 326 367.5C326 354.2 328.5 322.6 320.2 313.7C309.1 301.9 244.7 306.2 223.2 306.2C204.4 306.2 185.6 306.2 166.9 306.2C155.2 306.2 143.4 306.2 131.7 306.2C116 306.2 85.4 303.8 72.2 306.7C46.7 312.4 52.2 336.7 52.2 356.6C52.2 368.3 52.1 379.8 53.2 391.5C59.7 463.2 112.2 501 181.3 501Z' } },
};
// Claude's drafts of the pending glyphs (aqua/drafts.js, written by tools/drafts.mjs): each is a
// variation beside its glyph, archived until Fabio picks it in "In text".
const DRAFT_SOURCE = (() => {
  try { if (typeof module === 'object' && module.exports && typeof require === 'function') return require('./drafts.js').SOURCE; } catch (e) { }
  return (typeof globalThis !== 'undefined' && globalThis.AQUA_DRAFTS) || {};
})();
Object.keys(DRAFT_SOURCE).forEach((key, i) => {
  const d = DRAFT_SOURCE[key];
  BUILTIN_GLYPHS[key] = { ch: String.fromCharCode(0xEA00 + i), name: key, alternateOf: d.base, kind: 'water', builtin: true, draft: true, use: true,
    strokes: [], shape: 'rr', category: /[A-Z]/.test(d.base) ? 'Capitals' : /[a-z]/.test(d.base) ? 'Letters' : 'Punctuation', desc: d.desc,
    masters: { black: d.black, light: d.light } };
});
// Aqua's icons (aqua/icons.js, written by tools/icons.mjs): pictures in the font, typed by a
// shortcut such as :home:, drawn on the same grid as the letters, with Light and Black masters.
const ICON_SOURCE = (() => {
  try { if (typeof module === 'object' && module.exports && typeof require === 'function') return require('./icons.js').SOURCE; } catch (e) { }
  return (typeof globalThis !== 'undefined' && globalThis.AQUA_ICONS) || {};
})();
Object.keys(ICON_SOURCE).forEach((key, i) => {
  const d = ICON_SOURCE[key];
  BUILTIN_GLYPHS[key] = { ch: String.fromCharCode(0xE100 + i), name: key, ligatureOf: d.shortcut, liga: 'always', icon: true, kind: 'water', builtin: true, use: true,
    strokes: [], shape: 'rr', category: 'Icons', desc: d.desc, masters: { black: d.black, light: d.light } };
});
const ICON_CHARS = Object.keys(ICON_SOURCE).length ? [...new Set(Object.values(ICON_SOURCE).flatMap(d => [...d.shortcut]))] : [];
function newGlyphs() { return DOC.newGlyphs ? Object.assign({}, BUILTIN_GLYPHS, DOC.newGlyphs) : BUILTIN_GLYPHS; }
function newGlyphFor(ch) { const all = newGlyphs(); for (const k in all) if (all[k].ch === ch && all[k].use !== false) return all[k]; return null; }
// ── Liquid joins ──────────────────────────────────────────────────────────────
// Where one stroke meets another, the union of two round strokes leaves a sharp notch on
// each side. Water would not: it webs the corner. Every junction is found on the spines —
// a stroke's end lying on another stroke, or two strokes crossing — and each notch between
// two adjacent arms gets a web: a patch bounded by the two edges and a fillet tangent to
// both, its radius a share of the thinner arm's half-width at that weight, so it grows with
// the weight as a meniscus would. Junctions come from the spines, which do not depend on the
// weight, so every weight gets the same webs and the outline keeps its point count. A stroke
// that ends within reach of another is stretched onto it, so the join never opens up at Light.
const unitV = v => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
function junctions(g) {
  const tension = g.round == null ? 0.5 : g.round, reach = TILE * 1.6;
  const strokes = (g.strokes || []).filter(st => st.length > 1);
  const S = strokes.map(st => spineSamples(spine(st, tension), 6));
  const out = [], seen = [];
  // one junction per place per pair of strokes: the other end of an end-to-end corner, or a
  // crossing right on top of an end, is the same junction seen again
  const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < TILE * 0.75;
  const dup = (J, a, b) => seen.some(q => near(q.J, J) && q.a === Math.min(a, b) && q.b === Math.max(a, b));
  const note = (J, a, b) => seen.push({ J, a: Math.min(a, b), b: Math.max(a, b) });
  // how far a spine runs on from a point on it (segment k, fraction t), each way
  const cum = S.map(sa => { const c = [0]; for (let k = 1; k < sa.length; k++) c.push(c[k - 1] + Math.hypot(sa[k].p[0] - sa[k - 1].p[0], sa[k].p[1] - sa[k - 1].p[1])); return c; });
  const runs = (b, k, t) => { const c = cum[b], at = c[k] + (c[k + 1] - c[k]) * t; return [at, c[c.length - 1] - at]; };
  // arms around a junction point: [direction away from the point, stroke index]
  strokes.forEach((st, a) => { for (const end of [0, 1]) {
    const sa = S[a], sm = end ? sa[sa.length - 1] : sa[0];
    // the closest point of any other spine, segment by segment
    let best = null;
    strokes.forEach((sb, b) => { if (b === a) return;
      for (let k = 0; k + 1 < S[b].length; k++) {
        const p = S[b][k].p, q = S[b][k + 1].p, vx = q[0] - p[0], vy = q[1] - p[1], l2 = vx * vx + vy * vy || 1;
        const t = Math.max(0, Math.min(1, ((sm.p[0] - p[0]) * vx + (sm.p[1] - p[1]) * vy) / l2));
        const x = [p[0] + vx * t, p[1] + vy * t], dist = Math.hypot(x[0] - sm.p[0], x[1] - sm.p[1]);
        if (dist < reach && (!best || dist < best.dist)) best = { b, k, t, dist, x };
      } });
    if (!best) continue;
    const sb = S[best.b], J = best.x;
    if (dup(J, a, best.b)) continue;
    note(J, a, best.b);
    const arms = [{ d: unitV(end ? [-sm.d[0], -sm.d[1]] : sm.d), s: a }];
    const d0 = sb[best.k].d, d1 = sb[best.k + 1].d, uB = unitV([d0[0] + (d1[0] - d0[0]) * best.t, d0[1] + (d1[1] - d0[1]) * best.t]);
    // an arm of the other stroke counts only if it runs on for a while: the tail end of an
    // arc that overlaps the next arc is not an arm
    const [before, after] = runs(best.b, best.k, best.t);
    if (before > TILE * 0.75) arms.push({ d: [-uB[0], -uB[1]], s: best.b });
    if (after > TILE * 0.75) arms.push({ d: uB, s: best.b });
    if (arms.length < 2) continue;
    out.push({ J, arms, stretch: [a, end, J] });
  } });
  const ends = strokes.map((st, a) => [S[a][0].p, S[a][S[a].length - 1].p]);
  // crossings: a segment of one spine cutting a segment of another
  strokes.forEach((sa, a) => strokes.forEach((sb, b) => { if (b <= a) return;
    for (let i = 0; i + 1 < S[a].length; i++) for (let j = 0; j + 1 < S[b].length; j++) {
      const p = S[a][i].p, q = S[a][i + 1].p, r = S[b][j].p, t = S[b][j + 1].p;
      const den = (q[0] - p[0]) * (t[1] - r[1]) - (q[1] - p[1]) * (t[0] - r[0]); if (Math.abs(den) < 1e-9) continue;
      const u = ((r[0] - p[0]) * (t[1] - r[1]) - (r[1] - p[1]) * (t[0] - r[0])) / den, v = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / den;
      if (u < 0 || u > 1 || v < 0 || v > 1) continue;
      const J = [p[0] + u * (q[0] - p[0]), p[1] + u * (q[1] - p[1])];
      if (dup(J, a, b)) continue;
      // a crossing right at a stroke's end is that end's junction, found above
      if ([...ends[a], ...ends[b]].some(e => Math.hypot(e[0] - J[0], e[1] - J[1]) < reach)) continue;
      note(J, a, b);
      const dA = unitV(S[a][i].d), dB = unitV(S[b][j].d);
      out.push({ J, arms: [{ d: dA, s: a }, { d: [-dA[0], -dA[1]], s: a }, { d: dB, s: b }, { d: [-dB[0], -dB[1]], s: b }] });
    } }));
  return out;
}
function webs(g, s) {
  const f = v => Math.round(v * 10) / 10;
  const halfAt = st => { const w = st * (g.thick || 1), th = 0.72 * w * contrastK(st); return u => (th + (w - th) * Math.abs(u[1])) / 2; };
  const half = halfAt(s), halfRef = halfAt(106);
  // the corner where the edge of P facing Q meets the edge of Q facing P
  const cornerOf = (J, P, Q, hP, hQ) => {
    const nP = [-P.d[1], P.d[0]], nQ = [Q.d[1], -Q.d[0]];
    const rx = nQ[0] * hQ - nP[0] * hP, ry = nQ[1] * hQ - nP[1] * hP;
    const den = P.d[0] * (-Q.d[1]) - P.d[1] * (-Q.d[0]); if (Math.abs(den) < 1e-9) return null;
    const t1 = (rx * (-Q.d[1]) - ry * (-Q.d[0])) / den;
    return [J[0] + P.d[0] * t1 + nP[0] * hP, J[1] + P.d[1] * t1 + nP[1] * hP];
  };
  const out = [];
  for (const jn of junctions(g)) {
    const arms = jn.arms.map(a => ({ ...a, ang: Math.atan2(a.d[1], a.d[0]) })).sort((a, b) => a.ang - b.ang);
    for (let i = 0; i < arms.length; i++) {
      const P = arms[i], Q = arms[(i + 1) % arms.length];
      let phi = Q.ang - P.ang; if (phi <= 0) phi += 2 * Math.PI;
      // no notch when the arms run straight through or nearly along each other (a tangential
      // join is already smooth), and none on the outside of a corner
      if (arms.length < 2 || phi > Math.PI - 0.35 || phi < 0.35) continue;
      // whether the notch is worth a web is judged at Black, so every weight agrees: the
      // corner must sit within three stroke widths of the junction
      const Cref = cornerOf(jn.J, P, Q, halfRef(P.d), halfRef(Q.d)); if (!Cref) continue;
      if (Math.hypot(Cref[0] - jn.J[0], Cref[1] - jn.J[1]) > 3 * Math.max(halfRef(P.d), halfRef(Q.d))) continue;
      P.h = half(P.d); Q.h = half(Q.d);
      const C = cornerOf(jn.J, P, Q, P.h, Q.h); if (!C) continue;
      const r = 0.9 * Math.min(P.h, Q.h), theta = Math.PI - phi, hh = (4 / 3) * Math.tan(theta / 4) * r;
      const Pa = [C[0] + P.d[0] * r, C[1] + P.d[1] * r], Pb = [C[0] + Q.d[0] * r, C[1] + Q.d[1] * r];
      const c1 = [Pb[0] - Q.d[0] * hh, Pb[1] - Q.d[1] * hh], c2 = [Pa[0] - P.d[0] * hh, Pa[1] - P.d[1] * hh];
      out.push(`M${f(Pa[0])} ${f(Pa[1])}L${f(C[0])} ${f(C[1])}L${f(Pb[0])} ${f(Pb[1])}C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(Pa[0])} ${f(Pa[1])}Z`);
    }
  }
  return out;
}
function dropsOutline(g, s) {
  const liquid = g.liquid !== false;
  let strokes = (g.strokes || []).filter(st => st.length);
  if (liquid) {
    // stretch every stroke that ends within reach of another onto it: its end goes to where
    // the round cap's tip lands on the other stroke's far edge, so the join closes at every
    // weight and the cap never pokes out the other side
    const w = s * (g.thick || 1), th = 0.72 * w * contrastK(s), half = u => (th + (w - th) * Math.abs(u[1])) / 2;
    strokes = strokes.map(st => st.slice());
    const live = strokes.filter(st => st.length > 1);
    for (const jn of junctions(g)) if (jn.stretch) {
      const [a, end, J] = jn.stretch, st = live[a]; if (!st) continue;
      const uA = jn.arms[0].d, other = jn.arms.find(x => x.s !== a);
      let reach = 0;
      // the cap is a circle of the stroke's half-width about the end: put the end where that
      // circle just touches the other stroke's far edge from inside
      if (other) { const nB = [-other.d[1], other.d[0]], hB = half(other.d), cos = Math.abs(uA[0] * nB[0] + uA[1] * nB[1]); reach = (hB - half(uA)) / Math.max(0.5, cos); }
      st[end ? st.length - 1 : 0] = [J[0] - uA[0] * reach, J[1] - uA[1] * reach];   // uA points back into the stroke
    }
  }
  const parts = strokes.map(st => strokeDrops(st, s, g));
  if (liquid && parts.length) parts.push(...webs(g, s));
  return parts.length ? parts.join('') : null;
}
// ── Simplify: a traced outline redrawn with few points ────────────────────────
// An outline of hundreds of tiny pieces (the s by rules, a traced drawing) is redrawn the way
// a designer would draw it: a point at every corner and every extreme (top, bottom, left,
// right of each curve), one cubic between them, and more only where one cubic cannot follow
// the shape within the tolerance. The splits are found once, on the Black, and reused index
// for index on the Light, so the two weights come out with the same points in the same order
// and the letter still blends.
function fitOne(pts, u, t1, t2) {
  // one cubic through the run, end tangents given (Schneider's least squares for the handle lengths)
  const n = pts.length, p0 = pts[0], p3 = pts[n - 1];
  let c11 = 0, c12 = 0, c22 = 0, x1 = 0, x2 = 0;
  for (let i = 0; i < n; i++) {
    const t = u[i], s = 1 - t, b1 = 3 * t * s * s, b2 = 3 * t * t * s, b0 = s * s * s, b3 = t * t * t;
    const a1 = [t1[0] * b1, t1[1] * b1], a2 = [t2[0] * b2, t2[1] * b2];
    c11 += a1[0] * a1[0] + a1[1] * a1[1]; c12 += a1[0] * a2[0] + a1[1] * a2[1]; c22 += a2[0] * a2[0] + a2[1] * a2[1];
    const tmp = [pts[i][0] - (p0[0] * (b0 + b1) + p3[0] * (b2 + b3)), pts[i][1] - (p0[1] * (b0 + b1) + p3[1] * (b2 + b3))];
    x1 += a1[0] * tmp[0] + a1[1] * tmp[1]; x2 += a2[0] * tmp[0] + a2[1] * tmp[1];
  }
  const det = c11 * c22 - c12 * c12, dist = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]) / 3;
  let al1 = det ? (x1 * c22 - x2 * c12) / det : 0, al2 = det ? (c11 * x2 - c12 * x1) / det : 0;
  if (!(al1 > 1e-6) || !(al2 > 1e-6) || al1 > 4 * dist * 3 || al2 > 4 * dist * 3) { al1 = al2 = dist; }
  al1 = Math.max(al1, 0.45 * dist); al2 = Math.max(al2, 0.45 * dist);
  return [p0, [p0[0] + t1[0] * al1, p0[1] + t1[1] * al1], [p3[0] + t2[0] * al2, p3[1] + t2[1] * al2], p3];
}
const bezAt = (b, t) => { const s = 1 - t; return [s*s*s*b[0][0] + 3*s*s*t*b[1][0] + 3*s*t*t*b[2][0] + t*t*t*b[3][0], s*s*s*b[0][1] + 3*s*s*t*b[1][1] + 3*s*t*t*b[2][1] + t*t*t*b[3][1]]; };
function fitBest(pts, t1, t2, iters) {
  // one cubic through the run: least squares for the handle lengths, then a few Newton steps
  // that move each point's parameter to the nearest place on the curve, and fit again
  const n = pts.length;
  if (n === 2) { const d = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) / 3; return { b: [pts[0], [pts[0][0] + t1[0] * d, pts[0][1] + t1[1] * d], [pts[1][0] + t2[0] * d, pts[1][1] + t2[1] * d], pts[1]], err: 0, at: 1 }; }
  let u = [0]; for (let i = 1; i < n; i++) u.push(u[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = u[n - 1] || 1; u = u.map(v => v / L);
  let bez = fitOne(pts, u, t1, t2), worst = 0, at = (n / 2) | 0;
  const err = () => { worst = 0; for (let i = 1; i < n - 1; i++) { const q = bezAt(bez, u[i]), e = (q[0] - pts[i][0]) ** 2 + (q[1] - pts[i][1]) ** 2; if (e > worst) { worst = e; at = i; } } return Math.sqrt(worst); };
  let e = err();
  for (let it = 0; it < iters; it++) {
    u = u.map((t, i) => { if (i === 0 || i === n - 1) return t; const q = bezAt(bez, t), s = 1 - t;
      const d1 = [3*s*s*(bez[1][0]-bez[0][0]) + 6*s*t*(bez[2][0]-bez[1][0]) + 3*t*t*(bez[3][0]-bez[2][0]), 3*s*s*(bez[1][1]-bez[0][1]) + 6*s*t*(bez[2][1]-bez[1][1]) + 3*t*t*(bez[3][1]-bez[2][1])];
      const d2 = [6*s*(bez[2][0]-2*bez[1][0]+bez[0][0]) + 6*t*(bez[3][0]-2*bez[2][0]+bez[1][0]), 6*s*(bez[2][1]-2*bez[1][1]+bez[0][1]) + 6*t*(bez[3][1]-2*bez[2][1]+bez[1][1])];
      const num = (q[0] - pts[i][0]) * d1[0] + (q[1] - pts[i][1]) * d1[1], den = d1[0] * d1[0] + d1[1] * d1[1] + (q[0] - pts[i][0]) * d2[0] + (q[1] - pts[i][1]) * d2[1];
      const nt = den ? t - num / den : t; return Math.max(u[i - 1] + 1e-4, Math.min(u[i + 1] - 1e-4, nt)); });
    const nb = fitOne(pts, u, t1, t2), old = e, ob = bez; bez = nb; e = err(); if (e > old) { bez = ob; e = old; break; }
  }
  return { b: bez, err: e, at };
}
function fitRun(pts, t1, t2, tol, depth) {
  // fit a run of points; split at the worst point and recurse when one cubic will not do
  const n = pts.length; if (n < 2) return [];
  const f = fitBest(pts, t1, t2, 4);
  if (f.err <= tol || depth > 8 || n < 4) return [{ b: f.b, from: 0, to: n - 1 }];
  const at = Math.max(1, Math.min(n - 2, f.at));
  const tc = unitV([pts[at - 1][0] - pts[at + 1][0], pts[at - 1][1] - pts[at + 1][1]]);
  const left = fitRun(pts.slice(0, at + 1), t1, tc, tol, depth + 1), right = fitRun(pts.slice(at), [-tc[0], -tc[1]], t2, tol, depth + 1);
  return [...left, ...right.map(r => ({ b: r.b, from: r.from + at, to: r.to + at }))];
}
// flatten a subpath into a polyline, K samples per curve, so two weights of the same
// structure line up index for index
function flattenSub(sub, K) {
  const pts = [];
  for (const [p0, c1, c2, p3, k] of sub) {
    if (k === 'L') { pts.push(p0); continue; }
    for (let i = 0; i < K; i++) pts.push(bezAt([p0, c1, c2, p3], i / K));
  }
  return pts;
}
// the direction of a closed polyline over a window of `span` units either side of i
function dirAt(pts, i, span, side) {
  const n = pts.length, walk = step => { let j = i, len = 0; while (len < span) { const k = (j + step + n) % n; len += Math.hypot(pts[k][0] - pts[j][0], pts[k][1] - pts[j][1]); j = k; if (len === 0) break; } return j; };
  if (side < 0) { const a = pts[walk(-1)]; return unitV([pts[i][0] - a[0], pts[i][1] - a[1]]); }
  if (side > 0) { const b = pts[walk(1)]; return unitV([b[0] - pts[i][0], b[1] - pts[i][1]]); }
  const a = pts[walk(-1)], b = pts[walk(1)]; return unitV([b[0] - a[0], b[1] - a[1]]);
}
function isCorner(pts, i, cornerDeg, span = 12) {
  const din = dirAt(pts, i, span, -1), dout = dirAt(pts, i, span, 1);
  return din[0] * dout[0] + din[1] * dout[1] < Math.cos(cornerDeg * Math.PI / 180);
}
function splitsOf(pts, cornerDeg, span) {
  // indices of corners and extremes on a closed polyline: a corner turns sharply within a
  // few units either side; an extreme is where the direction's x or y changes sign
  const n = pts.length, out = new Set();
  for (let i = 0; i < n; i++) {
    if (isCorner(pts, i, cornerDeg, span)) { out.add(i); continue; }
    const e0 = dirAt(pts, i, 6, -1), e1 = dirAt(pts, i, 6, 1);
    if (Math.sign(e0[0]) !== Math.sign(e1[0]) && Math.abs(e0[0]) > 0.03 && Math.abs(e1[0]) > 0.03) out.add(i);   // leftmost / rightmost
    if (Math.sign(e0[1]) !== Math.sign(e1[1]) && Math.abs(e0[1]) > 0.03 && Math.abs(e1[1]) > 0.03) out.add(i);   // top / bottom
  }
  // a corner or extreme found on neighbouring samples is one point: keep the sharpest
  const list = [...out].sort((a, b) => a - b), groups = [];
  for (const i of list) { const g = groups[groups.length - 1]; if (g && i - g[g.length - 1] <= 3) g.push(i); else groups.push([i]); }
  if (groups.length > 1 && groups[0][0] + n - groups[groups.length - 1].slice(-1)[0] <= 3) { groups[0] = [...groups.pop(), ...groups[0]]; }
  const turn = i => { const a = dirAt(pts, i, span || 12, -1), b = dirAt(pts, i, span || 12, 1); return -(a[0] * b[0] + a[1] * b[1]); };
  const keep = groups.map(g => g.reduce((best, i) => turn(i) > turn(best) ? i : best, g[0])).sort((a, b) => a - b);
  return keep.length ? keep : [0];
}
// Simplify one outline (a path string). opts: { tol, corner, K }. Returns { d, plan } where
// plan records every cubic's sample range so the same plan can be replayed on another weight.
function simplifyPath(d, opts = {}, plan) {
  const tol = opts.tol || 1.5, corner = opts.corner || 50, K = opts.K || 8, span = opts.span || 12;
  const subs = parsePath(d), outSubs = [], outPlan = [];
  subs.forEach((sub, si) => {
    const pts = flattenSub(sub, K), n = pts.length;
    if (n < 3 || (opts.onlyLines && !sub.some(sg => sg[4] === 'L'))) { outSubs.push(sub); outPlan.push(null); return; }
    // the tangent of a run's end: one-sided at a corner, through the point elsewhere
    const tanAt = (i, side) => isCorner(pts, i, corner, span) ? dirAt(pts, i, 8, side) : dirAt(pts, i, 8, 0);
    let runs;
    if (plan && plan[si]) runs = plan[si];
    else {
      const sp = splitsOf(pts, corner, span); runs = [];
      for (let k = 0; k < sp.length; k++) {
        const a = sp[k], b = sp[(k + 1) % sp.length], len = ((b - a) + n) % n || n;
        const run = []; for (let i = 0; i <= len; i++) run.push(pts[(a + i) % n]);
        const t1 = tanAt(a, 1), t2 = tanAt(b, -1);
        for (const r of fitRun(run, t1, [-t2[0], -t2[1]], tol, 0)) runs.push([(a + r.from) % n, (a + r.to) % n]);
      }
    }
    // replay: exactly one cubic per run, with the tangents at the run's own ends
    const segs = runs.map(([a, b]) => {
      const len = ((b - a) + n) % n || n, run = []; for (let i = 0; i <= len; i++) run.push(pts[(a + i) % n]);
      const t1 = tanAt(a, 1), t2 = tanAt(b, -1);
      const b4 = fitBest(run, t1, [-t2[0], -t2[1]], 4).b;
      return [b4[0], b4[1], b4[2], b4[3], 'C'];
    });
    outSubs.push(segs); outPlan.push(runs);
  });
  return { d: serializePath(outSubs), plan: outPlan };
}
// Both weights of a letter, simplified to the same structure. Returns { black, regular, points }.
function simplifyPair(ch, opts) {
  const black = outline(ch, 106), light = outline(ch, 53); if (!black || !light) return null;
  const b = simplifyPath(black, opts), l = simplifyPath(light, opts, b.plan);
  const chk = sameSkeleton(b.d, l.d); if (!chk.ok) return null;
  return { black: b.d, regular: l.d, points: parsePath(b.d).reduce((k, s) => k + s.length, 0) };
}
// Characters the rules can already draw but that are not in the set: the digits. A document
// switches them on one by one (doc.extra) and they join the set like any other letter.
function spareChars() { return Object.keys(BUILD).filter(c => !ORDER.includes(c)); }
function extraChars() { const list = [...new Set([...RESHAPE_SHOWN, ...Object.keys(OFFICIAL), ...ICON_CHARS.filter(c => !ORDER.includes(c)), ...(DOC.extra || BAKED.extra || [])])]; return list.filter(c => BUILD[c] && !ORDER.includes(c)); }
// Every character the set can draw: the thirty, the rules switched on, then the new letters in use.
function allChars() {
  const out = ORDER.split('');
  for (const c of extraChars()) if (!out.includes(c)) out.push(c);
  for (const k in newGlyphs()) { const g = newGlyphs()[k]; if (g.use !== false && g.ch && !out.includes(g.ch)) out.push(g.ch); }
  return out;
}
function fillRule(ch) { return newGlyphFor(ch) || NONZERO.has(ch) ? 'nonzero' : 'evenodd'; }

// ── Studio-facing helpers ─────────────────────────────────────────────────────
// One entry point per question the Studio asks, so the g / exclam special cases in
// layout() and exportSVG() are stated once more here and nowhere else.
const METRICS = { upm: 1000, baseline: 0, xHeight: 521, xOvershoot: 528, capHeight: 715,
                  ascender: 751, descender: DESC, overshoot: 7, stemMin: 53, stemMax: 106 };
// The family: Light and Black are the two drawn masters (stems 53 and 106). Regular is a
// planned third master near 78; until it is drawn it is a blend of the other two.
// Settled with Fabio 2026-09-19: the thinner drawing (53) is the Light.
const WEIGHTS = [
  { name: 'Light', stem: 53, master: true },
  { name: 'Regular', stem: 78, master: false },
  { name: 'Black', stem: 106, master: true }];
function weightName(s) {
  let best = WEIGHTS[0];
  for (const w of WEIGHTS) if (Math.abs(w.stem - s) < Math.abs(best.stem - s)) best = w;
  return best.stem === s ? best.name : `${best.name}${s < best.stem ? '−' : '+'}`;
}
function bearing(s) { const d = Math.max(0, (107.4 - s) / 2.09); return 47 + 0.28 * d; }
function kindOf(ch) {
  { const ng = newGlyphFor(ch); if (ng) return ng.kind === 'water' ? 'water' : 'drops'; }
  if (DOC.masters[ch]) return 'drawn';
  if (ch === 'g') return 'offset';
  for (const n in MASTERS) if (MASTERS[n].ch === ch) return 'drawn';
  return BUILD[ch] ? 'parametric' : null;
}
// The glyph as the page lays it out: outline in font units, its left ink edge, its advance
// (w) and both sidebearings at this stem. adv is the full box, lsb + w + rsb.
function glyph(ch, s) {
  const ng = newGlyphFor(ch);
  if (ch !== 'g' && !BUILD[ch] && !ng) return null;
  let w, minX = 0;
  const d = outline(ch, s);
  if (!d) return null;
  if (ng || spacing().fromInk) {
    // room from ink: the box is the drawing's own bounds, whatever the old table said
    const b = bbox(d); minX = b.xmin; w = b.xmax - b.xmin;
  } else if (ch === 'g') {
    const off = Math.max(0, (107.4 - s) / 2.09), c = neckComp(off);
    minX = 42.5 + off * c; w = 427.5 - off - off * c;
  } else if (EXT_W[ch] === 'ink') {
    const b = bbox(d); minX = b.xmin; w = b.xmax - b.xmin;
  } else {
    minX = ch === '!' ? 4 - 0.03 * s : 0;
    w = ch === '!' ? 1.06 * s : glyphWidth(ch, s);
  }
  const sb = bearing(s), cl = ng ? (ng.shape || 'rr') : shapeOf(ch);
  // a letter's own room, set by eye in the Spacing room: units added left and right (the same at every weight)
  const sd = sideOf(ng && ng.alternateOf ? ch : ch);
  const lsb = sb * SBK[cl[0]] + sd[0], rsb = sb * SBK[cl[1]] + sd[1];
  return { ch, name: ng ? (ng.name || ch) : (GNAME[ch] || ch), kind: kindOf(ch), d, minX, w, lsb, rsb, adv: lsb + w + rsb, stem: s, fill: ng || NONZERO.has(ch) ? 'nonzero' : 'evenodd' };
}
// ── Spacing, with the document's say ──────────────────────────────────────────
// doc.spacing = { fromInk: bool, shape: { [ch]: 'rf' }, kern: { [pair]: units at Black } }.
// A kern override of 0 removes a pair; a pair not in the override table keeps KERN's value.
function spacing() { return DOC.spacing || BAKED.spacing || {}; }
function shapeOf(ch) { const sp = spacing(); return (sp.shape && sp.shape[ch]) || (BAKED.spacing && BAKED.spacing.shape && BAKED.spacing.shape[ch]) || SHAPE[ch] || EXT_SHAPE[ch] || (EXT_BASE[ch] ? shapeOf(EXT_BASE[ch]) : 'ff'); }
function sideOf(ch) { const sp = spacing(), b = BAKED.spacing; return (sp.side && sp.side[ch]) || (b && b.side && b.side[ch]) || [0, 0]; }
function kernOf(pair) {
  const sp = spacing();
  if (sp.kern && pair in sp.kern) return sp.kern[pair];
  if (BAKED.spacing && BAKED.spacing.kern && pair in BAKED.spacing.kern) return BAKED.spacing.kern[pair];
  return KERN[pair] || 0;
}
function kernPairs() {
  const out = {}; for (const k in KERN) out[k] = KERN[k];
  if (BAKED.spacing && BAKED.spacing.kern) for (const k in BAKED.spacing.kern) out[k] = BAKED.spacing.kern[k];
  const sp = spacing(); if (sp.kern) for (const k in sp.kern) out[k] = sp.kern[k];
  for (const k in out) if (!out[k]) delete out[k];
  return out;
}
// Parse an engine path (M / C / L / Z, absolute) into subpaths of cubic segments
// [p0, c1, c2, p3, kind] — lines are lifted to cubics with handles at thirds, kind 'L'.
function parsePath(d) {
  const tk = d.match(/[MCLZ]|-?[\d.]+(?:e[-+]?\d+)?/g) || [];
  const subs = []; let seg = [], cur = null, start = null, i = 0;
  const lift = (a, b) => [a, [a[0] + (b[0] - a[0]) / 3, a[1] + (b[1] - a[1]) / 3],
                          [a[0] + 2 * (b[0] - a[0]) / 3, a[1] + 2 * (b[1] - a[1]) / 3], b, 'L'];
  while (i < tk.length) {
    const t = tk[i];
    if (t === 'M') { if (seg.length) subs.push(seg); seg = []; cur = start = [+tk[i+1], +tk[i+2]]; i += 3; }
    else if (t === 'C') { const e = [+tk[i+5], +tk[i+6]]; seg.push([cur, [+tk[i+1], +tk[i+2]], [+tk[i+3], +tk[i+4]], e, 'C']); cur = e; i += 7; }
    else if (t === 'L') { const e = [+tk[i+1], +tk[i+2]]; seg.push(lift(cur, e)); cur = e; i += 3; }
    else if (t === 'Z') {
      if (cur && start && (Math.abs(cur[0] - start[0]) > 1e-6 || Math.abs(cur[1] - start[1]) > 1e-6)) seg.push(lift(cur, start));
      if (seg.length) subs.push(seg); seg = []; cur = start; i++;
    } else i++;
  }
  if (seg.length) subs.push(seg);
  return subs;
}
// ── Water: letters poured in the Create room ─────────────────────────────────
// A creation is drops (round bodies) and pours (flowing strokes), each sized in stems, so
// the same creation can be drawn at any weight. Every body is a distance field; bodies
// melt into one another with a smooth minimum, the way surface tension pulls two drops
// into one (Blinn's blobby objects, Wyvill's soft objects; the polynomial smooth minimum is
// Quilez's). A pour is a chain of round cones, as thick as the stem where it stands up and
// thinner where it lies down, the family's contrast. The outline is the field's zero line,
// found on a grid (marching squares) and pulled onto the true edge.
// Two bodies that melt together at Black are tied by a thread on their spine, so they stay
// one at every weight; the thread hides inside the melt at Black and shows as a neck at
// Light. Interpreting a creation finds the outline at Light and at Black, pairs the points
// (each Light point is where the Black one's edge goes when the water thins) and fits both
// to the same cubics, so the letter interpolates like any other.
// model: { drops: [{x, y, w}], pours: [{pts: [{x, y, w}]}], tension }  (w in stems)
const WATER = { reach: 0.3, span: 1.2, thread: 0.42 };
// Built (m.construct): bodies meet in a true circular fillet whose radius is a set part of the
// stem, so a drop on a stem is a circle on a straight stem with a clean neck, as in a constructed
// face; elsewhere the straight edges stay straight. Poured (the default): the long soft melt.
function waterK(m, s) { const t = m.tension == null ? 0.5 : m.tension; return m.construct ? s * (0.08 + 0.36 * t) : s * (WATER.reach + WATER.span * t); }
const sminRound = (a, b, r) => Math.max(r, Math.min(a, b)) - Math.hypot(Math.max(r - a, 0), Math.max(r - b, 0));
const unite = (a, b, k, round) => round ? sminRound(a, b, k) : smin3(a, b, k);
const smin3 = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * h * k / 6; };
// Quilez's uneven capsule: the round cone from a (radius ra) to b (radius rb)
function sdCone(px, py, ax, ay, bx, by, ra, rb) {
  const dx = bx - ax, dy = by - ay, h = Math.hypot(dx, dy);
  if (h < 1e-6) return Math.hypot(px - ax, py - ay) - Math.max(ra, rb);
  const ux = dx / h, uy = dy / h, qx = px - ax, qy = py - ay;
  const x = Math.abs(qx * uy - qy * ux), y = qx * ux + qy * uy, b = (ra - rb) / h;
  if (Math.abs(b) >= 1) return Math.min(Math.hypot(x, y) - ra, Math.hypot(x, y - h) - rb);
  const a = Math.sqrt(1 - b * b), k = -b * x + a * y;
  if (k < 0) return Math.hypot(x, y) - ra;
  if (k > a * h) return Math.hypot(x, y - h) - rb;
  return x * a + y * b - ra;
}
// a pour's spine: a smooth curve through its nodes (centripetal Catmull-Rom, so it never
// overshoots or loops between close nodes), widths eased from node to node, then cut into
// steps of about 14 units. A pour whose end lands back on its start is a ring.
function pourSpine(p) {
  let N = (p.pts || []).map(q => [q.x, q.y, q.w == null ? 1 : q.w]);
  if (N.length < 2) return N;
  const last = N[N.length - 1];
  const closed = p.closed || (N.length > 3 && Math.hypot(N[0][0] - last[0], N[0][1] - last[1]) < 30);
  if (closed) N = N.slice(0, -1);
  const n = N.length, at = i => closed ? N[(i + n) % n] : N[Math.max(0, Math.min(n - 1, i))];
  const dense = [];
  const segs = closed ? n : n - 1;
  for (let i = 0; i < segs; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const d = (a, b) => Math.pow(Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-3, 0.5);
    const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
    const L = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), K = Math.max(2, Math.ceil(L / 4));
    for (let k = 0; k < K; k++) {
      const t = t1 + (t2 - t1) * k / K, lerp = (a, b, ta, tb) => { const u = (t - ta) / ((tb - ta) || 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
      const A1 = lerp(p0, p1, t0, t1), A2 = lerp(p1, p2, t1, t2), A3 = lerp(p2, p3, t2, t3);
      const B1 = lerp(A1, A2, t0, t2), B2 = lerp(A2, A3, t1, t3), C = lerp(B1, B2, t1, t2);
      const u = k / K, w = p1[2] + (p2[2] - p1[2]) * (u * u * (3 - 2 * u));
      dense.push([C[0], C[1], w]);
    }
  }
  if (!closed) dense.push(N[n - 1].slice());
  // even steps along the curve
  const step = 14, out = [dense[0]]; let carry = 0;
  for (let i = 1; i < dense.length; i++) {
    const a = dense[i - 1], b = dense[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!L) continue;
    let t = step - carry;
    while (t <= L) { const u = t / L; out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u]); t += step; }
    carry = L - (t - step);
  }
  const e = dense[dense.length - 1], o = out[out.length - 1];
  if (!closed) { if (Math.hypot(e[0] - o[0], e[1] - o[1]) > 3) out.push(e); else out[out.length - 1] = e; }
  if (closed) out.closed = true;
  return out;
}
// the radius at every spine point at stem s: full where the stroke stands, the contrast lying down
function pourRadii(spine, s) {
  const c = 0.72 * contrastK(s), n = spine.length;
  return spine.map((q, i) => {
    const a = spine.closed ? spine[(i - 2 + n) % n] : spine[Math.max(0, i - 2)], b = spine.closed ? spine[(i + 2) % n] : spine[Math.min(n - 1, i + 2)];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ty = Math.abs((b[1] - a[1]) / L);
    return 0.5 * s * q[2] * (c + (1 - c) * ty);
  });
}
// the bodies at stem s, threads included. Each: { f(x, y), x0, x1, y0, y1, pts: [[x, y, r]] }
// When a letter of the set is in the water, what is poured on it is placed at Black and rides
// with the letter to the other weights: each position moves by the shift of the letter's nearest
// points between Black and this stem (inverse-distance weighted), so a drop on the tail of the
// q stays on the tail at Light.
function glyphNodes(sh, s) { const R = parsePath(sh.black).flat().map(g => g[0]); if (s === 106) return { B: R, S: R };
  const t = Math.max(0, Math.min(1, (s - 53) / 53)), TMm = 25 / 53, L = parsePath(sh.light).flat().map(g => g[0]), M = sh.regular ? parsePath(sh.regular).flat().map(g => g[0]) : null;
  if (L.length !== R.length || (M && M.length !== R.length)) return { B: R, S: R };
  const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
  return { B: R, S: R.map((b, i) => !M ? mix(L[i], b, t) : t <= TMm ? mix(L[i], M[i], t / TMm) : mix(M[i], b, (t - TMm) / (1 - TMm))) }; }
// The stems of a letter brought into the water: pairs of upright straight edges facing each
// other with ink between, found at Black and named by their segment numbers, which are the same
// at every weight. A drop snapped to a stem stores { l, r, u } (u: 0 on the left edge, 0.5 on the
// axis, 1 on the right edge) and is placed from the stem itself at each weight, so a drop centred
// on the ascender at Black is centred on it at Light too.
function glyphStems(sh) {
  const segs = parsePath(sh.black).flat(), up = [];
  segs.forEach((g, k) => { const [p0, c1, c2, p3] = g, len = Math.abs(p3[1] - p0[1]);
    const straight = [c1, c2].every(c => Math.abs(c[0] - p0[0]) < 1.5) && Math.abs(p3[0] - p0[0]) < 1.5;
    if (straight && len > 40) up.push({ k, x: (p0[0] + p3[0]) / 2, y0: Math.min(p0[1], p3[1]), y1: Math.max(p0[1], p3[1]), dir: Math.sign(p3[1] - p0[1]) }); });
  const rings = glyphRings(sh, 106), inside = (x, y) => { let c = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const out = [];
  for (const L of up) for (const R of up) {
    if (R.x <= L.x + 20 || R.x - L.x > 260 || L.dir === R.dir) continue;
    const y0 = Math.max(L.y0, R.y0), y1 = Math.min(L.y1, R.y1); if (y1 - y0 < 40) continue;
    if (!inside((L.x + R.x) / 2, (y0 + y1) / 2)) continue;
    // keep the nearest right edge for each left edge
    const prev = out.find(o => o.l === L.k); if (prev && prev.xr <= R.x) continue; if (prev) out.splice(out.indexOf(prev), 1);
    out.push({ l: L.k, r: R.k, xl: L.x, xr: R.x, y0: Math.min(L.y0, R.y0), y1: Math.max(L.y1, R.y1) });
  }
  return out;
}
function warpModel(m, s) {
  if (!m || m._warped != null || s === 106) return m;
  const gl = (m.shapes || []).find(x => x.type === 'glyph'); if (!gl) return m;
  const { B, S } = glyphNodes(gl, s);
  const mv = (x, y) => { const near = B.map((q, i) => [Math.hypot(q[0] - x, q[1] - y), i]).sort((a, b) => a[0] - b[0]).slice(0, 4);
    let wx = 0, wy = 0, ws = 0; for (const [d, i] of near) { const w = 1 / (d * d + 100); wx += w * (S[i][0] - B[i][0]); wy += w * (S[i][1] - B[i][1]); ws += w; }
    return [x + wx / ws, y + wy / ws]; };
  const o = JSON.parse(JSON.stringify(m)); o._warped = s; o._orig = m;
  for (const d of o.drops || []) { const A = d.anchor; if (A && S[A.l] && S[A.r]) d.x = S[A.l][0] + A.u * (S[A.r][0] - S[A.l][0]); else [d.x, d.y] = mv(d.x, d.y); }
  for (const p of o.pours || []) for (const q of p.pts) [q.x, q.y] = mv(q.x, q.y);
  for (const c of o.cuts || []) { for (const q of c.pts || []) [q.x, q.y] = mv(q.x, q.y); if (c.loops) c.loops = c.loops.map(l => l.map(q => mv(q[0], q[1]))); }
  for (const sh of o.shapes || []) { if (sh.type === 'glyph') continue;
    if (sh.type === 'path') for (const q of sh.nodes || []) { const d = mv(q.x, q.y), dx = d[0] - q.x, dy = d[1] - q.y; q.x += dx; q.y += dy; q.ix += dx; q.iy += dy; q.ox += dx; q.oy += dy; }
    else [sh.x, sh.y] = mv(sh.x, sh.y); }
  return o;
}
function waterBodies(m, s, opts = {}) {
  m = warpModel(m, s);
  const bodies = [];
  for (const d of m.drops || []) {
    const r = 0.5 * s * (d.w == null ? 1 : d.w);
    bodies.push({ kind: 'drop', z: d.z || 0, pts: [[d.x, d.y, r]], f: (x, y) => Math.hypot(x - d.x, y - d.y) - r });
  }
  for (const p of m.pours || []) {
    const sp = pourSpine(p); if (!sp.length) continue;
    const rr = pourRadii(sp, s), pts = sp.map((q, i) => [q[0], q[1], rr[i]]);
    if (sp.closed) { pts.push(pts[0]); pts.closed = true; }
    if (pts.length === 1) { const q = pts[0]; bodies.push({ kind: 'drop', z: p.z || 0, pts, f: (x, y) => Math.hypot(x - q[0], y - q[1]) - q[2] }); continue; }
    bodies.push({ kind: 'pour', z: p.z || 0, pts, f: (x, y) => {
      let v = Infinity;
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1], b = pts[i], R = Math.max(a[2], b[2]);
        // a cheap reject: this cone cannot beat the best so far
        const mx = Math.max(Math.abs(x - a[0]), Math.abs(y - a[1])) - Math.hypot(b[0] - a[0], b[1] - a[1]) - R;
        if (mx > v) continue;
        const d = sdCone(x, y, a[0], a[1], b[0], b[1], a[2], b[2]); if (d < v) v = d;
      }
      return v;
    } });
  }
  // shapes drawn with the Pen, Rectangle and Ellipse tools: filled bodies whose edge moves out
  // by half the change of stem (grow 1), the way a stroke's edges do, so they gain weight too
  for (const sh of m.shapes || []) { const b = shapeBody(sh, s); if (b) { b.z = sh.z || 0; if (sh.hard) b.hard = true; bodies.push(b); } }
  // A drop that ends a stem (cap 'top' or 'bottom', set when it snaps onto a stem's end) replaces
  // the letter's own end there: the letter is trimmed at the drop's centre across the drop's width,
  // so the circle finishes the stem instead of sitting on the old cut. A stem-wide drop gives a
  // round end; a bigger one a ball.
  const caps = (m.drops || []).filter(d => d.cap);
  // a cap as wide as the stem (or narrower) simply closes it: joined without a neck
  (m.drops || []).forEach((d, i) => { if (d.cap && d.w <= 1.1 && bodies[i]) bodies[i].hard = true; });
  // joined last, so the hard join is between the cap and everything before it
  bodies.sort((p, q) => (p.z || 0) - (q.z || 0) || (p.hard ? 1 : 0) - (q.hard ? 1 : 0));
  const gb = bodies.find(b => b.glyph);
  if (gb && caps.length) { const f0 = gb.f, C = caps.map(d => { const h = 0.5 * s * Math.max(1, d.w) + 0.8 * s; return { x0: d.x - h, x1: d.x + h, y: d.y, up: d.cap === "top" }; });
    gb.f = (x, y) => { let v = f0(x, y); for (const c of C) if (x >= c.x0 && x <= c.x1) v = Math.max(v, c.up ? y - c.y : c.y - y); return v; };
    // sample points beyond the cut come down onto it, so the letter's box still reaches the cut
    gb.pts = gb.pts.map(q => { const c = C.find(c => q[0] >= c.x0 && q[0] <= c.x1 && (c.up ? q[1] > c.y : q[1] < c.y)); return c ? [q[0], c.y + (c.up ? -2 : 2), q[2]] : q; }); }
  const k = waterK(m, s);
  boxBodies(bodies, k);
  if (opts.threads !== false) {
    const th = waterThreads(m, bodies, s).map(([a, b, r]) => ({ kind: 'thread', pts: [[a[0], a[1], r], [b[0], b[1], r]], f: (x, y) => sdCone(x, y, a[0], a[1], b[0], b[1], r, r) }));
    boxBodies(th, k); bodies.push(...th);
  }
  return bodies;
}
// Threads: wherever two bodies melt together at Black, a thin cone between the nearest
// points of their spines, its radius a share of the thinner of the two there. A pour whose
// end comes back onto itself is tied the same way.
// ── Shapes (Create's Pen, Rectangle, Ellipse) ──
// { type: 'rect' | 'ellipse' | 'path', x, y, w, h, angle (deg), r (rect corner, 0–1 of the short
// half side), grow (how much the edge follows the weight, 1 = like a stroke), nodes (path:
// [{x, y, ix, iy, ox, oy}] with absolute handles, closed) }
function flattenShapePath(sh, K = 12) {
  const N = sh.nodes || [], P = [], n = N.length;
  for (let i = 0; i < n; i++) {
    const a = N[i], b = N[(i + 1) % n];
    for (let k = 0; k < K; k++) { const t = k / K, u = 1 - t; P.push([u*u*u*a.x + 3*u*u*t*a.ox + 3*u*t*t*b.ix + t*t*t*b.x, u*u*u*a.y + 3*u*u*t*a.oy + 3*u*t*t*b.iy + t*t*t*b.y]); }
  }
  return P;
}
// A letter of the set brought into the water as it stands: its outlines at Light, Regular and
// Black (taken when it was brought in, so it never reads itself back), blended at the stem like
// any drawn master, and filled as a body. Drops, pours and cuts then work on it as on the rest.
function glyphRings(sh, s) {
  const t = Math.max(0, Math.min(1, (s - 53) / 53)), TMm = (78 - 53) / 53;
  const nums = d => d.match(/-?[\d.]+(?:e-?\d+)?/g).map(Number), lit = sh.black.split(/-?[\d.]+(?:e-?\d+)?/);
  const L = nums(sh.light), B = nums(sh.black), M = sh.regular ? nums(sh.regular) : null;
  let d = sh.black;
  if (L.length === B.length && (!M || M.length === B.length)) {
    const v = B.map((b, i) => !M ? L[i] + (b - L[i]) * t : t <= TMm ? L[i] + (M[i] - L[i]) * t / TMm : M[i] + (b - M[i]) * (t - TMm) / (1 - TMm));
    d = lit.map((x, i) => x + (i < v.length ? Math.round(v[i] * 100) / 100 : '')).join('');
  } else if (t < 0.5) d = sh.light;
  const dx = sh.dx || 0, dy = sh.dy || 0;
  return parsePath(d).map(sub => { const ring = []; for (const [p0, c1, c2, p3] of sub) for (let k = 0; k < 8; k++) { const u = k / 8, w = 1 - u;
    ring.push([w * w * w * p0[0] + 3 * w * w * u * c1[0] + 3 * w * u * u * c2[0] + u * u * u * p3[0] + dx, w * w * w * p0[1] + 3 * w * w * u * c1[1] + 3 * w * u * u * c2[1] + u * u * u * p3[1] + dy]); } return ring; });
}
function shapeBody(sh, s) {
  const g = 0.5 * (s - 78) * (sh.grow == null ? 1 : sh.grow);
  let f, pts = [];
  if (sh.type === 'glyph') {
    const R = glyphRings(sh, s); if (!R.length) return null;
    // one ring as a distance, inside by its own crossing count
    const ringSD = ring => (x, y) => { let d = Infinity, ins = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const a = ring[i], b = ring[j], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)), e = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); if (e < d) d = e;
        if ((a[1] > y) !== (b[1] > y) && x < dx * (y - a[1]) / (dy || 1e-9) + a[0]) ins = !ins; }
      return ins ? -d : d; };
    const nonzero = sh.nonzero != null ? sh.nonzero : (sh.ch != null && fillRule(sh.ch) === 'nonzero');
    if (nonzero) {
      // A letter of overlapping strokes (the figures, & @ $ ...) fills by winding, as the font does:
      // a spot is ink when the outlines wind round it at all, so where two strokes (or one stroke
      // looping over itself, as in the 8) cross, the ink is doubled, not cut out.
      f = (x, y) => { let d = Infinity, w = 0;
        for (const ring of R) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          const a = ring[i], b = ring[j], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
          const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)), e = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); if (e < d) d = e;
          if ((a[1] > y) !== (b[1] > y) && x < dx * (y - a[1]) / (dy || 1e-9) + a[0]) w += b[1] > a[1] ? 1 : -1; }
        return w !== 0 ? -d : d; };
    } else f = (x, y) => {
      let d = Infinity, ins = false;
      for (const ring of R) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const a = ring[i], b = ring[j], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)), e = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); if (e < d) d = e;
        if ((a[1] > y) !== (b[1] > y) && x < dx * (y - a[1]) / (dy || 1e-9) + a[0]) ins = !ins;
      }
      return ins ? -d : d;
    };
    // sample points just inside the edge, so the box hugs the letter and threads can find it
    for (const ring of R) for (let i = 0; i < ring.length; i += 3) { const [x, y] = ring[i], e = 0.7, v = f(x, y), gx = (f(x + e, y) - v) / e, gy = (f(x, y + e) - v) / e, l = Math.hypot(gx, gy) || 1;
      const q = [x - gx / l * 5, y - gy / l * 5]; if (f(q[0], q[1]) < 0) pts.push([q[0], q[1], 4]); }
    if (!pts.length) return null;
    // and the letter's own extreme points, so its box takes in a sharp tip (the quotes' points,
    // where no sample fits inside)
    const all = R.flat(); for (const pick of [q => q[0], q => -q[0], q => q[1], q => -q[1]]) { const e = all.reduce((m, q) => pick(q) > pick(m) ? q : m, all[0]); pts.push([e[0], e[1], 0.5]); }
    return { kind: 'shape', custom: true, glyph: true, f, pts };
  }
  if (sh.type === 'path') {
    const P = flattenShapePath(sh); if (P.length < 3) return null;
    const ring = g > 0 || g < 0 ? P : P;
    f = (x, y) => {
      let d = Infinity, ins = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const a = ring[i], b = ring[j], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)), e = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); if (e < d) d = e;
        if ((a[1] > y) !== (b[1] > y) && x < dx * (y - a[1]) / (dy || 1e-9) + a[0]) ins = !ins;
      }
      return (ins ? -d : d) - g;
    };
    { let cx = 0, cy = 0; P.forEach(q => { cx += q[0]; cy += q[1]; }); cx /= P.length; cy /= P.length;
      pts = P.map(q => { const dx = cx - q[0], dy = cy - q[1], L = Math.hypot(dx, dy) || 1, k2 = Math.min(1, 16 / L); return [q[0] + dx * k2, q[1] + dy * k2, 16 * k2 + 0.5 * (s - 78) * (sh.grow == null ? 1 : sh.grow)]; }); }
  } else {
    const ang = (sh.angle || 0) * Math.PI / 180, c = Math.cos(ang), sn = Math.sin(ang);
    const hx = Math.max(1, sh.w / 2 + g), hy = Math.max(1, sh.h / 2 + g);
    const loc = (x, y) => { const dx = x - sh.x, dy = y - sh.y; return [dx * c + dy * sn, -dx * sn + dy * c]; };
    if (sh.type === 'rect') {
      const rr = Math.min(hx, hy) * Math.max(0, Math.min(1, sh.r == null ? 0.35 : sh.r));
      f = (x, y) => { const [u, v] = loc(x, y), qx = Math.abs(u) - (hx - rr), qy = Math.abs(v) - (hy - rr); return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rr; };
    } else {
      f = (x, y) => { const [u, v] = loc(x, y), k0 = Math.hypot(u / hx, v / hy); if (k0 < 1e-9) return -Math.min(hx, hy); const k1 = Math.hypot(u / (hx * hx), v / (hy * hy)); return k0 * (k0 - 1) / k1; };
    }
    // sample points just inside the edge it has at Light, so a thread tied to them holds at every weight
    const gl = 0.5 * (53 - 78) * (sh.grow == null ? 1 : sh.grow), ix = Math.max(1, sh.w / 2 + gl - 2), iy = Math.max(1, sh.h / 2 + gl - 2);
    for (let k = 0; k < 24; k++) { const t = 2 * Math.PI * k / 24, u = ix * Math.cos(t), v = iy * Math.sin(t); pts.push([sh.x + u * c - v * sn, sh.y + u * sn + v * c, Math.max(1, g - gl + 2)]); }
  }
  return { kind: 'shape', custom: true, f, pts };
}
// cuts made by the eraser across shapes and drops: strokes of a fixed radius, taken away last
// Erasing works in time, as in a drawing program: a cut takes away only what was there before it
// (bodies with a smaller z), never what is drawn after it. Elements without a z (models from
// before 8 December) are all older than any cut, as they always were.
const zOf = e => e && e.z != null ? e.z : null;
function cutFn(m) {
  const C = (m.cuts || []).filter(c => (c.pts && c.pts.length) || (c.loops && c.loops.length)); if (!C.length) return null;
  const fs = C.map(cutDist);
  const fn = (x, y) => { let d = Infinity; for (const f of fs) { const e = f(x, y); if (e < d) d = e; } return d; };
  fn.list = C.map((c, i) => ({ z: zOf(c) == null ? Infinity : c.z, f: fs[i] })).sort((a, b) => a.z - b.z);
  return fn;
}
// the cuts to lay on before a body of z (those older than it), in order
function cutsBefore(cut, z, from) { const out = []; let i = from; while (cut && cut.list && i < cut.list.length && cut.list[i].z < z) out.push(cut.list[i++]); return { out, next: i }; }
// One cut as a distance: the eraser's stroke (round capsules of radius r along pts), or, once it
// has been settled (calmed, shaped up), the area inside its loops (odd nesting is a hole).
function cutDist(c) {
  if (c.loops && c.loops.length) {
    const L = c.loops;
    return (x, y) => {
      let d = Infinity, ins = false;
      for (const ring of L) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const a = ring[i], b = ring[j], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)), e = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); if (e < d) d = e;
        if ((a[1] > y) !== (b[1] > y) && x < dx * (y - a[1]) / (dy || 1e-9) + a[0]) ins = !ins;
      }
      return ins ? -d : d;
    };
  }
  const P = c.pts, segs = [];
  if (P.length === 1) segs.push([P[0].x, P[0].y, P[0].x, P[0].y]);
  for (let i = 1; i < P.length; i++) segs.push([P[i - 1].x, P[i - 1].y, P[i].x, P[i].y]);
  return (x, y) => { let d = Infinity; for (const g of segs) { const e = sdCone(x, y, g[0], g[1], g[2], g[3], c.r, c.r); if (e < d) d = e; } return d; };
}
// The outline of what one cut takes away, as loops of points every few units: how a stroke of
// the eraser becomes a shape that can be calmed, refined or shaped up like the rest.
function cutContours(c, cell = 3) {
  const f = cutDist(c);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  const pts = c.loops ? c.loops.flat().map(q => ({ x: q[0], y: q[1] })) : c.pts, r = c.loops ? 0 : c.r;
  for (const q of pts) { x0 = Math.min(x0, q.x - r); x1 = Math.max(x1, q.x + r); y0 = Math.min(y0, q.y - r); y1 = Math.max(y1, q.y + r); }
  x0 -= 3 * cell; y0 -= 3 * cell; x1 += 3 * cell; y1 += 3 * cell;
  const nx = Math.ceil((x1 - x0) / cell), ny = Math.ceil((y1 - y0) / cell), W = nx + 1, V = new Float64Array(W * (ny + 1));
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) V[j * W + i] = f(x0 + i * cell, y0 + j * cell);
  return fieldContours(f, V, x0, y0, cell, nx, ny).map(l => l.pts);
}
function boxBodies(bodies, k) {
  for (const b of bodies) {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y, r] of b.pts) { x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r); y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r); }
    Object.assign(b, { x0: x0 - k, x1: x1 + k, y0: y0 - k, y1: y1 + k, ink: [x0, x1, y0, y1] });
  }
}
function waterThreads(m, bodiesAt, s) {
  const black = s === 106 ? bodiesAt : waterBodies(m._orig || m, 106, { threads: false });
  const own = s === 106 ? bodiesAt : bodiesAt.filter(b => b.kind !== 'thread');
  const kB = waterK(m, 106), out = [];
  const tie = (A, B, i, j, ownA, ownB) => {
    const ra = ownA.pts[i][2], rb = ownB.pts[j][2], a = A.pts[i], b = B.pts[j];
    // a shape's sample points carry no width of their own: the thread takes the other body's
    const sa = A.kind === 'shape', sb = B.kind === 'shape';
    out.push([[a[0], a[1]], [b[0], b[1]], sa && sb ? 0.12 * s : WATER.thread * Math.min(sa ? rb : ra, sb ? ra : rb)]);
  };
  const near = (A, B, skip) => {
    let best = Infinity, bi = -1, bj = -1;
    for (let i = 0; i < A.pts.length; i++) for (let j = 0; j < B.pts.length; j++) {
      if (skip && skip(i, j)) continue;
      const g = Math.hypot(A.pts[i][0] - B.pts[j][0], A.pts[i][1] - B.pts[j][1]) - A.pts[i][2] - B.pts[j][2];
      if (g < best) { best = g; bi = i; bj = j; }
    }
    return { gap: best, i: bi, j: bj };
  };
  for (let a = 0; a < black.length; a++) for (let b = a + 1; b < black.length; b++) {
    const A = black[a], B = black[b];
    if (A.ink[1] + kB < B.ink[0] || B.ink[1] + kB < A.ink[0] || A.ink[3] + kB < B.ink[2] || B.ink[3] + kB < A.ink[2]) continue;
    const n = near(A, B);
    if (n.i < 0 || n.gap > kB / 3) continue;
    // already overlapping at every weight: no thread needed
    const L = Math.hypot(A.pts[n.i][0] - B.pts[n.j][0], A.pts[n.i][1] - B.pts[n.j][1]);
    if (L < 0.5 * (A.pts[n.i][2] + B.pts[n.j][2]) * 0.5) continue;
    // bodies that already overlap at this weight need no thread (a drop sitting on a letter)
    const oa = own[a], ob = own[b];
    if (oa && ob && (oa.pts.some(p => ob.f(p[0], p[1]) < 0.5 * p[2]) || ob.pts.some(p => oa.f(p[0], p[1]) < 0.5 * p[2]))) continue;
    tie(A, B, n.i, n.j, own[a], own[b]);
  }
  // a pour coming back onto itself
  black.forEach((A, a) => {
    if (A.kind !== 'pour' || A.pts.length < 6 || own[a].pts.closed) return;
    const cum = [0]; for (let i = 1; i < A.pts.length; i++) cum.push(cum[i - 1] + Math.hypot(A.pts[i][0] - A.pts[i - 1][0], A.pts[i][1] - A.pts[i - 1][1]));
    for (const e of [0, A.pts.length - 1]) {
      const E1 = { pts: [A.pts[e]] }, n = near(E1, A, (i, j) => Math.abs(cum[j] - cum[e]) < 3 * (A.pts[e][2] + A.pts[j][2]));
      if (n.j < 0 || n.gap > kB / 3) continue;
      const L = Math.hypot(A.pts[e][0] - A.pts[n.j][0], A.pts[e][1] - A.pts[n.j][1]);
      if (L < 0.25 * (A.pts[e][2] + A.pts[n.j][2])) continue;
      tie(A, A, e, n.j, own[a], own[a]);
    }
  });
  return out;
}
// every body as cones, each with the box beyond which it cannot touch the melt
function bodySegs(b, k) {
  const P = b.pts, out = [];
  const add = (a, c) => { const R = Math.max(a[2], c[2]) + k; out.push([a[0], a[1], c[0], c[1], a[2], c[2], Math.min(a[0], c[0]) - R, Math.max(a[0], c[0]) + R, Math.min(a[1], c[1]) - R, Math.max(a[1], c[1]) + R]); };
  if (P.length === 1) add(P[0], P[0]); else for (let i = 1; i < P.length; i++) add(P[i - 1], P[i]);
  return out;
}
function waterFieldFn(bodies, k, cut, round) {
  const segs = bodies.map(b => b.custom ? null : bodySegs(b, k));
  return (x, y) => {
    let v = 1e9, any = false, ci = 0;
    bodies.forEach((b, bi) => {
      if (cut && cut.list) { const c = cutsBefore(cut, b.z || 0, ci); ci = c.next; if (any) for (const q of c.out) v = Math.max(v, -q.f(x, y)); }
      let d = Infinity;
      if (b.custom) { if (x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1) d = b.f(x, y); }
      else for (const g of segs[bi]) if (x >= g[6] && x <= g[7] && y >= g[8] && y <= g[9]) { const e = sdCone(x, y, g[0], g[1], g[2], g[3], g[4], g[5]); if (e < d) d = e; }
      if (d === Infinity) return;
      v = any ? (b.hard ? Math.min(v, d) : unite(v, d, k, round)) : d; any = true;
    });
    if (cut && cut.list && any) for (let i = ci; i < cut.list.length; i++) v = Math.max(v, -cut.list[i].f(x, y));
    else if (cut && !cut.list && any) v = Math.max(v, -cut(x, y));
    return v;
  };
}
// the same field on a grid, cone by cone (fast): V[j * (nx + 1) + i] at (x0 + i·cell, y0 + j·cell)
function waterGrid(bodies, k, x0, y0, cell, nx, ny, cut, round) {
  const W = nx + 1, n = W * (ny + 1), V = new Float64Array(n).fill(1e9), has = new Uint8Array(n), stamp = new Int32Array(n), T = new Float64Array(n);
  const lay = q => { for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const idx = j * W + i; if (has[idx]) V[idx] = Math.max(V[idx], -q.f(x0 + i * cell, y0 + j * cell)); } };
  let ci = 0;
  bodies.forEach((b, bi) => {
    if (cut && cut.list) { const c = cutsBefore(cut, b.z || 0, ci); ci = c.next; c.out.forEach(lay); }
    const touched = [], me = bi + 1;
    if (b.custom) {
      const i0 = Math.max(0, Math.ceil((b.x0 - x0) / cell)), i1 = Math.min(nx, Math.floor((b.x1 - x0) / cell));
      const j0 = Math.max(0, Math.ceil((b.y0 - y0) / cell)), j1 = Math.min(ny, Math.floor((b.y1 - y0) / cell));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const idx = j * W + i; stamp[idx] = me; T[idx] = b.f(x0 + i * cell, y0 + j * cell); touched.push(idx); }
      for (const idx of touched) { V[idx] = has[idx] ? (b.hard ? Math.min(V[idx], T[idx]) : unite(V[idx], T[idx], k, round)) : T[idx]; has[idx] = 1; }
      return;
    }
    const S = bodySegs(b, k);
    for (const g of S) {
      const i0 = Math.max(0, Math.ceil((g[6] - x0) / cell)), i1 = Math.min(nx, Math.floor((g[7] - x0) / cell));
      const j0 = Math.max(0, Math.ceil((g[8] - y0) / cell)), j1 = Math.min(ny, Math.floor((g[9] - y0) / cell));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const idx = j * W + i, e = sdCone(x0 + i * cell, y0 + j * cell, g[0], g[1], g[2], g[3], g[4], g[5]);
        if (stamp[idx] !== me) { stamp[idx] = me; T[idx] = e; touched.push(idx); } else if (e < T[idx]) T[idx] = e;
      }
    }
    for (const idx of touched) { V[idx] = has[idx] ? (b.hard ? Math.min(V[idx], T[idx]) : unite(V[idx], T[idx], k, round)) : T[idx]; has[idx] = 1; }
  });
  if (cut && cut.list) for (let i = ci; i < cut.list.length; i++) lay(cut.list[i]);
  return V;
}
// The outline at stem s: closed loops of points, outers counter-clockwise, counters clockwise.
function waterLoops(m, s, cell = 5) {
  m = warpModel(m, s);
  const bodies = waterBodies(m, s); if (!bodies.length) return [];
  const k = waterK(m, s), cut = cutFn(m), F = waterFieldFn(bodies, k, cut, !!m.construct);
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const b of bodies) { x0 = Math.min(x0, b.ink[0]); x1 = Math.max(x1, b.ink[1]); y0 = Math.min(y0, b.ink[2]); y1 = Math.max(y1, b.ink[3]); }
  x0 -= 2 * cell + k / 4; y0 -= 2 * cell + k / 4; x1 += 2 * cell + k / 4; y1 += 2 * cell + k / 4;
  const nx = Math.ceil((x1 - x0) / cell), ny = Math.ceil((y1 - y0) / cell);
  const V = waterGrid(bodies, k, x0, y0, cell, nx, ny, cut, !!m.construct);
  return fieldContours(F, V, x0, y0, cell, nx, ny);
}
// The zero line of a field sampled on a grid (V, (nx+1)·(ny+1) values from x0, y0 every cell):
// marching squares, each point pulled onto the true edge, tiny loops dropped, nesting found.
function fieldContours(F, V, x0, y0, cell, nx, ny) {
  const W = nx + 1;
  const P = new Map(), pt = (id) => {
    if (P.has(id)) return P.get(id);
    const h = id % 2 === 0, base = id >> 1, i = base % W, j = (base / W) | 0;
    const a = V[j * W + i], b = h ? V[j * W + i + 1] : V[(j + 1) * W + i], t = a / (a - b);
    const p = h ? [x0 + (i + t) * cell, y0 + j * cell] : [x0 + i * cell, y0 + (j + t) * cell];
    P.set(id, p); return p;
  };
  const adj = new Map(), link = (e1, e2) => { (adj.get(e1) || adj.set(e1, []).get(e1)).push(e2); (adj.get(e2) || adj.set(e2, []).get(e2)).push(e1); };
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const bl = V[j * W + i] < 0, br = V[j * W + i + 1] < 0, tr = V[(j + 1) * W + i + 1] < 0, tl = V[(j + 1) * W + i] < 0;
    const B = (j * W + i) * 2, R = (j * W + i + 1) * 2 + 1, T = ((j + 1) * W + i) * 2, L = (j * W + i) * 2 + 1;
    const c = (bl ? 1 : 0) | (br ? 2 : 0) | (tr ? 4 : 0) | (tl ? 8 : 0);
    if (c === 0 || c === 15) continue;
    if (c === 5 || c === 10) {
      const mid = F(x0 + (i + 0.5) * cell, y0 + (j + 0.5) * cell) < 0;
      if ((c === 5) === mid) { link(B, R); link(T, L); } else { link(L, B); link(R, T); }
      continue;
    }
    const e = [];
    if (bl !== br) e.push(B); if (br !== tr) e.push(R); if (tr !== tl) e.push(T); if (tl !== bl) e.push(L);
    link(e[0], e[1]);
  }
  const seen = new Set(), loops = [];
  for (const start of adj.keys()) {
    if (seen.has(start)) continue;
    const loop = []; let prev = -1, cur = start;
    while (cur != null && !seen.has(cur)) {
      seen.add(cur); loop.push(pt(cur));
      const nb = adj.get(cur); const next = nb[0] !== prev ? nb[0] : nb[1];
      prev = cur; cur = next;
    }
    if (loop.length > 3) loops.push(loop);
  }
  // pull every point onto the true edge
  const g = (x, y, v) => { const e = 0.5; return [(F(x + e, y) - v) / e, (F(x, y + e) - v) / e]; };
  const out = [];
  for (let loop of loops) {
    loop = loop.map(([x, y]) => {
      for (let it = 0; it < 2; it++) { const v = F(x, y), [gx, gy] = g(x, y, v), l2 = gx * gx + gy * gy; if (l2 < 1e-9) break; const st = Math.max(-cell, Math.min(cell, v / l2)); x -= st * gx; y -= st * gy; }
      return [x, y];
    });
    // a pinhole (under about 12 × 12 units, as at the foot of the 2 at Regular) is a flaw of construction,
    // not a counter: it is dropped, so it cannot make the weights disagree
    const a = loopArea(loop); if (Math.abs(a) < 150) continue;
    out.push(loop);
  }
  // nesting: a loop inside an odd number of others is a counter
  return out.map((loop, i) => {
    const p = loop[0]; let depth = 0;
    out.forEach((o, j) => { if (j !== i && inPoly(p, o)) depth++; });
    const ccw = loopArea(loop) > 0, want = depth % 2 === 0;
    return { pts: ccw === want ? loop : loop.slice().reverse(), depth, area: Math.abs(loopArea(loop)), c: centroid(loop) };
  });
}
function loopArea(p) { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[i], r = p[(i + 1) % p.length]; a += q[0] * r[1] - r[0] * q[1]; } return a / 2; }
function centroid(p) { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; }
function inPoly(pt, poly) {
  let ins = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > pt[1]) !== (b[1] > pt[1]) && pt[0] < (b[0] - a[0]) * (pt[1] - a[1]) / (b[1] - a[1]) + a[0]) ins = !ins;
  }
  return ins;
}
function resampleLoop(p, n, startIdx = 0) {
  const q = p.slice(startIdx).concat(p.slice(0, startIdx)); q.push(q[0]);
  const cum = [0]; for (let i = 1; i < q.length; i++) cum.push(cum[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const L = cum[cum.length - 1], out = []; let j = 1;
  for (let k = 0; k < n; k++) {
    const t = L * k / n; while (cum[j] < t && j < q.length - 1) j++;
    const u = (t - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1);
    out.push([q[j - 1][0] + (q[j][0] - q[j - 1][0]) * u, q[j - 1][1] + (q[j][1] - q[j - 1][1]) * u]);
  }
  return { pts: out, len: L };
}
// The outline at stem s as a path, straight from the field (the live view in the Create room).
function waterPath(m, s, cell) {
  const f = v => Math.round(v * 10) / 10;
  return waterLoops(m, s, cell).map(l => 'M' + l.pts.map(p => `${f(p[0])} ${f(p[1])}`).join('L') + 'Z').join('');
}
// Pair each point of a Black loop with a point of the Light loop: the cheapest walk round
// both (dynamic time warping), so the pairs never cross and every feature finds its partner.
function pairLoops(B, Lp) {
  const N = B.length, M = Lp.length, INF = 1e18;
  const D = new Float64Array(N * M).fill(INF), from = new Int8Array(N * M);
  const dist = (i, j) => Math.hypot(B[i][0] - Lp[j][0], B[i][1] - Lp[j][1]);
  D[0] = dist(0, 0);
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
    if (!i && !j) continue;
    let best = INF, w = 0;
    if (i && D[(i - 1) * M + j] < best) { best = D[(i - 1) * M + j]; w = 1; }
    if (j && D[i * M + j - 1] < best) { best = D[i * M + j - 1]; w = 2; }
    if (i && j && D[(i - 1) * M + j - 1] <= best) { best = D[(i - 1) * M + j - 1]; w = 3; }
    D[i * M + j] = best + dist(i, j); from[i * M + j] = w;
  }
  const sum = new Float64Array(N), cnt = new Float64Array(N);
  let i = N - 1, j = M - 1;
  while (true) { sum[i] += j; cnt[i]++; if (!i && !j) break; const w = from[i * M + j]; if (w === 1) i--; else if (w === 2) j--; else { i--; j--; } }
  return Array.from(sum, (v, k) => v / cnt[k]);
}
// Interpret a creation: both masters, same points. Returns { ok, black, light, points, loops, why }.
// Does a letter, on its own, change shape between its weights (a piece that joins at one weight
// and not the other, a counter that closes)? Then no water can carry it as one shape. Returns a
// plain sentence, or null.
function glyphOwnTopology(g) {
  const m = { drops: [], pours: [], shapes: [g], cuts: [], tension: 0.5, construct: true };
  const at = w => waterLoops(m, w, 4), sig = ls => ls.map(l => l.depth % 2 ? 'c' : 'p').sort().join('');
  const L = at(53), R = at(78), B = at(106); if (sig(L) === sig(B) && sig(R) === sig(B)) return null;
  const n = (ls, c) => ls.filter(l => (l.depth % 2 ? 'c' : 'p') === c).length, ch = g.ch || 'This letter';
  const parts = n(L, 'p') !== n(B, 'p') ? ` it is in ${n(L, 'p')} piece${n(L, 'p') > 1 ? 's' : ''} at Light and ${n(B, 'p')} at Black` : '';
  const holes = n(L, 'c') !== n(B, 'c') ? `${parts ? ',' : ''} it has ${n(L, 'c')} counter${n(L, 'c') === 1 ? '' : 's'} at Light and ${n(B, 'c')} at Black` : '';
  const reg = !parts && !holes ? ' its shape at Regular is not the shape of Light and Black' : '';
  return `The ${ch} itself changes between its weights:${parts}${holes}${reg}. Water needs one shape at every weight, so mend that in the letter's drawing first (Points), then bring it in again.`;
}
function waterInterpret(m, opts = {}) {
  const cell = opts.cell || 3;
  const at = { 106: waterLoops(m, 106, cell), 53: waterLoops(m, 53, cell), 78: waterLoops(m, 78, cell) };
  const sig = ls => ls.map(l => l.depth).sort().join(',');
  if (!at[106].length) return { ok: false, why: 'There is no water yet.' };
  if (at[106].length !== at[53].length || sig(at[106]) !== sig(at[53]) || sig(at[78]) !== sig(at[106])) {
    const holes = w => at[w].filter(l => l.depth % 2).length, parts = w => at[w].filter(l => !(l.depth % 2)).length;
    let why = 'The water changes shape between Light and Black.';
    if (holes(53) > holes(106)) why = `A counter closes up at Black (${holes(53)} at Light, ${holes(106)} at Black). Move the drops around it a little apart, or lower the surface tension.`;
    else if (parts(53) !== parts(106)) why = `The water breaks into ${parts(53)} pieces at Light and ${parts(106)} at Black. Bring the pieces closer, or join them with a pour.`;
    // a letter brought in that already changes between its weights on its own: say so, it is
    // the letter's drawing to mend, not the water
    const g = (m.shapes || []).find(x => x.type === 'glyph');
    if (g && glyphOwnTopology(g)) why = glyphOwnTopology(g);
    return { ok: false, why, at: { light: at[53].length, black: at[106].length } };
  }
  // a letter of the set brought into the water keeps what the water did not touch
  const gl = (m.shapes || []).filter(x => x.type === 'glyph');
  // (a letter of overlapping strokes has outline running inside its own ink, which no water edge
  // follows: it comes back as one merged outline, redrawn as a pair, instead of spliced)
  const overlapping = gl.length === 1 && (gl[0].nonzero != null ? gl[0].nonzero : gl[0].ch != null && fillRule(gl[0].ch) === 'nonzero');
  let r = gl.length === 1 && opts.splice !== false && !overlapping ? waterSplice(gl[0], at[106], at[53], opts) : null;
  if (!r) r = pairFit(at[106], at[53], opts);
  if (!r.ok) return r;
  // how far the curves stray from the water, at each weight (the field is a distance)
  const dev = {};
  for (const [w, d] of [[106, r.black], [53, r.light]]) {
    const F = waterFieldFn(waterBodies(m, w), waterK(m, w), cutFn(warpModel(m, w)), !!m.construct); let worst = 0;
    for (const sub of parsePath(d)) for (const sg of sub) for (let i = 1; i < 8; i++) { const q = bezAt(sg.slice(0, 4), i / 8); worst = Math.max(worst, Math.abs(F(q[0], q[1]))); }
    dev[w] = Math.round(worst * 10) / 10;
  }
  r.dev = Math.max(dev[53], dev[106]);
  return r;
}
// A letter of the set taken back out of the water: every stretch of its outline the water left
// alone is kept exactly as it was (same points, same handles); only where the water changed it
// (a drop on a tail, a cut, a pour) are new curves fitted, on the same plan at Black and Light.
// Loops the letter did not have before (a new blob, a new counter) are fitted as a pair. Returns
// null when the water changed the letter too much to say which part is which.
function waterSplice(sh, atB, atL, opts = {}) {
  const O = { 106: parsePath(sh.black), 53: parsePath(sh.light) }, at = { 106: atB, 53: atL }, tol = opts.tol || 1;
  if (O[106].length !== O[53].length || O[106].some((x, i) => x.length !== O[53][i].length)) return null;
  const near = (loops, p, only) => { let best = { d: Infinity, li: -1, i: 0 };
    loops.forEach((l, li) => { if (only != null && li !== only) return; const P = l.pts, n = P.length;
      for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)), d = Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy); if (d < best.d) best = { d, li, i: i + t }; } });
    return best; };
  const area = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  const used = { 106: new Set(), 53: new Set() }, outB = [], outL = [];
  for (let ci = 0; ci < O[106].length; ci++) {
    const n = O[106][ci].length, kept = new Array(n).fill(true), li = {};
    for (const w of [106, 53]) {
      const sub = O[w][ci], votes = new Map();
      sub.forEach((sg, k) => { const ok = [0, 0.25, 0.5, 0.75, 1].every(t => { const q = bezAt(sg.slice(0, 4), t), r = near(at[w], q); if (r.li >= 0) votes.set(r.li, (votes.get(r.li) || 0) + 1); return r.d < (t === 0 || t === 1 ? 1.6 : 1.2); }); if (!ok) kept[k] = false; });
      li[w] = [...votes.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? -1;
    }
    if (li[106] < 0 || li[53] < 0 || !kept.some(Boolean)) return null;
    used[106].add(li[106]); used[53].add(li[53]);
    // the runs of changed segments, as [first, last] (they may wrap round the contour)
    const runs = []; if (kept.some(k => !k)) { const s0 = kept.indexOf(true); for (let j = 1; j <= n; j++) { const k = (s0 + j) % n; if (!kept[k]) { if (runs.length && runs[runs.length - 1].open) runs[runs.length - 1].last = k; else runs.push({ first: k, last: k, open: true }); } else if (runs.length) runs[runs.length - 1].open = false; } }
    const newSegs = { 106: new Map(), 53: new Map() };
    for (const run of runs) {
      const ends = w => [O[w][ci][run.first][0], O[w][ci][run.last][3]];
      const pull = w => {
        const L = at[w][li[w]].pts, m = L.length, [a, b] = ends(w), ra = near(at[w], a, li[w]), rb = near(at[w], b, li[w]);
        const flat = O[w][ci].flatMap(sg => [0, 0.5].map(t => bezAt(sg.slice(0, 4), t))), fwd = Math.sign(area(flat)) === Math.sign(area(L));
        const R = [a]; let i = fwd ? Math.ceil(ra.i) : Math.floor(ra.i), stop = fwd ? Math.floor(rb.i) : Math.ceil(rb.i), guard = 0;
        const step = fwd ? 1 : -1, len = fwd ? ((stop - i) % m + m) % m : ((i - stop) % m + m) % m;
        for (let k = 0; k <= len && guard++ < m; k++) R.push(L[((i + step * k) % m + m) % m]);
        R.push(b); return R.filter((q, k) => k === 0 || Math.hypot(q[0] - R[k - 1][0], q[1] - R[k - 1][1]) > 0.3);
      };
      const RB = pull(106), RL = pull(53); if (RB.length < 2 || RL.length < 2) return null;
      const tanOf = (R, k, dir) => { const q = R[Math.max(0, Math.min(R.length - 1, k + 3 * dir))], p = R[k]; return unitV([q[0] - p[0], q[1] - p[1]]); };
      // one plan for both weights: start from Black's, then split any piece that misses the water
      // by more than a unit at either weight, until both follow it
      const pieces = fitRun(RB, tanOf(RB, 0, 1), tanOf(RB, RB.length - 1, -1), opts.spliceTol || 1.0, 0);
      const cum = R => { const c = [0]; for (let k = 1; k < R.length; k++) c.push(c[k - 1] + Math.hypot(R[k][0] - R[k - 1][0], R[k][1] - R[k - 1][1])); return c; };
      // points of the two weights are paired by a measure that is half length, half turning, so
      // the top of a circle at Black meets the top of the circle at Light, whatever its share of length
      const meas = R => { const c = cum(R), L = c[c.length - 1] || 1, t = [0];
        for (let k = 1; k < R.length; k++) { let a = 0; if (k > 1) { const u = Math.atan2(R[k][1] - R[k - 1][1], R[k][0] - R[k - 1][0]) - Math.atan2(R[k - 1][1] - R[k - 2][1], R[k - 1][0] - R[k - 2][0]); a = Math.abs(Math.atan2(Math.sin(u), Math.cos(u))); } t.push(t[k - 1] + a); }
        const T = t[t.length - 1] || 1; return c.map((v, k) => 0.5 * v / L + 0.5 * t[k] / T); };
      const cB = meas(RB), cL = meas(RL), LB = 1, LL = 1;
      const tcAt = (R, k) => unitV([R[Math.max(0, k - 1)][0] - R[Math.min(R.length - 1, k + 1)][0], R[Math.max(0, k - 1)][1] - R[Math.min(R.length - 1, k + 1)][1]]);
      const idxAt = (c, L, f) => { if (f <= 0) return 0; if (f >= 1) return c.length - 1; let k = 1; while (k < c.length - 1 && c[k] < f * L) k++; return k; };
      // a point at every extreme of the new stretch (Aqua's rule: points on extrema), handles level
      // or upright there, at both weights
      const extIn = R => { const out = []; for (let k = 6; k < R.length - 6; k++) { const a = R[k - 5], o = R[k], c = R[k + 5];
          if ((o[1] - a[1]) * (c[1] - o[1]) < 0 && Math.abs(o[1] - a[1]) > 1 && Math.abs(c[1] - o[1]) > 1) { let m = k; for (let d = -3; d <= 3; d++) { const q = R[k + d]; if (c[1] > o[1] ? q[1] < R[m][1] : q[1] > R[m][1]) m = k + d; } out.push({ k: m, ax: 'h' }); }
          else if ((o[0] - a[0]) * (c[0] - o[0]) < 0 && Math.abs(o[0] - a[0]) > 1 && Math.abs(c[0] - o[0]) > 1) { let m = k; for (let d = -3; d <= 3; d++) { const q = R[k + d]; if (c[0] > o[0] ? q[0] < R[m][0] : q[0] > R[m][0]) m = k + d; } out.push({ k: m, ax: 'v' }); } }
        return out.filter((e, i, A) => i === 0 || e.k - A[i - 1].k > 6); };
      const exB = extIn(RB);

      let F = [0, ...pieces.map(pc => cB[pc.to])]; F[F.length - 1] = 1;
      const AX = new Map(); for (const e of exB) { const f = cB[e.k]; F.push(f); AX.set(f, e.ax); }
      const LD = new Map();
      F.sort((a, b) => a - b); F = F.filter((f, k) => k === 0 || f - F[k - 1] > 0.004 || AX.has(f) && (F[k - 1] = f, false));
      // where an extreme falls at Light: the true extreme of Light near the matching place
      const exAt = (R, c, f, ax) => { let k = idxAt(c, 1, f), best = k; for (let d = -6; d <= 6; d++) { const q = R[Math.max(1, Math.min(R.length - 2, k + d))]; if (!q) continue; const bq = R[best];
          const a = R[Math.max(0, k - 8)], b = R[Math.min(R.length - 1, k + 8)];
          if (ax === 'h') { const up = (a[1] + b[1]) / 2 < R[k][1]; if (up ? q[1] > bq[1] : q[1] < bq[1]) best = Math.max(1, Math.min(R.length - 2, k + d)); }
          else { const rt = (a[0] + b[0]) / 2 < R[k][0]; if (rt ? q[0] > bq[0] : q[0] < bq[0]) best = Math.max(1, Math.min(R.length - 2, k + d)); } } return best; };
      const axT = (R, i, ax, dir) => { const q = R[Math.min(R.length - 1, Math.max(0, i + 3 * dir))], o = R[i]; return ax === 'h' ? [Math.sign(q[0] - o[0]) || dir, 0] : [0, Math.sign(q[1] - o[1]) || dir]; };
      const fitAll = (R, c, L) => { const ix = F.map(f => AX.has(f) ? exAt(R, c, f, AX.get(f)) : idxAt(c, L, f)); for (let k = 1; k < ix.length; k++) if (ix[k] <= ix[k - 1]) ix[k] = Math.min(R.length - 1, ix[k - 1] + 1);
        return F.slice(0, -1).map((_, j) => { const i0 = ix[j], i1 = Math.max(ix[j + 1], i0 + 1), sub = R.slice(i0, i1 + 1);
          const a0 = AX.get(F[j]), a1 = AX.get(F[j + 1]);
          const ld = (f, i, dir) => { const d = LD.get(f); if (!d) return null; const q = R[Math.min(R.length - 1, Math.max(0, i + 3 * dir))], o = R[i]; return (q[0] - o[0]) * d[0] + (q[1] - o[1]) * d[1] >= 0 ? d : [-d[0], -d[1]]; };
          const t1 = j === 0 ? tanOf(R, 0, 1) : a0 ? axT(R, i0, a0, 1) : ld(F[j], i0, 1) || (() => { const t = tcAt(R, i0); return [-t[0], -t[1]]; })();
          const t2 = j === F.length - 2 ? tanOf(R, R.length - 1, -1) : a1 ? axT(R, i1, a1, -1) : ld(F[j + 1], i1, -1) || tcAt(R, i1);
          const f = sub.length >= 2 ? fitBest(sub, t1, t2, 4) : { b: [R[i0], R[i0], R[i0], R[i0]], err: 0, at: 0 }; return { b: f.b, err: f.err, at: (c[i0 + (f.at || 0)] || 0) / L }; }); };
      let fB, fL;
      for (let it = 0; it < 14; it++) {
        fB = fitAll(RB, cB, LB); fL = fitAll(RL, cL, LL);
        let worst = -1, wf = 0, we = 1.5;
        fB.forEach((p, j) => { const e = Math.max(p.err, fL[j].err); if (e > we && F[j + 1] - F[j] > 0.02) { we = e; worst = j; wf = p.err >= fL[j].err ? p.at : fL[j].at; } });
        if (worst < 0) break;
        if (!(wf > F[worst] + 0.005 && wf < F[worst + 1] - 0.005)) wf = (F[worst] + F[worst + 1]) / 2;
        F.splice(worst + 1, 0, wf);
      }
      const segsL = fL.map(p => p.b), segsB = fB.map(p => p.b);
      newSegs[106].set(run.first, { last: run.last, segs: segsB }); newSegs[53].set(run.first, { last: run.last, segs: segsL });
      continue;
      newSegs[106].set(run.first, { last: run.last, segs: pieces.map(pc => pc.b) }); newSegs[53].set(run.first, { last: run.last, segs: segsL });
    }
    for (const [w, out] of [[106, outB], [53, outL]]) {
      const sub = O[w][ci], res = []; let k = 0, skip = new Set();
      for (const [f, r] of newSegs[w]) { let j = f; for (;;) { skip.add(j); if (j === r.last) break; j = (j + 1) % n; } }
      // walk from a kept segment so a run that wraps round stays in one piece
      const s0 = kept.indexOf(true);
      for (let j = 0; j < n; j++) { k = (s0 + j) % n; if (newSegs[w].has(k)) newSegs[w].get(k).segs.forEach(b => res.push([b[0], b[1], b[2], b[3], 'C'])); if (!skip.has(k)) res.push(sub[k].map(x => Array.isArray(x) ? x.slice() : x)); }
      out.push(res);
    }
  }
  // loops the letter did not have: fitted as a pair
  const restB = atB.filter((_, i) => !used[106].has(i)), restL = atL.filter((_, i) => !used[53].has(i));
  if (restB.length !== restL.length) return null;
  let extraB = [], extraL = [];
  if (restB.length) { const r = pairFit(restB, restL, opts); if (!r.ok) return null; extraB = parsePath(r.black); extraL = parsePath(r.light); }
  // every contour joined end to end exactly (a fitted piece can start a hair off its neighbour)
  for (const sub of outB.concat(outL)) sub.forEach((sg, i) => { const prev = sub[(i + sub.length - 1) % sub.length], d = [prev[3][0] - sg[0][0], prev[3][1] - sg[0][1]]; if (d[0] || d[1]) { sg[0] = prev[3].slice(); if (sg[4] === 'C') sg[1] = [sg[1][0] + d[0], sg[1][1] + d[1]]; } });
  const allB = outB.concat(extraB), allL = outL.concat(extraL);
  // every contour turned by its nesting (outer anticlockwise, counters clockwise), the same at both weights
  const flatB = allB.map(sub => sub.flatMap(sg => [0, 0.5].map(t => bezAt(sg.slice(0, 4), t))));
  const rev = sub => sub.slice().reverse().map(sg => [sg[3], sg[2], sg[1], sg[0], sg[4]]);
  allB.forEach((sub, i) => { const depth = flatB.filter((f, j) => j !== i && inPoly(flatB[i][0], f)).length, ccw = area(flatB[i]) > 0;
    if (ccw !== (depth % 2 === 0)) { allB[i] = rev(sub); allL[i] = rev(allL[i]); } });
  const black = serializePath(allB), light = serializePath(allL), chk = sameSkeleton(black, light);
  if (!chk.ok) return null;
  return { ok: true, black, light, neat: opts.neat == null ? 0.4 : opts.neat, dev: 0, spliced: true, points: allB.reduce((k, x) => k + x.length, 0), loops: allB.length, counters: 0 };
}
// Two sets of outline loops (Black and Light, same count and nesting, as from waterLoops) into
// a pair of masters with the same points: loops paired by depth and centre, points paired by
// time warping anchored on the extremes, then waterFit.
function pairFit(atB, atL, opts = {}) {
  const at = { 106: atB, 53: atL };
  // pair the loops: same depth, nearest centre
  const used = new Set(), pairs = [];
  for (const b of at[106].slice().sort((p, q) => q.area - p.area)) {
    let best = null, bd = Infinity;
    at[53].forEach((l, i) => { if (used.has(i) || l.depth !== b.depth) return; const d = Math.hypot(l.c[0] - b.c[0], l.c[1] - b.c[1]); if (d < bd) { bd = d; best = i; } });
    used.add(best); pairs.push([b, at[53][best]]);
  }
  const f = v => Math.round(v * 10) / 10, toD = ls => ls.map(p => 'M' + p.map(q => `${f(q[0])} ${f(q[1])}`).join('L') + 'Z').join('');
  const bl = [], ll = [];
  for (const [b, l] of pairs) {
    // start both at the Black loop's top point, and the Light point nearest it
    let top = 0; b.pts.forEach((p, i) => { if (p[1] > b.pts[top][1] + 1e-9 || (Math.abs(p[1] - b.pts[top][1]) < 1e-9 && p[0] < b.pts[top][0])) top = i; });
    const rb = resampleLoop(b.pts, 1, 0).len, N = Math.max(48, Math.min(360, Math.round(rb / 5)));
    const B = resampleLoop(b.pts, N, top).pts;
    let ls = 0, ld = Infinity; l.pts.forEach((p, i) => { const d = Math.hypot(p[0] - B[0][0], p[1] - B[0][1]); if (d < ld) { ld = d; ls = i; } });
    const M3 = N * 3, Ld = resampleLoop(l.pts, M3, ls).pts;
    let idx = pairLoops(B, Ld);
    // smooth the walk itself (never the points: they stay on the Light edge)
    for (let it = 0; it < 4; it++) idx = idx.map((t, i) => i === 0 || i === N - 1 ? t : (idx[i - 1] + 2 * t + idx[i + 1]) / 4);
    // an extreme at Black pairs with the same extreme at Light, so both weights carry their
    // points on the outermost edges
    const anchors = [[0, 0]];
    for (const ax of [0, 1]) for (let i = 2; i < N - 2; i++) {
      const v = B[i][ax], hi = B[i - 1][ax] < v && B[i + 1][ax] <= v && B[i - 2][ax] < v && B[i + 2][ax] < v, lo = B[i - 1][ax] > v && B[i + 1][ax] >= v && B[i - 2][ax] > v && B[i + 2][ax] > v;
      if (!hi && !lo) continue;
      const c = Math.round(idx[i]), win = 12; let bj = -1, bv = hi ? -Infinity : Infinity;
      for (let j = c - win; j <= c + win; j++) { if (j < 1 || j >= M3 - 1) continue; const w = Ld[j][ax]; if (hi ? w > bv : w < bv) { bv = w; bj = j; } }
      if (bj > 0 && bj !== c - win && bj !== c + win) anchors.push([i, bj]);
    }
    anchors.push([N, M3]); anchors.sort((a, b) => a[0] - b[0]);
    const dl = anchors.map(([i, j]) => j - (i < N ? idx[i] : M3));
    for (let a = 0; a < anchors.length - 1; a++) {
      const [i0] = anchors[a], [i1] = anchors[a + 1];
      for (let i = i0; i < Math.min(i1, N); i++) { const u = (i - i0) / ((i1 - i0) || 1); idx[i] += dl[a] + (dl[a + 1] - dl[a]) * u; }
    }
    for (let i = 1; i < N; i++) if (idx[i] < idx[i - 1] + 0.05) idx[i] = idx[i - 1] + 0.05;
    const Ls = idx.map(t => { const a = Math.floor(t), u = t - a, p = Ld[a % M3], q = Ld[(a + 1) % M3]; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; });
    bl.push(B); ll.push(Ls);
  }
  const neat = opts.neat == null ? 0.4 : Math.max(0, Math.min(1, opts.neat));
  const fits = bl.map((B, k) => waterFit(B, ll[k], opts.tol ? { neat, tol: opts.tol } : neat));
  const black = serializePath(fits.map(f => f.b)), light = serializePath(fits.map(f => f.l));
  const chk = sameSkeleton(black, light);
  if (!chk.ok) return { ok: false, why: 'The two weights did not come out with the same points: ' + chk.why };
  return { ok: true, black, light, neat, dev: 0, points: parsePath(black).reduce((k, s) => k + s.length, 0), loops: pairs.length, counters: pairs.filter(p => p[0].depth % 2).length };
}
// Where the points go on a loop, and the curves between them. Points sit on every extreme
// (left, right, top, bottom: found on Black, paired with Light's) with their handles exactly
// level or upright, and on true corners; points that crowd together are merged, keeping the
// extreme. Each run between two points is one cubic, split again only where it strays from
// the water at either weight. neat (0 to 1) trades faithfulness for fewer, calmer points:
// what counts as a corner, how close two points may sit, and how far a curve may stray.
function waterFit(B, L, neat, lines) {
  const n = B.length, cum = [0];
  for (let i = 1; i <= n; i++) cum.push(cum[i - 1] + Math.hypot(B[i % n][0] - B[i - 1][0], B[i % n][1] - B[i - 1][1]));
  const o = typeof neat === 'object' ? neat : { neat }; neat = o.neat == null ? 0.4 : o.neat;
  const step = cum[n] / n, tol = o.tol || 1.2 + 4 * neat, cornerDeg = 70 + 40 * neat, gap = Math.max(2, Math.round((6 + 34 * neat) / step));
  const sm = B.map((p, i) => { let x = 0, y = 0; for (let d = -2; d <= 2; d++) { const q = B[(i + d + n) % n]; x += q[0]; y += q[1]; } return [x / 5, y / 5]; });
  const role = new Map();   // index → 'x' | 'y' (an extreme) | 'c' (a corner)
  for (const ax of [0, 1]) for (let i = 0; i < n; i++) {
    const v = sm[i][ax]; let hi = true, lo = true;
    for (let d = 1; d <= 6; d++) { const a = sm[(i - d + n) % n][ax], b = sm[(i + d) % n][ax]; if (!(a < v && b <= v) && !(d > 1 && a <= v && b <= v)) hi = false; if (!(a > v && b >= v) && !(d > 1 && a >= v && b >= v)) lo = false; }
    if (hi || lo) role.set(i, ax ? 'y' : 'x');
  }
  const turn = i => { const a = dirAt(B, i, 10, -1), b = dirAt(B, i, 10, 1); return -(a[0] * b[0] + a[1] * b[1]); };
  for (let i = 0; i < n; i++) if (!role.has(i) && isCorner(B, i, cornerDeg, 10)) role.set(i, 'c');
  // where a straight stretch (over 40 units) begins and ends, a point: the line stays a line
  if (lines) { const ok = i => { const a = B[(i - 3 + n) % n], b = B[i], c = B[(i + 3) % n]; return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / (Math.hypot(c[0] - a[0], c[1] - a[1]) || 1) < 0.25; };
    const flag = B.map((_, i) => ok(i)), need = Math.max(4, Math.round(40 / step));
    for (let i = 0; i < n; i++) if (flag[i] && !flag[(i - 1 + n) % n]) { let j = i, c = 0; while (flag[j % n] && c < n) { j++; c++; } if (c >= need) { for (const e of [(i - 2 + n) % n, (j + 1) % n]) if (!role.has(e)) role.set(e, 'c'); } } }
  // merge crowds: within `gap` samples keep one point, an extreme before a corner
  let idx = [...role.keys()].sort((a, b) => a - b);
  const rank = i => role.get(i) === 'c' ? 1 + turn(i) : 3;
  const keep = [];
  for (const i of idx) {
    const last = keep[keep.length - 1];
    if (last != null && i - last < gap) { if (rank(i) > rank(last)) keep[keep.length - 1] = i; }
    else keep.push(i);
  }
  if (keep.length > 1 && keep[0] + n - keep[keep.length - 1] < gap) { const a = keep[0], b = keep.pop(); if (rank(b) > rank(a)) keep[0] = b; }
  // the same crowding judged on Light, where the stroke is thin and Black's features sit close
  const cL = [0]; for (let i = 1; i <= n; i++) cL.push(cL[i - 1] + Math.hypot(L[i % n][0] - L[i - 1][0], L[i % n][1] - L[i - 1][1]));
  const minL = 0.55 * (6 + 34 * neat), arcL = (a, b) => b >= a ? cL[b] - cL[a] : cL[n] - cL[a] + cL[b];
  {
    for (let pass = 0; pass < 2 && keep.length > 2; pass++) for (let k = 0; k < keep.length && keep.length > 2; k++) {
      const a = keep[k], b = keep[(k + 1) % keep.length];
      if (arcL(a, b) < minL) { if (rank(b) > rank(a)) keep.splice(k, 1); else keep.splice((k + 1) % keep.length, 1); k--; }
    } }
  if (!keep.length) keep.push(0);
  if (keep.length === 1) keep.push((keep[0] + (n >> 1)) % n);
  keep.sort((a, b) => a - b);
  // the tangent at a point, on one weight's samples
  const tan = (P, i, side) => {
    const r = role.get(i), d = dirAt(P, i, 8, 0);
    // level or upright only where this weight really turns there (within about 25°): at Light a
    // Black extreme can land on a slope, and forcing it would kink the curve
    if (r === 'x' && Math.abs(d[0]) < 0.42) return [0, Math.sign(d[1]) || 1];
    if (r === 'y' && Math.abs(d[1]) < 0.42) return [Math.sign(d[0]) || 1, 0];
    if (r === 'c') return dirAt(P, i, 8, side);
    return d;
  };
  const runOf = (P, a, b) => { const len = ((b - a) + n) % n || n, r = []; for (let i = 0; i <= len; i++) r.push(P[(a + i) % n]); return r; };
  const fitOn = (P, a, b) => { const t1 = tan(P, a, 1), t2 = tan(P, b, -1); return fitBest(runOf(P, a, b), t1, [-t2[0], -t2[1]], 4); };
  const segB = [], segL = [];
  // a run that is straight at both weights stays a straight line (handles on the line)
  const straight = (P, a, b) => { const r = runOf(P, a, b), p = r[0], q = r[r.length - 1], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy); if (l < 12) return false; return r.every(m => Math.abs((m[0] - p[0]) * dy - (m[1] - p[1]) * dx) / l < 0.6); };
  const line = (P, a, b) => { const p = P[a], q = P[b % n]; return [p, [p[0] + (q[0] - p[0]) / 3, p[1] + (q[1] - p[1]) / 3], [p[0] + 2 * (q[0] - p[0]) / 3, p[1] + 2 * (q[1] - p[1]) / 3], q, 'C']; };
  const go = (a, b, depth) => {
    if (lines && straight(B, a, b) && straight(L, a, b)) { segB.push(line(B, a, b)); segL.push(line(L, a, b)); return; }
    const len = ((b - a) + n) % n || n, fb = fitOn(B, a, b), fl = fitOn(L, a, b);
    if ((fb.err <= tol && fl.err <= tol * 1.4) || len < 2 * gap || arcL(a, b % n) < 2 * minL || depth > 8) {
      segB.push([fb.b[0], fb.b[1], fb.b[2], fb.b[3], 'C']); segL.push([fl.b[0], fl.b[1], fl.b[2], fl.b[3], 'C']); return;
    }
    let worst = fb.err / tol >= fl.err / (tol * 1.4) ? fb.at : fl.at;
    // keep the new point clear of both ends at Light too
    let lo = gap, hi = len - gap; while (lo < hi && arcL(a, (a + lo) % n) < minL) lo++; while (hi > lo && arcL((a + hi) % n, b % n) < minL) hi--;
    const m = (a + Math.max(lo, Math.min(hi, worst))) % n;
    go(a, m, depth + 1); go(m, b, depth + 1);
  };
  for (let k = 0; k < keep.length; k++) go(keep[k], keep[(k + 1) % keep.length], 0);
  return { b: segB, l: segL };
}
// Tidy any glyph: both weights flattened to the same samples (by Black's arc length, carried
// index for index onto Light), then redrawn by waterFit: a point on every extreme with level
// or upright handles, true corners kept, crowded points merged, one curve per run.
// Returns { black, regular, points, dev, neat } or null when the weights do not match.
function tidyPair(ch, neat, s0) {
  const b = outline(ch, 106), l = outline(ch, 53); if (!b || !l || !sameSkeleton(b, l).ok) return null;
  const B = parsePath(b), L = parsePath(l), fb = [], fl = []; let dev = 0;
  for (let i = 0; i < B.length; i++) {
    const pb = flattenSub(B[i], 8), pl = flattenSub(L[i], 8), n = pb.length;
    if (n < 8) { fb.push(B[i]); fl.push(L[i]); continue; }
    const cum = [0]; for (let k = 1; k <= n; k++) cum.push(cum[k - 1] + Math.hypot(pb[k % n][0] - pb[k - 1][0], pb[k % n][1] - pb[k - 1][1]));
    const len = cum[n], N = Math.max(40, Math.min(420, Math.round(len / 4))), Bu = [], Lu = [];
    let j = 0;
    for (let k = 0; k < N; k++) {
      const t = len * k / N; while (cum[j + 1] < t) j++;
      const u = (t - cum[j]) / ((cum[j + 1] - cum[j]) || 1), a = j % n, c = (j + 1) % n;
      Bu.push([pb[a][0] + (pb[c][0] - pb[a][0]) * u, pb[a][1] + (pb[c][1] - pb[a][1]) * u]);
      Lu.push([pl[a][0] + (pl[c][0] - pl[a][0]) * u, pl[a][1] + (pl[c][1] - pl[a][1]) * u]);
    }
    const f = waterFit(Bu, Lu, neat, true); fb.push(f.b); fl.push(f.l);
    // how far the new curves stray from the old outline
    for (const [segs, P] of [[f.b, Bu], [f.l, Lu]]) for (const sg of segs) for (let q = 1; q < 6; q++) {
      const p = bezAt(sg.slice(0, 4), q / 6); let best = Infinity;
      for (let k = 1; k <= P.length; k++) { const a = P[k - 1], c = P[k % P.length], dx = c[0] - a[0], dy = c[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2)); best = Math.min(best, Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy)); }
      dev = Math.max(dev, best);
    }
  }
  const black = serializePath(fb), regular = serializePath(fl);
  if (!sameSkeleton(black, regular).ok) return null;
  return { black, regular, neat, dev: Math.round(dev * 10) / 10, points: parsePath(black).reduce((k, x) => k + x.length, 0) };
}
// Smooth (the Glyphs room's Smooth bar, as Illustrator's Simplify): the letter is sampled at
// both weights by Black's length, smoothed (Taubin: no shrinking) except at its corners, and
// redrawn with a point at every corner and every extreme, and more only where a curve would miss
// the smoothed line by more than the tolerance at either weight. `smooth` 0..1 sets both the
// smoothing and the tolerance. Every point lands on the grid (`grid` units, 0 for none), an
// extreme's handles lie level or upright, a near-straight piece is a straight line. Same plan at
// Black and Light, so the letter keeps blending.
function smoothPair(ch, opts = {}) {
  const sm = Math.max(0, Math.min(1, opts.smooth == null ? 0.5 : opts.smooth)), grid = opts.grid == null ? 10 : opts.grid;
  const b = opts.black || outline(ch, 106), l = opts.light || outline(ch, 53); if (!b || !l || !sameSkeleton(b, l).ok) return null;
  const B = parsePath(b), L = parsePath(l), fb = [], fl = []; let dev = 0;
  const tol = 0.5 + 6 * sm, iters = Math.round(sm * 60), snap = v => grid > 0 ? Math.round(v / grid) * grid : Math.round(v * 10) / 10;
  for (let ci = 0; ci < B.length; ci++) {
    const pb = flattenSub(B[ci], 8), pl = flattenSub(L[ci], 8), n0 = pb.length;
    if (n0 < 8) { fb.push(B[ci]); fl.push(L[ci]); continue; }
    const cum = [0]; for (let k = 1; k <= n0; k++) cum.push(cum[k - 1] + Math.hypot(pb[k % n0][0] - pb[k - 1][0], pb[k % n0][1] - pb[k - 1][1]));
    const len = cum[n0], N = Math.max(48, Math.min(600, Math.round(len / 3))), Bu = [], Lu = []; let j = 0;
    for (let k = 0; k < N; k++) { const t = len * k / N; while (cum[j + 1] < t) j++; const u = (t - cum[j]) / ((cum[j + 1] - cum[j]) || 1), a = j % n0, c = (j + 1) % n0;
      Bu.push([pb[a][0] + (pb[c][0] - pb[a][0]) * u, pb[a][1] + (pb[c][1] - pb[a][1]) * u]); Lu.push([pl[a][0] + (pl[c][0] - pl[a][0]) * u, pl[a][1] + (pl[c][1] - pl[a][1]) * u]); }
    const at = (P, i) => P[(i % N + N) % N];
    // straight stretches of the drawing (a segment whose handles lie on its chord, 20 units or
    // longer): kept as exact lines, their ends become points, the curves either side meet them
    // in line, and nothing in them is smoothed
    const lines = []; { let acc = 0; for (let k = 0; k < B[ci].length; k++) { const sg = B[ci][k], segLen = cum[Math.min(n0, (k + 1) * 8)] - cum[k * 8];
      const [p0, c1, c2, p3] = sg, dx = p3[0] - p0[0], dy = p3[1] - p0[1], Lc = Math.hypot(dx, dy) || 1, offc = c => Math.abs((c[0] - p0[0]) * dy - (c[1] - p0[1]) * dx) / Lc;
      if (Lc >= 20 && offc(c1) < 0.5 && offc(c2) < 0.5) { const i0 = Math.round(cum[k * 8] / len * N) % N, i1 = Math.round(cum[Math.min(n0, (k + 1) * 8)] / len * N) % N; lines.push({ i0, i1, dir: [dx / Lc, dy / Lc] });
        // the line's ends are the drawing's own points, exactly, at both weights
        const lp = L[ci][k]; Bu[i0] = p0.slice(); Bu[i1] = p3.slice(); Lu[i0] = lp[0].slice(); Lu[i1] = lp[3].slice(); }
      acc += segLen; } }
    const inLine = i => lines.find(r => r.i0 <= r.i1 ? i > r.i0 && i < r.i1 : i > r.i0 || i < r.i1);
    // corners: a turn of more than 45° within four samples either side, at Black
    const ang = (P, i, w) => { const a = at(P, i - w), o = at(P, i), c = at(P, i + w); const u = Math.atan2(c[1] - o[1], c[0] - o[0]) - Math.atan2(o[1] - a[1], o[0] - a[0]); return Math.abs(Math.atan2(Math.sin(u), Math.cos(u))); };
    let corners = []; for (let i = 0; i < N; i++) { const t = ang(Bu, i, 4); if (t > 0.8 && t >= ang(Bu, i - 1, 4) && t >= ang(Bu, i + 1, 4)) corners.push(i); }
    corners = corners.filter((c, k) => k === 0 || c - corners[k - 1] > 4);
    const pinned = new Set(); corners.forEach(c => { for (let d = -1; d <= 1; d++) pinned.add((c + d + N) % N); });
    for (let i = 0; i < N; i++) if (inLine(i) || lines.some(r => r.i0 === i || r.i1 === i)) pinned.add(i);
    // Taubin smoothing, corners held
    const SB = Bu.map(q => q.slice()), SL = Lu.map(q => q.slice());
    for (const P of [SB, SL]) for (let it = 0; it < iters; it++) for (const f of [0.5, -0.53]) { const C = P.map(q => q.slice());
      for (let i = 0; i < N; i++) { if (pinned.has(i)) continue; const a = C[(i - 1 + N) % N], c = C[(i + 1) % N]; P[i][0] = C[i][0] + f * ((a[0] + c[0]) / 2 - C[i][0]); P[i][1] = C[i][1] + f * ((a[1] + c[1]) / 2 - C[i][1]); } }
    // extremes at Black (x or y direction turning), kept clear of corners
    // an extreme is where the line really turns back in x or y: judged 4 samples either side, and
    // at least a unit each way, so a straight side's tiny ripples are not taken for one
    const ext = new Map(); for (let i = 0; i < N; i++) { const a = at(SB, i - 4), o = at(SB, i), c = at(SB, i + 4), a1 = at(SB, i - 1), c1 = at(SB, i + 1);
      const ey = (o[1] - a[1]) * (c[1] - o[1]) < 0 && Math.abs(o[1] - a[1]) > 0.4 && Math.abs(c[1] - o[1]) > 0.4 && Math.abs(o[1] - c1[1]) <= Math.abs(o[1] - a1[1]) + 1e-9 ? 1 : 0;
      const ex = (o[0] - a[0]) * (c[0] - o[0]) < 0 && Math.abs(o[0] - a[0]) > 0.4 && Math.abs(c[0] - o[0]) > 0.4 ? 1 : 0;
      if (ey) { const yv = P => P[1]; const up = c[1] > o[1]; let m = i; for (let d = -3; d <= 3; d++) { const q = at(SB, i + d); if (up ? q[1] < at(SB, m)[1] : q[1] > at(SB, m)[1]) m = (i + d + N) % N; } ext.set(m, 'h'); }
      else if (ex) { const right = c[0] > o[0]; let m = i; for (let d = -3; d <= 3; d++) { const q = at(SB, i + d); if (right ? q[0] < at(SB, m)[0] : q[0] > at(SB, m)[0]) m = (i + d + N) % N; } ext.set(m, 'v'); } }
    const lineEnd = new Map(); lines.forEach(r => { lineEnd.set(r.i0, r.dir); lineEnd.set(r.i1, r.dir); });
    for (const i of [...ext.keys()]) if (inLine(i)) ext.delete(i);
    const near = (i, set) => set.some(c => Math.min(Math.abs(c - i), N - Math.abs(c - i)) < 4);
    let br = [...new Set([...corners, ...lineEnd.keys(), ...[...ext.keys()].filter(i => !near(i, corners) && !near(i, [...lineEnd.keys()]))])].sort((x, y) => x - y);
    br = br.filter((c, k) => k === 0 || c - br[k - 1] > 5); if (br.length > 1 && br[0] + N - br[br.length - 1] <= 5) br.pop(); if (!br.length) br = [0];
    const kind = i => corners.includes(i) ? 'corner' : lineEnd.has(i) ? 'line' : ext.get(i) || 'smooth';
    // split runs until both weights follow within the tolerance
    const sub = (P, i0, i1) => { const out = []; for (let k = i0; k <= (i1 > i0 ? i1 : i1 + N); k++) out.push(at(P, k)); return out; };
    const lineTan = (P, i, sgn) => { const d = lineEnd.get(i), o = at(P, i), q = at(P, i + 3 * sgn); const t = [d[0], d[1]]; return (q[0] - o[0]) * t[0] + (q[1] - o[1]) * t[1] >= 0 ? t : [-t[0], -t[1]]; };
    const tanOut = (P, i, k) => { if (k === 'line') return lineTan(P, i, 1); const o = at(P, i), q = at(P, i + 3); if (k === 'h') return [Math.sign(q[0] - o[0]) || 1, 0]; if (k === 'v') return [0, Math.sign(q[1] - o[1]) || 1]; if (k === 'corner') return unitV([q[0] - o[0], q[1] - o[1]]); const a = at(P, i - 1), c = at(P, i + 1); return unitV([c[0] - a[0], c[1] - a[1]]); };
    const tanIn = (P, i, k) => { if (k === 'line') return lineTan(P, i, -1); const o = at(P, i), q = at(P, i - 3); if (k === 'h') return [Math.sign(q[0] - o[0]) || -1, 0]; if (k === 'v') return [0, Math.sign(q[1] - o[1]) || -1]; if (k === 'corner') return unitV([q[0] - o[0], q[1] - o[1]]); const a = at(P, i - 1), c = at(P, i + 1); return unitV([a[0] - c[0], a[1] - c[1]]); };
    const fitPiece = (P, i0, i1, sp0, sp1) => { const pts = sub(P, i0, i1); pts[0] = sp0; pts[pts.length - 1] = sp1;
      const dx = sp1[0] - sp0[0], dy = sp1[1] - sp0[1], L2 = Math.hypot(dx, dy) || 1; let off = 0; for (const q of pts) off = Math.max(off, Math.abs((q[0] - sp0[0]) * dy - (q[1] - sp0[1]) * dx) / L2);
      if (off < 0.6 + sm) return { b: [sp0, [sp0[0] + dx / 3, sp0[1] + dy / 3], [sp0[0] + 2 * dx / 3, sp0[1] + 2 * dy / 3], sp1], err: off, at: (pts.length / 2) | 0 };
      return fitBest(pts, tanOut(P, i0, kind(i0)), tanIn(P, i1, kind(i1)), 4); };
    const snapP = q => [snap(q[0]), snap(q[1])];
    let plan = br.slice(), segs;
    for (let guard = 0; guard < 80; guard++) {
      segs = plan.map((i0, k) => { const i1 = plan[(k + 1) % plan.length], e1 = plan.length === 1 ? i0 + N : i1;
        const fbz = fitPiece(SB, i0, e1, at(SB, i0), at(SB, e1)), flz = fitPiece(SL, i0, e1, at(SL, i0), at(SL, e1)); return { i0, e1, fbz, flz }; });
      let worst = null; segs.forEach(g => { const e = Math.max(g.fbz.err, g.flz.err), span = (g.e1 - g.i0 + N) % N || N; if (e > tol && span > 6 && (!worst || e > worst.e)) worst = { e, g }; });
      if (!worst) break;
      const g = worst.g, a = (g.fbz.err >= g.flz.err ? g.fbz.at : g.flz.at) || 1, span = (g.e1 - g.i0 + N) % N || N, mid = (g.i0 + Math.max(2, Math.min(span - 2, a))) % N;
      if (plan.includes(mid)) break; plan.push(mid); plan.sort((x, y) => x - y);
    }
    // the plan settled, every point goes onto the grid and the curves are fitted again to it
    segs = segs.map(g => ({ i0: g.i0, e1: g.e1, fbz: fitPiece(SB, g.i0, g.e1, snapP(at(SB, g.i0)), snapP(at(SB, g.e1))), flz: fitPiece(SL, g.i0, g.e1, snapP(at(SL, g.i0)), snapP(at(SL, g.e1))) }));
    fb.push(segs.map(g => [...g.fbz.b, 'C'])); fl.push(segs.map(g => [...g.flz.b, 'C']));
    // how far the new outline strays from the drawing as it was
    for (const [sgs, P] of [[segs.map(g => g.fbz.b), Bu], [segs.map(g => g.flz.b), Lu]]) for (const sg of sgs) for (let q = 1; q < 6; q++) {
      const pnt = bezAt(sg, q / 6); let best = Infinity; for (let k = 0; k < N; k++) { const a = P[k], c = P[(k + 1) % N], dx = c[0] - a[0], dy = c[1] - a[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((pnt[0] - a[0]) * dx + (pnt[1] - a[1]) * dy) / L2)); best = Math.min(best, Math.hypot(pnt[0] - a[0] - t * dx, pnt[1] - a[1] - t * dy)); }
      dev = Math.max(dev, best); }
  }
  const black = serializePath(fb), light = serializePath(fl);
  if (!sameSkeleton(black, light).ok) return null;
  return { black, light, smooth: sm, grid, dev: Math.round(dev * 10) / 10, points: parsePath(black).reduce((k, x) => k + x.length, 0) };
}
// Auto: the smoothest setting whose outline stays within about 4 units of the drawing
function smoothAuto(ch, opts = {}) {
  let best = null, bs = Infinity;
  for (const smooth of [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9]) { const r = smoothPair(ch, Object.assign({}, opts, { smooth })); if (!r) continue; const score = r.points + 8 * Math.max(0, r.dev - 4) - 2 * smooth; if (score < bs) { bs = score; best = r; } }
  return best;
}
// the calmest tidy that stays within about 3 units of the drawing
function tidyGlyph(ch) {
  let best = null, bs = Infinity;
  for (const neat of [1, 0.85, 0.7, 0.55, 0.4, 0.25, 0.1]) {
    const r = tidyPair(ch, neat); if (!r) continue;
    const sc = r.points + 10 * Math.max(0, r.dev - 3); if (sc < bs) { bs = sc; best = r; }
  }
  return best;
}
// The spine of a creation, for drawing: every pour's centreline, every drop's centre, the threads.
function waterSpine(m, s = 106) {
  const bodies = waterBodies(m, s);
  return bodies.filter(b => !b.glyph).map(b => ({ kind: b.kind, pts: b.pts.map(p => [p[0], p[1], p[2]]) }));
}
const waterFns = {};
function waterOutline(g, s) {
  if (!g.masters || !g.masters.black) return waterPath(g.water || {}, s, 6);
  const key = g.masters.black + '\u0000' + g.masters.light;
  if (!waterFns[key]) waterFns[key] = makeMaster(g.masters.black, g.masters.light);
  return waterFns[key](s);
}
// Ink bounds of a path, sampled along every curve so an extreme without a node still counts.
function bbox(d) {
  let xmin = Infinity, xmax = -Infinity, ymin = Infinity, ymax = -Infinity;
  const see = (x, y) => { if (x < xmin) xmin = x; if (x > xmax) xmax = x; if (y < ymin) ymin = y; if (y > ymax) ymax = y; };
  for (const sub of parsePath(d)) for (const [p0, c1, c2, p3] of sub) {
    for (let k = 0; k <= 12; k++) {
      const t = k / 12, m = 1 - t;
      see(m*m*m*p0[0] + 3*m*m*t*c1[0] + 3*m*t*t*c2[0] + t*t*t*p3[0],
          m*m*m*p0[1] + 3*m*m*t*c1[1] + 3*m*t*t*c2[1] + t*t*t*p3[1]);
    }
  }
  return xmin === Infinity ? null : { xmin, xmax, ymin, ymax };
}
// On-curve points of a path (the nodes a designer would drag), per subpath.
function nodes(d) {
  return parsePath(d).map(sub => sub.map(s => s[0]));
}

return {
  METRICS, WEIGHTS, weightName, bearing, kindOf, glyph, parsePath, bbox, nodes, spacing, shapeOf, kernOf, kernPairs,
  RESHAPE, WIND_AS_DRAWN, S_ALT, alternateS, strokeRound,
  BUILTIN_GLYPHS, sideOf, setLigatures, ligate, ligatureList, LIGA, tidyPair, tidyGlyph, inTextOf, chooseForms, isArchived, OFFICIAL, formOf, baseOfForm,
  shapeBody, flattenShapePath, pourSpine, pairFit, loopArea, inPoly, WATER, waterK, waterBodies, waterLoops, waterPath, waterInterpret, waterSpine, waterOutline,
  TILE, strokeDrops, dropsOutline, spinePath, junctions, webs, simplifyPath, simplifyPair, polishPath, POLISH, NONZERO, EXT_DESC, describeGlyph, CAP, newGlyphs, newGlyphFor, allChars, fillRule, spareChars, extraChars,
  cutDist, cutContours, fieldContours, waterSplice, glyphStems, glyphOwnTopology,
  // the construction kit, for tools that draft glyphs the way the engine builds them
  KIT: { poly, bar, corner, contour, isect, nrm, cutTop, foot, flipPath, TV, TVd, THr, THl, SL, SLANT, DESC, line, offL, X, hline, vline, CAPR, capStem, capBar, contrastK, ringOpen, circleRing, strokePath, strokeRound, shiftPath, scalePath, windNonzero, buildRing, CAP, KC }, smoothPair, smoothAuto,
  BAKED, setDoc, getDoc, serializePath, masterPair, basePath, applyEdits, editAt, TM, applyOps, outline, nearestOnPath,
  normalizeSVGPath, toFontUnits, translatePath, sameSkeleton, RULES,
  SRC, REF22, REF28, thinRatio, contrastK, CONTRAST, SLANT, SL,
  TUCK, NECK_TABLE, neckComp, inNeck, offsetPath, H_PATH, A_PATH, EXCL_PATH,
  WORD, KC, fx, TV, TVd, THr, THl, contour,
  cutTop, foot, arch, buildH, buildA, buildExcl, buildN, buildB,
  buildD, buildU, buildM, buildW, cutBot, corner, isect, nrm,
  strokePath, buildRing, buildO, buildZero, buildOne, buildE, buildS, buildR,
  buildT, buildF, buildI, buildL, buildV, DESC, flipPath, GNAME,
  mapPath, exportSVG, buildP, buildQ, buildC, buildK, buildX, buildY,
  buildJ, buildZ, buildPeriod, buildComma, buildCapB, FIG, figW, ell,
  build2, build3, build4, build5, build6, build9, build7, build8,
  SHAPE, SBK, KERN, glyphWidth, BUILD, MASTERS, makeMaster, CHARSET,
  ORDER, ORDER_V1, layout, flatPath, samplePath, devOneWay, parseExport, cellOrigins,
  MIRRORED, buildDiffs
};
});
