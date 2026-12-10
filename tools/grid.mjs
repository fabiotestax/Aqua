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
  if (Math.abs(q) > 1 + 1e-6) throw new Error('circles overlap: no tangent ' + JSON.stringify([a, b].map(c => [Math.round(c.x), Math.round(c.y), Math.round(c.r), !!c.cut])));
  const th = Math.atan2(dy, dx) - Math.asin(Math.max(-1, Math.min(1, q))), n = [Math.sin(th), -Math.cos(th)];   // right of travel = outside
  return { p: [a.x + ra * n[0], a.y + ra * n[1]], q: [b.x + rb * n[0], b.y + rb * n[1]] };
}
function arc(c, p0, p1, force) {   // round c from p0 to p1: outside corners turn left, inside ones right
  arc.last = 0;
  if (Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) < 0.05 && !force) return '';   // the circles only touch here: no arc
  let a0 = Math.atan2(p0[1] - c.y, p0[0] - c.x), a1 = Math.atan2(p1[1] - c.y, p1[0] - c.x), sw = a1 - a0;
  if (!c.cut) { while (sw < 0) sw += 2 * Math.PI; } else { while (sw > 0) sw -= 2 * Math.PI; }
  if (Math.abs(sw) < 1e-6 && !force) return '';
  const n = Math.max(force || 0, Math.ceil(Math.abs(sw) / (Math.PI / 2) - 1e-9)); arc.last = n; const st = sw / n, k = 4 / 3 * Math.tan(st / 4);
  let out = '';
  for (let i = 0; i < n; i++) {
    const u0 = a0 + st * i, u1 = u0 + st, P = u => [c.x + c.r * Math.cos(u), c.y + c.r * Math.sin(u)];
    const A = P(u0), B = P(u1);
    out += `C${f2(A[0] - k * c.r * Math.sin(u0))} ${f2(A[1] + k * c.r * Math.cos(u0))} ${f2(B[0] + k * c.r * Math.sin(u1))} ${f2(B[1] - k * c.r * Math.cos(u1))} ${f2(B[0])} ${f2(B[1])}`;
  }
  return out;
}
export function belt(ring, force) {
  const counts = [];
  if (globalThis.__rings) globalThis.__rings.push(ring);
  const T = ring.map((c, i) => tangent(c, ring[(i + 1) % ring.length]));
  let d = `M${f2(T[0].p[0])} ${f2(T[0].p[1])}`;
  for (let i = 0; i < ring.length; i++) {
    const t = T[i], next = ring[(i + 1) % ring.length], tn = T[(i + 1) % ring.length];
    d += `L${f2(t.q[0])} ${f2(t.q[1])}` + arc(next, t.q, tn.p, force && force[i]); counts.push(arc.last);
  }
  belt.counts = counts;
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

if ((process.argv[1] || '').endsWith('grid.mjs')) {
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

// ── the n as Aqua draws it, rebuilt on the grid: a round counter, and at the top-left the
// valley where the arch leaves the stem (an ink trap, big, that thins the arch at the join) ──
export function nAqua(s, o = {}) {
  // the stems' edges are the grid lines here (0, s, W − s, W); every circle hangs off them
  const W = 301 + s, k = 0.62 + 0.10 * (s - 53) / 53, top = XH + OV, inner = top - k * s;
  const cw = W - 2 * s, c = (x, y, r, cut = false) => ({ x, y, r, cut });
  const R = { foot: 0.30 * s, shoulder: 1.72 * s, lip: (o.lip ?? 1.4) * s, valley: (o.vr ?? 0.10) * s, head: 0.32 * s };
  const ring = [
    c(R.foot, R.foot, R.foot), c(s - R.foot, R.foot, R.foot),
    c(W / 2, inner - cw / 2, cw / 2, true),                 // the counter: one round, wall to wall
    c(W - s + R.foot, R.foot, R.foot), c(W - R.foot, R.foot, R.foot),
    c(W - R.shoulder, top - R.shoulder, R.shoulder),        // the shoulder, big
    c((o.lipAt ?? 1.15) * s + R.lip * 0.55, top - R.lip, R.lip),   // the top rolls down off the flat
  ];
  if (o.valley) ring.push(c(o.at * s, top - o.valley * s + R.valley, R.valley, true));   // the ink trap's floor
  ring.push(c(R.head, top - (o.drop ?? 0.24) * s - R.head, R.head));   // the stem's head, under the arch
  return ring;
}
if ((process.argv[1] || '').endsWith('grid.mjs') && process.argv[2] === 'n') {
  const E = (await import('module')).createRequire(import.meta.url)('../aqua/engine.js');
  const TRAP = { valley: 0.44, at: 1.02, vr: 0.08, lip: 1.0, lipAt: 1.45, drop: 0.05 };
  const ring = nAqua(78, TRAP), d = belt(ring);
  let g = '';
  for (let x = -40; x <= 460; x += 20) g += `<line x1="${x}" y1="-60" x2="${x}" y2="600" stroke="${x % 100 ? '#e4e8f4' : '#c9d0e6'}" stroke-width="${x % 100 ? 0.6 : 1}"/>`;
  for (let y = -60; y <= 600; y += 20) g += `<line x1="-40" y1="${y}" x2="460" y2="${y}" stroke="${y % 100 ? '#e4e8f4' : '#c9d0e6'}" stroke-width="${y % 100 ? 0.6 : 1}"/>`;
  const circ = ring.map(c => `<circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="none" stroke="${c.cut ? '#2f8f6f' : '#d0803a'}" stroke-width="1.6"/><circle cx="${c.x}" cy="${c.y}" r="2.2" fill="${c.cut ? '#2f8f6f' : '#d0803a'}"/>`).join('');
  const view = `<g transform="translate(70,640) scale(1,-1)">${g}<path d="${d}" fill="#f6d55c" fill-opacity="0.55" stroke="#2a4fa0" stroke-width="1.6"/>${circ}</g>`;
  let w = '';
  [53, 78, 106].forEach((s, i) => {
    w += `<g transform="translate(${640 + i * 300},330) scale(0.5,-0.5)"><path d="${E.glyph('n', s).d}" fill="#bbb"/></g>`;
    w += `<g transform="translate(${640 + i * 300},640) scale(0.5,-0.5)"><path d="${belt(nAqua(s, TRAP))}" fill="#111"/></g>`;
    w += `<text x="${640 + i * 300}" y="680" font-family="sans-serif" font-size="18" fill="#888">${['Light', 'Regular', 'Black'][i]}</text>`; });
  w += `<text x="640" y="40" font-family="sans-serif" font-size="18" fill="#888">today's n</text><text x="640" y="355" font-family="sans-serif" font-size="18" fill="#888">on the grid</text>`;
  fs.writeFileSync('/tmp/grid-n2.svg', `<svg xmlns="http://www.w3.org/2000/svg" width="1560" height="700"><rect width="100%" height="100%" fill="#fff"/>${view}${w}</svg>`);
  console.log((d.match(/[LC]/g) || []).length, 'segments');
}
