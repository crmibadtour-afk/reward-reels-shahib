/* =====================================================================
 * ADMIN CONSOLE — inti: shell, helper bersama, login, Dashboard,
 * Verifikasi Cepat (Quick Review), Input Laporan Manual & Massal
 * Reward Content Reels SHAHIB IbadTour
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var R = W.RR, F = R.F, e = R.e, API = W.API, Sesi = API.Sesi, qs = MR.qs, qsa = MR.qsa;

  /* localStorage aman (bisa tidak tersedia di mode privat / bingkai tersandbox) */
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (x) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (x) { } }, del: function (k) { try { localStorage.removeItem(k); } catch (x) { } } };
  /* =================== HELPER BERSAMA (window.ADM) =================== */
  var ADM = W.ADM = {
    me: null,
    kepala: function (eyebrow, judul, sub, aksi) {
      return '<div class="kepala-hal masuk"><div class="judul">' + (eyebrow ? '<div class="eyebrow"><i></i>' + e(eyebrow) + '</div>' : '') + '<h1>' + judul + '</h1>' + (sub ? '<p>' + sub + '</p>' : '') + '</div>' + (aksi ? '<div class="aksi">' + aksi + '</div>' : '') + '</div>';
    },
    kpi: function (o) {
      return '<' + (o.href ? 'a href="' + o.href + '"' : 'div') + ' class="kartu kpi ' + (o.kelas || '') + (o.href ? ' klik' : '') + '" style="text-decoration:none;color:inherit"><div class="atas"><span class="label-kecil">' + e(o.label) + '</span><span class="ikon">' + ik(o.ikon || 'grafik') + '</span></div>' +
        '<div class="nilai">' + o.nilai + '</div>' + (o.sub ? '<div class="sub">' + o.sub + '</div>' : '') + (o.href ? '</a>' : '</div>');
    },
    avatar: function (ini, kelas) { return '<span class="avatar ' + (kelas || 'terang') + '">' + e(ini || '?') + '</span>'; },
    inisial: function (n) { var p = String(n || '').replace(/^(H|Hj|Ust|M|Dr)\.?\s+/i, '').trim().split(/\s+/); return ((p[0] || '?')[0] + (p[1] ? p[1][0] : (p[0] || '?')[1] || '')).toUpperCase(); },
    chip: function (st) {
      var p = { Menunggu: ['menunggu', 'pasir'], Disetujui: ['disetujui', 'cek'], Ditolak: ['ditolak', 'x'], Diproses: ['diproses', ''], Selesai: ['selesai', 'cek'], Dibatalkan: ['dibatalkan', 'x'],
        Aktif: ['ok', ''], Nonaktif: ['bahaya', ''], Tayang: ['ok', 'play'], Draft: ['menunggu', 'edit'], Arsip: ['', 'arsip'], Berjalan: ['diproses', ''], Dihentikan: ['bahaya', ''], Antri: ['menunggu', ''], Terkirim: ['disetujui', 'cek'], Gagal: ['ditolak', 'x'], Batal: ['', ''] }[st] || ['', ''];
      return '<span class="chip ' + p[0] + '">' + (p[1] ? ik(p[1]) : '') + e(st) + '</span>';
    },
    pil: function (n, kelas) { return '<span class="pil-poin ' + (kelas || 'terang kecil') + '"><span class="koin">' + ik('koin') + '</span>' + F.angka(n) + ' Poin</span>'; },
    sumber: function (s, p) { return s === 'promo' ? '<span class="chip emas">' + ik('api') + 'Promo +' + p + '</span>' : s === 'override' ? '<span class="chip emas">' + ik('bintang') + 'Override +' + p + '</span>' : '<span class="chip">Global +' + p + '</span>'; },
    tabel: function (kolom, baris, kosong, kelas) {
      if (!baris.length) return '<div class="kartu pad">' + MR.UI.kosong(kosong || 'Belum ada data') + '</div>';
      return '<div class="tabel-wadah"><table class="tabel responsif ' + (kelas || '') + '"><thead><tr>' + kolom.map(function (k) { return '<th>' + k + '</th>'; }).join('') + '</tr></thead><tbody>' + baris.join('') + '</tbody></table></div>';
    },
    td: function (label, isi, kelas) { return '<td data-l="' + e(label) + '"' + (kelas ? ' class="' + kelas + '"' : '') + '>' + isi + '</td>'; },
    paginasi: function (total, hal, per, label) {
      var n = Math.max(1, Math.ceil(total / per)); if (total <= per) return total ? '<div class="paginasi"><span>Menampilkan <b>' + total + '</b> ' + (label || 'data') + '</span></div>' : '';
      var tombol = [], dari = Math.max(1, Math.min(hal - 2, n - 4)), sampai = Math.min(n, dari + 4);
      for (var i = dari; i <= sampai; i++) tombol.push('<button type="button" data-a="hal" data-h="' + i + '" class="' + (i === hal ? 'aktif' : '') + '">' + i + '</button>');
      return '<div class="paginasi"><span>Menampilkan <b>' + Math.min(per, total - (hal - 1) * per) + '</b> dari <b>' + F.angka(total) + '</b> ' + (label || 'data') + '</span><div class="hal">' +
        '<button type="button" data-a="hal" data-h="' + (hal - 1) + '"' + (hal <= 1 ? ' disabled' : '') + ' aria-label="Sebelumnya">' + ik('kiri') + '</button>' + tombol.join('') +
        '<button type="button" data-a="hal" data-h="' + (hal + 1) + '"' + (hal >= n ? ' disabled' : '') + ' aria-label="Berikutnya">' + ik('kanan') + '</button></div></div>';
    },
    fld: function (label, input, k, kelas, bantuan) { return '<div class="fld ' + (kelas || '') + '"' + (k ? ' data-k="' + k + '"' : '') + '><label>' + label + '</label>' + input + (bantuan ? '<small class="redup" style="font-size:11.5px">' + bantuan + '</small>' : '') + '<span class="galat"></span></div>'; },
    inp: function (name, val, at) { return '<input class="inp" name="' + name + '" value="' + e(val == null ? '' : val) + '" ' + (at || '') + '>'; },
    sel: function (name, opsi, val, at) { return '<select class="inp" name="' + name + '" ' + (at || '') + '>' + opsi.map(function (o) { o = [].concat(o); return '<option value="' + e(o[0]) + '"' + (String(o[0]) === String(val) ? ' selected' : '') + '>' + e(o[1] === undefined ? o[0] : o[1]) + '</option>'; }).join('') + '</select>'; },
    area: function (name, val, at) { return '<textarea class="inp" name="' + name + '" ' + (at || 'rows="4"') + '>' + e(val || '') + '</textarea>'; },
    saklar: function (name, on, at) { return '<label class="saklar"><input type="checkbox" name="' + name + '"' + (on ? ' checked' : '') + ' ' + (at || '') + '><span></span></label>'; },
    ambil: function (root) {
      var o = {};
      qsa('[name]', root).forEach(function (i) {
        if (i.type === 'checkbox') o[i.name] = i.checked;
        else if (i.type === 'radio') { if (i.checked) o[i.name] = i.value; }
        else o[i.name] = i.value.trim ? i.value.trim() : i.value;
      });
      return o;
    },
    /** tulis + toast + muat ulang. buang: RegExp cache yang wajib segar */
    simpan: function (btn, action, payload, opsi) {
      opsi = opsi || {};
      return MR.UI.kerja(btn, function () { return API.T(action, payload, { buang: opsi.buang || /^adm\.|^crm\.|^notif\.|^wa\./ }); }, { form: opsi.form }).then(function (d) {
        if (opsi.modal) opsi.modal.tutup(true);
        if (d && d._pesan && opsi.toast !== false) MR.UI.toast(d._pesan, 'ok');
        if (opsi.muatUlang !== false) MR.Router.muatUlang();
        ADM.lonceng(true);
        return d;
      });
    },
    unduh: function (nama, isi, tipe) {
      var b = new Blob([isi], { type: tipe || 'text/csv;charset=utf-8' }), a = D.createElement('a');
      a.href = URL.createObjectURL(b); a.download = nama; D.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    },
    csv: function (judul, kolom, rows) {
      var esc = function (v) { v = v == null ? '' : String(v); return /[",;\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      var isi = '﻿' + [kolom].concat(rows).map(function (r) { return r.map(esc).join(','); }).join('\r\n');
      ADM.unduh(judul.replace(/[^\w-]+/g, '_') + '_' + F.hariIniWIB() + '.csv', isi);
    },
    pdf: function (judul, kolom, rows) {
      var w = W.open('', '_blank'); if (!w) { MR.UI.toast('Izinkan pop-up untuk mencetak PDF.', 'warn'); return; }
      var app = (API.lihatCache('admin.me', {}) || {}).app || {};
      w.document.write('<!DOCTYPE html><html lang="id"><head><meta charset="utf-8"><title>' + e(judul) + '</title><style>body{font:12px/1.45 "Plus Jakarta Sans",Arial,sans-serif;margin:28px;color:#141210}h1{font-size:19px;margin:0}' +
        '.kop{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #D4AF37;padding-bottom:10px;margin-bottom:14px}.kop small{color:#7a7368}table{width:100%;border-collapse:collapse}th{background:#0E0E10;color:#F5D061;text-align:left;padding:7px 8px;font-size:10.5px;text-transform:uppercase;letter-spacing:.06em}' +
        'td{padding:6px 8px;border-bottom:1px solid #eee;vertical-align:top}tr:nth-child(even) td{background:#FAF8F5}@media print{button{display:none}}</style></head><body><div class="kop"><div><small>' + e(app.APP_ORG || 'SHAHIB IbadTour') + ' · ' + e(app.APP_NAMA || 'Reward Reels') + '</small><h1>' + e(judul) + '</h1></div><small>Dicetak ' + e(new Date().toLocaleString('id-ID')) + ' · ' + rows.length + ' baris</small></div>' +
        '<table><thead><tr>' + kolom.map(function (k) { return '<th>' + e(k) + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + e(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' +
        '<p style="margin-top:20px"><button onclick="print()">Cetak / Simpan PDF</button></p><script>setTimeout(function(){print()},400)<\/script></body></html>');
      w.document.close();
    },
    ekspor: function (btn, jenis, format, extra) {
      MR.UI.kerja(btn, function () { return API.panggil('adm.ekspor', Object.assign({ jenis: jenis }, extra || {})); }).then(function (d) {
        if (!d.rows.length) { MR.UI.toast('Tidak ada data pada rentang ini.', 'warn'); return; }
        if (format === 'pdf') ADM.pdf(d.judul, d.kolom, d.rows); else ADM.csv(d.judul, d.kolom, d.rows);
        MR.UI.toast(d.rows.length + ' baris diekspor (' + format.toUpperCase() + ').', 'ok');
      }).catch(function () { });
    },
    lonceng: function (paksa) {
      API.Q('adm.notifikasi', {}, { segar: paksa ? 0 : 25000, paksa: !!paksa, saatBaru: aturLonceng }).then(aturLonceng).catch(function () { });
    },
    ledger: function (id) { bukaLedger(id); },
    galeri: function (url, judul, info) {
      MR.UI.modal({ judul: judul || 'Screenshot', lebar: true, isi: '<div class="lightbox"><img src="' + e(url) + '" alt="Screenshot"></div>' + (info || ''), kaki: '<a class="btn" href="' + e(url) + '" target="_blank" rel="noopener">' + ik('luar') + 'Buka ukuran asli</a><button type="button" class="btn hitam" data-tutup>Tutup</button>' });
    }
  };
  function aturLonceng(d) {
    if (!d) return;
    var t = qs('#titik-lonceng'); t.hidden = !d.total; t.textContent = d.total > 99 ? '99+' : d.total;
    qsa('[data-badge]').forEach(function (b) { var n = d[b.dataset.badge] || 0; b.textContent = n; b.hidden = !n; });
    ADM._lonceng = d;
  }

  /* =================== SHELL =================== */
  var MENU = [
    ['Ikhtisar', [['dashboard', 'Dashboard', 'dashboard'], ['verifikasi', 'Verifikasi Cepat', 'pindai', 'menunggu']]],
    ['Verifikasi & Laporan', [['manual', 'Input Laporan Manual', 'papan']]],
    ['Poin & Reward', [['poin', 'Penyesuaian Poin', 'koin'], ['promo', 'Pengaturan Poin & Promo', 'toa'], ['tier', 'Tier & Periode Syiar', 'medali'], ['katalog', 'Katalog Hadiah', 'hadiah'], ['klaim', 'Klaim Reward', 'paket', 'klaim']]],
    ['Konten & Member', [['materi', 'Materi Video Reels', 'video'], ['tugas', 'Tugas Tambahan', 'bintang', 'tugas'], ['member', 'Kelola Member', 'users'], ['aktivitas', 'Aktivitas Member', 'mata']]],
    ['Pengaturan', [['aturan', 'Aturan Lapor & Waktu', 'jam'], ['wa', 'Pusat WhatsApp', 'pesan', 'notifGagal'], ['tampilan', 'Tampilan & Klasemen', 'palet'], ['audit', 'Ekspor & Audit Log', 'audit'], ['akun', 'Akun Admin', 'kunci', null, true]]]
  ];
  var JUDUL = {}; MENU.forEach(function (g) { g[1].forEach(function (m) { JUDUL[m[0]] = [g[0], m[1]]; }); });
  JUDUL.crm = JUDUL.import = JUDUL.member;   // alamat lama → Kelola Member
  function bangunSidebar() {
    qs('#sb-nav').innerHTML = MENU.map(function (g) {
      var item = g[1].filter(function (m) { return !m[4] || (ADM.me && ADM.me.super); });
      if (!item.length) return '';
      return '<div class="sb-grup">' + e(g[0]) + '</div>' + item.map(function (m) {
        return '<a class="sb-item" href="#/' + m[0] + '" data-menu="' + m[0] + '" title="' + e(m[1]) + '">' + ik(m[2]) + '<span class="sb-lbl">' + e(m[1]) + '</span>' + (m[3] ? '<span class="badge" data-badge="' + m[3] + '" hidden>0</span>' : '') + '</a>';
      }).join('');
    }).join('');
  }
  function tampilShell(ya) {
    qs('#kerangka').hidden = !ya; qs('#nav-bawah').hidden = !ya; qs('#login').hidden = ya;
  }
  function pasangProfil() {
    var me = ADM.me; if (!me) return;
    qs('#nama-admin').textContent = me.nama; qs('#peran-admin').textContent = me.peran; qs('#av-admin').textContent = ADM.inisial(me.nama);
    qs('#sb-peran').textContent = me.peran + ' Online';
  }
  var tSesi = null;
  function detakSesi() {
    clearInterval(tSesi);
    var t = function () {
      var exp = Number(LS.get('rr_admin_exp') || 0), s = F.sisa(new Date(exp).toISOString());
      if (!s && Sesi.token) Sesi.habis({ message: 'Sesi admin berakhir' });   // tetap cek kedaluwarsa, tanpa chip di layar
    };
    t(); tSesi = setInterval(t, 30000);
  }
  function menuProfil() {
    var lama = qs('#menu-profil'); if (lama) { lama.remove(); return; }
    var m = D.createElement('div'); m.className = 'menu-tarik'; m.id = 'menu-profil';
    m.innerHTML = '<div class="bagian">' + e(ADM.me.nama) + ' · ' + e(ADM.me.peran) + '</div>' +
      '<button type="button" data-x="sandi">' + ik('kunci') + 'Ganti Kata Sandi</button>' +
      '<a href="index.html" target="_blank" rel="noopener">' + ik('luar') + 'Buka Portal Member</a>' +
      '<button type="button" data-x="tema">' + ik('bulan') + 'Mode Terang / Gelap</button>' +
      '<button type="button" data-x="keluar" style="color:var(--bahaya)">' + ik('keluar') + 'Keluar Konsol</button>';
    qs('#btn-profil').parentNode.appendChild(m);
    m.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-x]'); if (!b) return; m.remove();
      if (b.dataset.x === 'keluar') keluar(); else if (b.dataset.x === 'tema') R.Tema.alih(); else if (b.dataset.x === 'sandi') gantiSandi();
    });
  }
  function menuLonceng() {
    var lama = qs('#menu-lonceng'); if (lama) { lama.remove(); return; }
    var d = ADM._lonceng || {}, m = D.createElement('div'); m.className = 'menu-tarik'; m.id = 'menu-lonceng';
    m.innerHTML = '<div class="bagian">Perlu tindakan</div>' +
      '<a href="#/verifikasi">' + ik('pindai') + 'Laporan menunggu verifikasi <span class="n chip menunggu">' + (d.menunggu || 0) + '</span></a>' +
      '<a href="#/verifikasi?tab=perhatian">' + ik('peringatan') + 'Perlu perhatian (flag) <span class="n chip ditolak">' + (d.perhatian || 0) + '</span></a>' +
      '<a href="#/klaim">' + ik('paket') + 'Klaim reward diproses <span class="n chip diproses">' + (d.klaim || 0) + '</span></a>' +
      '<a href="#/tugas?tab=bukti">' + ik('bintang') + 'Bukti tugas tambahan menunggu <span class="n chip menunggu">' + (d.tugas || 0) + '</span></a>' +
      '<a href="#/wa?tab=antrean">' + ik('pesan') + 'Notifikasi WA gagal <span class="n chip">' + (d.notifGagal || 0) + '</span></a>';
    qs('#btn-lonceng').parentNode.appendChild(m);
    m.addEventListener('click', function () { m.remove(); });
  }
  D.addEventListener('click', function (ev) {
    if (!ev.target.closest('#btn-profil, #menu-profil')) { var a = qs('#menu-profil'); if (a) a.remove(); }
    if (!ev.target.closest('#btn-lonceng, #menu-lonceng')) { var b = qs('#menu-lonceng'); if (b) b.remove(); }
  });
  function keluar() {
    MR.UI.konfirmasi({ judul: 'Keluar dari konsol?', pesan: 'Sesi di perangkat ini akan diakhiri.', ok: 'Keluar' }).then(function (ya) {
      if (!ya) return;
      API.panggil('admin.logout', {}, { diam: true }).catch(function () { });
      Sesi.hapus(); LS.del('rr_admin_exp'); ADM.me = null; MR.Router.lupakan(); tampilLogin();
    });
  }
  function gantiSandi() {
    var m = MR.UI.modal({ judul: 'Ganti Kata Sandi', sempit: true, isi: '<form class="form" onsubmit="return false">' + ADM.fld('Kata sandi lama', '<input class="inp" type="password" name="lama" autocomplete="current-password">', 'lama') +
      ADM.fld('Kata sandi baru', '<input class="inp" type="password" name="baru" autocomplete="new-password">', 'baru', '', 'Minimal 10 karakter, kombinasi huruf & angka.') + ADM.fld('Ulangi sandi baru', '<input class="inp" type="password" name="ulang" autocomplete="new-password">', 'ulang') + '</form>',
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="ok-sandi">Simpan Sandi</button>' });
    qs('#ok-sandi', m.el).onclick = function () {
      var f = ADM.ambil(m.el); if (f.baru !== f.ulang) { MR.UI.tandaiGalat(qs('form', m.el), { ulang: 'Tidak sama' }); return; }
      MR.UI.kerja(this, function () { return API.T('admin.gantiSandi', { lama: f.lama, baru: f.baru }); }, { form: qs('form', m.el) }).then(function (d) {
        m.tutup(true); MR.UI.toast(d._pesan || 'Sandi diganti.', 'ok'); Sesi.hapus(); LS.del('rr_admin_exp'); tampilLogin();
      }).catch(function () { });
    };
  }
  MR.Router.saatAktif = function (r) {
    MR.Shell.aktifkan(r.id);
    var j = JUDUL[r.id] || ['Admin', r.id];
    qs('#remah').innerHTML = 'Admin / ' + e(j[0]) + ' / <b>' + e(j[1]) + '</b>'; qs('#judul-tb').textContent = j[1];
    D.title = j[1] + ' · Admin Console';
  };
  MR.Router.penjaga = function (r) {
    if (!API.siap()) { tampilShell(false); qs('#login').innerHTML = '<div class="belum-siap kartu pad" style="max-width:560px;margin:60px auto">' + MR.UI.kosong('Admin Console belum terhubung ke server', 'Isi GAS_URL di js/config.js dengan URL /exec Web App Apps Script, lalu push ulang ke GitHub.') + '</div>'; return true; }
    if (!Sesi.token) { tampilLogin(); return true; }
    /* menu khusus Superadmin: Admin biasa diarahkan ke dashboard (server tetap menolak aksinya) */
    if (ADM.me && !ADM.me.super && ['akun'].indexOf(r.id) > -1) { MR.UI.toast('Menu ini khusus Superadmin.', 'warn'); MR.Router.ke('dashboard', true); return true; }
  };

  /* =================== LOGIN =================== *
   * Mode diatur Superadmin (Akun Admin → Metode Login): sandi | google | keduanya.
   * Info mode disimpan di perangkat agar layar login langsung tampil benar, lalu dicek ulang diam-diam. */
  var GSI = null;
  function muatGoogle() {
    if (GSI) return GSI;
    GSI = new Promise(function (ok, gagal) {
      if (W.google && W.google.accounts && W.google.accounts.id) return ok();
      var s = D.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true;
      s.onload = function () { ok(); }; s.onerror = function () { GSI = null; s.remove(); gagal(new Error('Skrip Google gagal dimuat')); };
      D.head.appendChild(s);
    });
    return GSI;
  }
  function infoLogin() { try { return JSON.parse(LS.get('rr_admin_login') || 'null') || { mode: 'sandi' }; } catch (x) { return { mode: 'sandi' }; } }
  function portalUrl() { return location.href.split('#')[0].split('?')[0].replace(/admin\.html$/, ''); }
  function loginBerhasil(h) {
    Sesi.simpan(h.token, true); LS.set('rr_admin_exp', String(h.exp)); API.Cache.kosongkan();
    ADM.me = h.me; mulaiShell(); MR.UI.toast('Selamat datang, ' + h.me.nama + '.', 'ok');
    if (!location.hash || location.hash === '#/' || location.hash === '#/login') MR.Router.ke('dashboard', true);
    MR.Router.tampilkan();
  }
  function tampilLogin() {
    tampilShell(false);
    var L = qs('#login'), info = infoLogin(), bukaSandi = false;
    var brand = {}; try { brand = JSON.parse(localStorage.getItem('rr_brand') || '{}') || {}; } catch (x) { }
    L.innerHTML = '<div class="login-admin"><section class="kiri"><div style="display:flex;align-items:center;gap:12px"><img data-app="logo"' + (R.logoTampil(Object.keys(brand).length ? brand : null) ? ' src="' + e(R.logoTampil(Object.keys(brand).length ? brand : null)) + '"' : '') + ' alt="" style="width:46px;height:46px;border-radius:14px;object-fit:contain"><div><b style="color:var(--emas-terang);letter-spacing:.06em;text-transform:uppercase" data-app="org">' + e(brand.APP_ORG || 'SHAHIB Travel') + '</b><br><small style="color:rgba(244,239,230,.6);letter-spacing:.16em;font-size:10.5px;font-weight:700">ADMIN CONSOLE</small></div></div>' +
      '<div><h1>Kelola syiar reels, poin, dan hadiah dalam satu konsol.</h1><p>Verifikasi ratusan laporan per hari dengan Quick Review, atur promo poin dinamis, dan kirim notifikasi WhatsApp otomatis.</p>' +
      '<div class="fitur"><div>' + ik('pindai') + 'Verifikasi cepat & persetujuan massal</div><div>' + ik('toa') + 'Poin dinamis: standar, promo berbatas waktu, override per video</div><div>' + ik('perisai') + 'Audit lengkap & data aman di Script Properties</div></div></div>' +
      '<small style="color:rgba(244,239,230,.45)">Reward Content Reels · SHAHIB IbadTour</small></section>' +
      '<section class="kanan"><div class="login-kotak" id="login-kotak"></div></section></div>';
    var kot = qs('#login-kotak', L);
    function gambar() {
      var g = info.mode !== 'sandi' && !!info.clientId, hanyaG = info.mode === 'google' && g, tampilForm = !hanyaG || bukaSandi;
      kot.innerHTML = '<div class="fld"><span class="eyebrow" style="display:inline-flex;align-items:center;gap:7px;font:800 11px var(--f-isi);letter-spacing:.14em;color:var(--merek-tua);text-transform:uppercase">' + ik('gembok') + 'Akses Terbatas</span><h2 style="font-size:26px;margin-top:6px">Masuk Admin Console</h2><p class="redup" style="font-size:13px;margin-top:4px">Sesi berlaku maksimal 6 jam.</p></div>' +
        (g ? '<div class="login-google"><div class="g-tombol" id="g-tombol"><span class="g-muat"><i class="putar"></i>Menyiapkan tombol Google…</span></div><small class="redup">Gunakan akun Google yang emailnya terdaftar sebagai admin.</small></div>' : '') +
        (g && tampilForm ? '<div class="login-atau"><span>' + (hanyaG ? 'cadangan Superadmin' : 'atau dengan kata sandi') + '</span></div>' : '') +
        (tampilForm ? '<form class="form" id="form-login" onsubmit="return false" style="grid-template-columns:1fr">' +
          ADM.fld('Username atau email', '<input class="inp" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" placeholder="admin atau nama@email.com">', 'username') +
          ADM.fld('Kata sandi', '<input class="inp" type="password" name="password" autocomplete="current-password" placeholder="••••••••••">', 'password') +
          '<div class="fld"><button type="submit" class="btn hitam lebar tinggi" id="btn-login">Masuk ke Konsol ' + ik('panah-kanan') + '</button></div>' +
          '<div class="fld login-lupa"><button type="button" class="tautan" data-x="lupa">' + ik('kunci', 'kecil') + 'Lupa kata sandi?</button></div>' +
          (hanyaG ? '<p class="redup" style="font-size:12px">Mode login Google aktif — kata sandi hanya berlaku untuk akun Superadmin.</p>' : '') +
          (API.demo ? '<div class="demo-info">' + ik('info', 'kecil') + ' <b>Mode demo:</b> username <b>admin</b> · sandi <b>demo12345</b> (Superadmin), atau <b>verifikator</b> · <b>demo12345</b> (Admin).</div>' : '') +
          '</form>'
          : '<button type="button" class="btn hantu lebar login-cadangan" data-x="sandi">' + ik('kunci') + 'Masuk dengan sandi (khusus Superadmin)</button>');
      var f = qs('#form-login', kot);
      if (f) f.addEventListener('submit', function () {
        var d = ADM.ambil(f), btn = qs('#btn-login', f);
        if (!d.username || !d.password) { MR.UI.tandaiGalat(f, { username: !d.username ? 'Wajib' : undefined, password: !d.password ? 'Wajib' : undefined }); return; }
        MR.UI.kerja(btn, function () { return API.panggil('admin.login', { username: d.username, password: d.password, portalUrl: portalUrl() }, { abaikanAuth: true }); }, { form: f }).then(loginBerhasil).catch(function () { });
      });
      if (g) pasangGoogle();
      if (W.innerWidth > 860 && f) setTimeout(function () { var i = qs('[name=username]', f); if (i && !MR.UI.adaLapis()) i.focus(); }, 100);
    }
    function pasangGoogle() {
      var el = qs('#g-tombol', kot); if (!el) return;
      muatGoogle().then(function () {
        if (!el.isConnected) return;
        W.google.accounts.id.initialize({ client_id: info.clientId, callback: function (r) { masukGoogle(r && r.credential, el); }, ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true, context: 'signin' });
        el.innerHTML = '';
        W.google.accounts.id.renderButton(el, { type: 'standard', theme: 'outline', size: 'large', text: 'signin_with', shape: 'pill', logo_alignment: 'left', width: Math.max(220, Math.min(380, kot.clientWidth || 320)), locale: 'id' });
      }).catch(function () { el.innerHTML = '<span class="g-gagal">' + ik('wifi-mati', 'kecil') + 'Tombol Google gagal dimuat. Periksa koneksi lalu muat ulang halaman.</span>'; });
    }
    function masukGoogle(cred, el) {
      if (!cred) return;
      el.classList.add('memuat'); MR.Muat.mulai();
      API.panggil('admin.google', { credential: cred, portalUrl: portalUrl() }, { abaikanAuth: true, diam: true }).then(loginBerhasil)
        .catch(function (er) { MR.UI.galat(er, 'Login Google'); })
        .then(function () { MR.Muat.selesai(); el.classList.remove('memuat'); });
    }
    kot.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-x]'); if (!b) return;
      if (b.dataset.x === 'sandi') { bukaSandi = true; gambar(); var i = qs('[name=username]', kot); if (i) i.focus(); }
      else if (b.dataset.x === 'lupa') { var u = qs('[name=username]', kot); lupaSandi(u ? u.value.trim() : '', function (id) { var x = qs('[name=username]', kot); if (x) { x.value = id; qs('[name=password]', kot).focus(); } }); }
    });
    gambar();
    /* cek ulang mode login di latar — bila Superadmin mengubahnya, layar ikut berubah */
    API.panggil('admin.info', {}, { diam: true, baca: true, abaikanAuth: true }).then(function (d) {
      if (!d) return; LS.set('rr_admin_login', JSON.stringify(d));
      if (d.mode !== info.mode || d.clientId !== info.clientId) { info = d; if (!Sesi.token && L.isConnected && !L.hidden) gambar(); }
    }).catch(function () { });
  }
  /** Lupa sandi: 1) minta kode ke email akun · 2) isi kode + sandi baru */
  function lupaSandi(idAwal, selesai) {
    var id = '';
    var m = MR.UI.modal({ judul: 'Lupa kata sandi', sub: 'Kode 6 digit dikirim ke email akun admin', sempit: true,
      isi: '<form class="form" id="f-lupa1" onsubmit="return false">' + ADM.fld('Username atau email akun', '<input class="inp" name="id" autocomplete="username" autocapitalize="none" spellcheck="false" value="' + e(idAwal || '') + '">', 'id') +
        '<p class="redup" style="font-size:12.5px;line-height:1.55">Kode hanya dikirim bila akun memiliki email. Akun tanpa email: minta Superadmin mengatur sandi baru di menu <b>Akun Admin</b>.</p></form>' +
        '<form class="form" id="f-lupa2" onsubmit="return false" hidden><div class="info-kirim" id="info-kirim"></div>' +
        ADM.fld('Kode 6 digit', '<input class="inp kode-otp" name="kode" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="••••••">', 'kode') +
        ADM.fld('Sandi baru', '<input class="inp" type="password" name="baru" autocomplete="new-password" placeholder="min. 10 karakter, huruf + angka">', 'baru') +
        ADM.fld('Ulangi sandi baru', '<input class="inp" type="password" name="ulang" autocomplete="new-password">', 'ulang') +
        '<button type="button" class="tautan" data-x="ulang">' + ik('ulang', 'kecil') + 'Kirim ulang kode</button></form>',
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="lupa-ok">' + ik('kirim') + 'Kirim Kode</button>' });
    var f1 = qs('#f-lupa1', m.el), f2 = qs('#f-lupa2', m.el), ok = qs('#lupa-ok', m.el);
    function minta() {
      id = ADM.ambil(f1).id;
      if (!id) { MR.UI.tandaiGalat(f1, { id: 'Wajib' }); return; }
      MR.UI.kerja(ok, function () { return API.panggil('admin.lupa', { id: id }, { abaikanAuth: true }); }, { form: f1 }).then(function (d) {
        f1.hidden = true; f2.hidden = false;
        qs('#info-kirim', f2).innerHTML = ik('pesan') + '<span>' + e((d && d._pesan) || 'Kode dikirim bila akun terdaftar dan memiliki email.') + '</span>';
        ok.innerHTML = ik('kunci') + 'Simpan Sandi Baru';
        setTimeout(function () { qs('[name=kode]', f2).focus(); }, 60);
      }).catch(function () { });
    }
    function simpan() {
      var d = ADM.ambil(f2);
      if (d.baru !== d.ulang) { MR.UI.tandaiGalat(f2, { ulang: 'Tidak sama dengan sandi baru' }); return; }
      MR.UI.kerja(ok, function () { return API.panggil('admin.resetKode', { id: id, kode: d.kode, baru: d.baru }, { abaikanAuth: true }); }, { form: f2 }).then(function (h) {
        m.tutup(true); MR.UI.toast((h && h._pesan) || 'Kata sandi baru tersimpan.', 'ok', { judul: 'Sandi diganti' });
        if (selesai) selesai((h && h.username) || id);
      }).catch(function () { });
    }
    ok.onclick = function () { if (f2.hidden) minta(); else simpan(); };
    f1.addEventListener('submit', minta); f2.addEventListener('submit', simpan);
    qs('[data-x=ulang]', f2).onclick = function () { f2.hidden = true; f1.hidden = false; ok.innerHTML = ik('kirim') + 'Kirim Kode'; };
    setTimeout(function () { var i = qs('[name=id]', f1); if (i) i.focus(); }, 60);
  }
  function mulaiShell() {
    tampilShell(true); bangunSidebar(); pasangProfil(); detakSesi(); ADM.lonceng(false);
    MR.Shell.aktifkan(MR.Router.sekarang ? MR.Router.sekarang.id : 'dashboard');
    API.Q('admin.me', {}, { segar: 60000, saatBaru: aturMe }).then(aturMe).catch(function () { });
    API.prefetch([['adm.dashboard', { periode: '7' }], ['adm.laporan.list', { tab: 'menunggu', per: 12, hal: 1, urut: 'awal' }], ['adm.member.list', {}]]);
  }
  function aturMe(d) {
    if (!d) return; ADM.me = d.me; pasangProfil(); R.branding(d.app);
    qs('#chip-promo').hidden = !(d.event && d.event.berlangsung);
    if (!qs('.sb-item')) bangunSidebar();
  }

  /* =================== DASHBOARD =================== */
  function grafikTren(wadah, data, target) {
    var w = wadah.clientWidth || 600, h = 240, pl = 34, pr = 46, pt = 16, pb = 28, n = data.length;
    var maks = Math.max(target || 0, Math.max.apply(null, data.map(function (d) { return d.masuk; }))) * 1.15 || 10;
    var x = function (i) { return pl + (n === 1 ? (w - pl - pr) / 2 : i * (w - pl - pr) / (n - 1)); }, y = function (v) { return pt + (h - pt - pb) * (1 - v / maks); };
    var titik = data.map(function (d, i) { return [x(i), y(d.masuk)]; });
    var path = titik.map(function (p, i) {
      if (!i) return 'M' + p[0] + ' ' + p[1];
      var a = titik[i - 1], cx = (a[0] + p[0]) / 2; return 'C' + cx + ' ' + a[1] + ' ' + cx + ' ' + p[1] + ' ' + p[0] + ' ' + p[1];
    }).join(' ');
    var kisi = [0, .25, .5, .75, 1].map(function (f) { var v = Math.round(maks * f); return '<line x1="' + pl + '" x2="' + (w - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>'; }).join('');
    var labelY = [0, .5, 1].map(function (f) { var v = Math.round(maks * f); return '<text x="' + (pl - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + v + '</text>'; }).join('');
    var langkah = Math.ceil(n / 8), labelX = data.map(function (d, i) { return i % langkah === 0 || i === n - 1 ? '<text x="' + x(i) + '" y="' + (h - 6) + '" text-anchor="middle">' + Number(d.tgl.slice(8)) + ' ' + R.BULAN[Number(d.tgl.slice(5, 7)) - 1].slice(0, 3) + '</text>' : ''; }).join('');
    var akhir = titik[n - 1];
    wadah.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="Tren laporan masuk per hari"><defs><linearGradient id="gradLuas" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--seri-1)" stop-opacity=".22"/><stop offset="1" stop-color="var(--seri-1)" stop-opacity="0"/></linearGradient></defs>' +
      '<g class="kisi">' + kisi + '</g><g class="sumbu">' + labelY + labelX + '</g>' +
      (target ? '<line class="target" x1="' + pl + '" x2="' + (w - pr) + '" y1="' + y(target) + '" y2="' + y(target) + '"/><text class="target-label" x="' + (w - pr + 4) + '" y="' + (y(target) + 4) + '">Target</text>' : '') +
      '<path class="luas" d="' + path + ' L' + akhir[0] + ' ' + y(0) + ' L' + titik[0][0] + ' ' + y(0) + 'Z"/><path class="garis-seri" d="' + path + '"/>' +
      '<line class="silang" x1="0" x2="0" y1="' + pt + '" y2="' + (h - pb) + '"/>' +
      '<circle class="titik-seri" cx="' + akhir[0] + '" cy="' + akhir[1] + '" r="5"/><text class="label-akhir" x="' + (akhir[0] + 9) + '" y="' + (akhir[1] - 8) + '">' + data[n - 1].masuk + '</text>' +
      '<circle class="titik-seri" id="titik-hover" cx="-20" cy="-20" r="5" style="opacity:0"/></svg><div class="tooltip-grafik" role="status"></div>';
    MR.animasiGaris(wadah);
    var svg = qs('svg', wadah), tip = qs('.tooltip-grafik', wadah), silang = qs('.silang', svg), th = qs('#titik-hover', svg);
    function tunjuk(i) {
      var d = data[i], p = titik[i], skala = svg.getBoundingClientRect().width / w;
      silang.setAttribute('x1', p[0]); silang.setAttribute('x2', p[0]); th.setAttribute('cx', p[0]); th.setAttribute('cy', p[1]); th.style.opacity = 1;
      tip.innerHTML = ''; var t = D.createElement('div'); t.className = 't'; t.textContent = F.hari(d.tgl) + (d.promo ? ' · promo' : ''); tip.appendChild(t);
      [['Laporan masuk', d.masuk, 'var(--seri-1)'], ['Disetujui', d.disetujui, 'transparent'], ['Target harian', target, 'transparent']].forEach(function (r) {
        var row = D.createElement('div'); row.className = 'r'; var key = D.createElement('i'); key.style.background = r[2]; var b = D.createElement('b'); b.textContent = r[1]; var s = D.createElement('span'); s.textContent = r[0];
        row.appendChild(key); row.appendChild(b); row.appendChild(s); tip.appendChild(row);
      });
      tip.style.left = (p[0] * skala) + 'px'; tip.style.top = (p[1] * skala) + 'px'; tip.classList.add('tampil');
    }
    svg.addEventListener('pointermove', function (ev) {
      var r = svg.getBoundingClientRect(), px = (ev.clientX - r.left) * w / r.width, best = 0, jarak = 1e9;
      titik.forEach(function (p, i) { var dd = Math.abs(p[0] - px); if (dd < jarak) { jarak = dd; best = i; } }); tunjuk(best);
    });
    svg.addEventListener('pointerleave', function () { tip.classList.remove('tampil'); th.style.opacity = 0; });
    svg.setAttribute('tabindex', '0');
    svg.addEventListener('keydown', function (ev) { var i = Number(svg.dataset.i || n - 1); if (ev.key === 'ArrowLeft') i = Math.max(0, i - 1); else if (ev.key === 'ArrowRight') i = Math.min(n - 1, i + 1); else return; svg.dataset.i = i; tunjuk(i); });
  }
  function donut(wadah, st) {
    var bag = [['Disetujui', st.disetujui, 'var(--st-good)', 'cek'], ['Menunggu', st.menunggu, 'var(--st-warning)', 'pasir'], ['Ditolak', st.ditolak, 'var(--st-critical)', 'x']];
    var tot = Math.max(1, st.total), r = 78, K = 2 * Math.PI * r, mulai = 0;
    var seg = bag.map(function (b) {
      var len = b[1] / tot * K, gap = b[1] && len > 4 ? 2 : 0;
      var s = '<circle class="seg-donut" cx="95" cy="95" r="' + r + '" fill="none" stroke="' + b[2] + '" stroke-width="18" stroke-dasharray="' + Math.max(0, len - gap) + ' ' + K + '" stroke-dashoffset="' + (-mulai) + '"><title>' + b[0] + ': ' + b[1] + '</title></circle>';
      mulai += len; return s;
    }).join('');
    wadah.innerHTML = '<div class="donut-wadah"><svg viewBox="0 0 190 190" aria-hidden="true"><circle cx="95" cy="95" r="' + r + '" fill="none" stroke="var(--isian)" stroke-width="18"/>' + seg + '</svg>' +
      '<div class="tengah"><small>TOTAL LAPOR</small><b>' + F.angka(st.total) + '</b><small style="color:var(--ok);font-weight:700">' + st.persen + '% Disetujui</small></div></div>' +
      '<div class="legenda-status">' + bag.map(function (b) { return '<div><i style="background:' + b[2] + '"></i>' + ik(b[3]) + '<span>' + b[0] + '</span><b>' + F.angka(b[1]) + '</b><small>' + (st.total ? Math.round(b[1] / st.total * 1000) / 10 : 0) + '%</small></div>'; }).join('') + '</div>';
  }
  MR.Router.daftar('dashboard', {
    judul: 'Dashboard', kerangka: 'dashboard',
    render: function (ctx) {
      var per = ctx.st.periode || '7';
      return API.Q('adm.dashboard', { periode: per }, { segar: 30000 }).then(function (d) {
        if (ctx.basi()) return;
        var k = d.kpi, ev = d.event, m = d.materi, now = new Date();
        var naik = k.naik == null ? '' : '<span class="naik-turun ' + (k.naik >= 0 ? 'naik' : 'turun') + '">' + ik(k.naik >= 0 ? 'naik' : 'bawah', 'kecil') + (k.naik >= 0 ? '+' : '') + k.naik + '% vs kemarin</span>';
        var rinci = Object.keys(k.rincianKlaim || {}).map(function (x) { return k.rincianKlaim[x] + ' ' + x.split(' ').slice(0, 2).join(' '); }).join(', ');
        ctx.el.innerHTML = ADM.kepala('Operasional Syiar Live', 'Ikhtisar Operasional Program Syiar Reels', ik('kalender', 'kecil') + ' ' + e(F.hari(d.hari)) + ' · ' + now.toTimeString().slice(0, 5) + ' WIB · <span style="color:var(--ok);font-weight:700">Sinkronisasi otomatis aktif</span>',
          '<a class="btn" href="#/manual">' + ik('plus') + 'Input Laporan Manual</a><a class="btn hitam" href="#/verifikasi">' + ik('petir') + 'Verifikasi Cepat <span class="chip emas" style="height:22px">' + k.menunggu + ' Antrean</span></a>') +
          '<div class="grid kpi-baris" style="grid-template-columns:repeat(auto-fit,minmax(178px,1fr))">' +
          ADM.kpi({ label: 'Menunggu Verifikasi', nilai: F.angka(k.menunggu), ikon: 'pasir', kelas: 'sorot masuk', href: '#/verifikasi', sub: 'Perlu review admin · <b>Verifikasi sekarang →</b>' }) +
          ADM.kpi({ label: 'Perlu Perhatian', nilai: F.angka(k.perhatian), ikon: 'peringatan', kelas: 'peringatan masuk-2', href: '#/verifikasi?tab=perhatian', sub: 'Viewers &lt; minimum / di luar jam' }) +
          ADM.kpi({ label: 'Laporan Hari Ini', nilai: F.angka(k.lapHari), ikon: 'kamera', kelas: 'hijau masuk-2', sub: naik + '<br>Target harian: ' + k.targetHarian + ' laporan' }) +
          ADM.kpi({ label: 'Member Aktif', nilai: F.angka(k.memberAktif) + '<small>/' + k.memberTotal + '</small>', ikon: 'users', kelas: 'masuk-3', href: '#/member', sub: '<div class="progres-tipis emas" style="margin:4px 0 6px"><i data-p="' + Math.round(k.memberAktif / Math.max(1, k.memberTotal) * 100) + '"></i></div>' + Math.round(k.memberAktif / Math.max(1, k.memberTotal) * 1000) / 10 + '% aktif' }) +
          ADM.kpi({ label: 'Poin Disalurkan', nilai: '<span class="teks-emas">' + F.angka(k.poinBulan) + '</span>', ikon: 'koin', kelas: 'masuk-3', sub: 'Bulan ' + e(F.bulanTahun(d.bulan)) + '<br>Rata-rata <b>' + k.rataPoin + ' poin/member</b>' }) +
          ADM.kpi({ label: 'Klaim Reward', nilai: F.angka(k.klaim), ikon: 'paket', kelas: 'biru masuk-4', href: '#/klaim', sub: (rinci || 'Tidak ada klaim tertunda') + '<br><b>Proses klaim →</b>' }) + '</div>' +
          '<div class="grid g-2-1" style="margin-top:16px">' +
          (ev.aktif ? '<section class="event-k masuk-2"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><span class="chip hitam">' + ik('api') + 'Event Poin Dinamis ' + (ev.berlangsung ? 'Aktif' : 'Terjadwal') + '</span><span class="chip" style="background:rgba(255,255,255,.6);color:#2A2109">' + ik('pasir') + '<span data-hitung-adm="' + e(ev.berakhir) + '">…</span></span></div>' +
            '<h2>Promo +' + ev.nilai + ' Poin per Laporan Reels Disetujui</h2><p>Periode aktif ' + e(F.tgl(ev.mulai)) + ' – ' + e(F.tgl(ev.selesai)) + '. Semua materi reels yang tayang di periode ini otomatis bernilai ' + ev.nilai + ' poin (' + Math.round(ev.nilai / Math.max(1, ev.poinDefault)) + '× lipat poin standar).</p>' +
            '<div class="baris-bawah"><span class="no-bulat" style="width:38px;height:38px">' + ik('cek') + '</span><div class="tumbuh"><b>' + F.angka(ev.memberPromo) + ' member sudah menerima bonus</b><small>' + F.angka(ev.laporanPromo) + ' laporan promo disetujui · +' + F.angka(ev.bonusPoin) + ' poin tambahan</small></div><a class="btn hitam kecil" href="#/promo">' + ik('slider') + 'Atur Promo Poin</a></div></section>'
            : '<section class="event-k mati masuk-2"><span class="chip">' + ik('api') + 'Event Poin Dinamis</span><h2>Belum ada promo poin aktif</h2><p class="redup">Jadwalkan promo berbatas waktu (mis. +3 poin selama 3 hari) untuk mendongkrak partisipasi.</p><div style="margin-top:14px"><a class="btn hitam" href="#/promo">' + ik('plus') + 'Jadwalkan Promo</a></div></section>') +
          (m ? '<section class="kartu pad masuk-3"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><span class="label-kecil">' + ik('video', 'kecil') + ' Materi Tayang Hari Ini</span>' + ADM.sumber(m.sumberPoin, m.poin) + '</div>' +
            '<div style="display:flex;gap:12px;margin-top:12px"><img src="' + e(R.urlGambar(m.thumb, 300) || 'assets/thumb-materi.svg') + '" data-kosong="assets/thumb-materi.svg" alt="" style="width:66px;height:96px;border-radius:12px;object-fit:cover;flex:none;background:var(--kartu-2)"><div class="tumbuh"><small class="label-kecil" style="color:var(--merek-tua)">Reels #' + e(m.no) + '</small><b style="display:block;font-size:14.5px;line-height:1.35;margin-top:4px">' + e(m.judul) + '</b>' +
            '<small class="redup" style="display:block;margin-top:6px;font-size:12px">' + ik('unduh', 'kecil') + ' ' + F.angka(m.unduh) + '× diunduh · ' + ik('salin', 'kecil') + ' ' + F.angka(m.salin) + '× caption</small></div></div>' +
            '<div style="display:flex;align-items:center;gap:12px;margin-top:14px;padding:12px;border-radius:14px;background:var(--kartu-2);border:1px solid var(--garis)"><div class="avatar emas" style="--uk:44px;font-size:12px">' + m.persen + '%</div><div class="tumbuh"><b style="font-size:13.5px">' + F.angka(m.laporan) + ' / ' + F.angka(k.memberAktif) + ' Member Syiar</b><small class="redup" style="display:block;font-size:11.5px">Telah submit laporan</small></div><a class="btn kecil" href="#/materi">Lihat Materi</a></div></section>'
            : '<section class="kartu pad">' + MR.UI.kosong('Belum ada materi hari ini', 'Unggah materi video di menu Materi Video Reels.', '<a class="btn hitam kecil" href="#/materi">' + ik('plus') + 'Tambah Materi</a>') + '</section>') + '</div>' +
          '<div class="grid g-2-1" style="margin-top:16px"><section class="kartu pad masuk-3"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:flex-start"><div><h2 style="font-size:18px">Tren Pelaporan Reels</h2><p class="redup" style="font-size:12.5px;margin-top:2px">Laporan masuk per hari' + (k.verifRata != null ? ' · rata-rata verifikasi <b>' + k.verifRata + ' menit</b>' : '') + '</p></div>' +
          '<div class="seg" style="min-width:250px" id="seg-per"><span class="pil"></span>' + [['7', '7 Hari'], ['30', '30 Hari'], ['bulan', 'Bulan Ini']].map(function (p) { return '<button type="button" data-a="per" data-p="' + p[0] + '" class="' + (per === p[0] ? 'aktif' : '') + '">' + p[1] + '</button>'; }).join('') + '</div></div>' +
          '<div class="grafik-wadah" id="grafik"></div><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:10px;font-size:12px;color:var(--redup)"><span><svg width="22" height="6" style="vertical-align:middle"><line x1="0" x2="22" y1="3" y2="3" stroke="var(--emas)" stroke-width="2" stroke-dasharray="5 4"/></svg> Garis putus emas = target harian ' + k.targetHarian + ' laporan</span><button type="button" class="btn hantu kecil" data-a="tabel">' + ik('daftar') + 'Lihat sebagai tabel</button></div><div id="tabel-tren"></div></section>' +
          '<section class="kartu pad masuk-4"><div style="display:flex;justify-content:space-between"><h2 style="font-size:18px">Status Verifikasi</h2><span class="chip biasa">Hari ini</span></div><p class="redup" style="font-size:12.5px;margin-top:2px">Proporsi peninjauan laporan reels</p><div id="donut"></div>' +
          '<a class="btn hantu lebar" href="#/audit" style="margin-top:12px">' + ik('riwayat') + 'Lihat Log Audit Validasi</a></section></div>' +
          '<div class="grid g-2-1" style="margin-top:16px"><section class="kartu masuk-4"><div style="display:flex;justify-content:space-between;align-items:center;padding:18px 20px 6px;gap:10px"><div><h2 style="font-size:18px">Antrean Verifikasi Kilat</h2><p class="redup" style="font-size:12.5px">Prioritas laporan paling awal masuk</p></div><a class="btn kecil" href="#/verifikasi">Buka Quick Review ' + ik('panah-kanan') + '</a></div>' +
          ADM.tabel(['Member Syiar', 'Bukti', 'Metrik Tayang', 'Status', 'Tindakan'], d.antrean.map(function (r) {
            return '<tr>' + ADM.td('Member', '<div class="sel-orang">' + ADM.avatar(r.inisial) + '<div><b>' + e(r.nama) + '</b><small>' + e(r.kota) + ' · ' + e(r.jam) + ' WIB</small></div></div>', 'utama-m') +
              ADM.td('Bukti', '<img class="thumb-kecil" src="' + e(r.foto) + '" alt="" data-a="ss" data-u="' + e(r.foto) + '" style="cursor:zoom-in">') +
              ADM.td('Metrik', '<b>' + F.angka(r.v) + '</b> penonton' + (r.flag ? '<br><span class="chip menunggu" style="margin-top:4px">' + ik('peringatan') + e(r.alasan) + '</span>' : '')) +
              ADM.td('Status', r.flag ? '<span class="chip ditolak">Perlu Perhatian</span>' : ADM.chip('Menunggu')) +
              ADM.td('Aksi', r.flag ? '<a class="btn kecil" href="#/verifikasi?tab=perhatian">Tinjau Detail</a>' : '<div style="display:flex;gap:6px"><button type="button" class="btn setuju kecil" data-a="setuju" data-id="' + e(r.id) + '">Setujui</button><button type="button" class="btn tolak kecil" data-a="tolak" data-id="' + e(r.id) + '">Tolak</button></div>') + '</tr>';
          }), 'Antrean kosong — semua laporan sudah diverifikasi 🎉') + '</section>' +
          '<section class="kartu pad masuk-4"><div style="display:flex;justify-content:space-between;align-items:center"><div><h2 style="font-size:18px">' + ik('piala') + ' Top 5 Leaderboard</h2><p class="redup" style="font-size:12px">Akumulasi poin ' + e(F.bulanTahun(d.bulan)) + '</p></div><span class="chip ok">Live</span></div><div style="margin-top:10px">' +
          (d.top.length ? d.top.map(function (r) { return '<div class="baris-mini r' + r.rank + '"><span class="rk">' + r.rank + '</span><div class="tumbuh"><b>' + e(r.nama) + '</b><small>' + e(r.kota) + ' · ' + r.lap + ' laporan disetujui</small></div>' + ADM.pil(r.poin) + '</div>'; }).join('') : '<p class="redup">Belum ada poin bulan ini.</p>') +
          '</div><a class="btn hantu lebar" href="#/tampilan" style="margin-top:10px">' + ik('grafik') + 'Kelola Klasemen &amp; Tampilan</a></section></div>';
        ctx.aksi({
          per: function (t) { ctx.st.periode = t.dataset.p; MR.Router.muatUlang(); },
          setuju: function (t) { ADM.simpan(t, 'adm.laporan.setujui', { ids: [t.dataset.id] }); },
          tolak: function (t) { W.ADM_tolak([t.dataset.id]); },
          ss: function (t) { ADM.galeri(t.dataset.u); },
          tabel: function () {
            var w = qs('#tabel-tren', ctx.el);
            w.innerHTML = w.innerHTML ? '' : '<div style="margin-top:12px">' + ADM.tabel(['Tanggal', 'Laporan masuk', 'Disetujui', 'Target'], d.tren.slice().reverse().map(function (t) { return '<tr>' + ADM.td('Tanggal', e(F.hari(t.tgl))) + ADM.td('Masuk', '<b>' + t.masuk + '</b>') + ADM.td('Disetujui', t.disetujui) + ADM.td('Target', k.targetHarian) + '</tr>'; })) + '</div>';
          }
        });
        ctx.grafik(function () { grafikTren(qs('#grafik', ctx.el), d.tren, k.targetHarian); });
        ctx.nanti(function () {
          donut(qs('#donut', ctx.el), d.status);
          var s = qs('#seg-per', ctx.el), b = qs('button.aktif', s), p = qs('.pil', s); if (b) { p.style.width = b.offsetWidth + 'px'; p.style.transform = 'translateX(' + (b.offsetLeft - 4) + 'px)'; }
          requestAnimationFrame(function () { requestAnimationFrame(function () { qsa('.progres-tipis i', ctx.el).forEach(function (i) { i.style.transform = 'scaleX(' + i.dataset.p / 100 + ')'; }); }); });
        });
      });
    }
  });
  setInterval(function () {
    qsa('[data-hitung-adm]').forEach(function (el) { var s = F.sisa(el.dataset.hitungAdm); el.textContent = s ? 'Sisa ' + s.teks : 'Berakhir'; });
  }, 1000);

  /* =================== VERIFIKASI CEPAT (QUICK REVIEW) =================== */
  var ALASAN = ['Viewers kurang dari minimum', 'Screenshot buram / terpotong', 'Jam tayang tidak terlihat', 'Bukan materi hari ini', 'Screenshot duplikat / bukan milik sendiri'];
  W.ADM_tolak = function (ids, sesudah) {
    var m = MR.UI.modal({ judul: 'Tolak ' + ids.length + ' Laporan', sub: 'Member akan diminta memperbaiki & lapor ulang (bila masih dalam batas waktu).', sempit: true,
      isi: '<div class="alasan-cepat">' + ALASAN.map(function (a) { return '<button type="button" data-al="' + e(a) + '">' + e(a) + '</button>'; }).join('') + '</div><form class="form" onsubmit="return false">' + ADM.fld('Alasan (dikirim ke member)', ADM.area('alasan', '', 'rows="3" placeholder="Pilih alasan cepat atau tulis sendiri…"'), 'alasan') + '</form>',
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn bahaya" id="ok-tolak">' + ik('x-bulat') + 'Tolak Laporan</button>' });
    m.on('click', '[data-al]', function (t) { qsa('[data-al]', m.el).forEach(function (x) { x.classList.toggle('aktif', x === t); }); qs('[name=alasan]', m.el).value = t.dataset.al; });
    qs('#ok-tolak', m.el).onclick = function () {
      var al = qs('[name=alasan]', m.el).value.trim();
      if (!al) { MR.UI.tandaiGalat(qs('form', m.el), { alasan: 'Wajib diisi' }); return; }
      ADM.simpan(this, 'adm.laporan.tolak', { ids: ids, alasan: al }, { modal: m, form: qs('form', m.el) }).then(sesudah || function () { }).catch(function () { });
    };
  };
  function kartuReview(r, dipilih, minV) {
    var kurang = r.v < minV, ket = r.flag ? '<span class="ket waspada">' + ik('peringatan', 'kecil') + e(r.alasan) + '</span>' : '<span class="ket">' + ik('cek-bulat', 'kecil') + 'Memenuhi syarat (Min. ' + minV + ')</span>';
    var menunggu = r.st === 'Menunggu';
    return '<article class="kartu kartu-review' + (dipilih ? ' dipilih' : '') + (r.flag && menunggu ? ' perhatian' : '') + '" data-kr="' + e(r.id) + '">' +
      '<div class="kepala-kr">' + (menunggu ? '<input type="checkbox" data-a="pilih" data-id="' + e(r.id) + '"' + (dipilih ? ' checked' : '') + ' aria-label="Pilih ' + e(r.nama) + '">' : '') + '<span class="mono">' + e(r.id) + '</span><span class="tumbuh"></span><span class="chip biasa">' + (r.src === 'Admin' ? 'Manual' : 'Member App') + (r.rev ? ' · revisi ' + r.rev : '') + '</span></div>' +
      (r.flag && menunggu ? '<div class="flag">' + ik('peringatan', 'kecil') + e(r.alasan) + '</div>' : '') +
      '<div class="ss" data-a="lihat" data-id="' + e(r.id) + '"><img src="' + e(r.foto) + '" alt="Screenshot ' + e(r.nama) + '" loading="lazy"><div class="bawah"><span class="' + (kurang ? 'kurang' : '') + '">' + ik('mata', 'kecil') + F.angka(r.v) + ' Penonton</span><span>' + e(r.jam) + ' WIB</span></div></div>' +
      '<div class="nama-kr"><b>' + e(r.nama) + '</b><small>' + e(r.kota) + '</small></div>' + '<small class="redup" style="font-size:11.5px;margin-top:-6px">#' + e(r.no) + ' ' + e(r.judul) + ' · ' + e(F.relatif(r.ts)) + '</small>' + ket +
      (menunggu ? '<div class="potensi"><span>Potensi reward</span><b>+' + r.potensi + ' Poin' + (r.potensiSumber === 'promo' ? ' (Promo)' : r.potensiSumber === 'override' ? ' (Spesial)' : '') + '</b></div>' +
        '<div class="aksi-kr">' + (r.flag ? '<button type="button" class="btn kecil" data-a="lihat" data-id="' + e(r.id) + '">' + ik('mata') + 'Tinjau</button>' : '<button type="button" class="btn setuju" data-a="setuju" data-id="' + e(r.id) + '">' + ik('cek') + 'Setujui</button>') +
        '<button type="button" class="btn tolak" data-a="tolak" data-id="' + e(r.id) + '">' + ik('x') + 'Tolak</button></div>' + (r.flag ? '<button type="button" class="btn hantu kecil" data-a="dispensasi" data-id="' + e(r.id) + '">' + ik('cek-bulat') + 'Setujui Khusus (Dispensasi)</button>' : '')
        : '<div class="potensi"><span>' + ADM.chip(r.st) + '</span><b>' + (r.st === 'Disetujui' ? '+' + r.poin + ' Poin' : e(r.cat || '')) + '</b></div><small class="redup" style="font-size:11.5px">Oleh ' + e(r.oleh || '-') + ' · ' + e(F.jam(r.tv)) + ' WIB</small>' +
          (r.st === 'Disetujui' ? '<button type="button" class="btn hantu kecil" data-a="tolak" data-id="' + e(r.id) + '">' + ik('ulang') + 'Koreksi (tolak)</button>' : '')) + '</article>';
  }
  MR.Router.daftar('verifikasi', {
    judul: 'Verifikasi Cepat', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.tab = ctx.q.tab || st.tab || 'menunggu'; st.hal = st.hal || 1; st.pilih = st.pilih || {}; st.mode = st.mode || MR.Pref.ambil('mode_review', 'grid');
      var param = { tab: st.tab, materi: st.materi || '', kota: st.kota || '', cari: st.cari || '', urut: st.urut || 'awal', hal: st.hal, per: 12 };
      return API.Q('adm.laporan.list', param, { segar: 25000 }).then(function (d) {
        if (ctx.basi()) return;
        if (ctx.q.tab) { history.replaceState(null, '', '#/verifikasi'); }
        var dipilih = Object.keys(st.pilih).filter(function (k) { return st.pilih[k]; }), n = dipilih.length;
        var tabs = [['menunggu', 'Semua Menunggu', d.counts.menunggu], ['normal', 'Normal & Memenuhi Syarat', d.counts.normal], ['perhatian', '● Perlu Perhatian', d.counts.perhatian], ['riwayat', 'Riwayat Hari Ini', d.counts.riwayat]];
        var isi = st.mode === 'tabel' ? '<section class="kartu">' + ADM.tabel(['', 'ID / Member', 'Bukti', 'Viewers', 'Jam', 'Materi', 'Potensi', 'Status', 'Aksi'], d.rows.map(function (r) {
          var mng = r.st === 'Menunggu';
          return '<tr class="' + (r.flag && mng ? 'perhatian' : '') + '">' + ADM.td('Pilih', mng ? '<input type="checkbox" class="cekbox" data-a="pilih" data-id="' + e(r.id) + '"' + (st.pilih[r.id] ? ' checked' : '') + '>' : '') +
            ADM.td('Member', '<div class="sel-orang">' + ADM.avatar(ADM.inisial(r.nama)) + '<div><b>' + e(r.nama) + '</b><small>' + e(r.id) + ' · ' + e(r.kota) + '</small></div></div>', 'utama-m') +
            ADM.td('Bukti', '<img class="thumb-kecil" src="' + e(r.foto) + '" alt="" data-a="lihat" data-id="' + e(r.id) + '" style="cursor:zoom-in">') + ADM.td('Viewers', '<b class="' + (r.v < d.minViewers ? '' : '') + '">' + F.angka(r.v) + '</b>' + (r.flag ? ' ' + ik('peringatan', 'kecil') : '')) +
            ADM.td('Jam', e(r.jam)) + ADM.td('Materi', '#' + e(r.no)) + ADM.td('Potensi', '+' + r.potensi) + ADM.td('Status', ADM.chip(r.st)) +
            ADM.td('Aksi', mng ? '<div style="display:flex;gap:6px"><button type="button" class="btn setuju kecil" data-a="setuju" data-id="' + e(r.id) + '">Setujui</button><button type="button" class="btn tolak kecil" data-a="tolak" data-id="' + e(r.id) + '">Tolak</button></div>' : e(r.oleh || '')) + '</tr>';
        }), 'Tidak ada laporan di tab ini 🎉') + ADM.paginasi(d.total, d.hal, d.per, 'laporan') + '</section>'
          : (d.rows.length ? '<div class="grid-review">' + d.rows.map(function (r) { return kartuReview(r, st.pilih[r.id], d.minViewers); }).join('') + '</div>' + '<section class="kartu" style="margin-top:14px">' + ADM.paginasi(d.total, d.hal, d.per, 'antrean') + '</section>'
            : '<section class="kartu pad">' + MR.UI.kosong(st.tab === 'riwayat' ? 'Belum ada verifikasi hari ini' : 'Antrean bersih! 🎉', st.tab === 'riwayat' ? '' : 'Semua laporan di tab ini sudah diverifikasi.') + '</section>');
        ctx.el.innerHTML = ADM.kepala('', 'Verifikasi Cepat Laporan Reels <span class="chip menunggu" style="vertical-align:middle;margin-left:6px">● ' + d.counts.menunggu + ' Antrean</span>', 'Periksa screenshot tayangan WhatsApp Story member, validasi jumlah penonton, dan berikan poin syiar harian secara cepat atau massal.',
          '<span class="chip biasa">' + ik('segar', 'kecil') + 'Sinkron otomatis (30 detik)</span><button type="button" class="btn ikon" data-a="segar" aria-label="Muat ulang">' + ik('segar') + '</button>') +
          '<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:12px"><div class="tab-hitung tumbuh">' + tabs.map(function (t) { return '<button type="button" data-a="tab" data-t="' + t[0] + '" class="' + (st.tab === t[0] ? 'aktif' : '') + '">' + t[1] + '<span class="n">' + t[2] + '</span></button>'; }).join('') + '</div>' +
          '<div class="tab-hitung"><button type="button" data-a="mode" data-m="grid" class="' + (st.mode === 'grid' ? 'aktif' : '') + '">' + ik('grid') + 'Grid</button><button type="button" data-a="mode" data-m="tabel" class="' + (st.mode === 'tabel' ? 'aktif' : '') + '">' + ik('daftar') + 'Tabel</button></div></div>' +
          '<section class="kartu bar-filter" style="margin-bottom:14px"><div class="cari">' + ik('cari') + '<input class="inp" data-f="q" placeholder="Cari nama member, kota, atau ID laporan…" value="' + e(st.cari || '') + '"></div>' +
          ADM.sel('materi', [['', 'Semua materi']].concat(d.facet.materi.map(function (m) { return [m.id, '#' + m.no + ' ' + m.judul.slice(0, 26)]; })), st.materi || '', 'data-f="materi"') +
          ADM.sel('kota', [['', 'Semua kota']].concat(d.facet.kota.map(function (k) { return [k, k]; })), st.kota || '', 'data-f="kota"') +
          ADM.sel('urut', [['awal', 'Paling awal'], ['terbaru', 'Terbaru'], ['viewers', 'Viewers terbanyak']], st.urut || 'awal', 'data-f="urut"') + '</section>' +
          (st.tab !== 'riwayat' && st.tab !== 'perhatian' && d.idsNormal.length ? '<div class="bar-massal"><label class="cek"><input type="checkbox" data-a="semuaNormal"' + (d.idsNormal.length && d.idsNormal.every(function (i) { return st.pilih[i]; }) ? ' checked' : '') + '><span><b>Pilih Semua yang Normal (' + d.idsNormal.length + ' Laporan)</b><small>Laporan bertanda Perlu Perhatian dilewati otomatis untuk keamanan.</small></span></label>' +
            '<div class="potensi">' + ik('koin') + '<div><b>+' + F.angka(d.potensiNormal) + ' Total Poin Siap Disalurkan</b><small>dari semua laporan normal</small></div></div>' +
            '<button type="button" class="btn emas" data-a="setujuTerpilih"' + (n ? '' : ' disabled') + '>' + ik('petir') + 'Setujui Terpilih (' + n + ')</button><button type="button" class="btn" style="background:rgba(255,255,255,.08);color:#fff;border-color:rgba(255,255,255,.15)" data-a="tolakTerpilih"' + (n ? '' : ' disabled') + '>' + ik('x-bulat') + 'Tolak Terpilih</button></div>' : '') + isi;
        var byId = {}; d.rows.forEach(function (r) { byId[r.id] = r; });
        function setujui(ids, btn, disp) {
          ids.forEach(function (id) { var k = qs('[data-kr="' + id + '"]', ctx.el); if (k) k.classList.add('keluar'); });
          MR.UI.kerja(btn, function () { return API.T('adm.laporan.setujui', { ids: ids, dispensasi: !!disp }, { buang: /^adm\.|^member\./ }); }).then(function (h) {
            ids.forEach(function (id) { delete st.pilih[id]; }); MR.UI.toast(h._pesan, 'ok', { judul: '✅ Disetujui' }); R.konfeti(W.innerWidth - 120, 120, 18); MR.Router.muatUlang(); ADM.lonceng(true);
          }).catch(function () { qsa('.keluar', ctx.el).forEach(function (k) { k.classList.remove('keluar'); }); });
        }
        ctx.aksi({
          tab: function (t) { st.tab = t.dataset.t; st.hal = 1; MR.Router.muatUlang(); },
          mode: function (t) { st.mode = t.dataset.m; MR.Pref.simpan('mode_review', st.mode); MR.Router.tampilkan({ diam: true }); },
          hal: function (t) { st.hal = Number(t.dataset.h); MR.Router.muatUlang(); W.scrollTo(0, 0); },
          segar: function () { API.Cache.buang(/^adm\.laporan/); MR.Router.muatUlang(); },
          pilih: function (t) { st.pilih[t.dataset.id] = t.checked; MR.Router.tampilkan({ diam: true }); },
          semuaNormal: function (t) { var on = t.checked; d.idsNormal.forEach(function (i) { st.pilih[i] = on; }); MR.Router.tampilkan({ diam: true }); },
          setuju: function (t) { setujui([t.dataset.id], t); },
          dispensasi: function (t) { MR.UI.konfirmasi({ judul: 'Setujui khusus (dispensasi)?', pesan: 'Laporan ini ditandai perlu perhatian. Poin tetap diberikan penuh dan tercatat sebagai dispensasi di audit log.', ok: 'Ya, setujui' }).then(function (ya) { if (ya) setujui([t.dataset.id], t, true); }); },
          tolak: function (t) { W.ADM_tolak([t.dataset.id], function () { delete st.pilih[t.dataset.id]; }); },
          setujuTerpilih: function (t) { var ids = Object.keys(st.pilih).filter(function (k) { return st.pilih[k]; }); if (ids.length) setujui(ids, t); },
          tolakTerpilih: function () { var ids = Object.keys(st.pilih).filter(function (k) { return st.pilih[k]; }); if (ids.length) W.ADM_tolak(ids, function () { st.pilih = {}; }); },
          lihat: function (t) {
            var r = byId[t.dataset.id]; if (!r) return;
            var jaw = {}; try { jaw = JSON.parse(r.jaw || '{}'); } catch (x) { }
            var info = '<div class="grid g2" style="margin-top:14px"><div><b>' + e(r.nama) + '</b><p class="redup" style="font-size:12.5px">' + e(r.kota) + ' · ' + e(r.mid) + '</p></div><div style="text-align:right">' + ADM.chip(r.st) + '</div></div>' +
              '<div class="grid g3" style="margin-top:10px;font-size:13px"><div class="kartu pad" style="padding:12px"><span class="label-kecil">Viewers</span><b style="display:block;font-size:20px">' + F.angka(r.v) + '</b></div><div class="kartu pad" style="padding:12px"><span class="label-kecil">Jam posting</span><b style="display:block;font-size:20px">' + e(r.jam) + '</b></div><div class="kartu pad" style="padding:12px"><span class="label-kecil">Potensi</span><b style="display:block;font-size:20px">+' + r.potensi + '</b></div></div>' +
              (r.flag ? '<div class="peringatan-dup" style="margin-top:10px">' + ik('peringatan') + e(r.alasan) + '</div>' : '') +
              (Object.keys(jaw).length ? '<div style="margin-top:10px;font-size:12.5px">' + Object.keys(jaw).map(function (k) { return '<div><span class="redup">' + e(k) + ':</span> <b>' + e(jaw[k]) + '</b></div>'; }).join('') + '</div>' : '');
            var m = MR.UI.modal({ judul: 'Tinjau Laporan ' + r.id, sub: '#' + e(r.no) + ' ' + e(r.judul), lebar: true, isi: '<div class="grid g-1-2"><div class="lightbox"><img src="' + e(r.foto) + '" alt="Screenshot"></div><div>' + info + '</div></div>',
              kaki: r.st === 'Menunggu' ? '<button type="button" class="btn tolak" id="lb-tolak">' + ik('x') + 'Tolak</button><button type="button" class="btn setuju" id="lb-setuju">' + ik('cek') + (r.flag ? 'Setujui Khusus' : 'Setujui') + '</button>' : '<button type="button" class="btn" data-tutup>Tutup</button>' });
            if (r.st === 'Menunggu') {
              qs('#lb-setuju', m.el).onclick = function () { m.tutup(); setujui([r.id], null, r.flag); };
              qs('#lb-tolak', m.el).onclick = function () { m.tutup(); W.ADM_tolak([r.id]); };
            }
          }
        });
        ctx.on('change', '[data-f]', function (t) { var f = t.dataset.f; if (f === 'q') return; st[f === 'urut' ? 'urut' : f] = t.value; st.hal = 1; MR.Router.muatUlang(); });
        ctx.on('input', '[data-f=q]', MR.U.debounce(function (t) { st.cari = t.value; st.hal = 1; MR.Router.tampilkan({ diam: true }); setTimeout(function () { var i = qs('[data-f=q]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 30); }, 400));
      });
    }
  });
  // sinkron otomatis antrean + lonceng (polling adaptif: berhenti saat tab tersembunyi / admin diam > 2 menit)
  var aktifAt = Date.now();
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { W.addEventListener(ev, function () { aktifAt = Date.now(); }, { passive: true }); });
  setInterval(function () {
    if (!Sesi.token || D.visibilityState !== 'visible' || !ADM.me) return;
    var diam = Date.now() - aktifAt > 120000, r = MR.Router.sekarang;
    if (!diam || (Math.floor(Date.now() / 30000) % 4 === 0)) ADM.lonceng(false);
    if (r && (r.id === 'verifikasi' || r.id === 'dashboard') && !diam && !MR.UI.adaLapis()) { API.Cache.basikan(/^adm\.(laporan|dashboard)/); MR.Router.tampilkan({ diam: true }); }
  }, 30000);

  /* =================== INPUT LAPORAN MANUAL & MASSAL =================== */
  MR.Router.daftar('manual', {
    judul: 'Input Laporan Manual', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.tab = st.tab || 'massal'; st.langkah = st.langkah || 1; st.pilih = st.pilih || {}; st.nilai = st.nilai || {};
      return Promise.all([API.Q('adm.materi.list', {}, { segar: 60000 }), API.Q('adm.member.list', {}, { segar: 60000 })]).then(function (res) {
        if (ctx.basi()) return;
        var materi = res[0].rows.filter(function (m) { return m.status !== 'Arsip'; }), member = res[1].rows.filter(function (m) { return m.status === 'Aktif'; }), ev = res[0].event;
        if (!st.materi) { var hariIni = materi.filter(function (m) { return m.tanggal <= res[0].hari && m.status === 'Tayang'; })[0]; st.materi = hariIni ? hariIni.id : (materi[0] || {}).id; }
        var mat = materi.filter(function (m) { return m.id === st.materi; })[0];
        var stat = st.statusMateri && st.statusMateri.materi === st.materi ? st.statusMateri.status : null;
        if (!stat && mat) {
          API.Q('adm.materi.status', { materi: st.materi }, { segar: 15000 }).then(function (s) { if (!ctx.basi()) { st.statusMateri = s; MR.Router.tampilkan({ diam: true }); } }).catch(function () { });
        }
        var kepala = ADM.kepala('', 'Input Laporan Manual &amp; Massal <span class="chip emas" style="vertical-align:middle">' + ik('perisai') + 'Khusus Admin Operasional</span>', 'Bantu input laporan posting reels member secara individual atau sekaligus. Laporan otomatis berstatus <b>Disetujui</b> dan poin langsung disalurkan.',
          ev.berlangsung ? '<div class="kartu pad" style="padding:12px 16px;display:flex;gap:10px;align-items:center"><span class="no-bulat">' + ik('bintang') + '</span><div><b style="font-size:13px">Status Promo Aktif: +' + ev.nilai + ' Poin</b><br><small class="redup">Berlaku s.d. ' + e(F.tgl(ev.selesai)) + '</small></div></div>' : '');
        var tabs = '<div class="tab-hitung" style="margin-bottom:16px;display:inline-flex"><button type="button" data-a="tab" data-t="satuan" class="' + (st.tab === 'satuan' ? 'aktif' : '') + '">' + ik('user-plus') + 'Input Satuan (Single Member)</button><button type="button" data-a="tab" data-t="massal" class="' + (st.tab === 'massal' ? 'aktif' : '') + '">' + ik('users') + 'Input Massal / Kolektif (Bulk Stepper)</button></div>';
        if (st.tab === 'satuan') { ctx.el.innerHTML = kepala + tabs + formSatuan(materi, member, st); pasangSatuan(ctx, materi, member); return; }
        var q = (st.cari || '').toLowerCase(), daftar = member.filter(function (m) { return (!q || (m.nama + ' ' + m.kota + ' ' + m.id).toLowerCase().indexOf(q) > -1) && (!st.kota || m.kota === st.kota); });
        var dipilih = member.filter(function (m) { return st.pilih[m.id]; }), dup = dipilih.filter(function (m) { var s = stat && stat[m.id]; return s && s[0] !== 'Ditolak'; });
        var valid = dipilih.length - dup.length, poinPer = mat ? mat.poin : 0, kota = {}; member.forEach(function (m) { if (m.kota) kota[m.kota] = 1; });
        var belum = member.filter(function (m) { var s = stat && stat[m.id]; return !s || s[0] === 'Ditolak'; });
        var per = 25, hal = st.hal || 1, halaman = daftar.slice((hal - 1) * per, hal * per);
        var langkah = '<section class="kartu stepper">' + [[1, 'Pilih Materi Video & Poin'], [2, 'Pilih Member & Validasi'], [3, 'Konfirmasi & Salurkan']].map(function (l) {
          return '<div class="lk ' + (st.langkah === l[0] ? 'aktif' : st.langkah > l[0] ? 'selesai' : '') + '"><i>' + (st.langkah > l[0] ? ik('cek') : l[0]) + '</i><div><small>Langkah ' + l[0] + (st.langkah === l[0] ? ' (aktif)' : '') + '</small><b>' + l[1] + '</b></div></div>'; }).join('') + '</section>';
        var kiri = '';
        if (st.langkah === 1) {
          kiri = '<section class="kartu pad" style="margin-top:14px"><h2 style="font-size:17px;margin-bottom:12px">Pilih materi yang dilaporkan</h2>' + materi.slice(0, 14).map(function (m) {
            return '<label class="materi-baris item-klik" style="border-radius:16px;cursor:pointer;' + (m.id === st.materi ? 'box-shadow:0 0 0 2px var(--emas);background:rgba(212,175,55,.06)' : '') + '"><input type="radio" name="mtr" value="' + e(m.id) + '" data-a="materi"' + (m.id === st.materi ? ' checked' : '') + ' style="accent-color:#0E0E10"><img src="' + e(R.urlGambar(m.thumbUrl, 300) || 'assets/thumb-materi.svg') + '" data-kosong="assets/thumb-materi.svg" alt=""><div class="tumbuh"><b>#' + e(m.no) + ' ' + e(m.judul) + '</b><small>' + e(F.hari(m.tanggal)) + ' · ' + m.laporan + ' laporan</small><div class="meta">' + ADM.sumber(m.sumberPoin, m.poin) + ADM.chip(m.status) + '</div></div></label>';
          }).join('') + '<div style="display:flex;justify-content:flex-end;margin-top:12px"><button type="button" class="btn hitam" data-a="ke" data-l="2">Lanjut Pilih Member ' + ik('panah-kanan') + '</button></div></section>';
        } else if (st.langkah === 2) {
          kiri = (mat ? '<section class="kartu pad" style="margin-top:14px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><img src="' + e(R.urlGambar(mat.thumbUrl, 300) || 'assets/thumb-materi.svg') + '" data-kosong="assets/thumb-materi.svg" alt="" style="width:58px;height:80px;border-radius:12px;object-fit:cover"><div class="tumbuh"><span class="chip hitam">Reels #' + e(mat.no) + '</span> <small class="redup">Tayang: ' + e(F.tgl(mat.tanggal)) + '</small><b style="display:block;font-size:17px;margin-top:4px">' + e(mat.judul) + '</b>' +
            '<div class="peringatan-dup" style="background:var(--ok-bg);color:var(--ok);margin-top:10px;padding:10px 12px">' + ik('cek-bulat') + '<div><b>Status: Disetujui Otomatis</b><br><small>Melewati antrean Quick Review · log audit atas nama ' + e(ADM.me ? ADM.me.nama : 'admin') + '</small></div></div></div><button type="button" class="btn kecil" data-a="ke" data-l="1">' + ik('ulang') + 'Ganti Materi</button></section>' : '') +
            '<section class="kartu bar-filter" style="margin-top:14px;flex-direction:column;align-items:stretch"><div style="display:flex;gap:10px;flex-wrap:wrap"><div class="cari">' + ik('cari') + '<input class="inp" data-f="cari" placeholder="Cari nama member, kota, atau ID…" value="' + e(st.cari || '') + '"></div>' +
            ADM.sel('kota', [['', 'Semua kota (' + member.length + ' member)']].concat(Object.keys(kota).sort().map(function (k) { return [k, k]; })), st.kota || '', 'data-f="kota"') + '</div>' +
            '<div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn kecil" data-a="pilihBelum">' + ik('ceklis') + 'Pilih Belum Lapor (' + belum.length + ' Member)</button><button type="button" class="btn kecil" data-a="pilihSemua">Pilih Semua Aktif</button><button type="button" class="btn hantu kecil" data-a="reset">Reset</button>' +
            (dipilih.length ? '<span class="chip emas" style="height:32px">' + ik('cek') + dipilih.length + ' Member Dipilih</span>' : '') + '</div></section>' +
            (dup.length ? '<div class="peringatan-dup" style="margin-top:12px">' + ik('peringatan') + '<div><b>Pencegahan Duplikasi Poin Otomatis:</b> ' + dup.length + ' member terpilih sudah memiliki laporan untuk materi ini. Sistem akan <b>melewati</b> baris tersebut agar poin tidak terduplikasi.</div></div>' : '') +
            '<section class="kartu" style="margin-top:12px"><div class="bar-filter" style="border-bottom:1px solid var(--garis)">' + ik('slider') + '<b style="font-size:13px">Terapkan Parameter Massal:</b> Viewers <input class="inp-sel" id="set-v" type="number" value="' + e(st.setV || 65) + '"><button type="button" class="btn kecil" data-a="setV">Terapkan</button> Jam <input class="inp-sel" id="set-j" type="time" value="' + e(st.setJ || '14:30') + '" style="width:110px"><button type="button" class="btn kecil" data-a="setJ">Terapkan</button></div>' +
            ADM.tabel(['<input type="checkbox" class="cekbox" data-a="pilihHal">', 'Member Syiar &amp; Domisili', 'Saldo', 'Est. Penonton', 'Waktu Posting', 'Status Materi Ini'], halaman.map(function (m) {
              var s = stat && stat[m.id], sudah = s && s[0] !== 'Ditolak', nv = st.nilai[m.id] || {};
              return '<tr style="' + (sudah && st.pilih[m.id] ? 'background:var(--warn-bg)' : '') + '">' + ADM.td('Pilih', '<input type="checkbox" class="cekbox" data-a="pilihSatu" data-id="' + e(m.id) + '"' + (st.pilih[m.id] ? ' checked' : '') + '>') +
                ADM.td('Member', '<div class="sel-orang">' + ADM.avatar(m.inisial) + '<div><b>' + e(m.nama) + '</b><small>' + e(m.kota) + ' · Tier ' + e(m.tier) + '</small></div></div>', 'utama-m') +
                ADM.td('Saldo', '<b>' + F.angka(m.saldo) + '</b> Poin') +
                ADM.td('Penonton', '<input class="inp-sel" type="number" min="0" data-v="' + e(m.id) + '" value="' + e(nv.v != null ? nv.v : (st.setV || 65)) + '">') +
                ADM.td('Jam', '<input class="inp-sel" type="time" style="width:104px" data-j="' + e(m.id) + '" value="' + e(nv.j || st.setJ || '14:30') + '">') +
                ADM.td('Status', !stat ? '<span class="chip">…</span>' : sudah ? '<span class="chip menunggu">' + ik('larang') + 'Sudah Lapor ' + e(s[1]) + '</span>' : '<span class="chip ok">● Belum Lapor</span>') + '</tr>';
            }), 'Tidak ada member cocok') + ADM.paginasi(daftar.length, hal, per, 'member') + '</section>';
        } else {
          kiri = '<section class="kartu pad" style="margin-top:14px"><h2 style="font-size:17px">Konfirmasi penyaluran</h2><p class="redup" style="font-size:13px;margin-top:4px">Periksa kembali sebelum diproses. Laporan langsung berstatus Disetujui &amp; tercatat di audit log.</p>' +
            ADM.tabel(['Member', 'Viewers', 'Jam', 'Hasil'], dipilih.map(function (m) {
              var s = stat && stat[m.id], sudah = s && s[0] !== 'Ditolak', nv = st.nilai[m.id] || {};
              return '<tr>' + ADM.td('Member', '<b>' + e(m.nama) + '</b>', 'utama-m') + ADM.td('Viewers', e(nv.v != null ? nv.v : st.setV || 65)) + ADM.td('Jam', e(nv.j || st.setJ || '14:30')) + ADM.td('Hasil', sudah ? '<span class="chip menunggu">Dilewati (sudah lapor)</span>' : '<span class="chip ok">+' + poinPer + ' Poin</span>') + '</tr>';
            }), 'Belum ada member dipilih') + '<div style="display:flex;justify-content:space-between;margin-top:12px"><button type="button" class="btn" data-a="ke" data-l="2">' + ik('panah-kiri') + 'Kembali</button></div></section>';
        }
        var kanan = '<section class="kartu pad ringkas-massal masuk-2"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><h2 style="font-size:18px">' + ik('papan') + ' Ringkasan Laporan Massal</h2><span class="chip biasa">Langkah ' + st.langkah + '/3</span></div>' +
          '<div class="total"><span class="label-kecil" style="color:rgba(244,239,230,.65)">Total Poin Disalurkan</span><div style="display:flex;align-items:baseline;gap:8px;margin-top:8px"><span class="besar">+' + F.angka(valid * poinPer) + '</span><b>Total Poin</b></div><small style="color:rgba(244,239,230,.7);display:block;margin-top:6px">' + valid + ' member valid × ' + poinPer + ' poin ' + (mat ? (mat.sumberPoin === 'promo' ? 'promo' : mat.sumberPoin === 'override' ? 'spesial' : 'standar') : '') + '</small></div>' +
          '<div style="margin-top:12px"><div class="baris-r"><span>' + ik('users', 'kecil') + ' Member Diproses</span><b>' + valid + ' Orang</b></div><div class="baris-r"><span>' + ik('larang', 'kecil') + ' Dilewati (Sudah Lapor)</span><b style="color:var(--warn)">' + dup.length + ' Orang</b></div>' +
          '<div class="baris-r"><span>Poin Standar</span><b>' + (ev.poinDefault * valid) + ' Poin</b></div>' + (mat && mat.poin > ev.poinDefault ? '<div class="baris-r"><span>Bonus ' + (mat.sumberPoin === 'promo' ? 'Event Promo' : 'Override') + '</span><b style="color:var(--ok)">+' + ((mat.poin - ev.poinDefault) * valid) + ' Poin</b></div>' : '') +
          '<div class="baris-r" style="border:0"><span>Otoritas Input</span><b>' + e(ADM.me ? ADM.me.nama : '-') + '</b></div></div>' +
          '<label class="saklar-besar' + (st.kirimWA !== false ? ' on' : '') + '" style="margin-top:12px;cursor:pointer"><input type="checkbox" class="cekbox" data-a="wa"' + (st.kirimWA !== false ? ' checked' : '') + '><small style="font-size:12px;line-height:1.45">Kirim pesan WhatsApp konfirmasi penambahan poin ke masing-masing <b>' + valid + ' member</b> via gateway Fonnte (bila aktif).</small></label>' +
          (st.langkah < 3 ? '<button type="button" class="btn hitam lebar tinggi" data-a="ke" data-l="' + (st.langkah + 1) + '" style="margin-top:14px"' + (st.langkah === 2 && !valid ? ' disabled' : '') + '>' + (st.langkah === 1 ? 'Lanjut Pilih Member' : 'Lanjut Konfirmasi') + ' ' + ik('panah-kanan') + '</button>'
            : '<button type="button" class="btn emas lebar tinggi" data-a="proses" style="margin-top:14px"' + (valid ? '' : ' disabled') + '>' + ik('rocket') + 'Proses &amp; Salurkan ' + F.angka(valid * poinPer) + ' Poin Sekarang</button>') +
          '<button type="button" class="btn hantu lebar" data-a="tab" data-t="satuan" style="margin-top:8px">' + ik('user-plus') + 'Ingin input 1 member saja? <b style="color:var(--merek-tua)">CEPAT</b></button></section>';
        ctx.el.innerHTML = kepala + tabs + langkah + '<div class="grid g-2-1" style="align-items:start">' + '<div>' + kiri + '</div><div style="margin-top:14px">' + kanan + '</div></div>';
        function simpanNilai() { qsa('[data-v]', ctx.el).forEach(function (i) { (st.nilai[i.dataset.v] = st.nilai[i.dataset.v] || {}).v = Number(i.value); }); qsa('[data-j]', ctx.el).forEach(function (i) { (st.nilai[i.dataset.j] = st.nilai[i.dataset.j] || {}).j = i.value; }); }
        ctx.aksi({
          tab: function (t) { st.tab = t.dataset.t; MR.Router.tampilkan({ diam: true }); },
          materi: function (t) { st.materi = t.value; st.statusMateri = null; MR.Router.tampilkan({ diam: true }); },
          ke: function (t) { simpanNilai(); st.langkah = Number(t.dataset.l); MR.Router.tampilkan({ diam: true }); W.scrollTo(0, 0); },
          pilihBelum: function () { belum.forEach(function (m) { st.pilih[m.id] = true; }); MR.Router.tampilkan({ diam: true }); },
          pilihSemua: function () { member.forEach(function (m) { st.pilih[m.id] = true; }); MR.Router.tampilkan({ diam: true }); },
          reset: function () { st.pilih = {}; st.nilai = {}; MR.Router.tampilkan({ diam: true }); },
          pilihSatu: function (t) { simpanNilai(); st.pilih[t.dataset.id] = t.checked; MR.Router.tampilkan({ diam: true }); },
          pilihHal: function (t) { simpanNilai(); halaman.forEach(function (m) { st.pilih[m.id] = t.checked; }); MR.Router.tampilkan({ diam: true }); },
          hal: function (t) { simpanNilai(); st.hal = Number(t.dataset.h); MR.Router.tampilkan({ diam: true }); },
          setV: function () { st.setV = Number(qs('#set-v', ctx.el).value) || 0; Object.keys(st.nilai).forEach(function (k) { delete st.nilai[k].v; }); MR.Router.tampilkan({ diam: true }); },
          setJ: function () { st.setJ = qs('#set-j', ctx.el).value; Object.keys(st.nilai).forEach(function (k) { delete st.nilai[k].j; }); MR.Router.tampilkan({ diam: true }); },
          wa: function (t) { st.kirimWA = t.checked; MR.Router.tampilkan({ diam: true }); },
          proses: function (t) {
            var entries = dipilih.map(function (m) { var nv = st.nilai[m.id] || {}; return { id: m.id, viewers: nv.v != null ? nv.v : (st.setV || 65), jam: nv.j || st.setJ || '14:30' }; });
            MR.UI.kerja(t, function () { return API.T('adm.laporan.manual', { materi: st.materi, entries: entries, kirimWA: st.kirimWA !== false }, { buang: /^adm\.|^member\./ }); }).then(function (h) {
              R.konfeti(null, 200, 36); MR.UI.toast(h._pesan, 'ok', { judul: '🚀 Poin disalurkan' });
              ctx.st.langkah = 1; ctx.st.pilih = {}; ctx.st.nilai = {}; ctx.st.statusMateri = null; MR.Router.muatUlang(); ADM.lonceng(true);
            }).catch(function () { });
          }
        });
        ctx.on('input', '[data-f=cari]', MR.U.debounce(function (t) { simpanNilai(); st.cari = t.value; st.hal = 1; MR.Router.tampilkan({ diam: true }); setTimeout(function () { var i = qs('[data-f=cari]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 30); }, 350));
        ctx.on('change', '[data-f=kota]', function (t) { simpanNilai(); st.kota = t.value; st.hal = 1; MR.Router.tampilkan({ diam: true }); });
      });
    }
  });
  function formSatuan(materi, member, st) {
    return '<div class="grid g-2-1" style="align-items:start"><section class="kartu pad"><form class="form" id="form-satuan" onsubmit="return false">' +
      ADM.fld('Member syiar *', '<input class="inp" name="cariMember" list="dl-member" placeholder="Ketik nama / ID / kota…" autocomplete="off"><datalist id="dl-member">' + member.map(function (m) { return '<option value="' + e(m.id + ' · ' + m.nama + ' · ' + m.kota) + '">'; }).join('') + '</datalist>', 'member', 'l4') +
      ADM.fld('Materi video *', ADM.sel('materi', materi.slice(0, 30).map(function (m) { return [m.id, '#' + m.no + ' · ' + F.tgl(m.tanggal) + ' · ' + m.judul.slice(0, 40) + ' (+' + m.poin + ')']; }), st.materi), 'materi', 'l2') +
      ADM.fld('Jumlah viewers *', ADM.inp('viewers', 65, 'type="number" min="0"'), 'viewers', 'l2') + ADM.fld('Jam posting *', ADM.inp('jam', F.jamWIB(), 'type="time"'), 'jam', 'l2') +
      ADM.fld('Kirim WA ke member', '<div style="height:46px;display:flex;align-items:center">' + ADM.saklar('kirimWA', true) + '</div>', '', 'l2') +
      ADM.fld('Bukti screenshot (opsional)', '<input class="inp" type="file" accept="image/*" id="foto-satuan" style="padding-top:10px">', 'foto', '', 'Maks. 25 MB — otomatis dikompres &lt; 300 KB di browser.') +
      ADM.fld('Catatan', ADM.inp('catatan', '', 'placeholder="Mis. lapor via WA pribadi karena HP rusak"'), 'catatan') +
      '<div class="fld"><button type="button" class="btn emas tinggi" id="simpan-satuan">' + ik('cek-bulat') + 'Simpan &amp; Setujui Langsung</button></div></form></section>' +
      '<section class="kartu pad"><h3>' + ik('info') + ' Kapan memakai input satuan?</h3><ul class="redup" style="font-size:13px;line-height:1.7;padding-left:18px;margin-top:8px"><li>Member melapor lewat chat WhatsApp pribadi.</li><li>HP member bermasalah saat batas waktu.</li><li>Koreksi laporan yang sebelumnya ditolak keliru.</li></ul><p class="redup" style="font-size:12.5px;margin-top:10px">Laporan ganda untuk materi yang sama otomatis dilewati.</p></section></div>';
  }
  function pasangSatuan(ctx, materi, member) {
    var foto = null, f = qs('#form-satuan', ctx.el);
    qs('#foto-satuan', f).addEventListener('change', function () { var fl = this.files[0]; if (!fl) return; R.Gambar.kompres(fl).then(function (h) { foto = h; MR.UI.toast('Gambar dikompres ' + F.ukuran(h.awal) + ' → ' + F.ukuran(h.akhir), 'ok'); }).catch(MR.UI.galat); });
    qs('#simpan-satuan', f).onclick = function () {
      var d = ADM.ambil(f), id = String(d.cariMember || '').split(' · ')[0].trim(), m = member.filter(function (x) { return x.id === id; })[0];
      if (!m) { MR.UI.tandaiGalat(f, { member: 'Pilih member dari daftar' }); return; }
      ADM.simpan(this, 'adm.laporan.manual', { materi: d.materi, entries: [{ id: m.id, viewers: Number(d.viewers), jam: d.jam }], kirimWA: d.kirimWA, catatan: d.catatan, foto: foto ? { data: foto.data, tipe: foto.tipe } : null }, { form: f, buang: /^adm\.|^member\./ }).then(function (h) {
        if (h.dilewati && h.dilewati.length) MR.UI.toast(h.dilewati[0].nama + ': ' + h.dilewati[0].alasan, 'warn');
      }).catch(function () { });
    };
  }

  /* =================== BUKU KAS MEMBER (laci) =================== */
  function bukaLedger(id) {
    var l = MR.UI.laci({ judul: 'Buku Kas Poin', sub: 'Memuat…', isi: MR.UI.kerangka('tabel'), lebar: false });
    API.Q('adm.ledger', { id: id }, { segar: 10000 }).then(function (d) {
      var m = d.member;
      qs('.ov-kepala p', l.el).textContent = m.nama + ' · ' + m.id;
      l.isi.innerHTML = '<div class="grid g3"><div class="kartu pad" style="padding:14px"><span class="label-kecil">Saldo</span><b style="display:block;font-size:24px" class="teks-emas">' + F.angka(d.saldo) + '</b></div><div class="kartu pad" style="padding:14px"><span class="label-kecil">Total diperoleh</span><b style="display:block;font-size:24px">' + F.angka(d.total) + '</b></div><div class="kartu pad" style="padding:14px"><span class="label-kecil">Ditukar</span><b style="display:block;font-size:24px">' + F.angka(d.ditukar) + '</b></div></div>' +
        '<p class="redup" style="font-size:12.5px;margin:10px 0">' + ik('lokasi', 'kecil') + ' ' + e(m.kota) + ' · ' + e(m.wa) + ' · Tier ' + e(m.tier) + ' · Peringkat #' + (m.rank || '-') + '</p>' +
        '<div class="kartu">' + (d.entri.length ? d.entri.map(function (x) {
          var plus = x.poin > 0;
          return '<div class="baris-mini" style="padding:11px 14px"><span class="rk" style="background:' + (plus ? 'var(--ok-bg);color:var(--ok)' : 'var(--bahaya-bg);color:var(--bahaya)') + '">' + ik(x.tipe === 'lap' ? 'video' : x.tipe === 'klaim' ? 'hadiah' : 'bintang', 'kecil') + '</span><div class="tumbuh"><b>' + e(x.judul) + '</b><small>' + e(F.tglJam(x.tgl)) + ' · ' + e(x.ref) + (x.status ? ' · ' + e(x.status) : '') + '</small></div><b style="color:' + (plus ? 'var(--ok)' : x.poin < 0 ? 'var(--bahaya)' : 'var(--redup)') + '">' + (plus ? '+' : x.poin < 0 ? '−' : '') + F.angka(Math.abs(x.poin || x.poinAsli || 0)) + '</b></div>';
        }).join('') : MR.UI.kosong('Belum ada mutasi')) + '</div>';
      l.kaki.innerHTML = '<a class="btn" href="#/poin" data-tutup>' + ik('koin') + 'Penyesuaian Poin</a><button type="button" class="btn hitam" data-tutup>Tutup</button>';
    }).catch(function (er) { l.isi.innerHTML = MR.UI.kosong('Gagal memuat', er.message); });
  }

  /* =================== MULAI =================== */
  W.addEventListener('sesi-habis', function () { ADM.me = null; LS.del('rr_admin_exp'); MR.UI.toast('Sesi admin berakhir. Silakan login lagi.', 'warn'); MR.UI.tutupSemua(); tampilLogin(); });
  D.addEventListener('DOMContentLoaded', function () {
    MR.Pref.awalan = 'rr_admin_'; MR.logo = R.logoTampil() || R.LOGO_BAWAAN; MR.Router.awal = 'dashboard';
    R.branding();
    qs('#btn-tema').onclick = function () { R.Tema.alih(); };
    qs('#btn-profil').onclick = menuProfil; qs('#btn-lonceng').onclick = menuLonceng;
    MR.mulai({
      sw: !API.demo,
      siapkan: function () {
        if (!API.siap() || !Sesi.token) return null;
        var me = API.lihatCache('admin.me', {});
        if (me && me.me) { ADM.me = me.me; }
        return API.Q('admin.me', {}, { segar: 60000 }).then(function (d) { ADM.me = d.me; mulaiShell(); aturMe(d); }).catch(function () { });
      }
    });
  });
})(window, document);
