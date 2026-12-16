/*
 * Statik site üretici.
 * src/ altındaki içerik ve şablonlardan public/ klasörüne HTML, sitemap.xml ve robots.txt üretir.
 * Kullanım: node scripts/build.js
 */
const fs = require('fs');
const path = require('path');
const C = require('../src/content');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public');
const SITE_URL = (process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL : 'https://aribas-sigorta.vercel.app')).replace(/\/$/, '');
const B = C.brand;
const VERSION = Date.now().toString(36);

// ---------- yardımcılar ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const icon = (name, cls = 'ic') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${C.icons[name] || ''}</svg>`;
const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj)}</script>`;
const write = (rel, html) => {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  pages.push(rel);
};
const pages = [];
const sitemap = [];

function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const f of fs.readdirSync(src)) {
    const s = path.join(src, f), d = path.join(dst, f);
    if (fs.statSync(s).isDirectory()) copyDir(s, d); else fs.copyFileSync(s, d);
  }
}

// Ürün adı hazır yazılmış WhatsApp teklif mesajı
const waQuote = (p) => `https://wa.me/${B.whatsapp}?text=${encodeURIComponent(`Merhaba, ${p.name} için teklif almak istiyorum.`)}`;

// ---------- ortak parçalar ----------
function header(active) {
  const productLinks = C.products.map(p => `<li><a href="/${p.slug}">${icon(p.icon)}<span><strong>${p.name}</strong><small>${p.menuNote}</small></span></a></li>`).join('');
  return `
<a class="skip" href="#main">İçeriğe geç</a>
<div class="topbar">
  <div class="container topbar-in">
    <span>${icon('phone', 'ic ic-sm')} Hasar ve Destek Hattı: <a href="tel:${B.phoneHref}"><strong>${B.phone}</strong></a></span>
    <nav aria-label="Yardımcı menü"><a href="/hasar">Hasar İhbarı</a><a href="/kurumsal">Kurumsal Çözümler</a><a href="/iletisim">İletişim</a></nav>
  </div>
</div>
<header class="site-header">
  <div class="container header-in">
    <a class="logo" href="/" aria-label="${B.name} ana sayfa">
      <img src="/assets/img/logo-dark.png" alt="${B.legalName}" width="158" height="58">
    </a>
    <button class="nav-toggle" aria-expanded="false" aria-controls="main-nav">${icon('menu')}<span class="sr">Menü</span></button>
    <nav id="main-nav" class="main-nav" aria-label="Ana menü">
      <ul>
        <li class="has-menu ${active === 'urun' ? 'is-active' : ''}">
          <button class="menu-btn" aria-expanded="false">Bireysel Sigortalar ${icon('chevron', 'ic ic-sm')}</button>
          <ul class="mega">${productLinks}</ul>
        </li>
        <li class="has-menu ${active === 'hakkimizda' ? 'is-active' : ''}">
          <button class="menu-btn" aria-expanded="false">Hakkımızda ${icon('chevron', 'ic ic-sm')}</button>
          <ul class="mega mega-sm">
            <li><a href="/hakkimizda">${icon('building')}<span><strong>Biz kimiz</strong><small>Hikâyemiz ve değerlerimiz</small></span></a></li>
            <li><a href="/hakkimizda#vizyon-misyon">${icon('star')}<span><strong>Vizyon ve misyon</strong><small>Hedefimiz ve yaklaşımımız</small></span></a></li>
            <li><a href="/sigorta-sirketleri">${icon('shield')}<span><strong>Sigorta şirketlerimiz</strong><small>Birlikte çalıştığımız şirketler</small></span></a></li>
          </ul>
        </li>
        <li class="${active === 'kurumsal' ? 'is-active' : ''}"><a href="/kurumsal">Kurumsal</a></li>
        <li class="${active === 'hasar' ? 'is-active' : ''}"><a href="/hasar">Hasar</a></li>
        <li class="${active === 'blog' ? 'is-active' : ''}"><a href="/blog">Bilgi Merkezi</a></li>
      </ul>
      <div class="nav-cta">
        <a class="btn btn-ghost" href="/musteri-paneli">${icon('user', 'ic ic-sm')} Müşteri Girişi</a>
        <a class="btn btn-primary" href="/teklif-al" data-track="cta_header_quote">Teklif Al</a>
      </div>
    </nav>
  </div>
</header>`;
}

