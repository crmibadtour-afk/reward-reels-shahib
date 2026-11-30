/* =====================================================================
 * Kelola Member (v1.3.0) — satu menu, tiga tab:
 *   Member        → ADM.halMember  (admin-poin.js)
 *   Kontak & CRM  → ADM.halKontak  (admin-sistem.js)
 *   Import CSV    → ADM.halImport  (admin-sistem.js, khusus Superadmin)
 * Alamat lama #/crm dan #/import diarahkan ke tab yang sesuai.
 * Juga: ADM.hapusMember() — hapus permanen beserta riwayat (Superadmin).
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var R = W.RR, e = R.e, F = R.F, API = W.API, ADM = W.ADM, qs = MR.qs;
  var ik = function (n, k) { return '<svg class="ik' + (k ? ' ' + k : '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var TAB = [['member', 'Member', 'users'], ['kontak', 'Kontak & CRM', 'kontak'], ['import', 'Import CSV', 'upload', true]];

  function tabBar(aktif) {
    var sup = !!(ADM.me && ADM.me.super);
    return '<div class="tab-hitung tab-member" role="tablist" aria-label="Bagian Kelola Member">' + TAB.filter(function (t) { return !t[3] || sup; }).map(function (t) {
      return '<button type="button" role="tab" aria-selected="' + (t[0] === aktif) + '" data-a="tabMember" data-t="' + t[0] + '" class="' + (t[0] === aktif ? 'aktif' : '') + '">' + ik(t[2]) + t[1] + '</button>';
    }).join('') + '</div>';
  }

  MR.Router.daftar('member', {
    judul: 'Kelola Member', kerangka: 'tabel',
    render: function (ctx) {
      var sup = !!(ADM.me && ADM.me.super), tab = ctx.q.tab || 'member';   // menu sidebar selalu membuka daftar Member
      if (!TAB.some(function (t) { return t[0] === tab; }) || (tab === 'import' && !sup)) tab = 'member';
      ctx.st._tab = tab;
      /* setiap tab punya state sendiri (filter, halaman, pilihan) */
      var sub = Object.create(ctx);
      sub.st = ctx.st['t_' + tab] || (ctx.st['t_' + tab] = {});
      sub.tab = tabBar(tab);
      ctx.aksi({ tabMember: function (t) { if (t.dataset.t !== tab) location.hash = '#/member?tab=' + t.dataset.t; } });
      var hal = tab === 'kontak' ? ADM.halKontak : tab === 'import' ? ADM.halImport : ADM.halMember;
      return hal.render(sub);
    }
  });
  /* alamat lama (bookmark, tautan dashboard) */
  [['crm', 'kontak'], ['import', 'import']].forEach(function (x) {
    MR.Router.daftar(x[0], { judul: 'Kelola Member', render: function () { location.replace(location.pathname + location.search + '#/member?tab=' + x[1]); return Promise.resolve(); } });
  });

  /* ---------- hapus permanen (Superadmin) ---------- */
  var LABEL = [['Laporan', 'laporan reels'], ['Penyesuaian_Poin_Manual', 'penyesuaian poin'], ['Penukaran', 'klaim hadiah'], ['Laporan_Tugas', 'bukti tugas'], ['CRM_Kontak', 'kontak CRM'], ['CRM_Interaksi', 'catatan interaksi'], ['Log_Member', 'jejak aktivitas']];
  /** Mengembalikan Promise<boolean>: true bila benar-benar dihapus */
  ADM.hapusMember = function (ids, btn) {
    ids = (ids || []).filter(Boolean);
    if (!ids.length) { MR.UI.toast('Pilih minimal satu member.', 'warn'); return Promise.resolve(false); }
    return MR.UI.kerja(btn, function () { return API.panggil('adm.member.hapus.cek', { ids: ids }); }).then(function (c) {
      var j = c.jumlah, n = j.member;
      return new Promise(function (selesai) {
        var hasil = false;
        var m = MR.UI.modal({
          judul: 'Hapus ' + (n === 1 ? 'member' : n + ' member') + ' permanen?', sempit: true,
          isi: '<div class="hapus-ringkas"><div class="hapus-ikon">' + ik('hapus') + '</div><div><b>' + e(c.nama.slice(0, 5).join(', ')) + (c.nama.length > 5 ? ' dan ' + (c.nama.length - 5) + ' lainnya' : '') + '</b>' +
            '<small>Data ini <b>tidak bisa dikembalikan</b>.</small></div></div>' +
            '<p style="margin:12px 0 6px;font-size:13px">Ikut terhapus:</p><ul class="hapus-daftar">' + LABEL.map(function (l) { return '<li><span>' + l[1] + '</span><b>' + F.angka(j[l[0]] || 0) + '</b></li>'; }).join('') + '</ul>' +
            (j.stokKembali ? '<p class="redup" style="font-size:12px;margin-top:8px">' + ik('paket', 'kecil') + ' ' + j.stokKembali + ' klaim hadiah masih "Diproses" — stoknya dikembalikan ke katalog.</p>' : '') +
            (j.antreanBatal ? '<p class="redup" style="font-size:12px;margin-top:4px">' + ik('pesan', 'kecil') + ' ' + j.antreanBatal + ' pesan WA/email yang belum terkirim ke member ini dibatalkan.</p>' : '') +
            '<div class="saran-nonaktif">' + ik('info', 'kecil') + '<span>Hanya ingin member berhenti sementara tanpa kehilangan riwayat? Gunakan <b>Nonaktifkan</b>.</span></div>' +
            '<label class="fld" style="margin-top:12px"><span class="lbl">Ketik <b>HAPUS</b> untuk konfirmasi</span><input class="inp" id="kon-hapus" autocomplete="off" autocapitalize="characters" placeholder="HAPUS"></label>',
          kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn bahaya-isi" id="ok-hapus" disabled>' + ik('hapus') + 'Hapus Permanen</button>',
          saatTutup: function () { selesai(hasil); }
        });
        var inp = qs('#kon-hapus', m.el), ok = qs('#ok-hapus', m.el);
        inp.addEventListener('input', function () { ok.disabled = inp.value.trim().toUpperCase() !== 'HAPUS'; });
        setTimeout(function () { try { inp.focus(); } catch (x) { } }, 80);
        ok.onclick = function () {
          MR.UI.kerja(ok, function () { return API.T('adm.member.hapus', { ids: ids, konfirmasi: 'HAPUS' }, { buang: /^adm\.|^crm\.|^pub\.|^member\./ }); }).then(function (h) {
            hasil = true; MR.UI.toast(h._pesan || 'Member dihapus.', 'ok'); m.tutup();
          }).catch(function () { });
        };
      });
    }).catch(function () { return false; });
  };
})(window, document);
