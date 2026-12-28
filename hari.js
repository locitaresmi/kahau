function hariKhusus(t, setelan) {
  if (!setelan.ulangTahun || t.slice(5) !== setelan.ulangTahun) return null;
  return { kostum: 'ultah', salam: 'Selamat ulang tahun', isi: 'Semoga harimu menyenangkan. Hari ini semua daun rambaiku buat kamu.' };
}

module.exports = { hariKhusus };
