/* =====================================================================
 * ADMIN — komponen gambar bersama (v1.2)
 *  ADM.isianGambar()  : isian gambar (pratinjau + Unggah + Hapus + link opsional)
 *  ADM.pasangGambar() : aktifkan semua isian gambar di dalam sebuah wadah
 *  ADM.unggahGambar() : jendela unggah → atur posisi (geser & zoom) sesuai
 *                       rasio → kompres di browser → simpan ke Google Drive
 *  ADM.ambilCuplikan(): ambil satu frame dari file video di perangkat
 *  ADM.buatIkon()     : buat file ikon layar HP (PNG) dari logo
 * ===================================================================== */
(function (W, D) {
  'use strict';
  var R = W.RR, F = R.F, e = R.e, API = W.API, ADM = W.ADM, qs = MR.qs, qsa = MR.qsa;

  /* ---------- preset per jenis gambar ---------- */
  var PRESET = {
    logo: { rasio: [1, 1], keluar: [512, 512], format: 'png', transparan: true, latar: 'transparan', judul: 'Logo aplikasi', maksKB: 400,
      panduan: ['Ukuran ideal <b>512 × 512 px</b> (persegi 1:1)', 'PNG dengan latar <b>transparan</b> paling rapi', 'Sisakan sedikit ruang kosong di tepi logo', 'Tampil di header portal, sidebar admin, tab browser, & layar pembuka'] },
    favicon: { rasio: [1, 1], keluar: [192, 192], format: 'png', transparan: true, latar: 'transparan', judul: 'Ikon tab browser', maksKB: 120,
      panduan: ['Ukuran ideal <b>192 × 192 px</b> (persegi)', 'Gunakan simbol sederhana — tampil sangat kecil', 'Kosongkan bila ingin otomatis memakai logo'] },
    latar: { rasio: [12, 5], keluar: [1920, 800], format: 'jpeg', latar: '#0E0E10', judul: 'Gambar latar', maksKB: 850,
      panduan: ['Ukuran ideal <b>1920 × 800 px</b> (melebar 12:5)', 'Objek penting di <b>tengah</b> — tepi kiri/kanan bisa terpotong di HP', 'Teks putih portal tampil di atasnya; lapisan gelap diatur terpisah'] },
    pola: { rasio: [1, 1], keluar: [400, 400], format: 'png', transparan: true, latar: 'transparan', judul: 'Pola ornamen', maksKB: 300,
      panduan: ['Ukuran ideal <b>400 × 400 px</b>, motif yang bisa disambung', 'PNG transparan, warna terang/emas tipis'] },
    reward: { rasio: [4, 3], keluar: [1200, 900], format: 'jpeg', latar: '#FFFFFF', judul: 'Foto hadiah', maksKB: 600,
      panduan: ['Ukuran ideal <b>1200 × 900 px</b> (4:3)', 'Produk di <b>tengah</b>, latar polos/terang', 'Bagian bawah tertutup nama kategori — beri ruang'] },
    materi: { rasio: [9, 16], keluar: [720, 1280], format: 'jpeg', latar: '#0E0E10', judul: 'Thumbnail materi reels', maksKB: 600, video: true,
      panduan: ['Ukuran ideal <b>720 × 1280 px</b> (tegak 9:16, seperti Reels)', 'Wajah/teks utama di <b>tengah</b> — area atas & bawah tertutup label', 'Kosongkan untuk memakai cuplikan otomatis dari video Google Drive'] },
    member: { rasio: [1, 1], keluar: [400, 400], format: 'jpeg', latar: '#FFFFFF', judul: 'Foto profil member', maksKB: 200,
      panduan: ['Ukuran ideal <b>400 × 400 px</b> (persegi)', 'Wajah di tengah, tampil sebagai lingkaran'] },
    galeri: { rasio: [9, 16], keluar: [540, 960], format: 'jpeg', latar: '#0E0E10', judul: 'Sampul video', maksKB: 400, video: true,
      panduan: ['Ukuran ideal <b>540 × 960 px</b> (tegak 9:16)', 'Wajib untuk Instagram/TikTok (sampul tidak bisa diambil otomatis)', 'YouTube Shorts & video Drive: kosongkan = sampul otomatis'] }
  };
  ADM.PRESET_GAMBAR = PRESET;

  /* ---------- isian gambar dalam form ---------- */
  /**
   * o: { jenis: 'reward' | 'materi' | …, untuk: 'reward', bantuan: '', autoDari: 'video' (nama isian link video untuk cuplikan otomatis) }
   */
  ADM.isianGambar = function (name, label, nilai, o) {
    o = o || {}; var p = PRESET[o.jenis] || PRESET.reward, r = p.rasio;
    var linkManual = nilai && !/thumbnail\?id=|^assets\//.test(nilai);
    return '<div class="fld isian-gbr ' + (o.kelas || '') + '" data-k="' + e(name) + '" data-jenis="' + e(o.jenis || 'reward') + '" data-untuk="' + e(o.untuk || o.jenis || 'reward') + '"' + (o.autoDari ? ' data-auto-dari="' + e(o.autoDari) + '"' : '') + '>' +
      '<label>' + label + '</label><div class="ig-baris"><button type="button" class="ig-prev" data-ig="unggah" style="aspect-ratio:' + r[0] + '/' + r[1] + '" aria-label="Unggah ' + e(label) + '">' +
      '<img alt="" hidden><span class="ig-kosong">' + ik('gambar') + '<small>Belum ada</small></span><span class="ig-auto" hidden>Otomatis</span></button>' +
      '<div class="ig-aksi"><div class="ig-tombol"><button type="button" class="btn kecil hitam" data-ig="unggah">' + ik('upload') + 'Unggah gambar</button>' +
      (p.video ? '<button type="button" class="btn kecil" data-ig="video">' + ik('video') + 'Ambil dari video</button>' : '') +
      '<button type="button" class="btn kecil hantu" data-ig="hapus">' + ik('hapus') + 'Hapus</button></div>' +
      '<small class="ig-panduan">' + ik('info', 'kecil') + ' ' + p.panduan[0].replace(/<\/?b>/g, '') + '</small>' + (o.bantuan ? '<small class="redup">' + o.bantuan + '</small>' : '') +
      '<details class="ig-link"' + (linkManual ? ' open' : '') + '><summary>atau tempel link Google Drive / https</summary>' +
      '<input class="inp" name="' + e(name) + '" value="' + e(nilai || '') + '" placeholder="https://drive.google.com/file/d/…/view" autocomplete="off" spellcheck="false"></details></div></div><span class="galat"></span></div>';
  };
  function segarIsian(fld, root) {
    var inp = qs('input', fld), img = qs('.ig-prev img', fld), kosong = qs('.ig-kosong', fld), auto = qs('.ig-auto', fld);
    var v = inp.value.trim(), url = R.urlGambar(v, 600), autoUrl = '';
    if (!v && fld.dataset.autoDari) {
      var src = qs('[name="' + fld.dataset.autoDari + '"]', root || D), id = src ? R.idDrive(src.value) : '';
      if (id) autoUrl = R.urlGambar('https://drive.google.com/thumbnail?id=' + id + '&sz=w600');
    }
    var tampil = url || autoUrl;
    if (tampil && img.getAttribute('src') !== tampil) { delete img.dataset.cad; img.classList.remove('gbr-gagal'); img.src = tampil; }
    img.hidden = !tampil; kosong.hidden = !!tampil; auto.hidden = !(!url && autoUrl);
    qs('[data-ig=hapus]', fld).hidden = !v;
    kosong.querySelector('small').textContent = fld.dataset.autoDari ? 'Otomatis dari video' : 'Belum ada';
  }
  /** Aktifkan isian gambar di dalam root. onUbah(name, url) dipanggil setiap nilai berubah */
  ADM.pasangGambar = function (root, onUbah) {
    var isian = qsa('.isian-gbr', root);
    isian.forEach(function (fld) { segarIsian(fld, root); });
    if (root._gbrTerpasang) return; root._gbrTerpasang = true; root.setAttribute('data-gbr-akar', '');
    var milikku = function (fld) { return fld && root.contains(fld) && fld.parentElement.closest('[data-gbr-akar]') === root; };   // wadah bersarang punya pengendali sendiri
    root.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-ig]'); if (!b) return;
      var fld = b.closest('.isian-gbr'); if (!milikku(fld)) return;
      var inp = qs('input', fld), jenis = fld.dataset.jenis;
      if (b.dataset.ig === 'hapus') { inp.value = ''; segarIsian(fld, root); if (onUbah) onUbah(inp.name, ''); return; }
      var opsi = Object.assign({}, PRESET[jenis] || PRESET.reward, { untuk: fld.dataset.untuk, dariVideo: b.dataset.ig === 'video' });
      ADM.unggahGambar(opsi).then(function (h) {
        inp.value = h.url; segarIsian(fld, root);
        var img = qs('.ig-prev img', fld); img.src = h.dataUrl; img.hidden = false; qs('.ig-kosong', fld).hidden = true; qs('.ig-auto', fld).hidden = true;
        if (onUbah) onUbah(inp.name, h.url, h);
        try { inp.dispatchEvent(new Event('input', { bubbles: true })); } catch (x) { }
      }).catch(function () { });
    });
    root.addEventListener('input', function (ev) {
      var fld = ev.target.closest && ev.target.closest('.isian-gbr');
      if (fld) { if (milikku(fld)) { segarIsian(fld, root); if (onUbah && ev.isTrusted) onUbah(ev.target.name, ev.target.value); } return; }
      if (ev.target.name) qsa('.isian-gbr[data-auto-dari="' + ev.target.name + '"]', root).forEach(function (f) { segarIsian(f, root); });
    });
  };

  /* ---------- jendela unggah + atur posisi ---------- */
  function bacaGambar(src) {
    return new Promise(function (ok, gagal) {
      var img = new Image(); img.onload = function () { ok(img); }; img.onerror = function () { gagal({ message: 'Gambar tidak bisa dibaca. Coba file lain (JPG/PNG/WEBP).' }); }; img.src = src;
    });
  }
  function pilihFile(accept) {
    return new Promise(function (ok) {
      var i = D.createElement('input'); i.type = 'file'; i.accept = accept; i.style.display = 'none';
      i.onchange = function () { ok(i.files && i.files[0]); i.remove(); }; D.body.appendChild(i); i.click();
    });
  }
  /**
   * o: preset + { untuk, dariVideo, sumber (dataURL/URL siap pakai, opsional) }
   * → Promise<{ url, dataUrl, lebar, tinggi, kb }>
   */
  ADM.unggahGambar = function (o) {
    o = Object.assign({}, PRESET.reward, o || {});
    return new Promise(function (selesai, batal) {
      var r = o.rasio, img = null, st = { z: 1, ox: 0, oy: 0 }, sudah = false, nmFile = '';
      var m = MR.UI.modal({ judul: 'Unggah ' + o.judul, sub: 'Atur posisi supaya pas, lalu simpan ke Google Drive', lebar: true,
        isi: '<div class="ug-tata"><div class="ug-kiri"><div class="ug-tahap" id="ug-tahap" style="aspect-ratio:' + r[0] + '/' + r[1] + '">' +
          '<div class="ug-kosong" id="ug-kosong"><span class="bulat">' + ik('upload-awan') + '</span><b>Pilih gambar dari perangkat</b><small>JPG, PNG, atau WEBP · otomatis dikompres</small>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:12px"><button type="button" class="btn emas kecil" data-u="pilih">' + ik('gambar') + 'Pilih Gambar</button>' +
          (o.video ? '<button type="button" class="btn kecil" data-u="video">' + ik('video') + 'Ambil dari file video</button>' : '') + '</div></div>' +
          '<img id="ug-img" alt="" draggable="false" hidden><div class="ug-grid" aria-hidden="true"></div></div>' +
          '<div class="ug-kontrol" id="ug-kontrol" hidden><span>' + ik('minus', 'kecil') + '</span><input type="range" id="ug-zoom" min="1" max="4" step="0.01" value="1" aria-label="Perbesar"><span>' + ik('plus', 'kecil') + '</span>' +
          '<button type="button" class="btn kecil hantu" data-u="pas">Pas semua</button><button type="button" class="btn kecil hantu" data-u="isi">Penuhi bingkai</button></div>' +
          '<p class="redup ug-tips" id="ug-tips" hidden>' + ik('info', 'kecil') + ' Geser gambar untuk mengatur posisi · gunakan slider untuk zoom.</p></div>' +
          '<div class="ug-kanan"><div class="ug-panduan"><b>' + ik('info') + ' Panduan supaya pas</b><ul>' + o.panduan.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
          '<div class="ug-info" id="ug-info"></div></div></div>',
        kaki: '<button type="button" class="btn" data-u="ganti" hidden>' + ik('ulang') + 'Ganti gambar</button><span class="tumbuh"></span><button type="button" class="btn" data-tutup>Batal</button>' +
          '<button type="button" class="btn emas" data-u="simpan" disabled>' + ik('upload') + 'Pakai &amp; Unggah</button>' });
      var el = m.el, tahap = qs('#ug-tahap', el), gbr = qs('#ug-img', el), zoom = qs('#ug-zoom', el), info = qs('#ug-info', el);
      var tutupAsli = m.tutup; m.tutup = function (x) { tutupAsli.call(m, x); if (!sudah) batal(); };
      function ukuranBingkai() { var b = tahap.getBoundingClientRect(); return { w: b.width, h: b.height }; }
      function skalaDasar() { var f = ukuranBingkai(); return { fit: Math.min(f.w / img.naturalWidth, f.h / img.naturalHeight), cover: Math.max(f.w / img.naturalWidth, f.h / img.naturalHeight), f: f }; }
      function jepit() {
        var s = skalaDasar(), sk = s.fit * st.z, w = img.naturalWidth * sk, h = img.naturalHeight * sk, f = s.f;
        st.ox = w >= f.w ? Math.min(0, Math.max(f.w - w, st.ox)) : (f.w - w) / 2;
        st.oy = h >= f.h ? Math.min(0, Math.max(f.h - h, st.oy)) : (f.h - h) / 2;
        return { sk: sk, w: w, h: h };
      }
      function gambarUlang() {
        if (!img) return;
        var j = jepit();
        gbr.style.width = j.w + 'px'; gbr.style.height = j.h + 'px'; gbr.style.transform = 'translate(' + st.ox + 'px,' + st.oy + 'px)';
      }
      function setZoom(z, pusat) {
        var lama = skalaDasar().fit * st.z, f = ukuranBingkai(), cx = pusat ? pusat.x : f.w / 2, cy = pusat ? pusat.y : f.h / 2;
        st.z = Math.max(1, Math.min(Number(zoom.max), z));
        var baru = skalaDasar().fit * st.z, k = baru / lama;
        st.ox = cx - (cx - st.ox) * k; st.oy = cy - (cy - st.oy) * k;
        zoom.value = st.z; gambarUlang();
      }
      function penuhi() { var s = skalaDasar(); zoom.max = Math.max(4, s.cover / s.fit * 3); st.z = s.cover / s.fit; st.ox = -1e6; st.oy = -1e6; jepit(); var f = s.f, sk = s.cover; st.ox = (f.w - img.naturalWidth * sk) / 2; st.oy = (f.h - img.naturalHeight * sk) / 2; zoom.value = st.z; gambarUlang(); }
      function muat(src, nama) {
        return bacaGambar(src).then(function (im) {
          img = im; nmFile = nama || ''; gbr.src = src; gbr.hidden = false; qs('#ug-kosong', el).hidden = true;
          qs('#ug-kontrol', el).hidden = false; qs('#ug-tips', el).hidden = false; qs('[data-u=ganti]', el).hidden = false; qs('[data-u=simpan]', el).disabled = false;
          tahap.classList.add('ada');
          requestAnimationFrame(function () { penuhi(); infoSumber(); });
        }).catch(function (er) { MR.UI.galat(er); });
      }
      function infoSumber() {
        var w = img.naturalWidth, h = img.naturalHeight, kecil = w < o.keluar[0] * .6 || h < o.keluar[1] * .6, rr = w / h, target = r[0] / r[1];
        info.innerHTML = '<div class="ug-baris">' + ik('gambar', 'kecil') + '<span>Gambar asli <b>' + w + ' × ' + h + ' px</b>' + (nmFile ? ' · ' + e(nmFile) : '') + '</span></div>' +
          '<div class="ug-baris">' + ik('unduh', 'kecil') + '<span>Hasil <b>' + o.keluar[0] + ' × ' + o.keluar[1] + ' px</b> · ' + (o.format === 'png' ? 'PNG' : 'JPG') + '</span></div>' +
          (kecil ? '<div class="ug-baris warn">' + ik('peringatan', 'kecil') + '<span>Resolusi rendah — gambar bisa tampak pecah. Gunakan gambar ≥ ' + Math.round(o.keluar[0] * .6) + ' px.</span></div>' : '') +
          (Math.abs(rr - target) > .15 ? '<div class="ug-baris">' + ik('info', 'kecil') + '<span>Rasio berbeda dari bingkai — geser untuk memilih bagian yang tampil, atau tekan <b>Pas semua</b>.</span></div>' : '<div class="ug-baris ok">' + ik('cek', 'kecil') + '<span>Rasio sudah sesuai.</span></div>');
      }
      function pilihGambar() { pilihFile('image/jpeg,image/png,image/webp,image/*').then(function (f) { if (!f) return; if (!/^image\//.test(f.type)) { MR.UI.toast('Pilih file gambar (JPG/PNG/WEBP).', 'warn'); return; } muat(URL.createObjectURL(f), f.name); }); }
      function dariVideo() { ADM.ambilCuplikan().then(function (h) { muat(h.dataUrl, h.nama); }).catch(function () { }); }
      /* geser (pointer) & zoom roda */
      var tarik = null;
      tahap.addEventListener('pointerdown', function (ev) { if (!img) return; tarik = { x: ev.clientX, y: ev.clientY, ox: st.ox, oy: st.oy }; tahap.setPointerCapture(ev.pointerId); tahap.classList.add('geser'); });
      tahap.addEventListener('pointermove', function (ev) { if (!tarik) return; st.ox = tarik.ox + ev.clientX - tarik.x; st.oy = tarik.oy + ev.clientY - tarik.y; gambarUlang(); });
      ['pointerup', 'pointercancel'].forEach(function (n) { tahap.addEventListener(n, function () { tarik = null; tahap.classList.remove('geser'); }); });
      tahap.addEventListener('wheel', function (ev) { if (!img) return; ev.preventDefault(); var b = tahap.getBoundingClientRect(); setZoom(st.z * (ev.deltaY < 0 ? 1.08 : .93), { x: ev.clientX - b.left, y: ev.clientY - b.top }); }, { passive: false });
      zoom.addEventListener('input', function () { setZoom(Number(zoom.value)); });
      W.addEventListener('resize', gambarUlang);
      el.addEventListener('click', function (ev) {
        var b = ev.target.closest('[data-u]'); if (!b) return;
        var u = b.dataset.u;
        if (u === 'pilih' || u === 'ganti') pilihGambar();
        else if (u === 'video') dariVideo();
        else if (u === 'pas') { st.z = 1; gambarUlang(); zoom.value = 1; }
        else if (u === 'isi') penuhi();
        else if (u === 'simpan') simpan(b);
      });
      function hasilKanvas() {
        var f = ukuranBingkai(), k = o.keluar[0] / f.w, c = D.createElement('canvas'); c.width = o.keluar[0]; c.height = o.keluar[1];
        var x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
        if (!o.transparan) { x.fillStyle = o.latar && o.latar !== 'transparan' ? o.latar : '#FFFFFF'; x.fillRect(0, 0, c.width, c.height); }
        var sk = skalaDasar().fit * st.z;
        x.drawImage(img, st.ox * k, st.oy * k, img.naturalWidth * sk * k, img.naturalHeight * sk * k);
        return c;
      }
      function kompres(c) {
        var maks = (o.maksKB || 600) * 1024, tipe = o.format === 'png' ? 'image/png' : (R.Gambar.dukungWebp && o.format === 'webp' ? 'image/webp' : 'image/jpeg'), q = .9, d = c.toDataURL(tipe, q), n = 0;
        while (d.length * .75 > maks && n++ < 8) {
          if (tipe === 'image/png') { var c2 = D.createElement('canvas'); c2.width = Math.round(c.width * .8); c2.height = Math.round(c.height * .8); c2.getContext('2d').drawImage(c, 0, 0, c2.width, c2.height); c = c2; d = c.toDataURL(tipe); }
          else { q -= .1; if (q < .5) { var c3 = D.createElement('canvas'); c3.width = Math.round(c.width * .85); c3.height = Math.round(c.height * .85); c3.getContext('2d').drawImage(c, 0, 0, c3.width, c3.height); c = c3; q = .82; } d = c.toDataURL(tipe, q); }
        }
        return { dataUrl: d, tipe: tipe, lebar: c.width, tinggi: c.height, kb: Math.round(d.length * .75 / 1024) };
      }
      function simpan(btn) {
        if (!img) return;
        var h;
        try { h = kompres(hasilKanvas()); } catch (x) { MR.UI.galat({ message: 'Gambar dari alamat ini tidak bisa diolah browser. Unduh dulu lalu unggah dari perangkat.' }); return; }
        MR.UI.kerja(btn, function () { return API.panggil('adm.aset.unggah', { data: h.dataUrl.split(',')[1], tipe: h.tipe, untuk: o.untuk || 'gambar' }); }).then(function (res) {
          sudah = true; m.tutup(true);
          MR.UI.toast((res.publik === false ? 'Gambar terunggah, tetapi belum bisa dibagikan publik. ' : 'Gambar terunggah (' + h.lebar + '×' + h.tinggi + ' px, ' + h.kb + ' KB). ') + 'Jangan lupa klik Simpan.', res.publik === false ? 'warn' : 'ok');
          selesai({ url: res.url, id: res.id, dataUrl: h.dataUrl, lebar: h.lebar, tinggi: h.tinggi, kb: h.kb });
        }).catch(function () { });
      }
      if (o.sumber) muat(o.sumber, o.namaSumber || '');
      else if (o.dariVideo) dariVideo();
      else setTimeout(pilihGambar, 60);
    });
  };

  /* ---------- ambil cuplikan dari file video (di perangkat admin) ---------- */
  ADM.ambilCuplikan = function () {
    return pilihFile('video/*').then(function (f) {
      if (!f) throw { batal: true };
      return new Promise(function (ok, gagal) {
        var url = URL.createObjectURL(f), selesai = false;
        var m = MR.UI.modal({ judul: 'Pilih frame untuk thumbnail', sub: e(f.name) + ' · ' + F.ukuran(f.size), lebar: true,
          isi: '<div class="cup-tata"><div class="cup-video"><video id="cup-v" src="' + url + '" muted playsinline preload="auto"></video></div>' +
            '<div class="cup-kontrol"><input type="range" id="cup-r" min="0" max="100" step="0.1" value="0" aria-label="Posisi video"><div class="cup-waktu"><span id="cup-t">0:00</span><span id="cup-d">0:00</span></div>' +
            '<div class="chips kecil" id="cup-cepat"></div><p class="redup" style="font-size:12px;margin-top:8px">' + ik('info', 'kecil') + ' Geser slider ke adegan terbaik (wajah jelas, tidak buram), lalu tekan <b>Gunakan frame ini</b>.</p></div></div>',
          kaki: '<button type="button" class="btn" data-tutup>Batal</button><button type="button" class="btn emas" id="cup-ok" disabled>' + ik('kamera') + 'Gunakan frame ini</button>' });
        var v = qs('#cup-v', m.el), rg = qs('#cup-r', m.el), tutupAsli = m.tutup;
        m.tutup = function (x) { tutupAsli.call(m, x); setTimeout(function () { URL.revokeObjectURL(url); }, 1000); if (!selesai) gagal({ batal: true }); };
        var fmt = function (s) { s = Math.max(0, s || 0); return Math.floor(s / 60) + ':' + ('0' + Math.floor(s % 60)).slice(-2); };
        v.addEventListener('loadedmetadata', function () {
          rg.max = v.duration || 0; qs('#cup-d', m.el).textContent = fmt(v.duration);
          qs('#cup-cepat', m.el).innerHTML = [.1, .25, .5, .75, .9].map(function (p) { return '<button type="button" data-t="' + (v.duration * p).toFixed(2) + '">' + fmt(v.duration * p) + '</button>'; }).join('');
          v.currentTime = Math.min(1, v.duration / 4);
        });
        v.addEventListener('seeked', function () { qs('#cup-ok', m.el).disabled = false; qs('#cup-t', m.el).textContent = fmt(v.currentTime); rg.value = v.currentTime; });
        v.addEventListener('error', function () { MR.UI.galat({ message: 'Format video ini tidak bisa dibuka browser. Coba file MP4.' }); });
        rg.addEventListener('input', function () { v.currentTime = Number(rg.value); });
        qs('#cup-cepat', m.el).addEventListener('click', function (ev) { var b = ev.target.closest('[data-t]'); if (b) v.currentTime = Number(b.dataset.t); });
        qs('#cup-ok', m.el).onclick = function () {
          var c = D.createElement('canvas'); c.width = v.videoWidth; c.height = v.videoHeight; c.getContext('2d').drawImage(v, 0, 0);
          selesai = true; m.tutup(true);
          ok({ dataUrl: c.toDataURL('image/jpeg', .92), nama: 'frame ' + fmt(v.currentTime) + ' · ' + f.name });
        };
      });
    });
  };

  /* ---------- ikon layar HP (PNG) dari logo ---------- */
  function kanvasIkon(img, ukuran, latar, skala, bulat) {
    var c = D.createElement('canvas'); c.width = c.height = ukuran;
    var x = c.getContext('2d');
    x.fillStyle = latar;
    if (bulat) { var rr = ukuran * .22; x.beginPath(); x.moveTo(rr, 0); x.arcTo(ukuran, 0, ukuran, ukuran, rr); x.arcTo(ukuran, ukuran, 0, ukuran, rr); x.arcTo(0, ukuran, 0, 0, rr); x.arcTo(0, 0, ukuran, 0, rr); x.closePath(); x.fill(); }
    else x.fillRect(0, 0, ukuran, ukuran);
    var s = ukuran * skala / Math.max(img.naturalWidth, img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s;
    x.imageSmoothingQuality = 'high'; x.drawImage(img, (ukuran - w) / 2, (ukuran - h) / 2, w, h);
    return c;
  }
  /** sumber: URL logo (Drive/https/data). Menghasilkan 4 file sesuai nama di folder assets/ikon/ */
  ADM.buatIkon = function (sumber, latar) {
    latar = latar || '#0E0E10';
    var u = R.urlGambar(sumber || 'assets/logo.svg', 512), ambil = /^data:|^assets\//.test(u) ? Promise.resolve(u) : (R.idDrive(u) ? R.viaServer(R.idDrive(u)) : Promise.resolve(u));
    return ambil.then(bacaGambar).then(function (img) {
      var daftar = [['ikon-192.png', 192, .74, true], ['ikon-512.png', 512, .74, true], ['ikon-512-maskable.png', 512, .56, false], ['apple-touch-icon.png', 180, .72, false]];
      return daftar.map(function (d) { var c = kanvasIkon(img, d[1], latar, d[2], d[3]); return { nama: d[0], ukuran: d[1], dataUrl: c.toDataURL('image/png') }; });
    });
  };
})(window, document);
