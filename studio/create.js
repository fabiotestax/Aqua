// Aqua Studio — the Create room. An empty canvas for pouring a new glyph out of water.
//
// You say what the glyph is; a dim reference of it sits behind (Aqua's own if it has one,
// so a second @ becomes a variation of the first, or the system's otherwise). Drops fall
// where you tap, and drops that come close melt into one, like water. Pour drags water out
// of a drop, swelling where it starts and thinning to a tail. Bend pulls a pour softly,
// Move carries a drop or a pour, Erase lifts one off. The engine (engine.js, "Water") draws
// the water as a field: each drop and pour is a distance, and they melt with a smooth
// minimum. Interpret finds the outline at Light and at Black, pairs their points and fits
// both to the same curves, so the glyph runs from Light to Black like every other.
// The creation is kept in this browser (localStorage 'aqua.create') until it is added.
(() => {
'use strict';
const E = window.AquaEngine, D = window.AquaDoc;
const A = () => window.AquaStudio;
const r1 = v => Math.round(v * 10) / 10;
const SIZES = [['Tiny', 0.45], ['Small', 0.75], ['Medium', 1.15], ['Big', 1.7]];
const ICON = {
  drop: '<svg viewBox="0 0 20 20"><path d="M10 3c3 4 5 6 5 9a5 5 0 0 1-10 0c0-3 2-5 5-9z"/></svg>',
  pour: '<svg viewBox="0 0 20 20"><path d="M4 6a3 3 0 1 1 3 3c3 0 4 1 6 4 1 1.5 2 2.5 3 3"/></svg>',
  bend: '<svg viewBox="0 0 20 20"><path d="M3 15c3-8 11-8 14 0"/><circle cx="10" cy="9" r="1.6"/></svg>',
  move: '<svg viewBox="0 0 20 20"><path d="M10 2v16M2 10h16M7 5l3-3 3 3M7 15l3 3 3-3M5 7l-3 3 3 3M15 7l3 3-3 3"/></svg>',
  erase: '<svg viewBox="0 0 20 20"><path d="M5 5l10 10M15 5L5 15"/></svg>'
};
const HINT = {
  drop: 'tap to drop water · drag a drop to move it · drops that come close melt into one',
  pour: 'drag to pour · start on a drop to stretch it · it swells where it starts and thins to a tail',
  bend: 'drag a pour to bend it, softly, like pulling a stream',
  move: 'drag a drop or a pour to move it',
  erase: 'tap a drop or a pour to lift it off'
};
const KEYS = { d: 'drop', f: 'pour', b: 'bend', v: 'move', e: 'erase' };

const load = () => { try { return JSON.parse(localStorage.getItem('aqua.create')) || null; } catch { return null; } };
const blank = () => ({ ch: '', mode: 'variation', liga: 'always', neat: 0.5, key: null, model: { drops: [], pours: [], tension: 0.5 }, size: 2, tool: 'drop', ref: 0.14 });
const cr = Object.assign(blank(), load() || {}, { undo: [], redo: [], result: null, spine: false, drag: null, scrub: null });
const persist = () => { try { localStorage.setItem('aqua.create', JSON.stringify({ ch: cr.ch, mode: cr.mode, liga: cr.liga, neat: cr.neat, key: cr.key, model: cr.model, size: cr.size, tool: cr.tool, ref: cr.ref })); } catch {} };
const clone = o => JSON.parse(JSON.stringify(o));
function snapshot() { cr.undo.push(clone(cr.model)); if (cr.undo.length > 120) cr.undo.shift(); cr.redo = []; cr.result = null; }
function undo() { if (!cr.undo.length) return; cr.redo.push(clone(cr.model)); cr.model = cr.undo.pop(); cr.result = null; persist(); A().renderRoom(); }
function redo() { if (!cr.redo.length) return; cr.undo.push(clone(cr.model)); cr.model = cr.redo.pop(); cr.result = null; persist(); A().renderRoom(); }

// ── what the glyph is ──
function parseTyped(v) {
  v = (v || '').trim(); if (!v) return '';
  const m = /^u\+?([0-9a-f]{2,6})$/i.exec(v); if (m) { try { return String.fromCodePoint(parseInt(m[1], 16)); } catch { return ''; } }
  return [...v.replace(/\s+/g, '')].slice(0, 4).join('');   // two to four characters: a ligature
}
const isLiga = ch => [...(ch || '')].length > 1;
function ligaName(seq) { return [...seq].map(c => { const g = E.glyph(c, 78); return g ? g.name : 'uni' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'); }).join('_'); }
function uniqueName(name) { const used = new Set(Object.values(D.newGlyphs()).map(g => g.name)); if (!used.has(name)) return name; for (let k = 2; ; k++) if (!used.has(`${name}.alt${k - 1}`)) return `${name}.alt${k - 1}`; }
const exists = ch => !!ch && (E.allChars().includes(ch) || E.kindOf(ch) != null);
const isAlt = ch => { const c = ch && ch.codePointAt(0); return c >= 0xE001 && c <= 0xE8FF; };
function baseName(ch) { const g = ch && E.glyph(ch, 78); return g ? g.name : ch; }
function altsOf(ch) { const all = D.newGlyphs(); return Object.keys(all).filter(k => all[k].alternateOf === ch); }
function nextAltChar() { const used = new Set(Object.values(D.newGlyphs()).map(g => g.ch)); for (let c = 0xE001; c < 0xE8FF; c++) { const s = String.fromCodePoint(c); if (!used.has(s)) return s; } return null; }
function status() {
  const ch = cr.ch;
  if (!ch) return { kind: 'none', text: 'Type the glyph you are making: a letter, a sign, or U+ and its code.' };
  const mine = cr.key && D.newGlyphs()[cr.key];
  if (mine) return { kind: 'editing', text: `You are reworking ${mine.name}, poured earlier.` };
  if (isLiga(ch)) return { kind: 'liga', text: `${[...ch].join(' + ')}: a ligature. When ${[...ch].join(' and ')} are typed together, this one glyph takes their place (${ligaName(ch)}).` };
  if (exists(ch)) return { kind: 'exists', text: `Aqua already has ${ch}. What you pour here becomes ${cr.mode === 'replace' ? `the new ${ch}, in place of the current one` : `a variation of it (${baseName(ch)}.alt${altsOf(ch).length + 1}), kept beside the original`}.` };
  return { kind: 'new', text: `${ch} is new to Aqua. What you pour here becomes it.` };
}

// ── drawing ──
const VB = { x: -200, y: -330, w: 1100, h: 1180 };   // font units shown, y up
function liveD(s, cell) { const m = cr.model; return (m.drops.length || m.pours.length) ? E.waterPath(m, s, cell) : ''; }
function refSVG(s) {
  const ch = cr.ch; if (!ch || cr.ref <= 0) return '';
  if (isLiga(ch)) {
    const L = E.layout(ch, s, true);
    if (L.glyphs.length) return `<g style="opacity:${cr.ref}">${L.glyphs.map(g => `<g transform="${g.tf}"><path class="ref" d="${g.d}" fill-rule="${E.fillRule(g.key)}"/></g>`).join('')}</g>`;
  }
  const base = ch;
  if (exists(base) && !isAlt(base)) {
    const d = E.outline(base, s); if (d) return `<path class="ref" d="${d}" fill-rule="${E.fillRule(base)}" style="opacity:${cr.ref}"/>`;
  }
  // not in Aqua: the system's drawing of it, scaled to Aqua's cap height
  return `<g transform="scale(1,-1)"><text class="ref" x="0" y="0" style="opacity:${cr.ref};font-family:'IBM Plex Sans',system-ui,sans-serif;font-size:1024px">${A().esc(ch)}</text></g>`;
}
function guidesSVG() {
  const M = E.METRICS, line = (y, cls) => `<line class="guide ${cls || ''}" x1="${VB.x}" x2="${VB.x + VB.w}" y1="${y}" y2="${y}"/>`;
  return line(0, 'base') + line(M.xHeight) + line(M.capHeight) + line(M.descender) + line(M.ascender);
}
function spineSVG(s) {
  if (!cr.spine) return '';
  return E.waterSpine(cr.model, s).map(b => {
    if (b.kind === 'drop') return `<circle class="sp-dot" cx="${r1(b.pts[0][0])}" cy="${r1(b.pts[0][1])}" r="7"/>`;
    const pl = b.pts.map(p => `${r1(p[0])},${r1(p[1])}`).join(' ');
    return `<polyline class="sp-line ${b.kind}" points="${pl}"/>`;
  }).join('');
}
function pointsSVG(s) {
  if (!cr.spine || !cr.result || !cr.result.ok) return '';
  const d = E.waterOutline({ masters: cr.result }, s);
  return E.parsePath(d).flat().map(g => `<circle class="sp-pt" cx="${r1(g[3][0])}" cy="${r1(g[3][1])}" r="6"/>`).join('');
}
function shownD(s, cell) { return cr.result && cr.result.ok && cr.spine ? E.waterOutline({ masters: cr.result }, s) : liveD(s, cell); }
function canvasSVG(s, cell = 4) {
  return `<svg id="csvg" viewBox="${VB.x} ${-(VB.y + VB.h)} ${VB.w} ${VB.h}" preserveAspectRatio="xMidYMid meet">
    <g id="cg" transform="scale(1,-1)">${guidesSVG()}<g id="ref">${refSVG(s)}</g>
      <path id="water" class="water" d="${shownD(s, cell)}" fill-rule="nonzero"/>
      <g id="spine">${spineSVG(s)}${pointsSVG(s)}</g></g></svg>`;
}
function redraw(fast) {
  const s = A().S.stem, w = document.getElementById('water'); if (!w) return;
  w.setAttribute('d', liveD(s, fast ? 9 : 4));
  const sp = document.getElementById('spine'); if (sp) sp.innerHTML = fast ? '' : spineSVG(s) + pointsSVG(s);
}
let raf = 0;
const redrawSoon = () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; redraw(true); }); };

// ── hit test: the drop or pour under a point ──
function hit(x, y) {
  const s = A().S.stem, m = cr.model; let best = null, bd = Infinity;
  m.drops.forEach((d, i) => { const r = 0.5 * s * d.w, g = Math.hypot(x - d.x, y - d.y) - r; if (g < 10 && g < bd) { bd = g; best = { type: 'drop', i }; } });
  m.pours.forEach((p, i) => p.pts.forEach((q, j) => { const r = 0.5 * s * q.w * 0.8, g = Math.hypot(x - q.x, y - q.y) - r; if (g < 10 && g < bd) { bd = g; best = { type: 'pour', i, j }; } }));
  return best;
}
// a pour's width along its length: as wide as the drop it leaves, thinning to a tail
const taper = (w0, t) => w0 * (1 - 0.62 * Math.pow(Math.max(0, (t - 0.35) / 0.65), 1.6));
function shapePour(p, w0) {
  const cum = [0]; for (let i = 1; i < p.raw.length; i++) cum.push(cum[i - 1] + Math.hypot(p.raw[i][0] - p.raw[i - 1][0], p.raw[i][1] - p.raw[i - 1][1]));
  const L = cum[cum.length - 1] || 1;
  p.pts = p.raw.map((q, i) => ({ x: r1(q[0]), y: r1(q[1]), w: Math.round(taper(w0, cum[i] / L) * 1000) / 1000 }));
}

function toFont(e) {
  const g = document.getElementById('cg'), svg = document.getElementById('csvg'), pt = svg.createSVGPoint();
  pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(g.getScreenCTM().inverse()); return [p.x, p.y];
}
function bindCanvas(root) {
  const svg = root.querySelector('#csvg'); if (!svg) return;
  svg.style.touchAction = 'none';
  svg.onpointerdown = e => {
    if (e.button && e.button !== 0) return;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    const [x, y] = toFont(e), m = cr.model, h = hit(x, y), size = SIZES[cr.size][1];
    svg.setPointerCapture(e.pointerId);
    if (cr.tool === 'erase') { if (h) { snapshot(); if (h.type === 'drop') m.drops.splice(h.i, 1); else m.pours.splice(h.i, 1); done(); } return; }
    if (cr.tool === 'drop' || cr.tool === 'move') {
      if (h) { snapshot(); const o = h.type === 'drop' ? [{ ...m.drops[h.i] }] : m.pours[h.i].pts.map(q => ({ ...q })); cr.drag = { kind: 'move', h, x, y, o, moved: false }; return; }
      if (cr.tool === 'drop') { snapshot(); m.drops.push({ x: r1(x), y: r1(y), w: size }); cr.drag = { kind: 'move', h: { type: 'drop', i: m.drops.length - 1 }, x, y, o: [{ ...m.drops[m.drops.length - 1] }], moved: true }; redraw(true); }
      return;
    }
    if (cr.tool === 'bend') {
      if (!h || h.type !== 'pour') return;
      snapshot(); const P = m.pours[h.i].pts, cum = [0];
      for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y));
      cr.drag = { kind: 'bend', i: h.i, j: h.j, x, y, o: P.map(q => ({ ...q })), cum };
      return;
    }
    if (cr.tool === 'pour') {
      snapshot();
      let start = [x, y], w0 = size;
      if (h && h.type === 'drop') { const d = m.drops[h.i]; start = [d.x, d.y]; w0 = d.w; }
      else if (h && h.type === 'pour') { const q = m.pours[h.i].pts[h.j]; start = [q.x, q.y]; w0 = q.w; }
      const p = { raw: [start], pts: [] }; m.pours.push(p); shapePour(p, w0);
      cr.drag = { kind: 'pour', p, w0 };
    }
  };
  svg.onpointermove = e => {
    const dr = cr.drag; if (!dr) return;
    const [x, y] = toFont(e), m = cr.model;
    if (dr.kind === 'move') {
      const dx = x - dr.x, dy = y - dr.y; if (Math.hypot(dx, dy) > 2) dr.moved = true;
      if (dr.h.type === 'drop') { const d = m.drops[dr.h.i]; d.x = r1(dr.o[0].x + dx); d.y = r1(dr.o[0].y + dy); }
      else m.pours[dr.h.i].pts.forEach((q, k) => { q.x = r1(dr.o[k].x + dx); q.y = r1(dr.o[k].y + dy); });
    } else if (dr.kind === 'bend') {
      const dx = x - dr.x, dy = y - dr.y, P = m.pours[dr.i].pts, c0 = dr.cum[dr.j], R = Math.max(80, 0.22 * dr.cum[dr.cum.length - 1]);
      P.forEach((q, k) => { const f = Math.exp(-Math.pow((dr.cum[k] - c0) / R, 2)); q.x = r1(dr.o[k].x + dx * f); q.y = r1(dr.o[k].y + dy * f); });
    } else if (dr.kind === 'pour') {
      const last = dr.p.raw[dr.p.raw.length - 1];
      if (Math.hypot(x - last[0], y - last[1]) < 8) return;
      dr.p.raw.push([x, y]); shapePour(dr.p, dr.w0);
    }
    redrawSoon();
  };
  svg.onpointerup = svg.onpointercancel = () => {
    const dr = cr.drag; cr.drag = null; if (!dr) return;
    if (dr.kind === 'pour') {
      const p = dr.p;
      if (p.raw.length < 3) { cr.model.pours.pop(); if (!dr.p.raw.length || true) { const [x, y] = p.raw[0]; if (!hit(x, y)) cr.model.drops.push({ x: r1(x), y: r1(y), w: dr.w0 }); } }
      else delete p.raw;
    }
    if (dr.kind === 'move' && !dr.moved && cr.tool === 'drop' && dr.h.type === 'drop') { cr.undo.pop(); }
    done();
  };
  svg.onwheel = e => {
    const [x, y] = toFont(e), h = hit(x, y); if (!h) return;
    e.preventDefault(); snapshot(); const k = e.deltaY < 0 ? 1.07 : 1 / 1.07;
    if (h.type === 'drop') cr.model.drops[h.i].w = Math.max(0.25, Math.min(3.5, cr.model.drops[h.i].w * k));
    else cr.model.pours[h.i].pts.forEach(q => { q.w = Math.max(0.15, Math.min(3, q.w * k)); });
    cr.undo.length > 1 && JSON.stringify(cr.undo[cr.undo.length - 1]) === JSON.stringify(cr.undo[cr.undo.length - 2]) && cr.undo.pop();
    redrawSoon(); clearTimeout(cr.wheelT); cr.wheelT = setTimeout(done, 250);
  };
}
function done() { cr.model.pours.forEach(p => { delete p.raw; }); cr.result = null; persist(); A().renderRoom(); }

