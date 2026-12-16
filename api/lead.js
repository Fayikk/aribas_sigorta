// POST /api/lead  { type, ...alanlar, consent: { kvkk, marketing }, utm }
// Tüm formlar (sizi arayalım, yenileme hatırlatma, kurumsal talep, hasar ihbarı,
// yarım kalan teklif, WhatsApp yönlendirmesi) tek bir lead modeline yazılır.
const { send, body, onlyPost, ref, isPhone, forward } = require('./_lib');

const PREFIX = {
  callback: 'GA', renewal: 'YH', corporate: 'KT', claim: 'HS', 'quote-partial': 'LD',
  'quote-email': 'TE', advisor: 'DN', whatsapp: 'WA', newsletter: 'BL', 'manual-quote': 'FT'
};

// Basit lead puanlama (demo): ürün, kanal ve aşamaya göre.
function score(b) {
  let s = 10;
  if (b.type === 'quote-partial') s += 30;
  if (b.type === 'advisor' || b.type === 'corporate' || b.type === 'manual-quote') s += 40;
  if (b.type === 'callback') s += 25;
  if (b.type === 'whatsapp' && b.topic === 'teklif') s += 25;
  if (b.product === 'kasko' || b.product === 'saglik') s += 15;
  if (b.consent && b.consent.marketing) s += 10;
  return Math.min(100, s);
}

module.exports = async (req, res) => {
  if (!onlyPost(req, res)) return;
  const b = body(req);
  if (!PREFIX[b.type]) return send(res, 400, { ok: false, error: 'Geçersiz form türü' });
  if (b.type !== 'whatsapp' && b.type !== 'newsletter') {
    if (!b.consent || !b.consent.kvkk) return send(res, 422, { ok: false, error: 'Aydınlatma metni onayı gerekli' });
  }
  if (b.phone && !isPhone(b.phone)) return send(res, 422, { ok: false, error: 'Telefon numarası geçersiz' });

  const id = ref(PREFIX[b.type]);
  const s = score(b);
  const lead = {
    id, type: b.type, score: s, priority: s >= 60 ? 'sicak' : s >= 35 ? 'ilik' : 'soguk',
    product: b.product || null, topic: b.topic || null, name: b.name || null, phone: b.phone || null,
    email: b.email || null, details: b.details || null,
    consent: { kvkk: !!(b.consent && b.consent.kvkk), marketing: !!(b.consent && b.consent.marketing), text_version: 'demo-1.0' },
    utm: b.utm || null, page: b.page || null, receivedAt: new Date().toISOString()
  };
  // Gerçek sistemde: CRM'e kayıt + İYS'ye izin kaydı + dağıtım kuralları
  const f = await forward('lead.created', lead);
  send(res, 200, { ok: true, id, score: s, priority: lead.priority, forwarded: f.forwarded });
};
