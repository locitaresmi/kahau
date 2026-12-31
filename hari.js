function hariBesar(y) {
  return {
    '01-01': { kostum: 'tahun-baru', salam: 'Selamat tahun baru', isi: `Semoga ${y} banyak kabar baiknya buat kamu.` },
    '02-14': { kostum: 'valentine', salam: 'Selamat Valentine', isi: 'Hatinya kutaruh di kepala biar kelihatan.' },
    '03-08': { kostum: 'perempuan', salam: 'Selamat Hari Perempuan', isi: 'Pitaku ungu, warna khas Hari Perempuan Internasional.' },
    '04-22': { kostum: 'bumi', salam: 'Selamat Hari Bumi', isi: 'Ada tunas tumbuh di kepalaku.' },
    '08-17': { kostum: 'merdeka', salam: 'Selamat HUT RI', isi: `Indonesia ulang tahun ke-${y - 1945}. Merdeka!` },
    '10-31': { kostum: 'halloween', salam: 'Selamat Halloween', isi: 'Tenang, labunya nggak gigit.' },
    '12-14': { kostum: 'monyet', salam: 'Selamat Hari Monyet', isi: 'Hari ini harinya bangsaku, makanya aku bawa pisang.' },
    '12-31': { kostum: 'akhir-tahun', salam: 'Selamat akhir tahun', isi: `Hari terakhir di ${y}, makanya aku pakai topi pesta.` }
  };
}

function hariKhusus(t, setelan) {
  if (setelan.ulangTahun && t.slice(5) === setelan.ulangTahun) {
    return { kostum: 'ultah', salam: 'Selamat ulang tahun', isi: 'Semoga harimu menyenangkan. Hari ini semua daun rambaiku buat kamu.' };
  }
  return hariBesar(Number(t.slice(0, 4)))[t.slice(5)] || null;
}

module.exports = { hariKhusus };
