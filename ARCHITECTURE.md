# ARCHITECTURE — Virtual AI Office 3D

> Dokumen ini menjawab **"bagaimana membangunnya"**. Ruang lingkup fitur ada di `PRD.md`, bentuk data di `ERD.md`.

## 1. Tech Stack
| Bagian | Pilihan |
|--------|---------|
| Build tool & dev server | Vite + React (JavaScript/JSX) |
| 3D engine | Three.js + `@react-three/fiber` + `@react-three/drei` |
| Styling UI (HUD & panel) | Tailwind CSS |
| Sumber data | File JSON lokal `D:\hermes-agent\office-workspace\office_state.json` |

**Versi dikunci eksak (jangan diganti tanpa izin pemilik):**

| Paket | Versi eksak | Jenis |
|-------|-------------|-------|
| `react`, `react-dom` | **18.3.1** | dependencies |
| `@react-three/fiber` | **8.18.0** (cocok dengan React 18) | dependencies |
| `@react-three/drei` | **9.122.0** (cocok dengan fiber v8) | dependencies |
| `three` | **0.160.1** (bukti verifikasi di bawah) | dependencies |
| `tailwindcss` + `@tailwindcss/vite` | **4.3.5** (keduanya harus sama) | dependencies |
| `vite` | **8.4.4** | devDependencies |
| `@vitejs/plugin-react` | **6.3.1** | devDependencies |

Perintah pasang (dua perintah, satu kali di Tahap 1). Semua memakai `--save-exact`, sehingga `package.json` berisi angka versi **tanpa** `^` atau `~`:
```bash
npm install --save-exact react@18.3.1 react-dom@18.3.1 @react-three/fiber@8.18.0 @react-three/drei@9.122.0 three@0.160.1 tailwindcss@4.3.5 @tailwindcss/vite@4.3.5
npm install --save-dev --save-exact vite@8.4.4 @vitejs/plugin-react@6.3.1
```

**Reproduksibilitas (wajib):**
- `package.json` mengunci dependensi **langsung** secara eksak. Dependensi **turunan** (milik fiber, drei, vite, dst.) dikunci oleh `package-lock.json`. Keduanya dibutuhkan: tanpa lockfile, versi turunan bisa berbeda antar agent atau antar hari.
- `package-lock.json` **wajib ada**. Jika proyek memakai Git, ia **ikut di-commit** (Git bersifat opsional, `AGENTS.md` bagian 10). Jangan dihapus, jangan di-generate ulang dari nol. (File ini ada di `.clineignore` hanya supaya agent tidak membacanya demi hemat token. Itu tidak mempengaruhi npm maupun Git.)
- `npm install` dipakai **satu kali** di Tahap 1 untuk menghasilkan lockfile. Sesudah itu, jika `node_modules` hilang atau rusak, atau project di-clone ulang, pakai **`npm ci`**. `npm ci` memasang persis isi lockfile dan gagal jika `package.json` dan lockfile tidak cocok, jadi ketidakcocokan ketahuan, bukan diam-diam diselesaikan.
- **Aturan perintah npm (final):**
  - `npm install` hanya untuk instalasi dependensi awal di **Tahap 1**.
  - Setelah `package-lock.json` tersedia, instalasi ulang memakai **`npm ci`**.
  - Aplikasi dijalankan dengan **`npm run dev`**.
  - Jangan menyarankan `npm install` sebagai perintah instalasi rutin di tahap berikutnya.
- Setelah Tahap 1, `package.json` dan `package-lock.json` **tidak boleh berubah** kecuali pemilik mengizinkan (jika proyek memakai Git, dicek lewat Audit Git, `AGENTS.md` bagian 10).
- Template `create-vite` terbaru tidak sesuai kunci di atas: ia membawa React 19, `vite` dengan rentang `^`, serta paket tambahan `oxlint`, `@types/react`, `@types/react-dom` dan script `lint`. Semua yang tidak ada di tabel di atas harus dibuang (lihat `AGENTS.md` bagian 3).

Catatan:
- Tailwind v4 **tidak memakai** `tailwind.config.js` maupun PostCSS. Cukup plugin Vite dan satu baris `@import "tailwindcss";` di `src/index.css`.
- **Node.js:** `vite@8.4.4` dan `@vitejs/plugin-react@6.3.1` membutuhkan Node `^20.19.0` atau `>=22.12.0`. Cek dengan `node -v` sebelum scaffold.
- **Peringatan yang normal:** `npm install` menampilkan `npm warn deprecated three-mesh-bvh@0.7.8` (dependensi turunan drei, saran "pakai v0.8.0"). Abaikan. Jangan memasang atau meng-override paket itu: `three-mesh-bvh@0.8.x` ada di luar daftar izin dan belum diuji bersama fiber v8 dan drei v9.

