// Sitenin tüm içerik ve marka ayarları. Marka adını, telefon ve WhatsApp
// numarasını buradan değiştirip `npm run build` çalıştırmanız yeterlidir.

const brand = {
  name: 'Arıbaş Sigorta',
  legalName: 'Arıbaş Sigorta',
  tagline: 'Şeffaf fiyat, sade teminatlar ve hasarda hızlı destek.',
  phone: '0382 212 81 39',
  phoneHref: '+903822128139',
  phoneIntl: '+90-382-212-8139',
  whatsapp: '905325167478',
  whatsappDisplay: '0532 516 74 78',
  address: { street: 'Taşpazar Mah. 32. Cad. No:4B/53', district: 'Merkez', city: 'Aksaray' },
  instagram: 'https://www.instagram.com/aribassigorta/',
  instagramDisplay: '@aribassigorta'
};

const icons = {
  car: '<path d="M5 17H3.8a.8.8 0 0 1-.8-.8V13l1.9-4.6A2 2 0 0 1 6.8 7h10.4a2 2 0 0 1 1.9 1.4L21 13v3.2a.8.8 0 0 1-.8.8H19"/><path d="M3 13h18"/><path d="M9 17h6"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
  shield: '<path d="M12 3 4.5 6v6c0 4.6 3.2 8.3 7.5 9 4.3-.7 7.5-4.4 7.5-9V6L12 3Z"/><path d="m9 12 2 2 4-4"/>',
  quake: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="m12 9-1.5 3.5 3 1.5-1.5 3.5"/>',
  home: '<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7a4.3 4.3 0 0 1 7.5 2.8C19.5 15.4 12 20 12 20Z"/><path d="M8.5 12h2l1-2 1.5 4 1-2h1.5"/>',
  plane: '<path d="M10.5 13.5 3 11l1.4-1.4 8.1.9 4.2-4.2a1.9 1.9 0 0 1 2.7 2.7l-4.2 4.2.9 8.1L14.7 22l-2.5-7.5-3.4 3.4.4 2.3-1.3 1.3-1.4-3.2-3.2-1.4 1.3-1.3 2.3.4 3.6-3.5Z"/>',
  star: '<path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9L12 3.5Z"/>',
  building: '<rect x="4" y="3" width="16" height="18" rx="1.2"/><path d="M8 7h2M14 7h2M8 11h2M14 11h2M8 15h2M14 15h2M10 21v-3h4v3"/>',
  truck: '<path d="M3 6h11v10H3z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><path d="M16 4.5a3.2 3.2 0 0 1 0 6.2M18 14.3c1.8.8 3 2.7 3 5.7"/>',
  scale: '<path d="M12 3v18M6 21h12M4 7h16"/><path d="m6 7-3 6a3 3 0 0 0 6 0L6 7ZM18 7l-3 6a3 3 0 0 0 6 0l-3-6Z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M2.5 12h3M18.5 12h3M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/>',
  laptop: '<rect x="4" y="5" width="16" height="11" rx="1.2"/><path d="M2 19h20"/>',
  phone: '<path d="M5 3.5h3.2l1.6 4-2.1 1.3a11 11 0 0 0 5.5 5.5l1.3-2.1 4 1.6V17a2 2 0 0 1-2.2 2A15.5 15.5 0 0 1 3 5.7 2 2 0 0 1 5 3.5Z"/>',
  whatsapp: '<path d="M4 20l1.2-3.6A8 8 0 1 1 8 19.1L4 20Z"/><path d="M9.2 8.6c.2-.5.5-.5.8-.5h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .4-.1.6l-.5.6c.6 1.2 1.6 2.2 2.8 2.8l.6-.5c.2-.2.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3 0 .6-.5.8-.5.3-1.6.5-3.4-.4a9 9 0 0 1-3.4-3.4c-.9-1.8-.7-2.9-.4-3.4Z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/>',
  lock: '<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  alert: '<path d="M12 3.5 2.5 20h19L12 3.5Z"/><path d="M12 10v4.5M12 17.5v.1"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.6 7.4v.1"/>',
  mail: '<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>',
  file: '<path d="M14 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'
};

