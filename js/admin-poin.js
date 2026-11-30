/* =====================================================================
 * ADMIN — Poin & Reward + Konten & Member
 * Penyesuaian Poin · Pengaturan Poin & Promo · Katalog Hadiah ·
 * Klaim Reward · Materi Video Reels · Kelola Member Syiar
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var R = W.RR, F = R.F, e = R.e, API = W.API, ADM = W.ADM, qs = MR.qs, qsa = MR.qsa;
  function pilSeg(root) { qsa('.seg', root).forEach(function (s) { var b = qs('button.aktif', s), p = qs('.pil', s); if (b && p) { p.style.width = b.offsetWidth + 'px'; p.style.transform = 'translateX(' + (b.offsetLeft - 4) + 'px)'; } }); }
  /* kategori: pilih dari daftar ATAU ketik baru (otomatis masuk daftar saat disimpan) */
  function isianKategori(name, nilai, daftar, idDl, kunci) {
    var sup = ADM.me && ADM.me.super;
    return '<div class="kat-isian"><input class="inp" name="' + name + '" list="' + idDl + '" value="' + e(nilai || '') + '" placeholder="Pilih atau ketik kategori baru…" autocomplete="off">' +
      '<datalist id="' + idDl + '">' + daftar.map(function (k) { return '<option value="' + e(k) + '">'; }).join('') + '</datalist>' +
      (sup && kunci ? '<button type="button" class="btn ikon kecil hantu" data-a="kelolaKat" data-kunci="' + kunci + '" title="Kelola daftar kategori" aria-label="Kelola daftar kategori">' + ik('atur') + '</button>' : '') + '</div>';
  }
  ADM.kelolaKategori = function (kunci, judul, daftar) {
    var isi = daftar.slice();
    return new Promise(function (ok) {
      var m = MR.UI.modal({ judul: 'Kelola Kategori', sub: e(judul), sempit: true, isi: '<p class="redup" style="font-size:12.5px">Daftar ini muncul sebagai pilihan. Admin tetap bisa mengetik kategori baru langsung di form — otomatis ditambahkan ke sini.</p>' +
        '<div class="kat-daftar" id="kat-daftar" style="margin-top:12px"></div><div style="display:flex;gap:8px;margin-top:12px"><input class="inp" id="kat-baru" placeholder="Nama kategori baru" maxlength="40"><button type="button" class="btn" id="kat-tambah">' + ik('plus') + 'Tambah</button></div>',
        kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="kat-simpan">' + ik('cek') + 'Simpan Daftar</button>' });
      var wadah = qs('#kat-daftar', m.el), inp = qs('#kat-baru', m.el);
      function gambar() {
        wadah.innerHTML = isi.length ? isi.map(function (k, i) { return '<span class="kat-chip">' + e(k) + '<span class="kat-urut"><button type="button" data-n="' + i + '" data-x="naik" aria-label="Naikkan">' + ik('atas', 'kecil') + '</button><button type="button" data-n="' + i + '" data-x="hapus" aria-label="Hapus ' + e(k) + '">' + ik('x', 'kecil') + '</button></span></span>'; }).join('') : '<p class="redup" style="font-size:12.5px">Belum ada kategori.</p>';
      }
      function tambah() { var v = inp.value.trim().replace(/\s+/g, ' ').slice(0, 40); if (!v) return; if (!isi.some(function (k) { return k.toLowerCase() === v.toLowerCase(); })) isi.push(v); inp.value = ''; gambar(); inp.focus(); }
      wadah.addEventListener('click', function (ev) { var b = ev.target.closest('[data-x]'); if (!b) return; var i = Number(b.dataset.n); if (b.dataset.x === 'hapus') isi.splice(i, 1); else if (i > 0) { var t = isi[i]; isi[i] = isi[i - 1]; isi[i - 1] = t; } gambar(); });
      qs('#kat-tambah', m.el).onclick = tambah; inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); tambah(); } });
      qs('#kat-simpan', m.el).onclick = function () {
        if (!isi.length) { MR.UI.toast('Minimal satu kategori.', 'warn'); return; }
        var p = {}; p[kunci] = isi;
        MR.UI.kerja(this, function () { return API.T('adm.kategori.simpan', p, { buang: /^adm\.(poin|reward|pengaturan)/ }); }).then(function (h) { m.tutup(true); MR.UI.toast(h._pesan || 'Tersimpan.', 'ok'); ok(h[kunci] || isi); }).catch(function () { });
      };
      gambar();
    });
  };
  function pratinjauGambar(input, img) { var t = function () { var v = input.value.trim(), m = v.match(/\/d\/([A-Za-z0-9_-]{20,})/) || v.match(/[?&]id=([A-Za-z0-9_-]{20,})/); img.src = m ? 'https://drive.google.com/thumbnail?id=' + m[1] + '&sz=w600' : v || 'assets/logo.svg'; }; input.addEventListener('input', MR.U.debounce(t, 300)); t(); }

  /* =================== PENYESUAIAN POIN MANUAL =================== */
  MR.Router.daftar('poin', {
    judul: 'Penyesuaian Poin', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.ids = st.ids || []; st.jenis = st.jenis || 'Penambahan'; st.jumlah = st.jumlah || 5;
      return Promise.all([API.Q('adm.poin.list', {}, { segar: 30000 }), API.Q('adm.member.list', {}, { segar: 60000 })]).then(function (res) {
        if (ctx.basi()) return;
        var d = res[0], member = res[1].rows.filter(function (m) { return m.status === 'Aktif'; }), byId = {}; member.forEach(function (m) { byId[m.id] = m; });
        var q = (st.cari || '').toLowerCase(), rows = d.rows.filter(function (r) { return !q || (r.nama + ' ' + r.ket + ' ' + r.kategori + ' ' + r.mid).toLowerCase().indexOf(q) > -1; });
        var hal = st.hal || 1, per = 15;
        ctx.el.innerHTML = ADM.kepala('Poin & Reward', 'Penyesuaian &amp; Input Poin Manual', 'Berikan bonus (juara kuis, kehadiran acara, reward khusus) atau koreksi poin. Semua mutasi tercatat di sheet <b>Penyesuaian_Poin_Manual</b> dan tampil di Buku Kas member.') +
          '<div class="grid g4 kpi-baris" style="margin-bottom:16px">' + ADM.kpi({ label: 'Penambahan bulan ini', nilai: '+' + F.angka(d.bulanTambah), ikon: 'naik', kelas: 'hijau masuk' }) + ADM.kpi({ label: 'Pengurangan bulan ini', nilai: '−' + F.angka(d.bulanKurang), ikon: 'minus', kelas: 'peringatan masuk-2' }) +
          ADM.kpi({ label: 'Total mutasi manual', nilai: F.angka(d.total), ikon: 'buku', kelas: 'masuk-3' }) + ADM.kpi({ label: 'Member aktif', nilai: F.angka(member.length), ikon: 'users', kelas: 'masuk-4' }) + '</div>' +
          '<div class="grid g-1-2" style="align-items:start"><section class="kartu pad masuk-2"><h2 style="font-size:17px;margin-bottom:14px">' + ik('plus') + ' Form Tambah / Kurang Poin</h2><form class="form" id="form-poin" onsubmit="return false">' +
          '<div class="fld" data-k="member"><label>Member (bisa lebih dari satu) *</label><input class="inp" id="cari-poin" list="dl-poin" placeholder="Ketik nama lalu pilih…" autocomplete="off"><datalist id="dl-poin">' + member.map(function (m) { return '<option value="' + e(m.id + ' · ' + m.nama) + '">'; }).join('') + '</datalist>' +
          '<div class="chip-var" id="dipilih-poin" style="margin-top:8px">' + st.ids.map(function (id) { var m = byId[id]; return m ? '<button type="button" data-a="lepas" data-id="' + e(id) + '" style="font-family:var(--f-isi)">' + e(m.nama) + ' ✕</button>' : ''; }).join('') + '</div><span class="galat"></span></div>' +
          '<div class="fld"><label>Jenis mutasi</label><div class="seg"><span class="pil"></span><button type="button" data-a="jenis" data-j="Penambahan" class="' + (st.jenis === 'Penambahan' ? 'aktif' : '') + '">' + ik('plus') + 'Penambahan</button><button type="button" data-a="jenis" data-j="Pengurangan" class="' + (st.jenis === 'Pengurangan' ? 'aktif' : '') + '">' + ik('minus') + 'Pengurangan</button></div></div>' +
          '<div class="fld l3" data-k="jumlah"><label>Jumlah poin *</label><div class="penghitung"><button type="button" data-a="kurangi" aria-label="Kurangi">' + ik('minus') + '</button><input name="jumlah" type="number" min="1" value="' + st.jumlah + '"><button type="button" data-a="tambahi" aria-label="Tambah">' + ik('plus') + '</button></div><span class="galat"></span></div>' +
          ADM.fld('Kategori', isianKategori('kategori', st.kat != null ? st.kat : (st.jenis === 'Pengurangan' ? (d.kategoriKurang || [])[0] || 'Koreksi Lainnya' : (d.kategoriTambah || [])[0] || 'Bonus Khusus'),
            st.jenis === 'Pengurangan' ? (d.kategoriKurang || d.kategori) : (d.kategoriTambah || d.kategori), 'dl-kat-poin', st.jenis === 'Pengurangan' ? 'KATEGORI_KURANG' : 'KATEGORI_TAMBAH'), 'kategori', 'l3', 'Boleh ketik kategori baru.') +
          ADM.fld('Keterangan * (tampil di Buku Kas member)', ADM.inp('keterangan', '', 'placeholder="Contoh: Juara Kuis Syiar Mingguan"'), 'keterangan') +
          '<div class="fld"><label class="baris-pengaturan" style="padding:0"><span><b>Kirim notifikasi WhatsApp</b><small>Member menerima pesan berisi jumlah poin & saldo terbaru.</small></span>' + ADM.saklar('kirimWA', true) + '</label></div>' +
          '<div class="fld"><button type="button" class="btn emas tinggi" data-a="simpan">' + ik('cek-bulat') + 'Simpan Penyesuaian</button></div></form></section>' +
          '<section class="kartu masuk-3"><div class="bar-filter" style="border-bottom:1px solid var(--garis)"><h2 style="font-size:17px;flex:1">' + ik('riwayat') + ' Riwayat Penyesuaian</h2><div class="cari" style="flex:0 1 280px">' + ik('cari') + '<input class="inp" data-f="cari" placeholder="Cari member / keterangan…" value="' + e(st.cari || '') + '"></div></div>' +
          ADM.tabel(['Tanggal', 'Member', 'Jenis', 'Poin', 'Kategori &amp; Keterangan', 'Oleh'], rows.slice((hal - 1) * per, hal * per).map(function (r) {
            var neg = r.jenis === 'Pengurangan';
            return '<tr class="klik" data-a="ledger" data-id="' + e(r.mid) + '">' + ADM.td('Tanggal', '<small>' + e(F.tglJam(r.tgl)) + '</small>') + ADM.td('Member', '<b>' + e(r.nama) + '</b><br><small class="redup">' + e(r.mid) + ' · ' + e(r.kota) + '</small>', 'utama-m') +
              ADM.td('Jenis', '<span class="chip ' + (neg ? 'ditolak' : 'ok') + '">' + e(r.jenis) + '</span>') + ADM.td('Poin', '<b style="color:' + (neg ? 'var(--bahaya)' : 'var(--ok)') + '">' + (neg ? '−' : '+') + r.poin + '</b>') +
              ADM.td('Keterangan', '<span class="chip emas">' + e(r.kategori) + '</span> ' + e(r.ket)) + ADM.td('Oleh', '<small>' + e(r.oleh) + '</small>') + '</tr>';
          }), 'Belum ada penyesuaian manual') + ADM.paginasi(rows.length, hal, per, 'mutasi') + '</section></div>';
        var f = qs('#form-poin', ctx.el), cari = qs('#cari-poin', ctx.el);
        cari.addEventListener('change', function () { var id = cari.value.split(' · ')[0].trim(); if (byId[id] && st.ids.indexOf(id) === -1) { st.ids.push(id); simpanForm(); MR.Router.tampilkan({ diam: true }); } else cari.value = ''; });
        function simpanForm() { st.jumlah = Number(qs('[name=jumlah]', f).value) || 1; st.ket = qs('[name=keterangan]', f).value; st.katJenis = st.jenis; st.kat = qs('[name=kategori]', f).value; }
        if (st.ket) qs('[name=keterangan]', f).value = st.ket;
        ctx.aksi({
          lepas: function (t) { simpanForm(); st.ids = st.ids.filter(function (x) { return x !== t.dataset.id; }); MR.Router.tampilkan({ diam: true }); },
          jenis: function (t) { simpanForm(); if (st.jenis !== t.dataset.j) st.kat = null; st.jenis = t.dataset.j; MR.Router.tampilkan({ diam: true }); },
          kelolaKat: function (t) {
            simpanForm(); var k = t.dataset.kunci;
            ADM.kelolaKategori(k, k === 'KATEGORI_KURANG' ? 'Kategori pengurangan poin' : 'Kategori penambahan poin', k === 'KATEGORI_KURANG' ? (d.kategoriKurang || []) : (d.kategoriTambah || [])).then(function () { MR.Router.muatUlang(); });
          },
          kurangi: function () { var i = qs('[name=jumlah]', f); i.value = Math.max(1, Number(i.value) - 1); },
          tambahi: function () { var i = qs('[name=jumlah]', f); i.value = Number(i.value) + 1; },
          hal: function (t) { st.hal = Number(t.dataset.h); MR.Router.tampilkan({ diam: true }); },
          ledger: function (t) { ADM.ledger(t.dataset.id); },
          simpan: function (t) {
            var x = ADM.ambil(f);
            if (!st.ids.length) { MR.UI.tandaiGalat(f, { member: 'Pilih minimal satu member' }); return; }
            ADM.simpan(t, 'adm.poin.simpan', { ids: st.ids, jenis: st.jenis, jumlah: Number(x.jumlah), kategori: x.kategori, keterangan: x.keterangan, kirimWA: x.kirimWA }, { form: f, buang: /^adm\.|^member\./ })
              .then(function () { st.ids = []; st.ket = ''; st.kat = null; R.konfeti(null, 220, 22); }).catch(function () { });
          }
        });
        ctx.on('input', '[data-f=cari]', MR.U.debounce(function (t) { st.cari = t.value; st.hal = 1; MR.Router.tampilkan({ diam: true }); setTimeout(function () { var i = qs('[data-f=cari]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 30); }, 350));
        ctx.nanti(function () { pilSeg(ctx.el); });
      });
    }
  });

  /* =================== PENGATURAN POIN DINAMIS & PROMO =================== */
  MR.Router.daftar('promo', {
    judul: 'Pengaturan Poin & Promo', kerangka: 'tabel',
    render: function (ctx) {
      return API.Q('adm.pengaturan.get', {}, { segar: 30000 }).then(function (d) {
        if (ctx.basi()) return;
        var s = d.nilai, sup = ADM.me && ADM.me.super, st = ctx.st, q = (st.cari || '').toLowerCase();
        var mat = d.materi.filter(function (m) { return !q || (m.judul + ' #' + m.no).toLowerCase().indexOf(q) > -1; });
        ctx.el.innerHTML = ADM.kepala('', 'Pengaturan Poin Dinamis &amp; Promo Event <span class="chip emas" style="vertical-align:middle">' + ik('slider') + 'Prioritas Bertingkat</span>', 'Atur nilai poin standar harian, jadwalkan event promo berbatas waktu, atau tentukan poin khusus per materi video.',
          sup ? '<button type="button" class="btn emas tinggi" data-a="simpan">' + ik('cek-bulat') + 'Simpan Semua Perubahan</button>' : '<span class="chip">Hanya Superadmin yang dapat mengubah</span>') +
          '<div class="grid g-2-1" style="align-items:start"><div class="tumpuk" style="gap:16px"><form id="form-promo" onsubmit="return false" class="tumpuk" style="gap:16px">' +
          '<section class="kartu pad masuk"><div style="display:flex;gap:14px"><span class="no-bulat">1</span><div class="tumbuh"><h2 style="font-size:18px">Poin Standar Global</h2><p class="redup" style="font-size:13px;margin-top:2px">Nilai poin dasar per laporan yang disetujui jika tidak ada promo atau override video.</p>' +
          '<div style="display:flex;gap:14px;align-items:center;margin-top:14px;flex-wrap:wrap"><div class="penghitung"><button type="button" data-a="min" data-t="POIN_DEFAULT">' + ik('minus') + '</button><input name="POIN_DEFAULT" type="number" min="1" value="' + e(s.POIN_DEFAULT || 1) + '"><button type="button" data-a="plus" data-t="POIN_DEFAULT">' + ik('plus') + '</button></div><small class="redup">' + ik('info', 'kecil') + ' Poin / laporan · berlaku otomatis untuk seluruh materi reguler.</small></div></div></div></section>' +
          '<section class="kartu pad masuk-2"><div style="display:flex;gap:14px"><span class="no-bulat">2</span><div class="tumbuh"><div style="display:flex;justify-content:space-between;gap:10px;align-items:center"><h2 style="font-size:18px">Event Promo Poin Berbatas Waktu ' + (d.event.berlangsung ? '<span class="chip ok">● Aktif</span>' : d.event.aktif ? '<span class="chip menunggu">Terjadwal</span>' : '') + '</h2>' + ADM.saklar('EVENT_AKTIF', /^YA$/i.test(s.EVENT_AKTIF)) + '</div>' +
          '<div class="form" style="margin-top:14px">' + ADM.fld('Nilai poin promo', '<div style="position:relative">' + ADM.inp('EVENT_NILAI', s.EVENT_NILAI || 3, 'type="number" min="1"') + '<span class="redup" style="position:absolute;right:14px;top:13px;font-size:12px">Poin / Laporan</span></div>', 'EVENT_NILAI', 'l2') +
          ADM.fld('Mulai', ADM.inp('EVENT_MULAI', s.EVENT_MULAI, 'type="date"'), 'EVENT_MULAI', 'l2') + ADM.fld('Selesai', ADM.inp('EVENT_SELESAI', s.EVENT_SELESAI, 'type="date"'), 'EVENT_SELESAI', 'l2') +
          '<div class="fld" data-k="EVENT_BANNER"><div style="display:flex;justify-content:space-between"><label>Teks banner portal member</label><small class="redup" id="hitung-banner">0 / 80 karakter</small></div>' + ADM.inp('EVENT_BANNER', s.EVENT_BANNER, 'maxlength="80"') + '<span class="galat"></span></div>' +
          '<div class="fld"><span class="label-kecil">Pratinjau banner di portal member</span><div class="pratinjau-banner"><span class="ikon">' + ik('petir') + '</span><span class="tumbuh" id="prev-banner"></span><span class="chip hitam" id="prev-nilai"></span></div></div></div></div></div></section>' +
          '<section class="kartu masuk-3"><div style="display:flex;gap:14px;padding:20px 20px 10px"><span class="no-bulat">3</span><div class="tumbuh"><h2 style="font-size:18px">Poin Override per Materi Video</h2><p class="redup" style="font-size:13px;margin-top:2px">Tetapkan nilai poin khusus (mengabaikan poin global &amp; promo). Kosongkan untuk mengikuti aturan umum.</p></div></div>' +
          '<div class="bar-filter"><div class="cari">' + ik('cari') + '<input class="inp" data-f="cari" placeholder="Cari judul materi video…" value="' + e(st.cari || '') + '"></div></div>' +
          ADM.tabel(['Materi Video', 'Tgl Tayang', 'Poin Override', 'Sumber', 'Efektif'], mat.map(function (m) {
            return '<tr>' + ADM.td('Materi', '<b>Reels #' + e(m.no) + ':</b> ' + e(m.judul), 'utama-m') + ADM.td('Tgl', e(F.tgl(m.tanggal))) +
              ADM.td('Override', '<input class="inp-sel" type="number" min="0" placeholder="(Kosong)" data-ov="' + e(m.id) + '" value="' + e(m.poinOverride === '' ? '' : m.poinOverride) + '" style="width:110px">') +
              ADM.td('Sumber', m.sumberPoin === 'override' ? '<span class="chip diproses">Override</span>' : m.sumberPoin === 'promo' ? '<span class="chip emas">Promo</span>' : '<span class="chip">Global</span>') + ADM.td('Efektif', '<b>+' + m.poin + ' Poin</b>') + '</tr>';
          })) + '</section></form></div>' +
          '<section class="kartu pad masuk-2" style="position:sticky;top:82px"><h2 style="font-size:18px">' + ik('info') + ' Urutan Prioritas Poin</h2><div class="prioritas" style="margin-top:16px">' +
          '<div class="p"><i>1</i><div><b>Override per Video</b><p>Jika diisi pada materi video, nilai ini selalu menang.</p></div></div>' +
          '<div class="p"><i>2</i><div><b>Event Promo Aktif</b><p>Dipakai jika override kosong dan tanggal tayang materi masuk periode promo.</p></div></div>' +
          '<div class="p"><i>3</i><div><b>Poin Standar Global</b><p>Nilai bawaan jika tidak ada override maupun promo.</p></div></div></div>' +
          '<div class="kunci-info">' + ik('gembok') + '<span>Poin dikunci saat laporan disetujui. Perubahan pengaturan di halaman ini <b>tidak mengubah</b> riwayat poin laporan yang sudah diverifikasi.</span></div></section></div>';
        var f = qs('#form-promo', ctx.el), ban = qs('[name=EVENT_BANNER]', f), nil = qs('[name=EVENT_NILAI]', f);
        function prev() { qs('#prev-banner', ctx.el).textContent = ban.value || 'Promo Poin aktif!'; qs('#hitung-banner', ctx.el).textContent = ban.value.length + ' / 80 karakter'; qs('#prev-nilai', ctx.el).textContent = '+' + (nil.value || 0) + ' Poin / Laporan'; }
        ban.addEventListener('input', prev); nil.addEventListener('input', prev); prev();
        if (!sup) qsa('input, select', f).forEach(function (i) { i.disabled = true; });
        ctx.aksi({
          min: function (t) { var i = qs('[name=' + t.dataset.t + ']', f); i.value = Math.max(1, Number(i.value) - 1); },
          plus: function (t) { var i = qs('[name=' + t.dataset.t + ']', f); i.value = Number(i.value) + 1; },
          simpan: function (t) {
            var x = ADM.ambil(f), nilai = { POIN_DEFAULT: x.POIN_DEFAULT, EVENT_AKTIF: x.EVENT_AKTIF ? 'YA' : 'TIDAK', EVENT_NILAI: x.EVENT_NILAI, EVENT_MULAI: x.EVENT_MULAI, EVENT_SELESAI: x.EVENT_SELESAI, EVENT_BANNER: x.EVENT_BANNER };
            var ov = [], awal = {}; d.materi.forEach(function (m) { awal[m.id] = m.poinOverride === '' ? '' : String(m.poinOverride); });
            qsa('[data-ov]', f).forEach(function (i) { if (i.value !== awal[i.dataset.ov]) ov.push({ id: i.dataset.ov, poin: i.value }); });
            MR.UI.kerja(t, function () {
              return API.T('adm.pengaturan.simpan', { nilai: nilai }).then(function () { return ov.length ? API.T('adm.materi.simpan', { overrides: ov }) : null; });
            }, { form: f }).then(function () {
              API.Cache.buang(/^adm\.|^member\.|^pub\./); MR.UI.toast('Pengaturan poin & promo tersimpan dan langsung berlaku.' + (ov.length ? ' ' + ov.length + ' override diperbarui.' : ''), 'ok'); MR.Router.muatUlang();
            }).catch(function () { });
          }
        });
        ctx.on('input', '[data-f=cari]', MR.U.debounce(function (t) { st.cari = t.value; MR.Router.tampilkan({ diam: true }); setTimeout(function () { var i = qs('[data-f=cari]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 30); }, 350));
      });
    }
  });

  /* =================== KATALOG HADIAH =================== */
  function formHadiah(r, kategori) {
    r = r || {};
    var m = MR.UI.modal({ judul: r.id ? 'Edit Hadiah' : 'Tambah Reward Baru', lebar: true, isi: '<div class="grid g-2-1"><form class="form" id="form-hadiah" onsubmit="return false">' +
      ADM.fld('Nama hadiah *', ADM.inp('nama', r.nama), 'nama', 'l4') + ADM.fld('Poin dibutuhkan *', ADM.inp('poin', r.poin || 30, 'type="number" min="1"'), 'poin', 'l2') +
      ADM.fld('Kategori', isianKategori('kategori', r.kategori || '', kategori, 'dl-kat', 'KATEGORI_REWARD'), 'kategori', 'l3') +
      ADM.fld('Label kecil (opsional)', ADM.inp('label', r.label, 'placeholder="Voucher Resmi / Official Merch"'), 'label', 'l3') +
      ADM.fld('Stok', ADM.inp('stok', r.stok === undefined || r.stok < 0 ? '' : r.stok, 'type="number" min="0" placeholder="Kosong = tak terbatas"'), 'stok', 'l2') + ADM.fld('Urutan tampil', ADM.inp('urutan', r.urutan || '', 'type="number"'), 'urutan', 'l2') +
      ADM.fld('Status', ADM.sel('status', [['Aktif', 'Aktif'], ['Nonaktif', 'Nonaktif']], r.status || 'Aktif'), 'status', 'l2') +
      ADM.isianGambar('gambar', 'Foto hadiah', r.gambarAsli || '', { jenis: 'reward' }) +
      ADM.fld('Deskripsi', ADM.area('deskripsi', r.deskripsi, 'rows="3"'), 'deskripsi') + '</form>' +
      '<div><span class="label-kecil">Pratinjau di portal member</span><article class="hadiah prev-hadiah-m" style="margin-top:8px"><div class="foto"><img id="prev-hadiah" alt=""><span class="kat"><small id="prev-kat">' + e(r.kategori || 'Kategori') + '</small><b id="prev-nama">' + e(r.nama || 'Nama hadiah') + '</b></span>' +
      '<span class="pil-poin"><span class="koin">' + ik('koin') + '</span><span id="prev-poin">' + (r.poin || 30) + '</span> Poin</span></div><div class="badan-p"><p id="prev-desk">' + e(r.deskripsi || 'Deskripsi singkat hadiah…') + '</p></div></article></div></div>',
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="ok-hadiah">' + ik('cek') + 'Simpan Hadiah</button>' });
    var prevImg = qs('#prev-hadiah', m.el), segarPrev = function () {
      var x = ADM.ambil(qs('#form-hadiah', m.el)), u = R.urlGambar(x.gambar, 800);
      if (prevImg.getAttribute('src') !== (u || 'assets/logo.svg')) { delete prevImg.dataset.cad; prevImg.src = u || 'assets/logo.svg'; }
      qs('#prev-nama', m.el).textContent = x.nama || 'Nama hadiah'; qs('#prev-kat', m.el).textContent = x.kategori || 'Kategori';
      qs('#prev-poin', m.el).textContent = x.poin || 0; qs('#prev-desk', m.el).textContent = x.deskripsi || 'Deskripsi singkat hadiah…';
    };
    ADM.pasangGambar(m.el, function (n, u, h) { if (h && h.dataUrl) prevImg.src = h.dataUrl; else segarPrev(); });
    m.el.addEventListener('input', segarPrev); segarPrev();
    m.el.addEventListener('click', function (ev) { var b = ev.target.closest('[data-a=kelolaKat]'); if (!b) return; ADM.kelolaKategori('KATEGORI_REWARD', 'Kategori hadiah', kategori).then(function (baru) { kategori = baru; qs('#dl-kat', m.el).innerHTML = baru.map(function (k) { return '<option value="' + e(k) + '">'; }).join(''); }); });
    qs('#ok-hadiah', m.el).onclick = function () {
      var f = qs('#form-hadiah', m.el), x = ADM.ambil(f); x.id = r.id; x.poin = Number(x.poin);
      ADM.simpan(this, 'adm.reward.simpan', x, { form: f, modal: m, buang: /^adm\.reward|^member\.reward/ }).catch(function () { });
    };
  }
  MR.Router.daftar('katalog', {
    judul: 'Katalog Hadiah', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st;
      return API.Q('adm.reward.list', {}, { segar: 30000 }).then(function (d) {
        if (ctx.basi()) return;
        var q = (st.cari || '').toLowerCase(), rows = d.rows.filter(function (r) {
          return (!q || (r.nama + ' ' + r.deskripsi + ' ' + r.kategori).toLowerCase().indexOf(q) > -1) && (!st.kat || r.kategori === st.kat) && (!st.status || r.status === st.status);
        });
        var stokLabel = function (r) { return r.stok < 0 ? ['Stok Unlimited', 'ok'] : r.stok === 0 ? ['Stok Habis', 'ditolak'] : r.stok <= 3 ? ['Sisa ' + r.stok + ' Pcs', 'menunggu'] : [r.stok + ' Pcs Tersedia', 'ok']; };
        ctx.el.innerHTML = ADM.kepala('Manajemen Reward & Hadiah', 'Manajemen Katalog Hadiah', 'Kelola item reward, ambang batas poin penukaran, ketersediaan stok, dan pantau frekuensi klaim member.',
          '<button type="button" class="btn" data-a="ekspor">' + ik('unduh') + 'Ekspor Katalog</button><button type="button" class="btn hitam" data-a="tambah">' + ik('plus') + 'Tambah Reward Baru</button>') +
          '<div class="grid g4 kpi-baris" style="margin-bottom:16px">' + ADM.kpi({ label: 'Total item reward', nilai: d.kpi.total + '<small> item</small>', ikon: 'kotak', kelas: 'masuk', sub: '● ' + d.kpi.aktif + ' Aktif · ' + (d.kpi.total - d.kpi.aktif) + ' Nonaktif/Habis' }) +
          ADM.kpi({ label: 'Reward terpopuler', nilai: '<span style="font-size:18px">' + e(d.kpi.populer ? d.kpi.populer.nama : '-') + '</span>', ikon: 'piala', kelas: 'masuk-2', sub: d.kpi.populer ? '<span class="chip emas">' + d.kpi.populer.klaim + '× ditukar</span>' : '' }) +
          ADM.kpi({ label: 'Akumulasi poin ditukar', nilai: F.angka(d.kpi.poinTotal) + '<small> Poin</small>', ikon: 'koin', kelas: 'biru masuk-3', sub: '+' + F.angka(d.kpi.poinBulan) + ' poin bulan ini' }) +
          ADM.kpi({ label: 'Perlu perhatian / restock', nilai: '<span style="color:var(--bahaya)">' + d.kpi.restock.length + '</span><small> item</small>', ikon: 'lonceng', kelas: 'peringatan masuk-4', sub: e(d.kpi.restock.join(', ') || 'Stok aman') }) + '</div>' +
          '<section class="kartu bar-filter" style="margin-bottom:16px"><div class="cari">' + ik('cari') + '<input class="inp" data-f="cari" placeholder="Cari nama reward, tier poin, atau deskripsi…" value="' + e(st.cari || '') + '"></div>' +
          ADM.sel('kat', [['', 'Semua kategori']].concat(d.kategori.map(function (k) { return [k, k]; })), st.kat || '', 'data-f="kat"') + ADM.sel('status', [['', 'Semua status'], ['Aktif', 'Aktif'], ['Nonaktif', 'Nonaktif']], st.status || '', 'data-f="status"') + '</section>' +
          (rows.length ? '<div class="grid-katalog">' + rows.map(function (r, i) {
            var s = stokLabel(r);
            return '<article class="kartu katalog-a' + (r.status !== 'Aktif' ? ' nonaktif' : '') + (i < 4 ? ' masuk-' + Math.min(4, i + 1) : '') + '"><div class="foto"><img src="' + e(r.gambar) + '" alt="" loading="lazy">' + ADM.pil(r.poin, 'kecil') + '<span class="chip ' + s[1] + '">' + e(s[0]) + '</span></div>' +
              '<div class="badan"><div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><h3>' + e(r.nama) + '</h3>' + ADM.saklar('aktif_' + r.id, r.status === 'Aktif', 'data-a="toggle" data-id="' + e(r.id) + '" aria-label="Aktif"') + '</div>' +
              '<p>' + e(r.deskripsi) + '</p><div class="stat-k"><span>' + ik('paket', 'kecil') + ' Total klaim: <b>' + r.klaim + '×</b></span><span style="color:var(--merek-tua);font-weight:700">' + e(r.kategori || '') + '</span></div>' +
              '<div class="aksi-k"><button type="button" class="btn kecil" data-a="edit" data-id="' + e(r.id) + '">' + ik('edit') + 'Edit</button>' + (r.stok >= 0 ? '<button type="button" class="btn kecil" data-a="restock" data-id="' + e(r.id) + '">' + ik('plus') + 'Restock</button>' : '') + '</div></div></article>';
          }).join('') + '</div>' : '<section class="kartu pad">' + MR.UI.kosong('Tidak ada hadiah', 'Tambah reward pertama untuk member.') + '</section>');
        var byId = {}; d.rows.forEach(function (r) { byId[r.id] = r; });
        ctx.aksi({
          tambah: function () { formHadiah(null, d.kategori); },
          edit: function (t) { formHadiah(byId[t.dataset.id], d.kategori); },
          restock: function (t) {
            var r = byId[t.dataset.id];
            var m = MR.UI.modal({ judul: 'Restock ' + r.nama, sempit: true, isi: '<p class="redup">Stok sekarang: <b>' + r.stok + '</b> pcs</p><form class="form" onsubmit="return false" style="margin-top:12px">' + ADM.fld('Tambah stok', ADM.inp('tambah', 5, 'type="number" min="1"'), 'tambah') + '<label class="fld" style="flex-direction:row;align-items:center;gap:10px"><input type="checkbox" class="cekbox" name="aktifkan" checked> Aktifkan kembali bila nonaktif</label></form>',
              kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="ok-r">' + ik('plus') + 'Tambah Stok</button>' });
            qs('#ok-r', m.el).onclick = function () { var x = ADM.ambil(m.el); ADM.simpan(this, 'adm.reward.simpan', { id: r.id, tambahStok: Number(x.tambah), aktifkan: x.aktifkan }, { modal: m, buang: /^adm\.reward|^member\.reward/ }).catch(function () { }); };
          },
          ekspor: function () { ADM.csv('Katalog_Hadiah', ['ID', 'Nama', 'Kategori', 'Poin', 'Stok', 'Status', 'Total Klaim'], d.rows.map(function (r) { return [r.id, r.nama, r.kategori, r.poin, r.stok < 0 ? 'Unlimited' : r.stok, r.status, r.klaim]; })); }
        });
        ctx.on('change', '[data-a=toggle]', function (t) { API.T('adm.reward.simpan', { id: t.dataset.id, status: t.checked ? 'Aktif' : 'Nonaktif' }, { buang: /^adm\.reward|^member\.reward/ }).then(function (h) { MR.UI.toast(h._pesan, 'ok'); MR.Router.muatUlang(); }).catch(function (er) { MR.UI.galat(er); t.checked = !t.checked; }); });
        ctx.on('change', 'select[data-f]', function (t) { st[t.dataset.f] = t.value; MR.Router.tampilkan({ diam: true }); });
        ctx.on('input', '[data-f=cari]', MR.U.debounce(function (t) { st.cari = t.value; MR.Router.tampilkan({ diam: true }); setTimeout(function () { var i = qs('[data-f=cari]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 30); }, 350));
      });
    }
  });

  /* =================== KLAIM REWARD =================== */
  MR.Router.daftar('klaim', {
    judul: 'Klaim Reward', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.tab = st.tab || 'Diproses';
      return API.Q('adm.klaim.list', {}, { segar: 20000 }).then(function (d) {
        if (ctx.basi()) return;
        var q = (st.cari || '').toLowerCase(), hadiahSet = {}; d.rows.forEach(function (r) { hadiahSet[r.reward] = 1; });
        var rows = d.rows.filter(function (r) { return (st.tab === 'Semua' || r.status === st.tab) && (!st.hadiah || r.reward === st.hadiah) && (!q || (r.kode + ' ' + r.nama + ' ' + r.reward).toLowerCase().indexOf(q) > -1); });
        if (st.urut === 'lama') rows.reverse();
        var hal = st.hal || 1, per = 12;
        ctx.el.innerHTML = ADM.kepala('Manajemen Penukaran', 'Antrean Penukaran &amp; Klaim Reward', 'Verifikasi permintaan penukaran poin member, konfirmasi pengiriman hadiah via WhatsApp, dan kelola status klaim.', '<button type="button" class="btn" data-a="ekspor">' + ik('unduh') + 'Ekspor Riwayat Klaim</button>') +
          '<div class="grid g3 kpi-baris" style="margin-bottom:16px">' + ADM.kpi({ label: 'Klaim diproses', nilai: '<span style="color:var(--st-proses)">' + d.kpi.diproses + '</span>', ikon: 'kotak', kelas: 'biru masuk', sub: 'Menunggu pengiriman / konfirmasi admin' }) +
          ADM.kpi({ label: 'Klaim selesai (bulan ini)', nilai: '<span style="color:var(--ok)">' + d.kpi.selesaiBulan + '</span>', ikon: 'cek-bulat', kelas: 'hijau masuk-2', sub: 'Total hadiah telah diterima member' }) +
          ADM.kpi({ label: 'Total poin ditukar', nilai: '<span class="teks-emas">' + F.angka(d.kpi.poinBulan) + '</span><small> Poin</small>', ikon: 'koin', kelas: 'masuk-3', sub: 'Akumulasi penukaran bulan ini' }) + '</div>' +
          '<div class="tab-hitung" style="margin-bottom:14px;display:inline-flex;flex-wrap:wrap">' + [['Diproses', d.counts.Diproses], ['Selesai', d.counts.Selesai], ['Dibatalkan', d.counts.Dibatalkan], ['Semua', d.rows.length]].map(function (t) {
            return '<button type="button" data-a="tab" data-t="' + t[0] + '" class="' + (st.tab === t[0] ? 'aktif' : '') + '">' + (t[0] === 'Semua' ? 'Semua Klaim' : t[0]) + '<span class="n">' + (t[1] || 0) + '</span></button>'; }).join('') + '</div>' +
          '<section class="kartu bar-filter" style="margin-bottom:14px"><div class="cari">' + ik('cari') + '<input class="inp" data-f="cari" placeholder="Cari kode klaim (#CLM-…), nama member, atau hadiah…" value="' + e(st.cari || '') + '"></div>' +
          ADM.sel('hadiah', [['', 'Semua hadiah']].concat(Object.keys(hadiahSet).map(function (h) { return [h, h]; })), st.hadiah || '', 'data-f="hadiah"') + ADM.sel('urut', [['baru', 'Urutkan: Terbaru'], ['lama', 'Urutkan: Terlama']], st.urut || 'baru', 'data-f="urut"') + '</section>' +
          '<section class="kartu masuk-2">' + ADM.tabel(['Kode Klaim', 'Tanggal', 'Member Syiar', 'Hadiah Diklaim', 'Poin', 'Status', 'Aksi'], rows.slice((hal - 1) * per, hal * per).map(function (r) {
            var wa = r.wa ? 'https://wa.me/62' + String(r.wa).replace(/^0/, '') + '?text=' + encodeURIComponent('Assalamu\'alaikum ' + r.nama + ', klaim ' + r.kode + ' (' + r.reward + ') sedang kami proses. ') : '';
            return '<tr>' + ADM.td('Kode', '<span class="kode-klaim">' + e(r.kode) + '</span>', 'utama-m') + ADM.td('Tanggal', '<small>' + e(F.tglJam(r.tgl)) + '</small>') +
              ADM.td('Member', '<div class="sel-orang">' + ADM.avatar(r.inisial) + '<div><b>' + e(r.nama) + '</b><small>' + e(r.kota) + (r.wa ? ' · ' + e(r.wa) : '') + '</small></div></div>') +
              ADM.td('Hadiah', '<div class="sel-orang"><img class="thumb-hadiah" src="' + e(r.gambar) + '" alt=""><b style="font-size:13px">' + e(r.reward) + '</b></div>') +
              ADM.td('Poin', '<span class="chip ' + (r.status === 'Dibatalkan' ? '' : 'emas') + '">−' + r.poin + ' Poin' + (r.status === 'Dibatalkan' ? ' (Dikembalikan)' : '') + '</span>') +
              ADM.td('Status', ADM.chip(r.status) + (r.resi ? '<br><small class="redup">' + ik('truk', 'kecil') + ' ' + e(r.resi) + '</small>' : '') + (r.status === 'Dibatalkan' && r.catatan ? '<br><small class="redup">' + e(r.catatan) + '</small>' : '')) +
              ADM.td('Aksi', '<div style="display:flex;gap:6px;flex-wrap:wrap">' + (r.status === 'Diproses' ? '<button type="button" class="btn setuju kecil" data-a="selesai" data-id="' + e(r.id) + '">' + ik('cek') + 'Selesai</button><button type="button" class="btn tolak kecil" data-a="batal" data-id="' + e(r.id) + '">Batalkan</button>' : '') +
                (wa ? '<a class="btn ikon kecil" href="' + e(wa) + '" target="_blank" rel="noopener" title="Hubungi via WhatsApp">' + ik('wa') + '</a>' : '') + '<button type="button" class="btn ikon kecil hantu" data-a="ledger" data-id="' + e(r.mid) + '" title="Buku kas member">' + ik('buku') + '</button></div>') + '</tr>';
          }), st.tab === 'Diproses' ? 'Tidak ada klaim yang menunggu 🎉' : 'Belum ada klaim') + ADM.paginasi(rows.length, hal, per, 'riwayat penukaran') + '</section>';
        var byId = {}; d.rows.forEach(function (r) { byId[r.id] = r; });
        ctx.aksi({
          tab: function (t) { st.tab = t.dataset.t; st.hal = 1; MR.Router.tampilkan({ diam: true }); },
          hal: function (t) { st.hal = Number(t.dataset.h); MR.Router.tampilkan({ diam: true }); },
          ledger: function (t) { ADM.ledger(t.dataset.id); },
          selesai: function (t) {
            var r = byId[t.dataset.id];
            var m = MR.UI.modal({ judul: 'Tandai Klaim Selesai', sub: e(r.kode) + ' · ' + e(r.reward), sempit: true, isi: '<form class="form" onsubmit="return false">' + ADM.fld('Nomor resi / keterangan pengiriman', ADM.inp('resi', '', 'placeholder="Mis. JNE-994103 atau Voucher via WA"'), 'resi') + ADM.fld('Catatan (opsional)', ADM.inp('catatan', ''), 'catatan') + '</form><p class="redup" style="font-size:12.5px;margin-top:10px">Member menerima notifikasi WhatsApp berisi resi (bila WA aktif).</p>',
              kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn setuju" id="ok-s">' + ik('cek') + 'Tandai Selesai</button>' });
            qs('#ok-s', m.el).onclick = function () { var x = ADM.ambil(m.el); ADM.simpan(this, 'adm.klaim.update', { id: r.id, status: 'Selesai', resi: x.resi, catatan: x.catatan }, { modal: m, buang: /^adm\.(klaim|reward|dashboard|notifikasi)|^member\./ }).catch(function () { }); };
          },
          batal: function (t) {
            var r = byId[t.dataset.id];
            var m = MR.UI.modal({ judul: 'Batalkan Klaim ' + r.kode, sempit: true, isi: '<p class="redup" style="font-size:13px"><b>' + r.poin + ' poin</b> otomatis dikembalikan ke saldo ' + e(r.nama) + ' dan stok hadiah dipulihkan.</p><form class="form" onsubmit="return false" style="margin-top:12px">' + ADM.fld('Alasan pembatalan *', ADM.inp('catatan', '', 'placeholder="Mis. data pengiriman tidak lengkap"'), 'catatan') + '</form>',
              kaki: '<button type="button" class="btn" data-tutup>Kembali</button><button type="button" class="btn bahaya" id="ok-b">' + ik('x-bulat') + 'Batalkan Klaim</button>' });
            qs('#ok-b', m.el).onclick = function () { var x = ADM.ambil(m.el); ADM.simpan(this, 'adm.klaim.update', { id: r.id, status: 'Dibatalkan', catatan: x.catatan }, { modal: m, form: qs('form', m.el), buang: /^adm\.(klaim|reward|dashboard|notifikasi)|^member\./ }).catch(function () { }); };
          },
          ekspor: function (t) { ADM.ekspor(t, 'penukaran', 'csv'); }
        });
        ctx.on('change', 'select[data-f]', function (t) { st[t.dataset.f] = t.value; st.hal = 1; MR.Router.tampilkan({ diam: true }); });
        ctx.on('input', '[data-f=cari]', MR.U.debounce(function (t) { st.cari = t.value; st.hal = 1; MR.Router.tampilkan({ diam: true }); setTimeout(function () { var i = qs('[data-f=cari]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 30); }, 350));
      });
    }
  });

  /* =================== MATERI VIDEO REELS =================== */
  function formMateri(m, aturan) {
    m = m || {};
    var md = MR.UI.modal({ judul: m.id ? 'Edit Materi Reels #' + m.no : 'Tambah Materi Video', lebar: true, isi: '<div class="grid g-2-1"><form class="form" id="form-materi" onsubmit="return false">' +
      ADM.fld('Tanggal tayang *', ADM.inp('tanggal', m.tanggal || F.hariIniWIB(), 'type="date"'), 'tanggal', 'l2') + ADM.fld('No. urut Reels', ADM.inp('no', m.no || '', 'type="number" placeholder="otomatis"'), 'no', 'l2') +
      ADM.fld('Status', ADM.sel('status', [['Tayang', 'Tayang'], ['Draft', 'Draft'], ['Arsip', 'Arsip']], m.status || 'Tayang'), 'status', 'l2') +
      ADM.fld('Judul materi *', ADM.inp('judul', m.judul, 'placeholder="Promo Umrah Syawal 1447H: …"'), 'judul') +
      ADM.fld('Link Google Drive video *', ADM.inp('video', m.video, 'placeholder="https://drive.google.com/file/d/…/view"'), 'video', '', 'Upload video ke Google Drive, bagikan "Siapa saja yang memiliki link", tempel di sini. Member mengunduh tanpa login Google.') +
      ADM.fld('Durasi', ADM.inp('durasi', m.durasi, 'placeholder="00:45"'), 'durasi', 'l2') +
      ADM.fld('Caption &amp; tagar', ADM.area('caption', m.caption, 'rows="6"'), 'caption') +
      ADM.fld('Poin override (opsional)', ADM.inp('poinOverride', m.poinOverride === '' || m.poinOverride == null ? '' : m.poinOverride, 'type="number" min="0" placeholder="Kosong = ikut promo/global"'), 'poinOverride', 'l2') +
      '<details class="fld l4" style="padding-top:22px"' + (m.jamMulai || m.jamBatas || m.modeBatas ? ' open' : '') + '><summary style="cursor:pointer;font-weight:700;font-size:13px">' + ik('jam', 'kecil') + ' Aturan waktu khusus materi ini</summary><div class="form" style="margin-top:12px">' +
      ADM.fld('Jam upload mulai', ADM.inp('jamMulai', m.jamMulai, 'type="time"'), 'jamMulai', 'l3') + ADM.fld('Jam upload selesai', ADM.inp('jamSelesai', m.jamSelesai, 'type="time"'), 'jamSelesai', 'l3') +
      ADM.fld('Mode batas lapor', ADM.sel('modeBatas', [['', 'Ikuti global (' + (aturan.mode === 'HARI_BERIKUTNYA' ? 'hari berikutnya' : 'hari sama') + ')'], ['HARI_SAMA', 'Hari yang sama'], ['HARI_BERIKUTNYA', 'Hari berikutnya']], m.modeBatas || ''), 'modeBatas', 'l3') +
      ADM.fld('Jam batas lapor', ADM.inp('jamBatas', m.jamBatas, 'type="time"'), 'jamBatas', 'l3') + '</div></details></form>' +
      '<div>' + ADM.isianGambar('thumb', 'Thumbnail', m.thumbAsli != null ? m.thumbAsli : (m.thumb || ''), { jenis: 'materi', autoDari: 'video', kelas: 'tegak',
        bantuan: 'Kosongkan = <b>otomatis</b> memakai cuplikan dari video Google Drive (file video harus dibagikan "Siapa saja yang memiliki link").' }) + '</div></div>',
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="ok-m">' + ik('cek') + 'Simpan Materi</button>' });
    ADM.pasangGambar(md.el);
    qs('#ok-m', md.el).onclick = function () { var f = qs('#form-materi', md.el), x = ADM.ambil(f); x.id = m.id; x.thumb = qs('[name=thumb]', md.el).value.trim(); ADM.simpan(this, 'adm.materi.simpan', x, { form: f, modal: md, buang: /^adm\.|^member\./ }).catch(function () { }); };
  }
  MR.Router.daftar('materi', {
    judul: 'Materi Video Reels', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.status = st.status === undefined ? '' : st.status;
      return API.Q('adm.materi.list', {}, { segar: 30000 }).then(function (d) {
        if (ctx.basi()) return;
        var q = (st.cari || '').toLowerCase(), rows = d.rows.filter(function (m) { return (!st.status || m.status === st.status) && (!q || (m.judul + ' #' + m.no + ' ' + m.tanggal).toLowerCase().indexOf(q) > -1); });
        var tayang = d.rows.filter(function (m) { return m.status === 'Tayang'; }), hariIni = tayang.filter(function (m) { return m.tanggal === d.hari; })[0];
        var totUnduh = d.rows.reduce(function (s, m) { return s + m.unduh; }, 0), totSalin = d.rows.reduce(function (s, m) { return s + m.salin; }, 0);
        ctx.el.innerHTML = ADM.kepala('Konten & Member', 'Materi Video Reels', 'Unggah materi harian (link Google Drive), caption siap salin, nilai poin, dan aturan waktu lapor per video.', '<button type="button" class="btn hitam" data-a="tambah">' + ik('plus') + 'Tambah Materi</button>') +
          '<div class="grid g4 kpi-baris" style="margin-bottom:16px">' + ADM.kpi({ label: 'Materi tayang', nilai: tayang.length, ikon: 'video', kelas: 'masuk' }) + ADM.kpi({ label: 'Materi hari ini', nilai: hariIni ? '#' + hariIni.no : '—', ikon: 'kalender', kelas: hariIni ? 'hijau masuk-2' : 'peringatan masuk-2', sub: hariIni ? e(hariIni.judul) : 'Belum ada materi untuk hari ini!' }) +
          ADM.kpi({ label: 'Total diunduh', nilai: F.angka(totUnduh) + '×', ikon: 'unduh', kelas: 'masuk-3', sub: 'Diperbarui tiap ±10 menit' }) + ADM.kpi({ label: 'Caption disalin', nilai: F.angka(totSalin) + '×', ikon: 'salin', kelas: 'masuk-4' }) + '</div>' +
          '<section class="kartu masuk-2"><div class="bar-filter" style="border-bottom:1px solid var(--garis)"><div class="cari">' + ik('cari') + '<input class="inp" data-f="cari" placeholder="Cari judul / nomor reels / tanggal…" value="' + e(st.cari || '') + '"></div>' +
          ADM.sel('status', [['', 'Semua status'], ['Tayang', 'Tayang'], ['Draft', 'Draft'], ['Arsip', 'Arsip']], st.status, 'data-f="status"') + '</div>' +
          (rows.length ? rows.map(function (m) {
            return '<div class="materi-baris"><span class="mb-thumb"><img src="' + e(R.urlGambar(m.thumbUrl, 300) || 'assets/thumb-materi.svg') + '" data-kosong="assets/thumb-materi.svg" alt="" loading="lazy">' + (m.thumbAuto ? '<i>Auto</i>' : '') + '</span><div class="tumbuh"><b>Reels #' + e(m.no) + ' · ' + e(m.judul) + '</b><small>' + e(F.hari(m.tanggal)) + ' · batas ' + e(m.batasLabel) + (m.durasi ? ' · ' + e(m.durasi) : '') + '</small>' +
              '<div class="meta">' + ADM.chip(m.status) + ADM.sumber(m.sumberPoin, m.poin) + (m.terbuka ? '<span class="chip ok">Lapor dibuka</span>' : '') + (m.tanggal === d.hari ? '<span class="chip hitam">Hari ini</span>' : '') + '</div></div>' +
              '<div class="angka-k"><div><b>' + m.laporan + '</b> laporan · ' + m.partisipasi + '%</div><div>' + m.disetujui + ' disetujui · ' + m.menunggu + ' menunggu</div><div>' + ik('unduh', 'kecil') + m.unduh + ' · ' + ik('salin', 'kecil') + m.salin + '</div></div>' +
              '<div style="display:flex;gap:6px"><button type="button" class="btn ikon kecil" data-a="edit" data-id="' + e(m.id) + '" title="Edit">' + ik('edit') + '</button><a class="btn ikon kecil" href="' + e(m.unduhUrl) + '" target="_blank" rel="noopener" title="Unduh / cek link">' + ik('unduh') + '</a>' +
              (m.status !== 'Arsip' ? '<button type="button" class="btn ikon kecil hantu" data-a="arsip" data-id="' + e(m.id) + '" title="Arsipkan">' + ik('arsip') + '</button>' : '') + '</div></div>';
          }).join('') : '<div class="pad">' + MR.UI.kosong('Belum ada materi', 'Tambahkan materi video pertama.') + '</div>') + '</section>';
        var byId = {}; d.rows.forEach(function (m) { byId[m.id] = m; });
        ctx.aksi({
          tambah: function () { formMateri(null, d.aturan); },
          edit: function (t) { formMateri(byId[t.dataset.id], d.aturan); },
          arsip: function (t) { MR.UI.konfirmasi({ judul: 'Arsipkan materi?', pesan: 'Materi tidak tampil lagi di portal member. Riwayat laporan & poin tetap aman.', ok: 'Arsipkan' }).then(function (ya) { if (ya) ADM.simpan(t, 'adm.materi.hapus', { id: t.dataset.id }, { buang: /^adm\.|^member\./ }).catch(function () { }); }); }
        });
        ctx.on('change', 'select[data-f]', function (t) { st[t.dataset.f] = t.value; MR.Router.tampilkan({ diam: true }); });
        ctx.on('input', '[data-f=cari]', MR.U.debounce(function (t) { st.cari = t.value; MR.Router.tampilkan({ diam: true }); setTimeout(function () { var i = qs('[data-f=cari]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 30); }, 350));
      });
    }
  });

  /* =================== KELOLA MEMBER SYIAR =================== */
  /* isian biodata dinamis (diatur Superadmin) */
  function isianBio(c, nilai) {
    var nm = 'bio_' + c.id, ph = e(c.placeholder || ''), inp;
    if (c.tipe === 'pilihan') inp = '<select class="inp" name="' + nm + '"><option value="">— pilih —</option>' + c.opsi.map(function (o) { return '<option' + (o === nilai ? ' selected' : '') + '>' + e(o) + '</option>'; }).join('') + '</select>';
    else if (c.tipe === 'paragraf') inp = '<textarea class="inp" name="' + nm + '" rows="3" placeholder="' + ph + '">' + e(nilai || '') + '</textarea>';
    else inp = '<input class="inp" name="' + nm + '" value="' + e(nilai || '') + '" placeholder="' + ph + '" type="' + ({ angka: 'number', tanggal: 'date', email: 'email', link: 'url', telepon: 'tel' }[c.tipe] || 'text') + '">';
    return ADM.fld(e(c.label) + (c.wajib ? ' *' : ''), inp, nm, c.tipe === 'paragraf' ? '' : 'l3', c.akses === 'isi' ? '<span style="color:var(--merek-tua)">' + ik('user', 'kecil') + ' Member juga bisa mengisi di Profil</span>' : c.akses === 'sembunyi' ? ik('mata-tutup', 'kecil') + ' Hanya terlihat admin' : '');
  }
  function formMember(m, d) {
    m = m || {}; d = d || {};
    var cfg = (d.biodata || []).filter(function (c) { return c.aktif; }), aktif = {}; cfg.forEach(function (c) { aktif[c.id] = c; });
    var bawaan = function (id) { return aktif[id]; }, bonus = d.bonus || { aktif: false, poin: 5 };
    var lbl = function (id, def) { return e((aktif[id] || {}).label || def) + ((aktif[id] || {}).wajib ? ' *' : ''); };
    var tambahan = cfg.filter(function (c) { return !c.bawaan; });
    var md = MR.UI.modal({ judul: m.id ? 'Edit Member ' + (m.no || m.id) : 'Tambah Member Baru', lebar: tambahan.length > 1, isi: '<form class="form" id="form-member" onsubmit="return false">' +
      ADM.fld('Nama lengkap *', ADM.inp('nama', m.nama, 'placeholder="Hj. Siti Rahmah"'), 'nama', bawaan('_no') ? 'l4' : '') +
      (bawaan('_no') ? ADM.fld(lbl('_no', 'No. Member'), ADM.inp('no', m.noManual || '', 'placeholder="Otomatis: ' + e(m.id || d.noBerikut || 'SHB-0001') + '" autocomplete="off"'), 'no', 'l2', 'Kosong = pakai kode otomatis') : '') +
      ADM.fld('No. WhatsApp *', ADM.inp('wa', m.wa, 'inputmode="tel" placeholder="0812xxxxxxx"'), 'wa', 'l3') +
      (bawaan('_email') ? ADM.fld(lbl('_email', 'Email'), ADM.inp('email', m.email, 'type="email"'), 'email', 'l3') : '') +
      (bawaan('_kota') ? ADM.fld(lbl('_kota', 'Kota / domisili'), ADM.inp('kota', m.kota), 'kota', 'l3') : '') +
      ADM.fld('Status', ADM.sel('status', [['Aktif', 'Aktif'], ['Nonaktif', 'Nonaktif']], m.status || 'Aktif'), 'status', 'l3') +
      ADM.fld('Tampil di leaderboard', '<div style="height:46px;display:flex;align-items:center">' + ADM.saklar('lb', m.lb !== false) + '</div>', 'lb', 'l3') +
      (bawaan('_foto') ? ADM.isianGambar('foto', lbl('_foto', 'Foto profil'), m.fotoAsli || '', { jenis: 'member', kelas: 'l3' }) : '') +
      (tambahan.length ? '<div class="fld"><div class="bio-sekat">' + ik('papan', 'kecil') + ' Biodata tambahan' + (ADM.me && ADM.me.super ? '<button type="button" class="btn hantu kecil" data-a="aturBio">' + ik('atur') + 'Atur isian</button>' : '') + '</div></div>' +
        tambahan.map(function (c) { return isianBio(c, (m.bio || {})[c.id]); }).join('') : '') +
      ADM.fld('Catatan internal', ADM.inp('catatan', m.catatan), 'catatan') +
      (m.id ? '' : '<div class="fld"><div class="pilih-bonus"><label class="baris-pengaturan" style="padding:0"><span><b>Beri poin selamat datang</b><small>Member baru langsung mendapat poin (tercatat "Bonus Gabung" di Buku Kas).</small></span>' + ADM.saklar('bonus', bonus.aktif) + '</label>' +
        '<div class="penghitung kecil" id="bonus-jml"' + (bonus.aktif ? '' : ' hidden') + '><button type="button" data-a="bkurang" aria-label="Kurangi">' + ik('minus') + '</button><input name="bonusPoin" type="number" min="1" value="' + (bonus.poin || 5) + '"><button type="button" data-a="btambah" aria-label="Tambah">' + ik('plus') + '</button></div></div></div>' +
        ADM.fld('Kirim Magic Link via WhatsApp', '<label class="saklar-besar on" style="cursor:pointer">' + ADM.saklar('kirimLink', true) + '<small style="font-size:12px">Member baru langsung menerima link masuk portal (bila WA aktif).</small></label>', 'kirimLink')) + '</form>',
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="ok-mb">' + ik('cek') + 'Simpan Member</button>' });
    ADM.pasangGambar(md.el);
    md.el.addEventListener('change', function (ev) { if (ev.target.name === 'bonus') qs('#bonus-jml', md.el).hidden = !ev.target.checked; });
    md.el.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-a]'); if (!b) return;
      var bp = qs('[name=bonusPoin]', md.el);
      if (b.dataset.a === 'bkurang') bp.value = Math.max(1, Number(bp.value) - 1);
      else if (b.dataset.a === 'btambah') bp.value = Number(bp.value) + 1;
      else if (b.dataset.a === 'aturBio') { md.tutup(true); aturBiodata(d.biodata || []); }
    });
    qs('#ok-mb', md.el).onclick = function () {
      var f = qs('#form-member', md.el), x = ADM.ambil(f), bio = {};
      Object.keys(x).forEach(function (k) { if (k.indexOf('bio_') === 0) { bio[k.slice(4)] = x[k]; delete x[k]; } });
      x.bio = bio; x.id = m.id; if (!bawaan('_no')) delete x.no;
      if (!m.id) { x.bonusPoin = x.bonus ? Number(x.bonusPoin) || 0 : 0; }
      ADM.simpan(this, 'adm.member.simpan', x, { form: f, modal: md, buang: /^adm\.|^crm\.|^pub\./ }).catch(function () { });
    };
  }
  /* pengaturan isian biodata (Superadmin) */
  function aturBiodata(cfgAwal) {
    var daftar = cfgAwal.map(function (c) { return Object.assign({}, c, { opsi: (c.opsi || []).join('|') }); });
    var TIPE = [['teks', 'Teks singkat'], ['paragraf', 'Paragraf'], ['angka', 'Angka'], ['tanggal', 'Tanggal'], ['pilihan', 'Pilihan'], ['email', 'Email'], ['link', 'Link'], ['telepon', 'Telepon']];
    var AKSES = [['sembunyi', 'Hanya admin'], ['lihat', 'Member melihat'], ['isi', 'Member boleh isi']];
    var m = MR.UI.modal({ judul: 'Atur Isian Biodata Member', sub: 'Tambah, kurangi, dan urutkan isian di form member', lebar: true, isi: '<div id="bio-isi"></div>',
      kaki: '<button type="button" class="btn" data-x="tambah">' + ik('plus') + 'Tambah Isian</button><span class="tumbuh"></span><button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="ok-bio">' + ik('cek') + 'Simpan Isian</button>' });
    var wadah = qs('#bio-isi', m.el);
    function ambil() { qsa('[data-bi]', wadah).forEach(function (i) { var c = daftar[i.dataset.bi]; if (c) c[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value; }); }
    function gambar() {
      wadah.innerHTML = '<p class="redup" style="font-size:12.5px;margin-bottom:10px">' + ik('info', 'kecil') + ' <b>Nama</b> & <b>No. WhatsApp</b> selalu wajib. Isian bawaan (ikon gembok) tidak bisa dihapus, tetapi bisa dinonaktifkan. "Member boleh isi" → member melengkapi sendiri di halaman Profil.</p>' +
        '<div class="bio-tabel">' + daftar.map(function (c, i) {
          var kunci = c.bawaan, aksesOps = c.id === '_no' || c.id === '_foto' ? AKSES.slice(0, 2) : AKSES;
          return '<div class="bio-baris' + (c.aktif === false ? ' mati' : '') + '"><span class="bio-no">' + (kunci ? ik('gembok', 'kecil') : i + 1) + '</span>' +
            '<input class="inp" data-bi="' + i + '" data-k="label" value="' + e(c.label) + '" placeholder="Label isian" aria-label="Label">' +
            (kunci ? '<span class="chip">' + e({ teks: 'Teks', email: 'Email', gambar: 'Gambar' }[c.tipe] || c.tipe) + '</span>' : '<select class="inp" data-bi="' + i + '" data-k="tipe" aria-label="Tipe">' + TIPE.map(function (t) { return '<option value="' + t[0] + '"' + (c.tipe === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select>') +
            '<select class="inp" data-bi="' + i + '" data-k="akses" aria-label="Akses member">' + aksesOps.map(function (t) { return '<option value="' + t[0] + '"' + (c.akses === t[0] ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select>' +
            '<label class="bio-cek"><input type="checkbox" class="cekbox" data-bi="' + i + '" data-k="wajib"' + (c.wajib ? ' checked' : '') + '>Wajib</label>' +
            '<label class="bio-cek"><input type="checkbox" class="cekbox" data-bi="' + i + '" data-k="aktif"' + (c.aktif !== false ? ' checked' : '') + '>Aktif</label>' +
            '<span class="bio-aksi"><button type="button" class="btn ikon kecil hantu" data-x="naik" data-i="' + i + '" aria-label="Naikkan">' + ik('atas') + '</button>' +
            (kunci ? '' : '<button type="button" class="btn ikon kecil hantu" data-x="hapus" data-i="' + i + '" aria-label="Hapus">' + ik('hapus') + '</button>') + '</span>' +
            (!kunci && c.tipe === 'pilihan' ? '<input class="inp bio-opsi" data-bi="' + i + '" data-k="opsi" value="' + e(c.opsi || '') + '" placeholder="Opsi dipisah | , contoh: S|M|L|XL">' : '') + '</div>';
        }).join('') + '</div>';
    }
    m.el.addEventListener('change', function (ev) { if (ev.target.dataset && ev.target.dataset.k === 'tipe') { ambil(); gambar(); } if (ev.target.dataset && ev.target.dataset.k === 'aktif') ev.target.closest('.bio-baris').classList.toggle('mati', !ev.target.checked); });
    m.el.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-x]'); if (!b) return; ambil();
      var i = Number(b.dataset.i);
      if (b.dataset.x === 'tambah') { daftar.push({ id: '', label: 'Isian baru', tipe: 'teks', opsi: '', wajib: false, aktif: true, akses: 'isi', bawaan: false }); gambar(); var ls = qsa('[data-k=label]', wadah); ls[ls.length - 1].select(); return; }
      if (b.dataset.x === 'hapus') daftar.splice(i, 1);
      if (b.dataset.x === 'naik' && i > 0) { var t = daftar[i]; daftar[i] = daftar[i - 1]; daftar[i - 1] = t; }
      gambar();
    });
    qs('#ok-bio', m.el).onclick = function () { ambil(); ADM.simpan(this, 'adm.biodata.simpan', { fields: daftar }, { modal: m, buang: /^adm\.(member|pengaturan)|^member\./ }).catch(function () { }); };
    gambar();
  }
  function bagikanLink(id) {
    API.panggil('adm.member.link', { id: id }).then(function (d) {
      var m = MR.UI.modal({ judul: 'Magic Link Member', sempit: true, isi: '<p class="redup" style="font-size:13px">Member membuka link ini sekali dari HP-nya untuk masuk tanpa password.</p><div class="kartu pad" style="margin-top:12px;padding:12px;word-break:break-all;font:600 12.5px ui-monospace,monospace">' + e(d.link) + '</div>',
        kaki: '<button type="button" class="btn" id="salin-l">' + ik('salin') + 'Salin Link</button><a class="btn wa" style="background:#128C4B;color:#fff;border:0" href="' + e(d.waUrl) + '" target="_blank" rel="noopener">' + ik('wa') + 'Kirim via WA Saya</a>' });
      qs('#salin-l', m.el).onclick = function () { var b = this; R.salin(d.link).then(function () { R.sukses(b, 'Tersalin'); }); };
    }).catch(function (er) { MR.UI.galat(er); });
  }
  /* Tab "Member" di halaman Kelola Member (rute & tab: admin-member.js) */
  ADM.halMember = ({
    judul: 'Kelola Member', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.pilih = st.pilih || {}; st.status = st.status === undefined ? 'Aktif' : st.status;
      return API.Q('adm.member.list', {}, { segar: 30000 }).then(function (d) {
        if (ctx.basi()) return;
        var q = (st.cari || '').toLowerCase(), kota = {}; d.rows.forEach(function (m) { if (m.kota) kota[m.kota] = 1; });
        var rows = d.rows.filter(function (m) {
          return (!q || (m.nama + ' ' + m.wa + ' ' + m.id + ' ' + (m.no || '') + ' ' + m.email + ' ' + m.kota).toLowerCase().indexOf(q) > -1) && (!st.tier || m.tier === st.tier) && (!st.kota || m.kota === st.kota) && (!st.status || m.status === st.status) && (!st.tampil || (st.tampil === 'publik' ? m.lb : !m.lb));
        }).sort(function (a, b) { return (a.rank || 9999) - (b.rank || 9999) || b.total - a.total; });
        var hal = st.hal || 1, per = 15, halaman = rows.slice((hal - 1) * per, hal * per), ids = Object.keys(st.pilih).filter(function (k) { return st.pilih[k]; });
        var sup = !!(ADM.me && ADM.me.super), tiers = d.tier || [];
        ctx.el.innerHTML = ADM.kepala('Konten & Member', 'Kelola Member', 'Tambah, edit, nonaktifkan, atau hapus member syiar; import massal dari CSV; atur tampilan leaderboard dan bagikan Magic Link login cepat WhatsApp.',
          (sup ? '<button type="button" class="btn" data-a="aturBio">' + ik('papan') + 'Atur Isian Biodata</button><a class="btn" href="#/member?tab=import">' + ik('upload') + 'Import CSV</a>' : '') + '<button type="button" class="btn" data-a="ekspor">' + ik('unduh') + 'Ekspor CSV / Excel</button><button type="button" class="btn hitam" data-a="tambah">' + ik('user-plus') + 'Tambah Member Baru</button>') + (ctx.tab || '') +
          '<div class="grid g4 kpi-baris" style="margin-bottom:16px">' + ADM.kpi({ label: 'Total member', nilai: d.kpi.total + '<small> member</small>', ikon: 'users', kelas: 'masuk', sub: '● ' + d.kpi.aktif + ' Aktif · ' + d.kpi.nonaktif + ' Nonaktif' }) +
          ADM.kpi({ label: 'Member aktif syiar', nilai: d.kpi.aktif, ikon: 'perisai', kelas: 'hijau masuk-2', sub: '<div class="progres-tipis emas" style="margin:4px 0 6px"><i data-p="' + Math.round(d.kpi.aktif / Math.max(1, d.kpi.total) * 100) + '"></i></div>' + Math.round(d.kpi.aktif / Math.max(1, d.kpi.total) * 1000) / 10 + '%' }) +
          ADM.kpi({ label: 'Total poin terakumulasi', nilai: '<span class="teks-emas">' + F.angka(d.kpi.totalPoin) + '</span>', ikon: 'bintang', kelas: 'masuk-3', sub: 'Rata-rata ' + d.kpi.rata + ' poin / member' }) +
          ADM.kpi({ label: 'Tampil di leaderboard', nilai: d.kpi.tampil + '<small> publik</small>', ikon: 'grafik', kelas: 'masuk-4', sub: d.kpi.sembunyi + ' disembunyikan/privat' }) + '</div>' +
          '<section class="kartu bar-filter" style="margin-bottom:6px"><div class="cari">' + ik('cari') + '<input class="inp" data-f="cari" placeholder="Cari nama, No WhatsApp, atau ID member…" value="' + e(st.cari || '') + '"></div>' +
          ADM.sel('tier', [['', 'Semua tier']].concat(tiers.slice().reverse().map(function (t) { return [t.nama, t.nama]; })), st.tier || '', 'data-f="tier"') + ADM.sel('kota', [['', 'Semua domisili']].concat(Object.keys(kota).sort().map(function (k) { return [k, k]; })), st.kota || '', 'data-f="kota"') +
          ADM.sel('status', [['', 'Status: Semua'], ['Aktif', 'Status: Aktif'], ['Nonaktif', 'Status: Nonaktif']], st.status, 'data-f="status"') + ADM.sel('tampil', [['', 'Tampilan: Semua'], ['publik', 'Publik'], ['privat', 'Disembunyikan']], st.tampil || '', 'data-f="tampil"') + '</section>' +
          '<p class="redup legenda-tier">' + tiers.slice().reverse().map(function (t, i, a) { var atas = i ? a[i - 1].min - 1 : null; return '<span><i style="background:' + e(t.warna) + '"></i>' + e(t.nama) + ' ' + (atas === null ? '≥ ' + F.angka(t.min) : F.angka(t.min) + '–' + F.angka(atas)) + '</span>'; }).join('') +
            '<span>' + ik('kalender', 'kecil') + e(d.periode ? d.periode.nama : '') + ' · <a href="#/tier">atur tier & periode</a></span><span>Terpilih: <b>' + ids.length + '</b> member</span></p>' +
          (ids.length ? '<div class="bar-massal"><span class="tumbuh"><b>' + ids.length + ' member terpilih</b><small>Aksi massal langsung tersimpan & tercatat di audit log</small></span><button type="button" class="btn kecil" data-a="massal" data-x="lb_on">' + ik('mata') + 'Tampilkan</button><button type="button" class="btn kecil" data-a="massal" data-x="lb_off">' + ik('mata-tutup') + 'Sembunyikan</button>' +
            '<button type="button" class="btn emas kecil" data-a="massal" data-x="kirim_link">' + ik('kirim') + 'Kirim Magic Link</button><button type="button" class="btn kecil" data-a="massal" data-x="nonaktif">' + ik('larang') + 'Nonaktifkan</button>' + (sup ? '<button type="button" class="btn kecil bahaya" data-a="hapusMassal">' + ik('hapus') + 'Hapus</button>' : '') + '<button type="button" class="btn hantu kecil" style="color:#fff" data-a="batalPilih">Batal</button></div>' : '') +
          '<section class="kartu masuk-2">' + ADM.tabel(['<input type="checkbox" class="cekbox" data-a="pilihHal">', 'Profil Member', 'Tier Syiar', 'Saldo Aktif', 'Total Poin Syiar', 'Laporan Sah', 'Leaderboard', 'Status', 'Aksi Cepat'], halaman.map(function (m) {
            return '<tr>' + ADM.td('Pilih', '<input type="checkbox" class="cekbox" data-a="pilih" data-id="' + e(m.id) + '"' + (st.pilih[m.id] ? ' checked' : '') + '>') +
              ADM.td('Member', '<div class="sel-orang"><span class="avatar ' + (m.rank && m.rank <= 3 ? 'emas' : 'terang') + '">' + e(m.inisial) + '</span><div><b>' + e(m.nama) + (m.demo ? ' <span class="chip" style="height:18px;font-size:9px">demo</span>' : '') + '</b><small class="mono">' + e(m.no || m.id) + ' · ' + e(m.wa) + '</small><small>' + e(m.kota || '-') + (m.rank ? ' · #' + m.rank : '') + '</small></div></div>', 'utama-m') +
              ADM.td('Tier', R.tierBadge(m.tier, tiers)) + ADM.td('Saldo', '<b>' + F.angka(m.saldo) + '</b> <small class="redup">Poin</small>') + ADM.td('Total Poin Syiar', '<b style="color:var(--merek-tua)">' + F.angka(m.total) + '</b>') +
              ADM.td('Laporan', '<span class="chip biasa">' + m.laporan + ' Video</span>' + (m.menunggu ? ' <span class="chip menunggu">' + m.menunggu + '</span>' : '')) +
              ADM.td('Leaderboard', ADM.saklar('lb_' + m.id, m.lb, 'data-a="lb" data-id="' + e(m.id) + '" aria-label="Tampil di leaderboard"')) + ADM.td('Status', ADM.chip(m.status)) +
              ADM.td('Aksi', '<div style="display:flex;gap:4px"><button type="button" class="btn ikon kecil hantu" data-a="link" data-id="' + e(m.id) + '" title="Magic Link">' + ik('tautan') + '</button><button type="button" class="btn ikon kecil hantu" data-a="kirim" data-id="' + e(m.id) + '" title="Kirim Magic Link via WA">' + ik('kirim') + '</button>' +
                '<a class="btn ikon kecil hantu" href="#/aktivitas?m=' + encodeURIComponent(m.id) + '" title="Aktivitas member">' + ik('mata') + '</a>' + '<button type="button" class="btn ikon kecil hantu" data-a="ledger" data-id="' + e(m.id) + '" title="Buku kas">' + ik('buku') + '</button><button type="button" class="btn ikon kecil hantu" data-a="edit" data-id="' + e(m.id) + '" title="Edit">' + ik('edit') + '</button>' + (sup ? '<button type="button" class="btn ikon kecil hantu bahaya-hantu" data-a="hapus" data-id="' + e(m.id) + '" title="Hapus permanen">' + ik('hapus') + '</button>' : '') + '</div>') + '</tr>';
          }), 'Tidak ada member cocok') + ADM.paginasi(rows.length, hal, per, 'member pejuang syiar') + '</section>';
        var byId = {}; d.rows.forEach(function (m) { byId[m.id] = m; });
        function aksiMassal(aksi, idList, btn) {
          return MR.UI.kerja(btn, function () { return API.T('adm.member.aksi', { ids: idList, aksi: aksi }, { buang: /^adm\.|^crm\.|^pub\./ }); }).then(function (h) { MR.UI.toast(h._pesan, 'ok'); st.pilih = {}; MR.Router.muatUlang(); });
        }
        ctx.aksi({
          tambah: function () { formMember(null, d); }, edit: function (t) { formMember(byId[t.dataset.id], d); },
          aturBio: function () { aturBiodata(d.biodata || []); },
          link: function (t) { bagikanLink(t.dataset.id); }, ledger: function (t) { ADM.ledger(t.dataset.id); },
          kirim: function (t) { aksiMassal('kirim_link', [t.dataset.id], t).catch(function () { }); },
          pilih: function (t) { st.pilih[t.dataset.id] = t.checked; MR.Router.tampilkan({ diam: true }); },
          pilihHal: function (t) { halaman.forEach(function (m) { st.pilih[m.id] = t.checked; }); MR.Router.tampilkan({ diam: true }); },
          batalPilih: function () { st.pilih = {}; MR.Router.tampilkan({ diam: true }); },
          massal: function (t) { aksiMassal(t.dataset.x, ids, t).catch(function () { }); },
          hapus: function (t) { ADM.hapusMember([t.dataset.id], t).then(function (ok) { if (ok) { delete st.pilih[t.dataset.id]; MR.Router.muatUlang(); } }); },
          hapusMassal: function (t) { ADM.hapusMember(ids, t).then(function (ok) { if (ok) { st.pilih = {}; MR.Router.muatUlang(); } }); },
          hal: function (t) { st.hal = Number(t.dataset.h); MR.Router.tampilkan({ diam: true }); },
          ekspor: function (t) { ADM.ekspor(t, 'member', 'csv'); }
        });
        ctx.on('change', '[data-a=lb]', function (t) { API.T('adm.member.aksi', { ids: [t.dataset.id], aksi: t.checked ? 'lb_on' : 'lb_off' }, { buang: /^adm\.member|^pub\./ }).then(function (h) { MR.UI.toast(h._pesan, 'ok'); }).catch(function (er) { MR.UI.galat(er); t.checked = !t.checked; }); });
        ctx.on('change', 'select[data-f]', function (t) { st[t.dataset.f] = t.value; st.hal = 1; MR.Router.tampilkan({ diam: true }); });
        ctx.on('input', '[data-f=cari]', MR.U.debounce(function (t) { st.cari = t.value; st.hal = 1; MR.Router.tampilkan({ diam: true }); setTimeout(function () { var i = qs('[data-f=cari]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 30); }, 350));
        ctx.nanti(function () { requestAnimationFrame(function () { requestAnimationFrame(function () { qsa('.progres-tipis i', ctx.el).forEach(function (i) { i.style.transform = 'scaleX(' + i.dataset.p / 100 + ')'; }); }); }); });
      });
    }
  });
})(window, document);
