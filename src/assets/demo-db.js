/* ==========================================================
   Demo veri katmanı (veritabanı yerine tarayıcı hafızası)
   - Sitedeki formlar buraya kayıt düşer, yönetim paneli buradan okur.
   - Yönetim panelinde düzenlenen kurumsal içerik (hakkımızda, vizyon,
     misyon, şirketler) buradan siteye yansır.
   Gerçek sistemde bu katmanın yerini sunucu tarafı veritabanı alır.
   ========================================================== */
(function (root) {
  'use strict';
  var KEY = 'aribasDemoDB.v1';
  var SITE = root.SITE || {};
  var CMS = SITE.cms || { about: {}, partners: [], companies: [] };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function day(n) { var d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); }
  function stamp(n, h) { var d = new Date(); d.setDate(d.getDate() + n); d.setHours(h || 10, (n * 7 + 13) % 60, 0, 0); return d.toISOString(); }
  function maskPhone(p) { p = String(p || ''); return p.length >= 10 ? '0' + p.slice(0, 3) + ' *** ** ' + p.slice(-2) : p; }
  function id(prefix) { return prefix + '-' + Date.now().toString(36).toUpperCase().slice(-6) + Math.floor(Math.random() * 90 + 10); }

  // ---------- Örnek (dummy) kayıtlar ----------
  function seed() {
    return {
      version: 1,
      content: clone({ about: CMS.about, partners: CMS.partners, companies: CMS.companies }),
      quotes: [
        { id: 'LD-K8A21Q14', at: stamp(0, 9), name: 'Ayşe Kaya', phone: '5321234567', email: 'ayse.kaya@example.com', product: 'kasko', status: 'Teklif iletildi', source: 'Online teklif', quoteId: 'TK-2026-551200', validUntil: day(15), minPrice: 22850, notes: [] },
        { id: 'LD-K8A3ZZ61', at: stamp(0, 11), name: 'Mehmet Demir', phone: '5359876543', email: 'm.demir@example.com', product: 'trafik', status: 'Fiyat bekliyor', source: 'Online teklif', notes: ['Müşteri diğer şirketlerden de fiyat istedi.'] },
        { id: 'KT-K89Y0T22', at: stamp(-1, 15), name: 'Selin Arslan', phone: '5421112233', email: 'selin@ornekfirma.com', product: 'kurumsal', detail: 'Arslan Lojistik · Nakliyat Sigortası · 10–49 çalışan', status: 'Fiyat bekliyor', source: 'Kurumsal form', notes: [] },
        { id: 'LD-K87PQ019', at: stamp(-2, 13), name: 'Can Yıldız', phone: '5054443322', email: 'can.yildiz@example.com', product: 'dask', status: 'Poliçeleşti', source: 'Online teklif', quoteId: 'TK-2026-338410', selected: { company: 'Quick Sigorta', package: 'Zorunlu Deprem Sigortası', price: 1520 }, policyNo: 'PL-K87PR3A55', notes: [] },
        { id: 'DN-K86WE775', at: stamp(-3, 10), name: 'Zeynep Çelik', phone: '5367778899', email: 'zeynep.c@example.com', product: 'saglik', status: 'Danışman araması', source: 'Online teklif', quoteId: 'TK-2026-702990', selected: { company: 'HDI Sigorta', package: 'Yatarak + Ayakta', price: 8120 }, notes: [] },
        { id: 'LD-K85MN438', at: stamp(-5, 16), name: 'Burak Şahin', phone: '5432223344', email: 'burak.s@example.com', product: 'seyahat', status: 'İptal / İade', source: 'Online teklif', quoteId: 'TK-2026-114580', selected: { company: 'Quick Sigorta', package: 'Standart', price: 740 }, policyNo: 'PL-K85MP9X12', notes: ['Seyahat iptali nedeniyle iade yapıldı.'] }
      ],
      policies: [
        { no: 'PL-2025-48213', product: 'trafik', company: 'HDI Sigorta', package: 'Standart', object: '68 ABC 123 · Hususi otomobil', customer: 'Demo Müşteri', start: day(-353), end: day(12), price: 9850, doc: null },
        { no: 'PL-2026-10577', product: 'kasko', company: 'Quick Sigorta', package: 'Genişletilmiş Kasko', object: '68 ABC 123 · Genişletilmiş kasko', customer: 'Demo Müşteri', start: day(-151), end: day(214), price: 23900, doc: null },
        { no: 'PL-2026-22940', product: 'dask', company: 'Quick Sigorta', package: 'DASK', object: 'Merkez / Aksaray · 110 m²', customer: 'Demo Müşteri', start: day(-64), end: day(301), price: 1480, doc: null }
      ],
      claims: [
        { id: 'HS-K7Q2M41', at: stamp(-3, 18), name: 'Demo Müşteri', phone: '5321112233', product: 'kasko', policy: '68 ABC 123', date: day(-3), description: 'Park halindeyken arkadan çarpıldı.', files: ['tutanak.pdf', 'arka-tampon.jpg'], status: 'Eksper atandı' },
        { id: 'HS-K7N8B20', at: stamp(-6, 9), name: 'Elif Koç', phone: '5398887766', product: 'konut', policy: 'PL-2026-30211', date: day(-7), description: 'Banyo tesisatından su sızıntısı.', files: ['tavan.jpg'], status: 'İnceleniyor' },
        { id: 'HS-K7J1C93', at: stamp(-14, 14), name: 'Okan Er', phone: '5301239876', product: 'trafik', policy: '06 KLM 456', date: day(-15), description: 'Kavşakta karşı aracın kusuruyla çarpışma.', files: ['tutanak.pdf'], status: 'Ödeme yapıldı' }
      ],
      callbacks: [
        { id: 'GA-K8B11X02', at: stamp(0, 10), name: 'Hakan Aydın', phone: '5446665544', product: 'kasko', time: 'Hemen', status: 'Bekliyor' },
        { id: 'GA-K8A9P774', at: stamp(0, 8), name: 'Derya Öz', phone: '5312223311', product: 'saglik', time: '12:00 – 15:00', status: 'Bekliyor' },
        { id: 'GA-K89LR520', at: stamp(-1, 17), name: 'Murat Kurt', phone: '5057778800', product: 'kurumsal', time: '15:00 – 18:00', status: 'Arandı' }
      ],
      renewals: [
        { id: 'YH-K88TT301', at: stamp(-2, 12), name: 'Gizem Uçar', phone: '5321010101', product: 'trafik', endDate: day(16), status: 'Planlandı' },
        { id: 'YH-K86AA117', at: stamp(-9, 12), name: 'Serkan Polat', phone: '5332020202', product: 'kasko', endDate: day(4), status: 'Planlandı' },
        { id: 'YH-K80QW908', at: stamp(-30, 12), name: 'Tuba Ateş', phone: '5343030303', product: 'konut', endDate: day(29), status: 'Planlandı' }
      ],
      consents: [
        { at: stamp(0, 9), form: 'Online teklif', who: 'Ayşe Kaya · 0532 *** ** 67', kvkk: true, marketing: true, version: 'KVKK-1.0 / İYS-1.0', page: '/teklif-al' },
        { at: stamp(0, 10), form: 'Sizi arayalım', who: 'Hakan Aydın · 0544 *** ** 44', kvkk: true, marketing: false, version: 'KVKK-1.0', page: '/kasko' },
        { at: stamp(-1, 15), form: 'Kurumsal talep', who: 'Selin Arslan · 0542 *** ** 33', kvkk: true, marketing: true, version: 'KVKK-1.0 / İYS-1.0', page: '/kurumsal' }
      ],
      stats: { whatsapp: { teklif: 14, hasar: 6, police: 4, odeme: 2, kurumsal: 3, diger: 1 } }
    };
  }

  // ---------- Depolama ----------
  var cache = null;
  function load() {
    if (cache) return cache;
    try { var raw = localStorage.getItem(KEY); if (raw) { cache = JSON.parse(raw); return cache; } } catch (e) { }
    cache = seed();
    return cache;
  }
  function save(db) {
    cache = db || cache;
    try { localStorage.setItem(KEY, JSON.stringify(cache)); return true; }
    catch (e) { return false; } // ör. çok büyük logo dosyası
  }
  function reset(part) {
    var fresh = seed();
    if (part === 'content') { var db = load(); db.content = fresh.content; save(db); }
    else { cache = fresh; save(cache); }
  }
  function hasCustomContent() { try { var raw = localStorage.getItem(KEY); return !!raw; } catch (e) { return false; } }

  // ---------- Sitedeki işlemleri kaydet ----------
  var LABEL = { callback: 'Sizi arayalım', renewal: 'Yenileme hatırlatma', corporate: 'Kurumsal talep', claim: 'Hasar ihbarı', 'quote-partial': 'Online teklif', 'quote-email': 'Teklif e-postası', advisor: 'Sağlık danışmanı', 'manual-quote': 'Ek şirket fiyat talebi', newsletter: 'Bülten', whatsapp: 'WhatsApp' };
  function findQuote(db, leadId) { return db.quotes.filter(function (q) { return q.id === leadId; })[0]; }

  function record(api, body, res) {
    if (!res || res.ok === false) return;
    var db = load();
    var now = new Date().toISOString();
    if (body.consent && (body.consent.kvkk || body.consent.marketing) && api === 'lead' && body.type !== 'quote-email') {
      db.consents.unshift({ at: now, form: LABEL[body.type] || body.type, who: (body.name || body.email || '—') + (body.phone ? ' · ' + maskPhone(body.phone) : ''), kvkk: !!body.consent.kvkk, marketing: !!body.consent.marketing, version: body.consent.marketing ? 'KVKK-1.0 / İYS-1.0' : 'KVKK-1.0', page: body.page || '' });
    }
    if (api === 'lead') {
      var d = body.details || {};
      switch (body.type) {
        case 'callback': db.callbacks.unshift({ id: res.id, at: now, name: body.name, phone: body.phone, product: body.product, time: body.details, status: 'Bekliyor' }); break;
        case 'renewal': db.renewals.unshift({ id: res.id, at: now, name: body.name, phone: body.phone, product: body.product, endDate: body.details, status: 'Planlandı' }); break;
        case 'claim': db.claims.unshift({ id: res.id, at: now, name: body.name, phone: body.phone, product: body.product, policy: d.policy, date: d.date, description: d.description, files: d.fileNames || [], status: 'İhbar alındı' }); break;
        case 'corporate': db.quotes.unshift({ id: res.id, at: now, name: body.name, phone: body.phone, email: body.email, product: 'kurumsal', detail: [d.company, d.product, d.employees && d.employees + ' çalışan'].filter(Boolean).join(' · '), status: 'Fiyat bekliyor', source: 'Kurumsal form', notes: [] }); break;
        case 'quote-partial': db.quotes.unshift({ id: res.id, at: now, name: body.name, phone: body.phone, email: body.email, product: body.product, status: 'Yeni', source: 'Online teklif', notes: [] }); break;
        case 'quote-email': var qe = findQuote(db, d.leadId); if (qe) qe.notes.push('Teklif e-postayla iletildi (' + new Date().toLocaleString('tr-TR') + ').'); break;
        case 'manual-quote': var qm = findQuote(db, d.leadId); if (qm) { qm.status = 'Fiyat bekliyor'; qm.notes.push('Müşteri diğer şirketlerden de fiyat istedi.'); } break;
        case 'advisor': var qa = findQuote(db, d.leadId); if (qa) { qa.status = 'Danışman araması'; qa.selected = d.selected; qa.notes.push('Uygun zaman: ' + d.time); } break;
        case 'whatsapp': db.stats.whatsapp[body.topic] = (db.stats.whatsapp[body.topic] || 0) + 1; break;
      }
    }
    if (api === 'quote' && body.leadId) {
      var q = findQuote(db, body.leadId);
      if (q) { q.quoteId = res.quoteId; q.validUntil = res.validUntil; q.minPrice = Math.min.apply(null, res.packages.map(function (p) { return p.price; })); q.offerCount = res.packages.length; q.status = 'Teklif iletildi'; }
    }
    if (api === 'policy') {
      var qp = findQuote(db, body.leadId);
      if (qp) { qp.status = 'Poliçeleşti'; qp.policyNo = res.policyNo; qp.selected = { company: body.company, package: body.packageName, price: body.price }; }
      db.policies.unshift({ no: res.policyNo, product: body.product, company: body.company, package: body.packageName, object: body.object || '—', customer: body.customer || '—', start: res.startDate, end: res.endDate, price: body.price, doc: null, leadId: body.leadId });
    }
    save(db);
  }

  // ---------- CSV (Excel uyumlu) ----------
  function csv(filename, columns, rows) {
    var cell = function (v) { v = v == null ? '' : String(v); return /[";\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var lines = [columns.map(function (c) { return cell(c[0]); }).join(';')].concat(rows.map(function (r) { return columns.map(function (c) { return cell(typeof c[1] === 'function' ? c[1](r) : r[c[1]]); }).join(';'); }));
    var blob = new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }

  // ---------- Kurumsal içeriğin siteye uygulanması ----------
  function initials(name) { return String(name).replace(/ (Sigorta|Hayat ve Emeklilik|Hayat Emeklilik|Emeklilik|A\.Ş\.)/g, '').trim(); }
  function logoTile(c) {
    return '<div class="co-tile" title="' + esc(c.name) + '">' + (c.logo ? '<img src="' + esc(c.logo) + '" alt="' + esc(c.name) + '" loading="lazy">' : '<span class="co-word">' + esc(initials(c.name)) + '</span>') + '<span class="co-name">' + esc(c.name) + '</span></div>';
  }
  function partnerCard(p) {
    return '<article class="card partner-card"><div class="partner-logo">' + (p.logo ? '<img src="' + esc(p.logo) + '" alt="' + esc(p.name) + '">' : '<span class="co-word">' + esc(initials(p.name)) + '</span>') + '</div>' +
      '<div><span class="tag">Online teklif</span><h3>' + esc(p.name) + '</h3><p>' + esc(p.desc) + '</p>' +
      (p.branches ? '<div class="chips chips-sm">' + String(p.branches).split(',').map(function (b) { return b.trim() ? '<span class="chip">' + esc(b.trim()) + '</span>' : ''; }).join('') + '</div>' : '') + '</div></article>';
  }
  var render = {
    partners: function (list) { return list.map(partnerCard).join(''); },
    partnersStrip: function (list) { return list.map(function (p) { return '<li>' + (p.logo ? '<img src="' + esc(p.logo) + '" alt="' + esc(p.name) + '">' : '<span class="co-word">' + esc(initials(p.name)) + '</span>') + '<small>' + esc(p.name) + '</small></li>'; }).join(''); },
    companies: function (list) { return list.map(logoTile).join(''); }
  };

  function applyContent() {
    if (!hasCustomContent()) return; // varsayılan içerik zaten sunucudan HTML olarak geliyor
    var c = load().content; if (!c) return;
    var set = function (sel, html) { Array.prototype.forEach.call(document.querySelectorAll(sel), function (el) { el.innerHTML = html; }); };
    var a = c.about || {};
    set('[data-cms="intro"]', esc(a.intro));
    set('[data-cms="vision"]', esc(a.vision));
    set('[data-cms="mission"]', esc(a.mission));
    set('[data-cms="values"]', (a.values || []).map(function (v) { var i = v.indexOf(':'); return '<li>' + (i > 0 ? '<strong>' + esc(v.slice(0, i + 1)) + '</strong>' + esc(v.slice(i + 1)) : esc(v)) + '</li>'; }).join(''));
    set('[data-cms="partners"]', render.partners(c.partners || []));
    set('[data-cms="partners-strip"]', render.partnersStrip(c.partners || []));
    set('[data-cms="companies-hayat-disi"]', render.companies((c.companies || []).filter(function (x) { return x.group !== 'hayat'; })));
    set('[data-cms="companies-hayat"]', render.companies((c.companies || []).filter(function (x) { return x.group === 'hayat'; })));
    document.querySelectorAll('[data-life-section]').forEach(function (el) { el.hidden = !(c.companies || []).some(function (x) { return x.group === 'hayat'; }); });
    set('[data-cms="company-count"]', String((c.companies || []).length));
  }

  root.DemoDB = { load: load, save: save, reset: reset, record: record, csv: csv, render: render, applyContent: applyContent, esc: esc, maskPhone: maskPhone, id: id, day: day };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', applyContent); else applyContent();
})(window);
