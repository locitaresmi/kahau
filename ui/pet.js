const kanvas = document.getElementById('pet');
const ctx = kanvas.getContext('2d');
const LEBAR = 44;
const TINGGI = 40;
const GERAK = {
  idle: { baris: 0, urut: [0, 0, 2, 3, 4, 4, 0, 5], tempo: 420 },
  news: { baris: 1, urut: [0, 1, 2, 3, 4, 5], tempo: 380 },
  walk: { baris: 2, urut: [0, 1, 2, 3], tempo: 150 },
  jump: { baris: 3, urut: [0, 1, 2, 3, 4, 5], tempo: 140, sekali: true },
  sleep: { baris: 4, urut: [0, 1, 2, 3], tempo: 750 },
  held: { baris: 5, urut: [0, 1], tempo: 200 },
  elus: { baris: 6, urut: [0, 1, 2, 3], tempo: 260 },
  jukung: { baris: 7, urut: [0, 1, 2, 3], tempo: 260 },
  makan: { baris: 8, urut: [0, 1, 2, 3, 4, 5], tempo: 480, sekali: true },
  land: { baris: 3, urut: [4], tempo: 200 }
};
const Z = ['1111', '0010', '0100', '1111'];

const DUDUK = new Set(['idle', 'news', 'sleep', 'elus', 'makan', 'land']);
const WARNA = { k: '#2b1a1f', l: '#6fa04a', L: '#4d7a35', y: '#c9cf6a', Y: '#a3ab48' };
const DAUN = ['.kkkk.', 'klllLk', '.kkkk.'];
const BUAH = ['.LkkL.', 'kLLLLk', 'kyyyYk', 'kyyYYk', '.kkkk.'];
const TUMPUKAN = [[0, 35], [6, 35], [3, 31], [3, 27]];

const lemari = {};
let kostum = 'polos';
let daun = 0;
let mode = 'idle';
let arah = 1;
let ukuran = 3;
let langkah = 0;
let pengatur = null;

function pasUkuran() {
  const n = Math.max(1, Math.round(ukuran * devicePixelRatio));
  kanvas.width = LEBAR * n;
  kanvas.height = TINGGI * n;
  kanvas.style.width = `${kanvas.width / devicePixelRatio}px`;
  kanvas.style.height = `${kanvas.height / devicePixelRatio}px`;
  kanvas.style.marginLeft = `${-Math.round(kanvas.width / 2) / devicePixelRatio}px`;
  lukis();
}

function hurufZ(x, y, n) {
  ctx.fillStyle = '#2b1a1f';
  for (let j = -1; j <= 4; j++) for (let i = -1; i <= 4; i++) {
    const dekat = Z.some((r, b) => [...r].some((c, a) => c === '1' && Math.abs(a - i) + Math.abs(b - j) <= 1));
    if (dekat) ctx.fillRect((x + i) * n, (y + j) * n, n, n);
  }
  ctx.fillStyle = '#ffffff';
  Z.forEach((r, j) => [...r].forEach((c, i) => c === '1' && ctx.fillRect((x + i) * n, (y + j) * n, n, n)));
}

function piksel(rupa, x, y, n) {
  rupa.forEach((r, j) => [...r].forEach((c, i) => {
    if (c === '.') return;
    ctx.fillStyle = WARNA[c];
    ctx.fillRect((x + i) * n, (y + j) * n, n, n);
  }));
}

function tumpukan(n) {
  const buah = Math.min(TUMPUKAN.length, Math.floor(daun / 5));
  const lembar = daun >= 25 ? 0 : daun % 5;
  for (let i = 0; i < buah; i++) piksel(BUAH, ...TUMPUKAN[i], n);
  const dasar = [37, 32, 32, 28, 24][buah];
  for (let i = 0; i < lembar; i++) piksel(DAUN, [1, 6, 3, 5][i], dasar - [0, 0, 2, 4][i], n);
}

