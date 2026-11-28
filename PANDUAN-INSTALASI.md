# Panduan Instalasi — Reward Content Reels SHAHIB IbadTour

**Member Portal, Leaderboard & Admin Console** · versi 1.3.0

Panduan ini ditulis untuk orang yang **belum pernah** memakai Apps Script atau GitHub. Ikuti urutannya dari atas ke bawah, satu langkah demi satu langkah. Total waktu kira-kira 45–60 menit.

> **Sudah memasang v1.2.x?** Ikuti **Update ke v1.3.0** tepat di bawah ini (±10 menit).
> **Masih v1.0.0 atau v1.1.0?** Ikuti **Update ke v1.2.0** (berkas `Fitur.gs`), lalu langkah v1.3.0. Data, akun, dan pengaturan Anda tetap aman.

---

## Update ke v1.3.0 (±10 menit)

### Apa yang baru
1. **Menu Kelola Member jadi satu.** *CRM Kontak* dan *Import Data* tidak lagi ada di sidebar. Semuanya ada di **Kelola Member**, dengan tiga tab:
   - **Member** — tambah, edit, nonaktifkan, **hapus**, Magic Link, leaderboard on/off.
   - **Kontak & CRM** — buku kontak WA/email, termasuk kontak di luar member seperti calon jamaah & prospek.
   - **Import CSV** — isi data massal (khusus Superadmin).

   Alamat lama `#/crm` dan `#/import` otomatis diarahkan ke tab yang sesuai.
2. **Hapus member permanen** (khusus Superadmin): tombol 🗑 di setiap baris, atau centang beberapa member → **Hapus**.
   - Sebelum menghapus, aplikasi menampilkan rincian yang ikut terhapus: laporan reels, penyesuaian poin, klaim hadiah, bukti tugas, kontak CRM.
   - Wajib mengetik **HAPUS** untuk konfirmasi. **Tidak bisa dikembalikan.**
   - Stok hadiah dari klaim yang masih "Diproses" dikembalikan ke katalog, dan pesan WA yang belum terkirim ke member itu dibatalkan.
   - Berkas di Google Drive (screenshot, foto) tidak ikut dihapus.
   - Hanya ingin member berhenti sementara? Pakai **Nonaktifkan** (riwayat tetap ada).
3. **Import CSV lebih lengkap.** **Unduh Template CSV** otomatis berisi kolom `Nama, No_WhatsApp, No_Member, Kota, Email`, **semua isian biodata tambahan Anda** (mis. Ukuran kaos), `Saldo_Awal, Status, Catatan`.
   - No. Member yang sudah dipakai dan isian di luar pilihan dilewati dengan peringatan.
   - Import ulang tidak membuat data ganda; nomor WA dipakai sebagai kunci.
4. **Menu baru: Tier & Periode Syiar** (kelompok Poin & Reward).
   - **Tier Syiar**: nama, poin minimal, warna, ikon, dan keterangan/keuntungan bisa diubah; tier bisa ditambah atau dihapus (maksimal 8). Badge tier di seluruh aplikasi ikut warna yang Anda pilih. Member melihat tier, keuntungannya, dan "X poin lagi menuju tier berikutnya" di Tugas & Profil.
   - **Periode Syiar**: Total Poin Syiar, Tier, dan Leaderboard hanya menghitung poin dari laporan yang **dikirim** di dalam periode aktif. **Periode 1 sudah diisi 1 November – 31 Desember 2026.**
   - **Mulai Periode Baru**: peringkat periode lama disimpan ke **Arsip Periode** (bisa dilihat & diekspor CSV), lalu Total Poin Syiar & Tier semua member mulai lagi dari 0.
   - Pilihan **Saldo**: *Lanjut* (saldo lama tetap bisa ditukar hadiah) atau *Reset* (saldo ikut kembali ke 0).
   - **Tidak ada data yang dihapus.** Periode hanya menentukan tanggal mana yang dihitung, jadi bila salah mengatur tanggal, cukup ubah lagi tanggalnya dan poin kembali seperti semula.
5. Batas Tier Gold/Platinum di *Tampilan & Klasemen* dipindah ke menu Tier & Periode Syiar. Tier lama (Silver 0, Gold, Platinum) otomatis menjadi isi awal sehingga tidak ada yang berubah sampai Anda mengubahnya.

### Langkah update
1. **Apps Script — ganti 5 berkas:** `Kode.gs`, `Layanan.gs`, `Fitur.gs`, `Import.gs`, `Setup.gs`. Untuk tiap berkas: buka → **Ctrl + A** → **Delete** sampai kosong → tempel isi baru → **Ctrl + S**. `Notifikasi.gs` dan `appsscript.json` **tidak berubah**.
   > ⚠️ Pastikan tidak ada isi yang tertempel dua kali (galat *"Identifier … has already been declared"* berarti ada berkas berisi kode ganda).
2. **Wajib:** **Terapkan → Kelola deployment → ✏️ Edit → Versi: Versi baru → Terapkan.**
3. Tidak perlu menjalankan apa pun. Sheet baru **Periode_Arsip** dan pengaturan baru (daftar tier, Periode 1) dibuat otomatis saat aplikasi pertama dibuka.
4. **Frontend:** salin semua isi ZIP v1.3.0 ke folder repo, **kecuali `js/config.js`** → `git add .` → `git commit -m "Update v1.3.0"` → `git push`.
5. Buka admin → **Ctrl + Shift + R**.

**Cek hasil:**
- Sidebar: ada **Tier & Periode Syiar**; *CRM Kontak* & *Import Data* sudah tidak ada; **Kelola Member** punya tab Member · Kontak & CRM · Import CSV.
- **Tier & Periode Syiar** → Periode Aktif menunjukkan **Periode 1 · 1 Nov 2026 – 31 Des 2026**.

### Cara pakai periode (contoh untuk Periode 1)
- Selama 1 Nov – 31 Des 2026, semua poin masuk ke **Periode 1**.
- Setelah 31 Desember, layar Tier & Periode menampilkan "Periode 1 sudah berakhir". Poin dari laporan setelah tanggal itu **tersimpan**, tapi belum dihitung sampai periode baru dimulai.
- Pada 1 Januari 2027 (atau sesudahnya), klik **Mulai Periode Baru** → nama otomatis *Periode 2*, tanggal mulai otomatis *1 Jan 2027* → pilih Saldo *Lanjut* / *Reset* → ketik **MULAI**.
- Periode baru tidak bisa dimulai dengan tanggal di masa depan. Ini mencegah ada poin yang tidak terhitung di periode mana pun.

---

## Update ke v1.2.1 (frontend saja, ±5 menit)

