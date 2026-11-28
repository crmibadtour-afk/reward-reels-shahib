/* =====================================================================
 * ADMIN — TUGAS TAMBAHAN (v1.2)
 * Tugas opsional berpoin selain lapor reels (follow, subscribe, bagikan,
 * testimoni…). Admin mengatur tugas & memverifikasi bukti dari member.
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var R = W.RR, F = R.F, e = R.e, API = W.API, ADM = W.ADM, qs = MR.qs, qsa = MR.qsa;
  var IKON = { kamera: ['Instagram / foto', 'ig'], video: ['YouTube / video', 'yt'], musik: ['TikTok / musik', 'tt'], users: ['Komunitas / Facebook', 'fb'], wa: ['WhatsApp / chat', 'wa'],
    bagikan: ['Bagikan', 'emas'], tautan: ['Link', 'emas'], bintang: ['Umum', 'emas'], pesan: ['Testimoni', 'emas'], hadiah: ['Hadiah', 'emas'], piala: ['Lomba', 'emas'], toa: ['Pengumuman', 'emas'] };
  var FREK = { sekali: 'Sekali saja', harian: 'Setiap hari', mingguan: 'Setiap minggu', bulanan: 'Setiap bulan' };
  var BUKTI = { screenshot: 'Screenshot', link: 'Link', teks: 'Jawaban teks', tanpa: 'Tanpa bukti' };
  ADM.ikonTugas = function (ikon, besar) { var x = IKON[ikon] || IKON.bintang; return '<span class="tg-ikon ' + x[1] + (besar ? ' besar' : '') + '">' + ik(IKON[ikon] ? ikon : 'bintang') + '</span>'; };

  function kartuPrev(x) {
    return '<article class="tugas-k prev"><div class="tg-atas">' + ADM.ikonTugas(x.ikon) + '<div class="tumbuh"><b>' + e(x.judul || 'Judul tugas') + '</b><small>' + e(FREK[x.frekuensi] || 'Sekali saja') + (x.verifikasi === 'otomatis' ? ' · langsung dapat poin' : ' · diverifikasi admin') + '</small></div>' +
      '<span class="lencana-poin">+' + (Number(x.poin) || 0) + '</span></div><p>' + e(x.deskripsi || 'Deskripsi singkat tugas untuk member…') + '</p>' +
      '<div class="tg-tombol">' + (x.link ? '<span class="btn kecil">' + ik('luar') + e(x.tombol || 'Buka link') + '</span>' : '') + '<span class="btn emas kecil">' + ik(x.bukti === 'tanpa' ? 'cek' : 'upload') + (x.bukti === 'tanpa' ? 'Tandai selesai' : 'Kirim bukti') + '</span></div></article>';
  }
  function formTugas(t, ikonList) {
    t = t || { poin: 5, frekuensi: 'sekali', bukti: 'screenshot', verifikasi: 'manual', ikon: 'bintang', status: 'Aktif' };
    var m = MR.UI.modal({ judul: t.id ? 'Edit Tugas' : 'Tambah Tugas Tambahan', lebar: true, isi: '<div class="grid g-2-1"><form class="form" id="form-tugas" onsubmit="return false">' +
      ADM.fld('Judul tugas *', ADM.inp('judul', t.judul, 'placeholder="Follow Instagram resmi IbadTour" maxlength="100"'), 'judul') +
      ADM.fld('Deskripsi / cara mengerjakan', ADM.area('deskripsi', t.deskripsi, 'rows="3" maxlength="600" placeholder="Jelaskan langkah singkat untuk member"'), 'deskripsi') +
      '<div class="fld"><label>Ikon</label><div class="chips kecil bungkus" id="pilih-ikon">' + ikonList.map(function (k) { var x = IKON[k] || IKON.bintang; return '<button type="button" data-ikon="' + k + '" class="' + (t.ikon === k ? 'aktif' : '') + '" title="' + e(x[0]) + '">' + ik(k) + e(x[0]) + '</button>'; }).join('') + '</div><input type="hidden" name="ikon" value="' + e(t.ikon || 'bintang') + '"></div>' +
      ADM.fld('Link tujuan (opsional)', ADM.inp('link', t.link, 'placeholder="https://www.instagram.com/akun-resmi"'), 'link', 'l4', 'Mis. halaman Instagram/YouTube yang harus di-follow.') + ADM.fld('Teks tombol', ADM.inp('tombol', t.tombol, 'placeholder="Buka Instagram" maxlength="30"'), 'tombol', 'l2') +
      '<div class="fld l2" data-k="poin"><label>Poin *</label><div class="penghitung"><button type="button" data-a="pmin" aria-label="Kurangi">' + ik('minus') + '</button><input name="poin" type="number" min="1" value="' + (t.poin || 5) + '"><button type="button" data-a="pplus" aria-label="Tambah">' + ik('plus') + '</button></div><span class="galat"></span></div>' +
      ADM.fld('Bisa dikerjakan', ADM.sel('frekuensi', Object.keys(FREK).map(function (k) { return [k, FREK[k]]; }), t.frekuensi), 'frekuensi', 'l2') +
      ADM.fld('Bukti dari member', ADM.sel('bukti', Object.keys(BUKTI).map(function (k) { return [k, BUKTI[k]]; }), t.bukti), 'bukti', 'l2') +
      ADM.fld('Petunjuk bukti', ADM.inp('petunjuk', t.petunjuk, 'placeholder="Screenshot profil yang menunjukkan tombol Mengikuti" maxlength="200"'), 'petunjuk') +
      '<div class="fld"><label>Verifikasi</label><div class="seg"><span class="pil"></span><button type="button" data-a="ver" data-v="manual" class="' + (t.verifikasi !== 'otomatis' ? 'aktif' : '') + '">' + ik('pindai') + 'Dicek admin</button><button type="button" data-a="ver" data-v="otomatis" class="' + (t.verifikasi === 'otomatis' ? 'aktif' : '') + '">' + ik('petir') + 'Otomatis (langsung dapat poin)</button></div><input type="hidden" name="verifikasi" value="' + e(t.verifikasi || 'manual') + '"></div>' +
      ADM.fld('Mulai', ADM.inp('mulai', t.mulai, 'type="date"'), 'mulai', 'l2', 'Kosong = mulai sekarang') + ADM.fld('Selesai', ADM.inp('selesai', t.selesai, 'type="date"'), 'selesai', 'l2', 'Kosong = tanpa batas') +
      ADM.fld('Kuota peserta', ADM.inp('kuota', t.kuota || '', 'type="number" min="0" placeholder="0 = tanpa batas"'), 'kuota', 'l2', 'Maks. jumlah laporan yang bisa dapat poin') +
      ADM.fld('Status', ADM.sel('status', [['Aktif', 'Aktif'], ['Nonaktif', 'Nonaktif'], ['Arsip', 'Arsip']], t.status || 'Aktif'), 'status', 'l2') + ADM.fld('Urutan tampil', ADM.inp('urutan', t.urutan || '', 'type="number" placeholder="otomatis"'), 'urutan', 'l2') + '</form>' +
      '<div><span class="label-kecil">Pratinjau di portal member</span><div id="prev-tugas" style="margin-top:8px"></div><div class="kunci-info" style="margin-top:12px">' + ik('info') + '<span><b>Dicek admin</b> cocok untuk follow/subscribe (perlu melihat screenshot). <b>Otomatis</b> cocok untuk tugas ringan seperti testimoni — poin langsung masuk.</span></div></div></div>',
      kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn hitam" id="ok-tg">' + ik('cek') + 'Simpan Tugas</button>' });
    var f = qs('#form-tugas', m.el), prev = function () { qs('#prev-tugas', m.el).innerHTML = kartuPrev(ADM.ambil(f)); };
    var seg = function () { qsa('.seg', m.el).forEach(function (s) { var b = qs('button.aktif', s), p = qs('.pil', s); if (b && p) { p.style.width = b.offsetWidth + 'px'; p.style.transform = 'translateX(' + (b.offsetLeft - 4) + 'px)'; } }); };
    f.addEventListener('input', prev); f.addEventListener('change', prev); prev(); requestAnimationFrame(seg);
    m.el.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-ikon],[data-a]'); if (!b) return;
      if (b.dataset.ikon) { qs('[name=ikon]', f).value = b.dataset.ikon; qsa('#pilih-ikon button', m.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); prev(); return; }
      var p = qs('[name=poin]', f);
      if (b.dataset.a === 'pmin') { p.value = Math.max(1, Number(p.value) - 1); prev(); }
      if (b.dataset.a === 'pplus') { p.value = Number(p.value) + 1; prev(); }
      if (b.dataset.a === 'ver') { qs('[name=verifikasi]', f).value = b.dataset.v; qsa('[data-a=ver]', m.el).forEach(function (x) { x.classList.toggle('aktif', x === b); }); seg(); prev(); }
    });
    qs('#ok-tg', m.el).onclick = function () { var x = ADM.ambil(f); x.id = t.id; x.poin = Number(x.poin); ADM.simpan(this, 'adm.tugas.simpan', x, { form: f, modal: m, buang: /^adm\.tugas|^member\./ }).catch(function () { }); };
  }

  MR.Router.daftar('tugas', {
    judul: 'Tugas Tambahan', kerangka: 'tabel',
    render: function (ctx) {
      var st = ctx.st; st.tab = ctx.q.tab || st.tab || 'daftar'; if (ctx.q.tab) history.replaceState(null, '', '#/tugas');
      st.status = st.status || 'Menunggu'; st.pilih = st.pilih || {};
      var muat = [API.Q('adm.tugas.list', {}, { segar: 30000 })];
      if (st.tab === 'bukti') muat.push(API.Q('adm.tugas.laporan', { status: st.status, tugas: st.tugas || '', cari: st.cari || '', hal: st.hal || 1, per: 20 }, { segar: 15000 }));
      return Promise.all(muat).then(function (res) {
        if (ctx.basi()) return;
        var d = res[0], L = res[1], k = d.kpi;
        var tabs = '<div class="tab-hitung" style="display:inline-flex;margin-bottom:16px">' +
          '<button type="button" data-a="tab" data-t="daftar" class="' + (st.tab === 'daftar' ? 'aktif' : '') + '">' + ik('daftar') + 'Daftar Tugas<span class="n">' + k.total + '</span></button>' +
          '<button type="button" data-a="tab" data-t="bukti" class="' + (st.tab === 'bukti' ? 'aktif' : '') + '">' + ik('pindai') + 'Verifikasi Bukti<span class="n">' + k.menunggu + '</span></button></div>';
        var atas = ADM.kepala('Konten & Member', 'Tugas Tambahan', 'Tugas opsional berpoin selain lapor reels — follow Instagram, subscribe YouTube, bagikan ke grup, testimoni, dan lainnya. Member mengirim bukti dari portal.',
          '<button type="button" class="btn" data-a="ekspor">' + ik('unduh') + 'Ekspor</button><button type="button" class="btn hitam" data-a="tambah">' + ik('plus') + 'Tambah Tugas</button>') +
          '<div class="grid g4 kpi-baris" style="margin-bottom:16px">' + ADM.kpi({ label: 'Tugas berjalan', nilai: k.aktif + '<small> dari ' + k.total + '</small>', ikon: 'bintang', kelas: 'masuk' }) +
          ADM.kpi({ label: 'Bukti menunggu', nilai: '<span style="color:var(--st-menunggu,#B45309)">' + k.menunggu + '</span>', ikon: 'pasir', kelas: 'peringatan masuk-2', sub: k.menunggu ? '<a href="#/tugas?tab=bukti" style="color:inherit;font-weight:700">Verifikasi sekarang →</a>' : 'Semua sudah dicek' }) +
          ADM.kpi({ label: 'Selesai bulan ini', nilai: k.selesaiBulan, ikon: 'cek-bulat', kelas: 'hijau masuk-3' }) + ADM.kpi({ label: 'Poin dari tugas', nilai: '<span class="teks-emas">' + F.angka(k.poin) + '</span>', ikon: 'koin', kelas: 'masuk-4', sub: 'Akumulasi semua tugas' }) + '</div>' + tabs;
        var byId = {}; d.rows.forEach(function (t) { byId[t.id] = t; });
        if (st.tab === 'daftar') {
          ctx.el.innerHTML = atas + (d.rows.length ? '<div class="grid-tugas-adm">' + d.rows.map(function (t, i) {
            var s = t.stat, ket = { Berjalan: 'ok', Terjadwal: 'menunggu', Berakhir: '', Nonaktif: 'bahaya', Arsip: '' }[t.ket] || '';
            return '<article class="kartu tugas-adm' + (t.status !== 'Aktif' ? ' nonaktif' : '') + (i < 4 ? ' masuk-' + Math.min(4, i + 1) : '') + '"><div class="tg-atas">' + ADM.ikonTugas(t.ikon) + '<div class="tumbuh"><b>' + e(t.judul) + '</b><small class="mono">' + e(t.id) + '</small></div>' +
              ADM.saklar('aktif_' + t.id, t.status === 'Aktif', 'data-a="toggle" data-id="' + e(t.id) + '" aria-label="Aktif"') + '</div>' +
              (t.deskripsi ? '<p>' + e(t.deskripsi) + '</p>' : '') +
              '<div class="chip-var"><span class="chip emas">+' + t.poin + ' Poin</span><span class="chip">' + e(FREK[t.frekuensi]) + '</span><span class="chip">' + ik(t.bukti === 'screenshot' ? 'kamera' : t.bukti === 'link' ? 'tautan' : t.bukti === 'teks' ? 'pesan' : 'cek', 'kecil') + e(BUKTI[t.bukti]) + '</span>' +
              '<span class="chip ' + (t.verifikasi === 'otomatis' ? 'diproses' : '') + '">' + (t.verifikasi === 'otomatis' ? 'Otomatis' : 'Dicek admin') + '</span><span class="chip ' + ket + '">' + e(t.ket) + '</span>' +
              (t.kuota ? '<span class="chip">Kuota ' + (s.disetujui + s.menunggu) + '/' + t.kuota + '</span>' : '') + '</div>' +
              ((t.mulai || t.selesai) ? '<small class="redup">' + ik('kalender', 'kecil') + ' ' + (t.mulai ? F.tgl(t.mulai) : 'sekarang') + ' – ' + (t.selesai ? F.tgl(t.selesai) : 'tanpa batas') + '</small>' : '') +
              '<div class="tg-stat"><div><b>' + s.disetujui + '</b><small>selesai</small></div><div><b style="color:' + (s.menunggu ? 'var(--warn, #B45309)' : 'inherit') + '">' + s.menunggu + '</b><small>menunggu</small></div><div><b>' + s.peserta + '</b><small>peserta</small></div><div><b>' + F.angka(s.poin) + '</b><small>poin</small></div></div>' +
              '<div class="aksi-k"><button type="button" class="btn kecil" data-a="edit" data-id="' + e(t.id) + '">' + ik('edit') + 'Edit</button>' + (s.menunggu ? '<button type="button" class="btn emas kecil" data-a="lihatBukti" data-id="' + e(t.id) + '">' + ik('pindai') + 'Cek ' + s.menunggu + ' bukti</button>' : '') +
              (t.link ? '<a class="btn ikon kecil hantu" href="' + e(t.link) + '" target="_blank" rel="noopener" title="Buka link tugas">' + ik('luar') + '</a>' : '') + '</div></article>';
          }).join('') + '</div>' : '<section class="kartu pad">' + MR.UI.kosong('Belum ada tugas tambahan', 'Buat tugas pertama, misalnya "Follow Instagram resmi" dengan bukti screenshot.') + '<div style="text-align:center;margin-top:12px"><button type="button" class="btn hitam" data-a="tambah">' + ik('plus') + 'Tambah Tugas</button></div></section>');
        } else {
          var ids = Object.keys(st.pilih).filter(function (x) { return st.pilih[x]; });
          ctx.el.innerHTML = atas + '<section class="kartu bar-filter" style="margin-bottom:12px"><div class="chips">' + ['Menunggu', 'Disetujui', 'Ditolak', 'Semua'].map(function (s) {
              return '<button type="button" data-a="status" data-s="' + s + '" class="' + (st.status === s ? 'aktif' : '') + '">' + s + ' <span class="n">' + (L.counts[s] || 0) + '</span></button>'; }).join('') + '</div>' +
            ADM.sel('tugas', [['', 'Semua tugas']].concat(d.rows.map(function (t) { return [t.id, t.judul]; })), st.tugas || '', 'data-f="tugas"') +
            '<div class="cari" style="flex:1 1 200px">' + ik('cari') + '<input class="inp" data-f="cari" placeholder="Cari nama / No. member / tugas…" value="' + e(st.cari || '') + '"></div></section>' +
            (st.status === 'Menunggu' && L.idsMenunggu.length ? '<div class="bar-massal" style="position:static;margin-bottom:12px"><span class="tumbuh"><b>' + (ids.length ? ids.length + ' bukti terpilih' : L.idsMenunggu.length + ' bukti menunggu') + '</b><small>Poin otomatis sesuai nilai tugas · member menerima notifikasi WA (bila aktif)</small></span>' +
              (ids.length ? '<button type="button" class="btn setuju kecil" data-a="setujuiPilih">' + ik('cek') + 'Setujui Terpilih</button><button type="button" class="btn tolak kecil" data-a="tolakPilih">' + ik('x') + 'Tolak Terpilih</button><button type="button" class="btn hantu kecil" style="color:#fff" data-a="batalPilih">Batal</button>'
                : '<button type="button" class="btn setuju kecil" data-a="setujuiSemua">' + ik('cek-ganda') + 'Setujui Semua (' + L.idsMenunggu.length + ')</button>') + '</div>' : '') +
            '<section class="kartu">' + (L.rows.length ? L.rows.map(function (r) {
              var bukti = r.bukti === 'screenshot' && r.gambar ? '<button type="button" class="tg-bukti-gbr" data-a="lihat" data-id="' + e(r.id) + '"><img src="' + e(R.urlGambar(r.gambar, 400)) + '" alt="Bukti" loading="lazy"></button>'
                : r.bukti === 'link' && r.url ? '<a class="tg-bukti-link" href="' + e(r.url) + '" target="_blank" rel="noopener">' + ik('tautan') + '<span>' + e(r.url) + '</span></a>'
                : '<span class="tg-bukti-ikon">' + ik(r.bukti === 'teks' ? 'pesan' : 'cek') + '</span>';
              return '<div class="tg-lap">' + (r.st === 'Menunggu' ? '<input type="checkbox" class="cekbox" data-a="pilih" data-id="' + e(r.id) + '"' + (st.pilih[r.id] ? ' checked' : '') + ' aria-label="Pilih">' : '<span></span>') + bukti +
                '<div class="tumbuh"><div class="sel-orang">' + ADM.avatar(r.inisial) + '<div><b>' + e(r.nama) + '</b><small class="mono">' + e(r.no) + (r.kota ? ' · ' + e(r.kota) : '') + '</small></div></div>' +
                '<div class="tg-lap-info">' + ADM.ikonTugas(byId[r.tugas] ? byId[r.tugas].ikon : r.ikon) + '<span><b>' + e(r.judul) + '</b><small>' + e(r.periode) + ' · ' + e(F.tglJam(r.ts)) + '</small></span></div>' +
                (r.teks ? '<p class="tg-teks">“' + e(r.teks) + '”</p>' : '') + (r.st === 'Ditolak' && r.cat ? '<small style="color:var(--bahaya)">Alasan: ' + e(r.cat) + '</small>' : '') + (r.st !== 'Menunggu' && r.oleh ? '<small class="redup">' + e(r.st) + ' oleh ' + e(r.oleh) + ' · ' + e(F.tglJam(r.tv)) + '</small>' : '') + '</div>' +
                '<div class="tg-lap-aksi"><span class="chip emas">+' + r.poin + '</span>' + ADM.chip(r.st) + (r.st === 'Menunggu' ? '<div style="display:flex;gap:6px"><button type="button" class="btn setuju kecil" data-a="setujui" data-id="' + e(r.id) + '">' + ik('cek') + 'Setujui</button><button type="button" class="btn tolak kecil" data-a="tolak" data-id="' + e(r.id) + '">Tolak</button></div>' : '') +
                '<button type="button" class="btn ikon kecil hantu" data-a="ledger" data-id="' + e(r.mid) + '" title="Buku kas member">' + ik('buku') + '</button></div></div>';
            }).join('') + ADM.paginasi(L.total, L.hal, L.per, 'bukti') : '<div class="pad">' + MR.UI.kosong(st.status === 'Menunggu' ? 'Tidak ada bukti menunggu 🎉' : 'Belum ada data', st.status === 'Menunggu' ? 'Semua bukti tugas sudah diverifikasi.' : '') + '</div>') + '</section>';
          var byLap = {}; L.rows.forEach(function (r) { byLap[r.id] = r; });
          ctx.st._lap = byLap;
        }
        function tolak(idList, btn) {
          var m = MR.UI.modal({ judul: 'Tolak ' + idList.length + ' bukti tugas', sempit: true, isi: '<form class="form" onsubmit="return false"><div class="chips bungkus" style="margin-bottom:10px">' + ['Screenshot tidak jelas', 'Belum terlihat sudah follow/subscribe', 'Link tidak bisa dibuka', 'Bukti tidak sesuai tugas'].map(function (a) { return '<button type="button" data-al="' + e(a) + '">' + e(a) + '</button>'; }).join('') + '</div>' +
            ADM.fld('Alasan *', ADM.inp('alasan', '', 'placeholder="Alasan yang dikirim ke member"'), 'alasan') + '</form><p class="redup" style="font-size:12.5px;margin-top:8px">Member bisa mengirim ulang bukti dari portal.</p>',
            kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn bahaya" id="ok-tl">' + ik('x-bulat') + 'Tolak</button>' });
          m.el.addEventListener('click', function (ev) { var b = ev.target.closest('[data-al]'); if (b) qs('[name=alasan]', m.el).value = b.dataset.al; });
          qs('#ok-tl', m.el).onclick = function () { ADM.simpan(this, 'adm.tugas.tolak', { ids: idList, alasan: qs('[name=alasan]', m.el).value }, { modal: m, form: qs('form', m.el), buang: /^adm\.|^member\./ }).then(function () { st.pilih = {}; }).catch(function () { }); };
        }
        ctx.aksi({
          tab: function (t) { st.tab = t.dataset.t; st.hal = 1; MR.Router.muatUlang(); },
          tambah: function () { formTugas(null, d.ikon); },
          edit: function (t) { formTugas(byId[t.dataset.id], d.ikon); },
          lihatBukti: function (t) { st.tab = 'bukti'; st.tugas = t.dataset.id; st.status = 'Menunggu'; MR.Router.muatUlang(); },
          status: function (t) { st.status = t.dataset.s; st.hal = 1; st.pilih = {}; MR.Router.muatUlang(); },
          hal: function (t) { st.hal = Number(t.dataset.h); MR.Router.muatUlang(); },
          pilih: function (t) { st.pilih[t.dataset.id] = t.checked; MR.Router.tampilkan({ diam: true }); },
          batalPilih: function () { st.pilih = {}; MR.Router.tampilkan({ diam: true }); },
          lihat: function (t) { var r = st._lap[t.dataset.id]; if (r) ADM.galeri(R.urlGambar(r.gambar, 1600), 'Bukti: ' + r.judul, '<p class="redup" style="margin-top:10px;font-size:13px"><b>' + e(r.nama) + '</b> · ' + e(r.periode) + (r.teks ? '<br>“' + e(r.teks) + '”' : '') + '</p>'); },
          setujui: function (t) { ADM.simpan(t, 'adm.tugas.setujui', { ids: [t.dataset.id] }, { buang: /^adm\.|^member\./ }).catch(function () { }); },
          setujuiPilih: function (t) { var ids = Object.keys(st.pilih).filter(function (x) { return st.pilih[x]; }); ADM.simpan(t, 'adm.tugas.setujui', { ids: ids }, { buang: /^adm\.|^member\./ }).then(function () { st.pilih = {}; }).catch(function () { }); },
          setujuiSemua: function (t) { MR.UI.konfirmasi({ judul: 'Setujui ' + L.idsMenunggu.length + ' bukti tugas?', pesan: 'Pastikan bukti sudah Anda cek. Poin langsung masuk ke saldo member.', ok: 'Setujui Semua' }).then(function (ya) { if (ya) ADM.simpan(t, 'adm.tugas.setujui', { ids: L.idsMenunggu }, { buang: /^adm\.|^member\./ }).catch(function () { }); }); },
          tolak: function (t) { tolak([t.dataset.id], t); },
          tolakPilih: function (t) { tolak(Object.keys(st.pilih).filter(function (x) { return st.pilih[x]; }), t); },
          ledger: function (t) { ADM.ledger(t.dataset.id); },
          ekspor: function (t) { ADM.ekspor(t, 'tugas', 'csv'); }
        });
        ctx.on('change', '[data-a=toggle]', function (t) { API.T('adm.tugas.simpan', { id: t.dataset.id, status: t.checked ? 'Aktif' : 'Nonaktif' }, { buang: /^adm\.tugas|^member\./ }).then(function (h) { MR.UI.toast(h._pesan, 'ok'); MR.Router.muatUlang(); }).catch(function (er) { MR.UI.galat(er); t.checked = !t.checked; }); });
        ctx.on('change', 'select[data-f]', function (t) { st[t.dataset.f] = t.value; st.hal = 1; MR.Router.muatUlang(); });
        ctx.on('input', '[data-f=cari]', MR.U.debounce(function (t) { st.cari = t.value; st.hal = 1; MR.Router.muatUlang(); setTimeout(function () { var i = qs('[data-f=cari]'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 60); }, 400));
      });
    }
  });
})(window, document);
