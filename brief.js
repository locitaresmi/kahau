const fs = require('fs');
const path = require('path');

const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const POLA_TANGGAL = /^\d{4}-\d{2}-\d{2}$/;

function hariIni(now = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

function tanggalPanjang(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${HARI[new Date(y, m - 1, d).getDay()]}, ${d} ${BULAN[m - 1]} ${y}`;
}

function teks(v) {
  return typeof v === 'string' ? v.trim() : '';
}

function tautan(v) {
  try {
    const u = new URL(teks(v));
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : '';
  } catch {
    return '';
  }
}

function daftar(v, bidang) {
  if (!Array.isArray(v)) return [];
  return v
    .filter((it) => it && typeof it === 'object')
    .map((it) => {
      const hasil = { url: tautan(it.url) };
      for (const b of bidang) hasil[b] = teks(it[b]);
      return hasil;
    })
    .filter((it) => it[bidang[0]]);
}

function rapikan(d) {
  return {
    tanggal: POLA_TANGGAL.test(teks(d.tanggal)) ? d.tanggal.trim() : '',
    a: daftar(d.bagian_a, ['judul', 'apa', 'konteks', 'reaksi']),
    b: daftar(d.bagian_b, ['judul', 'apa', 'penting']),
    c: daftar(d.bagian_c, ['topik', 'kenapa', 'terhubung']),
    pasar: daftar([d.pasar], ['teks'])[0] || null,
    ralat: teks(d.ralat),
    nama: { a: teks(d.nama_bagian?.a), b: teks(d.nama_bagian?.b), c: teks(d.nama_bagian?.c) },
    catatan: teks(d.catatan)
  };
}

function baca(file) {
  try {
    const d = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
    return d && typeof d === 'object' ? rapikan(d) : null;
  } catch {
    return null;
  }
}

function bukaFolder(dir) {
  const utama = path.join(dir, 'brief.json');
  const arsip = path.join(dir, 'arsip');
  const fileArsip = (t) => path.join(arsip, `brief-${t}.json`);

  function tanggalTersedia() {
    const set = new Set();
    try {
      for (const f of fs.readdirSync(arsip)) {
        const m = /^brief-(\d{4}-\d{2}-\d{2})\.json$/.exec(f);
        if (m) set.add(m[1]);
      }
    } catch {}
    const u = baca(utama);
    if (u && u.tanggal) set.add(u.tanggal);
    return [...set].sort();
  }

  function ambil(tanggal) {
    const u = baca(utama);
    if (u && u.tanggal === tanggal) return u;
    const s = baca(fileArsip(tanggal));
    return s ? { ...s, tanggal } : null;
  }

  function terbaru() {
    const semua = tanggalTersedia();
    for (let i = semua.length - 1; i >= 0; i--) {
      const b = ambil(semua[i]);
      if (b) return b;
    }
    return null;
  }

  return { utama, tanggalTersedia, ambil, terbaru };
}

module.exports = { bukaFolder, hariIni, tanggalPanjang, POLA_TANGGAL };