**Yang diperbaiki:**
1. **Logo tidak lagi berkedip ke logo bawaan.** Setelah logo pernah tampil sekali di sebuah HP/komputer, salinan kecilnya disimpan di perangkat itu. Saat aplikasi dibuka lagi, logo langsung tampil dari salinan itu sejak layar pertama, tanpa menunggu Google Drive. Kunjungan pertama di perangkat baru: logo disembunyikan sampai pengaturan dari server datang (bukan menampilkan logo bawaan). Bila admin mengganti logo, logo lama tetap tampil sampai logo baru siap, lalu berganti.
2. **Logo bawaan = ikon di repo** (`assets/ikon/ikon-192.png`). Jadi bila kolom Logo aplikasi dikosongkan, yang tampil adalah ikon yang Anda taruh di repo, bukan logo bawaan lama.
3. **Nama, logo & warna langsung mengikuti pengaturan.** Portal mengecek pengaturan setiap kali dibuka dan setiap kali member kembali ke aplikasi (minimal 30 detik sejak cek terakhir). Sebelumnya pengecekan baru terjadi paling cepat 2 menit sekali dan hanya saat halaman dimuat ulang.
4. **Nama aplikasi di layar utama HP ikut pengaturan** (khusus hosting **Vercel**). Berkas baru `api/manifest.js` + `vercel.json` membuat manifest PWA membaca nama dari pengaturan. HP yang **baru** memasang langsung mendapat nama terbaru. Untuk HP yang **sudah** memasang, lihat catatan di bawah.

**Langkah:**
1. Apps Script **tidak perlu diubah** (backend tetap v1.2.0).
2. Salin semua isi ZIP v1.2.1 ke folder repo dan timpa, **kecuali `js/config.js`**. Pastikan folder **`api`** dan berkas **`vercel.json`** ikut tersalin ke akar repo (sejajar `index.html`).
   > Bila di repo Anda sudah ada `vercel.json` buatan sendiri, jangan ditimpa. Kirimkan isinya ke pengembang supaya digabung.
3. `git add .` → `git commit -m "Update v1.2.1"` → `git push`. Vercel memasang ulang otomatis.
4. Cek: buka `https://<alamat-anda>/manifest.webmanifest`. Baris `"name"` harus berisi **nama aplikasi dari Tampilan & Klasemen**. Bila masih "Reward Reels SHAHIB IbadTour", tunggu 5 menit (cache Vercel) lalu buka lagi.
5. Buka portal & admin sekali, lalu tekan **Ctrl + Shift + R**.

**Tentang nama di bawah ikon HP — mana yang bisa otomatis, mana yang tidak:**
| Di mana | Ikut pengaturan? |
|---|---|
| Header portal, sidebar admin, judul tab, layar pembuka, pesan WA | ✅ Langsung (saat aplikasi dibuka / kembali dibuka) |
| HP yang baru memasang ke layar utama | ✅ Langsung memakai nama terbaru |
| Android (Chrome) yang sudah memasang | ⚠️ Chrome mendeteksi nama baru saat aplikasi dibuka, lalu **meminta persetujuan pengguna**. Di Chrome versi baru, pilihan untuk meninjau pembaruan muncul di menu titik tiga aplikasi (versi lama: berganti sendiri dalam 1–2 hari). Ini aturan keamanan Chrome (nama & ikon aplikasi tidak boleh berganti diam-diam), aplikasi tidak bisa melewatinya. Cara paling cepat: hapus ikon lama → pasang ulang dari portal |
| iPhone / iPad yang sudah memasang | ❌ iOS tidak pernah memperbarui nama. Hapus ikon lama → **Bagikan → Tambah ke Layar Utama** lagi |

> Jadi nama di bawah ikon HP **tidak bisa berubah seketika** di HP yang sudah memasang. Ini dikendalikan Android/iOS, bukan oleh aplikasi. Saran: umumkan ke member lewat WA, "Silakan hapus ikon lama dan pasang ulang portal agar nama baru tampil".

---

## Update ke v1.2.0 (±15 menit)

### Apa yang baru
1. **Logo diperbaiki.** Logo yang diisi link Google Drive kini benar-benar dipakai di header portal, sidebar admin, tab browser, dan layar pembuka. Bila sebuah gambar Drive gagal dimuat, aplikasi otomatis mencoba jalur cadangan (termasuk lewat server); bila tetap gagal, tampil kotak abu-abu, bukan ikon rusak.
2. **Poin selamat datang bisa diatur.** Bawaannya sekarang **mati** (dulu otomatis +5). Nyalakan di **Aturan Lapor & Waktu → Akses Member & Klaim → Beri poin selamat datang otomatis**. Di form **Tambah Member** ada centang + jumlah poin per member.
3. **Kategori bebas diketik.** Kolom kategori (Penyesuaian Poin & Katalog Hadiah) bisa dipilih dari daftar **atau** diketik baru; kategori baru otomatis masuk daftar. Tombol ⚙️ di sebelah kolom untuk mengelola daftarnya.
4. **Semua kolom gambar bisa unggah file** (bukan hanya link): logo, ikon tab, foto member, foto hadiah, thumbnail materi, sampul video, gambar latar. Ada jendela **atur posisi + zoom**, panduan ukuran per jenis gambar, dan hasilnya otomatis disimpan ke Drive (folder 🖼️ Aset Tampilan) lalu dibagikan "Siapa saja yang memiliki link".
5. **Thumbnail materi otomatis.** Kosongkan thumbnail → dipakai cuplikan dari video Drive. Atau klik **Ambil dari video** untuk memilih frame sendiri, atau **Unggah gambar**.
6. **Biodata member dinamis + No. Member manual.** **Kelola Member → Atur Isian Biodata**: tambah/hapus/urutkan isian (teks singkat, paragraf, angka, tanggal, pilihan, email, link, telepon), wajib atau tidak, dan apakah member boleh melihat/mengisinya sendiri di Profil. **No. Member** kini bisa ditulis manual (misalnya `IBD-2026-007`); ID internal `SHB-xxxx` tetap ada supaya Magic Link lama tetap berlaku.
7. **Pengiriman Aman WhatsApp (anti-blokir).** Semua WA (notifikasi & blast) dikirim dengan jeda acak, istirahat acak tiap beberapa pesan, batas harian, jam kirim, indikator "sedang mengetik", pemanasan nomor baru, dan variasi kalimat `{Halo|Assalamu'alaikum}`. Pilih profil **Aman / Seimbang / Cepat / Kustom** di **Pusat WhatsApp → Konfigurasi**. Lihat D5.
8. **Pratinjau langsung** di **Tampilan & Klasemen**: setiap ketikan, warna, logo, dan saklar langsung terlihat di HP mini di kanan, untuk 6 halaman portal.
9. **Menu Materi di portal member**: kumpulan semua materi yang pernah diunggah, dengan pencarian, filter (bisa dilapor / menunggu / disetujui), dan detail (putar video, unduh, salin caption, lapor).
10. **Tugas Tambahan** (menu baru di Admin): tugas opsional berpoin, misalnya *Follow Instagram IbadTour*. Member mengirim bukti screenshot / link / teks, admin memverifikasi (atau poin langsung masuk bila verifikasi otomatis). Bisa sekali, harian, mingguan, atau bulanan, dengan kuota & masa berlaku. Lihat E8.
11. **Scene video di halaman Masuk**: deretan sampul YouTube Shorts / Instagram / TikTok / video Drive yang bergulir otomatis ke samping; diketuk → video diputar di pop-up. Atur di **Tampilan & Klasemen → Scene video di bawah panel login** (saklar on/off, jumlah, kecepatan). Lihat E7.

