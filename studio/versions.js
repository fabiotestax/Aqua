// Aqua Studio — version history. Every change is already autosaved in the browser; this keeps
// the history too: a snapshot of the whole document (and the Create canvas) a few seconds after
// each change settles, labelled with what changed, kept in the browser's database (IndexedDB,
// room for hundreds). Restore brings any snapshot back as a new change, so a restore can itself
// be undone. Checkpoints are snapshots you name; they are never thinned out.
(() => {
'use strict';
const D = window.AquaDoc;
const DB = 'aqua-history', STORE = 'versions', KEEP = 400;
let dbp = null;
function db() {
  if (dbp) return dbp;
  dbp = new Promise((res, rej) => {
    if (!window.indexedDB) { rej(new Error('no IndexedDB')); return; }
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  return dbp;
}
const tx = (mode, f) => db().then(d => new Promise((res, rej) => { const t = d.transaction(STORE, mode), st = t.objectStore(STORE); const out = f(st); t.oncomplete = () => res(out && out.result !== undefined ? out.result : out); t.onerror = () => rej(t.error); }));

let lastJSON = null, timer = 0;
function stateJSON() { let create = null; try { create = localStorage.getItem('aqua.create'); } catch {} return JSON.stringify({ doc: JSON.parse(D.toJSON()), create }); }
async function snapshot(label, checkpoint) {
  const json = stateJSON(), bare = json.replace(/"saved":"[^"]*",?/, '');
  if (!checkpoint && bare === lastJSON) return null;
  lastJSON = bare;
  const v = { time: new Date().toISOString(), label: label || D.lastLabel() || 'Change', checkpoint: !!checkpoint, json, changes: D.changeCount() };
  const id = await tx('readwrite', st => st.add(v));
  thin();
  return id;
}
// keep the newest KEEP; checkpoints always stay
async function thin() {
  const all = await list();
  const extra = all.filter(v => !v.checkpoint).slice(KEEP);
  if (extra.length) await tx('readwrite', st => extra.forEach(v => st.delete(v.id)));
}
async function list() {
  const all = await tx('readonly', st => st.getAll());
  return (all || []).map(v => ({ id: v.id, time: v.time, label: v.label, checkpoint: v.checkpoint, changes: v.changes, size: v.json.length })).sort((a, b) => b.id - a.id);
}
async function get(id) { return tx('readonly', st => st.get(id)); }
async function restore(id) {
  const v = await get(id); if (!v) return false;
  const s = JSON.parse(v.json);
  if (s.create != null) { try { localStorage.setItem('aqua.create', s.create); } catch {} if (window.AquaCreate) Object.assign(window.AquaCreate.state, JSON.parse(s.create), { result: null, undo: [], redo: [] }); }
  D.openText(JSON.stringify(s.doc), `Restore the version of ${new Date(v.time).toLocaleString()}`);
  return true;
}
async function download(id) {
  const v = await get(id); if (!v) return;
  const s = JSON.parse(v.json), a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(s.doc, null, 1)], { type: 'application/json' }));
  a.download = `aqua-studio-${v.time.slice(0, 16).replace(/[:T]/g, '-')}.json`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
// after every change, a snapshot once things settle (3 seconds of quiet)
function schedule(label) { clearTimeout(timer); timer = setTimeout(() => snapshot(typeof label === 'string' ? label : undefined).catch(() => {}), 3000); }
D.onChange(() => schedule());
addEventListener('aqua-create-change', e => schedule(e.detail));
addEventListener('beforeunload', () => { clearTimeout(timer); });
// the first visit of a session records where it started
setTimeout(() => snapshot('Opened the Studio').catch(() => {}), 500);

// ── the panel ──
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
function when(t) { const d = new Date(t), now = new Date(), same = d.toDateString() === now.toDateString(); return same ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : d.toLocaleString([], { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }); }
async function open() {
  let el = document.getElementById('history'); if (el) el.remove();
  el = document.createElement('div'); el.id = 'history'; el.className = 'overlay';
  let rows = [];
  try { rows = await list(); } catch { rows = null; }
  el.innerHTML = `<div class="sheet-card history-card">
    <div class="kv" style="margin:0 0 6px"><b style="font-size:16px">History</b><a href="#" data-x="close">Close</a></div>
    <p class="small sub" style="margin:0 0 12px">Every change is saved as you work, and a version is kept a few seconds after each one. Restore any of them; restoring is itself a change, so you can undo it. Versions live in this browser; <b>Save</b> (Cmd/Ctrl+S) or a version's ↓ gives you a file to keep or send.</p>
    <div class="history-bar"><input class="search" id="cp-name" placeholder="Name this moment, e.g. ampersand before the tail"><span class="btn inline pri" data-x="checkpoint">Save checkpoint</span></div>
    ${rows == null ? '<p class="small sub">This browser does not keep a history (no IndexedDB).</p>' : rows.length ? `<div class="history-list">${rows.map((v, i) => `<div class="hrow ${v.checkpoint ? 'cp' : ''}"><span class="t">${when(v.time)}</span><span class="l">${v.checkpoint ? '★ ' : ''}${esc(v.label)}${i === 0 ? ' <i>now</i>' : ''}</span><span class="a">${i ? `<a href="#" data-x="restore" data-id="${v.id}">Restore</a>` : ''}<a href="#" data-x="down" data-id="${v.id}" title="Download this version as a file">↓</a></span></div>`).join('')}</div>` : '<p class="small sub">Nothing yet. Make a change and it appears here.</p>'}
  </div>`;
  document.body.appendChild(el);
  el.onclick = async e => {
    const a = e.target.closest('[data-x]');
    if (e.target === el || (a && a.dataset.x === 'close')) { e.preventDefault(); el.remove(); return; }
    if (!a) return; e.preventDefault();
    if (a.dataset.x === 'restore') { if (confirm('Bring this version back? What you have now stays in the history.')) { await snapshot('Before restoring'); await restore(+a.dataset.id); el.remove(); open(); } }
    if (a.dataset.x === 'down') download(+a.dataset.id);
    if (a.dataset.x === 'checkpoint') { const n = el.querySelector('#cp-name').value.trim() || 'Checkpoint'; await snapshot(n, true); open(); }
  };
  el.querySelector('#cp-name').onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') el.querySelector('[data-x="checkpoint"]').click(); };
}
window.AquaVersions = { snapshot, list, restore, download, open };
})();
