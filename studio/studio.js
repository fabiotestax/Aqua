// Aqua Studio — Milestone 1: the shell. Eight rooms, light and dark, a live canvas for any
// letter at any weight (view only), the Test room, and SVG export. No framework, no build:
// window.AquaEngine draws, window.AquaHealth judges, this file only shows.
(() => {
'use strict';
const E = window.AquaEngine, H = window.AquaHealth, D = window.AquaDoc, AU = window.AquaAudit;
const $ = (sel, el = document) => el.querySelector(sel);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const r1 = v => Math.round(v * 10) / 10, r0 = v => Math.round(v);

const ROOMS = ['Glyphs', 'Create', 'Weights', 'Spacing', 'Test', 'Import', 'Export', 'Guide', 'Health'];
const LABEL = { '!': '!', '.': '.', ',': ',', B: 'B' };
const shown = ch => { if (LABEL[ch]) return LABEL[ch]; const ng = E.newGlyphFor(ch); return ng && (ng.alternateOf || ng.ligatureOf) ? ng.name : ch; };
// re-render one tick later, never inside a field's own change/blur handling
const later = f => setTimeout(f, 0);
const KIND = { parametric: 'By rules', drawn: 'By you, in two weights', offset: 'From the original g', drops: 'From drops', water: 'Poured in water' };
const KIND_LONG = {
  parametric: 'This letter is built from rules. Change the thickness and every part of it is redrawn to match.',
  drawn: 'You drew this letter in Light and Black. Every other weight is a blend of those two drawings.',
  offset: 'This is the original g. Lighter weights are made by thinning its outline, with the neck kept open on purpose.',
  drops: 'This letter is built from drops on the grid, thickened with the family\'s contrast at every weight.',
  water: 'This glyph was poured in the Create room: two matched drawings, Light and Black, found from the water, and every weight between is a blend.'
};

// ── state ─────────────────────────────────────────────────────────────────────
const q = new URLSearchParams(location.search);
const store = (k, d) => { try { const v = localStorage.getItem('aqua.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem('aqua.' + k, JSON.stringify(v)); } catch {} };
const S = {
  room: ROOMS.includes(q.get('room')) ? q.get('room') : store('room', 'Glyphs'),
  glyph: q.get('glyph') && E.kindOf(q.get('glyph')) ? q.get('glyph') : store('glyph', 'g'),
  stem: q.get('stem') ? Math.max(53, Math.min(106, +q.get('stem'))) : store('stem', 78),
  theme: q.get('theme') || store('theme', 'auto'),
  text: q.get('text') || store('text', 'aqua bonefish'),
  view: q.get('view') || 'final',            // Test room: final | negative | squint | flip | mirror | heat
  guide: q.get('guide') || 'GUIDE.md',
  search: '',
  hand: null, health: null, diffs: null, docs: {}, edited: null, build: null, realFont: q.get('real') === '1', newKey: q.get('new') || null
};
const applyTheme = () => {
  if (S.theme === 'dark' || S.theme === 'light') document.documentElement.setAttribute('data-theme', S.theme);
  else document.documentElement.removeAttribute('data-theme');
};
const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark' ||
  (!document.documentElement.getAttribute('data-theme') && matchMedia('(prefers-color-scheme: dark)').matches);

// ── drawing helpers ───────────────────────────────────────────────────────────
// A letter on its own, sized by height. box 'ink' hugs the ink; 'metrics' keeps every letter on
// one baseline (tails to −250, tall letters to 780) so a row of them lines up.
function glyphSVG(ch, s, o = {}) {
  const g = E.glyph(ch, s); if (!g) return '';
  const dd = o.d || g.d;
  const b = E.bbox(dd), pad = o.pad ?? 12;
  const x0 = b.xmin - pad, x1 = b.xmax + pad;
  const y0 = o.box === 'metrics' ? -250 : b.ymin - pad, y1 = o.box === 'metrics' ? 780 : b.ymax + pad;
  const style = o.h ? ` style="height:${o.h}px"` : '';
  return `<svg viewBox="${r1(x0)} ${r1(-y1)} ${r1(x1 - x0)} ${r1(y1 - y0)}"${style} ${o.attrs || ''}><g transform="scale(1,-1)"><path d="${dd}" fill-rule="${o.fill || g.fill || 'evenodd'}"/></g></svg>`;
}
// A line of text, laid out by the engine with its own spacing and pairs.
function lineSVG(text, s, o = {}) {
  const L = E.layout(text || ' ', s, o.noKern);
  const w = Math.max(L.w, 1), h = 1015;
  const style = o.h ? `height:${o.h}px;width:auto;max-width:100%` : 'width:100%;height:auto';
  return `<svg viewBox="0 -771 ${w} ${h}" preserveAspectRatio="xMinYMid meet" style="${style};display:block"><g transform="scale(1,-1)"${o.filter ? ` filter="url(#${o.filter})"` : ''}>` +
    L.glyphs.map(g => `<g transform="${g.tf}"><path d="${g.d}" fill-rule="${E.fillRule(g.key)}"/></g>`).join('') + `</g></svg>`;
}
function bearingsAt(s) { return E.bearing(s); }

// ── health ────────────────────────────────────────────────────────────────────
function computeHealth() { S.health = H.assessAll(S.hand); }
function overall() {
  const rs = Object.values(S.health);
  const red = rs.filter(r => r.colour === 'red').length, amber = rs.filter(r => r.colour === 'amber').length;
  if (!red && !amber) return { cls: '', text: 'Everything looks good' };
  if (!red) return { cls: 'warn', text: `${amber} letter${amber > 1 ? 's' : ''} to check` };
  return { cls: 'bad', text: `${red} not Aqua yet · ${amber} to check` };
}

// ── top bar ───────────────────────────────────────────────────────────────────
function renderTop() {
  const o = overall();
  const drawn = E.allChars().filter(ch => E.kindOf(ch) === 'drawn').length;
  $('#top').innerHTML = `
    <div class="brand">Aqua<span>Studio</span></div>
    <div class="seg" id="rooms">${ROOMS.filter(r => r !== 'Create').map(r => `<b class="${r === S.room || (r === 'Glyphs' && S.room === 'Create') ? 'on' : ''}" data-room="${r}">${r}</b>`).join('')}</div>
    <div class="meta">
      <span>${E.allChars().length} letters · ${drawn} drawn by you</span>
      <span>offline</span>
      <span><i class="dot ${o.cls}"></i>${o.text}</span>
      <span id="docstate" title="${esc(D.lastLabel())}">${D.changeCount() ? `${D.changeCount()} change${D.changeCount() > 1 ? 's' : ''} · saved automatically` : 'no changes'}</span>
      <button class="iconbtn" id="histbtn" title="History: every version, saved as you work"><svg viewBox="0 0 20 20"><path d="M3.5 10a6.5 6.5 0 1 0 2-4.7M3 3v3.5h3.5M10 6.5V10l2.5 2"/></svg></button>
      <button class="iconbtn ${D.canUndo() ? '' : 'off'}" id="undo" title="Undo${D.canUndo() ? ' · ' + esc(D.lastLabel()) : ''}"><svg viewBox="0 0 20 20"><path d="M8 5L4 9l4 4M4 9h8a4 4 0 0 1 0 8h-2"/></svg></button>
      <button class="iconbtn ${D.canRedo() ? '' : 'off'}" id="redo" title="Redo"><svg viewBox="0 0 20 20"><path d="M12 5l4 4-4 4M16 9H8a4 4 0 0 0 0 8h2"/></svg></button>
      <button class="iconbtn ${D.dirty() && D.changeCount() ? 'attn' : ''}" id="save" title="Download your changes as a file (Cmd/Ctrl+S). They are already saved in this browser, with their history."><svg viewBox="0 0 20 20"><path d="M10 3v10M6 9l4 4 4-4M4 16h12"/></svg>${D.dirty() && D.changeCount() ? '<span>Save</span>' : ''}</button>
      <button class="iconbtn" id="open" title="Open a saved file"><svg viewBox="0 0 20 20"><path d="M10 13V3M6 7l4-4 4 4M4 16h12"/></svg></button>
      <input type="file" id="openfile" accept=".json,application/json" style="display:none">
      <button class="iconbtn" id="cheat" title="Keyboard shortcuts (?)"><b style="font-size:13px">?</b></button>
      <button class="iconbtn" id="theme" title="Light / dark">${isDark()
        ? '<svg viewBox="0 0 20 20"><path d="M10 3v2M10 15v2M3 10h2M15 10h2M5 5l1.4 1.4M13.6 13.6L15 15M5 15l1.4-1.4M13.6 6.4L15 5"/><path d="M10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/></svg>'
        : '<svg viewBox="0 0 20 20"><path d="M15.5 12.5A6.5 6.5 0 0 1 7.5 4.5a6.5 6.5 0 1 0 8 8z"/></svg>'}</button>
    </div>`;
  $('#rooms').onclick = e => { const b = e.target.closest('[data-room]'); if (b) go(b.dataset.room); };
  // on a phone the rooms are a strip you swipe: keep the open room in view
  if (innerWidth <= 820) { const on = $('#rooms .on'); if (on) $('#rooms').scrollLeft = on.offsetLeft - ($('#rooms').clientWidth - on.offsetWidth) / 2; }
  $('#theme').onclick = () => { S.theme = isDark() ? 'light' : 'dark'; save('theme', S.theme); applyTheme(); renderTop(); renderRoom(); };
  $('#undo').onclick = () => D.undo(); $('#redo').onclick = () => D.redo();
  $('#cheat').onclick = () => toggleCheat();
  $("#histbtn").onclick = () => window.AquaVersions && window.AquaVersions.open();
  $('#save').onclick = () => D.download();
  $('#open').onclick = () => $('#openfile').click();
  $('#openfile').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { D.openText(t); } catch (err) { alert('That is not a Studio file: ' + err.message); } }); e.target.value = ''; };
}
function go(room) { S.room = room; save('room', room); renderTop(); renderRoom(); }
function setStem(s) { S.stem = Math.max(53, Math.min(106, Math.round(s))); save('stem', S.stem); renderRoom(); }
function setGlyph(ch) { S.glyph = ch; S.newKey = null; save('glyph', ch); if (S.room !== 'Glyphs') S.room = 'Glyphs'; renderTop(); renderRoom(); }

// shared: the weight picker (segment + slider)
function weightPicker() {
  return `<h6>Weight</h6>
    <div class="seg w" data-act="weights">${E.WEIGHTS.map(w => `<b class="${w.stem === S.stem ? 'on' : ''}" data-stem="${w.stem}">${w.name}</b>`).join('')}</div>
    <div class="row"><label>Thickness</label><input type="range" min="53" max="106" step="1" value="${S.stem}" data-act="stem"><div class="v">${S.stem}</div></div>`;
}
function bindWeightPicker(root) {
  root.querySelectorAll('[data-act="weights"] b').forEach(b => b.onclick = () => setStem(+b.dataset.stem));
  // while the slider moves, only a quick preview (the Create room redraws its water roughly,
  // other rooms at most once a frame); the full redraw comes when it is let go
  root.querySelectorAll('[data-act="stem"]').forEach(i => {
    i.oninput = () => {
      const v = +i.value, out = i.parentElement.querySelector('.v'); if (out) out.textContent = v;
      if (S.room === 'Create' && window.AquaCreate) { S.stem = v; window.AquaCreate.quickStem(v); return; }
      if (stemRaf) cancelAnimationFrame(stemRaf);
      stemRaf = requestAnimationFrame(() => { stemRaf = 0; setStem(v); const n = document.querySelector('[data-act="stem"]'); if (n && document.activeElement !== n) n.focus(); });
    };
    i.onchange = () => setStem(+i.value);
  });
}
let stemRaf = 0;
function healthLines(rep) {
  return `<div class="health">${H.lines(rep).map(l =>
    `<b class="${l.ok === true ? '' : l.ok === false ? 'x' : 'q'}">${l.ok === true ? '✓' : l.ok === false ? '!' : '?'}</b>${esc(l.text)}<br>`).join('')}</div>`;
}

// ── rooms ─────────────────────────────────────────────────────────────────────
function renderRoom() {
  const root = $('#room');
  root.className = 'room';
  ({ Glyphs, Create, Weights, Spacing, Test, Import, Export, Guide, Health })[S.room](root);
  window.studioReady = true;
}

// Create — pour a new glyph out of water (studio/create.js).
function Create(root) { window.AquaCreate.room(root); }

// one step of spacing by eye: d units (as seen at this weight) on the picked pair or letter side
function nudgeSpacing(d, side) {
  const sel = S.spSel; if (!sel) return;
  const L = E.layout(S.spText || 'kiwi vexes lazy zebras', S.stem), base = c => E.baseOfForm(c) === E.S_ALT ? 's' : E.baseOfForm(c);
  if (sel.type === 'gap') {
    const pair = base(L.glyphs[sel.i - 1].key) + base(L.glyphs[sel.i].key), kS = 0.40 + 0.32 * S.stem / 106;
    D.setKern(pair, d === 'reset' ? (E.KERN[pair] || 0) : E.kernOf(pair) + d / kS);
  } else {
    const c = base(L.glyphs[sel.i].key);
    if (d === 'reset') { D.setSide(c, 0, 0, false); D.setSide(c, 1, 0); } else D.setSide(c, side, E.sideOf(c)[side] + d);
  }
}
// Glyphs — the editor (studio/editor.js).
function Glyphs(root) { if (S.newKey && D.newGlyphs()[S.newKey]) { window.AquaNew.open(S.newKey); window.AquaNew.room(root); } else { S.newKey = null; window.AquaEditor.room(root); } }

// Weights — the family, the axis, and whether every letter survives it.
function Weights(root) {
  root.classList.add('one');
  const s = S.stem, ok = E.allChars().filter(c => S.health[c].compatible), bad = E.allChars().filter(c => !S.health[c].compatible);
  root.innerHTML = `<div class="main">
    <h1 class="title">Weights</h1>
    <p class="lead">One axis, from Light to Black. Light and Black are the two drawn weights; everything between them is made live. Scrub the thickness and watch the whole set follow.</p>
    <div class="banner info"><span>✓</span><span><b>Settled:</b> the thinner drawing (thickness 53) is the <b>Light</b>. Regular will be a new drawing near thickness 78; until then it is a blend of Light and Black. The family is Light · Regular · Black.</span></div>
    <div class="panel">
      <div class="row" style="margin:0 0 18px"><label>Thickness</label><input type="range" min="53" max="106" step="1" value="${s}" data-act="stem"><div class="v">${s}</div><span class="sub small" style="width:90px">${E.weightName(s)}</span></div>
      <div class="line">${lineSVG('hamburgefontsiv', s)}</div>
    </div>
    <div class="grid3">${E.WEIGHTS.map(w => `<div class="panel" style="cursor:pointer" data-stem="${w.stem}">
        <div class="kv" style="margin:0 0 10px"><span style="font-weight:600;color:var(--ink)">${w.name}</span><span>thickness ${w.stem} · ${w.master ? 'drawn' : 'planned'}</span></div>
        <div class="line">${lineSVG('aqua', w.stem)}</div>
        <p class="small sub" style="margin:10px 0 0">${w.master ? 'A drawn weight. The axis runs between this and the other one.' : 'Not drawn yet — shown as a blend of Light and Black. Gets its own drawing in a later build.'}</p>
      </div>`).join('')}</div>
    <div class="panel">
      <h6>Works in every weight</h6>
      <p class="small sub" style="margin:0 0 12px">A letter passes when Light and Black are drawn with the same points in the same order, so every weight in between is a clean blend. ${bad.length ? `${bad.length} letter${bad.length > 1 ? 's do' : ' does'} not.` : 'Every letter passes.'}</p>
      <div class="chips">${E.allChars().map(c => `<span class="chip ${S.health[c].compatible ? 'green' : 'red'}">${shown(c)}</span>`).join('')}</div>
      ${bad.map(c => `<p class="small" style="margin:12px 0 0"><b>${shown(c)}</b> — ${esc(S.health[c].flags.find(f => f.code === 'masters')?.text || '')}</p>`).join('')}
    </div>
    <div class="panel"><h6>Ladder</h6><div class="ladder">${[53, 66, 78, 92, 106].map(st => `<div class="rung"><div class="lab">${st}<br>${E.weightName(st)}</div><div class="line" style="flex:1">${lineSVG('bonefish', st)}</div></div>`).join('')}</div></div>
  </div>`;
  bindWeightPicker(root);
  root.querySelectorAll('[data-stem]').forEach(p => p.onclick = () => setStem(+p.dataset.stem));
}

// Spacing — on hold by decision, but live to try: room from ink, edge classes, pairs.
const CLS = { f: 'flat', r: 'round', o: 'open' };
function Spacing(root) {
  root.classList.add('one');
  const s = S.stem, sb = E.bearing(s), sp = E.spacing(), fromInk = !!sp.fromInk, kS = 0.40 + 0.32 * s / 106;
  const strip = text => {
    const L = E.layout(text, s), cells = [];
    let ti = 0;
    for (let i = 0; i < L.glyphs.length; i++) {
      const gl = L.glyphs[i], g = E.glyph(gl.key, s), b = E.bbox(g.d), tx = +gl.tf.match(/-?[\d.]+/)[0];
      let space = false; const want = gl.key === E.S_ALT ? 's' : E.baseOfForm(gl.key); while (ti < text.length && text[ti] !== want && text[ti] !== gl.key) { if (text[ti] === ' ') space = true; ti++; } ti++;   // a letter set in another drawing still matches its own character
      const x0 = tx - g.lsb + g.minX, x1 = tx + g.minX + g.w + g.rsb;
      const inkL = tx + b.xmin, inkR = tx + b.xmax;
      const gap = i ? r0(inkL - cells[i - 1].inkR) : null;
      cells.push({ ch: gl.key, d: gl.d, tx, x0, x1, inkL, inkR, gap, space });
    }
    return `<div class="strip">${cells.map((c, i) => `<div class="cell">
        <svg viewBox="${r1(c.x0)} -771 ${r1(c.x1 - c.x0)} 1015"><g transform="scale(1,-1)"><rect class="box" x="${r1(c.x0)}" y="-240" width="${r1(c.x1 - c.x0)}" height="1000"/><g transform="translate(${r1(c.tx)},0)"><path d="${c.d}" fill-rule="${E.fillRule(c.ch)}"/></g></g></svg>
        <div class="gap ${c.gap != null && !c.space && (c.gap < 70 || c.gap > 85) ? 'out' : ''}">${c.gap == null ? '&nbsp;' : c.space ? 'word space' : c.gap + ' before'}</div></div>`).join('')}</div>`;
  };
  const seg = (ch, side, cur) => `<span class="seg s" data-edge="${esc(ch)}" data-side="${side}">${['f', 'r', 'o'].map(k => `<b class="${cur === k ? 'on' : ''}" data-k="${k}">${CLS[k]}</b>`).join('')}</span>`;
  const rows = E.allChars().map(c => {
    const g = E.glyph(c, s), b = E.bbox(g.d), cl = E.shapeOf(c);
    const inkL = r0(b.xmin - g.minX + g.lsb), inkR = r0(g.w + g.rsb + g.minX - b.xmax);
    const changed = sp.shape && sp.shape[c];
    return `<tr><td><span class="g">${glyphSVG(c, s, { box: 'metrics' })}</span></td><td>${shown(c)}${changed ? ' <i class="dotc"></i>' : ''}</td>
      <td>${seg(c, 0, cl[0])}</td><td>${seg(c, 1, cl[1])}</td>
      <td class="num">${r0(g.lsb)}</td><td class="num">${r0(g.rsb)}</td><td class="num">${r0(g.w)}</td>
      <td class="num" style="${inkL < 0 ? 'color:var(--bad)' : ''}">${inkL}</td><td class="num" style="${inkR < 0 ? 'color:var(--bad)' : ''}">${inkR}</td></tr>`;
  }).join('');
  const pairs = E.kernPairs(), keys = Object.keys(pairs).sort();
  const pairRows = keys.map(k => {
    const v = pairs[k], changed = sp.kern && k in sp.kern;
    return `<tr><td><b>${esc(k[0])}·${esc(k[1])}</b>${changed ? ' <i class="dotc"></i>' : ''}</td>
      <td><span class="g">${lineSVG(k, s, { h: 40, noKern: true })}</span></td><td><span class="g">${lineSVG(k, s, { h: 40 })}</span></td>
      <td class="num"><input type="number" class="num-in" data-pair="${esc(k)}" value="${v}" step="1"></td><td class="num">${Math.round(v * kS)}</td>
      <td><a href="#" data-drop="${esc(k)}">remove</a></td></tr>`;
  }).join('');
  root.innerHTML = `<div class="main">
    <h1 class="title">Spacing</h1>
    <div class="panel eye"><h6>Space by eye</h6>
      <p class="small sub" style="margin:0 0 10px">Type any words. Click <b>between two letters</b> to pull just that pair closer or push it apart; click <b>a letter</b> to give it more or less room on either side, everywhere it appears. The arrow keys work too (Shift for 5). Every change is live in every room and saved like any other.</p>
      <input class="search" id="sp-text" value="${esc(S.spText || 'kiwi vexes lazy zebras')}" style="margin-bottom:10px">
      <div id="sp-eye"></div></div>
    <p class="lead">How much room each letter keeps on its left and right, and which pairs pull closer. Everything here is live to try and lands in every room; nothing is final until the reshape lands.</p>
    <div class="banner info"><span>✓</span><span><b>Space by eye works now.</b> When letters are reshaped later, the pairs around them may need another look; the room you give a letter stays.</span></div>
    <div class="panel"><div class="row" style="margin:0 0 14px"><label>Thickness</label><input type="range" min="53" max="106" step="1" value="${s}" data-act="stem"><div class="v">${s}</div></div>
      <label class="check" style="margin:0 0 14px"><input type="checkbox" id="fromink" ${fromInk ? 'checked' : ''}> <b>Room from ink</b> &nbsp;<span class="sub">each letter's box comes from where its ink actually is, not from the old table (the j and k bugs go away; the g and B change width)</span></label>
      <h6>Rhythm</h6><p class="small sub" style="margin:0 0 10px">The gap between one letter's ink and the next should sit in the 70–85 band. Amber means it is out of band at this weight; pairs that pull closer on purpose show up here too.</p>
      ${['nnonon', 'hhohoh', 'aqua bonefish'].map(strip).join('<div style="height:10px"></div>')}</div>
    <div class="grid2">
      <div class="panel tight"><h6>How the room is set</h6><p class="small" style="margin:0">Room is set by what the edge <i>does</i>, not by which letter it is. A flat edge gets the full amount, a round one 0.82 of it, an open or slanted one 0.68. The base amount at this weight is <b>${r1(sb)} units</b>; it opens up as the letters get lighter. A word space is four of them. Change a letter's edges in the table below.</p></div>
      <div class="panel tight"><h6>Pairs</h6><p class="small" style="margin:0">${keys.length} pairs pull closer than their room alone would put them. Values are in units at Black and shrink toward Light. Edit a value, remove a pair, or add one below. ${D.spacingChanges() ? `<a href="#" id="resetsp">Put everything back to the tables</a>.` : ''}</p></div>
    </div>
    <div class="panel"><h6>Every letter at thickness ${s}</h6>
      <table><thead><tr><th></th><th>Letter</th><th>Left edge</th><th>Right edge</th><th class="num">Room left</th><th class="num">Room right</th><th class="num">Width</th><th class="num">Ink to box, left</th><th class="num">Ink to box, right</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="small sub" style="margin:10px 0 0">"Ink to box" is what the drawing actually leaves; red means the ink sticks out of its box. A blue dot marks an edge you changed.</p></div>
    <div class="panel"><h6>Pairs</h6>
      <div class="row" style="margin:0 0 12px;gap:8px"><input class="search" id="np" placeholder="two letters, e.g. ra" maxlength="2" style="width:160px;margin:0"><input type="number" class="num-in" id="nv" placeholder="units" value="-12" step="1"><div class="btn inline" id="addpair" style="margin:0">Add pair</div></div>
      <table><thead><tr><th>Pair</th><th>Room only</th><th>With the pair</th><th class="num">At Black</th><th class="num">At thickness ${s}</th><th></th></tr></thead><tbody>${pairRows}</tbody></table></div>
  </div>`;
  bindWeightPicker(root);
  $('#fromink').onchange = e => { const on = e.target.checked; later(() => D.setFromInk(on)); };
  root.querySelectorAll('[data-edge]').forEach(sg => sg.onclick = e => { const b = e.target.closest('[data-k]'); if (!b) return;
    const ch = sg.dataset.edge, side = +sg.dataset.side, cur = E.shapeOf(ch), k = b.dataset.k; later(() => D.setShape(ch, side ? cur[0] + k : k + cur[1])); });
  root.querySelectorAll('input[data-pair]').forEach(i => {
    // live while you type or scroll the number: the row's picture and the line above follow
    i.oninput = () => { const k = i.dataset.pair; D.setKern(k, +i.value, false); const cell = i.closest('tr').children[2]; if (cell) cell.innerHTML = `<span class="g">${lineSVG(k, s, { h: 40 })}</span>`; if (S.spEye) S.spEye(true); };
    i.onchange = () => { const k = i.dataset.pair, v = +i.value; later(() => D.setKern(k, v)); }; });
  root.querySelectorAll('[data-drop]').forEach(a => a.onclick = e => { e.preventDefault(); const k = a.dataset.drop; later(() => D.setKern(k, 0)); });
  $('#addpair').onclick = () => { const k = $('#np').value; if (k.length !== 2 || !E.allChars().includes(k[0]) || !E.allChars().includes(k[1])) { alert('Type two letters from the set, like "ra".'); return; } const v = +$('#nv').value; later(() => D.setKern(k, v)); };
  const rs = $('#resetsp'); if (rs) rs.onclick = e => { e.preventDefault(); if (confirm('Put the room, the edges and the pairs back to the tables?')) D.resetSpacing(); };
  // ── space by eye ──
  const eye = (partial) => {
    const txt = S.spText || 'kiwi vexes lazy zebras', L = E.layout(txt, s), sel = S.spSel;
    const H = 1015, top = -771, kS2 = 0.40 + 0.32 * s / 106;
    let parts = '';
    L.glyphs.forEach((g, i) => {
      const gg = E.glyph(g.key, s), b = E.bbox(gg.d), inkL = g.ox + b.xmin, inkR = g.ox + b.xmax;
      g.inkL = inkL; g.inkR = inkR;
      const onL = sel && sel.type === 'letter' && sel.i === i;
      if (onL) parts += `<rect class="room" x="${r1(g.x)}" y="-240" width="${r1(g.lsb)}" height="1000"/><rect class="room" x="${r1(g.x + g.adv - g.rsb)}" y="-240" width="${r1(g.rsb)}" height="1000"/><rect class="lbox" x="${r1(g.x)}" y="-240" width="${r1(g.adv)}" height="1000"/>`;
      parts += `<g class="lt ${onL ? 'on' : ''}" data-li="${i}"><rect class="hit" x="${r1(g.x)}" y="-240" width="${r1(g.adv)}" height="1000"/><g transform="${g.tf}"><path d="${g.d}" fill-rule="${E.fillRule(g.key)}"/></g></g>`;
    });
    L.glyphs.forEach((g, i) => {
      if (!i || g.after == null) return;
      const p = L.glyphs[i - 1], x0 = Math.min(p.inkR, g.inkL), x1 = Math.max(p.inkR, g.inkL), on = sel && sel.type === 'gap' && sel.i === i;
      parts += `<g class="gp ${on ? 'on' : ''}" data-gi="${i}"><rect class="hit" x="${r1(x0 - 14)}" y="-260" width="${r1(x1 - x0 + 28)}" height="1060"/>${on ? `<rect class="band" x="${r1(x0)}" y="-240" width="${r1(Math.max(2, x1 - x0))}" height="1000"/>` : ''}<text class="gn" x="${r1((x0 + x1) / 2)}" y="225" transform="scale(1,-1)">${Math.round(g.inkL - p.inkR)}</text></g>`;
    });
    let ctl = '<p class="small sub" style="margin:10px 0 0">Nothing picked. The small numbers under the line are the gaps between letters, in font units.</p>';
    const base = c => E.baseOfForm(c) === E.S_ALT ? 's' : E.baseOfForm(c);
    if (sel && sel.type === 'gap' && L.glyphs[sel.i]) {
      const a = base(L.glyphs[sel.i - 1].key), c = base(L.glyphs[sel.i].key), pair = a + c, v = E.kernOf(pair);
      const vis = Math.round(v * kS2), word = (txt.split(' ').find(w => w.includes(a + c)) || a + c);
      ctl = `<div class="eyectl"><b class="big">${esc(shown(a))} · ${esc(shown(c))}</b><span class="sub">this pair, wherever it appears</span>
        <span class="btn inline" data-k="-5">−5</span><span class="btn inline" data-k="-1">−1 closer</span><span class="val" id="kval">${vis > 0 ? '+' : ''}${vis}</span><span class="btn inline" data-k="1">apart +1</span><span class="btn inline" data-k="5">+5</span>${v ? '<a href="#" data-k="reset">reset</a>' : ''}</div>
        <div class="kslide"><span>closer</span><input type="range" id="kslide" min="-160" max="80" step="1" value="${vis}"><span>apart</span></div>
        <div class="closeup" id="closeup" data-pair="${esc(a + c)}" data-word="${esc(word)}"></div>`;
    } else if (sel && sel.type === 'letter' && L.glyphs[sel.i]) {
      const c = base(L.glyphs[sel.i].key), sd = E.sideOf(c);
      const step = side => `<span class="btn inline" data-side="${side}" data-d="-1">−</span><span class="val">${sd[side] > 0 ? '+' : ''}${sd[side]}</span><span class="btn inline" data-side="${side}" data-d="1">+</span>`;
      ctl = `<div class="eyectl"><b class="big">${esc(shown(c))}</b><span class="sub">its own room, everywhere</span><span class="lab">Left</span>${step(0)}<span class="lab">Right</span>${step(1)}${sd[0] || sd[1] ? '<a href="#" data-side="reset">reset</a>' : ''}</div>`;
    }
    const lineHTML = `<svg viewBox="${r1(-20)} ${top} ${Math.max(L.w + 40, 400)} ${H}" preserveAspectRatio="xMinYMid meet"><g transform="scale(1,-1)">${parts}</g></svg>`;
    // the pair up close, and in the company it keeps: between two n, between two o, in its word
    const closeup = () => { const cu = $('#closeup'); if (!cu) return; const pr = cu.dataset.pair, w = cu.dataset.word;
      cu.innerHTML = `<div class="cu-big">${lineSVG(pr, s, { h: 220 })}</div><div class="cu-ctx">${[`n${pr}n`, `o${pr}o`, `${pr[0]}${pr}${pr[1]}`, w].map(t => `<div>${lineSVG(t, s, { h: 70 })}</div>`).join('')}</div>`; };
    if (partial) { const el = $('#sp-eye .eyeline'); if (el) el.innerHTML = lineHTML; closeup(); return; }
    $('#sp-eye').innerHTML = `<div class="eyeline">${lineHTML}</div>${ctl}`;
    closeup();
    const ks = $('#kslide'); if (ks) {
      const pr = $('#closeup').dataset.pair;
      ks.oninput = () => { D.setKern(pr, +ks.value / kS2, false); $('#kval').textContent = (+ks.value > 0 ? '+' : '') + ks.value; eye(true); };
      ks.onchange = () => { D.setKern(pr, +ks.value / kS2); };
    }
    $('#sp-eye').querySelectorAll('[data-li]').forEach(n => n.onclick = () => { S.spSel = { type: 'letter', i: +n.dataset.li }; eye(); });
    $('#sp-eye').querySelectorAll('[data-gi]').forEach(n => n.onclick = e => { e.stopPropagation(); S.spSel = { type: 'gap', i: +n.dataset.gi }; eye(); });
    $('#sp-eye').querySelectorAll('[data-k]').forEach(n => n.onclick = e => { e.preventDefault(); nudgeSpacing(n.dataset.k === 'reset' ? 'reset' : +n.dataset.k); });
    $('#sp-eye').querySelectorAll('[data-side]').forEach(n => n.onclick = e => { e.preventDefault(); nudgeSpacing(n.dataset.side === 'reset' ? 'reset' : +n.dataset.d, +n.dataset.side); });
  };
  S.spEye = eye;
  eye();
  const st = $('#sp-text'); st.oninput = () => { S.spText = st.value; S.spSel = null; eye(); }; st.onkeydown = e => e.stopPropagation();
}

// Test — type anything, at any size, in every way of looking at it.
function Test(root) {
  root.classList.add('two');
  const s = S.stem, views = [['final', 'Normal'], ['negative', 'Negative'], ['squint', 'Squint'], ['flip', 'Upside down'], ['mirror', 'Mirrored'], ['heat', 'Darkness']];
  const cls = { final: '', negative: 'neg', squint: 'blur', flip: 'flip', mirror: 'mirror', heat: 'heat' }[S.view] || '';
  const fo = S.view === 'heat' ? { filter: 'heat' } : {};
  // the built font: wght runs 300 (Light, 53) · 400 (Regular, 78) · 900 (Black, 106)
  const wght = s <= 78 ? 300 + (s - 53) / 25 * 100 : 400 + (s - 78) / 28 * 500;
  const real = S.realFont && S.build;
  const rf = (text, px) => `<div class="realfont" style="font-variation-settings:'wght' ${wght.toFixed(0)};font-size:${px ? px + 'px' : 'min(11vw, 150px)'}">${esc(text)}</div>`;
  const avail = E.allChars().filter(c => { const g = E.newGlyphFor(c); return !(g && g.alternateOf); }).map(shown).join(' ');
  root.innerHTML = `
    <aside class="side">
      <h6>Type anything</h6>
      <input class="search" id="text" value="${esc(S.text)}" spellcheck="false" style="margin-bottom:6px">
      <p class="small sub" style="margin:0 0 16px">Letters not drawn yet are skipped. Available: ${avail}</p>
      ${weightPicker()}
      <h6>Look at it</h6>
      <div class="seg w" id="views" style="flex-wrap:wrap">${views.map(([k, n]) => `<b class="${S.view === k ? 'on' : ''}" data-view="${k}" style="flex-basis:33%">${n}</b>`).join('')}</div>
      <p class="small sub">Squint and Darkness show where the weight sits. Upside down and Mirrored hide the words so only the shapes are left.</p>
      ${E.newGlyphs && Object.values(E.newGlyphs()).some(g => g.ligatureOf && g.liga === 'asked' && g.use !== false) ? `<label class="check" title="Ligatures you poured as conceptual: shown only when asked for"><input type="checkbox" id="ligasked" ${E.LIGA.asked ? 'checked' : ''}> Conceptual ligatures</label>` : ''}
      <label class="check" title="${S.build ? 'Show the last built font file instead of the live drawing' : 'No font has been built yet'}"><input type="checkbox" id="realfont" ${S.realFont ? 'checked' : ''} ${S.build ? '' : 'disabled'}> Show the built font${S.build ? ` (${esc(S.build.version)}${S.build.draft ? ', draft' : ''})` : ''}</label>
      <div class="card"><h6>Quick words</h6>${['hamburgefontsiv', 'aqua bonefish', 'nnonon', 'liquid glass', 'vixen wax', 'quick jazz'].map(w => `<div class="var" data-word="${w}" style="cursor:pointer"><span>${w}</span></div>`).join('')}</div>
    </aside>
    <div class="main">
      <svg width="0" height="0" style="position:absolute"><filter id="heat" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" x="-300" y="-400" width="30000" height="1300">
        <feGaussianBlur stdDeviation="34"/>
        <feColorMatrix type="matrix" values="0 0 0 1 0  0 0 0 1 0  0 0 0 1 0  0 0 0 0 1"/>
        <feComponentTransfer><feFuncR type="table" tableValues="0.04 0.08 0.10 0.95 1 1"/><feFuncG type="table" tableValues="0.04 0.10 0.55 0.85 0.45 1"/><feFuncB type="table" tableValues="0.05 0.55 0.85 0.15 0.05 0.85"/></feComponentTransfer>
      </filter></svg>
      <div class="stage ${cls}" style="margin-bottom:18px">${real ? rf(S.text) : `<div class="line">${lineSVG(S.text, s, fo)}</div>`}</div>
      <div class="stage ${cls}"><div class="ladder">${[16, 24, 40, 72, 120].map(px => `<div class="rung"><div class="lab">${px} px</div>${real ? rf(S.text, px) : lineSVG(S.text, s, { h: px * 1.015, ...fo })}</div>`).join('')}</div></div>
      <p class="small sub" style="margin-top:14px">Sizes are true to the screen: the ladder shows the same words at 16, 24, 40, 72 and 120 pixels, at ${E.weightName(s)} (thickness ${s}).${real ? ` This is the built font, version ${esc(S.build.version)}${S.build.draft ? ' (draft)' : ''} from ${esc(S.build.date)} — it lags behind edits made since.` : ''}</p>
    </div>`;
  bindWeightPicker(root);
  const rfc = $('#realfont'); if (rfc) rfc.onchange = () => { S.realFont = rfc.checked; renderRoom(); };
  const lgc = $('#ligasked'); if (lgc) lgc.onchange = () => { E.setLigatures({ asked: lgc.checked }); renderRoom(); };
  const t = $('#text'); t.oninput = () => { S.text = t.value; save('text', S.text); if (S.realFont && S.build) { renderRoom(); $('#text').focus(); return; } root.querySelectorAll('.stage').forEach((st, i) => {
    st.innerHTML = i === 0 ? `<div class="line">${lineSVG(S.text, S.stem, fo)}</div>` : `<div class="ladder">${[16, 24, 40, 72, 120].map(px => `<div class="rung"><div class="lab">${px} px</div>${lineSVG(S.text, S.stem, { h: px * 1.015, ...fo })}</div>`).join('')}</div>`; }); };
  $('#views').onclick = e => { const b = e.target.closest('[data-view]'); if (b) { S.view = b.dataset.view; renderRoom(); } };
  root.querySelectorAll('[data-word]').forEach(w => w.onclick = () => { S.text = w.dataset.word; save('text', S.text); renderRoom(); });
}

// Import — the round trip back in: drop the sheet, see what changed, bring it in.
const IM = { files: [], rows: null, weight: null, err: null };
function Import(root) {
  root.classList.add('one');
  const diffs = S.diffs;
  const rows = IM.rows;
  root.innerHTML = `<div class="main">
    <h1 class="title">Import</h1>
    <p class="lead">Bring a drawing back in. Export a sheet, move points in Illustrator (never add or delete them), save as plain SVG, and drop the file here. The Studio reads which letters changed and lets you bring them in as drawn weights.</p>
    <div class="drop" id="drop"><b>Drop an SVG sheet here</b>or <a href="#" id="browse">choose a file</a>. Black and Light sheets can be dropped together.<input type="file" id="svgfile" accept=".svg,image/svg+xml" multiple style="display:none"></div>
    ${IM.err ? `<div class="banner warn" style="margin-top:14px"><span>!</span><span>${esc(IM.err)}</span></div>` : ''}
    ${rows ? rows.map(r => `<div class="panel" style="margin-top:18px">
      <div class="kv" style="margin:0 0 6px"><span style="font-weight:600;color:var(--ink)">${esc(r.file)}</span><span>${r.weight ? (r.weight === 'black' ? 'Black · thickness 106' : 'Light · thickness 53') : 'weight unknown'} · ${r.items.length} letters found</span></div>
      ${r.weight ? '' : `<div class="row" style="margin:0 0 10px"><label>Which weight is this?</label><span class="seg s" data-file="${esc(r.file)}"><b data-w="black">Black</b><b data-w="regular">Light</b></span></div>`}
      <table><thead><tr><th>Letter</th><th>Your drawing</th><th>What the Studio has</th><th>Difference</th><th>Bring in</th></tr></thead><tbody>
      ${r.items.map(it => `<tr>
        <td><b>${esc(it.label)}</b><br><span class="sub small">${it.points} points</span></td>
        <td><span class="g">${pathSVG(it.d)}</span></td>
        <td><span class="g">${pathSVG(it.mine)}</span></td>
        <td class="${it.ok ? '' : 'bad'}">${esc(it.note)}</td>
        <td>${it.ok && it.changed ? `<input type="checkbox" data-file="${esc(r.file)}" data-ch="${esc(it.ch)}" checked>` : ''}</td></tr>`).join('')}</tbody></table>
      <div class="btn pri inline" data-bring="${esc(r.file)}" style="margin-top:14px">Bring the ticked letters in</div>
      <div class="btn inline" data-discard="${esc(r.file)}" style="margin-top:14px">Discard</div>
    </div>`).join('') : ''}
    <div class="grid2" style="margin-top:18px">
      <div class="panel tight"><h6>Four rules for the round trip</h6><ol class="small" style="margin:0;padding-left:18px;line-height:1.7"><li>Keep each path's name — that is how a drawing finds its letter.</li><li>Keep each letter inside its own cell. Moving it within the cell changes its room, which is fine.</li><li>Flatten before saving so the path carries no transform.</li><li>Save as plain SVG and ignore the guides layer. <b>Move points, never add or delete them.</b></li></ol></div>
      <div class="panel tight"><h6>What a drawing becomes</h6><p class="small" style="margin:0">A letter you bring in stops following the rules and becomes a drawn weight, like the fifteen already in. Bring in one weight and the other stays as it is, so the axis still has two matching drawings. Bring in both for the change to hold across the range. "Forget the imported drawing" in the Glyphs room takes it back out.</p></div>
    </div>
    <div class="panel"><h6>The last round (already in)</h6>
      <p class="small sub" style="margin:0 0 8px">${diffs ? `The two sheets that came back in September. ${diffs.length} letters differ from what the rules draw or were carried over from the other weight; all but B are in as drawn weights.` : 'Reading the returned files…'}</p>
      ${diffs ? diffs.map(d => `<div class="diffrow"><div class="name">${esc(d.name === 'B.cap' ? 'B' : d.name)}<small>${esc(d.devLabel === 'identical' ? 'identical' : d.devLabel + ' moved')}</small></div>
        ${['black', 'regular'].map(k => `<div><svg viewBox="${d.vb}" preserveAspectRatio="xMidYMid meet"><g transform="${d.shift}"><path d="${d[k + 'Theirs']}" fill-rule="evenodd"/></g><path class="mine" d="${d[k + 'Mine']}" fill-rule="evenodd"/></svg><div class="cap">${k === 'black' ? 'Black' : 'Light'} · ${esc(d[k + 'DevLabel'])}</div></div>`).join('')}</div>`).join('') : ''}
    </div>
  </div>`;
  const drop = $('#drop'), input = $('#svgfile');
  $('#browse').onclick = e => { e.preventDefault(); input.click(); };
  input.onchange = e => { readSheets([...e.target.files]); e.target.value = ''; };
  drop.ondragover = e => { e.preventDefault(); drop.classList.add('over'); };
  drop.ondragleave = () => drop.classList.remove('over');
  drop.ondrop = e => { e.preventDefault(); drop.classList.remove('over'); readSheets([...e.dataTransfer.files]); };
  root.querySelectorAll('[data-file] b[data-w]').forEach(b => b.onclick = () => { const r = IM.rows.find(x => x.file === b.closest('[data-file]').dataset.file); r.weight = b.dataset.w; compareRows(r); renderRoom(); });
  root.querySelectorAll('[data-bring]').forEach(b => b.onclick = () => {
    const r = IM.rows.find(x => x.file === b.dataset.bring); if (!r.weight) { IM.err = 'Say which weight this sheet is first.'; renderRoom(); return; }
    const picked = [...root.querySelectorAll(`input[type=checkbox][data-file="${CSS.escape(r.file)}"]:checked`)].map(i => i.dataset.ch);
    let n = 0; const fails = [];
    for (const ch of picked) { const it = r.items.find(x => x.ch === ch); const res = D.importMaster(ch, r.weight, it.d); if (res.ok) n++; else fails.push(`${shown(ch)}: ${res.why}`); }
    IM.rows = IM.rows.filter(x => x !== r); IM.err = fails.length ? 'Could not bring in ' + fails.join('; ') : null;
    D.commit(`Bring in ${n} drawing${n === 1 ? '' : 's'} from ${r.file}`);
  });
  root.querySelectorAll('[data-discard]').forEach(b => b.onclick = () => { IM.rows = IM.rows.filter(x => x.file !== b.dataset.discard); renderRoom(); });
}
function pathSVG(d) { if (!d) return ''; const b = E.bbox(d); if (!b) return ''; return `<svg viewBox="${r1(b.xmin - 10)} ${r1(-780)} ${r1(b.xmax - b.xmin + 20)} ${r1(780 + 250)}" style="height:56px;width:auto"><g transform="scale(1,-1)"><path d="${d}" fill-rule="evenodd"/></g></svg>`; }
// Read dropped sheets: find each glyph path, map it into font units from its cell, compare.
function readSheets(files) {
  IM.err = null;
  const svgs = files.filter(f => /\.svg$/i.test(f.name) || f.type === 'image/svg+xml');
  if (!svgs.length) { IM.err = 'That is not an SVG file.'; renderRoom(); return; }
  Promise.all(svgs.map(f => f.text().then(t => ({ name: f.name, text: t })))).then(list => {
    IM.rows = IM.rows || [];
    for (const { name, text } of list) {
      const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
      const paths = [...doc.querySelectorAll('path[id^="glyph."]')];
      if (!paths.length) { IM.err = `${name}: no letters found — the paths need their glyph.<name> ids.`; continue; }
      const m = /stem\s+(\d+)u/.exec(text) || /(\d{2,3})/.exec(name);
      const stem = m ? +m[1] : null;
      const weight = stem === 106 ? 'black' : stem === 53 ? 'regular' : null;
      const byName = {}; for (const ch of E.allChars()) byName[E.GNAME[ch] || ch] = ch;
      // the 2025 sheets carried the digits and no l; today's sheets are laid out in allChars() order
      const v1 = !!doc.querySelector('path[id="glyph.zero"]') && !doc.querySelector('path[id="glyph.l"]');
      const cells = E.cellOrigins(v1 ? E.ORDER_V1 : E.allChars().join(''));
      const items = [];
      for (const p of paths) {
        const gname = p.id.slice(6), ch = byName[gname]; if (!ch) continue;
        const cell = cells[gname]; if (!cell) continue;
        const raw = E.toFontUnits(E.normalizeSVGPath(p.getAttribute('d') || ''), cell.ox, cell.oy);
        items.push({ ch, label: shown(ch), raw, points: E.nodes(raw).reduce((n, s) => n + s.length, 0) });
      }
      const row = { file: name, weight, items };
      if (weight) compareRows(row);
      IM.rows = IM.rows.filter(x => x.file !== name).concat([row]);
    }
    renderRoom();
  });
}
function compareRows(r) {
  const stem = r.weight === 'black' ? 106 : 53;
  for (const it of r.items) {
    // the sheet placed the ink at the cell edge (export shifts by the letter's left ink edge); undo that
    it.d = E.translatePath(it.raw, E.glyph(it.ch, stem).minX, 0);
    // compare with the letter as it is now — the sheet went out with every Studio edit in it
    const mine = E.serializePath(E.parsePath(E.outline(it.ch, r.weight === 'black' ? 106 : 53)));
    it.mine = mine;
    const chk = E.sameSkeleton(it.d, mine);
    if (!chk.ok) { it.ok = false; it.changed = true; it.note = 'Cannot bring in — ' + chk.why; continue; }
    const A = E.samplePath(it.d, 0, 0), B = E.samplePath(mine, 0, 0);
    const dev = Math.max(E.devOneWay(A, B), E.devOneWay(B, A));
    it.ok = true; it.changed = dev >= 1; it.note = dev < 1 ? 'unchanged' : `${Math.round(dev)} units moved`;
  }
}

// Export — the SVG round trip out, plus where the font build will go.
function Export(root) {
  root.classList.add('one');
  const s = S.stem;
  const sheet = E.exportSVG(s);
  const src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(sheet);
  root.innerHTML = `<div class="main">
    <h1 class="title">Export</h1>
    <p class="lead">Every letter goes out as one plain path on a ruled sheet, ready for Illustrator, with every change you have made in the Studio included. Edit both drawn weights if you want a change to hold across the whole range.</p>
    <div class="panel">
      <h6>SVG sheet</h6>
      <div class="btn pri inline" data-dl="106">Black · thickness 106</div>
      <div class="btn pri inline" data-dl="53">Light · thickness 53</div>
      <div class="btn inline" data-dl="${s}">Current · ${E.weightName(s)} (${s})</div>
      <div class="row" style="margin:10px 0 0;max-width:420px"><label>Thickness</label><input type="range" min="53" max="106" step="1" value="${s}" data-act="stem"><div class="v">${s}</div></div>
      <p class="small sub" style="margin:8px 0 0">${E.allChars().length} letters on a 6-column grid · pink rules are baseline, small-letter height and tails · the guides layer is ignored on the way back.</p>
    </div>
    <div class="panel"><h6>Preview of the sheet at thickness ${s}</h6><div class="sheet"><img alt="export sheet" src="${src}"></div></div>
    <div class="grid2">
      <div class="panel tight"><h6>Font file</h6>${S.build ? `<div class="kv"><span>Last build</span><span class="ink">${esc(S.build.family)} ${esc(S.build.version)}${S.build.draft ? ' · draft' : ''}</span></div>
        <div class="kv"><span>When</span><span>${esc(S.build.date)}</span></div>
        <div class="kv"><span>Gate</span><span style="color:var(--${S.build.gate.open ? 'ok' : 'bad'})">${S.build.gate.open ? 'open' : 'closed — ' + S.build.gate.red.length + ' not Aqua yet'}</span></div>
        <div class="kv"><span>Every letter blends</span><span>${S.build.interpolatable ? 'yes' : 'no'}</span></div>
        <div class="kv"><span>Weights</span><span>${S.build.masters.map(m => m.name).join(' · ')}</span></div>
        <a class="btn pri" href="fonts/Aqua-VF.woff2" download="Aqua-VF-${esc(S.build.version)}.woff2" style="margin-top:10px">Download the font (WOFF2, ${S.build.size_kb} KB)</a>
        <p class="small sub" style="margin:8px 0 0">A draft is built with the gate closed, to look at. The real one waits until every letter is green. Ask for a new build when your edits are in.</p>` : `<p class="small" style="margin:0">No font built yet. The build runs in the workshop, not the browser; ask for one.</p>`}</div>
      <div class="panel tight"><h6>How a build happens</h6><p class="small" style="margin:0">The drawings go out of the engine as three weights — Light, Regular, Black — and through the font tools: a check that every letter blends cleanly across the range, then the variable font itself, plus an editable Glyphs file. Every build is numbered; the number, the date and the gate state are kept with the font.</p></div>
    </div>
  </div>`;
  bindWeightPicker(root);
  root.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => {
    const st = +b.dataset.dl, name = st === 106 ? 'aqua-black-106.svg' : st === 53 ? 'aqua-light-53.svg' : `aqua-${st}u.svg`;
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([E.exportSVG(st)], { type: 'image/svg+xml' })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
}

// Guide — the project's own notes, rendered in the app.
const DOCS = [['GUIDE.md', 'How to use the Studio', 'GUIDE.md'], ['AQUA-STATUS.md', 'Where things stand', '../AQUA-STATUS.md'], ['CLAUDE.md', 'How to work in the repository', '../CLAUDE.md'], ['SPEC.md', 'The Studio plan', '../studio/SPEC.md']];
function Guide(root) {
  root.classList.add('one');
  const cur = DOCS.find(d => d[0] === S.guide) || DOCS[0];
  root.innerHTML = `<div class="main">
    <h1 class="title">Guide</h1>
    <p class="lead">How to use the Studio, and the notes the project runs on, as they are in the repository.</p>
    <div class="tabs" id="tabs">${DOCS.map(d => `<b class="${d[0] === cur[0] ? 'on' : ''}" data-doc="${d[0]}">${d[1]}</b>`).join('')}</div>
    <div class="panel md" id="doc">${S.docs[cur[0]] ? md(S.docs[cur[0]]) : '<p class="sub">Loading…</p>'}</div>
  </div>`;
  $('#tabs').onclick = e => { const b = e.target.closest('[data-doc]'); if (b) { S.guide = b.dataset.doc; renderRoom(); } };
  if (!S.docs[cur[0]]) fetch(cur[2]).then(r => r.ok ? r.text() : 'Could not load ' + cur[0]).then(t => { S.docs[cur[0]] = t; if (S.room === 'Guide' && S.guide === cur[0]) renderRoom(); });
}
// A small markdown renderer: headings, lists, code, tables, rules, inline marks. Enough for our notes.
function md(src) {
  const inline = t => esc(t).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<i>$2</i>').replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>');
  const lines = src.split('\n'), out = []; let i = 0;
  while (i < lines.length) {
    const l = lines[i];
    if (/^```/.test(l)) { const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]); i++; out.push(`<pre><code>${esc(buf.join('\n'))}</code></pre>`); continue; }
    if (/^#{1,3} /.test(l)) { const n = l.match(/^#+/)[0].length; out.push(`<h${n}>${inline(l.replace(/^#+ /, ''))}</h${n}>`); i++; continue; }
    if (/^---+\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^\|/.test(l)) { const rows = []; while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
      const cells = r => r.replace(/^\||\|$/g, '').split('|').map(c => c.trim());
      const body = rows.filter(r => !/^\|[\s:-|]+\|$/.test(r));
      out.push('<table>' + body.map((r, k) => `<tr>${cells(r).map(c => `<${k ? 'td' : 'th'}>${inline(c)}</${k ? 'td' : 'th'}>`).join('')}</tr>`).join('') + '</table>'); continue; }
    if (/^\s*[-*] /.test(l) || /^\s*\d+\. /.test(l)) { const ord = /^\s*\d+\. /.test(l), items = [];
      while (i < lines.length && (/^\s*[-*] /.test(lines[i]) || /^\s*\d+\. /.test(lines[i]) || /^\s{2,}\S/.test(lines[i]))) { if (/^\s*([-*]|\d+\.) /.test(lines[i])) items.push(lines[i].replace(/^\s*([-*]|\d+\.) /, '')); else items[items.length - 1] += ' ' + lines[i].trim(); i++; }
      out.push(`<${ord ? 'ol' : 'ul'}>${items.map(t => `<li>${inline(t)}</li>`).join('')}</${ord ? 'ol' : 'ul'}>`); continue; }
    if (/^> /.test(l)) { const buf = []; while (i < lines.length && /^> /.test(lines[i])) buf.push(lines[i++].slice(2)); out.push(`<blockquote>${inline(buf.join(' '))}</blockquote>`); continue; }
    if (!l.trim()) { i++; continue; }
    const buf = []; while (i < lines.length && lines[i].trim() && !/^(#{1,3} |```|\||---|\s*[-*] |\s*\d+\. |> )/.test(lines[i])) buf.push(lines[i++]);
    out.push(`<p>${inline(buf.join(' '))}</p>`);
  }
  return out.join('\n');
}

// Health — the sheet, the gate, the list of what is broken.
function Health(root) {
  root.classList.add('one');
  const chars = E.allChars(), reps = chars.map(c => S.health[c]);
  const n = k => reps.filter(r => r.colour === k).length;
  const broken = reps.filter(r => r.colour !== 'green').sort((a, b) => a.score - b.score);
  const gate = n('red') === 0 && n('amber') === 0;
  const cats = D.categories(), byCat = {}; for (const c of chars) { const k = D.categoryOf(c); (byCat[k] || (byCat[k] = [])).push(c); }
  const extras = E.extraChars(), spare = E.spareChars().filter(c => !extras.includes(c)), drops = chars.filter(c => E.kindOf(c) === 'drops');
  root.innerHTML = `<div class="main">
    <h1 class="title">Health</h1>
    <p class="lead">Every letter gets a score from its own geometry — smooth curves, points on the edges, works in every weight, sits in its box — and your verdicts sit on top: a letter you mark as not Aqua is red whatever the geometry says.</p>
    <div class="banner ${gate ? 'ok' : 'warn'}"><span>${gate ? '✓' : '!'}</span><span><b>Build gate: ${gate ? 'open' : 'closed'}.</b> ${gate ? 'Every letter is green — a font could be built from this set.' : `${n('red')} letter${n('red') === 1 ? '' : 's'} not Aqua yet and ${n('amber')} to check. The font build waits until the set is green.`}</span></div>
    <div class="grid3" style="margin-bottom:18px">
      ${[['green', 'Looks good'], ['amber', 'Needs a look'], ['red', 'Not Aqua yet']].map(([k, t]) => `<div class="panel tight"><div class="kv" style="margin:0"><span><i class="dot ${k === 'amber' ? 'warn' : k === 'red' ? 'bad' : ''}"></i>${t}</span><span class="ink" style="font-size:22px;font-weight:700">${n(k)}</span></div></div>`).join('')}
    </div>
    <div class="panel" style="margin-bottom:18px"><h6>The set</h6>
      <div class="kv" style="margin:0 0 10px"><span>Glyphs in Aqua</span><span class="ink" style="font-size:22px;font-weight:700">${chars.length}</span></div>
      <p class="small sub" style="margin:0 0 10px">${E.ORDER.length} from the start${extras.length ? `, ${extras.length} from Aqua's rules` : ''}${drops.length ? `, ${drops.length} from drops` : ''}. By category — change a letter's category in the Glyphs room, or edit the list here:</p>
      <div class="chips" id="cats">${cats.map(k => `<span class="chip ${byCat[k] ? 'green' : ''}" title="${esc((byCat[k] || []).map(shown).join(' ') || 'none yet')}">${esc(k)} · ${(byCat[k] || []).length}${D.DEFAULT_CATEGORIES.includes(k) ? '' : ` <a href="#" data-dropcat="${esc(k)}" title="Remove this category">×</a>`}</span>`).join('')}${Object.keys(byCat).filter(k => !cats.includes(k)).map(k => `<span class="chip amber" title="used but not in the list">${esc(k)} · ${byCat[k].length}</span>`).join('')}
        <span class="chip" style="padding:0 4px 0 10px"><input id="newcat" placeholder="new category…" style="border:0;background:none;color:inherit;font:inherit;width:120px;outline:none"><a href="#" id="addcat" title="Add">+</a></span></div>
      ${spare.length || extras.length ? (() => { const groups = {}; for (const c of spare) (groups[D.categoryOf(c)] || (groups[D.categoryOf(c)] = [])).push(c);
        return `<p class="small sub" style="margin:12px 0 6px">${spare.length ? `Aqua can build these from the family's own parts; click one to bring it in, or add a whole group:` : 'Everything Aqua can build is in the set.'}</p>
        ${Object.keys(groups).map(k => `<div class="row" style="margin:4px 0;align-items:flex-start"><label style="width:110px;padding-top:4px">${esc(k)} · ${groups[k].length} <a href="#" data-addall="${esc(k)}" class="small">add all</a></label><div class="chips">${groups[k].map(c => `<span class="chip" data-addx="${esc(c)}" style="cursor:pointer" title="${esc(E.describeGlyph(c) || 'by rules')}"><span style="display:inline-block;height:18px;vertical-align:middle">${glyphSVG(c, 106, { box: 'metrics', pad: 2, h: 18 })}</span> ${shown(c)}</span>`).join('')}</div></div>`).join('')}
        ${extras.length ? `<div class="chips" style="margin-top:8px">${extras.map(c => `<span class="chip green" title="${esc(E.describeGlyph(c) || 'in the set, from the rules')}">${shown(c)} <a href="#" data-dropx="${esc(c)}" title="Take it out again">×</a></span>`).join('')}</div>` : ''}`; })() : ''}
    </div>
    <div class="tiles">${reps.map(r => `<div class="tile ${r.colour}" data-ch="${esc(r.ch)}"><div class="g">${glyphSVG(r.ch, 106, { box: 'metrics' })}</div><div class="s"><span>${shown(r.ch)}</span><span>${r.score}</span></div><div class="f">${esc(r.flags[0]?.text || 'Clean')}</div></div>`).join('')}</div>
    <div class="panel" style="margin-top:18px"><h6>What needs work</h6>
      ${broken.length ? `<table><thead><tr><th></th><th>Letter</th><th class="num">Score</th><th>Findings</th></tr></thead><tbody>${broken.map(r => `<tr><td><span class="g">${glyphSVG(r.ch, 106, { box: 'metrics' })}</span></td><td><b>${shown(r.ch)}</b><br><span class="sub small">${KIND[E.kindOf(r.ch)]}</span></td><td class="num" style="color:var(--${r.colour === 'red' ? 'bad' : 'warn'})">${r.score}</td><td>${r.flags.map(f => esc(f.text)).join('<br>')}</td></tr>`).join('')}</tbody></table>` : '<p class="small sub" style="margin:0">Nothing. Every letter is green.</p>'}
    </div>
    <div class="panel" style="margin-top:18px"><h6>Six optical checks · at thickness ${S.stem}</h6>
      <p class="small sub" style="margin:0 0 12px">What a trained eye would notice, letter by letter. They never change a drawing; they say where to look. Click a letter to open it.</p>
      ${(() => { const all = AU.auditAll(S.stem, chars); const laws = AU.LAWS;
        const perLaw = laws.map(([k, n, d]) => ({ k, n, d, bad: chars.filter(c => all[c].findings.some(f => f.law === k && !f.ok)) }));
        return `<div class="chips" style="margin-bottom:14px">${perLaw.map(l => `<span class="chip ${l.bad.length ? 'amber' : 'green'}" title="${esc(l.d)}">${l.n} · ${l.bad.length ? l.bad.length + ' to look at' : 'all clear'}</span>`).join('')}</div>
        <table><thead><tr><th>Letter</th>${laws.map(l => `<th title="${esc(l[2])}">${l[1]}</th>`).join('')}<th>First thing to look at</th></tr></thead><tbody>
        ${chars.map(c => { const r = all[c]; const first = r.findings.find(f => !f.ok);
          return `<tr data-ch="${esc(c)}" style="cursor:pointer"><td><b>${shown(c)}</b></td>${laws.map(l => { const fs = r.findings.filter(f => f.law === l[0]); const bad = fs.some(f => !f.ok); return `<td title="${esc(fs.map(f => f.text).join(' '))}" style="color:var(--${!fs.length ? 'faint' : bad ? 'warn' : 'ok'})">${!fs.length ? '·' : bad ? '!' : '✓'}</td>`; }).join('')}<td class="small">${first ? esc(first.text) : '<span class="sub">nothing</span>'}</td></tr>`; }).join('')}</tbody></table>`; })()}
    </div>
    ${S.build ? `<div class="panel tight" style="margin-top:18px"><h6>Last font build</h6><p class="small" style="margin:0">${esc(S.build.family)} ${esc(S.build.version)}${S.build.draft ? ' (draft)' : ''} · ${esc(S.build.date)} · gate ${S.build.gate.open ? 'open' : 'closed'} · every letter blends: ${S.build.interpolatable ? 'yes' : 'no'}.</p></div>` : ''}
    <p class="small sub">Scores are computed live from the outlines at thicknesses 53, 78 and 106; the worst weight governs. Your verdicts come from tools/hand.json.</p>
  </div>`;
  root.querySelectorAll('.tile, tr[data-ch]').forEach(t => t.onclick = () => setGlyph(t.dataset.ch));
  root.querySelectorAll('[data-addx]').forEach(c => c.onclick = () => later(() => D.addExtra(c.dataset.addx)));
  root.querySelectorAll('[data-addall]').forEach(a => a.onclick = e => { e.preventDefault(); const k = a.dataset.addall; later(() => D.addExtras(spare.filter(c => D.categoryOf(c) === k), `Add the ${k.toLowerCase()} from Aqua's construction`)); });
  root.querySelectorAll('[data-dropx]').forEach(a => a.onclick = e => { e.preventDefault(); later(() => D.removeExtra(a.dataset.dropx)); });
  root.querySelectorAll('[data-dropcat]').forEach(a => a.onclick = e => { e.preventDefault(); later(() => D.setCategories(cats.filter(k => k !== a.dataset.dropcat))); });
  const addCat = () => { const v = $('#newcat').value.trim(); if (!v) return; if (cats.includes(v)) { alert(`There is already a category called ${v}.`); return; } later(() => D.setCategories([...cats, v])); };
  $('#addcat').onclick = e => { e.preventDefault(); addCat(); };
  $('#newcat').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); addCat(); } e.stopPropagation(); };
}

// ── boot ──────────────────────────────────────────────────────────────────────
window.AquaStudio = { S, go, setStem, setGlyph, render: renderRoom, renderRoom, renderTop, glyphSVG, lineSVG, weightPicker, bindWeightPicker, healthLines, KIND, KIND_LONG, shown, esc };
applyTheme();
D.init();
computeHealth();
renderTop(); renderRoom();
D.onChange(() => { computeHealth(); renderTop(); renderRoom(); });
const CHEAT = [
  ['Everywhere', [['Cmd/Ctrl Z', 'Undo'], ['Shift Cmd/Ctrl Z', 'Redo'], ['Cmd/Ctrl S', 'Save your changes to a file'], ['Cmd/Ctrl O', 'Open a saved file'], ['1 · 2 · 3', 'Light · Regular · Black'], ['[ · ]', 'Previous · next letter'], ['Cmd/Ctrl N', 'New letter from drops'], ['?', 'This sheet'], ['Esc', 'Close this sheet, let go of a selection']]],
  ['Editing a letter', [['Click', 'Select a point'], ['Shift click', 'Add or remove a point from the selection'], ['Drag on empty space', 'Select everything inside the rectangle (Shift adds)'], ['Cmd/Ctrl A', 'Select every point'], ['Cmd/Ctrl C · V', 'Copy the selected contours · paste them into any letter'], ['While dragging', 'A guide appears when the point lines up with another, or sits at 45° to its neighbours'], ['Drag a selected point', 'Move the selection · snaps to guides and points · Shift for no snap'], ['Arrows', 'Nudge one unit · Shift for ten'], ['Tab · Shift Tab', 'Next · previous point'], ['Backspace', 'Remove the selected points'], ['V · A · M · N · R · C', 'Select · Add point · Move · Nudge · Measure · Compare'], ['Space + drag', 'Look around'], ['Scroll · + · −', 'Zoom'], ['0 · double-click', 'Fit the letter'], ['Drag a small square', 'Pull a handle of the selected point · a smooth point stays smooth, Alt breaks it · Shift keeps it level or upright'], ['P', 'Preview: the letter big and clean, no points or guides'], ['G', 'Show or hide the neighbours'], ['L', 'Move all weights together, or only the one on screen']]],
  ['A letter from drops', [['Click a tile', 'Drop a blob; blobs that touch merge like water'], ['B · S', 'Blob · Stroke (taps continue the stroke you are on)'], ['Cmd/Ctrl C · V', 'Copy the selected stroke (or all) · paste into another drops letter'], ['Esc', 'Start a new stroke next time'], ['V · A · E', 'Select · Add drop · Erase'], ['Arrows', 'Move the selected drop one tile'], ['Backspace', 'Remove the selected drop'], ['Space + drag', 'Look around'], ['Scroll', 'Zoom']]]
];
function toggleCheat(force) {
  let el = $('#cheatsheet');
  if (el && force !== true) { el.remove(); return; }
  if (el) return;
  el = document.createElement('div'); el.id = 'cheatsheet';
  el.innerHTML = `<div class="sheet-card"><div class="kv" style="margin:0 0 10px"><b style="font-size:16px">Keyboard shortcuts</b><a href="#" id="cheatclose">Close</a></div>
    <div class="cheatcols">${CHEAT.map(([t, rows]) => `<div><h6>${t}</h6><table>${rows.map(([k, w]) => `<tr><td class="key-cell"><kbd>${k}</kbd></td><td>${w}</td></tr>`).join('')}</table></div>`).join('')}</div></div>`;
  document.body.appendChild(el);
  el.onclick = e => { if (e.target === el || e.target.id === 'cheatclose') { e.preventDefault(); el.remove(); } };
}
addEventListener('keydown', e => {
  const mod = e.metaKey || e.ctrlKey;
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName);
  if (e.key === 'Escape' && $('#cheatsheet')) { $('#cheatsheet').remove(); return; }
  if (e.key === 'Escape' && $('#history')) { $('#history').remove(); return; }
  if (e.key === 'Escape' && $('#newletter')) { $('#newletter').remove(); return; }
  if (e.key === 'Enter' && $('#newletter') && !$('#newletter').contains(document.activeElement)) { e.preventDefault(); $('#nl-go').click(); return; }
  if (!typing && e.key === '?') { e.preventDefault(); toggleCheat(); return; }
  if (mod && e.key.toLowerCase() === 'o') { e.preventDefault(); $('#openfile').click(); return; }
  if (mod && e.key.toLowerCase() === 'n') { e.preventDefault(); if (window.AquaNew) window.AquaNew.startNew(); return; }
  if (!typing && !mod && ['1', '2', '3'].includes(e.key) && S.room !== 'Test') { setStem([53, 78, 106][+e.key - 1]); return; }
  if (!typing && !mod && (e.key === '[' || e.key === ']') && S.room === 'Glyphs' && !S.newKey) { const all = E.allChars(), i = all.indexOf(S.glyph); setGlyph(all[(i + (e.key === ']' ? 1 : all.length - 1)) % all.length]); return; }
  if (S.room === 'Spacing' && S.spSel && !typing && !mod && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); const st = (e.shiftKey ? 5 : 1) * (e.key === 'ArrowLeft' ? -1 : 1); nudgeSpacing(st, S.spSel.type === 'letter' ? (e.altKey ? 0 : 1) : undefined); return; }
  if (window.AquaCreate && window.AquaCreate.keydown(e)) { e.preventDefault(); return; }
  if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); if (e.shiftKey) D.redo(); else D.undo(); return; }
  if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); D.download(); return; }
  if (window.AquaNew && window.AquaNew.keydown(e)) { e.preventDefault(); return; }
  if (window.AquaEditor && window.AquaEditor.keydown(e)) e.preventDefault();
});
fetch('../tools/hand.json').then(r => r.ok ? r.json() : null).then(h => { if (h) { S.hand = h; computeHealth(); renderTop(); renderRoom(); } }).catch(() => {});
fetch('fonts/build-info.json').then(r => r.ok ? r.json() : null).then(b => { if (b) { S.build = b; if (['Export', 'Test', 'Health'].includes(S.room)) renderRoom(); } }).catch(() => {});
fetch('../aqua/masters/edited-paths.json').then(r => r.ok ? r.json() : null).then(ed => { if (ed) { S.edited = ed; S.diffs = E.buildDiffs(ed); if (S.room === 'Import') renderRoom(); } }).catch(() => {});
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { renderTop(); renderRoom(); });
})();