function footer() {
  const prod = C.products.map(p => `<li><a href="/${p.slug}">${p.name}</a></li>`).join('');
  return `
<footer class="site-footer">
  <div class="container footer-grid">
    <div>
      <a class="logo logo-light" href="/" aria-label="${B.name} ana sayfa"><img src="/assets/img/logo-light.png" alt="${B.legalName}" width="196" height="72" loading="lazy"></a>
      <p class="muted-light">${B.tagline}</p>
      <p><a class="foot-phone" href="tel:${B.phoneHref}">${icon('phone', 'ic ic-sm')} ${B.phone}</a></p>
      <p><a class="foot-phone" href="#" data-open="whatsapp">${icon('whatsapp', 'ic ic-sm')} WhatsApp: ${B.whatsappDisplay}</a></p>
      <p><a class="foot-phone" href="${B.instagram}" target="_blank" rel="noopener">${icon('instagram', 'ic ic-sm')} ${B.instagramDisplay}</a></p>
      <address class="muted-light" style="font-style:normal">${B.address.street}<br>${B.address.district}/${B.address.city}</address>
    </div>
    <div><h3>Bireysel</h3><ul>${prod}</ul></div>
    <div><h3>Hizmetler</h3><ul>
      <li><a href="/teklif-al">Online Teklif</a></li><li><a href="/hasar">Hasar İhbarı ve Takibi</a></li>
      <li><a href="/musteri-paneli">Müşteri Paneli</a></li><li><a href="/kurumsal">Kurumsal Çözümler</a></li>
      <li><a href="/blog">Bilgi Merkezi</a></li><li><a href="/hakkimizda">Hakkımızda</a></li><li><a href="/sigorta-sirketleri">Sigorta Şirketlerimiz</a></li><li><a href="/iletisim">İletişim</a></li></ul></div>
    <div><h3>Yasal</h3><ul>
      <li><a href="/kvkk">KVKK Aydınlatma Metni</a></li><li><a href="/cerez-politikasi">Çerez Politikası</a></li>
      <li><a href="#" data-open="consent">Çerez Tercihleri</a></li></ul>
      <form class="newsletter" data-lead-form="newsletter" novalidate>
        <label for="nl-email">Bülten</label>
        <div class="row-inline"><input id="nl-email" name="email" type="email" placeholder="E-posta adresiniz" required autocomplete="email"><button class="btn btn-light" type="submit">Abone ol</button></div>
        <small class="muted-light">Kampanya ve hatırlatma e-postaları için. İstediğiniz an ayrılabilirsiniz.</small>
      </form>
    </div>
  </div>
  <div class="container foot-bottom">
    <span>© ${new Date().getFullYear()} ${B.legalName} Bu site bir tasarım ve fonksiyon demosudur; gösterilen fiyat ve bilgiler örnektir.</span>
    <a href="/yonetim" rel="nofollow">Personel girişi</a>
  </div>
</footer>

<div class="float-actions" aria-label="Hızlı iletişim">
  <button class="fab fab-wa" data-open="whatsapp" aria-label="WhatsApp ile yazın">${icon('whatsapp')}<span>WhatsApp</span></button>
  <button class="fab" data-open="callback" aria-label="Sizi arayalım">${icon('phone')}<span>Sizi Arayalım</span></button>
</div>

<div class="drawer" id="drawer-callback" role="dialog" aria-modal="true" aria-labelledby="cb-title" hidden>
  <div class="drawer-panel">
    <button class="drawer-close" data-close aria-label="Kapat">${icon('x')}</button>
    <h2 id="cb-title">Sizi arayalım</h2>
    <p class="muted">Uzmanımız seçtiğiniz saat aralığında sizi arasın, sorularınızı yanıtlasın.</p>
    <form data-lead-form="callback" novalidate>
      <div class="field"><label for="cb-name">Ad Soyad</label><input id="cb-name" name="name" required autocomplete="name"></div>
      <div class="field"><label for="cb-phone">Cep telefonu</label><input id="cb-phone" name="phone" type="tel" inputmode="tel" placeholder="05xx xxx xx xx" required data-validate="phone" autocomplete="tel"></div>
      <div class="field"><label for="cb-product">İlgilendiğiniz ürün</label><select id="cb-product" name="product">${C.products.map(p => `<option value="${p.key}">${p.name}</option>`).join('')}<option value="kurumsal">Kurumsal ürünler</option><option value="diger">Diğer</option></select></div>
      <div class="field"><label for="cb-time">Uygun zaman</label><select id="cb-time" name="details"><option>Hemen</option><option>09:00 – 12:00</option><option>12:00 – 15:00</option><option>15:00 – 18:00</option><option>18:00 – 21:00</option></select></div>
      ${consentFields('cb')}
      <button class="btn btn-primary btn-block" type="submit">Beni arayın</button>
    </form>
  </div>
</div>

<div class="drawer" id="drawer-whatsapp" role="dialog" aria-modal="true" aria-labelledby="wa-title" hidden>
  <div class="drawer-panel">
    <button class="drawer-close" data-close aria-label="Kapat">${icon('x')}</button>
    <div class="wa-head">${icon('whatsapp', 'ic ic-lg')}<div><h2 id="wa-title">WhatsApp ile yazın</h2><p class="muted">Konunuzu seçin, mesajınızı hazırlayalım; doğru ekibe hızla ulaşsın.</p></div></div>
    <div id="wa-app"></div>
  </div>
</div>

<div class="cookie" id="cookie" role="region" aria-label="Çerez bildirimi" hidden>
  <div class="container cookie-in">
    <p>Sitemizde deneyiminizi iyileştirmek, kullanımı analiz etmek ve size uygun kampanyalar sunmak için çerezler kullanıyoruz. Zorunlu çerezler dışındakiler yalnızca onayınızla çalışır. <a href="/cerez-politikasi">Çerez Politikası</a></p>
    <div class="cookie-actions">
      <button class="btn btn-ghost btn-sm" data-consent="prefs">Tercihler</button>
      <button class="btn btn-ghost btn-sm" data-consent="reject">Reddet</button>
      <button class="btn btn-primary btn-sm" data-consent="accept">Tümünü kabul et</button>
    </div>
  </div>
</div>
<div class="drawer" id="drawer-consent" role="dialog" aria-modal="true" aria-labelledby="ck-title" hidden>
  <div class="drawer-panel">
    <button class="drawer-close" data-close aria-label="Kapat">${icon('x')}</button>
    <h2 id="ck-title">Çerez tercihleri</h2>
    <form id="consent-form">
      <label class="switch-row"><span><strong>Zorunlu çerezler</strong><small>Sitenin çalışması için gereklidir.</small></span><input type="checkbox" checked disabled></label>
      <label class="switch-row"><span><strong>Analitik çerezler</strong><small>Ziyaret istatistikleri ve site iyileştirme.</small></span><input type="checkbox" name="analytics"></label>
      <label class="switch-row"><span><strong>Pazarlama çerezleri</strong><small>Kişiselleştirilmiş reklam ve yeniden pazarlama.</small></span><input type="checkbox" name="marketing"></label>
      <button class="btn btn-primary btn-block" type="submit">Tercihleri kaydet</button>
    </form>
  </div>
</div>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}

function consentFields(prefix, marketing = true) {
  return `<label class="check"><input type="checkbox" name="kvkk" required> <span><a href="/kvkk" target="_blank" rel="noopener">KVKK Aydınlatma Metni</a>'ni okudum.</span></label>
  ${marketing ? `<label class="check"><input type="checkbox" name="marketing"> <span>Kampanya ve bilgilendirmeler için ticari elektronik ileti almayı kabul ediyorum. <small class="muted">(İsteğe bağlı)</small></span></label>` : ''}`;
}

function layout({ title, description, canonical, body, active = '', schema = [], noindex = false, bodyClass = '', scripts = [], bare = false }) {
  const url = SITE_URL + canonical;
  if (!noindex) sitemap.push(url);
  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${url}">
${noindex ? '<meta name="robots" content="noindex, nofollow">' : '<meta name="robots" content="index, follow">'}
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="${esc(B.name)}">
<meta name="theme-color" content="#001F42">
<link rel="icon" href="/assets/img/favicon-32.png" sizes="32x32" type="image/png">
<link rel="apple-touch-icon" href="/assets/img/icon-180.png">
<meta property="og:image" content="${SITE_URL}/assets/img/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/styles.css?v=${VERSION}">
${schema.map(ld).join('\n')}
</head>
<body class="${bodyClass}">
${bare ? '' : header(active)}
<main id="main">
${body}
</main>
${bare ? '<div class="toast" id="toast" role="status" aria-live="polite"></div>' : footer()}
<script>window.SITE=${JSON.stringify({ brand: B.name, whatsapp: B.whatsapp, phone: B.phone, products: C.products.map(p => ({ key: p.key, slug: p.slug, name: p.name })), cms: { about: C.about, partners: C.partners, companies: C.companies } }).replace(/</g, '\\u003c')};</script>
<script src="/assets/demo-db.js?v=${VERSION}" defer></script>
${bare ? '' : `<script src="/assets/pricing.js?v=${VERSION}" defer></script>
<script src="/assets/app.js?v=${VERSION}" defer></script>`}
${scripts.map(x => `<script src="/assets/${x}?v=${VERSION}" defer></script>`).join('\n')}
</body>
</html>`;
}