const products = [
  {
    key: 'trafik', slug: 'trafik-sigortasi', name: 'Trafik Sigortası', short: 'Trafik', icon: 'car', online: true,
    menuNote: 'Zorunlu, plaka ile 1 dakikada',
    cardText: 'Yasal zorunlu trafik sigortanızı plakanızla dakikalar içinde yaptırın; İMM ve yol yardım ekleyin.',
    eyebrow: 'Zorunlu Trafik Sigortası',
    title: 'Trafik Sigortası Fiyatı Hesapla ve Online Teklif Al | Arıbaş Sigorta',
    description: 'Zorunlu trafik sigortası fiyatınızı plakanızla hemen öğrenin. İMM ve yol yardım seçenekleriyle paketleri karşılaştırın, online satın alın.',
    h1: 'Trafik sigortası: plakanızla hemen teklif alın',
    intro: 'Zorunlu trafik sigortası, aracınızın üçüncü kişilere verebileceği maddi ve bedeni zararları yasal limitler dahilinde karşılar. Basamak bilginiz otomatik sorgulanır, fiyatınızı anında görürsünüz.',
    highlights: ['Basamak ve araç bilgisi otomatik sorgulanır', 'İhtiyari mali mesuliyet (İMM) seçeneği', '9 aya varan taksit'],
    coverage: [
      ['Maddi zararlar:', 'Karşı tarafın aracında ve malında oluşan hasarlar, yasal limitler dahilinde.'],
      ['Bedeni zararlar:', 'Tedavi giderleri, sürekli sakatlık ve vefat teminatları.'],
      ['İhtiyari mali mesuliyet (seçimli):', 'Yasal limitleri aşan zararlar için ek güvence.'],
      ['Yol yardım (seçimli):', 'Arıza ve kaza durumunda çekici ve yerinde yardım.']
    ],
    exclusions: ['Kendi aracınızda oluşan hasarlar (kasko kapsamındadır)', 'Kasten yapılan zararlar', 'Ehliyetsiz veya alkollü sürüş kaynaklı rücu durumları'],
    compare: { head: ['Temel', 'Standart', 'Geniş'], rows: [
      ['Yasal zorunlu teminatlar', true, true, true], ['İhtiyari mali mesuliyet', false, true, 'Yüksek limit'],
      ['Yol yardım ve çekici', false, true, true], ['Hukuksal koruma', false, false, true], ['İkame araç', false, false, '7 gün'], ['Taksit', '6 ay', '9 ay', '9 ay']] },
    faq: [
      ['Trafik sigortası zorunlu mu?', 'Evet. Karayolları Trafik Kanunu gereği trafiğe çıkan tüm motorlu araçların zorunlu mali sorumluluk sigortası yaptırması gerekir.'],
      ['Trafik sigortası fiyatı neye göre belirlenir?', 'Araç türü, kullanım şekli, il ve hasarsızlık basamağınız fiyatı etkileyen başlıca unsurlardır.'],
      ['Basamak nedir?', 'Hasarsız geçen her yıl basamağınız yükselir ve priminiz düşer; hasar yaşandığında basamak düşebilir.'],
      ['Poliçem ne zaman başlar?', 'Ödeme tamamlandığında poliçeniz düzenlenir ve e-posta adresinize anında iletilir.']
    ]
  },
  {
    key: 'kasko', slug: 'kasko', name: 'Kasko', short: 'Kasko', icon: 'shield', online: true,
    menuNote: 'Aracınız için kapsamlı güvence',
    cardText: 'Aracınızı çarpma, hırsızlık, doğal afet ve cam hasarına karşı koruyun; anlaşmalı servis ağından yararlanın.',
    eyebrow: 'Kasko Sigortası',
    title: 'Kasko Teklifi Al, Kasko Fiyatlarını Karşılaştır | Arıbaş Sigorta',
    description: 'Dar, genişletilmiş ve tam kasko paketlerini karşılaştırın. Anlaşmalı servis, ikame araç ve cam teminatlarıyla online kasko teklifi alın.',
    h1: 'Kasko: aracınızı her duruma karşı koruyun',
    intro: 'Kasko, kendi aracınızda oluşan hasarları karşılar. Kullanım alışkanlığınıza göre dar, genişletilmiş veya tam kasko paketlerinden birini seçin.',
    highlights: ['Anlaşmalı servislerde onarım', 'Muafiyetsiz cam değişimi', '12 aya varan taksit'],
    coverage: [
      ['Çarpma ve çarpışma:', 'Kaza sonucu aracınızda oluşan hasarlar.'], ['Hırsızlık:', 'Aracın veya parçalarının çalınması.'],
      ['Doğal afetler:', 'Deprem, sel, dolu ve fırtına kaynaklı hasarlar (pakete göre).'], ['Cam kırılması:', 'Ön, yan ve arka camların değişimi.'],
      ['İkame araç:', 'Aracınız serviste kaldığı sürede yedek araç (pakete göre).']
    ],
    exclusions: ['Aşınma, yıpranma ve mekanik arızalar', 'Alkollü veya ehliyetsiz sürüş', 'Yarış ve test sürüşleri'],
    compare: { head: ['Dar Kasko', 'Genişletilmiş', 'Tam Kasko'], rows: [
      ['Çarpma, yangın, hırsızlık', true, true, true], ['Deprem ve sel', false, true, true], ['Cam kırılması', false, 'Muafiyetsiz', 'Muafiyetsiz'],
      ['Mini onarım', false, false, true], ['İkame araç', false, '7 gün', '15 gün'], ['Taksit', '6 ay', '9 ay', '12 ay']] },
    faq: [
      ['Kasko zorunlu mu?', 'Hayır, kasko isteğe bağlıdır. Ancak kredili araçlarda banka tarafından istenebilir.'],
      ['Kasko değeri nasıl belirlenir?', 'Araç değeri, sektörde kullanılan güncel kasko değer listesine göre belirlenir.'],
      ['Hasarsızlık indirimi kaskoda geçerli mi?', 'Evet, hasarsız geçen yıllar kasko priminde indirim sağlar.']
    ]
  },
  {
    key: 'dask', slug: 'dask', name: 'DASK (Zorunlu Deprem)', short: 'DASK', icon: 'quake', online: true,
    menuNote: 'Konutunuz için zorunlu deprem',
    cardText: 'Zorunlu deprem sigortanızı adresinizle hemen yaptırın; konut paketiyle eşyalarınızı da güvenceye alın.',
    eyebrow: 'Zorunlu Deprem Sigortası',
    title: 'DASK Sorgulama ve Zorunlu Deprem Sigortası Yaptır | Arıbaş Sigorta',
    description: 'DASK zorunlu deprem sigortası primini hesaplayın, adresinizle online yaptırın. Konut sigortasıyla eşyalarınızı da güvenceye alın.',
    h1: 'DASK: zorunlu deprem sigortanızı online yaptırın',
    intro: 'Zorunlu deprem sigortası, binanızın deprem ve deprem kaynaklı yangın, infilak, tsunami ve yer kaymasından görebileceği zararları yasal limitler dahilinde karşılar.',
    highlights: ['Adres koduyla hızlı işlem', 'Tapu ve abonelik işlemlerinde geçerli', 'Konut paketiyle tam koruma'],
    coverage: [['Bina hasarı:', 'Deprem sonucu binada oluşan zararlar.'], ['Deprem kaynaklı yangın ve infilak:', 'Depremin tetiklediği yangın ve patlamalar.'], ['Tsunami ve yer kayması:', 'Deprem kaynaklı tsunami ve heyelan zararları.']],
    exclusions: ['Ev eşyaları (konut sigortası ile güvenceye alınır)', 'Kira kaybı ve enkaz kaldırma masrafları', 'Yasal limiti aşan bina bedeli'],
    compare: { head: ['DASK', 'DASK + Konut'], rows: [['Bina deprem teminatı', true, true], ['Ev eşyası', false, true], ['Su baskını, hırsızlık', false, true], ['Konut asistans', false, true]] },
    faq: [
      ['DASK zorunlu mu?', 'Evet. Tapuya kayıtlı konutlar için zorunludur; tapu, elektrik ve su aboneliği işlemlerinde poliçe istenir.'],
      ['Adres kodumu nereden bulurum?', 'Ulusal adres veri tabanındaki 10 haneli adres kodunu e-Devlet üzerinden öğrenebilirsiniz.'],
      ['DASK eşyaları kapsar mı?', 'Hayır. Ev eşyaları için ayrıca konut sigortası yaptırmanız gerekir.']
    ]
  },
  {
    key: 'konut', slug: 'konut-sigortasi', name: 'Konut Sigortası', short: 'Konut', icon: 'home', online: true,
    menuNote: 'Eviniz ve eşyalarınız için',
    cardText: 'Evinizi ve eşyalarınızı yangın, su baskını, hırsızlık gibi risklere karşı koruyun; acil asistans hizmeti alın.',
    eyebrow: 'Konut Sigortası',
    title: 'Konut Sigortası Teklifi Al: Ev ve Eşya Sigortası | Arıbaş Sigorta',
    description: 'Ev ve eşyalarınızı yangın, su baskını, hırsızlık ve cam kırılmasına karşı koruyan konut sigortası paketlerini karşılaştırın.',
    h1: 'Konut sigortası: eviniz ve eşyalarınız güvende',
    intro: 'Konut sigortası, binanızı ve eşyalarınızı günlük hayatta karşılaşabileceğiniz risklere karşı korur; acil çilingir, tesisatçı gibi asistans hizmetleri sunar.',
    highlights: ['Kiracılar için eşya teminatı', 'Acil konut asistansı', '9 aya varan taksit'],
    coverage: [['Yangın ve infilak:', 'Bina ve eşyada oluşan zararlar.'], ['Dahili su:', 'Tesisat kaynaklı su baskınları.'], ['Hırsızlık:', 'Eşyaların çalınması ve hırsızlık sırasında oluşan hasarlar.'], ['Cam kırılması:', 'Pencere ve cam yüzeyler.']],
    exclusions: ['Aşınma ve bakımsızlık kaynaklı zararlar', 'Değerli eşyalar (beyan edilmediyse)', 'Deprem (ek teminat alınmadıysa)'],
    compare: { head: ['Temel', 'Standart', 'Geniş'], rows: [['Yangın, dahili su, fırtına', true, true, true], ['Hırsızlık', false, true, true], ['Cam kırılması', false, true, true], ['Deprem (eşya)', false, false, true], ['Kira kaybı', false, false, true]] },
    faq: [['Kiracıyım, konut sigortası yaptırabilir miyim?', 'Evet. Kiracılar eşyalarını ve üçüncü şahıslara karşı sorumluluklarını güvenceye alabilir.'], ['DASK varken konut sigortası gerekli mi?', 'DASK yalnızca binayı depreme karşı korur; eşyalar ve diğer riskler için konut sigortası gerekir.']]
  },
  {
    key: 'saglik', slug: 'saglik-sigortasi', name: 'Sağlık Sigortası', short: 'Sağlık', icon: 'heart', online: true,
    menuNote: 'Tamamlayıcı ve özel sağlık',
    cardText: 'Anlaşmalı özel hastanelerde fark ödemeden tedavi olun; tamamlayıcı ve özel sağlık seçeneklerini inceleyin.',
    eyebrow: 'Tamamlayıcı ve Özel Sağlık',
    title: 'Tamamlayıcı Sağlık Sigortası Fiyatları ve Teklif | Arıbaş Sigorta',
    description: 'Tamamlayıcı ve özel sağlık sigortası paketlerini karşılaştırın. Anlaşmalı hastanelerde fark ödemeden tedavi için teklif alın.',
    h1: 'Sağlık sigortası: anlaşmalı hastanelerde fark ödemeyin',
    intro: 'Tamamlayıcı sağlık sigortası, SGK anlaşmalı özel hastanelerdeki fark ücretlerini karşılar. Size uygun paketi seçin, sağlık danışmanımız başvurunuzu tamamlasın.',
    highlights: ['Geniş anlaşmalı hastane ağı', 'Ayakta ve yatarak tedavi', 'Sağlık danışmanı desteği'],
    coverage: [['Yatarak tedavi:', 'Ameliyat, yoğun bakım ve hastane yatışları.'], ['Ayakta tedavi:', 'Muayene, tahlil ve görüntüleme (pakete göre).'], ['Doğum:', 'Normal ve sezaryen doğum (kapsamlı pakette).']],
    exclusions: ['Poliçe öncesi mevcut hastalıklar (özel şartlara göre)', 'Estetik amaçlı işlemler', 'Anlaşmasız kurumlardaki tedaviler (pakete göre)'],
    compare: { head: ['Yatarak', 'Yatarak + Ayakta', 'Kapsamlı'], rows: [['Yatarak tedavi', true, true, true], ['Ayakta tedavi', false, 'Yılda 10', 'Limitsiz'], ['Doğum', false, false, true], ['Check-up', false, false, true], ['Taksit', '9 ay', '12 ay', '12 ay']] },
    faq: [['Tamamlayıcı sağlık sigortası için SGK\'lı olmak gerekir mi?', 'Evet. Tamamlayıcı sağlık sigortası SGK kapsamındaki kişiler için düzenlenir.'], ['Başvurum nasıl sonuçlanır?', 'Teklifinizi seçtikten sonra sağlık danışmanımız sizi arar, sağlık beyanınızı alır ve poliçenizi düzenler.']]
  },
  {
    key: 'seyahat', slug: 'seyahat-sigortasi', name: 'Seyahat Sağlık Sigortası', short: 'Seyahat', icon: 'plane', online: true,
    menuNote: 'Vize ve yurt dışı seyahatleri',
    cardText: 'Vize başvurunuza uygun seyahat sağlık sigortasını birkaç dakikada alın, poliçenizi anında indirin.',
    eyebrow: 'Seyahat Sağlık Sigortası',
    title: 'Seyahat Sağlık Sigortası: Schengen Vizesine Uygun | Arıbaş Sigorta',
    description: 'Schengen ve tüm dünya için vizeye uygun seyahat sağlık sigortası. Fiyatı hemen görün, poliçenizi online alın.',
    h1: 'Seyahat sağlık sigortası: vizeye uygun, anında poliçe',
    intro: 'Yurt dışı seyahatlerinizde acil tıbbi tedavi ve nakil masraflarını karşılayan, vize başvurularında kabul edilen poliçenizi dakikalar içinde alın.',
    highlights: ['Schengen vizesine uygun', 'Poliçe anında e-postanızda', 'Bagaj ve iptal seçenekleri'],
    coverage: [['Acil tıbbi tedavi:', 'Seyahat sırasında ani hastalık ve kaza.'], ['Tıbbi nakil:', 'Gerekli durumlarda yurda nakil.'], ['Bagaj (seçimli):', 'Bagaj kaybı ve gecikmesi.']],
    exclusions: ['Seyahat öncesi mevcut hastalıklar', 'Riskli sporlar (ek teminat yoksa)', 'Planlı tedaviler'],
    compare: { head: ['Standart', 'Geniş', 'Premium'], rows: [['Acil tedavi ve nakil', true, true, true], ['Bagaj', false, true, true], ['Seyahat iptali', false, true, true], ['Kış sporları', false, false, true]] },
    faq: [['Poliçe vize başvurusunda geçerli mi?', 'Evet, Schengen vize başvurularında istenen asgari teminatları karşılar.'], ['Seyahatim uzarsa ne olur?', 'Poliçe süresini müşteri panelinden veya müşteri hizmetlerimizden uzatabilirsiniz.']]
  }
];

