// Ortak yardımcılar. "_" ile başlayan dosyalar Vercel'de fonksiyon olarak yayınlanmaz.

function send(res, status, data) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body); } catch (e) { return {}; } }
  return {};
}

function onlyPost(req, res) {
  if (req.method !== 'POST') { send(res, 405, { ok: false, error: 'Yalnızca POST desteklenir' }); return false; }
  return true;
}

function ref(prefix) {
  return prefix + '-' + Date.now().toString(36).toUpperCase().slice(-6) + Math.floor(Math.random() * 90 + 10);
}

function isTckn(v) {
  v = String(v || '');
  if (!/^[1-9][0-9]{10}$/.test(v)) return false;
  var d = v.split('').map(Number);
  var odd = d[0] + d[2] + d[4] + d[6] + d[8];
  var even = d[1] + d[3] + d[5] + d[7];
  if (((odd * 7 - even) % 10 + 10) % 10 !== d[9]) return false;
  return d.slice(0, 10).reduce(function (a, b) { return a + b; }, 0) % 10 === d[10];
}

function isPhone(v) { return /^5\d{9}$/.test(String(v || '').replace(/\D/g, '').replace(/^0/, '')); }

// Dış sisteme (CRM, otomasyon aracı vb.) olay iletimi.
// LEAD_WEBHOOK_URL tanımlıysa kayıt oraya POST edilir; tanımlı değilse yalnızca loglanır.
async function forward(event, payload) {
  var url = process.env.LEAD_WEBHOOK_URL;
  var masked = JSON.parse(JSON.stringify(payload));
  if (masked.tckn) masked.tckn = '*******' + String(masked.tckn).slice(-4);
  console.log('[entegrasyon]', event, JSON.stringify(masked));
  if (!url) return { forwarded: false };
  try {
    var r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Event': event },
      body: JSON.stringify({ event: event, at: new Date().toISOString(), data: payload })
    });
    return { forwarded: r.ok };
  } catch (e) {
    console.error('[entegrasyon] iletim hatası', e.message);
    return { forwarded: false };
  }
}

module.exports = { send: send, body: body, onlyPost: onlyPost, ref: ref, isTckn: isTckn, isPhone: isPhone, forward: forward };
