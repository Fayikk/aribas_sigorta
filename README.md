# Arıbaş Sigorta – Web Sitesi Demosu

Sigorta şirketi için hazırlanan analiz dokümanındaki gereksinimlere göre hazırlanmış, müşteriye gösterilebilir tasarım ve fonksiyon demosu. Veritabanı yoktur; tüm veriler örnek (dummy) veridir.

## Vercel'e yükleme

**Seçenek A – Vercel arayüzü (önerilen)**
1. Bu `aribas_sigorta` klasörünü bir GitHub deposuna yükleyin (klasörün kendisi ya da depo kökü olarak).
2. vercel.com → **Add New → Project** → depoyu seçin.
3. Klasör depo içinde bir alt klasörse **Root Directory** olarak `aribas_sigorta` seçin.
4. Framework Preset: **Other**. Diğer ayarlar `vercel.json` içinden otomatik okunur → **Deploy**.

**Seçenek B – Vercel CLI**
```bash
cd aribas_sigorta
npx vercel        # önizleme
npx vercel --prod # canlı
```

## Yerelde çalıştırma
```bash
cd aribas_sigorta
npm run dev       # http://localhost:3000  (yerelde ek paket gerekmez, Node 20+)
```

## Demo senaryoları
| Senaryo | Nereden | Not |
|---|---|---|
| Online teklif → ödeme → poliçe | Ana sayfa hızlı teklif kutusu veya `/teklif-al` | Test T.C. kimlik no: **10000000146**, SMS kodu: **123456** |
| Sağlık: danışman onaylı akış | `/teklif-al?urun=saglik` | Ödeme yerine danışman görüşmesi talebi |
| Yarım kalan teklife dönüş | Teklifleri görüp çıkın, ana sayfaya dönün | “Kaldığım yerden devam et” kutusu |
| WhatsApp yönlendirme | Sağ alttaki WhatsApp butonu | Konu → detay → mesaj önizleme → wa.me (0532 516 74 78) |
| Sizi arayalım | Sağ alttaki buton | Lead puanlama ile kayıt |
| Hasar ihbarı ve dosya takibi | `/hasar` | Dosya no ile durum sorgulama |
| Müşteri paneli | `/musteri-paneli` | Yenileme uyarısı, ek ürün önerisi, İYS izinleri |
| Kurumsal talep | `/kurumsal` | Detaylı lead formu |
| Çerez onayı | İlk ziyaret | Kategori bazlı tercih |
| Çok şirketli teklif | `/teklif-al` 3. adım | Quick Sigorta ve HDI Sigorta teklifleri yan yana, şirket filtresi, "diğer şirketlerden fiyat iste" |
| Hakkımızda / Vizyon / Misyon | `/hakkimizda` | Yönetim panelinden düzenlenir |
| Sigorta şirketlerimiz | `/sigorta-sirketleri` | Online teklif alınan şirketler + birlikte çalışılan 14 şirket |
| Yönetim paneli | `/yonetim` (alt bilgide "Personel girişi") | Giriş bilgileri hazır doldurulmuştur |

## Yönetim paneli (demo)

- Adres: `/yonetim`. Demo girişi: `yonetici@aribassigorta.demo` / `demo1234`. Rol seçimi giriş ekranındadır.
- Roller: Yönetici (tüm menüler), Satış temsilcisi, Hasar sorumlusu, İçerik editörü. Her rol yalnızca kendi menülerini görür.
- Menüler: teklif talepleri (fiyat girme, durum güncelleme, iptal/iade), poliçe belgesi yükleme (müşteri panelinde indirilebilir), hasar ihbarları, geri arama, yenileme hatırlatmaları (30/15/3 gün), KVKK/İYS onay kayıtları, Excel (CSV) dışa aktarma, Hakkımızda/vizyon/misyon, anlaşmalı şirketler (logo yükleme), çalıştığımız şirketler.
- Veritabanı yoktur. Sitedeki formlar ve paneldeki değişiklikler **o tarayıcıda** saklanır. Başka bir cihazda varsayılan içerik görünür. "Demo verisini sıfırla" düğmesi her şeyi başa döndürür.

## Mail takibi (kim ilgilendi?)