const corporate = [
  ['İşyeri Sigortası', 'Bina, makine, emtia ve demirbaşlarınızı yangın, hırsızlık ve doğal afetlere karşı koruyun.', 'building'],
  ['Nakliyat Sigortası', 'Yurt içi ve uluslararası taşımalarda emtianızı güvence altına alın.', 'truck'],
  ['Grup Sağlık Sigortası', 'Çalışanlarınıza ve ailelerine özel sağlık güvencesi sunun.', 'users'],
  ['Sorumluluk Sigortaları', 'İşveren, üçüncü şahıs ve mesleki sorumluluk riskleriniz için.', 'scale'],
  ['Mühendislik Sigortaları', 'İnşaat, montaj ve makine kırılması riskleri için.', 'gear'],
  ['Siber Risk Sigortası', 'Veri ihlali ve siber saldırı kaynaklı zararlar için.', 'laptop']
];

const homeFaq = [
  ['Online teklif almak ücretli mi?', 'Hayır. Teklif almak ücretsizdir ve sizi herhangi bir satın alma yükümlülüğü altına sokmaz.'],
  ['Teklifim ne kadar süre geçerli?', 'Teklifler ürüne göre değişmekle birlikte genellikle 15 gün geçerlidir. Teklifinizi e-postanıza gönderip daha sonra devam edebilirsiniz.'],
  ['Ödememi taksitle yapabilir miyim?', 'Evet. Ürüne ve paket seçimine göre kredi kartınıza 12 aya varan taksit seçenekleri sunulur.'],
  ['Poliçemi nereden görebilirim?', 'Poliçeniz satın alma sonrası e-postanıza iletilir; ayrıca Müşteri Paneli\'nden tüm poliçelerinize ulaşabilirsiniz.'],
  ['Kişisel verilerim nasıl korunuyor?', 'Verileriniz KVKK kapsamında, şifreli bağlantı üzerinden iletilir ve yalnızca teklif ve poliçe işlemleriniz için kullanılır.']
];

