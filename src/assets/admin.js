/* ==========================================================
   Arıbaş Sigorta – Yönetim Paneli (demo)
   Veriler tarayıcı hafızasındaki demo veri katmanından (DemoDB) okunur.
   ========================================================== */
(function () {
  'use strict';
  var DB = window.DemoDB, SITE = window.SITE || {};
  var root = document.getElementById('admin-app');
  if (!root || !DB) return;
  var esc = DB.esc;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (n) { return n == null || n === '' ? '—' : new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n); };
  var dt = function (iso) { if (!iso) return '—'; var d = new Date(iso); return isNaN(d) ? iso : d.toLocaleDateString('tr-TR'); };
  var dtt = function (iso) { var d = new Date(iso); return isNaN(d) ? iso : d.toLocaleDateString('tr-TR') + ' ' + d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }); };
  var PRODUCTS = {}; (SITE.products || []).forEach(function (p) { PRODUCTS[p.key] = p.name; }); PRODUCTS.kurumsal = 'Kurumsal'; PRODUCTS.diger = 'Diğer';
  var pname = function (k) { return PRODUCTS[k] || k || '—'; };

  var ICON = {
    home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/>', file: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
    shield: '<path d="M12 3 4.5 6v6c0 4.6 3.2 8.3 7.5 9 4.3-.7 7.5-4.4 7.5-9V6L12 3Z"/><path d="m9 12 2 2 4-4"/>', alert: '<path d="M12 3.5 2.5 20h19L12 3.5Z"/><path d="M12 10v4.5M12 17.5v.1"/>',
    phone: '<path d="M5 3.5h3.2l1.6 4-2.1 1.3a11 11 0 0 0 5.5 5.5l1.3-2.1 4 1.6V17a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 3 5.7 2 2 0 0 1 5 3.5Z"/>', clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', edit: '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="m13.5 6.5 4 4"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="1.2"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/>', grid: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.5a3.2 3.2 0 0 1 0 6.2M18 14.3c1.8.8 3 2.7 3 5.7"/>', download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>', out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', plus: '<path d="M12 5v14M5 12h14"/>', upload: '<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>', eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="2.8"/>', reset: '<path d="M4 4v6h6"/><path d="M20 12a8 8 0 1 1-2.3-5.7L20 8"/>'
  };
  var ic = function (n, c) { return '<svg class="ic ' + (c || 'ic-sm') + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + (ICON[n] || '') + '</svg>'; };

  var SECTIONS = [
    { id: 'dashboard', label: 'Genel bakış', icon: 'grid' },
    { id: 'quotes', label: 'Teklif talepleri', icon: 'file', group: 'Operasyon' },
    { id: 'policies', label: 'Poliçeler ve belgeler', icon: 'shield' },
    { id: 'claims', label: 'Hasar ihbarları', icon: 'alert' },
    { id: 'callbacks', label: 'Geri arama talepleri', icon: 'phone' },
    { id: 'renewals', label: 'Yenileme hatırlatmaları', icon: 'clock' },
    { id: 'consents', label: 'KVKK ve ileti onayları', icon: 'lock' },
    { id: 'content', label: 'Hakkımızda, vizyon, misyon', icon: 'edit', group: 'İçerik' },
    { id: 'partners', label: 'Anlaşmalı şirketler', icon: 'building' },
    { id: 'companies', label: 'Çalıştığımız şirketler', icon: 'building' },
    { id: 'users', label: 'Kullanıcılar ve roller', icon: 'users', group: 'Ayarlar' }
  ];
  // Mail takibi gerçek alıcı verisi içerir; demo panelini gezen ziyaretçiye gösterilmez.
  // Menü yalnızca /yonetim#takip adresiyle açıldığında veya anahtar girilmişken görünür; veri sunucuda ayrıca korunur.
  var trackKey = (function () { try { return sessionStorage.getItem('trackKey') || ''; } catch (e) { return ''; } })();
  var START = location.hash === '#takip' ? 'tracking' : 'dashboard';
  if (trackKey || START === 'tracking') SECTIONS.splice(1, 0, { id: 'tracking', label: 'Mail takibi', icon: 'eye' });
  window.addEventListener('hashchange', function () { if (location.hash === '#takip') location.reload(); });
  var ROLES = {
    yonetici: { label: 'Yönetici', sections: SECTIONS.map(function (s) { return s.id; }) },
    satis: { label: 'Satış temsilcisi', sections: ['dashboard', 'quotes', 'policies', 'callbacks', 'renewals', 'consents'] },
    hasar: { label: 'Hasar sorumlusu', sections: ['dashboard', 'claims', 'policies', 'callbacks'] },
    editor: { label: 'İçerik editörü', sections: ['dashboard', 'content', 'partners', 'companies'] }
  };
  var QUOTE_STATUS = ['Yeni', 'Fiyat bekliyor', 'Teklif iletildi', 'Danışman araması', 'Ödeme bekliyor', 'Poliçeleşti', 'İptal / İade', 'Kaybedildi'];
  var CLAIM_STATUS = ['İhbar alındı', 'Eksper atandı', 'İnceleniyor', 'Ödeme onayı', 'Ödeme yapıldı', 'Dosya kapandı'];
  var CALL_STATUS = ['Bekliyor', 'Arandı', 'Ulaşılamadı'];
  var STATUS_TONE = { 'Yeni': 'info', 'Fiyat bekliyor': 'warn', 'Teklif iletildi': 'info', 'Danışman araması': 'warn', 'Ödeme bekliyor': 'warn', 'Poliçeleşti': 'ok', 'İptal / İade': 'muted', 'Kaybedildi': 'muted', 'İhbar alındı': 'warn', 'Eksper atandı': 'info', 'İnceleniyor': 'info', 'Ödeme onayı': 'info', 'Ödeme yapıldı': 'ok', 'Dosya kapandı': 'muted', 'Bekliyor': 'warn', 'Arandı': 'ok', 'Ulaşılamadı': 'muted', 'Planlandı': 'info', 'İşlem yaptı': 'ok', 'Tıkladı': 'info' };

  var session = (function () { try { return JSON.parse(sessionStorage.getItem('adminSession')); } catch (e) { return null; } })();
  var current = START;
  var filters = {};

  function toast(msg) {
    var t = $('#a-toast'); if (!t) { t = document.createElement('div'); t.id = 'a-toast'; t.className = 'toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('show'); }, 3200);
  }
  function badge(s) { return '<span class="status status-' + (STATUS_TONE[s] || 'info') + '">' + esc(s) + '</span>'; }
  function who(r) { return '<strong>' + esc(r.name || '—') + '</strong>' + (r.phone ? '<small>' + esc(DB.maskPhone(r.phone)) + '</small>' : ''); }
  function select(name, opts, val, attrs) { return '<select class="a-select" name="' + name + '" ' + (attrs || '') + '>' + opts.map(function (o) { return '<option ' + (o === val ? 'selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>'; }
  function fileToData(file, maxKB) {
    return new Promise(function (res, rej) {
      if (file.size > maxKB * 1024) { rej(new Error('size')); return; }
      var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(file);
    });
  }
  function save(db, msg) { if (DB.save(db)) { if (msg) toast(msg); return true; } toast('Kaydedilemedi: tarayıcı hafızası doldu. Daha küçük bir görsel deneyin.'); return false; }

  // ---------- Giriş ----------
  function login() {
    document.body.classList.remove('admin-in');
    root.innerHTML = '<div class="a-login"><div class="card form-card">' +
      '<img src="/assets/img/logo-dark.png" alt="' + esc(SITE.brand || 'Arıbaş Sigorta') + '" class="a-login-logo">' +
      '<h1>Yönetim paneli</h1><p class="muted">Personel girişi</p>' +
      '<form id="a-login" novalidate>' +
      '<div class="field"><label for="a-email">E-posta</label><input id="a-email" name="email" type="email" value="yonetici@aribassigorta.demo" required></div>' +
      '<div class="field"><label for="a-pass">Şifre</label><input id="a-pass" name="pass" type="password" value="demo1234" required></div>' +
      '<div class="field"><label for="a-role">Rol (demo için seçilebilir)</label><select id="a-role" name="role">' + Object.keys(ROLES).map(function (k) { return '<option value="' + k + '">' + ROLES[k].label + '</option>'; }).join('') + '</select><small class="hint">Gerçek sistemde rol, kullanıcı hesabına tanımlıdır; menüler role göre değişir.</small></div>' +
      '<button class="btn btn-primary btn-block" type="submit">Giriş yap</button></form>' +
      '<p class="demo-note">' + ic('alert') + ' Demo: bilgiler hazır doldurulmuştur. Gerçek sistemde iki adımlı doğrulama kullanılır.</p>' +
      '<p class="small" style="margin:16px 0 0"><a href="/">← Siteye dön</a></p></div></div>';
    $('#a-login').addEventListener('submit', function (e) {
      e.preventDefault();
      var role = this.role.value;
      session = { email: this.email.value, role: role, name: { yonetici: 'Fayik V.', satis: 'Satış Temsilcisi', hasar: 'Hasar Sorumlusu', editor: 'İçerik Editörü' }[role] };
      try { sessionStorage.setItem('adminSession', JSON.stringify(session)); } catch (x) { }
      current = START; shell();
    });
  }

  // ---------- Kabuk ----------
  function allowed(id) { return ROLES[session.role].sections.indexOf(id) > -1; }
  function shell() {
    document.body.classList.add('admin-in');
    var nav = '', lastGroup = null;
    SECTIONS.filter(function (s) { return allowed(s.id); }).forEach(function (s) {
      if (s.group && s.group !== lastGroup) { nav += '<li class="a-group">' + s.group + '</li>'; lastGroup = s.group; }
      nav += '<li><button data-sec="' + s.id + '" class="' + (s.id === current ? 'on' : '') + '">' + ic(s.icon) + '<span>' + s.label + '</span><b data-count="' + s.id + '"></b></button></li>';
    });
    root.innerHTML = '<div class="a-shell">' +
      '<aside class="a-side"><a class="a-brand" href="/" title="Siteyi görüntüle"><img src="/assets/img/logo-light.png" alt="Arıbaş Sigorta"></a>' +
      '<div class="a-user"><strong>' + esc(session.name) + '</strong><span>' + ROLES[session.role].label + '</span></div>' +
      '<nav><ul>' + nav + '</ul></nav>' +
      '<div class="a-side-foot"><a href="/" target="_blank" rel="noopener">' + ic('eye') + ' Siteyi görüntüle</a><button data-reset>' + ic('reset') + ' Demo verisini sıfırla</button><button data-logout>' + ic('out') + ' Çıkış</button></div></aside>' +
      '<main class="a-main"><div id="a-view"></div></main></div>';
    $$('[data-sec]', root).forEach(function (b) { b.addEventListener('click', function () { current = b.dataset.sec; $$('[data-sec]', root).forEach(function (x) { x.classList.toggle('on', x === b); }); view(); }); });
    $('[data-logout]', root).addEventListener('click', function () { try { sessionStorage.removeItem('adminSession'); } catch (e) { } session = null; setTrackKey(''); login(); });
    $('[data-reset]', root).addEventListener('click', function () { if (confirm('Tüm demo kayıtları ve içerik değişiklikleri varsayılana dönsün mü?')) { DB.reset(); toast('Demo verisi sıfırlandı.'); view(); } });
    view();
  }
  function counts() {
    var db = DB.load();
    var c = { quotes: db.quotes.filter(function (q) { return q.status === 'Yeni' || q.status === 'Fiyat bekliyor'; }).length, claims: db.claims.filter(function (x) { return ['Ödeme yapıldı', 'Dosya kapandı'].indexOf(x.status) < 0; }).length, callbacks: db.callbacks.filter(function (x) { return x.status === 'Bekliyor'; }).length };
    $$('[data-count]', root).forEach(function (b) { var n = c[b.dataset.count]; b.textContent = n ? n : ''; });
  }
  function head(title, sub, actions) { return '<header class="a-head"><div><h1>' + title + '</h1>' + (sub ? '<p class="muted">' + sub + '</p>' : '') + '</div><div class="a-actions">' + (actions || '') + '</div></header>'; }
  function view() {
    if (!allowed(current)) current = 'dashboard';
    var v = $('#a-view');
    ({ dashboard: dashboard, quotes: quotes, policies: policies, claims: claims, callbacks: callbacks, renewals: renewals, consents: consents, tracking: tracking, content: content, partners: partners, companies: companies, users: users })[current](v);
    counts();
    v.querySelector('h1') && v.querySelector('h1').focus && (v.querySelector('h1').tabIndex = -1);
    window.scrollTo(0, 0);
  }

  // ---------- Tablo yardımcıları ----------
  function table(cols, rows, empty) {
    if (!rows.length) return '<div class="a-empty">' + (empty || 'Kayıt bulunamadı.') + '</div>';
    return '<div class="table-wrap"><table class="a-table"><thead><tr>' + cols.map(function (c) { return '<th scope="col">' + c[0] + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r, i) { return '<tr>' + cols.map(function (c) { return '<td>' + c[1](r, i) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function toolbar(id, statusList) {
    var f = filters[id] || {};
    return '<div class="a-toolbar"><input type="search" class="a-input" data-q placeholder="Ara: ad, telefon, numara" value="' + esc(f.q || '') + '">' +
      (statusList ? select('st', ['Tüm durumlar'].concat(statusList), f.st || 'Tüm durumlar', 'data-st') : '') + '</div>';
  }
  function bindToolbar(v, id, rerender) {
    var q = $('[data-q]', v), st = $('[data-st]', v);
    var h; if (q) q.addEventListener('input', function () { clearTimeout(h); h = setTimeout(function () { filters[id] = Object.assign({}, filters[id], { q: q.value }); rerender(); var nq = $('[data-q]', $('#a-view')); nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); }, 250); });
    if (st) st.addEventListener('change', function () { filters[id] = Object.assign({}, filters[id], { st: st.value }); rerender(); });
  }
  function applyFilter(id, rows, fields) {
    var f = filters[id] || {};
    return rows.filter(function (r) {
      if (f.st && f.st !== 'Tüm durumlar' && r.status !== f.st) return false;
      if (!f.q) return true;
      var hay = fields.map(function (k) { return r[k] || ''; }).join(' ').toLocaleLowerCase('tr-TR');
      return hay.indexOf(f.q.toLocaleLowerCase('tr-TR')) > -1;
    });
  }
  function csvBtn() { return '<button class="btn btn-ghost btn-sm" data-csv>' + ic('download') + ' Excel (CSV)</button>'; }

  // ---------- Genel bakış ----------
  function dashboard(v) {
    var db = DB.load(), today = new Date().toISOString().slice(0, 10);
    var in30 = db.renewals.filter(function (r) { var d = (new Date(r.endDate) - new Date()) / 864e5; return d >= 0 && d <= 30; });
    var month = new Date().toISOString().slice(0, 7);
    var sold = db.quotes.filter(function (q) { return q.status === 'Poliçeleşti'; });
    var kpis = [
      ['Bugünkü teklif talepleri', db.quotes.filter(function (q) { return String(q.at).slice(0, 10) === today; }).length, 'quotes'],
      ['Fiyat bekleyen talepler', db.quotes.filter(function (q) { return q.status === 'Fiyat bekliyor'; }).length, 'quotes'],
      ['Açık hasar dosyaları', db.claims.filter(function (x) { return ['Ödeme yapıldı', 'Dosya kapandı'].indexOf(x.status) < 0; }).length, 'claims'],
      ['Bekleyen geri aramalar', db.callbacks.filter(function (x) { return x.status === 'Bekliyor'; }).length, 'callbacks'],
      ['30 gün içinde yenilenecek', in30.length, 'renewals'],
      ['Online poliçe (bu ay)', db.policies.filter(function (p) { return String(p.start).slice(0, 7) === month; }).length, 'policies']
    ].filter(function (k) { return allowed(k[2]); });
    var wa = db.stats.whatsapp, waTotal = Object.keys(wa).reduce(function (a, k) { return a + wa[k]; }, 0) || 1;
    var WA = { teklif: 'Teklif', hasar: 'Hasar', police: 'Poliçe işlemleri', odeme: 'Ödeme', kurumsal: 'Kurumsal', diger: 'Diğer' };
    v.innerHTML = head('Genel bakış', 'Hoş geldiniz, ' + esc(session.name) + '. Güncel iş yükünüz aşağıda.') +
      '<div class="a-kpis">' + kpis.map(function (k) { return '<button class="a-kpi" data-go="' + k[2] + '"><span>' + k[0] + '</span><strong>' + k[1] + '</strong></button>'; }).join('') + '</div>' +
      '<div class="a-grid">' +
      (allowed('quotes') ? '<section class="card"><h2>Son teklif talepleri</h2>' + table([['Tarih', function (r) { return dt(r.at); }], ['Müşteri', who], ['Ürün', function (r) { return esc(pname(r.product)); }], ['Durum', function (r) { return badge(r.status); }]], db.quotes.slice(0, 5)) + '<button class="btn-text" data-go="quotes">Tümünü gör →</button></section>' : '') +
      (allowed('claims') ? '<section class="card"><h2>Son hasar ihbarları</h2>' + table([['Dosya', function (r) { return esc(r.id); }], ['Müşteri', who], ['Durum', function (r) { return badge(r.status); }]], db.claims.slice(0, 4)) + '<button class="btn-text" data-go="claims">Tümünü gör →</button></section>' : '') +
      (allowed('quotes') ? '<section class="card"><h2>WhatsApp yönlendirmeleri (konu bazlı)</h2><ul class="a-bars">' + Object.keys(WA).map(function (k) { var n = wa[k] || 0; return '<li><span>' + WA[k] + '</span><div><i style="width:' + Math.round(n / waTotal * 100) + '%"></i></div><b>' + n + '</b></li>'; }).join('') + '</ul></section>' : '') +
      (allowed('renewals') ? '<section class="card"><h2>Yaklaşan yenilemeler</h2>' + table([['Müşteri', who], ['Ürün', function (r) { return esc(pname(r.product)); }], ['Bitiş', function (r) { return dt(r.endDate); }]], in30.slice(0, 5), '30 gün içinde yenilenecek poliçe yok.') + '</section>' : '') +
      (allowed('content') ? '<section class="card"><h2>İçerik</h2><p class="muted">Hakkımızda, vizyon, misyon ve şirket listeleri bu panelden güncellenir; değişiklikler siteye anında yansır.</p><div class="cta-actions"><button class="btn btn-primary btn-sm" data-go="content">İçeriği düzenle</button><button class="btn btn-ghost btn-sm" data-go="partners">Anlaşmalı şirketler</button></div></section>' : '') +
      '</div>';
    $$('[data-go]', v).forEach(function (b) { b.addEventListener('click', function () { current = b.dataset.go; $$('[data-sec]', root).forEach(function (x) { x.classList.toggle('on', x.dataset.sec === current); }); view(); }); });
  }

  // ---------- Teklif talepleri ----------
  function quotes(v) {
    var db = DB.load();
    var rows = applyFilter('quotes', db.quotes, ['name', 'phone', 'id', 'quoteId', 'email', 'detail']);
    v.innerHTML = head('Teklif talepleri', 'Online teklif, kurumsal talep ve ek şirket fiyat istekleri. Fiyat girip durumu güncelleyebilirsiniz.', csvBtn()) +
      toolbar('quotes', QUOTE_STATUS) +
      table([
        ['Tarih', function (r) { return dtt(r.at); }],
        ['Talep', function (r) { return '<strong>' + esc(r.id) + '</strong><small>' + esc(r.source || '') + '</small>'; }],
        ['Müşteri', who],
        ['Ürün', function (r) { return esc(pname(r.product)) + (r.detail ? '<small>' + esc(r.detail) + '</small>' : ''); }],
        ['Teklif', function (r) {
          var s = r.selected ? '<strong>' + money(r.selected.price) + '</strong><small>' + esc(r.selected.company + ' · ' + r.selected.package) + '</small>' : (r.minPrice ? money(r.minPrice) + "'den başlayan<small>" + esc(r.quoteId || '') + (r.offerCount ? ' · ' + r.offerCount + ' teklif' : '') + '</small>' : '—');
          return s + (r.manualOffers && r.manualOffers.length ? '<small class="ok">+' + r.manualOffers.length + ' elle girilen fiyat</small>' : '');
        }],
        ['Durum', function (r) { return select('status', QUOTE_STATUS, r.status, 'data-status="' + esc(r.id) + '" aria-label="Durum"'); }],
        ['', function (r) { return '<div class="a-row-actions"><button class="btn btn-ghost btn-sm" data-price="' + esc(r.id) + '">Fiyat gir</button><button class="btn-text" data-detail="' + esc(r.id) + '">Detay</button></div>'; }]
      ], rows);
    bindToolbar(v, 'quotes', function () { quotes(v); });
    $$('[data-status]', v).forEach(function (s) { s.addEventListener('change', function () { var d = DB.load(); var q = d.quotes.filter(function (x) { return x.id === s.dataset.status; })[0]; q.status = s.value; (q.notes = q.notes || []).push('Durum “' + s.value + '” olarak güncellendi · ' + session.name + ' · ' + new Date().toLocaleString('tr-TR')); save(d, 'Durum güncellendi.'); counts(); }); });
    $$('[data-price]', v).forEach(function (b) { b.addEventListener('click', function () { priceModal(b.dataset.price, function () { quotes(v); }); }); });
    $$('[data-detail]', v).forEach(function (b) { b.addEventListener('click', function () { detailModal(b.dataset.detail); }); });
    $('[data-csv]', v).addEventListener('click', function () {
      DB.csv('teklif-talepleri.csv', [['Tarih', function (r) { return dtt(r.at); }], ['Talep no', 'id'], ['Kaynak', 'source'], ['Ad Soyad', 'name'], ['Telefon', 'phone'], ['E-posta', 'email'], ['Ürün', function (r) { return pname(r.product); }], ['Detay', 'detail'], ['Teklif no', 'quoteId'], ['En düşük fiyat', 'minPrice'], ['Seçilen şirket', function (r) { return r.selected && r.selected.company; }], ['Seçilen prim', function (r) { return r.selected && r.selected.price; }], ['Poliçe no', 'policyNo'], ['Durum', 'status']], rows);
    });
  }
  function modal(html, onReady) {
    var m = document.createElement('div'); m.className = 'modal'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true');
    m.innerHTML = '<div class="modal-box a-modal"><button class="drawer-close" data-x aria-label="Kapat">' + ic('x', 'ic') + '</button>' + html + '</div>';
    document.body.appendChild(m);
    var close = function () { m.remove(); };
    $('[data-x]', m).addEventListener('click', close);
    m.addEventListener('click', function (e) { if (e.target === m) close(); });
    document.addEventListener('keydown', function k(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', k); } });
    var f = m.querySelector('input,select,textarea'); if (f) f.focus();
    onReady && onReady(m, close);
  }
  function priceModal(id, done) {
    var db = DB.load(), q = db.quotes.filter(function (x) { return x.id === id; })[0];
    var names = db.content.companies.map(function (c) { return c.name; });
    var valid = DB.day(15);
    modal('<h2>Fiyat gir · ' + esc(q.id) + '</h2><p class="muted small">' + esc(q.name) + ' · ' + esc(pname(q.product)) + (q.detail ? ' · ' + esc(q.detail) : '') + '</p>' +
      (q.manualOffers && q.manualOffers.length ? '<ul class="a-mini">' + q.manualOffers.map(function (o) { return '<li><strong>' + esc(o.company) + '</strong> · ' + esc(o.package) + ' · ' + money(o.price) + ' <small>(' + dt(o.validUntil) + "'e kadar)</small></li>"; }).join('') + '</ul>' : '') +
      '<form id="pf" novalidate><div class="field"><label for="pf-co">Sigorta şirketi</label><select id="pf-co" name="company">' + names.map(function (n) { return '<option>' + esc(n) + '</option>'; }).join('') + '</select></div>' +
      '<div class="field"><label for="pf-pkg">Paket / teminat özeti</label><input id="pf-pkg" name="package" required placeholder="Örn. Genişletilmiş kasko, cam muafiyetsiz"></div>' +
      '<div class="grid-2f"><div class="field"><label for="pf-price">Prim (TL)</label><input id="pf-price" name="price" type="number" min="1" required></div><div class="field"><label for="pf-valid">Geçerlilik</label><input id="pf-valid" name="valid" type="date" value="' + valid + '" required></div></div>' +
      '<label class="check"><input type="checkbox" name="notify" checked> <span>Teklifi müşteriye e-posta ve SMS ile ilet</span></label>' +
      '<div class="wz-actions"><button type="button" class="btn-text" data-x2>Vazgeç</button><button class="btn btn-primary" type="submit">Fiyatı kaydet</button></div></form>',
      function (m, close) {
        $('[data-x2]', m).addEventListener('click', close);
        $('#pf', m).addEventListener('submit', function (e) {
          e.preventDefault();
          var f = this; if (!f.package.value.trim() || !(Number(f.price.value) > 0)) { toast('Paket ve prim alanlarını doldurun.'); return; }
          var d = DB.load(), qq = d.quotes.filter(function (x) { return x.id === id; })[0];
          (qq.manualOffers = qq.manualOffers || []).push({ company: f.company.value, package: f.package.value.trim(), price: Number(f.price.value), validUntil: f.valid.value, by: session.name, at: new Date().toISOString() });
          qq.status = 'Teklif iletildi';
          (qq.notes = qq.notes || []).push(f.company.value + ' fiyatı girildi (' + money(Number(f.price.value)) + ')' + (f.notify.checked ? ' ve müşteriye iletildi' : '') + ' · ' + session.name);
          save(d, 'Fiyat kaydedildi' + (f.notify.checked ? ' ve müşteriye iletildi (demo).' : '.')); close(); done(); counts();
        });
      });
  }
  function detailModal(id) {
    var q = DB.load().quotes.filter(function (x) { return x.id === id; })[0];
    var rows = [['Talep no', q.id], ['Kaynak', q.source], ['Tarih', dtt(q.at)], ['Müşteri', q.name], ['Telefon', DB.maskPhone(q.phone)], ['E-posta', q.email], ['Ürün', pname(q.product)], ['Detay', q.detail], ['Teklif no', q.quoteId], ['Geçerlilik', q.validUntil && dt(q.validUntil)], ['Poliçe no', q.policyNo], ['Durum', q.status]].filter(function (r) { return r[1]; });
    modal('<h2>Talep detayı</h2><table class="summary-table"><tbody>' + rows.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<h3>İşlem geçmişi</h3>' + ((q.notes || []).length ? '<ul class="a-mini">' + q.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' : '<p class="muted small">Henüz not yok.</p>'));
  }

  // ---------- Poliçeler ----------
  function policies(v) {
    var db = DB.load();
    var rows = applyFilter('policies', db.policies, ['no', 'customer', 'company', 'object']);
    v.innerHTML = head('Poliçeler ve belgeler', 'Sigorta şirketinin düzenlediği poliçe belgesini yükleyin; müşteri panelinde indirilebilir hâle gelir.', csvBtn()) +
      toolbar('policies') +
      table([
        ['Poliçe no', function (r) { return '<strong>' + esc(r.no) + '</strong>'; }],
        ['Müşteri', function (r) { return esc(r.customer) + '<small>' + esc(r.object) + '</small>'; }],
        ['Ürün / şirket', function (r) { return esc(pname(r.product)) + '<small>' + esc((r.company || '') + (r.package ? ' · ' + r.package : '')) + '</small>'; }],
        ['Bitiş', function (r) { return dt(r.end); }],
        ['Prim', function (r) { return money(r.price); }],
        ['Belge', function (r, i) { return r.doc ? '<span class="status status-ok">' + ic('check') + ' Yüklendi</span><small>' + esc(r.doc.name) + '</small>' : '<span class="status status-warn">Bekliyor</span>'; }],
        ['', function (r) { return '<label class="btn btn-ghost btn-sm a-upload">' + ic('upload') + (r.doc ? ' Değiştir' : ' Belge yükle') + '<input type="file" accept=".pdf,image/*" data-up="' + esc(r.no) + '" hidden></label>'; }]
      ], rows);
    bindToolbar(v, 'policies', function () { policies(v); });
    $$('[data-up]', v).forEach(function (inp) {
      inp.addEventListener('change', function () {
        var file = inp.files[0]; if (!file) return;
        var store = function (data) {
          var d = DB.load(); var p = d.policies.filter(function (x) { return x.no === inp.dataset.up; })[0];
          p.doc = { name: file.name, size: file.size, data: data || null, at: new Date().toISOString(), by: session.name };
          var q = d.quotes.filter(function (x) { return x.policyNo === p.no; })[0]; if (q) (q.notes = q.notes || []).push('Poliçe belgesi yüklendi: ' + file.name);
          if (!save(d)) { p.doc.data = null; save(d); }
          toast('Belge yüklendi. Müşteri panelinde görüntülenebilir.'); policies(v);
        };
        fileToData(file, 1500).then(store, function () { store(null); });
      });
    });
    $('[data-csv]', v).addEventListener('click', function () { DB.csv('policeler.csv', [['Poliçe no', 'no'], ['Müşteri', 'customer'], ['Konu', 'object'], ['Ürün', function (r) { return pname(r.product); }], ['Şirket', 'company'], ['Paket', 'package'], ['Başlangıç', 'start'], ['Bitiş', 'end'], ['Prim', 'price'], ['Belge', function (r) { return r.doc ? r.doc.name : ''; }]], rows); });
  }

  // ---------- Hasar ----------
  function claims(v) {
    var db = DB.load();
    var rows = applyFilter('claims', db.claims, ['id', 'name', 'phone', 'policy']);
    v.innerHTML = head('Hasar ihbarları', 'Online ihbarlar ve yüklenen evraklar. Durum güncellemeleri müşterinin dosya takibine yansır.', csvBtn()) +
      toolbar('claims', CLAIM_STATUS) +
      table([
        ['Tarih', function (r) { return dtt(r.at); }], ['Dosya no', function (r) { return '<strong>' + esc(r.id) + '</strong>'; }], ['Müşteri', who],
        ['Tür / poliçe', function (r) { return esc(pname(r.product)) + '<small>' + esc(r.policy || '') + ' · Hasar: ' + dt(r.date) + '</small>'; }],
        ['Açıklama', function (r) { return '<span class="a-clip">' + esc(r.description || '') + '</span>'; }],
        ['Evrak', function (r) { return (r.files || []).length ? r.files.map(function (f) { return '<small>' + ic('file') + ' ' + esc(f) + '</small>'; }).join('') : '—'; }],
        ['Durum', function (r) { return select('status', CLAIM_STATUS, r.status, 'data-cst="' + esc(r.id) + '" aria-label="Durum"'); }]
      ], rows);
    bindToolbar(v, 'claims', function () { claims(v); });
    $$('[data-cst]', v).forEach(function (s) { s.addEventListener('change', function () { var d = DB.load(); d.claims.filter(function (x) { return x.id === s.dataset.cst; })[0].status = s.value; save(d, 'Dosya durumu güncellendi; müşteriye SMS bildirimi gönderildi (demo).'); counts(); }); });
    $('[data-csv]', v).addEventListener('click', function () { DB.csv('hasar-ihbarlari.csv', [['Tarih', function (r) { return dtt(r.at); }], ['Dosya no', 'id'], ['Ad Soyad', 'name'], ['Telefon', 'phone'], ['Tür', function (r) { return pname(r.product); }], ['Poliçe/plaka', 'policy'], ['Hasar tarihi', 'date'], ['Açıklama', 'description'], ['Evrak', function (r) { return (r.files || []).join(', '); }], ['Durum', 'status']], rows); });
  }

  // ---------- Geri arama ----------
  function callbacks(v) {
    var db = DB.load();
    var rows = applyFilter('callbacks', db.callbacks, ['id', 'name', 'phone']);
    v.innerHTML = head('Geri arama talepleri', '“Sizi arayalım” formundan gelen talepler.', csvBtn()) + toolbar('callbacks', CALL_STATUS) +
      table([['Tarih', function (r) { return dtt(r.at); }], ['Talep', function (r) { return esc(r.id); }], ['Müşteri', function (r) { return '<strong>' + esc(r.name) + '</strong><small><a href="tel:0' + esc(r.phone) + '">' + esc(DB.maskPhone(r.phone)) + '</a></small>'; }], ['Ürün', function (r) { return esc(pname(r.product)); }], ['Uygun zaman', function (r) { return esc(r.time || '—'); }], ['Durum', function (r) { return select('status', CALL_STATUS, r.status, 'data-cb="' + esc(r.id) + '" aria-label="Durum"'); }]], rows);
    bindToolbar(v, 'callbacks', function () { callbacks(v); });
    $$('[data-cb]', v).forEach(function (s) { s.addEventListener('change', function () { var d = DB.load(); d.callbacks.filter(function (x) { return x.id === s.dataset.cb; })[0].status = s.value; save(d, 'Güncellendi.'); counts(); }); });
    $('[data-csv]', v).addEventListener('click', function () { DB.csv('geri-arama.csv', [['Tarih', function (r) { return dtt(r.at); }], ['Talep no', 'id'], ['Ad Soyad', 'name'], ['Telefon', 'phone'], ['Ürün', function (r) { return pname(r.product); }], ['Uygun zaman', 'time'], ['Durum', 'status']], rows); });
  }

  // ---------- Yenileme ----------
  function renewals(v) {
    var db = DB.load();
    var rows = applyFilter('renewals', db.renewals, ['name', 'phone', 'id']).slice().sort(function (a, b) { return a.endDate < b.endDate ? -1 : 1; });
    var plan = function (r) {
      return [30, 15, 3].map(function (n) {
        var d = new Date(r.endDate); d.setDate(d.getDate() - n);
        var sent = d <= new Date();
        return '<span class="a-rem ' + (sent ? 'sent' : '') + '" title="' + (sent ? 'Gönderildi' : 'Planlandı') + '">' + (sent ? ic('check') : ic('clock')) + n + ' gün · ' + d.toLocaleDateString('tr-TR') + '</span>';
      }).join('');
    };
    v.innerHTML = head('Yenileme hatırlatmaları', 'Poliçe bitişine 30, 15 ve 3 gün kala otomatik SMS / e-posta hatırlatması planlanır.', csvBtn()) + toolbar('renewals') +
      table([['Kayıt', function (r) { return esc(r.id) + '<small>' + dt(r.at) + '</small>'; }], ['Müşteri', who], ['Ürün', function (r) { return esc(pname(r.product)); }], ['Poliçe bitişi', function (r) { var left = Math.ceil((new Date(r.endDate) - new Date()) / 864e5); return dt(r.endDate) + '<small>' + (left >= 0 ? left + ' gün kaldı' : 'Süresi doldu') + '</small>'; }], ['Hatırlatma planı', plan], ['', function (r) { return '<a class="btn btn-ghost btn-sm" href="/teklif-al?urun=' + esc(r.product) + '" target="_blank" rel="noopener">Teklif hazırla</a>'; }]], rows);
    bindToolbar(v, 'renewals', function () { renewals(v); });
    $('[data-csv]', v).addEventListener('click', function () { DB.csv('yenileme-hatirlatmalari.csv', [['Kayıt no', 'id'], ['Ad Soyad', 'name'], ['Telefon', 'phone'], ['Ürün', function (r) { return pname(r.product); }], ['Poliçe bitişi', 'endDate'], ['Durum', 'status']], rows); });
  }

  // ---------- Onay kayıtları ----------
  function consents(v) {
    var db = DB.load();
    var rows = applyFilter('consents', db.consents, ['who', 'form', 'page']);
    var yes = function (b) { return b ? '<span class="status status-ok">Onaylı</span>' : '<span class="status status-muted">Yok</span>'; };
    v.innerHTML = head('KVKK ve ticari ileti onayları', 'Tüm formlardaki aydınlatma ve ticari ileti onayları tarih-saat damgasıyla saklanır; ticari ileti izinleri İYS’ye iletilir.', csvBtn()) + toolbar('consents') +
      table([['Tarih / saat', function (r) { return dtt(r.at); }], ['Form', function (r) { return esc(r.form); }], ['Kişi', function (r) { return esc(r.who); }], ['KVKK aydınlatma', function (r) { return yes(r.kvkk); }], ['Ticari ileti', function (r) { return yes(r.marketing); }], ['Metin sürümü', function (r) { return '<small>' + esc(r.version) + '</small>'; }], ['Sayfa', function (r) { return '<small>' + esc(r.page) + '</small>'; }]], rows);
    bindToolbar(v, 'consents', function () { consents(v); });
    $('[data-csv]', v).addEventListener('click', function () { DB.csv('onay-kayitlari.csv', [['Tarih', function (r) { return dtt(r.at); }], ['Form', 'form'], ['Kişi', 'who'], ['KVKK', function (r) { return r.kvkk ? 'Evet' : 'Hayır'; }], ['Ticari ileti', function (r) { return r.marketing ? 'Evet' : 'Hayır'; }], ['Metin sürümü', 'version'], ['Sayfa', 'page']], rows); });
  }

  // ---------- Mail takibi (sunucudaki JSON kaydından) ----------
  var TRACK_STATUS = ['İşlem yaptı', 'Tıkladı'];
  var EVENT_LABEL = { tiklama: 'Bağlantıya tıkladı', sayfa: 'Sayfa gezdi', islem: 'İşlem' };
  function setTrackKey(k) { trackKey = k; try { if (k) sessionStorage.setItem('trackKey', k); else sessionStorage.removeItem('trackKey'); } catch (e) { } }
  function trackApi(payload) {
    return fetch('/api/takip', { method: payload ? 'POST' : 'GET', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + encodeURIComponent(trackKey) }, body: payload ? JSON.stringify(payload) : undefined })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'Sunucu yanıt vermedi.' }; }).then(function (d) { if (!d.ok) { var e = new Error(d.error || 'Bir sorun oluştu.'); e.status = r.status; throw e; } return d; }); });
  }
  function trackRow(r) {
    var n = function (t) { return r.events.filter(function (e) { return e.type === t; }).length; };
    var c = { tiklama: n('tiklama'), sayfa: n('sayfa'), islem: n('islem') };
    var last = r.events[r.events.length - 1];
    return Object.assign({}, r, { counts: c, last: last ? last.at : '', status: c.islem ? 'İşlem yaptı' : 'Tıkladı' });
  }
  function trackLogin(v, msg) {
    v.innerHTML = head('Mail takibi', 'Bu bölüm gerçek alıcı bilgisi içerdiği için ayrı bir anahtarla açılır.') +
      '<form id="tk" class="card a-form" novalidate><div class="field"><label for="tk-key">Takip anahtarı</label><input id="tk-key" name="key" type="password" autocomplete="off" required></div>' +
      (msg ? '<p class="small" role="alert">' + esc(msg) + '</p>' : '') + '<button class="btn btn-primary" type="submit">Aç</button></form>';
    $('#tk', v).addEventListener('submit', function (e) { e.preventDefault(); setTrackKey(this.elements.key.value.trim()); tracking(v); });
  }
  function tracking(v) {
    if (!trackKey) { trackLogin(v); return; }
    v.innerHTML = head('Mail takibi') + '<div class="a-empty">Yükleniyor…</div>';
    trackApi().then(function (d) { if (current === 'tracking' && session) trackList(v, d.recipients); }, function (e) {
      if (current !== 'tracking' || !session) return;
      if (e.status === 401) setTrackKey('');
      trackLogin(v, e.message);
    });
  }
  function trackList(v, recipients) {
    var all = recipients.map(trackRow).sort(function (a, b) { return (b.last || '').localeCompare(a.last || '') || b.createdAt.localeCompare(a.createdAt); });
    var rows = applyFilter('tracking', all, ['email']);
    var find = function (id) { return all.filter(function (r) { return r.email === id; })[0]; };
    var num = function (t) { return all.filter(function (r) { return r.counts[t]; }).length; };
    v.innerHTML = head('Mail takibi', 'Maildeki bağlantıya tıklayan adresler. Bağlantı biçimi: <strong>' + esc(location.origin) + '/?trackingEmail=kisi@firma.com</strong>', '<button class="btn btn-ghost btn-sm" data-refresh>' + ic('reset') + ' Yenile</button>' + csvBtn()) +
      '<div class="a-kpis">' + [['Tıklayan', all.length], ['Sitede işlem yapan', num('islem')]].map(function (k) { return '<div class="a-kpi" style="cursor:default"><span>' + k[0] + '</span><strong>' + k[1] + '</strong></div>'; }).join('') + '</div>' +
      toolbar('tracking', TRACK_STATUS) +
      table([
        ['E-posta', function (r) { return '<strong>' + esc(r.email) + '</strong>'; }],
        ['Durum', function (r) { return badge(r.status); }],
        ['Tıklama', function (r) { return r.counts.tiklama; }],
        ['Sayfa / işlem', function (r) { return r.counts.sayfa + ' / ' + r.counts.islem; }],
        ['Son hareket', function (r) { return r.last ? dtt(r.last) : '—'; }],
        ['', function (r) { return '<div class="a-row-actions"><button class="btn btn-ghost btn-sm" data-events="' + esc(r.email) + '">Detay</button><button class="a-icon-btn danger" data-rm="' + esc(r.email) + '" aria-label="' + esc(r.email) + ' sil">' + ic('x') + '</button></div>'; }]
      ], rows, all.length ? '' : 'Henüz tıklayan yok.') +
      '<p class="small muted" style="margin-top:12px">Sayfa ve işlem bilgisi yalnızca ziyaretçi analitik çerezlere izin verdiyse görünür.</p>';
    bindToolbar(v, 'tracking', function () { trackList(v, recipients); });
    $('[data-refresh]', v).addEventListener('click', function () { tracking(v); });
    $$('[data-events]', v).forEach(function (b) { b.addEventListener('click', function () { trackDetail(find(b.dataset.events)); }); });
    $$('[data-rm]', v).forEach(function (b) { b.addEventListener('click', function () {
      if (!confirm(b.dataset.rm + ' ve tüm hareket kayıtları silinsin mi?')) return;
      trackApi({ action: 'remove', email: b.dataset.rm }).then(function (d) { trackList(v, d.recipients); toast('Kayıt silindi.'); }, function (e) { toast(e.message); });
    }); });
    $('[data-csv]', v).addEventListener('click', function () { DB.csv('mail-takibi.csv', [['E-posta', 'email'], ['Durum', 'status'], ['Tıklama', function (r) { return r.counts.tiklama; }], ['Sayfa', function (r) { return r.counts.sayfa; }], ['İşlem', function (r) { return r.counts.islem; }], ['Son hareket', function (r) { return r.last && dtt(r.last); }]], rows); });
  }
  function trackDetail(r) {
    modal('<h2>' + esc(r.email) + '</h2><h3>Hareketler</h3>' +
      (r.events.length ? '<ul class="a-mini">' + r.events.slice().reverse().map(function (e) { return '<li><strong>' + dtt(e.at) + '</strong> · ' + esc(EVENT_LABEL[e.type] || e.type) + (e.detail ? ': ' + esc(e.detail) : '') + (e.page ? ' · ' + esc(e.page) : '') + ' <small>(' + esc(e.device) + ')</small></li>'; }).join('') + '</ul>' : '<p class="muted small">Henüz hareket yok.</p>'));
  }

  // ---------- İçerik: Hakkımızda / Vizyon / Misyon ----------
  function content(v) {
    var a = DB.load().content.about || {};
    v.innerHTML = head('Hakkımızda, vizyon ve misyon', 'Kaydettiğiniz metinler “Hakkımızda” sayfasında ve ana sayfada anında görünür.', '<a class="btn btn-ghost btn-sm" href="/hakkimizda" target="_blank" rel="noopener">' + ic('eye') + ' Sayfayı görüntüle</a>') +
      '<form id="cf" class="card a-form" novalidate>' +
      '<div class="field"><label for="cf-intro">Hakkımızda metni</label><textarea id="cf-intro" name="intro" rows="5" required>' + esc(a.intro) + '</textarea></div>' +
      '<div class="grid-2f"><div class="field"><label for="cf-vision">Vizyonumuz</label><textarea id="cf-vision" name="vision" rows="5" required>' + esc(a.vision) + '</textarea></div>' +
      '<div class="field"><label for="cf-mission">Misyonumuz</label><textarea id="cf-mission" name="mission" rows="5" required>' + esc(a.mission) + '</textarea></div></div>' +
      '<div class="field"><label for="cf-values">Değerlerimiz <small class="muted">(her satıra bir değer; “Başlık: açıklama” biçiminde)</small></label><textarea id="cf-values" name="values" rows="5">' + esc((a.values || []).join('\n')) + '</textarea></div>' +
      '<div class="wz-actions"><button type="button" class="btn-text" data-def>' + ic('reset') + ' Varsayılan içeriğe dön</button><button class="btn btn-primary" type="submit">Kaydet ve yayınla</button></div></form>';
    $('#cf', v).addEventListener('submit', function (e) {
      e.preventDefault();
      var f = this, d = DB.load();
      d.content.about = Object.assign({}, d.content.about, { intro: f.intro.value.trim(), vision: f.vision.value.trim(), mission: f.mission.value.trim(), values: f.values.value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean) });
      save(d, 'İçerik yayınlandı.');
    });
    $('[data-def]', v).addEventListener('click', function () { if (confirm('Hakkımızda, şirketler ve diğer içerikler varsayılana dönsün mü?')) { DB.reset('content'); content(v); toast('Varsayılan içerik yüklendi.'); } });
  }

  // ---------- Anlaşmalı şirketler ----------
  function logoCell(logo, name) { return '<div class="a-logo">' + (logo ? '<img src="' + esc(logo) + '" alt="">' : '<span>' + esc(String(name || '?').slice(0, 2)) + '</span>') + '</div>'; }
  function partners(v) {
    var list = DB.load().content.partners;
    v.innerHTML = head('Anlaşmalı şirketler', 'Bu şirketler “Sigorta Şirketlerimiz” ve “Hakkımızda” sayfalarında öne çıkarılır; online teklifler bu şirketlerden alınır.', '<a class="btn btn-ghost btn-sm" href="/sigorta-sirketleri" target="_blank" rel="noopener">' + ic('eye') + ' Sayfayı görüntüle</a>') +
      '<div class="a-cards">' + list.map(function (p, i) {
        return '<form class="card a-partner" data-i="' + i + '">' + logoCell(p.logo, p.name) +
          '<div class="a-partner-f"><div class="grid-2f"><div class="field"><label>Şirket adı</label><input name="name" value="' + esc(p.name) + '" required></div><div class="field"><label>Branşlar <small class="muted">(virgülle)</small></label><input name="branches" value="' + esc(p.branches) + '"></div></div>' +
          '<div class="field"><label>Kısa açıklama</label><input name="desc" value="' + esc(p.desc) + '"></div>' +
          '<div class="a-row-actions"><label class="btn btn-ghost btn-sm a-upload">' + ic('upload') + ' Logo yükle<input type="file" accept="image/*" data-logo hidden></label>' + (p.logo ? '<button type="button" class="btn-text" data-nologo>Logoyu kaldır</button>' : '') +
          '<span class="a-spacer"></span><button type="button" class="a-icon-btn" data-mv="-1" aria-label="Yukarı taşı" ' + (i === 0 ? 'disabled' : '') + '>' + ic('up') + '</button><button type="button" class="a-icon-btn" data-mv="1" aria-label="Aşağı taşı" ' + (i === list.length - 1 ? 'disabled' : '') + '>' + ic('down') + '</button><button type="button" class="a-icon-btn danger" data-del aria-label="Sil">' + ic('x') + '</button></div></div></form>';
      }).join('') + '</div>' +
      '<div class="wz-actions"><button class="btn btn-ghost" data-add>' + ic('plus') + ' Şirket ekle</button><button class="btn btn-primary" data-save>Kaydet ve yayınla</button></div>';
    var collect = function () { return $$('.a-partner', v).map(function (f, i) { return { name: f.name.value.trim(), branches: f.branches.value.trim(), desc: f.desc.value.trim(), logo: list[i].logo || '' }; }); };
    var commit = function (next, msg) { var d = DB.load(); d.content.partners = next; if (save(d, msg)) partners(v); };
    $$('.a-partner', v).forEach(function (f, i) {
      $('[data-logo]', f).addEventListener('change', function () { var file = this.files[0]; if (!file) return; fileToData(file, 400).then(function (data) { var n = collect(); n[i].logo = data; commit(n, 'Logo yüklendi.'); }, function () { toast('Logo en fazla 400 KB olmalı.'); }); });
      var nl = $('[data-nologo]', f); if (nl) nl.addEventListener('click', function () { var n = collect(); n[i].logo = ''; commit(n, 'Logo kaldırıldı.'); });
      $$('[data-mv]', f).forEach(function (b) { b.addEventListener('click', function () { var n = collect(), j = i + Number(b.dataset.mv); var t = n[i]; n[i] = n[j]; n[j] = t; commit(n); }); });
      $('[data-del]', f).addEventListener('click', function () { if (!confirm(list[i].name + ' silinsin mi?')) return; var n = collect(); n.splice(i, 1); commit(n, 'Şirket kaldırıldı.'); });
    });
    $('[data-add]', v).addEventListener('click', function () { var n = collect(); n.push({ name: 'Yeni Sigorta Şirketi', branches: '', desc: '', logo: '' }); commit(n); });
    $('[data-save]', v).addEventListener('click', function () { var n = collect(); if (n.some(function (p) { return !p.name; })) { toast('Şirket adı boş olamaz.'); return; } commit(n, 'Anlaşmalı şirketler yayınlandı.'); });
  }

  // ---------- Çalıştığımız şirketler ----------
  function companies(v) {
    var list = DB.load().content.companies;
    var GROUPS = [['hayat-disi', 'Hayat dışı sigorta şirketleri'], ['hayat', 'Hayat ve emeklilik şirketleri']];
    v.innerHTML = head('Çalıştığımız sigorta şirketleri', 'Sitede logo duvarı olarak gösterilir. Logo yüklenmeyen şirketler için şirket adı kullanılır.', '<a class="btn btn-ghost btn-sm" href="/sigorta-sirketleri" target="_blank" rel="noopener">' + ic('eye') + ' Sayfayı görüntüle</a>') +
      GROUPS.map(function (g) {
        var items = list.map(function (c, i) { return { c: c, i: i }; }).filter(function (x) { return (x.c.group === 'hayat' ? 'hayat' : 'hayat-disi') === g[0]; });
        return '<section class="card a-co-group"><h2>' + g[1] + ' <small class="muted">(' + items.length + ')</small></h2><ul class="a-co-list">' + items.map(function (x) {
          return '<li>' + logoCell(x.c.logo, x.c.name) + '<span>' + esc(x.c.name) + '</span><label class="a-icon-btn a-upload" title="Logo yükle">' + ic('upload') + '<input type="file" accept="image/*" data-clogo="' + x.i + '" hidden></label><button class="a-icon-btn danger" data-cdel="' + x.i + '" aria-label="' + esc(x.c.name) + ' sil">' + ic('x') + '</button></li>';
        }).join('') + '</ul>' +
          '<form class="a-co-add" data-group="' + g[0] + '"><input class="a-input" name="name" placeholder="Şirket adı" required aria-label="Yeni şirket adı"><button class="btn btn-ghost btn-sm" type="submit">' + ic('plus') + ' Ekle</button></form></section>';
      }).join('');
    var commit = function (next, msg) { var d = DB.load(); d.content.companies = next; if (save(d, msg)) companies(v); };
    $$('[data-cdel]', v).forEach(function (b) { b.addEventListener('click', function () { var n = list.slice(); var name = n[Number(b.dataset.cdel)].name; n.splice(Number(b.dataset.cdel), 1); commit(n, name + ' kaldırıldı.'); }); });
    $$('[data-clogo]', v).forEach(function (inp) { inp.addEventListener('change', function () { var file = inp.files[0]; if (!file) return; fileToData(file, 300).then(function (data) { var n = list.slice(); n[Number(inp.dataset.clogo)] = Object.assign({}, n[Number(inp.dataset.clogo)], { logo: data }); commit(n, 'Logo yüklendi.'); }, function () { toast('Logo en fazla 300 KB olmalı.'); }); }); });
    $$('.a-co-add', v).forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); var name = f.name.value.trim(); if (!name) return; var n = list.slice(); n.push({ name: name, group: f.dataset.group, logo: '' }); commit(n, name + ' eklendi.'); }); });
  }

  // ---------- Kullanıcılar ----------
  function users(v) {
    var people = [['Fayik V.', 'yonetici@aribassigorta.demo', 'yonetici'], ['Ayşe T.', 'satis1@aribassigorta.demo', 'satis'], ['Can B.', 'satis2@aribassigorta.demo', 'satis'], ['Deniz K.', 'hasar@aribassigorta.demo', 'hasar'], ['Ece M.', 'icerik@aribassigorta.demo', 'editor']];
    var labels = {}; SECTIONS.forEach(function (s) { labels[s.id] = s.label; });
    v.innerHTML = head('Kullanıcılar ve roller', 'Rol bazlı yetkilendirme: her personel yalnızca görev alanındaki menüleri görür.', '<button class="btn btn-primary btn-sm" data-newu>' + ic('plus') + ' Kullanıcı ekle</button>') +
      '<section class="card">' + table([['Ad', function (r) { return '<strong>' + esc(r[0]) + '</strong>'; }], ['E-posta', function (r) { return esc(r[1]); }], ['Rol', function (r) { return '<span class="status status-info">' + ROLES[r[2]].label + '</span>'; }], ['Son giriş', function (r, i) { return i === 0 ? 'Şimdi' : dt(DB.day(-i)); }]], people) + '</section>' +
      '<section class="card"><h2>Yetki matrisi</h2><div class="table-wrap"><table class="a-table a-matrix"><thead><tr><th>Menü</th>' + Object.keys(ROLES).map(function (k) { return '<th>' + ROLES[k].label + '</th>'; }).join('') + '</tr></thead><tbody>' +
      SECTIONS.map(function (s) { return '<tr><td>' + s.label + '</td>' + Object.keys(ROLES).map(function (k) { return '<td>' + (ROLES[k].sections.indexOf(s.id) > -1 ? ic('check') : '<span class="muted">—</span>') + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></section>';
    $('[data-newu]', v).addEventListener('click', function () { toast('Demo: kullanıcı ekleme gerçek sistemde e-posta davetiyle yapılır.'); });
  }

  if (session && ROLES[session.role]) shell(); else login();
})();