// ── interpret, and add to Aqua ──
function interpret() {
  const r = E.waterInterpret(cr.model, { neat: cr.neat });
  cr.result = r; cr.tidied = null; cr.spine = r.ok; A().renderRoom();
}
// Tidy: try every neatness, keep the calmest drawing that still follows the water closely
function tidy() {
  const before = cr.result && cr.result.ok ? cr.result.points : null;
  let best = null, bestScore = Infinity;
  for (const neat of [1, 0.85, 0.7, 0.55, 0.4, 0.25]) {
    const r = E.waterInterpret(cr.model, { neat }); if (!r.ok) continue;
    const score = r.points + 10 * Math.max(0, r.dev - 3);
    if (score < bestScore) { bestScore = score; best = r; }
  }
  if (!best) { interpret(); return; }
  cr.neat = best.neat; cr.result = best; cr.spine = true; cr.tidied = { before, after: best.points, dev: best.dev }; persist(); A().renderRoom();
}
function addToAqua() {
  if (!cr.result || !cr.result.ok || !cr.ch) return;
  const st = status(), cat = (window.AquaDoc.categoryOf && D.categoryOf(cr.ch)) || null;
  const rec = { kind: 'water', water: clone(cr.model), masters: { black: cr.result.black, light: cr.result.light }, neat: cr.result.neat, use: true, strokes: [], shape: 'rr' };
  if (st.kind === 'editing' && D.newGlyphs()[cr.key].ligatureOf) rec.liga = cr.liga;
  let key = cr.key;
  if (st.kind === 'editing') { D.updateNewGlyph(key, rec, true, `Pour ${D.newGlyphs()[key].name} again`); }
  else if (st.kind === 'liga') {
    const name = uniqueName(ligaName(cr.ch));
    key = name; D.addNewGlyph(key, Object.assign(rec, { ch: nextAltChar(), name, ligatureOf: cr.ch, liga: cr.liga, category: 'Ligatures' }));
  }
  else if (st.kind === 'exists' && cr.mode === 'variation') {
    const alt = nextAltChar(), name = `${baseName(cr.ch)}.alt${altsOf(cr.ch).length + 1}`;
    key = name; D.addNewGlyph(key, Object.assign(rec, { ch: alt, name, alternateOf: cr.ch, category: cat }));
  } else {
    key = cr.ch; const name = st.kind === 'exists' ? baseName(cr.ch) : (cr.ch.length === 1 && /\w/.test(cr.ch) ? cr.ch : 'uni' + cr.ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0'));
    D.addNewGlyph(key, Object.assign(rec, { ch: cr.ch, name, category: cat }));
  }
  cr.key = key; persist();
  A().S.saved = key; A().renderTop(); A().renderRoom();
}
function open(key) {
  const g = D.newGlyphs()[key]; if (!g || g.kind !== 'water') return;
  cr.key = key; cr.ch = g.ligatureOf || g.alternateOf || g.ch; cr.mode = g.alternateOf ? 'variation' : 'replace'; cr.liga = g.liga || 'always';
  cr.model = clone(g.water); cr.undo = []; cr.redo = []; cr.result = null; cr.spine = false; persist();
}
function fresh() { const keep = { size: cr.size, tool: cr.tool, ref: cr.ref }; Object.assign(cr, blank(), keep, { undo: [], redo: [], result: null, spine: false }); persist(); }

// ── the room ──
function room(root) {
  const { S, esc, glyphSVG } = A(), s = S.stem;
  root.classList.add('three', 'create');
  const st = status(), m = cr.model, n = m.drops.length + m.pours.length, res = cr.result;
  const mine = Object.entries(D.newGlyphs()).filter(([, g]) => g.kind === 'water');
  const tool = (k, name) => `<div class="t ${cr.tool === k ? 'on' : ''}" data-tool="${k}" title="${HINT[k]} (${Object.keys(KEYS).find(c => KEYS[c] === k).toUpperCase()})">${ICON[k]}${name}</div>`;
  const wt = w => { const d = res && res.ok ? E.waterOutline({ masters: res }, w.stem) : liveD(w.stem, 6); return `<div class="wt ${w.stem === s ? 'on' : ''}" data-stem="${w.stem}">${d ? `<svg viewBox="-150 -800 1000 1080"><g transform="scale(1,-1)"><path d="${d}" fill-rule="nonzero"/></g></svg>` : '<svg viewBox="0 0 10 10"></svg>'}<small>${w.name}</small></div>`; };
  root.innerHTML = `
    <aside class="side">
      <h6>What are you making?</h6>
      <input class="search" id="cr-ch" placeholder="A glyph, U+0040, or fi for a ligature" value="${esc(cr.ch)}" maxlength="12" autocomplete="off">
      <p class="small sub cr-status ${st.kind}" id="cr-status">${esc(st.text)}</p>
      ${st.kind === 'liga' || (st.kind === 'editing' && isLiga(cr.ch)) ? `<div class="seg s" id="cr-liga"><b class="${cr.liga !== 'asked' ? 'on' : ''}" data-liga="always" title="Like f + i: every text uses it">Always</b><b class="${cr.liga === 'asked' ? 'on' : ''}" data-liga="asked" title="A conceptual ligature: only when a text asks for it">When asked</b></div>
      <p class="small sub" style="margin:8px 0 12px">${cr.liga === 'asked' ? 'Conceptual: off in ordinary text, on when switched on (the Test room has the switch; in the font, discretionary ligatures).' : 'On in every text, like the classic fi (in the font, standard ligatures).'}</p>` : ''}
      ${st.kind === 'exists' ? `<div class="seg s" id="cr-mode"><b class="${cr.mode === 'variation' ? 'on' : ''}" data-mode="variation">A variation</b><b class="${cr.mode === 'replace' ? 'on' : ''}" data-mode="replace">Replace it</b></div>` : ''}
      <h6>Reference behind</h6>
      <div class="row"><label>Strength</label><input type="range" min="0" max="0.4" step="0.02" value="${cr.ref}" id="cr-ref"><div class="v">${Math.round(cr.ref * 250)}%</div></div>
      <h6>Poured so far</h6>
      <div class="matrix">${mine.map(([k, g]) => `<div class="c gen ${k === cr.key ? 'on' : ''}" data-open="${esc(k)}" title="${esc(g.name)}">${glyphSVG(g.ch, s, { box: 'metrics', pad: 4 })}</div>`).join('')}<div class="c gen plus" data-act="fresh" title="A new, empty canvas">+</div></div>
      ${mine.length ? '' : '<p class="small sub">Nothing yet. What you add to Aqua from here shows up in this list, to open again.</p>'}
    </aside>
    <div class="canvas" id="canvas">${canvasSVG(s)}
      <div class="crumb"><b>Create${cr.ch ? ' · ' + esc(cr.ch) : ''}</b> &nbsp;·&nbsp; ${E.weightName(s)} &nbsp;·&nbsp; ${m.drops.length} drop${m.drops.length === 1 ? '' : 's'}, ${m.pours.length} pour${m.pours.length === 1 ? '' : 's'}${res && res.ok ? ' · interpreted' : ''}</div>
      <div class="hint">${HINT[cr.tool]}</div>
      <div class="tools" id="tools">${tool('drop', 'Drop')}${tool('pour', 'Pour')}${tool('bend', 'Bend')}${tool('move', 'Move')}${tool('erase', 'Erase')}</div>
      ${n ? '' : `<div class="cr-empty">${cr.ch ? 'Tap to drop water.' : 'Say what you are making, on the left.<br>Then tap to drop water.'}</div>`}
    </div>
    <aside class="insp" id="insp">
      ${A().weightPicker()}
      <h6>Drop size</h6>
      <div class="seg w" id="cr-size">${SIZES.map(([name], i) => `<b class="${cr.size === i ? 'on' : ''}" data-size="${i}">${name}</b>`).join('')}</div>
      <p class="small sub" style="margin:-6px 0 12px">Sizes follow the weight: a Medium drop is a little wider than the stem, at every weight. Scroll over a drop or a pour to grow or shrink it.</p>
      <h6>Surface tension</h6>
      <div class="row"><label>Melt</label><input type="range" min="0" max="1" step="0.05" value="${m.tension == null ? 0.5 : m.tension}" id="cr-ten"><div class="v">${Math.round((m.tension == null ? 0.5 : m.tension) * 100)}</div></div>
      <p class="small sub" style="margin:-6px 0 12px">How far apart two drops can be and still pull into one, and how full the neck between them is.</p>
      <h6>Light to Black</h6>
      <div class="btn pri ${n ? '' : 'off'}" id="cr-interpret">Interpret · find the spine</div>
      <div class="row"><label>Points</label><input type="range" min="0" max="1" step="0.05" value="${cr.neat}" id="cr-neat"><div class="v" style="width:64px">${cr.neat < 0.3 ? 'faithful' : cr.neat > 0.7 ? 'neat' : 'balanced'}</div></div>
      ${res ? (res.ok ? `<div class="banner ok cr-res"><span>✓</span><span>Works in every weight. ${res.points} points${res.counters ? `, ${res.counters} counter${res.counters > 1 ? 's' : ''}` : ''}, the same at Light and Black.</span></div>
        <p class="small sub" style="margin:0 0 6px">${cr.tidied ? `Tidied${cr.tidied.before ? `: ${cr.tidied.before} points down to ${cr.tidied.after}` : ''}, ` : ''}never more than ${res.dev} units off the water. Points sit on every outer edge with level handles.</p>
        <div class="btn" id="cr-tidy" title="Tries every setting and keeps the calmest drawing that still follows the water">Tidy up · fewer, cleaner points</div>
        <label class="small cr-tog"><input type="checkbox" id="cr-spine" ${cr.spine ? 'checked' : ''}> Show the spine and the points</label>
        <div class="btn pri ${cr.ch ? '' : 'off'}" id="cr-add">${status().kind === 'editing' ? 'Update in Aqua' : 'Add to Aqua'}</div>
        ${cr.ch ? '' : '<p class="small sub">Say what it is first, on the left.</p>'}`
        : `<div class="banner bad cr-res"><span>!</span><span>${A().esc(res.why)}</span></div>`) : '<p class="small sub" style="margin:8px 0 0">Interpret reads the water as a spine with flesh on it, then draws it at Light and at Black with the same points, so every weight between them is a clean blend.</p>'}
      ${A().S.saved && A().S.saved === cr.key && res && res.ok ? `<p class="small sub">In Aqua as <b>${esc(D.newGlyphs()[cr.key] ? D.newGlyphs()[cr.key].name : '')}</b>. It is in every room now: the Glyphs, Test, the font build.</p><div class="btn" id="cr-edit">Edit its points in Glyphs</div>` : ''}
      <h6>Canvas</h6>
      <div class="btnrow"><span class="btn inline ${cr.undo.length ? '' : 'off'}" id="cr-undo">Undo</span><span class="btn inline ${cr.redo.length ? '' : 'off'}" id="cr-redo">Redo</span><span class="btn inline ${n ? '' : 'off'}" id="cr-clear">Clear</span></div>
    </aside>
    <div class="bottom">
      ${E.WEIGHTS.map(wt).join('')}
      <div class="note">${res && res.ok ? 'Interpreted: these are the real Light, Regular and Black, blended from two matched drawings.' : 'Live water at each weight. Interpret to make it a glyph that blends.'}</div>
    </div>`;
  A().bindWeightPicker(root);
  const chIn = root.querySelector('#cr-ch');
  chIn.oninput = () => {
    const v = parseTyped(chIn.value); if (v === cr.ch) return;
    cr.ch = v; if (cr.key && D.newGlyphs()[cr.key] && (D.newGlyphs()[cr.key].ligatureOf || D.newGlyphs()[cr.key].alternateOf || D.newGlyphs()[cr.key].ch) !== v) cr.key = null;
    persist();
    const s2 = status(); root.querySelector('#cr-status').textContent = s2.text;
    const ref = root.querySelector('#ref'); if (ref) ref.innerHTML = refSVG(S.stem);
    clearTimeout(cr.chT); cr.chT = setTimeout(() => { const pos = chIn.selectionStart; A().renderRoom(); const i = document.getElementById('cr-ch'); if (i) { i.focus(); try { i.setSelectionRange(pos, pos); } catch {} } }, 700);
  };
  chIn.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') { chIn.blur(); A().renderRoom(); } };
  root.querySelectorAll('#cr-liga [data-liga]').forEach(b => b.onclick = () => { cr.liga = b.dataset.liga; persist(); if (cr.key && D.newGlyphs()[cr.key] && D.newGlyphs()[cr.key].ligatureOf) D.updateNewGlyph(cr.key, { liga: cr.liga }, true, 'Ligature setting'); A().renderRoom(); });
  const neat = root.querySelector('#cr-neat'); neat.onchange = () => { cr.neat = +neat.value; persist(); if (cr.result) interpret(); else A().renderRoom(); };
  const td = root.querySelector('#cr-tidy'); if (td) td.onclick = tidy;
  root.querySelectorAll('#cr-mode [data-mode]').forEach(b => b.onclick = () => { cr.mode = b.dataset.mode; persist(); A().renderRoom(); });
  const ref = root.querySelector('#cr-ref'); ref.oninput = () => { cr.ref = +ref.value; ref.nextElementSibling.textContent = Math.round(cr.ref * 250) + '%'; persist(); document.getElementById('ref').innerHTML = refSVG(S.stem); };
  root.querySelectorAll('[data-open]').forEach(b => b.onclick = () => { open(b.dataset.open); A().renderRoom(); });
  root.querySelectorAll('[data-act="fresh"]').forEach(b => b.onclick = () => { fresh(); A().renderRoom(); });
  root.querySelector('#tools').onclick = e => { const t = e.target.closest('[data-tool]'); if (!t) return; cr.tool = t.dataset.tool; persist(); A().renderRoom(); };
  root.querySelectorAll('#cr-size [data-size]').forEach(b => b.onclick = () => { cr.size = +b.dataset.size; persist(); A().renderRoom(); });
  const ten = root.querySelector('#cr-ten');
  ten.oninput = () => { if (!cr.tenSnap) { snapshot(); cr.tenSnap = true; } cr.model.tension = +ten.value; ten.nextElementSibling.textContent = Math.round(+ten.value * 100); redrawSoon(); };
  ten.onchange = () => { cr.tenSnap = false; done(); };
  root.querySelector('#cr-interpret').onclick = () => { if (n) interpret(); };
  const add = root.querySelector('#cr-add'); if (add) add.onclick = addToAqua;
  const ed = root.querySelector('#cr-edit'); if (ed) ed.onclick = () => { const g = D.newGlyphs()[cr.key]; if (g) A().setGlyph(g.ch); };
  const sp = root.querySelector('#cr-spine'); if (sp) sp.onchange = () => { cr.spine = sp.checked; A().renderRoom(); };
  root.querySelector('#cr-undo').onclick = undo; root.querySelector('#cr-redo').onclick = redo;
  root.querySelector('#cr-clear').onclick = () => { if (!n) return; snapshot(); cr.model.drops = []; cr.model.pours = []; done(); };
  root.querySelectorAll('.bottom .wt').forEach(w => w.onclick = () => A().setStem(+w.dataset.stem));
  bindCanvas(root);
}
function keydown(e) {
  if (A().S.room !== 'Create') return false;
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName), mod = e.metaKey || e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'z') { if (e.shiftKey) redo(); else undo(); return true; }
  if (typing || mod) return false;
  const k = e.key.toLowerCase();
  if (KEYS[k]) { cr.tool = KEYS[k]; persist(); A().renderRoom(); return true; }
  if (e.key === '[' || e.key === ']') { cr.size = Math.max(0, Math.min(SIZES.length - 1, cr.size + (e.key === ']' ? 1 : -1))); persist(); A().renderRoom(); return true; }
  if (k === 'i') { interpret(); return true; }
  if (k === 't') { tidy(); return true; }
  return false;
}
window.AquaCreate = { room, keydown, state: cr, interpret, tidy, addToAqua, open, fresh, undo, redo };
})();