const articles = [
  {
    slug: 'trafik-sigortasi-basamak-nedir', category: 'Trafik Sigortası', products: ['trafik'], readTime: 4,
    title: 'Trafik sigortası basamak sistemi nedir, priminizi nasıl etkiler?',
    excerpt: 'Hasarsızlık basamağınız trafik sigortası priminizi doğrudan etkiler. Basamakların nasıl yükseldiğini ve düştüğünü sade bir dille anlatıyoruz.',
    author: 'Sigorta Uzmanı (demo)', updated: '1 Aralık 2026', updatedIso: '2026-12-01',
    body: `<h2>Basamak sistemi nasıl çalışır?</h2><p>Trafik sigortasında sürücüler hasar geçmişlerine göre basamaklara ayrılır. İlk kez sigorta yaptıran araçlar başlangıç basamağından başlar. Hasarsız geçen her poliçe döneminin sonunda basamak bir üst seviyeye çıkar ve prim indirimi artar.</p><h2>Hasar olursa ne olur?</h2><p>Kusurlu olduğunuz ve sigortanızdan ödeme yapılan her hasar, bir sonraki dönemde basamağınızın düşmesine neden olabilir. Bu da priminizin artması anlamına gelir.</p><h2>Basamağımı nasıl öğrenirim?</h2><p>Teklif sırasında plakanız ve kimlik bilginizle basamak bilginiz otomatik olarak sorgulanır; ayrıca bir işlem yapmanız gerekmez.</p>`,
    faq: [['Araç değiştirirsem basamağım korunur mu?', 'Belirli koşullar altında hasarsızlık hakkınız yeni aracınıza aktarılabilir.']]
  },
  {
    slug: 'dask-zorunlu-mu', category: 'DASK', products: ['dask', 'konut'], readTime: 3,
    title: 'DASK zorunlu mu? Zorunlu deprem sigortası hakkında bilmeniz gerekenler',
    excerpt: 'Zorunlu deprem sigortası kimler için zorunludur, neyi kapsar, neyi kapsamaz? Konut sigortasıyla farkını öğrenin.',
    author: 'Sigorta Uzmanı (demo)', updated: '28 Kasım 2026', updatedIso: '2026-11-28',
    body: `<h2>Kimler için zorunlu?</h2><p>Tapuya kayıtlı meskenler için zorunlu deprem sigortası yaptırılması gerekir. Tapu işlemleri ile elektrik ve su aboneliklerinde geçerli bir poliçe istenir.</p><h2>Neyi kapsar?</h2><p>Bina, deprem ve deprem kaynaklı yangın, infilak, tsunami ve yer kaymasına karşı yasal limitler dahilinde güvence altına alınır.</p><h2>Neyi kapsamaz?</h2><p>Ev eşyaları, kira kaybı gibi zararlar kapsam dışındadır. Bunlar için konut sigortası tercih edilmelidir.</p>`
  },
  {
    slug: 'kasko-mu-trafik-sigortasi-mi', category: 'Kasko', products: ['kasko', 'trafik'], readTime: 5,
    title: 'Kasko ile trafik sigortası arasındaki fark nedir?',
    excerpt: 'Biri zorunlu, diğeri isteğe bağlı. Trafik sigortası karşı tarafı, kasko ise kendi aracınızı korur. Hangi durumda hangisine ihtiyacınız olduğunu anlatıyoruz.',
    author: 'Sigorta Uzmanı (demo)', updated: '20 Kasım 2026', updatedIso: '2026-11-20',
    body: `<h2>Trafik sigortası kimi korur?</h2><p>Trafik sigortası, kazada karşı tarafa verdiğiniz zararları karşılar. Kendi aracınızdaki hasarı karşılamaz.</p><h2>Kasko kimi korur?</h2><p>Kasko, kendi aracınızda oluşan hasarları; çarpma, hırsızlık, doğal afet gibi risklere karşı güvence altına alır.</p><h2>Hangisini seçmeliyim?</h2><p>Trafik sigortası yasal olarak zorunludur. Kasko ise aracınızın değerini korumak isteyenler için önerilir. İkisini birlikte yaptırmak en geniş korumayı sağlar.</p>`
  },
  {
    slug: 'tamamlayici-saglik-sigortasi-nedir', category: 'Sağlık', products: ['saglik'], readTime: 4,
    title: 'Tamamlayıcı sağlık sigortası nedir, kimler yaptırabilir?',
    excerpt: 'SGK anlaşmalı özel hastanelerde fark ücreti ödemeden tedavi olmanın yolu. Kapsam, koşullar ve dikkat edilmesi gerekenler.',
    author: 'Sağlık Sigortası Uzmanı (demo)', updated: '15 Kasım 2026', updatedIso: '2026-11-15',
    body: `<h2>Nasıl çalışır?</h2><p>Tamamlayıcı sağlık sigortası, SGK ile anlaşmalı özel hastanelerde oluşan fark ücretlerini karşılar. Tedavi masrafının bir kısmını SGK, kalan farkı sigorta şirketi öder.</p><h2>Kimler yaptırabilir?</h2><p>SGK kapsamında olan ve yaş sınırına uyan herkes başvurabilir. Başvuru sırasında sağlık beyanı alınır.</p>`
  },
  {
    slug: 'hasar-aninda-yapilacaklar', category: 'Hasar', products: ['kasko', 'trafik'], readTime: 3,
    title: 'Kaza anında yapılması gerekenler: adım adım kontrol listesi',
    excerpt: 'Kaza sonrası panik yapmadan izlemeniz gereken adımlar, tutanak ve hasar ihbarı süreci.',
    author: 'Hasar Uzmanı (demo)', updated: '10 Kasım 2026', updatedIso: '2026-11-10',
    body: `<h2>1. Güvenliği sağlayın</h2><p>Yaralı varsa 112'yi arayın, aracınızı güvenli bir alana alın ve reflektör koyun.</p><h2>2. Belgelendirin</h2><p>Kaza tespit tutanağını eksiksiz doldurun; hasar, plakalar ve olay yerinin fotoğraflarını çekin.</p><h2>3. Hasarı bildirin</h2><p>Online hasar ihbar formunu kullanın veya destek hattımızı arayın.</p>`
  }
];