**Verifikasi kecocokan versi** (dari metadata npm, lalu diuji install dan `vite build` sungguhan):

| Paket | Syarat peer dependency |
|-------|------------------------|
| `@react-three/fiber@8.18.0` | `react >=18 <19`, `three >=0.133` |
| `@react-three/drei@9.122.0` | `react ^18`, `@react-three/fiber ^8`, `three >=0.137` |
| `three-mesh-bvh@0.7.x` (dependensi drei) | `three >= 0.151` |
| `three-stdlib` (dependensi drei) | `three >=0.128` |
| `@tailwindcss/vite@4.3.5` | `vite ^5.2 \|\| ^6 \|\| ^7 \|\| ^8` |
| `@vitejs/plugin-react@6.3.1` | `vite ^8.0.0` (peer lain bersifat opsional dan tidak dipakai di sini) |
| `vite@8.4.4` | Node `^20.19.0 \|\| >=22.12.0` |

- Syarat `three` yang paling ketat adalah `>= 0.151`. Pilihan `three@0.160.1` memenuhi semuanya.
- Hasil uji (diulang 19 Des 2026 dengan **tepat dua perintah pasang di atas**, di folder kosong, Node 22): ter-install **tanpa konflik peer dependency** (`npm ls` bersih), `vite build` dengan `Canvas`, `OrbitControls`, `Html`, dan Tailwind **berhasil**, dan `npm ci` dari lockfile menghasilkan pohon paket serta lockfile yang **identik**. Versi eksak di tabel adalah hasil resolusi `@18`, `@8`, `@9`, `@4` pada tanggal uji itu, jadi bukan tebakan.
- `three@0.187.0` (rilis terbaru saat dicek) juga lolos install dan build, tetapi **tidak dipilih**: perilaku runtime-nya di browser dengan fiber v8 dan drei v9 belum diuji. Naikkan versi hanya dengan izin pemilik setelah scene diuji.
- `three@0.160.1` dipilih karena teruji: install bersih, `vite build` lolos, dan semua nama API `three` yang dipakai drei/fiber ada di versi itu. Ini bukan rekomendasi resmi drei.
- **Batas bukti:** yang terbukti adalah install dan bundling. Tampilan 3D di browser baru terbukti saat Tahap 3.

## 2. Alur Data (Anti-CORS)
Browser tidak boleh membaca file `D:\...` secara langsung. Solusinya: **Vite Server Middleware** di `vite.config.js` yang membaca file lalu menyajikannya sebagai API lokal.

```text
[ Hermes Agent / Python ]
          │ (tulis status)
          ▼
D:\hermes-agent\office-workspace\office_state.json
          │ (fs.promises.readFile)
          ▼
Vite Middleware: GET /api/office-state
          │ (fetch polling tiap 2000 ms)
          ▼
React Hook: useOfficeState()
          │
          ├──► 3D Scene (OfficeScene → AgentDesk → Avatar)
          └──► 2D Overlay (TopHUD & AgentDetailPanel)
```

### Batasan penting
Middleware ini hanya hidup saat **`npm run dev`** (lewat `configureServer`). Jika memakai `npm run preview` atau hasil `build`, endpoint `/api/office-state` **tidak ada**. Untuk proyek ini tidak masalah karena targetnya dev lokal.

## 3. Kontrak API `/api/office-state`

| Kondisi | HTTP | Isi respons |
|---------|------|-------------|
| Sukses | `200` | Isi file JSON apa adanya |
| File tidak ada | `404` | `{ "error": "FILE_NOT_FOUND" }` |
| JSON tidak valid | `422` | `{ "error": "INVALID_JSON" }` |
| Kesalahan lain | `500` | `{ "error": "READ_FAILED" }` |
| Method selain `GET` | `405` | `{ "error": "METHOD_NOT_ALLOWED" }` + header `Allow: GET` (tidak pernah dikirim oleh aplikasi sendiri) |

