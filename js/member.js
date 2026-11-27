/* =====================================================================
 * PORTAL MEMBER — Reward Content Reels SHAHIB IbadTour
 * Halaman: masuk · tugas · peringkat · reward · riwayat · profil
 * Router instan (modul-responsif) + data SWR (data.js) + helper (bantu.js)
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var R = W.RR, F = R.F, e = R.e, API = W.API, Sesi = API.Sesi, qs = MR.qs, qsa = MR.qsa;
  var BOOT = null;                       // data member.boot terakhir

  /* ---------------- potongan tampilan ---------------- */
  function avatar(inisial, kelas, tier) {
    return '<span class="avatar ' + (kelas || '') + '">' + e(inisial || '?') + (tier ? '<span class="tier-dot" title="' + e(tier) + '">' + ik('bintang') + '</span>' : '') + '</span>';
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
      '<button type="button" class="ganti" data-a="ganti">Bukan Anda? Ganti Akun ' + ik('panah-kanan', 'kecil') + '</button></div><span class="tier ' + e(me.tier) + '">' + ik('medali', 'kecil') + e(me.tier) + '</span></div>' +
      '<div class="statistik"><div class="stat"><span class="label-kecil">' + ik('koin') + 'Saldo Poin Aktif</span><div class="nilai"><span class="besar angka">' + R.Odo.html(p.saldo) + '</span><small>Poin</small></div><span class="ket">Bisa ditukar hadiah</span></div>' +
      '<div class="stat emas"><span class="label-kecil">' + ik('piala') + 'Total Poin Syiar</span><div class="nilai"><span class="besar angka" aria-label="' + p.total + ' Poin">' + F.angka(p.total) + '</span><small>Poin</small></div><span class="ket">Peringkat <b>#' + (b.rank.posisi || '-') + '</b> dari ' + F.angka(b.rank.dari) + '</span></div></div>' +
      '<p class="poin-jelas">' + ik('info') + '<span>' + (p.ditukar ? '<b>Saldo Aktif ' + F.angka(p.saldo) + '</b> = Total Poin Syiar ' + F.angka(p.total) + ' − sudah ditukar ' + F.angka(p.ditukar) + '. ' : '<b>Saldo Aktif</b> dipakai untuk tukar hadiah, <b>Total Poin Syiar</b> menentukan peringkat. ') + 'Menukar hadiah tidak menurunkan peringkat.</span></p>' +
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
    return '<section class="k materi-k masuk-2" aria-label="Materi hari ini"><div class="k-judul"><h2 class="tumbuh">' + ik('video') + 'Materi Hari Ini</h2><span class="chip emas">' + ik('kilau') + 'Wajib Tayang</span></div>' +
      '<div class="media" data-tilt><img class="kabur" src="' + e(m.thumb) + '" alt="" aria-hidden="true"><div class="bingkai"><img src="' + e(m.thumb) + '" alt="Thumbnail ' + e(m.judul) + '" loading="eager"></div>' +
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
        return '<div class="materi-lain"><img src="' + e(x.thumb) + '" alt=""><div class="tumbuh"><b style="font-size:13.5px">Materi ' + e(F.tgl(x.tanggal)) + ' masih bisa dilaporkan</b><small class="redup" style="display:block;font-size:12px">' + e(x.judul) + ' · batas ' + e(x.batasLabel) + '</small></div>' +
          (x.laporan && x.laporan.status !== 'Ditolak' ? chipStatus(x.laporan.status) : '<button type="button" class="btn emas kecil" data-a="lapor" data-id="' + e(x.id) + '">Lapor</button>') + '</div>';
      }).join('') + '</section>';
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
        ctx.el.innerHTML = promoHtml(b.event) + '<div class="dua-kolom"><div class="tumpuk-k">' + profilHtml(b) + komunitasHtml(b) + '</div><div class="tumpuk-k">' + materiHtml(b) + '</div></div>';
        ctx.aksi({
          ganti: gantiAkun,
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
          API.prefetch([['pub.leaderboard', { periode: 'semua' }], ['member.reward', {}], ['member.ledger', {}]]);
        });
      });
    }
  });
  function cariMateri(id) { return BOOT && BOOT.materi.filter(function (m) { return m.id === id; })[0]; }
  function gantiAkun() {
    MR.UI.konfirmasi({ judul: 'Ganti akun?', pesan: 'Anda akan keluar dari akun ini di perangkat ini. Masuk lagi dengan mencari nama atau lewat Magic Link WhatsApp.', ok: 'Ya, ganti akun' }).then(function (ya) {
      if (!ya) return; Sesi.hapus(); BOOT = null; perbaruiProfilTopbar(null); MR.Router.lupakan(); MR.Router.ke('masuk');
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
    var id = driveId(m.video), isi = id ? '<div class="video-bingkai"><iframe src="https://drive.google.com/file/d/' + e(id) + '/preview" allow="autoplay; fullscreen" allowfullscreen title="Video"></iframe></div>'
      : '<div class="video-bingkai"><video src="' + e(m.video) + '" controls autoplay playsinline poster="' + e(m.thumb) + '"></video></div>';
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
      '<div class="fld"><div class="ringkas-materi"><img src="' + e(m.thumb) + '" alt=""><div class="tumbuh"><b>' + e(m.judul) + '</b><small>Reels #' + e(m.no) + ' · ' + e(F.tgl(m.tanggal)) + ' · batas ' + e(m.batasLabel) + '</small></div><span class="lencana-poin">+' + m.poin + '</span></div></div>' +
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
        if (MR.Router.sekarang && MR.Router.sekarang.id === 'tugas') MR.Router.muatUlang(); else MR.Router.ke('tugas');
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
          (per !== 'semua' ? '<button type="button" class="btn emas kecil" data-a="periode" data-p="semua">' + ik('mahkota') + 'Lihat Semua Waktu</button>' : '') + '</div>';
        var saya = rows.filter(function (r) { return r.k === k; })[0];
        var daftar = sisa.slice(0, batas).map(function (r, i) {
          return '<div class="lb-baris' + (r.k === k ? ' saya' : '') + '" id="lb-' + e(r.k) + '" style="animation-delay:' + Math.min(i, 10) * 35 + 'ms"><span class="r">' + r.rank + '</span>' + avatar(r.inisial, r.k === k ? 'emas' : 'terang') +
            '<div class="tumbuh"><b>' + e(r.nama) + (r.k === k ? ' <span class="chip hitam">Anda</span>' : '') + '</b><small>' + e(r.kota) + (r.kota ? ' · ' : '') + F.angka(r.lap) + ' laporan</small></div>' + pilPoin(r.poin, 'terang kecil') + '</div>';
        }).join('');
        var tombol = sisa.length > 7 ? (ctx.st.semua
          ? '<button type="button" class="btn lebar hantu" data-a="ringkas" style="margin-top:6px">Ringkas ke 10 Besar ' + ik('atas') + '</button>'
          : '<button type="button" class="btn lebar hantu" data-a="semua" style="margin-top:6px">Tampilkan Semua (' + F.angka(rows.length) + ' Peringkat) ' + ik('bawah') + '</button>') : '';
        var info = per === 'semua' ? (lb.info || 'Peringkat memakai Total Poin Syiar sepanjang masa. Menukar hadiah tidak menurunkan peringkat Anda.')
          : 'Menampilkan Poin Syiar yang diperoleh ' + namaPer + ' (sejak ' + F.tgl(awalPeriode(per)) + ').';
        ctx.el.innerHTML = '<div class="lb-wadah"><section class="hero-hitam lb-hero-k" style="padding:18px 14px 0">' +
          '<div class="lb-filter"><div class="chips" role="tablist" aria-label="Periode peringkat">' + [['semua', 'Semua Waktu', 'mahkota'], ['bulan', 'Bulan Ini', 'kalender'], ['minggu', 'Minggu Ini', 'api']].map(function (x) {
            return '<button type="button" role="tab" aria-selected="' + (per === x[0]) + '" data-a="periode" data-p="' + x[0] + '" class="' + (per === x[0] ? 'aktif' : '') + '">' + ik(x[2]) + x[1] + '</button>'; }).join('') + '</div></div>' +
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
        ctx.el.innerHTML = '<section class="hero-hitam saldo-hero masuk"><div style="display:flex;align-items:center;justify-content:space-between;gap:10px"><span class="label-kecil" style="color:var(--emas-terang)">Saldo Poin Aktif · untuk tukar hadiah</span><span class="tier ' + e(d.tier) + '">' + ik('medali', 'kecil') + 'Tier ' + e(d.tier) + '</span></div>' +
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
          kaki: '<button type="button" class="btn" id="salin-kode">' + ik('salin') + 'Salin Kode</button>' + (h.wa.url ? '<a class="btn wa" href="' + e(h.wa.url) + '" target="_blank" rel="noopener">' + ik('wa') + 'Buka WhatsApp Admin</a>' : '') });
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
          '<div class="dua-stat"><div class="k"><span class="label-kecil">Total Poin Syiar</span><div class="besar">' + F.angka(d.total) + '</div><small>Akumulasi, menentukan peringkat</small></div>' +
          '<div class="k"><span class="label-kecil">Sudah Ditukar</span><div class="besar">' + F.angka(d.ditukar) + '</div><small>' + d.klaimSukses + '× klaim reward sukses</small></div></div>' +
          '<p class="poin-jelas">' + ik('info') + '<span><b>Saldo Aktif ' + F.angka(d.saldo) + '</b> = Total Poin Syiar ' + F.angka(d.total) + ' − Sudah Ditukar ' + F.angka(d.ditukar) + '. Peringkat tidak berkurang saat menukar hadiah.</span></p>' +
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
          '<p class="redup" style="font-size:13px;margin-top:4px">' + e(me.id) + ' · Travelpreneur SHAHIB</p><div style="display:flex;gap:8px;justify-content:center;margin-top:12px"><span class="tier ' + e(me.tier) + '">' + ik('medali', 'kecil') + e(me.tier) + '</span><span class="chip emas">#' + (b.rank.posisi || '-') + ' Peringkat</span></div></section>' +
          '<section class="k masuk-2"><div class="info-baris">' + ik('lokasi') + '<div class="tumbuh"><small>Domisili</small><b>' + e(me.kota || '-') + '</b></div></div>' +
          '<div class="info-baris">' + ik('telepon') + '<div class="tumbuh"><small>WhatsApp terdaftar</small><b class="angka">' + e(me.wa) + '</b></div></div>' +
          '<div class="info-baris">' + ik('kalender') + '<div class="tumbuh"><small>Bergabung</small><b>' + e(F.tgl(me.gabung)) + '</b></div></div>' +
          '<div class="info-baris">' + ik('piala') + '<div class="tumbuh"><small>Leaderboard publik</small><b>' + (me.tampilLB ? 'Ditampilkan (nama disamarkan)' : 'Disembunyikan oleh admin') + '</b></div></div></section></div>' +
          '<div class="tumpuk-k"><section class="k masuk-3"><div class="k-judul"><h2 class="tumbuh">' + ik('atur') + 'Tampilan Perangkat Ini</h2></div>' +
          '<label class="label-kecil">Tema</label><div class="seg" id="seg-tema" style="margin:8px 0 16px"><span class="pil"></span>' + [['terang', 'Terang', 'matahari'], ['gelap', 'Gelap', 'bulan'], ['otomatis', 'Otomatis', 'hp']].map(function (x) {
            return '<button type="button" data-a="tema" data-m="' + x[0] + '" class="' + (mode === x[0] ? 'aktif' : '') + '">' + ik(x[2]) + x[1] + '</button>'; }).join('') + '</div>' +
          '<label class="label-kecil">Animasi</label><div class="seg" id="seg-anim" style="margin-top:8px"><span class="pil"></span>' + [['normal', 'Normal'], ['kurang', 'Dikurangi'], ['mati', 'Mati']].map(function (x) {
            return '<button type="button" data-a="anim" data-m="' + x[0] + '" class="' + (anim === x[0] ? 'aktif' : '') + '">' + x[1] + '</button>'; }).join('') + '</div></section>' +
          '<section class="k masuk-3"><div class="info-magic" style="border:0;padding:0;background:none"><span class="bulat">' + ik('tautan') + '</span><div><b>Masuk lebih cepat</b><p>Simpan pesan Magic Link dari WhatsApp admin. Sekali ketuk, langsung masuk tanpa mencari nama.</p></div></div>' +
          (R.PWA.bisa() ? '<button type="button" class="btn emas lebar" data-a="pasang" style="margin-top:14px">' + ik('hp') + 'Pasang Aplikasi di Layar Utama</button>' : '') +
          (wa ? '<a class="btn lebar" href="' + e(wa) + '" target="_blank" rel="noopener" style="margin-top:10px">' + ik('wa') + 'Hubungi Admin via WhatsApp</a>' : '') +
          '<button type="button" class="btn bahaya lebar" data-a="keluar" style="margin-top:10px">' + ik('keluar') + 'Keluar / Ganti Akun</button></section></div></div>';
        ctx.aksi({
          tema: function (t) { R.Tema.set(t.dataset.m); MR.Router.tampilkan({ diam: true }); },
          anim: function (t) { R.Animasi.set(t.dataset.m); MR.Router.tampilkan({ diam: true }); },
          pasang: function () { R.PWA.pasang(); },
          keluar: gantiAkun
        });
        ctx.nanti(function () { ['#seg-tema', '#seg-anim'].forEach(function (s) { var seg = qs(s, ctx.el), b2 = qs('button.aktif', seg), p = qs('.pil', seg); if (b2) { p.style.width = b2.offsetWidth + 'px'; p.style.transform = 'translateX(' + (b2.offsetLeft - 4) + 'px)'; } }); });
      });
    }
  });

  /* =====================================================================
   * HALAMAN: MASUK (tanpa password) — cari nama / 4 digit WA
   * ================================================================== */
  MR.Router.daftar('masuk', {
    judul: 'Masuk', kerangka: 'tabel',
    render: function (ctx) {
      var app = (API.lihatCache('pub.boot', {}) || {}).app || {};
      var wa = app.ADMIN_WA ? 'https://wa.me/62' + String(app.ADMIN_WA).replace(/^0/, '') + '?text=' + encodeURIComponent('Assalamu\'alaikum Admin SHAHIB, saya ingin mendaftar sebagai Travelpreneur Reward Reels.') : '#';
      ctx.el.innerHTML = '<div class="masuk-tata"><div class="masuk-kiri"><section class="hero-hitam masuk-hero masuk"><div class="ikon-hero"><img data-app="logo" src="' + e(app.APP_LOGO || 'assets/logo.svg') + '" alt=""></div>' +
        '<span class="chip emas" style="margin-top:14px;background:rgba(212,175,55,.16);color:var(--emas-terang)">' + ik('petir') + 'Akses Cepat Tanpa Password</span>' +
        '<h1>Selamat Datang, Member SHAHIB!</h1><p>Masukkan nama atau 4 digit terakhir nomor WhatsApp terdaftar Anda untuk mengakses portal syiar &amp; poin.</p>' +
        '<ul class="masuk-fitur">' + [['unduh', 'Unduh materi Reels harian + caption siap tempel'], ['kamera', 'Lapor tayangan WA Story kurang dari 15 detik'], ['hadiah', 'Kumpulkan Poin Syiar &amp; tukar dengan hadiah']].map(function (x) { return '<li>' + ik(x[0]) + '<span>' + x[1] + '</span></li>'; }).join('') + '</ul></section>' +
        '<div class="info-magic masuk-3"><span class="bulat">' + ik('pesan') + '</span><div><b>Punya Magic Link WhatsApp?</b><p>Ketuk tautan langsung dari pesan resmi admin (Fonnte) untuk masuk instan tanpa mencari nama.</p></div></div>' +
        '<a href="#/peringkat" class="btn hantu lebar lihat-lb">Ingin lihat klasemen saja? Lihat Leaderboard Publik ' + ik('naik') + '</a></div>' +
        '<div class="masuk-kanan"><section class="masuk-panel masuk-2"><h2 class="panel-judul">Masuk ke Portal</h2><p class="panel-judul">Cari nama Anda, lalu konfirmasi akun.</p>' +
        '<div class="cari-besar">' + ik('cari') + '<input id="cari-m" type="search" placeholder="Ketik nama atau 4 digit WA…" autocomplete="off" enterkeyhint="search" aria-label="Cari nama member"><button type="button" class="hapus" id="hapus-cari" hidden aria-label="Hapus pencarian">' + ik('x') + '</button></div>' +
        '<p class="redup" style="font-size:12px;margin:8px 4px 0">Mencari data member terdaftar di database SHAHIB IbadTour</p>' +
        '<div class="hasil-cari" id="hasil" style="margin-top:14px"></div></section>' +
        '<section class="k bantuan-daftar masuk-4"><span style="color:var(--merek-tua)">' + ik('info', 'besar') + '</span><h3 style="margin-top:8px;font-size:17px">Nama Anda belum ada di sistem?</h3><p class="redup" style="font-size:13px;margin:6px 0 14px">Pastikan nomor WhatsApp Anda sudah terverifikasi sebagai Travelpreneur IbadTour. Tim kami siap membantu pendaftaran.</p>' +
        '<a class="btn lebar" href="' + e(wa) + '" target="_blank" rel="noopener">' + ik('wa') + 'Hubungi Admin Syiar via WhatsApp</a></section></div></div>';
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
              Sesi.simpan(h.token, qs('#ingat', k).checked); API.Cache.kosongkan();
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

  /* ---------------- mulai ---------------- */
  D.addEventListener('DOMContentLoaded', function () {
    MR.Pref.awalan = 'rr_member_';
    MR.logo = 'assets/logo.svg';
    MR.Router.awal = 'tugas';
    R.branding();
    MR.mulai({
      sw: !API.demo,
      siapkan: function () {
        pasangShell();
        if (!API.siap()) return null;
        API.Q('pub.boot', {}, { segar: 120000, saatBaru: function (d) { R.branding(d.app); } }).then(function (d) { R.branding(d.app); }).catch(function () { });
        var m = new URLSearchParams(location.search).get('m');
        if (m) {
          return API.panggil('member.masuk', { m: m }).then(function (h) {
            Sesi.simpan(h.token, true); API.Cache.kosongkan();
            history.replaceState(null, '', location.pathname + '#/tugas');
            setTimeout(function () { MR.UI.toast('Masuk lewat Magic Link berhasil. Selamat datang, ' + h.me.nama + '!', 'ok'); }, 400);
          }).catch(function (er) { history.replaceState(null, '', location.pathname + '#/masuk'); setTimeout(function () { MR.UI.galat(er, 'Magic Link'); }, 400); });
        }
        if (Sesi.token) perbaruiProfilTopbar((API.lihatCache('member.boot', {}) || {}).me || null);
        return null;
      }
    });
  });
})(window, document);
