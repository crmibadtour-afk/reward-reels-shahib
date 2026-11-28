/* =====================================================================
 * BANTU — helper UI bersama (member & admin)
 * format tanggal/angka Indonesia · odometer · kompresi gambar di HP ·
 * salin · tema terang/gelap · PWA · tilt 3D · riak · konfeti emas ·
 * branding dinamis · geser-tutup bottom sheet
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var e = function (s) { return MR.U.e(s); };
  var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  var BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  var F = {
    angka: function (n) { n = Number(n) || 0; return n.toLocaleString('id-ID'); },
    rp: function (n) { return 'Rp' + F.angka(n); },
    tgl: function (s) { s = String(s || ''); var m = s.match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? Number(m[3]) + ' ' + BLN[Number(m[2]) - 1] + ' ' + m[1] : s; },
    tglJam: function (s) { s = String(s || ''); var j = s.slice(11, 16); return F.tgl(s) + (j ? ' · ' + j + ' WIB' : ''); },
    jam: function (s) { return String(s || '').slice(11, 16); },
    hari: function (s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return ''; var d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3], 5)); return HARI[d.getUTCDay()] + ', ' + F.tgl(s); },
    bulanTahun: function (s) { var m = String(s || '').match(/^(\d{4})-(\d{2})/); return m ? BULAN[Number(m[2]) - 1] + ' ' + m[1] : s; },
    /** 'yyyy-MM-dd HH:mm' (WIB) → Date */
    wib: function (s) { var m = String(s || '').match(/^(\d{4})-(\d{2})-(\d{2})(?: (\d{2}):(\d{2}))?/); return m ? new Date(Date.UTC(+m[1], m[2] - 1, +m[3], (+m[4] || 0) - 7, +m[5] || 0)) : null; },
    relatif: function (s) {
      var d = F.wib(s); if (!d) return ''; var dt = (Date.now() - d.getTime()) / 1000;
      if (dt < 60) return 'baru saja'; if (dt < 3600) return Math.floor(dt / 60) + ' menit lalu'; if (dt < 86400) return Math.floor(dt / 3600) + ' jam lalu';
      if (dt < 172800) return 'kemarin'; return F.tgl(s);
    },
    sisa: function (iso) {
      var ms = new Date(iso).getTime() - Date.now(); if (!(ms > 0)) return null;
      var s = Math.floor(ms / 1000), h = Math.floor(s / 86400), j = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60), d = s % 60;
      var p = function (n) { return (n < 10 ? '0' : '') + n; };
      return { ms: ms, hari: h, jam: j, menit: m, detik: d, jjmmdd: p(j + h * 24) + ':' + p(m) + ':' + p(d), teks: h ? h + ' hari ' + j + ' jam' : j ? j + 'j ' + p(m) + 'm' : m + 'm ' + p(d) + 'd' };
    },
    ukuran: function (b) { return b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; },
    hariIniWIB: function () { var d = new Date(Date.now() + 7 * 3600000); return d.toISOString().slice(0, 10); },
    jamWIB: function () { return new Date(Date.now() + 7 * 3600000).toISOString().slice(11, 16); }
  };

  /* ---------- odometer ---------- */
  var Odo = {
    /* aksesibilitas: wadah dibaca "25 Poin"; strip digit 0–9 disembunyikan dari pembaca layar */
    html: function (n, satuan) { var v = Number(n) || 0; return '<span class="odo" role="img" data-odo="' + v + '" aria-label="' + v.toLocaleString('id-ID') + ' ' + (satuan || 'Poin') + '"></span>'; },
    pasang: function (root) {
      MR.qsa('[data-odo]', root || D).forEach(function (el) {
        var target = String(Math.max(0, Math.round(Number(el.dataset.odo) || 0))), dari = el.dataset.dari !== undefined ? String(el.dataset.dari) : '0';
        while (dari.length < target.length) dari = '0' + dari;
        el.innerHTML = target.split('').map(function (c, i) {
          var col = ''; for (var k = 0; k <= 9; k++) col += '<i>' + k + '</i>';
          return '<span class="d" aria-hidden="true"><span style="transform:translateY(-' + Number(dari[i + dari.length - target.length] || 0) + 'em)">' + col + '</span></span>';
        }).join('');
        var cols = el.querySelectorAll('.d > span');
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          target.split('').forEach(function (c, i) { cols[i].style.transitionDelay = (i * 70) + 'ms'; cols[i].style.transform = 'translateY(-' + c + 'em)'; });
        }); });
        el.dataset.dari = target;
      });
    }
  };

  /* ---------- kompresi gambar di HP (<300 KB) ---------- */
  var Gambar = {
    dukungWebp: (function () { try { return D.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp') === 0; } catch (x) { return false; } })(),
    kompres: function (file, o) {
      o = o || {}; var maks = o.maks || 300 * 1024, sisi = o.sisi || 1280;
      return new Promise(function (ok, gagal) {
        if (!file || !/^image\//.test(file.type)) return gagal({ message: 'Pilih file gambar (JPG/PNG/WEBP).' });
        if (file.size > 25 * 1048576) return gagal({ message: 'Gambar terlalu besar (maks 25 MB).' });
        var url = URL.createObjectURL(file), img = new Image();
        img.onload = function () {
          var w = img.naturalWidth, h = img.naturalHeight, s = Math.min(1, sisi / Math.max(w, h));
          var c = D.createElement('canvas'), tipe = Gambar.dukungWebp ? 'image/webp' : 'image/jpeg', q = .82, data, tries = 0;
          function gambar(skala) { c.width = Math.round(w * skala); c.height = Math.round(h * skala); var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height); }
          gambar(s);
          do { data = c.toDataURL(tipe, q); q -= .1; tries++; if (q < .45 && data.length * .75 > maks) { s *= .8; gambar(s); q = .72; } } while (data.length * .75 > maks && tries < 10);
          URL.revokeObjectURL(url);
          ok({ data: data.split(',')[1], tipe: tipe, pratinjau: data, awal: file.size, akhir: Math.round(data.split(',')[1].length * .75), lebar: c.width, tinggi: c.height });
        };
        img.onerror = function () { URL.revokeObjectURL(url); gagal({ message: 'Gambar tidak bisa dibaca. Coba screenshot ulang.' }); };
        img.src = url;
      });
    }
  };

  /* ---------- salin teks ---------- */
  function salin(teks) {
    if (navigator.clipboard && W.isSecureContext) return navigator.clipboard.writeText(teks).catch(function () { return salinLama(teks); });
    return Promise.resolve(salinLama(teks));
  }
  function salinLama(teks) {
    var t = D.createElement('textarea'); t.value = teks; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
    D.body.appendChild(t); t.select(); var ok = false; try { ok = D.execCommand('copy'); } catch (x) { } t.remove();
    if (!ok) throw { message: 'Browser menolak menyalin otomatis. Tekan lama teks caption untuk menyalin.' };
    return true;
  }

  /* ---------- tema terang / gelap / otomatis ---------- */
  var Tema = {
    kunci: 'rr_tema',
    mode: function () { try { return localStorage.getItem(this.kunci) || 'otomatis'; } catch (x) { return 'otomatis'; } },
    efektif: function () { var m = this.mode(); if (m === 'otomatis') return W.matchMedia && W.matchMedia('(prefers-color-scheme: dark)').matches ? 'gelap' : 'terang'; return m; },
    terapkan: function () {
      var t = this.efektif(); D.documentElement.dataset.tema = t;
      var meta = D.querySelector('meta[name=theme-color]'); if (meta) meta.content = t === 'gelap' ? '#0A0A0B' : '#0E0E10';
      try { W.dispatchEvent(new CustomEvent('tema', { detail: t })); } catch (x) { }
    },
    set: function (m) { try { localStorage.setItem(this.kunci, m); } catch (x) { } this.terapkan(); },
    alih: function () { this.set(this.efektif() === 'gelap' ? 'terang' : 'gelap'); }
  };
  var Animasi = {
    set: function (m) { try { localStorage.setItem('rr_animasi', m); } catch (x) { } D.documentElement.dataset.animasi = m; },
    muat: function () { var m = 'normal'; try { m = localStorage.getItem('rr_animasi') || 'normal'; } catch (x) { } D.documentElement.dataset.animasi = m; }
  };
  Tema.terapkan(); Animasi.muat();
  if (W.matchMedia) { var mq = W.matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', function () { if (Tema.mode() === 'otomatis') Tema.terapkan(); }); }

  /* ---------- PWA pasang ke layar utama ---------- */
  var PWA = {
    prompt: null,
    standalone: function () { return (W.matchMedia && W.matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; },
    ios: function () { return /iphone|ipad|ipod/i.test(navigator.userAgent) && !W.MSStream; },
    bisa: function () { return !this.standalone() && (!!this.prompt || this.ios()); },
    pasang: function () {
      if (this.prompt) { var p = this.prompt; this.prompt = null; p.prompt(); return p.userChoice.then(function (c) { if (c.outcome === 'accepted') MR.UI.toast('Aplikasi dipasang di layar utama.', 'ok'); try { W.dispatchEvent(new Event('pwa-berubah')); } catch (x) { } }); }
      MR.UI.modal({ judul: 'Pasang di Layar Utama', sempit: true, isi: '<ol class="langkah-ios"><li>Ketuk tombol <b>Bagikan</b> ' + ik('bagikan') + ' di Safari.</li><li>Pilih <b>Tambah ke Layar Utama</b>.</li><li>Ketuk <b>Tambah</b>. Selesai! 🎉</li></ol>', kaki: '<button type="button" class="btn emas" data-tutup>Mengerti</button>' });
      return Promise.resolve();
    }
  };
  W.addEventListener('beforeinstallprompt', function (ev) { ev.preventDefault(); PWA.prompt = ev; try { W.dispatchEvent(new Event('pwa-berubah')); } catch (x) { } });

  /* ---------- tilt 3D (desktop) & riak (sentuh) ---------- */
  function tilt(el, kuat) {
    if (!el || MR.U.gerakDikurangi() || !(W.matchMedia && W.matchMedia('(hover: hover) and (pointer: fine)').matches)) return;
    kuat = kuat || 6;
    el.addEventListener('pointermove', function (ev) {
      var r = el.getBoundingClientRect(), dx = (ev.clientX - r.left) / r.width - .5, dy = (ev.clientY - r.top) / r.height - .5;
      el.style.transform = 'perspective(1100px) rotateX(' + (-dy * kuat).toFixed(2) + 'deg) rotateY(' + (dx * kuat * 1.2).toFixed(2) + 'deg) translateZ(0)';
      el.style.setProperty('--kx', Math.round((dx + .5) * 100) + '%'); el.style.setProperty('--ky', Math.round((dy + .5) * 100) + '%');
      el.classList.add('miring');
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; el.classList.remove('miring'); });
  }
  function riak(ev, el) {
    if (MR.U.gerakDikurangi()) return;
    el = el || ev.currentTarget; var r = el.getBoundingClientRect(), s = Math.max(r.width, r.height) * 2.2, d = D.createElement('span');
    d.className = 'riak'; d.style.cssText = 'width:' + s + 'px;height:' + s + 'px;left:' + (ev.clientX - r.left - s / 2) + 'px;top:' + (ev.clientY - r.top - s / 2) + 'px';
    el.appendChild(d); setTimeout(function () { d.remove(); }, 700);
  }
  D.addEventListener('pointerdown', function (ev) { var b = ev.target.closest && ev.target.closest('.riak-on'); if (b) riak(ev, b); }, { passive: true });

  /* ---------- konfeti emas (perayaan ringan) ---------- */
  function konfeti(x, y, n) {
    if (MR.U.gerakDikurangi()) return;
    n = n || 26; x = x == null ? W.innerWidth / 2 : x; y = y == null ? W.innerHeight / 2 : y;
    var w = D.createElement('div'); w.className = 'konfeti'; D.body.appendChild(w);
    for (var i = 0; i < n; i++) {
      var p = D.createElement('i'), a = Math.random() * Math.PI * 2, v = 90 + Math.random() * 170;
      p.style.left = x + 'px'; p.style.top = y + 'px';
      p.style.setProperty('--tx', Math.cos(a) * v + 'px'); p.style.setProperty('--ty', (Math.sin(a) * v - 120) + 'px');
      p.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); p.style.animationDelay = (Math.random() * 90) + 'ms';
      if (i % 3 === 0) p.className = 'bulat';
      w.appendChild(p);
    }
    setTimeout(function () { w.remove(); }, 1500);
  }

  /* ---------- branding dinamis dari server ---------- */
  function branding(app) {
    if (!app) { try { app = JSON.parse(localStorage.getItem('rr_brand') || 'null'); } catch (x) { } }
    if (!app) return;
    try { localStorage.setItem('rr_brand', JSON.stringify(app)); } catch (x) { }
    var r = D.documentElement.style;
    if (/^#[0-9a-f]{6}$/i.test(app.WARNA_EMAS || '')) {
      var h = app.WARNA_EMAS; r.setProperty('--merek', h); r.setProperty('--emas', h);
      var rgb = [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }).join(', '); r.setProperty('--merek-rgb', rgb);
    }
    if (/^#[0-9a-f]{6}$/i.test(app.WARNA_UTAMA || '')) { r.setProperty('--gelap', app.WARNA_UTAMA); }
    MR.qsa('[data-app="nama"]').forEach(function (el) { if (app.APP_NAMA) el.textContent = app.APP_NAMA; });
    MR.qsa('[data-app="sub"]').forEach(function (el) { if (app.APP_SUB) el.textContent = app.APP_SUB; });
    MR.qsa('[data-app="org"]').forEach(function (el) { if (app.APP_ORG) el.textContent = app.APP_ORG; });
    _brand = app;
    var logo = logoTampil(app);
    pasangLogo(logo); MR.logo = logo;
    simpanSalinan('logo', app.APP_LOGO, logoApp(app), 256);
    /* ikon tab browser: favicon khusus, atau ikut logo */
    var favSumber = String(app.APP_FAVICON || '').trim(), favUrl = favSumber ? urlGambar(favSumber, 192) : '';
    if (favUrl && !/^(https:\/\/|assets\/|data:image\/)/.test(favUrl)) favUrl = '';
    var fav = D.querySelector('link[rel=icon]');
    if (favUrl) { var sf = salinan('ikon', favSumber); pasangFavicon(sf || favUrl); simpanSalinan('ikon', favSumber, favUrl, 64); }
    else pasangFavicon(logo);
    if (app.APP_NAMA && D.body.dataset.judul) D.title = D.body.dataset.judul + ' · ' + app.APP_NAMA;
    var mApple = D.querySelector('meta[name="apple-mobile-web-app-title"]');
    if (mApple && app.APP_NAMA) mApple.setAttribute('content', namaPendek(app.APP_NAMA));
    D.documentElement.classList.remove('merek-belum');
    /* gambar latar pita hero (diatur Admin → Tampilan & Klasemen) */
    var setVar = function (nama, nilai) { if (nilai) r.setProperty(nama, nilai); else r.removeProperty(nama); };
    var pasangBg = function (nama, nilai) {
      var css = urlCss(nilai); setVar(nama, css);
      if (css && idDrive(urlGambar(nilai))) pastikanGambar(urlGambar(nilai)).then(function (u) { if (u && u !== urlGambar(nilai)) setVar(nama, urlCss(u)); else if (!u) setVar(nama, ''); });
    };
    pasangBg('--bg-hero-img', app.BG_HERO_GLOBAL);
    var pola = String(app.BG_POLA_OVERLAY || '').trim();
    if (/^tanpa$/i.test(pola)) setVar('--bg-pola-img', 'none'); else pasangBg('--bg-pola-img', pola);
    LATAR_RUTE.forEach(function (k) { pasangBg('--bg-' + k + '-img', app['BG_' + k.toUpperCase()]); });
    var g = String(app.BG_GELAP == null ? '' : app.BG_GELAP).trim();
    setVar('--bg-gelap', g !== '' && isFinite(Number(g)) ? String(Math.max(0, Math.min(90, Number(g))) / 100) : '');
    _brand = app; latar();
  }
  /* ---------- Tier Syiar dinamis (v1.3.0): warna, ikon & progres dari pengaturan admin ---------- */
  var TIER_CADANGAN = [{ nama: 'Silver', min: 0, warna: '#8A94A6', ikon: 'medali' }, { nama: 'Gold', min: 50, warna: '#D4AF37', ikon: 'medali' }, { nama: 'Platinum', min: 100, warna: '#AEB9C7', ikon: 'mahkota' }];
  function daftarTier(d) { return (d && d.length ? d : (_brand && _brand.TIER && _brand.TIER.length ? _brand.TIER : TIER_CADANGAN)); }
  function cariTier(nama, d) { d = daftarTier(d); for (var i = 0; i < d.length; i++) if (d[i].nama === nama) return d[i]; return { nama: nama || '-', min: 0, warna: '#8A94A6', ikon: 'medali' }; }
  /** teks gelap/terang di atas warna tier (kontras WCAG sederhana) */
  function teksDi(hex) {
    var m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '#fff';
    var n = parseInt(m[1], 16), c = [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2] > .42 ? '#14161B' : '#FFFFFF';
  }
  function gayaTier(t) { return '--tw:' + t.warna + ';--tw-teks:' + teksDi(t.warna); }
  /** Badge tier berwarna. o.kecil = tanpa ikon */
  function tierBadge(nama, d, o) {
    var t = cariTier(nama, d); o = o || {};
    return '<span class="tier tier-d" style="' + gayaTier(t) + '" title="Tier ' + e(t.nama) + (t.min ? ' · mulai ' + t.min + ' poin' : '') + '">' + (o.kecil ? '' : ik(t.ikon || 'medali', 'kecil')) + e(t.nama) + '</span>';
  }
  /** Progres ke tier berikutnya dari total poin */
  function progresTier(total, d) {
    d = daftarTier(d).slice().sort(function (a, b) { return a.min - b.min; }); total = Number(total) || 0;
    var i = 0; for (var j = 0; j < d.length; j++) if (total >= d[j].min) i = j;
    var ini = d[i], nx = d[i + 1] || null;
    return { ini: ini, berikut: nx, kurang: nx ? Math.max(0, nx.min - total) : 0, persen: nx ? Math.max(0, Math.min(100, Math.round((total - ini.min) / Math.max(1, nx.min - ini.min) * 100))) : 100, semua: d };
  }
  /** Teks periode: "Periode 1 · 1 Nov – 31 Des 2026" */
  function teksPeriode(p) {
    p = p || (_brand && _brand.PERIODE) || null; if (!p) return '';
    var t = function (x) { return x ? F.tgl(x) : ''; };
    return p.nama + (p.mulai || p.selesai ? ' · ' + (p.mulai ? t(p.mulai) : 'awal') + ' – ' + (p.selesai ? t(p.selesai) : 'sekarang') : '');
  }
  /* ---------- gambar latar: URL aman untuk CSS + status per halaman ---------- */
  var LATAR_RUTE = ['masuk', 'tugas', 'peringkat', 'reward', 'riwayat', 'profil'], _brand = null;
  /** ID file Google Drive dari link apa pun (file/d/…, open?id=, uc?id=, thumbnail?id=, lh3…/d/…) */
  function idDrive(u) {
    u = String(u || '');
    if (!/drive\.google\.com|docs\.google\.com|googleusercontent\.com/.test(u)) return '';
    var m = u.match(/\/d\/([A-Za-z0-9_-]{20,})/) || u.match(/[?&]id=([A-Za-z0-9_-]{20,})/);
    return m ? m[1] : '';
  }
  /** Link Google Drive (halaman "lihat") → URL gambar langsung; https/assets/data dibiarkan */
  function urlGambar(u, sz) {
    u = String(u || '').trim(); if (!u) return '';
    var id = idDrive(u);
    if (id && !/thumbnail\?/.test(u)) u = 'https://drive.google.com/thumbnail?id=' + id + '&sz=w' + (sz || 2000);
    if (W.DemoServer && W.DemoServer.gambar) u = W.DemoServer.gambar(u);      // khusus mode pratinjau
    return u;
  }
  /* Logo bawaan = ikon aplikasi di repo (assets/ikon/), jadi logo di repo & logo bawaan selalu sama. */
  var LOGO_BAWAAN = 'assets/ikon/ikon-192.png';
  function logoApp(app) { var l = urlGambar((app || _brand || {}).APP_LOGO, 512); return l && l !== 'assets/logo.svg' && /^(https:\/\/|assets\/|data:image\/)/.test(l) ? l : LOGO_BAWAAN; }
  /* ---------- salinan logo & ikon tab di perangkat ----------
   * Logo disimpan sebagai gambar kecil (data URL) di localStorage, ditandai dengan isi pengaturan
   * aslinya (APP_LOGO). Saat aplikasi dibuka lagi, logo dipasang dari salinan ini SEBELUM layar
   * pertama digambar (lihat skrip kecil di index.html/admin.html), jadi tidak ada logo bawaan yang
   * berkedip dan tidak menunggu Google Drive. Bila admin mengganti logo, salinan diperbarui sendiri. */
  var KUNCI_SALINAN = 'rr_salinan_v1', _salinProses = {};
  function bacaSalinan() { try { return JSON.parse(localStorage.getItem(KUNCI_SALINAN) || '{}') || {}; } catch (x) { return {}; } }
  function salinan(jenis, sumber) { var c = bacaSalinan()[jenis]; return c && c.s === String(sumber || '').trim() && /^data:image\//.test(c.d || '') ? c.d : ''; }
  function logoTampil(app) { app = app || _brand; if (!app) return ''; return salinan('logo', app.APP_LOGO) || logoApp(app); }
  /* Ganti logo tanpa celah kosong: gambar jarak jauh dimuat dulu di belakang layar, baru ditukar.
   * Logo yang belum punya gambar (kunjungan pertama) langsung diisi. */
  var _logoTunggu = '';
  function pasangLogo(src) {
    if (!src) return;
    var tukar = function (semua) {
      MR.qsa('[data-app="logo"]').forEach(function (el) {
        if (el.getAttribute('src') === src || (!semua && el.getAttribute('src'))) return;
        delete el.dataset.cad; el.classList.remove('gbr-gagal'); el.src = src;
      });
    };
    if (/^(data:|assets\/)/.test(src)) { _logoTunggu = ''; return tukar(true); }
    tukar(false);
    if (_logoTunggu === src) return;
    _logoTunggu = src;
    var im = new Image();
    im.onload = function () { if (_logoTunggu === src) { _logoTunggu = ''; tukar(true); } };
    im.onerror = function () { if (_logoTunggu === src) { _logoTunggu = ''; tukar(true); } };   // biarkan rantai cadangan bekerja
    im.src = src;
  }
  function pasangFavicon(href) {
    var fav = D.querySelector('link[rel=icon]');
    if (fav && href && fav.getAttribute('href') !== href) { fav.removeAttribute('type'); fav.href = href; }
  }
  function namaPendek(n) { n = String(n || '').trim(); if (n.length <= 15) return n; var k = n.split(/\s+/), o = ''; for (var i = 0; i < k.length; i++) { if ((o + ' ' + k[i]).trim().length > 15) break; o = (o + ' ' + k[i]).trim(); } return o || n.slice(0, 15); }
  /** Gambar → data URL PNG (sisi terpanjang ≤ maks px). Drive diambil lewat server supaya tidak terhalang CORS. */
  function jadiDataUrl(url, maks) {
    var id = idDrive(url);
    var asal = /^data:image\//.test(url) || /^assets\//.test(url) ? Promise.resolve(url) : id ? viaServer(id) : Promise.resolve(url);
    return asal.then(function (src) {
      return new Promise(function (ok, gagal) {
        var im = new Image();
        if (/^https?:/.test(src)) im.crossOrigin = 'anonymous';
        im.onload = function () {
          try {
            var w = im.naturalWidth, h = im.naturalHeight, k = Math.min(1, maks / Math.max(w, h)), c = D.createElement('canvas');
            c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
            var x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, c.width, c.height);
            ok(c.toDataURL('image/png'));
          } catch (e) { gagal(e); }
        };
        im.onerror = gagal; im.src = src;
      });
    });
  }
  function simpanSalinan(jenis, sumber, url, maks) {
    sumber = String(sumber || '').trim();
    if (!url || salinan(jenis, sumber) || _salinProses[jenis] === sumber) return;
    _salinProses[jenis] = sumber;
    jadiDataUrl(url, maks).then(function (d) {
      if (!d || d.length > 200000 || !_brand || String((jenis === 'logo' ? _brand.APP_LOGO : _brand.APP_FAVICON) || '').trim() !== sumber) return;
      var semua = bacaSalinan(); semua[jenis] = { s: sumber, d: d };
      try { localStorage.setItem(KUNCI_SALINAN, JSON.stringify(semua)); } catch (x) { }
      if (jenis === 'logo') { pasangLogo(d); MR.logo = d; if (!String(_brand.APP_FAVICON || '').trim()) pasangFavicon(d); }
      else pasangFavicon(d);
    }).catch(function () { }).then(function () { if (_salinProses[jenis] === sumber) delete _salinProses[jenis]; });
  }
  /* Kunjungan pertama di perangkat ini & server belum menjawab: logo disembunyikan (bukan logo bawaan).
   * Bila 6 detik tetap tidak ada jawaban (mis. offline), baru tampilkan logo & nama bawaan. */
  setTimeout(function () {
    if (!D.documentElement.classList.contains('merek-belum')) return;
    D.documentElement.classList.remove('merek-belum');
    MR.qsa('img[data-app="logo"]:not([src])').forEach(function (el) { el.src = LOGO_BAWAAN; });
  }, 6000);
  /* ---------- cadangan gambar Drive: thumbnail → lh3 → lewat server → gambar bawaan ---------- */
  var _cad = {};
  function viaServer(id) {
    if (_cad[id]) return _cad[id];
    if (!W.API || !W.API.siap || !W.API.siap()) return Promise.reject();
    _cad[id] = W.API.panggil('pub.gambar', { id: id }, { diam: true, baca: true }).then(function (d) { return 'data:' + d.tipe + ';base64,' + d.data; });
    _cad[id].catch(function () { setTimeout(function () { delete _cad[id]; }, 60000); });
    return _cad[id];
  }
  function cadangan(img) {
    var src = img.getAttribute('src') || '', tahap = img.dataset.cad || '', id = idDrive(src) || img.dataset.driveId || '';
    if (img.dataset.cadangan && tahap === '') { img.dataset.cad = 'alt'; img.src = img.dataset.cadangan; return; }
    if (id && (tahap === '' || tahap === 'alt')) { img.dataset.cad = 'lh3'; img.dataset.driveId = id; img.src = 'https://lh3.googleusercontent.com/d/' + id + '=w1000'; return; }
    if (id && tahap === 'lh3') {
      img.dataset.cad = 'server';
      viaServer(id).then(function (u) { img.src = u; }).catch(function () { gagal(img); });
      return;
    }
    if (tahap !== 'akhir') gagal(img);
  }
  function gagal(img) {
    img.dataset.cad = 'akhir'; img.classList.add('gbr-gagal');
    var cad = img.dataset.app === 'logo' || img.closest('[data-app-logo]') ? LOGO_BAWAAN : img.dataset.kosong;
    if (cad && img.getAttribute('src') !== cad) img.src = cad;
  }
  D.addEventListener('error', function (ev) { var t = ev.target; if (t && t.tagName === 'IMG' && t.getAttribute('src')) cadangan(t); }, true);
  /** Untuk latar CSS: pastikan gambar bisa dimuat; bila tidak, pakai lh3 lalu jalur server */
  function pastikanGambar(u) {
    return new Promise(function (ok) {
      if (!u || /^(assets\/|data:)/.test(u)) return ok(u);
      var id = idDrive(u), coba = [u].concat(id ? ['https://lh3.googleusercontent.com/d/' + id + '=w2000'] : []), i = 0;
      (function lanjut() {
        if (i >= coba.length) { if (id) viaServer(id).then(ok, function () { ok(''); }); else ok(''); return; }
        var im = new Image(), url = coba[i++];
        im.onload = function () { ok(url); }; im.onerror = lanjut; im.src = url;
      })();
    });
  }
  function urlCss(u) {
    u = urlGambar(u); if (!u || !/^(https:\/\/|assets\/|data:image\/)/i.test(u)) return '';
    return 'url("' + u.replace(/["\\\n\r]/g, function (c) { return encodeURIComponent(c); }) + '")';
  }
  /** Tandai halaman aktif (body[data-rute]) & nyalakan lapisan gelap bila halaman ini punya gambar latar */
  function latar(rute) {
    if (rute) D.body.setAttribute('data-rute', rute); else rute = D.body.getAttribute('data-rute') || '';
    var a = _brand || {};
    D.body.classList.toggle('ada-bg', !!(urlCss(a['BG_' + String(rute).toUpperCase()]) || urlCss(a.BG_HERO_GLOBAL)));
  }

  /* ---------- bottom sheet: geser ke bawah untuk menutup ---------- */
  function geserTutup(api) {
    var el = api.el, y0 = null, dy = 0, kepala = el.querySelector('.ov-kepala');
    if (!kepala) return;
    var pegangan = D.createElement('div'); pegangan.className = 'pegangan'; pegangan.innerHTML = '<i></i>'; el.insertBefore(pegangan, el.firstChild);
    [pegangan, kepala].forEach(function (z) {
      z.addEventListener('touchstart', function (ev) { if (W.innerWidth > 640) return; y0 = ev.touches[0].clientY; dy = 0; el.style.transition = 'none'; }, { passive: true });
      z.addEventListener('touchmove', function (ev) { if (y0 == null) return; dy = Math.max(0, ev.touches[0].clientY - y0); el.style.transform = 'translateY(' + dy + 'px)'; }, { passive: true });
      z.addEventListener('touchend', function () {
        if (y0 == null) return; y0 = null; el.style.transition = ''; el.style.transform = '';
        if (dy > 110) api.tutup();
      });
    });
  }

  /* ---------- ikon untuk toast mesin ---------- */
  MR.UI.ikon = function (n) { return ik({ 'circle-check': 'cek-bulat', 'circle-x': 'x-bulat', 'triangle-alert': 'peringatan', info: 'info' }[n] || 'info'); };
  MR.ikonTutup = ik('x');

  /* ---------- tombol aksi: putar → centang emas → kembali ---------- */
  function sukses(btn, teks) {
    if (!btn) return;
    var asli = btn.dataset.asli || btn.innerHTML; btn.dataset.asli = asli;
    btn.classList.add('berhasil'); btn.innerHTML = ik('cek') + '<span>' + e(teks || 'Berhasil') + '</span>';
    clearTimeout(btn._t); btn._t = setTimeout(function () { btn.classList.remove('berhasil'); btn.innerHTML = asli; }, 2200);
  }

  W.RR = { F: F, Odo: Odo, Gambar: Gambar, salin: salin, Tema: Tema, Animasi: Animasi, PWA: PWA, tilt: tilt, riak: riak, konfeti: konfeti, branding: branding, geserTutup: geserTutup, sukses: sukses,
    latar: latar, urlGambar: urlGambar, urlCss: urlCss, LATAR_RUTE: LATAR_RUTE, idDrive: idDrive, logoApp: logoApp, logoTampil: logoTampil, tierBadge: tierBadge, cariTier: cariTier, gayaTier: gayaTier, progresTier: progresTier, daftarTier: daftarTier, teksPeriode: teksPeriode, teksDi: teksDi, LOGO_BAWAAN: LOGO_BAWAAN, namaPendek: namaPendek, pastikanGambar: pastikanGambar, viaServer: viaServer,
    e: e, BULAN: BULAN };
})(window, document);
