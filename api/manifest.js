/* =====================================================================
 * Manifest PWA dinamis (khusus hosting Vercel) — v1.2.1
 * Alamat tetap /manifest.webmanifest (diarahkan ke sini oleh vercel.json).
 * Nama aplikasi & warna mengikuti Pengaturan → Tampilan & Klasemen, jadi:
 *  - HP yang BARU memasang portal langsung mendapat nama terbaru;
 *  - Chrome Android yang sudah memasang akan mendeteksi perubahan nama dan
 *    menawarkan pembaruan (persetujuan pengguna diatur oleh Chrome, bukan aplikasi).
 * Apps Script belum diatur (config.js masih contoh) → manifest bawaan di bawah.
 * Apps Script sudah diatur tetapi sedang gagal menjawab → 503 tanpa cache, sehingga CDN Vercel
 * tetap menyajikan manifest terakhir yang benar dan Chrome tidak pernah melihat "nama berubah
 * kembali ke bawaan" hanya karena gangguan sesaat.
 * Tidak ada rahasia di berkas ini: hanya membaca pengaturan PUBLIK (pub.boot).
 * ===================================================================== */
const BAWAAN = {
  name: 'Reward Reels SHAHIB IbadTour',
  short_name: 'Reward Reels',
  description: 'Portal Member & Leaderboard Reward Content Reels SHAHIB IbadTour',
  start_url: './index.html#/tugas',
  scope: './',
  display: 'standalone',
  orientation: 'portrait',
  background_color: '#0E0E10',
  theme_color: '#0E0E10',
  lang: 'id',
  icons: [
    { src: 'assets/ikon/ikon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'assets/ikon/ikon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'assets/ikon/ikon-512-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ],
  shortcuts: [
    { name: 'Lapor Reels', url: './index.html#/tugas', icons: [{ src: 'assets/ikon/ikon-192.png', sizes: '192x192' }] },
    { name: 'Leaderboard', url: './index.html#/peringkat', icons: [{ src: 'assets/ikon/ikon-192.png', sizes: '192x192' }] }
  ]
};
const POLA_GAS = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{10,}\/exec$/;
const gasSah = u => POLA_GAS.test(u || '') && !/GANTI|XXXX|CONTOH/i.test(u);   // contoh di config.js = belum diatur

/** Nama pendek di bawah ikon HP (±15 huruf, dipotong per kata) */
function namaPendek(n) {
  n = String(n || '').trim(); if (n.length <= 15) return n;
  let o = '';
  for (const k of n.split(/\s+/)) { if ((o + ' ' + k).trim().length > 15) break; o = (o + ' ' + k).trim(); }
  return o || n.slice(0, 15);
}
function bersih(t, maks) { return String(t || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, maks); }
async function ambil(url, opsi, ms) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
  try { return await fetch(url, Object.assign({ signal: ctl.signal, redirect: 'follow' }, opsi)); } finally { clearTimeout(t); }
}
/** URL /exec: dari Environment Variable GAS_URL (opsional) atau dari js/config.js situs ini */
async function urlGas(req) {
  if (gasSah(process.env.GAS_URL)) return process.env.GAS_URL;
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
  if (!/^[A-Za-z0-9.-]+(:\d+)?$/.test(host)) return '';
  const proto = /^(localhost|127\.)/.test(host) ? 'http' : 'https';
  const r = await ambil(proto + '://' + host + '/js/config.js', {}, 4000);
  if (!r.ok) return '';
  const m = (await r.text()).match(/GAS_URL\s*:\s*['"]([^'"]+)['"]/);
  return m && gasSah(m[1]) ? m[1] : '';
}

module.exports = async function manifest(req, res) {
  const m = JSON.parse(JSON.stringify(BAWAAN));
  let ok = false, gas = '';
  try {
    gas = await urlGas(req);
    if (gas) {
      const r = await ambil(gas, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'pub.boot', payload: {}, token: '' }) }, 9000);
      const j = r.ok ? await r.json() : null, app = j && j.ok && j.data && j.data.app;
      if (app) {
        const nama = bersih(app.APP_NAMA, 60), sub = bersih(app.APP_SUB, 80);
        if (nama) { m.name = nama; m.short_name = namaPendek(nama); m.description = sub ? nama + ' — ' + sub : nama; }
        if (/^#[0-9a-f]{6}$/i.test(app.WARNA_UTAMA || '')) { m.background_color = app.WARNA_UTAMA; m.theme_color = app.WARNA_UTAMA; }
        ok = true;
      }
    }
  } catch (e) { /* jaringan/Apps Script bermasalah */ }
  if (gas && !ok) {                                      // gangguan sesaat: jangan sajikan nama bawaan
    res.statusCode = 503;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Retry-After', '60');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.end('Pengaturan aplikasi sedang tidak bisa dibaca. Coba lagi sebentar.');
  }
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  /* Peramban selalu bertanya ulang; CDN Vercel menyimpan 5 menit dan tetap memakai salinan lama bila
   * Apps Script sedang gangguan (stale-if-error). Belum diatur: cache singkat. */
  res.setHeader('Cache-Control', ok ? 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400, stale-if-error=604800' : 'public, max-age=0, s-maxage=60');
  res.end(JSON.stringify(m, null, 2));
};
