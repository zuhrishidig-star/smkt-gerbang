/* Laporan Ekskul: unduh Daftar Hadir Pelatih (PDF A4, templat seragam untuk semua ekskul) dan rekap kehadiran anggota (CSV untuk Excel).
 * Dimuat saat tombol unduh di tab Rekap ditekan. Memakai window.SMKT_TATIB dari tatib.js:
 *   { api, toast, esc, ekskul: () => ({ nama, jam, anggota, pembina }) }
 * Data diambil dari aksi server yang sudah ada: ekskul.rekap, ekskul.hari, ekskul.foto.
 * Bagian penyusun PDF (window.SMKTLaporanEkskul.susunPdf) tidak memakai DOM, sehingga bisa diuji terpisah. */
(function () {
  'use strict';
  const T = () => window.SMKT_TATIB;
  const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
  const F4 = [210, 297];          // kertas A4 (nama variabel dipertahankan), milimeter
  const TEPI = 15;
  const LEBAR = F4[0] - 2 * TEPI;  // 180 mm
  const SIMPAN_KUNCI = 'smkt_laporan_ekskul';

  const tgl = (ymd) => { const p = String(ymd).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const tglPanjang = (ymd) => { const d = tgl(ymd); return NAMA_HARI[d.getDay()] + ', ' + d.getDate() + ' ' + NAMA_BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
  const namaBulan = (b) => { const m = /^(\d{4})-(\d{2})$/.exec(b || ''); return m ? NAMA_BULAN[Number(m[2]) - 1] + ' ' + m[1] : String(b); };
  const akhirBulan = (b) => { const m = /^(\d{4})-(\d{2})$/.exec(b); const d = new Date(Number(m[1]), Number(m[2]), 0); return d.getDate() + ' ' + NAMA_BULAN[d.getMonth()] + ' ' + d.getFullYear(); };
  const KODE = { Hadir: 'H', Izin: 'I', Sakit: 'S', Alpa: 'A' };

  const tahunPelajaran = (b) => { const m = /^(\d{4})-(\d{2})$/.exec(b); const y = Number(m[1]); return Number(m[2]) >= 7 ? y + '/' + (y + 1) : (y - 1) + '/' + y; };
  const jenisGambar = (u) => (/^data:image\/png/i.test(u) ? 'PNG' : 'JPEG');

  /* ------------------------------------------------------------------
   *  Penyusun PDF (murni: menerima jsPDF dan data, mengembalikan dokumen)
   *  Templat SAMA untuk semua ekskul; yang berbeda hanya isian per ekskul:
   *  nama resmi, logo (opsional), jadwal, tempat, pelatih, pembina.
   * ------------------------------------------------------------------
   * data = {
   *   ekskul, namaResmi, logo (dataURL, opsional), bulan ('2026-12'), jam, hari, tempat, sekolah,
   *   sesi: [{ tgl, pelatih: [nama], ttd: [nama], materi, status: { nis: 'Hadir' }, adaFoto }],
   *   pelatih: [semua nama pelatih ekskul], anggota: [{ nis, nama, kelas, keluar }],
   *   foto: [{ data (dataURL JPEG), tgl }],
   *   pembina: 'Nama Pembina', pembinaNip, kop: dataURL PNG (opsional)
   * } */
  function susunPdf(jsPDF, d) {
    const doc = new jsPDF({ unit: 'mm', format: F4, orientation: 'portrait' });
    const bawah = F4[1] - 18;
    const resmi = String(d.namaResmi || d.ekskul);
    let y = TEPI;

    function teks(isi, x, yy, opsi) { doc.text(isi, x, yy, opsi || {}); }
    function kop() {
      if (d.kop) {
        const p = doc.getImageProperties(d.kop);
        const w = 165, h = w * p.height / p.width;
        doc.addImage(d.kop, 'PNG', (F4[0] - w) / 2, y, w, h);
        y += h + 4;
      }
    }
    function judul(baris) {
      doc.setFont('times', 'bold'); doc.setFontSize(12);
      baris.forEach((b) => { doc.splitTextToSize(b, LEBAR - 10).forEach((l) => { teks(l, F4[0] / 2, y, { align: 'center' }); y += 5.3; }); });
      y += 2;
    }
    /** Kotak identitas ekskul: sama untuk semua ekskul, logo ekskul di kanan bila ada. */
    function identitas() {
      const baris = [
        ['Ekstrakurikuler', resmi],
        ['Pembina', d.pembina || '-'],
        ['Pelatih', (d.pelatih && d.pelatih.length ? d.pelatih.join(', ') : '-')],
        ['Latihan rutin', [d.hari, d.jam ? 'pukul ' + d.jam : '', d.tempat].filter(Boolean).join(', ') + ' (' + d.sesi.length + ' pertemuan bulan ini)']
      ];
      const lebarLogo = d.logo ? 24 : 0;
      const lebarIsi = LEBAR - lebarLogo - 8 - 44;
      doc.setFontSize(10.5);
      const tinggiBaris = baris.map((b) => { doc.setFont('times', 'normal'); return Math.max(1, doc.splitTextToSize(String(b[1]), lebarIsi).length) * 4.6; });
      const tinggi = Math.max(tinggiBaris.reduce((a, x) => a + x, 0) + 5, d.logo ? 24 : 0);
      doc.setDrawColor(120); doc.setLineWidth(0.3);
      doc.rect(TEPI, y, LEBAR, tinggi);
      let yy = y + 5.2;
      baris.forEach((b, i) => {
        doc.setFont('times', 'normal'); teks(b[0], TEPI + 4, yy); teks(':', TEPI + 42, yy);
        doc.setFont('times', b[0] === 'Ekstrakurikuler' ? 'bold' : 'normal');
        doc.splitTextToSize(String(b[1]), lebarIsi).forEach((l, j) => teks(l, TEPI + 45, yy + j * 4.6));
        yy += tinggiBaris[i];
      });
      if (d.logo) {
        try {
          const p = doc.getImageProperties(d.logo);
          const sk = Math.min(22 / p.width, (tinggi - 4) / p.height);
          const w = p.width * sk, h = p.height * sk;
          doc.addImage(d.logo, jenisGambar(d.logo), TEPI + LEBAR - 3 - 22 + (22 - w) / 2, y + (tinggi - h) / 2, w, h);
        } catch (e) { /* logo rusak: lewati */ }
      }
      doc.setDrawColor(0); doc.setLineWidth(0.2);
      y += tinggi + 5;
    }

    /* ---------- Halaman 1: daftar hadir pelatih ---------- */
    kop();
    judul(['DAFTAR HADIR PELATIH EKSTRAKURIKULER', 'BULAN ' + namaBulan(d.bulan).toUpperCase(), 'TAHUN PELAJARAN ' + tahunPelajaran(d.bulan)]);
    identitas();

    const kol = [
      { j: 'NO', w: 9 }, { j: 'HARI / TANGGAL', w: 40 }, { j: 'NAMA PELATIH', w: 42 },
      { j: 'KEGIATAN', w: 34 }, { j: 'TEMPAT', w: 34 }, { j: 'TTD', w: 21 }
    ];
    function kepalaTabel() {
      doc.setFont('times', 'bold'); doc.setFontSize(10);
      let x = TEPI;
      kol.forEach((k) => { doc.setFillColor(225, 236, 246); doc.rect(x, y, k.w, 7, 'FD'); doc.setTextColor(0); teks(k.j, x + k.w / 2, y + 4.8, { align: 'center' }); x += k.w; });
      y += 7;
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
      const h = Math.max(10.5, n * 4 + 2.6);
      if (y + h > bawah) { doc.addPage(); y = TEPI; kepalaTabel(); }
      let x = TEPI;
      doc.setFontSize(10);
      sel.forEach((c, k) => {
        doc.rect(x, y, kol[k].w, h);
        const awal = y + (h - c.length * 4) / 2 + 2.9;
        c.forEach((b, j) => {
          if (k === 2) teks(b, x + 1.5, awal + j * 4);
          else teks(b, x + kol[k].w / 2, awal + j * 4, { align: 'center' });
        });
        x += kol[k].w;
      });
      y += h;
    });
    if (!d.sesi.length) {
      doc.rect(TEPI, y, LEBAR, 12); teks('Belum ada pertemuan tercatat pada bulan ini.', F4[0] / 2, y + 7.5, { align: 'center' }); y += 12;
    }
    const tanpaFoto = d.sesi.filter((s) => !s.adaFoto).length;
    y += 4;
    doc.setFontSize(9); doc.setFont('times', 'italic');
    const catatan = ['Disusun dari aplikasi SMKT. ' + d.sesi.length + ' pertemuan tercatat.'];
    if (tanpaFoto) catatan.push(tanpaFoto + ' pertemuan belum dilengkapi foto kegiatan.');
    teks(catatan.join(' '), TEPI, y); y += 5;

    /* tanda tangan pembina (tanpa Kepala Sekolah) */
    if (y + 27 > F4[1] - 10) { doc.addPage(); y = TEPI + 5; }
    doc.setFont('times', 'normal'); doc.setFontSize(11);
    const kanan = F4[0] / 2 + 20;
    teks('Wonosari, ' + akhirBulan(d.bulan), kanan, y); y += 5;
    teks('Pembina Ekstrakurikuler', kanan, y); y += 17;
    doc.setFont('times', 'bold');
    teks(d.pembina || '.................................................', kanan, y); y += 5;
    doc.setFont('times', 'normal');
    if (d.pembinaNip) teks('NIP. ' + d.pembinaNip, kanan, y);

    /* ---------- Lampiran foto ---------- */
    if (d.foto.length) {
      doc.addPage(); y = TEPI;
      doc.setFont('times', 'bold'); doc.setFontSize(12);
      teks('LAMPIRAN DOKUMENTASI KEGIATAN', F4[0] / 2, y + 4, { align: 'center' }); y += 5.5;
      teks('EKSTRAKURIKULER ' + resmi.toUpperCase(), F4[0] / 2, y + 4, { align: 'center' }); y += 5.5;
      doc.setFont('times', 'normal'); doc.setFontSize(11);
      teks('Bulan ' + namaBulan(d.bulan), F4[0] / 2, y + 4, { align: 'center' }); y += 11;
      const kotakW = 85, kotakH = 64, jarak = 10;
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
      doc.splitTextToSize('REKAP KEHADIRAN ANGGOTA EKSTRAKURIKULER ' + resmi.toUpperCase(), 250).forEach((l) => { teks(l, 297 / 2, y + 4, { align: 'center' }); y += 5.5; });
      teks('BULAN ' + namaBulan(d.bulan).toUpperCase() + ' · TAHUN PELAJARAN ' + tahunPelajaran(d.bulan), 297 / 2, y + 4, { align: 'center' }); y += 9;
      const tetap = [{ j: 'NO', w: 9 }, { j: 'NAMA', w: 62 }, { j: 'KELAS', w: 14 }];
      const ringkas = ['H', 'I', 'S', 'A'].map((j) => ({ j: j, w: 8 })).concat([{ j: '%', w: 11 }]);
      const sisa = lebarH - tetap.concat(ringkas).reduce((a, k) => a + k.w, 0);
      const wTgl = Math.min(10, sisa / d.sesi.length);
      const kolom = tetap.concat(d.sesi.map((s) => ({ j: String(tgl(s.tgl).getDate()), w: wTgl }))).concat(ringkas);
      const lebarTabel = kolom.reduce((a, k) => a + k.w, 0);
      const x0 = TEPI + (lebarH - lebarTabel) / 2;
      const bawahH = 210 - 12;
      function kepala() {
        doc.setFont('times', 'bold'); doc.setFontSize(9);
        let x = x0;
        kolom.forEach((k) => { doc.setFillColor(225, 236, 246); doc.rect(x, y, k.w, 7, 'FD'); doc.setTextColor(0); teks(k.j, x + k.w / 2, y + 4.7, { align: 'center' }); x += k.w; });
        y += 7; doc.setFont('times', 'normal');
      }
      kepala();
      d.anggota.forEach((a, i) => {
        if (y + 4.5 > bawahH) { doc.addPage('a4', 'landscape'); y = TEPI; kepala(); }
        const hit = { H: 0, I: 0, S: 0, A: 0 };
        const kode = d.sesi.map((s) => { const k = KODE[(s.status || {})[a.nis]] || ''; if (k) hit[k]++; return k; });
        const tercatat = hit.H + hit.I + hit.S + hit.A;
        const isi = [String(i + 1), doc.splitTextToSize(a.nama + (a.keluar ? ' (keluar)' : ''), 60)[0], a.kelas || '']
          .concat(kode.map((k) => k || '-'))
          .concat([hit.H, hit.I, hit.S, hit.A].map(String))
          .concat([tercatat ? Math.round(hit.H / tercatat * 100) + '' : '-']);
        let x = x0;
        doc.setFontSize(8.5);
        kolom.forEach((k, j) => {
          doc.rect(x, y, k.w, 4.5);
          if (j === 1) teks(isi[j], x + 1.5, y + 3.3);
          else teks(isi[j], x + k.w / 2, y + 3.3, { align: 'center' });
          x += k.w;
        });
        y += 4.5;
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
    const isian = (id, label, nilai, ph, maks) => '<div><label class="label" for="' + id + '">' + label + '</label><input id="' + id + '" class="isian" type="text" maxlength="' + (maks || 80) + '"' +
      (ph ? ' placeholder="' + esc(ph) + '"' : '') + ' value="' + esc(nilai || '') + '"></div>';
    return '<div class="blok lap-eks">' +
      '<h3 class="sub-judul">Unduh laporan ' + esc(namaBulan(bulan)) + '</h3>' +
      '<p class="keterangan">Daftar hadir pelatih (PDF ukuran A4) memakai templat yang sama untuk semua ekskul. Isian di bawah ini khusus untuk ' + esc(aktif.nama) + ' dan cukup diisi sekali.</p>' +
      '<details class="lap-eks-atur"' + (per.namaResmi ? '' : ' open') + '><summary>Data templat ' + esc(aktif.nama) + '</summary>' +
      '<div class="dua-kolom">' + isian('le-resmi', 'Nama lengkap ekskul', per.namaResmi || aktif.nama, 'Contoh: Pasukan Baris Berbaris (Paskibra)', 120) +
      isian('le-hari', 'Hari latihan rutin', per.hari || aktif.hari || '', 'Contoh: Senin dan Kamis', 60) + '</div>' +
      '<div class="dua-kolom">' + isian('le-jam', 'Jam latihan', per.jam || aktif.jam || '', '15.15 - 17.00', 40) +
      isian('le-tempat', 'Tempat latihan', per.tempat || 'Lapangan SMP Negeri 1 Wonosari') + '</div>' +
      '<div class="dua-kolom">' + isian('le-kegiatan', 'Kegiatan bila catatan kosong', per.kegiatan || 'Latihan Rutin', '', 60) +
      '<div><span class="label">Logo ekskul <span class="redup">(opsional)</span></span>' +
      '<div class="lap-eks-logo">' + (per.logo ? '<img id="le-logo-img" alt="Logo ' + esc(aktif.nama) + '" src="' + per.logo + '">' : '<img id="le-logo-img" alt="" hidden>') +
      '<label class="tombol tombol-garis" for="le-logo">' + (per.logo ? 'Ganti logo' : 'Pilih logo') + '</label>' +
      '<input type="file" id="le-logo" class="input-foto" accept="image/png,image/jpeg">' +
      (per.logo ? '<button type="button" class="tautan merah" data-le="hapus-logo">Hapus</button>' : '') + '</div></div></div>' +
      '</details>' +
      '<div class="dua-kolom"><div><label class="label" for="le-foto">Foto lampiran</label><select id="le-foto" class="isian">' +
      [['6', '6 foto (merata per pertemuan)'], ['12', '12 foto'], ['0', 'Semua foto']].map((o) => '<option value="' + o[0] + '"' + (String(per.maksFoto || '6') === o[0] ? ' selected' : '') + '>' + o[1] + '</option>').join('') +
      '</select></div></div>' +
      '<div class="aksi-riwayat"><button type="button" class="tombol tombol-utama" data-le="pdf">Unduh daftar hadir pelatih (PDF A4)</button>' +
      '<button type="button" class="tombol tombol-garis" data-le="csv">Unduh rekap anggota (Excel/CSV)</button></div>' +
      '<p class="status-simpan" id="le-status" aria-live="polite"></p></div>';
  }

  function bacaForm(aktif) {
    const v = (id) => (document.getElementById(id) || {}).value || '';
    const s = bacaSimpan(); s.ekskul = s.ekskul || {};
    const lama = s.ekskul[aktif.nama] || {};
    const opsi = { namaResmi: v('le-resmi').trim() || aktif.nama, hari: v('le-hari').trim(), tempat: v('le-tempat').trim(), jam: v('le-jam').trim(),
      kegiatan: v('le-kegiatan').trim() || 'Latihan Rutin', maksFoto: Number(v('le-foto') || 6), logo: lama.logo || '' };
    s.ekskul[aktif.nama] = Object.assign({}, lama, { namaResmi: opsi.namaResmi, hari: opsi.hari, tempat: opsi.tempat, jam: opsi.jam, kegiatan: opsi.kegiatan, maksFoto: opsi.maksFoto });
    tulisSimpan(s);
    return opsi;
  }
  /** Logo ekskul dikecilkan (maks. 300 px) dan disimpan di perangkat ini. */
  async function simpanLogo(aktif, file) {
    const url = URL.createObjectURL(file);
    try {
      const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Logo tidak bisa dibuka.')); i.src = url; });
      const sk = Math.min(1, 300 / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * sk); c.height = Math.round(img.naturalHeight * sk);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      const data = c.toDataURL('image/png');
      const s = bacaSimpan(); s.ekskul = s.ekskul || {};
      s.ekskul[aktif.nama] = Object.assign({}, s.ekskul[aktif.nama] || {}, { logo: data });
      tulisSimpan(s);
      return data;
    } finally { URL.revokeObjectURL(url); }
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
      ekskul: aktif.nama, namaResmi: opsi.namaResmi, logo: opsi.logo, hari: opsi.hari, pelatih: aktif.pelatih || [],
      bulan: bulan, jam: opsi.jam, tempat: opsi.tempat, sekolah: (window.SMKT_CONFIG || {}).NAMA_SEKOLAH,
      sesi: k.sesi, anggota: anggotaDari(k.rekap, aktif), foto: k.foto,
      pembina: pembina.nama || '', pembinaNip: pembina.nip || '', kop: kop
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
    wadah.addEventListener('change', async (ev) => {
      if (ev.target.id !== 'le-logo') return;
      const f = ev.target.files && ev.target.files[0]; ev.target.value = '';
      if (!f) return;
      try { bacaForm(aktif); await simpanLogo(aktif, f); wadah.innerHTML = formHtml(aktif, bulan); T().toast('Logo ' + aktif.nama + ' tersimpan di perangkat ini.', 'hadir'); }
      catch (er) { T().toast(er.message, 'galat', 5000); }
    });
    wadah.addEventListener('click', async (ev) => {
      if (ev.target.closest('button[data-le="hapus-logo"]')) {
        bacaForm(aktif);
        const s = bacaSimpan(); if (s.ekskul && s.ekskul[aktif.nama]) delete s.ekskul[aktif.nama].logo; tulisSimpan(s);
        wadah.innerHTML = formHtml(aktif, bulan); return;
      }
      const b = ev.target.closest('button[data-le="pdf"], button[data-le="csv"]'); if (!b) return;
      const semua = wadah.querySelectorAll('button[data-le="pdf"], button[data-le="csv"]');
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
