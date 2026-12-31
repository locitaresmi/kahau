const { app, BrowserWindow, ipcMain, Menu, Tray, screen, shell, dialog, session, powerMonitor, nativeImage } = require('electron');
const fs = require('fs');
const path = require('path');
const { bukaFolder, hariIni, tanggalPanjang, POLA_TANGGAL } = require('./brief');
const { bacaJendela, pendeteksi } = require('./layar');
const { hariKhusus } = require('./hari');

const TIDUR_SETELAH = 30 * 60 * 1000;
const JEDA_SAPA = 60 * 60 * 1000;
const PANEL = { lebar: 420, tinggi: 640 };
const BUBBLE = { lebar: 290, tinggi: 180 };

const fileSetelan = () => path.join(app.getPath('userData'), 'setelan.json');
const setelan = {
  siap: false, nama: '', ulangTahun: '', folder: '', sasirangan: [],
  x: null, layar: null, ukuran: 3, jalan: true, autostart: false, terakhirDibaca: '',
  kostum: 'otomatis', ngumpet: true, daun: 0, selesaiTerakhir: ''
};

app.commandLine.appendSwitch('wm-window-animations-disabled');
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');

const tampak = new Set();
let pet, panel, bubble, tray, jendelaSetelan;
let gudang = null;
let mode = 'idle';
let sentuhan = Date.now();
let sapaTerakhir = 0;
let gerak = null;
let jadwalJalan = null;
let tutupBubble = null;
let munculBubble = null;
let terakhirTerlihat = '';
let kostumKini = '';
let usaiElus = null;
let layarPenuh = false;
let tertunda = null;

function muatSetelan() {
  try {
    Object.assign(setelan, JSON.parse(fs.readFileSync(fileSetelan(), 'utf8')));
  } catch {}
  if (!setelan.folder) setelan.folder = path.join(app.getPath('documents'), 'Kahau');
  gudang = bukaFolder(setelan.folder);
}

function simpanSetelan() {
  try {
    fs.mkdirSync(path.dirname(fileSetelan()), { recursive: true });
    fs.writeFileSync(fileSetelan(), JSON.stringify(setelan, null, 2));
  } catch {}
}

function ukuranPet() {
  return { width: 44 * setelan.ukuran + 8, height: 40 * setelan.ukuran + 8 };
}

function layarPet() {
  if (pet && !pet.isDestroyed()) {
    const b = pet.getBounds();
    return screen.getDisplayNearestPoint({ x: b.x + b.width / 2, y: b.y + b.height / 2 });
  }
  return screen.getAllDisplays().find((d) => d.id === setelan.layar) || screen.getPrimaryDisplay();
}

function jepit(v, min, maks) {
  return Math.round(Math.max(min, Math.min(maks, v)));
}

function taruhPet(x, y) {
  const u = ukuranPet();
  pet.setBounds({ x: Math.round(x), y: Math.round(y), ...u });
}

function lantai(area) {
  return area.y + area.height - ukuranPet().height;
}

function dudukkanPet() {
  const { workArea: w } = layarPet();
  const u = ukuranPet();
  const x = pet.getBounds().x;
  taruhPet(jepit(x, w.x, w.x + w.width - u.width), lantai(w));
}

function hentikanGerak() {
  if (gerak) clearInterval(gerak);
  gerak = null;
}

function setMode(m, arah) {
  mode = m;
  if (pet && !pet.isDestroyed()) pet.webContents.send('mode', { mode: m, arah: arah || 1 });
}

function belumDibaca() {
  const b = gudang.terbaru();
  return Boolean(b && b.tanggal === hariIni() && setelan.terakhirDibaca !== b.tanggal);
}

function modeSantai() {
  setMode(belumDibaca() ? 'news' : 'idle');
}

function lompat() {
  hentikanGerak();
  setMode('jump');
  setTimeout(() => mode === 'jump' && modeSantai(), 900);
}

function kostumHariIni() {
  if (setelan.kostum !== 'otomatis') return setelan.kostum;
  const khusus = hariKhusus(hariIni(), setelan);
  const aksesori = khusus ? khusus.kostum : 'polos';
  if (!setelan.sasirangan.includes(new Date().getDay())) return aksesori;
  return aksesori === 'polos' ? 'sasirangan' : `${aksesori}-sasirangan`;
}

