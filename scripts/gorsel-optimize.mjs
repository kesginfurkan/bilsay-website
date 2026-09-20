/**
 * gorsel-optimize.mjs — Derleme sonrasi calisir:
 *  1) dist/assets altindaki tum JPG/PNG dosyalarini WebP'ye cevirir
 *  2) Uretilen HTML dosyalarindaki <img src> degerlerini .webp'ye gunceller
 *  3) Her <img> etiketine gercek width/height ekler (layout kaymasini onler)
 * Orijinal JPG/PNG dosyalari korunur (og:image ve sosyal paylasim icin).
 */
import { readdirSync, statSync, readFileSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import sharp from 'sharp';

const KOK = 'dist';
const KALITE = 78;

/* ---- 1) Gorselleri tara ve WebP uret ---- */
function gorselleriBul(dizin, liste = []) {
  for (const ad of readdirSync(dizin)) {
    const yol = join(dizin, ad);
    if (statSync(yol).isDirectory()) gorselleriBul(yol, liste);
    else if (/\.(jpe?g|png)$/i.test(ad)) liste.push(yol);
  }
  return liste;
}

const olculer = new Map(); // "/assets/x.jpg" -> {w, h, webp}
let kazanc = 0;

for (const yol of gorselleriBul(join(KOK, 'assets'))) {
  const webpYol = yol.replace(/\.(jpe?g|png)$/i, '.webp');
  const girdi = sharp(yol);
  const meta = await girdi.metadata();
  await girdi.webp({ quality: KALITE, effort: 5 }).toFile(webpYol);

  const eski = statSync(yol).size;
  const yeni = statSync(webpYol).size;
  kazanc += eski - yeni;

  const webUrl = '/' + yol.split('/').slice(1).join('/');
  olculer.set(webUrl, {
    w: meta.width,
    h: meta.height,
    webp: webUrl.replace(/\.(jpe?g|png)$/i, '.webp'),
    eski, yeni,
  });
}

/* ---- 2) HTML dosyalarini gunceller ---- */
function htmlBul(dizin, liste = []) {
  for (const ad of readdirSync(dizin)) {
    const yol = join(dizin, ad);
    if (statSync(yol).isDirectory()) htmlBul(yol, liste);
    else if (extname(ad) === '.html') liste.push(yol);
  }
  return liste;
}

let guncellenen = 0;
for (const sayfa of htmlBul(KOK)) {
  let html = readFileSync(sayfa, 'utf-8');
  const once = html;

  html = html.replace(/<img\b[^>]*>/gi, (etiket) => {
    const m = etiket.match(/src="([^"]+\.(?:jpe?g|png))"/i);
    if (!m) return etiket;
    const bilgi = olculer.get(m[1]);
    if (!bilgi) return etiket;

    let yeni = etiket.replace(m[0], `src="${bilgi.webp}"`);
    if (!/\swidth=/i.test(yeni)) {
      yeni = yeni.replace(/<img\b/i, `<img width="${bilgi.w}" height="${bilgi.h}"`);
    }
    return yeni;
  });

  if (html !== once) {
    writeFileSync(sayfa, html, 'utf-8');
    guncellenen++;
  }
}

const kb = (b) => (b / 1024).toFixed(0);
console.log(
  `gorsel-optimize: ${olculer.size} gorsel WebP'ye cevrildi, ` +
  `${guncellenen} HTML guncellendi, ~${kb(kazanc)} KB kazanc`
);
