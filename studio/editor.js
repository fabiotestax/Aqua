// Aqua Studio — the Glyphs room with editing. Select points one at a time, with Shift, or by
// dragging a rectangle; drag them together, nudge them with the arrow keys, rotate or scale
// them; add a point on the outline, remove points; measure; hold Space to look around.
// Light and Black move together unless unlinked. Every change is undoable and kept in the
// document (AquaDoc); it shows in every room and on the export sheet.
(() => {
'use strict';
const E = window.AquaEngine, D = window.AquaDoc, AU = window.AquaAudit, H = window.AquaHealth;
const A = () => window.AquaStudio;
const GUIDES = [['Tall letters', 751], ['Capitals', 715], ['Small letters', 521], ['Middle', 268], ['Baseline', 0], ['Tails', -230]];
const guidesFor = ch => GUIDES.map(([n, y]) => n === 'Middle' ? [n, Math.round(0.515 * (ch === 'B' ? 715 : 521))] : [n, y]);
const SNAP_Y = [751, 715, 528, 521, 7, 0, -7, -230];
const ed = { tool: 'select', sel: new Set(), linked: false, brush: 40, swell: 3, swellAll: true, sm: { v: 0.35, grid: 2, auto: false }, compare: false, variant: 0, zoom: 1, pan: [0, 0], glyph: null, view: null,
             space: false, marquee: null, measure: null, ghosts: true, context: 'no', marks: true, preview: false };
const r1 = v => Math.round(v * 10) / 10, r0 = v => Math.round(v);
const ICON = {
  select: '<svg viewBox="0 0 20 20"><path d="M4 3l12 7-5 1-3 5z"/></svg>',
  addpoint: '<svg viewBox="0 0 20 20"><path d="M3 14c4-9 10-9 14 0" /><circle cx="10" cy="7.3" r="2.4"/><path d="M10 3v2M10 10v2"/></svg>',
  move: '<svg viewBox="0 0 20 20"><path d="M10 3v14M3 10h14M7 6l3-3 3 3M7 14l3 3 3-3"/></svg>',
  nudge: '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="3"/><path d="M10 2v3M10 15v3M2 10h3M15 10h3"/></svg>',
  measure: '<svg viewBox="0 0 20 20"><path d="M3 15L15 3M5 13l1 1M8 10l1 1M11 7l1 1"/></svg>',
  smooth: '<svg viewBox="0 0 20 20"><path d="M3 12c2-5 4-5 7 0s5 5 7 0"/></svg>',
  swell: '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7" stroke-dasharray="2.2 2"/><path d="M10 7v6M7 10h6"/></svg>',
  compare: '<svg viewBox="0 0 20 20"><rect x="3" y="4" width="6" height="12"/><rect x="11" y="4" width="6" height="12"/></svg>'
};
const TOOLS = [['select', 'Select', 'V · click, Shift-click, or drag a rectangle to select points; drag them to move'],
               ['addpoint', 'Add point', 'A · click on the outline to add a point there'],
               ['move', 'Move', 'M · drag to move the whole letter'],
               ['nudge', 'Nudge', 'N · arrow keys move the selection one unit, Shift for ten'],
               ['measure', 'Measure', 'R · drag between two places to measure'],
               ['smooth', 'Smooth', 'S · as Illustrator\'s Simplify: slide from closer to the drawing to smoother with fewer points; every point lands on the grid; Enter keeps it, Esc lets it go'],
               ['swell', 'Grow / shrink', 'B · a round brush: click or drag to grow the letter where it passes, Alt to shrink, double-click for a stronger push'],
               ['compare', 'Compare', 'C · show the letter before your changes, in red']];

// As in a font editor with three masters: you edit the drawing of the weight on screen. Between
// the masters (a thickness that is none of the three), or with 'all weights' on, a move goes to all.
const masterAt = s => Math.abs(s - 53) < 0.5 ? 'light' : Math.abs(s - 78) < 0.5 ? 'regular' : Math.abs(s - 106) < 0.5 ? 'black' : null;
const which = s => ed.linked || !masterAt(s) ? 'all' : masterAt(s);
const NAMES = { light: 'Light', regular: 'Regular', black: 'Black' };
const whichName = s => which(s) === 'all' ? 'every weight' : NAMES[which(s)] + ' only';
function flatNodes(d) { const out = []; E.parsePath(d).forEach((sub, si) => sub.forEach((seg, j) => out.push({ p: seg[0], sub: si, first: j === 0 }))); return out; }
function outlineNow(ch, s) { const r = smoothing(ch); return r ? E.makeMaster(r.black, r.light)(s) : E.outline(ch, s, ed.variant); }
const smoothing = ch => ed.tool === 'smooth' && ed.sm.r && ed.sm.ch === ch ? ed.sm.r : null;
// Each point's two handles as the outline has them now: 'out' leaves the point along the next
// segment, 'in' arrives along the previous one. A straight segment has no handle on that side.
function handlesOf(d) { const out = []; E.parsePath(d).forEach(sub => { const n = sub.length; sub.forEach((seg, j) => { const prev = sub[(j + n - 1) % n];
  out.push({ p: seg[0], out: seg[4] === 'C' ? seg[1] : null, in: prev[4] === 'C' ? prev[2] : null }); }); }); return out; }
function handlesSVG(d, v) {
  if (ed.preview || !ed.sel.size || ed.sel.size > 12) return '';
  const H = handlesOf(d), R = 5 / v.k, SW = 1.3 / v.k;
  return [...ed.sel].map(i => { const h = H[i]; if (!h) return ''; return ['in', 'out'].map(side => h[side] ? `<line class="hline" x1="${r1(h.p[0])}" y1="${r1(h.p[1])}" x2="${r1(h[side][0])}" y2="${r1(h[side][1])}" style="stroke-width:${r1(SW)}"/><rect class="handle" data-i="${i}" data-side="${side}" x="${r1(h[side][0] - R)}" y="${r1(h[side][1] - R)}" width="${r1(2 * R)}" height="${r1(2 * R)}" style="stroke-width:${r1(SW)}"/>` : '').join(''); }).join('');
}
function togglePreview() {
  ed.preview = !ed.preview;
  const cv = document.getElementById('canvas'); if (cv) cv.classList.toggle('clean', ed.preview);
  const b = document.getElementById('previewbtn'); if (b) { b.classList.toggle('on', ed.preview); b.innerHTML = ed.preview ? 'Back to editing' : 'Preview'; }
  redrawCanvas();
}
function outlineBefore(ch, s) { const keep = E.getDoc(); E.setDoc(null); const d = E.outline(ch, s); E.setDoc(keep); return d; }
function where(p) { for (const [n, y] of GUIDES) if (n !== 'Middle' && Math.abs(p[1] - y) <= 12) return 'on ' + n; if (Math.abs(p[1] - 528) <= 12) return 'just over Small letters'; if (Math.abs(p[1] + 7) <= 12) return 'just under the Baseline'; return null; }
const selList = () => [...ed.sel].sort((a, b) => a - b);

// ── the room ──
// the letters in order, each poured variation right after the glyph it varies, ligatures last
function letterOrder() {
  const base = E.allChars().filter(c => { const ng = E.newGlyphFor(c); return !ng || (ng.kind === 'water' && !ng.alternateOf && !ng.ligatureOf); });
  const out = [];
  // variations live inside their glyph (under "Variations of"), never as tiles of their own
  for (const c of base) out.push(c);
  for (const c of E.allChars()) { const ng = E.newGlyphFor(c); if (ng && ng.kind === 'water' && ng.ligatureOf) out.push(c); }
  return out;
}
// In text: which of a glyph's drawings the text uses. As drawn, one picked (the rest archived:
// kept here, left out of the text and the font), or several taking turns.
function inTextPanel(ch) {
  const P = pouredKeys(ch); if (!P.length) return '';
  const { esc, shown } = A(), t = D.inText(ch), mode = t ? t.mode : 'as';
  const opts = [['base', `the original ${shown(ch)}`]].concat(P.map(([k, g]) => [k, g.name]));
  const on = id => mode === 'one' ? t.pick === id : mode === 'turns' ? (t.picks || []).includes(id) : id === 'base';
  return `<h6>In text</h6>
    <div class="seg s intext" id="intext"><b class="${mode === 'as' ? 'on' : ''}" data-m="as" title="The original in text; variations only as font alternates">As drawn</b><b class="${mode === 'one' ? 'on' : ''}" data-m="one" title="One drawing everywhere; the others archived">Anchor one</b><b class="${mode === 'turns' ? 'on' : ''}" data-m="turns" title="Several drawings take turns through a line">Take turns</b></div>
    ${mode === 'as' ? `<p class="small sub" style="margin:6px 0 10px">Text uses the original. Variations go into the font as alternates you can switch on.</p>` : `<div class="itlist">${opts.map(([id, name], i) => `<div class="itrow ${on(id) ? 'on' : ''}" data-it="${esc(id)}"><i>${mode === 'one' ? (on(id) ? '●' : '○') : (on(id) ? '☑' : '☐')}</i><span>${esc(name)}</span><span>${on(id) ? (mode === 'turns' ? `turn ${(t.picks || []).indexOf(id) + 1}` : 'in text') : 'archived'}</span></div>`).join('')}</div>
    <p class="small sub" style="margin:6px 0 10px">${mode === 'one' ? 'Only the one with ● appears in text and in the font. The others stay here, archived, to bring back any time.' : 'Ticked ones take turns in order through a line (in the font, each one follows the last). Unticked ones are archived.'}</p>`}`;
}
function pouredKeys(ch) { const all = E.newGlyphs(); return Object.keys(all).filter(k => all[k].kind === 'water' && all[k].use !== false && all[k].alternateOf === ch).map(k => [k, all[k]]); }
function pouredOf(ch) { return Object.values(E.newGlyphs()).filter(g => g.kind === 'water' && g.use !== false && g.alternateOf === ch); }
function baseOf(ch) { const ng = E.newGlyphFor(ch); return ng && ng.alternateOf ? ng.alternateOf : null; }
function room(root) {
  const { S, glyphSVG, weightPicker, bindWeightPicker, esc, shown, setStem, setGlyph } = A();
  root.classList.add('three');
  const ch = S.glyph, s = S.stem;
  if (ed.glyph !== ch) { ed.glyph = ch; ed.sel = new Set(); ed.variant = D.used(ch); ed.zoom = 1; ed.pan = [0, 0]; ed.compare = false; ed.measure = null; }
  const vars = D.variants(ch); if (ed.variant >= vars.length) ed.variant = 0;
  const g = E.glyph(ch, s), d = outlineNow(ch, s), nodes = flatNodes(d), b = E.bbox(d);
  for (const i of [...ed.sel]) if (i >= nodes.length) ed.sel.delete(i);
  const tool = (key, name, title) => `<div class="t ${ed.tool === key || (key === 'compare' && ed.compare) ? 'on' : ''}" data-tool="${key}" title="${name} · ${title}">${ICON[key]}<span>${name}</span></div>`;
  const cats = D.categories();
  root.innerHTML = `
    <aside class="side">
      <input class="search" placeholder="Search letters…" value="${esc(S.search)}" id="search">
      <h6>Letters</h6>
      <div class="matrix" id="matrix">${letterOrder().map(c => {
        const h = S.health[c].colour, hide = S.search && !c.toLowerCase().includes(S.search.toLowerCase()) && !(E.GNAME[c] || '').includes(S.search.toLowerCase());
        const mark = D.hasEdits(c) || D.hasMaster(c) ? '<i class="edited" title="changed in this session"></i>' : '';
        const poured = E.kindOf(c) === 'water';
        const nv = pouredOf(c).length + Math.max(0, D.variants(c).length - 1);
        return `<div class="c h-${h} ${c === ch || baseOf(ch) === c ? 'on' : ''} ${hide ? 'hide' : ''} ${poured ? 'poured' : ''}" data-ch="${esc(c)}" title="${esc(shown(c))}${poured ? ' · poured in Water' : ''}${nv ? ` · ${nv + 1} variations` : ''} · ${H.LABEL[h]}">${glyphSVG(c, s, { box: 'metrics', pad: 4 })}${mark}${nv ? `<i class="vbadge">${nv + 1}</i>` : ''}</div>`; }).join('')}
        ${Object.keys(D.newGlyphs()).filter(k => D.newGlyphs()[k].kind !== 'water').map(k => { const ng = D.newGlyphs()[k]; return `<div class="c gen" data-new="${esc(k)}" title="${esc(ng.name)} · from drops${ng.use === false ? ' · draft' : ''}">${ng.strokes.length ? glyphSVG(ng.ch, s, { box: 'metrics', pad: 4, d: E.dropsOutline(ng, s), fill: 'nonzero' }) : `<b>${esc(ng.ch || '?')}</b>`}</div>`; }).join('')}
        <div class="c gen plus" data-act="newletter" title="Start a new letter (Cmd/Ctrl+N)">+</div></div>
      <div class="key"><i style="background:var(--ok)"></i>looks good &nbsp; <i style="background:var(--warn)"></i>needs a look &nbsp; <i style="background:var(--bad)"></i>not Aqua &nbsp; <i style="background:var(--blue)"></i>changed &nbsp; <i style="border:1.5px dashed var(--blue)"></i>from drops</div>
      <h6>Variations of ${shown(ch)}</h6>
      <div id="vars">${vars.map((v, i) => `<div class="var ${i === ed.variant ? 'on' : ''}" data-var="${i}"><span>${esc(v.name)}</span><span>${i === D.used(ch) ? 'in text' : ''}</span></div>`).join('')}
      ${pouredOf(ch).map(g => `<div class="var poured ${E.isArchived(g.ch) ? 'arch' : ''}" data-goto="${esc(g.ch)}" title="${g.draft ? 'Claude\u2019s draft: ' + esc(g.desc || '') + '. Pick it in In text to use it' : g.builtin ? 'Part of Aqua: the letter as water' : 'Poured in the Create room'}"><span>${esc(g.name)}</span><span>${E.isArchived(g.ch) ? 'archived · ' : ''}${g.draft ? 'draft' : g.builtin ? 'water' : 'poured'} ›</span></div>`).join('')}
      ${baseOf(ch) ? `<div class="var poured" data-goto="${esc(baseOf(ch))}"><span>‹ back to ${esc(shown(baseOf(ch)))}</span><span>original</span></div>` : ''}
      <div class="var new" data-act="newvar"><span>+ New variation</span><span></span></div>
      ${E.kindOf(ch) === 'water' && E.newGlyphFor(ch).water ? `<div class="var new" data-act="reopen"><span>Open in Water to pour again</span><span></span></div>` : `<div class="var new" data-act="pourvar"><span>+ Pour a variation in Water</span><span></span></div>`}</div>
      ${vars.length > 1 && ed.variant !== D.used(ch) ? `<div class="btn" data-act="usevar" style="margin-top:4px">Use this one in text</div>` : ''}
      ${inTextPanel(baseOf(ch) || ch)}
      ${ed.variant > 0 ? `<div class="btn" data-act="delvar" style="margin-top:4px">Remove this variation</div>` : ''}
      <h6 style="margin-top:18px">Category</h6>
      <select class="sel" id="cat">${cats.map(c => `<option ${D.categoryOf(ch) === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
    </aside>
    <div class="canvas ${ed.space ? 'grab' : ''} ${ed.preview ? 'clean' : ''} tool-${ed.tool}" id="canvas">${canvasSVG(ch, s, d, nodes, g)}
      <button class="previewbtn ${ed.preview ? 'on' : ''}" id="previewbtn" title="See the letter big and clean, without points or guides (P)">${ed.preview ? 'Back to editing' : 'Preview'}</button>
      <div class="crumb"><b>${shown(ch)}</b>${ed.variant ? ' · ' + esc(vars[ed.variant].name) : ''} &nbsp;·&nbsp; ${E.weightName(s)} &nbsp;·&nbsp; ${nodes.length} points &nbsp;·&nbsp; ${A().KIND[g.kind].toLowerCase()}${D.hasMaster(ch) ? ({ simplified: ' · redrawn with fewer points', tidied: ' · tidied', water: ' · reshaped in water', smoothed: ' · smoothed' }[E.masterPair(ch).source] || ' · drawing brought in') : ''}</div>
      ${guidesFor(ch).map(([n, y]) => `<div class="pill ${n === 'Middle' ? 'faint' : ''}" data-y="${y}">${n}</div>`).join('')}
      <div class="hint" id="hint">${hintFor()}</div>
      <div class="tools compact" id="tools"><div class="seg s modeseg" title="W · the same letter, edited point by point or in water"><b class="on">Points</b><b data-mode="water">Water</b></div><i class="tsep"></i>${TOOLS.map(([k, n, t]) => tool(k, n, t)).join('')}</div>
      <div class="preview">
        <div class="pv"><div class="box">${glyphSVG(ch, s, { box: 'metrics', d })}</div>Final</div>
        <div class="pv blur"><div class="box">${glyphSVG(ch, s, { box: 'metrics', d })}</div>Squint</div>
        <div class="pv neg"><div class="box">${glyphSVG(ch, s, { box: 'metrics', d })}</div>Negative</div>
      </div>
    </div>
    <aside class="insp" id="insp"></aside>
    <div class="bottom">
      ${E.WEIGHTS.map(w => `<div class="wt ${w.stem === s ? 'on' : ''} ${w.master ? '' : 'off'}" data-stem="${w.stem}" title="${w.master ? 'Drawn' : 'Planned — a blend of Light and Black for now'}">${glyphSVG(ch, w.stem, { box: 'metrics', d: outlineNow(ch, w.stem) })}<small>${w.name}${w.master ? '' : ' · planned'}</small></div>`).join('')}
      <div class="look" title="The whole set at this weight — the look the letter has to belong to">${A().lineSVG('aqua bonefish quick jazz', s, { h: 54 })}</div>
      <div class="note">Light and Black are drawn. Regular is a blend of the two until it gets its own drawing. The line shows the set at this weight: the letter has to belong to it.</div>
    </div>`;
  renderInspector();
  root.querySelector('#matrix').onclick = e => { const c = e.target.closest('[data-ch]'); if (c) { setGlyph(c.dataset.ch); return; }
    const n = e.target.closest('[data-new]'); if (n) { S.newKey = n.dataset.new; A().renderRoom(); return; }
    if (e.target.closest('[data-act="newletter"]')) window.AquaNew.startNew(); };
  root.querySelector('#search').oninput = e => { S.search = e.target.value; root.querySelectorAll('#matrix .c[data-ch]').forEach(c => {
    const k = c.dataset.ch, hit = !S.search || k.toLowerCase().includes(S.search.toLowerCase()) || (E.GNAME[k] || '').includes(S.search.toLowerCase());
    c.classList.toggle('hide', !hit); }); };
  root.querySelectorAll('#intext [data-m]').forEach(b => b.onclick = () => { const base = baseOf(ch) || ch, m = b.dataset.m, cur = D.inText(base);
    if (m === 'as') D.setInText(base, null, `${base}: the original in text`);
    else if (m === 'one') D.setInText(base, { mode: 'one', pick: cur && cur.mode === 'one' ? cur.pick : 'base' }, `${base}: anchor one drawing`);
    else D.setInText(base, { mode: 'turns', picks: cur && cur.mode === 'turns' ? cur.picks : ['base'].concat(pouredKeys(base).map(p => p[0])) }, `${base}: drawings take turns`); });
  root.querySelectorAll('[data-it]').forEach(r => r.onclick = () => { const base = baseOf(ch) || ch, t = D.inText(base), id = r.dataset.it; if (!t) return;
    if (t.mode === 'one') D.setInText(base, { mode: 'one', pick: id }, `${base}: anchor ${id === 'base' ? 'the original' : E.newGlyphs()[id].name}`);
    else { const picks = (t.picks || []).includes(id) ? t.picks.filter(x => x !== id) : t.picks.concat([id]); D.setInText(base, { mode: 'turns', picks }, `${base}: which drawings take turns`); } });
  root.querySelector('#vars').onclick = e => {
    const gt = e.target.closest('[data-goto]'); if (gt) { setGlyph(gt.dataset.goto); return; }
    if (e.target.closest('[data-act="pourvar"]')) { window.AquaCreate.fresh(); Object.assign(window.AquaCreate.state, { ch, mode: 'variation' }); A().go('Create'); return; }
    if (e.target.closest('[data-act="reopen"]')) { const all = E.newGlyphs(), k = Object.keys(all).find(k => all[k].ch === ch); if (k) { window.AquaCreate.open(k); A().go('Create'); } return; }
    const v = e.target.closest('[data-var]'); if (v) { ed.variant = +v.dataset.var; ed.sel = new Set(); A().renderRoom(); return; }
    if (e.target.closest('[data-act="newvar"]')) { const name = prompt('Name for the new variation', `${shown(ch)} · ${vars.length + 1}`); if (name) { const from = ed.variant; ed.variant = vars.length; ed.sel = new Set(); D.addVariant(ch, name, from); } }
  };
  root.querySelectorAll('[data-act="usevar"]').forEach(b => b.onclick = () => D.useVariant(ch, ed.variant));
  root.querySelectorAll('[data-act="delvar"]').forEach(b => b.onclick = () => { if (confirm(`Remove the variation "${vars[ed.variant].name}"?`)) { const i = ed.variant; ed.variant = 0; D.removeVariant(ch, i); } });
  root.querySelector('#cat').onchange = e => D.setCategory(ch, e.target.value);
  root.querySelectorAll('.bottom .wt').forEach(w => w.onclick = () => setStem(+w.dataset.stem));
  root.querySelector('#tools').onclick = e => { if (e.target.closest('[data-mode="water"]')) { toWater(); return; } const t = e.target.closest('[data-tool]'); if (!t) return; setTool(t.dataset.tool); };
  bindCanvas();
  positionPills();
}
function hintFor() {
  return { select: ed.sel.size ? `${ed.sel.size} selected · drag to move · drag a small square to pull a handle · P previews` : 'click a point · Shift adds · drag a rectangle · Space + drag looks around',
           addpoint: 'click on the outline to add a point', move: 'drag anywhere to move the whole letter',
           nudge: 'arrow keys move the selection one unit, Shift for ten', measure: 'drag between two places' }[ed.tool] || '';
}
// Water: the same letter in the water canvas (Create), brought in as it stands
function toWater() { const { S, go } = A(); if (window.AquaCreate && window.AquaCreate.fromGlyph(S.glyph)) go('Create'); }
function setTool(t) {
  if (t === 'compare') ed.compare = !ed.compare; else ed.tool = t;
  ed.measure = null;
  if (t === 'smooth') smoothRun(); smoothBar();
  redrawCanvas(); document.querySelectorAll('#tools .t').forEach(x => x.classList.toggle('on', x.dataset.tool === ed.tool || (x.dataset.tool === 'compare' && ed.compare)));
  const cv = document.getElementById('canvas'); if (cv) cv.className = `canvas ${ed.space ? 'grab' : ''} tool-${ed.tool}`;
  const h = document.getElementById('hint'); if (h) h.textContent = hintFor();
  renderInspector();
}

// ── canvas ──
function viewBox(ch, s, g, b) {
  const cv = document.getElementById('canvas');
  const cw = cv ? cv.clientWidth || 1000 : 1000, chh = cv ? cv.clientHeight || 800 : 800;
  const x0 = Math.min(-g.lsb, b.xmin) - 150, x1 = Math.max(g.w + g.rsb, b.xmax) + 150, y0 = -330, y1 = 830;
  const k0 = Math.min(cw / (x1 - x0), chh / (y1 - y0)), k = k0 * ed.zoom;
  const W = cw / k, Hh = chh / k, cx = (x0 + x1) / 2 + ed.pan[0], cy = (y0 + y1) / 2 + ed.pan[1];
  return { x: cx - W / 2, y: cy - Hh / 2, w: W, h: Hh, k, cx, cy };
}
// the letter's neighbours, laid out by the engine, drawn faint either side
function ghosts(ch, s) {
  if (!ed.ghosts) return '';
  const ctx = (ed.context || 'no').replace(/[^\S ]/g, ''), left = ctx.slice(0, Math.ceil(ctx.length / 2)), right = ctx.slice(Math.ceil(ctx.length / 2));
  const L = E.layout(left + ch + right, s); const mine = L.glyphs.findIndex((gl, i) => gl.key === ch && i >= left.replace(/ /g, '').length);
  if (mine < 0) return '';
  const tx0 = +L.glyphs[mine].tf.match(/-?[\d.]+/)[0];
  return L.glyphs.map((gl, i) => i === mine ? '' : `<g transform="translate(${r1(+gl.tf.match(/-?[\d.]+/)[0] - tx0)},0)"><path class="ghost" d="${gl.d}" fill-rule="${E.fillRule(gl.key)}"/></g>`).join('');
}
function canvasSVG(ch, s, d, nodes, g) {
  const b = E.bbox(d), v = viewBox(ch, s, g, b); ed.view = v;
  const R = 7.5 / v.k, SW = 2.2 / v.k, far = 4000;
  const before = ed.compare ? outlineBefore(ch, s) : smoothing(ch) ? E.outline(ch, s, ed.variant) : null;
  const marks = ed.marks ? H.marks(ch, s) : [];
  let dark = []; try { const f = AU.audit(ch, s).findings.find(x => x.law === 'crowding' && !x.ok); dark = f && f.nodes ? f.nodes : []; } catch {}
  const mq = ed.marquee;
  return `<svg viewBox="${r1(v.x)} ${r1(-(v.y + v.h))} ${r1(v.w)} ${r1(v.h)}" preserveAspectRatio="xMidYMid meet" id="cv">
    <defs><pattern id="dots" width="40" height="40" patternUnits="userSpaceOnUse"><circle cx="0" cy="0" r="${r1(1.1 / v.k)}" fill="var(--dots)"/></pattern></defs>
    <g transform="scale(1,-1)" id="flip">
      <rect class="dotsbg" x="${r1(v.x - far)}" y="${r1(v.y - far)}" width="${r1(v.w + 2 * far)}" height="${r1(v.h + 2 * far)}" fill="url(#dots)"/>
      ${guidesFor(ch).map(([n, y]) => `<line class="guide ${y === 0 ? 'base' : ''} ${n === 'Middle' ? 'mid' : ''}" x1="${r1(v.x - far)}" x2="${r1(v.x + v.w + far)}" y1="${y}" y2="${y}" style="stroke-width:${r1((y === 0 ? 1.5 : 1) / v.k)}"/>`).join('')}
      <line class="boxline" x1="${r1(-g.lsb)}" x2="${r1(-g.lsb)}" y1="-260" y2="790" style="stroke-width:${r1(1 / v.k)}"/>
      <line class="boxline" x1="${r1(g.w + g.rsb)}" x2="${r1(g.w + g.rsb)}" y1="-260" y2="790" style="stroke-width:${r1(1 / v.k)}"/>
      <g id="ghosts">${ghosts(ch, s)}</g>
      ${before ? `<path class="before" d="${before}" fill-rule="evenodd" style="stroke-width:${r1(1.4 / v.k)}"/>` : ''}
      <path class="skin" id="skin" d="${d}" fill-rule="${E.fillRule(ch)}" style="stroke-width:${r1(1.1 / v.k)}"/>
      <g id="snaps"></g>
      <g id="dark">${dark.map(i => nodes[i] ? `<circle class="darkhalo" cx="${r1(nodes[i].p[0])}" cy="${r1(nodes[i].p[1])}" r="${r1(0.9 * s)}"/>` : '').join('')}</g>
      <g id="marks">${marks.map(m => nodes[m.node] ? `<g class="mark ${m.code}" data-node="${m.node}"><circle cx="${r1(nodes[m.node].p[0])}" cy="${r1(nodes[m.node].p[1])}" r="${r1(16 / v.k)}" class="markhalo"/><circle cx="${r1(nodes[m.node].p[0])}" cy="${r1(nodes[m.node].p[1])}" r="${r1(4 / v.k)}" class="markdot"/><title>Health note (not an anchor): ${m.text}</title></g>` : '').join('')}</g>
      <g id="hlines">${handlesSVG(d, v)}</g>
      <g id="nodes">${nodes.map((n, i) => `<circle class="node ${n.first ? 'start' : ''} ${ed.sel.has(i) ? 'sel' : ''}" data-i="${i}" cx="${r1(n.p[0])}" cy="${r1(n.p[1])}" r="${r1(ed.sel.has(i) ? R * 1.2 : R)}" style="stroke-width:${r1(SW)}"/>`).join('')}</g>
      ${mq ? `<rect class="marquee" x="${r1(Math.min(mq.x0, mq.x1))}" y="${r1(Math.min(mq.y0, mq.y1))}" width="${r1(Math.abs(mq.x1 - mq.x0))}" height="${r1(Math.abs(mq.y1 - mq.y0))}" style="stroke-width:${r1(1 / v.k)}"/>` : ''}
      ${ed.measure ? measureSVG(v) : ''}
    </g>
  </svg>`;
}
function measureSVG(v) {
  const m = ed.measure, dx = m.b[0] - m.a[0], dy = m.b[1] - m.a[1], L = Math.hypot(dx, dy);
  const mid = [(m.a[0] + m.b[0]) / 2, (m.a[1] + m.b[1]) / 2], fs = 12 / v.k;
  return `<g class="measure"><line x1="${r1(m.a[0])}" y1="${r1(m.a[1])}" x2="${r1(m.b[0])}" y2="${r1(m.b[1])}" style="stroke-width:${r1(1.2 / v.k)}"/>
    <circle cx="${r1(m.a[0])}" cy="${r1(m.a[1])}" r="${r1(3 / v.k)}"/><circle cx="${r1(m.b[0])}" cy="${r1(m.b[1])}" r="${r1(3 / v.k)}"/>
    <g transform="translate(${r1(mid[0])},${r1(mid[1])}) scale(1,-1)"><rect x="${r1(-46 / v.k)}" y="${r1(-fs * 1.3)}" width="${r1(92 / v.k)}" height="${r1(fs * 1.8)}" rx="${r1(4 / v.k)}" class="mlabel"/><text text-anchor="middle" y="${r1(fs * 0.05)}" style="font-size:${r1(fs)}px">${r0(L)} · ${r0(Math.abs(dx))} across, ${r0(Math.abs(dy))} up</text></g></g>`;
}
function redrawCanvas() {
  const { S } = A(); const ch = S.glyph, s = S.stem;
  const g = E.glyph(ch, s), d = outlineNow(ch, s), nodes = flatNodes(d);
  const old = document.getElementById('cv'); if (!old) return;
  old.outerHTML = canvasSVG(ch, s, d, nodes, g);
  bindCanvas(); positionPills();
}
function updateLive() {
  const { S, glyphSVG } = A(); const ch = S.glyph, s = S.stem;
  const d = outlineNow(ch, s), nodes = flatNodes(d);
  const skin = document.getElementById('skin'); if (skin) skin.setAttribute('d', d);
  document.querySelectorAll('#nodes .node').forEach((c, i) => { if (nodes[i]) { c.setAttribute('cx', r1(nodes[i].p[0])); c.setAttribute('cy', r1(nodes[i].p[1])); } });
  const hl = document.getElementById('hlines'); if (hl && ed.view) hl.innerHTML = handlesSVG(d, ed.view);
  document.querySelectorAll('.preview .box').forEach(box => { box.innerHTML = glyphSVG(ch, s, { box: 'metrics', d }); });
  const pos = document.getElementById('selpos'); if (pos && ed.sel.size === 1) { const n = nodes[selList()[0]]; if (n) pos.textContent = `x ${r0(n.p[0])} · y ${r0(n.p[1])}`; }
  const nd = document.getElementById('selnudge'); if (nd && ed.sel.size === 1) nd.textContent = nudgedText(ch, selList()[0]);
}
function positionPills() {
  const cv = document.getElementById('canvas'); if (!cv || !ed.view) return;
  const v = ed.view, chh = cv.clientHeight, k = v.k;
  cv.querySelectorAll('.pill').forEach(p => { const y = +p.dataset.y; const top = (v.y + v.h - y) * k; p.style.top = top + 'px'; p.style.display = top < 0 || top > chh ? 'none' : ''; });
}
addEventListener('resize', () => { if (document.getElementById('cv') && !A().S.newKey) redrawCanvas(); });
function toUnits(e) { const svg = document.getElementById('cv'), flip = document.getElementById('flip'); const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(flip.getScreenCTM().inverse()); return [p.x, p.y]; }
function setView() { const { S } = A(); const ch = S.glyph, s = S.stem; const v = viewBox(ch, s, E.glyph(ch, s), E.bbox(outlineNow(ch, s))); ed.view = v; const svg = document.getElementById('cv'); if (svg) svg.setAttribute('viewBox', `${r1(v.x)} ${r1(-(v.y + v.h))} ${r1(v.w)} ${r1(v.h)}`); positionPills(); }
function zoomBy(f, at) {
  const before = at ? toUnits(at) : null;
  ed.zoom = Math.max(0.4, Math.min(8, ed.zoom * f)); setView();
  if (before) { const after = toUnits(at); ed.pan = [ed.pan[0] + (before[0] - after[0]), ed.pan[1] + (before[1] - after[1])]; }
  redrawCanvas();
}
// Smart guides. A dragged point snaps to the guides and to the other points' x and y; failing
// that, to a 45-degree ray from its neighbours or from where the drag started, so a point
// follows an angle. Shift moves it freely.
function snap(want, self, nodes, shift, origin) {
  const lines = []; let [x, y] = want;
  if (!shift) {
    const tol = 8 / ed.view.k; let bestY = null, bestX = null;
    for (const gy of SNAP_Y) if (Math.abs(y - gy) <= tol && (bestY == null || Math.abs(y - gy) < Math.abs(y - bestY))) bestY = gy;
    nodes.forEach((n, i) => { if (ed.sel.has(i) || i === self) return;
      if (Math.abs(y - n.p[1]) <= tol && (bestY == null || Math.abs(y - n.p[1]) < Math.abs(y - bestY))) bestY = n.p[1];
      if (Math.abs(x - n.p[0]) <= tol && (bestX == null || Math.abs(x - n.p[0]) < Math.abs(x - bestX))) bestX = n.p[0]; });
    if (bestY != null) { y = bestY; lines.push(['y', bestY]); }
    if (bestX != null) { x = bestX; lines.push(['x', bestX]); }
    if (bestX == null && bestY == null && self != null) {
      const refs = [];
      if (nodes[self - 1] && !ed.sel.has(self - 1)) refs.push(nodes[self - 1].p);
      if (nodes[self + 1] && !ed.sel.has(self + 1)) refs.push(nodes[self + 1].p);
      if (origin) refs.push(origin);
      let best = null;
      for (const R of refs) {
        const d = Math.hypot(x - R[0], y - R[1]); if (d < 14) continue;
        const a = Math.atan2(y - R[1], x - R[0]) * 180 / Math.PI;
        for (const target of [0, 45, 90, 135, 180, -45, -90, -135]) {
          const diff = Math.abs(((a - target + 540) % 360) - 180);
          if (diff <= 3.5 && (!best || diff < best.diff)) best = { diff, R, target, d };
        }
      }
      if (best) { const t = best.target * Math.PI / 180; x = best.R[0] + best.d * Math.cos(t); y = best.R[1] + best.d * Math.sin(t); lines.push(['ray', best.R, best.target]); }
    }
  }
  return { p: [Math.round(x), Math.round(y)], lines };
}
function showSnaps(lines) {
  const g = document.getElementById('snaps'); if (!g) return; const v = ed.view, far = 4000;
  g.innerHTML = lines.map(([ax, val, ang]) => {
    if (ax === 'ray') { const t = ang * Math.PI / 180, L = 3000, c = Math.cos(t), sn = Math.sin(t); const lbl = ((ang % 180) + 180) % 180;
      return `<line class="snapline ray" x1="${r1(val[0] - c * L)}" y1="${r1(val[1] - sn * L)}" x2="${r1(val[0] + c * L)}" y2="${r1(val[1] + sn * L)}" style="stroke-width:${r1(1 / v.k)}"/><circle class="snapdot" cx="${r1(val[0])}" cy="${r1(val[1])}" r="${r1(3 / v.k)}"/><text class="snaplabel" x="${r1(val[0] + c * 40 / v.k)}" y="${r1(val[1] + sn * 40 / v.k)}" transform="translate(0 ${r1(val[1] + sn * 40 / v.k)}) scale(1 -1) translate(0 ${-r1(val[1] + sn * 40 / v.k)})" style="font-size:${r1(11 / v.k)}px">${lbl}\u00b0</text>`; }
    return ax === 'y' ? `<line class="snapline" x1="${r1(v.x - far)}" x2="${r1(v.x + v.w + far)}" y1="${val}" y2="${val}" style="stroke-width:${r1(1 / v.k)}"/>` : `<line class="snapline" y1="${r1(v.y - far)}" y2="${r1(v.y + v.h + far)}" x1="${val}" x2="${val}" style="stroke-width:${r1(1 / v.k)}"/>`; }).join('');
}
function bindCanvas() {
  const svg = document.getElementById('cv'), cv = document.getElementById('canvas'); if (!svg) return;
  const { S } = A();
  const pb = document.getElementById('previewbtn'); if (pb) pb.onclick = () => togglePreview();
  let drag = null;
  svg.onpointerdown = e => {
    if (e.button === 1) e.preventDefault();
    const ch = S.glyph, s = S.stem, node = e.target.closest('.node'), mark = e.target.closest('.mark');
    const p = toUnits(e);
    if (ed.space || e.button === 1) { drag = { kind: 'pan', start: [e.clientX, e.clientY], pan: ed.pan.slice() }; svg.setPointerCapture(e.pointerId); return; }
    if (e.button !== 0) return;
    if (ed.preview) return;
    const hnd = e.target.closest('.handle');
    if (hnd) { const i = +hnd.dataset.i, side = hnd.dataset.side, h = handlesOf(outlineNow(ch, s))[i];
      drag = { kind: 'handle', i, side, start: p, base: h[side].slice(), moved: false };
      // a smooth point (its two handles in one line) stays smooth: the other handle turns with it; Alt breaks it
      const other = h[side === 'in' ? 'out' : 'in'];
      if (other) { const a = [h[side][0] - h.p[0], h[side][1] - h.p[1]], b = [other[0] - h.p[0], other[1] - h.p[1]], la = Math.hypot(...a), lb = Math.hypot(...b);
        drag.smooth = la > 1e-6 && lb > 1e-6 && (a[0] * b[0] + a[1] * b[1]) / (la * lb) < -0.985; }
      svg.setPointerCapture(e.pointerId); e.preventDefault(); return; }
    if (mark) { const i = +mark.dataset.node; ed.sel = new Set([i]); redrawCanvas(); renderInspector(); return; }
    if (ed.tool === 'move') { drag = { kind: 'all', start: p, applied: [0, 0], n: flatNodes(outlineNow(ch, s)).length }; }
    else if (ed.tool === 'measure') { drag = { kind: 'measure' }; ed.measure = { a: p, b: p }; }
    else if (ed.tool === 'swell') { const any = swellAt(ch, s, p, e.altKey ? -1 : 1); drag = { kind: 'swell', last: p, any }; if (any) updateLive(); svg.setPointerCapture(e.pointerId); e.preventDefault(); return; }
    else if (ed.tool === 'addpoint') {
      const near = E.nearestOnPath(outlineNow(ch, s), p[0], p[1]);
      if (near && near.dist < 24 / ed.view.k) { const at = D.insertNode(ch, ed.variant, near.sub, near.seg, near.t); ed.sel = new Set([at]); }
      return;
    }
    else if (node) {
      const i = +node.dataset.i;
      if (e.shiftKey) { if (ed.sel.has(i)) ed.sel.delete(i); else ed.sel.add(i); }
      else if (!ed.sel.has(i)) ed.sel = new Set([i]);
      document.querySelectorAll('#nodes .node').forEach((c, j) => c.classList.toggle('sel', ed.sel.has(j)));
      const hl = document.getElementById('hlines'); if (hl) hl.innerHTML = handlesSVG(outlineNow(ch, s), ed.view);
      renderInspector();
      const nodes = flatNodes(outlineNow(ch, s));
      if (ed.sel.has(i)) drag = { kind: 'nodes', i, start: p, base: nodes[i].p.slice(), moved: false, total: [0, 0] };
    } else {
      drag = { kind: 'marquee', start: p, add: e.shiftKey };
      ed.marquee = { x0: p[0], y0: p[1], x1: p[0], y1: p[1] };
    }
    if (drag) { svg.setPointerCapture(e.pointerId); e.preventDefault(); }
  };
  svg.onpointermove = e => {
    if (ed.tool === 'swell') swellCursor(toUnits(e), e.altKey);
    if (!drag) return;
    const ch = S.glyph, s = S.stem, w = which(s);
    if (drag.kind === 'pan') { ed.pan = [drag.pan[0] - (e.clientX - drag.start[0]) / ed.view.k, drag.pan[1] + (e.clientY - drag.start[1]) / ed.view.k]; setView(); return; }
    const p = toUnits(e);
    if (drag.kind === 'handle') {
      const h = handlesOf(outlineNow(ch, s))[drag.i]; if (!h || !h[drag.side]) return;
      const want = [drag.base[0] + (p[0] - drag.start[0]), drag.base[1] + (p[1] - drag.start[1])];
      if (e.shiftKey) { const dx = want[0] - h.p[0], dy = want[1] - h.p[1]; if (Math.abs(dx) > Math.abs(dy)) want[1] = h.p[1]; else want[0] = h.p[0]; }   // Shift keeps it level or upright
      const cur = h[drag.side], moves = [[drag.side, want[0] - cur[0], want[1] - cur[1]]];
      const oside = drag.side === 'in' ? 'out' : 'in', other = h[oside];
      if (drag.smooth && !e.altKey && other) { const u = [want[0] - h.p[0], want[1] - h.p[1]], lu = Math.hypot(...u), lo = Math.hypot(other[0] - h.p[0], other[1] - h.p[1]);
        if (lu > 1e-6) { const tgt = [h.p[0] - u[0] / lu * lo, h.p[1] - u[1] / lu * lo]; moves.push([oside, tgt[0] - other[0], tgt[1] - other[1]]); } }
      if (moves.some(m => Math.abs(m[1]) > 1e-3 || Math.abs(m[2]) > 1e-3)) { D.moveHandles(ch, ed.variant, drag.i, moves, w, false); drag.moved = true; updateLive(); }
      return;
    }
    if (drag.kind === 'swell') { if (Math.hypot(p[0] - drag.last[0], p[1] - drag.last[1]) > ed.brush * 0.25) { if (swellAt(ch, s, p, e.altKey ? -1 : 1)) { drag.any = true; updateLive(); } drag.last = p; } return; }
    if (drag.kind === 'nodes') {
      const nodes = flatNodes(outlineNow(ch, s));
      const want = [drag.base[0] + (p[0] - drag.start[0]), drag.base[1] + (p[1] - drag.start[1])];
      const sn = snap(want, drag.i, nodes, e.shiftKey, drag.base);
      const cur = nodes[drag.i].p, dx = sn.p[0] - cur[0], dy = sn.p[1] - cur[1];
      if (dx || dy) { const deltas = {}; for (const k of ed.sel) deltas[k] = [dx, dy]; D.nudgeMany(ch, ed.variant, deltas, w, false); drag.moved = true; updateLive(); }
      showSnaps(sn.lines);
    } else if (drag.kind === 'all') {
      const want = [Math.round(p[0] - drag.start[0]), Math.round(p[1] - drag.start[1])];
      const dx = want[0] - drag.applied[0], dy = want[1] - drag.applied[1];
      if (dx || dy) { const deltas = {}; for (let i = 0; i < drag.n; i++) deltas[i] = [dx, dy]; D.nudgeMany(ch, ed.variant, deltas, w, false); drag.applied = want; updateLive(); }
    } else if (drag.kind === 'marquee') {
      ed.marquee.x1 = p[0]; ed.marquee.y1 = p[1];
      let r = svg.querySelector('.marquee'); if (!r) { r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); r.setAttribute('class', 'marquee'); r.style.strokeWidth = r1(1 / ed.view.k); document.getElementById('flip').appendChild(r); }
      const m = ed.marquee; r.setAttribute('x', Math.min(m.x0, m.x1)); r.setAttribute('y', Math.min(m.y0, m.y1)); r.setAttribute('width', Math.abs(m.x1 - m.x0)); r.setAttribute('height', Math.abs(m.y1 - m.y0));
    } else if (drag.kind === 'measure') { ed.measure.b = p; const old = svg.querySelector('.measure'); if (old) old.remove(); document.getElementById('flip').insertAdjacentHTML('beforeend', measureSVG(ed.view)); }
  };
  svg.onpointerup = svg.onpointercancel = e => {
    if (!drag) return;
    const ch = S.glyph, s = S.stem; const dr = drag; drag = null; showSnaps([]);
    try { svg.releasePointerCapture(e.pointerId); } catch {}
    if (dr.kind === 'swell') { if (dr.any) { D.commit(`${e.altKey ? 'Shrink' : 'Grow'} ${ch} with the brush`); redrawCanvas(); renderInspector(); } return; }
    if (dr.kind === 'handle') { if (dr.moved) { D.commit(`Pull a handle of point ${dr.i + 1} of ${ch}`); renderInspector(); } return; }
    if (dr.kind === 'nodes' && dr.moved) D.commit(ed.sel.size > 1 ? `Move ${ed.sel.size} points of ${ch}` : `Move point ${dr.i + 1} of ${ch}`);
    else if (dr.kind === 'all' && (dr.applied[0] || dr.applied[1])) D.commit(`Move ${ch}`);
    else if (dr.kind === 'marquee') {
      const m = ed.marquee; ed.marquee = null;
      const nodes = flatNodes(outlineNow(ch, s));
      const x0 = Math.min(m.x0, m.x1), x1 = Math.max(m.x0, m.x1), y0 = Math.min(m.y0, m.y1), y1 = Math.max(m.y0, m.y1);
      const tiny = Math.abs(m.x1 - m.x0) < 3 / ed.view.k && Math.abs(m.y1 - m.y0) < 3 / ed.view.k;
      const hit = new Set(nodes.map((n, i) => n.p[0] >= x0 && n.p[0] <= x1 && n.p[1] >= y0 && n.p[1] <= y1 ? i : -1).filter(i => i >= 0));
      if (tiny) { if (!dr.add) ed.sel = new Set(); } else ed.sel = dr.add ? new Set([...ed.sel, ...hit]) : hit;
      redrawCanvas(); renderInspector();
    } else if (dr.kind === 'measure') { if (Math.hypot(ed.measure.b[0] - ed.measure.a[0], ed.measure.b[1] - ed.measure.a[1]) < 2) ed.measure = null; redrawCanvas(); }
  };
  svg.onpointerleave = () => { const c = document.getElementById('swellcur'); if (c) c.remove(); };
  svg.ondblclick = e => { if (ed.tool === 'swell') { if (swellAt(S.glyph, S.stem, toUnits(e), e.altKey ? -1 : 1, 3)) { D.commit(`${e.altKey ? 'Shrink' : 'Grow'} ${S.glyph} with the brush`); redrawCanvas(); renderInspector(); } return; }
    if (!e.target.closest('.node')) { ed.zoom = 1; ed.pan = [0, 0]; redrawCanvas(); } };
  cv.onwheel = e => { e.preventDefault(); zoomBy(Math.exp(-e.deltaY * 0.0015), e); };
}



// ── Smooth: Illustrator's Simplify for a whole letter ──
// A bar floats over the canvas while the tool is on: the slider runs from "closer to the drawing"
// (more points) to "smoother" (fewer); the lightning button finds the smoothest outline that
// stays close; the grid is where every point lands. The canvas shows the result live, the old
// outline in red behind it; Enter (or Keep) makes it the letter's drawing at every weight, Esc
// (or the tool's own key again) lets it go. Undo brings the old drawing back.
function smoothRun() {
  const { S } = A(), ch = S.glyph; ed.sm.ch = ch;
  const o = { grid: ed.sm.grid, black: E.outline(ch, 106, ed.variant), light: E.outline(ch, 53, ed.variant) };
  ed.sm.r = ed.sm.auto ? E.smoothAuto(ch, o) : E.smoothPair(ch, Object.assign({ smooth: ed.sm.v }, o));
  if (ed.sm.auto && ed.sm.r) ed.sm.v = ed.sm.r.smooth;
  ed.sm.before = flatNodes(E.outline(ch, 106, ed.variant)).length;
}
function smoothBar() {
  const cv = document.getElementById('canvas'); if (!cv) return;
  let bar = document.getElementById('smoothbar');
  if (ed.tool !== 'smooth') { if (bar) bar.remove(); return; }
  if (!bar) { bar = document.createElement('div'); bar.id = 'smoothbar'; cv.appendChild(bar); }
  const r = ed.sm.r;
  bar.innerHTML = `<span class="sm-ico" title="Closer to the drawing">${'<svg viewBox="0 0 20 20"><path d="M3 13l4-6 3 5 3-6 4 7"/></svg>'}</span>
    <input type="range" min="0" max="1" step="0.01" value="${ed.sm.v}" id="smv" title="Smoother, fewer points →">
    <span class="sm-ico" title="Smoother">${'<svg viewBox="0 0 20 20"><path d="M3 12c2-5 4-5 7 0s5 5 7 0"/></svg>'}</span>
    <b class="sm-auto ${ed.sm.auto ? 'on' : ''}" id="smauto" title="Auto: the smoothest outline that stays close to the drawing">${'<svg viewBox="0 0 20 20"><path d="M2 13c2-5 4-5 6 0"/><circle cx="14" cy="13" r="4"/><path d="M14.8 10.6l-2 2.6h2.2l-2 2.6"/></svg>'}</b>
    <span class="sm-pct">${Math.round(ed.sm.v * 100)} %</span>
    <label class="sm-grid" title="Every point lands on this grid">grid <select id="smgrid">${[[0, 'off'], [1, '1'], [2, '2'], [5, '5'], [10, '10']].map(([g, n]) => `<option value="${g}" ${ed.sm.grid === g ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
    <span class="sm-info">${r ? `${ed.sm.before} → <b>${r.points}</b> points · within ${r.dev} units` : 'Light and Black must have the same points first'}</span>
    <b class="sm-btn" id="smcancel">Cancel</b><b class="sm-btn keep" id="smkeep">Keep</b>`;
  let raf = 0;
  bar.querySelector('#smv').oninput = e => { ed.sm.v = +e.target.value; ed.sm.auto = false; bar.querySelector('.sm-pct').textContent = Math.round(ed.sm.v * 100) + ' %'; bar.querySelector('#smauto').classList.remove('on');
    cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { smoothRun(); redrawCanvas(); const i = bar.querySelector('.sm-info'); if (i) i.innerHTML = ed.sm.r ? `${ed.sm.before} → <b>${ed.sm.r.points}</b> points · within ${ed.sm.r.dev} units` : ''; }); };
  bar.querySelector('#smauto').onclick = () => { ed.sm.auto = true; smoothRun(); redrawCanvas(); smoothBar(); };
  bar.querySelector('#smgrid').onchange = e => { ed.sm.grid = +e.target.value; smoothRun(); redrawCanvas(); smoothBar(); };
  bar.querySelector('#smkeep').onclick = () => smoothApply();
  bar.querySelector('#smcancel').onclick = () => smoothCancel();
}
function smoothApply() {
  const { S } = A(), r = ed.sm.r; if (!r || ed.sm.ch !== S.glyph) return;
  const res = D.smoothApply(S.glyph, r);
  ed.sm.r = null; setTool('select');
  if (res && res.ok) { ed.flashFor = S.glyph; ed.flash = `Smoothed: ${res.before} → ${res.points} points, every point on the grid. Undo (Cmd/Ctrl+Z) brings the old drawing back.`; renderInspector(); }
}
function smoothCancel() { ed.sm.r = null; setTool('select'); }
// ── Grow / shrink: a round brush that pushes the outline out (or in, with Alt) where it passes ──
// Every point inside the circle moves along the outline's outward normal, most at the centre
// and nothing at the rim. The push is given at the thickness on screen; with "every weight" on,
// each drawing gets it in proportion to its own stem (Light 53, Regular 78, Black 106), so a tip
// shrunk at Black shrinks in step at Light and the weights keep blending.
function outwardNormals(d) {
  const subs = E.parsePath(d), poly = [];
  for (const sub of subs) { const ring = []; for (const [p0, c1, c2, p3] of sub) for (let k = 0; k < 8; k++) { const t = k / 8, u = 1 - t; ring.push([u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p3[1]]); } poly.push(ring); }
  const inside = (x, y) => { let c = false; for (const r of poly) for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const out = [];
  for (const sub of subs) { const n = sub.length; sub.forEach((cur, j) => {
    const prev = sub[(j + n - 1) % n], p = cur[0], unit = (a, b) => { const x = b[0] - a[0], y = b[1] - a[1], L = Math.hypot(x, y); return L > 1e-6 ? [x / L, y / L] : null; };
    const o = unit(p, cur[1]) || unit(p, cur[3]), i = unit(prev[2], p) || unit(prev[0], p);
    let t = [(o ? o[0] : 0) + (i ? i[0] : 0), (o ? o[1] : 0) + (i ? i[1] : 0)]; const L = Math.hypot(...t) || 1; t = [t[0] / L, t[1] / L];
    let nrm = [t[1], -t[0]]; if (inside(p[0] + nrm[0] * 1.5, p[1] + nrm[1] * 1.5)) nrm = [-nrm[0], -nrm[1]];
    out.push({ p, n: nrm });
  }); }
  return out;
}
function swellAt(ch, s, at, sign, strength = 1) {
  const N = outwardNormals(outlineNow(ch, s)), R = ed.brush, deltas = {};
  N.forEach((q, i) => { const r = Math.hypot(q.p[0] - at[0], q.p[1] - at[1]); if (r >= R) return; const f = (1 - (r / R) ** 2) ** 2, a = sign * ed.swell * strength * f; deltas[i] = [q.n[0] * a, q.n[1] * a]; });
  if (!Object.keys(deltas).length) return false;
  const scaled = k => { const o = {}; for (const i in deltas) o[i] = [deltas[i][0] * k, deltas[i][1] * k]; return o; };
  if (ed.swellAll) { const v = D.variant(ch, ed.variant);
    D.nudgeMany(ch, ed.variant, scaled(53 / s), 'light', false); D.nudgeMany(ch, ed.variant, scaled(106 / s), 'black', false);
    const reg = {}; for (const i in deltas) if (v.regular && v.regular[i]) reg[i] = [deltas[i][0] * 78 / s, deltas[i][1] * 78 / s]; if (Object.keys(reg).length) D.nudgeMany(ch, ed.variant, reg, 'regular', false); }
  else D.nudgeMany(ch, ed.variant, deltas, which(s), false);
  return true;
}
function swellCursor(p, alt) {
  const flip = document.getElementById('flip'); if (!flip || !ed.view) return;
  let c = document.getElementById('swellcur');
  if (!c) { c = document.createElementNS('http://www.w3.org/2000/svg', 'circle'); c.id = 'swellcur'; flip.appendChild(c); }
  c.setAttribute('cx', r1(p[0])); c.setAttribute('cy', r1(p[1])); c.setAttribute('r', ed.brush); c.setAttribute('class', 'swellcur' + (alt ? ' shrink' : '')); c.style.strokeWidth = r1(1.4 / ed.view.k);
}
function swellPanel() {
  return `<div class="card swellp"><h6>Grow / shrink brush</h6>
    <div class="row"><label>Size</label><input type="range" min="10" max="160" step="2" value="${ed.brush}" id="swsize"><div class="v">${ed.brush}</div></div>
    <div class="row"><label>Push</label><input type="range" min="0.5" max="10" step="0.5" value="${ed.swell}" id="swamt"><div class="v">${ed.swell}</div></div>
    <label class="check"><input type="checkbox" id="swall" ${ed.swellAll ? 'checked' : ''}> Every weight, each by its own thickness</label>
    <p class="small sub" style="margin:6px 0 0">Click or drag over the outline to grow it there. Hold Alt to shrink. Double-click pushes three times as hard. The points move, so the spine, the weights and the font all follow.</p></div>`;
}
// ── inspector ──
function handleText(ch, i) {
  const st = D.nodeState(ch, ed.variant, i), pulled = ['light', 'regular', 'black'].some(w => st[w] && (st[w].hi || st[w].ho));
  return pulled ? `pulled by hand · <a href="#" data-act="resethandles">reset</a>` : 'as drawn · drag the small squares';
}
function nudgedText(ch, i) {
  const st = D.nodeState(ch, ed.variant, i);
  const one = e => e && (e.d[0] || e.d[1]) ? `${r0(e.d[0])}, ${r0(e.d[1])}` : null;
  const l = one(st.light), b = one(st.black), m = one(st.regular);
  if (!l && !b && !m) return 'on the grid';
  if (!st.regular && JSON.stringify(st.light && st.light.d) === JSON.stringify(st.black && st.black.d)) return `nudged ${l}`;
  return 'nudged · ' + [['Light', l, st.light], ['Regular', m, st.regular], ['Black', b, st.black]].filter(x => x[1]).map(x => `${x[0]} ${x[1]}`).join(' · ');
}
function transformSel(kind, amount) {
  const { S } = A(); const ch = S.glyph, s = S.stem, nodes = flatNodes(outlineNow(ch, s)), list = selList(); if (!list.length) return;
  const cx = list.reduce((a, i) => a + nodes[i].p[0], 0) / list.length, cy = list.reduce((a, i) => a + nodes[i].p[1], 0) / list.length;
  const deltas = {};
  for (const i of list) { const [x, y] = nodes[i].p; let nx = x, ny = y;
    if (kind === 'rotate') { const a = amount * Math.PI / 180, dx = x - cx, dy = y - cy; nx = cx + dx * Math.cos(a) - dy * Math.sin(a); ny = cy + dx * Math.sin(a) + dy * Math.cos(a); }
    else if (kind === 'scale') { nx = cx + (x - cx) * amount; ny = cy + (y - cy) * amount; }
    else if (kind === 'flipx') { nx = 2 * cx - x; } else if (kind === 'flipy') { ny = 2 * cy - y; }
    deltas[i] = [Math.round(nx) - x, Math.round(ny) - y]; }
  D.nudgeMany(ch, ed.variant, deltas, which(s), true, kind === 'rotate' ? `Rotate ${list.length} points of ${ch}` : kind === 'scale' ? `Scale ${list.length} points of ${ch}` : `Flip ${list.length} points of ${ch}`);
}
function renderInspector() {
  const { S, weightPicker, bindWeightPicker, healthLines, KIND, KIND_LONG, shown, esc } = A();
  const ch = S.glyph, s = S.stem, g = E.glyph(ch, s), d = outlineNow(ch, s), nodes = flatNodes(d), b = E.bbox(d);
  const insp = document.getElementById('insp'); if (!insp) return;
  const list = selList().filter(i => nodes[i]);
  const one = list.length === 1 ? nodes[list[0]] : null;
  const st = one ? D.nodeState(ch, ed.variant, list[0]) : null;
  const rNow = st ? (which(s) === 'all' ? st.light && st.light.r : st[which(s)] && st[which(s)].r) ?? 1 : 1;
  const differ = D.weightsDiffer(ch, ed.variant), edited = D.hasEdits(ch, ed.variant);
  const th = 0.72 * s * E.contrastK(s);
  insp.innerHTML = `
    ${weightPicker()}
    <p class="small sub editing" style="margin:4px 0 6px">Editing <b>${whichName(s)}</b>. ${which(s) === 'all' ? (masterAt(s) ? 'Turn off the box below to edit this weight alone.' : 'This thickness sits between the drawings: pick Light, Regular or Black to edit one of them.') : 'The other weights keep their own points; every thickness in between is blended from the three.'}</p>
    <label class="check" title="L"><input type="checkbox" id="linked" ${ed.linked ? 'checked' : ''}> Move all weights together</label>
    ${ed.tool === 'swell' ? swellPanel() : ''}
    ${edited || D.hasMaster(ch) ? `<div class="savebar ${D.dirty() ? 'dirty' : ''}"><span>${D.dirty() ? 'Changed · kept in this browser · not yet saved to a file' : 'Changed · saved to a file'}</span>${D.dirty() ? '<b data-act="savefile">Save</b>' : ''}</div>` : ''}
    ${one ? `<div class="card sel">
      <h6>Point ${list[0] + 1} of ${nodes.length}${where(one.p) ? ' · ' + where(one.p) : ''}</h6>
      <div class="kv"><span>Position</span><span id="selpos">x ${r0(one.p[0])} · y ${r0(one.p[1])}</span></div>
      <div class="kv"><span>Moved</span><span><span id="selnudge">${nudgedText(ch, list[0])}</span> · <a href="#" data-act="resetnode">reset to grid</a></span></div>
      <div class="kv"><span>Handles</span><span>${handleText(ch, list[0])}</span></div>
      <div class="row" style="margin:8px 0 2px"><label>Roundness</label><input type="range" min="0.5" max="1.6" step="0.02" value="${rNow}" id="round"><div class="v">${(+rNow).toFixed(2)}</div></div>
      ${ed.tool === 'nudge' ? `<div class="pad" id="pad"><b data-n="0,1">↑</b><b data-n="-1,0">←</b><b data-n="0,-1">↓</b><b data-n="1,0">→</b><small>one unit · Shift for ten</small></div>` : '<p class="small sub" style="margin:6px 0 0">Arrows move it, Shift for ten. Backspace removes it. Tab picks the next.</p>'}
      <div class="btn" data-act="delpts" style="margin-top:8px">Remove this point</div>
    </div>` : list.length > 1 ? `<div class="card sel">
      <h6>${list.length} points selected</h6>
      <div class="row" style="margin:6px 0"><label>Rotate</label><input type="number" class="num-in" id="rot" value="0" step="1" style="width:64px"><span class="sub small">°</span><div class="btn inline" data-act="rotate" style="margin:0 0 0 8px;padding:6px 10px">Apply</div></div>
      <div class="row" style="margin:6px 0"><label>Scale</label><input type="number" class="num-in" id="scl" value="100" step="1" style="width:64px"><span class="sub small">%</span><div class="btn inline" data-act="scale" style="margin:0 0 0 8px;padding:6px 10px">Apply</div></div>
      <div class="row" style="margin:6px 0"><label>Flip</label><div class="btn inline" data-act="flipx" style="margin:0;padding:6px 10px">Left ↔ right</div><div class="btn inline" data-act="flipy" style="margin:0 0 0 6px;padding:6px 10px">Up ↕ down</div></div>
      <div class="row" style="margin:6px 0"><label>Roundness</label><input type="range" min="0.5" max="1.6" step="0.02" value="1" id="round"><div class="v">1.00</div></div>
      <p class="small sub" style="margin:6px 0 0">Drag any selected point to move them all. Arrows nudge, Shift for ten. Backspace removes them.</p>
      <div class="btn" data-act="delpts" style="margin-top:8px">Remove these points</div>
      <div class="btn" data-act="resetsel">Reset them to the grid</div>
    </div>` : `<h6>This letter</h6>
    <div class="card" style="margin-top:0">
      <div class="kv"><span>Made</span><span class="ink">${KIND[g.kind]}</span></div>
      ${E.describeGlyph(ch) ? `<div class="kv"><span>Built as</span><span>${esc(E.describeGlyph(ch))}</span></div>` : ''}
      <div class="kv"><span>Width</span><span>${r0(g.w)} units</span></div>
      <div class="kv"><span>Room on the left</span><span>${r0(g.lsb)} units</span></div>
      <div class="kv"><span>Room on the right</span><span>${r0(g.rsb)} units</span></div>
      <div class="kv"><span>Points</span><span>${nodes.length}</span></div>
      <div class="kv"><span>Ink reaches</span><span>${r0(b.ymin)} to ${r0(b.ymax)}</span></div>
    </div>
    <p class="small sub" style="margin:0 0 6px">${KIND_LONG[g.kind]} Click a point to move it.</p>`}
    <div class="btn pri ${differ ? '' : 'off'}" data-act="applyall" title="${differ ? 'Carry the ' + NAMES[masterAt(s) || 'light'] + ' edits onto the other weights' : 'The weights already match'}">Apply to all weights</div>
    <div class="btn" data-act="savevar">Save as a variation</div>
    <div class="btn ${edited ? '' : 'off'}" data-act="reset">Start this letter over</div>
    <div class="btn pri" data-act="tidy" title="A point on every outer edge with level or upright handles, corners kept sharp, lines kept straight, crowded points merged, the same in both weights">Tidy up · polish the points (${nodes.length} now)</div>
    ${ed.flash && ed.flashFor === ch ? `<p class="small sub" style="margin:6px 0 0">${esc(ed.flash)}</p>` : ''}
    ${D.hasMaster(ch) ? `<div class="btn" data-act="forget" title="Go back to the drawing the Studio had before${E.masterPair(ch).source === 'imported' ? ' you brought this one in' : ' the redraw'}">${{ simplified: 'Forget the redraw', tidied: 'Forget the tidy', water: 'Forget the water reshape', smoothed: 'Forget the smoothing' }[E.masterPair(ch).source] || 'Forget the imported drawing'}</div>` : ''}
    ${E.extraChars().includes(ch) ? `<div class="btn" data-act="dropx" title="Aqua's rules keep drawing it; it just leaves the set">Take ${shown(ch)} out of the set</div>` : ''}
    ${healthLines(S.health[ch])}
    ${(() => { const r = AU.audit(ch, s); if (!r) return ''; return `<h6 style="margin-top:14px">Optical · at thickness ${s}</h6><div class="health">${r.findings.map(f => `<b class="${f.ok ? '' : 'w'}">${f.ok ? '✓' : '!'}</b>${esc(f.text)}<br>`).join('')}</div>`; })()}
    <details class="rules" ${ed.rulesOpen ? 'open' : ''}><summary>Aqua's rules at this weight</summary>
      <div class="kv"><span>Stem</span><span>${s} thick</span></div>
      <div class="kv"><span>Horizontals</span><span>${r0(th)} thick (${(th / s).toFixed(2)} of the stem)</span></div>
      <div class="kv"><span>Cut terminals</span><span>climb 0.34 to the right</span></div>
      <div class="kv"><span>Foot corners</span><span>${r0(0.30 * s)} (0.30 of the stem)</span></div>
      <div class="kv"><span>Shoulder of a cut</span><span>${r0(0.34 * s)} (0.34 of the stem)</span></div>
      <div class="kv"><span>Round overshoot</span><span>7 past the line</span></div>
      <div class="kv"><span>Small letters</span><span>521 · round tops 528</span></div>
      <div class="kv"><span>Capitals · Tall · Tails</span><span>715 · 751 · −230</span></div>
      <div class="kv"><span>Room base</span><span>${r1(E.bearing(s))} · flat 0.90 · round 0.82 · open 0.68</span></div>
      <p class="small sub" style="margin:8px 0 0">One stem, one cut, one foot, one shoulder: every letter is built from the same few parts, and what changes with the weight is a rule, not a number. That is what makes them a set.</p>
    </details>
    <details class="rules" ${ed.viewOpen ? 'open' : ''}><summary>On the canvas</summary>
      <label class="check"><input type="checkbox" id="ghosts" ${ed.ghosts ? 'checked' : ''}> Show the neighbours</label>
      <div class="row" style="margin:4px 0"><label>Between</label><input class="num-in" id="ctx" value="${esc(ed.context)}" maxlength="6" style="width:80px;text-align:left" title="the letters shown either side, e.g. no, nn, oo"></div>
      <label class="check"><input type="checkbox" id="marksck" ${ed.marks ? 'checked' : ''}> Mark bumps and overlapping points</label>
    </details>`;
  bindWeightPicker(insp);
  insp.querySelector('#linked').onchange = e => { ed.linked = e.target.checked; renderInspector(); };
  const sws = insp.querySelector('#swsize'); if (sws) { sws.oninput = () => { ed.brush = +sws.value; sws.nextElementSibling.textContent = ed.brush; };
    insp.querySelector('#swamt').oninput = e => { ed.swell = +e.target.value; e.target.nextElementSibling.textContent = ed.swell; };
    insp.querySelector('#swall').onchange = e => { ed.swellAll = e.target.checked; }; }
  insp.querySelectorAll('details.rules').forEach((dt, i) => dt.ontoggle = () => { if (i === 0) ed.rulesOpen = dt.open; else ed.viewOpen = dt.open; });
  insp.querySelector('#ghosts').onchange = e => { ed.ghosts = e.target.checked; redrawCanvas(); };
  insp.querySelector('#ctx').onchange = e => { ed.context = e.target.value || 'no'; redrawCanvas(); };
  insp.querySelector('#marksck').onchange = e => { ed.marks = e.target.checked; redrawCanvas(); };
  const round = insp.querySelector('#round');
  if (round) {
    round.oninput = () => { for (const i of list) D.setNode(ch, ed.variant, i, { r: +round.value }, which(s), false); round.nextElementSibling.textContent = (+round.value).toFixed(2); updateLive(); };
    round.onchange = () => D.commit(`Round ${list.length > 1 ? list.length + ' points' : 'point ' + (list[0] + 1)} of ${ch}`);
  }
  insp.querySelectorAll('[data-act]').forEach(el => el.onclick = e => {
    e.preventDefault();
    const act = el.dataset.act;
    if (el.classList.contains('off')) return;
    if (act === 'resetnode') D.resetNode(ch, ed.variant, list[0]);
    if (act === 'resethandles') D.resetHandles(ch, ed.variant, list[0]);
    else if (act === 'resetsel') { for (const i of list) { const v = D.variant(ch, ed.variant); delete v.light[i]; delete v.black[i]; if (v.regular) delete v.regular[i]; } D.commit(`Reset ${list.length} points of ${ch}`); }
    else if (act === 'delpts') { deleteSelection(); }
    else if (act === 'rotate') transformSel('rotate', +insp.querySelector('#rot').value);
    else if (act === 'scale') transformSel('scale', +insp.querySelector('#scl').value / 100);
    else if (act === 'flipx') transformSel('flipx'); else if (act === 'flipy') transformSel('flipy');
    else if (act === 'applyall') D.applyToAll(ch, ed.variant, masterAt(s) || 'light');
    else if (act === 'savevar') { const name = prompt('Name for the variation', `${shown(ch)} · ${D.variants(ch).length + 1}`); if (name) { const from = ed.variant; ed.variant = D.variants(ch).length; ed.sel = new Set(); D.addVariant(ch, name, from); } }
    else if (act === 'reset') { if (confirm(`Undo every change to ${shown(ch)}${ed.variant ? ' (' + D.variants(ch)[ed.variant].name + ')' : ''}?`)) { ed.sel = new Set(); D.resetGlyph(ch, ed.variant); } }
    else if (act === 'forget') { if (confirm(`Forget this drawing of ${shown(ch)} and go back to the one before?`)) D.forgetMaster(ch); }
    else if (act === 'tidy') { const r = D.tidy(ch); if (!r.ok) alert('Could not tidy it: ' + r.why); else { ed.sel = new Set(); ed.flashFor = ch; ed.flash = `Tidied: ${r.before} → ${r.points} points, never more than ${r.dev} units from the drawing. Undo (Cmd/Ctrl+Z) brings the old drawing back.`; } }
    else if (act === 'simplify') { if (confirm(`Redraw ${shown(ch)} with a point at every corner and extreme and one curve between them, in both weights? It becomes a drawn letter you edit point by point; the rules no longer apply to it. "Forget the redraw" brings this drawing back.`)) { const r = D.simplify(ch); if (!r.ok) alert('Could not redraw it: ' + r.why); else ed.sel = new Set(); } }
    else if (act === 'savefile') D.download();
    else if (act === 'dropx') { if (confirm(`Take ${shown(ch)} out of the set? The rules keep it; you can bring it back from the Health room.`)) { A().setGlyph('a'); D.removeExtra(ch); } }
  });
  const pad = insp.querySelector('#pad'); if (pad) pad.onclick = e => { const b = e.target.closest('[data-n]'); if (b && ed.sel.size) { const [dx, dy] = b.dataset.n.split(',').map(Number), m = e.shiftKey ? 10 : 1; nudgeSel(dx * m, dy * m); } };
}
// Copy and paste between letters. Copied are whole contours, the ones holding the selected
// points (all of them with nothing selected), at both weights; pasted they become an op that
// adds them to this letter at both weights, so the blend keeps working.
function copySelection() {
  const { S } = A(); const ch = S.glyph;
  const L = E.parsePath(E.outline(ch, 53)), B = E.parsePath(E.outline(ch, 106));
  const subOf = []; L.forEach((sub, si) => sub.forEach(() => subOf.push(si)));
  const want = new Set(ed.sel.size ? [...ed.sel].map(i => subOf[i]).filter(x => x != null) : L.map((_, i) => i));
  const pick = subs => E.serializePath(subs.filter((_, i) => want.has(i)));
  D.clip({ kind: 'contours', light: pick(L), black: pick(B), from: ch, n: want.size });
  const hint = document.getElementById('hint'); if (hint) hint.textContent = `copied ${want.size} contour${want.size > 1 ? 's' : ''} of ${ch} \u00b7 Cmd/Ctrl+V pastes into any letter`;
}
function pasteClip() {
  const { S } = A(); const ch = S.glyph, c = D.clip(); if (!c) return;
  if (c.kind !== 'contours') { alert('The clipboard holds drops, which go into a letter made of drops.'); return; }
  const before = flatNodes(outlineNow(ch, S.stem)).length;
  D.addContours(ch, ed.variant, c.light, c.black);
  const after = flatNodes(outlineNow(ch, S.stem)).length;
  ed.sel = new Set(Array.from({ length: after - before }, (_, i) => before + i)); redrawCanvas(); renderInspector();
}
function nudgeSel(dx, dy) { const { S } = A(); const ch = S.glyph, s = S.stem; const deltas = {}; for (const i of ed.sel) deltas[i] = [dx, dy]; D.nudgeMany(ch, ed.variant, deltas, which(s), true, ed.sel.size > 1 ? `Nudge ${ed.sel.size} points of ${ch}` : `Nudge point ${[...ed.sel][0] + 1} of ${ch}`); }
function deleteSelection() {
  const { S } = A(); const ch = S.glyph, s = S.stem, nodes = flatNodes(outlineNow(ch, s)), list = selList();
  if (!list.length) return;
  const subs = E.parsePath(outlineNow(ch, s)); let base = 0; const perSub = {};
  subs.forEach((sub, si) => { for (const i of list) if (i >= base && i < base + sub.length) perSub[si] = (perSub[si] || 0) + 1; base += sub.length; });
  for (const si in perSub) if (subs[si].length - perSub[si] < 3) { alert('An outline needs at least three points; leave some in.'); return; }
  if (!confirm(`Remove ${list.length} point${list.length > 1 ? 's' : ''} from ${ch}? The curve is joined across the gap, in both weights.`)) return;
  ed.sel = new Set(); D.deleteNodes(ch, ed.variant, list);
}

// keys
function keydown(e) {
  const { S } = A(); if (S.room !== 'Glyphs' || S.newKey) return false;
  if (/TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName) || (document.activeElement && document.activeElement.tagName === 'INPUT' && document.activeElement.type !== 'range')) return false;
  if (document.activeElement && document.activeElement.type === 'range' && !(ed.tool === 'smooth' && (e.key === 'Enter' || e.key === 'Escape'))) return false;
  const ch = S.glyph, s = S.stem, n = flatNodes(outlineNow(ch, s)).length, mod = e.metaKey || e.ctrlKey;
  const arrows = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
  if (ed.tool === 'smooth' && e.key === 'Enter') { smoothApply(); return true; }
  if (ed.tool === 'smooth' && e.key === 'Escape') { smoothCancel(); return true; }
  if (e.key === ' ' && !e.repeat) { ed.space = true; const cv = document.getElementById('canvas'); if (cv) cv.classList.add('grab'); return true; }
  if (arrows[e.key] && ed.sel.size) { const m = e.shiftKey ? 10 : 1; nudgeSel(arrows[e.key][0] * m, arrows[e.key][1] * m); return true; }
  if (e.key === 'Tab' && n) { const cur = ed.sel.size ? Math.max(...ed.sel) : -1; ed.sel = new Set([((cur + (e.shiftKey ? -1 : 1)) + n) % n]); redrawCanvas(); renderInspector(); return true; }
  if ((e.key === 'p' || e.key === 'P') && !e.metaKey && !e.ctrlKey) { togglePreview(); return true; }
  if (e.key === 'Escape') { if (ed.sel.size || ed.measure) { ed.sel = new Set(); ed.measure = null; redrawCanvas(); renderInspector(); } return true; }
  if ((e.key === 'Backspace' || e.key === 'Delete') && ed.sel.size) { deleteSelection(); return true; }
  if (mod && e.key.toLowerCase() === 'a') { ed.sel = new Set(Array.from({ length: n }, (_, i) => i)); redrawCanvas(); renderInspector(); return true; }
  if (mod && e.key.toLowerCase() === 'c') { copySelection(); return true; }
  if (mod && e.key.toLowerCase() === 'v') { pasteClip(); return true; }
  if (mod) return false;
  const k = e.key.toLowerCase();
  if (k === 'w') { toWater(); return true; }
  const tools = { v: 'select', a: 'addpoint', m: 'move', n: 'nudge', r: 'measure', c: 'compare', b: 'swell', s: 'smooth' };
  if (tools[k]) { setTool(tools[k]); return true; }
  if (e.key === '+' || e.key === '=') { zoomBy(1.25); return true; }
  if (e.key === '-') { zoomBy(0.8); return true; }
  if (e.key === '0') { ed.zoom = 1; ed.pan = [0, 0]; redrawCanvas(); return true; }
  if (k === 'g') { ed.ghosts = !ed.ghosts; redrawCanvas(); renderInspector(); return true; }
  if (k === 'l') { ed.linked = !ed.linked; renderInspector(); return true; }
  return false;
}
function keyup(e) { if (e.key === ' ') { ed.space = false; const cv = document.getElementById('canvas'); if (cv) cv.classList.remove('grab'); } }
addEventListener('keyup', keyup);
addEventListener('blur', () => { ed.space = false; });

window.AquaEditor = { room, keydown, state: ed, select: i => { ed.sel = new Set(i); } };
})();