### Langkah update
1. **Apps Script — ganti 5 berkas:** buka proyek Anda, lalu ganti **seluruh isi** `Kode.gs`, `Layanan.gs`, `Notifikasi.gs`, `Import.gs`, dan `Setup.gs` dengan berkas baru. `appsscript.json` tidak berubah.
2. **Apps Script — buat 1 berkas BARU `Fitur`:** klik **+** di sebelah "Berkas" → **Skrip** → beri nama `Fitur` → tempel isi **`Fitur.gs`** → **Ctrl + S**.
   > ⚠️ Langkah ini wajib. Tanpa `Fitur.gs`, server akan galat ("… is not defined").
3. **Wajib:** **Terapkan → Kelola deployment → ✏️ Edit → Versi: Versi baru → Terapkan.** URL `/exec` tetap sama.
4. **Tidak perlu menjalankan apa pun.** Sheet & kolom baru (`Tugas_Ekstra`, `Laporan_Tugas`, `Field_Biodata`, `Galeri_Embed`, kolom `No_Member` & `Biodata` di sheet Member) dan pengaturan baru dibuat **otomatis** saat aplikasi pertama kali dibuka setelah update. Data lama tidak diubah. (Boleh juga menjalankan `setupAppEnvironment` sekali; aman, tidak menimpa apa pun.)
5. **Frontend:** salin semua berkas dari ZIP baru ke folder repo Anda dan timpa yang lama, **kecuali `js/config.js`** (biarkan milik Anda yang berisi URL `/exec`). Lalu di PowerShell pada folder itu:
   ```bash
   git add .
   git commit -m "Update v1.2.0"
   git push
   ```
   Vercel (atau GitHub Pages) memperbarui situs otomatis dalam 1–2 menit.
6. Buka portal & admin, lalu tekan **Ctrl + Shift + R**.

**Cek hasil:**
- Di Admin ada menu baru **Tugas Tambahan** (di kelompok Konten & Member).
- Di portal member (HP) ada menu **Materi** di navigasi bawah.
- Kalau muncul pesan *"Aksi tidak dikenal … Backend Apps Script belum diperbarui"*, langkah 3 belum dilakukan.

### Setelah update (disarankan)
- **Logo:** **Tampilan & Klasemen → Logo aplikasi → Unggah gambar** (PNG 512×512 px, latar transparan paling rapi) → **Simpan Tampilan**.
- **Ikon di layar utama HP (PWA):** setelah logo disimpan, klik **Buat ikon dari logo** (bagian Identitas Merek) → unduh 4 file (`ikon-192.png`, `ikon-512.png`, `ikon-512-maskable.png`, `apple-touch-icon.png`) → taruh di folder repo **`assets/ikon/`** (timpa yang lama) → `git add .` → `git commit -m "Ikon baru"` → `git push`. Ikon layar utama memang harus lewat repo karena dibaca HP dari berkas, bukan dari database. Member yang sudah memasang portal di layar utama mungkin perlu menghapus lalu memasang ulang.
- **Scene video:** ganti 6 video contoh dengan link YouTube Shorts / Instagram Anda (E7).
- **Tugas Tambahan:** 4 tugas contoh ikut data demo dan terhapus bersama **Hapus Semua Data Demo**. Buat tugas resmi Anda sendiri, misalnya *Follow Instagram IbadTour* dengan link akun resmi (E8).
- **Pusat WhatsApp → Konfigurasi → Pengiriman Aman:** profil bawaan **Aman (disarankan)**, jam kirim 07:00–21:00. Biarkan, kecuali Anda paham risikonya.

---

## 0. Isi paket

Anda menerima **dua jenis berkas**:

| Berkas | Dipakai di | Cara pakai |
|---|---|---|
| `Kode.gs`, `Layanan.gs`, `Fitur.gs`, `Notifikasi.gs`, `Import.gs`, `Setup.gs`, `appsscript.json` | **Google Apps Script** (server/database) | Isinya disalin-tempel ke editor Apps Script (Bagian A) |
| `reward-reels-shahib.zip` | **GitHub Pages** (tampilan yang dibuka member & admin) | Diekstrak lalu di-*push* ke GitHub (Bagian B) |

Isi ZIP setelah diekstrak (folder ini yang nanti di-`git init`):

```
reward-reels-shahib\        ← ✅ folder kerja Git ada DI SINI
├── index.html              ← Portal Member + Leaderboard
├── admin.html              ← Admin Console
├── manifest.webmanifest    ← cadangan (GitHub Pages); di Vercel diganti versi dinamis
├── vercel.json             ← khusus Vercel: arahkan manifest ke api/manifest.js
├── api\   (manifest.js)    ← khusus Vercel: nama aplikasi di layar utama HP ikut pengaturan
├── sw.js
├── README.md
├── PANDUAN-INSTALASI.md
├── css\   (responsif.css, tema.css, member.css, admin.css)
├── js\    (config.js, data.js, bantu.js, member.js, admin*.js, ikon.js, responsif.js)
└── assets\ (logo, ikon, gambar demo)
```

> ⚠️ Berkas `.gs` **tidak ada** di dalam ZIP, dan memang tidak boleh masuk ke GitHub.

### Ringkas alurnya

1. Apps Script: tempel kode → jalankan `setupAppEnvironment` → catat sandi admin → Deploy → salin URL `/exec`.
2. Frontend: isi URL `/exec` di `js/config.js` → push ke GitHub → aktifkan Pages.
3. Login Admin Console → ganti sandi → atur WhatsApp → hapus data demo → mulai.

---

## Bagian A — Backend (Google Apps Script)

> Gunakan **akun Google milik SHAHIB IbadTour** (bukan akun pribadi). Database, folder screenshot, dan email notifikasi akan dibuat & dikirim atas nama akun ini.

### A1. Buat proyek Apps Script
1. Buka **https://script.google.com** → klik **Proyek baru** (*New project*).
2. Klik judul "Proyek tanpa judul" di kiri atas → ganti menjadi **Reward Reels SHAHIB — API** → **Ganti nama**.