function lukis() {
  const gambar = lemari[kostum];
  if (!gambar || !gambar.complete) return;
  const g = GERAK[mode];
  const n = kanvas.width / LEBAR;
  const i = g.sekali ? Math.min(langkah, g.urut.length - 1) : langkah % g.urut.length;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, kanvas.width, kanvas.height);
  ctx.imageSmoothingEnabled = false;
  if (daun && DUDUK.has(mode)) tumpukan(n);
  if ((mode === 'walk' || mode === 'jukung') && arah < 0) ctx.setTransform(-1, 0, 0, 1, kanvas.width, 0);
  ctx.drawImage(gambar, g.urut[i] * LEBAR, g.baris * TINGGI, LEBAR, TINGGI, 0, 0, LEBAR * n, TINGGI * n);
  if (mode === 'sleep') hurufZ(32, 16 - (langkah % 4) * 2, n);
}

function putar() {
  clearInterval(pengatur);
  langkah = 0;
  lukis();
  pengatur = setInterval(() => { langkah++; lukis(); }, GERAK[mode].tempo);
}

let tekan = null;
const usap = { x: 0, arah: 0, tempuh: 0, balik: [] };

function rasakanUsapan(e) {
  if (e.offsetY > kanvas.clientHeight * 0.72) return;
  const dx = e.screenX - usap.x;
  usap.x = e.screenX;
  if (!dx || Math.abs(dx) > 80) return;
  if (Math.sign(dx) === usap.arah) {
    usap.tempuh += Math.abs(dx);
    return;
  }
  const kini = performance.now();
  if (usap.tempuh >= 8) usap.balik.push(kini);
  usap.balik = usap.balik.filter((t) => kini - t < 1200);
  usap.arah = Math.sign(dx);
  usap.tempuh = Math.abs(dx);
  if (usap.balik.length >= 3) app.kirim('pet:elus');
}

kanvas.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  kanvas.setPointerCapture(e.pointerId);
  tekan = { x: e.screenX, y: e.screenY, seret: false };
});
kanvas.addEventListener('pointermove', (e) => {
  if (!tekan) return rasakanUsapan(e);
  if (tekan.seret) return;
  if (Math.hypot(e.screenX - tekan.x, e.screenY - tekan.y) > 5) {
    tekan.seret = true;
    app.kirim('pet:seret');
  }
});
function selesai(klik) {
  if (!tekan) return;
  const seret = tekan.seret;
  tekan = null;
  if (seret) app.kirim('pet:lepas');
  else if (klik) app.kirim('pet:klik');
}
kanvas.addEventListener('pointerup', () => selesai(true));
kanvas.addEventListener('lostpointercapture', () => selesai(false));
kanvas.addEventListener('pointerenter', () => app.kirim('pet:hover'));
addEventListener('contextmenu', (e) => { e.preventDefault(); app.kirim('pet:menu'); });
addEventListener('resize', pasUkuran);

app.saat('mode', (m) => { mode = GERAK[m.mode] ? m.mode : 'idle'; arah = m.arah; putar(); });
app.saat('ukuran', (n) => { ukuran = n; pasUkuran(); });
app.saat('kostum', (k) => { kostum = lemari[k] ? k : 'polos'; lukis(); });
app.saat('daun', (n) => { daun = n; lukis(); });
const AKSESORI = ['ultah', 'mahkota', 'syal-putih', 'syal-merah', 'syal-biru', 'akhir-tahun', 'tahun-baru', 'valentine', 'perempuan', 'bumi', 'halloween', 'monyet', 'merdeka'];
for (const k of ['polos', 'sasirangan', ...AKSESORI, ...AKSESORI.map((a) => `${a}-sasirangan`)]) {
  lemari[k] = new Image();
  lemari[k].onload = lukis;
  lemari[k].src = `../assets/bekantan-${k}.png`;
}
pasUkuran();
putar();