function pakaiKostum() {
  const k = kostumHariIni();
  if (k === kostumKini) return;
  kostumKini = k;
  pet.webContents.send('kostum', k);
}

function elus() {
  sentuhan = Date.now();
  if (['idle', 'news', 'sleep'].includes(mode)) setMode('elus');
  if (mode !== 'elus') return;
  clearTimeout(usaiElus);
  usaiElus = setTimeout(() => mode === 'elus' && modeSantai(), 1600);
}

function selesaiBaca(tanggal) {
  const b = gudang.terbaru();
  if (!b || b.tanggal !== tanggal || setelan.selesaiTerakhir === tanggal) return;
  setelan.selesaiTerakhir = tanggal;
  setelan.daun += 1;
  simpanSetelan();
  hentikanGerak();
  setMode('makan');
  setTimeout(() => {
    pet.webContents.send('daun', setelan.daun);
    if (mode === 'makan') modeSantai();
  }, 3200);
}

function aturLayarPenuh(penuh) {
  if (penuh === layarPenuh) return;
  layarPenuh = penuh;
  if (penuh) {
    sembunyikanBubble();
    samarkan(panel);
    if (mode === 'walk' || mode === 'jukung') {
      hentikanGerak();
      modeSantai();
    }
  }
  pet.setOpacity(penuh ? 0 : 1);
  pet.setIgnoreMouseEvents(penuh);
  if (!penuh && tertunda) {
    const isi = tertunda;
    tertunda = null;
    lompat();
    bicara(isi);
  }
}

function awasiLayarPenuh() {
  if (process.platform !== 'win32') return;
  try {
    const cek = pendeteksi(bacaJendela());
    setInterval(() => aturLayarPenuh(setelan.ngumpet && cek()), 1000);
  } catch {}
}

function bangun() {
  sentuhan = Date.now();
  if (mode === 'sleep') modeSantai();
}

function posisiDiAtasPet(lebar, tinggi) {
  const { workArea: w } = layarPet();
  const p = pet.getBounds();
  const x = jepit(p.x + p.width / 2 - lebar / 2, w.x + 8, w.x + w.width - lebar - 8);
  const y = jepit(p.y - tinggi + 10, w.y + 8, w.y + w.height - tinggi);
  return { x, y, width: lebar, height: tinggi };
}

function perlihatkan(w) {
  tampak.add(w);
  w.setOpacity(1);
  w.setIgnoreMouseEvents(false);
}

function samarkan(w) {
  if (!tampak.delete(w)) return;
  w.setOpacity(0);
  w.setIgnoreMouseEvents(true);
  if (w.isFocused()) w.blur();
}

function batasPanel() {
  const { workArea: w } = layarPet();
  return posisiDiAtasPet(PANEL.lebar, Math.min(PANEL.tinggi, w.height - ukuranPet().height - 4));
}

function bukaPanel() {
  sembunyikanBubble();
  hentikanGerak();
  if (!pet.isVisible()) pet.showInactive();
  const b = gudang.terbaru();
  if (b) {
    setelan.terakhirDibaca = b.tanggal;
    simpanSetelan();
  }
  panel.setBounds(batasPanel());
  panel.webContents.send('panel:buka');
  perlihatkan(panel);
  panel.focus();
  modeSantai();
}

function tutupPanel() {
  samarkan(panel);
  bangun();
}

function kursorDiPet() {
  const k = screen.getCursorScreenPoint();
  const b = pet.getBounds();
  return pet.isVisible() && k.x >= b.x && k.x < b.x + b.width && k.y >= b.y && k.y < b.y + b.height;
}

function sembunyikanBubble() {
  clearTimeout(tutupBubble);
  clearTimeout(munculBubble);
  samarkan(bubble);
}

function bicara(isi, durasi = 14000) {
  if (!pet.isVisible() || tampak.has(panel)) return;
  if (layarPenuh) {
    tertunda = isi;
    return;
  }
  bubble.webContents.send('bubble', isi);
  bubble.setBounds(posisiDiAtasPet(BUBBLE.lebar, BUBBLE.tinggi));
  clearTimeout(tutupBubble);
  clearTimeout(munculBubble);
  munculBubble = setTimeout(() => perlihatkan(bubble), 60);
  tutupBubble = setTimeout(sembunyikanBubble, durasi);
}