Aturan keamanan (semua wajib):
1. **Hanya `GET`.** Method lain (termasuk `HEAD` dan `POST`) dijawab `405` dengan header `Allow: GET`.
2. **Hanya path persis `/api/office-state`** (huruf kecil semua, tanpa garis miring di akhir). Middleware dipasang **tanpa path mount** dan membandingkan `pathname` (bagian `req.url` sebelum `?`) dengan string yang sama persis. Semua variasi lain **tidak ditangani** (`next()`): `/api/office-state/`, `/api/office-state/apa-saja`, `/api/office-state.json`, `/api/office-statefoo`, `/API/Office-State`, `//api/office-state`. Query string boleh ada tetapi diabaikan. Penjelasan dan buktinya ada di subbagian "Mengapa middleware tidak di-mount ke path" di bawah kerangka kode.
3. **Path file tidak pernah berasal dari request.** Path ditentukan sekali saat server menyala (variabel `OFFICE_STATE_PATH` atau default). Query string, header, dan isi request diabaikan sepenuhnya, sehingga tidak ada celah directory traversal.
4. **Hanya membaca satu file.** Tidak ada `readdir`, tidak ada tulis/hapus/rename, dan tidak ada file lain yang disajikan lewat middleware ini.
5. **Hanya localhost.** Tiga hal berikut berbeda tujuan, dan **ketiganya dilarang diubah dari bawaan Vite** (bawaan = hanya localhost, dan Host header divalidasi):
   - **Binding antarmuka jaringan** (`--host`, `server.host: true`, atau alamat seperti `0.0.0.0`). Menentukan *kartu jaringan mana* yang menerima koneksi. Bawaan Vite hanya mendengarkan `localhost` (terminal menampilkan `Network: use --host to expose`). Mengubahnya membuat server **bisa dijangkau perangkat lain di jaringan lokal (Wi-Fi/LAN)**, sehingga data agen bisa dibaca dari luar laptop. Ini risiko akses jaringan.
   - **Validasi Host header** (`server.allowedHosts`). Menentukan *nama host apa* di header `Host` yang boleh dilayani. Bawaan Vite hanya menerima `localhost`, `*.localhost`, dan alamat IP, lalu menjawab `403` untuk nama lain. `server.allowedHosts: true` **mematikan** pemeriksaan ini. Itu **tidak** membuka akses jaringan (server tetap mendengarkan `localhost` saja), tetapi menghilangkan perlindungan terhadap serangan **DNS rebinding**.
   - **DNS rebinding.** Situs jahat di internet yang sedang terbuka di browser laptop ini mengarahkan nama domainnya ke `127.0.0.1`, lalu halamannya membaca `http://domain-jahat:5173/api/office-state` dari dalam browser pemilik. Browser menganggap itu satu origin, jadi aturan CORS tidak menolongnya. Pertahanannya adalah validasi Host header di atas: request dengan `Host: domain-jahat` ditolak `403`. Karena itu `allowedHosts: true` dilarang walau server hanya di localhost.
   - Kesimpulan: `--host` dan `server.host: true` = bahaya dari **jaringan**. `server.allowedHosts: true` = bahaya dari **browser pemilik sendiri lewat web jahat**. Larangan tetap berlaku untuk ketiganya, dan tidak boleh diganti dengan `allowedHosts: ['nama-lain']` tanpa izin pemilik.
6. **Tanpa header CORS.** Jangan menambahkan `Access-Control-Allow-Origin`. Aplikasi hanya dipakai dari origin yang sama.
7. **Tidak membocorkan detail.** Isi error hanya kode (mis. `FILE_NOT_FOUND`). Jangan sertakan pesan exception, stack trace, atau path file Windows di respons maupun log.
8. **Header respons:** `Content-Type: application/json; charset=utf-8`, `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`.
9. **Klien terputus:** middleware memakai `fs.promises.readFile` (bukan stream), jadi tidak ada resource yang bocor. Sebelum menulis respons, cek `res.writableEnded` / `res.destroyed`. Jika klien sudah terputus, berhenti tanpa error.
10. **BOM:** buang karakter BOM di awal teks (jika ada) sebelum `JSON.parse`, dan kirim teks yang sudah dibersihkan.
11. **Port tetap 5173 (`strictPort`).** `vite.config.js` wajib berisi `server: { port: 5173, strictPort: true }`. Tanpa `strictPort`, jika port 5173 sudah dipakai proses lain, Vite **diam-diam pindah ke 5174, 5175, dst.** dan hanya mencetak satu baris di terminal. Akibatnya bisa ada dua dev server hidup bersamaan (misalnya satu masih memakai file Hermes asli di tab lama, satu memakai file uji), dan pemilik bisa memantau data yang salah tanpa sadar. Dengan `strictPort: true`, Vite **berhenti dengan error** `Port 5173 is already in use`. Bila itu terjadi: tutup server lama atau cari proses yang memakai port itu, **jangan** mengganti port di config dan jangan mematikan proses yang tidak dikenal. `strictPort` tidak mengubah binding: server tetap hanya di `localhost` (aturan 5). Jangan menambahkan `server.host`.

