# PROMPTS — Virtual AI Office 3D (untuk Cline)

## Cara pakai
1. Taruh `PRD.md`, `ARCHITECTURE.md`, `ERD.md`, `AGENTS.md`, dan `.clineignore` di **root folder project** bernama `office-ui/` (folder terpisah dari `D:\hermes-agent\`).
2. (Opsional) Lakukan **Persiapan Git** di bawah (sekali saja) bila ingin audit Git per tahap. Lalu buka folder itu di VS Code dan buka Cline.
3. Untuk **tiap tahap**: buka task baru di Cline, tempel prompt, jalankan di **Plan mode** dulu, baca rencananya, kalau sudah cocok pindah ke **Act mode**.
4. Setelah tahap selesai, baca bagian **Audit Git** di laporan (file apa saja yang berubah, ada yang di luar daftar atau tidak), lalu lakukan bagian **Cek sendiri**. Kalau lolos dan lu memakai Git, **commit tahap itu sendiri** (`git add -A` lalu `git commit -m "Tahap N"`), baru lanjut ke tahap berikutnya. Kalau tidak memakai Git, bagian Audit Git di laporan akan bertuliskan TIDAK DIJALANKAN dan itu normal. Laporan agent memakai label status: DIJALANKAN-LULUS, DIJALANKAN-GAGAL, TIDAK DIJALANKAN, dan PERLU CEK MANUAL. Hanya item PERLU CEK MANUAL yang harus lu cek sendiri di browser. Jangan percaya klaim "lulus" yang tidak disertai bukti output.
5. Perintah npm: `npm install` hanya dipakai satu kali di Prompt 1 (menghasilkan `package-lock.json`). Setelah itu, kalau `node_modules` perlu dipasang ulang, pakai `npm ci`, dan jalankan aplikasi dengan `npm run dev`.
6. Satu tahap = satu task baru. Jangan lanjutkan tahap berikutnya di task yang sama, supaya konteks tidak kepenuhan.

> Ketik `@` di kotak chat Cline untuk memilih file. Prompt di bawah memakai format `@/NAMA.md`, yang artinya "lampirkan file ini".

## Persiapan Git (opsional, sekali, dilakukan pemilik sebelum Prompt 1)
Git bersifat **opsional**. Kalau dipakai, ia hanya berfungsi sebagai alat **audit**: supaya terlihat file apa saja yang disentuh agent di tiap tahap. Tidak ada paket baru. Agent hanya boleh menjalankan perintah Git yang **membaca** (`rev-parse`, `status`, `diff`, `log`), dan selalu memulai dengan `git rev-parse --is-inside-work-tree`. Yang meng-commit adalah lu, setelah menyetujui laporan tiap tahap.

1. Cek Git ada: `git --version`.
2. Di folder `office-ui/`, buat file `.gitignore` dengan isi:
   ```text
   node_modules/
   dist/
   .vite/
   *.log
   .env
   .env.*
   ```
   Jangan memasukkan `package-lock.json` ke `.gitignore`: file itu **harus** ikut di-commit.
3. Jalankan (CMD dan PowerShell sama):
   ```bat
   git init
   git add .
   git commit -m "Baseline: dokumen proyek"
   ```
4. Cek `git status --short` kosong. Itu kondisi awal yang diminta tiap prompt.

Catatan: `.clineignore` memuat `.git/`, artinya Cline tidak membaca isi folder `.git`. Itu tidak mengganggu: agent menjalankan perintah `git` lewat terminal.

Kalau belum mau memakai Git, prompt tetap jalan: agent hanya memeriksa `git rev-parse --is-inside-work-tree`, lalu karena bukan repo ia tidak menjalankan `git init` maupun perintah Git lain, dan menulis Audit Git sebagai TIDAK DIJALANKAN. Tetapi lu kehilangan pengaman utama terhadap perubahan file di luar tahap.

## Saran pemakaian model

| Tahap | Pekerjaan | Saran model untuk Act |
|-------|-----------|-----------------------|
| 1 | Scaffold & install | Model mana saja (mudah) |
| 2 | Data: middleware, normalisasi, polling | **Claude** (logika yang jadi fondasi) |
| 3 | Scene 3D | **Claude** (React Three Fiber gampang salah) |
| 4 | Animasi & status visual | **Claude** |
| 5 | HUD & panel 2D | Model lain (Grok/Antigravity) boleh |
| 6 | Ketahanan & pengecekan akhir | **Claude** |

Aturan praktis: kalau satu tahap gagal 2 kali dengan model non-Claude, ganti ke Claude daripada mengulang terus.

## Mode uji (supaya file Hermes asli aman)
Aplikasi membaca path dari variabel `OFFICE_STATE_PATH` saat server dinyalakan. Kalau tidak diisi, dipakai file asli.

Jalankan dengan file uji di **PowerShell**:
```powershell
$env:OFFICE_STATE_PATH="test-data\office_state.test.json"; npm run dev
```
Jalankan di **CMD**:
```bat
set OFFICE_STATE_PATH=test-data\office_state.test.json&& npm run dev
```
Jalankan dari dalam folder root `office-ui/`, karena path relatif dihitung dari tempat perintah dijalankan. Di CMD, **jangan beri spasi sebelum `&&`**: spasi itu ikut terbaca sebagai bagian dari path. Variabel ini bertahan selama terminal itu dipakai; untuk kembali ke file asli, buka terminal baru.

**Port tetap 5173.** Server memakai `strictPort`, jadi kalau muncul `Port 5173 is already in use`, berarti ada dev server lain yang masih hidup (mungkin di terminal lama, dan bisa jadi masih membaca file yang berbeda dari yang lu kira). Tutup terminal lama itu lalu jalankan lagi. Jangan mengganti port.

---

## PROMPT 1 — Scaffold
Model Act: bebas.

```text
Baca dulu @/AGENTS.md, @/PRD.md, @/ARCHITECTURE.md, dan @/ERD.md.

Kerjakan HANYA Tahap 1 (Scaffold) dari AGENTS.md bagian 5.

Sebelum mulai:
- Jalankan `node -v` dan laporkan hasilnya. Harus `^20.19.0` atau `>=22.12.0`. Jika tidak, berhenti dan beri tahu saya.
- Periksa Git sesuai paragraf "Audit Git" di akhir prompt ini (kondisional: hanya dijalankan bila folder ini repository Git).

Tugas:
1. Buat project Vite + React (JavaScript, bukan TypeScript) di folder ini. Folder sudah berisi file dokumen (.md) dan `.clineignore`, serta `.gitignore` dan folder `.git` bila saya memakai Git: jangan dihapus atau ditimpa. Jika perintah create-vite menolak karena folder tidak kosong, buat di subfolder sementara lalu pindahkan isinya ke root, kecuali `.git`. JANGAN menimpa `.gitignore` saya bila sudah ada: gabungkan saja (tambahkan entri template yang belum ada, jangan hapus entri lama).
2. Pasang dependensi dengan PERSIS dua perintah di ARCHITECTURE.md bagian 1 (semua `--save-exact`, versi eksak: react dan react-dom 18.3.1, @react-three/fiber 8.18.0, @react-three/drei 9.122.0, three 0.160.1, tailwindcss dan @tailwindcss/vite 4.3.5, vite 8.4.4, @vitejs/plugin-react 6.3.1). Template create-vite membawa React 19, perintah itu menurunkannya. Jangan bertanya soal versi, jangan memakai --force atau --legacy-peer-deps. Peringatan `npm warn deprecated three-mesh-bvh` itu normal, abaikan.
3. Buang bawaan template yang di luar daftar izin (AGENTS.md bagian 3): `npm uninstall oxlint @types/react @types/react-dom` (hanya yang memang ada), hapus script `lint` di package.json, hapus `.oxlintrc.json` atau konfigurasi eslint bila ada. Setelah itu package.json hanya boleh berisi 9 paket di AGENTS.md bagian 3, semuanya tanpa `^` atau `~`.
4. Setup Tailwind v4: pasang plugin @tailwindcss/vite di vite.config.js dan tulis @import "tailwindcss"; di src/index.css (tanpa tailwind.config.js dan tanpa postcss).
5. vite.config.js memuat plugins react() dan tailwindcss(), dan `server: { port: 5173, strictPort: true }` (ARCHITECTURE bagian 3 aturan 11). Jangan menambah server.host atau server.allowedHosts.
6. Buat src/ dengan folder: hooks, lib, scene, ui (sesuai ARCHITECTURE bagian 4). Cukup foldernya saja, isinya dibuat di tahap berikutnya.
7. App.jsx menampilkan tulisan "Virtual AI Office 3D" yang di-style dengan Tailwind, hanya untuk membuktikan Tailwind jalan.
8. Bersihkan file bawaan template yang tidak terpakai (logo, CSS demo, counter, public/*.svg, src/assets, App.css).

Verifikasi:
- `npm ls --depth=0` menampilkan versi persis seperti di atas, dan `npm ls` tanpa pesan invalid, missing, atau ERESOLVE.
- npm run build berhasil tanpa error.
- `npm ci` berhasil (membuktikan package.json dan package-lock.json cocok).
- npm run dev jalan dan halaman terbuka di http://localhost:5173. Baris terminal harus `Network: use --host to expose` (tanpa alamat jaringan).

Jangan membuat fitur lain. Setelah selesai, laporkan sesuai AGENTS.md bagian 7, dan sertakan hasil `npm ls --depth=0`.

Audit Git (opsional, AGENTS.md bagian 10): PERTAMA jalankan `git rev-parse --is-inside-work-tree`. Jika hasilnya bukan repository Git: jangan jalankan `git init` dan jangan jalankan perintah Git lain, tulis Audit Git di laporan sebagai TIDAK DIJALANKAN (bukan repository Git), lalu lanjutkan tahap ini. Jika repository Git: SEBELUM mulai jalankan `git status --short` (harus kosong, kalau tidak berhenti, tampilkan outputnya, dan tanya saya) dan `git log --oneline -1`. SETELAH selesai jalankan `git status --short`, `git diff --stat`, dan `git diff -- . ":(exclude)package-lock.json"`, bandingkan dengan tabel "file yang boleh berubah" untuk Tahap 1, lalu isi bagian Audit Git di laporan. Jangan commit dan jangan membatalkan perubahan sendiri.
```

**Cek sendiri:** `npm run dev`, buka `localhost:5173`, tulisan "Virtual AI Office 3D" muncul dan Console browser (F12) tanpa exception JavaScript. Buka `package.json`: tidak ada tanda `^` atau `~` pada daftar dependencies dan devDependencies, dan tidak ada `oxlint` atau `@types/*`. Pastikan `package-lock.json` ada di folder dan tidak ada di `.gitignore` (kalau lu memakai Git, ia akan ikut ter-commit). Kalau Audit Git dijalankan, file yang berubah di laporannya hanya yang ada di baris "1 Scaffold" tabel AGENTS.md bagian 10.

---

## PROMPT 2 — Data (middleware, normalisasi, polling)
Model Act: Claude.

```text
Baca dulu @/AGENTS.md, @/ARCHITECTURE.md, dan @/ERD.md. Tahap 1 (Scaffold) sudah selesai.

Jika `node_modules` belum ada, pasang dengan `npm ci` (bukan `npm install`) dan jalankan aplikasi dengan `npm run dev`.

Kerjakan HANYA Tahap 2 (Data) dari AGENTS.md bagian 5.

Tugas:
1. vite.config.js: tambahkan plugin middleware GET /api/office-state sesuai ARCHITECTURE bagian 3 (kontrak API dan kerangka kode). Path file dibaca dari process.env.OFFICE_STATE_PATH saat server menyala, dan jika tidak diisi memakai 'D:/hermes-agent/office-workspace/office_state.json'. Path TIDAK BOLEH berasal dari request. Terapkan semua aturan keamanan di ARCHITECTURE bagian 3: hanya GET, tanpa CORS, tanpa membocorkan path atau stack trace, buang BOM. Untuk "hanya path persis": pasang middleware TANPA path mount (`server.middlewares.use(async (req, res, next) => ...)`, BUKAN `use('/api/office-state', ...)`) lalu bandingkan `pathname` (req.url sebelum '?') dengan string '/api/office-state' secara persis. Alasannya ada di subbagian "Mengapa middleware tidak di-mount ke path". Pertahankan `server: { port: 5173, strictPort: true }` dari Tahap 1 dan jangan menambah server.host atau server.allowedHosts.
   Fungsi normalizeState diekspor sebagai named export dari src/lib/normalizeState.js, dan import relatif di src/lib/ memakai ekstensi penuh (./constants.js), supaya bisa diuji lewat Node.
2. src/lib/constants.js: daftar id agen berurutan (sekretaris, riset, skrip, produksi, arsip), daftar status, dan warna untuk tiap status (satu-satunya tempat warna status didefinisikan).
3. src/lib/normalizeState.js: ikuti ERD bagian 3 dan 4 dengan tepat. Ingat: JSON TIDAK punya field id di dalam objek agen, id diambil dari key. Kembalikan array 5 agen, masing-masing dengan properti `hasData` (true hanya jika key agen ada dan nilainya objek valid; false jika key tidak ada, null, atau bukan objek; teks kosong TIDAK otomatis false). `hasData` hanya properti hasil normalisasi di frontend: JANGAN menambahkannya ke file JSON sumber, ke test-data, atau ke respons API. Validasi `updated_at` secara KETAT (ERD bagian 3, "Validasi ketat updated_at"): pola ISO-8601, lalu tanggal kalender benar-benar valid (bulan, hari sesuai bulan dan tahun kabisat, jam, menit, detik, offset). Jangan hanya `new Date()` dan cek NaN, karena `2026-02-31T13:40:00+07:00` digulung ke Maret. Tanpa library tambahan. Timestamp gagal validasi menjadi null.
4. src/hooks/useOfficeState.js: ikuti ARCHITECTURE bagian 6 (setTimeout berantai tiap 2000 ms, timeout 5000 ms, bedakan pembatalan disengaja dari timeout, aman untuk React StrictMode, simpan data valid terakhir, status koneksi live/stale/error, dan errorCode sesuai tabel di bagian itu).
5. Buat test-data/office_state.test.json berisi salinan persis contoh JSON di ERD bagian 2.
6. App.jsx sementara: tampilkan status koneksi, errorCode, dan daftar 5 agen sebagai teks biasa (id, name, status, hasData, current_task, updated_at). Belum ada 3D.

Dilarang menyentuh apa pun di D:\hermes-agent\office-workspace\.

Verifikasi:
- npm run build berhasil.
- Jalankan dengan OFFICE_STATE_PATH menunjuk ke test-data/office_state.test.json. http://localhost:5173/api/office-state menampilkan JSON.
- Cek path persis, POST (harus 405 dengan Allow: GET), dan Host header (harus 403) sesuai ARCHITECTURE bagian 8 langkah 5 sampai 7. Laporkan outputnya per variasi path.
- Lapis API untuk skenario R1, R2, dan R4 di PRD bagian 7.1 (file diganti nama, dirusak, diisi `{}`): laporkan urutan kode HTTP yang dihasilkan lewat curl.exe. Uji normalizeState dengan kedua perintah `node --input-type=module -e` di PRD bagian 7.1 (pengecekan struktur dan `hasData`, serta validasi timestamp ketat; jangan menambah test framework). Setelah selesai, kembalikan file uji ke salinan persis contoh ERD bagian 2.
- Jelaskan di laporan cara saya mengubah status di file uji dan hasil yang harus saya lihat.

Setelah selesai, laporkan sesuai AGENTS.md bagian 7.

Audit Git (opsional, AGENTS.md bagian 10): PERTAMA jalankan `git rev-parse --is-inside-work-tree`. Jika hasilnya bukan repository Git: jangan jalankan `git init` dan jangan jalankan perintah Git lain, tulis Audit Git di laporan sebagai TIDAK DIJALANKAN (bukan repository Git), lalu lanjutkan tahap ini. Jika repository Git: SEBELUM mulai jalankan `git status --short` (harus kosong, kalau tidak berhenti, tampilkan outputnya, dan tanya saya) dan `git log --oneline -1`. SETELAH selesai jalankan `git status --short`, `git diff --stat`, dan `git diff -- . ":(exclude)package-lock.json"`, bandingkan dengan tabel "file yang boleh berubah" untuk Tahap 2, lalu isi bagian Audit Git di laporan. Jangan commit dan jangan membatalkan perubahan sendiri.
```

**Cek sendiri:** nyalakan dengan mode uji, ubah `"status": "idle"` milik `riset` jadi `"working"` di file uji, simpan. Teks di halaman berubah dalam ≤ 3 detik tanpa refresh. Hapus file uji sebentar: halaman tidak crash dan status koneksi berubah. Kembalikan file: pulih sendiri. Lalu coba skenario R1 (≥ 30 detik hilang), R2, R4, dan R5 di PRD bagian 7.1 (tabel Matriks Uji Pemulihan) dan hentikan lalu nyalakan lagi dev server (R3): saat server mati, halaman tidak blank dan statusnya Stale atau Error; saat server hidup, kembali Live. (Vite bisa me-reload halaman sendiri saat server hidup lagi, itu normal.) Di PowerShell, `curl.exe -i -X POST http://localhost:5173/api/office-state` harus menjawab 405, dan `curl.exe -s -o NUL -w "%{http_code}\n" -H "Host: evil.example.com" http://localhost:5173/api/office-state` harus 403. Baris merah 404/422 di Console saat file dihapus atau dirusak itu normal (log otomatis browser). Di laporan Audit Git, `vite.config.js`, `src/lib/*`, `src/hooks/*`, `src/App.jsx`, dan `test-data/*` boleh berubah; `package.json` dan `package-lock.json` tidak.

---

## PROMPT 3 — Scene 3D (statis)
Model Act: Claude.

```text
Baca dulu @/AGENTS.md, @/PRD.md (fitur F1), dan @/ARCHITECTURE.md (bagian 4, 5, 7, dan 9 untuk layout meja & kamera). Tahap 1 dan 2 sudah selesai.

Jika `node_modules` belum ada, pasang dengan `npm ci` (bukan `npm install`) dan jalankan aplikasi dengan `npm run dev`.

Kerjakan HANYA Tahap 3 (Scene) dari AGENTS.md bagian 5.

Tugas:
1. src/scene/OfficeScene.jsx: lantai, dinding belakang sederhana, pencahayaan hangat, OrbitControls dengan batas (tidak bisa masuk ke bawah lantai dan tidak bisa zoom terlalu jauh).
2. src/scene/AgentDesk.jsx: satu meja lengkap (meja, kursi, monitor, lampu indikator kecil di meja) dan label nama agen memakai komponen Html dari drei (bukan Text, supaya tidak butuh internet untuk font).
3. src/scene/Avatar.jsx: karakter low-poly dari geometri primitif (kepala, badan, lengan). Untuk tahap ini posenya statis duduk. Buat kepala sebagai mesh/group tersendiri supaya bisa dianimasikan di Tahap 4. Warna baju memakai warna aksen per agen dari ERD bagian 8 (disimpan di src/lib/constants.js).
4. Posisi 5 meja, posisi awal kamera, dan batas OrbitControls mengikuti ARCHITECTURE bagian 9 dan disimpan di src/lib/constants.js.
5. src/ui/ResetCameraButton.jsx dan hubungkan agar mengembalikan kamera ke posisi awal.
6. App.jsx: Canvas memenuhi layar, tampilkan 5 meja memakai data dari useOfficeState() (nama dari JSON), tombol Reset Camera di pojok.

Aturan: patuhi pemisahan scene dan ui (ARCHITECTURE bagian 5), jangan pakai komponen drei yang mengunduh aset dari internet (mis. Environment dengan preset), hanya geometri primitif, tanpa file .glb, tanpa membuat objek atau material baru di dalam useFrame. Semua lampu indikator untuk sementara berwarna hijau redup.

Verifikasi: npm run build berhasil, npm run dev berjalan, tanpa exception JavaScript di Console.

Setelah selesai, laporkan sesuai AGENTS.md bagian 7.

Audit Git (opsional, AGENTS.md bagian 10): PERTAMA jalankan `git rev-parse --is-inside-work-tree`. Jika hasilnya bukan repository Git: jangan jalankan `git init` dan jangan jalankan perintah Git lain, tulis Audit Git di laporan sebagai TIDAK DIJALANKAN (bukan repository Git), lalu lanjutkan tahap ini. Jika repository Git: SEBELUM mulai jalankan `git status --short` (harus kosong, kalau tidak berhenti, tampilkan outputnya, dan tanya saya) dan `git log --oneline -1`. SETELAH selesai jalankan `git status --short`, `git diff --stat`, dan `git diff -- . ":(exclude)package-lock.json"`, bandingkan dengan tabel "file yang boleh berubah" untuk Tahap 3, lalu isi bagian Audit Git di laporan. Jangan commit dan jangan membatalkan perubahan sendiri.
```

**Cek sendiri:** 5 meja terlihat jelas, bisa geser/putar/zoom, tombol Reset Camera mengembalikan posisi awal, nama agen di atas meja sesuai JSON. Di Audit Git, `vite.config.js`, `src/hooks/*`, `src/lib/normalizeState.js`, `package*.json`, dan semua `*.md` tidak boleh muncul.

---

## PROMPT 4 — Status visual & animasi
Model Act: Claude.

```text
Baca dulu @/AGENTS.md, @/PRD.md (fitur F3), @/ERD.md (bagian 5), dan @/ARCHITECTURE.md (bagian 7). Tahap 1 sampai 3 sudah selesai.

Jika `node_modules` belum ada, pasang dengan `npm ci` (bukan `npm install`) dan jalankan aplikasi dengan `npm run dev`.

Kerjakan HANYA Tahap 4 (Status visual) dari AGENTS.md bagian 5.

Tugas: buat tampilan 3D berubah sesuai status agen sesuai tabel F3 di PRD.
- idle: avatar duduk tenang, lampu meja hijau redup, monitor redup.
- working: avatar animasi mengetik ringan, lampu dan layar monitor biru menyala.
- waiting_acc: avatar TETAP duduk (badan dan pose tidak berubah), kepala menoleh ringan kiri-kanan sebagai visualisasi menunggu persetujuan (putar rotation.y kepala dengan sinus beramplitudo kecil lewat useFrame), lampu meja oranye, dan tanda seru oranye-merah BERKEDIP di atas kepala avatar (buat src/scene/AlertMarker.jsx; marker tidak ikut berputar bersama kepala). Tidak perlu animasi kompleks.

Aturan:
- Warna diambil dari src/lib/constants.js, jangan ditulis ulang.
- Animasi memakai useFrame dengan perubahan posisi/rotasi/skala sederhana. Jangan membuat objek baru di dalam useFrame.
- Status berubah otomatis mengikuti data dari useOfficeState(), tanpa refresh halaman.

Verifikasi dengan file uji (OFFICE_STATE_PATH): ubah status beberapa agen ke working dan waiting_acc, perubahan harus terlihat dalam 3 detik. Untuk waiting_acc keempat unsur harus ada: avatar tetap duduk, kepala menoleh ringan, lampu meja oranye, tanda seru berkedip. Tampilan di browser ini tidak bisa dicek agent: beri status PERLU CEK MANUAL beserta langkahnya. npm run build berhasil, tanpa exception JavaScript di Console.

Setelah selesai, laporkan sesuai AGENTS.md bagian 7.

Audit Git (opsional, AGENTS.md bagian 10): PERTAMA jalankan `git rev-parse --is-inside-work-tree`. Jika hasilnya bukan repository Git: jangan jalankan `git init` dan jangan jalankan perintah Git lain, tulis Audit Git di laporan sebagai TIDAK DIJALANKAN (bukan repository Git), lalu lanjutkan tahap ini. Jika repository Git: SEBELUM mulai jalankan `git status --short` (harus kosong, kalau tidak berhenti, tampilkan outputnya, dan tanya saya) dan `git log --oneline -1`. SETELAH selesai jalankan `git status --short`, `git diff --stat`, dan `git diff -- . ":(exclude)package-lock.json"`, bandingkan dengan tabel "file yang boleh berubah" untuk Tahap 4, lalu isi bagian Audit Git di laporan. Jangan commit dan jangan membatalkan perubahan sendiri.
```

**Cek sendiri:** ubah status 3 agen berbeda di file uji (`idle`, `working`, `waiting_acc`). Ketiganya harus bisa dibedakan sekilas tanpa baca teks. Pada agen `waiting_acc`, pastikan avatar tetap duduk, kepalanya menoleh ringan, lampu mejanya oranye, dan tanda serunya berkedip. Kembalikan file uji ke contoh ERD sebelum commit.

---

## PROMPT 5 — HUD & panel detail
Model Act: Claude atau model lain.

```text
Baca dulu @/AGENTS.md, @/PRD.md (fitur F2 dan F4), dan @/ERD.md (bagian 3, 4, dan 8). Tahap 1 sampai 4 sudah selesai.

Jika `node_modules` belum ada, pasang dengan `npm ci` (bukan `npm install`) dan jalankan aplikasi dengan `npm run dev`.

Kerjakan HANYA Tahap 5 (UI 2D) dari AGENTS.md bagian 5.

Tugas:
1. src/ui/TopHUD.jsx: badge jumlah agen idle, working, waiting_acc (totalnya selalu 5) dan badge koneksi Live / Stale / Error, plus pesan spesifik sesuai errorCode (tabel di ARCHITECTURE bagian 6).
2. src/ui/AgentDetailPanel.jsx: panel di sisi kanan berisi Nama, Role, Status, Tugas Saat Ini, Output Terakhir, Waktu Update. Nilai kosong tampil "—", updated_at kosong atau tidak valid (null dari normalizeState) tampil "Belum ada aktivitas". Jika agen `hasData` false, panel menampilkan "Belum ada data" sebagai pengganti isian field; agen `hasData` true dengan field kosong tetap tampil "—" per field. updated_at ditampilkan sesuai ERD bagian 8 (contoh: 19 Des 2026, 13:40 WIB), tanpa library tambahan. Teks panjang dan waktu di masa depan juga mengikuti ERD bagian 8.
3. Klik avatar ATAU meja membuka panel. Gunakan e.stopPropagation() dan ubah kursor jadi pointer saat hover. Ikuti aturan seleksi di PRD F4: klik agen lain mengganti panel, klik agen terpilih lagi menutup panel, klik area kosong menutup panel, dan drag kamera bukan klik.
4. App.jsx menyimpan selectedAgentId. Panel membaca data TERBARU berdasarkan id (bukan salinan lama), supaya ikut berubah saat polling.
5. Panel bisa ditutup. Meja agen yang dipilih diberi penanda visual.

Style dengan Tailwind. Tidak menambah library.

Verifikasi dengan file uji: ubah current_task saat panel terbuka, teks di panel berubah dalam 3 detik. npm run build berhasil, tanpa exception JavaScript di Console.

Setelah selesai, laporkan sesuai AGENTS.md bagian 7.

Audit Git (opsional, AGENTS.md bagian 10): PERTAMA jalankan `git rev-parse --is-inside-work-tree`. Jika hasilnya bukan repository Git: jangan jalankan `git init` dan jangan jalankan perintah Git lain, tulis Audit Git di laporan sebagai TIDAK DIJALANKAN (bukan repository Git), lalu lanjutkan tahap ini. Jika repository Git: SEBELUM mulai jalankan `git status --short` (harus kosong, kalau tidak berhenti, tampilkan outputnya, dan tanya saya) dan `git log --oneline -1`. SETELAH selesai jalankan `git status --short`, `git diff --stat`, dan `git diff -- . ":(exclude)package-lock.json"`, bandingkan dengan tabel "file yang boleh berubah" untuk Tahap 5, lalu isi bagian Audit Git di laporan. Jangan commit dan jangan membatalkan perubahan sendiri.
```

**Cek sendiri:** angka badge selalu berjumlah 5, klik meja dan avatar sama-sama membuka panel, panel ikut berubah tanpa ditutup. Di Audit Git, `vite.config.js`, `src/hooks/*`, `src/lib/normalizeState.js`, `package*.json`, dan semua `*.md` tidak boleh muncul.

---

## PROMPT 6 — Ketahanan & pengecekan akhir
Model Act: Claude.

```text
Baca dulu @/AGENTS.md, @/PRD.md (fitur F5 dan bagian 7 Kriteria Sukses), dan @/ERD.md. Tahap 1 sampai 5 sudah selesai.

Jika `node_modules` belum ada, pasang dengan `npm ci` (bukan `npm install`) dan jalankan aplikasi dengan `npm run dev`.

Kerjakan HANYA Tahap 6 (Ketahanan & rapi-rapi) dari AGENTS.md bagian 5.

Tugas:
1. Pastikan semua kondisi di tabel F5 PRD tertangani tanpa crash dan PULIH OTOMATIS: file tidak ada, JSON rusak, agen hilang dari JSON, status tidak dikenal, field kosong/null, JSON valid tapi struktur salah, timestamp tidak valid (termasuk tanggal kalender yang tidak ada seperti 2026-02-31, sesuai validasi ketat ERD bagian 3), `hasData` yang benar (false untuk agen hilang, null, atau bukan objek; true untuk objek valid walau field kosong), server berhenti lalu menyala lagi, timeout. Jalankan seluruh Matriks Uji Pemulihan di PRD bagian 7.1 (R1 sampai R8): kerjakan semua yang berlabel A dan laporkan buktinya (perintah dan output), dan beri status PERLU CEK MANUAL beserta langkah singkatnya untuk yang berlabel M. Jangan menambah fitur atau test framework.
2. Tampilkan pesan yang jelas di HUD untuk kondisi file tidak ditemukan dan data basi (stale).
3. Bersihkan console.log sisa debugging, kode mati, dan import yang tidak terpakai. Beri komentar singkat berbahasa Indonesia di logika polling dan normalizeState.
4. Jalankan seluruh checklist di PRD bagian 7 memakai file uji (OFFICE_STATE_PATH), termasuk viewport 1280 x 720. Jangan menyentuh file Hermes asli. Pengecekan yang tidak bisa Anda jalankan sendiri (mis. tampilan di browser) harus ditandai PERLU CEK MANUAL, jangan diklaim lulus.
5. Lakukan peninjauan keamanan sesuai AGENTS.md bagian 9 dan laporkan hasilnya. Sertakan hasil cek path persis, Host header (403), POST (405), dan port tetap (ARCHITECTURE bagian 8 langkah 5 sampai 8), serta bukti bahwa vite.config.js tidak memuat server.host atau server.allowedHosts dan memuat `strictPort: true`.
6. Pastikan `package.json` dan `package-lock.json` tidak berubah sejak Tahap 1 dan `npm ci` masih berhasil.

Laporan akhir: hasil tiap item checklist (lulus/gagal dengan alasan), hasil R1 sampai R8, asumsi yang dipakai, dan usulan perubahan dokumen jika ada. Jangan mengubah dokumen .md sendiri.

Audit Git (opsional, AGENTS.md bagian 10): PERTAMA jalankan `git rev-parse --is-inside-work-tree`. Jika hasilnya bukan repository Git: jangan jalankan `git init` dan jangan jalankan perintah Git lain, tulis Audit Git di laporan sebagai TIDAK DIJALANKAN (bukan repository Git), lalu lanjutkan tahap ini. Jika repository Git: SEBELUM mulai jalankan `git status --short` (harus kosong, kalau tidak berhenti, tampilkan outputnya, dan tanya saya) dan `git log --oneline -1`. SETELAH selesai jalankan `git status --short`, `git diff --stat`, dan `git diff -- . ":(exclude)package-lock.json"`, bandingkan dengan tabel "file yang boleh berubah" untuk Tahap 6, lalu isi bagian Audit Git di laporan. Jangan commit dan jangan membatalkan perubahan sendiri.
```

**Cek sendiri:** jalankan baris bertanda **M** di Matriks Uji Pemulihan (PRD bagian 7.1) dan cocokkan dengan laporan agent: file hilang ≥ 30 detik lalu kembali (R1), JSON rusak (R2), dev server dihentikan lalu dinyalakan lagi (R3), isi `{}` / `[]` / agen `null` (R4), nilai dan timestamp aneh (R5 dan R6), timeout lewat DevTools (R7). Aplikasi tidak boleh blank, dan harus pulih sendiri ke Live. Coba juga menduduki port 5173 lalu `npm run dev`: harus error, bukan pindah ke 5174. Terakhir, jalankan **tanpa** variabel uji sekali, untuk memastikan membaca file Hermes asli dengan benar. Variabel `OFFICE_STATE_PATH` bertahan di terminal yang sama, jadi **buka terminal baru** atau hapus dulu: PowerShell `Remove-Item Env:OFFICE_STATE_PATH`, CMD `set OFFICE_STATE_PATH=`. Pastikan yang tampil di dashboard memang data asli (nama dan tugas agen dari file Hermes), bukan data file uji.