const legal = {
  kvkk: [
    'Bu metin demo amaçlı bir yer tutucudur. Yayın öncesinde şirketin hukuk ve uyum birimi tarafından hazırlanan güncel aydınlatma metni ile değiştirilecektir.',
    '## Veri sorumlusu', 'Arıbaş Sigorta, 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında veri sorumlusudur.',
    '## İşlenen kişisel veriler', 'Kimlik, iletişim, araç, adres, sağlık (yalnızca sağlık ürünlerinde ve açık rıza ile) ve işlem güvenliği verileri.',
    '## İşleme amaçları', 'Teklif hazırlanması, poliçe düzenlenmesi, hasar süreçlerinin yürütülmesi, yasal yükümlülüklerin yerine getirilmesi ve onay verilmesi halinde pazarlama faaliyetleri.',
    '## Haklarınız', 'KVKK 11. madde kapsamındaki haklarınızı kullanmak için bize başvurabilirsiniz.'
  ],
  cookies: [
    'Bu metin demo amaçlı bir yer tutucudur.',
    '## Zorunlu çerezler', 'Sitenin çalışması ve güvenliği için gereklidir; onay gerektirmez.',
    '## Analitik çerezler', 'Ziyaret istatistiklerini ölçmek ve siteyi iyileştirmek için kullanılır; yalnızca onayınızla çalışır.',
    '## Pazarlama çerezleri', 'Size uygun reklam ve kampanyalar göstermek için kullanılır; yalnızca onayınızla çalışır.',
    '## Tercihlerinizi değiştirme', 'Sayfanın alt kısmındaki “Çerez Tercihleri” bağlantısından tercihlerinizi istediğiniz zaman güncelleyebilirsiniz.'
  ]
};