### Kerangka `vite.config.js`
```js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs/promises'
import path from 'node:path'

// Path default = file asli Hermes. Bisa diganti lewat variabel OFFICE_STATE_PATH
// saat server dinyalakan (untuk pengujian). Tidak pernah diambil dari request browser.
// Path relatif dihitung dari folder tempat `npm run dev` dijalankan (root office-ui/).
const STATE_FILE = path.resolve(
  process.env.OFFICE_STATE_PATH || 'D:/hermes-agent/office-workspace/office_state.json'
)

function officeStatePlugin() {
  return {
    name: 'office-state-api',
    configureServer(server) {
      // Sengaja TANPA path mount: use(fn), bukan use('/api/office-state', fn).
      // Dengan mount, Connect mencocokkan awalan tanpa membedakan huruf besar/kecil dan
      // memotong req.url, sehingga '/api/office-state/' dan '/API/Office-State' ikut lolos.
      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url || '').split('?')[0]
        if (pathname !== '/api/office-state') return next() // persis, peka huruf besar/kecil

        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-store')
        res.setHeader('X-Content-Type-Options', 'nosniff')

        if (req.method !== 'GET') {
          res.statusCode = 405
          res.setHeader('Allow', 'GET')
          return res.end(JSON.stringify({ error: 'METHOD_NOT_ALLOWED' }))
        }

        try {
          const text = await fs.readFile(STATE_FILE, 'utf-8')
          const raw = text.replace(/^\uFEFF/, '') // buang BOM bila ada
          JSON.parse(raw) // lapis 1: cek SINTAKS saja; kalau rusak lompat ke catch
          if (res.writableEnded || res.destroyed) return // klien sudah terputus
          res.statusCode = 200
          res.end(raw)
        } catch (err) {
          if (res.writableEnded || res.destroyed) return // klien sudah terputus
          if (err.code === 'ENOENT') {
            res.statusCode = 404
            res.end(JSON.stringify({ error: 'FILE_NOT_FOUND' }))
          } else if (err instanceof SyntaxError) {
            res.statusCode = 422
            res.end(JSON.stringify({ error: 'INVALID_JSON' }))
          } else {
            res.statusCode = 500
            res.end(JSON.stringify({ error: 'READ_FAILED' }))
          }
        }
      })
    },
  }
}

export default defineConfig({
  plugins: [react(), tailwindcss(), officeStatePlugin()],
  // Port tetap. Jangan menambah server.host atau server.allowedHosts (aturan 5 dan 11).
  server: { port: 5173, strictPort: true },
})
```
> Ini kerangka acuan. Plugin Tailwind v4 dipasang lewat `@tailwindcss/vite` (lihat bagian 1).

### Mengapa middleware tidak di-mount ke path
`server.middlewares` adalah aplikasi Connect. Perilaku `use('/rute', fn)` yang membuat cek `req.url` setelahnya **tidak cukup** untuk mencocokkan path persis:
- Pencocokan rute adalah **awalan pada batas segmen**, **tanpa membedakan huruf besar/kecil**. Awalan itu dipotong dari `req.url` sebelum `fn` dipanggil.
- Akibatnya `req.url` di dalam `fn` hanya berisi *sisa* path, dan Connect menambahkan kembali `/` di depannya bila sisa itu kosong. Hasil ukur pada Vite 8.4.4: `/api/office-state`, `/api/office-state/`, dan `/API/Office-State` **semuanya** menghasilkan `req.url === '/'`; `/api/office-state?x=1` dan `/api/office-state/?x=1` sama-sama `'/?x=1'`. Dari `req.url` saja, path persis **tidak bisa dibedakan** dari versi bergaris miring atau berhuruf besar. (`req.originalUrl` menyimpan URL utuh dan bisa dipakai, tetapi middleware tanpa mount lebih sederhana dan tidak bergantung pada perilaku pemotongan Connect.)
- Hasil uji pada Vite 8.4.4 (19 Des 2026), versi mount + cek `req.url` lama vs versi tanpa mount + bandingkan `pathname`:

| Request | Mount + cek `req.url` (lama) | Tanpa mount + `pathname ===` (dipakai) |
|---------|------------------------------|----------------------------------------|
| `/api/office-state` | dilayani | dilayani |
| `/api/office-state?x=1` | dilayani | dilayani |
| `/api/office-state/` | **dilayani (salah)** | dilepas ke Vite |
| `/api/office-state/?x=1` | **dilayani (salah)** | dilepas ke Vite |
| `/API/Office-State` | **dilayani (salah)** | dilepas ke Vite |
| `/api/Office-State/` | **dilayani (salah)** | dilepas ke Vite |
| `/api/office-state/apa-saja`, `/a/b` | dilepas | dilepas |
| `/api/office-state.json`, `/api/office-statefoo` | dilepas | dilepas |
| `//api/office-state`, `/api/office-state;x` | dilepas | dilepas |

