const { contextBridge, ipcRenderer } = require('electron');

const KIRIM = ['pet:klik', 'pet:hover', 'pet:seret', 'pet:lepas', 'pet:menu', 'pet:elus', 'bubble:klik', 'bubble:tutup', 'panel:tutup', 'panel:selesai', 'setelan:tutup', 'tautan'];
const TERIMA = ['mode', 'ukuran', 'kostum', 'daun', 'bubble', 'panel:buka', 'panel:segarkan'];

contextBridge.exposeInMainWorld('app', {
  kirim: (k, v) => KIRIM.includes(k) && ipcRenderer.send(k, v),
  saat: (k, f) => TERIMA.includes(k) && ipcRenderer.on(k, (_, v) => f(v)),
  brief: (tanggal) => ipcRenderer.invoke('brief', tanggal),
  bacaSetelan: () => ipcRenderer.invoke('setelan:baca'),
  pilihFolder: () => ipcRenderer.invoke('setelan:folder'),
  simpanSetelan: (d) => ipcRenderer.invoke('setelan:simpan', d)
});