### A2. Tempel 6 berkas kode
1. Di panel **Berkas** sebelah kiri sudah ada `Kode.gs`. Hapus semua isinya, lalu tempel isi berkas **`Kode.gs`** dari paket.
2. Klik ikon **+** di sebelah "Berkas" → **Skrip** → beri nama `Layanan` (akhiran `.gs` ditambahkan otomatis) → tempel isi **`Layanan.gs`**.
3. Ulangi untuk **`Fitur`**, **`Notifikasi`**, **`Import`**, dan **`Setup`**.
4. Tekan **Ctrl + S** (atau ikon 💾) untuk menyimpan.

Urutan berkas di panel kiri tidak berpengaruh.

### A3. Tempel `appsscript.json`
1. Klik ⚙️ **Setelan Proyek** (*Project Settings*) di sidebar paling kiri.
2. Centang **Tampilkan file manifes "appsscript.json" di editor**.
3. Kembali ke ⟨⟩ **Editor** → klik `appsscript.json` → hapus isinya → tempel isi **`appsscript.json`** dari paket → **Ctrl + S**.

Berkas ini mengatur zona waktu **Asia/Jakarta** dan izin yang dibutuhkan (Sheets, Drive, kirim email, akses Fonnte, trigger).

### A4. Jalankan setup (sekali saja)
1. Buka berkas **`Setup.gs`**.
2. Di toolbar atas, pilih fungsi **`setupAppEnvironment`** pada menu tarik → klik **▶ Jalankan**.
3. Muncul **"Otorisasi diperlukan"** → **Tinjau izin** → pilih akun Google SHAHIB → **Lanjutan** (*Advanced*) → **Buka Reward Reels SHAHIB — API (tidak aman)** → **Izinkan**.
   > "Tidak aman" muncul karena skrip ini buatan sendiri, bukan dari Google Marketplace. Itu normal.
4. Tunggu ±30–60 detik sampai **Log eksekusi** menampilkan `✅ SETUP SELESAI`.

**Catat sekarang** baris-baris ini dari log (hanya tampil SEKALI):

```
🔐 LOGIN ADMIN CONSOLE (catat sekarang — hanya tampil SEKALI)
   Username : admin
   Sandi    : xxxxxxxxxxxxxx
```

Setup otomatis membuat:
- Folder Drive **📁 Reward Reels SHAHIB IbadTour** (berisi subfolder 📸 Screenshot Laporan & 📂 Ekspor).
- Spreadsheet **🗃️ Database — Reward Reels SHAHIB IbadTour** dengan 16 sheet (Member, Materi_Video, Laporan, Penyesuaian_Poin_Manual, Reward_Katalog, Penukaran, Pengaturan, Konfigurasi_Form, Template_Pesan, Admin, Log_Aktivitas, Antrian_Notif, Blast_WA, CRM_Kontak, CRM_Interaksi, AppConfig).
- **Data demo lengkap**: 36 member, 22 materi Reels, ±420 laporan, 8 hadiah bergambar, beberapa klaim — supaya semua menu langsung terisi untuk dicoba.
- Akun **admin** (Superadmin) dan **verifikator** (Admin).
- Rahasia sesi dan hash sandi di **Script Properties** (bukan di spreadsheet).
- Pekerja latar (trigger tiap 1 menit) untuk antrean WhatsApp, pengingat harian, dan cache.

> 💡 `setupAppEnvironment` aman dijalankan ulang: data, sandi, dan rahasia yang sudah ada **tidak ditimpa**.

> ❓ Lupa mencatat sandi? Jalankan fungsi **`resetSandiAdmin`** (di `Setup.gs`) → sandi baru muncul di log.

### A5. Deploy sebagai Web App
1. Klik tombol biru **Terapkan** (*Deploy*) → **Deployment baru** (*New deployment*).
2. Klik ⚙️ di sebelah "Pilih jenis" → **Aplikasi web** (*Web app*).
3. Isi:

   | Kolom | Nilai |
   |---|---|
   | Deskripsi | `v1.0.0` |
   | Jalankan sebagai (*Execute as*) | **Saya** (akun SHAHIB) |
   | Siapa yang memiliki akses (*Who has access*) | **Siapa saja** (*Anyone*) — **bukan** "Siapa saja yang memiliki Akun Google" |

4. Klik **Terapkan** → salin **URL aplikasi web** yang berakhiran **`/exec`**. Simpan di Notepad.

**Uji cepat:** tempel URL itu di browser lalu tambahkan `?w=pub` di belakangnya, misalnya
`https://script.google.com/macros/s/AKfy…/exec?w=pub`
Bila muncul teks pendek berformat JSON (berisi `"ok":true`), backend sudah hidup.

> ⚠️ Setiap kali kode `.gs` diubah di kemudian hari, perbarui deployment yang **sama**: **Terapkan → Kelola deployment → ✏️ Edit → Versi: Versi baru → Terapkan**. Jangan "Deployment baru", karena URL `/exec` akan berganti.

---

## Bagian B — Frontend (GitHub Pages)

### B1. Ekstrak ZIP & isi `config.js`
1. Ekstrak `reward-reels-shahib.zip`, misalnya ke **`C:\Users\NAMA\Documents\reward-reels-shahib`**.
2. Buka folder itu. Pastikan **`index.html` langsung terlihat** (bukan di dalam subfolder lagi).
3. Buka **`js\config.js`** dengan Notepad. Ganti baris:
   ```js
   GAS_URL: 'https://script.google.com/macros/s/GANTI_DENGAN_ID_DEPLOYMENT/exec',
   ```
   dengan URL `/exec` dari langkah A5 (tetap di dalam tanda kutip). Simpan.

> Selama `GAS_URL` belum diisi, portal menampilkan pesan "belum terhubung ke server".

### B2. Siapkan Git (sekali seumur komputer)
1. Unduh & pasang Git dari **https://git-scm.com/downloads** (klik Next sampai selesai).
2. Buat akun di **https://github.com** bila belum punya.
3. Buka **PowerShell**, ketik satu per satu (ganti dengan nama & email Anda):
   ```bash
   git config --global user.name "Nama Anda"
   git config --global user.email "email@anda.com"
   ```

### B3. Buat repository di GitHub
1. Di github.com klik **+** (kanan atas) → **New repository**.
2. **Repository name**: `reward-reels` (huruf kecil, tanpa spasi).
3. Pilih **Public** (GitHub Pages gratis hanya untuk repo publik — aman, karena rahasia tidak ada di frontend).
4. **Jangan** centang "Add a README file". Klik **Create repository**.

