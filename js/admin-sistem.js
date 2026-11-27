/* =====================================================================
 * ADMIN — CRM Kontak · Aturan Lapor & Waktu · Pusat WhatsApp ·
 * Tampilan & Klasemen · Ekspor & Audit Log · Import Data · Akun Admin
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var R = W.RR, F = R.F, e = R.e, API = W.API, ADM = W.ADM, qs = MR.qs, qsa = MR.qsa;
  function pilSeg(root) { qsa('.seg', root).forEach(function (s) { var b = qs('button.aktif', s), p = qs('.pil', s); if (b && p) { p.style.width = b.offsetWidth + 'px'; p.style.transform = 'translateX(' + (b.offsetLeft - 4) + 'px)'; } }); }
  function fokusCari(sel) { setTimeout(function () { var i = qs(sel); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 30); }
  function waBadge(s) { return s === 'Terdaftar' ? '<span class="wa-badge ya">' + ik('cek', 'kecil') + 'WA</span>' : s === 'Tidak Terdaftar' ? '<span class="wa-badge tidak">' + ik('x', 'kecil') + 'bukan WA</span>' : '<span class="wa-badge belum">? belum dicek</span>'; }
  function bacaCSV(teks) {
    var baris = [], sel = '', row = [], q = false;
    for (var i = 0; i < teks.length; i++) {
      var c = teks[i];
      if (q) { if (c === '"' && teks[i + 1] === '"') { sel += '"'; i++; } else if (c === '"') q = false; else sel += c; }
      else if (c === '"') q = true; else if (c === ',' || c === ';') { row.push(sel); sel = ''; } else if (c === '\n' || c === '\r') { if (c === '\r' && teks[i + 1] === '\n') i++; row.push(sel); baris.push(row); row = []; sel = ''; } else sel += c;
    }
    if (sel || row.length) { row.push(sel); baris.push(row); }
    baris = baris.filter(function (r) { return r.join('').trim(); });
    if (baris.length < 2) return [];
    var h = baris[0].map(function (x) { return x.replace(/^﻿/, '').trim(); });
    return baris.slice(1).map(function (r) { var o = {}; h.forEach(function (k, j) { o[k] = (r[j] || '').trim(); }); return o; });
  }

  /* =================== CRM KONTAK =================== */
  MR.Router.daftar('crm', {
    judul: 'CRM Kontak', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.hal = st.hal || 1; st.pilih = st.pilih || {};
      var f = { cari: st.cari || '', segmen: st.segmen || '', statusWA: st.statusWA || '', emailValid: st.emailValid || '', optOut: st.optOut || '', duplikat: !!st.duplikat, masalah: !!st.masalah, tag: st.tag || '', hal: st.hal, per: 50 };
      return Promise.all([API.Q('crm.list', f, { segar: 30000 }), API.Q('crm.stats', {}, { segar: 30000 })]).then(function (res) {
        if (ctx.basi()) return;
        var d = res[0], s = res[1], ids = Object.keys(st.pilih).filter(function (k) { return st.pilih[k]; });
        var kartu = [['Total Kontak', s.total, 'kontak', {}], ['WA Terverifikasi', s.terdaftar, 'cek-bulat', { statusWA: 'Terdaftar' }], ['Email Valid', s.emailValid, 'pesan', { emailValid: 'YA' }], ['Belum Dicek WA', s.belumCek, 'pindai', { statusWA: 'belum' }], ['Opt-out', s.optOut, 'larang', { optOut: 'YA' }], ['Duplikat', s.duplikat, 'salin', { duplikat: true }]];
        ctx.el.innerHTML = ADM.kepala('Konten & Member', 'CRM Kontak', 'Satu layar memantau seluruh kontak (Nama · Email · WhatsApp): kualitas data, status WA, riwayat dihubungi, segmentasi — lalu langsung dipakai untuk blast.' + (d.syncTerakhir ? ' <small class="redup">Sinkron terakhir ' + e(F.tglJam(d.syncTerakhir)) + '</small>' : ''),
          '<button type="button" class="btn" data-a="sync">' + ik('segar') + 'Sinkron Sekarang</button><button type="button" class="btn" data-a="import">' + ik('upload') + 'Import CSV</button><button type="button" class="btn" data-a="dup">' + ik('salin') + 'Periksa Duplikat</button>' + (ADM.me && ADM.me.super ? '<button type="button" class="btn" data-a="eksporCrm">' + ik('unduh') + 'Ekspor</button>' : '')) +
          '<div class="grid kpi-baris" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-bottom:14px">' + kartu.map(function (k, i) {
            return '<button type="button" class="kartu kpi klik masuk-' + Math.min(4, i + 1) + '" data-a="kpi" data-i="' + i + '" style="text-align:left;font:inherit;color:inherit;cursor:pointer"><div class="atas"><span class="label-kecil">' + k[0] + '</span><span class="ikon">' + ik(k[2]) + '</span></div><div class="nilai">' + F.angka(k[1]) + '</div></button>'; }).join('') + '</div>' +
          '<div class="chips bungkus" style="margin-bottom:12px"><button type="button" data-a="seg" data-s="" class="' + (!st.segmen ? 'aktif' : '') + '">Semua <span class="n">' + s.total + '</span></button>' + Object.keys(d.facet.segmen).map(function (k) { return '<button type="button" data-a="seg" data-s="' + e(k) + '" class="' + (st.segmen === k ? 'aktif' : '') + '">' + e(k) + ' <span class="n">' + d.facet.segmen[k] + '</span></button>'; }).join('') +
          Object.keys(d.facet.tag).slice(0, 8).map(function (k) { return '<button type="button" data-a="tagf" data-s="' + e(k) + '" class="' + (st.tag === k ? 'aktif' : '') + '">' + ik('tag') + e(k) + ' <span class="n">' + d.facet.tag[k] + '</span></button>'; }).join('') + '</div>' +
          '<section class="kartu bar-filter" style="margin-bottom:12px"><div class="cari">' + ik('cari') + '<input class="inp" data-f="cari" placeholder="Cari nama, email, atau nomor…" value="' + e(st.cari || '') + '"></div>' +
          ADM.sel('statusWA', [['', 'Status WA: semua'], ['Terdaftar', 'Terdaftar WA'], ['Tidak Terdaftar', 'Bukan WA'], ['belum', 'Belum dicek']], st.statusWA || '', 'data-f="statusWA"') +
          ADM.sel('emailValid', [['', 'Email: semua'], ['YA', 'Email valid'], ['TIDAK', 'Tanpa / tidak valid']], st.emailValid || '', 'data-f="emailValid"') +
          '<label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" class="cekbox" data-a="masalah"' + (st.masalah ? ' checked' : '') + '> Data bermasalah</label>' + (Object.keys(f).some(function (k) { return f[k] && k !== 'hal' && k !== 'per'; }) ? '<button type="button" class="btn hantu kecil" data-a="reset">Reset</button>' : '') + '</section>' +
          (ids.length ? '<div class="bar-massal"><span class="tumbuh"><b>' + ids.length + ' kontak dipilih</b></span><button type="button" class="btn kecil" data-a="bulk" data-x="deteksiWA">' + ik('pindai') + 'Deteksi WA</button><button type="button" class="btn kecil" data-a="tagkan">' + ik('tag') + 'Beri Tag</button>' +
            '<button type="button" class="btn emas kecil" data-a="blast">' + ik('toa') + 'Blast ke Terpilih</button><button type="button" class="btn kecil" data-a="bulk" data-x="optout">' + ik('larang') + 'Opt-out</button><button type="button" class="btn kecil" data-a="bulk" data-x="optin">Opt-in</button>' + (ids.length > 1 ? '<button type="button" class="btn kecil" data-a="gabung">' + ik('salin') + 'Gabungkan</button>' : '') + '<button type="button" class="btn hantu kecil" style="color:#fff" data-a="batal">Batal</button></div>' : '') +
          '<section class="kartu">' + ADM.tabel(['<input type="checkbox" class="cekbox" data-a="pilihHal">', 'Kontak', 'Email', 'WhatsApp', 'Tag', 'Terakhir dihubungi', 'Pesan', ''], d.rows.map(function (k) {
            var masalah = !/^08\d{8,12}$/.test(k.wa) || k.emailValid !== 'YA' || k.duplikat;
            return '<tr style="' + (masalah ? 'box-shadow:inset 3px 0 0 var(--st-warning)' : '') + '">' + ADM.td('Pilih', '<input type="checkbox" class="cekbox" data-a="pilih" data-id="' + e(k.id) + '"' + (st.pilih[k.id] ? ' checked' : '') + '>') +
              ADM.td('Kontak', '<div class="sel-orang">' + ADM.avatar(k.inisial) + '<div><b>' + e(k.nama) + '</b><small>' + e(k.segmen) + (k.info && k.info.Kota ? ' · ' + e(k.info.Kota) : '') + (k.optOut ? ' · <span style="color:var(--bahaya)">opt-out</span>' : '') + (k.duplikat ? ' · <span style="color:var(--warn)">duplikat</span>' : '') + '</small></div></div>', 'utama-m') +
              ADM.td('Email', k.email ? (k.emailValid === 'YA' ? ik('cek', 'kecil') + ' ' : ik('peringatan', 'kecil') + ' ') + '<small>' + e(k.email) + '</small>' : '<small class="redup">—</small>') +
              ADM.td('WhatsApp', '<span class="mono">' + e(k.wa || '—') + '</span> ' + waBadge(k.statusWA) + (k.wa ? ' <a href="https://wa.me/62' + e(k.wa.replace(/^0/, '')) + '" target="_blank" rel="noopener" title="Buka WhatsApp">' + ik('luar', 'kecil') + '</a>' : '')) +
              ADM.td('Tag', k.tag.map(function (t) { return '<span class="chip biasa">' + e(t) + '</span>'; }).join(' ') || '<small class="redup">—</small>') + ADM.td('Terakhir', '<small>' + e(k.terakhir ? F.relatif(k.terakhir) : '—') + '</small>') + ADM.td('Pesan', '<b>' + k.pesan + '</b>') +
              ADM.td('', '<button type="button" class="btn kecil" data-a="detail" data-id="' + e(k.id) + '">Detail</button>') + '</tr>';
          }), 'Tidak ada kontak cocok. Klik "Sinkron Sekarang" untuk menarik data member.') + ADM.paginasi(d.total, d.hal, d.per, 'kontak') + '</section>';
        function muat() { MR.Router.muatUlang(); }
        ctx.aksi({
          kpi: function (t) { var k = kartu[t.dataset.i][3]; ['statusWA', 'emailValid', 'optOut', 'duplikat', 'masalah'].forEach(function (x) { st[x] = k[x] || ''; }); st.hal = 1; muat(); },
          seg: function (t) { st.segmen = t.dataset.s; st.hal = 1; muat(); },
          tagf: function (t) { st.tag = st.tag === t.dataset.s ? '' : t.dataset.s; st.hal = 1; muat(); },
          masalah: function (t) { st.masalah = t.checked; st.hal = 1; muat(); },
          reset: function () { ['cari', 'segmen', 'statusWA', 'emailValid', 'optOut', 'duplikat', 'masalah', 'tag'].forEach(function (x) { st[x] = ''; }); st.hal = 1; muat(); },
          hal: function (t) { st.hal = Number(t.dataset.h); muat(); },
          pilih: function (t) { st.pilih[t.dataset.id] = t.checked; MR.Router.tampilkan({ diam: true }); },
          pilihHal: function (t) { d.rows.forEach(function (k) { st.pilih[k.id] = t.checked; }); MR.Router.tampilkan({ diam: true }); },
          batal: function () { st.pilih = {}; MR.Router.tampilkan({ diam: true }); },
          sync: function (t) { ADM.simpan(t, 'crm.sync', {}, { buang: /^crm\./ }).catch(function () { }); },
          bulk: function (t) { ADM.simpan(t, 'crm.bulk', { ids: ids, aksi: t.dataset.x }, { buang: /^crm\./ }).then(function () { st.pilih = {}; }).catch(function () { }); },
          tagkan: function () {
            var m = MR.UI.modal({ judul: 'Beri tag ' + ids.length + ' kontak', sempit: true, isi: '<form class="form" onsubmit="return false">' + ADM.fld('Nama tag', ADM.inp('tag', '', 'placeholder="mis. alumni-2025, prospek-vip"'), 'tag') + '</form>', kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="ok-t">Simpan Tag</button>' });
            qs('#ok-t', m.el).onclick = function () { ADM.simpan(this, 'crm.bulk', { ids: ids, aksi: 'tag', nilai: qs('[name=tag]', m.el).value }, { modal: m, buang: /^crm\./ }).then(function () { st.pilih = {}; }).catch(function () { }); };
          },
          blast: function () { W.__penerimaBlast = ids; MR.Router.ke('wa?tab=blast'); },
          gabung: function (t) {
            var pilih = d.rows.filter(function (k) { return st.pilih[k.id]; });
            var m = MR.UI.modal({ judul: 'Gabungkan ' + ids.length + ' kontak', sempit: true, isi: '<p class="redup" style="font-size:13px">Pilih kontak utama. Tag, catatan & jumlah pesan kontak lain digabung ke kontak utama, lalu kontak lain disembunyikan dari CRM.</p><form class="form" onsubmit="return false" style="margin-top:12px">' +
              ADM.fld('Kontak utama', ADM.sel('utama', (pilih.length ? pilih : ids.map(function (i) { return { id: i, nama: i, wa: '' }; })).map(function (k) { return [k.id, k.nama + (k.wa ? ' · ' + k.wa : '')]; })), 'utama') + '</form>',
              kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="ok-g">' + ik('salin') + 'Gabungkan</button>' });
            qs('#ok-g', m.el).onclick = function () { ADM.simpan(this, 'crm.merge', { utama: qs('[name=utama]', m.el).value, gabung: ids }, { modal: m, buang: /^crm\./ }).then(function () { st.pilih = {}; }).catch(function () { }); };
          },
          eksporCrm: function (t) {
            MR.UI.kerja(t, function () { return API.panggil('crm.export', f); }).then(function (h) { if (!h.rows.length) { MR.UI.toast('Tidak ada kontak cocok.', 'warn'); return; } ADM.csv(h.judul, h.kolom, h.rows); MR.UI.toast(h.rows.length + ' kontak diekspor.', 'ok'); }).catch(function () { });
          },
          detail: function (t) { detailKontak(t.dataset.id); },
          import: function () { importKontak(); },
          dup: function () { st.duplikat = true; st.hal = 1; muat(); }
        });
        ctx.on('change', 'select[data-f]', function (t) { st[t.dataset.f] = t.value; st.hal = 1; muat(); });
        ctx.on('input', '[data-f=cari]', MR.U.debounce(function (t) { st.cari = t.value; st.hal = 1; MR.Router.tampilkan({ diam: true }); fokusCari('[data-f=cari]'); }, 400));
      });
    }
  });
  function detailKontak(id) {
    var l = MR.UI.laci({ judul: 'Detail Kontak', sub: 'Memuat…', isi: MR.UI.kerangka('tabel') });
    API.Q('crm.detail', { id: id }, { segar: 5000 }).then(function (d) {
      var k = d.kontak;
      qs('.ov-kepala p', l.el).textContent = k.id + ' · ' + k.segmen;
      l.isi.innerHTML = '<div style="display:flex;gap:14px;align-items:center"><span class="avatar emas" style="--uk:58px;font-size:20px">' + e(k.inisial) + '</span><div><h2 style="font-size:19px">' + e(k.nama) + '</h2><p class="redup" style="font-size:12.5px">' + e(k.sumber === 'member' ? 'Member ' + k.ref : 'Kontak manual') + '</p></div></div>' +
        (d.member ? '<div class="grid g3" style="margin-top:14px"><div class="kartu pad" style="padding:12px"><span class="label-kecil">Saldo</span><b style="display:block;font-size:20px">' + d.member.saldo + '</b></div><div class="kartu pad" style="padding:12px"><span class="label-kecil">Total</span><b style="display:block;font-size:20px">' + d.member.total + '</b></div><div class="kartu pad" style="padding:12px"><span class="label-kecil">Tier</span><b style="display:block;font-size:16px">' + e(d.member.tier) + '</b></div></div>' : '') +
        '<form class="form" id="form-kontak" onsubmit="return false" style="margin-top:16px">' + ADM.fld('WhatsApp', ADM.inp('wa', k.wa), 'wa', 'l3', waBadge(k.statusWA)) + ADM.fld('Email', ADM.inp('email', k.email), 'email', 'l3') +
        ADM.fld('Tag (pisahkan koma)', ADM.inp('tag', k.tag.join(', ')), 'tag') + ADM.fld('Catatan', ADM.area('catatan', k.catatan, 'rows="2"'), 'catatan') +
        '<div class="fld"><label class="baris-pengaturan" style="padding:0"><span><b>Opt-out blast</b><small>Tidak masuk blast WA (notifikasi transaksional tetap terkirim).</small></span>' + ADM.saklar('optOut', k.optOut) + '</label></div>' +
        '<div class="fld"><button type="button" class="btn hitam" id="simpan-k">' + ik('cek') + 'Simpan Kontak</button></div></form>' +
        '<h3 style="margin-top:18px">' + ik('riwayat') + ' Timeline Interaksi</h3><form class="form" id="form-int" onsubmit="return false" style="margin-top:10px">' + ADM.fld('Kanal', ADM.sel('kanal', ['Telepon', 'WA Manual', 'Kunjungan', 'Catatan', 'Email']), 'kanal', 'l2') + ADM.fld('Ringkasan', ADM.inp('ringkasan', '', 'placeholder="Mis. follow-up paket Syawal, tertarik"'), 'ringkasan', 'l4') +
        '<div class="fld"><button type="button" class="btn kecil" id="catat-int">' + ik('plus') + 'Catat Interaksi</button></div></form>' +
        '<div class="kartu" style="margin-top:10px">' + (d.timeline.length ? d.timeline.map(function (t) { return '<div class="baris-mini" style="padding:10px 14px"><span class="rk">' + ik(t.kanal === 'WA' || t.kanal === 'WA Manual' ? 'wa' : t.kanal === 'EMAIL' || t.kanal === 'Email' ? 'pesan' : t.kanal === 'Telepon' ? 'telepon' : 'dokumen', 'kecil') + '</span><div class="tumbuh"><b style="font-size:13px">' + e(t.ringkasan) + '</b><small>' + e(F.tglJam(t.tgl)) + ' · ' + e(t.kanal) + ' · ' + e(t.oleh) + (t.status ? ' · ' + e(t.status) : '') + '</small></div></div>'; }).join('') : '<div class="pad">' + MR.UI.kosong('Belum ada interaksi') + '</div>') + '</div>';
      l.kaki.innerHTML = (k.wa ? '<a class="btn" href="https://wa.me/62' + e(k.wa.replace(/^0/, '')) + '" target="_blank" rel="noopener">' + ik('wa') + 'WhatsApp</a>' : '') + (k.email ? '<a class="btn" href="mailto:' + e(k.email) + '">' + ik('pesan') + 'Email</a>' : '') + '<button type="button" class="btn hitam" data-tutup>Tutup</button>';
      qs('#simpan-k', l.el).onclick = function () { var f = qs('#form-kontak', l.el), x = ADM.ambil(f); ADM.simpan(this, 'crm.save', { id: k.id, wa: x.wa, email: x.email, tag: x.tag.split(',').map(function (s) { return s.trim(); }), catatan: x.catatan, optOut: x.optOut }, { form: f, buang: /^crm\.|^adm\.member/ }).catch(function () { }); };
      qs('#catat-int', l.el).onclick = function () { var f = qs('#form-int', l.el), x = ADM.ambil(f); ADM.simpan(this, 'crm.interaksi', { kontakId: k.id, kanal: x.kanal, ringkasan: x.ringkasan }, { form: f, buang: /^crm\./, muatUlang: false }).then(function () { l.tutup(); detailKontak(id); }).catch(function () { }); };
    }).catch(function (er) { l.isi.innerHTML = MR.UI.kosong('Gagal memuat', er.message); });
  }
  function importKontak() {
    var rows = [];
    var m = MR.UI.modal({ judul: 'Import Kontak CSV', sub: 'Kolom: nama, wa, email, segmen, tag', isi: '<label class="kartu pad" style="display:block;border:2px dashed var(--garis-emas-kuat);text-align:center;cursor:pointer">' + ik('upload', 'besar') + '<b style="display:block;margin-top:8px">Pilih file CSV</b><small class="redup">Kontak luar app: calon jamaah, peserta seminar, dll.</small><input type="file" accept=".csv,text/csv" id="csv-k" hidden></label><div id="hasil-csv" style="margin-top:12px"></div>',
      kaki: '<button type="button" class="btn" id="tpl-k">' + ik('unduh') + 'Template CSV</button><button type="button" class="btn hitam" id="ok-ik" disabled>Import</button>' });
    qs('#tpl-k', m.el).onclick = function () { ADM.unduh('template_kontak.csv', '﻿nama,wa,email,segmen,tag\r\nBapak Contoh,081234567890,contoh@example.com,Prospek,seminar-nov\r\n'); };
    qs('#csv-k', m.el).onchange = function () {
      var fl = this.files[0]; if (!fl) return; var rd = new FileReader();
      rd.onload = function () { rows = bacaCSV(rd.result).map(function (o) { return { nama: o.nama || o.Nama, wa: o.wa || o.WA || o.whatsapp || o.WhatsApp, email: o.email || o.Email, segmen: o.segmen || o.Segmen, tag: o.tag || o.Tag }; }); qs('#hasil-csv', m.el).innerHTML = '<span class="chip ok">' + rows.length + ' baris terbaca</span>'; qs('#ok-ik', m.el).disabled = !rows.length; };
      rd.readAsText(fl);
    };
    qs('#ok-ik', m.el).onclick = function () { ADM.simpan(this, 'crm.import', { rows: rows }, { modal: m, buang: /^crm\./ }).catch(function () { }); };
  }

  /* =================== ATURAN LAPOR & WAKTU =================== */
  MR.Router.daftar('aturan', {
    judul: 'Aturan Lapor & Waktu', kerangka: 'tabel',
    render: function (ctx) {
      return API.Q('adm.pengaturan.get', {}, { segar: 30000 }).then(function (d) {
        if (ctx.basi()) return;
        var s = d.nilai, sup = ADM.me && ADM.me.super, st = ctx.st;
        st.form = st.form || d.form.map(function (x) { return Object.assign({}, x); });
        var mode = s.MODE_BATAS_LAPOR || 'HARI_SAMA', valid = s.MODE_VALIDASI || 'TANDAI';
        ctx.el.innerHTML = ADM.kepala('Pengaturan', 'Aturan Lapor &amp; Waktu', 'Jam tayang normal, batas waktu lapor, validasi viewers, akses member, dan pertanyaan tambahan di form laporan.',
          sup ? '<button type="button" class="btn emas tinggi" data-a="simpan">' + ik('cek-bulat') + 'Simpan Aturan</button>' : '<span class="chip">Hanya Superadmin yang dapat mengubah</span>') +
          '<form id="form-aturan" onsubmit="return false"><div class="grid g2">' +
          '<section class="kartu pad masuk"><h2 style="font-size:17px">' + ik('jam') + ' Jam Tayang Normal</h2><p class="redup" style="font-size:12.5px;margin:4px 0 14px">Posting di luar jam ini tetap diterima, namun ditandai <b>Perlu Perhatian</b>.</p><div class="form">' +
          ADM.fld('Mulai', ADM.inp('JAM_UPLOAD_MULAI', s.JAM_UPLOAD_MULAI, 'type="time"'), 'JAM_UPLOAD_MULAI', 'l3') + ADM.fld('Selesai', ADM.inp('JAM_UPLOAD_SELESAI', s.JAM_UPLOAD_SELESAI, 'type="time"'), 'JAM_UPLOAD_SELESAI', 'l3') + '</div></section>' +
          '<section class="kartu pad masuk-2"><h2 style="font-size:17px">' + ik('pasir') + ' Batas Waktu Lapor</h2><p class="redup" style="font-size:12.5px;margin:4px 0 14px">Setelah batas ini, member tidak bisa lapor / lapor ulang (admin tetap bisa input manual).</p><div class="form">' +
          '<div class="fld"><label>Mode batas</label><div class="seg"><span class="pil"></span><button type="button" data-a="mode" data-m="HARI_SAMA" class="' + (mode === 'HARI_SAMA' ? 'aktif' : '') + '">Hari yang sama</button><button type="button" data-a="mode" data-m="HARI_BERIKUTNYA" class="' + (mode === 'HARI_BERIKUTNYA' ? 'aktif' : '') + '">Hari berikutnya</button></div><input type="hidden" name="MODE_BATAS_LAPOR" value="' + mode + '"></div>' +
          ADM.fld('Jam batas lapor', ADM.inp('JAM_BATAS_LAPOR', s.JAM_BATAS_LAPOR, 'type="time"'), 'JAM_BATAS_LAPOR', 'l3') + '</div></section>' +
          '<section class="kartu pad masuk-3"><h2 style="font-size:17px">' + ik('mata') + ' Validasi Viewers</h2><div class="form" style="margin-top:12px">' + ADM.fld('Minimal viewers', ADM.inp('MIN_VIEWERS', s.MIN_VIEWERS, 'type="number" min="0"'), 'MIN_VIEWERS', 'l2') +
          '<div class="fld l4"><label>Bila di bawah minimal</label><div class="seg"><span class="pil"></span><button type="button" data-a="valid" data-m="TANDAI" class="' + (valid === 'TANDAI' ? 'aktif' : '') + '">Tandai (tetap terima)</button><button type="button" data-a="valid" data-m="BLOKIR" class="' + (valid === 'BLOKIR' ? 'aktif' : '') + '">Blokir (tolak sistem)</button></div><input type="hidden" name="MODE_VALIDASI" value="' + valid + '"></div>' +
          ADM.fld('Target laporan / hari', ADM.inp('TARGET_HARIAN', s.TARGET_HARIAN, 'type="number" min="1"'), 'TARGET_HARIAN', 'l3', 'Garis target di grafik dashboard.') + '</div></section>' +
          '<section class="kartu pad masuk-4"><h2 style="font-size:17px">' + ik('perisai') + ' Akses Member &amp; Klaim</h2>' +
          '<label class="baris-pengaturan"><span><b>Verifikasi 4 digit WA saat masuk</b><small>Setelah memilih nama, member wajib mengetik 4 digit terakhir nomor WA-nya. Mencegah orang lain masuk dengan nama Anda.</small></span>' + ADM.saklar('AKSES_VERIFIKASI_4DIGIT', /^YA$/i.test(s.AKSES_VERIFIKASI_4DIGIT)) + '</label>' +
          '<div class="form" style="margin-top:6px">' + ADM.fld('Batas klaim / member / bulan', ADM.inp('BATAS_KLAIM_BULANAN', s.BATAS_KLAIM_BULANAN, 'type="number" min="0"'), 'BATAS_KLAIM_BULANAN', 'l3', '0 = tanpa batas') +
          ADM.fld('Bonus member baru (poin)', ADM.inp('BONUS_GABUNG', s.BONUS_GABUNG, 'type="number" min="0"'), 'BONUS_GABUNG', 'l3') + '</div></section></div></form>' +
          '<section class="kartu masuk-4" style="margin-top:16px"><div style="display:flex;justify-content:space-between;align-items:center;padding:18px 20px 8px;gap:10px;flex-wrap:wrap"><div><h2 style="font-size:17px">' + ik('papan') + ' Pertanyaan Tambahan di Form Laporan</h2><p class="redup" style="font-size:12.5px">Tampil di bottom sheet lapor member; jawaban tersimpan di kolom <b>Jawaban_Tambahan</b>.</p></div>' +
          (sup ? '<button type="button" class="btn kecil" data-a="tambahF">' + ik('plus') + 'Tambah Pertanyaan</button>' : '') + '</div>' +
          ADM.tabel(['#', 'Label pertanyaan', 'Tipe', 'Opsi (pisah |)', 'Wajib', 'Aktif', ''], st.form.map(function (x, i) {
            return '<tr>' + ADM.td('#', '<b>' + (i + 1) + '</b>') + ADM.td('Label', '<input class="inp" data-fi="' + i + '" data-k="label" value="' + e(x.label) + '">', 'utama-m') +
              ADM.td('Tipe', '<select class="inp" data-fi="' + i + '" data-k="tipe">' + [['teks', 'Teks'], ['angka', 'Angka'], ['pilihan', 'Pilihan'], ['ya_tidak', 'Ya / Tidak'], ['link', 'Link']].map(function (o) { return '<option value="' + o[0] + '"' + (x.tipe === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>') +
              ADM.td('Opsi', '<input class="inp" data-fi="' + i + '" data-k="opsi" value="' + e(x.opsi) + '" placeholder="A|B|C">') +
              ADM.td('Wajib', '<input type="checkbox" class="cekbox" data-fi="' + i + '" data-k="wajib"' + (x.wajib ? ' checked' : '') + '>') + ADM.td('Aktif', '<input type="checkbox" class="cekbox" data-fi="' + i + '" data-k="aktif"' + (x.aktif ? ' checked' : '') + '>') +
              ADM.td('', '<div style="display:flex;gap:4px"><button type="button" class="btn ikon kecil hantu" data-a="naikF" data-i="' + i + '">' + ik('atas') + '</button><button type="button" class="btn ikon kecil hantu" data-a="hapusF" data-i="' + i + '">' + ik('hapus') + '</button></div>') + '</tr>';
          }), 'Belum ada pertanyaan tambahan') + '</section>';
        var f = qs('#form-aturan', ctx.el);
        function ambilFormF() { qsa('[data-fi]', ctx.el).forEach(function (i) { var x = st.form[i.dataset.fi]; if (x) x[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value; }); }
        if (!sup) qsa('input, select', ctx.el).forEach(function (i) { i.disabled = true; });
        ctx.aksi({
          mode: function (t) { qs('[name=MODE_BATAS_LAPOR]', f).value = t.dataset.m; qsa('[data-a=mode]', f).forEach(function (b) { b.classList.toggle('aktif', b === t); }); pilSeg(f); },
          valid: function (t) { qs('[name=MODE_VALIDASI]', f).value = t.dataset.m; qsa('[data-a=valid]', f).forEach(function (b) { b.classList.toggle('aktif', b === t); }); pilSeg(f); },
          tambahF: function () { ambilFormF(); st.form.push({ id: '', label: 'Pertanyaan baru', tipe: 'teks', opsi: '', wajib: false, aktif: true }); MR.Router.tampilkan({ diam: true }); },
          hapusF: function (t) { ambilFormF(); st.form.splice(Number(t.dataset.i), 1); MR.Router.tampilkan({ diam: true }); },
          naikF: function (t) { ambilFormF(); var i = Number(t.dataset.i); if (i > 0) { var x = st.form[i]; st.form[i] = st.form[i - 1]; st.form[i - 1] = x; } MR.Router.tampilkan({ diam: true }); },
          simpan: function (t) {
            ambilFormF(); var x = ADM.ambil(f), nilai = {};
            ['JAM_UPLOAD_MULAI', 'JAM_UPLOAD_SELESAI', 'MODE_BATAS_LAPOR', 'JAM_BATAS_LAPOR', 'MIN_VIEWERS', 'MODE_VALIDASI', 'TARGET_HARIAN', 'BATAS_KLAIM_BULANAN', 'BONUS_GABUNG'].forEach(function (k) { nilai[k] = x[k]; });
            nilai.AKSES_VERIFIKASI_4DIGIT = x.AKSES_VERIFIKASI_4DIGIT ? 'YA' : 'TIDAK';
            MR.UI.kerja(t, function () { return API.T('adm.pengaturan.simpan', { nilai: nilai }).then(function () { return API.T('adm.form.simpan', { fields: st.form }); }); }, { form: f }).then(function () {
              st.form = null; API.Cache.buang(/^adm\.|^member\.|^pub\./); MR.UI.toast('Aturan lapor & form laporan tersimpan.', 'ok'); MR.Router.muatUlang();
            }).catch(function () { });
          }
        });
        ctx.nanti(function () { pilSeg(ctx.el); });
      });
    }
  });

  /* =================== PUSAT WHATSAPP (Blast · Antrean · Konfigurasi) =================== */
  MR.Router.daftar('wa', {
    judul: 'Pusat WhatsApp', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.tab = ctx.q.tab || st.tab || 'blast'; if (ctx.q.tab) history.replaceState(null, '', '#/wa');
      var tabs = '<div class="tab-hitung" style="display:inline-flex;margin-bottom:16px">' + [['blast', 'Blast WhatsApp', 'toa'], ['antrean', 'Antrean & Riwayat', 'riwayat'], ['konfig', 'Konfigurasi', 'atur']].filter(function (t) { return t[0] !== 'konfig' || (ADM.me && ADM.me.super); })
        .map(function (t) { return '<button type="button" data-a="tab" data-t="' + t[0] + '" class="' + (st.tab === t[0] ? 'aktif' : '') + '">' + ik(t[2]) + t[1] + '</button>'; }).join('') + '</div>';
      var kepala = ADM.kepala('Pengaturan', 'Pusat WhatsApp &amp; Notifikasi', 'Notifikasi otomatis (laporan disetujui/ditolak, bonus, klaim, pengingat harian + Magic Link) dan blast per batch 10/20/50 via gateway Fonnte.');
      if (st.tab === 'antrean') return tabAntrean(ctx, kepala + tabs);
      if (st.tab === 'konfig') return tabKonfig(ctx, kepala + tabs);
      return tabBlast(ctx, kepala + tabs);
    }
  });
  function tabBlast(ctx, atas) {
    var st = ctx.st; if (W.__penerimaBlast && ctx.q.tab) st.sumber = 'terpilih'; if (st.sumber === 'terpilih' && !W.__penerimaBlast) st.sumber = 'crm'; st.sumber = st.sumber || 'crm'; st.ukuran = st.ukuran || 20; st.pesan = st.pesan == null ? 'Assalamu\'alaikum {nama} 🌙\nMateri syiar hari ini sudah tersedia. Yuk unduh, posting di WA Story, lalu lapor di portal:\n{link}\n\nJazakallahu khairan — {institusi}' : st.pesan;
    var aud = { sumber: st.sumber === 'terpilih' ? 'crm' : st.sumber, manual: st.manual || '' };
    return Promise.all([API.Q('wa.audience', aud, { segar: 60000 }), API.Q('wa.blastList', {}, { segar: 15000 })]).then(function (res) {
      if (ctx.basi()) return;
      var a = res[0], bl = res[1].rows, terpilih = W.__penerimaBlast;
      var rows = st.sumber === 'terpilih' && terpilih ? a.rows.filter(function (r) { return terpilih.indexOf(r.id) > -1; }) : a.rows;
      var kirim = rows.filter(function (r) { return r.valid && !r.ganda && !r.optOut && (!st.hanyaWA || r.statusWA === 'Terdaftar'); });
      var jedaRata = (function (j) { var p = String(st.jeda || '5').split('-').map(Number); return p.length > 1 ? (p[0] + p[1]) / 2 : p[0] || 5; })(), nb = Math.ceil(kirim.length / st.ukuran);
      var contoh = rows[0] || { nama: 'Ahmad Hidayat' }, isiPrev = st.pesan.replace(/\{nama\}/g, contoh.nama).replace(/\{link\}/g, 'https://…/?m=SHB-0007.xxxx').replace(/\{institusi\}/g, 'SHAHIB IbadTour').replace(/\{app\}/g, 'Reward Reels');
      var aktif = bl.filter(function (b) { return b.status === 'Berjalan'; })[0];
      ctx.el.innerHTML = atas + (aktif ? '<section class="kartu pad masuk" style="margin-bottom:16px;box-shadow:inset 3px 0 0 var(--emas),var(--bayang-1)"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center"><div><span class="chip diproses">Blast berjalan</span><h3 style="margin-top:8px">' + e(aktif.judul) + '</h3><small class="redup">' + aktif.terkirim + ' terkirim · ' + aktif.gagal + ' gagal · ' + aktif.sisa + ' sisa · batch ' + aktif.ukuran + ' · jeda ' + e(aktif.jeda) + ' dtk</small></div>' +
        '<div style="display:flex;gap:8px"><button type="button" class="btn emas" data-a="batch" data-id="' + e(aktif.id) + '">' + ik('play') + 'Kirim Batch Berikutnya</button><button type="button" class="btn bahaya" data-a="stop" data-id="' + e(aktif.id) + '">Hentikan</button></div></div>' +
        '<div class="progres-blast" style="margin-top:12px"><i style="transform:scaleX(' + aktif.persen / 100 + ')"></i></div><small class="redup" style="display:block;margin-top:8px">Server tetap mengirim 1 batch/menit walau halaman ini ditutup.</small></section>' : '') +
        '<div class="grid g2" style="align-items:start"><section class="kartu pad masuk"><h2 style="font-size:17px">1. Pilih Sasaran</h2><div class="chips bungkus" style="margin:12px 0">' + [['crm', 'Semua kontak CRM'], ['belum_lapor', 'Member belum lapor hari ini'], ['manual', 'Tempel nomor manual']].concat(terpilih ? [['terpilih', terpilih.length + ' kontak terpilih']] : []).map(function (x) {
          return '<button type="button" data-a="sumber" data-s="' + x[0] + '" class="' + (st.sumber === x[0] ? 'aktif' : '') + '">' + x[1] + '</button>'; }).join('') + '</div>' +
        (st.sumber === 'manual' ? '<div class="fld"><textarea class="inp" id="manual" rows="5" placeholder="081234567890|Nama Penerima (satu per baris)">' + e(st.manual || '') + '</textarea><button type="button" class="btn kecil" data-a="muatManual" style="margin-top:8px">' + ik('users') + 'Muat Penerima</button></div>' : '') +
        '<div class="chip-var" style="margin:10px 0"><span class="chip biasa">Total ' + a.ringkas.total + '</span><span class="chip ok">Valid ' + a.ringkas.valid + '</span><span class="chip ditolak">Tidak valid ' + a.ringkas.tidakValid + '</span><span class="chip menunggu">Ganda ' + a.ringkas.ganda + '</span><span class="chip">Opt-out ' + a.ringkas.optOut + '</span><span class="chip disetujui">✓ WA ' + a.ringkas.terdaftarWA + '</span></div>' +
        '<label style="display:flex;gap:8px;align-items:center;font-size:13px;margin-bottom:10px"><input type="checkbox" class="cekbox" data-a="hanyaWA"' + (st.hanyaWA ? ' checked' : '') + '> Kirim hanya ke nomor terdeteksi WhatsApp</label>' +
        '<button type="button" class="btn kecil" data-a="deteksi">' + ik('pindai') + 'Deteksi Nomor WA</button>' +
        '<div class="kartu" style="margin-top:12px;max-height:340px;overflow:auto">' + ADM.tabel(['Nama', 'Nomor', 'WA'], rows.slice(0, 200).map(function (r) {
          return '<tr style="' + (!r.valid || r.ganda || r.optOut ? 'opacity:.45' : '') + '">' + ADM.td('Nama', '<b>' + e(r.nama) + '</b>' + (r.optOut ? ' <small class="redup">opt-out</small>' : '') + (r.ganda ? ' <small class="redup">ganda</small>' : ''), 'utama-m') + ADM.td('Nomor', '<span class="mono">' + e(r.hp || '—') + '</span>') + ADM.td('WA', waBadge(r.statusWA)) + '</tr>';
        }), 'Belum ada penerima') + '</div></section>' +
        '<section class="kartu pad masuk-2"><h2 style="font-size:17px">2. Tulis Pesan</h2><div class="form" style="margin-top:12px">' + ADM.fld('Judul internal', ADM.inp('judul', st.judul || 'Pengingat syiar ' + F.tgl(F.hariIniWIB())), 'judul') +
        '<div class="fld" data-k="pesan"><label>Isi pesan</label><div class="chip-var">' + ['{nama}', '{link}', '{institusi}', '{app}'].map(function (v) { return '<button type="button" data-a="var" data-v="' + v + '">' + v + '</button>'; }).join('') + '</div><textarea class="inp" id="pesan" rows="7">' + e(st.pesan) + '</textarea><span class="galat"></span></div>' +
        '<div class="fld"><span class="label-kecil">Pratinjau (penerima pertama)</span><div class="wa-preview"><div class="gel">' + e(isiPrev) + '<small>' + F.jamWIB() + ' ✓✓</small></div></div></div>' +
        '<div class="fld l3"><label>3. Ukuran batch</label><div class="seg-batch">' + [10, 20, 50].map(function (n) { return '<button type="button" data-a="ukuran" data-n="' + n + '" class="' + (st.ukuran === n ? 'aktif' : '') + '">' + n + '</button>'; }).join('') + '</div></div>' +
        ADM.fld('Jeda antarpesan (detik)', ADM.inp('jeda', st.jeda || '5', 'id="jeda" placeholder="5 atau 3-8"'), 'jeda', 'l3') +
        '<div class="fld"><div class="peringatan-dup" style="background:var(--isian);color:var(--tinta-2)">' + ik('info') + '<span><b>' + kirim.length + ' penerima → ' + nb + ' batch</b> · estimasi ±' + Math.max(1, Math.round(kirim.length * jedaRata / 60)) + ' menit. Tips anti-banned: mulai batch 10, jeda acak ≥ 5 detik, nomor pengirim "hangat".</span></div></div>' +
        '<div class="fld"><button type="button" class="btn emas tinggi" data-a="mulai"' + (kirim.length ? '' : ' disabled') + '>' + ik('rocket') + 'Mulai Blast (' + kirim.length + ' nomor)</button></div></div></section></div>' +
        '<section class="kartu masuk-3" style="margin-top:16px"><div style="padding:16px 20px 6px"><h2 style="font-size:17px">' + ik('riwayat') + ' Riwayat Blast</h2></div>' + ADM.tabel(['Judul', 'Sasaran', 'Batch · Jeda', 'Progres', 'Status', ''], bl.map(function (b) {
          return '<tr>' + ADM.td('Judul', '<b>' + e(b.judul) + '</b><br><small class="redup">' + e(F.tglJam(b.tgl)) + ' · ' + e(b.oleh) + '</small>', 'utama-m') + ADM.td('Sasaran', '<small>' + e(b.sasaran || '-') + '</small>') + ADM.td('Batch', b.ukuran + ' · ' + e(b.jeda) + ' dtk') +
            ADM.td('Progres', '<div style="min-width:120px"><div class="progres-blast"><i style="transform:scaleX(' + b.persen / 100 + ')"></i></div><small class="redup">' + b.terkirim + '/' + b.total + ' · gagal ' + b.gagal + '</small></div>') + ADM.td('Status', ADM.chip(b.status)) +
            ADM.td('', b.status === 'Berjalan' ? '<button type="button" class="btn kecil" data-a="batch" data-id="' + e(b.id) + '">Kirim batch</button>' : '') + '</tr>';
        }), 'Belum ada blast') + '</section>';
      function ambilPesan() { st.pesan = qs('#pesan', ctx.el).value; st.jeda = qs('#jeda', ctx.el).value; st.judul = qs('[name=judul]', ctx.el).value; }
      ctx.aksi({
        tab: function (t) { st.tab = t.dataset.t; MR.Router.muatUlang(); },
        sumber: function (t) { ambilPesan(); st.sumber = t.dataset.s; if (st.sumber !== 'terpilih') W.__penerimaBlast = null; MR.Router.muatUlang(); },
        muatManual: function () { ambilPesan(); st.manual = qs('#manual', ctx.el).value; MR.Router.muatUlang(); },
        hanyaWA: function (t) { ambilPesan(); st.hanyaWA = t.checked; MR.Router.tampilkan({ diam: true }); },
        ukuran: function (t) { ambilPesan(); st.ukuran = Number(t.dataset.n); MR.Router.tampilkan({ diam: true }); },
        var: function (t) { var ta = qs('#pesan', ctx.el), p = ta.selectionStart || ta.value.length; ta.value = ta.value.slice(0, p) + t.dataset.v + ta.value.slice(p); ta.focus(); },
        deteksi: function (t) {
          var nomor = rows.filter(function (r) { return r.valid && !r.statusWA; }).map(function (r) { return r.hp; });
          if (!nomor.length) { MR.UI.toast('Semua nomor sudah dicek.', 'info'); return; }
          var i = 0, total = nomor.length;
          (function lanjut() {
            if (i >= total) { MR.UI.toast('Deteksi selesai: ' + total + ' nomor dicek.', 'ok'); API.Cache.buang(/^wa\.|^crm\./); MR.Router.muatUlang(); return; }
            t.innerHTML = ik('pindai') + 'Mengecek ' + Math.min(total, i + 50) + '/' + total + '…'; t.classList.add('memuat');
            API.panggil('wa.validate', { nomor: nomor.slice(i, i + 50) }).then(function () { i += 50; lanjut(); }).catch(function (er) { t.classList.remove('memuat'); t.innerHTML = ik('pindai') + 'Deteksi Nomor WA'; MR.UI.galat(er); });
          })();
        },
        mulai: function (t) {
          ambilPesan();
          if (!st.pesan.trim()) { MR.UI.tandaiGalat(ctx.el, { pesan: 'Tulis isi pesan' }); return; }
          MR.UI.konfirmasi({ judul: 'Mulai blast ' + kirim.length + ' nomor?', pesan: nb + ' batch × ' + st.ukuran + ' pesan, jeda ' + st.jeda + ' detik. Blast bisa dihentikan kapan saja.', ok: 'Mulai Blast' }).then(function (ya) {
            if (!ya) return;
            ADM.simpan(t, 'wa.blastCreate', { judul: st.judul, pesan: st.pesan, ukuranBatch: st.ukuran, jeda: st.jeda, sasaran: st.sumber === 'belum_lapor' ? 'Member belum lapor hari ini' : st.sumber === 'manual' ? 'Nomor manual' : st.sumber === 'terpilih' ? 'Kontak CRM terpilih' : 'Semua kontak CRM',
              penerima: kirim.map(function (r) { return { hp: r.hp, nama: r.nama, ref: r.ref || '' }; }) }, { buang: /^wa\.|^notif\./ }).then(function () { W.__penerimaBlast = null; }).catch(function () { });
          });
        },
        batch: function (t) { ADM.simpan(t, 'wa.blastProcess', { blastId: t.dataset.id }, { buang: /^wa\.|^notif\.|^crm\./, toast: false }).then(function (h) { MR.UI.toast(h.blast ? h.blast.terkirim + '/' + h.blast.total + ' terkirim' : (h.proses.info || 'Batch diproses'), 'ok'); }).catch(function () { }); },
        stop: function (t) { MR.UI.konfirmasi({ judul: 'Hentikan blast?', pesan: 'Pesan yang belum terkirim akan dibatalkan.', ok: 'Hentikan', bahaya: true }).then(function (ya) { if (ya) ADM.simpan(t, 'wa.blastStop', { blastId: t.dataset.id }, { buang: /^wa\.|^notif\./ }).catch(function () { }); }); }
      });
    });
  }
  function tabAntrean(ctx, atas) {
    var st = ctx.st;
    return API.Q('notif.queue', { status: st.status || '', kanal: st.kanal || '' }, { segar: 15000 }).then(function (d) {
      if (ctx.basi()) return;
      var r = d.ringkas, sup = ADM.me && ADM.me.super;
      ctx.el.innerHTML = atas + '<div class="grid g4 kpi-baris" style="margin-bottom:14px">' + ADM.kpi({ label: 'Menunggu', nilai: r.Antri || 0, ikon: 'pasir', kelas: 'masuk' }) + ADM.kpi({ label: 'Terkirim', nilai: r.Terkirim || 0, ikon: 'cek-bulat', kelas: 'hijau masuk-2' }) +
        ADM.kpi({ label: 'Gagal', nilai: r.Gagal || 0, ikon: 'x-bulat', kelas: 'peringatan masuk-3' }) + ADM.kpi({ label: 'Dibatalkan', nilai: r.Batal || 0, ikon: 'larang', kelas: 'masuk-4' }) + '</div>' +
        '<section class="kartu bar-filter" style="margin-bottom:12px">' + ADM.sel('status', [['', 'Semua status'], ['Antri', 'Antri'], ['Terkirim', 'Terkirim'], ['Gagal', 'Gagal'], ['Batal', 'Batal']], st.status || '', 'data-f="status"') +
        ADM.sel('kanal', [['', 'Semua kanal'], ['WA', 'WhatsApp'], ['EMAIL', 'Email']], st.kanal || '', 'data-f="kanal"') + '<span class="tumbuh"></span><button type="button" class="btn" data-a="proses">' + ik('kirim') + 'Proses Sekarang</button>' + (sup ? '<button type="button" class="btn" data-a="ulang">' + ik('ulang') + 'Ulangi yang Gagal</button>' : '') + '</section>' +
        '<section class="kartu">' + ADM.tabel(['Waktu', 'Kanal', 'Tujuan', 'Event', 'Pesan', 'Status'], d.rows.map(function (x) {
          return '<tr>' + ADM.td('Waktu', '<small>' + e(F.tglJam(x.dikirim || x.dibuat)) + '</small>') + ADM.td('Kanal', '<span class="chip ' + (x.kanal === 'WA' ? 'ok' : 'diproses') + '">' + e(x.kanal) + '</span>') +
            ADM.td('Tujuan', '<b>' + e(x.nama) + '</b><br><small class="mono">' + e(x.tujuan) + '</small>', 'utama-m') + ADM.td('Event', '<small>' + e(x.event) + '</small>') + ADM.td('Pesan', '<small class="redup">' + e(x.pesan) + '…</small>') +
            ADM.td('Status', ADM.chip(x.status) + (x.respon && x.status !== 'Terkirim' ? '<br><small class="redup">' + e(x.respon) + '</small>' : '')) + '</tr>';
        }), 'Antrean kosong. Aktifkan WhatsApp di tab Konfigurasi agar notifikasi otomatis terkirim.') + '</section>';
      ctx.aksi({
        tab: function (t) { st.tab = t.dataset.t; MR.Router.muatUlang(); },
        proses: function (t) { ADM.simpan(t, 'notif.processNow', {}, { buang: /^notif\.|^wa\./, toast: false }).then(function (h) { MR.UI.toast((h.wa || 0) + ' WA & ' + (h.email || 0) + ' email terkirim. ' + (h.info || ''), 'ok'); }).catch(function () { }); },
        ulang: function (t) { ADM.simpan(t, 'notif.retry', {}, { buang: /^notif\./ }).catch(function () { }); }
      });
      ctx.on('change', 'select[data-f]', function (t) { st[t.dataset.f] = t.value; MR.Router.muatUlang(); });
    });
  }
  function tabKonfig(ctx, atas) {
    return API.Q('notif.config', {}, { segar: 30000 }).then(function (c) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = atas + '<form id="form-wa" onsubmit="return false"><div class="grid g2" style="align-items:start">' +
        '<section class="kartu pad masuk"><h2 style="font-size:17px">' + ik('wa') + ' WhatsApp (Fonnte)</h2>' +
        '<label class="saklar-besar' + (c.waAktif ? ' on' : '') + '" style="margin-top:12px;cursor:pointer">' + ADM.saklar('waAktif', c.waAktif) + '<span><b>Notifikasi WhatsApp ' + (c.waAktif ? 'AKTIF' : 'NONAKTIF') + '</b><small style="display:block;color:var(--redup);font-size:12px">Saklar utama semua pesan WA otomatis &amp; blast.</small></span></label>' +
        '<div class="form" style="margin-top:14px">' + ADM.fld('Token Fonnte', '<input class="inp" type="password" name="token" autocomplete="off" placeholder="' + e(c.tokenAda ? c.token + ' (tersimpan aman)' : 'Tempel token dari fonnte.com → Device') + '">', 'token', '', 'Disimpan di Script Properties, tidak pernah dikirim ke browser. Kosongkan = tidak diubah.') +
        '<div class="fld"><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn kecil" data-a="perangkat">' + ik('hp') + 'Cek Perangkat</button><input class="inp" id="no-tes" placeholder="08… nomor tes" style="flex:1;min-width:140px;height:38px"><button type="button" class="btn kecil" data-a="tesWA">' + ik('kirim') + 'Kirim Tes WA</button>' + (c.tokenAda ? '<button type="button" class="btn hantu kecil" data-a="hapusToken" style="color:var(--bahaya)">Hapus token</button>' : '') + '</div><div id="info-perangkat"></div></div>' +
        '<div class="fld l3"><label>Batch default</label>' + ADM.sel('batchDefault', [[10, '10'], [20, '20'], [50, '50']], c.batchDefault) + '</div>' + ADM.fld('Jeda (detik)', ADM.inp('jeda', c.jeda), 'jeda', 'l3') +
        ADM.fld('Nomor WA admin (penerima klaim baru)', ADM.inp('adminWA', c.adminWA), 'adminWA', 'l4') + '<div class="fld l2"><label>Deteksi WA otomatis</label><div style="height:46px;display:flex;align-items:center">' + ADM.saklar('deteksiOtomatis', c.deteksiOtomatis) + '</div></div>' +
        '<div class="fld"><label class="baris-pengaturan" style="padding:0"><span><b>Pengingat harian + Magic Link</b><small>Setiap hari pada jam berikut, member yang belum lapor menerima materi hari ini + link masuk portal.</small></span>' + ADM.saklar('pengingatAktif', c.pengingatAktif) + '</label></div>' +
        ADM.fld('Jam pengingat', ADM.inp('pengingatJam', c.pengingatJam, 'type="time"'), 'pengingatJam', 'l3') + '</div></section>' +
        '<section class="kartu pad masuk-2"><h2 style="font-size:17px">' + ik('pesan') + ' Email</h2>' +
        '<label class="saklar-besar' + (c.emailAktif ? ' on' : '') + '" style="margin-top:12px;cursor:pointer">' + ADM.saklar('emailAktif', c.emailAktif) + '<span><b>Notifikasi Email ' + (c.emailAktif ? 'AKTIF' : 'NONAKTIF') + '</b><small style="display:block;color:var(--redup);font-size:12px">Sisa kuota hari ini: ' + (c.kuotaEmail == null ? '-' : c.kuotaEmail) + ' email (Gmail ±100/hari).</small></span></label>' +
        '<div class="form" style="margin-top:14px">' + ADM.fld('Nama pengirim', ADM.inp('namaPengirim', c.namaPengirim), 'namaPengirim') +
        '<div class="fld"><div style="display:flex;gap:8px"><input class="inp" id="email-tes" placeholder="email@contoh.com" style="height:38px"><button type="button" class="btn kecil" data-a="tesEmail">' + ik('kirim') + 'Kirim Tes Email</button></div></div>' +
        '<div class="fld"><div class="peringatan-dup" style="background:var(--isian);color:var(--tinta-2)">' + ik('info') + '<span>URL portal untuk {link}: <b>' + e(c.appUrl || 'belum diatur (Tampilan & Klasemen)') + '</b><br>Pekerja latar (trigger 1 menit): <b style="color:' + (c.trigger ? 'var(--ok)' : 'var(--bahaya)') + '">' + (c.trigger ? 'aktif' : 'belum aktif — simpan konfigurasi ini') + '</b></span></div></div></div></section></div>' +
        '<section class="kartu masuk-3" style="margin-top:16px"><div style="padding:16px 20px 6px"><h2 style="font-size:17px">' + ik('slider') + ' Matriks Notifikasi Otomatis</h2><p class="redup" style="font-size:12.5px">Pilih event mana yang dikirim lewat WA / Email, dan ubah isi templatnya. Variabel: {nama} {link} {institusi} {app} + variabel event.</p></div>' +
        ADM.tabel(['Event', 'WhatsApp', 'Email', ''], c.matriks.map(function (m, i) {
          return '<tr>' + ADM.td('Event', '<b>' + e(m.label) + '</b><br><small class="mono redup">' + e(m.kode) + '</small><div class="mtx-edit" id="mtx-' + i + '" hidden style="margin-top:10px"><input class="inp" data-mx="' + i + '" data-k="subjek" value="' + e(m.subjek) + '" placeholder="Subjek email"><textarea class="inp" data-mx="' + i + '" data-k="pesan" rows="5" style="margin-top:8px">' + e(m.pesan) + '</textarea>' +
            '<button type="button" class="btn hantu kecil" data-a="bawaan" data-i="' + i + '">↺ Kembalikan bawaan</button></div>', 'utama-m') +
            ADM.td('WA', '<input type="checkbox" class="cekbox" data-mx="' + i + '" data-k="wa"' + (m.wa ? ' checked' : '') + (c.waAktif ? '' : ' title="Saklar WA utama mati"') + '>') + ADM.td('Email', '<input type="checkbox" class="cekbox" data-mx="' + i + '" data-k="email"' + (m.email ? ' checked' : '') + '>') +
            ADM.td('', '<button type="button" class="btn kecil" data-a="ubahMx" data-i="' + i + '">' + ik('edit') + 'Ubah</button>') + '</tr>';
        })) + '</section><div style="display:flex;justify-content:flex-end;margin-top:16px"><button type="button" class="btn emas tinggi" data-a="simpan">' + ik('cek-bulat') + 'Simpan Konfigurasi</button></div></form>';
      var f = qs('#form-wa', ctx.el);
      ctx.aksi({
        tab: function (t) { ctx.st.tab = t.dataset.t; MR.Router.muatUlang(); },
        ubahMx: function (t) { var b = qs('#mtx-' + t.dataset.i, ctx.el); b.hidden = !b.hidden; },
        bawaan: function (t) { var m = c.matriks[t.dataset.i]; qs('[data-mx="' + t.dataset.i + '"][data-k=subjek]', f).value = m.subjekDefault; qs('[data-mx="' + t.dataset.i + '"][data-k=pesan]', f).value = m.pesanDefault; },
        perangkat: function (t) { MR.UI.kerja(t, function () { return API.panggil('wa.device', {}); }).then(function (d) { qs('#info-perangkat', ctx.el).innerHTML = '<div class="peringatan-dup" style="background:var(--ok-bg);color:var(--ok);margin-top:8px">' + ik('cek-bulat') + '<span>' + e(d.nomor) + ' · <b>' + e(d.status) + '</b> · paket ' + e(d.paket) + ' · kuota ' + e(d.kuota) + ' · s.d. ' + e(d.kedaluwarsa) + '</span></div>'; }).catch(function () { }); },
        tesWA: function (t) { MR.UI.kerja(t, function () { return API.panggil('wa.test', { nomor: qs('#no-tes', ctx.el).value }); }).then(function (d) { MR.UI.toast(d._pesan, 'ok'); }).catch(function () { }); },
        tesEmail: function (t) { MR.UI.kerja(t, function () { return API.panggil('email.test', { email: qs('#email-tes', ctx.el).value }); }).then(function (d) { MR.UI.toast(d._pesan, 'ok'); }).catch(function () { }); },
        hapusToken: function (t) { MR.UI.konfirmasi({ judul: 'Hapus token Fonnte?', pesan: 'WhatsApp otomatis berhenti sampai token baru diisi.', ok: 'Hapus', bahaya: true }).then(function (ya) { if (ya) ADM.simpan(t, 'notif.configSimpan', { token: '__HAPUS__', waAktif: false }, { buang: /^notif\./ }).catch(function () { }); }); },
        simpan: function (t) {
          var x = ADM.ambil(f), mtx = {};
          c.matriks.forEach(function (m, i) { mtx[m.kode] = {}; qsa('[data-mx="' + i + '"]', f).forEach(function (el) { mtx[m.kode][el.dataset.k] = el.type === 'checkbox' ? el.checked : el.value; }); });
          var p = { waAktif: x.waAktif, emailAktif: x.emailAktif, batchDefault: Number(x.batchDefault), jeda: x.jeda, deteksiOtomatis: x.deteksiOtomatis, namaPengirim: x.namaPengirim, adminWA: x.adminWA, pengingatAktif: x.pengingatAktif, pengingatJam: x.pengingatJam, matriks: mtx };
          if (x.token) p.token = x.token;
          ADM.simpan(t, 'notif.configSimpan', p, { form: f, buang: /^notif\.|^adm\.pengaturan/ }).catch(function () { });
        }
      });
    });
  }

  /* =================== TAMPILAN & KLASEMEN (+ branding) =================== */
  /* gambar latar portal: daftar halaman yang bisa diberi gambar khusus */
  var HALAMAN_LATAR = [['MASUK', 'Masuk', 'user'], ['TUGAS', 'Tugas', 'video'], ['PERINGKAT', 'Peringkat', 'piala'], ['REWARD', 'Reward', 'hadiah'], ['RIWAYAT', 'Buku Kas', 'buku'], ['PROFIL', 'Profil', 'user-plus']];
  function barisGambar(nama, label, nilai, bantuan) {
    return ADM.fld(label, '<div class="bg-isian"><span class="bg-thumb" data-thumb="' + nama + '" aria-hidden="true"></span>' +
      ADM.inp(nama, nilai, 'placeholder="Tempel link Google Drive / https://…" autocomplete="off" spellcheck="false"') +
      '<label class="btn kecil bg-unggah" title="Unggah dari komputer/HP">' + ik('upload') + '<span>Unggah</span><input type="file" accept="image/jpeg,image/png,image/webp" data-unggah="' + nama + '" hidden></label>' +
      '<button type="button" class="btn ikon kecil hantu" data-a="kosongkanBg" data-n="' + nama + '" title="Kosongkan" aria-label="Kosongkan ' + e(label) + '">' + ik('x') + '</button></div>', nama, '', bantuan);
  }
  MR.Router.daftar('tampilan', {
    judul: 'Tampilan & Klasemen', kerangka: 'tabel',
    render: function (ctx) {
      return API.Q('adm.pengaturan.get', {}, { segar: 30000 }).then(function (d) {
        if (ctx.basi()) return;
        var s = d.nilai, sup = ADM.me && ADM.me.super, st = ctx.st; st.halPrev = st.halPrev || 'TUGAS';
        var pola = String(s.BG_POLA_OVERLAY || ''), modePola = /^tanpa$/i.test(pola) ? 'tanpa' : pola ? 'kustom' : 'bawaan';
        var gelap = s.BG_GELAP === undefined || s.BG_GELAP === '' ? 55 : Number(s.BG_GELAP);
        ctx.el.innerHTML = ADM.kepala('Pengaturan', 'Tampilan &amp; Klasemen', 'Atur leaderboard publik (privasi nama, jumlah, tier), identitas merek portal (nama, logo, warna hitam-emas), dan gambar latar setiap halaman portal member.',
          sup ? '<a class="btn" href="index.html#/peringkat" target="_blank" rel="noopener">' + ik('luar') + 'Lihat Leaderboard</a><button type="button" class="btn emas tinggi" data-a="simpan">' + ik('cek-bulat') + 'Simpan Tampilan</button>' : '') +
          '<form id="form-tampil" onsubmit="return false"><div class="grid g2" style="align-items:start"><section class="kartu pad masuk"><h2 style="font-size:17px">' + ik('piala') + ' Leaderboard Publik</h2>' +
          '<label class="baris-pengaturan"><span><b>Samarkan nama</b><small>"Ahmad Hidayat" tampil "Ahmad H.". Nomor WA &amp; email tidak pernah tampil publik.</small></span>' + ADM.saklar('LB_SAMARKAN_NAMA', /^YA$/i.test(s.LB_SAMARKAN_NAMA)) + '</label>' +
          '<label class="baris-pengaturan"><span><b>Tampilkan kota</b><small>Domisili di bawah nama.</small></span>' + ADM.saklar('LB_TAMPIL_KOTA', /^YA$/i.test(s.LB_TAMPIL_KOTA)) + '</label>' +
          '<div class="form" style="margin-top:8px">' + ADM.fld('Jumlah baris', ADM.inp('LB_JUMLAH', s.LB_JUMLAH, 'type="number" min="3"'), 'LB_JUMLAH', 'l2') + ADM.fld('Periode default', ADM.sel('LB_PERIODE_DEFAULT', [['semua', 'Semua waktu'], ['bulan', 'Bulan ini'], ['minggu', 'Minggu ini']], s.LB_PERIODE_DEFAULT), 'LB_PERIODE_DEFAULT', 'l4') +
          ADM.fld('Tier Gold mulai (poin)', ADM.inp('TIER_GOLD', s.TIER_GOLD, 'type="number"'), 'TIER_GOLD', 'l3') + ADM.fld('Tier Platinum mulai (poin)', ADM.inp('TIER_PLATINUM', s.TIER_PLATINUM, 'type="number"'), 'TIER_PLATINUM', 'l3') +
          ADM.fld('Catatan di atas daftar', ADM.area('LB_INFO', s.LB_INFO, 'rows="2"'), 'LB_INFO') + ADM.fld('Kutipan penutup', ADM.area('KUTIPAN', s.KUTIPAN, 'rows="2"'), 'KUTIPAN') + '</div></section>' +
          '<section class="kartu pad masuk-2"><h2 style="font-size:17px">' + ik('palet') + ' Branding Portal</h2><div class="form" style="margin-top:12px">' +
          ADM.fld('Nama aplikasi', ADM.inp('APP_NAMA', s.APP_NAMA), 'APP_NAMA', 'l3') + ADM.fld('Subjudul', ADM.inp('APP_SUB', s.APP_SUB), 'APP_SUB', 'l3') + ADM.fld('Nama organisasi', ADM.inp('APP_ORG', s.APP_ORG), 'APP_ORG', 'l3') +
          ADM.fld('WA admin (klaim)', ADM.inp('ADMIN_WA', s.ADMIN_WA), 'ADMIN_WA', 'l3') + ADM.fld('URL logo', ADM.inp('APP_LOGO', s.APP_LOGO), 'APP_LOGO', 'l3') + ADM.fld('URL favicon', ADM.inp('APP_FAVICON', s.APP_FAVICON), 'APP_FAVICON', 'l3') +
          ADM.fld('Warna utama (hitam)', '<input type="color" class="inp" name="WARNA_UTAMA" value="' + e(s.WARNA_UTAMA || '#0E0E10') + '" style="padding:4px">', 'WARNA_UTAMA', 'l3') + ADM.fld('Warna emas', '<input type="color" class="inp" name="WARNA_EMAS" value="' + e(s.WARNA_EMAS || '#D4AF37') + '" style="padding:4px">', 'WARNA_EMAS', 'l3') +
          ADM.fld('URL Portal Member (untuk Magic Link)', ADM.inp('APP_URL', s.APP_URL, 'placeholder="https://username.github.io/reward-reels/"'), 'APP_URL', '', 'Terisi otomatis saat admin login pertama. Ubah bila memakai domain lain.') + '</div>' +
          '<span class="label-kecil">Pratinjau header</span><div id="prev-brand" class="hero-hitam" style="margin-top:8px;padding:16px;border-radius:18px;display:flex;gap:12px;align-items:center"><img id="pb-logo" alt="" style="width:40px;height:40px;border-radius:12px"><div><b id="pb-nama" style="color:#fff;display:block"></b><small id="pb-sub" style="color:var(--emas-terang);letter-spacing:.14em;text-transform:uppercase;font-weight:700;font-size:10px"></small></div><span class="chip" id="pb-emas" style="margin-left:auto">Emas</span></div></section></div>' +
          /* ---- gambar latar portal ---- */
          '<section class="kartu pad masuk-3 latar-k" style="margin-top:16px"><div class="latar-kepala"><div><h2 style="font-size:17px">' + ik('gambar') + ' Gambar Latar Portal Member</h2>' +
          '<p class="redup" style="font-size:12.5px;margin-top:2px">Mengisi pita gelap di bagian atas setiap halaman portal, diberi lapisan gelap agar teks tetap terbaca, lalu memudar halus ke latar. Kosongkan untuk memakai gradien hitam bawaan.</p></div></div>' +
          '<div class="grid g-2-1 latar-grid"><div class="form">' +
          barisGambar('BG_HERO_GLOBAL', 'Gambar utama (semua halaman)', s.BG_HERO_GLOBAL, 'Ukuran ideal 1920×800 px, landscape. Link Drive harus dibagikan "Siapa saja yang memiliki link".') +
          ADM.fld('Ornamen pola', ADM.sel('BG_POLA_MODE', [['bawaan', 'Pola emas bawaan'], ['kustom', 'Pola/gambar kustom'], ['tanpa', 'Tanpa pola']], modePola), 'BG_POLA_MODE', 'l2') +
          '<div class="fld l4" data-k="BG_POLA_OVERLAY" id="fld-pola"' + (modePola === 'kustom' ? '' : ' hidden') + '><label>Gambar pola (PNG transparan disarankan)</label><div class="bg-isian"><span class="bg-thumb pola" data-thumb="BG_POLA_URL" aria-hidden="true"></span>' +
            ADM.inp('BG_POLA_URL', modePola === 'kustom' ? pola : '', 'placeholder="Link pola / ornamen" autocomplete="off" spellcheck="false"') +
            '<label class="btn kecil bg-unggah">' + ik('upload') + '<span>Unggah</span><input type="file" accept="image/png,image/webp,image/jpeg" data-unggah="BG_POLA_URL" hidden></label></div><span class="galat"></span></div>' +
          ADM.fld('Lapisan gelap di atas gambar: <b id="nilai-gelap">' + gelap + '%</b>', '<input type="range" name="BG_GELAP" min="0" max="90" step="5" value="' + gelap + '" class="rentang">', 'BG_GELAP', '', 'Makin tinggi makin gelap; 50–65% biasanya paling nyaman dibaca.') +
          '<details class="fld latar-per"' + (HALAMAN_LATAR.some(function (h) { return s['BG_' + h[0]]; }) ? ' open' : '') + '><summary>' + ik('layar') + ' Gambar khusus per halaman <small class="redup">(opsional — kosong = ikut gambar utama)</small></summary><div class="form" style="margin-top:12px">' +
            HALAMAN_LATAR.map(function (h) { return barisGambar('BG_' + h[0], 'Halaman ' + h[1], s['BG_' + h[0]]); }).join('') + '</div></details></div>' +
          '<div class="latar-prev-k"><span class="label-kecil">Pratinjau halaman</span><div class="chips kecil" style="margin:8px 0 10px">' + HALAMAN_LATAR.map(function (h) {
            return '<button type="button" data-a="halPrev" data-h="' + h[0] + '" class="' + (st.halPrev === h[0] ? 'aktif' : '') + '">' + h[1] + '</button>'; }).join('') + '</div>' +
          '<div class="prev-latar" id="prev-latar"><div class="pl-bg"></div><div class="pl-pola"></div><div class="pl-tb"><img alt="" id="pl-logo"><span><b id="pl-nama"></b><small id="pl-sub"></small></span><i></i><i></i></div>' +
          '<div class="pl-judul"><b>Halo, Travelpreneur 👋</b><small id="pl-ket">Gradien bawaan</small></div><div class="pl-kartu"><span></span><span></span><span></span></div></div>' +
          '<p class="redup" style="font-size:11.5px;margin-top:8px">' + ik('info', 'kecil') + ' Gambar baru tersimpan di folder Drive <b>🖼️ Aset Tampilan</b>. Klik <b>Simpan Tampilan</b> agar berlaku di portal.</p></div></div></section></form>';
        var f = qs('#form-tampil', ctx.el);
        function prev() { var x = ADM.ambil(f); qs('#pb-logo', ctx.el).src = x.APP_LOGO || 'assets/logo.svg'; qs('#pb-nama', ctx.el).textContent = x.APP_NAMA; qs('#pb-sub', ctx.el).textContent = x.APP_SUB; var c = qs('#pb-emas', ctx.el); c.style.background = x.WARNA_EMAS; c.style.color = '#0E0E10'; qs('#prev-brand', ctx.el).style.background = 'linear-gradient(160deg,' + x.WARNA_UTAMA + ',#070708)'; prevLatar(x); }
        function prevLatar(x) {
          x = x || ADM.ambil(f);
          var khusus = x['BG_' + st.halPrev], u = R.urlCss(khusus || x.BG_HERO_GLOBAL), g = Number(x.BG_GELAP) / 100;
          var bg = qs('.pl-bg', ctx.el), pl = qs('.pl-pola', ctx.el);
          bg.style.background = u ? 'linear-gradient(180deg, rgba(10,10,11,' + g + '), rgba(10,10,11,' + Math.min(.95, g + .25) + ')), ' + u + ' center 35% / cover no-repeat, #0E0E10' : '';
          pl.style.backgroundImage = x.BG_POLA_MODE === 'tanpa' ? 'none' : x.BG_POLA_MODE === 'kustom' ? (R.urlCss(x.BG_POLA_URL) || 'none') : '';
          pl.style.opacity = u ? .28 : .5;
          qs('#pl-logo', ctx.el).src = x.APP_LOGO || 'assets/logo.svg'; qs('#pl-nama', ctx.el).textContent = x.APP_NAMA; qs('#pl-sub', ctx.el).textContent = x.APP_SUB;
          qs('#pl-ket', ctx.el).textContent = khusus ? 'Gambar khusus halaman ini' : u ? 'Gambar utama' : 'Gradien hitam bawaan';
          qs('#nilai-gelap', ctx.el).textContent = x.BG_GELAP + '%';
          qsa('[data-thumb]', ctx.el).forEach(function (t) { var v = x[t.dataset.thumb], css = R.urlCss(v); t.style.backgroundImage = css || ''; t.classList.toggle('isi', !!css); t.classList.toggle('salah', !!v && !css); });
        }
        f.addEventListener('input', MR.U.debounce(prev, 150)); prev();
        if (!sup) { qsa('input, select, textarea', f).forEach(function (i) { i.disabled = true; }); qsa('.bg-unggah, [data-a=kosongkanBg]', f).forEach(function (b) { b.hidden = true; }); }
        ctx.on('change', '[name=BG_POLA_MODE]', function (t) { qs('#fld-pola', ctx.el).hidden = t.value !== 'kustom'; prevLatar(); });
        ctx.on('change', '[data-unggah]', function (t) {
          var file = t.files && t.files[0], nama = t.dataset.unggah, inp = qs('[name="' + nama + '"]', f), tombol = t.closest('.bg-unggah');
          if (!file) return; t.value = '';
          tombol.classList.add('memuat');
          R.Gambar.kompres(file, { maks: 900 * 1024, sisi: nama === 'BG_POLA_URL' ? 800 : 2000 }).then(function (h) {
            return API.panggil('adm.aset.unggah', { data: h.data, tipe: h.tipe, untuk: nama.replace(/^BG_/, '').toLowerCase() });
          }).then(function (h) {
            inp.value = h.url; prevLatar();
            MR.UI.toast(h._pesan || 'Gambar terunggah.', h.publik === false ? 'warn' : 'ok');
          }).catch(function (er) { MR.UI.galat(er); }).then(function () { tombol.classList.remove('memuat'); });
        });
        ctx.aksi({
          halPrev: function (t) { st.halPrev = t.dataset.h; qsa('[data-a=halPrev]', ctx.el).forEach(function (b) { b.classList.toggle('aktif', b === t); }); prevLatar(); },
          kosongkanBg: function (t) { var i = qs('[name="' + t.dataset.n + '"]', f); if (i) { i.value = ''; prevLatar(); i.focus(); } },
          simpan: function (t) {
            var x = ADM.ambil(f), n = {};
            x.BG_POLA_OVERLAY = x.BG_POLA_MODE === 'tanpa' ? 'TANPA' : x.BG_POLA_MODE === 'kustom' ? x.BG_POLA_URL : '';
            if (x.BG_POLA_MODE === 'kustom' && !x.BG_POLA_URL) { MR.UI.tandaiGalat(f, { BG_POLA_OVERLAY: 'Isi link pola atau pilih "Pola emas bawaan".' }); return; }
            delete x.BG_POLA_MODE; delete x.BG_POLA_URL;
            Object.keys(x).forEach(function (k) { n[k] = typeof x[k] === 'boolean' ? (x[k] ? 'YA' : 'TIDAK') : x[k]; });
            ADM.simpan(t, 'adm.pengaturan.simpan', { nilai: n }, { form: f, buang: /^adm\.|^pub\.|^member\./ }).then(function () {
              var app = {}; try { app = JSON.parse(localStorage.getItem('rr_brand') || '{}') || {}; } catch (er) { }
              R.branding(Object.assign(app, n));
            }).catch(function () { });
          }
        });
      });
    }
  });

  /* =================== EKSPOR & AUDIT LOG (+ status sistem, data demo) =================== */
  MR.Router.daftar('audit', {
    judul: 'Ekspor & Audit Log', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st;
      return Promise.all([API.Q('adm.log.list', { cari: st.cari || '' }, { segar: 20000 }), API.Q('adm.sistem', {}, { segar: 60000 })]).then(function (res) {
        if (ctx.basi()) return;
        var lg = res[0], s = res[1], sup = ADM.me && ADM.me.super, hari = F.hariIniWIB(), awal = hari.slice(0, 8) + '01';
        var eks = [['member', 'Data Member', 'users', false], ['laporan', 'Laporan Reels', 'kamera', true], ['penyesuaian', 'Penyesuaian Poin', 'koin', true], ['penukaran', 'Klaim / Penukaran', 'paket', true], ['leaderboard', 'Leaderboard', 'piala', false], ['audit', 'Audit Log', 'audit', true]];
        ctx.el.innerHTML = ADM.kepala('Pengaturan', 'Ekspor Data &amp; Audit Log', 'Unduh data ke Excel (CSV) atau PDF siap cetak, telusuri jejak setiap aksi admin, dan pantau kesehatan sistem.') +
          '<section class="kartu pad masuk"><div style="display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end;margin-bottom:14px"><h2 style="font-size:17px;flex:1">' + ik('unduh') + ' Ekspor Data</h2>' + ADM.fld('Dari', '<input class="inp" type="date" id="dari" value="' + awal + '">', '', '') + ADM.fld('Sampai', '<input class="inp" type="date" id="sampai" value="' + hari + '">', '', '') + '</div>' +
          '<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))">' + eks.map(function (x) {
            return '<div class="kartu pad" style="padding:14px"><div style="display:flex;gap:10px;align-items:center"><span class="no-bulat" style="width:38px;height:38px">' + ik(x[2]) + '</span><b>' + x[1] + '</b></div><small class="redup" style="display:block;margin:8px 0 10px">' + (x[3] ? 'Mengikuti rentang tanggal' : 'Data terbaru') + '</small>' +
              '<div style="display:flex;gap:6px"><button type="button" class="btn kecil" data-a="eks" data-j="' + x[0] + '" data-f="csv">' + ik('sheet') + 'Excel</button><button type="button" class="btn kecil" data-a="eks" data-j="' + x[0] + '" data-f="pdf">' + ik('cetak') + 'PDF</button></div></div>'; }).join('') + '</div></section>' +
          '<div class="grid g-2-1" style="margin-top:16px;align-items:start"><section class="kartu masuk-2"><div class="bar-filter" style="border-bottom:1px solid var(--garis)"><h2 style="font-size:17px;flex:1">' + ik('audit') + ' Audit Log</h2><div class="cari" style="flex:0 1 300px">' + ik('cari') + '<input class="inp" data-f="cari" placeholder="Cari aktor, aksi, entitas…" value="' + e(st.cari || '') + '"></div></div>' +
          ADM.tabel(['Waktu', 'Aktor', 'Aksi', 'Entitas', 'Detail'], lg.rows.slice(0, 120).map(function (l) {
            return '<tr>' + ADM.td('Waktu', '<small>' + e(F.tglJam(l.waktu)) + '</small>') + ADM.td('Aktor', '<b>' + e(l.aktor) + '</b>') + ADM.td('Aksi', '<span class="chip ' + (/GAGAL/.test(l.aksi) ? 'ditolak' : /LOGIN/.test(l.aksi) ? 'diproses' : 'emas') + '">' + e(l.aksi) + '</span>', 'utama-m') + ADM.td('Entitas', '<small>' + e(l.entitas) + '</small>') + ADM.td('Detail', '<small class="redup">' + e(l.detail) + '</small>') + '</tr>';
          }), 'Belum ada aktivitas') + '<div class="paginasi"><span>Menampilkan ' + Math.min(120, lg.rows.length) + ' dari ' + F.angka(lg.total) + ' aktivitas · rahasia tidak pernah dicatat</span></div></section>' +
          '<div class="tumpuk" style="gap:16px"><section class="kartu pad masuk-3"><h2 style="font-size:17px">' + ik('gelombang') + ' Status Sistem</h2>' +
          '<div class="baris-pengaturan"><span><b>Versi backend</b></span><span class="chip biasa">v' + e(s.versi) + '</span></div>' +
          '<div class="baris-pengaturan"><span><b>Pekerja latar (1 menit)</b><small>Antrean WA, pengingat harian, cache hangat</small></span><span class="chip ' + (s.pekerjaAktif ? 'ok' : 'ditolak') + '">' + (s.pekerjaAktif ? 'Aktif' : 'Mati') + '</span></div>' +
          '<div class="baris-pengaturan"><span><b>Cache hangat terakhir</b><small>' + e((s.warm && s.warm.at) || '-') + '</small></span></div>' +
          '<div class="baris-pengaturan"><span><b>Antrean notifikasi</b></span><span class="chip ' + (s.antreanAda ? 'menunggu' : 'ok') + '">' + (s.antreanAda ? 'Ada pesan' : 'Kosong') + '</span></div>' +
          '<div class="baris-pengaturan"><span><b>Token Fonnte</b></span><span class="chip ' + (s.fonnte ? 'ok' : '') + '">' + (s.fonnte ? 'Tersimpan' : 'Belum diisi') + '</span></div>' +
          '<div class="baris-pengaturan"><span><b>Ukuran data</b><small>' + Object.keys(s.ukuran).map(function (k) { return e(k.replace(/_/g, ' ')) + ': ' + s.ukuran[k]; }).join(' · ') + '</small></span></div>' +
          (s.spreadsheetUrl ? '<div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><a class="btn kecil" href="' + e(s.spreadsheetUrl) + '" target="_blank" rel="noopener">' + ik('sheet') + 'Buka Spreadsheet</a><a class="btn kecil" href="' + e(s.folderUrl) + '" target="_blank" rel="noopener">' + ik('cloud') + 'Folder Drive</a></div>' : '') + '</section>' +
          (sup && s.dataDemo ? '<section class="kartu pad masuk-4" style="box-shadow:inset 3px 0 0 var(--bahaya),var(--bayang-1)"><h2 style="font-size:17px">' + ik('hapus') + ' Data Demo</h2><p class="redup" style="font-size:12.5px;margin-top:4px">Terdapat <b>' + s.dataDemo + ' member demo</b> beserta materi, laporan, katalog, dan klaim contoh. Hapus sebelum dipakai resmi — data asli tidak tersentuh.</p><button type="button" class="btn bahaya lebar" data-a="hapusDemo" style="margin-top:12px">' + ik('hapus') + 'Hapus Semua Data Demo</button></section>' : '') +
          (API.demo ? '<section class="kartu pad masuk-4"><h2 style="font-size:17px">' + ik('ulang') + ' Mode Pratinjau</h2><p class="redup" style="font-size:12.5px;margin-top:4px">Data pratinjau tersimpan di browser ini saja.</p><button type="button" class="btn lebar" data-a="resetDemo" style="margin-top:12px">Reset Data Pratinjau</button></section>' : '') + '</div></div>';
        ctx.aksi({
          eks: function (t) { ADM.ekspor(t, t.dataset.j, t.dataset.f, { dari: qs('#dari', ctx.el).value, sampai: qs('#sampai', ctx.el).value }); },
          hapusDemo: function (t) {
            var m = MR.UI.modal({ judul: 'Hapus semua data demo?', sempit: true, isi: '<p class="redup" style="font-size:13px">Baris bertanda <b>Demo</b> di 6 sheet (member, materi, laporan, penyesuaian, katalog, klaim) dihapus permanen. Ketik <b>HAPUS DEMO</b> untuk konfirmasi.</p><form class="form" onsubmit="return false" style="margin-top:12px">' + ADM.fld('Konfirmasi', ADM.inp('konfirmasi', '', 'autocomplete="off"'), 'konfirmasi') + '</form>',
              kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn bahaya" id="ok-hd">' + ik('hapus') + 'Hapus Permanen</button>' });
            qs('#ok-hd', m.el).onclick = function () { ADM.simpan(this, 'adm.demo.hapus', { konfirmasi: qs('[name=konfirmasi]', m.el).value }, { modal: m, form: qs('form', m.el), buang: /./ }).catch(function () { }); };
          },
          resetDemo: function () { MR.UI.konfirmasi({ judul: 'Reset data pratinjau?', pesan: 'Data demo dikembalikan ke kondisi awal.', ok: 'Reset' }).then(function (ya) { if (ya && W.DemoServer) W.DemoServer.reset(); }); }
        });
        ctx.on('input', '[data-f=cari]', MR.U.debounce(function (t) { st.cari = t.value; MR.Router.tampilkan({ diam: true }); fokusCari('[data-f=cari]'); }, 450));
      });
    }
  });

  /* =================== IMPORT DATA (migrasi aman diulang) =================== */
  MR.Router.daftar('import', {
    judul: 'Import Data', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.sumber = st.sumber || 'csv';
      ctx.el.innerHTML = ADM.kepala('Pengaturan', 'Import Data Member', 'Pindahkan data member (dan saldo poin awal) dari CSV atau spreadsheet lain. Sumber hanya dibaca, kolom dikenali dari nama header, dan aman dijalankan ulang tanpa data ganda.') +
        '<div class="grid g-2-1" style="align-items:start"><section class="kartu pad masuk"><div class="tab-hitung" style="display:inline-flex;margin-bottom:14px"><button type="button" data-a="sumber" data-s="csv" class="' + (st.sumber === 'csv' ? 'aktif' : '') + '">' + ik('sheet') + 'File CSV</button><button type="button" data-a="sumber" data-s="sheet" class="' + (st.sumber === 'sheet' ? 'aktif' : '') + '">' + ik('database') + 'Spreadsheet Lain</button></div>' +
        '<form class="form" id="form-imp" onsubmit="return false">' + (st.sumber === 'csv' ? '<div class="fld"><label class="kartu pad" style="display:block;border:2px dashed var(--garis-emas-kuat);text-align:center;cursor:pointer">' + ik('upload', 'besar') + '<b style="display:block;margin-top:8px">' + (st.rows ? st.rows.length + ' baris terbaca dari ' + e(st.namaFile) : 'Pilih file CSV') + '</b><small class="redup">Header: Nama, No_WhatsApp, Email, Kota, Saldo_Awal (nama kolom fleksibel)</small><input type="file" accept=".csv,text/csv" id="csv-imp" hidden></label></div>'
          : ADM.fld('URL / ID spreadsheet sumber (akun Google yang sama)', ADM.inp('url', st.url || '', 'placeholder="https://docs.google.com/spreadsheets/d/…"'), 'url', 'l4', 'Hanya dibaca — tidak pernah ditulis.') + ADM.fld('Nama sheet', ADM.inp('sheet', st.sheet || '', 'placeholder="Kosong = sheet pertama"'), 'sheet', 'l2')) +
        '<div class="fld"><label class="baris-pengaturan" style="padding:0"><span><b>Impor saldo poin awal</b><small>Kolom Saldo/Poin menjadi penyesuaian "Saldo Awal" (sekali per member, tidak dobel bila diulang).</small></span>' + ADM.saklar('saldoAwal', st.saldoAwal !== false) + '</label></div>' +
        '<div class="fld"><label class="baris-pengaturan" style="padding:0"><span><b>Perbarui data yang sudah ada</b><small>Nama/email/kota member yang nomornya sudah terdaftar ikut diperbarui.</small></span>' + ADM.saklar('timpa', !!st.timpa) + '</label></div>' +
        '<div class="fld" style="flex-direction:row;gap:8px;flex-wrap:wrap"><button type="button" class="btn" data-a="pindai">' + ik('pindai') + 'Pindai (Dry-run)</button><button type="button" class="btn hitam" data-a="jalan">' + ik('upload') + 'Jalankan Import</button><button type="button" class="btn hantu" data-a="template">' + ik('unduh') + 'Template CSV</button></div></form>' +
        '<div id="hasil-imp" style="margin-top:14px">' + (st.hasil ? hasilImport(st.hasil) : '') + '</div></section>' +
        '<section class="kartu pad masuk-2"><h3>' + ik('info') + ' Langkah migrasi aman</h3><ol class="redup" style="font-size:13px;line-height:1.75;padding-left:18px;margin-top:8px"><li>Klik <b>Pindai</b> — lihat jumlah ditambah / diperbarui / dilewati. Belum ada yang ditulis.</li><li>Periksa peringatan (nomor tidak valid / ganda).</li><li>Klik <b>Jalankan Import</b>.</li><li>Tepat sebelum pindah penuh, jalankan sekali lagi untuk menangkap data terbaru (delta).</li><li>Kirim Magic Link ke member baru dari menu Kelola Member.</li></ol></section></div>';
      var f = qs('#form-imp', ctx.el), inpCsv = qs('#csv-imp', ctx.el);
      if (inpCsv) inpCsv.onchange = function () { var fl = this.files[0]; if (!fl) return; var rd = new FileReader(); rd.onload = function () { st.rows = bacaCSV(rd.result); st.namaFile = fl.name; st.hasil = null; MR.Router.tampilkan({ diam: true }); }; rd.readAsText(fl); };
      function jalan(btn, dry) {
        var x = ADM.ambil(f); st.saldoAwal = x.saldoAwal; st.timpa = x.timpa; st.url = x.url; st.sheet = x.sheet;
        if (st.sumber === 'csv' && !(st.rows && st.rows.length)) { MR.UI.toast('Pilih file CSV terlebih dahulu.', 'warn'); return; }
        var p = { sumber: st.sumber, rows: st.rows, url: x.url, sheet: x.sheet, dryRun: dry, saldoAwal: x.saldoAwal, timpa: x.timpa };
        var go = function () { MR.UI.kerja(btn, function () { return dry ? API.panggil('adm.import.jalankan', p) : API.T('adm.import.jalankan', p, { buang: /^adm\.|^crm\.|^pub\./ }); }, { form: f }).then(function (h) { st.hasil = h; MR.UI.toast(h._pesan, 'ok'); MR.Router.tampilkan({ diam: true }); }).catch(function () { }); };
        if (dry) go(); else MR.UI.konfirmasi({ judul: 'Jalankan import?', pesan: 'Data akan ditulis ke database. Aman diulang (tidak membuat data ganda).', ok: 'Jalankan' }).then(function (ya) { if (ya) go(); });
      }
      ctx.aksi({
        sumber: function (t) { st.sumber = t.dataset.s; st.hasil = null; MR.Router.tampilkan({ diam: true }); },
        pindai: function (t) { jalan(t, true); }, jalan: function (t) { jalan(t, false); },
        template: function () { ADM.unduh('template_import_member.csv', '﻿Nama,No_WhatsApp,Email,Kota,Saldo_Awal\r\nHj. Contoh Nama,081234567890,contoh@example.com,Jember,12\r\n'); }
      });
      return Promise.resolve();
    }
  });
  function hasilImport(h) {
    return '<div class="kartu pad" style="padding:14px"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>' + (h.dryRun ? 'Hasil Pindai (belum ditulis)' : 'Hasil Import') + '</b><span class="chip biasa">' + e(h.sumber) + '</span></div>' +
      '<div class="grid g4" style="margin-top:10px">' + [['Baris sumber', h.baris], ['Ditambah', h.ditambah], ['Diperbarui', h.diperbarui], ['Dilewati', h.dilewati]].map(function (x) { return '<div><span class="label-kecil">' + x[0] + '</span><b style="display:block;font-size:22px">' + x[1] + '</b></div>'; }).join('') + '</div>' +
      (h.saldoAwal ? '<p style="margin-top:8px;font-size:13px">Saldo awal: <b>+' + h.saldoAwal + ' poin</b></p>' : '') + '<p class="redup" style="font-size:12px;margin-top:6px">Kolom terbaca: ' + e((h.kolomTerbaca || []).join(', ')) + '</p>' +
      (h.peringatan && h.peringatan.length ? '<div class="peringatan-dup" style="margin-top:10px;display:block">' + h.peringatan.map(function (p) { return '<div>• ' + e(p) + '</div>'; }).join('') + '</div>' : '') + '</div>';
  }

  /* =================== AKUN ADMIN =================== */
  MR.Router.daftar('akun', {
    judul: 'Akun Admin', kerangka: 'tabel',
    render: function (ctx) {
      return API.Q('adm.akun.list', {}, { segar: 30000 }).then(function (d) {
        if (ctx.basi()) return;
        ctx.el.innerHTML = ADM.kepala('Pengaturan', 'Akun Admin', '<b>Superadmin</b>: semua menu termasuk pengaturan, WhatsApp, import & akun. <b>Admin</b>: operasional harian (verifikasi, input manual, poin, katalog, klaim, materi, member, CRM). Sandi disimpan sebagai hash + salt di Script Properties.',
          '<button type="button" class="btn hitam" data-a="tambah">' + ik('user-plus') + 'Tambah Admin</button>') +
          '<section class="kartu masuk">' + ADM.tabel(['Admin', 'Peran', 'Status', 'Login terakhir', 'Aksi'], d.rows.map(function (a) {
            return '<tr>' + ADM.td('Admin', '<div class="sel-orang">' + ADM.avatar(ADM.inisial(a.nama), a.peran === 'Superadmin' ? 'emas' : 'terang') + '<div><b>' + e(a.nama) + '</b><small class="mono">' + e(a.username) + '</small></div></div>', 'utama-m') +
              ADM.td('Peran', '<span class="chip ' + (a.peran === 'Superadmin' ? 'emas' : '') + '">' + e(a.peran) + '</span>') + ADM.td('Status', ADM.chip(a.status)) + ADM.td('Login', '<small>' + e(a.login ? F.tglJam(a.login) : 'Belum pernah') + '</small>') +
              ADM.td('Aksi', '<div style="display:flex;gap:6px"><button type="button" class="btn kecil" data-a="edit" data-id="' + e(a.id) + '">' + ik('edit') + 'Edit</button><button type="button" class="btn kecil" data-a="reset" data-id="' + e(a.id) + '">' + ik('kunci') + 'Reset Sandi</button></div>') + '</tr>';
          })) + '</section><section class="kartu pad masuk-2" style="margin-top:16px;max-width:620px"><h3>' + ik('perisai') + ' Keamanan</h3><ul class="redup" style="font-size:13px;line-height:1.7;padding-left:18px;margin-top:8px"><li>5× salah sandi → akun terkunci 15 menit.</li><li>Sesi berakhir otomatis setelah 6 jam.</li><li>Reset sandi / nonaktifkan akun langsung mengeluarkan sesi aktifnya.</li><li>Lupa sandi Superadmin: jalankan <code>resetSandiAdmin()</code> di editor Apps Script.</li></ul></section>';
        var byId = {}; d.rows.forEach(function (a) { byId[a.id] = a; });
        function tampilSandi(h) {
          if (!h.sandiSekali) return;
          var m = MR.UI.modal({ judul: 'Kata sandi untuk ' + h.username, sempit: true, isi: '<p class="redup" style="font-size:13px">Catat &amp; kirim lewat jalur aman. <b>Hanya tampil sekali.</b></p><div class="kartu pad" style="margin-top:12px;text-align:center;font:800 22px ui-monospace,monospace;letter-spacing:.06em">' + e(h.sandiSekali) + '</div>', kaki: '<button type="button" class="btn" id="salin-s">' + ik('salin') + 'Salin</button><button type="button" class="btn hitam" data-tutup>Sudah dicatat</button>', tanpaTutupLuar: true });
          qs('#salin-s', m.el).onclick = function () { var b = this; R.salin(h.sandiSekali).then(function () { R.sukses(b, 'Tersalin'); }); };
        }
        function form(a) {
          a = a || {};
          var m = MR.UI.modal({ judul: a.id ? 'Edit Admin' : 'Tambah Admin', sempit: true, isi: '<form class="form" onsubmit="return false">' + ADM.fld('Username', ADM.inp('username', a.username, 'autocapitalize="none" placeholder="huruf kecil, mis. verifikator2"'), 'username') + ADM.fld('Nama tampilan', ADM.inp('nama', a.nama), 'nama') +
            ADM.fld('Peran', ADM.sel('peran', [['Admin', 'Admin (operasional)'], ['Superadmin', 'Superadmin']], a.peran || 'Admin'), 'peran', 'l3') + ADM.fld('Status', ADM.sel('status', [['Aktif', 'Aktif'], ['Nonaktif', 'Nonaktif']], a.status || 'Aktif'), 'status', 'l3') + '</form>',
            kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="ok-a">Simpan</button>' });
          qs('#ok-a', m.el).onclick = function () { var x = ADM.ambil(m.el); x.id = a.id; ADM.simpan(this, 'adm.akun.simpan', x, { modal: m, form: qs('form', m.el), buang: /^adm\.akun/ }).then(tampilSandi).catch(function () { }); };
        }
        ctx.aksi({
          tambah: function () { form(null); }, edit: function (t) { form(byId[t.dataset.id]); },
          reset: function (t) { var a = byId[t.dataset.id]; MR.UI.konfirmasi({ judul: 'Reset sandi ' + a.username + '?', pesan: 'Sandi lama langsung tidak berlaku dan sesi aktifnya berakhir.', ok: 'Reset Sandi' }).then(function (ya) { if (ya) ADM.simpan(t, 'adm.akun.simpan', { id: a.id, username: a.username, nama: a.nama, peran: a.peran, status: a.status, resetSandi: true }, { buang: /^adm\.akun/ }).then(tampilSandi).catch(function () { }); }); }
        });
      });
    }
  });
})(window, document);
