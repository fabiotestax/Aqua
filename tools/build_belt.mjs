// Inline the belt editor's scripts into one self-contained page (for sharing outside the Studio).
//   node tools/build_belt.mjs [out.html]      default: build/belt-standalone.html
import fs from 'fs';
const dir = new URL('../studio/', import.meta.url);
let html = fs.readFileSync(new URL('belt.html', dir), 'utf8');
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, src) => `<script>\n${fs.readFileSync(new URL(src, dir), 'utf8').replace(/<\/script/gi, '<\\/script')}\n</script>`);
const out = process.argv[2] || new URL('../build/belt-standalone.html', import.meta.url).pathname;
fs.mkdirSync(out.replace(/\/[^/]+$/, ''), { recursive: true });
fs.writeFileSync(out, html); console.log(out, (html.length / 1024).toFixed(0) + ' KB');