### B4. Push pertama kali
1. Buka folder **`reward-reels-shahib`** di File Explorer → klik address bar → ketik `powershell` → Enter. PowerShell terbuka tepat di folder itu.
2. Ketik `dir` → pastikan terlihat `index.html`, `admin.html`, folder `css`, `js`, `assets`. Kalau yang terlihat hanya satu folder lagi, masuk dulu ke folder itu (`cd nama-folder`).
3. Jalankan **satu per satu**:
   ```bash
   git init
   git add .
   git commit -m "Upload pertama"
   git branch -M main
   git remote add origin https://github.com/USERNAME/reward-reels.git
   git push -u origin main
   ```
   Ganti `USERNAME` dengan username GitHub Anda.
4. Saat diminta **Password**, tempel **Personal Access Token**, bukan sandi GitHub. Layar memang tetap kosong saat token ditempel — tekan Enter saja.

**Membuat token** (bila belum punya): buka **https://github.com/settings/tokens** → **Generate new token (classic)** → Note: `git-push` → Expiration: 90 days → centang **repo** → **Generate token** → salin token `ghp_…` (hanya tampil sekali).

> Lebih nyaman tanpa terminal? Pakai **GitHub Desktop** (https://desktop.github.com): *Add Local Repository* → pilih folder `reward-reels-shahib` → *Publish repository* (hilangkan centang "Keep this code private").

### B5. Aktifkan GitHub Pages
1. Di halaman repo: **Settings** → **Pages** (menu kiri).
2. **Source**: Deploy from a branch · **Branch**: `main` · `/ (root)` → **Save**.
3. Centang **Enforce HTTPS**.
4. Tunggu 1–2 menit, refresh. Muncul: **Your site is live at `https://USERNAME.github.io/reward-reels/`**

Alamat aplikasi Anda:

| Untuk | Alamat |
|---|---|
| Member (portal + leaderboard) | `https://USERNAME.github.io/reward-reels/` |
| Admin Console | `https://USERNAME.github.io/reward-reels/admin.html` |

---

## Bagian C — Login pertama Admin Console

1. Buka **`…/admin.html`** → login **`admin`** + sandi dari log setup.
   Pada login pertama, sistem otomatis menyimpan alamat portal sebagai **URL Portal Member**. Alamat ini dipakai di Magic Link WhatsApp.
2. **Ganti sandi**: klik nama Anda di pojok kanan atas → **Ganti Kata Sandi** (minimal 10 karakter, huruf + angka).
3. **Akun verifikator**: menu **Akun Admin** → baris *verifikator* → **Reset Sandi** → catat sandi yang tampil sekali → berikan ke tim verifikasi.
   - **Superadmin**: semua menu.
   - **Admin**: operasional harian (verifikasi, input manual, poin, katalog, klaim, materi, member, CRM, blast). Tidak bisa mengubah pengaturan, konfigurasi WhatsApp, import, dan akun.
4. Menu **Tampilan & Klasemen**: periksa nama aplikasi, logo, **WA admin (penerima klaim)**, dan URL Portal → **Simpan Tampilan**.

Keamanan login: 5× salah sandi → akun terkunci 15 menit. Sesi admin berakhir otomatis setelah 6 jam.

---

## Bagian D — WhatsApp (Fonnte) & Email

### D1. Siapkan Fonnte
1. Daftar di **https://fonnte.com** → menu **Device** → **Add device** (nomor WA khusus syiar, disarankan bukan nomor pribadi).
2. **Connect** → scan QR dengan WhatsApp di HP nomor tersebut.
3. Salin **Token** device.

### D2. Hubungkan ke aplikasi
Admin Console (login Superadmin) → **Pusat WhatsApp** → tab **Konfigurasi**:
1. Tempel token di **Token Fonnte**. Token langsung disimpan di Script Properties dan tidak pernah dikirim balik ke browser; yang tampil hanya versi tersamar `ABCD••••••xyz`.
2. **Cek Perangkat** → harus tampil nomor & status `connect`.
3. Isi nomor Anda di kolom tes → **Kirim Tes WA**.
4. Nyalakan saklar **Notifikasi WhatsApp** → **Simpan Konfigurasi**.

### D3. Atur notifikasi otomatis (Matriks)
Di tabel **Matriks Notifikasi Otomatis** pilih event mana yang dikirim lewat WA dan/atau Email, dan klik **Ubah** untuk mengedit templat pesan:

| Event | Kapan terkirim |
|---|---|
| Member baru / Magic Link | Member ditambahkan atau link dikirim ulang |
| Pengingat harian + Magic Link | Tiap hari pada jam pengingat, ke member yang **belum lapor** materi hari ini |
| Laporan masuk / disetujui / ditolak | Saat member lapor & saat admin memverifikasi |
| Poin manual | Bonus/koreksi poin dari admin |
| Klaim dibuat / selesai / dibatalkan | Alur penukaran hadiah |

Variabel yang bisa dipakai di templat: `{nama}` `{link}` `{institusi}` `{app}` + variabel event (misalnya `{poin}`, `{saldo}`, `{kode}`, `{hadiah}`, `{resi}`, `{alasan}`).

### D4. Blast per batch
**Pusat WhatsApp → Blast WhatsApp**:
1. Pilih sasaran: semua kontak CRM, member belum lapor hari ini, nomor tempel manual, atau kontak terpilih dari menu CRM.
2. **Deteksi Nomor WA** (opsional) → nomor yang bukan WhatsApp ditandai dan bisa dilewati.
3. Tulis pesan. Tombol **Variasi {a|b}** menyisipkan kalimat yang dipilih acak per penerima, misalnya `{Halo|Assalamu'alaikum|Salam hangat}`, supaya pesan tidak seragam. **Acak variasi** di pratinjau memperlihatkan contohnya.
4. Kotak kecil di bawah pesan menunjukkan profil **Pengiriman Aman** yang berlaku dan **estimasi waktu selesai** → **Mulai Blast**.
5. Server mengirim bertahap **walau halaman ditutup**, mengikuti jeda acak, istirahat, batas harian, dan jam kirim (D5). Tombol **Proses Sekarang** memproses gelombang berikutnya bila sedang tidak istirahat; **Hentikan** membatalkan sisanya.

Kontak **opt-out** otomatis tidak masuk blast. Nomor yang hasil deteksinya **Tidak Terdaftar** WhatsApp dilewati.

### D5. Pengiriman Aman (anti-blokir)
**Pusat WhatsApp → Konfigurasi → Pengiriman Aman.** Berlaku untuk **semua** WA (notifikasi otomatis & blast).

| Profil | Jeda antarpesan | Istirahat | Batas/hari | Untuk |
|---|---|---|---|---|
| **Aman (disarankan)** | 25–70 dtk | 6–15 mnt tiap 10–18 pesan | 150 | Nomor biasa / baru |
| Seimbang | 12–35 dtk | 3–8 mnt tiap 18–30 pesan | 300 | Nomor lama yang sudah "hangat" |
| Cepat | 6–15 dtk | 2–4 mnt tiap 35–50 pesan | 600 | Nomor bisnis lama & daftar kecil |
| Kustom | Anda tentukan | Anda tentukan | Anda tentukan | — |

Pengaturan tambahan:
- **Batas pesan per hari** (kosong = ikut profil) dan **jam kirim** (bawaan 07:00–21:00 WIB). Pesan di luar jam ini menunggu sampai jam kirim berikutnya.
- **Indikator "sedang mengetik"**: penerima melihat status mengetik sebelum pesan masuk.
- **Pemanasan nomor baru**: batas harian naik bertahap (20 → 35 → 50 → …). Nyalakan 1–2 minggu pertama untuk nomor baru.
- Kartu status di kanan atas menunjukkan keadaan saat ini (*Siap mengirim*, *Istirahat aman antar-gelombang*, *Di luar jam kirim*, atau *Batas harian tercapai*) dan jumlah pesan hari ini.

> ⚠️ **Jujur soal risiko:** Fonnte adalah WhatsApp *tidak resmi*. Pengaturan ini **menurunkan** risiko diblokir karena pola kirim dibuat mirip manusia, tetapi **tidak menjamin 100%**. Yang paling berpengaruh: kirim hanya ke orang yang mengenal Anda, sedikit link, isi pesan yang berguna, dan nomor yang sudah lama aktif. Bila banyak penerima melaporkan "spam", nomor tetap bisa diblokir.

### D6. Email
Saklar **Notifikasi Email** di tab yang sama. Email dikirim dari akun Google pemilik Apps Script. Kuota: ±100 email/hari (Gmail biasa) atau ±1.500/hari (Google Workspace); sisa kuota tampil di layar.

---

## Bagian E — Dari demo ke pemakaian resmi

### E1. Coba dulu dengan data demo
Semua menu sudah berisi contoh. Member demo memakai nomor `0800…` (tidak bisa menerima WA) dan email `@example.com` (tidak dikirimi email), jadi aman dicoba.

Cara masuk portal sebagai member demo: buka portal → ketik nama, misalnya **"ahmad hid"** → pilih **Ahmad Hidayat** → **Masuk**.

### E2. Hapus data demo
**Ekspor & Audit Log** → kartu **Data Demo** → **Hapus Semua Data Demo** → ketik **`HAPUS DEMO`** → **Hapus Permanen**.
Yang terhapus hanya baris bertanda *Demo* (member, materi, laporan, penyesuaian, katalog, klaim, tugas tambahan & bukti tugas) serta video contoh di scene halaman Masuk. Pengaturan, akun admin, dan data asli tetap utuh.

### E3. Masukkan member asli
- **Satu per satu**: **Kelola Member** → tab **Member** → **Tambah Member Baru**. Isi **No. Member** bila Anda punya penomoran sendiri (kosong = memakai ID otomatis `SHB-xxxx`), lalu isian biodata. Centang **Beri poin selamat datang** bila ingin memberi bonus (bawaannya mati; ubah bawaan di **Aturan Lapor & Waktu**). Magic Link dikirim via WA bila WA aktif.
- **Sekaligus dari Excel/Sheets**: **Kelola Member** → tab **Import CSV** (Superadmin):
  1. Klik **Unduh Template CSV**. Kolomnya mengikuti isian biodata Anda. Isi di Excel / Google Sheets, **satu baris = satu member**, jangan ubah baris judul, hapus baris contoh.
  2. Simpan sebagai **CSV** (Excel: *File → Save As → CSV UTF-8*; Google Sheets: *File → Download → .csv*).
  3. Pilih file → **Pindai (Dry-run)** → lihat jumlah *ditambah / diperbarui / dilewati* + peringatan. Belum ada yang ditulis.
  4. **Jalankan Import**. Aman diulang: nomor yang sama tidak menjadi data ganda, dan saldo awal tidak dobel. Tab *Spreadsheet Lain* bisa mengambil langsung dari Google Sheet lama (akun Google yang sama).
- Lalu tab **Member** → centang member → **Kirim Magic Link**.
- **Menghapus member** (Superadmin): 🗑 di baris member, atau centang → **Hapus** → periksa rinciannya → ketik **HAPUS**. Data yang dihapus tidak bisa dikembalikan; untuk berhenti sementara pakai **Nonaktifkan**.

### E4. Materi harian
**Materi Video Reels** → **Tambah Materi**:
1. Unggah video ke Google Drive → klik kanan → **Bagikan** → *Akses umum*: **Siapa saja yang memiliki link** → salin link → tempel di **Link Google Drive video**.
2. Isi tanggal tayang, judul, caption & tagar.
3. **Thumbnail** (opsional): kosongkan untuk memakai cuplikan otomatis dari video Drive, klik **Ambil dari video** untuk memilih frame sendiri, atau **Unggah gambar** (ideal 540×960 px, tegak 9:16).
4. **Poin override** (opsional) dan **aturan waktu khusus** (opsional).

### E5. Atur poin & promo
**Pengaturan Poin & Promo** (urutan prioritas):
1. **Override per video**: bila diisi, selalu menang.
2. **Event promo aktif**: bila tanggal tayang materi masuk periode promo.
3. **Poin standar global**.

Poin **dikunci saat laporan disetujui**, jadi perubahan pengaturan tidak mengubah riwayat.

### E6. Gambar latar portal (opsional)
Login Superadmin → **Tampilan & Klasemen** → bagian **Gambar Latar Portal Member**:
1. **Gambar utama (semua halaman):** klik **Unggah** untuk memilih foto dari komputer/HP, atau tempel link Google Drive / `https://`.
   - Foto otomatis dikompres lalu disimpan di folder Drive **🖼️ Aset Tampilan** dengan akses "Siapa saja yang memiliki link".
   - Ukuran ideal 1920×800 px, landscape.
2. **Ornamen pola:** pilih pola emas bawaan, pola kustom (PNG transparan), atau tanpa pola.
3. **Lapisan gelap:** geser 0–90%. Nilai 50–65% biasanya paling nyaman dibaca.
4. **Gambar khusus per halaman** (opsional): Masuk, Tugas, Peringkat, Reward, Buku Kas, Profil. Kosong = ikut gambar utama.
5. Lihat **Pratinjau Langsung** di sebelah kanan (berubah seketika saat Anda mengetik/memilih), lalu klik **Simpan Tampilan**.

Gambar mengisi pita gelap di bagian atas setiap halaman dan memudar halus ke latar. Kalau semua kolom dikosongkan, portal kembali memakai gradien hitam bawaan. Link yang tidak aman (bukan Drive/https/`assets/`) otomatis ditolak.

> Memakai link Drive milik orang lain? Pastikan file itu dibagikan "Siapa saja yang memiliki link". Kalau tidak, gambar tidak tampil untuk member.

**Semua kolom gambar** (logo, ikon tab, foto member, foto hadiah, thumbnail, sampul video, latar) memakai cara yang sama: **Unggah gambar** → geser untuk mengatur posisi, slider untuk zoom (**Pas semua** / **Penuhi bingkai**) → **Pakai & Unggah**. Panduan ukuran tampil di jendela itu. Foto dikompres otomatis dan disimpan ke folder **🖼️ Aset Tampilan**.

### E7. Scene video di halaman Masuk
**Tampilan & Klasemen → Scene video di bawah panel login:**
1. Nyalakan saklarnya. Atur **judul**, **subjudul**, **jumlah ditampilkan** (diambil dari urutan teratas yang aktif), dan **kecepatan** gulir (lambat / sedang / cepat).
2. **Tambah Video** → tempel link: `youtube.com/shorts/…`, `instagram.com/reel/…` atau `/p/…`, `tiktok.com/@akun/video/…`, atau link video Google Drive. Jenisnya dikenali otomatis.
3. **Sampul**: YouTube mendapat sampul otomatis. **Instagram & TikTok perlu diberi sampul** (Unggah gambar, tegak 9:16), karena aplikasi tidak bisa mengambil sampul keduanya secara otomatis.
4. Urutkan dengan tombol ▲, matikan sementara dengan saklar, lalu **Simpan Tampilan**.

Di portal, kartu bergulir pelan ke samping, berhenti saat disentuh atau saat kursor di atasnya, dan diputar di jendela pop-up saat diketuk. Video tidak dimuat sebelum diketuk, jadi halaman Masuk tetap ringan. Bila pengguna mengaktifkan "kurangi gerakan" di HP-nya, scene tidak bergulir otomatis.

### E8. Tugas Tambahan (opsional berpoin)
Menu **Tugas Tambahan** → **Tambah Tugas**:
1. Judul, deskripsi/cara mengerjakan, ikon, **link tujuan** + teks tombol (misalnya *Buka Instagram*).
2. **Poin**, **bisa dikerjakan**: sekali / setiap hari / setiap minggu / setiap bulan.
3. **Bukti dari member**: screenshot, link, teks, atau tanpa bukti. Isi **petunjuk bukti**, misalnya "Screenshot profil yang menunjukkan tombol Mengikuti".
4. **Verifikasi**: *Dicek admin* (untuk follow/subscribe) atau *Otomatis* (poin langsung masuk, cocok untuk tugas ringan seperti testimoni).
5. Opsional: tanggal mulai/selesai dan kuota.

Pratinjau di kanan menunjukkan tampilan kartu di portal. Bukti yang masuk diperiksa di tab **Verifikasi Bukti** (setujui satu-satu atau **Setujui Semua**, tolak dengan alasan). Poin tugas masuk ke Saldo & Total Poin Syiar dan tercatat di Buku Kas member.

> Aplikasi tidak bisa mengecek sendiri apakah member benar-benar mem-follow; karena itu bukti screenshot + verifikasi admin.

### E9. Biodata & No. Member
**Kelola Member → Atur Isian Biodata:**
- Isian bawaan (No. Member, Kota, Email, Foto profil) tidak bisa dihapus tetapi bisa dinonaktifkan. **Nama** dan **No. WhatsApp** selalu wajib.
- **Tambah Isian** untuk data lain (misalnya Ukuran kaos, Tanggal lahir, Instagram). Untuk tipe *Pilihan*, tulis opsinya dipisah `|`, misalnya `S|M|L|XL`.
- Per isian: **Wajib** atau tidak, **Aktif**, dan akses member: *disembunyikan*, *member melihat*, atau *member boleh isi* (member mengisinya sendiri di **Profil → Biodata Saya**).

### E10. Kategori poin & hadiah
Kolom **Kategori** di Penyesuaian Poin dan Katalog Hadiah bisa dipilih dari daftar atau **diketik baru**; kategori baru otomatis masuk daftar. Klik ⚙️ di sebelah kolom untuk menambah, menghapus, atau mengurutkan daftar. Mengubah daftar tidak mengubah data lama.

---

## Bagian F — Alur pemakaian harian

**Member (dari HP):**
1. Buka portal (atau Magic Link dari WA) → masuk sekali, perangkat diingat.
2. Tab **Tugas**: unduh video & salin caption → posting ke WA Story → tombol emas **🚀 Lapor Reels** → unggah screenshot (otomatis dikompres) + jumlah viewers → **Kirim**.
3. Pantau saldo, peringkat, dan **Buku Kas**. Klaim hadiah di **Reward** → tombol WhatsApp terbuka berisi kode **#CLM-SHB-xxx**.

**Admin:**
1. **Verifikasi Cepat**: setujui massal laporan normal ("Pilih Semua yang Normal"), periksa yang bertanda *Perlu Perhatian*, tolak dengan alasan cepat.
2. **Klaim Reward**: cocokkan nomor pengirim WA dengan member → **Selesai** (+ resi) atau **Batalkan** (poin & stok otomatis kembali).
3. **Input Laporan Manual**: untuk member yang kesulitan unggah (satuan atau massal 3 langkah).
4. **Penyesuaian Poin**: bonus juara kuis, kehadiran, atau koreksi.

---

## Bagian G — Keamanan & rahasia

Disimpan **hanya** di Script Properties (Apps Script → ⚙️ Setelan Proyek → Properti skrip):

| Kunci | Isi |
|---|---|
| `SESSION_SECRET` | Kunci tanda tangan sesi admin & Magic Link (dibuat otomatis) |
| `ADM_PW_<username>` | Hash + salt sandi admin (sandi asli tidak pernah disimpan) |
| `FONNTE_TOKEN` | Token WhatsApp (diisi dari dashboard) |
| `SPREADSHEET_ID`, `ROOT_FOLDER_ID`, `FOLDER_*` | ID database & folder (termasuk `FOLDER_ASET` untuk gambar yang diunggah) |
| `SKEMA_VERSI`, `WA_*` | Penanda migrasi otomatis & status Pengiriman Aman (jumlah pesan hari ini, istirahat). Dibuat otomatis, jangan diubah |

Aturan penting:
- **Jangan** menambah editor proyek Apps Script sembarangan, karena editor bisa melihat Script Properties. Untuk tim, cukup buat akun di menu **Akun Admin**.
- **Jangan** menghapus `SESSION_SECRET`.
- Spreadsheet boleh dibagikan untuk *lihat*. Rahasia tidak ada di dalamnya.
- Nomor WA & email member **tidak pernah** tampil di leaderboard publik; nama bisa disamarkan ("Ahmad H.").

Fungsi darurat di editor Apps Script (pilih fungsi → ▶ Jalankan):

| Fungsi | Gunanya |
|---|---|
| `resetSandiAdmin` | Membuat sandi baru untuk Superadmin (tampil di log) dan membuka kunci akun |
| `rotasiSecretSesi` | Mengeluarkan semua sesi admin & membatalkan semua Magic Link lama (bila dicurigai bocor) |
| `cekStatus` | Ringkasan kesehatan: spreadsheet, trigger, token, antrean |
| `bersihkanCache` | Memaksa data dibaca ulang dari Sheets (bila Anda mengedit spreadsheet langsung) |
| `pasangTrigger` / `matikanTrigger` | Menyalakan / mematikan pekerja latar 1 menit |

---

## Bagian H — Memperbarui aplikasi di kemudian hari

**Backend:** tempel kode baru → Simpan → **Terapkan → Kelola deployment → ✏️ Edit → Versi baru → Terapkan**. URL `/exec` tetap sama, jadi `config.js` tidak perlu diubah.

**Frontend:** salin berkas baru ke folder `reward-reels-shahib` (jangan timpa `js/config.js` Anda) → di PowerShell pada folder itu:
```bash
git add .
git commit -m "Update tampilan"
git push
```
Tunggu 1–2 menit. Bila browser masih menampilkan versi lama, tekan **Ctrl + Shift + R**.

---

## Bagian I — Kuota & batas (akun Google gratis)

| Batas | Nilai | Dampak |
|---|---|---|
| Waktu satu eksekusi | 6 menit | Import > ±20.000 baris dipecah beberapa kali |
| Total waktu trigger | ±90 menit/hari | Pekerja latar tiap menit biasanya memakai 10–25 menit/hari. Bila perlu, `matikanTrigger` (WA & pengingat lalu hanya terkirim saat admin membuka aplikasi) |
| Email | ±100/hari | Pilih event email seperlunya di Matriks |
| UrlFetch (Fonnte) | ±20.000/hari | Satu batch blast = 1 panggilan |
| Kuota Fonnte | Sesuai paket | Cek di **Cek Perangkat** |
| Screenshot laporan | Dikompres < 300 KB | 10.000 laporan ≈ 2–3 GB Drive |

---

## Bagian J — Kendala umum

| Gejala | Penyebab & solusi |
|---|---|
| Portal: "belum terhubung ke server" | `GAS_URL` di `js/config.js` belum diisi / salah. Isi URL `/exec`, push ulang |
| GitHub Pages **404** | `git init` dijalankan di folder yang salah. Pastikan `index.html` ada di root repo |
| Tampilan berantakan / CSS hilang | Folder `css/` & `js/` tidak ikut ter-push, atau berkas tercecer di root. Periksa struktur di github.com |
| Login admin gagal terus | 5× salah → tunggu 15 menit, atau jalankan `resetSandiAdmin` |
| "Sesi admin berakhir" | Normal setelah 6 jam. Login lagi |
| Magic Link: "URL Portal belum diatur" | Isi **URL Portal Member** di **Tampilan & Klasemen** |
| WA tidak terkirim | Saklar WA mati / token salah / device Fonnte *disconnect*. Lihat **Pusat WhatsApp → Antrean & Riwayat** (kolom respon) → **Ulangi yang Gagal** |
| Video tidak bisa diunduh member | File Drive belum dibagikan "Siapa saja yang memiliki link" |
| Data yang diedit langsung di Sheets belum muncul | Tunggu ±10 menit, atau jalankan `bersihkanCache` |
| Setelah update kode, perilaku masih lama | Deployment belum dibuat **Versi baru** (Bagian H) |
| "Aksi tidak dikenal … Backend Apps Script belum diperbarui" | Tampilan sudah versi baru, server belum. Tempel `.gs` terbaru → **Kelola deployment → Edit → Versi baru** |
| Gambar latar tidak muncul | File Drive belum dibagikan "Siapa saja yang memiliki link", atau link bukan gambar. Cek kotak kecil di sebelah kolom (bergaris merah = link tidak valid) |
| Server galat "… is not defined" setelah update v1.2.0 | Berkas **`Fitur.gs`** belum dibuat di Apps Script. Buat, tempel, simpan, lalu **Versi baru** |
| Logo / gambar tampil kotak abu-abu | File Drive tidak bisa dibuka publik. Paling mudah: hapus lalu **Unggah gambar** dari kolom itu (otomatis dibagikan dengan benar) |
| Ikon di layar utama HP masih ikon lama | Ikon layar utama dibaca dari folder `assets/ikon/` di repo. Buat ikon dari logo → taruh 4 file di `assets/ikon/` → push. Di HP: hapus ikon lama lalu pasang ulang |
| Scene video: kartu Instagram/TikTok polos | Beri **Sampul** (Unggah gambar). Sampul Instagram & TikTok tidak bisa diambil otomatis |
| Video Instagram tidak bisa diputar di pop-up | Akun/postingan bersifat privat, atau link bukan reel/post. Pakai link postingan publik |
| WA lama terkirim / "Istirahat" | Normal: Pengiriman Aman sedang beristirahat, di luar jam kirim, atau batas harian tercapai. Lihat kartu status di **Konfigurasi**. Untuk tes cepat, pakai **Kirim Tes WA** |
| Nama di bawah ikon HP masih nama lama | Normal untuk HP yang sudah memasang. Android: setujui pembaruan dari menu titik tiga aplikasi, atau hapus ikon & pasang ulang. iPhone: hapus ikon & pasang ulang. Lihat tabel di "Update ke v1.2.1" |
| `…/manifest.webmanifest` masih nama lama | Tunggu 5 menit (cache Vercel). Pastikan folder `api` & `vercel.json` ikut ter-push. Bukan di Vercel (mis. GitHub Pages)? Nama manifest hanya bisa diubah manual di berkas `manifest.webmanifest` |
| Menu CRM Kontak / Import Data hilang | Sejak v1.3.0 keduanya menjadi tab di **Kelola Member** (Kontak & CRM, Import CSV) |
| Total Poin Syiar member tiba-tiba 0 / lebih kecil | Periksa **Tier & Periode Syiar**: poin hanya dihitung dari laporan yang dikirim di dalam tanggal periode aktif. Ubah tanggalnya bila keliru (data tidak hilang) |
| "Periode 1 sudah berakhir" | Klik **Mulai Periode Baru** (tanggal mulai otomatis sehari setelah periode lama berakhir) |
| Tidak ada tombol hapus / tab Import CSV | Khusus Superadmin |
| Member baru tidak dapat poin selamat datang | Bawaan v1.2.0 memang mati. Nyalakan di **Aturan Lapor & Waktu**, atau centang per member di form |

---

*Reward Content Reels SHAHIB IbadTour · GAS REST API + GitHub Pages / Vercel · v1.3.0*
