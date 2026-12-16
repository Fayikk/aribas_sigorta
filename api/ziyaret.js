// POST /api/ziyaret { email, type, page, detail }
// Maildeki ?trackingEmail=... bağlantısıyla gelen ziyaretçinin tıklama / sayfa / işlem kaydı.
// E-posta ilk kez geliyorsa kayıt kendiliğinden açılır. IP adresi saklanmaz.
const { send, body, onlyPost } = require('./_lib');
const store = require('./_store');

const TYPES = ['tiklama', 'sayfa', 'islem'];
// Uç nokta herkese açık olduğundan dosyanın sınırsız büyümesi önlenir.
const MAX_EVENTS = 300;
const MAX_RECIPIENTS = 5000;
const BOT = /bot|crawl|spider|preview|scan|headless/i;
const EMAIL = /^[^\s@<>"{}]+@[^\s@<>"{}]+\.[^\s@<>"{}]{2,}$/;

const text = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');

module.exports = async (req, res) => {
  if (!onlyPost(req, res)) return;
  const b = body(req);
  const ua = String(req.headers['user-agent'] || '');
  const email = text(b.email, 161).trim().toLowerCase();

  if (TYPES.includes(b.type) && email.length <= 160 && EMAIL.test(email) && !BOT.test(ua) && store.isReady()) {
    const now = new Date().toISOString();
    try {
      await store.update(data => {
        let r = data.recipients.find(x => x.email === email);
        if (!r) {
          if (b.type !== 'tiklama' || data.recipients.length >= MAX_RECIPIENTS) return false;
          r = { email, createdAt: now, events: [] };
          data.recipients.push(r);
        }
        if (r.events.length >= MAX_EVENTS) return false;
        r.events.push({ at: now, type: b.type, page: text(b.page, 120), detail: text(b.detail, 120), device: /Mobi|Android|iPhone|iPad/i.test(ua) ? 'Mobil' : 'Masaüstü' });
      });
    } catch (e) { console.error('[takip]', e.message); } // takip hatası ziyaretçiyi etkilemez
  }
  send(res, 200, { ok: true });
};
