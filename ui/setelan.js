const el = (id) => document.getElementById(id);
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const PANJANG = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const HARI = [[1, 'Sen', 'Senin'], [2, 'Sel', 'Selasa'], [3, 'Rab', 'Rabu'], [4, 'Kam', 'Kamis'], [5, 'Jum', 'Jumat'], [6, 'Sab', 'Sabtu'], [0, 'Min', 'Minggu']];
const dua = (n) => String(n).padStart(2, '0');

function isiTanggal() {
  const pilihan = el('tanggal').value;
  const batas = PANJANG[Number(el('bulan').value) - 1] || 31;
  el('tanggal').replaceChildren(new Option('Tanggal', ''), ...Array.from({ length: batas }, (_, i) => new Option(i + 1, dua(i + 1))));
  el('tanggal').value = Number(pilihan) <= batas ? pilihan : '';
}

function tampilkanContoh(kosong) {
  el('barisContoh').hidden = !kosong;
  el('contoh').checked = kosong;
}

async function mulai() {
  el('bulan').append(new Option('Bulan', ''), ...BULAN.map((b, i) => new Option(b, dua(i + 1))));
  for (const [n, pendek, panjang] of HARI) {
    const label = document.createElement('label');
    const kotak = Object.assign(document.createElement('input'), { type: 'checkbox', value: n });
    kotak.setAttribute('aria-label', panjang);
    label.append(kotak, pendek);
    el('hari').append(label);
  }
  const s = await app.bacaSetelan();
  const [bulan = '', tanggal = ''] = s.ulangTahun.split('-');
  el('judul').textContent = s.siap ? 'Setelan' : 'Kenalan dulu';
  el('batal').textContent = s.siap ? 'Batal' : 'Keluar';
  el('nama').value = s.nama;
  el('bulan').value = bulan;
  isiTanggal();
  el('tanggal').value = tanggal;
  el('folder').value = s.folder;
  el('autostart').checked = s.autostart;
  for (const k of el('hari').querySelectorAll('input')) k.checked = s.sasirangan.includes(Number(k.value));
  tampilkanContoh(s.kosong);
  el('nama').focus();
}

el('bulan').addEventListener('change', isiTanggal);
el('pilih').addEventListener('click', async () => {
  const r = await app.pilihFolder();
  if (!r) return;
  el('folder').value = r.folder;
  tampilkanContoh(r.kosong);
});
el('batal').addEventListener('click', () => app.kirim('setelan:tutup'));
el('form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const bulan = el('bulan').value;
  const tanggal = el('tanggal').value;
  if (Boolean(bulan) !== Boolean(tanggal)) {
    el('galat').textContent = 'Isi tanggal dan bulannya, atau kosongkan dua-duanya.';
    el(bulan ? 'tanggal' : 'bulan').focus();
    return;
  }
  el('galat').textContent = '';
  el('simpan').disabled = true;
  try {
    el('galat').textContent = await app.simpanSetelan({
      nama: el('nama').value,
      ulangTahun: bulan ? `${bulan}-${tanggal}` : '',
      folder: el('folder').value,
      contoh: !el('barisContoh').hidden && el('contoh').checked,
      sasirangan: [...el('hari').querySelectorAll('input:checked')].map((k) => Number(k.value)),
      autostart: el('autostart').checked
    });
  } catch {
    el('galat').textContent = 'Setelan gagal disimpan. Coba sekali lagi.';
  }
  el('simpan').disabled = false;
});
addEventListener('keydown', (e) => e.key === 'Escape' && app.kirim('setelan:tutup'));
mulai();
