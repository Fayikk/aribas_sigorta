/* ==========================================================
   Arıbaş Sigorta – demo istemci kodu
   Bölümler: yardımcılar · API · menü/drawer/çerez · formlar ·
   hızlı teklif · WhatsApp yönlendirme · teklif sihirbazı ·
   hasar · müşteri paneli
   ========================================================== */
(function () {
  'use strict';

  var SITE = window.SITE || { products: [], whatsapp: '', phone: '' };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var money = function (n) { try { return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n); } catch (e) { return n + ' TL'; } };
  var fmtDate = function (iso) { try { return new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return iso; } };
  var productByKey = function (k) { return SITE.products.filter(function (p) { return p.key === k; })[0]; };
  var params = new URLSearchParams(location.search);

  // Tarayıcı depolaması: yalnızca kişisel olmayan veriler için, hata durumunda sessizce geçer.
  var store = {
    get: function (k, s) { try { var v = (s ? sessionStorage : localStorage).getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } },
    set: function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, JSON.stringify(v)); } catch (e) { } },
    del: function (k, s) { try { (s ? sessionStorage : localStorage).removeItem(k); } catch (e) { } }
  };

  // Ölçümleme: tüm olaylar dataLayer'a yazılır (etiket yönetim aracı buradan okur).
  window.dataLayer = window.dataLayer || [];
  function track(event, data) {
    var payload = Object.assign({ event: event }, data || {});
    window.dataLayer.push(payload);
    if (window.console) console.debug('[ölçümleme]', payload);
    if (MAIL_EVENTS[event]) mailLog('islem', MAIL_EVENTS[event] + (payload.product ? ' · ' + ((productByKey(payload.product) || {}).name || payload.product) : ''));
  }

  // Kampanya kaynağı (UTM) yakalama
  (function () {
    var utm = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'gclid'].forEach(function (k) { if (params.get(k)) utm[k] = params.get(k); });
    if (Object.keys(utm).length) store.set('utm', utm, true);
  })();

  // Mail takibi: maildeki bağlantıyla (?trackingEmail=kisi@firma.com) gelen ziyaret.
  // Tıklama, çerez/depolama kullanılmadan bir kez bildirilir. Sonraki sayfa ve işlemler
  // yalnızca analitik çerez onayı varsa izlenir.
  var MAIL_EVENTS = { quote_start: 'Teklif başlattı', quote_view: 'Teklifleri gördü', package_select: 'Paket seçti', lead_submit: 'Form gönderdi', advisor_request: 'Danışman istedi', whatsapp_redirect: "WhatsApp'a geçti", purchase: 'Poliçe aldı (demo)' };
  // Kodlanmamış "+" adreste boşluğa döner; geri çevrilir.
  var mailAddr = (params.get('trackingEmail') || '').trim().replace(/ /g, '+'), mailActive = false;
  function mailSend(type, detail) {
    try { fetch('/api/ziyaret', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: mailAddr, type: type, page: location.pathname, detail: detail || '' }) }).catch(function () { }); } catch (e) { }
  }
  function mailLog(type, detail) { if (mailActive) mailSend(type, detail); }
  function mailConsent(c) {
    mailActive = !!(mailAddr && c && c.analytics);
    if (mailActive) store.set('trackingEmail', mailAddr, true); else store.del('trackingEmail', true);
  }
  (function () {
    var fromMail = !!mailAddr;
    if (fromMail) {
      mailSend('tiklama');
      // E-posta adres çubuğundan silinir: yenileme tekrar sayılmaz, paylaşılan adres başkasına yazılmaz.
      params.delete('trackingEmail');
      var qs = params.toString();
      try { history.replaceState(history.state, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (e) { }
    } else mailAddr = store.get('trackingEmail', true);
    mailConsent(store.get('consent'));
    if (!fromMail) mailLog('sayfa');
  })();

  var toastTimer;
  function toast(msg) {
    var t = $('#toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 3600);
  }

  var ICONS = {
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    phone: '<path d="M5 3.5h3.2l1.6 4-2.1 1.3a11 11 0 0 0 5.5 5.5l1.3-2.1 4 1.6V17a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 3 5.7 2 2 0 0 1 5 3.5Z"/>',
    wa: '<path d="M4 20l1.2-3.6A8 8 0 1 1 8 19.1L4 20Z"/><path d="M9.2 8.6c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c.6 1.2 1.6 2.2 2.8 2.8l.6-.5c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3 0 .6-.5.8-.5.3-1.6.5-3.4-.4a9 9 0 0 1-3.4-3.4c-.9-1.8-.7-2.9-.4-3.4Z"/>',
    file: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    alert: '<path d="M12 3.5 2.5 20h19L12 3.5Z"/><path d="M12 10v4.5M12 17.5v.1"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.6 3.2 8.3 7.5 9 4.3-.7 7.5-4.4 7.5-9V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    car: '<path d="M5 17H3.8a.8.8 0 0 1-.8-.8V13l1.9-4.6A2 2 0 0 1 6.8 7h10.4a2 2 0 0 1 1.9 1.4L21 13v3.2a.8.8 0 0 1-.8.8H19"/><path d="M3 13h18"/><path d="M9 17h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    quake: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="m12 9-1.5 3.5 3 1.5-1.5 3.5"/>',
    heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z"/><path d="M8.5 12h2l1-2 1.5 4 1-2h1.5"/>',
    plane: '<path d="M10.5 13.5 3 11l1.4-1.4 8.1.9 4.2-4.2a1.9 1.9 0 0 1 2.7 2.7l-4.2 4.2.9 8.1L14.7 22l-2.5-7.5-3.4 3.4.4 2.3-1.3 1.3-1.4-3.2-3.2-1.4 1.3-1.3 2.3.4 3.6-3.5Z"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="1.2"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/>',
    card: '<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="M3 10h18M7 15h4"/>',
    chat: '<path d="M4 5h16v11H9l-5 4V5Z"/><path d="M8 9.5h8M8 12.5h5"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>'
  };
  var PICON = { trafik: 'car', kasko: 'shield', dask: 'quake', konut: 'home', saglik: 'heart', seyahat: 'plane' };
  function ic(name, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || '') + '</svg>'; }

  // ---------- Doğrulama ----------
  var V = {
    tckn: function (v) {
      v = String(v || '').trim();
      if (!/^[1-9][0-9]{10}$/.test(v)) return false;
      var d = v.split('').map(Number);
      if ((((d[0] + d[2] + d[4] + d[6] + d[8]) * 7 - (d[1] + d[3] + d[5] + d[7])) % 10 + 10) % 10 !== d[9]) return false;
      return d.slice(0, 10).reduce(function (a, b) { return a + b; }, 0) % 10 === d[10];
    },
    plate: function (v) { return /^(0[1-9]|[1-7][0-9]|8[01])\s?[A-ZÇĞİÖŞÜ]{1,3}\s?\d{2,4}$/i.test(String(v || '').trim()); },
    phone: function (v) { return /^5\d{9}$/.test(String(v || '').replace(/\D/g, '').replace(/^90/, '').replace(/^0/, '')); },
    email: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); }
  };
  var MSG = { tckn: 'Geçerli bir T.C. kimlik numarası girin.', plate: 'Plakayı 68 ABC 123 biçiminde girin.', phone: 'Cep telefonunu 05xx xxx xx xx biçiminde girin.', email: 'Geçerli bir e-posta adresi girin.', required: 'Bu alan zorunludur.' };
  var normPhone = function (v) { return String(v || '').replace(/\D/g, '').replace(/^90/, '').replace(/^0/, ''); };

  function setErr(input, msg) {
    var f = input.closest('.field') || input.closest('.check');
    if (!f) return;
    f.classList.toggle('invalid', !!msg);
    var e = f.querySelector('.err');
    if (msg) {
      if (!e && f.classList.contains('field')) { e = document.createElement('span'); e.className = 'err'; f.appendChild(e); }
      if (e) e.textContent = msg;
      input.setAttribute('aria-invalid', 'true');
    } else { if (e) e.remove(); input.removeAttribute('aria-invalid'); }
  }

  function validate(form) {
    var firstBad = null;
    $$('input, select, textarea', form).forEach(function (el) {
      if (el.disabled || el.type === 'hidden' || el.type === 'file') return;
      var msg = '';
      var val = el.type === 'checkbox' ? el.checked : el.value.trim();
      if (el.required && !val) msg = el.type === 'checkbox' ? 'Devam etmek için onay gerekli.' : MSG.required;
      else if (val && el.dataset.validate && V[el.dataset.validate] && !V[el.dataset.validate](el.value)) msg = MSG[el.dataset.validate];
      else if (val && el.type === 'email' && !V.email(el.value)) msg = MSG.email;
      if (el.dataset.after && val) { var o = form.querySelector('[name="' + el.dataset.after + '"]'); if (o && o.value && el.value < o.value) msg = 'Dönüş tarihi gidiş tarihinden önce olamaz.'; }
      if (el.min && el.type === 'number' && val && Number(el.value) < Number(el.min)) msg = 'En az ' + el.min + ' olmalı.';
      setErr(el, msg);
      if (msg && !firstBad) firstBad = el;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  // Giriş biçimlendirme
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.dataset && el.dataset.validate === 'plate') { var p = el.selectionStart; el.value = el.value.toLocaleUpperCase('tr-TR'); try { el.setSelectionRange(p, p); } catch (x) { } }
    if (el.dataset && el.dataset.validate === 'tckn') el.value = el.value.replace(/\D/g, '').slice(0, 11);
    if (el.getAttribute && el.getAttribute('aria-invalid')) setErr(el, '');
  });

  // ---------- API (yedek senaryolu) ----------
  // API'ye ulaşılamazsa (ör. dosyalar statik sunucudan açıldığında) aynı davranış tarayıcıda taklit edilir.
  var MOCK = {
    quote: function (b) { return window.Pricing.quote(b.product, b.inputs || {}); },
    lead: function (b) { var pre = { callback: 'GA', renewal: 'YH', corporate: 'KT', claim: 'HS', 'quote-partial': 'LD', 'quote-email': 'TE', advisor: 'DN', whatsapp: 'WA', newsletter: 'BL', 'manual-quote': 'FT' }[b.type] || 'LD'; return { ok: true, id: pre + '-' + Date.now().toString(36).toUpperCase().slice(-6) + Math.floor(Math.random() * 90 + 10) }; },
    otp: function (b) { if (b.action === 'send') return { ok: true, demoCode: '123456', expiresIn: 180 }; return String(b.code).trim() === '123456' ? { ok: true } : { ok: false, error: 'Doğrulama kodu hatalı' }; },
    policy: function () { var s = new Date(), e = new Date(); e.setFullYear(e.getFullYear() + 1); return { ok: true, policyNo: 'PL-' + Date.now().toString(36).toUpperCase().slice(-6) + Math.floor(Math.random() * 90 + 10), startDate: s.toISOString().slice(0, 10), endDate: e.toISOString().slice(0, 10) }; }
  };
  function api(name, body) {
    body = Object.assign({ utm: store.get('utm', true), page: location.pathname }, body);
    var ctrl = 'AbortController' in window ? new AbortController() : null;
    var timer = ctrl && setTimeout(function () { ctrl.abort(); }, 7000);
    return fetch('/api/' + name, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctrl && ctrl.signal })
      .then(function (r) {
        clearTimeout(timer);
        var ct = r.headers.get('content-type') || '';
        if (ct.indexOf('application/json') === -1) throw new Error('fallback');
        return r.json();
      })
      .catch(function (err) {
        clearTimeout(timer);
        if (err && err.message !== 'fallback' && err.name !== 'AbortError' && err.name !== 'TypeError') throw err;
        return new Promise(function (res) { setTimeout(function () { res(MOCK[name](body)); }, 350); });
      })
      .then(function (r) { try { if (window.DemoDB) window.DemoDB.record(name, body, r); } catch (e) { } return r; });
  }

  // ---------- Menü ----------
  var navToggle = $('.nav-toggle'), nav = $('#main-nav');
  if (navToggle) navToggle.addEventListener('click', function () {
    var open = nav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open);
  });
  $$('.has-menu').forEach(function (li) {
    var btn = $('.menu-btn', li);
    var set = function (o) { li.classList.toggle('open', o); btn.setAttribute('aria-expanded', o); };
    btn.addEventListener('click', function (e) { e.stopPropagation(); set(!li.classList.contains('open')); });
    if (window.matchMedia('(hover: hover) and (min-width: 1025px)').matches) {
      li.addEventListener('mouseenter', function () { set(true); });
      li.addEventListener('mouseleave', function () { set(false); });
    }
    document.addEventListener('click', function (e) { if (!li.contains(e.target)) set(false); });
  });

  // ---------- Drawer ----------
  var lastFocus = null;
  function openDrawer(id, opts) {
    var d = $('#drawer-' + id); if (!d) return;
    lastFocus = document.activeElement;
    d.hidden = false; document.body.style.overflow = 'hidden';
    if (id === 'whatsapp') WA.start(opts || {});
    var f = d.querySelector('input, select, button:not(.drawer-close), textarea'); if (f) setTimeout(function () { f.focus(); }, 30);
    track('drawer_open', { drawer: id });
  }
  function closeDrawer(d) { d.hidden = true; document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
  document.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open]');
    if (o) { e.preventDefault(); openDrawer(o.dataset.open, { topic: o.dataset.topic, product: o.dataset.product }); return; }
    if (e.target.closest('[data-close]')) { closeDrawer(e.target.closest('.drawer')); return; }
    if (e.target.classList && e.target.classList.contains('drawer')) closeDrawer(e.target);
    var t = e.target.closest('[data-track]'); if (t) track('cta_click', { id: t.dataset.track, href: t.getAttribute('href') });
    // Doğrudan WhatsApp'a giden ürün düğmeleri – kanal raporlaması (kişisel veri içermez)
    if (t && t.dataset.waProduct) {
      track('whatsapp_redirect', { topic: 'teklif', product: t.dataset.waProduct });
      api('lead', { type: 'whatsapp', topic: 'teklif', product: t.dataset.waProduct }).catch(function () { });
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { $$('.drawer:not([hidden])').forEach(closeDrawer); var m = $('.modal'); if (m) m.remove(); }
  });

  // ---------- Çerez onayı ----------
  (function () {
    var bar = $('#cookie'), saved = store.get('consent');
    function apply(c) {
      store.set('consent', c);
      mailConsent(c);
      track('consent_update', { analytics_storage: c.analytics ? 'granted' : 'denied', ad_storage: c.marketing ? 'granted' : 'denied' });
      if (bar) bar.hidden = true;
      document.body.classList.remove('has-cookie');
    }
    if (!saved && bar) { bar.hidden = false; document.body.classList.add('has-cookie'); }
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-consent]'); if (!b) return;
      var a = b.dataset.consent;
      if (a === 'accept') apply({ analytics: true, marketing: true });
      if (a === 'reject') apply({ analytics: false, marketing: false });
      if (a === 'prefs') openDrawer('consent');
    });
    var form = $('#consent-form');
    if (form) {
      var c = store.get('consent') || {};
      form.analytics.checked = !!c.analytics; form.marketing.checked = !!c.marketing;
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        apply({ analytics: form.analytics.checked, marketing: form.marketing.checked });
        closeDrawer($('#drawer-consent')); toast('Çerez tercihleriniz kaydedildi.');
      });
    }
  })();

  // ---------- Genel lead formları ----------
  var SUCCESS = {
    callback: ['Talebiniz alındı', 'Uzmanımız seçtiğiniz zaman aralığında sizi arayacak.'],
    renewal: ['Hatırlatıcınız kuruldu', 'Poliçenizin bitişinden önce size uygun teklifle ulaşacağız.'],
    corporate: ['Talebiniz alındı', 'Kurumsal satış uzmanımız 1 iş günü içinde sizinle iletişime geçecek.'],
    claim: ['Hasar ihbarınız alındı', 'Eksperimiz en kısa sürede sizi arayacak. Dosya numaranızla süreci “Dosya takibi” sekmesinden izleyebilirsiniz.']
  };
  $$('[data-lead-form]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var type = form.dataset.leadForm;
      var fd = new FormData(form), data = {};
      fd.forEach(function (v, k) { if (k !== 'kvkk' && k !== 'marketing' && k !== 'files') data[k] = v; });
      var body = { type: type, name: data.name, phone: data.phone ? normPhone(data.phone) : undefined, email: data.email, product: data.product, details: data.details, consent: { kvkk: !!fd.get('kvkk'), marketing: !!fd.get('marketing') } };
      if (type === 'claim') body.details = { date: data.date, policy: data.policy, description: data.details, files: form.files ? form.files.files.length : 0 };
      if (type === 'corporate') body.details = { company: data.company, sector: data.sector, employees: data.employees, product: data.product };
      if (type === 'newsletter') body.consent = { kvkk: true, marketing: true };
      var btn = form.querySelector('[type=submit]'); btn.disabled = true;
      api('lead', body).then(function (r) {
        btn.disabled = false;
        if (!r.ok) { toast(r.error || 'Bir sorun oluştu, lütfen tekrar deneyin.'); return; }
        track('lead_submit', { form: type, product: body.product || null, lead_id: r.id });
        if (type === 'newsletter') { form.reset(); toast('Bülten aboneliğiniz oluşturuldu.'); return; }
        var s = SUCCESS[type];
        form.innerHTML = '<div class="form-success">' + ic('check') + '<h3>' + s[0] + '</h3><p class="muted">' + s[1] + '</p><p><strong>' + (type === 'claim' ? 'Dosya numaranız: ' : 'Talep numaranız: ') + esc(r.id) + '</strong></p></div>';
        if (type === 'claim') store.set('lastClaim', r.id, true);
      }).catch(function () { btn.disabled = false; toast('Bağlantı hatası. Lütfen tekrar deneyin.'); });
    });
  });

  // ---------- Hızlı teklif kutusu ----------
  var CITIES = ['Aksaray', 'İstanbul', 'Ankara', 'İzmir', 'Bursa', 'Antalya', 'Kocaeli', 'Adana', 'Konya', 'Gaziantep', 'Mersin', 'Kayseri', 'Diğer'];
  var QQ = {
    trafik: { name: 'plaka', label: 'Araç plakası', placeholder: '68 ABC 123', validate: 'plate' },
    kasko: { name: 'plaka', label: 'Araç plakası', placeholder: '68 ABC 123', validate: 'plate' },
    dask: { name: 'il', label: 'Konutun bulunduğu il', options: CITIES },
    konut: { name: 'il', label: 'Konutun bulunduğu il', options: CITIES },
    saglik: { name: 'dogumTarihi', label: 'Doğum tarihiniz', type: 'date' },
    seyahat: { name: 'bolge', label: 'Seyahat bölgesi', options: ['Schengen ülkeleri', 'Tüm dünya (ABD ve Kanada hariç)', 'Tüm dünya'] }
  };
  $$('[data-quick-quote]').forEach(function (form) {
    var slot = $('[data-qq-field]', form);
    function render() {
      var key = form.querySelector('input[name=urun]:checked').value, f = QQ[key];
      var id = 'qq-' + Math.random().toString(36).slice(2, 7);
      slot.innerHTML = '<div class="field"><label for="' + id + '">' + f.label + '</label>' + (f.options
        ? '<select id="' + id + '" name="' + f.name + '">' + f.options.map(function (o) { return '<option>' + o + '</option>'; }).join('') + '</select>'
        : '<input id="' + id + '" name="' + f.name + '" type="' + (f.type || 'text') + '" ' + (f.placeholder ? 'placeholder="' + f.placeholder + '"' : '') + ' ' + (f.validate ? 'data-validate="' + f.validate + '"' : '') + ' required>') + '</div>';
    }
    $$('input[name=urun]', form).forEach(function (r) { r.addEventListener('change', render); });
    render();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(slot)) return;
      var key = form.querySelector('input[name=urun]:checked').value, f = QQ[key];
      var val = form.querySelector('[name=' + f.name + ']').value;
      track('quote_start', { product: key, source: 'quick_quote', page: location.pathname });
      location.href = '/teklif-al?urun=' + key + '&' + f.name + '=' + encodeURIComponent(val);
    });
  });

  // Yarım kalan teklif hatırlatması (yalnızca kişisel olmayan teklif özeti saklanır)
  (function () {
    var box = $('[data-resume]'), d = store.get('quoteDraft');
    if (!box || !d || !d.quote) return;
    if (new Date(d.quote.validUntil) < new Date()) { store.del('quoteDraft'); return; }
    var p = productByKey(d.product);
    var min = Math.min.apply(null, d.quote.packages.map(function (x) { return x.price; }));
    box.innerHTML = '<span><strong>' + esc(p ? p.name : '') + ' teklifiniz hazır.</strong> ' + money(min) + '’den başlayan fiyatlarla, ' + fmtDate(d.quote.validUntil) + ' tarihine kadar geçerli.</span><a class="btn btn-primary btn-sm" href="/teklif-al?devam=1">Kaldığım yerden devam et</a>';
    box.hidden = false;
  })();

  // ==========================================================
  // WhatsApp yönlendirme: konu → detay → önizleme → wa.me
  // ==========================================================
  var WA = (function () {
    var root = $('#wa-app');
    var TOPICS = [
      { id: 'teklif', icon: 'file', title: 'Teklif almak istiyorum', sub: 'Fiyat, paket ve teminat bilgisi', label: 'TEKLİF' },
      { id: 'hasar', icon: 'alert', title: 'Hasar bildirimi / takibi', sub: 'Yeni hasar, dosya durumu, servis', label: 'HASAR' },
      { id: 'police', icon: 'shield', title: 'Poliçe işlemleri', sub: 'Yenileme, belge, değişiklik, iptal', label: 'POLİÇE' },
      { id: 'odeme', icon: 'card', title: 'Ödeme ve taksit', sub: 'Taksit, ödeme sorunu, dekont', label: 'ÖDEME' },
      { id: 'kurumsal', icon: 'building', title: 'Kurumsal teklif', sub: 'İşyeri, nakliyat, grup sağlık', label: 'KURUMSAL' },
      { id: 'diger', icon: 'chat', title: 'Diğer konular', sub: 'Bilgi, öneri, şikâyet', label: 'GENEL' }
    ];
    var PRODUCTS = SITE.products.map(function (p) { return [p.key, p.name.replace(' (Zorunlu Deprem)', '')]; });
    // Konu bazlı form şeması
    var SCHEMA = {
      teklif: [
        { name: 'product', label: 'Hangi ürün için?', type: 'chips', options: PRODUCTS, required: true },
        { name: 'plaka', label: 'Araç plakası', placeholder: '68 ABC 123', validate: 'plate', show: function (v) { return v.product === 'trafik' || v.product === 'kasko'; } },
        { name: 'il', label: 'İl', type: 'select', options: CITIES, show: function (v) { return v.product === 'dask' || v.product === 'konut'; } },
        { name: 'kisi', label: 'Kaç kişi için?', type: 'select', options: ['Yalnızca ben', '2 kişi', 'Aile (3+ kişi)'], show: function (v) { return v.product === 'saglik' || v.product === 'seyahat'; } },
        { name: 'not', label: 'Eklemek istedikleriniz', type: 'textarea', placeholder: 'Örn. mevcut poliçem ay sonunda bitiyor' }
      ],
      hasar: [
        { name: 'sub', label: 'Ne yapmak istiyorsunuz?', type: 'chips', options: [['yeni', 'Yeni hasar bildirimi'], ['durum', 'Dosya durumu'], ['servis', 'Servis / eksper bilgisi']], required: true },
        { name: 'product', label: 'Hasar türü', type: 'chips', options: [['kasko', 'Kasko'], ['trafik', 'Trafik'], ['konut', 'Konut'], ['dask', 'Deprem'], ['saglik', 'Sağlık']], required: true },
        { name: 'ref', label: 'Dosya no, poliçe no veya plaka', placeholder: 'Örn. HS-AB12CD34 veya 68 ABC 123', required: true },
        { name: 'not', label: 'Kısaca ne oldu?', type: 'textarea', show: function (v) { return v.sub === 'yeni'; } }
      ],
      police: [
        { name: 'sub', label: 'İşlem', type: 'chips', options: [['yenileme', 'Yenileme'], ['belge', 'Poliçe / belge kopyası'], ['degisiklik', 'Bilgi değişikliği'], ['iptal', 'İptal']], required: true },
        { name: 'ref', label: 'Poliçe numarası veya plaka', placeholder: 'Örn. PL-123456', required: true },
        { name: 'not', label: 'Açıklama', type: 'textarea' }
      ],
      odeme: [
        { name: 'sub', label: 'Konu', type: 'chips', options: [['taksit', 'Taksit değişikliği'], ['sorun', 'Ödeme yapamadım'], ['dekont', 'Dekont / fatura']], required: true },
        { name: 'ref', label: 'Poliçe numarası', placeholder: 'Örn. PL-123456', required: true }
      ],
      kurumsal: [
        { name: 'firma', label: 'Firma adı', required: true },
        { name: 'sektor', label: 'Sektör', type: 'select', options: ['Üretim', 'Perakende', 'Lojistik', 'İnşaat', 'Hizmet', 'Diğer'] },
        { name: 'product', label: 'İlgilenilen ürün', type: 'chips', options: [['isyeri', 'İşyeri'], ['nakliyat', 'Nakliyat'], ['grup-saglik', 'Grup sağlık'], ['sorumluluk', 'Sorumluluk'], ['diger', 'Diğer']], required: true },
        { name: 'calisan', label: 'Çalışan sayısı', type: 'select', options: ['1–9', '10–49', '50–249', '250+'] }
      ],
      diger: [
        { name: 'sub', label: 'Konu', type: 'chips', options: [['bilgi', 'Bilgi almak'], ['oneri', 'Öneri'], ['sikayet', 'Şikâyet']], required: true },
        { name: 'not', label: 'Mesajınız', type: 'textarea', required: true }
      ]
    };
    var state = {};

    function online() {
      var d = new Date(), h = d.getHours() + d.getMinutes() / 60, wd = d.getDay();
      return (wd >= 1 && wd <= 5) ? (h >= 8.5 && h < 21) : (h >= 9 && h < 18);
    }
    function steps(n) { return '<div class="wa-steps" aria-hidden="true">' + [1, 2, 3].map(function (i) { return '<span class="' + (i <= n ? 'on' : '') + '"></span>'; }).join('') + '</div>'; }
    function hours() {
      return online()
        ? '<div class="wa-hours"><span class="dot"></span> Müşteri temsilcilerimiz şu an çevrimiçi. Ortalama yanıt süresi: 5 dakika.</div>'
        : '<div class="wa-hours">' + ic('clock', 'ic-sm') + ' Çalışma saatleri dışındayız. Mesajınız ilk iş saatinde yanıtlanır. Acil hasar için: <a href="tel:' + SITE.phone.replace(/\s/g, '') + '">' + SITE.phone + '</a></div>';
    }

    function step1() {
      root.innerHTML = steps(1) + '<p class="small muted">1/3 · Konu seçin</p><div class="wa-topics">' + TOPICS.map(function (t) {
        return '<button type="button" class="wa-topic" data-topic="' + t.id + '">' + ic(t.icon) + '<span><strong>' + t.title + '</strong><small>' + t.sub + '</small></span>' + ic('arrow', 'ic-sm') + '</button>';
      }).join('') + '</div>' + hours();
      $$('[data-topic]', root).forEach(function (b) { b.addEventListener('click', function () { state = { topic: b.dataset.topic, values: { product: state.preProduct } }; track('whatsapp_topic', { topic: state.topic }); step2(); }); });
    }

    function fieldHtml(f, v) {
      var id = 'wa-' + f.name, val = v[f.name] || '';
      if (f.type === 'chips') return '<fieldset class="field" style="border:0;padding:0"><legend style="font-weight:500;font-size:.9rem;margin-bottom:6px">' + f.label + (f.required ? '' : ' <small class="muted">(isteğe bağlı)</small>') + '</legend><div class="chip-select">' + f.options.map(function (o) { return '<label><input type="radio" name="' + f.name + '" value="' + o[0] + '" ' + (val === o[0] ? 'checked' : '') + ' ' + (f.required ? 'required' : '') + '><span>' + o[1] + '</span></label>'; }).join('') + '</div></fieldset>';
      var lab = '<label for="' + id + '">' + f.label + (f.required ? '' : ' <small class="muted">(isteğe bağlı)</small>') + '</label>';
      if (f.type === 'select') return '<div class="field">' + lab + '<select id="' + id + '" name="' + f.name + '">' + f.options.map(function (o) { return '<option ' + (val === o ? 'selected' : '') + '>' + o + '</option>'; }).join('') + '</select></div>';
      if (f.type === 'textarea') return '<div class="field">' + lab + '<textarea id="' + id + '" name="' + f.name + '" rows="3" ' + (f.placeholder ? 'placeholder="' + f.placeholder + '"' : '') + ' ' + (f.required ? 'required' : '') + '>' + esc(val) + '</textarea></div>';
      return '<div class="field">' + lab + '<input id="' + id + '" name="' + f.name + '" value="' + esc(val) + '" ' + (f.placeholder ? 'placeholder="' + f.placeholder + '"' : '') + ' ' + (f.validate ? 'data-validate="' + f.validate + '"' : '') + ' ' + (f.required ? 'required' : '') + '></div>';
    }

    function step2() {
      var t = TOPICS.filter(function (x) { return x.id === state.topic; })[0];
      var v = state.values;
      var fields = SCHEMA[state.topic].filter(function (f) { return !f.show || f.show(v); });
      root.innerHTML = steps(2) + '<p class="small muted">2/3 · ' + t.title + '</p><form id="wa-form" novalidate>' +
        fields.map(function (f) { return fieldHtml(f, v); }).join('') +
        '<div class="field"><label for="wa-name">Adınız soyadınız</label><input id="wa-name" name="name" value="' + esc(v.name || '') + '" required autocomplete="name"></div>' +
        (state.topic === 'hasar' || state.topic === 'teklif' ? '<p class="demo-note">' + ic('alert', 'ic-sm') + ' Lütfen WhatsApp üzerinden T.C. kimlik numarası, kart bilgisi veya sağlık bilgisi paylaşmayın.</p>' : '') +
        '<div class="wz-actions"><button type="button" class="btn-text" data-wa-back>' + ic('back', 'ic-sm') + ' Konu değiştir</button><button class="btn btn-wa" type="submit">Mesajı hazırla ' + ic('arrow', 'ic-sm') + '</button></div></form>';
      var form = $('#wa-form', root);
      // Koşullu alanlar: seçim değişince formu yeniden çiz
      form.addEventListener('change', function (e) {
        if (e.target.type === 'radio') { collect(form); var before = fields.length; var now = SCHEMA[state.topic].filter(function (f) { return !f.show || f.show(state.values); }).length; if (before !== now || state.topic === 'teklif' || state.topic === 'hasar') { step2(); var el = form.ownerDocument.querySelector('#wa-form [name="' + e.target.name + '"]:checked'); if (el) el.focus(); } }
      });
      $('[data-wa-back]', root).addEventListener('click', step1);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = validate(form);
        // radyo grupları için zorunluluk kontrolü
        SCHEMA[state.topic].forEach(function (f) {
          if (f.type === 'chips' && f.required && (!f.show || f.show(state.values)) && !form.querySelector('[name="' + f.name + '"]:checked')) { ok = false; toast(f.label.replace('?', '') + ' seçin.'); }
        });
        if (!ok) return;
        collect(form); step3();
      });
    }

    function collect(form) {
      var fd = new FormData(form);
      fd.forEach(function (val, k) { state.values[k] = String(val).trim(); });
    }

    function label(topicId, name, val) {
      var f = SCHEMA[topicId].filter(function (x) { return x.name === name; })[0];
      if (f && f.options && Array.isArray(f.options[0])) { var o = f.options.filter(function (x) { return x[0] === val; })[0]; return o ? o[1] : val; }
      return val;
    }

    function message() {
      var t = TOPICS.filter(function (x) { return x.id === state.topic; })[0], v = state.values;
      var head = '[' + t.label + (v.product ? ' • ' + label(state.topic, 'product', v.product).toLocaleUpperCase('tr-TR') : '') + ']';
      var lines = [head, 'Merhaba, ben ' + v.name + '.'];
      var intro = {
        teklif: (v.product ? label('teklif', 'product', v.product) : '') + ' için teklif almak istiyorum.',
        hasar: { yeni: 'Yeni bir hasar bildirmek istiyorum.', durum: 'Hasar dosyamın durumunu öğrenmek istiyorum.', servis: 'Servis / eksper hakkında bilgi almak istiyorum.' }[v.sub],
        police: { yenileme: 'Poliçemi yenilemek istiyorum.', belge: 'Poliçe / belge kopyası talep ediyorum.', degisiklik: 'Poliçemde bilgi değişikliği yapmak istiyorum.', iptal: 'Poliçemin iptali hakkında bilgi almak istiyorum.' }[v.sub],
        odeme: { taksit: 'Taksit değişikliği yapmak istiyorum.', sorun: 'Ödememi tamamlayamadım, yardım rica ediyorum.', dekont: 'Ödeme dekontu / fatura talep ediyorum.' }[v.sub],
        kurumsal: 'Firmamız için kurumsal sigorta teklifi almak istiyoruz.',
        diger: { bilgi: 'Bilgi almak istiyorum.', oneri: 'Bir önerim var.', sikayet: 'Bir şikâyetimi iletmek istiyorum.' }[v.sub]
      }[state.topic];
      lines.push(intro);
      var details = [];
      if (v.plaka) details.push('Plaka: ' + v.plaka);
      if (v.il && (v.product === 'dask' || v.product === 'konut')) details.push('İl: ' + v.il);
      if (v.kisi && (v.product === 'saglik' || v.product === 'seyahat')) details.push('Kişi sayısı: ' + v.kisi);
      if (state.topic === 'hasar' && v.product) details.push('Hasar türü: ' + label('hasar', 'product', v.product));
      if (v.ref) details.push('Referans: ' + v.ref);
      if (v.firma) details.push('Firma: ' + v.firma);
      if (v.sektor && state.topic === 'kurumsal') details.push('Sektör: ' + v.sektor);
      if (state.topic === 'kurumsal' && v.product) details.push('Ürün: ' + label('kurumsal', 'product', v.product));
      if (v.calisan && state.topic === 'kurumsal') details.push('Çalışan sayısı: ' + v.calisan);
      if (details.length) lines.push('', details.join('\n'));
      if (v.not) lines.push('', 'Not: ' + v.not);
      if (state.context) lines.push('', state.context);
      return lines.join('\n');
    }

    function step3() {
      var text = message();
      var url = 'https://wa.me/' + SITE.whatsapp + '?text=' + encodeURIComponent(text);
      root.innerHTML = steps(3) + '<p class="small muted">3/3 · Mesajınızı kontrol edin</p><div class="wa-preview" id="wa-preview"></div>' +
        '<a class="btn btn-wa btn-block btn-lg" id="wa-go" href="' + url + '" target="_blank" rel="noopener">' + ic('wa') + ' WhatsApp’ta gönder</a>' +
        '<div class="wz-actions" style="border:0;margin-top:8px;padding-top:0"><button type="button" class="btn-text" data-wa-edit>' + ic('back', 'ic-sm') + ' Düzenle</button><button type="button" class="btn-text" data-wa-copy>Mesajı kopyala</button></div>' +
        '<p class="wa-meta">' + ic('lock', 'ic-sm') + ' WhatsApp’a yönlendirileceksiniz. Mesajınız siz “Gönder”e basana kadar iletilmez. <a href="/kvkk" target="_blank" rel="noopener">KVKK</a></p>' + hours();
      $('#wa-preview', root).textContent = text;
      $('[data-wa-edit]', root).addEventListener('click', step2);
      $('[data-wa-copy]', root).addEventListener('click', function () {
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast('Mesaj kopyalandı.'); }, function () { toast('Kopyalanamadı.'); });
      });
      $('#wa-go', root).addEventListener('click', function () {
        track('whatsapp_redirect', { topic: state.topic, product: state.values.product || null });
        // Yönlendirme kaydı (kişisel veri içermez) – kanal ve konu raporlaması için
        api('lead', { type: 'whatsapp', topic: state.topic, product: state.values.product || null }).catch(function () { });
      });
    }

    return {
      start: function (opts) {
        if (!root) return;
        var pageProduct = SITE.products.filter(function (p) { return location.pathname.indexOf('/' + p.slug) === 0; })[0];
        state = { preProduct: opts.product || (pageProduct && pageProduct.key) || (params.get('urun') || undefined) };
        if (opts.context) state.context = opts.context;
        if (opts.topic && SCHEMA[opts.topic]) { state.topic = opts.topic; state.values = { product: state.preProduct }; state.context = opts.context; step2(); }
        else step1();
      },
      open: function (opts) { lastFocus = document.activeElement; var d = $('#drawer-whatsapp'); d.hidden = false; document.body.style.overflow = 'hidden'; this.start(opts); track('drawer_open', { drawer: 'whatsapp' }); }
    };
  })();

  // ==========================================================
  // Teklif sihirbazı
  // ==========================================================
  (function () {
    var root = $('#wizard'); if (!root) return;
    var CAR_USE = ['Hususi (özel kullanım)', 'Ticari', 'Taksi / dolmuş'];
    var FIELDS = {
      trafik: [
        { name: 'plaka', label: 'Araç plakası', placeholder: '68 ABC 123', validate: 'plate', required: true },
        { name: 'tckn', label: 'Ruhsat sahibinin T.C. kimlik no', placeholder: '11 haneli', validate: 'tckn', required: true, inputmode: 'numeric', hint: 'Demo için: 10000000146' },
        { name: 'ruhsat', label: 'Ruhsat belge seri no', placeholder: 'Örn. AB123456', hint: 'Yoksa boş bırakın; araç bilgileri otomatik sorgulanır.' }
      ],
      kasko: [
        { name: 'plaka', label: 'Araç plakası', placeholder: '68 ABC 123', validate: 'plate', required: true },
        { name: 'tckn', label: 'Ruhsat sahibinin T.C. kimlik no', placeholder: '11 haneli', validate: 'tckn', required: true, inputmode: 'numeric', hint: 'Demo için: 10000000146' },
        { name: 'kullanim', label: 'Kullanım şekli', type: 'select', options: CAR_USE }
      ],
      dask: [
        { name: 'il', label: 'İl', type: 'select', options: CITIES },
        { name: 'adresKodu', label: 'Adres kodu (UAVT)', placeholder: '10 haneli', hint: 'e-Devlet’ten öğrenebilirsiniz. Demo: boş bırakılabilir.' },
        { name: 'yapi', label: 'Yapı tarzı', type: 'select', options: ['Betonarme', 'Yığma kagir', 'Diğer'] },
        { name: 'insaYili', label: 'İnşa yılı', type: 'select', options: ['2000 ve sonrası', '1976 – 1999', '1975 ve öncesi'] },
        { name: 'm2', label: 'Brüt yüzölçümü (m²)', type: 'number', placeholder: '100', required: true, min: 20 },
        { name: 'tckn', label: 'Sigortalı T.C. kimlik no', placeholder: '11 haneli', validate: 'tckn', required: true, inputmode: 'numeric', hint: 'Demo için: 10000000146' }
      ],
      konut: [
        { name: 'il', label: 'İl', type: 'select', options: CITIES },
        { name: 'm2', label: 'Brüt yüzölçümü (m²)', type: 'number', placeholder: '100', required: true, min: 20 },
        { name: 'esya', label: 'Tahmini eşya bedeli (TL)', type: 'number', placeholder: '250000', required: true, min: 10000 },
        { name: 'sifat', label: 'Sigortalı sıfatı', type: 'select', options: ['Ev sahibi', 'Kiracı'] },
        { name: 'tckn', label: 'Sigortalı T.C. kimlik no', placeholder: '11 haneli', validate: 'tckn', required: true, inputmode: 'numeric', hint: 'Demo için: 10000000146' }
      ],
      saglik: [
        { name: 'tip', label: 'Sigorta türü', type: 'select', options: ['Tamamlayıcı sağlık (SGK’lı)', 'Özel sağlık'] },
        { name: 'dogumTarihi', label: 'Doğum tarihi', type: 'date', required: true },
        { name: 'il', label: 'İl', type: 'select', options: CITIES },
        { name: 'tckn', label: 'T.C. kimlik no', placeholder: '11 haneli', validate: 'tckn', required: true, inputmode: 'numeric', hint: 'Demo için: 10000000146' }
      ],
      seyahat: [
        { name: 'bolge', label: 'Seyahat bölgesi', type: 'select', options: ['Schengen ülkeleri', 'Tüm dünya (ABD ve Kanada hariç)', 'Tüm dünya'] },
        { name: 'gidis', label: 'Gidiş tarihi', type: 'date', required: true },
        { name: 'donus', label: 'Dönüş tarihi', type: 'date', required: true, after: 'gidis' },
        { name: 'dogumTarihi', label: 'Doğum tarihi', type: 'date', required: true },
        { name: 'tckn', label: 'T.C. kimlik no', placeholder: '11 haneli', validate: 'tckn', required: true, inputmode: 'numeric', hint: 'Demo için: 10000000146' }
      ]
    };
    var CHECKS = {
      trafik: ['Kimlik doğrulandı (KPS)', 'Araç ve basamak bilgisi sorgulandı (SBM)', 'Fiyatlama servisi yanıt verdi'],
      kasko: ['Kimlik doğrulandı (KPS)', 'Araç bilgisi ve kasko değeri sorgulandı (SBM)', 'Fiyatlama servisi yanıt verdi'],
      dask: ['Kimlik doğrulandı (KPS)', 'Adres doğrulandı (UAVT)', 'DASK prim hesaplandı'],
      konut: ['Kimlik doğrulandı (KPS)', 'Risk bilgileri değerlendirildi', 'Fiyatlama servisi yanıt verdi'],
      saglik: ['Kimlik doğrulandı (KPS)', 'Yaş ve il bazlı tarife hesaplandı', 'Paketler hazırlandı'],
      seyahat: ['Kimlik doğrulandı (KPS)', 'Seyahat süresi ve bölge tarifesi hesaplandı', 'Paketler hazırlandı']
    };
    var CROSS = { trafik: 'kasko', kasko: 'konut', dask: 'konut', konut: 'saglik', saglik: 'seyahat', seyahat: 'saglik' };

    var S = { product: params.get('urun'), step: 1, inputs: {}, contact: {}, quote: null, selected: null, otpOk: false, leadId: null };
    var advisorFlow = function () { return S.product === 'saglik'; };

    // URL'den ön doldurma (hızlı teklif kutusu)
    ['plaka', 'il', 'dogumTarihi', 'bolge'].forEach(function (k) {
      var v = params.get(k); if (!v) return;
      if (k === 'bolge') { var m = { 'Schengen ülkeleri': 'Schengen ülkeleri' }; v = m[v] || v; }
      S.inputs[k] = v;
    });

    // Yarım kalan teklife dönüş
    if (params.get('devam')) {
      var d = store.get('quoteDraft');
      if (d && d.quote) { S.product = d.product; S.quote = d.quote; S.otpOk = true; S.step = 3; S.resumed = true; track('quote_resume', { product: d.product, quote_id: d.quote.quoteId }); }
    }

    function labels() { return ['Bilgiler', 'İletişim', 'Teklifler', advisorFlow() ? 'Danışman' : 'Onay ve ödeme']; }

    function frame(main) {
      var p = productByKey(S.product);
      var sum = [];
      if (S.inputs.plaka) sum.push(['Plaka', S.inputs.plaka]);
      if (S.inputs.il) sum.push(['İl', S.inputs.il]);
      if (S.inputs.m2) sum.push(['Yüzölçümü', S.inputs.m2 + ' m²']);
      if (S.inputs.bolge) sum.push(['Bölge', S.inputs.bolge]);
      if (S.inputs.gidis && S.inputs.donus) sum.push(['Tarih', fmtDate(S.inputs.gidis) + ' – ' + fmtDate(S.inputs.donus)]);
      if (S.quote) sum.push(['Teklif no', S.quote.quoteId]);
      if (S.selected) sum.push(['Paket', S.selected.name], ['Tutar', money(S.selected.price)]);
      root.innerHTML =
        '<div class="wz-main">' +
        '<ol class="wz-progress">' + labels().map(function (l, i) { return '<li class="' + (i + 1 < S.step ? 'done' : i + 1 === S.step ? 'now' : '') + '"' + (i + 1 === S.step ? ' aria-current="step"' : '') + '>' + (i + 1) + '. ' + l + '</li>'; }).join('') + '</ol>' +
        main + '</div>' +
        '<aside class="wz-side">' +
        '<div class="card"><h3 style="display:flex;gap:8px;align-items:center">' + ic(PICON[S.product]) + esc(p.name) + '</h3>' +
        (sum.length ? '<dl>' + sum.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') + '</dl>' : '<p class="small muted" style="margin:0">Birkaç bilgiyle fiyatınızı hemen görün.</p>') + '</div>' +
        '<div class="card"><h3>Yardım mı gerekiyor?</h3><p class="small muted">Uzmanlarımız teklif sürecinde size destek olsun.</p>' +
        '<button class="btn btn-ghost btn-block btn-sm" data-open="callback">' + ic('phone', 'ic-sm') + ' Sizi arayalım</button>' +
        '<button class="btn btn-ghost btn-block btn-sm" style="margin-top:8px" data-wa-quote>' + ic('wa', 'ic-sm') + ' WhatsApp’tan sorun</button></div>' +
        '<p class="small muted" style="display:flex;gap:6px;align-items:center">' + ic('lock', 'ic-sm') + ' Bilgileriniz şifreli bağlantıyla iletilir.</p>' +
        '</aside>';
      var wq = $('[data-wa-quote]', root);
      if (wq) wq.addEventListener('click', function () {
        WA.open({ topic: 'teklif', product: S.product, context: S.quote ? 'Teklif no: ' + S.quote.quoteId : '' });
      });
      var h = $('.wz-head h1', root); if (h && S.rendered) h.setAttribute('tabindex', '-1'), h.focus();
      S.rendered = true;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    function fieldHtml(f) {
      var id = 'f-' + f.name, v = S.inputs[f.name] || '';
      var hint = f.hint ? '<small class="hint">' + f.hint + '</small>' : '';
      if (f.type === 'select') return '<div class="field"><label for="' + id + '">' + f.label + '</label><select id="' + id + '" name="' + f.name + '">' + f.options.map(function (o) { return '<option ' + (o === v ? 'selected' : '') + '>' + o + '</option>'; }).join('') + '</select>' + hint + '</div>';
      return '<div class="field"><label for="' + id + '">' + f.label + (f.required ? '' : ' <small class="muted">(isteğe bağlı)</small>') + '</label><input id="' + id + '" name="' + f.name + '" type="' + (f.type || 'text') + '" value="' + esc(v) + '"' +
        (f.placeholder ? ' placeholder="' + f.placeholder + '"' : '') + (f.validate ? ' data-validate="' + f.validate + '"' : '') + (f.required ? ' required' : '') +
        (f.inputmode ? ' inputmode="' + f.inputmode + '"' : '') + (f.min ? ' min="' + f.min + '"' : '') + (f.after ? ' data-after="' + f.after + '"' : '') + ' autocomplete="off">' + hint + '</div>';
    }

    // Adım 0: ürün seçimi
    function pick() {
      root.innerHTML = '<div class="wz-main" style="grid-column:1/-1"><div class="wz-head"><h1>Hangi sigorta için teklif almak istiyorsunuz?</h1><p>Ürün seçin, birkaç adımda fiyatınızı görün.</p></div><div class="product-pick">' +
        SITE.products.map(function (p) { return '<a href="/teklif-al?urun=' + p.key + '">' + ic(PICON[p.key]) + p.name + '</a>'; }).join('') +
        '</div><p class="small muted" style="margin-top:20px">Kurumsal ürünler için <a href="/kurumsal">kurumsal talep formunu</a> kullanın.</p></div>';
    }

    // Adım 1: ürün bilgileri
    function step1() {
      S.step = 1;
      var f = FIELDS[S.product];
      var half = f.length > 3;
      frame('<div class="wz-head"><h1>' + esc(productByKey(S.product).name) + ' bilgileri</h1><p>Fiyatınızı hesaplamamız için gereken temel bilgiler.</p></div>' +
        '<form id="s1" novalidate><div class="' + (half ? 'grid-2f' : '') + '">' + f.map(fieldHtml).join('') + '</div>' +
        '<div class="wz-actions"><a class="btn-text" href="/teklif-al">' + ic('back', 'ic-sm') + ' Ürün değiştir</a><button class="btn btn-primary btn-lg" type="submit">Devam et ' + ic('arrow', 'ic-sm') + '</button></div></form>');
      $('#s1').addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validate(this)) return;
        new FormData(this).forEach(function (v, k) { S.inputs[k] = String(v).trim(); });
        track('quote_step', { product: S.product, step: 1 });
        step2();
      });
      track('quote_start', { product: S.product, source: 'wizard' });
    }

    // Adım 2: iletişim + rıza + OTP
    function step2() {
      S.step = 2;
      var c = S.contact;
      frame('<div class="wz-head"><h1>İletişim bilgileriniz</h1><p>Teklifinizi size iletebilmemiz ve kimliğinizi doğrulamamız için.</p></div>' +
        '<form id="s2" novalidate>' +
        '<div class="field"><label for="c-name">Ad Soyad</label><input id="c-name" name="name" required autocomplete="name" value="' + esc(c.name || '') + '"></div>' +
        '<div class="grid-2f"><div class="field"><label for="c-phone">Cep telefonu</label><input id="c-phone" name="phone" type="tel" inputmode="tel" placeholder="05xx xxx xx xx" required data-validate="phone" autocomplete="tel" value="' + esc(c.phone || '') + '"></div>' +
        '<div class="field"><label for="c-email">E-posta</label><input id="c-email" name="email" type="email" required autocomplete="email" value="' + esc(c.email || '') + '"></div></div>' +
        '<label class="check"><input type="checkbox" name="kvkk" required ' + (c.kvkk ? 'checked' : '') + '> <span><a href="/kvkk" target="_blank" rel="noopener">KVKK Aydınlatma Metni</a>’ni okudum, teklif hazırlanması amacıyla verilerimin işlenmesini anladım.</span></label>' +
        '<label class="check"><input type="checkbox" name="marketing" ' + (c.marketing ? 'checked' : '') + '> <span>Kampanya ve yenileme hatırlatmaları için SMS ve e-posta almak istiyorum. <small class="muted">(İsteğe bağlı)</small></span></label>' +
        '<div id="otp"></div>' +
        '<div class="wz-actions"><button type="button" class="btn-text" data-back>' + ic('back', 'ic-sm') + ' Geri</button><button class="btn btn-primary btn-lg" type="submit" id="s2-btn">Doğrulama kodu gönder</button></div></form>');
      $('[data-back]', root).addEventListener('click', step1);
      var form = $('#s2'), sent = false;
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = $('#s2-btn');
        if (!sent) {
          if (!validate(form)) return;
          var fd = new FormData(form);
          S.contact = { name: fd.get('name').trim(), phone: normPhone(fd.get('phone')), email: fd.get('email').trim(), kvkk: !!fd.get('kvkk'), marketing: !!fd.get('marketing') };
          btn.disabled = true; btn.textContent = 'Gönderiliyor…';
          // Kısmi lead: kullanıcı teklifi tamamlamasa da (rızası dahilinde) geri dönüş yapılabilir
          api('lead', { type: 'quote-partial', product: S.product, name: S.contact.name, phone: S.contact.phone, email: S.contact.email, consent: { kvkk: S.contact.kvkk, marketing: S.contact.marketing } })
            .then(function (r) { S.leadId = r.id; track('lead_submit', { form: 'quote-partial', product: S.product, lead_id: r.id }); return api('otp', { action: 'send', phone: S.contact.phone }); })
            .then(function (r) {
              btn.disabled = false;
              if (!r.ok) { toast(r.error); btn.textContent = 'Doğrulama kodu gönder'; return; }
              sent = true; btn.textContent = 'Doğrula ve teklifleri gör';
              $$('input', form).forEach(function (i) { if (i.name !== 'code') i.readOnly = true; });
              $('#otp').innerHTML = '<div class="otp-box"><div class="field" style="margin:0"><label for="otp-code">0' + esc(S.contact.phone.slice(0, 3)) + ' *** ** ' + esc(S.contact.phone.slice(-2)) + ' numarasına gönderilen 6 haneli kod</label><input id="otp-code" name="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code" required></div>' +
                '<p class="demo-note">' + ic('alert', 'ic-sm') + ' Demo: SMS gönderilmez. Doğrulama kodu: <strong>' + (r.demoCode || '123456') + '</strong></p></div>';
              $('#otp-code').focus();
            }).catch(function () { btn.disabled = false; btn.textContent = 'Doğrulama kodu gönder'; toast('Bağlantı hatası.'); });
          return;
        }
        var code = $('#otp-code');
        if (!code.value.trim()) { setErr(code, 'Kodu girin.'); code.focus(); return; }
        btn.disabled = true;
        api('otp', { action: 'verify', phone: S.contact.phone, code: code.value }).then(function (r) {
          btn.disabled = false;
          if (!r.ok) { setErr(code, r.error || 'Kod hatalı.'); code.focus(); return; }
          S.otpOk = true; track('otp_verified', { product: S.product });
          fetchQuote();
        });
      });
    }

    function fetchQuote() {
      frame('<div class="loading"><div class="spinner"></div><h1 style="font-size:1.25rem">Teklifleriniz hazırlanıyor</h1><ul>' +
        CHECKS[S.product].map(function (c) { return '<li>' + ic('clock', 'ic-sm') + ' ' + c + '</li>'; }).join('') + '</ul></div>');
      var items = $$('.loading li', root);
      items.forEach(function (li, i) { setTimeout(function () { li.classList.add('ok-step'); li.innerHTML = ic('check', 'ic-sm') + ' ' + CHECKS[S.product][i]; }, 450 * (i + 1)); });
      var t0 = Date.now();
      api('quote', { product: S.product, inputs: S.inputs, leadId: S.leadId }).then(function (q) {
        setTimeout(function () {
          if (!q.ok) { toast(q.error || 'Teklif alınamadı.'); step1(); return; }
          S.quote = q;
          store.set('quoteDraft', { product: S.product, quote: q, ts: Date.now() });
          track('quote_view', { product: S.product, quote_id: q.quoteId, min_price: Math.min.apply(null, q.packages.map(function (p) { return p.price; })) });
          step3();
        }, Math.max(0, 450 * (CHECKS[S.product].length + 1) - (Date.now() - t0)));
      }).catch(function () { toast('Teklif servisine ulaşılamadı.'); step2(); });
    }

    // Adım 3: şirket bazlı teklif karşılaştırma
    function companyLogo(name) {
      var parts = (window.DemoDB ? window.DemoDB.load().content.partners : []) || [];
      var p = parts.filter(function (x) { return x.name === name; })[0];
      return p && p.logo ? '<img src="' + esc(p.logo) + '" alt="">' : '<span class="co-word">' + esc(name.replace(/ Sigorta$/, '')) + '</span>';
    }
    function step3() {
      S.step = 3;
      var q = S.quote;
      var companies = q.companies || [];
      var filter = S.filter || 'all';
      var list = q.packages.map(function (p, i) { return Object.assign({ idx: i }, p); }).filter(function (p) { return filter === 'all' || p.company === filter; });
      var cheapest = Math.min.apply(null, q.packages.map(function (p) { return p.price; }));
      frame('<div class="wz-head"><h1>Size özel teklifler</h1><p>Birlikte çalıştığımız sigorta şirketlerinden anlık alınan teklifleri karşılaştırın.</p></div>' +
        (S.resumed ? '<p class="demo-note">' + ic('clock', 'ic-sm') + ' Kayıtlı teklifinize geri döndünüz.</p>' : '') +
        '<div class="quote-meta"><span>Teklif no: <strong>' + esc(q.quoteId) + '</strong> · ' + companies.length + ' şirketten ' + q.packages.length + ' teklif</span><span>Geçerlilik: ' + fmtDate(q.validUntil) + ' (15 gün)</span></div>' +
        (companies.length > 1 ? '<div class="chip-select offer-filter" role="group" aria-label="Şirkete göre filtrele"><label><input type="radio" name="of" value="all" ' + (filter === 'all' ? 'checked' : '') + '><span>Tüm şirketler</span></label>' + companies.map(function (c) { return '<label><input type="radio" name="of" value="' + esc(c) + '" ' + (filter === c ? 'checked' : '') + '><span>' + esc(c) + '</span></label>'; }).join('') + '</div>' : '') +
        (q.sameTariff ? '<p class="demo-note">' + ic('alert', 'ic-sm') + ' Zorunlu deprem sigortası primleri tarife gereği tüm şirketlerde aynıdır; şirket tercihinizi hizmet ve paket içeriğine göre yapabilirsiniz.</p>' : '') +
        '<div class="offer-list">' + list.map(function (p) {
          var best = p.price === cheapest;
          return '<article class="offer' + (p.recommended ? ' rec' : '') + '">' +
            '<div class="offer-co"><div class="offer-logo">' + companyLogo(p.company) + '</div><span>' + esc(p.company) + '</span></div>' +
            '<div class="offer-body"><h3>' + esc(p.name) + (best ? ' <span class="status status-ok">En uygun fiyat</span>' : '') + (p.recommended ? ' <span class="status status-info">Önerilen</span>' : '') + '</h3>' +
            '<ul class="offer-feat">' + p.features.slice(0, 3).map(function (f) { return '<li>' + ic('check') + esc(f) + '</li>'; }).join('') + '</ul>' +
            (p.features.length > 3 ? '<details class="offer-more"><summary>+' + (p.features.length - 3) + ' teminat daha</summary><ul class="offer-feat">' + p.features.slice(3).map(function (f) { return '<li>' + ic('check') + esc(f) + '</li>'; }).join('') + '</ul></details>' : '') + '</div>' +
            '<div class="offer-price"><div class="price">' + money(p.price) + '</div><div class="inst">' + (p.installmentPrice ? p.installments + ' taksit × ' + money(p.installmentPrice) : 'Peşin') + '</div>' +
            '<button class="btn ' + (p.recommended ? 'btn-primary' : 'btn-ghost') + ' btn-block" data-pkg="' + p.idx + '">Seç</button></div></article>';
        }).join('') + '</div>' +
        '<div class="more-quotes" id="more-quotes">' + ic('building') + '<div><strong>Diğer sigorta şirketlerinden de fiyat alalım</strong><p>Birlikte çalıştığımız ' + (window.DemoDB ? window.DemoDB.load().content.companies.length : 30) + ' sigorta şirketinden size özel fiyatları uzmanımız 1 iş günü içinde e-postanıza iletsin.</p></div><button class="btn btn-ghost btn-sm" data-more>Fiyat iste</button></div>' +
        '<div class="quote-tools"><button class="btn btn-ghost btn-sm" data-email>' + ic('file', 'ic-sm') + ' Teklifi e-postama gönder</button><button class="btn btn-ghost btn-sm" data-open="callback">' + ic('phone', 'ic-sm') + ' Uzmanla görüşmek istiyorum</button></div>' +
        '<p class="small muted" style="margin-top:16px">Gösterilen fiyatlar demo amaçlıdır. Kesin prim, poliçe düzenlenmesi sırasında sigorta şirketinin yaptığı sorgulamalara göre oluşur.</p>');
      $$('input[name=of]', root).forEach(function (r) { r.addEventListener('change', function () { S.filter = r.value; step3(); }); });
      $('[data-more]', root).addEventListener('click', function () {
        var btn = this; btn.disabled = true;
        api('lead', { type: 'manual-quote', product: S.product, name: S.contact.name, phone: S.contact.phone, email: S.contact.email, details: { leadId: S.leadId, quoteId: q.quoteId }, consent: { kvkk: true, marketing: !!S.contact.marketing } }).then(function (r) {
          $('#more-quotes').innerHTML = ic('check') + '<div><strong>Talebiniz alındı (' + esc(r.id) + ')</strong><p>Uzmanımız diğer şirketlerden aldığı teklifleri 1 iş günü içinde ' + esc(S.contact.email || 'e-posta adresinize') + ' adresine iletecek.</p></div>';
          track('manual_quote_request', { product: S.product, quote_id: q.quoteId });
        });
      });
      $$('[data-pkg]', root).forEach(function (b) {
        b.addEventListener('click', function () {
          S.selected = q.packages[Number(b.dataset.pkg)];
          track('package_select', { product: S.product, company: S.selected.company, package: S.selected.packageId || S.selected.id, price: S.selected.price });
          step4();
        });
      });
      $('[data-email]', root).addEventListener('click', function () {
        api('lead', { type: 'quote-email', product: S.product, email: S.contact.email, details: { quoteId: q.quoteId, leadId: S.leadId }, consent: { kvkk: true, marketing: !!S.contact.marketing } }).then(function () {
          toast('Teklifiniz ' + (S.contact.email || 'e-posta adresinize') + ' gönderildi (demo).');
          track('quote_email', { product: S.product, quote_id: q.quoteId });
        });
      });
    }

    function masked(t) { return t ? '*******' + String(t).slice(-4) : '—'; }

    // Adım 4: özet + ödeme / danışman
    function step4() {
      S.step = 4;
      var q = S.quote, p = S.selected, prod = productByKey(S.product);
      var rows = [['Ürün', prod.name], ['Sigorta şirketi', p.company || '—'], ['Paket', p.name], ['Sigortalı', S.contact.name || '—'], ['T.C. kimlik no', masked(S.inputs.tckn)]];
      if (S.inputs.plaka) rows.push(['Plaka', S.inputs.plaka]);
      rows.push(['Teklif no', q.quoteId]);
      var table = '<table class="summary-table"><tbody>' + rows.map(function (r) { return '<tr><th scope="row">' + r[0] + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') +
        '<tr class="total"><th scope="row">Toplam prim</th><td>' + money(p.price) + '</td></tr></tbody></table>';

      if (advisorFlow()) {
        frame('<div class="wz-head"><h1>Sağlık danışmanı onayı</h1><p>Sağlık sigortası başvurularında sağlık beyanınızı danışmanımız sizinle birlikte alır.</p></div>' + table +
          '<form id="s4" novalidate><div class="field"><label for="adv-time">Size ne zaman ulaşalım?</label><select id="adv-time" name="time"><option>Bugün, en kısa sürede</option><option>Yarın 09:00 – 12:00</option><option>Yarın 12:00 – 18:00</option><option>Yarın 18:00 – 21:00</option></select></div>' +
          '<div class="field"><label for="adv-note">Notunuz <small class="muted">(isteğe bağlı)</small></label><textarea id="adv-note" name="note" rows="2"></textarea></div>' +
          '<div class="wz-actions"><button type="button" class="btn-text" data-back>' + ic('back', 'ic-sm') + ' Paketlere dön</button><button class="btn btn-primary btn-lg" type="submit">Danışman görüşmesi talep et</button></div></form>');
        $('[data-back]', root).addEventListener('click', step3);
        $('#s4').addEventListener('submit', function (e) {
          e.preventDefault();
          var fd = new FormData(this);
          api('lead', { type: 'advisor', product: S.product, name: S.contact.name, phone: S.contact.phone, email: S.contact.email, details: { leadId: S.leadId, quoteId: q.quoteId, packageId: p.id, selected: { company: p.company, package: p.name, price: p.price }, time: fd.get('time'), note: fd.get('note') }, consent: { kvkk: true, marketing: !!S.contact.marketing } })
            .then(function (r) {
              store.del('quoteDraft');
              track('advisor_request', { product: S.product, quote_id: q.quoteId, value: p.price });
              result('<h1>Talebiniz alındı</h1><p class="lead" style="margin:0 auto 16px">Sağlık danışmanımız <strong>' + esc(fd.get('time').toLocaleLowerCase('tr-TR')) + '</strong> sizi arayarak başvurunuzu tamamlayacak.</p>' +
                '<dl class="result-box"><dt>Talep no</dt><dd>' + esc(r.id) + '</dd><dt>Teklif no</dt><dd>' + esc(q.quoteId) + '</dd><dt>Şirket / paket</dt><dd>' + esc((p.company ? p.company + ' – ' : '') + p.name) + '</dd></dl>');
            });
        });
        return;
      }

      frame('<div class="wz-head"><h1>Özet ve ödeme</h1><p>Bilgilerinizi kontrol edin, onaylayıp güvenli ödemeye geçin.</p></div>' + table +
        '<form id="s4" novalidate>' +
        '<label class="check"><input type="checkbox" name="onbilgi" required> <span><a href="#" data-doc>Ön bilgilendirme formunu</a> ve poliçe genel şartlarını okudum, kabul ediyorum.</span></label>' +
        '<label class="check"><input type="checkbox" name="mesafeli" required> <span><a href="#" data-doc>Mesafeli satış sözleşmesini</a> okudum, kabul ediyorum.</span></label>' +
        '<div class="wz-actions"><button type="button" class="btn-text" data-back>' + ic('back', 'ic-sm') + ' Paketlere dön</button><button class="btn btn-primary btn-lg" type="submit">' + ic('lock', 'ic-sm') + ' Güvenli ödemeye geç</button></div></form>');
      $('[data-back]', root).addEventListener('click', step3);
      $$('[data-doc]', root).forEach(function (a) { a.addEventListener('click', function (e) { e.preventDefault(); toast('Demo: belge metni hukuk birimi tarafından sağlanacaktır.'); }); });
      $('#s4').addEventListener('submit', function (e) {
        e.preventDefault();
        if (!validate(this)) return;
        track('begin_checkout', { product: S.product, value: p.price, currency: 'TRY' });
        payment();
      });
    }

    // Banka ödeme sayfası simülasyonu – kart bilgisi alınmaz
    function payment() {
      var p = S.selected;
      var m = document.createElement('div');
      m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-labelledby', 'pay-title');
      var opts = [1]; for (var i = 2; i <= p.installments; i++) if ([2, 3, 6, 9, 12].indexOf(i) > -1) opts.push(i);
      m.innerHTML = '<div class="modal-box"><div class="bank-head">' + ic('lock', 'ic-sm') + ' Banka güvenli ödeme sayfası (3D Secure) – DEMO</div>' +
        '<h2 id="pay-title" style="font-size:1.2rem">Ödenecek tutar: ' + money(p.price) + '</h2>' +
        '<div class="field"><label for="pay-inst">Taksit seçeneği</label><select id="pay-inst">' + opts.map(function (n) { return '<option value="' + n + '">' + (n === 1 ? 'Tek çekim – ' + money(p.price) : n + ' taksit × ' + money(Math.round(p.price / n))) + '</option>'; }).join('') + '</select></div>' +
        '<p class="demo-note">' + ic('alert', 'ic-sm') + ' Bu bir demodur. Gerçek sistemde kart bilgileri yalnızca bankanın sayfasında girilir; sitemizde saklanmaz.</p>' +
        '<div class="wz-actions" style="border:0;padding-top:8px"><button class="btn-text" data-cancel>İptal</button><button class="btn btn-primary" data-pay>Ödemeyi onayla (demo)</button></div></div>';
      document.body.appendChild(m);
      $('[data-pay]', m).focus();
      $('[data-cancel]', m).addEventListener('click', function () { m.remove(); });
      $('[data-pay]', m).addEventListener('click', function () {
        var btn = this; btn.disabled = true; btn.textContent = 'İşleniyor…';
        var inst = Number($('#pay-inst', m).value);
        api('policy', { quoteId: S.quote.quoteId, leadId: S.leadId, product: S.product, packageId: p.packageId || p.id, packageName: p.name, company: p.company, price: p.price, installments: inst, customer: S.contact.name, object: S.inputs.plaka || [S.inputs.il, S.inputs.m2 && S.inputs.m2 + ' m²', S.inputs.bolge].filter(Boolean).join(' · ') }).then(function (r) {
          m.remove();
          if (!r.ok) { toast(r.error || 'Ödeme tamamlanamadı.'); return; }
          store.del('quoteDraft');
          track('purchase', { transaction_id: r.policyNo, product: S.product, package: p.id, value: p.price, currency: 'TRY', installments: inst });
          var x = productByKey(CROSS[S.product]);
          result('<h1>Ödemeniz alındı</h1><p class="lead" style="margin:0 auto 16px">Poliçeniz ' + esc(p.company || 'sigorta şirketi') + ' tarafından düzenlenip müşteri panelinize yüklenecek; ayrıca <strong>' + esc(S.contact.email || 'e-posta adresinize') + '</strong> adresine ve SMS ile iletilecek.</p>' +
            '<dl class="result-box"><dt>Poliçe no</dt><dd>' + esc(r.policyNo) + '</dd><dt>Sigorta şirketi</dt><dd>' + esc(p.company || '—') + '</dd><dt>Ürün / paket</dt><dd>' + esc(productByKey(S.product).name + ' – ' + p.name) + '</dd><dt>Başlangıç</dt><dd>' + fmtDate(r.startDate) + '</dd><dt>Bitiş</dt><dd>' + fmtDate(r.endDate) + '</dd><dt>Ödeme</dt><dd>' + (inst > 1 ? inst + ' taksit' : 'Tek çekim') + ' – ' + money(p.price) + '</dd></dl>' +
            '<div class="cta-actions" style="justify-content:center"><button class="btn btn-primary" data-pdf>' + ic('file', 'ic-sm') + ' Poliçe belgesi</button><a class="btn btn-ghost" href="/musteri-paneli">Müşteri paneline git</a></div>' +
            (x ? '<div class="cross-sell">' + ic(PICON[x.key]) + '<div><strong>' + esc(x.name) + ' ile korumanızı tamamlayın</strong><p>Mevcut müşterilerimize özel avantajlı fiyatla teklif alın.</p></div><a class="btn btn-ghost btn-sm" href="/teklif-al?urun=' + x.key + '" data-track="cross_sell">Teklif al</a></div>' : ''));
          var pdf = $('[data-pdf]', root); if (pdf) pdf.addEventListener('click', function () { toast('Poliçe belgeniz sigorta şirketi tarafından düzenlendikten sonra müşteri panelinizde yer alacaktır.'); });
        });
      });
    }

    function result(html) {
      S.step = 5;
      root.innerHTML = '<div class="wz-main" style="grid-column:1/-1"><div class="result">' + ic('check', 'ic-lg') + html + '</div></div>';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    if (!S.product || !FIELDS[S.product]) pick();
    else if (S.step === 3) step3();
    else step1();
  })();

  // ==========================================================
  // Hasar: sekmeler ve dosya takibi
  // ==========================================================
  $$('[data-tabs]').forEach(function (tabs) {
    var btns = $$('[role=tab]', tabs);
    function sel(b) {
      btns.forEach(function (x) { var on = x === b; x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1; $('#' + x.getAttribute('aria-controls')).hidden = !on; });
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { sel(b); });
      b.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var n = btns[(i + (e.key === 'ArrowRight' ? 1 : btns.length - 1)) % btns.length]; sel(n); n.focus(); } });
    });
  });
  (function () {
    var f = $('#claim-track'); if (!f) return;
    var last = store.get('lastClaim', true); if (last) f.no.value = last;
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(f)) return;
      var no = f.no.value.trim().toUpperCase();
      var today = new Date();
      var d = function (n) { var x = new Date(today); x.setDate(x.getDate() - n); return x.toLocaleDateString('tr-TR'); };
      var FLOW = ['İhbar alındı', 'Eksper atandı', 'İnceleniyor', 'Ödeme onayı', 'Ödeme yapıldı', 'Dosya kapandı'];
      var rec = window.DemoDB ? window.DemoDB.load().claims.filter(function (c) { return c.id.toUpperCase() === no; })[0] : null;
      var at = rec ? Math.max(0, FLOW.indexOf(rec.status)) : 2;
      var steps = FLOW.map(function (s, i) { return [s, i === 0 && rec ? new Date(rec.at).toLocaleDateString('tr-TR') : (i <= at ? d(at - i) : ''), i <= at]; });
      $('#claim-status').innerHTML = '<h3 style="margin-top:20px">Dosya: ' + esc(no) + '</h3><ul class="status-steps">' + steps.map(function (s) { return '<li class="' + (s[2] ? 'done' : '') + '">' + ic(s[2] ? 'check' : 'clock', 'ic-sm') + '<span><strong>' + s[0] + '</strong>' + (s[1] ? ' · <span class="muted">' + s[1] + '</span>' : '') + '</span></li>'; }).join('') + '</ul><p class="small muted">Demo verisidir. Eksperiniz: Ahmet Y. (demo) · <a href="tel:' + SITE.phone.replace(/\s/g, '') + '">' + SITE.phone + '</a></p>';
      track('claim_track', { claim_id: no });
    });
  })();

  // ==========================================================
  // Müşteri paneli (demo verisi)
  // ==========================================================
  (function () {
    var root = $('#panel-app'); if (!root) return;
    var addDays = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
    var db = function () { return window.DemoDB ? window.DemoDB.load() : { policies: [], claims: [] }; };

    function login() {
      root.innerHTML = '<div class="card login-card form-card"><h1 style="font-size:1.5rem">Müşteri girişi</h1><p class="muted">Poliçelerinizi görüntüleyin, yenileyin, belgelerinizi indirin.</p>' +
        '<form id="lg" novalidate><div class="field"><label for="lg-tc">T.C. kimlik no</label><input id="lg-tc" name="tckn" inputmode="numeric" data-validate="tckn" required placeholder="11 haneli"><small class="hint">Demo için: 10000000146</small></div>' +
        '<div class="field"><label for="lg-ph">Cep telefonu</label><input id="lg-ph" name="phone" type="tel" data-validate="phone" required placeholder="05xx xxx xx xx"></div><div id="lg-otp"></div>' +
        '<button class="btn btn-primary btn-block" type="submit" id="lg-btn">Doğrulama kodu gönder</button></form>' +
        '<p class="small muted" style="margin-top:16px">Henüz müşterimiz değil misiniz? <a href="/teklif-al">Teklif alın</a></p></div>';
      var f = $('#lg'), sent = false, phone;
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var btn = $('#lg-btn');
        if (!sent) {
          if (!validate(f)) return;
          phone = normPhone(f.phone.value);
          api('otp', { action: 'send', phone: phone }).then(function (r) {
            sent = true; btn.textContent = 'Giriş yap';
            f.tckn.readOnly = f.phone.readOnly = true;
            $('#lg-otp').innerHTML = '<div class="field"><label for="lg-code">SMS doğrulama kodu</label><input id="lg-code" name="code" inputmode="numeric" maxlength="6" required autocomplete="one-time-code"></div><p class="demo-note">' + ic('alert', 'ic-sm') + ' Demo kodu: <strong>' + (r.demoCode || '123456') + '</strong></p>';
            $('#lg-code').focus();
          });
          return;
        }
        api('otp', { action: 'verify', phone: phone, code: f.code.value }).then(function (r) {
          if (!r.ok) { setErr(f.code, r.error || 'Kod hatalı.'); return; }
          store.set('panel', { at: Date.now(), since: new Date(Date.now() - 864e5).toISOString() }, true);
          track('login', { method: 'otp' });
          dash();
        });
      });
    }

    function dash() {
      var days = function (iso) { return Math.ceil((new Date(iso) - new Date()) / 86400000); };
      root.innerHTML = '<div class="panel-head"><div><h1 style="font-size:1.6rem;margin:0">Hoş geldiniz</h1><p class="muted" style="margin:0">Demo müşteri · Son giriş: bugün</p></div><button class="btn btn-ghost btn-sm" id="logout">Çıkış yap</button></div>' +
        '<div class="panel-grid"><div><h2 style="font-size:1.2rem">Poliçelerim</h2><div class="policy-list">' + db().policies.map(function (p, i) {
          var prod = productByKey(p.product) || { name: p.product }, left = days(p.end), warn = left <= 30;
          return '<article class="card policy"><div class="pc-icon">' + ic(PICON[p.product] || 'file') + '</div><div><h3>' + esc(prod.name) + '<span class="status ' + (warn ? 'status-warn' : 'status-ok') + '">' + (warn ? left + ' gün kaldı' : 'Aktif') + '</span></h3><div class="meta">' + esc(p.company || '') + (p.package ? ' · ' + esc(p.package) : '') + '</div><div class="meta">' + esc(p.object) + '</div><div class="meta">' + esc(p.no) + ' · Bitiş: ' + fmtDate(p.end) + '</div></div>' +
            '<div class="policy-actions"><button class="btn btn-ghost btn-sm" data-pdf="' + i + '">' + ic('file', 'ic-sm') + (p.doc ? ' Poliçeyi indir' : ' Poliçe') + '</button>' + (warn ? '<a class="btn btn-primary btn-sm" href="/teklif-al?urun=' + p.product + (p.product === 'trafik' || p.product === 'kasko' ? '&plaka=' + encodeURIComponent(String(p.object).split(' · ')[0]) : '') + '" data-track="panel_renew">Yenile</a>' : '<button class="btn btn-ghost btn-sm" data-open="whatsapp" data-topic="police" data-product="' + p.product + '">İşlem talebi</button>') + '</div></article>';
        }).join('') + '</div>' +
        '<h2 style="font-size:1.2rem;margin-top:28px">Hasar dosyalarım</h2>' + db().claims.filter(function (c) { return c.name === 'Demo Müşteri' || c.at > (store.get('panel', true) || {}).since; }).slice(0, 3).map(function (c) { return '<article class="card policy" style="margin-bottom:12px"><div class="pc-icon">' + ic('alert') + '</div><div><h3>' + esc((productByKey(c.product) || { name: c.product }).name) + ' hasarı <span class="status ' + (c.status === 'Ödeme yapıldı' || c.status === 'Dosya kapandı' ? 'status-ok' : 'status-warn') + '">' + esc(c.status) + '</span></h3><div class="meta">' + esc(c.id) + ' · İhbar: ' + fmtDate(c.at) + '</div></div><div class="policy-actions"><a class="btn btn-ghost btn-sm" href="/hasar">Detay</a></div></article>'; }).join('') + '</div>' +
        '<aside><div class="card" style="margin-bottom:16px"><h3>Size özel</h3><p class="small muted">Konut sigortanız bulunmuyor. DASK müşterilerimize özel konut paketiyle eşyalarınızı da güvenceye alın.</p><a class="btn btn-primary btn-block btn-sm" href="/teklif-al?urun=konut" data-track="panel_cross_sell">Konut teklifi al</a></div>' +
        '<div class="card"><h3>İletişim izinlerim</h3><p class="small muted">Ticari ileti tercihleriniz İleti Yönetim Sistemi’ne (İYS) iletilir.</p>' +
        '<label class="switch-row"><span><strong>SMS</strong></span><input type="checkbox" data-iys checked></label><label class="switch-row"><span><strong>E-posta</strong></span><input type="checkbox" data-iys checked></label><label class="switch-row" style="border:0"><span><strong>Arama</strong></span><input type="checkbox" data-iys></label></div></aside></div>';
      $('#logout').addEventListener('click', function () { store.del('panel', true); login(); });
      $$('[data-pdf]', root).forEach(function (b) { b.addEventListener('click', function () { var p = db().policies[Number(b.dataset.pdf)]; if (p && p.doc && p.doc.data) { var a = document.createElement('a'); a.href = p.doc.data; a.download = p.doc.name; document.body.appendChild(a); a.click(); a.remove(); } else if (p && p.doc) toast('Belge yüklendi: ' + p.doc.name + ' (demo: dosya içeriği saklanmadı)'); else toast('Poliçe belgeniz sigorta şirketi tarafından düzenlendikten sonra burada yer alacaktır.'); }); });
      $$('[data-iys]', root).forEach(function (c) { c.addEventListener('change', function () { toast('İzin tercihiniz güncellendi (demo).'); track('consent_channel_update', { granted: c.checked }); }); });
    }

    if (store.get('panel', true)) dash(); else login();
  })();
})();
