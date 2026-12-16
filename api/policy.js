// POST /api/policy  { quoteId, product, packageId, price }
// Demo: ödeme alınmaz. Gerçek sistemde: banka 3D Secure dönüşü doğrulanır,
// çekirdek sistemde poliçe üretilir, PDF ve bilgilendirme e-postası/SMS kuyruğa alınır.
const { send, body, onlyPost, ref, forward } = require('./_lib');

module.exports = async (req, res) => {
  if (!onlyPost(req, res)) return;
  const b = body(req);
  if (!b.quoteId || !b.packageId) return send(res, 400, { ok: false, error: 'Teklif bilgisi eksik' });
  const policyNo = ref('PL');
  const start = new Date();
  const end = new Date(start); end.setFullYear(end.getFullYear() + 1);
  await forward('policy.issued', { policyNo, quoteId: b.quoteId, product: b.product, packageId: b.packageId, price: b.price });
  send(res, 200, { ok: true, policyNo, startDate: start.toISOString().slice(0, 10), endDate: end.toISOString().slice(0, 10) });
};