// ---------------------------------------------------------------
// Kurumsal içerik – yönetim panelinden düzenlenebilir alanların
// VARSAYILAN değerleri. Panelde yapılan değişiklikler bunların üzerine yazılır.
// ---------------------------------------------------------------
const about = {
  title: 'Hakkımızda',
  intro: 'Arıbaş Sigorta, Aksaray’da bireysel ve kurumsal müşterilerine doğru teminatı doğru fiyatla sunmak için kurulmuş bağımsız bir sigorta acentesidir. Birlikte çalıştığımız sigorta şirketleriyle, ihtiyacınızı dinleyip seçenekleri sade bir dille karşılaştırıyor; poliçe öncesinde ve hasar anında yanınızda oluyoruz.',
  vision: 'Türkiye’de sigortayı herkes için anlaşılır, erişilebilir ve güvenilir kılan; dijital kanalları ile insan odaklı hizmeti bir araya getiren öncü sigorta acentelerinden biri olmak.',
  mission: 'Müşterilerimizin risklerini doğru analiz ederek, birlikte çalıştığımız sigorta şirketlerinin en uygun teklif ve teminatlarını şeffaf biçimde sunmak; poliçe sürecinden hasar ödemesine kadar her adımda hızlı, ulaşılabilir ve çözüm odaklı destek vermek.',
  values: [
    'Şeffaflık: Fiyatı ve teminatı açıkça gösteririz.',
    'Güven: Her önerimizin arkasında dururuz.',
    'Erişilebilirlik: Telefonda, WhatsApp’ta ve dijitalde yanınızdayız.',
    'Uzmanlık: Doğru teminatı doğru fiyatla eşleştiririz.'
  ]
};

