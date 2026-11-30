# Reward Content Reels — SHAHIB IbadTour

Portal member, leaderboard, dan Admin Console untuk program **syiar Reels** SHAHIB IbadTour (v1.4.0). Member mengunduh materi video harian, memposting di WA Story, lalu melapor dengan screenshot. Admin memverifikasi laporan dan poin terkumpul otomatis. Poin bisa ditukar hadiah lewat WhatsApp.

- **Portal Member**: `index.html`. Mobile-first (360–420 px) sampai desktop, bisa dipasang sebagai aplikasi (PWA).
- **Admin Console**: `admin.html`.
- **Backend**: Google Apps Script sebagai REST API, database di Google Sheets, screenshot di Google Drive. Berkas `.gs` **tidak** ada di repo ini.

## Fitur utama

**Portal Member**
- Masuk tanpa password: cari nama atau Magic Link WhatsApp. Verifikasi 4 digit WA bisa diaktifkan.
- Tab **Tugas & Portal**: banner promo dengan hitung mundur, saldo (odometer), peringkat, progres ke hadiah target, materi hari ini (video 9:16, unduh, salin caption), dan status laporan hari ini.
- Tombol **🚀 Lapor Reels**: bottom sheet, kompresi screenshot di HP (< 300 KB), viewers, dan pertanyaan tambahan.
- **Leaderboard**: podium 3 besar, filter Semua Waktu / Bulan Ini / Minggu Ini, posisi Anda. Nama bisa disamarkan; nomor WA dan email tidak pernah tampil.
- **Reward**: katalog hadiah, klaim dengan kode `#CLM-SHB-xxx`, lalu lanjut ke WhatsApp admin.
- **Buku Kas Poin** & riwayat laporan, tema terang/gelap, dan opsi kurangi animasi.
- Pembeda jelas **Saldo Poin Aktif** (untuk tukar hadiah) dan **Total Poin Syiar** (untuk peringkat).
- Gambar latar pita hero per halaman yang diatur Admin, dengan lapisan gelap otomatis agar teks tetap terbaca.
- **Materi**: kumpulan semua materi yang pernah diunggah (cari, filter, putar, unduh, salin caption, lapor).
- **Tugas Tambahan**: tugas opsional berpoin (follow, subscribe, bagikan, testimoni) dengan bukti screenshot/link/teks.
- **Scene video** di halaman Masuk: sampul YouTube Shorts / Instagram / TikTok / Drive yang bergulir otomatis, diputar di pop-up.
- **Biodata Saya** di Profil (isian yang diizinkan Admin).

**Admin Console**
- Dashboard: KPI, grafik tren, donut status, antrean, Top 5.
- Verifikasi Cepat: grid/tabel, setujui massal yang normal, tolak dengan alasan cepat.
- Input Laporan Manual: satuan atau massal 3 langkah, mencegah duplikat.
- Penyesuaian Poin, Pengaturan Poin & Promo (override per video > promo > standar), Katalog Hadiah, Klaim Reward (batal = poin & stok kembali).
- Materi Video Reels (thumbnail otomatis dari video / pilih frame / unggah), Tugas Tambahan (verifikasi bukti), Kelola Member (No. Member manual, biodata dinamis, poin selamat datang opsional, Magic Link, leaderboard on/off, aksi massal), CRM Kontak (Nama · Email · WA, tag, opt-out, timeline).
- Aturan Lapor & Waktu, Pusat WhatsApp (Fonnte: notifikasi otomatis, blast, **Pengiriman Aman** dengan jeda & istirahat acak, batas harian, jam kirim, indikator mengetik, pemanasan nomor, variasi kalimat `{a|b}`, deteksi nomor WA, pengingat harian), Tampilan & Klasemen (pratinjau langsung 6 halaman, logo & ikon HP, scene video, gambar latar).
- Semua kolom gambar: unggah file dengan atur posisi + zoom dan panduan ukuran, tersimpan ke Drive. Kategori poin & hadiah bisa diketik bebas dan dikelola.
- **Kelola Member** satu menu bertab: Member (tambah/edit/nonaktifkan/hapus permanen), Kontak & CRM, Import CSV (template mengikuti biodata).
- **Tier & Periode Syiar**: tier dinamis (nama, poin minimal, warna, ikon, keuntungan) dan periode poin (reset per periode + arsip peringkat).
- **Aktivitas Member**: siapa masuk portal, kapan, lewat perangkat apa, dan apa yang dilakukan (unduh, salin caption, putar, lapor, klaim). Ringkasan per member, riwayat, daftar belum aktif, CSV, retensi 90 hari.
- Ekspor Excel/PDF, Audit Log, dan Akun Admin (Superadmin/Admin): login **username atau email**, metode **Sandi / Google / Google + sandi** (Superadmin selalu punya cadangan sandi), Atur Sandi oleh Superadmin, lupa sandi dengan kode email.

## Struktur

```
index.html · admin.html · manifest.webmanifest · sw.js
css/   responsif.css (mesin gerak & layout) · tema.css (hitam-emas) · member.css · admin.css
js/    config.js (URL /exec) · data.js (cache SWR + batch) · responsif.js (router instan)
       bantu.js · member.js · admin.js · admin-poin.js · admin-sistem.js · admin-gambar.js · admin-tugas.js · admin-member.js · admin-tier.js · admin-aktivitas.js · ikon.js (Lucide)
assets/ logo, ikon/ (ikon PWA — ganti dengan hasil "Buat ikon dari logo"), gambar demo
```

## Konfigurasi

Hanya satu nilai yang perlu diisi, yaitu `js/config.js` → `GAS_URL` (URL `/exec` Web App Apps Script). Token Fonnte, hash sandi, rahasia sesi, dan Google Client ID disimpan di **Script Properties** Apps Script, tidak di repo ini.

Panduan lengkap ada di **PANDUAN-INSTALASI.md**.

## Lisensi pihak ketiga

Ikon dari [Lucide](https://lucide.dev) (ISC) dan font Plus Jakarta Sans (Google Fonts, OFL). Semua ilustrasi demo dibuat orisinal untuk proyek ini.

### Khusus Vercel
- `vercel.json` + `api/manifest.js`: manifest PWA dinamis, nama aplikasi di layar utama HP mengikuti Pengaturan → Tampilan & Klasemen. Di hosting lain, `manifest.webmanifest` statis yang dipakai.
