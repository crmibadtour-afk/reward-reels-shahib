/* =====================================================================
 * ADMIN — AKTIVITAS MEMBER (v1.4.0)
 * Siapa yang masuk portal, kapan, lewat perangkat apa, dan apa yang dilakukan:
 * buka menu, lihat/putar video, unduh video, salin caption, lapor, klaim reward, dst.
 * Data: adm.logm.list (1 panggilan per tampilan: KPI + ringkasan + belum aktif + riwayat).
 * Akses: Superadmin & Admin. Jejak disimpan 90 hari lalu dibersihkan otomatis.
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var R = W.RR, F = R.F, e = R.e, API = W.API, ADM = W.ADM, qs = MR.qs;
  var ik = W.ik;

  var IKON = { MASUK: 'masuk', BUKA_PORTAL: 'hp', BUKA_MENU: 'grid', LIHAT_MATERI: 'mata', PUTAR_VIDEO: 'play', UNDUH_VIDEO: 'unduh', SALIN_CAPTION: 'salin',
    LAPOR_REELS: 'kamera', LAPOR_TUGAS: 'bintang', KLAIM_REWARD: 'hadiah', UBAH_BIODATA: 'user', BUKA_LINK: 'tautan', HUBUNGI_ADMIN: 'wa', KELUAR: 'keluar' };
  var WARNA = { MASUK: 'emas', BUKA_PORTAL: 'emas', UNDUH_VIDEO: 'diproses', SALIN_CAPTION: 'diproses', LAPOR_REELS: 'disetujui', LAPOR_TUGAS: 'disetujui',
    KLAIM_REWARD: 'disetujui', KELUAR: 'biasa', HUBUNGI_ADMIN: 'ok' };
  var JENIS = [['', 'Semua aktivitas'], ['KUNJUNGAN', 'Masuk / buka portal'], ['BUKA_MENU', 'Buka menu'], ['LIHAT_MATERI', 'Lihat materi'], ['PUTAR_VIDEO', 'Putar video'],
    ['UNDUH_VIDEO', 'Unduh video'], ['SALIN_CAPTION', 'Salin caption'], ['LAPOR', 'Lapor reels / tugas'], ['KLAIM_REWARD', 'Klaim reward'], ['UBAH_BIODATA', 'Ubah biodata'],
    ['BUKA_LINK', 'Buka link tugas'], ['HUBUNGI_ADMIN', 'Hubungi admin'], ['KELUAR', 'Keluar']];
  var PRESET = [['0', 'Hari ini'], ['6', '7 hari'], ['29', '30 hari'], ['89', '90 hari'], ['atur', 'Rentang…']];

  function geser(tgl, n) {
    var m = String(tgl).match(/^(\d{4})-(\d{2})-(\d{2})/), d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3] + n, 5));
    return d.toISOString().slice(0, 10);
  }
  function rentang(st) {
    var hari = F.hariIniWIB();
    if (st.preset === 'atur' && st.dari && st.sampai) return { dari: st.dari, sampai: st.sampai };
    return { dari: geser(hari, -Number(st.preset || 6)), sampai: hari };
  }
  function payload(st, ekstra) {
    var r = rentang(st);
    return Object.assign({ dari: r.dari, sampai: r.sampai, member: st.member || '', aksi: st.aksi || '', q: st.q || '', hal: st.hal || 1, per: 50 }, ekstra || {});
  }
  function chipAksi(a, label) {
    return '<span class="chip ' + (WARNA[a] || '') + ' chip-jejak">' + ik(IKON[a] || 'info') + e(label[a] || a) + '</span>';
  }
  function waktu(w) {
    return '<span class="jj-waktu"><b>' + e(String(w).slice(11, 16)) + '</b><small>' + e(F.tgl(w)) + '</small></span>';
  }
  function angkaSel(n) { return n ? '<b>' + F.angka(n) + '</b>' : '<span class="redup">0</span>'; }

  MR.Router.daftar('aktivitas', {
    judul: 'Aktivitas Member', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st;
      if (ctx.q && ctx.q.m && st._m !== ctx.q.m) { st._m = st.member = ctx.q.m; st.tab = 'riwayat'; st.hal = 1; }   // dari Kelola Member: #/aktivitas?m=ID
      st.preset = st.preset || '6'; st.tab = st.tab || 'ringkas'; st.hal = st.hal || 1;
      return API.Q('adm.logm.list', payload(st), { segar: 20000 }).then(function (d) {
        if (ctx.basi()) return;
        var k = d.kpi, L = d.label || {}, total = k.memberAktif + d.belumTotal;
        ctx.el.innerHTML = ADM.kepala('Konten & Member', 'Aktivitas Member', 'Siapa yang masuk portal, kapan, lewat perangkat apa, dan apa yang dilakukan — unduh video, salin caption, lapor, hingga klaim reward. Jejak disimpan ' + d.retensi + ' hari.',
            '<button type="button" class="btn" data-a="segar">' + ik('segar') + 'Segarkan</button><button type="button" class="btn hitam" data-a="csv">' + ik('sheet') + 'Unduh CSV</button>') +
          /* filter */
          '<section class="kartu pad masuk jj-filter"><div class="tab-hitung jj-preset">' + PRESET.map(function (p) { return '<button type="button" data-a="preset" data-p="' + p[0] + '" class="' + (st.preset === p[0] ? 'aktif' : '') + '">' + p[1] + '</button>'; }).join('') + '</div>' +
            (st.preset === 'atur' ? '<div class="jj-tgl"><input class="inp" type="date" data-f="dari" value="' + e(d.dari) + '" max="' + e(F.hariIniWIB()) + '"><span class="redup">s.d.</span><input class="inp" type="date" data-f="sampai" value="' + e(d.sampai) + '" max="' + e(F.hariIniWIB()) + '"></div>' : '<span class="redup jj-ket">' + ik('kalender', 'kecil') + ' ' + e(F.tgl(d.dari)) + (d.dari !== d.sampai ? ' – ' + e(F.tgl(d.sampai)) : '') + '</span>') +
            '<div class="cari jj-cari">' + ik('cari') + '<input class="inp" data-f="q" placeholder="Cari nama / ID member…" value="' + e(st.q || '') + '"></div></section>' +
          /* KPI */
          '<div class="grid g4" style="margin-top:16px">' +
            ADM.kpi({ label: 'Member Aktif', nilai: F.angka(k.memberAktif), ikon: 'users', kelas: 'masuk-2', sub: 'dari ' + F.angka(total) + ' member aktif · ' + (total ? Math.round(k.memberAktif / total * 100) : 0) + '%' }) +
            ADM.kpi({ label: 'Kunjungan Portal', nilai: F.angka(k.kunjungan), ikon: 'masuk', kelas: 'masuk-2', sub: 'masuk & buka portal' }) +
            ADM.kpi({ label: 'Unduh · Salin', nilai: F.angka(k.unduh) + ' · ' + F.angka(k.salin), ikon: 'unduh', kelas: 'masuk-3', sub: 'unduh video · salin caption' }) +
            ADM.kpi({ label: 'Lapor · Klaim', nilai: F.angka(k.lapor) + ' · ' + F.angka(k.klaim), ikon: 'kamera', kelas: 'masuk-4', sub: 'laporan reels/tugas · klaim reward' }) + '</div>' +
          /* tab */
          '<section class="kartu masuk-3" style="margin-top:16px"><div class="bar-filter" style="border-bottom:1px solid var(--garis)"><div class="tab-hitung">' +
            [['ringkas', 'Ringkasan per Member', d.ringkas.length], ['riwayat', 'Riwayat Aktivitas', d.total], ['belum', 'Belum Aktif', d.belumTotal]].map(function (t) {
              return '<button type="button" data-a="tab" data-t="' + t[0] + '" class="' + (st.tab === t[0] ? 'aktif' : '') + '">' + t[1] + ' <span class="n">' + F.angka(t[2]) + '</span></button>';
            }).join('') + '</div>' +
            (st.tab === 'riwayat' ? '<div class="jj-alat">' + (st.member ? '<span class="chip emas">' + ik('user') + e(d.member || st.member) + '<button type="button" class="jj-x" data-a="lepasMember" aria-label="Hapus filter member">' + ik('x') + '</button></span>' : '') +
              ADM.sel('aksi', JENIS, st.aksi || '', 'data-f="aksi" aria-label="Jenis aktivitas"') + '</div>' : '') + '</div>' +
            isiTab(st, d, L) + '</section>';
        ctx.aksi({
          preset: function (t) { st.preset = t.dataset.p; if (st.preset === 'atur') { var r = rentang({ preset: '6' }); st.dari = st.dari || r.dari; st.sampai = st.sampai || r.sampai; } st.hal = 1; MR.Router.muatUlang(); },
          tab: function (t) { st.tab = t.dataset.t; st.hal = 1; MR.Router.tampilkan({ diam: true }); },
          riwayat: function (t) { st.member = t.dataset.id; st.tab = 'riwayat'; st.hal = 1; MR.Router.muatUlang(); },
          lepasMember: function () { st.member = ''; st._m = ''; st.hal = 1; if (location.hash.indexOf('?') > -1) history.replaceState(null, '', '#/aktivitas'); MR.Router.muatUlang(); },
          hal: function (t) { st.hal = Number(t.dataset.h) || 1; MR.Router.muatUlang(); },
          segar: function (t) { API.Q('adm.logm.list', payload(st), { paksa: true }).then(function () { R.sukses(t, 'Diperbarui'); MR.Router.tampilkan({ diam: true }); }).catch(function (er) { MR.UI.galat(er); }); },
          csv: function (t) {
            MR.UI.kerja(t, function () { return API.panggil('adm.logm.list', payload(st, { ekspor: true }), { baca: true }); }).then(function (x) {
              if (!x.rows.length) { MR.UI.toast('Tidak ada aktivitas pada filter ini.', 'warn'); return; }
              ADM.csv('Aktivitas_Member_' + x.dari + '_sd_' + x.sampai, ['Waktu', 'ID Member', 'Nama', 'Aktivitas', 'Objek', 'Detail', 'Perangkat'],
                x.rows.map(function (r) { return [r.w, r.m, r.n, (x.label || {})[r.a] || r.a, r.o, r.d, r.p]; }));
              MR.UI.toast(F.angka(x.rows.length) + ' baris aktivitas diunduh.', 'ok');
            }).catch(function () { });
          }
        });
        ctx.on('change', '[data-f=aksi]', function (t) { st.aksi = t.value; st.hal = 1; MR.Router.muatUlang(); });
        ctx.on('change', '[data-f=dari],[data-f=sampai]', function () {
          var a = qs('[data-f=dari]', ctx.el).value, b = qs('[data-f=sampai]', ctx.el).value;
          if (a && b) { st.dari = a; st.sampai = b; st.hal = 1; MR.Router.muatUlang(); }
        });
        ctx.on('input', '[data-f=q]', MR.U.debounce(function (t) {
          st.q = t.value.trim(); st.hal = 1;
          MR.Router.tampilkan({ diam: true });
          setTimeout(function () { var i = qs('[data-f=q]', MR.qs('#isi')); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 30);
        }, 450));
      });
    }
  });

  function isiTab(st, d, L) {
    if (st.tab === 'riwayat') {
      return ADM.tabel(['Waktu', 'Member', 'Aktivitas', 'Keterangan', 'Perangkat'], d.rows.map(function (r) {
        return '<tr>' + ADM.td('Waktu', waktu(r.w)) +
          ADM.td('Member', '<button type="button" class="jj-orang" data-a="riwayat" data-id="' + e(r.m) + '"><b>' + e(r.n || r.m) + '</b><small class="mono">' + e(r.m) + '</small></button>', 'utama-m') +
          ADM.td('Aktivitas', chipAksi(r.a, L)) +
          ADM.td('Keterangan', (r.o ? '<b class="jj-obj">' + e(r.o) + '</b>' : '') + (r.d ? '<small class="redup jj-det">' + e(r.d) + '</small>' : '') || '<span class="redup">-</span>') +
          ADM.td('Perangkat', r.p ? '<small>' + e(r.p) + '</small>' : '<span class="redup">-</span>') + '</tr>';
      }), 'Belum ada aktivitas pada filter ini') + ADM.paginasi(d.total, st.hal || 1, 50, 'aktivitas');
    }
    if (st.tab === 'belum') {
      return (d.belum.length ? '<p class="redup jj-catatan">' + ik('info', 'kecil') + ' Member berstatus Aktif yang <b>tidak membuka portal sama sekali</b> pada rentang ' + e(F.tgl(d.dari)) + (d.dari !== d.sampai ? ' – ' + e(F.tgl(d.sampai)) : '') + '.' + (d.belumTotal > d.belum.length ? ' Menampilkan ' + d.belum.length + ' dari ' + F.angka(d.belumTotal) + '.' : '') + '</p>' : '') +
        ADM.tabel(['Member', 'Kota', ''], d.belum.map(function (m) {
          return '<tr>' + ADM.td('Member', '<div class="sel-orang">' + ADM.avatar(ADM.inisial(m.nama), 'terang') + '<div><b>' + e(m.nama) + '</b><small class="mono">' + e(m.id) + '</small></div></div>', 'utama-m') +
            ADM.td('Kota', '<small>' + e(m.kota || '-') + '</small>') + ADM.td('', '<a class="btn kecil" href="#/member">' + ik('users') + 'Kelola Member</a>') + '</tr>';
        }), 'Semua member aktif sudah membuka portal pada rentang ini 🎉');
    }
    return ADM.tabel(['Member', 'Terakhir aktif', 'Kunjungan', 'Lihat / putar', 'Unduh', 'Salin', 'Lapor', 'Klaim', 'Total', ''], d.ringkas.map(function (x) {
      return '<tr>' + ADM.td('Member', '<div class="sel-orang">' + ADM.avatar(ADM.inisial(x.nama), 'emas') + '<div><b>' + e(x.nama) + '</b><small><span class="mono">' + e(x.id) + '</span>' + (x.perangkat ? ' · ' + e(x.perangkat) : '') + '</small></div></div>', 'utama-m') +
        ADM.td('Terakhir aktif', '<span class="jj-waktu"><b>' + e(F.relatif(x.terakhir.slice(0, 16))) + '</b><small>' + e(F.tglJam(x.terakhir)) + '</small></span>') +
        ADM.td('Kunjungan', angkaSel(x.kunjungan)) + ADM.td('Lihat / putar', angkaSel(x.putar)) + ADM.td('Unduh', angkaSel(x.unduh)) + ADM.td('Salin', angkaSel(x.salin)) +
        ADM.td('Lapor', angkaSel(x.lapor)) + ADM.td('Klaim', angkaSel(x.klaim)) + ADM.td('Total', '<span class="chip biasa">' + F.angka(x.total) + '</span>') +
        ADM.td('', '<button type="button" class="btn kecil" data-a="riwayat" data-id="' + e(x.id) + '" title="Lihat riwayat aktivitas">' + ik('riwayat') + 'Riwayat</button>') + '</tr>';
    }), 'Belum ada member yang beraktivitas pada rentang ini');
  }
})(window, document);