Panel: `/yonetim#takip` (Yönetici rolü). Menü normal `/yonetim` girişinde görünmez; veriler takip anahtarı olmadan okunamaz. Panelin demo girişi herkese açık olduğu için bu koruma gereklidir.

**Vercel'de bir kez yapılacaklar**
1. Proje → **Storage → Create → Blob**, erişim türü **Private** → projeye bağlayın. Kayıtlar burada tek bir `mail-takip.json` dosyasında durur.
2. Yeniden yayınlayın (Redeploy).

**Kullanım:** Maildeki demo bağlantısını `https://alan-adiniz/?trackingEmail=kisi@firma.com` biçiminde yazın. Ziyaretçi ana sayfaya gelir, e-postası kendiliğinden kaydedilir; önceden tanımlama gerekmez.

**Ne kaydedilir:** e-posta, tıklama, zaman, cihaz türü. Gezilen sayfalar ve işlemler yalnızca ziyaretçi analitik çerezlere izin verirse kaydedilir. IP adresi saklanmaz.

Anahtarın yalnızca özeti `api/takip.js` içindedir; değiştirme komutu aynı dosyada yazar. Yerelde kayıt dosyası `data/mail-takip.json` (git'e girmez).

## Dış servis bağlantısı (entegrasyon gösterimi)
`api/` klasöründeki fonksiyonlar, analizdeki entegrasyon katmanını temsil eder:

| Uç nokta | Görev | Gerçek sistemde |
|---|---|---|
| `POST /api/quote` | Teklif ve paket fiyatları | KPS, SBM, UAVT sorguları + çekirdek sistem fiyatlama |
| `POST /api/lead` | Tüm formlar tek lead modeli, puanlama | CRM + İYS kaydı + dağıtım kuralları |
| `POST /api/otp` | SMS doğrulama (demo kodu 123456) | SMS sağlayıcı |
| `POST /api/policy` | Poliçe üretimi | Banka 3D Secure dönüşü + çekirdek sistem |

**Canlı entegrasyon denemesi:** Vercel proje ayarlarında `LEAD_WEBHOOK_URL` ortam değişkenine bir webhook adresi (ör. CRM veya otomasyon aracı) girerseniz, oluşan tüm lead, teklif ve poliçe olayları JSON olarak bu adrese iletilir. T.C. kimlik numaraları loglarda maskelenir.

## Ölçümleme
Tüm önemli adımlar `window.dataLayer`'a olay olarak yazılır (tarayıcı konsolunda `[ölçümleme]` olarak görülebilir): `quote_start`, `quote_step`, `lead_submit`, `otp_verified`, `quote_view`, `package_select`, `begin_checkout`, `purchase`, `whatsapp_topic`, `whatsapp_redirect`, `consent_update` vb. Kampanya parametreleri (UTM, gclid) otomatik yakalanıp lead kayıtlarına eklenir.

## SEO
- Her sayfada başlık, açıklama, canonical ve Open Graph etiketleri
- Yapılandırılmış veri: kurum bilgisi, SSS, sayfa yolu, hizmet, makale
- Otomatik `sitemap.xml` ve `robots.txt` (teklif ve panel sayfaları indekslenmez)
- Temiz URL yapısı: `/kasko`, `/trafik-sigortasi`, `/blog/dask-zorunlu-mu`

Site adresi build sırasında Vercel'den otomatik alınır; özel alan adı için `SITE_URL` ortam değişkenini tanımlayın.

## İçeriği / markayı değiştirme
Marka adı, telefon, WhatsApp numarası, ürün metinleri, SSS ve blog içerikleri tek dosyadadır: `src/content.js`. Değişiklikten sonra `npm run build`.

## Klasör yapısı
```
api/              Sunucu fonksiyonları (teklif, lead, otp, poliçe)
scripts/build.js  Statik sayfa üretici
scripts/dev.js    Yerel sunucu
src/content.js    Tüm içerik ve marka ayarları
src/assets/       CSS, istemci JS, fiyatlama mantığı, logo ve ikonlar (img/)
src/brand/        Orijinal logo dosyası
public/           Üretilen site (build çıktısı)
```