// Öne çıkan anlaşmalı şirketler – demodaki online teklifler bu şirketlerle kurgulanmıştır (src/assets/pricing.js).
const partners = [
  { name: 'Quick Sigorta', desc: 'Trafik, kasko, konut, DASK, sağlık ve seyahat ürünlerinde online teklif.', branches: 'Trafik, Kasko, Konut, DASK, Sağlık, Seyahat', logo: '' },
  { name: 'HDI Sigorta', desc: 'Bireysel ve kurumsal hayat dışı ürünlerde online teklif.', branches: 'Trafik, Kasko, Konut, DASK, Sağlık, İşyeri', logo: '' }
];

// Birlikte çalışılan sigorta şirketleri (kaynak: instagram.com/aribassigorta profil açıklaması).
// Hayat/emeklilik şirketi eklemek için group: 'hayat' kullanın; ilgili bölüm kendiliğinden görünür.
const companies = ['Ak Sigorta', 'Allianz Sigorta', 'Anadolu Sigorta', 'AXA Sigorta', 'Doğa Sigorta', 'HDI Sigorta', 'Hepiyi Sigorta',
  'Magdeburger Sigorta', 'Ray Sigorta', 'Sompo Sigorta', 'Quick Sigorta', 'Türkiye Sigorta', 'Ankara Sigorta', 'Zurich Sigorta']
  .map(name => ({ name, group: 'hayat-disi', logo: '' }));

module.exports = { brand, icons, products, corporate, homeFaq, articles, legal, about, partners, companies };
