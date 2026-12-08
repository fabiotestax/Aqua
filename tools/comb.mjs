// Curvature combs for an SVG path of M/C/Z commands (the type designer's smoothness check).
const f = v => +v.toFixed(2);
export // curvature comb: for every curve, lines along the normal sized by curvature
function comb(d, scale = 9000, step = 24) {
  let out = '';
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

