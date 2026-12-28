const el = (id) => document.getElementById(id);
app.saat('bubble', (b) => {
  el('judul').textContent = b.judul;
  el('teks').textContent = b.isi;
});
el('isi').addEventListener('click', () => app.kirim('bubble:klik'));
addEventListener('contextmenu', (e) => { e.preventDefault(); app.kirim('bubble:tutup'); });
