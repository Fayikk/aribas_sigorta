/*
 * Demo fiyatlama mantığı.
 * Hem sunucu tarafındaki /api/quote fonksiyonu hem de API'ye ulaşılamadığında
 * tarayıcıdaki yedek senaryo tarafından kullanılır. Gerçek sistemde bu hesap
 * çekirdek sigorta sisteminden (fiyatlama servisi) gelir.
 */
(function (root) {
  var BASE = { trafik: 9800, kasko: 24500, dask: 1450, konut: 2900, saglik: 7800, seyahat: 690 };

  var PACKAGES = {
    trafik: [
      { id: 'temel', name: 'Temel', mult: 1, installments: 6, features: ['Yasal zorunlu teminatlar', 'Ferdi kaza (sürücü)', 'Hasar destek hattı'] },
      { id: 'standart', name: 'Standart', mult: 1.12, installments: 9, recommended: true, features: ['Yasal zorunlu teminatlar', 'İhtiyari mali mesuliyet (İMM)', 'Yol yardım ve çekici', 'Hasar destek hattı'] },
      { id: 'genis', name: 'Geniş', mult: 1.27, installments: 9, features: ['Yasal zorunlu teminatlar', 'Yüksek limitli İMM', 'Yol yardım ve çekici', 'Hukuksal koruma', 'İkame araç (7 gün)'] }
    ],
    kasko: [
      { id: 'dar', name: 'Dar Kasko', mult: 0.72, installments: 6, features: ['Çarpma ve çarpışma', 'Yangın', 'Hırsızlık'] },
      { id: 'genisletilmis', name: 'Genişletilmiş Kasko', mult: 1, installments: 9, recommended: true, features: ['Çarpma, yangın, hırsızlık', 'Deprem ve sel', 'Cam kırılması (muafiyetsiz)', 'Anlaşmalı servis ağı', 'Yol yardım'] },
      { id: 'tam', name: 'Tam Kasko', mult: 1.34, installments: 12, features: ['Genişletilmiş kasko teminatları', 'Mini onarım hizmeti', 'İkame araç (15 gün)', 'Kişisel eşya', 'Yüksek limitli İMM'] }
    ],
    dask: [
      { id: 'dask', name: 'Zorunlu Deprem Sigortası', mult: 1, installments: 1, recommended: true, features: ['Deprem ve deprem kaynaklı yangın, infilak, tsunami, yer kayması', 'Bina için yasal limitler dahilinde teminat', 'Tapu ve abonelik işlemlerinde geçerli'] },
      { id: 'dask-konut', name: 'DASK + Konut Paketi', mult: 2.6, installments: 6, features: ['Zorunlu deprem sigortası', 'Ev eşyası teminatı', 'Su baskını, hırsızlık, cam kırılması', 'Acil çilingir, tesisatçı, elektrikçi'] }
    ],
    konut: [
      { id: 'temel', name: 'Temel', mult: 0.8, installments: 6, features: ['Yangın, yıldırım, infilak', 'Dahili su', 'Fırtına ve dolu'] },
      { id: 'standart', name: 'Standart', mult: 1, installments: 9, recommended: true, features: ['Temel teminatlar', 'Hırsızlık', 'Cam kırılması', 'Konut asistans hizmetleri'] },
      { id: 'genis', name: 'Geniş', mult: 1.35, installments: 9, features: ['Standart teminatlar', 'Deprem (eşya)', 'Elektronik cihaz', 'Kira kaybı', 'Mali sorumluluk'] }
    ],
    saglik: [
      { id: 'yatarak', name: 'Yatarak Tedavi', mult: 0.7, installments: 9, features: ['Yatarak tedavi ve ameliyat', 'Anlaşmalı özel hastaneler', 'SGK fark ücreti dahil'] },
      { id: 'tamamlayici', name: 'Yatarak + Ayakta', mult: 1, installments: 12, recommended: true, features: ['Yatarak tedavi ve ameliyat', 'Yılda 10 ayakta tedavi', 'Tahlil ve görüntüleme', 'SGK fark ücreti dahil'] },
      { id: 'kapsamli', name: 'Kapsamlı', mult: 1.45, installments: 12, features: ['Yatarak ve ayakta tedavi (limitsiz sayı)', 'Doğum teminatı', 'Check-up', 'Yurt dışı acil tedavi'] }
    ],
    seyahat: [
      { id: 'standart', name: 'Standart', mult: 1, installments: 1, recommended: true, features: ['Acil tıbbi tedavi', 'Tıbbi nakil', 'Vize başvurusuna uygun poliçe'] },
      { id: 'genis', name: 'Geniş', mult: 1.4, installments: 1, features: ['Standart teminatlar', 'Bagaj kaybı ve gecikmesi', 'Seyahat iptali'] },
      { id: 'premium', name: 'Premium', mult: 1.9, installments: 1, features: ['Geniş teminatlar', 'Yüksek tedavi limiti', 'Kişisel sorumluluk', 'Kayak ve kış sporları'] }
    ]
  };

  // Girdilerden deterministik bir risk katsayısı üretir (demo amaçlı).
  function factor(inputs) {
    var s = JSON.stringify(inputs || {});
    var h = 0;
    for (var i = 0; i < s.length; i++) { h = (h * 31 + s.charCodeAt(i)) >>> 0; }
    return 0.86 + (h % 40) / 100; // 0.86 – 1.25
  }

  function days(inputs) {
    if (!inputs || !inputs.gidis || !inputs.donus) return 7;
    var d = (new Date(inputs.donus) - new Date(inputs.gidis)) / 86400000;
    return d > 0 && d < 366 ? Math.ceil(d) + 1 : 7;
  }

  function round(n) { return Math.round(n / 5) * 5; }

  // Fiyat entegrasyonu kurgulanan şirketler.
  // Demo: her şirket için girdilere göre küçük bir fiyat farkı üretilir.
  var COMPANIES = [
    { name: 'Quick Sigorta', mult: 0.96, salt: 'q' },
    { name: 'HDI Sigorta', mult: 1.03, salt: 'h' }
  ];

  function quote(product, inputs) {
    if (!BASE[product]) return { ok: false, error: 'Geçersiz ürün' };
    var single = singleQuote(product, inputs);
    var offers = [];
    COMPANIES.forEach(function (c) {
      // DASK primleri tarife gereği tüm şirketlerde aynıdır.
      var m = product === 'dask' ? 1 : c.mult * (0.97 + (factor(Object.assign({ s: c.salt }, inputs)) - 0.86) / 6.5);
      single.packages.forEach(function (p) {
        var price = round(p.price * m);
        offers.push(Object.assign({}, p, {
          id: c.salt + '-' + p.id, packageId: p.id, company: c.name, price: price,
          installmentPrice: p.installments > 1 ? round(price / p.installments) : null
        }));
      });
    });
    offers.sort(function (a, b) { return a.price - b.price; });
    single.packages = offers;
    single.companies = COMPANIES.map(function (c) { return c.name; });
    single.sameTariff = product === 'dask';
    return single;
  }

  function singleQuote(product, inputs) {
    var base = BASE[product] * factor(inputs);
    if (product === 'seyahat') base = base * (0.55 + days(inputs) * 0.065);
    if (product === 'konut' && inputs && inputs.m2) base = base * Math.min(2.2, Math.max(0.7, Number(inputs.m2) / 110));
    if (product === 'dask' && inputs && inputs.m2) base = base * Math.min(2.4, Math.max(0.6, Number(inputs.m2) / 100));
    var now = new Date();
    var valid = new Date(now.getTime() + 15 * 86400000);
    return {
      ok: true,
      quoteId: 'TK-' + now.getFullYear() + '-' + String(Math.floor(100000 + (factor(inputs) * 1e6) % 900000)),
      product: product,
      currency: 'TRY',
      validUntil: valid.toISOString().slice(0, 10),
      packages: PACKAGES[product].map(function (p) {
        var price = round(base * p.mult);
        return {
          id: p.id, name: p.name, recommended: !!p.recommended, features: p.features,
          price: price, installments: p.installments,
          installmentPrice: p.installments > 1 ? round(price / p.installments) : null
        };
      })
    };
  }

  var api = { quote: quote, PACKAGES: PACKAGES, COMPANIES: COMPANIES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Pricing = api;
})(this);