- "Dilepas ke Vite" **bukan 404**. Vite memakai fallback SPA, jadi responsnya `200` dengan `Content-Type: text/html` (halaman `index.html`). Karena itu verifikasi jalur yang ditolak dilakukan lewat **Content-Type dan isi**, bukan lewat kode status. Frontend sudah aman: respons non-JSON dihitung `NETWORK_ERROR` (bagian 3, alur validasi).
- Tidak butuh paket tambahan: cukup `req.url`, `split('?')`, dan perbandingan string. Jangan memakai `new URL(req.url, ...)`, `startsWith`, `includes`, `toLowerCase()`, atau regex longgar untuk pencocokan ini.
- Urutan middleware: plugin ini berjalan di `configureServer` sebelum middleware internal Vite, jadi tidak ada yang menyela sebelum pencocokan.

### Alur validasi: siapa mengecek apa

| Lapis | Pemilik | Mengecek | Hasil jika gagal |
|-------|---------|----------|------------------|
| 1. Baca file | Middleware | File ada dan bisa dibaca | `404 FILE_NOT_FOUND` / `500 READ_FAILED` |
| 2. Sintaks JSON | Middleware (`JSON.parse`) | Teks adalah JSON yang valid | `422 INVALID_JSON` |
| 3. Struktur data | `normalizeState()` di frontend | Bentuk data sesuai `ERD.md` bagian 3 | **Tidak pernah error**: bagian yang salah diganti default |

Aturan:
- Middleware **tidak** memvalidasi struktur dan **tidak** mengubah isi. Ia mengirim teks JSON apa adanya (setelah membuang BOM).
- `useOfficeState()` menerjemahkan status HTTP menjadi `errorCode`, mem-parse body, lalu memanggil `normalizeState()`. Respons yang bukan JSON (misalnya halaman HTML bawaan Vite karena middleware tidak aktif di `npm run preview`) dihitung `NETWORK_ERROR`.
- `normalizeState()` adalah fungsi murni: tidak melempar exception, tidak menyentuh jaringan atau DOM, dan tidak mengubah data masukan. JSON valid dengan struktur salah (`{}`, `[]`, `null`) **bukan error**: hasilnya 5 agen default (`hasData: false`) dan badge tetap Live (`ERD.md` bagian 4).
- `hasData` dihitung hanya di `normalizeState()`. Ia **tidak** ada di JSON Hermes dan **tidak** ditambahkan ke respons `/api/office-state`: middleware tetap mengirim isi file apa adanya.
- Validasi `updated_at` yang ketat juga dilakukan di `normalizeState()`, tanpa dependensi: pola ISO-8601, lalu rentang kalender (bulan, hari sesuai bulan dan tahun kabisat, jam, menit, detik, offset). Cek `new Date()` plus NaN saja tidak cukup karena JavaScript menggulung tanggal seperti `2026-02-31` ke bulan berikutnya. Sumber aturan: `ERD.md` bagian 3, subbagian "Validasi ketat `updated_at`". Middleware tidak ikut memvalidasi.
- Sumber kebenaran aturan struktur ada di `ERD.md`. Jangan menyalin aturan itu ke middleware.

## 4. Struktur Folder
```text
office-ui/
├── PRD.md
├── ARCHITECTURE.md
├── ERD.md
├── AGENTS.md
├── .clineignore
├── .gitignore                # node_modules/, dist/, .vite/, *.log, .env* (package-lock.json TIDAK diabaikan)
├── index.html
├── package.json              # versi eksak (bagian 1)
├── package-lock.json         # wajib ada (di-commit bila memakai Git)
├── vite.config.js            # middleware /api/office-state + server: { port: 5173, strictPort: true }
├── test-data/
│   └── office_state.test.json  # file uji (salinan contoh di ERD.md bagian 2)
└── src/
    ├── main.jsx
    ├── App.jsx               # susun: Canvas 3D + overlay 2D
    ├── index.css             # import Tailwind
    ├── hooks/
    │   └── useOfficeState.js # polling + penanganan error
    ├── lib/
    │   ├── constants.js      # daftar 5 agen, posisi meja, warna status
    │   └── normalizeState.js # rapikan data mentah → data aman dipakai UI
    ├── scene/
    │   ├── OfficeScene.jsx   # lantai, dinding, cahaya, kamera
    │   ├── AgentDesk.jsx     # meja + kursi + monitor + lampu indikator
    │   ├── Avatar.jsx        # karakter low-poly + animasi per status
    │   └── AlertMarker.jsx   # tanda seru berkedip
    └── ui/
        ├── TopHUD.jsx        # badge idle/working/waiting_acc + koneksi
        ├── AgentDetailPanel.jsx
        └── ResetCameraButton.jsx
```

## 5. Tanggung Jawab Tiap Bagian