function salam() {
  const j = new Date().getHours();
  if (j >= 4 && j < 11) return 'Pagi';
  if (j >= 11 && j < 15) return 'Siang';
  if (j >= 15 && j < 18) return 'Sore';
  return 'Malam';
}

function sapaan(awal, seru) {
  return `${setelan.nama ? `${awal}, ${setelan.nama}` : awal}${seru ? '!' : ''}`;
}

function ringkasan(b) {
  const berita = b.a.length + b.b.length;
  const bagian = [];
  if (berita) bagian.push(`${berita} berita`);
  if (b.c.length) bagian.push(`${b.c.length} topik`);
  return bagian.join(' dan ') || 'hari ini sepi';
}

function sapa() {
  sapaTerakhir = Date.now();
  bangun();
  const b = gudang.terbaru();
  const khusus = hariKhusus(hariIni(), setelan);
  if (khusus) {
    lompat();
    const siap = belumDibaca() ? ' Brief hari ini juga udah siap.' : '';
    return bicara({ judul: sapaan(khusus.salam, true), isi: khusus.isi + siap });
  }
  const judul = sapaan(salam(), true);
  if (!b) return bicara({ judul, isi: 'Foldernya masih kosong. Klik kanan aku, lalu buka Setelan buat milih folder brief.' });
  if (b.tanggal !== hariIni()) {
    return bicara({ judul, isi: `Brief hari ini belum masuk. Yang terakhir dari ${tanggalPanjang(b.tanggal)}.` });
  }
  lompat();
  if (belumDibaca()) return bicara({ judul, isi: `Brief hari ini udah siap, isinya ${ringkasan(b)}. Klik buat baca.` });
  return bicara({ judul, isi: 'Brief hari ini udah kamu buka. Klik kalau mau baca lagi.' });
}

function cekBriefBaru() {
  const b = gudang.terbaru();
  if (!b || b.tanggal === terakhirTerlihat) return;
  const pertama = !terakhirTerlihat;
  terakhirTerlihat = b.tanggal;
  panel.webContents.send('panel:segarkan');
  if (pertama || b.tanggal !== hariIni() || !belumDibaca()) return;
  sentuhan = Date.now();
  lompat();
  bicara({ judul: 'Brief baru masuk', isi: `Isinya ${ringkasan(b)}. Klik buat baca.` });
}

function jalanJalan() {
  clearTimeout(jadwalJalan);
  jadwalJalan = setTimeout(jalanJalan, (4 + Math.random() * 6) * 60 * 1000);
  if (!setelan.jalan || mode !== 'idle' || tampak.size) return;
  pergi(Math.random() < 0.4 ? 'jukung' : 'walk');
}

function pergi(cara) {
  if (gerak || layarPenuh || !pet.isVisible() || !['idle', 'news', 'sleep', 'elus'].includes(mode)) return;
  const naikJukung = cara === 'jukung';
  const { workArea: w } = layarPet();
  const p = pet.getBounds();
  const maks = w.x + w.width - p.width;
  const jarak = naikJukung ? 260 + Math.random() * 340 : 80 + Math.random() * 200;
  let tujuan = p.x + (Math.random() < 0.5 ? -1 : 1) * jarak;
  if (tujuan < w.x || tujuan > maks) tujuan = p.x - (tujuan - p.x);
  tujuan = jepit(tujuan, w.x, maks);
  const arah = Math.sign(tujuan - p.x);
  if (!arah) return;
  const laju = naikJukung ? 1.7 : 1.2;
  let x = p.x;
  sentuhan = Date.now();
  setMode(cara, arah);
  gerak = setInterval(() => {
    x += arah * laju;
    const sampai = arah > 0 ? x >= tujuan : x <= tujuan;
    taruhPet(sampai ? tujuan : x, lantai(w));
    if (sampai) {
      hentikanGerak();
      setelan.x = tujuan;
      simpanSetelan();
      modeSantai();
    }
  }, 33);
}

function mulaiSeret() {
  hentikanGerak();
  sembunyikanBubble();
  samarkan(panel);
  const c = screen.getCursorScreenPoint();
  const b = pet.getBounds();
  const dx = c.x - b.x;
  const dy = c.y - b.y;
  setMode('held');
  gerak = setInterval(() => {
    const k = screen.getCursorScreenPoint();
    taruhPet(k.x - dx, k.y - dy);
  }, 16);
}

