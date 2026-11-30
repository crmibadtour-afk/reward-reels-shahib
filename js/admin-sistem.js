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
  /** [judul kolom, wajib?, penjelasan, contoh] — bawaan + isian biodata kustom yang aktif */
  function kolomImport(bio) {
    bio = bio || ((API.lihatCache && API.lihatCache('adm.member.list', {})) || {}).biodata || [];
    var dasar = [['Nama', true, 'Nama lengkap member', 'Hj. Contoh Nama'], ['No_WhatsApp', true, 'Nomor WA aktif, mis. 081234567890', '081234567890'],
      ['No_Member', false, 'Nomor member sendiri (kosong = otomatis SHB-xxxx)', 'IBD-2026-001'], ['Kota', false, 'Domisili', 'Jember'], ['Email', false, 'Alamat email', 'contoh@email.com']];
    var kustom = bio.filter(function (c) { return !c.bawaan && c.aktif; }).map(function (c) {
      return [c.label, false, 'Biodata: ' + c.tipe + (c.opsi && c.opsi.length ? ' (' + c.opsi.join(' / ') + ')' : ''), c.tipe === 'pilihan' && c.opsi.length ? c.opsi[0] : c.tipe === 'tanggal' ? '1990-01-31' : c.tipe === 'angka' ? '1' : ''];
    });
    return dasar.concat(kustom).concat([['Saldo_Awal', false, 'Poin awal (bila "Impor saldo poin awal" aktif)', '0'], ['Status', false, 'Aktif / Nonaktif (kosong = Aktif)', 'Aktif'], ['Catatan', false, 'Catatan admin', '']]);
  }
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
  /* Tab "Kontak & CRM" di halaman Kelola Member (rute & tab: admin-member.js) */
  ADM.halKontak = ({
    judul: 'Kelola Member', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.hal = st.hal || 1; st.pilih = st.pilih || {};
      var f = { cari: st.cari || '', segmen: st.segmen || '', statusWA: st.statusWA || '', emailValid: st.emailValid || '', optOut: st.optOut || '', duplikat: !!st.duplikat, masalah: !!st.masalah, tag: st.tag || '', hal: st.hal, per: 50 };
      return Promise.all([API.Q('crm.list', f, { segar: 30000 }), API.Q('crm.stats', {}, { segar: 30000 })]).then(function (res) {
        if (ctx.basi()) return;
        var d = res[0], s = res[1], ids = Object.keys(st.pilih).filter(function (k) { return st.pilih[k]; });
        var kartu = [['Total Kontak', s.total, 'kontak', {}], ['WA Terverifikasi', s.terdaftar, 'cek-bulat', { statusWA: 'Terdaftar' }], ['Email Valid', s.emailValid, 'pesan', { emailValid: 'YA' }], ['Belum Dicek WA', s.belumCek, 'pindai', { statusWA: 'belum' }], ['Opt-out', s.optOut, 'larang', { optOut: 'YA' }], ['Duplikat', s.duplikat, 'salin', { duplikat: true }]];
        ctx.el.innerHTML = ADM.kepala('Konten & Member', 'Kelola Member', 'Buku kontak untuk WhatsApp & email: semua member (tersinkron otomatis) ditambah kontak di luar member seperti calon jamaah & prospek. Tag, opt-out, riwayat dihubungi, lalu dipakai untuk blast.' + (d.syncTerakhir ? ' <small class="redup">Sinkron terakhir ' + e(F.tglJam(d.syncTerakhir)) + '</small>' : ''),
          '<button type="button" class="btn" data-a="sync">' + ik('segar') + 'Sinkron Sekarang</button><button type="button" class="btn" data-a="import">' + ik('upload') + 'Import Kontak CSV</button><button type="button" class="btn" data-a="dup">' + ik('salin') + 'Periksa Duplikat</button>' + (ADM.me && ADM.me.super ? '<button type="button" class="btn" data-a="eksporCrm">' + ik('unduh') + 'Ekspor</button>' : '')) + (ctx.tab || '') +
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
          ADM.fld('Bonus member baru (poin)', ADM.inp('BONUS_GABUNG', s.BONUS_GABUNG, 'type="number" min="0"'), 'BONUS_GABUNG', 'l3', 'Jumlah bawaan; bisa diubah per member.') + '</div>' +
          '<label class="baris-pengaturan"><span><b>Beri poin selamat datang otomatis</b><small>Bila aktif, centang "Beri poin selamat datang" di form Tambah Member langsung tercentang. Admin tetap bisa mematikannya per member.</small></span>' + ADM.saklar('BONUS_GABUNG_AKTIF', /^YA$/i.test(s.BONUS_GABUNG_AKTIF)) + '</label></section></div></form>' +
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
            nilai.AKSES_VERIFIKASI_4DIGIT = x.AKSES_VERIFIKASI_4DIGIT ? 'YA' : 'TIDAK'; nilai.BONUS_GABUNG_AKTIF = x.BONUS_GABUNG_AKTIF ? 'YA' : 'TIDAK';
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
      var a = res[0], bl = res[1].rows, aman = res[1].aman || null, terpilih = W.__penerimaBlast;
      var rows = st.sumber === 'terpilih' && terpilih ? a.rows.filter(function (r) { return terpilih.indexOf(r.id) > -1; }) : a.rows;
      var kirim = rows.filter(function (r) { return r.valid && !r.ganda && !r.optOut && (!st.hanyaWA || r.statusWA === 'Terdaftar'); });
      var estimasi = (function () {
        if (!aman || !kirim.length) return '';
        var jd = (aman.jeda[0] + aman.jeda[1]) / 2, gl = (aman.gel[0] + aman.gel[1]) / 2, is = (aman.ist[0] + aman.ist[1]) / 2;
        var perMenit = gl / (gl * jd / 60 + is), menit = Math.ceil(kirim.length / perMenit), hari = Math.ceil(kirim.length / Math.max(1, aman.batas));
        return hari > 1 ? '±' + hari + ' hari (batas ' + aman.batas + ' pesan/hari)' : menit < 60 ? '±' + Math.max(1, menit) + ' menit' : '±' + (Math.round(menit / 6) / 10) + ' jam';
      })();
      var contoh = rows[0] || { nama: 'Ahmad Hidayat' }, acak = function (t) { return String(t).replace(/\{([^{}\n]*\|[^{}\n]*)\}/g, function (m, i) { var p = i.split('|'); return p[Math.floor(Math.random() * p.length)]; }); };
      var isiPrev = acak(st.pesan).replace(/\{nama\}/g, contoh.nama).replace(/\{link\}/g, 'https://…/?m=SHB-0007.xxxx').replace(/\{institusi\}/g, 'SHAHIB IbadTour').replace(/\{app\}/g, 'Reward Reels');
      var aktif = bl.filter(function (b) { return b.status === 'Berjalan'; })[0];
      ctx.el.innerHTML = atas + (aktif ? '<section class="kartu pad masuk" style="margin-bottom:16px;box-shadow:inset 3px 0 0 var(--emas),var(--bayang-1)"><div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center"><div><span class="chip diproses">Blast berjalan</span><h3 style="margin-top:8px">' + e(aktif.judul) + '</h3><small class="redup">' + aktif.terkirim + ' terkirim · ' + aktif.gagal + ' gagal · ' + aktif.sisa + ' sisa</small></div>' +
        '<div style="display:flex;gap:8px"><button type="button" class="btn emas" data-a="batch" data-id="' + e(aktif.id) + '">' + ik('play') + 'Proses Sekarang</button><button type="button" class="btn bahaya" data-a="stop" data-id="' + e(aktif.id) + '">Hentikan</button></div></div>' +
        '<div class="progres-blast" style="margin-top:12px"><i style="transform:scaleX(' + aktif.persen / 100 + ')"></i></div><small class="redup" style="display:block;margin-top:8px">' + ik('perisai', 'kecil') + ' Server mengirim bertahap dengan jeda acak & istirahat aman walau halaman ini ditutup' + (aman ? ' · ' + e(aman.teks) + (aman.lanjut && aman.alasan ? ' (lanjut ±' + e(aman.lanjut) + ' WIB)' : '') : '') + '.</small></section>' : '') +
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
        '<div class="fld" data-k="pesan"><label>Isi pesan</label><div class="chip-var">' + ['{nama}', '{link}', '{institusi}', '{app}'].map(function (v) { return '<button type="button" data-a="var" data-v="' + v + '">' + v + '</button>'; }).join('') +
          '<button type="button" data-a="var" data-v="{Halo|Assalamu\'alaikum|Salam hangat}" title="Variasi kalimat: dipilih acak per penerima">' + ik('ulang', 'kecil') + 'Variasi {a|b}</button></div><textarea class="inp" id="pesan" rows="7">' + e(st.pesan) + '</textarea>' +
          '<small class="redup" style="display:block;margin-top:4px">' + ik('kilau', 'kecil') + ' Tulis <b>{Halo|Assalamu\'alaikum}</b> → tiap penerima mendapat salah satu secara acak, sehingga pesan tidak seragam.</small><span class="galat"></span></div>' +
        '<div class="fld"><div style="display:flex;justify-content:space-between;align-items:center"><span class="label-kecil">Pratinjau (penerima pertama)</span><button type="button" class="btn hantu kecil" data-a="acakPrev">' + ik('ulang', 'kecil') + 'Acak variasi</button></div><div class="wa-preview"><div class="gel">' + e(isiPrev) + '<small>' + F.jamWIB() + ' ✓✓</small></div></div></div>' +
        '<div class="fld"><div class="aman-mini">' + ik('perisai') + '<span><b>' + kirim.length + ' penerima</b> dikirim bertahap · profil <b>' + e(aman ? aman.label : 'Aman') + '</b>' + (aman ? ': jeda acak ' + aman.jeda.join('–') + ' dtk, istirahat ' + aman.ist.join('–') + ' mnt tiap ' + aman.gel.join('–') + ' pesan, maks ' + aman.batas + '/hari, jam ' + e(aman.jamKirim) : '') +
          (estimasi ? ' · estimasi selesai <b>' + estimasi + '</b>' : '') + '.' + (ADM.me && ADM.me.super ? ' <a href="#/wa?tab=konfig">Ubah</a>' : '') + '</span></div></div>' +
        '<div class="fld"><button type="button" class="btn emas tinggi" data-a="mulai"' + (kirim.length ? '' : ' disabled') + '>' + ik('rocket') + 'Mulai Blast (' + kirim.length + ' nomor)</button></div></div></section></div>' +
        '<section class="kartu masuk-3" style="margin-top:16px"><div style="padding:16px 20px 6px"><h2 style="font-size:17px">' + ik('riwayat') + ' Riwayat Blast</h2></div>' + ADM.tabel(['Judul', 'Sasaran', 'Jeda', 'Progres', 'Status', ''], bl.map(function (b) {
          return '<tr>' + ADM.td('Judul', '<b>' + e(b.judul) + '</b><br><small class="redup">' + e(F.tglJam(b.tgl)) + ' · ' + e(b.oleh) + '</small>', 'utama-m') + ADM.td('Sasaran', '<small>' + e(b.sasaran || '-') + '</small>') + ADM.td('Jeda', e(b.jeda) + ' dtk') +
            ADM.td('Progres', '<div style="min-width:120px"><div class="progres-blast"><i style="transform:scaleX(' + b.persen / 100 + ')"></i></div><small class="redup">' + b.terkirim + '/' + b.total + ' · gagal ' + b.gagal + '</small></div>') + ADM.td('Status', ADM.chip(b.status)) +
            ADM.td('', b.status === 'Berjalan' ? '<button type="button" class="btn kecil" data-a="batch" data-id="' + e(b.id) + '">Proses</button>' : '') + '</tr>';
        }), 'Belum ada blast') + '</section>';
      function ambilPesan() { st.pesan = qs('#pesan', ctx.el).value; st.judul = qs('[name=judul]', ctx.el).value; }
      ctx.aksi({
        tab: function (t) { st.tab = t.dataset.t; MR.Router.muatUlang(); },
        sumber: function (t) { ambilPesan(); st.sumber = t.dataset.s; if (st.sumber !== 'terpilih') W.__penerimaBlast = null; MR.Router.muatUlang(); },
        muatManual: function () { ambilPesan(); st.manual = qs('#manual', ctx.el).value; MR.Router.muatUlang(); },
        hanyaWA: function (t) { ambilPesan(); st.hanyaWA = t.checked; MR.Router.tampilkan({ diam: true }); },
        acakPrev: function () { ambilPesan(); MR.Router.tampilkan({ diam: true }); },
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
          MR.UI.konfirmasi({ judul: 'Mulai blast ' + kirim.length + ' nomor?', pesan: 'Pesan dikirim bertahap dengan Pengiriman Aman' + (estimasi ? ' (estimasi ' + estimasi + ')' : '') + '. Blast bisa dihentikan kapan saja.', ok: 'Mulai Blast' }).then(function (ya) {
            if (!ya) return;
            ADM.simpan(t, 'wa.blastCreate', { judul: st.judul, pesan: st.pesan, sasaran: st.sumber === 'belum_lapor' ? 'Member belum lapor hari ini' : st.sumber === 'manual' ? 'Nomor manual' : st.sumber === 'terpilih' ? 'Kontak CRM terpilih' : 'Semua kontak CRM',
              penerima: kirim.map(function (r) { return { hp: r.hp, nama: r.nama, ref: r.ref || '' }; }) }, { buang: /^wa\.|^notif\./ }).then(function () { W.__penerimaBlast = null; }).catch(function () { });
          });
        },
        batch: function (t) { ADM.simpan(t, 'wa.blastProcess', { blastId: t.dataset.id }, { buang: /^wa\.|^notif\.|^crm\./, toast: false }).then(function (h) { MR.UI.toast((h.blast ? h.blast.terkirim + '/' + h.blast.total + ' terkirim. ' : '') + (h.proses.info || ''), h.proses.ditunda ? 'info' : 'ok'); }).catch(function () { }); },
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
        proses: function (t) { ADM.simpan(t, 'notif.processNow', {}, { buang: /^notif\.|^wa\./, toast: false }).then(function (h) { MR.UI.toast((h.wa || 0) + ' WA & ' + (h.email || 0) + ' email terkirim. ' + (h.info || ''), h.ditunda ? 'info' : 'ok'); }).catch(function () { }); },
        ulang: function (t) { ADM.simpan(t, 'notif.retry', {}, { buang: /^notif\./ }).catch(function () { }); }
      });
      ctx.on('change', 'select[data-f]', function (t) { st[t.dataset.f] = t.value; MR.Router.muatUlang(); });
    });
  }
  /* Pengiriman Aman — jeda acak, istirahat antar-gelombang, batas harian, jam kirim */
  function bagianAman(a) {
    if (!a) return '';
    var ds = { aman: 'Paling aman untuk nomor biasa / baru', seimbang: 'Untuk nomor lama yang sudah "hangat"', cepat: 'Hanya untuk nomor bisnis lama & daftar kecil' };
    var jam = String(a.jamKirim || '07:00-21:00').split('-'), cls = a.status.alasan ? (a.status.alasan === 'batas' || a.status.alasan === 'luar_jam' ? 'tunggu' : 'jeda') : 'siap';
    return '<section class="kartu pad masuk-3 aman-k" style="margin-top:16px"><div class="aman-kepala"><div><h2 style="font-size:17px">' + ik('perisai') + ' Pengiriman Aman (anti-blokir)</h2>' +
      '<p class="redup" style="font-size:12.5px;margin-top:2px">Berlaku untuk <b>semua</b> pesan WA (notifikasi otomatis & blast): jeda acak antarpesan, istirahat acak tiap beberapa pesan, batas harian, jam kirim, dan indikator "sedang mengetik" — supaya pola kirim menyerupai manusia.</p></div>' +
      '<div class="aman-status ' + cls + '"><b>' + ik(cls === 'siap' ? 'cek-bulat' : 'pasir') + e(a.status.teks) + '</b><small>Hari ini ' + a.status.n + ' / ' + a.status.batas + ' pesan' + (a.status.lanjut && a.status.alasan ? ' · lanjut ±' + e(a.status.lanjut) + ' WIB' : '') + '</small></div></div>' +
      '<div class="aman-profil-grid">' + a.profilList.concat([{ kode: 'kustom', label: 'Kustom' }]).map(function (p) {
        return '<label class="aman-profil' + (a.profil === p.kode ? ' aktif' : '') + '"><input type="radio" name="waProfil" value="' + p.kode + '"' + (a.profil === p.kode ? ' checked' : '') + '><b>' + e(p.label) + '</b>' +
          (p.jeda ? '<small>Jeda ' + p.jeda.join('–') + ' dtk · istirahat ' + p.ist.join('–') + ' mnt tiap ' + p.gel.join('–') + ' pesan · maks ' + p.harian + '/hari</small><em>' + e(ds[p.kode] || '') + '</em>' : '<small>Atur sendiri jeda, gelombang & istirahat</small>') + '</label>';
      }).join('') + '</div>' +
      '<div class="form" id="aman-kustom" style="margin-top:12px"' + (a.profil === 'kustom' ? '' : ' hidden') + '>' + ADM.fld('Jeda antarpesan (detik)', ADM.inp('waJeda', a.profil === 'kustom' ? a.jeda : '25-70', 'placeholder="25-70"'), 'jeda', 'l2', 'Acak di rentang ini, minimal 3') +
        ADM.fld('Pesan per gelombang', ADM.inp('waGel', a.profil === 'kustom' ? a.gelombang : '10-18', 'placeholder="10-18"'), 'gelombang', 'l2') + ADM.fld('Istirahat (menit)', ADM.inp('waIst', a.profil === 'kustom' ? a.istirahat : '6-15', 'placeholder="6-15"'), 'istirahat', 'l2') + '</div>' +
      '<div class="form" style="margin-top:12px">' + ADM.fld('Batas pesan per hari', ADM.inp('waBatas', a.batasHarian, 'type="number" min="1" placeholder="Ikut profil (' + a.batasEfektif + ')"'), 'batasHarian', 'l2') +
        ADM.fld('Jam kirim mulai', ADM.inp('waJamMulai', jam[0], 'type="time"'), 'jamKirim', 'l2') + ADM.fld('Jam kirim selesai', ADM.inp('waJamSelesai', jam[1], 'type="time"'), 'jamKirim2', 'l2', 'Di luar jam ini pesan menunggu') +
        '<label class="baris-pengaturan l3" style="padding:6px 0"><span><b>Indikator "sedang mengetik"</b><small>Penerima melihat status mengetik sebelum pesan masuk.</small></span>' + ADM.saklar('waMengetik', a.mengetik) + '</label>' +
        '<label class="baris-pengaturan l3" style="padding:6px 0"><span><b>Pemanasan nomor baru</b><small>Batas harian naik bertahap: 20 → 35 → 50 … ' + (a.pemanasan && a.hariPemanasan != null ? '(hari ke-' + (a.hariPemanasan + 1) + ')' : '') + '</small></span>' + ADM.saklar('waPemanasan', a.pemanasan) + '</label></div>' +
      '<details class="aman-tips"><summary>' + ik('info', 'kecil') + ' Tips supaya nomor tidak diblokir</summary><ul>' +
        '<li>Kirim hanya ke member yang <b>sudah setuju</b> menerima pesan; sediakan cara berhenti (CRM → Opt-out).</li>' +
        '<li>Gunakan <b>variasi kalimat</b> <code>{Halo|Assalamu\'alaikum}</code> dan sapaan <code>{nama}</code> agar pesan tidak identik.</li>' +
        '<li>Jalankan <b>Deteksi Nomor WA</b> sebelum blast — kirim ke nomor yang tidak terdaftar menaikkan risiko (otomatis dilewati).</li>' +
        '<li>Minta member <b>menyimpan nomor admin</b> & membalas pesan pertama; percakapan dua arah membuat nomor lebih "dipercaya".</li>' +
        '<li>Hindari banyak link sekaligus & pesan promosi berulang. Nomor baru: nyalakan <b>Pemanasan</b> 1–2 minggu.</li>' +
        '<li>Tidak ada cara yang menjamin 100% bebas blokir pada WhatsApp tidak resmi. Untuk volume besar, pertimbangkan WhatsApp Business API resmi.</li></ul></details></section>';
  }
  function tabKonfig(ctx, atas) {
    return API.Q('notif.config', {}, { segar: 30000 }).then(function (c) {
      if (ctx.basi()) return;
      ctx.el.innerHTML = atas + '<form id="form-wa" onsubmit="return false"><div class="grid g2" style="align-items:start">' +
        '<section class="kartu pad masuk"><h2 style="font-size:17px">' + ik('wa') + ' WhatsApp (Fonnte)</h2>' +
        '<label class="saklar-besar' + (c.waAktif ? ' on' : '') + '" style="margin-top:12px;cursor:pointer">' + ADM.saklar('waAktif', c.waAktif) + '<span><b>Notifikasi WhatsApp ' + (c.waAktif ? 'AKTIF' : 'NONAKTIF') + '</b><small style="display:block;color:var(--redup);font-size:12px">Saklar utama semua pesan WA otomatis &amp; blast.</small></span></label>' +
        '<div class="form" style="margin-top:14px">' + ADM.fld('Token Fonnte', '<input class="inp" type="password" name="token" autocomplete="off" placeholder="' + e(c.tokenAda ? c.token + ' (tersimpan aman)' : 'Tempel token dari fonnte.com → Device') + '">', 'token', '', 'Disimpan di Script Properties, tidak pernah dikirim ke browser. Kosongkan = tidak diubah.') +
        '<div class="fld"><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn kecil" data-a="perangkat">' + ik('hp') + 'Cek Perangkat</button><input class="inp" id="no-tes" placeholder="08… nomor tes" style="flex:1;min-width:140px;height:38px"><button type="button" class="btn kecil" data-a="tesWA">' + ik('kirim') + 'Kirim Tes WA</button>' + (c.tokenAda ? '<button type="button" class="btn hantu kecil" data-a="hapusToken" style="color:var(--bahaya)">Hapus token</button>' : '') + '</div><div id="info-perangkat"></div></div>' +
        ADM.fld('Nomor WA admin (penerima klaim baru)', ADM.inp('adminWA', c.adminWA), 'adminWA', 'l4') + '<div class="fld l2"><label>Deteksi WA otomatis</label><div style="height:46px;display:flex;align-items:center">' + ADM.saklar('deteksiOtomatis', c.deteksiOtomatis) + '</div></div>' +
        '<div class="fld"><label class="baris-pengaturan" style="padding:0"><span><b>Pengingat harian + Magic Link</b><small>Setiap hari pada jam berikut, member yang belum lapor menerima materi hari ini + link masuk portal.</small></span>' + ADM.saklar('pengingatAktif', c.pengingatAktif) + '</label></div>' +
        ADM.fld('Jam pengingat', ADM.inp('pengingatJam', c.pengingatJam, 'type="time"'), 'pengingatJam', 'l3') + '</div></section>' +
        '<section class="kartu pad masuk-2"><h2 style="font-size:17px">' + ik('pesan') + ' Email</h2>' +
        '<label class="saklar-besar' + (c.emailAktif ? ' on' : '') + '" style="margin-top:12px;cursor:pointer">' + ADM.saklar('emailAktif', c.emailAktif) + '<span><b>Notifikasi Email ' + (c.emailAktif ? 'AKTIF' : 'NONAKTIF') + '</b><small style="display:block;color:var(--redup);font-size:12px">Sisa kuota hari ini: ' + (c.kuotaEmail == null ? '-' : c.kuotaEmail) + ' email (Gmail ±100/hari).</small></span></label>' +
        '<div class="form" style="margin-top:14px">' + ADM.fld('Nama pengirim', ADM.inp('namaPengirim', c.namaPengirim), 'namaPengirim') +
        '<div class="fld"><div style="display:flex;gap:8px"><input class="inp" id="email-tes" placeholder="email@contoh.com" style="height:38px"><button type="button" class="btn kecil" data-a="tesEmail">' + ik('kirim') + 'Kirim Tes Email</button></div></div>' +
        '<div class="fld"><div class="peringatan-dup" style="background:var(--isian);color:var(--tinta-2)">' + ik('info') + '<span>URL portal untuk {link}: <b>' + e(c.appUrl || 'belum diatur (Tampilan & Klasemen)') + '</b><br>Pekerja latar (trigger 1 menit): <b style="color:' + (c.trigger ? 'var(--ok)' : 'var(--bahaya)') + '">' + (c.trigger ? 'aktif' : 'belum aktif — simpan konfigurasi ini') + '</b></span></div></div></div></section></div>' +
        bagianAman(c.aman) +
        '<section class="kartu masuk-3" style="margin-top:16px"><div style="padding:16px 20px 6px"><h2 style="font-size:17px">' + ik('slider') + ' Matriks Notifikasi Otomatis</h2><p class="redup" style="font-size:12.5px">Pilih event mana yang dikirim lewat WA / Email, dan ubah isi templatnya. Variabel: {nama} {link} {institusi} {app} + variabel event.</p></div>' +
        ADM.tabel(['Event', 'WhatsApp', 'Email', ''], c.matriks.map(function (m, i) {
          return '<tr>' + ADM.td('Event', '<b>' + e(m.label) + '</b><br><small class="mono redup">' + e(m.kode) + '</small><div class="mtx-edit" id="mtx-' + i + '" hidden style="margin-top:10px"><input class="inp" data-mx="' + i + '" data-k="subjek" value="' + e(m.subjek) + '" placeholder="Subjek email"><textarea class="inp" data-mx="' + i + '" data-k="pesan" rows="5" style="margin-top:8px">' + e(m.pesan) + '</textarea>' +
            '<button type="button" class="btn hantu kecil" data-a="bawaan" data-i="' + i + '">↺ Kembalikan bawaan</button></div>', 'utama-m') +
            ADM.td('WA', '<input type="checkbox" class="cekbox" data-mx="' + i + '" data-k="wa"' + (m.wa ? ' checked' : '') + (c.waAktif ? '' : ' title="Saklar WA utama mati"') + '>') + ADM.td('Email', '<input type="checkbox" class="cekbox" data-mx="' + i + '" data-k="email"' + (m.email ? ' checked' : '') + '>') +
            ADM.td('', '<button type="button" class="btn kecil" data-a="ubahMx" data-i="' + i + '">' + ik('edit') + 'Ubah</button>') + '</tr>';
        })) + '</section><div style="display:flex;justify-content:flex-end;margin-top:16px"><button type="button" class="btn emas tinggi" data-a="simpan">' + ik('cek-bulat') + 'Simpan Konfigurasi</button></div></form>';
      var f = qs('#form-wa', ctx.el);
      ctx.on('change', '[name=waProfil]', function (t) { qsa('.aman-profil', ctx.el).forEach(function (l) { l.classList.toggle('aktif', l.contains(t)); }); qs('#aman-kustom', ctx.el).hidden = t.value !== 'kustom'; });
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
          var p = { waAktif: x.waAktif, emailAktif: x.emailAktif, deteksiOtomatis: x.deteksiOtomatis, namaPengirim: x.namaPengirim, adminWA: x.adminWA, pengingatAktif: x.pengingatAktif, pengingatJam: x.pengingatJam, matriks: mtx,
            profil: x.waProfil, batasHarian: x.waBatas, jamKirim: x.waJamMulai + '-' + x.waJamSelesai, mengetik: x.waMengetik, pemanasan: x.waPemanasan };
          if (x.waProfil === 'kustom') { p.jeda = x.waJeda; p.gelombang = x.waGel; p.istirahat = x.waIst; }
          if (x.token) p.token = x.token;
          ADM.simpan(t, 'notif.configSimpan', p, { form: f, buang: /^notif\.|^adm\.pengaturan/ }).catch(function () { });
        }
      });
    });
  }

  /* =================== TAMPILAN & KLASEMEN (+ branding, halaman Masuk, scene video) =================== */
  var HALAMAN_LATAR = [['MASUK', 'Masuk', 'user'], ['TUGAS', 'Tugas', 'video'], ['PERINGKAT', 'Peringkat', 'piala'], ['REWARD', 'Reward', 'hadiah'], ['RIWAYAT', 'Buku Kas', 'buku'], ['PROFIL', 'Profil', 'user-plus']];
  /* jenis link galeri (cermin parseEmbed_ di server) */
  function infoEmbed(u) {
    u = String(u || '').trim(); var m;
    if ((m = u.match(/(?:youtube\.com\/(?:shorts\/|watch\?(?:[^#]*&)?v=|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/))) return { jenis: 'youtube', label: 'YouTube', auto: 'https://i.ytimg.com/vi/' + m[1] + '/hq720.jpg', cad: 'https://i.ytimg.com/vi/' + m[1] + '/hqdefault.jpg' };
    if (/instagram\.com\/(?:[A-Za-z0-9_.]+\/)?(?:p|reel|reels|tv)\/[A-Za-z0-9_-]{5,}/.test(u)) return { jenis: 'instagram', label: 'Instagram', auto: '' };
    if (/tiktok\.com\/@[^\/?#]+\/video\/\d{8,}/.test(u)) return { jenis: 'tiktok', label: 'TikTok', auto: '' };
    if (R.idDrive(u)) return { jenis: 'drive', label: 'Video Drive', auto: R.urlGambar('https://drive.google.com/thumbnail?id=' + R.idDrive(u) + '&sz=w600') };
    if (/^(https:\/\/\S+|assets\/\S+)\.(mp4|webm|mov)(\?\S*)?$/i.test(u)) return { jenis: 'video', label: 'Video', auto: '' };
    return null;
  }
  function namaSamar(n) { var p = String(n).split(' '); return p[0] + (p[1] ? ' ' + p[1][0] + '.' : ''); }
  MR.Router.daftar('tampilan', {
    judul: 'Tampilan & Klasemen', kerangka: 'tabel',
    render: function (ctx) {
      return API.Q('adm.pengaturan.get', {}, { segar: 30000 }).then(function (d) {
        if (ctx.basi()) return;
        var s = d.nilai, sup = ADM.me && ADM.me.super, st = ctx.st; st.halPrev = st.halPrev || 'MASUK';
        st.galeri = st.galeri || (d.galeri || []).map(function (g) { return { url: g.url, judul: g.judul, sampul: g.sampulAsli, aktif: g.aktif }; });
        var pola = String(s.BG_POLA_OVERLAY || ''), modePola = /^tanpa$/i.test(pola) ? 'tanpa' : pola ? 'kustom' : 'bawaan';
        var gelap = s.BG_GELAP === undefined || s.BG_GELAP === '' ? 55 : Number(s.BG_GELAP), ya = function (k) { return /^YA$/i.test(s[k] || ''); };
        ctx.el.innerHTML = ADM.kepala('Pengaturan', 'Tampilan &amp; Klasemen', 'Identitas merek (logo, nama, warna), halaman Masuk, scene video, gambar latar, dan leaderboard publik. Semua perubahan langsung terlihat di pratinjau.',
          sup ? '<a class="btn" href="index.html" target="_blank" rel="noopener">' + ik('luar') + 'Buka Portal</a><button type="button" class="btn emas tinggi" data-a="simpan">' + ik('cek-bulat') + 'Simpan Tampilan</button>' : '<span class="chip">Hanya Superadmin yang dapat mengubah</span>') +
          '<div class="tampil-tata"><form id="form-tampil" class="tampil-form tumpuk" style="gap:16px" onsubmit="return false">' +
          /* ---- 1. branding ---- */
          '<section class="kartu pad masuk"><h2 class="h-sek">' + ik('palet') + ' Identitas Merek</h2><div class="form" style="margin-top:12px">' +
          ADM.fld('Nama aplikasi', ADM.inp('APP_NAMA', s.APP_NAMA, 'maxlength="40"'), 'APP_NAMA', 'l3') + ADM.fld('Subjudul', ADM.inp('APP_SUB', s.APP_SUB, 'maxlength="40"'), 'APP_SUB', 'l3') +
          ADM.fld('Nama organisasi', ADM.inp('APP_ORG', s.APP_ORG), 'APP_ORG', 'l3', 'Tampil di sidebar admin & pesan WA') + ADM.fld('WA admin (penerima klaim)', ADM.inp('ADMIN_WA', s.ADMIN_WA, 'inputmode="tel"'), 'ADMIN_WA', 'l3') +
          ADM.isianGambar('APP_LOGO', 'Logo aplikasi', /^assets\/logo\.svg$/.test(s.APP_LOGO || '') ? '' : s.APP_LOGO, { jenis: 'logo', untuk: 'logo', kelas: 'l3', bantuan: 'Kosong = logo bawaan.' }) +
          ADM.isianGambar('APP_FAVICON', 'Ikon tab browser', /^assets\/favicon\.svg$/.test(s.APP_FAVICON || '') ? '' : s.APP_FAVICON, { jenis: 'favicon', untuk: 'favicon', kelas: 'l3', bantuan: 'Kosong = otomatis memakai logo.' }) +
          ADM.fld('Warna utama (gelap)', '<input type="color" class="inp" name="WARNA_UTAMA" value="' + e(s.WARNA_UTAMA || '#0E0E10') + '" style="padding:4px">', 'WARNA_UTAMA', 'l3') + ADM.fld('Warna aksen (emas)', '<input type="color" class="inp" name="WARNA_EMAS" value="' + e(s.WARNA_EMAS || '#D4AF37') + '" style="padding:4px">', 'WARNA_EMAS', 'l3') +
          ADM.fld('URL Portal Member (untuk Magic Link)', ADM.inp('APP_URL', s.APP_URL, 'placeholder="https://portal-anda.vercel.app/"'), 'APP_URL', '', 'Terisi otomatis saat admin login pertama. Ubah bila memakai domain lain.') + '</div>' +
          '<div class="ikon-hp"><div><b>' + ik('hp') + ' Ikon aplikasi di layar HP</b><small>Ikon saat member memasang portal ke layar utama berasal dari file di repo (assets/ikon/). Buat file barunya dari logo di sini.</small></div><button type="button" class="btn kecil" data-a="buatIkon"' + (sup ? '' : ' disabled') + '>' + ik('gambar') + 'Buat ikon dari logo</button><div id="hasil-ikon"></div></div></section>' +
          /* ---- 2. halaman masuk + scene video ---- */
          '<section class="kartu pad masuk-2"><h2 class="h-sek">' + ik('user') + ' Halaman Masuk</h2><div class="form" style="margin-top:12px">' +
          ADM.fld('Judul', ADM.inp('MASUK_JUDUL', s.MASUK_JUDUL || 'Selamat Datang, Member SHAHIB!', 'maxlength="80"'), 'MASUK_JUDUL') +
          ADM.fld('Teks di bawah judul', ADM.area('MASUK_SUB', s.MASUK_SUB || '', 'rows="2" maxlength="300"'), 'MASUK_SUB') + '</div>' +
          '<div class="sekat-sub"><div><b>' + ik('video') + ' Scene video di bawah panel login</b><small>Kartu YouTube Shorts / Instagram / TikTok / video Drive yang bergulir otomatis. Diketuk → diputar di jendela pop-up.</small></div>' + ADM.saklar('EMBED_AKTIF', ya('EMBED_AKTIF')) + '</div>' +
          '<div class="form" id="form-embed"' + (ya('EMBED_AKTIF') ? '' : ' data-mati') + '>' +
          ADM.fld('Judul scene', ADM.inp('EMBED_JUDUL', s.EMBED_JUDUL || 'Syiar Terbaru IbadTour', 'maxlength="80"'), 'EMBED_JUDUL', 'l3') + ADM.fld('Subjudul', ADM.inp('EMBED_SUB', s.EMBED_SUB || ''), 'EMBED_SUB', 'l3') +
          ADM.fld('Jumlah ditampilkan', ADM.inp('EMBED_JUMLAH', s.EMBED_JUMLAH || 8, 'type="number" min="1" max="30"'), 'EMBED_JUMLAH', 'l2', 'Diambil dari urutan teratas yang aktif') +
          ADM.fld('Kecepatan gulir', ADM.sel('EMBED_KECEPATAN', [['lambat', 'Lambat'], ['sedang', 'Sedang'], ['cepat', 'Cepat']], s.EMBED_KECEPATAN || 'sedang'), 'EMBED_KECEPATAN', 'l2') +
          '<div class="fld"><label>Daftar video <small class="redup" id="jml-galeri"></small></label><div class="galeri-ed" id="galeri-ed"></div>' +
          '<button type="button" class="btn kecil" data-a="tambahGaleri" style="margin-top:10px">' + ik('plus') + 'Tambah Video</button>' +
          '<small class="redup" style="display:block;margin-top:6px">Tempel link: <b>youtube.com/shorts/…</b>, <b>instagram.com/reel/…</b> atau <b>/p/…</b>, <b>tiktok.com/@akun/video/…</b>, atau link video Google Drive. Instagram & TikTok perlu <b>sampul</b> diunggah.</small></div></div></section>' +
          /* ---- 3. gambar latar ---- */
          '<section class="kartu pad masuk-3"><h2 class="h-sek">' + ik('gambar') + ' Gambar Latar Portal</h2><p class="redup" style="font-size:12.5px;margin-top:2px">Mengisi pita gelap di bagian atas halaman portal, diberi lapisan gelap agar teks terbaca. Kosongkan untuk gradien bawaan.</p><div class="form" style="margin-top:12px">' +
          ADM.isianGambar('BG_HERO_GLOBAL', 'Gambar utama (semua halaman)', s.BG_HERO_GLOBAL, { jenis: 'latar', untuk: 'hero_global' }) +
          ADM.fld('Ornamen pola', ADM.sel('BG_POLA_MODE', [['bawaan', 'Pola emas bawaan'], ['kustom', 'Pola/gambar kustom'], ['tanpa', 'Tanpa pola']], modePola), 'BG_POLA_MODE', 'l2') +
          '<div class="l4" id="fld-pola"' + (modePola === 'kustom' ? '' : ' hidden') + '>' + ADM.isianGambar('BG_POLA_URL', 'Gambar pola (PNG transparan)', modePola === 'kustom' ? pola : '', { jenis: 'pola', untuk: 'pola' }) + '</div>' +
          ADM.fld('Lapisan gelap: <b id="nilai-gelap">' + gelap + '%</b>', '<input type="range" name="BG_GELAP" min="0" max="90" step="5" value="' + gelap + '" class="rentang">', 'BG_GELAP', '', '50–65% biasanya paling nyaman dibaca.') +
          '<details class="fld latar-per"' + (HALAMAN_LATAR.some(function (h) { return s['BG_' + h[0]]; }) ? ' open' : '') + '><summary>' + ik('layar') + ' Gambar khusus per halaman <small class="redup">(opsional)</small></summary><div class="form" style="margin-top:12px">' +
            HALAMAN_LATAR.map(function (h) { return ADM.isianGambar('BG_' + h[0], 'Halaman ' + h[1], s['BG_' + h[0]], { jenis: 'latar', untuk: h[0].toLowerCase(), kelas: 'l3' }); }).join('') + '</div></details></div></section>' +
          /* ---- 4. leaderboard ---- */
          '<section class="kartu pad masuk-4"><h2 class="h-sek">' + ik('piala') + ' Leaderboard Publik</h2>' +
          '<label class="baris-pengaturan"><span><b>Samarkan nama</b><small>"Ahmad Hidayat" tampil "Ahmad H.". Nomor WA &amp; email tidak pernah tampil publik.</small></span>' + ADM.saklar('LB_SAMARKAN_NAMA', ya('LB_SAMARKAN_NAMA')) + '</label>' +
          '<label class="baris-pengaturan"><span><b>Tampilkan kota</b><small>Domisili di bawah nama.</small></span>' + ADM.saklar('LB_TAMPIL_KOTA', ya('LB_TAMPIL_KOTA')) + '</label>' +
          '<div class="form" style="margin-top:8px">' + ADM.fld('Jumlah baris', ADM.inp('LB_JUMLAH', s.LB_JUMLAH, 'type="number" min="3"'), 'LB_JUMLAH', 'l2') + ADM.fld('Periode default', ADM.sel('LB_PERIODE_DEFAULT', [['semua', 'Periode berjalan'], ['bulan', 'Bulan ini'], ['minggu', 'Minggu ini']], s.LB_PERIODE_DEFAULT), 'LB_PERIODE_DEFAULT', 'l4') +
          '<div class="fld"><a class="info-tautan" href="#/tier">' + ik('medali') + '<span><b>Tier Syiar & Periode</b><small>Nama tier, batas poin, warna, dan periode poin diatur di menu Tier & Periode Syiar.</small></span>' + ik('panah-kanan', 'kecil') + '</a></div>' +
          ADM.fld('Catatan di atas daftar', ADM.area('LB_INFO', s.LB_INFO, 'rows="2"'), 'LB_INFO') + ADM.fld('Kutipan penutup', ADM.area('KUTIPAN', s.KUTIPAN, 'rows="2"'), 'KUTIPAN') + '</div></section></form>' +
          /* ---- pratinjau langsung ---- */
          '<aside class="tampil-prev"><div class="tp-kepala"><span class="label-kecil">' + ik('mata', 'kecil') + ' Pratinjau langsung</span><span class="chip ok" id="tp-live">● Live</span></div>' +
          '<div class="chips kecil" style="margin:8px 0 10px">' + HALAMAN_LATAR.map(function (h) { return '<button type="button" data-a="halPrev" data-h="' + h[0] + '" class="' + (st.halPrev === h[0] ? 'aktif' : '') + '">' + h[1] + '</button>'; }).join('') + '</div>' +
          '<div class="mini-portal" id="mini-portal"><div class="mp-hero"><div class="mp-bg"></div><div class="mp-pola"></div></div><div class="mp-tb"><img alt="" data-mp="logo"><span><b data-mp="nama"></b><small data-mp="sub"></small></span><i></i><i></i></div><div class="mp-isi" id="mp-isi"></div></div>' +
          '<p class="redup" style="font-size:11.5px;margin-top:8px">' + ik('info', 'kecil') + ' Pratinjau mengikuti isian secara langsung. Klik <b>Simpan Tampilan</b> agar berlaku di portal.</p></aside></div>';
        var f = qs('#form-tampil', ctx.el), mp = qs('#mini-portal', ctx.el), ed = qs('#galeri-ed', ctx.el);
        /* ---- editor galeri ---- */
        function gambarGaleri() {
          ed.innerHTML = st.galeri.length ? st.galeri.map(function (g, i) {
            var inf = infoEmbed(g.url);
            return '<div class="galeri-baris' + (g.aktif === false ? ' mati' : '') + '"><span class="gb-no">' + (i + 1) + '</span><div class="gb-isi">' +
              '<div class="gb-atas"><input class="inp" data-g="' + i + '" data-k="url" value="' + e(g.url) + '" placeholder="https://youtube.com/shorts/…" spellcheck="false"><span class="chip ' + (inf ? 'ok' : g.url ? 'ditolak' : '') + '">' + (inf ? inf.label : g.url ? 'Link tidak dikenali' : 'Belum diisi') + '</span></div>' +
              '<input class="inp" data-g="' + i + '" data-k="judul" value="' + e(g.judul || '') + '" placeholder="Judul singkat (opsional)" maxlength="80">' +
              ADM.isianGambar('g_sampul_' + i, 'Sampul ' + (inf && /youtube|drive/.test(inf.jenis) ? '(opsional — otomatis)' : '(disarankan)'), g.sampul || '', { jenis: 'galeri', untuk: 'galeri', kelas: 'kecil' }) + '</div>' +
              '<div class="gb-aksi">' + ADM.saklar('g_aktif_' + i, g.aktif !== false, 'data-g="' + i + '" data-k="aktif" aria-label="Aktif"') +
              '<button type="button" class="btn ikon kecil hantu" data-a="naikG" data-i="' + i + '" aria-label="Naikkan">' + ik('atas') + '</button><button type="button" class="btn ikon kecil hantu" data-a="hapusG" data-i="' + i + '" aria-label="Hapus">' + ik('hapus') + '</button></div></div>';
          }).join('') : '<p class="redup" style="font-size:12.5px;padding:8px 0">Belum ada video. Klik <b>Tambah Video</b>.</p>';
          qs('#jml-galeri', ctx.el).textContent = '(' + st.galeri.filter(function (g) { return g.aktif !== false && g.url; }).length + ' aktif)';
          ADM.pasangGambar(ed, function (n, u) { var m2 = /^g_sampul_(\d+)$/.exec(n || ''); if (m2) { st.galeri[m2[1]].sampul = u; jadwal(); } });
        }
        function ambilGaleri() { qsa('[data-g]', ed).forEach(function (i) { var g = st.galeri[i.dataset.g]; if (g) g[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value.trim(); }); qsa('[name^=g_sampul_]', ed).forEach(function (i) { var g = st.galeri[i.name.slice(9)]; if (g) g.sampul = i.value.trim(); }); }
        /* ---- pratinjau langsung ---- */
        var rafId = 0;
        function jadwal() { if (!rafId) rafId = requestAnimationFrame(function () { rafId = 0; prev(); }); }
        function prev() {
          var x = ADM.ambil(f), h = st.halPrev;
          mp.style.setProperty('--merek', x.WARNA_EMAS || '#D4AF37'); mp.style.setProperty('--emas', x.WARNA_EMAS || '#D4AF37'); mp.style.setProperty('--emas-terang', x.WARNA_EMAS || '#D4AF37'); mp.style.setProperty('--gelap', x.WARNA_UTAMA || '#0E0E10');
          var logo = R.logoApp({ APP_LOGO: x.APP_LOGO }), lg = qs('[data-mp=logo]', mp); if (lg.getAttribute('src') !== logo) { delete lg.dataset.cad; lg.src = logo; }
          qs('[data-mp=nama]', mp).textContent = x.APP_NAMA || 'Nama aplikasi'; qs('[data-mp=sub]', mp).textContent = x.APP_SUB || '';
          var khusus = x['BG_' + h], u = R.urlCss(khusus || x.BG_HERO_GLOBAL), g = Number(x.BG_GELAP) / 100;
          qs('.mp-bg', mp).style.background = u ? 'linear-gradient(180deg, rgba(10,10,11,' + g + '), rgba(10,10,11,' + Math.min(.95, g + .25) + ')), ' + u + ' center 35% / cover no-repeat, ' + (x.WARNA_UTAMA || '#0E0E10') : 'radial-gradient(120% 90% at 85% 0%, rgba(212,175,55,.28), transparent 55%), linear-gradient(160deg,' + (x.WARNA_UTAMA || '#0E0E10') + ', #070708)';
          var pl = qs('.mp-pola', mp); pl.style.backgroundImage = x.BG_POLA_MODE === 'tanpa' ? 'none' : x.BG_POLA_MODE === 'kustom' ? (R.urlCss(x.BG_POLA_URL) || 'none') : ''; pl.style.opacity = u ? .28 : .5;
          qs('#nilai-gelap', ctx.el).textContent = x.BG_GELAP + '%';
          qs('#form-embed', ctx.el).toggleAttribute('data-mati', !x.EMBED_AKTIF);
          var nm = function (n, k) { return '<b>' + e(x.LB_SAMARKAN_NAMA ? namaSamar(n) : n) + '</b>' + (x.LB_TAMPIL_KOTA ? '<small>' + k + '</small>' : ''); };
          var isi = '';
          if (h === 'MASUK') {
            ambilGaleri();
            var gal = st.galeri.filter(function (z) { return z.aktif !== false && infoEmbed(z.url); }).slice(0, Math.max(1, Number(x.EMBED_JUMLAH) || 8));
            isi = '<div class="mp-masuk"><span class="mp-logo"><img alt="" src="' + e(logo) + '"></span><span class="mp-chip">' + ik('petir', 'kecil') + 'Akses Cepat Tanpa Password</span><h4>' + e(x.MASUK_JUDUL || '') + '</h4><p>' + e(x.MASUK_SUB || '') + '</p></div>' +
              '<div class="mp-kartu mp-cari">' + ik('cari', 'kecil') + '<span>Ketik nama atau 4 digit WA…</span></div>' +
              (x.EMBED_AKTIF ? '<div class="mp-scene"><b>' + e(x.EMBED_JUDUL || '') + '</b><small>' + e(x.EMBED_SUB || '') + '</small><div class="mp-strip ' + e(x.EMBED_KECEPATAN || 'sedang') + '"><div class="mp-jalur">' + (gal.length ? gal.concat(gal).map(function (z) {
                var inf = infoEmbed(z.url), sp = R.urlGambar(z.sampul, 400) || inf.auto;
                return '<span class="mp-vid j-' + inf.jenis + '">' + (sp ? '<img alt="" src="' + e(sp) + '"' + (inf.cad ? ' data-cadangan="' + e(inf.cad) + '"' : '') + '>' : '') + '<i>' + ik('play', 'kecil') + '</i><em>' + e(z.judul || inf.label) + '</em></span>';
              }).join('') : '<span class="mp-vid kosong">Belum ada video</span>') + '</div></div></div>' : '');
          } else if (h === 'TUGAS') {
            isi = '<div class="mp-halo">Halo, Travelpreneur 👋</div><div class="mp-dua"><div class="mp-kartu"><small>Saldo Poin Aktif</small><b>125</b></div><div class="mp-kartu emas"><small>Total Poin Syiar</small><b>240</b></div></div><div class="mp-kartu mp-materi"><span></span><div><b>Materi Hari Ini</b><small>Reels #48 · +3 Poin</small></div></div>';
          } else if (h === 'PERINGKAT') {
            isi = '<div class="mp-halo">Leaderboard Syiar</div><div class="mp-kartu mp-info">' + ik('info', 'kecil') + '<span>' + e(x.LB_INFO || '') + '</span></div>' +
              '<div class="mp-podium"><div class="p2"><span>2</span>' + nm('Siti Rahmawati', 'Bondowoso') + '</div><div class="p1"><span>1</span>' + nm('Ahmad Hidayat', 'Jember') + '</div><div class="p3"><span>3</span>' + nm('Fajar Nugraha', 'Lumajang') + '</div></div>' +
              '<p class="mp-kutip">' + e(x.KUTIPAN || '') + '</p>';
          } else if (h === 'REWARD') {
            isi = '<div class="mp-halo">Katalog Hadiah</div><div class="mp-dua"><div class="mp-kartu mp-hadiah"><span></span><b>Voucher Umrah</b><small>300 Poin</small></div><div class="mp-kartu mp-hadiah"><span></span><b>Koper Kabin</b><small>100 Poin</small></div></div>';
          } else if (h === 'RIWAYAT') {
            isi = '<div class="mp-halo">Saldo Poin Aktif</div><div class="mp-kartu"><small>Buku Kas Poin</small><b>125 Poin</b></div><div class="mp-kartu"><small>Laporan Reels Disetujui</small><b>+3</b></div>';
          } else {
            isi = '<div class="mp-profil"><span>AH</span><b>Ahmad Hidayat</b><small>SHB-0001 · Gold</small></div><div class="mp-kartu"><small>Domisili</small><b>Jember</b></div>';
          }
          var wadah = qs('#mp-isi', mp); if (wadah._html !== isi) { wadah.innerHTML = isi; wadah._html = isi; }
          mp.dataset.hal = h;
        }
        gambarGaleri();
        ADM.pasangGambar(f, function () { jadwal(); });
        f.addEventListener('input', jadwal); f.addEventListener('change', jadwal); prev();
        if (!sup) { qsa('input, select, textarea, button[data-ig]', f).forEach(function (i) { i.disabled = true; }); }
        ctx.on('change', '[name=BG_POLA_MODE]', function (t) { qs('#fld-pola', ctx.el).hidden = t.value !== 'kustom'; jadwal(); });
        ctx.on('change', '[data-k=aktif][data-g]', function (t) { ambilGaleri(); t.closest('.galeri-baris').classList.toggle('mati', !t.checked); qs('#jml-galeri', ctx.el).textContent = '(' + st.galeri.filter(function (g) { return g.aktif !== false && g.url; }).length + ' aktif)'; jadwal(); });
        ctx.on('input', '[data-k=url][data-g]', MR.U.debounce(function (t) {
          ambilGaleri(); var inf = infoEmbed(t.value), c = t.parentNode.querySelector('.chip');
          c.className = 'chip ' + (inf ? 'ok' : t.value ? 'ditolak' : ''); c.textContent = inf ? inf.label : t.value ? 'Link tidak dikenali' : 'Belum diisi'; jadwal();
        }, 250));
        ctx.aksi({
          halPrev: function (t) { st.halPrev = t.dataset.h; qsa('[data-a=halPrev]', ctx.el).forEach(function (b) { b.classList.toggle('aktif', b === t); }); prev(); },
          tambahGaleri: function () { ambilGaleri(); st.galeri.push({ url: '', judul: '', sampul: '', aktif: true }); gambarGaleri(); var u = qsa('[data-k=url]', ed); u[u.length - 1].focus(); st.halPrev = 'MASUK'; prev(); },
          hapusG: function (t) { ambilGaleri(); st.galeri.splice(Number(t.dataset.i), 1); gambarGaleri(); jadwal(); },
          naikG: function (t) { ambilGaleri(); var i = Number(t.dataset.i); if (i > 0) { var z = st.galeri[i]; st.galeri[i] = st.galeri[i - 1]; st.galeri[i - 1] = z; } gambarGaleri(); jadwal(); },
          buatIkon: function (t) {
            var x = ADM.ambil(f);
            MR.UI.kerja(t, function () { return ADM.buatIkon(x.APP_LOGO || 'assets/logo.svg', x.WARNA_UTAMA || '#0E0E10'); }).then(function (daftar) {
              qs('#hasil-ikon', ctx.el).innerHTML = '<div class="ikon-hasil">' + daftar.map(function (z) { return '<a class="ikon-file" href="' + z.dataUrl + '" download="' + z.nama + '"><img src="' + z.dataUrl + '" alt=""><span>' + z.nama + '</span><small>' + z.ukuran + '×' + z.ukuran + ' · ' + ik('unduh', 'kecil') + 'Unduh</small></a>'; }).join('') + '</div>' +
                '<ol class="ikon-langkah"><li>Unduh ke-4 file di atas (nama file jangan diubah).</li><li>Timpa file dengan nama sama di folder <b>assets/ikon/</b> pada folder repo portal.</li><li>Jalankan <code>git add .</code> → <code>git commit -m "Ganti ikon"</code> → <code>git push</code>.</li><li>Member yang sudah memasang aplikasi: hapus lalu pasang ulang agar ikon berganti.</li></ol>';
            }).catch(function (er) { MR.UI.galat(er && er.message ? er : { message: 'Logo tidak bisa diolah. Unggah logo lewat tombol Unggah gambar, lalu coba lagi.' }); });
          },
          simpan: function (t) {
            ambilGaleri();
            var x = ADM.ambil(f), n = {};
            x.BG_POLA_OVERLAY = x.BG_POLA_MODE === 'tanpa' ? 'TANPA' : x.BG_POLA_MODE === 'kustom' ? x.BG_POLA_URL : '';
            if (x.BG_POLA_MODE === 'kustom' && !x.BG_POLA_URL) { MR.UI.tandaiGalat(f, { BG_POLA_URL: 'Unggah pola atau pilih "Pola emas bawaan".' }); return; }
            delete x.BG_POLA_MODE; delete x.BG_POLA_URL;
            if (!x.APP_LOGO) x.APP_LOGO = 'assets/logo.svg';
            Object.keys(x).forEach(function (k) { if (/^g_/.test(k)) return; n[k] = typeof x[k] === 'boolean' ? (x[k] ? 'YA' : 'TIDAK') : x[k]; });
            var galeri = st.galeri.slice();
            MR.UI.kerja(t, function () {
              return API.T('adm.pengaturan.simpan', { nilai: n }, { buang: /^adm\.|^pub\.|^member\./ }).then(function () { return API.T('adm.galeri.simpan', { items: galeri }, { buang: /^adm\.|^pub\./ }); });
            }, { form: f }).then(function () {
              var app = {}; try { app = JSON.parse(localStorage.getItem('rr_brand') || '{}') || {}; } catch (er) { }
              R.branding(Object.assign(app, n)); st.galeri = null;
              MR.UI.toast('Tampilan tersimpan & langsung berlaku di portal.', 'ok'); MR.Router.muatUlang();
            }).catch(function (er) {
              var fl = er && er.fields; if (fl) Object.keys(fl).forEach(function (k) { var m2 = /^[gs](\d+)$/.exec(k); if (m2) { var b = qsa('.galeri-baris', ed)[m2[1]]; if (b) { b.classList.add('salah'); b.scrollIntoView({ block: 'center', behavior: 'smooth' }); } } });
            });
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
        var eks = [['member', 'Data Member', 'users', false], ['laporan', 'Laporan Reels', 'kamera', true], ['penyesuaian', 'Penyesuaian Poin', 'koin', true], ['penukaran', 'Klaim / Penukaran', 'paket', true], ['tugas', 'Laporan Tugas Tambahan', 'bintang', true], ['leaderboard', 'Leaderboard', 'piala', false], ['audit', 'Audit Log', 'audit', true]];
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
  /* Tab "Import CSV" di halaman Kelola Member (khusus Superadmin; rute & tab: admin-member.js) */
  ADM.halImport = ({
    judul: 'Kelola Member', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.sumber = st.sumber || 'csv';
      ctx.el.innerHTML = ADM.kepala('Konten & Member', 'Kelola Member', 'Isi data member massal: unduh template CSV, isi di Excel / Google Sheets, lalu unggah di sini. Kolom dikenali dari nama header, aman dijalankan ulang tanpa data ganda.',
        '<button type="button" class="btn" data-a="template">' + ik('unduh') + 'Unduh Template CSV</button>') + (ctx.tab || '') +
        '<div class="grid g-2-1" style="align-items:start"><section class="kartu pad masuk"><div class="tab-hitung" style="display:inline-flex;margin-bottom:14px"><button type="button" data-a="sumber" data-s="csv" class="' + (st.sumber === 'csv' ? 'aktif' : '') + '">' + ik('sheet') + 'File CSV</button><button type="button" data-a="sumber" data-s="sheet" class="' + (st.sumber === 'sheet' ? 'aktif' : '') + '">' + ik('database') + 'Spreadsheet Lain</button></div>' +
        '<form class="form" id="form-imp" onsubmit="return false">' + (st.sumber === 'csv' ? '<div class="fld"><label class="kartu pad" style="display:block;border:2px dashed var(--garis-emas-kuat);text-align:center;cursor:pointer">' + ik('upload', 'besar') + '<b style="display:block;margin-top:8px">' + (st.rows ? st.rows.length + ' baris terbaca dari ' + e(st.namaFile) : 'Pilih file CSV') + '</b><small class="redup">Gunakan template CSV · judul kolom dikenali otomatis</small><input type="file" accept=".csv,text/csv" id="csv-imp" hidden></label></div>'
          : ADM.fld('URL / ID spreadsheet sumber (akun Google yang sama)', ADM.inp('url', st.url || '', 'placeholder="https://docs.google.com/spreadsheets/d/…"'), 'url', 'l4', 'Hanya dibaca — tidak pernah ditulis.') + ADM.fld('Nama sheet', ADM.inp('sheet', st.sheet || '', 'placeholder="Kosong = sheet pertama"'), 'sheet', 'l2')) +
        '<div class="fld"><label class="baris-pengaturan" style="padding:0"><span><b>Impor saldo poin awal</b><small>Kolom Saldo/Poin menjadi penyesuaian "Saldo Awal" (sekali per member, tidak dobel bila diulang).</small></span>' + ADM.saklar('saldoAwal', st.saldoAwal !== false) + '</label></div>' +
        '<div class="fld"><label class="baris-pengaturan" style="padding:0"><span><b>Perbarui data yang sudah ada</b><small>Nama/email/kota member yang nomornya sudah terdaftar ikut diperbarui.</small></span>' + ADM.saklar('timpa', !!st.timpa) + '</label></div>' +
        '<div class="fld" style="flex-direction:row;gap:8px;flex-wrap:wrap"><button type="button" class="btn" data-a="pindai">' + ik('pindai') + 'Pindai (Dry-run)</button><button type="button" class="btn hitam" data-a="jalan">' + ik('upload') + 'Jalankan Import</button></div></form>' +
        '<div id="hasil-imp" style="margin-top:14px">' + (st.hasil ? hasilImport(st.hasil) : '') + '</div></section>' +
        '<section class="kartu pad masuk-2"><h3>' + ik('info') + ' Cara isi data massal</h3><ol class="redup langkah-imp"><li>Klik <b>Unduh Template CSV</b>.</li><li>Buka di Excel / Google Sheets. <b>Satu baris = satu member.</b> Jangan ubah baris judul.</li><li>Simpan sebagai <b>CSV</b> (Excel: <i>File → Save As → CSV UTF-8</i>; Google Sheets: <i>File → Download → .csv</i>).</li><li>Pilih file di sini → <b>Pindai</b> untuk melihat hasilnya dulu (belum ada yang ditulis).</li><li>Periksa peringatan, lalu <b>Jalankan Import</b>. Kirim Magic Link ke member baru dari tab Member.</li></ol>' +
          '<h3 style="margin-top:14px">' + ik('daftar') + ' Kolom yang dikenali</h3><div class="kolom-imp">' + kolomImport().map(function (k) { return '<span class="chip ' + (k[1] ? 'emas' : 'biasa') + '" title="' + e(k[2]) + '">' + e(k[0]) + (k[1] ? ' *' : '') + '</span>'; }).join('') + '</div>' +
          '<p class="redup" style="font-size:12px;margin-top:8px">* wajib. No_WhatsApp dipakai sebagai kunci: nomor yang sudah terdaftar tidak dibuat dobel (diperbarui bila "Perbarui data yang sudah ada" aktif). Kolom biodata mengikuti <b>Atur Isian Biodata</b>.</p></section></div>';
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
        template: function (t) {
          MR.UI.kerja(t, function () { return API.Q('adm.member.list', {}, { segar: 60000 }); }).then(function (d) {
            var kol = kolomImport(d.biodata), sel = function (v) { v = String(v == null ? '' : v); return /[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
            ADM.unduh('template_import_member.csv', '\ufeff' + kol.map(function (k) { return sel(k[0]); }).join(',') + '\r\n' + kol.map(function (k) { return sel(k[3]); }).join(',') + '\r\n');
            MR.UI.toast('Template diunduh. Hapus baris contoh sebelum diisi.', 'ok');
          }).catch(function () { });
        }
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
  var MODE_LOGIN = [
    ['sandi', 'Sandi saja', 'kunci', 'Username/email + kata sandi. Tanpa pengaturan tambahan.'],
    ['google', 'Google saja', 'perisai', 'Admin masuk dengan akun Google terdaftar. Superadmin tetap bisa memakai sandi sebagai cadangan.'],
    ['keduanya', 'Google + sandi', 'users', 'Tombol Google dan form sandi tampil bersama. Paling fleksibel.']];
  function sandiAcak(n) {
    var h = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789', a = new Uint32Array(n || 14), s = '';
    (W.crypto || W.msCrypto).getRandomValues(a);
    for (var i = 0; i < a.length; i++) s += h[a[i] % h.length];
    return /\d/.test(s) && /[A-Za-z]/.test(s) ? s : sandiAcak(n);
  }
  function kartuLogin(L) {
    var mode = L.mode || 'sandi', origin = location.origin;
    return '<section class="kartu pad masuk mode-login"><div class="ml-kepala"><div><h3>' + ik('gembok') + ' Metode Login Admin</h3><p class="redup">Cara admin masuk ke konsol ini. Berlaku untuk login berikutnya — sesi yang sedang berjalan tidak terputus.</p></div>' +
      '<span class="chip ' + (mode === 'sandi' ? '' : 'emas') + '">Aktif: ' + e(MODE_LOGIN.filter(function (m) { return m[0] === mode; })[0][1]) + '</span></div>' +
      '<div class="ml-pilihan" role="radiogroup">' + MODE_LOGIN.map(function (m) {
        return '<label class="ml-opsi"><input type="radio" name="mode" value="' + m[0] + '"' + (m[0] === mode ? ' checked' : '') + '><span class="ml-isi"><span class="ml-ik">' + ik(m[2]) + '</span><b>' + e(m[1]) + '</b><small>' + e(m[3]) + '</small></span></label>';
      }).join('') + '</div>' +
      '<div class="fld ml-cid" data-k="clientId"' + (mode === 'sandi' ? ' hidden' : '') + '><label>Google OAuth Client ID</label>' +
        '<input class="inp mono" name="clientId" value="' + e(L.clientIdTersimpan || '') + '" placeholder="1234567890-xxxxxxxx.apps.googleusercontent.com" autocomplete="off" spellcheck="false">' +
        '<small class="redup">Buat gratis di <b>Google Cloud Console → APIs &amp; Services → Credentials → Create credentials → OAuth client ID</b> (jenis <i>Web application</i>). Isi <b>Authorized JavaScript origins</b> dengan <code>' + e(origin) + '</code>. Langkah lengkap ada di PANDUAN-INSTALASI.md.</small><span class="galat"></span></div>' +
      (mode !== 'sandi' && L.tanpaEmail && L.tanpaEmail.length ? '<div class="peringatan-dup" style="display:flex;margin-top:12px">' + ik('peringatan') + '<span><b>' + L.tanpaEmail.length + ' admin aktif belum punya email</b> (' + e(L.tanpaEmail.join(', ')) + ') — mereka tidak bisa masuk dengan Google sebelum emailnya diisi.</span></div>' : '') +
      '<div class="ml-kaki"><small class="redup">' + ik('pesan', 'kecil') + ' Kode lupa sandi dikirim lewat Gmail pemilik Apps Script' + (L.kuotaEmail != null ? ' · sisa kuota hari ini <b>' + F.angka(L.kuotaEmail) + '</b> email' : '') + '.</small>' +
      '<button type="button" class="btn hitam" data-a="simpanMode">' + ik('cek') + 'Simpan Metode Login</button></div></section>';
  }
  MR.Router.daftar('akun', {
    judul: 'Akun Admin', kerangka: 'tabel',
    render: function (ctx) {
      return API.Q('adm.akun.list', {}, { segar: 30000 }).then(function (d) {
        if (ctx.basi()) return;
        var L = d.login || { mode: 'sandi' };
        try { localStorage.setItem('rr_admin_login', JSON.stringify({ mode: L.mode, google: L.google, clientId: L.mode !== 'sandi' ? L.clientIdTersimpan || '' : '' })); } catch (x) { }
        ctx.el.innerHTML = ADM.kepala('Pengaturan', 'Akun Admin', '<b>Superadmin</b>: semua menu termasuk pengaturan, WhatsApp, import & akun. <b>Admin</b>: operasional harian (verifikasi, input manual, poin, katalog, klaim, materi, member, aktivitas member). Sandi disimpan sebagai hash + salt di Script Properties.',
          '<button type="button" class="btn hitam" data-a="tambah">' + ik('user-plus') + 'Tambah Admin</button>') +
          kartuLogin(L) +
          '<section class="kartu masuk-2" style="margin-top:16px">' + ADM.tabel(['Admin', 'Email (login & Google)', 'Peran', 'Status', 'Login terakhir', 'Aksi'], d.rows.map(function (a) {
            return '<tr>' + ADM.td('Admin', '<div class="sel-orang">' + ADM.avatar(ADM.inisial(a.nama), a.peran === 'Superadmin' ? 'emas' : 'terang') + '<div><b>' + e(a.nama) + '</b><small class="mono">' + e(a.username) + '</small></div></div>', 'utama-m') +
              ADM.td('Email', a.email ? '<small>' + e(a.email) + '</small>' : '<small class="redup">' + ik('peringatan', 'kecil') + ' belum diisi</small>') +
              ADM.td('Peran', '<span class="chip ' + (a.peran === 'Superadmin' ? 'emas' : '') + '">' + e(a.peran) + '</span>') + ADM.td('Status', ADM.chip(a.status)) + ADM.td('Login', '<small>' + e(a.login ? F.tglJam(a.login) : 'Belum pernah') + '</small>') +
              ADM.td('Aksi', '<div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn kecil" data-a="edit" data-id="' + e(a.id) + '">' + ik('edit') + 'Edit</button><button type="button" class="btn kecil" data-a="sandi" data-id="' + e(a.id) + '">' + ik('kunci') + 'Atur Sandi</button></div>') + '</tr>';
          })) + '</section><section class="kartu pad masuk-3" style="margin-top:16px;max-width:680px"><h3>' + ik('perisai') + ' Keamanan</h3><ul class="redup" style="font-size:13px;line-height:1.7;padding-left:18px;margin-top:8px"><li>Login boleh memakai username <b>atau</b> email akun.</li><li>5× salah sandi → akun terkunci 15 menit.</li><li>Sesi berakhir otomatis setelah 6 jam.</li><li>Atur sandi / nonaktifkan akun langsung mengeluarkan sesi aktifnya.</li><li>Lupa sandi: tombol <b>Lupa kata sandi?</b> di halaman login mengirim kode 6 digit ke email akun (berlaku 15 menit, maks. 5 percobaan).</li><li>Mode <b>Google saja</b>: Superadmin tetap bisa masuk dengan sandi sebagai cadangan.</li><li>Darurat total: jalankan <code>resetSandiAdmin()</code> di editor Apps Script.</li></ul></section>';
        var byId = {}; d.rows.forEach(function (a) { byId[a.id] = a; });
        var kartu = qs('.mode-login', ctx.el);
        kartu.addEventListener('change', function (ev) { if (ev.target.name === 'mode') qs('.ml-cid', kartu).hidden = ev.target.value === 'sandi'; });
        function tampilSandi(h) {
          if (!h || !h.sandiSekali) return;
          var m = MR.UI.modal({ judul: 'Kata sandi untuk ' + h.username, sempit: true, isi: '<p class="redup" style="font-size:13px">Catat &amp; kirim lewat jalur aman. <b>Hanya tampil sekali.</b></p><div class="kartu pad" style="margin-top:12px;text-align:center;font:800 22px ui-monospace,monospace;letter-spacing:.06em">' + e(h.sandiSekali) + '</div>', kaki: '<button type="button" class="btn" id="salin-s">' + ik('salin') + 'Salin</button><button type="button" class="btn hitam" data-tutup>Sudah dicatat</button>', tanpaTutupLuar: true });
          qs('#salin-s', m.el).onclick = function () { var b = this; R.salin(h.sandiSekali).then(function () { R.sukses(b, 'Tersalin'); }); };
        }
        function form(a) {
          a = a || {};
          var m = MR.UI.modal({ judul: a.id ? 'Edit Admin' : 'Tambah Admin', sempit: true, isi: '<form class="form" onsubmit="return false">' + ADM.fld('Username', ADM.inp('username', a.username, 'autocapitalize="none" placeholder="huruf kecil, mis. verifikator2"'), 'username') + ADM.fld('Nama tampilan', ADM.inp('nama', a.nama), 'nama') +
            ADM.fld('Email', ADM.inp('email', a.email, 'type="email" inputmode="email" autocapitalize="none" placeholder="nama@gmail.com"'), 'email', '', 'Dipakai untuk login (pengganti username), tombol Google, dan kode lupa sandi.') +
            ADM.fld('Peran', ADM.sel('peran', [['Admin', 'Admin (operasional)'], ['Superadmin', 'Superadmin']], a.peran || 'Admin'), 'peran', 'l3') + ADM.fld('Status', ADM.sel('status', [['Aktif', 'Aktif'], ['Nonaktif', 'Nonaktif']], a.status || 'Aktif'), 'status', 'l3') +
            (a.id ? '' : ADM.fld('Sandi awal (opsional)', '<input class="inp mono" name="sandiBaru" type="text" autocomplete="new-password" spellcheck="false" placeholder="kosongkan = dibuat acak">', 'sandiBaru', '', 'Minimal 10 karakter, huruf + angka. Bila dikosongkan, sistem membuat sandi acak yang tampil sekali.')) + '</form>',
            kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="ok-a">Simpan</button>' });
          qs('#ok-a', m.el).onclick = function () { var x = ADM.ambil(m.el); x.id = a.id; if (!x.sandiBaru) delete x.sandiBaru; ADM.simpan(this, 'adm.akun.simpan', x, { modal: m, form: qs('form', m.el), buang: /^adm\.akun/ }).then(tampilSandi).catch(function () { }); };
        }
        function aturSandi(a) {
          var m = MR.UI.modal({ judul: 'Atur sandi · ' + a.username, sub: 'Sandi lama langsung tidak berlaku & sesi aktifnya berakhir', sempit: true,
            isi: '<form class="form" onsubmit="return false">' + ADM.fld('Sandi baru', '<div class="inp-aksi"><input class="inp mono" name="sandiBaru" type="text" autocomplete="new-password" spellcheck="false" placeholder="min. 10 karakter, huruf + angka"><button type="button" class="btn kecil" data-x="acak">' + ik('ulang') + 'Buat acak</button></div>', 'sandiBaru') +
              '<p class="redup" style="font-size:12.5px;line-height:1.55">Kirim sandi ke admin lewat jalur aman (mis. WhatsApp pribadi). Admin bisa menggantinya sendiri lewat menu profil → <b>Ganti Kata Sandi</b>.</p></form>',
            kaki: '<button type="button" class="btn" id="salin-sb">' + ik('salin') + 'Salin</button><button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="ok-s">' + ik('kunci') + 'Simpan Sandi</button>' });
          var inp = qs('[name=sandiBaru]', m.el);
          qs('[data-x=acak]', m.el).onclick = function () { inp.value = sandiAcak(14); inp.dispatchEvent(new Event('input', { bubbles: true })); };
          qs('#salin-sb', m.el).onclick = function () { var b = this; if (inp.value) R.salin(inp.value).then(function () { R.sukses(b, 'Tersalin'); }); };
          qs('#ok-s', m.el).onclick = function () {
            if (!inp.value.trim()) { MR.UI.tandaiGalat(qs('form', m.el), { sandiBaru: 'Isi atau buat acak' }); return; }
            ADM.simpan(this, 'adm.akun.simpan', { id: a.id, username: a.username, nama: a.nama, peran: a.peran, status: a.status, sandiBaru: inp.value.trim() }, { modal: m, form: qs('form', m.el), buang: /^adm\.akun/ }).catch(function () { });
          };
          setTimeout(function () { inp.focus(); }, 60);
        }
        ctx.aksi({
          tambah: function () { form(null); }, edit: function (t) { form(byId[t.dataset.id]); }, sandi: function (t) { aturSandi(byId[t.dataset.id]); },
          simpanMode: function (t) {
            var x = ADM.ambil(kartu), mode = x.mode || 'sandi';
            if (mode !== 'sandi' && !x.clientId) { MR.UI.tandaiGalat(kartu, { clientId: 'Wajib untuk login Google' }); return; }
            var lanjut = mode === 'google' ? MR.UI.konfirmasi({ judul: 'Aktifkan "Google saja"?', pesan: 'Admin biasa hanya bisa masuk dengan akun Google yang emailnya terdaftar. Superadmin tetap bisa memakai sandi. Pastikan email semua admin sudah diisi dan Client ID sudah diuji.', ok: 'Ya, aktifkan' }) : Promise.resolve(true);
            lanjut.then(function (ya) {
              if (!ya) return;
              ADM.simpan(t, 'adm.loginmode.simpan', { mode: mode, clientId: mode === 'sandi' ? '' : x.clientId }, { form: kartu, buang: /^adm\.akun/ }).then(function (h) {
                var li = (h && h.login) || {};
                try { localStorage.setItem('rr_admin_login', JSON.stringify({ mode: li.mode, google: li.google, clientId: li.mode !== 'sandi' ? li.clientIdTersimpan || '' : '' })); } catch (y) { }
              }).catch(function () { });
            });
          }
        });
      });
    }
  });
})(window, document);
