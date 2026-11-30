/* =====================================================================
 * PORTAL MEMBER — Reward Content Reels SHAHIB IbadTour
 * Halaman: masuk · tugas · materi (arsip) · peringkat · reward · riwayat · profil
 * v1.2: tugas tambahan, arsip materi, scene video halaman Masuk, biodata
 * Router instan (modul-responsif) + data SWR (data.js) + helper (bantu.js)
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var R = W.RR, F = R.F, e = R.e, API = W.API, Sesi = API.Sesi, qs = MR.qs, qsa = MR.qsa;
  var BOOT = null;                       // data member.boot terakhir

  /* ---------------- jejak aktivitas (v1.4) ----------------
   * Aksi tampilan (buka portal, buka menu, lihat/putar video, buka link, hubungi admin, keluar)
   * dikumpulkan di HP lalu dikirim berkelompok — saat ≥ 12 aksi, 15 detik setelah aksi pertama,
   * atau saat aplikasi ditutup/diminimalkan (sendBeacon). Member tidak pernah menunggu.
   * Aksi penting lain (masuk, unduh, salin caption, lapor, klaim, biodata) dicatat server. */
  var Jejak = (function () {
    var KUNCI = 'rr_jejak_antre', antre = [], t = null, menuAkhir = '', _p = null;
    try { antre = JSON.parse(sessionStorage.getItem(KUNCI) || '[]') || []; } catch (x) { antre = []; }
    function simpan() { try { sessionStorage.setItem(KUNCI, JSON.stringify(antre.slice(-80))); } catch (x) { } }
    function modeApp() { return (W.matchMedia && W.matchMedia('(display-mode: standalone)').matches) || navigator.standalone; }
    function perangkat() {
      if (_p) return _p;
      var ua = navigator.userAgent || '';
      var os = /iPhone/.test(ua) ? 'iPhone' : /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? 'iPad' : /Android/.test(ua) ? 'Android' : /Windows/.test(ua) ? 'Windows' : /Mac OS X/.test(ua) ? 'Mac' : /Linux/.test(ua) ? 'Linux' : 'Lainnya';
      var br = /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /EdgA?\/|Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /FxiOS|Firefox/.test(ua) ? 'Firefox' : /CriOS|Chrome/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Browser';
      if (/; wv\)|FBAN|FBAV|Instagram|Line\//.test(ua)) br = 'Browser dalam aplikasi';
      return (_p = os + ' · ' + br + ' · ' + (modeApp() ? 'Aplikasi' : 'Browser'));
    }
    W.__rrPerangkat = perangkat;
    function kirim(akhir) {
      clearTimeout(t); t = null;
      if (!antre.length || !Sesi.token || !API.siap()) return;
      var paket = antre.splice(0, 40), data = { ev: paket, p: perangkat() };
      simpan();
      if (akhir && API.sinyal('member.log', data)) return;
      API.panggil('member.log', data, { diam: true }).catch(function (er) {
        if (er && er.code === 'NETWORK') { antre = paket.concat(antre).slice(-80); simpan(); }   // offline: coba lagi nanti
      });
      if (antre.length) t = setTimeout(kirim, 1500);
    }
    function catat(a, o, d) {
      if (!Sesi.token || !API.siap()) return;
      antre.push({ a: a, o: String(o || '').slice(0, 120), d: String(d || '').slice(0, 200), t: Date.now() });
      simpan();
      if (antre.length >= 12) kirim(); else if (!t) t = setTimeout(kirim, 15000);
    }
    var LABEL = { tugas: 'Tugas', materi: 'Materi', peringkat: 'Peringkat', reward: 'Reward', riwayat: 'Riwayat', profil: 'Profil' };
    D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'hidden') kirim(true); });
    W.addEventListener('pagehide', function () { kirim(true); });
    D.addEventListener('click', function (ev) {          // tautan bertanda data-jejak (link tugas, WhatsApp admin, …)
      var el = ev.target.closest && ev.target.closest('[data-jejak]'); if (!el) return;
      catat(el.getAttribute('data-jejak'), el.getAttribute('data-jejak-o'), el.getAttribute('data-jejak-d'));
    }, true);
    D.addEventListener('play', function (ev) {           // video yang diputar langsung di halaman
      var v = ev.target; if (!v || !v.getAttribute || !v.getAttribute('data-jejak-video') || v._jejak) return;
      v._jejak = 1; catat('PUTAR_VIDEO', v.getAttribute('data-jejak-video'), v.getAttribute('data-jejak-d'));
    }, true);
    return {
      catat: catat, kirim: kirim,
      mulai: function () {                               // aplikasi dibuka dengan sesi tersimpan (1× per tab)
        if (!Sesi.token) return;
        try { if (sessionStorage.getItem('rr_jejak_buka')) { if (antre.length) kirim(); return; } sessionStorage.setItem('rr_jejak_buka', '1'); } catch (x) { }
        catat('BUKA_PORTAL', 'Portal', modeApp() ? 'Dari ikon di layar utama' : 'Dari browser');
      },
      masuk: function () { try { sessionStorage.setItem('rr_jejak_buka', '1'); } catch (x) { } menuAkhir = ''; },   // MASUK dicatat server
      menu: function (r) {
        if (!Sesi.token || !LABEL[r.id]) return;
        var k = r.id + '/' + (r.arg || []).join('/'); if (k === menuAkhir) return; menuAkhir = k;
        catat('BUKA_MENU', LABEL[r.id], (r.arg || []).join('/'));
      },
      keluar: function (cara) { catat('KELUAR', cara || 'Keluar'); kirim(true); try { sessionStorage.removeItem('rr_jejak_buka'); } catch (x) { } menuAkhir = ''; }
    };
  })();

  /* ---------------- potongan tampilan ---------------- */
  /** Penjelasan Saldo vs Total: rumus hanya ditampilkan bila memang berlaku (periode bisa membuatnya berbeda) */
  function jelasSaldo(saldo, total, ditukar) {
    var per = R.teksPeriode();
    if (ditukar && saldo === total - ditukar) return '<b>Saldo Aktif ' + F.angka(saldo) + '</b> = Total Poin Syiar ' + F.angka(total) + ' − sudah ditukar ' + F.angka(ditukar) + '. Menukar hadiah tidak menurunkan peringkat.';
    return '<b>Saldo Aktif</b> dipakai untuk tukar hadiah. <b>Total Poin Syiar</b>' + (per ? ' (' + e(per) + ')' : '') + ' menentukan tier & peringkat. Menukar hadiah tidak menurunkan peringkat.';
  }
  /** Baris kecil progres tier di ringkasan Tugas */
  function progresMini(me) {
    var ti = me && me.tierInfo; if (!ti || !ti.berikut) return '';
    return '<div class="tier-mini"><div class="tm-bar"><i style="width:' + ti.persen + '%;background:' + e(ti.berikut.warna) + '"></i></div><small><b>' + F.angka(ti.berikut.kurang) + ' poin</b> lagi menuju ' + e(ti.berikut.nama) + '</small></div>';
  }
  /** Kartu Tier Syiar di Profil: tier sekarang, keuntungan, progres & tangga tier */
  function kartuTier(me) {
    var ti = me && me.tierInfo; if (!ti) return '';
    var semua = R.daftarTier();
    return '<section class="k kartu-tier masuk-2"><div class="k-judul"><h2 class="tumbuh">' + ik('medali') + 'Tier Syiar</h2>' + (R.teksPeriode() ? '<small class="redup">' + e(R.teksPeriode()) + '</small>' : '') + '</div>' +
      '<div class="kt-atas">' + R.tierBadge(ti.nama) + (ti.ket ? '<p>' + e(ti.ket) + '</p>' : '') + '</div>' +
      (ti.berikut ? '<div class="kt-progres"><div class="tm-bar"><i style="width:' + ti.persen + '%;background:' + e(ti.berikut.warna) + '"></i></div><small><b>' + F.angka(ti.berikut.kurang) + ' poin lagi</b> menuju ' + e(ti.berikut.nama) + '</small></div>'
        : '<p class="kt-puncak">' + ik('mahkota', 'kecil') + ' Anda di tier tertinggi. Pertahankan!</p>') +
      '<ul class="kt-tangga">' + semua.map(function (t) {
        return '<li class="' + (t.nama === ti.nama ? 'aktif' : '') + '"><i style="background:' + e(t.warna) + '"></i><span>' + e(t.nama) + (t.ket && t.nama !== ti.nama ? '<small>' + e(t.ket) + '</small>' : '') + '</span><b>' + (t.min ? '≥ ' + F.angka(t.min) + ' poin' : 'mulai') + '</b></li>';
      }).join('') + '</ul></section>';
  }
  function avatar(inisial, kelas, tier) {
    var t = tier ? R.cariTier(tier) : null;
    return '<span class="avatar ' + (kelas || '') + '">' + e(inisial || '?') + (t ? '<span class="tier-dot" title="Tier ' + e(t.nama) + '" style="background:' + e(t.warna) + ';color:' + R.teksDi(t.warna) + '">' + ik(t.ikon || 'bintang') + '</span>' : '') + '</span>';
  }
  function chipStatus(st) {
    var p = { Menunggu: ['menunggu', 'pasir'], Disetujui: ['disetujui', 'cek'], Ditolak: ['ditolak', 'x'], Diproses: ['diproses', ''], Selesai: ['selesai', 'cek'], Dibatalkan: ['dibatalkan', 'x'] }[st] || ['', ''];
    return '<span class="chip ' + p[0] + '">' + (p[1] ? ik(p[1]) : '') + e(st) + '</span>';
  }
  function sumberLabel(s, poin) { return s === 'promo' ? '🔥 Promo ' + poin + '×' : s === 'override' ? '⭐ Poin Spesial' : 'Standar'; }
  function pilPoin(n, kelas, label) { return '<span class="pil-poin ' + (kelas || '') + '"><span class="koin">' + ik('koin') + '</span><span class="angka">' + F.angka(n) + '</span>&nbsp;' + (label || 'Poin') + '</span>'; }
  /* awal periode leaderboard (WIB) untuk keterangan Bulan Ini / Minggu Ini */
  function awalPeriode(per) {
    var h = F.hariIniWIB();
    if (per === 'bulan') return h.slice(0, 8) + '01';
    var d = new Date(h + 'T12:00:00Z'), dow = (d.getUTCDay() + 6) % 7;      // 0 = Senin
    return new Date(d.getTime() - dow * 86400000).toISOString().slice(0, 10);
  }
  function periodeAwal() { var a = (API.lihatCache('pub.boot', {}) || {}).app || {}; return ['semua', 'bulan', 'minggu'].indexOf(a.LB_PERIODE_DEFAULT) > -1 ? a.LB_PERIODE_DEFAULT : 'semua'; }
  function isVideoFile(u) { return /\.(mp4|webm|mov)(\?|$)/i.test(u || ''); }
  function driveId(u) { var m = String(u || '').match(/\/d\/([A-Za-z0-9_-]{20,})/) || String(u || '').match(/[?&]id=([A-Za-z0-9_-]{20,})/); return m ? m[1] : ''; }

  /* ---------------- detak waktu (hitung mundur) ---------------- */
  setInterval(function () {
    qsa('[data-hitung]').forEach(function (el) {
      var s = F.sisa(el.dataset.hitung);
      if (!s) { el.textContent = el.dataset.habis || 'Berakhir'; el.closest('.batas') && el.closest('.batas').classList.add('lewat'); return; }
      el.textContent = el.dataset.gaya === 'jam' ? (s.hari ? s.hari + 'h ' : '') + s.jjmmdd.replace(/^\d+:/, function (m) { return s.hari ? (s.jam < 10 ? '0' : '') + s.jam + ':' : m; }) : 'Tersisa ' + s.teks;
    });
  }, 1000);

  /* ---------------- shell: topbar, segmented, PWA, FAB ---------------- */
  function geserSeg(id) {
    var seg = qs('#seg-utama'); if (!seg) return;
    var b = qs('button[data-ke="' + id + '"]', seg), pil = qs('.pil', seg);
    qsa('button', seg).forEach(function (x) { x.classList.toggle('aktif', x === b); x.setAttribute('aria-selected', x === b); });
    if (b && b.offsetWidth) { pil.style.width = b.offsetWidth + 'px'; pil.style.transform = 'translateX(' + (b.offsetLeft - 4) + 'px)'; }
  }
  function pasangShell() {
    var tb = qs('#topbar'), gulir = function () { tb.classList.toggle('tergulir', (W.pageYOffset || D.documentElement.scrollTop || D.body.scrollTop || 0) > 10); };
    W.addEventListener('scroll', gulir, { passive: true }); D.addEventListener('scroll', gulir, { passive: true, capture: true }); gulir();
    pasangShell.gulir = gulir;
    qs('#btn-tema').onclick = function () { R.Tema.alih(); };
    qsa('#seg-utama button').forEach(function (b) { b.onclick = function () { MR.Router.ke(b.dataset.ke); }; });
    W.addEventListener('resize', MR.U.debounce(function () { if (MR.Router.sekarang) geserSeg(MR.Router.sekarang.id); }, 120));
    var live = qs('#live');
    W.addEventListener('status-koneksi', function (ev) { live.classList.toggle('mati', !ev.detail); live.querySelector('span').textContent = ev.detail ? 'Live' : 'Offline'; if (!ev.detail) MR.UI.toast('Koneksi terputus. Data terakhir tetap ditampilkan.', 'warn'); });
    // PWA
    var bar = qs('#bar-pwa'), cekPWA = function () { var tutup = false; try { tutup = localStorage.getItem('rr_pwa_tutup') === '1'; } catch (x) { } bar.hidden = tutup || !R.PWA.bisa(); };
    W.addEventListener('pwa-berubah', cekPWA); setTimeout(cekPWA, 1500);
    qs('#btn-pasang').onclick = function () { R.PWA.pasang(); };
    qs('#tutup-pwa').onclick = function () { bar.hidden = true; try { localStorage.setItem('rr_pwa_tutup', '1'); } catch (x) { } };
    qs('#fab').onclick = function () { var m = BOOT && BOOT.materi && BOOT.materi[0]; if (m) bukaLapor(m); };
    W.addEventListener('sesi-habis', function () { BOOT = null; perbaruiProfilTopbar(null); MR.UI.toast('Sesi berakhir. Silakan masuk lagi.', 'warn'); MR.Router.ke('masuk', true); MR.Router.tampilkan(); });
    // body.ada-lapis → FAB turun saat bottom sheet terbuka
    new MutationObserver(function () { D.body.classList.toggle('ada-lapis', MR.UI.adaLapis()); }).observe(D.body, { childList: true });
  }
  function perbaruiProfilTopbar(me) {
    var a = qs('#tb-profil');
    a.innerHTML = me ? avatar(me.inisial, '') : ik('user');
  }
  function aturFab(b) {
    var fab = qs('#fab'), m = b && b.materi && b.materi[0], ok = MR.Router.sekarang && MR.Router.sekarang.id === 'tugas' && m && m.terbuka && (!m.laporan || m.laporan.status === 'Ditolak');
    fab.hidden = !ok; D.body.classList.toggle('ada-fab', !!ok);
    if (ok) { var teks = m.laporan ? 'Perbaiki & Lapor Ulang' : 'Lapor Reels (+' + m.poin + ' Poin)'; qs('#fab-teks').textContent = teks; qs('#fab-label').textContent = '🚀 ' + teks; }
  }
  MR.Router.saatAktif = function (r) {
    MR.Shell.aktifkan(r.id);
    R.latar(r.id); D.body.classList.toggle('tamu', !Sesi.token);
    if (r.id !== 'tugas') D.body.classList.remove('ada-fab');
    if (pasangShell.gulir) requestAnimationFrame(pasangShell.gulir);
    var seg = qs('#seg-wadah'), tampil = r.id === 'tugas' || r.id === 'peringkat';
    seg.hidden = !tampil; if (tampil) requestAnimationFrame(function () { geserSeg(r.id); });
    if (r.id !== 'tugas') qs('#fab').hidden = true;
    qs('#posisi-saya') && r.id !== 'peringkat' && qs('#posisi-saya').remove();
    Jejak.menu(r);
  };
  MR.Router.penjaga = function (r) {
    if (!API.siap() && r.id !== 'belum-siap') { MR.Router.ke('belum-siap', true); return true; }
    if (!Sesi.token && ['masuk', 'peringkat', 'belum-siap'].indexOf(r.id) === -1) { MR.Router.ke('masuk', true); return true; }
    if (Sesi.token && r.id === 'masuk') { MR.Router.ke('tugas', true); return true; }
  };

  /* =====================================================================
   * HALAMAN: TUGAS & PORTAL SAYA
   * ================================================================== */
  function promoHtml(ev) {
    if (!ev || !ev.berlangsung) return '';
    return '<div class="promo masuk"><span class="ikon">' + ik('petir') + '</span><div class="tumbuh"><small>Promo Spesial · s.d. ' + e(F.tgl(ev.selesai).replace(/ \d{4}$/, '')) + '</small><b>' + e(ev.banner || ('Double Poin Aktif! Posting hari ini dapat +' + ev.nilai + ' Poin')) + '</b></div>' +
      '<span class="hitung" title="Promo berakhir">' + ik('jam') + '<span data-hitung="' + e(ev.berakhir) + '" data-gaya="jam" data-habis="Selesai">--:--:--</span></span></div>';
  }
  function profilHtml(b) {
    var t = b.target, me = b.me, p = b.poin;
    var tgt = !t ? '<div class="target"><p class="redup" style="font-size:12.5px">Katalog hadiah sedang disiapkan admin.</p></div>' :
      '<div class="target"><div class="baris"><span>Target: <b>' + e(t.nama) + '</b></span><span class="angka"><b>' + F.angka(p.saldo) + '</b> / ' + F.angka(t.poin) + ' Poin</span></div>' +
      '<div class="progres-cair" data-persen="' + t.persen + '"><div class="cairan"></div><span class="ujung"></span></div>' +
      '<p class="catatan">' + ik(t.kurang ? 'kilau' : 'hadiah') + '<span>' + (t.kurang ? 'Kurang <b>' + t.postingan + ' postingan</b> lagi (' + t.kurang + ' poin) untuk klaim ' + e(t.nama) + '!' : '<b>' + t.siapKlaim + ' hadiah siap diklaim!</b> Tukarkan sekarang di Katalog Hadiah.') + '</span></p></div>';
    return '<section class="k profil-k masuk" aria-label="Ringkasan member"><div class="sapa">' + avatar(me.inisial, 'emas', me.tier) +
      '<div class="tumbuh"><h2>Halo, ' + e(String(me.nama).split(' ').filter(function (w) { return !/^(H|Hj|Ust|M)\.?$/i.test(w); })[0] || me.nama) + ' <span aria-hidden="true">👋</span></h2>' +
      '<button type="button" class="ganti" data-a="ganti">Bukan Anda? Ganti Akun ' + ik('panah-kanan', 'kecil') + '</button></div>' + R.tierBadge(me.tier) + '</div>' + progresMini(me) +
      '<div class="statistik"><div class="stat"><span class="label-kecil">' + ik('koin') + 'Saldo Poin Aktif</span><div class="nilai"><span class="besar angka">' + R.Odo.html(p.saldo) + '</span><small>Poin</small></div><span class="ket">Bisa ditukar hadiah</span></div>' +
      '<div class="stat emas"><span class="label-kecil">' + ik('piala') + 'Total Poin Syiar</span><div class="nilai"><span class="besar angka" aria-label="' + p.total + ' Poin">' + F.angka(p.total) + '</span><small>Poin</small></div><span class="ket">Peringkat <b>#' + (b.rank.posisi || '-') + '</b> dari ' + F.angka(b.rank.dari) + '</span></div></div>' +
      '<p class="poin-jelas">' + ik('info') + '<span>' + jelasSaldo(p.saldo, p.total, p.ditukar) + '</span></p>' +
      tgt + '<div class="dua-tombol"><a class="btn" href="#/riwayat">' + ik('buku') + 'Buku Kas Poin</a><a class="btn" href="#/reward">' + ik('hadiah') + 'Katalog Hadiah</a></div></section>';
  }
  function statusHtml(m) {
    var L = m.laporan;
    if (!L && !m.terbuka) return '<div class="status-k"><span class="bulat" style="background:var(--isian);color:var(--redup)">' + ik('gembok') + '</span><div class="tumbuh"><b>Batas lapor sudah lewat</b><small>Materi ini ditutup ' + e(m.batasLabel) + '. Tunggu materi berikutnya ya.</small></div></div>';
    if (!L) return '<div class="status-k belum"><span class="bulat">' + ik('kamera') + '</span><div class="tumbuh"><b>Belum Lapor</b><small>Posting di WA Story, lalu kirim screenshot sebelum ' + e(m.batasLabel) + '.</small></div><button type="button" class="btn emas kecil" data-a="lapor" data-id="' + e(m.id) + '">Lapor</button></div>';
    if (L.status === 'Menunggu') return '<div class="status-k menunggu"><span class="bulat">' + ik('pasir') + '</span><div class="tumbuh"><b>Sedang Diverifikasi Admin</b><small>' + F.angka(L.viewers) + ' viewers · posting ' + e(L.jam) + ' WIB' + (L.revisi ? ' · revisi ke-' + L.revisi : '') + '</small></div>' + chipStatus('Menunggu') + '</div>';
    if (L.status === 'Disetujui') return '<div class="status-k disetujui"><span class="bulat">' + ik('cek-bulat') + '</span><div class="tumbuh"><b>Disetujui · +' + F.angka(L.poin) + ' Poin ditambahkan!</b><small>Jazakallahu khairan atas syiarnya hari ini 🤲</small></div>' + chipStatus('Disetujui') + '</div>';
    return '<div class="status-k ditolak"><span class="bulat">' + ik('x-bulat') + '</span><div class="tumbuh"><b>Ditolak</b><small>Alasan: ' + e(L.catatan || '-') + '</small></div>' +
      (m.terbuka ? '<button type="button" class="btn kecil" data-a="lapor" data-id="' + e(m.id) + '">' + ik('ulang') + 'Perbaiki</button>' : '') + '</div>';
  }
  function materiHtml(b) {
    if (!b.materi.length) return '<section class="k masuk-2">' + MR.UI.kosong('Belum ada materi hari ini', 'Admin akan mengunggah materi video berikutnya. Cek lagi nanti ya.') + '</section>';
    var m = b.materi[0], lain = b.materi.slice(1);
    var th = R.urlGambar(m.thumb, 720) || 'assets/thumb-materi.svg';
    return '<section class="k materi-k masuk-2" aria-label="Materi hari ini"><div class="k-judul"><h2 class="tumbuh">' + ik('video') + 'Materi Hari Ini</h2><span class="chip emas">' + ik('kilau') + 'Wajib Tayang</span></div>' +
      '<div class="media" data-tilt><img class="kabur" src="' + e(th) + '" data-kosong="assets/thumb-materi.svg" alt="" aria-hidden="true"><div class="bingkai"><img src="' + e(th) + '" data-kosong="assets/thumb-materi.svg" alt="Thumbnail ' + e(m.judul) + '" loading="eager"></div>' +
      '<span class="tag kiri-atas">' + ik('kalender') + e(F.hari(m.tanggal)) + '</span><span class="lencana-poin">' + ik('koin', 'kecil') + '+' + m.poin + ' Poin</span>' +
      (m.durasi ? '<span class="tag kanan-bawah">' + ik('jam') + e(m.durasi) + '</span>' : '') +
      '<button type="button" class="main" data-a="putar" data-id="' + e(m.id) + '" aria-label="Putar pratinjau video">' + ik('play') + '</button></div>' +
      '<div class="info"><span class="label-kecil">Reels #' + e(m.no) + ' · ' + e(sumberLabel(m.sumberPoin, m.poin)) + '</span><h3>' + e(m.judul) + '</h3></div>' +
      '<div class="aksi-materi"><div><button type="button" class="btn hitam lebar" data-a="unduh" data-id="' + e(m.id) + '">' + ik('unduh') + '<span>Unduh Video</span></button><small>Tanpa login Google</small></div>' +
      '<div><button type="button" class="btn garis-emas lebar" data-a="salin" data-id="' + e(m.id) + '">' + ik('salin') + '<span>Salin Caption</span></button><small>Siap tempel di WA / IG / TikTok</small></div></div>' +
      '<div class="caption-k"><div class="label-kecil"><span>Teks Caption &amp; Tagar</span>' + ik('dokumen', 'kecil') + '</div><p>' + e(m.caption) + '</p><button type="button" class="lihat" data-a="caption">Lihat selengkapnya</button></div>' +
      '<div class="batas">' + ik('jam') + '<span>Batas lapor <b>' + e(m.batasLabel) + '</b></span><span class="sisa" data-hitung="' + e(m.batas) + '" data-habis="Ditutup"></span></div>' +
      statusHtml(m) +
      lain.map(function (x) {
        return '<div class="materi-lain"><img src="' + e(R.urlGambar(x.thumb, 300) || 'assets/thumb-materi.svg') + '" data-kosong="assets/thumb-materi.svg" alt=""><div class="tumbuh"><b style="font-size:13.5px">Materi ' + e(F.tgl(x.tanggal)) + ' masih bisa dilaporkan</b><small class="redup" style="display:block;font-size:12px">' + e(x.judul) + ' · batas ' + e(x.batasLabel) + '</small></div>' +
          (x.laporan && x.laporan.status !== 'Ditolak' ? chipStatus(x.laporan.status) : '<button type="button" class="btn emas kecil" data-a="lapor" data-id="' + e(x.id) + '">Lapor</button>') + '</div>';
      }).join('') + (b.jumlahMateri > 1 ? '<a class="semua-materi" href="#/materi">' + ik('grid') + '<span>Lihat semua materi <b>(' + F.angka(b.jumlahMateri) + ')</b></span>' + ik('panah-kanan', 'kecil') + '</a>' : '') + '</section>';
  }
  /* ---------------- TUGAS TAMBAHAN (opsional, berpoin) ---------------- */
  var IKON_TG = { kamera: 'ig', video: 'yt', musik: 'tt', users: 'fb', wa: 'wa' };
  function ikonTugas(ikon) { return '<span class="tg-ikon ' + (IKON_TG[ikon] || 'emas') + '">' + ik(ikon || 'bintang') + '</span>'; }
  var FREK_TG = { sekali: 'Sekali', harian: 'Setiap hari', mingguan: 'Setiap minggu', bulanan: 'Setiap bulan' };
  function tugasKartu(t) {
    var L = t.laporan, st = L ? L.status : t.penuh ? 'Penuh' : '', ulang = t.frekuensi !== 'sekali';
    var kapan = { harian: 'besok', mingguan: 'minggu depan', bulanan: 'bulan depan' }[t.frekuensi];
    var status = !L ? (t.penuh ? '<div class="tg-status penuh">' + ik('larang', 'kecil') + 'Kuota tugas sudah penuh</div>' : '')
      : L.status === 'Disetujui' ? '<div class="tg-status ok">' + ik('cek-bulat', 'kecil') + '<span><b>Selesai · +' + L.poin + ' poin</b>' + (ulang ? ' — bisa dikerjakan lagi ' + kapan : '') + '</span></div>'
      : L.status === 'Menunggu' ? '<div class="tg-status tunggu">' + ik('pasir', 'kecil') + '<span><b>Bukti terkirim</b> — sedang dicek admin</span></div>'
      : '<div class="tg-status tolak">' + ik('x-bulat', 'kecil') + '<span><b>Ditolak:</b> ' + e(L.catatan || '-') + ' — silakan kirim ulang</span></div>';
    var bisa = !t.penuh && (!L || L.status === 'Ditolak');
    return '<article class="tugas-k' + (L ? ' st-' + L.status.toLowerCase() : '') + (t.penuh && !L ? ' st-penuh' : '') + '"><div class="tg-atas">' + ikonTugas(t.ikon) + '<div class="tumbuh"><b>' + e(t.judul) + '</b><small>' + e(FREK_TG[t.frekuensi] || '') +
      (t.verifikasi === 'otomatis' ? ' · ' + ik('petir', 'kecil') + 'langsung dapat poin' : ' · dicek admin') + (t.kali && ulang ? ' · sudah ' + t.kali + '×' : '') + (t.sisaKuota !== null && t.sisaKuota !== undefined && !L ? ' · sisa kuota ' + t.sisaKuota : '') + '</small></div><span class="lencana-poin">+' + t.poin + '</span></div>' +
      (t.deskripsi ? '<p>' + e(t.deskripsi) + '</p>' : '') + status +
      (t.selesai ? '<small class="tg-batas">' + ik('kalender', 'kecil') + ' Berlaku s.d. ' + e(F.tgl(t.selesai)) + '</small>' : '') +
      '<div class="tg-tombol">' + (t.link ? '<a class="btn kecil" href="' + e(t.link) + '" target="_blank" rel="noopener" data-jejak="BUKA_LINK" data-jejak-o="' + e(t.judul) + '" data-jejak-d="' + e(t.link) + '">' + ik('luar') + e(t.tombol || 'Buka link') + '</a>' : '') +
      (bisa ? '<button type="button" class="btn emas kecil" data-a="laporTugas" data-id="' + e(t.id) + '">' + ik(t.bukti === 'tanpa' ? 'cek' : 'upload') + (L ? 'Kirim ulang' : t.bukti === 'tanpa' ? 'Tandai selesai' : 'Kirim bukti') + '</button>' : '') + '</div></article>';
  }
  function tugasHtml(b) {
    var t = b.tugas || []; if (!t.length) return '';
    var belum = t.filter(function (x) { return !x.penuh && (!x.laporan || x.laporan.status === 'Ditolak'); }).length;
    return '<section class="k tugas-tambahan masuk-4" aria-label="Tugas tambahan"><div class="k-judul"><h2 class="tumbuh">' + ik('bintang') + 'Tugas Tambahan · Bonus Poin</h2>' + (belum ? '<span class="chip emas">' + belum + ' bisa dikerjakan</span>' : '<span class="chip disetujui">' + ik('cek') + 'Semua beres</span>') + '</div>' +
      '<p class="redup tg-sub">Opsional — kerjakan untuk menambah poin di luar lapor reels harian.</p><div class="tg-daftar">' + t.map(tugasKartu).join('') + '</div></section>';
  }
  function laporTugas(t) {
    var foto = null, bukti = t.bukti;
    var isi = '<form class="form form-lapor" novalidate onsubmit="return false"><div class="fld"><div class="ringkas-materi tg-ringkas">' + ikonTugas(t.ikon) + '<div class="tumbuh"><b>' + e(t.judul) + '</b><small>' + e(t.labelPeriode || '') + (t.verifikasi === 'otomatis' ? ' · poin langsung masuk' : ' · dicek admin') + '</small></div><span class="lencana-poin">+' + t.poin + '</span></div></div>' +
      (t.laporan && t.laporan.status === 'Ditolak' ? '<div class="fld"><div class="status-k ditolak" style="margin:0"><span class="bulat">' + ik('info') + '</span><div class="tumbuh"><b>Perbaiki bukti sebelumnya</b><small>Alasan admin: ' + e(t.laporan.catatan || '-') + '</small></div></div></div>' : '') +
      (t.link ? '<div class="fld"><a class="btn lebar" href="' + e(t.link) + '" target="_blank" rel="noopener" data-jejak="BUKA_LINK" data-jejak-o="' + e(t.judul) + '" data-jejak-d="' + e(t.link) + '">' + ik('luar') + e(t.tombol || 'Buka link tugas') + '</a></div>' : '') +
      (bukti === 'screenshot' ? '<div class="fld" data-k="foto"><label>Screenshot bukti *</label><label class="zona-unggah" id="zona-t"><input type="file" accept="image/*" id="inp-ft"><div class="dalam" id="zona-ti"><span class="bulat">' + ik('upload-awan') + '</span><b>Ketuk untuk unggah screenshot</b><small>' + e(t.petunjuk || 'Pastikan bukti terlihat jelas') + ' · otomatis dikompres</small></div></label><span class="galat"></span></div>' : '') +
      (bukti === 'link' ? '<div class="fld" data-k="link"><label>Link bukti *</label><input class="inp" name="link" type="url" inputmode="url" placeholder="https://…"><small class="redup">' + e(t.petunjuk || 'Tempel link postingan / profil Anda.') + '</small><span class="galat"></span></div>' : '') +
      (bukti === 'teks' ? '<div class="fld" data-k="teks"><label>Jawaban Anda *</label><textarea class="inp" name="teks" rows="4" maxlength="600" placeholder="' + e(t.petunjuk || 'Tulis di sini…') + '"></textarea><span class="galat"></span></div>' : '') +
      (bukti === 'tanpa' ? '<div class="fld"><p class="redup" style="font-size:13px">' + ik('info', 'kecil') + ' ' + e(t.petunjuk || 'Tekan tombol di bawah bila Anda sudah mengerjakan tugas ini.') + '</p></div>' : '') +
      (bukti === 'screenshot' || bukti === 'link' ? '<div class="fld"><label>Catatan <span class="redup" style="font-weight:500">(opsional)</span></label><input class="inp" name="catatan" maxlength="300" placeholder="Mis. nama akun yang dipakai"></div>' : '') +
      '<div class="fld kirim-lapor"><button type="button" class="btn emas lebar riak-on" id="kirim-t">' + ik(bukti === 'tanpa' ? 'cek' : 'rocket') + '<span>' + (bukti === 'tanpa' ? 'Saya sudah mengerjakan' : 'Kirim Bukti') + ' (+' + t.poin + ' Poin)</span></button></div></form>';
    var api = MR.UI.modal({ judul: 'Tugas Tambahan', sub: e(t.judul), isi: isi, kaki: false });
    R.geserTutup(api);
    var el = api.el, inpF = qs('#inp-ft', el);
    if (inpF) inpF.addEventListener('change', function () {
      var f = this.files && this.files[0]; if (!f) return;
      var z = qs('#zona-t', el), zi = qs('#zona-ti', el); z.classList.add('proses'); zi.innerHTML = '<span class="bulat">' + ik('segar') + '</span><b>Mengompres gambar…</b>';
      R.Gambar.kompres(f).then(function (h) { foto = h; z.classList.remove('proses'); z.classList.add('siap'); zi.innerHTML = '<div class="pratinjau-ss"><img src="' + h.pratinjau + '" alt=""><div class="tumbuh"><b>Bukti siap dikirim</b><small style="display:block">' + F.ukuran(h.awal) + ' → ' + F.ukuran(h.akhir) + '</small><small style="display:block;margin-top:6px;color:var(--merek-tua);font-weight:700">Ketuk untuk ganti gambar</small></div></div>'; qs('.fld[data-k=foto]', el).classList.remove('salah'); })
        .catch(function (er) { z.classList.remove('proses'); foto = null; zi.innerHTML = '<span class="bulat">' + ik('peringatan') + '</span><b>Gagal memproses gambar</b><small>' + e(er.message) + '</small>'; });
    });
    qs('#kirim-t', el).addEventListener('click', function () {
      var btn = this, form = qs('form', el), x = {}, g = {};
      qsa('[name]', form).forEach(function (i) { x[i.name] = i.value.trim(); });
      if (bukti === 'screenshot' && !foto) g.foto = 'Unggah screenshot bukti.';
      if (bukti === 'link' && !/^https?:\/\/\S+$/i.test(x.link || '')) g.link = 'Tempel link lengkap (https://…).';
      if (bukti === 'teks' && !x.teks) g.teks = 'Tulis jawaban Anda.';
      if (Object.keys(g).length) { MR.UI.tandaiGalat(form, g); return; }
      MR.UI.kerja(btn, function () {
        return API.T('member.tugasLapor', { tugas: t.id, foto: foto ? { data: foto.data, tipe: foto.tipe } : null, link: x.link || '', teks: x.teks || '', catatan: x.catatan || '' }, { buang: /^member\.(boot|ledger)/ });
      }, { form: form }).then(function (res) {
        var r = btn.getBoundingClientRect(); api.tutup(true);
        if (res.otomatis) R.konfeti(r.left + r.width / 2, r.top, 34);
        MR.UI.toast(res._pesan || 'Terkirim!', 'ok', { judul: res.otomatis ? '🎉 +' + t.poin + ' Poin' : '🚀 Bukti terkirim' });
        MR.Router.muatUlang();
      }).catch(function () { });
    });
  }
  function komunitasHtml(b) {
    var m = b.materi[0]; if (!m) return '';
    var n = m.peserta || 0, ini = ['SR', 'FA', 'NH', 'BA'];
    return '<section class="k komunitas masuk-3"><span class="tumpukan">' + ini.map(function (x, i) { return avatar(x, i % 2 ? 'terang' : ''); }).join('') + '</span>' +
      '<div class="tumbuh"><b>' + F.angka(n) + ' Travelpreneur sudah lapor hari ini</b><small>Ayo jemput syiar dan amankan podium mingguan Anda!</small></div><a class="btn ikon hantu" href="#/peringkat" aria-label="Lihat leaderboard">' + ik('kanan') + '</a></section>';
  }
  MR.Router.daftar('tugas', {
    judul: 'Tugas', kerangka: 'dashboard',
    render: function (ctx) {
      return API.Q('member.boot', {}, { segar: 15000 }).then(function (b) {
        if (ctx.basi()) return;
        BOOT = b; Sesi.me = b.me; perbaruiProfilTopbar(b.me); R.branding(b.app);
        qs('#titik-reward').hidden = !(b.target && b.target.siapKlaim);
        ctx.el.innerHTML = promoHtml(b.event) + '<div class="dua-kolom"><div class="tumpuk-k">' + profilHtml(b) + komunitasHtml(b) + '</div><div class="tumpuk-k">' + materiHtml(b) + '</div></div>' + tugasHtml(b);
        ctx.aksi({
          ganti: gantiAkun,
          laporTugas: function (t) { var x = (b.tugas || []).filter(function (z) { return z.id === t.dataset.id; })[0]; if (x) laporTugas(x); },
          lapor: function (t) { var m = cariMateri(t.dataset.id); if (m) bukaLapor(m); },
          unduh: function (t) { unduhVideo(cariMateri(t.dataset.id), t); },
          salin: function (t) { salinCaption(cariMateri(t.dataset.id), t); },
          putar: function (t) { putarVideo(cariMateri(t.dataset.id)); },
          caption: function (t) { var c = t.closest('.caption-k'); c.classList.toggle('buka'); t.textContent = c.classList.contains('buka') ? 'Tutup' : 'Lihat selengkapnya'; }
        });
        ctx.nanti(function () {
          R.Odo.pasang(ctx.el);
          qsa('.progres-cair', ctx.el).forEach(function (p) {
            var v = Math.max(2, Math.min(100, Number(p.dataset.persen) || 0));
            requestAnimationFrame(function () { requestAnimationFrame(function () { qs('.cairan', p).style.transform = 'scaleX(' + v / 100 + ')'; qs('.ujung', p).style.transform = 'translateX(' + p.offsetWidth * v / 100 + 'px)'; }); });
          });
          qsa('[data-tilt]', ctx.el).forEach(function (el) { R.tilt(el, 7); });
          aturFab(b);
          API.prefetch([['pub.leaderboard', { periode: 'semua' }], ['member.reward', {}], ['member.ledger', {}], ['member.materi', {}]]);
        });
      });
    }
  });
  function cariMateri(id) { return (BOOT && BOOT.materi.filter(function (m) { return m.id === id; })[0]) || (ARSIP && ARSIP.filter(function (m) { return m.id === id; })[0]); }
  var ARSIP = null;
  /* =====================================================================
   * HALAMAN: SEMUA MATERI (arsip) — unduh ulang, salin caption, lapor yang masih dibuka
   * ================================================================== */
  function statusArsip(m) {
    var L = m.laporan;
    if (L) return L.status === 'Ditolak' && m.terbuka ? ['ditolak', 'Ditolak · bisa lapor ulang'] : [L.status.toLowerCase(), L.status];
    return m.terbuka ? ['buka', 'Belum lapor · masih dibuka'] : ['tutup', 'Tidak dilaporkan'];
  }
  MR.Router.daftar('materi', {
    judul: 'Semua Materi', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.filter = st.filter || 'semua';
      return Promise.all([API.Q('member.materi', {}, { segar: 60000 }), API.Q('member.boot', {}, { segar: 30000 })]).then(function (res) {
        if (ctx.basi()) return;
        var d = res[0]; BOOT = res[1]; ARSIP = d.rows;
        var hit = { semua: d.rows.length, buka: 0, menunggu: 0, disetujui: 0 };
        d.rows.forEach(function (m) { var s0 = statusArsip(m)[0]; if (s0 === 'buka' || s0 === 'ditolak') hit.buka++; if (s0 === 'menunggu') hit.menunggu++; if (s0 === 'disetujui') hit.disetujui++; });
        var bln = {};
        ctx.el.innerHTML = '<section class="hero-hitam arsip-hero masuk"><span class="label-kecil" style="color:var(--emas-terang)">' + ik('grid', 'kecil') + ' Perpustakaan Syiar</span><h1>Semua Materi Reels</h1>' +
          '<p>' + F.angka(d.rows.length) + ' materi pernah dibagikan admin. Unduh ulang video, salin caption, atau lapor materi yang masih dibuka.</p>' +
          '<div class="cari-besar arsip-cari">' + ik('cari') + '<input id="cari-arsip" type="search" placeholder="Cari judul atau nomor reels…" autocomplete="off" value="' + e(st.cari || '') + '" aria-label="Cari materi"></div></section>' +
          '<div class="chips arsip-chips" role="tablist">' + [['semua', 'Semua'], ['buka', 'Bisa dilapor'], ['menunggu', 'Menunggu'], ['disetujui', 'Disetujui']].map(function (x) {
            return '<button type="button" role="tab" data-a="filter" data-f="' + x[0] + '" class="' + (st.filter === x[0] ? 'aktif' : '') + '" aria-selected="' + (st.filter === x[0]) + '">' + x[1] + ' <span class="n">' + hit[x[0]] + '</span></button>'; }).join('') + '</div>' +
          (d.rows.length ? '<div class="arsip-grid" id="arsip-grid">' + d.rows.map(function (m, i) {
            var sa = statusArsip(m), b = String(m.tanggal).slice(0, 7), kep = '';
            if (!bln[b]) { bln[b] = 1; kep = '<h3 class="arsip-bulan" data-bln="' + b + '">' + e(F.bulanTahun(b)) + '</h3>'; }
            return kep + '<button type="button" class="arsip-k item-klik' + (i < 8 ? ' masuk-' + Math.min(4, 1 + (i % 4)) : '') + '" data-a="buka" data-id="' + e(m.id) + '" data-st="' + sa[0] + '" data-bln="' + b + '" data-cari="' + e(('#' + m.no + ' ' + m.judul + ' ' + m.tanggal).toLowerCase()) + '">' +
              '<span class="ak-thumb"><img src="' + e(R.urlGambar(m.thumb, 400) || 'assets/thumb-materi.svg') + '" data-kosong="assets/thumb-materi.svg" alt="" loading="lazy"><span class="ak-no">#' + e(m.no) + '</span><span class="ak-poin">+' + m.poin + '</span><span class="ak-play">' + ik('play') + '</span></span>' +
              '<span class="ak-info"><b>' + e(m.judul) + '</b><small>' + e(F.hari(m.tanggal)) + '</small><span class="ak-st ' + sa[0] + '">' + e(sa[1]) + '</span></span></button>';
          }).join('') + '</div><div id="arsip-kosong" hidden></div>' : '<section class="k">' + MR.UI.kosong('Belum ada materi', 'Materi yang dibagikan admin akan terkumpul di sini.') + '</section>');
        var grid = qs('#arsip-grid', ctx.el), inp = qs('#cari-arsip', ctx.el);
        function saring() {
          if (!grid) return;
          var q = (st.cari || '').toLowerCase().trim(), f = st.filter, ada = {}, n = 0;
          qsa('.arsip-k', grid).forEach(function (k) {
            var s0 = k.dataset.st, ok = (!q || k.dataset.cari.indexOf(q) > -1) && (f === 'semua' || (f === 'buka' ? (s0 === 'buka' || s0 === 'ditolak') : s0 === f));
            k.hidden = !ok; if (ok) { ada[k.dataset.bln] = 1; n++; }
          });
          qsa('.arsip-bulan', grid).forEach(function (h) { h.hidden = !ada[h.dataset.bln]; });
          var kos = qs('#arsip-kosong', ctx.el); kos.hidden = !!n; if (!n) kos.innerHTML = '<section class="k">' + MR.UI.kosong('Tidak ada materi cocok', 'Coba kata kunci atau filter lain.') + '</section>';
        }
        if (inp) inp.addEventListener('input', MR.U.debounce(function () { st.cari = inp.value; saring(); }, 150));
        saring();
        ctx.aksi({
          filter: function (t) { st.filter = t.dataset.f; qsa('[data-a=filter]', ctx.el).forEach(function (b2) { b2.classList.toggle('aktif', b2 === t); b2.setAttribute('aria-selected', b2 === t); }); saring(); },
          buka: function (t) { var m = cariMateri(t.dataset.id); if (m) detailMateri(m); }
        });
      });
    }
  });
  function detailMateri(m) {
    var id = driveId(m.video), sa = statusArsip(m), bisa = m.terbuka && (!m.laporan || m.laporan.status === 'Ditolak');
    var video = id ? '<iframe src="https://drive.google.com/file/d/' + e(id) + '/preview" allow="autoplay; fullscreen" allowfullscreen title="Video" loading="lazy"></iframe>'
      : m.video ? '<video src="' + e(m.video) + '" controls playsinline preload="metadata" poster="' + e(R.urlGambar(m.thumb, 720)) + '" data-jejak-video="Reels #' + e(m.no) + '" data-jejak-d="' + e(m.judul) + '"></video>' : '';
    Jejak.catat('LIHAT_MATERI', 'Reels #' + m.no, m.judul);
    var api = MR.UI.modal({ judul: 'Reels #' + m.no, sub: e(F.hari(m.tanggal)), lebar: true,
      isi: '<div class="detail-materi"><div class="video-bingkai">' + video + '</div><div class="dm-info"><span class="ak-st ' + sa[0] + '">' + e(sa[1]) + '</span><h3>' + e(m.judul) + '</h3>' +
        '<div class="chip-var"><span class="chip emas">' + ik('koin', 'kecil') + '+' + m.poin + ' Poin</span>' + (m.durasi ? '<span class="chip">' + ik('jam', 'kecil') + e(m.durasi) + '</span>' : '') + '<span class="chip">' + ik('pasir', 'kecil') + (m.terbuka ? 'Batas ' + e(m.batasLabel) : 'Lapor ditutup') + '</span></div>' +
        (m.laporan && m.laporan.status === 'Ditolak' ? '<p class="dm-tolak">' + ik('info', 'kecil') + ' Alasan ditolak: ' + e(m.laporan.catatan || '-') + '</p>' : '') +
        '<div class="caption-k buka"><div class="label-kecil"><span>Caption &amp; Tagar</span>' + ik('dokumen', 'kecil') + '</div><p>' + e(m.caption || '-') + '</p></div>' +
        '<div class="dm-aksi"><button type="button" class="btn hitam" id="dm-unduh">' + ik('unduh') + 'Unduh Video</button><button type="button" class="btn garis-emas" id="dm-salin">' + ik('salin') + 'Salin Caption</button>' +
        (bisa ? '<button type="button" class="btn emas" id="dm-lapor">' + ik('kamera') + (m.laporan ? 'Lapor Ulang' : 'Lapor Sekarang') + '</button>' : '') + '</div></div></div>' });
    qs('#dm-unduh', api.el).onclick = function () { unduhVideo(m, this); };
    qs('#dm-salin', api.el).onclick = function () { salinCaption(m, this); };
    var lp = qs('#dm-lapor', api.el); if (lp) lp.onclick = function () { api.tutup(true); setTimeout(function () { bukaLapor(m); }, 220); };
  }
  function gantiAkun() {
    MR.UI.konfirmasi({ judul: 'Ganti akun?', pesan: 'Anda akan keluar dari akun ini di perangkat ini. Masuk lagi dengan mencari nama atau lewat Magic Link WhatsApp.', ok: 'Ya, ganti akun' }).then(function (ya) {
      if (!ya) return; Jejak.keluar('Ganti akun'); Sesi.hapus(); BOOT = null; perbaruiProfilTopbar(null); MR.Router.lupakan(); MR.Router.ke('masuk');
    });
  }
  function unduhVideo(m, btn) {
    if (!m) return;
    btn.classList.add('memuat');
    var url = m.unduh || m.video;
    setTimeout(function () {
      btn.classList.remove('memuat');
      if (!driveId(url) && !/^https?:/.test(url)) { var a = D.createElement('a'); a.href = url; a.download = 'reels-' + m.no + '.mp4'; D.body.appendChild(a); a.click(); a.remove(); }
      else W.open(url, '_blank', 'noopener');
      R.sukses(btn, 'Diunduh');
      MR.UI.toast('Video sedang diunduh. Cek folder Unduhan / Galeri HP Anda.', 'ok', { judul: 'Unduh dimulai' });
      API.panggil('member.hit', { materi: m.id, jenis: 'unduh' }, { diam: true }).catch(function () { });
    }, 550);
  }
  function salinCaption(m, btn) {
    if (!m) return;
    R.salin(m.caption).then(function () {
      R.sukses(btn, 'Tersalin!');
      MR.UI.toast('Caption & tagar siap ditempel di WA Story / IG / TikTok.', 'ok', { judul: 'Caption tersalin' });
      API.panggil('member.hit', { materi: m.id, jenis: 'salin' }, { diam: true }).catch(function () { });
    }).catch(function (er) { MR.UI.galat(er); });
  }
  function putarVideo(m) {
    if (!m) return;
    Jejak.catat('PUTAR_VIDEO', 'Reels #' + m.no, m.judul);
    var id = driveId(m.video), isi = id ? '<div class="video-bingkai"><iframe src="https://drive.google.com/file/d/' + e(id) + '/preview" allow="autoplay; fullscreen" allowfullscreen title="Video"></iframe></div>'
      : '<div class="video-bingkai"><video src="' + e(m.video) + '" controls autoplay playsinline poster="' + e(R.urlGambar(m.thumb, 720)) + '"></video></div>';
    MR.UI.modal({ judul: 'Reels #' + m.no, sub: e(m.judul), sempit: true, isi: isi, kaki: '<button type="button" class="btn" data-tutup>Tutup</button><button type="button" class="btn hitam" id="unduh-modal">' + ik('unduh') + 'Unduh Video</button>' })
      .on('click', '#unduh-modal', function (t) { unduhVideo(m, t); });
  }

  /* ---------------- bottom sheet LAPOR KILAT (<15 detik) ---------------- */
  function bukaLapor(m) {
    var b = BOOT, at = b.aturan, ulang = m.laporan && m.laporan.status === 'Ditolak', foto = null;
    var form = (at.form || []).map(function (f) {
      var inp;
      if (f.tipe === 'pilihan' || f.tipe === 'ya_tidak') {
        var ops = f.tipe === 'ya_tidak' ? ['Ya', 'Tidak'] : f.opsi;
        inp = '<select class="inp" name="f_' + e(f.id) + '"><option value="">— pilih —</option>' + ops.map(function (o) { return '<option>' + e(o) + '</option>'; }).join('') + '</select>';
      } else inp = '<input class="inp" name="f_' + e(f.id) + '" type="' + (f.tipe === 'angka' ? 'number' : f.tipe === 'link' ? 'url' : 'text') + '" placeholder="' + e(f.placeholder) + '">';
      return '<div class="fld" data-k="f_' + e(f.id) + '"><label>' + e(f.label) + (f.wajib ? ' *' : ' <span class="redup" style="font-weight:500">(opsional)</span>') + '</label>' + inp + '<span class="galat"></span></div>';
    }).join('');
    var isi = '<form class="form form-lapor" novalidate onsubmit="return false">' +
      '<div class="fld"><div class="ringkas-materi"><img src="' + e(R.urlGambar(m.thumb, 300) || 'assets/thumb-materi.svg') + '" data-kosong="assets/thumb-materi.svg" alt=""><div class="tumbuh"><b>' + e(m.judul) + '</b><small>Reels #' + e(m.no) + ' · ' + e(F.tgl(m.tanggal)) + ' · batas ' + e(m.batasLabel) + '</small></div><span class="lencana-poin">+' + m.poin + '</span></div></div>' +
      (ulang ? '<div class="fld"><div class="status-k ditolak" style="margin:0"><span class="bulat">' + ik('info') + '</span><div class="tumbuh"><b>Perbaiki laporan sebelumnya</b><small>Alasan admin: ' + e(m.laporan.catatan) + '</small></div></div></div>' : '') +
      '<div class="fld" data-k="foto"><label>Screenshot Bukti Tayangan WA Story *</label><label class="zona-unggah" id="zona"><input type="file" accept="image/*" id="inp-foto"><div class="dalam" id="zona-isi">' +
      '<span class="bulat">' + ik('upload-awan') + '</span><b>Ketuk untuk unggah screenshot</b><small>Pastikan jumlah viewers terlihat jelas · otomatis dikompres &lt; 300 KB</small></div></label><span class="galat"></span></div>' +
      '<div class="fld" data-k="viewers"><div class="kepala-fld"><label for="inp-v">Jumlah Penonton (Viewers) *</label><span id="chip-v"></span></div>' +
      '<div class="isian-besar">' + ik('mata') + '<input id="inp-v" name="viewers" type="number" inputmode="numeric" min="0" placeholder="0" autocomplete="off"><span>ORANG</span></div>' +
      '<span class="bantuan">' + ik('info') + 'Minimal ' + at.minViewers + ' viewers sesuai panduan syiar reels untuk klaim reward valid.</span><span class="galat"></span></div>' +
      '<div class="fld" data-k="jam"><label for="inp-j">Jam Posting WhatsApp Story *</label><div class="isian-besar">' + ik('jam') + '<input id="inp-j" name="jam" type="time" value="' + F.jamWIB() + '"><span>WIB</span></div>' +
      '<span class="bantuan">' + ik('info') + 'Jam tayang normal ' + e(m.jamMulai) + '–' + e(m.jamSelesai) + ' WIB.</span><span class="galat"></span></div>' + form +
      '<div class="fld kirim-lapor"><button type="button" class="btn emas lebar riak-on" id="kirim">' + ik('rocket') + '<span>Kirim Laporan Sekarang (+' + m.poin + ' Poin)</span></button><small>Estimasi kirim ±1–2 detik berkat kompresi gambar di HP</small></div></form>';
    var api = MR.UI.modal({ judul: ulang ? 'Perbaiki & Lapor Ulang' : 'Lapor Reels Hari Ini', sub: 'Isi 3 hal saja: screenshot, viewers, jam posting', isi: isi, kaki: false });
    R.geserTutup(api);
    var el = api.el, zona = qs('#zona', el), zIsi = qs('#zona-isi', el), inpV = qs('#inp-v', el), chipV = qs('#chip-v', el);
    function cekV() {
      var v = inpV.value === '' ? null : Number(inpV.value);
      if (v === null) { chipV.innerHTML = ''; return; }
      chipV.innerHTML = v >= at.minViewers ? '<span class="chip disetujui">' + ik('cek') + 'Memenuhi Syarat (≥' + at.minViewers + ')</span>'
        : '<span class="chip menunggu">' + ik('peringatan') + (at.modeValidasi === 'BLOKIR' ? 'Di bawah minimal' : 'Ditandai untuk ditinjau') + '</span>';
    }
    inpV.addEventListener('input', cekV);
    qs('#inp-foto', el).addEventListener('change', function () {
      var f = this.files && this.files[0]; if (!f) return;
      zona.classList.remove('siap'); zona.classList.add('proses');
      zIsi.innerHTML = '<span class="bulat">' + ik('segar') + '</span><b>Mengompres gambar…</b><small>' + F.ukuran(f.size) + ' → target &lt; 300 KB</small>';
      var t0 = Date.now();
      R.Gambar.kompres(f).then(function (h) {
        setTimeout(function () {
          foto = h; zona.classList.remove('proses'); zona.classList.add('siap');
          zIsi.innerHTML = '<div class="pratinjau-ss"><img src="' + h.pratinjau + '" alt="Pratinjau screenshot"><div class="tumbuh"><b>Screenshot siap dikirim</b><small style="display:block">' + F.ukuran(h.awal) + ' → ' + F.ukuran(h.akhir) + ' (' + h.lebar + '×' + h.tinggi + ')</small>' +
            '<span class="chip disetujui">' + ik('cek') + 'Dikompres &lt; 300 KB</span><small style="display:block;margin-top:8px;color:var(--merek-tua);font-weight:700">Ketuk untuk ganti gambar</small></div></div>';
          var g = qs('.fld[data-k=foto]', el); g.classList.remove('salah');
          if (!inpV.value) inpV.focus({ preventScroll: true });
        }, Math.max(0, 650 - (Date.now() - t0)));
      }).catch(function (er) { zona.classList.remove('proses'); foto = null; zIsi.innerHTML = '<span class="bulat">' + ik('peringatan') + '</span><b>Gagal memproses gambar</b><small>' + e(er.message) + '</small>'; });
    });
    qs('#kirim', el).addEventListener('click', function () {
      var btn = this, f = {}, v = inpV.value === '' ? NaN : Number(inpV.value), jam = qs('#inp-j', el).value;
      if (!foto) f.foto = 'Unggah screenshot WA Story Anda.';
      if (!(v >= 0)) f.viewers = 'Isi jumlah viewers dengan angka.';
      else if (at.modeValidasi === 'BLOKIR' && v < at.minViewers) f.viewers = 'Minimal ' + at.minViewers + ' viewers.';
      if (!/^\d{2}:\d{2}$/.test(jam)) f.jam = 'Isi jam posting.';
      var jaw = {};
      (at.form || []).forEach(function (x) { var i = el.querySelector('[name="f_' + x.id + '"]'), val = i ? i.value.trim() : ''; if (x.wajib && !val) f['f_' + x.id] = 'Wajib diisi.'; jaw[x.id] = val; });
      if (Object.keys(f).length) { MR.UI.tandaiGalat(qs('form', el), f); MR.UI.toast('Lengkapi isian yang ditandai.', 'warn'); return; }
      MR.UI.kerja(btn, function () {
        return API.T('member.lapor', { materi: m.id, viewers: v, jam: jam, foto: { data: foto.data, tipe: foto.tipe }, jawaban: jaw }, { buang: /^member\.(boot|ledger)/ });
      }, { form: qs('form', el) }).then(function (res) {
        var r = btn.getBoundingClientRect();
        api.tutup(true); R.konfeti(r.left + r.width / 2, r.top);
        MR.UI.toast(res._pesan || 'Laporan terkirim!', 'ok', { judul: '🚀 Laporan terkirim' });
        API.ubahCache('member.boot', {}, function () { });
        if (MR.Router.sekarang && (MR.Router.sekarang.id === 'tugas' || MR.Router.sekarang.id === 'materi')) MR.Router.muatUlang(); else MR.Router.ke('tugas');
      }).catch(function () { });
    });
  }

  /* =====================================================================
   * HALAMAN: LEADERBOARD PUBLIK
   * ================================================================== */
  MR.Router.daftar('peringkat', {
    judul: 'Peringkat', kerangka: 'tabel',
    render: function (ctx) {
      var per = ctx.st.periode || (ctx.st.periode = periodeAwal());
      var meBoot = BOOT || (Sesi.token ? API.lihatCache('member.boot', {}) : null);
      return API.Q('pub.leaderboard', { periode: per }, { segar: 45000 }).then(function (lb) {
        if (ctx.basi()) return;
        /* Bulan/Minggu: hanya yang benar-benar punya poin di periode itu (nilai 0 tidak naik podium) */
        var rows = per === 'semua' ? lb.rows : lb.rows.filter(function (r) { return r.poin > 0; });
        var k = meBoot && meBoot.me ? meBoot.me.k : null, top = rows.slice(0, 3), sisa = rows.slice(3), batas = ctx.st.semua ? sisa.length : 7;
        var namaPer = per === 'bulan' ? 'bulan ini' : per === 'minggu' ? 'minggu ini' : '';
        var urut = [top[1], top[0], top[2]], kelas = ['r2', 'r1', 'r3'];
        var podium = '<div class="podium' + (ctx.st.sudahAnim ? '' : ' anim') + '">' + urut.map(function (r, i) {
          if (!r) return '<div></div>';
          return '<div class="tiang ' + kelas[i] + '">' + (i === 1 ? '<span class="mahkota">' + ik('mahkota') + '</span>' : '') +
            '<span class="cincin">' + avatar(r.inisial, i === 1 ? 'emas' : '') + '<span class="no">' + r.rank + '</span></span>' +
            '<span class="nama">' + e(r.nama) + '</span><span class="kota">' + e(r.kota) + (r.kota ? ' · ' : '') + e(r.tier) + '</span>' +
            '<div class="tumpu"><span class="besar">' + r.rank + '</span>' + pilPoin(r.poin, i === 1 ? '' : 'kecil') + '</div></div>';
        }).join('') + '</div>';
        ctx.st.sudahAnim = true;
        var kosong = '<div class="lb-kosong"><span class="bulat">' + ik(per === 'minggu' ? 'api' : per === 'bulan' ? 'kalender' : 'piala') + '</span>' +
          '<h3>Belum ada Poin Syiar ' + (namaPer || 'yang tercatat') + '</h3>' +
          '<p>' + (per === 'semua' ? 'Peringkat muncul setelah laporan pertama disetujui admin.' : 'Dihitung dari laporan yang disetujui sejak ' + e(F.tgl(awalPeriode(per))) + '. Lapor Reels hari ini dan jadilah yang pertama naik podium!') + '</p>' +
          (per !== 'semua' ? '<button type="button" class="btn emas kecil" data-a="periode" data-p="semua">' + ik('mahkota') + 'Lihat Periode Ini</button>' : '') + '</div>';
        var saya = rows.filter(function (r) { return r.k === k; })[0];
        var daftar = sisa.slice(0, batas).map(function (r, i) {
          return '<div class="lb-baris' + (r.k === k ? ' saya' : '') + '" id="lb-' + e(r.k) + '" style="animation-delay:' + Math.min(i, 10) * 35 + 'ms"><span class="r">' + r.rank + '</span>' + avatar(r.inisial, r.k === k ? 'emas' : 'terang') +
            '<div class="tumbuh"><b>' + e(r.nama) + (r.k === k ? ' <span class="chip hitam">Anda</span>' : '') + '</b><small>' + e(r.kota) + (r.kota ? ' · ' : '') + F.angka(r.lap) + ' laporan</small></div>' + pilPoin(r.poin, 'terang kecil') + '</div>';
        }).join('');
        var tombol = sisa.length > 7 ? (ctx.st.semua
          ? '<button type="button" class="btn lebar hantu" data-a="ringkas" style="margin-top:6px">Ringkas ke 10 Besar ' + ik('atas') + '</button>'
          : '<button type="button" class="btn lebar hantu" data-a="semua" style="margin-top:6px">Tampilkan Semua (' + F.angka(rows.length) + ' Peringkat) ' + ik('bawah') + '</button>') : '';
        var info = per === 'semua' ? (lb.info || 'Peringkat memakai Total Poin Syiar periode berjalan. Menukar hadiah tidak menurunkan peringkat Anda.')
          : 'Menampilkan Poin Syiar yang diperoleh ' + namaPer + ' (sejak ' + F.tgl(awalPeriode(per)) + ').';
        ctx.el.innerHTML = '<div class="lb-wadah"><section class="hero-hitam lb-hero-k" style="padding:18px 14px 0">' +
          '<div class="lb-filter"><div class="chips" role="tablist" aria-label="Periode peringkat">' + [['semua', 'Periode Ini', 'mahkota'], ['bulan', 'Bulan Ini', 'kalender'], ['minggu', 'Minggu Ini', 'api']].map(function (x) {
            return '<button type="button" role="tab" aria-selected="' + (per === x[0]) + '" data-a="periode" data-p="' + x[0] + '" class="' + (per === x[0] ? 'aktif' : '') + '">' + ik(x[2]) + x[1] + '</button>'; }).join('') + '</div>' +
            (R.teksPeriode() ? '<span class="lb-periode">' + ik('kalender', 'kecil') + e(R.teksPeriode()) + '</span>' : '') + '</div>' +
          (top.length ? podium : kosong) + '</section>' +
          '<div class="lb-info">' + ik('info') + '<span>' + e(info) + '</span></div>' +
          (rows.length ? '<div class="lb-legenda"><span>' + ik('piala') + 'Peringkat = Total Poin Syiar</span><span>' + ik('koin') + 'Tukar hadiah = Saldo Poin Aktif</span></div>' : '') +
          (sisa.length ? '<section class="k lb-daftar">' + daftar + tombol + '</section>' : '') +
          '<p class="kutipan">' + e((meBoot && meBoot.app && meBoot.app.KUTIPAN) || '"Sebaik-baik manusia adalah yang paling bermanfaat bagi sesama manusia."') + '</p>' +
          (!Sesi.token ? '<section class="k" style="margin-top:16px;text-align:center"><b>Anda member SHAHIB?</b><p class="redup" style="font-size:13px;margin:6px 0 12px">Masuk untuk melihat posisi & poin Anda.</p><a class="btn emas" href="#/masuk">' + ik('user') + 'Masuk Portal Member</a></section>' : '') + '</div>';
        ctx.aksi({
          periode: function (t) {
            if (t.dataset.p === per) return;
            qsa('.lb-filter button', ctx.el).forEach(function (b) { var ya = b.dataset.p === t.dataset.p; b.classList.toggle('aktif', ya); b.setAttribute('aria-selected', ya); if (ya) b.setAttribute('aria-busy', 'true'); });
            ctx.st.periode = t.dataset.p; ctx.st.semua = false; ctx.st.sudahAnim = false;
            MR.Router.tampilkan({ diam: true, bingkai: true });
          },
          semua: function () { ctx.st.semua = true; MR.Router.tampilkan({ diam: true }); },
          ringkas: function () { ctx.st.semua = false; MR.Router.tampilkan({ diam: true }); var d = qs('.lb-daftar'); if (d) d.scrollIntoView({ behavior: MR.U.gerakDikurangi() ? 'auto' : 'smooth', block: 'start' }); }
        });
        ctx.nanti(function () {
          /* periode lain disiapkan di latar → pindah filter terasa instan */
          API.prefetch(['semua', 'bulan', 'minggu'].filter(function (x) { return x !== per; }).map(function (x) { return ['pub.leaderboard', { periode: x }]; }));
          var lama = qs('#posisi-saya'); if (lama) lama.remove();
          if (!meBoot || !meBoot.me) return;
          var rank = saya ? saya.rank : (per === 'semua' ? meBoot.rank.posisi : null), poin = saya ? saya.poin : (per === 'semua' ? meBoot.poin.total : null);
          var bar = D.createElement('div'); bar.className = 'posisi-saya'; bar.id = 'posisi-saya';
          bar.innerHTML = avatar(meBoot.me.inisial, 'emas') + '<div class="tumbuh"><b>Peringkat Anda: <span class="angka">#' + (rank || '-') + '</span></b><small>' + (poin != null ? F.angka(poin) + ' Poin Syiar ' + (per === 'semua' ? '(total)' : namaPer) : 'Belum ada poin ' + namaPer) + '</small></div>' +
            '<button type="button" class="btn emas kecil">Lihat Posisi ' + ik('navigasi') + '</button>';
          D.body.appendChild(bar);
          var wadah = qs('.lb-wadah', ctx.el); if (wadah) wadah.classList.add('ada-bar');
          qs('button', bar).onclick = function () {
            var row = saya && qs('#lb-' + CSS.escape(saya.k));
            if (!row && saya && saya.rank > 3) { ctx.st.semua = true; MR.Router.tampilkan({ diam: true }); setTimeout(function () { var r2 = qs('#lb-' + CSS.escape(saya.k)); if (r2) r2.scrollIntoView({ behavior: MR.U.gerakDikurangi() ? 'auto' : 'smooth', block: 'center' }); }, 150); return; }
            if (row) row.scrollIntoView({ behavior: MR.U.gerakDikurangi() ? 'auto' : 'smooth', block: 'center' }); else W.scrollTo({ top: 0, behavior: 'smooth' });
          };
        });
      });
    }
  });

  /* =====================================================================
   * HALAMAN: KATALOG REWARD & KLAIM 1-KLIK KE WHATSAPP
   * ================================================================== */
  MR.Router.daftar('reward', {
    judul: 'Reward', kerangka: 'tabel',
    render: function (ctx) {
      return API.Q('member.reward', {}, { segar: 20000 }).then(function (d) {
        if (ctx.basi()) return;
        var fl = ctx.st.filter || 'semua', siap = d.rewards.filter(function (r) { return r.bisa; }), kunci = d.rewards.filter(function (r) { return !r.bisa; });
        var tampil = fl === 'siap' ? siap : fl === 'kunci' ? kunci : d.rewards;
        ctx.el.innerHTML = '<section class="hero-hitam saldo-hero masuk"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><span class="label-kecil" style="color:var(--emas-terang)">Saldo Poin Aktif · untuk tukar hadiah</span>' + R.tierBadge(d.tier) + '</div>' +
          '<div class="nilai"><span class="besar angka emas-padat">' + R.Odo.html(d.saldo) + '</span><span style="font-weight:700;color:rgba(244,239,230,.8)">Poin</span></div>' +
          '<span class="poin-total">' + ik('piala', 'kecil') + 'Total Poin Syiar <b>' + F.angka(d.total) + '</b> · Peringkat #' + (d.rank || '-') + '</span>' +
          '<p class="catat">' + ik('perisai') + 'Menukar hadiah memakai Saldo Aktif. Total Poin Syiar &amp; peringkat Anda tidak berkurang.</p></section>' +
          '<div class="chips" style="margin-top:14px">' + [['semua', 'Semua Hadiah', d.rewards.length], ['siap', 'Siap Diklaim', siap.length], ['kunci', 'Terkunci', kunci.length]].map(function (x) {
            return '<button type="button" data-a="filter" data-f="' + x[0] + '" class="' + (fl === x[0] ? 'aktif' : '') + '">' + x[1] + ' <span class="n">' + x[2] + '</span></button>'; }).join('') + '</div>' +
          (d.batasBulanan ? '<p class="redup" style="font-size:12px;margin-top:10px">' + ik('info', 'kecil') + ' Batas klaim: ' + d.batasBulanan + '× per bulan (terpakai ' + d.klaimBulanIni + ').</p>' : '') +
          (tampil.length ? '<div class="grid-hadiah">' + tampil.map(function (r, i) {
            var habis = r.stok === 0, pita = habis ? '<span class="chip ditolak pita">Stok Habis</span>' : r.bisa ? '<span class="chip emas pita" style="background:var(--emas-grad);color:#0E0E10">' + ik('kilau') + 'Siap Diklaim!</span>' : '<span class="chip pita" style="background:rgba(14,14,16,.7);color:#fff">' + ik('gembok') + 'Kurang ' + r.kurang + ' Poin</span>';
            return '<article class="k hadiah' + (habis ? ' habis' : '') + (i < 3 ? ' masuk-' + (i + 2) : '') + '"><div class="foto"><img src="' + e(r.gambar) + '" alt="' + e(r.nama) + '" loading="lazy">' + pita +
              '<div class="kat"><small>' + e(r.kategori || r.label) + '</small><b>' + e(r.label || '') + '</b></div>' + pilPoin(r.poin, 'kecil') + '</div>' +
              '<div class="badan"><h3>' + e(r.nama) + '</h3><p>' + e(r.deskripsi) + '</p><div class="kemajuan"><div class="baris"><span>' + ik(r.bisa ? 'cek-bulat' : 'koin', 'kecil') + ' ' + F.angka(Math.min(d.saldo, r.poin)) + ' / ' + F.angka(r.poin) + ' Poin' + (r.bisa ? ' (Cukup)' : '') + '</span><span class="angka">' + r.persen + '%</span></div>' +
              '<div class="progres-tipis' + (r.bisa ? '' : ' emas') + '"><i data-p="' + r.persen + '"></i></div></div>' +
              (r.bisa ? '<button type="button" class="btn emas lebar" data-a="klaim" data-id="' + e(r.id) + '">' + ik('hadiah') + 'Klaim Hadiah Ini</button>'
                : '<button type="button" class="btn lebar" disabled>' + ik('gembok') + (habis ? 'Stok sedang habis' : 'Belum Cukup (Butuh ' + r.kurang + ' Poin Lagi)') + '</button>') + '</div></article>';
          }).join('') + '</div>' : '<section class="k" style="margin-top:14px">' + MR.UI.kosong(fl === 'siap' ? 'Belum ada hadiah yang bisa diklaim' : 'Tidak ada hadiah', fl === 'siap' ? 'Terus lapor reels setiap hari untuk menambah poin!' : '') + '</section>') +
          '<section class="k" style="margin-top:16px"><div class="k-judul"><h2 class="tumbuh">' + ik('riwayat') + 'Riwayat Klaim Saya</h2><span class="chip biasa">' + d.klaim.length + ' transaksi</span></div>' +
          (d.klaim.length ? d.klaim.map(klaimBaris).join('') : '<p class="redup" style="font-size:13px">Belum ada klaim. Hadiah pertama Anda menunggu! 🎁</p>') + '</section>';
        ctx.aksi({
          filter: function (t) { ctx.st.filter = t.dataset.f; MR.Router.tampilkan({ diam: true }); },
          klaim: function (t) { klaimHadiah(d, d.rewards.filter(function (r) { return r.id === t.dataset.id; })[0]); }
        });
        ctx.nanti(function () {
          R.Odo.pasang(ctx.el);
          requestAnimationFrame(function () { requestAnimationFrame(function () { qsa('.progres-tipis i', ctx.el).forEach(function (i) { i.style.transform = 'scaleX(' + Math.max(.02, i.dataset.p / 100) + ')'; }); }); });
        });
      });
    }
  });
  function klaimBaris(k) {
    return '<div class="mutasi"><span class="bulat ' + (k.status === 'Dibatalkan' ? 'abu' : 'emas') + '">' + ik('paket') + '</span><div class="tumbuh"><b>' + e(k.judul.replace(/^Klaim /, '')) + '</b>' +
      '<div class="lencana">' + chipStatus(k.status) + (k.resi ? '<span class="chip biasa">' + ik('truk') + e(k.resi) + '</span>' : '') + '</div>' +
      '<div class="meta"><span>' + e(F.tglJam(k.tgl)) + '</span><span class="ref">' + e(k.ref) + '</span></div>' + (k.status === 'Dibatalkan' && k.catatan ? '<small class="redup" style="display:block;margin-top:4px;font-size:11.5px">Alasan: ' + e(k.catatan) + ' · poin dikembalikan</small>' : '') + '</div>' +
      '<span class="poin ' + (k.status === 'Dibatalkan' ? 'nol' : 'min') + '">−' + F.angka(k.poinAsli) + '</span></div>';
  }
  function klaimHadiah(d, r) {
    if (!r) return;
    var m = MR.UI.modal({ judul: 'Konfirmasi Klaim', sempit: true,
      isi: '<div class="ringkas-materi" style="margin:0 0 14px"><img src="' + e(r.gambar) + '" alt="" style="width:76px;height:57px;object-fit:cover"><div class="tumbuh"><b>' + e(r.nama) + '</b><small>' + e(r.kategori) + '</small></div></div>' +
        '<div class="info-baris"><span class="tumbuh">Poin dipakai</span><b class="angka">−' + F.angka(r.poin) + '</b></div><div class="info-baris"><span class="tumbuh">Sisa saldo</span><b class="angka">' + F.angka(d.saldo - r.poin) + ' Poin</b></div>' +
        '<p class="redup" style="font-size:12.5px;margin-top:8px">Setelah klaim, WhatsApp terbuka otomatis berisi draf pesan + <b>Kode Klaim</b> untuk dikirim ke Admin SHAHIB. Peringkat Anda tidak berubah.</p>',
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn emas" id="ok-klaim">' + ik('hadiah') + 'Ya, Klaim Sekarang</button>' });
    R.geserTutup(m);
    qs('#ok-klaim', m.el).onclick = function () {
      MR.UI.kerja(this, function () { return API.T('member.klaim', { reward: r.id }, { buang: /^member\.(boot|ledger|reward)/ }); }).then(function (h) {
        m.tutup(true); R.konfeti(null, W.innerHeight * .4, 40);
        var s = MR.UI.modal({ judul: 'Klaim Berhasil Dibuat', sempit: true,
          isi: '<div class="klaim-sukses"><div class="lencana-ok">' + ik('cek') + '</div><p style="margin-top:14px;font-weight:700">' + e(h.hadiah) + '</p><div class="kode">' + ik('tiket') + e(h.kode) + '</div>' +
            '<p class="redup" style="font-size:12.5px">Kirim draf WhatsApp ke Admin SHAHIB agar klaim segera diproses. Saldo sekarang <b>' + F.angka(h.saldo) + ' Poin</b>.</p></div>',
          kaki: '<button type="button" class="btn" id="salin-kode">' + ik('salin') + 'Salin Kode</button>' + (h.wa.url ? '<a class="btn wa" href="' + e(h.wa.url) + '" target="_blank" rel="noopener" data-jejak="HUBUNGI_ADMIN" data-jejak-o="Konfirmasi klaim" data-jejak-d="' + e(h.kode) + '">' + ik('wa') + 'Buka WhatsApp Admin</a>' : '') });
        qs('#salin-kode', s.el).onclick = function () { var b = this; R.salin(h.wa.teks || h.kode).then(function () { R.sukses(b, 'Tersalin'); }); };
        if (h.wa.url) setTimeout(function () { W.open(h.wa.url, '_blank', 'noopener'); }, 900);
        MR.Router.muatUlang();
      }).catch(function () { });
    };
  }

  /* =====================================================================
   * HALAMAN: BUKU KAS POIN (riwayat mutasi) & LAPORAN SAYA
   * ================================================================== */
  MR.Router.daftar('riwayat', {
    judul: 'Buku Kas Poin', kerangka: 'tabel',
    render: function (ctx) {
      return API.Q('member.ledger', {}, { segar: 20000 }).then(function (d) {
        if (ctx.basi()) return;
        var tab = ctx.st.tab || 'kas', fl = ctx.st.filter || 'semua';
        var masuk = d.entri.filter(function (x) { return x.poin > 0; }), keluar = d.entri.filter(function (x) { return x.poin < 0; });
        var daftar = fl === 'masuk' ? masuk : fl === 'keluar' ? keluar : d.entri, grup = {};
        daftar.forEach(function (x) { var b = String(x.tgl).slice(0, 7); (grup[b] = grup[b] || []).push(x); });
        var kas = Object.keys(grup).sort().reverse().map(function (b) {
          var plus = 0, min = 0; grup[b].forEach(function (x) { if (x.poin > 0) plus += x.poin; else min += x.poin; });
          return '<div class="bulan-kepala"><span class="chip biasa">' + ik('kalender') + e(F.bulanTahun(b)) + '</span><span class="tot">Total: <b class="plus">+' + plus + '</b>' + (min ? ' / <b class="min">' + min + '</b>' : '') + '</span></div><section class="k" style="padding:4px 0">' +
            grup[b].map(mutasiHtml).join('') + '</section>';
        }).join('');
        var lap = d.laporan.map(function (l) {
          return '<div class="lap-saya"><img src="' + e(l.foto) + '" alt="" loading="lazy"><div class="tumbuh"><b style="font-size:13.5px;display:block">#' + e(l.no) + ' ' + e(l.materi) + '</b><small class="redup" style="font-size:11.5px">' + e(F.tglJam(l.tgl)) + ' · ' + F.angka(l.viewers) + ' viewers' + (l.sumber === 'Admin' ? ' · input admin' : '') + '</small>' +
            (l.status === 'Ditolak' && l.catatan ? '<small style="display:block;color:var(--bahaya);font-size:11.5px;margin-top:2px">Alasan: ' + e(l.catatan) + '</small>' : '') + '</div>' + chipStatus(l.status) + '</div>';
        }).join('');
        ctx.el.innerHTML = '<section class="hero-hitam saldo-hero masuk"><div style="display:flex;align-items:center;justify-content:space-between"><span class="label-kecil" style="color:var(--emas-terang)">' + ik('koin', 'kecil') + ' Saldo Poin Aktif</span><span class="chip" style="background:rgba(255,255,255,.1);color:#fff">' + ik('perisai') + 'Terverifikasi</span></div>' +
          '<div class="nilai"><span class="besar angka emas-padat">' + R.Odo.html(d.saldo) + '</span><span style="font-weight:700;color:rgba(244,239,230,.8)">Poin</span></div>' +
          '<p class="catat" style="justify-content:space-between">' + '<span>' + ik('hadiah') + ' Siap ditukarkan dengan hadiah eksklusif</span><a href="#/reward" style="color:var(--emas-terang);font-weight:800">Tukar →</a></p></section>' +
          '<div class="dua-stat"><div class="k"><span class="label-kecil">Total Poin Syiar</span><div class="besar">' + F.angka(d.total) + '</div><small>' + e(R.teksPeriode() || 'Akumulasi') + ' · menentukan tier & peringkat</small></div>' +
          '<div class="k"><span class="label-kecil">Sudah Ditukar</span><div class="besar">' + F.angka(d.ditukar) + '</div><small>' + d.klaimSukses + '× klaim reward sukses</small></div></div>' +
          '<p class="poin-jelas">' + ik('info') + '<span>' + jelasSaldo(d.saldo, d.total, d.ditukar) + '</span></p>' +
          '<div class="audit-k"><span class="bulat">' + ik('perisai') + '</span><div><b style="color:var(--tinta)">Audit Real-Time Sheets</b><br>Setiap laporan disetujui, event promo, bonus admin, dan klaim hadiah tercatat permanen dengan kode referensi.</div></div>' +
          '<div class="seg" style="margin-top:16px" id="seg-kas"><span class="pil"></span><button type="button" data-a="tab" data-t="kas" class="' + (tab === 'kas' ? 'aktif' : '') + '">' + ik('buku') + 'Buku Kas</button><button type="button" data-a="tab" data-t="lap" class="' + (tab === 'lap' ? 'aktif' : '') + '">' + ik('kamera') + 'Laporan Saya (' + d.laporan.length + ')</button></div>' +
          (tab === 'kas' ? '<div class="chips" style="margin-top:12px">' + [['semua', 'Semua', d.entri.length], ['masuk', 'Masuk (+)', masuk.length], ['keluar', 'Keluar (−)', keluar.length]].map(function (x) {
            return '<button type="button" data-a="filter" data-f="' + x[0] + '" class="' + (fl === x[0] ? 'aktif' : '') + '">' + x[1] + ' <span class="n">' + x[2] + '</span></button>'; }).join('') + '</div>' +
            (kas || '<section class="k" style="margin-top:14px">' + MR.UI.kosong('Belum ada mutasi', 'Mutasi poin akan muncul setelah laporan pertama disetujui.') + '</section>')
            : '<section class="k" style="padding:4px 0;margin-top:14px">' + (lap || MR.UI.kosong('Belum ada laporan', 'Laporan reels Anda akan tampil di sini.')) + '</section>') +
          '<section class="k komunitas" style="margin-top:16px"><span class="bulat" style="width:42px;height:42px;border-radius:14px;display:grid;place-items:center;background:rgba(212,175,55,.14);color:var(--merek-tua)">' + ik('hadiah') + '</span><div class="tumbuh"><b>Punya ' + F.angka(d.saldo) + ' Poin Aktif?</b><small>Klaim merchandise &amp; voucher umrah</small></div><a class="btn hitam kecil" href="#/reward">Katalog ' + ik('panah-kanan') + '</a></section>';
        ctx.aksi({
          tab: function (t) { ctx.st.tab = t.dataset.t; MR.Router.tampilkan({ diam: true }); },
          filter: function (t) { ctx.st.filter = t.dataset.f; MR.Router.tampilkan({ diam: true }); }
        });
        ctx.nanti(function () {
          R.Odo.pasang(ctx.el);
          var seg = qs('#seg-kas', ctx.el), b = qs('button.aktif', seg), pil = qs('.pil', seg);
          if (b) { pil.style.width = b.offsetWidth + 'px'; pil.style.transform = 'translateX(' + (b.offsetLeft - 4) + 'px)'; }
        });
      });
    }
  });
  function mutasiHtml(x) {
    var ikon = x.tipe === 'lap' ? ['video', ''] : x.tipe === 'adj' ? ['bintang', 'emas'] : x.tipe === 'kurang' ? ['minus', 'merah'] : ['hadiah', x.status === 'Dibatalkan' ? 'abu' : 'merah'];
    var badge = '';
    if (x.tipe === 'lap') badge = (x.sumber === 'promo' ? '<span class="chip emas">' + ik('api') + 'Promo ' + (x.kali || 3) + '×</span>' : x.sumber === 'override' ? '<span class="chip emas">' + ik('bintang') + 'Poin Spesial</span>' : '') + chipStatus('Disetujui') + (x.viewers ? '<span class="chip biasa">' + F.angka(x.viewers) + ' tayangan</span>' : '') + (x.manual ? '<span class="chip biasa">Input admin</span>' : '');
    else if (x.tipe === 'adj' || x.tipe === 'kurang') badge = '<span class="chip ' + (x.tipe === 'kurang' ? 'ditolak' : 'emas') + '">' + e(x.kategori || 'Bonus') + '</span><span class="chip biasa">Diinput: ' + e(x.oleh || 'Admin') + '</span>';
    else badge = chipStatus(x.status) + (x.resi ? '<span class="chip biasa">Resi: ' + e(x.resi) + '</span>' : '');
    var cls = x.poin > 0 ? '' : x.poin < 0 ? 'min' : 'nol';
    return '<div class="mutasi"><span class="bulat ' + ikon[1] + '">' + ik(ikon[0]) + '</span><div class="tumbuh"><b>' + e(x.judul) + '</b>' + (x.sub && x.tipe === 'lap' ? '<small class="redup" style="font-size:12px;display:block;margin-top:1px">' + e(x.sub) + '</small>' : '') +
      '<div class="lencana">' + badge + '</div><div class="meta"><span>' + e(F.tglJam(x.tgl)) + '</span><span class="ref">' + (x.tipe === 'klaim' ? 'Kode: ' : 'Ref: #') + e(String(x.ref).replace(/^#/, '')) + '</span></div></div>' +
      '<span class="poin ' + cls + '">' + (x.poin > 0 ? '+' : x.poin < 0 ? '−' : '') + F.angka(Math.abs(x.poin || x.poinAsli || 0)) + '</span></div>';
  }

  /* =====================================================================
   * HALAMAN: PROFIL & PENGATURAN PERANGKAT
   * ================================================================== */
  MR.Router.daftar('profil', {
    judul: 'Profil', kerangka: 'dashboard',
    render: function (ctx) {
      return API.Q('member.boot', {}, { segar: 30000 }).then(function (b) {
        if (ctx.basi()) return;
        BOOT = b; var me = b.me, mode = R.Tema.mode(), anim = D.documentElement.dataset.animasi || 'normal';
        var wa = b.app && b.app.ADMIN_WA ? 'https://wa.me/62' + String(b.app.ADMIN_WA).replace(/^0/, '') + '?text=' + encodeURIComponent('Assalamu\'alaikum Admin SHAHIB, saya ' + me.nama + ' (' + me.id + ') ingin bertanya tentang Reward Reels.') : '';
        ctx.el.innerHTML = '<div class="dua-kolom"><div class="tumpuk-k"><section class="k profil-hero masuk">' + avatar(me.inisial, 'emas', me.tier) + '<h2>' + e(me.nama) + '</h2>' +
          '<p class="redup" style="font-size:13px;margin-top:4px">' + e(me.no || me.id) + ' · Travelpreneur SHAHIB</p><div style="display:flex;gap:8px;justify-content:center;margin-top:12px">' + R.tierBadge(me.tier) + '<span class="chip emas">#' + (b.rank.posisi || '-') + ' Peringkat</span></div></section>' +
          kartuTier(me) +
          '<section class="k masuk-2"><div class="info-baris">' + ik('lencana') + '<div class="tumbuh"><small>No. Member</small><b class="angka">' + e(me.no || me.id) + '</b></div></div>' +
          '<div class="info-baris">' + ik('telepon') + '<div class="tumbuh"><small>WhatsApp terdaftar</small><b class="angka">' + e(me.wa) + '</b></div></div>' +
          '<div class="info-baris">' + ik('kalender') + '<div class="tumbuh"><small>Bergabung</small><b>' + e(F.tgl(me.gabung)) + '</b></div></div>' +
          '<div class="info-baris">' + ik('piala') + '<div class="tumbuh"><small>Leaderboard publik</small><b>' + (me.tampilLB ? 'Ditampilkan (nama disamarkan)' : 'Disembunyikan oleh admin') + '</b></div></div></section>' + biodataHtml(me) + '</div>' +
          '<div class="tumpuk-k"><section class="k masuk-3"><div class="k-judul"><h2 class="tumbuh">' + ik('atur') + 'Tampilan Perangkat Ini</h2></div>' +
          '<label class="label-kecil">Tema</label><div class="seg" id="seg-tema" style="margin:8px 0 16px"><span class="pil"></span>' + [['terang', 'Terang', 'matahari'], ['gelap', 'Gelap', 'bulan'], ['otomatis', 'Otomatis', 'hp']].map(function (x) {
            return '<button type="button" data-a="tema" data-m="' + x[0] + '" class="' + (mode === x[0] ? 'aktif' : '') + '">' + ik(x[2]) + x[1] + '</button>'; }).join('') + '</div>' +
          '<label class="label-kecil">Animasi</label><div class="seg" id="seg-anim" style="margin-top:8px"><span class="pil"></span>' + [['normal', 'Normal'], ['kurang', 'Dikurangi'], ['mati', 'Mati']].map(function (x) {
            return '<button type="button" data-a="anim" data-m="' + x[0] + '" class="' + (anim === x[0] ? 'aktif' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></section>' +
          '<section class="k masuk-3"><div class="info-magic" style="border:0;padding:0;background:none"><span class="bulat">' + ik('tautan') + '</span><div><b>Masuk lebih cepat</b><p>Simpan pesan Magic Link dari WhatsApp admin. Sekali ketuk, langsung masuk tanpa mencari nama.</p></div></div>' +
          (R.PWA.bisa() ? '<button type="button" class="btn emas lebar" data-a="pasang" style="margin-top:14px">' + ik('hp') + 'Pasang Aplikasi di Layar Utama</button>' : '') +
          (wa ? '<a class="btn lebar" href="' + e(wa) + '" target="_blank" rel="noopener" style="margin-top:10px" data-jejak="HUBUNGI_ADMIN" data-jejak-o="Profil">' + ik('wa') + 'Hubungi Admin via WhatsApp</a>' : '') +
          '<button type="button" class="btn bahaya lebar" data-a="keluar" style="margin-top:10px">' + ik('keluar') + 'Keluar / Ganti Akun</button></section></div></div>';
        ctx.aksi({
          ubahBio: function () { ubahBiodata(me); },
          tema: function (t) { R.Tema.set(t.dataset.m); MR.Router.tampilkan({ diam: true }); },
          anim: function (t) { R.Animasi.set(t.dataset.m); MR.Router.tampilkan({ diam: true }); },
          pasang: function () { R.PWA.pasang(); },
          keluar: gantiAkun
        });
        ctx.nanti(function () { ['#seg-tema', '#seg-anim'].forEach(function (s) { var seg = qs(s, ctx.el), b2 = qs('button.aktif', seg), p = qs('.pil', seg); if (b2) { p.style.width = b2.offsetWidth + 'px'; p.style.transform = 'translateX(' + (b2.offsetLeft - 4) + 'px)'; } }); });
      });
    }
  });

  /* ---- biodata member (isian diatur admin) ---- */
  function nilaiTampil(f) {
    if (!f.nilai) return '<span class="redup">Belum diisi</span>';
    if (f.tipe === 'tanggal') return e(F.tgl(f.nilai));
    if (f.tipe === 'link') return '<a href="' + e(f.nilai) + '" target="_blank" rel="noopener">' + e(f.nilai.replace(/^https?:\/\//, '')) + '</a>';
    return e(f.nilai);
  }
  function biodataHtml(me) {
    var f = (me.biodata || []).filter(function (x) { return x.id !== '_no'; }); if (!f.length) return '';
    var bisa = f.some(function (x) { return x.akses === 'isi'; }), kosongWajib = f.some(function (x) { return x.akses === 'isi' && x.wajib && !x.nilai; });
    return '<section class="k masuk-3 bio-k"><div class="k-judul"><h2 class="tumbuh">' + ik('papan') + 'Biodata</h2>' + (bisa ? '<button type="button" class="btn kecil' + (kosongWajib ? ' emas' : '') + '" data-a="ubahBio">' + ik('edit') + (kosongWajib ? 'Lengkapi' : 'Ubah') + '</button>' : '') + '</div>' +
      (kosongWajib ? '<p class="bio-ingat">' + ik('info', 'kecil') + ' Ada biodata wajib yang belum diisi. Mohon dilengkapi ya.</p>' : '') +
      f.map(function (x) { return '<div class="info-baris"><div class="tumbuh"><small>' + e(x.label) + '</small><b>' + nilaiTampil(x) + '</b></div>' + (x.akses === 'isi' ? '' : '<span class="redup" title="Diisi admin">' + ik('gembok', 'kecil') + '</span>') + '</div>'; }).join('') + '</section>';
  }
  function ubahBiodata(me) {
    var f = (me.biodata || []).filter(function (x) { return x.akses === 'isi'; });
    var inp = function (x) {
      var nm = 'b_' + x.id, v = x.nilai || '', ph = e(x.placeholder || '');
      if (x.tipe === 'pilihan') return '<select class="inp" name="' + nm + '"><option value="">— pilih —</option>' + x.opsi.map(function (o) { return '<option' + (o === v ? ' selected' : '') + '>' + e(o) + '</option>'; }).join('') + '</select>';
      if (x.tipe === 'paragraf') return '<textarea class="inp" name="' + nm + '" rows="3" placeholder="' + ph + '">' + e(v) + '</textarea>';
      return '<input class="inp" name="' + nm + '" value="' + e(v) + '" placeholder="' + ph + '" type="' + ({ angka: 'number', tanggal: 'date', email: 'email', link: 'url', telepon: 'tel' }[x.tipe] || 'text') + '"' + (x.tipe === 'telepon' || x.tipe === 'angka' ? ' inputmode="numeric"' : '') + '>';
    };
    var api = MR.UI.modal({ judul: 'Biodata Saya', sub: 'Data ini hanya dilihat admin SHAHIB', isi: '<form class="form" onsubmit="return false">' + f.map(function (x) {
        return '<div class="fld" data-k="b_' + e(x.id) + '"><label>' + e(x.label) + (x.wajib ? ' *' : ' <span class="redup" style="font-weight:500">(opsional)</span>') + '</label>' + inp(x) + '<span class="galat"></span></div>'; }).join('') + '</form>',
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn emas" id="ok-bio">' + ik('cek') + 'Simpan Biodata</button>' });
    R.geserTutup(api);
    qs('#ok-bio', api.el).onclick = function () {
      var form = qs('form', api.el), nilai = {};
      qsa('[name]', form).forEach(function (i) { nilai[i.name.slice(2)] = i.value.trim(); });
      MR.UI.kerja(this, function () { return API.T('member.biodata', { nilai: nilai }, { buang: /^member\.boot/ }); }, { form: form }).then(function (h) {
        api.tutup(true); MR.UI.toast(h._pesan || 'Biodata tersimpan.', 'ok'); MR.Router.muatUlang();
      }).catch(function () { });
    };
  }

  /* ---- scene video (YouTube Shorts / Instagram / TikTok / Drive) di halaman Masuk ---- */
  var PLATFORM = { youtube: ['YouTube', 'video'], instagram: ['Instagram', 'kamera'], tiktok: ['TikTok', 'musik'], drive: ['Video', 'play'], video: ['Video', 'play'] };
  var KECEPATAN = { lambat: 18, sedang: 32, cepat: 52 };
  function sceneHtml(g) {
    var kartu = function (x, i, salinan) {
      var p = PLATFORM[x.jenis] || PLATFORM.video, sp = R.urlGambar(x.sampul, 600);
      return '<button type="button" class="sc-kartu j-' + x.jenis + '" data-a="putarGaleri" data-i="' + i + '"' + (salinan ? ' tabindex="-1" aria-hidden="true"' : ' aria-label="Putar ' + e(x.judul || p[0]) + '"') + '>' +
        (sp ? '<img src="' + e(sp) + '"' + (x.cadangan ? ' data-cadangan="' + e(x.cadangan) + '"' : '') + ' alt="" loading="lazy" draggable="false">' : '<span class="sc-tanpa">' + ik(p[1]) + '</span>') +
        '<span class="sc-lapis"></span><span class="sc-platform">' + ik(p[1], 'kecil') + e(p[0]) + '</span><span class="sc-play">' + ik('play') + '</span>' + (x.judul ? '<span class="sc-judul">' + e(x.judul) + '</span>' : '') + '</button>';
    };
    var set = g.items.map(function (x, i) { return kartu(x, i, false); }).join('');
    return '<section class="scene-syiar masuk-4" aria-label="' + e(g.judul) + '"><div class="sc-kepala"><div><span class="sc-eyebrow">' + ik('play', 'kecil') + ' Video Syiar</span><h2>' + e(g.judul) + '</h2>' + (g.sub ? '<p>' + e(g.sub) + '</p>' : '') + '</div>' +
      '<div class="sc-nav"><button type="button" class="btn ikon" data-a="scGeser" data-arah="-1" aria-label="Sebelumnya">' + ik('kiri') + '</button><button type="button" class="btn ikon" data-a="scGeser" data-arah="1" aria-label="Berikutnya">' + ik('kanan') + '</button></div></div>' +
      '<div class="sc-strip" id="sc-strip"><div class="sc-jalur" id="sc-jalur">' + set + '</div></div></section>';
  }
  function pasangScene(root, g) {
    var strip = qs('#sc-strip', root), jalur = qs('#sc-jalur', root); if (!strip || !jalur) return;
    var asli = jalur.innerHTML, n = g.items.length, lebarSet = 0, jeda = 0, terakhir = 0, raf = 0, hidup = true;
    var cepat = KECEPATAN[g.kecepatan] || KECEPATAN.sedang, diam = MR.U.gerakDikurangi && MR.U.gerakDikurangi();
    function ukur() {
      var k = jalur.children; if (!k.length) return;
      jalur.innerHTML = asli; var w1 = jalur.scrollWidth;
      var salin = Math.max(2, Math.ceil((strip.clientWidth * 2) / Math.max(1, w1)) + 1), html = asli;
      for (var i = 1; i < salin; i++) html += asli.replace(/data-a="putarGaleri"/g, 'data-a="putarGaleri" tabindex="-1" aria-hidden="true"').replace(/ aria-label="[^"]*"/g, '');
      jalur.innerHTML = html;
      lebarSet = jalur.children[n] ? jalur.children[n].offsetLeft - jalur.children[0].offsetLeft : w1;
    }
    function langkah(t) {
      if (!hidup || !root.isConnected) { cancelAnimationFrame(raf); return; }
      var dt = terakhir ? Math.min(64, t - terakhir) : 16; terakhir = t;
      if (!diam && !jeda && !D.hidden && !MR.UI.adaLapis() && lebarSet > 0) {
        strip.scrollLeft += cepat * dt / 1000;
        if (strip.scrollLeft >= lebarSet) strip.scrollLeft -= lebarSet;
      }
      raf = requestAnimationFrame(langkah);
    }
    var tunda = function (ms) { clearTimeout(jeda); jeda = setTimeout(function () { jeda = 0; terakhir = 0; }, ms || 2600); };
    strip.addEventListener('pointerenter', function (ev) { if (ev.pointerType === 'mouse') { clearTimeout(jeda); jeda = -1; } });
    strip.addEventListener('pointerleave', function (ev) { if (ev.pointerType === 'mouse') tunda(600); });
    ['pointerdown', 'wheel', 'touchstart', 'focusin'].forEach(function (n2) { strip.addEventListener(n2, function () { tunda(); }, { passive: true }); });
    strip.addEventListener('scroll', function () { if (jeda && lebarSet > 0) { if (strip.scrollLeft >= lebarSet * 1.5) strip.scrollLeft -= lebarSet; else if (strip.scrollLeft < 2 && n > 1) strip.scrollLeft += lebarSet; } }, { passive: true });
    W.addEventListener('resize', MR.U.debounce(function () { if (root.isConnected) ukur(); }, 200));
    ukur(); raf = requestAnimationFrame(langkah);
    root._scene = { geser: function (arah) { var k = jalur.children[0]; tunda(4000); strip.scrollBy({ left: arah * (k ? k.offsetWidth + 14 : 200) * 2, behavior: diam ? 'auto' : 'smooth' }); }, henti: function () { hidup = false; } };
  }
  function putarGaleri(x) {
    var p = PLATFORM[x.jenis] || PLATFORM.video, isi;
    if (x.jenis === 'video') isi = '<div class="video-bingkai"><video src="' + e(x.embed) + '" controls autoplay playsinline></video></div>';
    else isi = '<div class="video-bingkai embed-' + x.jenis + '"><iframe src="' + e(x.embed) + '" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; clipboard-write" allowfullscreen title="' + e(x.judul || p[0]) + '" referrerpolicy="strict-origin-when-cross-origin"></iframe>' +
      '<span class="vb-muat"><span class="cincin-muat"></span></span></div>';
    var api = MR.UI.modal({ judul: x.judul || p[0], sub: ik(p[1], 'kecil') + ' ' + p[0], sempit: true, isi: isi,
      kaki: (x.buka && /^https:/.test(x.buka) ? '<a class="btn" href="' + e(x.buka) + '" target="_blank" rel="noopener">' + ik('luar') + 'Buka di ' + e(p[0]) + '</a>' : '') + '<button type="button" class="btn hitam" data-tutup>Tutup</button>' });
    var fr = qs('iframe', api.el); if (fr) fr.addEventListener('load', function () { var m = qs('.vb-muat', api.el); if (m) m.remove(); });
  }

  /* =====================================================================
   * HALAMAN: MASUK (tanpa password) — cari nama / 4 digit WA
   * ================================================================== */
  MR.Router.daftar('masuk', {
    judul: 'Masuk', kerangka: 'tabel',
    render: function (ctx) {
      var app = (API.lihatCache('pub.boot', {}) || {}).app || {};
      var wa = app.ADMIN_WA ? 'https://wa.me/62' + String(app.ADMIN_WA).replace(/^0/, '') + '?text=' + encodeURIComponent('Assalamu\'alaikum Admin SHAHIB, saya ingin mendaftar sebagai Travelpreneur Reward Reels.') : '#';
      ctx.el.innerHTML = '<div class="masuk-tata"><div class="masuk-kiri"><section class="hero-hitam masuk-hero masuk"><div class="ikon-hero"><img data-app="logo"' + (R.logoTampil() ? ' src="' + e(R.logoTampil()) + '"' : '') + ' alt=""></div>' +
        '<span class="chip emas" style="margin-top:14px;background:rgba(212,175,55,.16);color:var(--emas-terang)">' + ik('petir') + 'Akses Cepat Tanpa Password</span>' +
        '<h1 data-teks="MASUK_JUDUL">' + e(app.MASUK_JUDUL || 'Selamat Datang, Member SHAHIB!') + '</h1><p data-teks="MASUK_SUB">' + e(app.MASUK_SUB || 'Masukkan nama atau 4 digit terakhir nomor WhatsApp terdaftar Anda untuk mengakses portal syiar & poin.') + '</p>' +
        '<ul class="masuk-fitur">' + [['unduh', 'Unduh materi Reels harian + caption siap tempel'], ['kamera', 'Lapor tayangan WA Story kurang dari 15 detik'], ['hadiah', 'Kumpulkan Poin Syiar &amp; tukar dengan hadiah']].map(function (x) { return '<li>' + ik(x[0]) + '<span>' + x[1] + '</span></li>'; }).join('') + '</ul></section>' +
        '<div class="info-magic masuk-3"><span class="bulat">' + ik('pesan') + '</span><div><b>Punya Magic Link WhatsApp?</b><p>Ketuk tautan langsung dari pesan resmi admin (Fonnte) untuk masuk instan tanpa mencari nama.</p></div></div>' +
        '<a href="#/peringkat" class="btn hantu lebar lihat-lb">Ingin lihat klasemen saja? Lihat Leaderboard Publik ' + ik('naik') + '</a></div>' +
        '<div class="masuk-kanan"><section class="masuk-panel masuk-2"><h2 class="panel-judul">Masuk ke Portal</h2><p class="panel-judul">Cari nama Anda, lalu konfirmasi akun.</p>' +
        '<div class="cari-besar">' + ik('cari') + '<input id="cari-m" type="search" placeholder="Ketik nama atau 4 digit WA…" autocomplete="off" enterkeyhint="search" aria-label="Cari nama member"><button type="button" class="hapus" id="hapus-cari" hidden aria-label="Hapus pencarian">' + ik('x') + '</button></div>' +
        '<p class="redup" style="font-size:12px;margin:8px 4px 0">Mencari data member terdaftar di database SHAHIB IbadTour</p>' +
        '<div class="hasil-cari" id="hasil" style="margin-top:14px"></div></section>' +
        '<section class="k bantuan-daftar masuk-4"><span style="color:var(--merek-tua)">' + ik('info', 'besar') + '</span><h3 style="margin-top:8px;font-size:17px">Nama Anda belum ada di sistem?</h3><p class="redup" style="font-size:13px;margin:6px 0 14px">Pastikan nomor WhatsApp Anda sudah terverifikasi sebagai Travelpreneur IbadTour. Tim kami siap membantu pendaftaran.</p>' +
        '<a class="btn lebar" href="' + e(wa) + '" target="_blank" rel="noopener">' + ik('wa') + 'Hubungi Admin Syiar via WhatsApp</a></section></div></div><div id="scene-wadah"></div>';
      var galeriNow = null;
      var pasangGaleri = function (boot) {
        if (!boot || !ctx.el.isConnected) return;
        var a2 = boot.app || {};
        qsa('[data-teks]', ctx.el).forEach(function (t) { var v = a2[t.dataset.teks]; if (v && t.textContent !== v) t.textContent = v; });
        var g = boot.galeri, wadah = qs('#scene-wadah', ctx.el), kunci = JSON.stringify(g || null);
        if (!wadah || wadah._kunci === kunci) return; wadah._kunci = kunci; galeriNow = g;
        if (wadah._scene) wadah._scene.henti();
        wadah.innerHTML = g && g.items && g.items.length ? sceneHtml(g) : '';
        if (g && g.items && g.items.length) pasangScene(wadah, g);
      };
      pasangGaleri(API.lihatCache('pub.boot', {}));
      API.Q('pub.boot', {}, { segar: 120000, saatBaru: pasangGaleri }).then(pasangGaleri).catch(function () { });
      var inp = qs('#cari-m', ctx.el), hasil = qs('#hasil', ctx.el), hapus = qs('#hapus-cari', ctx.el), terakhir = '';
      var cari = MR.U.debounce(function () {
        var q = inp.value.trim(); hapus.hidden = !q;
        if (q === terakhir) return; terakhir = q;
        if (q.length < 3 && !/^\d{4}$/.test(q)) { hasil.innerHTML = q ? '<p class="redup" style="font-size:12.5px;padding:0 4px">Ketik minimal 3 huruf atau 4 digit angka…</p>' : ''; return; }
        hasil.innerHTML = '<div class="kartu pad"><div class="kr-baris"><div class="kerangka bulat"></div><div class="tumbuh"><div class="kerangka teks" style="width:50%"></div><div class="kerangka teks" style="width:30%"></div></div></div></div>';
        API.panggil('member.cari', { q: q }, { baca: true }).then(function (r) {
          if (inp.value.trim() !== q) return;
          if (!r.rows.length) { hasil.innerHTML = '<section class="k">' + MR.UI.kosong('Member tidak ditemukan', 'Periksa ejaan nama atau coba 4 digit terakhir nomor WhatsApp.') + '</section>'; return; }
          hasil.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;margin:0 4px 10px"><b style="font-size:13px">' + ik('cek-bulat', 'kecil') + ' Hasil Pencarian (' + r.rows.length + (r.lebih ? '+' : '') + ' Member)</b><span class="chip ok">Sistem Siap</span></div>' +
            r.rows.map(function (m) {
              return '<div class="k calon item-klik masuk" data-a="pilih" data-id="' + e(m.id) + '" tabindex="0" role="button">' + avatar(m.inisial, 'emas', m.tier) +
                '<div class="tumbuh"><div style="display:flex;justify-content:space-between;gap:8px"><b>' + e(m.nama) + '</b><span class="chip ok">Aktif</span></div><small>' + ik('lokasi', 'kecil') + ' ' + e(m.kota || '-') + ' · ' + e(m.tier) + '</small><small class="angka">WhatsApp: ' + e(m.wa) + '</small>' +
                '<div class="baris-chip">' + pilPoin(m.total != null ? m.total : m.poin, 'terang kecil', 'Poin Syiar') + (m.rank ? '<span class="chip emas">' + ik('piala') + 'Peringkat #' + m.rank + '</span>' : '') + '</div></div></div>';
            }).join('') + '<div id="konfirmasi"></div>';
          hasil._r = r;
        }).catch(function (er) { hasil.innerHTML = '<section class="k">' + MR.UI.kosong('Pencarian gagal', er.message) + '</section>'; });
      }, 380);
      inp.addEventListener('input', cari);
      hapus.onclick = function () { inp.value = ''; cari(); inp.focus(); };
      ctx.aksi({
        putarGaleri: function (t) { if (galeriNow && galeriNow.items[t.dataset.i]) putarGaleri(galeriNow.items[t.dataset.i]); },
        scGeser: function (t) { var w = qs('#scene-wadah', ctx.el); if (w && w._scene) w._scene.geser(Number(t.dataset.arah)); },
        pilih: function (t) {
          qsa('.calon', hasil).forEach(function (c) { c.classList.toggle('dipilih', c === t); });
          var r = hasil._r, m = r.rows.filter(function (x) { return x.id === t.dataset.id; })[0], k = qs('#konfirmasi', hasil);
          k.innerHTML = '<section class="k konfirmasi-k masuk" style="margin-top:14px"><div style="display:flex;gap:12px;align-items:flex-start"><span class="avatar terang" style="--uk:42px">' + ik('user-plus') + '</span><div><b>Apakah ini akun syiar Anda?</b><p class="redup" style="font-size:12.5px;margin-top:2px">Pastikan nama dan nomor WhatsApp sesuai dengan pendaftaran.</p></div></div>' +
            (r.perluDigit ? '<div class="fld" data-k="digit" style="margin-top:14px"><label>4 digit terakhir nomor WhatsApp Anda</label><input class="inp angka" id="digit" inputmode="numeric" maxlength="4" placeholder="••••"><span class="galat"></span></div>' : '') +
            '<label class="ingat"><input type="checkbox" id="ingat" checked><span><b>Ingat saya di HP ini</b> ' + ik('hp', 'kecil') + '<small>Akses otomatis berikutnya tanpa input ulang. Sesi tersimpan aman di browser HP ini.</small></span></label>' +
            '<button type="button" class="btn hitam lebar tinggi" id="masuk-ok">Ya, Masuk ke Portal Saya ' + ik('panah-kanan') + '</button>' +
            '<button type="button" class="btn hantu lebar" id="bukan" style="margin-top:6px">' + ik('cari') + 'Bukan Akun Saya, Cari Lagi</button></section>';
          k.scrollIntoView({ behavior: MR.U.gerakDikurangi() ? 'auto' : 'smooth', block: 'center' });
          qs('#bukan', k).onclick = function () { k.innerHTML = ''; qsa('.calon', hasil).forEach(function (c) { c.classList.remove('dipilih'); }); inp.focus(); };
          qs('#masuk-ok', k).onclick = function () {
            var dg = qs('#digit', k);
            MR.UI.kerja(this, function () { return API.panggil('member.pilih', { id: m.id, digit: dg ? dg.value : '' }); }, { form: k }).then(function (h) {
              Sesi.simpan(h.token, qs('#ingat', k).checked); API.Cache.kosongkan(); Jejak.masuk();
              MR.UI.toast('Selamat datang, ' + h.me.nama + '! 👋', 'ok'); MR.Router.ke('tugas');
            }).catch(function () { });
          };
        }
      });
      ctx.nanti(function () { if (W.innerWidth > 860) inp.focus(); });
      return Promise.resolve();
    }
  });

  MR.Router.daftar('belum-siap', {
    judul: 'Belum terhubung', kerangka: 'tabel',
    render: function (ctx) {
      ctx.el.innerHTML = '<section class="k belum-siap masuk"><div class="kosong"><span class="ik-besar">' + ik('database') + '</span><b>Portal belum terhubung ke server</b><p>Admin: buka berkas <code>js/config.js</code>, isi <code>GAS_URL</code> dengan URL <code>/exec</code> Web App Apps Script, lalu push ulang ke GitHub. Panduan lengkap ada di PANDUAN-INSTALASI.md.</p></div></section>';
    }
  });

  /* Pengaturan tampilan (nama, logo, warna) dicek ulang setiap aplikasi dibuka dan setiap kali
   * member kembali ke aplikasi (≥ 30 dtk sejak cek terakhir) — perubahan dari admin langsung terbawa. */
  var _cekMerek = 0;
  function segarkanMerek(segar) {
    if (!API.siap()) return;
    _cekMerek = Date.now();
    API.Q('pub.boot', {}, { segar: segar, saatBaru: function (d) { R.branding(d.app); } }).then(function (d) { R.branding(d.app); }).catch(function () { });
  }
  D.addEventListener('visibilitychange', function () { if (D.visibilityState === 'visible' && Date.now() - _cekMerek > 30000) segarkanMerek(0); });
  W.addEventListener('pageshow', function (ev) { if (ev.persisted) segarkanMerek(0); });

  /* ---------------- mulai ---------------- */
  D.addEventListener('DOMContentLoaded', function () {
    MR.Pref.awalan = 'rr_member_';
    MR.logo = R.logoTampil() || R.LOGO_BAWAAN;
    MR.Router.awal = 'tugas';
    R.branding();
    MR.mulai({
      sw: !API.demo,
      siapkan: function () {
        pasangShell();
        if (!API.siap()) return null;
        segarkanMerek(0);
        var m = new URLSearchParams(location.search).get('m');
        if (m) {
          return API.panggil('member.masuk', { m: m }).then(function (h) {
            Sesi.simpan(h.token, true); API.Cache.kosongkan(); Jejak.masuk();
            history.replaceState(null, '', location.pathname + '#/tugas');
            setTimeout(function () { MR.UI.toast('Masuk lewat Magic Link berhasil. Selamat datang, ' + h.me.nama + '!', 'ok'); }, 400);
          }).catch(function (er) { history.replaceState(null, '', location.pathname + '#/masuk'); setTimeout(function () { MR.UI.galat(er, 'Magic Link'); }, 400); });
        }
        if (Sesi.token) { perbaruiProfilTopbar((API.lihatCache('member.boot', {}) || {}).me || null); Jejak.mulai(); }
        return null;
      }
    });
  });
})(window, document);
