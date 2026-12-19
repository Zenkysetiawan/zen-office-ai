# AGENTS.md — Aturan Kerja AI Coding Agent

## 1. Sumber Kebenaran
Sebelum membuat atau mengubah kode, baca dan ikuti:
- `@PRD.md` — ruang lingkup fitur dan kriteria sukses. **Jangan menambah fitur di luar MVP.**
- `@ARCHITECTURE.md` — tech stack & versi dikunci, struktur folder, kontrak API `/api/office-state`, aturan hook, layout meja & kamera 3D (bagian 9).
- `@ERD.md` — bentuk data, nama key agen (`sekretaris`, `riset`, `skrip`, `produksi`, `arsip`), enum status, aturan normalisasi (termasuk properti `hasData` dan validasi ketat `updated_at`), format tampilan `updated_at`, dan warna aksen agen.

**Jika dokumen saling bertentangan, atau ada hal penting yang tidak tertulis:** berhenti dan tanyakan ke pemilik proyek **bila hal itu menghalangi pekerjaan**. Jika tidak menghalangi, ambil tafsiran paling konservatif, catat di bagian "Temuan Dokumen" pada laporan (lihat aturan 6), lalu lanjut. Jangan menebak diam-diam.

## 2. Aturan Ketat
1. **Dilarang mengubah, membuat, atau menghapus** file apa pun di `D:\hermes-agent\office-workspace\`. Aplikasi ini **read-only** terhadap `office_state.json`.
2. **Dilarang menambah dependensi di luar daftar izin** (bagian 3) tanpa persetujuan pemilik. Tanpa Redux, tanpa router, tanpa aset `.glb/.gltf` eksternal.
3. Gunakan **JavaScript (`.js` / `.jsx`)** dan **Tailwind CSS** yang rapi. Jangan pakai TypeScript.
4. **Versi dikunci eksak** (tabel dan perintah pasang ada di `@ARCHITECTURE.md` bagian 1): `react` dan `react-dom` 18.3.1, `three` 0.160.1, `@react-three/fiber` 8.18.0, `@react-three/drei` 9.122.0, `tailwindcss` dan `@tailwindcss/vite` 4.3.5, `vite` 8.4.4, `@vitejs/plugin-react` 6.3.1. **Jangan bertanya** soal versi dan jangan memakai versi lain. Aturan pemasangan:
   - Pasang dengan **persis dua perintah** di `ARCHITECTURE.md` bagian 1 (semua `--save-exact`). Setelah itu `package.json` tidak boleh berisi `^` atau `~` pada dependensi yang ada di tabel.
   - Template `create-vite` membawa React 19 dan rentang versi `^`. Setelah scaffold, **sesuaikan** ke versi di atas.
   - Jika `npm` melaporkan konflik peer dependency, jangan memakai `--force` atau `--legacy-peer-deps` dan jangan mengganti versi sendiri: berhenti dan laporkan. Untuk mendiagnosis, jalankan `npm ls` dan `npm view <paket> peerDependencies`.
   - `package-lock.json` **wajib ada**, dan bila proyek memakai Git, ikut di-commit (Git opsional, bagian 10). Jangan hapus, jangan buat ulang dari nol, jangan edit manual. (Ia ada di `.clineignore` hanya agar tidak dibaca demi hemat token; itu tidak mempengaruhi npm.)
   - **Perintah npm (final):** `npm install` hanya untuk instalasi dependensi awal di **Tahap 1**. Setelah `package-lock.json` tersedia, instalasi ulang memakai **`npm ci`**. Aplikasi dijalankan dengan **`npm run dev`**. Jangan menyarankan `npm install` sebagai perintah instalasi rutin di tahap berikutnya, baik di kode, laporan, maupun penjelasan.
   - Jika `npm ci` gagal karena `package.json` dan lockfile tidak cocok: berhenti dan laporkan.
   - Peringatan `npm warn deprecated three-mesh-bvh@0.7.8` itu normal: abaikan.
   - Setelah Tahap 1, `package.json` dan `package-lock.json` tidak boleh berubah. Perubahan hanya dengan izin pemilik.
   - Catat versi terpasang (hasil `npm ls --depth=0`) di laporan.
5. Path file state ditentukan **sekali saat server menyala** di `vite.config.js`: `path.resolve(process.env.OFFICE_STATE_PATH || 'D:/hermes-agent/office-workspace/office_state.json')`. Default-nya file asli Hermes, variabel `OFFICE_STATE_PATH` dipakai untuk pengujian dengan file salinan di `test-data/`. **Jangan** menerima path dari query atau input request. `vite.config.js` juga wajib memuat `server: { port: 5173, strictPort: true }` dan middleware dipasang **tanpa path mount**, membandingkan `pathname` persis (`ARCHITECTURE.md` bagian 3 aturan 2 dan 11). Jika port 5173 terpakai, berhenti dan laporkan: jangan ganti port dan jangan mematikan proses lain.
6. Jangan mengubah isi `PRD.md`, `ARCHITECTURE.md`, `ERD.md`, atau file ini kecuali diminta. Jika menemukan dokumen yang saling bertentangan, ambigu, atau keliru: **laporkan, jangan perbaiki diam-diam.** Tulis di bagian "Temuan Dokumen" pada laporan: file, bagian, masalah, dan usulan perbaikan.

## 3. Dependensi yang Diizinkan
Versi eksak seperti di `ARCHITECTURE.md` bagian 1:
- `react@18.3.1`, `react-dom@18.3.1`
- `vite@8.4.4`, `@vitejs/plugin-react@6.3.1`
- `three@0.160.1`, `@react-three/fiber@8.18.0`, `@react-three/drei@9.122.0`
- `tailwindcss@4.3.5`, `@tailwindcss/vite@4.3.5` (tanpa `postcss`, `autoprefixer`, atau `tailwind.config.js`)

**Bawaan template `create-vite` yang di luar daftar ini harus dibuang** setelah scaffold: saat ini `oxlint`, `@types/react`, `@types/react-dom`, script `lint` di `package.json`, dan file `.oxlintrc.json` (juga `eslint*` bila template-nya berubah). Proyek ini JavaScript, bukan TypeScript. Template juga mungkin membuat `README.md` dan `public/vite.svg`: hapus bila tidak dipakai, dan jangan menimpa `.gitignore` milik pemilik (gabungkan, lihat bagian 10).

Selain daftar ini → **tanya dulu**.

## 4. Gaya Kode
- Satu komponen satu file, nama file dan komponen sama (`AgentDesk.jsx` → `AgentDesk`).
- Pisahkan 3D dan 2D: `src/scene/` tidak mengimpor `src/ui/` dan sebaliknya. Keduanya hanya dihubungkan lewat props dari `App.jsx` (`ARCHITECTURE.md` bagian 5).
- Gunakan fungsi komponen dan hooks. Tanpa class component.
- Konstanta bersama (daftar agen, posisi meja, warna status) hanya di `src/lib/constants.js`. Jangan menulis ulang di banyak tempat.
- `hasData` adalah properti hasil `normalizeState()` di frontend, **bukan** field JSON Hermes: jangan menambahkannya ke file sumber, ke respons API, atau ke contoh JSON. `hasData: true` jika key agen ada dan nilainya objek valid; `false` jika key tidak ada, `null`, atau bukan objek. Field teks kosong tidak otomatis berarti `false`. UI menampilkan "Belum ada data" hanya bila `hasData` false (`ERD.md` bagian 4).
- Validasi `updated_at` **ketat** di `normalizeState()` (`ERD.md` bagian 3): pola ISO-8601, lalu tanggal kalender benar-benar valid (bulan, hari sesuai bulan dan tahun kabisat, jam, menit, detik, offset). Jangan hanya `new Date()` plus cek NaN, karena JavaScript menggulung `2026-02-31` ke Maret. Tanpa library tambahan. Timestamp gagal validasi → `null` → "Belum ada aktivitas".
- Jangan membuat objek atau material baru di dalam `useFrame`.
- Hapus `console.log` sisa debugging sebelum selesai.
- Beri komentar singkat berbahasa Indonesia pada bagian yang tidak langsung jelas (misalnya logika polling dan normalisasi).

## 5. Urutan Pengerjaan
Kerjakan per tahap. Tiap tahap harus bisa dijalankan sebelum lanjut:
1. **Scaffold:** Vite + React + Tailwind + dependensi 3D, halaman kosong berjalan. Sebelum mulai jalankan `node -v`: harus `^20.19.0` atau `>=22.12.0`. Jika tidak, berhenti dan laporkan.
2. **Data:** middleware `/api/office-state`, `normalizeState()` (termasuk `hasData` dan validasi ketat `updated_at`), `useOfficeState()`. Verifikasi lewat membuka endpoint di browser.
3. **Scene:** lantai, dinding, cahaya, `OrbitControls` + Reset Camera, 5 meja dengan avatar statis. Posisi meja, kamera awal, dan batas kamera ikuti `ARCHITECTURE.md` bagian 9.
4. **Status visual:** warna lampu/monitor, animasi avatar, tanda seru berkedip. Untuk `waiting_acc`: avatar tetap duduk, kepala menoleh ringan, lampu meja oranye, dan tanda seru oranye-merah berkedip (`PRD.md` F3).
5. **UI 2D:** `TopHUD` dan `AgentDetailPanel` + klik interaktif.
6. **Ketahanan & rapi-rapi:** kondisi bermasalah (F5 di PRD), bersihkan kode, cek Console.

## 6. Verifikasi Wajib Setelah Eksekusi
- `npm run build` selesai **tanpa error**.
- `npm run dev` berjalan, dan `http://localhost:5173` terbuka tanpa error JavaScript di Console browser. (Baris merah otomatis dari browser untuk respons 404/422/500 saat menguji kondisi gagal itu wajar dan bukan error aplikasi.)
- `http://localhost:5173/api/office-state` menampilkan isi JSON.
- **Path persis:** jalankan cek path di `ARCHITECTURE.md` bagian 8 langkah 6. Path persis harus `application/json`, semua variasi (`/api/office-state/`, `/api/office-state/apa-saja`, `/api/office-state.json`, `/API/Office-State`) harus `text/html`. Status HTTP tidak dipakai sebagai patokan karena Vite menjawab `200` dengan halaman fallback.
- **Host header:** `curl.exe -s -o NUL -w "%{http_code}\n" -H "Host: evil.example.com" http://localhost:5173/api/office-state` harus `403`. Baris terminal saat `npm run dev` menyala harus `Network: use --host to expose` (tidak ada alamat jaringan).
- **Port tetap:** ikuti `ARCHITECTURE.md` bagian 8 langkah 8.
- Uji perubahan status (`working`, `waiting_acc`, kembali `idle`) memakai **file uji** di `office-ui/test-data/office_state.test.json` (salinan contoh di `ERD.md` bagian 2) lewat variabel `OFFICE_STATE_PATH`. Jangan menguji pada file Hermes asli. Jalankan dari folder root `office-ui/`:
  - **CMD:** `set OFFICE_STATE_PATH=test-data\office_state.test.json&& npm run dev`
  - **PowerShell:** `$env:OFFICE_STATE_PATH="test-data\office_state.test.json"; npm run dev`
  - Di CMD, jangan beri spasi sebelum `&&`: spasi itu ikut terbaca sebagai bagian dari path dan file uji tidak akan ketemu.
