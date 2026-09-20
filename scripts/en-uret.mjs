/**
 * en-uret.mjs — Derleme sonrasi calisir:
 * dist/index.html'i okur, gomulu EN sozlugunu uygulayarak
 * dist/en/index.html olarak GERCEK statik Ingilizce sayfa uretir.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { parse } from 'node-html-parser';

const kaynak = 'dist/index.html';
let html = readFileSync(kaynak, 'utf-8');

/* 1) Gomulu EN sozlugunu yakala */
const m = html.match(/var EN = (\{[\s\S]*?\});/);
if (!m) throw new Error('EN sozlugu bulunamadi');
const EN = JSON.parse(m[1]);

/* 2) DOM'u parse et ve metinleri degistir */
const kok = parse(html);

for (const el of kok.querySelectorAll('[data-i18n]')) {
  const k = el.getAttribute('data-i18n');
  if (EN[k] !== undefined) el.innerHTML = EN[k];
}
for (const el of kok.querySelectorAll('[data-i18n-ph]')) {
  const k = el.getAttribute('data-i18n-ph');
  if (EN[k] !== undefined) el.setAttribute('placeholder', EN[k]);
}

/* 3) Belge duzeyi ayarlar */
kok.querySelector('html').setAttribute('lang', 'en');

const basliklar = {
  title: 'Sky Enerji Engineering | Construction, Urban Renewal & Meter Reading Services',
  desc: 'Sky Enerji (Sky Energy) — residential construction, urban renewal, electricity-water-gas meter reading services and renewable energy consultancy in Istanbul since 2001. Based in Üsküdar.',
};
kok.querySelector('title').set_content(basliklar.title);

const ayarla = (sec, attr, deger) => {
  const el = kok.querySelector(sec);
  if (el) el.setAttribute(attr, deger);
};
ayarla('meta[name="description"]', 'content', basliklar.desc);
ayarla('link[rel="canonical"]', 'href', 'https://www.skyenerji.com/en/');
ayarla('meta[property="og:title"]', 'content', basliklar.title);
ayarla('meta[property="og:description"]', 'content', basliklar.desc);
ayarla('meta[property="og:url"]', 'content', 'https://www.skyenerji.com/en/');
ayarla('meta[property="og:locale"]', 'content', 'en_US');
ayarla('meta[property="og:locale:alternate"]', 'content', 'tr_TR');
ayarla('meta[name="twitter:title"]', 'content', basliklar.title);
ayarla('meta[name="twitter:description"]', 'content', basliklar.desc);

/* 4) Dil baglantilari: EN sayfada EN aktif */
const trLink = kok.querySelector('a[data-lang-link="tr"]');
const enLink = kok.querySelector('a[data-lang-link="en"]');
if (trLink) trLink.classList.remove('active');
if (enLink) enLink.classList.add('active');

/* 5) Kariyer formu donus adresi EN sayfaya isaret etsin (JS kapali yedek yol) */
const next = kok.querySelector('input[name="_next"]');
if (next) next.setAttribute('value', 'https://www.skyenerji.com/en/?basvuru=ok');

/* 5b) Proje detay baglantilari EN rotalarina isaret etsin */
const slugEsleme = {
  'hamidiye-konutlari': 'hamidiye-residences',
  'sayac-okuma-hizmetleri': 'meter-reading-operations',
  'kartepe-cristal-hotel': 'kartepe-cristal-hotel',
  'sema-apartmani': 'sema-apartment',
};
for (const a of kok.querySelectorAll('a.proje-detay-link')) {
  const href = a.getAttribute('href') || '';
  const slug = href.split('/').filter(Boolean).pop();
  if (slugEsleme[slug]) a.setAttribute('href', `/en/projects/${slugEsleme[slug]}`);
}

/* 6) Yaz */
mkdirSync('dist/en', { recursive: true });
writeFileSync('dist/en/index.html', kok.toString(), 'utf-8');
console.log('dist/en/index.html uretildi (gercek statik Ingilizce sayfa)');
