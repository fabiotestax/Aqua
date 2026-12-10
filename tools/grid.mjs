// Grid construction: a glyph is a ring of circles on the construction grid; its outline is the
// straight tangent from each circle to the next and a true arc round each circle. Nothing else
// exists in the drawing, so nothing can wobble: every straight is a straight, at whatever angle
// the two circles give it, and every curve is a piece of a circle of a size from the set.
//   circle { x, y, r, cut }   cut: false = an outside corner (the ink turns round it),
//                             true = an inside corner (the ink wraps it: a notch, a crotch)
// The ring runs counter-clockwise round the ink (inside corners are the right turns).
import fs from 'fs';

const f2 = v => Math.round(v * 100) / 100;

// the tangent leaving circle a towards circle b: angle of travel
function tangent(a, b) {
  const ra = a.cut ? -a.r : a.r, rb = b.cut ? -b.r : b.r;
  const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy), q = (rb - ra) / L;
  if (Math.abs(q) > 1) throw new Error('circles overlap: no tangent');
  const th = Math.atan2(dy, dx) - Math.asin(q), n = [Math.sin(th), -Math.cos(th)];   // right of travel = outside
  return { p: [a.x + ra * n[0], a.y + ra * n[1]], q: [b.x + rb * n[0], b.y + rb * n[1]] };
}
function arc(c, p0, p1) {   // round c from p0 to p1: outside corners turn left, inside ones right
  let a0 = Math.atan2(p0[1] - c.y, p0[0] - c.x), a1 = Math.atan2(p1[1] - c.y, p1[0] - c.x), sw = a1 - a0;
  if (!c.cut) { while (sw < 0) sw += 2 * Math.PI; } else { while (sw > 0) sw -= 2 * Math.PI; }
  if (Math.abs(sw) < 1e-6) return '';
  const n = Math.ceil(Math.abs(sw) / (Math.PI / 2) - 1e-9), st = sw / n, k = 4 / 3 * Math.tan(st / 4);
  let out = '';
  for (let i = 0; i < n; i++) {
    const u0 = a0 + st * i, u1 = u0 + st, P = u => [c.x + c.r * Math.cos(u), c.y + c.r * Math.sin(u)];
    const A = P(u0), B = P(u1);
    out += `C${f2(A[0] - k * c.r * Math.sin(u0))} ${f2(A[1] + k * c.r * Math.cos(u0))} ${f2(B[0] + k * c.r * Math.sin(u1))} ${f2(B[1] - k * c.r * Math.cos(u1))} ${f2(B[0])} ${f2(B[1])}`;
  }
  return out;
}
export function belt(ring) {
  const T = ring.map((c, i) => tangent(c, ring[(i + 1) % ring.length]));
  let d = `M${f2(T[0].p[0])} ${f2(T[0].p[1])}`;
  for (let i = 0; i < ring.length; i++) {
    const t = T[i], next = ring[(i + 1) % ring.length], tn = T[(i + 1) % ring.length];
    d += `L${f2(t.q[0])} ${f2(t.q[1])}` + arc(next, t.q, tn.p);
  }
  return d + 'Z';
}

// ── the proof: an n, every circle a function of the stem, snapped to the grid ──
const GRID = 4;                                   // centres land on a 4-unit grid at every master
const snap = v => Math.round(v / GRID) * GRID;
const XH = 521, OV = 7;
export function n(s) {
  const W = 300 + s, k = 0.70 + 0.12 * (106 - s) / 53;   // width; the arch's thickness ratio
  const top = XH + OV, arch = s * k, inner = top - arch;   // the arch's top and the counter's top
  const R = { foot: snap(0.26 * s), crotch: snap(0.25 * s), bowl: snap(0.48 * (W - 2 * s)), shoulder: snap(2.0 * s), head: snap(0.60 * s) };
  const c = (x, y, r, cut = false) => ({ x: snap(x), y: snap(y), r, cut });
  return [
    c(R.foot, R.foot, R.foot),                                  // foot of the left stem, outside
    c(s - R.foot, R.foot, R.foot),                              // and inside
    c(s + R.crotch, inner - R.crotch, R.crotch, true),  // the crotch: where the arch leaves the stem
    c(W - s - R.bowl, inner - R.bowl, R.bowl, true),            // the counter's round top
    c(W - s + R.foot, R.foot, R.foot),                          // foot of the right stem, inside
    c(W - R.foot, R.foot, R.foot),                              // and outside
    c(W - R.shoulder, top - R.shoulder, R.shoulder),            // the shoulder
    c(R.head, top - R.head, R.head),                            // the head of the left stem
  ];
}

if (process.argv[1].endsWith('grid.mjs')) {
  // construction view at Regular, then the three weights
  const ring = n(78), d = belt(ring);
  let g = '';
  for (let x = -40; x <= 460; x += 20) g += `<line x1="${x}" y1="-60" x2="${x}" y2="600" stroke="${x % 100 ? '#e4e8f4' : '#c9d0e6'}" stroke-width="${x % 100 ? 0.6 : 1}"/>`;
  for (let y = -60; y <= 600; y += 20) g += `<line x1="-40" y1="${y}" x2="460" y2="${y}" stroke="${y % 100 ? '#e4e8f4' : '#c9d0e6'}" stroke-width="${y % 100 ? 0.6 : 1}"/>`;
  const circ = ring.map(c => `<circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="none" stroke="${c.cut ? '#2f8f6f' : '#d0803a'}" stroke-width="1.6"/><circle cx="${c.x}" cy="${c.y}" r="2.2" fill="${c.cut ? '#2f8f6f' : '#d0803a'}"/>`).join('');
  const view = `<g transform="translate(70,640) scale(1,-1)">${g}<path d="${d}" fill="#f6d55c" fill-opacity="0.55" stroke="#2a4fa0" stroke-width="1.6"/>${circ}</g>`;
  let w = '';
  [53, 78, 106].forEach((s, i) => { w += `<g transform="translate(${640 + i * 300},560) scale(0.62,-0.62)"><path d="${belt(n(s))}" fill="#111"/></g><text x="${640 + i * 300}" y="610" font-family="sans-serif" font-size="18" fill="#888">${['Light', 'Regular', 'Black'][i]}</text>`; });
  fs.writeFileSync('/tmp/grid.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="1560" height="700"><rect width="100%" height="100%" fill="#fff"/>${view}${w}</svg>`);
  console.log(d.length, 'chars;', (d.match(/[LC]/g) || []).length, 'segments at every weight');
}
