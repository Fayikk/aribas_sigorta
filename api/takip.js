// Yönetim panelindeki "Mail takibi" bölümünün verisi. Authorization: Bearer <takip anahtarı> ister.
// GET  → { ok, recipients }
// POST { action: 'remove', email }
// Panelin demo girişi herkese açık olduğundan, gerçek alıcı listesi burada ayrıca korunur.
const crypto = require('crypto');
const { send, body } = require('./_lib');
const store = require('./_store');

// Takip anahtarının SHA-256 özeti (anahtarın kendisi koda yazılmaz).
// Değiştirmek için: node -e "console.log(require('crypto').createHash('sha256').update('YENI-ANAHTAR').digest('hex'))"
const ACCESS_HASH = Buffer.from('f92ea80c3320a00158970d52611a77f10bd50e8dd5eb625c3c863129afb068a2', 'hex');
const sha = v => crypto.createHash('sha256').update(v).digest();

module.exports = async (req, res) => {
  // Panel, başlıkta Türkçe karakter sorun olmasın diye anahtarı URL kodlamasıyla gönderir.
  let given = String(req.headers.authorization || '').replace(/^Bearer /, '');
  try { given = decodeURIComponent(given); } catch (e) { /* kodlanmamış anahtar */ }
  if (!crypto.timingSafeEqual(sha(given), ACCESS_HASH)) return send(res, 401, { ok: false, error: 'Takip anahtarı hatalı.' });
  if (!store.isReady()) return send(res, 503, { ok: false, error: 'Kayıt deposu bağlı değil: Vercel projesine private bir Blob deposu bağlayıp yeniden yayınlayın.' });

  try {
    if (req.method === 'GET') return send(res, 200, { ok: true, recipients: (await store.read()).recipients });
    if (req.method !== 'POST') return send(res, 405, { ok: false, error: 'Desteklenmeyen istek' });

    const b = body(req);
    if (b.action === 'remove') {
      const data = await store.update(d => { d.recipients = d.recipients.filter(r => r.email !== b.email); });
      return send(res, 200, { ok: true, recipients: data.recipients });
    }
    send(res, 400, { ok: false, error: 'Geçersiz işlem' });
  } catch (e) {
    console.error('[takip]', e);
    send(res, 500, { ok: false, error: 'Kayıtlara ulaşılamadı. Depo bağlantısını kontrol edin.' });
  }
};
