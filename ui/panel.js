const el = (id) => document.getElementById(id);
const isi = el('isi');
const LANJUTAN = /^lanjutan\s*:\s*/i;
const TAK_TERHUBUNG = /^tidak (ter|ber)/i;
let kini = { sebelum: '', sesudah: '' };

function buat(tag, kelas, ...anak) {
  const n = document.createElement(tag);
  if (kelas) n.className = kelas;
  n.append(...anak.filter(Boolean));
  return n;
}

function sumber(url) {
  if (!url) return null;
  const a = buat('a', 'sumber', new URL(url).hostname.replace(/^www\./, ''));
  a.href = url;
  a.title = `Buka sumber: ${url}`;
  a.addEventListener('click', (e) => {
    e.preventDefault();
    app.kirim('tautan', url);
  });
  return a;
}

function rincian(label, isian, tentang) {
  const ada = isian.filter(Boolean);
  if (!ada.length) return null;
  const tombol = buat('summary', '', label);
  if (tentang) tombol.setAttribute('aria-label', `${label}, ${tentang}`);
  return buat('details', '', tombol, buat('div', 'rincian', ...ada.map((teks) => buat('p', '', teks))));
}

function berita(x, isian, utama) {
  const judul = buat('h3', '', LANJUTAN.test(x.judul) && buat('span', 'lanjutan', 'Lanjutan'), x.judul.replace(LANJUTAN, ''));
  const aksi = buat('div', 'aksi', rincian('Selengkapnya', isian, x.judul) || buat('details', ''), sumber(x.url));
  return buat('article', utama ? 'utama' : '', judul, buat('p', '', x.apa), aksi);
}

function topik(x) {
  const kaitan = TAK_TERHUBUNG.test(x.terhubung) ? '' : x.terhubung;
  return buat('article', '', buat('h3', '', x.topik), buat('p', '', [x.kenapa, kaitan].filter(Boolean).join(' ')), sumber(x.url));
}

function bagian(judul, daftar, kosong, kelas) {
  const kepala = buat('div', 'kepala', buat('h2', '', judul));
  return buat('section', kelas, kepala, ...(daftar.length ? daftar : [buat('p', 'sepi', kosong)]));
}

function pesan(judul, teks) {
  return buat('p', 'pesan', buat('strong', '', judul), teks);
}

function semuaRincian() {
  return [...isi.querySelectorAll('section details')].filter((d) => d.childElementCount);
}

function labelSemua() {
  const tombol = el('semua');
  if (!tombol) return;
  const semua = semuaRincian();
  tombol.hidden = !semua.length;
  tombol.textContent = semua.length && semua.every((d) => d.open) ? 'Tutup semua' : 'Buka semua';
}

function tombolSemua() {
  const b = buat('button', '');
  b.id = 'semua';
  b.addEventListener('click', () => {
    const semua = semuaRincian();
    const buka = !semua.every((d) => d.open);
    for (const d of semua) d.open = buka;
  });
  return b;
}

function susun(r) {
  const b = r.brief;
  if (!b && r.tanggal) return [pesan('Brief tanggal ini nggak bisa dibaca.', 'Isi filenya rusak atau kepotong. Buka brief lain pakai panah di atas, atau buat ulang brief tanggal ini.')];
  if (!b) return [pesan('Belum ada brief.', 'Simpan brief.json di folder yang kamu pilih, nanti isinya muncul di sini. Foldernya bisa diganti dari klik kanan bekantan, lalu Setelan.')];
  const hasil = [];
  if (r.terlambat) hasil.push(pesan('Brief hari ini belum masuk.', 'Yang tampil di bawah ini brief terakhir.'));
  const a = b.a.map((x, i) => berita(x, [x.konteks, x.reaksi], i === 0));
  const e = b.b.map((x, i) => berita(x, [x.penting], i === 0 && !a.length));
  if (b.ralat) hasil.push(pesan('Ralat', b.ralat));
  if (b.pasar && !e.length) e.push(buat('p', 'sepi', 'Nggak ada berita ekonomi baru yang menonjol.'));
  if (b.pasar) e.unshift(buat('p', 'pasar', `${b.pasar.teks} `, sumber(b.pasar.url)));
  const pertama = bagian(b.nama.a || 'Indonesia hari ini', a, 'Nggak ada berita baru yang menonjol.');
  pertama.querySelector('.kepala').append(tombolSemua());
  hasil.push(
    pertama,
    bagian(b.nama.b || 'Ekonomi dan keuangan', e, 'Nggak ada berita ekonomi baru yang menonjol.'),
    bagian(b.nama.c || 'Yang ramai di X', b.c.map(topik), 'Nggak ada topik yang masuk tren.', 'ramai')
  );
  const tanda = buat('i', 'tanda');
  tanda.setAttribute('aria-hidden', 'true');
  hasil.push(buat('footer', '', ...(b.catatan ? [rincian('Catatan', [b.catatan])] : []), tanda));
  return hasil;
}

async function tampilkan(tanggal, lanjutkan) {
  try {
    const r = await app.brief(tanggal);
    if (lanjutkan && JSON.stringify(r) === JSON.stringify(kini)) return;
    kini = r;
    el('tanggal').textContent = r.label || 'Brief';
    el('mundur').disabled = !r.sebelum;
    el('maju').disabled = !r.sesudah;
    isi.replaceChildren(...susun(r));
  } catch {
    isi.replaceChildren(pesan('Brief gagal dibuka.', 'Tutup panel ini lalu klik bekantannya sekali lagi.'));
  }
  isi.scrollTop = 0;
  labelSemua();
}

function cekSelesai() {
  if (kini.brief && !kini.sesudah && isi.scrollTop + isi.clientHeight >= isi.scrollHeight - 24) app.kirim('panel:selesai', kini.tanggal);
}

isi.addEventListener('toggle', labelSemua, true);
isi.addEventListener('scroll', cekSelesai, { passive: true });
el('mundur').addEventListener('click', () => kini.sebelum && tampilkan(kini.sebelum));
el('maju').addEventListener('click', () => kini.sesudah && tampilkan(kini.sesudah));
el('tutup').addEventListener('click', () => app.kirim('panel:tutup'));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') app.kirim('panel:tutup');
  if (e.key === 'ArrowLeft') el('mundur').click();
  if (e.key === 'ArrowRight') el('maju').click();
});
app.saat('panel:buka', () => { tampilkan('', true); isi.focus({ preventScroll: true }); });
app.saat('panel:segarkan', () => tampilkan());
tampilkan();