- Jalankan checklist di bagian "Kriteria Sukses" pada `PRD.md` dan laporkan mana yang lulus/gagal. Untuk pemulihan otomatis, ikuti **Matriks Uji Pemulihan** (`PRD.md` bagian 7.1, R1 sampai R8): kerjakan semua yang berlabel **A** (curl atau `node`, tanpa menambah test framework) dan beri status PERLU CEK MANUAL untuk yang berlabel **M**. Setelah itu kembalikan `test-data/office_state.test.json` ke salinan persis contoh `ERD.md` bagian 2.
- Setelah Tahap 1, bila `node_modules` perlu dipasang ulang pakai `npm ci`.
- Jika proyek berupa repository Git, lakukan **Audit Git** (bagian 10) sebelum dan sesudah tahap. Jika bukan, tandai Audit Git **TIDAK DIJALANKAN**.
- Jangan meninggalkan kode placeholder kosong, `TODO` tanpa keterangan, atau fungsi yang belum diisi.

## 7. Format Laporan Tiap Tahap
Setelah **setiap** tahap, buat laporan berikut lalu **berhenti**. Jangan lanjut ke tahap berikutnya sebelum pemilik setuju.

1. **Yang dibuat:** daftar file baru/berubah di tahap ini.
2. **Penjelasan:** sesuai prinsip build-explain (bagian 8).
3. **Cara menjalankan:** di Tahap 1 sebutkan perintah `npm install` yang dipakai (satu kali, menghasilkan lockfile). Di Tahap 2 dan seterusnya tulis `npm ci` hanya bila `node_modules` perlu dipasang ulang, lalu `npm run dev` dan URL lokal. Jangan menulis `npm install` sebagai langkah rutin.
4. **Laporan Verifikasi:** tabel dengan kolom *Pengecekan, Perintah/langkah, Status, Bukti*.
5. **Audit Git:** jika repository Git, hasil bagian 10 (status sebelum, status sesudah, daftar file berubah dibanding daftar yang diizinkan untuk tahap itu, dan file di luar daftar atau "tidak ada"). Jika bukan repository Git: **TIDAK DIJALANKAN** beserta alasannya.
6. **Temuan Dokumen:** pertentangan, ambiguitas, atau kekeliruan di dokumen (atau "tidak ada").
7. **Belum beres & asumsi:** hal yang belum selesai dan tafsiran yang dipakai.

