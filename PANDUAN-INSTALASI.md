# Panduan Instalasi — Reward Content Reels SHAHIB IbadTour

**Member Portal, Leaderboard & Admin Console** · versi 1.0.0

Panduan ini ditulis untuk orang yang **belum pernah** memakai Apps Script atau GitHub. Ikuti urutannya dari atas ke bawah, satu langkah demi satu langkah. Total waktu kira-kira 45–60 menit.

---

## 0. Isi paket

Anda menerima **dua jenis berkas**:

| Berkas | Dipakai di | Cara pakai |
|---|---|---|
| `Kode.gs`, `Layanan.gs`, `Notifikasi.gs`, `Import.gs`, `Setup.gs`, `appsscript.json` | **Google Apps Script** (server/database) | Isinya disalin-tempel ke editor Apps Script (Bagian A) |
| `reward-reels-shahib.zip` | **GitHub Pages** (tampilan yang dibuka member & admin) | Diekstrak lalu di-*push* ke GitHub (Bagian B) |

Isi ZIP setelah diekstrak (folder ini yang nanti di-`git init`):

```
reward-reels-shahib\        ← ✅ folder kerja Git ada DI SINI
├── index.html              ← Portal Member + Leaderboard
├── admin.html              ← Admin Console
├── manifest.webmanifest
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

### A2. Tempel 5 berkas kode
1. Di panel **Berkas** sebelah kiri sudah ada `Kode.gs`. Hapus semua isinya, lalu tempel isi berkas **`Kode.gs`** dari paket.
2. Klik ikon **+** di sebelah "Berkas" → **Skrip** → beri nama `Layanan` (akhiran `.gs` ditambahkan otomatis) → tempel isi **`Layanan.gs`**.
3. Ulangi untuk **`Notifikasi`**, **`Import`**, dan **`Setup`**.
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
3. Tulis pesan, pilih **batch 10 / 20 / 50**, jeda (misalnya `5` atau acak `3-8` detik) → **Mulai Blast**.
4. Server mengirim 1 batch per menit **walau halaman ditutup**. Tombol **Kirim Batch Berikutnya** mempercepat, **Hentikan** membatalkan sisanya.

Tips anti-banned: mulai dengan batch 10, jeda acak ≥ 5 detik, pakai nomor yang sudah lama aktif, dan hormati kontak **opt-out** (mereka otomatis tidak masuk blast).

### D5. Email
Saklar **Notifikasi Email** di tab yang sama. Email dikirim dari akun Google pemilik Apps Script. Kuota: ±100 email/hari (Gmail biasa) atau ±1.500/hari (Google Workspace); sisa kuota tampil di layar.

---

## Bagian E — Dari demo ke pemakaian resmi

### E1. Coba dulu dengan data demo
Semua menu sudah berisi contoh. Member demo memakai nomor `0800…` (tidak bisa menerima WA) dan email `@example.com` (tidak dikirimi email), jadi aman dicoba.

Cara masuk portal sebagai member demo: buka portal → ketik nama, misalnya **"ahmad hid"** → pilih **Ahmad Hidayat** → **Masuk**.

### E2. Hapus data demo
**Ekspor & Audit Log** → kartu **Data Demo** → **Hapus Semua Data Demo** → ketik **`HAPUS DEMO`** → **Hapus Permanen**.
Yang terhapus hanya baris bertanda *Demo* (member, materi, laporan, penyesuaian, katalog, klaim). Pengaturan, akun admin, dan data asli tetap utuh.

### E3. Masukkan member asli
- **Satu per satu**: **Kelola Member Syiar** → **Tambah Member Baru**. Member baru langsung menerima bonus poin selamat datang + Magic Link via WA (bila WA aktif).
- **Sekaligus dari Excel/Sheets**: menu **Import Data** (Superadmin):
  1. Siapkan CSV/Sheet dengan header seperti `Nama, No_WhatsApp, Email, Kota, Saldo_Awal` (nama kolom fleksibel: `nama/nama lengkap`, `wa/no hp/whatsapp`, `email`, `kota/domisili`, `saldo/poin`). Unduh contoh lewat **Template CSV**.
  2. **Pindai (Dry-run)** → lihat jumlah *ditambah / diperbarui / dilewati* + peringatan. Belum ada yang ditulis.
  3. **Jalankan Import**. Aman diulang: nomor yang sama tidak menjadi data ganda, dan saldo awal tidak dobel.
- Lalu **Kelola Member** → centang member → **Kirim Magic Link**.

### E4. Materi harian
**Materi Video Reels** → **Tambah Materi**:
1. Unggah video ke Google Drive → klik kanan → **Bagikan** → *Akses umum*: **Siapa saja yang memiliki link** → salin link → tempel di **Link Google Drive video**.
2. Isi tanggal tayang, judul, caption & tagar, thumbnail (opsional).
3. **Poin override** (opsional) dan **aturan waktu khusus** (opsional).

### E5. Atur poin & promo
**Pengaturan Poin & Promo** (urutan prioritas):
1. **Override per video**: bila diisi, selalu menang.
2. **Event promo aktif**: bila tanggal tayang materi masuk periode promo.
3. **Poin standar global**.

Poin **dikunci saat laporan disetujui**, jadi perubahan pengaturan tidak mengubah riwayat.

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
| `SPREADSHEET_ID`, `ROOT_FOLDER_ID`, `FOLDER_*` | ID database & folder |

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

---

*Reward Content Reels SHAHIB IbadTour · GAS REST API + GitHub Pages · v1.0.0*