const orgSchema = {
  '@context': 'https://schema.org', '@type': 'InsuranceAgency', name: B.name, legalName: B.legalName, url: SITE_URL,
  logo: SITE_URL + '/assets/img/icon-512.png', image: SITE_URL + '/assets/img/og-image.png', telephone: B.phoneIntl, sameAs: [B.instagram],
  address: { '@type': 'PostalAddress', streetAddress: B.address.street, addressLocality: B.address.district, addressRegion: B.address.city, addressCountry: 'TR' },
  contactPoint: [{ '@type': 'ContactPoint', telephone: B.phoneIntl, contactType: 'customer service', availableLanguage: ['Turkish'] }]
};
const crumbs = (items) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it[0], item: SITE_URL + it[1] }))
});
const faqSchema = (faq) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage',
  mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }))
});
const coShort = (n) => String(n).replace(/ (Sigorta|Hayat ve Emeklilik|Hayat Emeklilik|Emeklilik|A\.Ş\.)/g, '').trim();
const coTile = (c) => `<div class="co-tile" title="${esc(c.name)}">${c.logo ? `<img src="${esc(c.logo)}" alt="${esc(c.name)}" loading="lazy">` : `<span class="co-word">${esc(coShort(c.name))}</span>`}<span class="co-name">${esc(c.name)}</span></div>`;
const partnerCard = (p) => `<article class="card partner-card"><div class="partner-logo">${p.logo ? `<img src="${esc(p.logo)}" alt="${esc(p.name)}">` : `<span class="co-word">${esc(coShort(p.name))}</span>`}</div><div><span class="tag">Online teklif</span><h3>${esc(p.name)}</h3><p>${esc(p.desc)}</p>${p.branches ? `<div class="chips chips-sm">${p.branches.split(',').map(b => b.trim() ? `<span class="chip">${esc(b.trim())}</span>` : '').join('')}</div>` : ''}</div></article>`;
const partnersStrip = () => C.partners.map(p => `<li>${p.logo ? `<img src="${esc(p.logo)}" alt="${esc(p.name)}">` : `<span class="co-word">${esc(coShort(p.name))}</span>`}<small>${esc(p.name)}</small></li>`).join('');
const valuesHtml = () => C.about.values.map(v => { const i = v.indexOf(':'); return `<li>${i > 0 ? `<strong>${esc(v.slice(0, i + 1))}</strong>${esc(v.slice(i + 1))}` : esc(v)}</li>`; }).join('');
const breadcrumbHtml = (items) => `<nav class="breadcrumb container" aria-label="Sayfa yolu"><ol>${items.map((it, i) => i === items.length - 1 ? `<li aria-current="page">${it[0]}</li>` : `<li><a href="${it[1]}">${it[0]}</a></li>`).join('')}</ol></nav>`;
const faqHtml = (faq) => `<div class="faq">${faq.map(([q, a]) => `<details><summary>${q}${icon('chevron', 'ic ic-sm')}</summary><p>${a}</p></details>`).join('')}</div>`;

function quickQuote(selected) {
  const tabs = C.products.map(p => `<label class="qq-tab"><input type="radio" name="urun" value="${p.key}" ${p.key === selected ? 'checked' : ''}><span>${icon(p.icon, 'ic ic-sm')}${p.short}</span></label>`).join('');
  return `<form class="quick-quote card" action="/teklif-al" method="get" data-quick-quote novalidate>
    <h2 class="qq-title">Hemen teklif alın</h2>
    <fieldset><legend class="sr">Ürün seçin</legend><div class="qq-tabs">${tabs}</div></fieldset>
    <div class="qq-field" data-qq-field></div>
    <button class="btn btn-primary btn-block btn-lg" type="submit">Teklifimi Gör ${icon('arrow', 'ic ic-sm')}</button>
    <p class="qq-note">${icon('lock', 'ic ic-sm')} Bilgileriniz şifreli iletilir. Teklif almak ücretsizdir ve sizi bağlamaz.</p>
  </form>`;
}

function articleCards(list) {
  return `<div class="grid grid-3">${list.map(a => `<article class="card card-link"><a href="/blog/${a.slug}"><span class="tag">${a.category}</span><h3>${a.title}</h3><p>${a.excerpt}</p><span class="meta">${a.readTime} dk okuma</span></a></article>`).join('')}</div>`;
}

function ctaBand() {
  return `<section class="cta-band"><div class="container cta-in">
    <div><h2>Sorunuz mu var? Uzmanımız yardımcı olsun.</h2><p>Hafta içi 08:30–21:00, hafta sonu 09:00–18:00 arası danışmanlarımız yanınızda.</p></div>
    <div class="cta-actions">
      <button class="btn btn-light" data-open="callback">${icon('phone', 'ic ic-sm')} Sizi arayalım</button>
      <button class="btn btn-outline-light" data-open="whatsapp">${icon('whatsapp', 'ic ic-sm')} WhatsApp</button>
    </div></div></section>`;
}