function lepasSeret() {
  if (mode !== 'held') return;
  hentikanGerak();
  const layar = layarPet();
  const w = layar.workArea;
  const u = ukuranPet();
  const x = jepit(pet.getBounds().x, w.x, w.x + w.width - u.width);
  let y = pet.getBounds().y;
  let v = 0;
  const dasar = lantai(w);
  gerak = setInterval(() => {
    v += 1.6;
    y = Math.min(dasar, y + v);
    taruhPet(x, y);
    if (y >= dasar) {
      hentikanGerak();
      setelan.x = x;
      setelan.layar = layar.id;
      simpanSetelan();
      sentuhan = Date.now();
      setMode('land');
      setTimeout(() => mode === 'land' && modeSantai(), 260);
    }
  }, 16);
}

function setAutostart(aktif) {
  setelan.autostart = aktif;
  simpanSetelan();
  if (app.isPackaged && process.platform === 'win32') {
    app.setLoginItemSettings({ openAtLogin: aktif, path: process.execPath });
  }
}

function dataSetelan() {
  const { siap, nama, ulangTahun, folder, sasirangan, autostart } = setelan;
  return { siap, nama, ulangTahun, folder, sasirangan, autostart, kosong: !gudang.terbaru() };
}

function bukaSetelan() {
  if (jendelaSetelan) return jendelaSetelan.focus();
  if (tampak.has(panel)) tutupPanel();
  sembunyikanBubble();
  const { workArea: w } = layarPet();
  const width = 460;
  const height = Math.min(644, w.height - 24);
  jendelaSetelan = jendela({
    x: Math.round(w.x + (w.width - width) / 2),
    y: Math.round(w.y + (w.height - height) / 2),
    width,
    height,
    skipTaskbar: false,
    title: 'Setelan Kahau',
    icon: path.join(__dirname, 'assets', 'icon.ico')
  }, 'setelan.html');
  jendelaSetelan.once('ready-to-show', () => jendelaSetelan.show());
  jendelaSetelan.on('closed', () => {
    jendelaSetelan = null;
    if (!setelan.siap) app.quit();
  });
}

async function pilihFolder() {
  const r = await dialog.showOpenDialog(jendelaSetelan, {
    title: 'Pilih folder brief',
    defaultPath: setelan.folder,
    properties: ['openDirectory', 'createDirectory']
  });
  if (r.canceled || !r.filePaths[0]) return null;
  return { folder: r.filePaths[0], kosong: !bukaFolder(r.filePaths[0]).terbaru() };
}

function pasangContoh(folder) {
  const contoh = JSON.parse(fs.readFileSync(path.join(__dirname, 'contoh', 'brief-contoh.json'), 'utf8'));
  contoh.tanggal = hariIni();
  fs.writeFileSync(path.join(folder, 'brief.json'), JSON.stringify(contoh, null, 2), { flag: 'wx' });
}

function terimaSetelan(d) {
  const folder = typeof d?.folder === 'string' ? d.folder.trim() : '';
  if (!path.isAbsolute(folder)) return 'Pilih folder brief dulu.';
  try {
    fs.mkdirSync(path.join(folder, 'arsip'), { recursive: true });
    fs.accessSync(folder, fs.constants.W_OK);
  } catch {
    return 'Folder ini nggak bisa ditulisi. Pilih folder lain, misalnya di Documents.';
  }
  if (d.contoh === true) {
    try {
      pasangContoh(folder);
    } catch (e) {
      if (e.code !== 'EEXIST') return 'Brief contoh gagal dibuat. Hilangkan centangnya, lalu simpan lagi.';
    }
  }
  const pertama = !setelan.siap;
  Object.assign(setelan, {
    siap: true,
    folder,
    nama: String(d.nama || '').trim().slice(0, 24),
    ulangTahun: /^\d{2}-\d{2}$/.test(d.ulangTahun) ? d.ulangTahun : '',
    sasirangan: Array.isArray(d.sasirangan) ? d.sasirangan.filter((h) => Number.isInteger(h) && h >= 0 && h <= 6) : []
  });
  setAutostart(d.autostart === true);
  gudang = bukaFolder(folder);
  terakhirTerlihat = '';
  jendelaSetelan.close();
  if (pertama) {
    tampilkanPet();
  } else {
    cekBriefBaru();
    pakaiKostum();
    modeSantai();
    setTimeout(sapa, 600);
  }
  return '';
}

