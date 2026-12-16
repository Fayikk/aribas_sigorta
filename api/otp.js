// POST /api/otp  { action: 'send' | 'verify', phone, code }
// Demo: SMS gönderilmez, doğrulama kodu her zaman 123456'dır.
// Gerçek sistemde: SMS sağlayıcı API'si + süre sınırı + deneme limiti.
const { send, body, onlyPost, isPhone } = require('./_lib');
const DEMO_CODE = '123456';

module.exports = async (req, res) => {
  if (!onlyPost(req, res)) return;
  const b = body(req);
  if (!isPhone(b.phone)) return send(res, 422, { ok: false, error: 'Telefon numarası geçersiz' });
  if (b.action === 'send') return send(res, 200, { ok: true, expiresIn: 180, demoCode: DEMO_CODE });
  if (b.action === 'verify') {
    if (String(b.code || '').trim() === DEMO_CODE) return send(res, 200, { ok: true });
    return send(res, 422, { ok: false, error: 'Doğrulama kodu hatalı' });
  }
  send(res, 400, { ok: false, error: 'Geçersiz işlem' });
};