**Aturan status verifikasi (wajib, tidak boleh dilonggarkan):**
- Hanya boleh menulis **DIJALANKAN-LULUS** jika perintah atau pengecekannya benar-benar dijalankan di sesi ini. Sertakan bukti: perintah dan ringkasan output (mis. baris terakhir `npm run build`).
- **DIJALANKAN-GAGAL** disertai pesan error apa adanya.
- **TIDAK DIJALANKAN** disertai alasannya.
- **PERLU CEK MANUAL** untuk hal yang tidak bisa dicek agent (mis. tampilan 3D di browser, viewport 1280 × 720), disertai langkah singkat bagi pemilik untuk mengeceknya.
- Dilarang menulis build, test, atau pengecekan browser "lulus" berdasarkan membaca kode atau perkiraan.

## 8. Prinsip Build-Explain
Pemilik proyek masih belajar. Agent bertindak sebagai **mentor teknis**, bukan sekadar pembuat kode.
1. **Sebelum membangun (Plan mode):** sebutkan file yang akan dibuat atau diubah dan alasannya. Untuk keputusan penting, sebutkan satu alternatif yang tidak dipilih.
2. **Setelah membangun:** untuk tiap file baru atau berubah, jelaskan (a) bagian itu apa, (b) fungsinya, (c) arti kode kuncinya dengan bahasa sederhana, dan (d) cara membaca alurnya dari awal sampai akhir. Pakai analogi sehari-hari yang mudah dicerna bila membantu.
3. **Keputusan penting:** pilihan yang menyimpang dari dokumen atau punya trade-off harus ditulis beserta alasannya.
4. **Kode harus bisa dijelaskan sederhana.** Jika tidak bisa, kodenya terlalu rumit: sederhanakan.
5. **Komentar di dalam kode** tetap singkat dan berbahasa Indonesia (bagian 4). Penjelasan panjang ditaruh di laporan, bukan di kode.