| Bagian | Tugas | Catatan |
|--------|-------|---------|
| `useOfficeState()` | Polling tiap 2000 ms, simpan data valid terakhir, kembalikan status koneksi dan `errorCode` | Lihat bagian 6 |
| `normalizeState()` | Pastikan selalu ada 5 agen (array), `id` diambil dari key di `agents` (JSON tidak punya field `id`), status tidak dikenal jadi `idle`, string kosong jadi `null`, tiap agen diberi `hasData` (`true` hanya jika key ada dan nilainya objek valid; properti frontend, bukan field JSON), dan `updated_at` divalidasi ketat (pola ISO-8601 + tanggal kalender benar-benar valid) | Aturan lengkap di `ERD.md`. Diekspor sebagai **named export** `normalizeState` dari `src/lib/normalizeState.js`. Import relatif di `src/lib/` ditulis dengan ekstensi penuh (`./constants.js`), supaya fungsi ini bisa diuji langsung lewat Node tanpa library tambahan (lihat `PRD.md` bagian 7.1) |
| `App.jsx` | Memegang state `selectedAgentId` dan referensi kamera | Dipakai bersama oleh 3D dan 2D |
| `OfficeScene` | Cahaya hangat, lantai, dinding, `OrbitControls` dengan batas | Ref kontrol dipakai tombol Reset |
| `AgentDesk` | Menggambar satu meja sesuai data agen, menangani klik | Dipakai 5 kali lewat `map` |
| `Avatar` | Animasi sesuai status memakai `useFrame` (mengetik ringan untuk `working`; kepala menoleh ringan untuk `waiting_acc`) | Hanya ubah posisi/rotasi, bukan model berat. Kepala dibuat sebagai mesh/group tersendiri agar bisa diputar |
| `TopHUD` | Hitung & tampilkan jumlah per status + badge Live/Stale/Error + pesan spesifik sesuai `errorCode` | Hanya baca data |
| `AgentDetailPanel` | Tampilkan detail agen terpilih | Baca dari data terbaru berdasarkan `id`, bukan salinan lama |

### Pemisahan tanggung jawab 3D dan 2D
- **`src/scene/`** (3D) hanya berisi komponen yang digambar di dalam `<Canvas>`. Tidak boleh mengimpor dari `src/ui/`, tidak memakai class Tailwind, dan tidak memanggil `useOfficeState()` sendiri.
- **`src/ui/`** (2D) hanya berisi overlay HTML di luar `<Canvas>`. Tidak boleh mengimpor `three`, `@react-three/fiber`, atau komponen dari `src/scene/`.
- **`App.jsx`** satu-satunya penghubung: memanggil `useOfficeState()` sekali, memegang `selectedAgentId`, lalu meneruskan data lewat **props** ke scene dan ui. Scene dan ui tidak saling memanggil.
- **`src/lib/`** (`constants.js`, `normalizeState.js`) boleh dipakai keduanya, dan tidak boleh mengimpor React, three, atau komponen apa pun.
- **Reset Camera:** tombol (ui) memanggil callback dari `App.jsx`, dan scene yang menjalankan reset lewat ref ke `OrbitControls`.
- **Satu pengecualian:** label nama di atas meja memakai `Html` dari drei (DOM di dalam scene). Label itu hanya menerima teks dan warna lewat props.

## 6. Aturan `useOfficeState()`
1. Pakai pola **`setTimeout` berantai**: request berikutnya dijadwalkan 2000 ms **setelah** request sebelumnya selesai. Jangan `setInterval`, karena request bisa menumpuk saat lambat.
2. Setiap request memakai satu `AbortController`, dengan dua alasan pembatalan yang **harus dibedakan**:
   - **Pembatalan disengaja** (cleanup `useEffect`, termasuk cleanup palsu dari React StrictMode di mode dev): cleanup mengisi flag `cancelled = true`. Jika error-nya `AbortError` **dan** `cancelled` bernilai true → abaikan total: tidak mengubah state, tidak mengisi `errorCode`, tidak menjadwalkan polling lagi.
   - **Timeout** (server tidak menjawab dalam **5000 ms**): `setTimeout(() => controller.abort(), 5000)` dengan flag `timedOut = true`. Ini kegagalan nyata → `errorCode = 'NETWORK_ERROR'`. Timer timeout wajib dibersihkan (`clearTimeout`) setelah request selesai.
   - Error lain (server mati, koneksi ditolak) juga `NETWORK_ERROR`.
   - Alasan timeout: request berikutnya baru dijadwalkan setelah yang sebelumnya selesai. Tanpa timeout, satu request yang menggantung menghentikan polling selamanya.
   - Dengan timeout, siklus terburuk saat server menggantung adalah 5000 ms + 2000 ms. Target "≤ 3 detik" di PRD berlaku untuk kondisi normal.
   - **Aman untuk StrictMode:** mount → cleanup → mount tidak boleh menghasilkan dua rantai polling. Hanya satu rantai aktif, dan cleanup menghapus timer sekaligus membatalkan request.
   - **Flag harus lokal:** `cancelled` dan `timedOut` adalah variabel lokal (`let`) di dalam `useEffect`, satu set per eksekusi effect. Jangan memakai `useRef` atau state, karena mount berikutnya (StrictMode) akan me-reset flag milik rantai lama. Setelah setiap `await`, cek `cancelled` dulu sebelum mengubah state atau menjadwalkan timer. `clearTimeout` dilakukan di `finally`, setelah body respons selesai dibaca.