// ---------- SAYFALAR ----------
function home() {
  const prodCards = C.products.map(p => `<article class="card product-card">
      <div class="pc-icon">${icon(p.icon)}</div>
      <h3><a href="/${p.slug}">${p.name}</a></h3>
      <p>${p.cardText}</p>
      <div class="pc-actions"><a class="btn btn-primary btn-sm" href="${waQuote(p)}" target="_blank" rel="noopener" aria-label="${p.name} için WhatsApp'tan teklif al" data-track="home_product_quote" data-wa-product="${p.key}">${icon('whatsapp', 'ic ic-sm')} Teklif al</a><a class="link" href="/${p.slug}">Detaylar</a></div>
    </article>`).join('');
  const body = `
<section class="hero hero-home">
  <div class="container hero-in">
    <div class="hero-text">
      <p class="eyebrow">Online sigorta</p>
      <h1>Sigortanızı birkaç dakikada, şeffaf fiyatla yaptırın.</h1>
      <p class="lead">Trafik, kasko, DASK, konut, sağlık ve seyahat sigortası tekliflerini karşılaştırın; size uygun paketi online satın alın ya da uzmanımızdan destek alın.</p>
      <ul class="trust">
        <li>${icon('check', 'ic ic-sm')} Teminatları sade dille karşılaştırma</li>
        <li>${icon('check', 'ic ic-sm')} Güvenli ödeme, 12 aya varan taksit</li>
        <li>${icon('check', 'ic ic-sm')} Hasar anında destek</li>
      </ul>
      <div class="resume" data-resume hidden></div>
    </div>
    ${quickQuote('trafik')}
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head"><h2>Bireysel sigortalar</h2><p>İhtiyacınıza göre ürün seçin, teminatları inceleyin, teklif alın.</p></div>
    <div class="grid grid-3">${prodCards}</div>
    <a class="card corp-strip" href="/kurumsal">${icon('building')}<span><strong>İşletmeniz için sigorta mı arıyorsunuz?</strong> İşyeri, nakliyat, sorumluluk ve grup sağlık çözümleri için uzmanlarımızla görüşün.</span>${icon('arrow', 'ic ic-sm')}</a>
  </div>
</section>

<section class="partners-band" aria-labelledby="pb-title">
  <div class="container partners-in">
    <div><h2 id="pb-title">Online teklif aldığımız şirketler</h2><p>Online tekliflerinizi bu şirketlerden anlık alır, <strong data-cms="company-count">${C.companies.length}</strong> sigorta şirketiyle iş ortaklığımızla seçenekleri genişletiriz.</p></div>
    <ul class="partners-strip" data-cms="partners-strip">${partnersStrip()}</ul>
    <a class="link" href="/sigorta-sirketleri">Tüm şirketler ${icon('arrow', 'ic ic-sm')}</a>
  </div>
</section>

<section class="section section-soft">
  <div class="container">
    <div class="section-head"><h2>Nasıl çalışır?</h2></div>
    <ol class="steps">
      <li><span class="step-no">1</span><h3>Bilgilerinizi girin</h3><p>Plaka, adres veya doğum tarihi gibi birkaç temel bilgi yeterli.</p></li>
      <li><span class="step-no">2</span><h3>Teklifleri karşılaştırın</h3><p>Farklı sigorta şirketlerinin fiyat ve teminatlarını yan yana görün.</p></li>
      <li><span class="step-no">3</span><h3>Online satın alın</h3><p>Güvenli ödeme sonrası poliçeniz anında e-postanızda.</p></li>
    </ol>
  </div>
</section>

<section class="section">
  <div class="container split">
    <div>
      <h2>Poliçe yenileme tarihinizi unutmayın</h2>
      <p class="lead-sm">Mevcut poliçenizin bitiş tarihini girin; süresi dolmadan size en uygun teklifi hazırlayıp hatırlatalım.</p>
      <ul class="plain-list"><li>${icon('clock', 'ic ic-sm')} Bitişten 30, 15 ve 3 gün önce hatırlatma</li><li>${icon('shield', 'ic ic-sm')} Kesintisiz teminat, hasarsızlık indiriminizi korur</li></ul>
    </div>
    <form class="card form-card" data-lead-form="renewal" novalidate>
      <div class="grid-2f">
        <div class="field"><label for="rn-product">Ürün</label><select id="rn-product" name="product">${C.products.map(p => `<option value="${p.key}">${p.name}</option>`).join('')}</select></div>
        <div class="field"><label for="rn-date">Bitiş tarihi</label><input id="rn-date" name="details" type="date" required></div>
      </div>
      <div class="grid-2f">
        <div class="field"><label for="rn-name">Ad Soyad</label><input id="rn-name" name="name" required autocomplete="name"></div>
        <div class="field"><label for="rn-phone">Cep telefonu</label><input id="rn-phone" name="phone" type="tel" placeholder="05xx xxx xx xx" required data-validate="phone" autocomplete="tel"></div>
      </div>
      ${consentFields('rn')}
      <button class="btn btn-primary" type="submit">Hatırlatıcı kur</button>
    </form>
  </div>
</section>

<section class="claim-band">
  <div class="container"><div class="claim-in">
    <div class="claim-ic">${icon('alert')}</div>
    <div><h2>Hasar mı oldu?</h2><p>Önce güvenliğinizi sağlayın. Ardından hasarınızı online bildirin veya destek hattımızı arayın.</p></div>
    <div class="cta-actions"><a class="btn btn-primary" href="/hasar">Online hasar ihbarı</a><a class="btn btn-ghost" href="tel:${B.phoneHref}">${icon('phone', 'ic ic-sm')} ${B.phone}</a></div>
  </div></div>
</section>

<section class="section">
  <div class="container">
    <div class="section-head row-between"><div><h2>Bilgi merkezi</h2><p>Sigorta kararlarınızı kolaylaştıran rehberler.</p></div><a class="link" href="/blog">Tüm içerikler ${icon('arrow', 'ic ic-sm')}</a></div>
    ${articleCards(C.articles.slice(0, 3))}
  </div>
</section>

<section class="section section-soft">
  <div class="container narrow">
    <div class="section-head"><h2>Sık sorulan sorular</h2></div>
    ${faqHtml(C.homeFaq)}
  </div>
</section>
${ctaBand()}`;
  write('index.html', layout({
    title: `${B.name} | Trafik, Kasko, DASK ve Sağlık Sigortası Teklifi Al`,
    description: 'Trafik sigortası, kasko, DASK, konut, sağlık ve seyahat sigortası tekliflerini online karşılaştırın, dakikalar içinde güvenle satın alın.',
    canonical: '/', body, schema: [orgSchema, { '@context': 'https://schema.org', '@type': 'WebSite', name: B.name, url: SITE_URL }, faqSchema(C.homeFaq)]
  }));
}

