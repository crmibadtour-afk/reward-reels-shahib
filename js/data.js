/* =====================================================================
 * DATA — satu pintu ke GAS REST API (fetch, text/plain → tanpa preflight CORS)
 * Q()  baca: tampil seketika dari cache (memori + localStorage), segarkan diam
 *      di latar; bila berubah → MR.Router.segarkanDiam(). Panggilan baca dalam
 *      satu tik digabung otomatis menjadi 1 request 'batch'.
 * T()  tulis: cache terkait dibuang, sisanya ditandai basi. Antrean notifikasi
 *      server (nq) dikirim lewat 'drain' tanpa menahan tampilan.
 * ===================================================================== */
(function (W) {
  'use strict';
  var CFG = W.CONFIG || {}, APP = W.APP_JENIS || 'member';
  var DEMO = !!W.DemoServer;
  var PFX = 'rr_' + APP + '_', VER = '1.4.0';   // versi tampilan (cache lokal ikut berganti saat update, config.js lama tetap aman)
  function urlSiap() { return DEMO || !!(CFG.GAS_URL && !/GANTI|XXXX/.test(CFG.GAS_URL)); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(PFX + k); if (v === null) localStorage.removeItem(PFX + k); else localStorage.setItem(PFX + k, v); } catch (e) { return null; } }
  function ss(k, v) { try { if (v === undefined) return sessionStorage.getItem(PFX + k); if (v === null) sessionStorage.removeItem(PFX + k); else sessionStorage.setItem(PFX + k, v); } catch (e) { return null; } }

  /* ---------- sesi ---------- */
  var Sesi = {
    token: ss('tok') || ls('tok') || '', me: null,
    simpan: function (t, ingat) { this.token = t; if (ingat === false) { ss('tok', t); ls('tok', null); } else { ls('tok', t); ss('tok', null); } },
    hapus: function () { this.token = ''; this.me = null; ls('tok', null); ss('tok', null); Cache.kosongkan(); },
    habis: function (er) { if (!this.token) return; this.hapus(); try { W.dispatchEvent(new CustomEvent('sesi-habis', { detail: er })); } catch (e) { } }
  };

  /* ---------- status koneksi ---------- */
  var Status = {
    on: true,
    set: function (v) { if (v === this.on) return; this.on = v; try { W.dispatchEvent(new CustomEvent('status-koneksi', { detail: v })); } catch (e) { } }
  };
  W.addEventListener('online', function () { Status.set(true); });
  W.addEventListener('offline', function () { Status.set(false); });

  /* ---------- jaringan ---------- */
  function kirimMentah(body, batas) {
    if (DEMO) return W.DemoServer.post(body);
    var ctl = W.AbortController ? new AbortController() : null;
    var t = setTimeout(function () { if (ctl) ctl.abort(); }, batas || 45000);
    return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, redirect: 'follow', signal: ctl ? ctl.signal : undefined })
      .then(function (r) { clearTimeout(t); if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }, function (e) { clearTimeout(t); throw e; });
  }
  function panggil(action, payload, o) {
    o = o || {};
    if (!urlSiap()) return Promise.reject({ message: 'Aplikasi belum terhubung ke server. Isi GAS_URL di js/config.js.', code: 'CONFIG' });
    if (!o.diam && W.MR) MR.Muat.mulai();
    /* jejak aktivitas: aksi member penting membawa ringkasan perangkat (mis. "Android · Chrome · Aplikasi") */
    if (W.__rrPerangkat && /^member\.(pilih|masuk|lapor|klaim|hit|tugasLapor|biodata)$/.test(action)) { payload = Object.assign({}, payload || {}); payload._p = W.__rrPerangkat(); }
    var body = JSON.stringify({ action: action, payload: payload || {}, token: Sesi.token }), coba = 0;
    function jalan() {
      return kirimMentah(body, o.batas).catch(function (e) {
        if (o.baca && coba++ < 1) return new Promise(function (r) { setTimeout(r, 800); }).then(jalan);
        throw { message: e && e.name === 'AbortError' ? 'Server terlalu lama merespons. Coba lagi sebentar.' : 'Koneksi terputus. Periksa internet Anda.', code: 'NETWORK' };
      });
    }
    return jalan().then(function (res) {
      if (!o.diam && W.MR) MR.Muat.selesai();
      Status.set(true);
      if (res && res.nq > 0) jadwalDrain();
      if (W.Perf) W.Perf.catat(action, res && res.ms);
      if (!res || !res.ok) {
        var er = (res && res.error) || { message: 'Terjadi kesalahan.' };
        if (er.code === 'AUTH' && !o.abaikanAuth) Sesi.habis(er);
        /* tampilan sudah versi baru, tetapi Web App Apps Script masih versi lama */
        if (er.code === 'NOT_FOUND' && /^Aksi tidak dikenal/.test(er.message || '')) er = { message: er.message + '. Backend Apps Script belum diperbarui ke v' + VER + ': tempel kode .gs terbaru lalu Terapkan → Kelola deployment → ✏️ Edit → Versi baru.', code: 'VERSI' };
        throw er;
      }
      var d = res.data;
      if (d && typeof d === 'object' && res.msg) { try { Object.defineProperty(d, '_pesan', { value: res.msg, enumerable: false }); } catch (e) { } }
      return d;
    }, function (er) { if (!o.diam && W.MR) MR.Muat.selesai(); if (er && er.code === 'NETWORK') Status.set(false); throw er; });
  }

  /* ---------- antrean notifikasi server ---------- */
  var tDrain = null, nDrain = 0;
  function jadwalDrain() {
    clearTimeout(tDrain); nDrain = 0;
    tDrain = setTimeout(function jalan() {
      panggil('drain', {}, { diam: true }).then(function (r) { if (r && r.sisa && ++nDrain < 3) tDrain = setTimeout(jalan, 1500); }).catch(function () { });
    }, 400);
  }

  /* ---------- cache SWR ---------- */
  var SIMPAN_LS = /^(pub\.|member\.|admin\.me|adm\.(dashboard|laporan\.list|member\.list|materi\.list|reward\.list|klaim\.list|pengaturan\.get|poin\.list|notifikasi)|crm\.(list|stats)|notif\.config|wa\.blastList)/;
  var mem = {};
  function hash(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h); }
  var Cache = {
    k: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
    ambil: function (k) {
      if (mem[k]) return mem[k];
      var r = ls('c_' + VER + '_' + k); if (!r) return null;
      try { mem[k] = JSON.parse(r); return mem[k]; } catch (e) { return null; }
    },
    taruh: function (k, d) {
      var s = JSON.stringify(d), e = { d: d, t: Date.now(), h: hash(s) };
      mem[k] = e;
      if (SIMPAN_LS.test(k) && s.length < 300000) { if (ls('c_' + VER + '_' + k, JSON.stringify(e)) === null && s.length > 50000) this.bersihLS(); }
      return e;
    },
    basikan: function (pola) {
      Object.keys(mem).forEach(function (k) { if (!pola || pola.test(k)) mem[k].t = 0; });
      this.semuaLS(function (kLS, v, k) { if (!pola || pola.test(k)) { try { var o = JSON.parse(v); o.t = 0; ls(kLS, JSON.stringify(o)); } catch (e) { } } });
    },
    buang: function (pola) {
      Object.keys(mem).forEach(function (k) { if (pola.test(k)) delete mem[k]; });
      this.semuaLS(function (kLS, v, k) { if (pola.test(k)) ls(kLS, null); });
    },
    kosongkan: function () { mem = {}; this.semuaLS(function (kLS) { ls(kLS, null); }); },
    /** fn(kunciLS tanpa PFX, nilai, kunci asli tanpa awalan versi); cache versi lama langsung dibuang */
    semuaLS: function (fn) {
      try {
        var awal = 'c_' + VER + '_', ks = [];
        for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf(PFX + 'c_') === 0) ks.push(k.slice(PFX.length)); }
        ks.forEach(function (kLS) {
          if (kLS.indexOf(awal) !== 0) { ls(kLS, null); return; }
          fn(kLS, localStorage.getItem(PFX + kLS), kLS.slice(awal.length));
        });
      } catch (e) { }
    },
    bersihLS: function () { this.semuaLS(function (kLS, v, k) { if (/^(adm\.|crm\.)/.test(k)) ls(kLS, null); }); }
  };

  /* ---------- penggabung batch otomatis ---------- */
  var antre = null;
  function lewatBatch(action, payload, o) {
    return new Promise(function (ok, gagal) {
      if (!antre) { antre = []; setTimeout(flush, 0); }
      antre.push({ action: action, payload: payload || {}, o: o || {}, ok: ok, gagal: gagal });
    });
  }
  function flush() {
    var q = antre; antre = null;
    var unik = {}, daftar = [];
    q.forEach(function (x) { var k = Cache.k(x.action, x.payload); if (!unik[k]) { unik[k] = []; daftar.push(x); } unik[k].push(x); });
    if (daftar.length === 1) {
      var x = daftar[0], k1 = Cache.k(x.action, x.payload);
      panggil(x.action, x.payload, { baca: true, diam: x.o.diam }).then(function (d) { unik[k1].forEach(function (y) { y.ok(d); }); }, function (e) { unik[k1].forEach(function (y) { y.gagal(e); }); });
      return;
    }
    var diam = daftar.every(function (x) { return x.o.diam; });
    for (var i = 0; i < daftar.length; i += 10) (function (part) {
      panggil('batch', { calls: part.map(function (x, j) { return { key: 'k' + j, action: x.action, payload: x.payload }; }) }, { baca: true, diam: diam }).then(function (hasil) {
        part.forEach(function (x, j) {
          var r = hasil['k' + j], kk = Cache.k(x.action, x.payload);
          unik[kk].forEach(function (y) {
            if (r && r.ok) y.ok(r.data);
            else { var er = (r && r.error) || { message: 'Gagal memuat' }; if (er.code === 'AUTH') Sesi.habis(er); y.gagal(er); }
          });
        });
      }, function (e) { part.forEach(function (x) { unik[Cache.k(x.action, x.payload)].forEach(function (y) { y.gagal(e); }); }); });
    })(daftar.slice(i, i + 10));
  }

  /* ---------- API publik ---------- */
  var inflight = {}, epoch = 0;
  function Q(action, payload, o) {
    o = o || {};
    var k = Cache.k(action, payload), c = Cache.ambil(k), segar = o.segar === undefined ? 30000 : o.segar;
    if (c && !o.paksa) {
      if (Date.now() - c.t > segar) segarkan(action, payload, k, c.h, o);
      return Promise.resolve(c.d);
    }
    return ambil(action, payload, k, o.diam);
  }
  function ambil(action, payload, k, diam) {
    var kk = epoch + '#' + k;
    if (inflight[kk]) return inflight[kk];
    var p = lewatBatch(action, payload, { diam: diam }).then(function (d) { Cache.taruh(k, d); return d; });
    inflight[kk] = p;
    p.then(function () { delete inflight[kk]; }, function () { delete inflight[kk]; });
    return p;
  }
  function segarkan(action, payload, k, hLama, o) {
    ambil(action, payload, k, true).then(function () {
      var c = Cache.ambil(k);
      if (c && c.h !== hLama) { if (o.saatBaru) o.saatBaru(c.d); else if (W.MR && MR.Router._ctx) MR.Router.segarkanDiam(); }
    }).catch(function () { });
  }
  /** opsi.buang: RegExp cache yang dibuang (data segar wajib); sisanya ditandai basi */
  function T(action, payload, opsi) {
    opsi = opsi || {}; epoch++;
    return panggil(action, payload, { batas: opsi.batas || 60000 }).then(function (d) {
      if (opsi.buang) Cache.buang(opsi.buang);
      Cache.basikan(opsi.basi || null);
      return d;
    });
  }
  function prefetch(daftar) { daftar.forEach(function (x) { var k = Cache.k(x[0], x[1]); if (!Cache.ambil(k)) ambil(x[0], x[1], k, true).catch(function () { }); }); }
  function ubahCache(action, payload, fn) { var k = Cache.k(action, payload), c = Cache.ambil(k); if (c) { fn(c.d); Cache.taruh(k, c.d); } }

  /* ---------- pengukur ---------- */
  W.Perf = { data: [], catat: function (a, ms) { this.data.push({ aksi: a, server: ms, t: Date.now() }); if (this.data.length > 200) this.data.shift(); },
    table: function () { if (W.console && console.table) console.table(this.data.slice(-30)); } };

  /** Kirim tanpa menunggu jawaban (navigator.sendBeacon) — dipakai saat tab ditutup/diminimalkan. */
  function sinyal(action, payload) {
    if (DEMO || !urlSiap() || !W.navigator || !navigator.sendBeacon) return false;
    try { return navigator.sendBeacon(CFG.GAS_URL, new Blob([JSON.stringify({ action: action, payload: payload || {}, token: Sesi.token })], { type: 'text/plain;charset=utf-8' })); }
    catch (e) { return false; }
  }
  W.API = { panggil: panggil, Q: Q, T: T, prefetch: prefetch, ubahCache: ubahCache, Cache: Cache, Sesi: Sesi, Status: Status, siap: urlSiap, demo: DEMO, sinyal: sinyal,
    lihatCache: function (a, p) { var c = Cache.ambil(Cache.k(a, p)); return c ? c.d : null; } };
})(window);
