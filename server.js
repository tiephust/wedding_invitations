/* Máy chủ nhỏ, không cần cài thêm gì:  node server.js   (hoặc bấm đúp chay.bat)
   Lời chúc -> data/guestbook.json · Xác nhận tham dự -> data/rsvp.json
   Mặc định chỉ máy này xem được. Xem từ điện thoại cùng wifi:  set HOST=0.0.0.0 && node server.js */
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = __dirname, PORT = +process.env.PORT || 8080, HOST = process.env.HOST?.trim() || '127.0.0.1';
const DATA = path.join(ROOT, 'data');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.ttf': 'font/ttf', '.otf': 'font/otf', '.woff2': 'font/woff2' };

const load = (n) => { const f = path.join(DATA, n); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []; };
const save = (n, v) => { const f = path.join(DATA, n); fs.writeFileSync(f + '.tmp', JSON.stringify(v, null, 2)); fs.renameSync(f + '.tmp', f); };
const json = (res, code, v) => { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(v)); };
const text = (v, max) => String(v ?? '').trim().slice(0, max);
const num = (v, min, max, d) => (Number.isFinite(+v) ? Math.min(max, Math.max(min, +v)) : d);
const side = (v) => (v === 'bride' ? 'bride' : 'groom');
const pub = ({ token, ...w }) => w;

function body(req) {
  return new Promise((ok, no) => {
    const chunks = []; let size = 0;
    req.on('data', (c) => { size += c.length; if (size > 600000) { no(new Error('too large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { ok(JSON.parse(Buffer.concat(chunks).toString('utf8'))); } catch (e) { no(e); } });
    req.on('error', no);
  });
}

async function api(req, res, url) {
  if (url === '/api/ping') return json(res, 200, { ok: true });
  if (url === '/api/guestbook') {
    if (req.method === 'GET') return json(res, 200, load('guestbook.json').map(pub));
    const b = await body(req), list = load('guestbook.json');
    const pos = { x: num(b.x, 0, 100, 50), y: num(b.y, 0, 100, 50), scale: num(b.scale, 0.3, 4, 1.5) };
    if (req.method === 'POST') {
      const w = { id: crypto.randomUUID(), token: crypto.randomUUID(), name: text(b.name, 100), side: side(b.side), message: text(b.message, 2000),
        signature: /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(b.signature || '') ? b.signature : '', ...pos, time: new Date().toISOString() };
      if (!w.name || !w.message) return json(res, 400, { error: 'Thiếu tên hoặc lời chúc' });
      save('guestbook.json', [w, ...list]);
      return json(res, 201, w);
    }
    if (req.method === 'PATCH') {
      const w = list.find((x) => x.id === b.id);
      if (!w || !b.token || w.token !== b.token) return json(res, 403, { error: 'Không có quyền' });
      Object.assign(w, pos);
      save('guestbook.json', list);
      return json(res, 200, pub(w));
    }
  }
  if (url === '/api/rsvp' && req.method === 'POST') {
    const b = await body(req);
    const r = { guestId: text(b.guestId, 64), name: text(b.name, 100), side: side(b.side), attending: !!b.attending, count: Math.round(num(b.count, 0, 99, 0)), bus: !!b.bus && !!b.attending, seats: b.bus && b.attending ? Math.round(num(b.seats, 0, 99, 0)) : 0, time: new Date().toISOString() };
    if (!r.name || !r.guestId) return json(res, 400, { error: 'Thiếu tên' });
    save('rsvp.json', [r, ...load('rsvp.json').filter((x) => x.guestId !== r.guestId)]); // gửi lại = sửa
    return json(res, 200, { ok: true });
  }
  return json(res, 404, { error: 'Không có' });
}

function serve(req, res, url) {
  if (url === '/') url = '/index.html';
  const file = path.normalize(path.join(ROOT, url)), rel = path.relative(ROOT, file).replace(/\\/g, '/');
  // Chỉ phục vụ file của thiệp; không lộ data/*.json, server.js...
  const allowed = ['index.html', 'config.js', 'data/sketch.js'].includes(rel) || /^(css|js|assets)\//.test(rel);
  if (!allowed || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); return res.end('Not found'); }
  const size = fs.statSync(file).size, head = { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''); // cần cho nhạc trên iPhone
  if (m) {
    const a = +m[1], z = m[2] ? Math.min(+m[2], size - 1) : size - 1;
    if (a > z) { res.writeHead(416, { 'Content-Range': `bytes */${size}` }); return res.end(); }
    res.writeHead(206, { ...head, 'Content-Range': `bytes ${a}-${z}/${size}`, 'Content-Length': z - a + 1 });
    return fs.createReadStream(file, { start: a, end: z }).pipe(res);
  }
  res.writeHead(200, { ...head, 'Content-Length': size });
  fs.createReadStream(file).pipe(res);
}

http.createServer((req, res) => {
  let url;
  try { url = decodeURIComponent(req.url.split('?')[0]); } catch { res.writeHead(400); return res.end(); }
  if (url.startsWith('/api/')) return api(req, res, url).catch(() => { if (!res.headersSent) json(res, 400, { error: 'Dữ liệu không hợp lệ' }); });
  serve(req, res, url);
}).listen(PORT, HOST, () => console.log(`Thiệp đang chạy:  http://localhost:${PORT}\nNhấn Ctrl+C để dừng.`));