function product(p) {
  const bc = [['Ana Sayfa', '/'], ['Bireysel Sigortalar', '/#urunler'], [p.name, '/' + p.slug]];
  const cols = p.compare.head;
  const table = `<div class="table-wrap"><table class="compare"><caption class="sr">${p.name} paket karşılaştırması</caption>
    <thead><tr><th scope="col">Teminat</th>${cols.map((c, i) => `<th scope="col"${i === 1 ? ' class="rec"' : ''}>${c}${i === 1 && cols.length > 2 ? '<span class="badge">Önerilen</span>' : ''}</th>`).join('')}</tr></thead>
    <tbody>${p.compare.rows.map(r => `<tr><th scope="row">${r[0]}</th>${r.slice(1).map((v, i) => `<td${i === 1 ? ' class="rec"' : ''}>${v === true ? icon('check', 'ic ic-sm ok') + '<span class="sr">Var</span>' : v === false ? '<span class="no" aria-label="Yok">—</span>' : v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const related = C.articles.filter(a => a.products.includes(p.key));
  const body = `
${breadcrumbHtml(bc)}
<section class="hero hero-product">
  <div class="container hero-in">
    <div class="hero-text">
      <p class="eyebrow">${icon(p.icon, 'ic ic-sm')} ${p.eyebrow}</p>
      <h1>${p.h1}</h1>
      <p class="lead">${p.intro}</p>
      <ul class="trust">${p.highlights.map(h => `<li>${icon('check', 'ic ic-sm')} ${h}</li>`).join('')}</ul>
    </div>
    ${p.online ? quickQuote(p.key) : ''}
  </div>
</section>

<section class="section">
  <div class="container split split-top">
    <div>
      <h2>Neler güvence altında?</h2>
      <ul class="cover-list">${p.coverage.map(c => `<li>${icon('check', 'ic ic-sm ok')}<span><strong>${c[0]}</strong> ${c[1]}</span></li>`).join('')}</ul>
    </div>
    <aside class="card note-card">
      <h3>Kapsam dışında kalan başlıca durumlar</h3>
      <ul class="cover-list">${p.exclusions.map(c => `<li>${icon('x', 'ic ic-sm muted')}<span>${c}</span></li>`).join('')}</ul>
      <p class="small muted">Kesin kapsam ve istisnalar poliçe genel ve özel şartlarında yer alır.</p>
    </aside>
  </div>
</section>

<section class="section section-soft">
  <div class="container">
    <div class="section-head"><h2>Paketleri karşılaştırın</h2><p>Fiyatınızı görmek için birkaç bilgi yeterli. Paketler arasındaki farkları aşağıda inceleyebilirsiniz.</p></div>
    ${table}
    <div class="center"><a class="btn btn-primary btn-lg" href="/teklif-al?urun=${p.key}" data-track="product_compare_quote">${p.name} teklifi al</a></div>
  </div>
</section>

<section class="section">
  <div class="container narrow">
    <div class="section-head"><h2>${p.name} hakkında sık sorulan sorular</h2></div>
    ${faqHtml(p.faq)}
  </div>
</section>

${related.length ? `<section class="section section-soft"><div class="container"><div class="section-head"><h2>İlgili rehberler</h2></div>${articleCards(related)}</div></section>` : ''}
${ctaBand()}`;
  write(p.slug + '.html', layout({
    title: p.title, description: p.description, canonical: '/' + p.slug, active: 'urun', body,
    schema: [crumbs(bc), faqSchema(p.faq), { '@context': 'https://schema.org', '@type': 'Service', serviceType: p.name, provider: { '@type': 'InsuranceAgency', name: B.name }, areaServed: 'TR', description: p.description }]
  }));
}

function quotePage() {
  const body = `
<section class="quote-page">
  <div class="container">
    <div id="wizard" class="wizard" aria-live="polite"><noscript><p>Online teklif için JavaScript'i etkinleştirin veya bizi arayın: ${B.phone}</p></noscript></div>
  </div>
</section>`;
  write('teklif-al.html', layout({
    title: `Online Teklif Al | ${B.name}`, description: 'Sigorta teklifinizi online alın.', canonical: '/teklif-al',
    body, noindex: true, bodyClass: 'page-quote'
  }));
}

function claimPage() {
  const bc = [['Ana Sayfa', '/'], ['Hasar', '/hasar']];
  const steps = [
    ['Güvenliğinizi sağlayın', 'Yaralı varsa 112\'yi arayın. Aracınızı güvenli bir yere çekip uyarı işaretlerini koyun.'],
    ['Tutanak ve fotoğraf', 'Kaza tespit tutanağını doldurun; hasarı, plakaları ve olay yerini fotoğraflayın.'],
    ['Hasarı bildirin', 'Online formu doldurun veya destek hattımızı arayın. Size bir dosya numarası verilir.'],
    ['Ekspertiz', 'Eksperimiz sizinle iletişime geçer; anlaşmalı servise yönlendirme yapılır.'],
    ['Onarım ve ödeme', 'Onarım tamamlanır, ödeme süreci dosyanız üzerinden takip edilir.']
  ];
  const body = `
${breadcrumbHtml(bc)}
<section class="hero hero-product">
  <div class="container">
    <p class="eyebrow">${icon('alert', 'ic ic-sm')} Hasar hizmetleri</p>
    <h1>Hasar ihbarı ve dosya takibi</h1>
    <p class="lead">Hasarınızı birkaç adımda online bildirin, dosyanızın durumunu anlık takip edin. Acil durumlarda hattımız: <a href="tel:${B.phoneHref}"><strong>${B.phone}</strong></a></p>
  </div>
</section>
<section class="section">
  <div class="container split split-top">
    <div>
      <h2>Hasar anında ne yapmalıyım?</h2>
      <ol class="timeline">${steps.map((s, i) => `<li><span class="step-no">${i + 1}</span><div><h3>${s[0]}</h3><p>${s[1]}</p></div></li>`).join('')}</ol>
    </div>
    <div>
      <div class="tabs" data-tabs>
        <div class="tab-list" role="tablist"><button role="tab" aria-selected="true" aria-controls="t-ihbar" id="tb-ihbar">Hasar ihbarı</button><button role="tab" aria-selected="false" aria-controls="t-takip" id="tb-takip">Dosya takibi</button></div>
        <div class="tab-panel card" role="tabpanel" id="t-ihbar" aria-labelledby="tb-ihbar">
          <form data-lead-form="claim" novalidate>
            <div class="grid-2f">
              <div class="field"><label for="cl-type">Hasar türü</label><select id="cl-type" name="product"><option value="kasko">Kasko</option><option value="trafik">Trafik</option><option value="konut">Konut</option><option value="dask">Deprem (DASK)</option><option value="saglik">Sağlık</option><option value="seyahat">Seyahat</option></select></div>
              <div class="field"><label for="cl-date">Hasar tarihi</label><input id="cl-date" name="date" type="date" required></div>
            </div>
            <div class="grid-2f">
              <div class="field"><label for="cl-policy">Poliçe no veya plaka</label><input id="cl-policy" name="policy" required placeholder="Örn. 68 ABC 123"></div>
              <div class="field"><label for="cl-phone">Cep telefonu</label><input id="cl-phone" name="phone" type="tel" placeholder="05xx xxx xx xx" required data-validate="phone"></div>
            </div>
            <div class="field"><label for="cl-name">Ad Soyad</label><input id="cl-name" name="name" required autocomplete="name"></div>
            <div class="field"><label for="cl-desc">Olayı kısaca anlatın</label><textarea id="cl-desc" name="details" rows="3" required></textarea></div>
            <div class="field"><label for="cl-files">Fotoğraf ve belgeler <small class="muted">(isteğe bağlı)</small></label><input id="cl-files" name="files" type="file" multiple accept="image/*,.pdf"><small class="hint">Demo: dosyalar sunucuya gönderilmez.</small></div>
            ${consentFields('cl', false)}
            <button class="btn btn-primary btn-block" type="submit">Hasar ihbarını gönder</button>
          </form>
        </div>
        <div class="tab-panel card" role="tabpanel" id="t-takip" aria-labelledby="tb-takip" hidden>
          <form id="claim-track" novalidate>
            <div class="field"><label for="tr-no">Dosya numarası</label><input id="tr-no" name="no" required placeholder="Örn. HS-AB12CD34"></div>
            <button class="btn btn-primary btn-block" type="submit">Durumu sorgula</button>
          </form>
          <div id="claim-status"></div>
        </div>
      </div>
    </div>
  </div>
</section>
${ctaBand()}`;
  write('hasar.html', layout({
    title: `Hasar İhbarı ve Hasar Dosyası Takibi | ${B.name}`,
    description: 'Kasko, trafik, konut ve DASK hasarlarınızı online bildirin, hasar dosyanızın durumunu takip edin.',
    canonical: '/hasar', active: 'hasar', body, schema: [crumbs(bc)]
  }));
}

function corporatePage() {
  const bc = [['Ana Sayfa', '/'], ['Kurumsal', '/kurumsal']];
  const items = C.corporate.map(c => `<article class="card">${icon(c[2])}<h3>${c[0]}</h3><p>${c[1]}</p></article>`).join('');
  const body = `
${breadcrumbHtml(bc)}
<section class="hero hero-product"><div class="container">
  <p class="eyebrow">${icon('building', 'ic ic-sm')} Kurumsal çözümler</p>
  <h1>İşletmenize özel sigorta çözümleri</h1>
  <p class="lead">KOBİ'lerden büyük ölçekli şirketlere; risklerinizi analiz edip ihtiyacınıza uygun teminat yapısını birlikte kuruyoruz.</p>
</div></section>
<section class="section"><div class="container"><div class="grid grid-3 corp-grid">${items}</div></div></section>
<section class="section section-soft"><div class="container split split-top">
  <div><h2>Uzmanımız sizi arasın</h2><p class="lead-sm">Formu doldurun; sektörünüzü bilen kurumsal satış uzmanımız 1 iş günü içinde size dönüş yapsın.</p>
  <ul class="plain-list"><li>${icon('check', 'ic ic-sm')} Ücretsiz risk değerlendirmesi</li><li>${icon('check', 'ic ic-sm')} Birden fazla teminat seçeneği</li><li>${icon('check', 'ic ic-sm')} Size özel müşteri temsilcisi</li></ul></div>
  <form class="card form-card" data-lead-form="corporate" novalidate>
    <div class="grid-2f">
      <div class="field"><label for="co-company">Firma adı</label><input id="co-company" name="company" required autocomplete="organization"></div>
      <div class="field"><label for="co-sector">Sektör</label><select id="co-sector" name="sector"><option>Üretim</option><option>Perakende</option><option>Lojistik</option><option>İnşaat</option><option>Hizmet</option><option>Diğer</option></select></div>
    </div>
    <div class="grid-2f">
      <div class="field"><label for="co-emp">Çalışan sayısı</label><select id="co-emp" name="employees"><option>1–9</option><option>10–49</option><option>50–249</option><option>250+</option></select></div>
      <div class="field"><label for="co-prod">İlgilenilen ürün</label><select id="co-prod" name="product">${C.corporate.map(c => `<option>${c[0]}</option>`).join('')}</select></div>
    </div>
    <div class="grid-2f">
      <div class="field"><label for="co-name">Yetkili ad soyad</label><input id="co-name" name="name" required></div>
      <div class="field"><label for="co-phone">Telefon</label><input id="co-phone" name="phone" type="tel" placeholder="05xx xxx xx xx" required data-validate="phone"></div>
    </div>
    <div class="field"><label for="co-email">E-posta</label><input id="co-email" name="email" type="email" required data-validate="email"></div>
    ${consentFields('co')}
    <button class="btn btn-primary btn-block" type="submit">Talep gönder</button>
  </form>
</div></section>`;
  write('kurumsal.html', layout({
    title: `Kurumsal Sigorta Çözümleri: İşyeri, Nakliyat, Grup Sağlık | ${B.name}`,
    description: 'İşyeri, nakliyat, sorumluluk, mühendislik ve grup sağlık sigortası için kurumsal teklif talep edin.',
    canonical: '/kurumsal', active: 'kurumsal', body, schema: [crumbs(bc)]
  }));
}

function panelPage() {
  const body = `<section class="section"><div class="container"><div id="panel-app" class="panel-app"></div></div></section>`;
  write('musteri-paneli.html', layout({ title: `Müşteri Paneli | ${B.name}`, description: 'Poliçelerinizi görüntüleyin, yenileyin, belgelerinizi indirin.', canonical: '/musteri-paneli', body, noindex: true }));
}

function blog() {
  const bc = [['Ana Sayfa', '/'], ['Bilgi Merkezi', '/blog']];
  const cats = [...new Set(C.articles.map(a => a.category))];
  const body = `${breadcrumbHtml(bc)}
<section class="hero hero-product"><div class="container"><h1>Bilgi Merkezi</h1><p class="lead">Sigorta türleri, teminatlar ve hasar süreçleri hakkında uzman onaylı rehberler.</p>
<div class="chips">${cats.map(c => `<span class="chip">${c}</span>`).join('')}</div></div></section>
<section class="section"><div class="container">${articleCards(C.articles)}</div></section>${ctaBand()}`;
  write('blog/index.html', layout({ title: `Bilgi Merkezi: Sigorta Rehberleri | ${B.name}`, description: 'Trafik sigortası, kasko, DASK ve sağlık sigortası hakkında güncel rehberler ve sık sorulan sorular.', canonical: '/blog', active: 'blog', body, schema: [crumbs(bc)] }));

  for (const a of C.articles) {
    const bca = [['Ana Sayfa', '/'], ['Bilgi Merkezi', '/blog'], [a.title, '/blog/' + a.slug]];
    const p = C.products.find(x => x.key === a.products[0]);
    const body = `${breadcrumbHtml(bca)}
<article class="section"><div class="container article-layout">
  <div class="article">
    <span class="tag">${a.category}</span>
    <h1>${a.title}</h1>
    <div class="byline">${icon('user', 'ic ic-sm')} <span><strong>${a.author}</strong> · İçerik uzman tarafından incelenmiştir</span><span>Son güncelleme: ${a.updated}</span><span>${a.readTime} dk okuma</span></div>
    <p class="lead-sm">${a.excerpt}</p>
    ${a.body}
    ${a.faq ? `<h2>Sık sorulan sorular</h2>${faqHtml(a.faq)}` : ''}
  </div>
  <aside class="article-aside"><div class="card sticky">
    <h3>${p.name} teklifinizi alın</h3><p class="small">Birkaç bilgiyle fiyatınızı görün, paketleri karşılaştırın.</p>
    <a class="btn btn-primary btn-block" href="/teklif-al?urun=${p.key}" data-track="article_quote">Teklif al</a>
    <button class="btn btn-ghost btn-block" data-open="whatsapp">${icon('whatsapp', 'ic ic-sm')} WhatsApp'tan sorun</button>
  </div></aside>
</div></article>${ctaBand()}`;
    write('blog/' + a.slug + '.html', layout({
      title: `${a.title} | ${B.name}`, description: a.excerpt, canonical: '/blog/' + a.slug, active: 'blog', body,
      schema: [crumbs(bca), { '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.excerpt, dateModified: a.updatedIso, author: { '@type': 'Person', name: a.author }, publisher: { '@type': 'Organization', name: B.name } }].concat(a.faq ? [faqSchema(a.faq)] : [])
    }));
  }
}

function simplePages() {
  const legal = (slug, title, h1, paras) => {
    const bc = [['Ana Sayfa', '/'], [h1, '/' + slug]];
    write(slug + '.html', layout({
      title: `${title} | ${B.name}`, description: title, canonical: '/' + slug, schema: [crumbs(bc)],
      body: `${breadcrumbHtml(bc)}<section class="section"><div class="container narrow prose"><h1>${h1}</h1>${paras.map(p => p.startsWith('##') ? `<h2>${p.slice(3)}</h2>` : `<p>${p}</p>`).join('')}</div></section>`
    }));
  };
  legal('kvkk', 'KVKK Aydınlatma Metni', 'KVKK Aydınlatma Metni', C.legal.kvkk);
  legal('cerez-politikasi', 'Çerez Politikası', 'Çerez Politikası', C.legal.cookies);

  const bc = [['Ana Sayfa', '/'], ['İletişim', '/iletisim']];
  write('iletisim.html', layout({
    title: `İletişim | ${B.name}`, description: `${B.name} telefon, WhatsApp hattı ve ofis adresi: ${B.address.street}, ${B.address.district}/${B.address.city}.`, canonical: '/iletisim', schema: [crumbs(bc), orgSchema],
    body: `${breadcrumbHtml(bc)}<section class="hero hero-product"><div class="container"><h1>Bize ulaşın</h1><p class="lead">Size en uygun kanaldan ulaşın; talebinizi doğru ekibe yönlendirelim.</p></div></section>
<section class="section"><div class="container grid grid-3">
  <article class="card contact-card">${icon('phone')}<h3>Müşteri hizmetleri</h3><p>Hasar ve destek hattı</p><a class="btn btn-ghost" href="tel:${B.phoneHref}">${B.phone}</a></article>
  <article class="card contact-card">${icon('whatsapp')}<h3>WhatsApp</h3><p>Teklif, hasar ve poliçe işlemleri için yazın.</p><button class="btn btn-primary" data-open="whatsapp">${B.whatsappDisplay}</button></article>
  <article class="card contact-card">${icon('pin')}<h3>Ofisimiz</h3><p>${B.address.street}, ${B.address.district}/${B.address.city}</p><a class="btn btn-ghost" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(`${B.address.street}, ${B.address.district}/${B.address.city}`)}" target="_blank" rel="noopener">Haritada göster</a></article>
</div></section>${ctaBand()}`
  }));

  write('404.html', layout({
    title: `Sayfa bulunamadı | ${B.name}`, description: 'Sayfa bulunamadı', canonical: '/404', noindex: true,
    body: `<section class="section"><div class="container narrow center"><h1>Aradığınız sayfayı bulamadık</h1><p class="lead">Sayfa taşınmış veya kaldırılmış olabilir.</p><p><a class="btn btn-primary" href="/">Ana sayfaya dön</a> <a class="btn btn-ghost" href="/teklif-al">Teklif al</a></p></div></section>`
  }));
}

function aboutPages() {
  const A = C.about;
  let bc = [['Ana Sayfa', '/'], ['Hakkımızda', '/hakkimizda']];
  write('hakkimizda.html', layout({
    title: `Hakkımızda, Vizyon ve Misyon | ${B.name}`, description: A.intro.slice(0, 155), canonical: '/hakkimizda', active: 'hakkimizda', schema: [crumbs(bc), orgSchema],
    body: `${breadcrumbHtml(bc)}
<section class="hero hero-product"><div class="container"><p class="eyebrow">Hakkımızda</p><h1>Sigortada doğru teminat, şeffaf fiyat, ulaşılabilir destek.</h1><p class="lead" data-cms="intro">${esc(A.intro)}</p></div></section>
<section class="section" id="vizyon-misyon"><div class="container grid grid-2 vm-grid">
  <article class="card vm-card"><div class="pc-icon">${icon('star')}</div><h2>Vizyonumuz</h2><p data-cms="vision">${esc(A.vision)}</p></article>
  <article class="card vm-card"><div class="pc-icon">${icon('shield')}</div><h2>Misyonumuz</h2><p data-cms="mission">${esc(A.mission)}</p></article>
</div></section>
<section class="section section-soft"><div class="container">
  <div class="section-head"><h2>Değerlerimiz</h2></div>
  <ul class="values" data-cms="values">${valuesHtml()}</ul>
</div></section>
<section class="section"><div class="container">
  <div class="section-head row-between"><div><h2>Online teklif aldığımız şirketler</h2><p>Online teklifler bu şirketlerden anlık alınır.</p></div><a class="link" href="/sigorta-sirketleri">Tüm iş ortaklarımız ${icon('arrow', 'ic ic-sm')}</a></div>
  <div class="grid grid-3 partner-grid" data-cms="partners">${C.partners.map(partnerCard).join('')}</div>
</div></section>${ctaBand()}`
  }));

  bc = [['Ana Sayfa', '/'], ['Sigorta Şirketlerimiz', '/sigorta-sirketleri']];
  const nonLife = C.companies.filter(c => c.group !== 'hayat'), life = C.companies.filter(c => c.group === 'hayat');
  write('sigorta-sirketleri.html', layout({
    title: `Anlaşmalı ve Çalıştığımız Sigorta Şirketleri | ${B.name}`, description: `${C.partners.map(p => p.name).join(', ')} dahil birlikte çalıştığımız ${C.companies.length} sigorta şirketi.`, canonical: '/sigorta-sirketleri', active: 'hakkimizda', schema: [crumbs(bc)],
    body: `${breadcrumbHtml(bc)}
<section class="hero hero-product"><div class="container"><p class="eyebrow">Sigorta şirketlerimiz</p><h1>Birlikte çalıştığımız sigorta şirketleri</h1><p class="lead">Anlaşmalı şirketlerden online teklif alır, toplam <strong data-cms="company-count">${C.companies.length}</strong> şirketin ürünlerine erişim sağlarız.</p></div></section>
<section class="section"><div class="container">
  <div class="section-head"><h2>Online teklif aldığımız şirketler</h2><p>Bu şirketlerin tekliflerini sitemizden anında karşılaştırabilirsiniz.</p></div>
  <div class="grid grid-3 partner-grid" data-cms="partners">${C.partners.map(partnerCard).join('')}</div>
</div></section>
<section class="section section-soft"><div class="container">
  <div class="section-head"><h2>Hayat dışı sigorta şirketleri</h2></div>
  <div class="co-grid" data-cms="companies-hayat-disi">${nonLife.map(coTile).join('')}</div>
  <div data-life-section${life.length ? '' : ' hidden'}>
    <div class="section-head" style="margin-top:48px"><h2>Hayat ve emeklilik şirketleri</h2></div>
    <div class="co-grid" data-cms="companies-hayat">${life.map(coTile).join('')}</div>
  </div>
  <p class="small muted" style="margin-top:24px">Logolar ilgili şirketlerin tescilli markalarıdır.</p>
</div></section>${ctaBand()}`
  }));
}

function adminPage() {
  write('yonetim.html', layout({
    title: `Yönetim Paneli | ${B.name}`, description: 'Personel yönetim paneli', canonical: '/yonetim', noindex: true, bare: true, bodyClass: 'admin', scripts: ['admin.js'],
    body: `<div id="admin-app"><p class="center" style="padding:80px">Yükleniyor…</p></div>`
  }));
}

// ---------- ÇALIŞTIR ----------
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
copyDir(path.join(ROOT, 'src', 'assets'), path.join(OUT, 'assets'));
home();
C.products.forEach(product);
quotePage();
claimPage();
corporatePage();
panelPage();
aboutPages();
adminPage();
blog();
simplePages();

fs.writeFileSync(path.join(OUT, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemap.map(u => `  <url><loc>${u}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /teklif-al\nDisallow: /musteri-paneli\nDisallow: /yonetim\nDisallow: /api/\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

console.log(`✓ ${pages.length} sayfa üretildi → public/  (site adresi: ${SITE_URL})`);