3. Jika gagal, **jangan hapus data lama**. Simpan data valid terakhir dan ubah status koneksi. Pengecualian: `FILE_NOT_FOUND` (lihat tabel di bawah, sesuai F5 di PRD).
4. Nilai yang dikembalikan hook dan arti `errorCode` dijelaskan di bawah daftar ini.
5. Selalu jalankan data lewat `normalizeState()` sebelum diberikan ke komponen.

### Nilai kembalian `useOfficeState()`
```js
{
  agents,         // array 5 agen yang sudah dinormalisasi (tiap agen punya hasData)
  status,         // 'live' | 'stale' | 'error'
  errorCode,      // null | 'FILE_NOT_FOUND' | 'INVALID_JSON' | 'READ_FAILED' | 'NETWORK_ERROR'
  lastSuccessAt,  // Date | null (kapan terakhir berhasil)
}
```
- `status`: `live` = polling terakhir sukses, `stale` = gagal tapi masih punya data valid lama, `error` = belum pernah sukses atau file tidak ada.
- `errorCode` diambil dari field `error` pada respons API (bagian 3). `NETWORK_ERROR` dipakai bila `fetch` gagal total (misalnya server dev mati), timeout, atau respons bukan JSON. Pembatalan disengaja saat cleanup **bukan** kegagalan dan tidak menghasilkan `errorCode`.
- Saat polling berikutnya sukses, `errorCode` kembali `null`.

| `errorCode` | Sumber | `status` | `agents` | Pesan di HUD |
|-------------|--------|----------|----------|--------------|
| `null` | Sukses | `live` | Data terbaru | (tidak ada pesan) |
| `FILE_NOT_FOUND` | HTTP 404 | `error` | Semua agen default `idle` (sesuai F5) | "File state tidak ditemukan" |
| `INVALID_JSON` | HTTP 422 | `stale` (atau `error` jika belum pernah sukses) | Data valid terakhir | "Data sedang tidak terbaca, memakai data terakhir" |
| `READ_FAILED` | HTTP 500 | `stale` (atau `error`) | Data valid terakhir | "Gagal membaca file state" |
| `NETWORK_ERROR` | `fetch` gagal, timeout 5 detik, atau respons bukan JSON | `stale` (atau `error`) | Data valid terakhir | "Tidak bisa terhubung ke server lokal" |

## 7. Catatan Rendering 3D
- Gunakan geometri primitif (`boxGeometry`, `cylinderGeometry`, `sphereGeometry`) dan `meshStandardMaterial`.
- Animasi per frame lewat `useFrame` dengan nilai sederhana (sinus untuk bobot gerak, berkedip lewat skala/opasitas).
- Status `waiting_acc`: avatar **tetap duduk**; hanya kepala yang menoleh ringan (rotasi `y` kepala mengikuti sinus beramplitudo kecil lewat `useFrame`), lampu meja oranye, dan `AlertMarker` (tanda seru oranye-merah) berkedip di atas kepala. `AlertMarker` tidak ikut berputar bersama kepala. Tanpa animasi kompleks.
- Jangan membuat objek/material baru di dalam `useFrame`. Buat sekali lalu pakai ulang.
- Klik: gunakan `onClick` pada group avatar dan meja, dengan `e.stopPropagation()`. Kursor berubah jadi pointer saat hover.
- Warna status disimpan satu tempat di `lib/constants.js` supaya 3D dan HUD selalu sama.

## 8. Alur Verifikasi Teknis
1. `npm run dev` → buka `http://localhost:5173`.
2. Buka `http://localhost:5173/api/office-state` langsung di browser → harus tampil JSON.
3. Edit `status` di file JSON → amati perubahan ≤ 3 detik.
4. `npm run build` → tidak boleh ada error.
5. Cek keamanan: `curl.exe -i -X POST http://localhost:5173/api/office-state` → harus `405` dengan `Allow: GET`. (Di PowerShell tulis `curl.exe`, karena `curl` saja adalah alias perintah lain.)
6. **Cek path persis** (PowerShell). Path persis harus `200 application/json`, semua variasi **tidak boleh** `application/json` (hasil yang benar: `200 text/html`):
   ```powershell
   curl.exe -s -o NUL -w "%{http_code} %{content_type}\n" http://localhost:5173/api/office-state
   curl.exe -s -o NUL -w "%{http_code} %{content_type}\n" "http://localhost:5173/api/office-state?x=1"
   foreach ($p in '/api/office-state/','/api/office-state/apa-saja','/api/office-state.json','/api/office-statefoo','/API/Office-State') {
     "$p -> " + (curl.exe -s -o NUL -w "%{http_code} %{content_type}" "http://localhost:5173$p")
   }
   ```
   Dua perintah pertama harus `application/json; charset=utf-8`. Semua baris di dalam loop harus `text/html`.