function gantiUkuran(n) {
  hentikanGerak();
  const b = pet.getBounds();
  const tengah = b.x + b.width / 2;
  setelan.ukuran = n;
  const { workArea: w } = layarPet();
  const u = ukuranPet();
  taruhPet(jepit(tengah - u.width / 2, w.x, w.x + w.width - u.width), lantai(w));
  setelan.x = pet.getBounds().x;
  simpanSetelan();
  pet.webContents.send('ukuran', n);
  modeSantai();
}

function menu() {
  const kostum = (label, k) => ({ label, type: 'radio', checked: setelan.kostum === k, click: () => { setelan.kostum = k; simpanSetelan(); pakaiKostum(); } });
  const ukuran = (label, n) => ({ label, type: 'radio', checked: setelan.ukuran === n, click: () => gantiUkuran(n) });
  return Menu.buildFromTemplate([
    { label: 'Buka brief', click: bukaPanel },
    { label: setelan.daun ? `Punya ${setelan.daun} daun rambai` : 'Belum punya daun rambai', enabled: false },
    { type: 'separator' },
    { label: 'Ajak main', submenu: [{ label: 'Jalan-jalan', click: () => pergi('walk') }, { label: 'Naik jukung', click: () => pergi('jukung') }] },
    { label: 'Kostum', submenu: [kostum('Otomatis sesuai hari', 'otomatis'), kostum('Tanpa kostum', 'polos'), kostum('Sasirangan', 'sasirangan'), kostum('Topi ulang tahun', 'ultah'), kostum('Mahkota', 'mahkota'), kostum('Syal putih', 'syal-putih'), kostum('Syal merah', 'syal-merah'), kostum('Syal biru', 'syal-biru'), kostum('Topi akhir tahun', 'akhir-tahun'), kostum('Bando tahun baru', 'tahun-baru'), kostum('Hati Valentine', 'valentine'), kostum('Pita Hari Perempuan', 'perempuan'), kostum('Tunas Hari Bumi', 'bumi'), kostum('Ikat kepala merah putih', 'merdeka'), kostum('Labu Halloween', 'halloween'), kostum('Pisang Hari Monyet', 'monyet')] },
    { label: 'Ukuran', submenu: [ukuran('Kecil', 2), ukuran('Sedang', 3), ukuran('Besar', 4)] },
    { label: 'Boleh jalan-jalan', type: 'checkbox', checked: setelan.jalan, click: (i) => { setelan.jalan = i.checked; simpanSetelan(); } },
    { label: 'Ngumpet saat layar penuh', type: 'checkbox', checked: setelan.ngumpet, click: (i) => { setelan.ngumpet = i.checked; simpanSetelan(); } },
    { label: 'Setelan', click: bukaSetelan },
    { type: 'separator' },
    pet.isVisible()
      ? { label: 'Sembunyikan', click: () => { tutupPanel(); sembunyikanBubble(); pet.hide(); } }
      : { label: 'Munculkan', click: () => pet.showInactive() },
    { label: 'Keluar', click: () => app.quit() }
  ]);
}

function jendela(opsi, file) {
  const w = new BrowserWindow({
    frame: false,
    thickFrame: false,
    transparent: true,
    resizable: false,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    skipTaskbar: true,
    ...(process.platform === 'win32' && opsi.skipTaskbar !== false && { type: 'toolbar' }),
    hasShadow: false,
    show: false,
    alwaysOnTop: true,
    backgroundColor: '#00000000',
    ...opsi,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, spellcheck: false }
  });
  w.setAlwaysOnTop(true, 'floating');
  w.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  w.webContents.on('will-navigate', (e) => e.preventDefault());
  w.loadFile(path.join(__dirname, 'ui', file));
  return w;
}

function siap(w) {
  return new Promise((r) => w.webContents.once('did-finish-load', r));
}

