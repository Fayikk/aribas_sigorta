/*
 * Yerel geliştirme sunucusu (ek paket gerektirmez).
 * public/ klasörünü temiz URL'lerle sunar, /api/* isteklerini api/ klasöründeki fonksiyonlara yönlendirir.
 * Kullanım: npm run dev  →  http://localhost:3000
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const PUB = path.join(ROOT, 'public');
const PORT = process.env.PORT || 3000;
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.txt': 'text/plain', '.png': 'image/png', '.ico': 'image/x-icon' };

function serveFile(res, file, status = 200) {
  res.writeHead(status, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const p = decodeURIComponent(url.pathname);

  if (p.startsWith('/api/')) {
    const name = p.slice(5).replace(/[^a-z-]/gi, '');
    const file = path.join(ROOT, 'api', name + '.js');
    if (!name || name.startsWith('_') || !fs.existsSync(file)) { res.writeHead(404); return res.end('{}'); }
    let raw = '';
    req.on('data', c => { raw += c; });
    req.on('end', async () => {
      try { req.body = raw ? JSON.parse(raw) : {}; } catch (e) { req.body = {}; }
      delete require.cache[require.resolve(file)];
      try { await require(file)(req, res); } catch (e) { console.error(e); res.writeHead(500); res.end('{"ok":false}'); }
    });
    return;
  }

  const candidates = [path.join(PUB, p), path.join(PUB, p + '.html'), path.join(PUB, p, 'index.html')];
  const hit = candidates.find(f => f.startsWith(PUB) && fs.existsSync(f) && fs.statSync(f).isFile());
  if (hit) return serveFile(res, hit);
  serveFile(res, path.join(PUB, '404.html'), 404);
}).listen(PORT, () => console.log(`Demo hazır: http://localhost:${PORT}`));
