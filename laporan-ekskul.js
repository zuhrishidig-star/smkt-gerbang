/* Laporan Ekskul: unduh Daftar Hadir Pelatih (PDF F4) dan rekap kehadiran anggota (CSV untuk Excel).
 * Dimuat saat tombol unduh di tab Rekap ditekan. Memakai window.SMKT_TATIB dari tatib.js:
 *   { api, toast, esc, ekskul: () => ({ nama, jam, anggota, pembina }) }
 * Data diambil dari aksi server yang sudah ada: ekskul.rekap, ekskul.hari, ekskul.foto.
 * Bagian penyusun PDF (window.SMKTLaporanEkskul.susunPdf) tidak memakai DOM, sehingga bisa diuji terpisah. */
(function () {
  'use strict';
  const T = () => window.SMKT_TATIB;
  const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const F4 = [215, 330];          // kertas F4 / folio, milimeter
  const TEPI = 15;
  const LEBAR = F4[0] - 2 * TEPI;  // 185 mm
  const SIMPAN_KUNCI = 'smkt_laporan_ekskul';

  const tgl = (ymd) => { const p = String(ymd).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const tglPanjang = (ymd) => { const d = tgl(ymd); return NAMA_HARI[d.getDay()] + ', ' + d.getDate() + ' ' + NAMA_BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
  const namaBulan = (b) => { const m = /^(\d{4})-(\d{2})$/.exec(b || ''); return m ? NAMA_BULAN[Number(m[2]) - 1] + ' ' + m[1] : String(b); };
  const akhirBulan = (b) => { const m = /^(\d{4})-(\d{2})$/.exec(b); const d = new Date(Number(m[1]), Number(m[2]), 0); return d.getDate() + ' ' + NAMA_BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
  const KODE = { Hadir: 'H', Izin: 'I', Sakit: 'S', Alpa: 'A' };

  /* ------------------------------------------------------------------
   *  Penyusun PDF (murni: menerima jsPDF dan data, mengembalikan dokumen)
   * ------------------------------------------------------------------
   * data = {
   *   ekskul, bulan ('2026-12'), jam ('15.15 - 17.00'), tempat, sekolah,
   *   sesi: [{ tgl, pelatih: [nama], ttd: [nama], materi, status: { nis: 'Hadir' }, adaFoto }],
   *   anggota: [{ nis, nama, kelas, keluar }],
   *   foto: [{ data (dataURL JPEG), tgl }],
   *   pembina: 'Nama Pembina', kepsek: { nama, nip }, kop: dataURL PNG (opsional)
   * } */
  function susunPdf(jsPDF, d) {
    const doc = new jsPDF({ unit: 'mm', format: F4, orientation: 'portrait' });
    const bawah = F4[1] - 20;
    let y = TEPI;

    function kop() {
      if (d.kop) {
        const p = doc.getImageProperties(d.kop);
        const h = LEBAR * p.height / p.width;
        doc.addImage(d.kop, 'PNG', TEPI, y, LEBAR, h);
        y += h + 6;
      }
    }
    function judul(baris) {
      doc.setFont('times', 'bold'); doc.setFontSize(12);
      baris.forEach((b) => { doc.text(b, F4[0] / 2, y, { align: 'center' }); y += 5.5; });
      y += 2;
    }
    function teks(isi, x, yy, opsi) { doc.text(isi, x, yy, opsi || {}); }

    /* ---------- Halaman 1: daftar hadir pelatih ---------- */
    kop();
    judul(['DAFTAR HADIR PELATIH', 'EKSTRAKURIKULER ' + String(d.ekskul).toUpperCase(), String(d.sekolah || 'SMP Negeri 1 Wonosari').toUpperCase(), namaBulan(d.bulan).toUpperCase()]);
    doc.setFont('times', 'normal'); doc.setFontSize(11);
    if (d.jam) { teks('Waktu latihan rutin: pukul ' + d.jam, TEPI, y); y += 6; }

    const kol = [
      { j: 'NO', w: 10 }, { j: 'HARI/TANGGAL', w: 42 }, { j: 'NAMA PELATIH', w: 43 },
      { j: 'KEGIATAN', w: 35 }, { j: 'TEMPAT', w: 35 }, { j: 'TTD', w: 20 }
    ];
    function kepalaTabel() {
      doc.setFont('times', 'bold'); doc.setFontSize(10);
      let x = TEPI;
      kol.forEach((k) => { doc.rect(x, y, k.w, 8); teks(k.j, x + k.w / 2, y + 5.3, { align: 'center' }); x += k.w; });
      y += 8;
      doc.setFont('times', 'normal');
    }
    kepalaTabel();
    d.sesi.forEach((s, i) => {
      const sel = [
        [String(i + 1) + '.'],
        doc.splitTextToSize(tglPanjang(s.tgl), kol[1].w - 3).concat(d.jam ? doc.splitTextToSize('Pukul ' + d.jam, kol[1].w - 3) : []),
        s.pelatih.length ? s.pelatih.reduce((a, n) => a.concat(doc.splitTextToSize(n, kol[2].w - 3)), []) : ['(pelatih tidak hadir)'],
        doc.splitTextToSize(s.materi || 'Latihan Rutin', kol[3].w - 3),
        doc.splitTextToSize(d.tempat || '', kol[4].w - 3),
        s.ttd && s.ttd.length ? ['TTD di', 'aplikasi'] : []
      ];
      const n = Math.max.apply(null, sel.map((c) => c.length));
      const h = Math.max(12, n * 4.4 + 4);
      if (y + h > bawah) { doc.addPage(); y = TEPI; kepalaTabel(); }
      let x = TEPI;
      doc.setFontSize(10);
      sel.forEach((c, k) => {
        doc.rect(x, y, kol[k].w, h);
        const awal = y + (h - c.length * 4.4) / 2 + 3.2;
        c.forEach((b, j) => {
          if (k === 2) teks(b, x + 1.5, awal + j * 4.4);
          else teks(b, x + kol[k].w / 2, awal + j * 4.4, { align: 'center' });
        });
        x += kol[k].w;
      });
      y += h;
    });
    if (!d.sesi.length) {
      doc.rect(TEPI, y, LEBAR, 12); teks('Belum ada pertemuan tercatat pada bulan ini.', F4[0] / 2, y + 7.5, { align: 'center' }); y += 12;
    }
    const tanpaFoto = d.sesi.filter((s) => !s.adaFoto).length;
    y += 5;
    doc.setFontSize(9); doc.setFont('times', 'italic');
    const catatan = [d.sesi.length + ' pertemuan tercatat di aplikasi SMKT.'];
    if (tanpaFoto) catatan.push(tanpaFoto + ' pertemuan belum dilengkapi foto kegiatan.');
    teks(catatan.join(' '), TEPI, y); y += 8;

    /* tanda tangan */
    if (y + 40 > bawah) { doc.addPage(); y = TEPI + 5; }
    doc.setFont('times', 'normal'); doc.setFontSize(11);
    const kiri = TEPI + 5, kanan = F4[0] / 2 + 15;
    teks('Mengetahui,', kiri, y);
    teks('Wonosari, ' + akhirBulan(d.bulan), kanan, y); y += 5;
    teks('Kepala ' + (d.sekolah || 'SMP Negeri 1 Wonosari'), kiri, y);
    teks('Pembina Ekstrakurikuler', kanan, y); y += 24;
    doc.setFont('times', 'bold');
    teks(d.kepsek && d.kepsek.nama ? d.kepsek.nama : '.................................................', kiri, y);
    teks(d.pembina || '.................................................', kanan, y); y += 5;
    doc.setFont('times', 'normal');
    teks('NIP. ' + (d.kepsek && d.kepsek.nip ? d.kepsek.nip : '......................................'), kiri, y);
    if (d.pembinaNip) teks('NIP. ' + d.pembinaNip, kanan, y);

    /* ---------- Lampiran foto ---------- */
    if (d.foto.length) {
      doc.addPage(); y = TEPI;
      doc.setFont('times', 'bold'); doc.setFontSize(12);
      teks('Lampiran kegiatan', TEPI, y + 4); y += 10;
      const kotakW = 88, kotakH = 66, jarak = 9;
      d.foto.forEach((f, i) => {
        const kolom = i % 2;
        if (kolom === 0 && i > 0) y += kotakH + 13;
        if (kolom === 0 && y + kotakH + 10 > bawah) { doc.addPage(); y = TEPI; }
        const x = TEPI + kolom * (kotakW + jarak);
        let p;
        try { p = doc.getImageProperties(f.data); } catch (e) { return; }
        const sk = Math.min(kotakW / p.width, kotakH / p.height);
        const w = p.width * sk, h = p.height * sk;
        doc.addImage(f.data, 'JPEG', x + (kotakW - w) / 2, y + (kotakH - h) / 2, w, h);
        doc.setFont('times', 'italic'); doc.setFontSize(9);
        teks(tglPanjang(f.tgl), x + kotakW / 2, y + kotakH + 5, { align: 'center' });
      });
    }

    /* ---------- Rekap kehadiran anggota (matriks) ---------- */
    if (d.anggota.length && d.sesi.length) {
      doc.addPage('a4', 'landscape');
      const lebarH = 297 - 2 * TEPI;
      y = TEPI;
      doc.setFont('times', 'bold'); doc.setFontSize(12);
      teks('REKAP KEHADIRAN ANGGOTA EKSTRAKURIKULER ' + String(d.ekskul).toUpperCase(), 297 / 2, y + 4, { align: 'center' }); y += 6;
      teks(namaBulan(d.bulan).toUpperCase(), 297 / 2, y + 4, { align: 'center' }); y += 9;
      const tetap = [{ j: 'NO', w: 9 }, { j: 'NAMA', w: 62 }, { j: 'KELAS', w: 14 }];
      const ringkas = ['H', 'I', 'S', 'A'].map((j) => ({ j: j, w: 8 })).concat([{ j: '%', w: 11 }]);
      const sisa = lebarH - tetap.concat(ringkas).reduce((a, k) => a + k.w, 0);
      const wTgl = Math.min(10, sisa / d.sesi.length);
      const kolom = tetap.concat(d.sesi.map((s) => ({ j: String(tgl(s.tgl).getDate()), w: wTgl }))).concat(ringkas);
      const lebarTabel = kolom.reduce((a, k) => a + k.w, 0);
      const x0 = TEPI + (lebarH - lebarTabel) / 2;
      const bawahH = 210 - 15;
      function kepala() {
        doc.setFont('times', 'bold'); doc.setFontSize(9);
        let x = x0;
        kolom.forEach((k) => { doc.rect(x, y, k.w, 7); teks(k.j, x + k.w / 2, y + 4.7, { align: 'center' }); x += k.w; });
        y += 7; doc.setFont('times', 'normal');
      }
      kepala();
      d.anggota.forEach((a, i) => {
        if (y + 5 > bawahH) { doc.addPage('a4', 'landscape'); y = TEPI; kepala(); }
        const hit = { H: 0, I: 0, S: 0, A: 0 };
        const kode = d.sesi.map((s) => { const k = KODE[(s.status || {})[a.nis]] || ''; if (k) hit[k]++; return k; });
        const tercatat = hit.H + hit.I + hit.S + hit.A;
        const isi = [String(i + 1), doc.splitTextToSize(a.nama + (a.keluar ? ' (keluar)' : ''), 60)[0], a.kelas || '']
          .concat(kode.map((k) => k || '-'))
          .concat([hit.H, hit.I, hit.S, hit.A].map(String))
          .concat([tercatat ? Math.round(hit.H / tercatat * 100) + '' : '-']);
        let x = x0;
        doc.setFontSize(9);
        kolom.forEach((k, j) => {
          doc.rect(x, y, k.w, 5);
          if (j === 1) teks(isi[j], x + 1.5, y + 3.6);
          else teks(isi[j], x + k.w / 2, y + 3.6, { align: 'center' });
          x += k.w;
        });
        y += 5;
      });
      y += 5; doc.setFont('times', 'italic'); doc.setFontSize(9);
      teks('Keterangan: H = Hadir, I = Izin, S = Sakit, A = Alpa, - = belum diabsen. Angka di kepala kolom adalah tanggal pertemuan.', x0, y);
    }
    return doc;
  }

  /* ------------------------------------------------------------------
   *  Pengumpul data dari server
   * ------------------------------------------------------------------ */
  function pilihMerata(daftar, n) {
    if (daftar.length <= n) return daftar.slice();
    const out = [];
    for (let i = 0; i < n; i++) out.push(daftar[Math.round(i * (daftar.length - 1) / (n - 1))]);
    return out;
  }
  async function kumpulkan(ekskul, bulan, opsi, lapor) {
    const api = T().api;
    lapor('Mengambil rekap ' + namaBulan(bulan) + '…');
    const r = await api('ekskul.rekap', { ekskul: ekskul, bulan: bulan });
    const sesiRekap = {};
    (r.sesi || []).forEach((s) => { sesiRekap[s.tgl] = s; });
    const tanggal = (r.pertemuan || []).slice().sort();
    const sesi = [];
    const kandidatFoto = [];
    for (let i = 0; i < tanggal.length; i++) {
      const t = tanggal[i];
      lapor('Membaca pertemuan ' + (i + 1) + ' dari ' + tanggal.length + '…');
      const h = await api('ekskul.hari', { ekskul: ekskul, tanggal: t });
      const ses = h.sesi || {};
      const rk = sesiRekap[t] || {};
      const status = {};
      Object.keys(h.status || {}).forEach((nis) => { const x = h.status[nis]; status[nis] = x && x.status ? x.status : x; });
      const fotoIds = ses.foto || [];
      fotoIds.forEach((id) => kandidatFoto.push({ id: id, tgl: t }));
      sesi.push({
        tgl: t,
        pelatih: ses.pelatihHadir || rk.pelatih || [],
        ttd: ses.ttdPelatih || rk.ttd || [],
        materi: (ses.catatan || rk.materi || '').trim() || opsi.kegiatan,
        status: status,
        adaFoto: fotoIds.length > 0 || (rk.foto || 0) > 0
      });
    }
    // satu foto per pertemuan lebih dulu, lalu sisanya, dibatasi jumlah maksimum
    const pertama = [], lain = [];
    const sudah = {};
    kandidatFoto.forEach((f) => { if (!sudah[f.tgl]) { sudah[f.tgl] = 1; pertama.push(f); } else lain.push(f); });
    // maksFoto < 0: tanpa foto (rekap CSV); 0: semua foto
    let pilih = opsi.maksFoto < 0 ? [] : opsi.maksFoto > 0 ? pilihMerata(pertama, opsi.maksFoto) : pertama.concat(lain);
    if (opsi.maksFoto > 0 && pilih.length < opsi.maksFoto) pilih = pilih.concat(lain.slice(0, opsi.maksFoto - pilih.length));
    pilih.sort((a, b) => (a.tgl < b.tgl ? -1 : a.tgl > b.tgl ? 1 : 0));
    const foto = [];
    for (let i = 0; i < pilih.length; i += 3) {
      const kelompok = pilih.slice(i, i + 3);
      lapor('Mengunduh foto ' + (i + 1) + ' dari ' + pilih.length + '…');
      const f = await api('ekskul.foto', { ekskul: ekskul, ids: kelompok.map((x) => x.id) });
      kelompok.forEach((x) => { const isi = f.foto && f.foto[x.id]; if (isi && isi.data) foto.push({ data: isi.data, tgl: x.tgl }); });
    }
    return { rekap: r, sesi: sesi, foto: foto };
  }

  function anggotaDari(r, aktif) {
    const peta = {};
    (aktif.anggota || []).forEach((a) => { peta[a.nama] = a.nis; });
    return (r.anggota || []).map((a) => ({ nis: a.nis || peta[a.nama] || '', nama: a.nama, kelas: a.kelas, keluar: !!a.keluar,
      hadir: a.hadir, izin: a.izin, sakit: a.sakit, alpa: a.alpa, persen: a.persen }));
  }

  async function gambarKeDataUrl(src) {
    const res = await fetch(src);
    const b = await res.blob();
    return new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = no; fr.readAsDataURL(b); });
  }
  function muatSkrip(src) {
    return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Gagal memuat ' + src)); document.head.appendChild(s); });
  }
  function unduhBlob(blob, nama) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nama;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 8000);
  }
  const amanNama = (s) => String(s).replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '');

  /* ------------------------------------------------------------------
   *  Tampilan: formulir kecil di tab Rekap
   * ------------------------------------------------------------------ */
  function bacaSimpan() { try { return JSON.parse(localStorage.getItem(SIMPAN_KUNCI) || '{}'); } catch (e) { return {}; } }
  function tulisSimpan(o) { try { localStorage.setItem(SIMPAN_KUNCI, JSON.stringify(o)); } catch (e) { /* abaikan */ } }

  function formHtml(aktif, bulan) {
    const esc = T().esc;
    const s = bacaSimpan(), per = (s.ekskul || {})[aktif.nama] || {};
    return '<div class="blok lap-eks">' +
      '<h3 class="sub-judul">Unduh laporan ' + esc(namaBulan(bulan)) + '</h3>' +
      '<p class="keterangan">Daftar hadir pelatih (PDF ukuran F4) disusun dari absensi, pelatih yang hadir, catatan latihan, dan foto yang tersimpan di aplikasi. Foto yang dilampirkan hanya foto yang diambil pada pertemuan itu.</p>' +
      '<div class="dua-kolom">' +
      '<div><label class="label" for="le-tempat">Tempat latihan</label><input id="le-tempat" class="isian" type="text" maxlength="80" value="' + esc(per.tempat || 'Lapangan SMP Negeri 1 Wonosari') + '"></div>' +
      '<div><label class="label" for="le-jam">Jam latihan</label><input id="le-jam" class="isian" type="text" maxlength="40" placeholder="15.15 - 17.00" value="' + esc(per.jam || aktif.jam || '') + '"></div>' +
      '</div><div class="dua-kolom">' +
      '<div><label class="label" for="le-kegiatan">Kegiatan bila catatan kosong</label><input id="le-kegiatan" class="isian" type="text" maxlength="60" value="' + esc(per.kegiatan || 'Latihan Rutin') + '"></div>' +
      '<div><label class="label" for="le-foto">Foto lampiran</label><select id="le-foto" class="isian">' +
      [['6', '6 foto (merata per pertemuan)'], ['12', '12 foto'], ['0', 'Semua foto']].map((o) => '<option value="' + o[0] + '"' + (String(per.maksFoto || '6') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') +
      '</select></div></div><div class="dua-kolom">' +
      '<div><label class="label" for="le-kepsek">Nama Kepala Sekolah <span class="redup">(opsional)</span></label><input id="le-kepsek" class="isian" type="text" maxlength="80" value="' + esc(s.kepsek || '') + '"></div>' +
      '<div><label class="label" for="le-nip">NIP Kepala Sekolah <span class="redup">(opsional)</span></label><input id="le-nip" class="isian" type="text" maxlength="30" value="' + esc(s.nip || '') + '"></div>' +
      '</div>' +
      '<div class="aksi-riwayat"><button type="button" class="tombol tombol-utama" data-le="pdf">Unduh daftar hadir pelatih (PDF)</button>' +
      '<button type="button" class="tombol tombol-garis" data-le="csv">Unduh rekap anggota (Excel/CSV)</button></div>' +
      '<p class="status-simpan" id="le-status" aria-live="polite"></p></div>';
  }

  function bacaForm(aktif) {
    const v = (id) => (document.getElementById(id) || {}).value || '';
    const opsi = { tempat: v('le-tempat').trim(), jam: v('le-jam').trim(), kegiatan: v('le-kegiatan').trim() || 'Latihan Rutin',
      maksFoto: Number(v('le-foto') || 6), kepsek: { nama: v('le-kepsek').trim(), nip: v('le-nip').trim() } };
    const s = bacaSimpan(); s.ekskul = s.ekskul || {};
    s.ekskul[aktif.nama] = { tempat: opsi.tempat, jam: opsi.jam, kegiatan: opsi.kegiatan, maksFoto: opsi.maksFoto };
    s.kepsek = opsi.kepsek.nama; s.nip = opsi.kepsek.nip;
    tulisSimpan(s);
    return opsi;
  }

  async function unduhPdf(aktif, bulan) {
    const lapor = (t) => { const el = document.getElementById('le-status'); if (el) { el.className = 'status-simpan'; el.textContent = t; } };
    const opsi = bacaForm(aktif);
    if (!window.jspdf) { lapor('Menyiapkan pembuat PDF…'); await muatSkrip('vendor/jspdf.umd.min.js'); }
    const k = await kumpulkan(aktif.nama, bulan, opsi, lapor);
    lapor('Menyusun PDF…');
    let kop = '';
    try { kop = await gambarKeDataUrl('icons/kop-surat.png'); } catch (e) { /* tanpa kop */ }
    const saya = String((T().guru || {}).email || '').toLowerCase();
    const pembina = (aktif.pembina || []).filter((g) => g.email === saya)[0] || (aktif.pembina || [])[0] || {};
    const doc = susunPdf(window.jspdf.jsPDF, {
      ekskul: aktif.nama, bulan: bulan, jam: opsi.jam, tempat: opsi.tempat, sekolah: (window.SMKT_CONFIG || {}).NAMA_SEKOLAH,
      sesi: k.sesi, anggota: anggotaDari(k.rekap, aktif), foto: k.foto,
      pembina: pembina.nama || '', pembinaNip: pembina.nip || '', kepsek: opsi.kepsek, kop: kop
    });
    unduhBlob(doc.output('blob'), 'Daftar_Hadir_Pelatih_' + amanNama(aktif.nama) + '_' + bulan + '.pdf');
    const tanpa = k.sesi.filter((s) => !s.adaFoto).length;
    lapor('PDF terunduh: ' + k.sesi.length + ' pertemuan, ' + k.foto.length + ' foto.' + (tanpa ? ' ' + tanpa + ' pertemuan belum ada fotonya.' : ''));
  }

  async function unduhCsv(aktif, bulan) {
    const lapor = (t) => { const el = document.getElementById('le-status'); if (el) el.textContent = t; };
    const opsi = bacaForm(aktif);
    const k = await kumpulkan(aktif.nama, bulan, Object.assign({}, opsi, { maksFoto: -1 }), lapor).catch((e) => { throw e; });
    const q = (v) => '"' + String(v === null || v === undefined ? '' : v).replace(/"/g, '""') + '"';
    const angg = anggotaDari(k.rekap, aktif);
    const kepala = ['No', 'NIS', 'Nama', 'Kelas'].concat(k.sesi.map((s) => s.tgl)).concat(['Hadir', 'Izin', 'Sakit', 'Alpa', 'Persen_Hadir']);
    const baris = [kepala.map(q).join(';')];
    angg.forEach((a, i) => {
      const hit = { Hadir: 0, Izin: 0, Sakit: 0, Alpa: 0 };
      const kol = k.sesi.map((s) => { const st = (s.status || {})[a.nis] || ''; if (hit[st] !== undefined) hit[st]++; return KODE[st] || ''; });
      const n = hit.Hadir + hit.Izin + hit.Sakit + hit.Alpa;
      baris.push([i + 1, a.nis, a.nama + (a.keluar ? ' (keluar)' : ''), a.kelas].concat(kol)
        .concat([hit.Hadir, hit.Izin, hit.Sakit, hit.Alpa, n ? Math.round(hit.Hadir / n * 100) : '']).map(q).join(';'));
    });
    baris.push('');
    baris.push([q('Pertemuan'), q('Pelatih hadir'), q('Kegiatan'), q('Ada foto')].join(';'));
    k.sesi.forEach((s) => baris.push([tglPanjang(s.tgl), s.pelatih.join(', '), s.materi, s.adaFoto ? 'Ya' : 'Belum'].map(q).join(';')));
    unduhBlob(new Blob(['﻿' + 'sep=;\r\n' + baris.join('\r\n')], { type: 'text/csv;charset=utf-8' }),
      'Rekap_Kehadiran_' + amanNama(aktif.nama) + '_' + bulan + '.csv');
    lapor('Rekap terunduh: ' + angg.length + ' anggota, ' + k.sesi.length + ' pertemuan.');
  }

  function pasang(wadah, aktif, bulan) {
    wadah.innerHTML = formHtml(aktif, bulan);
    wadah.addEventListener('click', async (ev) => {
      const b = ev.target.closest('button[data-le]'); if (!b) return;
      const semua = wadah.querySelectorAll('button[data-le]');
      semua.forEach((x) => { x.disabled = true; });
      try {
        if (b.dataset.le === 'pdf') await unduhPdf(aktif, bulan); else await unduhCsv(aktif, bulan);
      } catch (er) {
        const el = document.getElementById('le-status');
        if (el) { el.className = 'status-simpan galat'; el.textContent = 'Gagal: ' + er.message; }
        T().toast(er.message, 'galat', 5000);
      } finally { semua.forEach((x) => { x.disabled = false; }); }
    });
  }

  window.SMKTLaporanEkskul = { pasang: pasang, susunPdf: susunPdf };
})();
