/**
 * guvenlik-basliklari.mjs — Derleme sonrasi calisir.
 *
 * Uretilen HTML'deki satir ici <script> bloklarinin SHA-256 ozetlerini
 * hesaplar ve bunlari iceren bir Content-Security-Policy ile birlikte
 * tum guvenlik basliklarini dist/_headers dosyasina yazar.
 *
 * Hash tabanli CSP, 'unsafe-inline'a gerek birakmadan yalnizca bizim
 * yazdigimiz scriptlerin calismasina izin verir; sayfaya sonradan
 * enjekte edilen bir script (XSS) tarayici tarafindan engellenir.
 */
import { readdirSync, statSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { createHash } from 'node:crypto';

const KOK = 'dist';

/* ---- 1) Tum HTML dosyalarindaki satir ici scriptlerin ozetini cikar ---- */
function htmlBul(dizin, liste = []) {
  for (const ad of readdirSync(dizin)) {
    const yol = join(dizin, ad);
    if (statSync(yol).isDirectory()) htmlBul(yol, liste);
    else if (extname(ad) === '.html') liste.push(yol);
  }
  return liste;
}

const ozetler = new Set();
for (const sayfa of htmlBul(KOK)) {
  const html = readFileSync(sayfa, 'utf-8');
  for (const m of html.matchAll(/<script(?![^>]*\ssrc=)([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const nitelikler = m[1] || '';
    const icerik = m[2];
    if (!icerik.trim()) continue;
    /* JSON-LD calistirilmaz; CSP kapsamina girmez, ozet gerekmez */
    if (/application\/ld\+json/i.test(nitelikler)) continue;
    ozetler.add("'sha256-" + createHash('sha256').update(icerik, 'utf8').digest('base64') + "'");
  }
}

/* ---- 2) CSP kurallari ---- */
const csp = [
  "default-src 'self'",
  `script-src 'self' https://static.cloudflareinsights.com ${[...ozetler].join(' ')}`,
  "style-src 'self' 'unsafe-inline'",          // Astro kapsamli stilleri satir ici uretir
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self' https://api.web3forms.com https://formsubmit.co https://cloudflareinsights.com",
  "form-action 'self' https://formsubmit.co",  // kariyer formu klasik gonderim
  "frame-src https://maps.google.com https://www.google.com",
  "frame-ancestors 'none'",                    // clickjacking korumasi
  "base-uri 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join('; ');

/* ---- 3) Onbellek kurallarini koru, guvenlik basliklarini ekle ---- */
const onbellek = existsSync('public/_headers') ? readFileSync('public/_headers', 'utf-8').trim() : '';

const govde = `# ===== Guvenlik basliklari (OWASP A05: Security Misconfiguration) =====
/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload
  X-Content-Type-Options: nosniff
  X-Frame-Options: DENY
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
  Cross-Origin-Opener-Policy: same-origin
  Cross-Origin-Resource-Policy: same-origin
  X-XSS-Protection: 0

${onbellek}
`;

writeFileSync(join(KOK, '_headers'), govde, 'utf-8');
console.log(`guvenlik-basliklari: ${ozetler.size} script ozeti ile CSP yazildi -> dist/_headers`);