7. **Cek Host header** (perlindungan DNS rebinding). Harus `403`, sedangkan `localhost` biasa tetap `200`:
   ```powershell
   curl.exe -s -o NUL -w "%{http_code}\n" -H "Host: evil.example.com" http://localhost:5173/api/office-state
   ```
   Pastikan juga baris terminal saat `npm run dev` menyala berbunyi `Network: use --host to expose`. Jika muncul alamat jaringan (mis. `http://192.168.x.x:5173/`), berarti ada binding yang salah: hentikan dan perbaiki.
8. **Cek port tetap.** Duduki port 5173 dengan proses lain, lalu jalankan `npm run dev`. Harus gagal dengan `Port 5173 is already in use` dan **tidak** pindah ke 5174:
   ```bash
   node -e "require('http').createServer().listen(5173)"   # terminal A, biarkan hidup
   npm run dev                                              # terminal B, harus error lalu keluar
   ```
   Tutup terminal A setelah selesai. (Menjalankan `npm run dev` dua kali dari project yang sama bukan tes yang valid: Vite 8 punya kunci proses sendiri yang menolak instance kedua lebih dulu.)
9. Catatan Console: saat menguji kondisi gagal, browser sendiri mencatat baris merah untuk respons 404/422/500 pada setiap polling. Itu perilaku bawaan browser, bukan error aplikasi. Yang tidak boleh muncul adalah exception JavaScript dari kode aplikasi.

## 9. Layout Meja & Kamera 3D
Semua angka di bagian ini disimpan **hanya** di `src/lib/constants.js` (`DESK_POSITIONS`, `CAMERA_START`, `CONTROLS_LIMITS`).

**Sistem koordinat:** satuan 1 ≈ 1 meter. Titik (0, 0) di tengah ruangan. `x` positif ke kanan, `z` positif ke arah kamera (z kecil = lebih jauh di belakang), `y` ke atas.

**Ruangan:** lantai 14 × 10 (x dari -7 sampai 7, z dari -5 sampai 5). Dinding belakang di `z = -5`, tinggi 4.

**Posisi meja (pusat meja):**

| Urutan | `id` | Baris | x | z |
|--------|------|-------|---|---|
| 1 | `sekretaris` | Belakang | -3 | -2 |
| 2 | `riset` | Belakang | 0 | -2 |
| 3 | `skrip` | Belakang | 3 | -2 |
| 4 | `produksi` | Depan | -1.5 | 1.5 |
| 5 | `arsip` | Depan | 1.5 | 1.5 |

Aturan:
- Ukuran meja kira-kira 1.6 × 0.8. Baris depan sengaja selang-seling dengan baris belakang supaya tidak saling menutupi dari kamera.
- Arah hadap avatar, kursi, dan monitor diserahkan ke implementasi, **selama** avatar, layar monitor, lampu indikator, dan tanda seru terlihat jelas dari kamera awal.

**Kamera awal** (perspektif bergaya isometrik, azimut 45°):

| Pengaturan | Nilai |
|------------|-------|
| Posisi | `[8, 8, 8]` |
| Target (titik yang dilihat) | `[0, 0.8, -0.3]` |
| `fov` | `45` |

**Batas `OrbitControls`** (agar kamera tidak menembus lantai atau terlalu jauh):

| Pengaturan | Nilai | Tujuan |
|------------|-------|--------|
| `target` | `[0, 0.8, -0.3]` | Sama dengan target kamera awal |
| `minDistance` | `6` | Tidak bisa masuk terlalu dekat ke meja |
| `maxDistance` | `20` | Tidak bisa menjauh sampai ruangan hilang |
| `maxPolarAngle` | `Math.PI / 2 - 0.08` | Kamera tetap di atas lantai (sedikit di atas garis horizontal) |
| `screenSpacePanning` | `false` | Geser hanya di bidang lantai, jadi titik target tidak naik/turun |
| `enableDamping` | `true` | Gerakan lebih halus |

**Reset Camera:** mengembalikan posisi kamera dan `target` ke nilai kamera awal di atas.
