# Kahau

![Bekantan pakai macam-macam kostum, naik jukung, dan makan daun](gambar/bekantan.png)

![Panel brief yang kebuka di atas bekantan](gambar/panel.png)

## Cara pasang

Cuma buat Windows 10 atau 11 ya. Download `Kahau-win-x64.zip` di halaman Releases, extract, terus buka `Kahau.exe`. Nanti dia nanya nama sama beberapa hal lain, habis itu langsung nongol

Windows mungkin ngasih peringatan pas pertama dibuka, karena aplikasinya belum punya tanda tangan digital. Kalau ragu, kodenya ada di sini semua, silakan dicek dulu

Klik kanan bekantannya kalau mau ganti kostum, ganti ukuran, atau ngajak dia main

## Beritanya dari mana?

Dari kamu. Bekantannya nggak nyari berita sendiri, dia cuma nampilin `brief.json` yang ada di folder pilihanmu. Isinya boleh kamu tulis sendiri, dari skrip, atau minta tolong AI yang bisa browsing dan nyimpen file ke komputer

Kalau mau pakai AI, aku taruh contoh promptnya di [prompt/prompt-contoh.txt](prompt/prompt-contoh.txt). Tinggal ganti yang di dalam kurung siku. Satu pesan aja, AI suka salah kutip dan salah angka, jadi kalau beritanya mau dipakai buat hal penting, buka dulu link aslinya

Bentuk filenya bisa nyontek [contoh/brief-contoh.json](contoh/brief-contoh.json). Yang wajib cuma `tanggal`, sisanya boleh kosong. Kalau mau briefnya bisa dibuka lagi lain hari, simpan juga salinannya di folder `arsip` dengan nama kayak `brief-2027-01-05.json`

Judul tiap bagian bisa kamu ganti lewat `nama_bagian`, jadi nggak harus soal berita. Mau diisi jadwal kuliah atau resep juga bisa

## Mau ngoprek?

Min Node.js 22.12

```
npm install
npm start
```

Buat bikin file `.exe`-nya, jalanin `npm run build` di Windows. Semua gambar bekantannya keluar dari `tools/sprite.py`, jadi kalau mau nambah kostum, mulai dari situ. Butuh Python sama Pillow

## Soal data

Nama, ulang tahun, dan setelan lain cuma disimpan di komputermu, persisnya di `%APPDATA%\Kahau`. Aplikasinya nggak ngirim apa-apa ke mana-mana

Kalau ada ide biar petnya makin gemoy, let me know and would be happy to collaborate! :)

WITH LOVEE,

W