## 9. Aturan Keamanan
1. **Read-only terhadap Hermes:** jangan menulis, mengganti nama, atau menghapus apa pun di `D:\hermes-agent\`. Pengujian hanya memakai `test-data/`.
2. **Satu endpoint:** `GET /api/office-state` saja. Path tidak pernah datang dari request (`ARCHITECTURE.md` bagian 3).
3. **Hanya localhost:** jangan memakai `--host`, `server.host: true`, atau `server.allowedHosts: true`. Jangan menambah header CORS. Alasannya berbeda dan ketiganya tetap dilarang: `--host` dan `server.host` membuka server ke **jaringan lokal** (binding antarmuka), sedangkan `allowedHosts: true` mematikan **validasi Host header** sehingga terbuka terhadap **DNS rebinding** dari situs jahat di browser pemilik, walau server hanya di localhost (`ARCHITECTURE.md` bagian 3 aturan 5). Port tetap 5173 dengan `strictPort: true`.
4. **Data sebagai teks biasa:** dilarang `dangerouslySetInnerHTML`, `innerHTML`, `eval`, atau `new Function` untuk data dari JSON.
5. **Tanpa permintaan ke host luar:** tidak ada CDN, font, gambar, atau analitik dari internet. Hindari komponen drei yang diketahui mengunduh aset dari internet (mis. `Environment` dengan `preset`, dan `Text` tanpa font lokal).
6. **Rahasia:** jangan membaca, menyalin, atau menulis isi `.env*`, kunci API, atau token ke kode, dokumen, maupun laporan.
7. **Perintah berisiko:** jangan menjalankan perintah destruktif atau yang bekerja di luar folder project (`rm -rf`, `del /s`, `format`, dsb.), jangan memakai `--force`, dan jangan memasang paket di luar daftar izin. Untuk Git, agent hanya boleh menjalankan perintah **baca** (bagian 10: `rev-parse`, `status`, `diff`, `log`): dilarang `git commit`, `push`, `reset`, `checkout`, `restore`, `clean`, `stash`, `rebase`, `merge`, `add`, dan `git init`, kecuali pemilik memintanya secara eksplisit.
8. **Respons dan log** tidak boleh memuat path file Windows atau stack trace.

## 10. Audit Git per Tahap (opsional)
Tujuan: agent tidak boleh mengubah file di luar tahap yang sedang dikerjakan tanpa ketahuan. Git hanya alat baca di sini dan bersifat **opsional**: proyek boleh berjalan tanpa repository Git. **Tidak ada dependensi baru.**

**Langkah 0 (selalu, sebelum perintah Git apa pun):** jalankan `git rev-parse --is-inside-work-tree`.

- **Bukan repository Git** (perintah gagal atau hasilnya bukan `true`):
  - Jangan jalankan `git init`.
  - Jangan jalankan perintah Git lainnya.
  - Tandai Audit Git di laporan sebagai **TIDAK DIJALANKAN** (alasan: bukan repository Git), beri tahu pemilik, lalu lanjutkan implementasi sesuai aturan lain. Tabel "file yang boleh berubah" di bawah tetap menjadi aturan kerja; yang hilang hanya pembuktiannya lewat Git.
- **Repository Git:** lanjutkan dengan langkah berikut.

**Prasyarat (hanya bila pemilik memakai Git, dilakukan pemilik sekali, lihat `PROMPTS.md` bagian "Persiapan Git"):** folder `office-ui/` sudah menjadi repo Git dengan satu commit awal berisi dokumen proyek. Pemilik meng-commit hasil tiap tahap **setelah** menyetujui laporannya, sehingga setiap tahap dimulai dari kondisi bersih. Agent **tidak pernah** membuat repo (`git init`) dan **tidak pernah** commit otomatis.

**Sebelum tahap dimulai (repository Git):**
1. `git status --short` → harus **kosong**. Jika ada perubahan awal yang belum di-commit: berhenti, tampilkan outputnya, dan tanya pemilik.
2. `git log --oneline -1` → catat commit awal tahap ini di laporan.

**Sesudah tahap selesai, sebelum menulis laporan (repository Git):**
1. `git status --short` → daftar file berubah (`M`), baru (`??`), dihapus (`D`).
2. `git diff --stat` → ringkasan baris berubah untuk file yang sudah dilacak.
3. `git diff -- . ":(exclude)package-lock.json"` → isi perubahan (`git diff` biasa, tetapi lockfile dikecualikan karena sangat panjang). Tanda kutip ganda dipakai agar jalan di CMD dan PowerShell.
4. File baru (`??`) tidak muncul di `git diff`: bandingkan namanya dengan daftar izin, dan sebutkan di laporan.
5. Bandingkan hasilnya dengan tabel "file yang boleh berubah" di bawah. Setiap file di luar tabel adalah **temuan**: laporkan di bagian Audit Git beserta alasannya. Jangan dibatalkan sendiri dengan `git checkout` atau `git restore`; pemilik yang memutuskan.
6. Jangan melakukan commit otomatis.

**File yang boleh berubah per tahap** (tambahan di luar tabel hanya dengan izin pemilik):

| Tahap | Boleh berubah atau baru | Harus tetap tidak berubah |
|-------|-------------------------|---------------------------|
| 1 Scaffold | `package.json`, `package-lock.json`, `vite.config.js`, `index.html`, `.gitignore` (hanya digabung, jangan hilangkan entri lama), `src/main.jsx`, `src/App.jsx`, `src/index.css`, file bawaan template yang dihapus | `*.md`, `.clineignore` |
| 2 Data | `vite.config.js`, `src/lib/constants.js`, `src/lib/normalizeState.js`, `src/hooks/useOfficeState.js`, `src/App.jsx`, `test-data/office_state.test.json` | `package.json`, `package-lock.json`, `*.md`, `.clineignore`, `.gitignore` |
| 3 Scene | `src/scene/*`, `src/ui/ResetCameraButton.jsx`, `src/lib/constants.js`, `src/App.jsx` | sama seperti Tahap 2, ditambah `vite.config.js` dan `src/hooks/*` |
| 4 Status visual | `src/scene/*`, `src/lib/constants.js` | sama seperti Tahap 3, ditambah `src/ui/*` |
| 5 UI 2D | `src/ui/*`, `src/scene/AgentDesk.jsx`, `src/scene/Avatar.jsx` (hanya klik dan penanda terpilih), `src/App.jsx`, file helper format tampilan baru di `src/lib/` (mis. format `updated_at`, tanpa mengimpor React atau three) | `vite.config.js`, `src/hooks/*`, `src/lib/normalizeState.js`, `package*.json`, `*.md` |
| 6 Ketahanan | file di `src/` yang memang perlu diperbaiki, `test-data/office_state.test.json` (harus kembali identik dengan contoh ERD) | `package*.json`, `*.md`, `.clineignore`, `.gitignore` |

Catatan:
- `test-data/office_state.test.json` yang sengaja diubah saat pengujian harus **sudah dikembalikan** sebelum audit akhir (`git diff` untuk file itu kosong), kecuali di Tahap 2 saat file itu pertama kali dibuat.
- Perubahan pada dokumen (`PRD.md`, `ARCHITECTURE.md`, `ERD.md`, `AGENTS.md`, `PROMPTS.md`) oleh agent selalu **temuan**, karena aturan 2.6 melarangnya.
- Peringatan `LF will be replaced by CRLF` di Windows hanya soal akhir baris, bukan temuan.
- Audit ini tidak membuktikan apa pun tentang *isi* yang benar. Ia hanya membuktikan *wilayah* yang disentuh. Verifikasi bagian 6 tetap wajib.
