/* =====================================================================
 * Tier & Periode Syiar (v1.3.0)
 *  - Periode aktif: nama, tanggal mulai/selesai, perlakuan saldo; Mulai Periode Baru (arsip + reset poin)
 *  - Tier Syiar: nama, poin minimal, warna, ikon, keterangan (maks 8) + pratinjau badge & sebaran member
 *  - Arsip periode: peringkat akhir tiap periode + ekspor CSV
 * Melihat: semua admin · Mengubah: Superadmin (server tetap memeriksa).
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var R = W.RR, e = R.e, F = R.F, API = W.API, ADM = W.ADM, qs = MR.qs, qsa = MR.qsa;
  var IKON = [['medali', 'Medali'], ['bintang', 'Bintang'], ['piala', 'Piala'], ['mahkota', 'Mahkota'], ['perisai', 'Perisai'], ['lencana', 'Lencana'], ['api', 'Api'], ['kilau', 'Kilau'], ['rocket', 'Roket'], ['hadiah', 'Hadiah']];
  var WARNA_SARAN = ['#B87333', '#8A94A6', '#D4AF37', '#AEB9C7', '#3B82F6', '#10B981', '#8B5CF6', '#E11D48'];
  var BUANG = { buang: /^adm\.|^pub\.|^member\./ };

  function tambahHari(t, n) { var d = new Date(t + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function salin(o) { return JSON.parse(JSON.stringify(o)); }
  function rentang(p) { return (p.mulai ? F.tgl(p.mulai) : 'sejak awal') + ' – ' + (p.selesai ? F.tgl(p.selesai) : 'tanpa batas'); }

  MR.Router.daftar('tier', {
    judul: 'Tier & Periode Syiar', kerangka: 'dashboard',
    render: function (ctx) {
      var st = ctx.st, sup = !!(ADM.me && ADM.me.super);
      return API.Q('adm.periode', {}, { segar: 15000 }).then(function (d) {
        if (ctx.basi()) return;
        if (!st.tier) st.tier = salin(d.tier);
        var p = d.aktif, status = d.sudahLewat ? ['bahaya', 'Sudah berakhir'] : d.belumMulai ? ['menunggu', 'Belum dimulai'] : ['ok', 'Sedang berjalan'];
        var maksSebaran = Math.max(1, d.statistik.member);
        ctx.el.innerHTML = ADM.kepala('Poin & Reward', 'Tier & Periode Syiar', 'Atur periode penghitungan poin (bisa direset per periode) dan tingkatan Tier Syiar member: nama, batas poin, warna, dan ikonnya.',
          sup ? '<button type="button" class="btn hitam" data-a="periodeBaru">' + ik('ulang') + 'Mulai Periode Baru</button>' : '') +
          (d.sudahLewat ? '<div class="bar-info bahaya masuk">' + ik('peringatan') + '<span><b>' + e(p.nama) + ' sudah berakhir (' + F.tgl(p.selesai) + ').</b> Poin dari laporan setelah tanggal itu belum masuk periode mana pun. ' + (sup ? 'Klik <b>Mulai Periode Baru</b>.' : 'Minta Superadmin memulai periode baru.') + '</span></div>' : '') +
          '<div class="grid g-2-1" style="align-items:start">' +
          /* ---- periode aktif ---- */
          '<section class="kartu pad masuk"><div class="h-baris"><h2 class="h-sek">' + ik('kalender') + ' Periode Aktif</h2><span class="chip ' + status[0] + '">● ' + status[1] + '</span></div>' +
          '<p class="redup" style="font-size:13px;margin:4px 0 12px">Total Poin Syiar, Tier, dan Leaderboard hanya menghitung poin dari laporan yang <b>dikirim</b> di antara tanggal ini. Mengubah tanggal <b>tidak menghapus</b> data — poin di luar periode hanya tidak ikut dihitung.</p>' +
          '<form class="form" id="form-periode" onsubmit="return false">' +
          ADM.fld('Nama periode', ADM.inp('nama', p.nama, 'maxlength="60"' + (sup ? '' : ' disabled')), 'nama', 'l6') +
          ADM.fld('Tanggal mulai', ADM.inp('mulai', p.mulai, 'type="date"' + (sup ? '' : ' disabled')), 'mulai', 'l3', 'Kosong = sejak awal') +
          ADM.fld('Tanggal selesai', ADM.inp('selesai', p.selesai, 'type="date"' + (sup ? '' : ' disabled')), 'selesai', 'l3', 'Kosong = tanpa batas') +
          '<div class="fld l6" data-k="saldo"><label>Saldo Poin Aktif (yang bisa ditukar hadiah)</label><div class="pilih-saldo">' +
          [['lanjut', 'Lanjut', 'Saldo dari periode sebelumnya tetap bisa ditukar.'], ['reset', 'Reset', 'Saldo ikut mulai dari 0 di periode ini.']].map(function (o) {
            return '<label class="opsi-kartu"><input type="radio" name="saldo" value="' + o[0] + '"' + (p.saldo === o[0] ? ' checked' : '') + (sup ? '' : ' disabled') + '><span><b>' + o[1] + '</b><small>' + o[2] + '</small></span></label>';
          }).join('') + '</div></div>' +
          (sup ? '<div class="fld l6" style="flex-direction:row;justify-content:flex-end"><button type="button" class="btn emas" data-a="simpanPeriode">' + ik('cek') + 'Simpan Periode</button></div>' : '') + '</form></section>' +
          /* ---- ringkasan ---- */
          '<section class="kartu pad masuk-2"><h2 class="h-sek">' + ik('grafik') + ' Ringkasan ' + e(p.nama) + '</h2><p class="redup" style="font-size:12.5px;margin-top:2px">' + e(rentang(p)) + '</p>' +
          '<div class="grid g3 ringkas-periode"><div><span class="label-kecil">Member aktif</span><b>' + F.angka(d.statistik.member) + '</b></div><div><span class="label-kecil">Sudah berpoin</span><b>' + F.angka(d.statistik.berpoin) + '</b></div><div><span class="label-kecil">Total poin</span><b class="teks-emas">' + F.angka(d.statistik.totalPoin) + '</b></div></div>' +
          '<h3 style="margin:14px 0 8px;font-size:13px">5 besar periode ini</h3>' + (d.top.length ? '<ol class="top-periode">' + d.top.map(function (r) { return '<li><span class="no">' + r.r + '</span><span class="tumbuh"><b>' + e(r.nama) + '</b><small>' + e(r.kota || '-') + '</small></span>' + R.tierBadge(r.tier, d.tier, { kecil: true }) + '<b class="poin">' + F.angka(r.poin) + '</b></li>'; }).join('') + '</ol>' : '<p class="redup" style="font-size:13px">Belum ada poin di periode ini.</p>') + '</section></div>' +
          /* ---- tier ---- */
          '<section class="kartu pad masuk-3" style="margin-top:16px"><div class="h-baris"><h2 class="h-sek">' + ik('medali') + ' Tier Syiar</h2>' + (sup ? '<button type="button" class="btn kecil" data-a="tambahTier"' + (st.tier.length >= 8 ? ' disabled' : '') + '>' + ik('plus') + 'Tambah Tier</button>' : '') + '</div>' +
          '<p class="redup" style="font-size:13px;margin:4px 0 12px">Tier ditentukan dari <b>Total Poin Syiar periode aktif</b>. Tier terendah selalu mulai dari 0 poin. Maksimal 8 tier; urutan otomatis menurut poin minimal.</p>' +
          '<form id="form-tier" onsubmit="return false"><div class="tier-ed">' + st.tier.map(function (t, i) { return barisTier(t, i, sup); }).join('') + '</div>' +
          (sup ? '<div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px"><button type="button" class="btn" data-a="batalTier">Batalkan perubahan</button><button type="button" class="btn emas" data-a="simpanTier">' + ik('cek') + 'Simpan Tier</button></div>' : '') + '</form>' +
          '<h3 style="margin:18px 0 8px;font-size:13px">Sebaran member aktif saat ini</h3><div class="sebaran-tier">' + d.tier.map(function (t) {
            var n = d.sebaran[t.nama] || 0; return '<div class="sb-baris"><span class="sb-nama">' + R.tierBadge(t.nama, d.tier) + '</span><span class="sb-bar"><i style="width:' + Math.round(n / maksSebaran * 100) + '%;background:' + e(t.warna) + '"></i></span><b>' + F.angka(n) + '</b></div>';
          }).join('') + '</div></section>' +
          /* ---- arsip ---- */
          '<section class="kartu masuk-4" style="margin-top:16px"><div class="pad" style="padding-bottom:0"><h2 class="h-sek">' + ik('arsip') + ' Arsip Periode</h2><p class="redup" style="font-size:13px;margin-top:2px">Peringkat akhir setiap periode yang sudah ditutup lewat "Mulai Periode Baru".</p></div>' +
          ADM.tabel(['Periode', 'Tanggal', 'Member berpoin', 'Total poin', 'Juara', 'Ditutup', ''], d.arsip.map(function (a) {
            return '<tr>' + ADM.td('Periode', '<b>' + e(a.nama) + '</b>') + ADM.td('Tanggal', e(rentang(a))) + ADM.td('Member', F.angka(a.jumlah)) + ADM.td('Total poin', F.angka(a.totalPoin)) + ADM.td('Juara', e(a.juara || '-')) +
              ADM.td('Ditutup', '<small>' + e(F.tglJam ? F.tglJam(a.ditutup) : a.ditutup) + '<br>' + e(a.oleh || '') + '</small>') + ADM.td('', '<button type="button" class="btn kecil" data-a="lihatArsip" data-id="' + e(a.id) + '">' + ik('mata') + 'Lihat</button>') + '</tr>';
          }), 'Belum ada periode yang diarsipkan') + '</section>';

        var fT = qs('#form-tier', ctx.el);
        /* edit tier: simpan ketikan ke state + pratinjau badge langsung */
        ctx.on('input', '#form-tier [data-i]', function (t) {
          var i = Number(t.dataset.i), k = t.dataset.f, row = st.tier[i]; if (!row) return;
          row[k] = k === 'min' ? (t.value === '' ? '' : Number(t.value)) : t.value;
          var pv = qs('[data-prev="' + i + '"]', fT); if (pv) pv.innerHTML = R.tierBadge(row.nama || 'Tier', [{ nama: row.nama || 'Tier', min: Number(row.min) || 0, warna: /^#[0-9a-f]{6}$/i.test(row.warna) ? row.warna : '#8A94A6', ikon: row.ikon }]);
        });
        ctx.on('change', '#form-tier select[data-i]', function (t) { var row = st.tier[Number(t.dataset.i)]; if (row) row[t.dataset.f] = t.value; MR.Router.tampilkan({ diam: true }); });
        ctx.aksi({
          simpanPeriode: function (t) {
            var f = qs('#form-periode', ctx.el), x = ADM.ambil(f); x.saldo = (qs('input[name=saldo]:checked', f) || {}).value || 'lanjut';
            MR.UI.kerja(t, function () { return API.T('adm.periode.simpan', { nama: x.nama, mulai: x.mulai, selesai: x.selesai, saldo: x.saldo }, BUANG); }, { form: f })
              .then(function (h) { MR.UI.toast(h._pesan, 'ok'); MR.Router.muatUlang(); }).catch(function () { });
          },
          periodeBaru: function () { modalPeriodeBaru(d); },
          tambahTier: function () {
            var akhir = st.tier[st.tier.length - 1] || { min: 0 };
            st.tier.push({ nama: '', min: (Number(akhir.min) || 0) + 50, warna: WARNA_SARAN[st.tier.length % WARNA_SARAN.length], ikon: 'bintang', ket: '' });
            MR.Router.tampilkan({ diam: true });
            setTimeout(function () { var n = qsa('#form-tier [data-f=nama]', ctx.el); if (n.length) n[n.length - 1].focus(); }, 60);
          },
          hapusTier: function (t) { st.tier.splice(Number(t.dataset.i), 1); MR.Router.tampilkan({ diam: true }); },
          warnaTier: function (t) { var row = st.tier[Number(t.dataset.i)]; if (row) { row.warna = t.dataset.w; MR.Router.tampilkan({ diam: true }); } },
          batalTier: function () { st.tier = salin(d.tier); MR.Router.tampilkan({ diam: true }); },
          simpanTier: function (t) {
            var kirim = st.tier.map(function (x) { return { id: x.id, nama: String(x.nama || '').trim(), min: x.min === '' ? 0 : Number(x.min), warna: x.warna, ikon: x.ikon, ket: x.ket || '' }; });
            MR.UI.kerja(t, function () { return API.T('adm.tier.simpan', { tier: kirim }, BUANG); }, { form: fT })
              .then(function (h) { st.tier = null; MR.UI.toast(h._pesan, 'ok'); R.branding(Object.assign({}, JSON.parse(localStorage.getItem('rr_brand') || '{}'), { TIER: h.tier })); MR.Router.muatUlang(); }).catch(function () { });
          },
          lihatArsip: function (t) { lihatArsip(t.dataset.id, t, d.tier); }
        });
      });
    }
  });

  function barisTier(t, i, sup) {
    var dis = sup ? '' : ' disabled', terendah = Number(t.min) === 0 && i === 0;
    var prev = R.tierBadge(t.nama || 'Tier', [{ nama: t.nama || 'Tier', min: Number(t.min) || 0, warna: t.warna || '#8A94A6', ikon: t.ikon }]);
    return '<div class="tier-baris">' +
      '<div class="tb-prev" data-prev="' + i + '">' + prev + '</div>' +
      ADM.fld('Nama tier', '<input class="inp" data-i="' + i + '" data-f="nama" value="' + e(t.nama) + '" maxlength="20" placeholder="Mis. Gold"' + dis + '>', 'nama_' + i, 'tb-nama') +
      ADM.fld('Poin minimal', '<input class="inp" type="number" min="0" step="1" data-i="' + i + '" data-f="min" value="' + e(t.min) + '"' + (terendah ? ' disabled title="Tier terendah selalu mulai dari 0"' : dis) + '>', 'min_' + i, 'tb-min') +
      ADM.fld('Warna', '<div class="tb-warna"><input type="color" data-i="' + i + '" data-f="warna" value="' + e(t.warna || '#8A94A6') + '"' + dis + ' aria-label="Warna tier">' +
        (sup ? WARNA_SARAN.map(function (w) { return '<button type="button" class="titik-warna" style="background:' + w + '" data-a="warnaTier" data-i="' + i + '" data-w="' + w + '" aria-label="Warna ' + w + '"></button>'; }).join('') : '') + '</div>', 'warna_' + i, 'tb-wrn') +
      ADM.fld('Ikon', '<select class="inp" data-i="' + i + '" data-f="ikon"' + dis + '>' + IKON.map(function (k) { return '<option value="' + k[0] + '"' + (t.ikon === k[0] ? ' selected' : '') + '>' + k[1] + '</option>'; }).join('') + '</select>', 'ikon_' + i, 'tb-ikon') +
      ADM.fld('Keterangan / keuntungan', '<input class="inp" data-i="' + i + '" data-f="ket" value="' + e(t.ket || '') + '" maxlength="160" placeholder="Opsional, tampil di Profil member"' + dis + '>', 'ket_' + i, 'tb-ket') +
      (sup ? '<button type="button" class="btn ikon kecil hantu bahaya-hantu tb-hapus" data-a="hapusTier" data-i="' + i + '" title="Hapus tier"' + (terendah ? ' disabled' : '') + '>' + ik('hapus') + '</button>' : '') + '</div>';
  }

  function modalPeriodeBaru(d) {
    var p = d.aktif, hari = d.hariIni, angka = (p.nama.match(/(\d+)\s*$/) || [])[1];
    var namaBaru = angka ? p.nama.replace(/(\d+)\s*$/, String(Number(angka) + 1)) : 'Periode ' + (d.arsip.length + 2);
    var mulaiBaru = p.selesai && p.selesai < hari ? tambahHari(p.selesai, 1) : hari;
    var m = MR.UI.modal({
      judul: 'Mulai Periode Baru', sub: 'Tutup ' + p.nama + ' & reset poin semua member',
      isi: '<div class="kartu pad" style="background:var(--isian);box-shadow:none;margin-bottom:12px"><b>' + e(p.nama) + '</b> · ' + e(rentang(p)) + '<div class="redup" style="font-size:12.5px;margin-top:4px">' + F.angka(d.statistik.berpoin) + ' member berpoin · ' + F.angka(d.statistik.totalPoin) + ' poin' + (d.top[0] ? ' · juara sementara: ' + e(d.top[0].nama) : '') + '</div></div>' +
        '<p style="font-size:13px;margin-bottom:6px">Yang akan terjadi:</p><ol class="redup" style="font-size:13px;line-height:1.7;padding-left:18px;margin:0 0 12px"><li>Peringkat ' + e(p.nama) + ' disimpan ke <b>Arsip Periode</b>.</li><li><b>Total Poin Syiar & Tier semua member mulai dari 0</b> sejak tanggal mulai periode baru.</li><li>Data laporan, poin, dan klaim lama <b>tidak dihapus</b>.</li></ol>' +
        '<form class="form" id="form-pb" onsubmit="return false">' + ADM.fld('Nama periode baru', ADM.inp('nama', namaBaru, 'maxlength="60"'), 'nama', 'l6') +
        ADM.fld('Mulai', ADM.inp('mulai', mulaiBaru, 'type="date" max="' + hari + '"'), 'mulai', 'l3', 'Paling lambat hari ini') + ADM.fld('Selesai', ADM.inp('selesai', '', 'type="date"'), 'selesai', 'l3', 'Kosong = tanpa batas') +
        '<div class="fld l6" data-k="saldo"><label>Saldo Poin Aktif</label><div class="pilih-saldo">' + [['lanjut', 'Lanjut', 'Saldo lama tetap bisa ditukar hadiah.'], ['reset', 'Reset', 'Saldo ikut kembali ke 0.']].map(function (o, i) {
          return '<label class="opsi-kartu"><input type="radio" name="saldo" value="' + o[0] + '"' + (i === 0 ? ' checked' : '') + '><span><b>' + o[1] + '</b><small>' + o[2] + '</small></span></label>'; }).join('') + '</div></div>' +
        ADM.fld('Ketik <b>MULAI</b> untuk konfirmasi', ADM.inp('konfirmasi', '', 'autocomplete="off" placeholder="MULAI"'), 'konfirmasi', 'l6') + '</form>',
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="ok-pb" disabled>' + ik('ulang') + 'Mulai Periode Baru</button>'
    });
    var f = qs('#form-pb', m.el), ok = qs('#ok-pb', m.el), kon = qs('[name=konfirmasi]', f);
    kon.addEventListener('input', function () { ok.disabled = kon.value.trim().toUpperCase() !== 'MULAI'; });
    ok.onclick = function () {
      var x = ADM.ambil(f); x.saldo = (qs('input[name=saldo]:checked', f) || {}).value || 'lanjut'; x.konfirmasi = String(x.konfirmasi || '').trim().toUpperCase();
      MR.UI.kerja(ok, function () { return API.T('adm.periode.baru', x, BUANG); }, { form: f }).then(function (h) {
        m.tutup(); MR.UI.toast(h._pesan, 'ok'); MR.Router.muatUlang();
      }).catch(function () { });
    };
  }

  function lihatArsip(id, btn, tiers) {
    MR.UI.kerja(btn, function () { return API.panggil('adm.periode.arsip', { id: id }); }).then(function (a) {
      var m = MR.UI.modal({
        judul: 'Arsip ' + a.nama, sub: rentang(a) + ' · ditutup ' + (a.ditutup || '') + (a.oleh ? ' oleh ' + a.oleh : ''), lebar: 720,
        isi: '<div class="grid g3 ringkas-periode" style="margin-bottom:12px"><div><span class="label-kecil">Member berpoin</span><b>' + F.angka(a.jumlah) + '</b></div><div><span class="label-kecil">Total poin</span><b class="teks-emas">' + F.angka(a.totalPoin) + '</b></div><div><span class="label-kecil">Juara</span><b style="font-size:15px">' + e(a.rows[0] ? a.rows[0].nama : '-') + '</b></div></div>' +
          ADM.tabel(['#', 'Member', 'Kota', 'Tier', 'Poin', 'Laporan'], a.rows.map(function (r) {
            return '<tr>' + ADM.td('#', '<b>' + r.rank + '</b>') + ADM.td('Member', '<b>' + e(r.nama) + '</b><small class="mono" style="display:block">' + e(r.no || r.id) + '</small>') + ADM.td('Kota', e(r.kota || '-')) + ADM.td('Tier', R.tierBadge(r.tier, tiers, { kecil: true })) + ADM.td('Poin', '<b>' + F.angka(r.poin) + '</b>') + ADM.td('Laporan', F.angka(r.lap)) + '</tr>';
          }), 'Tidak ada member berpoin di periode ini') + (a.jumlah > a.rows.length ? '<p class="redup" style="font-size:12px;margin-top:8px">Arsip menyimpan 200 peringkat teratas.</p>' : ''),
        kaki: '<button type="button" class="btn" data-tutup>Tutup</button><button type="button" class="btn emas" id="eks-arsip">' + ik('unduh') + 'Ekspor CSV</button>'
      });
      qs('#eks-arsip', m.el).onclick = function () { ADM.csv('Arsip_' + a.nama, ['Peringkat', 'ID', 'No_Member', 'Nama', 'Kota', 'Tier', 'Poin', 'Laporan'], a.rows.map(function (r) { return [r.rank, r.id, r.no, r.nama, r.kota, r.tier, r.poin, r.lap]; })); };
    }).catch(function () { });
  }
})(window, document);