async function mulai() {
  session.defaultSession.setSpellCheckerEnabled(false);
  session.defaultSession.setSpellCheckerLanguages([]);
  muatSetelan();
  const { workArea: w } = layarPet();
  const u = ukuranPet();
  const x = jepit(setelan.x ?? w.x + w.width - u.width - 180, w.x, w.x + w.width - u.width);
  pet = jendela({ x, y: lantai(w), ...u }, 'pet.html');
  panel = jendela({ ...batasPanel(), opacity: 0 }, 'panel.html');
  bubble = jendela({ ...posisiDiAtasPet(BUBBLE.lebar, BUBBLE.tinggi), opacity: 0, focusable: false }, 'bubble.html');
  panel.on('blur', () => { if (tampak.has(panel) && !kursorDiPet()) tutupPanel(); });
  panel.on('close', (e) => { if (!app.sedangKeluar) { e.preventDefault(); tutupPanel(); } });

  tray = new Tray(nativeImage.createFromPath(path.join(__dirname, 'assets', 'tray.png')));
  tray.setToolTip('Kahau');
  tray.on('click', () => (setelan.siap ? bukaPanel() : bukaSetelan()));
  tray.on('right-click', () => setelan.siap && tray.popUpContextMenu(menu()));

  await Promise.all([siap(pet), siap(panel), siap(bubble)]);
  if (setelan.siap) tampilkanPet();
  else bukaSetelan();
}

function tampilkanPet() {
  const { workArea: w } = layarPet();
  pet.webContents.send('ukuran', setelan.ukuran);
  pet.webContents.send('daun', setelan.daun);
  pakaiKostum();
  pet.showInactive();
  taruhPet(pet.getBounds().x, lantai(w));
  for (const j of [panel, bubble]) {
    j.setOpacity(0);
    j.setIgnoreMouseEvents(true);
    j.showInactive();
  }
  cekBriefBaru();
  modeSantai();
  setTimeout(sapa, 1200);
  jadwalJalan = setTimeout(jalanJalan, 3 * 60 * 1000);

  setInterval(cekBriefBaru, 15000);
  setInterval(pakaiKostum, 60000);
  awasiLayarPenuh();
  setInterval(() => {
    const diam = Date.now() - sentuhan > TIDUR_SETELAH;
    if (diam && !tampak.has(panel) && (mode === 'idle' || mode === 'news')) setMode('sleep');
  }, 10000);

  const kembali = () => {
    dudukkanPet();
    if (Date.now() - sapaTerakhir > JEDA_SAPA) setTimeout(sapa, 1500);
  };
  powerMonitor.on('resume', kembali);
  powerMonitor.on('unlock-screen', kembali);
  for (const e of ['display-metrics-changed', 'display-added', 'display-removed']) {
    screen.on(e, () => { if (!gerak) dudukkanPet(); });
  }
}

ipcMain.on('pet:klik', () => {
  bangun();
  if (tampak.has(panel)) tutupPanel();
  else bukaPanel();
});
ipcMain.on('pet:hover', bangun);
ipcMain.on('pet:elus', elus);
ipcMain.on('panel:selesai', (_, t) => selesaiBaca(t));
ipcMain.on('pet:seret', mulaiSeret);
ipcMain.on('pet:lepas', lepasSeret);
ipcMain.on('pet:menu', () => { bangun(); menu().popup({ window: pet }); });
ipcMain.on('bubble:klik', bukaPanel);
ipcMain.on('bubble:tutup', sembunyikanBubble);
ipcMain.on('panel:tutup', tutupPanel);
ipcMain.on('tautan', (_, url) => {
  try {
    const u = new URL(String(url));
    if (u.protocol === 'https:' || u.protocol === 'http:') shell.openExternal(u.href);
  } catch {}
});
ipcMain.handle('setelan:baca', dataSetelan);
ipcMain.handle('setelan:folder', pilihFolder);
ipcMain.handle('setelan:simpan', (_, d) => terimaSetelan(d));
ipcMain.on('setelan:tutup', () => jendelaSetelan && jendelaSetelan.close());
ipcMain.handle('brief', (_, tanggal) => {
  const semua = gudang.tanggalTersedia();
  const b = POLA_TANGGAL.test(tanggal || '') ? gudang.ambil(tanggal) : gudang.terbaru();
  const t = b ? b.tanggal : tanggal || '';
  const i = semua.indexOf(t);
  return {
    brief: b,
    tanggal: t,
    label: t ? tanggalPanjang(t) : '',
    sebelum: i > 0 ? semua[i - 1] : '',
    sesudah: i >= 0 && i < semua.length - 1 ? semua[i + 1] : '',
    terlambat: Boolean(b) && i === semua.length - 1 && t !== hariIni()
  };
});

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => pet && (setelan.siap ? bukaPanel() : bukaSetelan()));
  app.on('before-quit', () => { app.sedangKeluar = true; });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(mulai);
}
