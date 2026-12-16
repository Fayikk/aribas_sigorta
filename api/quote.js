// POST /api/quote  { product, inputs }
// Gerçek sistemde: entegrasyon katmanı -> SBM / KPS / UAVT sorguları -> çekirdek sistem fiyatlama.
const { send, body, onlyPost, isTckn, forward } = require('./_lib');
const Pricing = require('../src/assets/pricing.js');

module.exports = async (req, res) => {
  if (!onlyPost(req, res)) return;
  const b = body(req);
  if (!b.product) return send(res, 400, { ok: false, error: 'Ürün seçilmedi' });
  if (b.inputs && b.inputs.tckn && !isTckn(b.inputs.tckn)) return send(res, 422, { ok: false, error: 'T.C. kimlik numarası doğrulanamadı' });
  const q = Pricing.quote(b.product, b.inputs || {});
  if (!q.ok) return send(res, 400, q);
  await forward('quote.created', { quoteId: q.quoteId, product: q.product, leadId: b.leadId || null });
  send(res, 200, q);
};
