// Draw a glyph's construction: its outline as a line and the circle behind every curved piece
// (each cubic's circle through its ends and its middle; pieces of one circle merged), on the grid.
//   node tools/construction_view.mjs <char> [stem] [out.svg]
import fs from 'fs';
import { createRequire } from 'module';
const E = createRequire(import.meta.url)('../aqua/engine.js');
const ch = process.argv[2] || '$', s = +(process.argv[3] || 78), out = process.argv[4] || '/tmp/construction.svg';
const form = E.chooseForms([ch])[0], d = E.outline(form, s);
const toks = d.match(/[MCLZ]|-?\d*\.?\d+/g); let i = 0, cmd = '', p = null, st = null;
const contours = []; let cur = null;
const num = () => +toks[i++];
while (i < toks.length) { if (/[MCLZ]/.test(toks[i])) cmd = toks[i++];
  if (cmd === 'M') { p = [num(), num()]; st = p; cur = []; contours.push(cur); continue; }
  if (cmd === 'L') { const q = [num(), num()]; cur.push({ line: true, a: p, b: q }); p = q; continue; }
  if (cmd === 'C') { const a = [num(), num()], b = [num(), num()], q = [num(), num()]; cur.push({ c: [p, a, b, q] }); p = q; continue; }
  if (cmd === 'Z') { p = st; continue; } }
const bez = (c, u) => { const m = 1 - u; return [0, 1].map(k => m * m * m * c[0][k] + 3 * m * m * u * c[1][k] + 3 * m * u * u * c[2][k] + u * u * u * c[3][k]); };
const circ3 = (A, B, C) => { const d = 2 * (A[0] * (B[1] - C[1]) + B[0] * (C[1] - A[1]) + C[0] * (A[1] - B[1])); if (Math.abs(d) < 1e-9) return null;
  const a2 = A[0] ** 2 + A[1] ** 2, b2 = B[0] ** 2 + B[1] ** 2, c2 = C[0] ** 2 + C[1] ** 2;
  const x = (a2 * (B[1] - C[1]) + b2 * (C[1] - A[1]) + c2 * (A[1] - B[1])) / d, y = (a2 * (C[0] - B[0]) + b2 * (A[0] - C[0]) + c2 * (B[0] - A[0])) / d;
  return { x, y, r: Math.hypot(A[0] - x, A[1] - y) }; };
const circles = [];
contours.forEach(con => {
  // which way the contour runs, so a turn can be read as outside (with the ink) or inside
  let area = 0; con.forEach(sg => { const a = sg.line ? sg.a : sg.c[0], b = sg.line ? sg.b : sg.c[3]; area += a[0] * b[1] - b[0] * a[1]; });
  con.forEach(sg => { if (sg.line) return; const c = sg.c, A = c[0], B = bez(c, 0.5), C = c[3];
    if (Math.hypot(C[0] - A[0], C[1] - A[1]) < 1.5) return;
    const k = circ3(A, B, C); if (!k || k.r > 2000) return;
    const turn = (B[0] - A[0]) * (C[1] - B[1]) - (B[1] - A[1]) * (C[0] - B[0]);
    const outside = (turn > 0) === (area > 0);
    const same = circles.find(q => q.outside === outside && Math.hypot(q.x - k.x, q.y - k.y) < 14 && Math.abs(q.r - k.r) < 0.1 * q.r);
    if (same) { same.n = (same.n || 1) + 1; same.x += (k.x - same.x) / same.n; same.y += (k.y - same.y) / same.n; same.r += (k.r - same.r) / same.n; } else circles.push({ ...k, outside }); }); });
let g = '';
for (let x = -100; x <= 600; x += 20) g += `<line x1="${x}" y1="-300" x2="${x}" y2="900" stroke="${x % 100 ? '#eef1f7' : '#d3d9e8'}" stroke-width="${x % 100 ? 0.8 : 1.2}"/>`;
for (let y = -300; y <= 900; y += 20) g += `<line x1="-100" y1="${y}" x2="600" y2="${y}" stroke="${y % 100 ? '#eef1f7' : '#d3d9e8'}" stroke-width="${y % 100 ? 0.8 : 1.2}"/>`;
const guides = [0, 715, 521, -230, 822].map(y => `<line x1="-100" y1="${y}" x2="600" y2="${y}" stroke="#9fb0d8" stroke-width="1.2" stroke-dasharray="6 6"/>`).join('');
const cs = circles.map(k => `<circle cx="${k.x.toFixed(1)}" cy="${k.y.toFixed(1)}" r="${k.r.toFixed(1)}" fill="none" stroke="${k.outside ? '#d0803a' : '#2f8f6f'}" stroke-width="1.6"/><circle cx="${k.x.toFixed(1)}" cy="${k.y.toFixed(1)}" r="2.6" fill="${k.outside ? '#d0803a' : '#2f8f6f'}"/>`).join('');
// the circles alone (the outline is laid on from a fill, so only its visible edge shows)
const head = `<svg xmlns="http://www.w3.org/2000/svg" width="1714" height="3000" viewBox="-130 -940 720 1260">`;
fs.writeFileSync(out.replace('.svg', '-grid.svg'), `${head}<rect x="-130" y="-940" width="720" height="1260" fill="#fff"/><g transform="scale(1,-1)">${g}${guides}${cs}</g></svg>`);
fs.writeFileSync(out.replace('.svg', '-fill.svg'), `${head}<rect x="-130" y="-940" width="720" height="1260" fill="#fff"/><g transform="scale(1,-1)"><path d="${d}" fill="#000" fill-rule="${E.fillRule(form)}"/></g></svg>`);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="1500" viewBox="-130 -940 720 1260"><rect x="-130" y="-940" width="720" height="1260" fill="#fff"/><g transform="scale(1,-1)">${g}${guides}${cs}<path d="${d}" fill="none" stroke="#1d3f8f" stroke-width="2.2"/></g></svg>`;
fs.writeFileSync(out, svg);
console.log(circles.length, 'circles:', circles.filter(k => k.outside).length, 'outside,', circles.filter(k => !k.outside).length, 'inside');
