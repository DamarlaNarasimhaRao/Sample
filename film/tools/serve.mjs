import http from 'http'; import fs from 'fs'; import path from 'path'; import {fileURLToPath} from 'url'; import {createRequire} from 'module';
export const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export async function openPage(dir, page) {
  const {chromium} = createRequire(dir + '/')('playwright'), ty = {'.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.ttf': 'font/ttf'};
  const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(dir, u); if (!f.startsWith(dir)) { r.writeHead(403); return r.end(); } fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, {'content-type': ty[path.extname(u)] || 'application/octet-stream'}); r.end(d); }); }).listen(0, '127.0.0.1'); await new Promise((r) => srv.once('listening', r));
  const ex = ['/usr/bin/google-chrome', '/usr/bin/chromium'].find((f) => fs.existsSync(f)), b = await chromium.launch({...(ex ? {executablePath: ex} : {}), args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']}), p = await b.newPage();
  p.on('pageerror', (e) => console.log('ERROR', e.message)); p.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('LOG', m.text().slice(0, 500))); await p.goto(`http://127.0.0.1:${srv.address().port}/${page}`); await p.waitForFunction('window.ready', null, {timeout: 180000}); return {p, close: async () => { await b.close(); srv.close(); }};
}
// "12,40" frames | "1.5s,3s" seconds | "all" | "every:6" | "2/40" = part 2 of 40
export const pick = (s, n, fps) => !s || s === 'all' ? [...Array(n).keys()] : s.startsWith('every:') ? [...Array(n).keys()].filter((i) => i % +s.slice(6) === 0) : s.includes('/') ? (([a, b]) => [...Array(n).keys()].filter((i) => Math.floor(i * b / n) === a))(s.split('/').map(Number)) : s.split(',').map((v) => Math.min(n - 1, v.endsWith('s') ? Math.round(parseFloat(v) * fps) : +v));
export const save = (f, u) => fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64'));
