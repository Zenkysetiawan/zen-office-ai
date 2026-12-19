# PRD — Virtual AI Office 3D (Hermes Command Center)

> Versi 1.2 · Dokumen ini menjawab **"apa yang dibangun"**. Untuk **"bagaimana membangunnya"** lihat `ARCHITECTURE.md`, untuk bentuk data lihat `ERD.md`, untuk aturan AI coding agent lihat `AGENTS.md`.

## 1. Tujuan Produk
Membangun dashboard web 3D bergaya kantor isometrik/game untuk memantau aktivitas **5 asisten Hermes Agent** secara *near-real-time* (polling setiap 2 detik) dari file lokal `D:\hermes-agent\office-workspace\office_state.json`.

Masalah yang diselesaikan: pemilik tidak perlu membuka Telegram atau membaca file JSON untuk tahu siapa yang sedang bekerja, siapa yang menganggur, dan siapa yang **menunggu persetujuan (ACC)**.

## 2. Pengguna Target
Satu pengguna: pemilik laptop ("bos kantor AI") yang mengelola Hermes Agent lewat Telegram dan Web lokal. Aplikasi hanya dibuka di laptop yang sama (`localhost`).

## 3. Daftar Agen
Ada tepat 5 agen. Urutan di bawah = urutan penempatan meja: tiga pertama di baris belakang, dua terakhir di baris depan (koordinat di `ARCHITECTURE.md` bagian 9).

| No | `id` (key di JSON) | Peran umum |
|----|--------------------|-----------|
| 1 | `sekretaris` | Sekretaris Pribadi: morning briefing, jadwal, todo, prioritas harian |
| 2 | `riset` | Asisten Riset: riset topik/tren, catatan ke `riset/` |
| 3 | `skrip` | Kreator Skrip & Brief: brief & skrip konten di `konten/`, menunggu ACC |
| 4 | `produksi` | Tim Produksi: eksekusi produksi setelah ACC eksplisit |
| 5 | `arsip` | Admin Arsip D: merapikan file Drive D secara aman + log pemindahan |

> Nama tampilan (`name`) dan `role` **dibaca dari JSON**, bukan ditulis permanen di kode. Kolom "Peran" di atas hanya gambaran dari data saat ini.

## 4. Fitur Utama (MVP — Fase 1)

### F1. Ruang Kantor 3D Interaktif
- Lantai, dinding belakang sederhana, pencahayaan hangat.
- 5 meja kerja, masing-masing lengkap dengan kursi, monitor, lampu indikator meja, dan avatar 3D low-poly.
- Kamera `OrbitControls`: geser, putar, zoom. Putar dan zoom dibatasi (tidak bisa masuk ke bawah lantai atau terlalu jauh).
- Tombol **Reset Camera** untuk kembali ke posisi awal.

**Selesai jika:** kelima meja terlihat jelas dari posisi kamera awal, dan tombol Reset Camera mengembalikan kamera ke posisi awal.

### F2. Monitoring Near-Real-Time (Polling)
- Frontend mengambil data dari `/api/office-state` **setiap 2 detik**.
- Istilah **near-real-time** dipakai karena ini polling, bukan streaming: perubahan di file muncul paling lambat ±3 detik, tidak instan.
- Endpoint disediakan oleh Vite dev middleware yang membaca file `office_state.json`.
- HUD atas menampilkan badge jumlah agen: `idle`, `working`, `waiting_acc`.
- Badge koneksi di HUD: **Live** (data baru masuk), **Stale** (gagal ambil data, tampilan memakai data terakhir yang valid), **Error** (belum pernah berhasil, atau file state tidak ada).

**Selesai jika:** angka di badge selalu berjumlah 5 dan berubah otomatis saat file JSON berubah.

### F3. Indikator Visual & Animasi Status

| Status | Avatar | Lampu meja / monitor | Tanda di atas kepala |
|--------|--------|----------------------|----------------------|
| `idle` | Duduk tenang | Lampu hijau redup, monitor gelap/redup | Tidak ada |
| `working` | Animasi mengetik ringan | Lampu & layar monitor biru menyala | Tidak ada |
| `waiting_acc` | **Tetap duduk**; kepala menoleh ringan (kiri-kanan) sebagai visualisasi menunggu persetujuan | Lampu meja oranye | Tanda seru oranye-merah **berkedip** |

- Perubahan status harus terlihat jelas tanpa perlu membuka panel.
- Animasi cukup ringan (gerakan sederhana dengan transformasi posisi/rotasi). Tidak perlu model animasi kompleks. Untuk `waiting_acc`, yang bergerak hanya kepala (menoleh ringan); badan dan pose duduk tidak berubah.

**Selesai jika:** dalam sekali lihat, pengguna bisa membedakan 3 status tanpa membaca teks.

### F4. Side Panel Detail Agen
- Klik avatar **atau** meja → panel kanan terbuka.
- Isi panel: Nama, Role, Status, Tugas Saat Ini (`current_task`), Output Terakhir (`last_output`), Waktu Update (`updated_at`, ditampilkan dalam WIB dan format yang mudah dibaca; jika kosong tampilkan "Belum ada aktivitas").
- Jika agen yang dipilih `hasData: false`, panel menampilkan "Belum ada data" sebagai pengganti isian field. Agen `hasData: true` dengan field kosong tetap menampilkan "—" per field (definisi `hasData` di `ERD.md` bagian 4).
- Panel ikut diperbarui otomatis saat polling membawa data baru (tanpa menutup panel).
- Panel bisa ditutup (tombol tutup atau klik area kosong).
- Agen yang sedang dipilih diberi penanda visual (misalnya sorotan pada meja).

**Aturan seleksi agen:**
- Klik agen yang belum dipilih → agen itu dipilih dan panel terbuka.
- Klik agen **lain** saat panel terbuka → panel langsung berganti ke agen itu. Hanya ada satu panel, tidak bertumpuk.
- Klik lagi agen yang **sedang dipilih** → pilihan dibatalkan dan panel tertutup.
- Klik **area kosong** di scene (lantai, dinding, latar) → panel tertutup.
- Menggeser atau memutar kamera (drag) **bukan** klik: tidak boleh memilih agen dan tidak boleh menutup panel.
- Klik di dalam panel atau HUD tidak mengubah pilihan.
- Tombol tutup pada panel → panel tertutup dan tidak ada agen yang dipilih.

**Selesai jika:** mengubah `current_task` di JSON saat panel terbuka membuat teks di panel berubah ≤ 3 detik.

### F5. Penanganan Kondisi Bermasalah
Aplikasi tidak boleh blank atau crash dalam kondisi berikut:

| Kondisi | Perilaku yang diharapkan |
|---------|--------------------------|
| File `office_state.json` tidak ada | Kantor tetap tampil dengan semua agen `idle`, HUD menampilkan pesan "File state tidak ditemukan" |
| JSON rusak / sedang setengah tertulis | Tetap pakai data valid terakhir, badge jadi **Stale**, coba lagi di polling berikutnya |
| Salah satu agen tidak ada di JSON | Meja tetap muncul dengan status `idle`, `hasData: false`, dan teks "Belum ada data" |
| Nilai `status` tidak dikenal | Diperlakukan sebagai `idle` |
| Field teks kosong / `null` | Panel menampilkan tanda "—". Agen tetap `hasData: true` bila objeknya valid, jadi **bukan** "Belum ada data" |
| JSON valid tapi strukturnya salah (mis. `{}`, `[]`, `agents` hilang) | Dianggap kosong: 5 agen default `idle`, `hasData: false`, bertuliskan "Belum ada data". Badge tetap **Live** (file terbaca dengan benar), tanpa pesan error |
| Server lokal tidak menjawab / timeout / berhenti sementara | Badge **Stale** (atau **Error** jika belum pernah berhasil), pesan "Tidak bisa terhubung ke server lokal", data terakhir tetap tampil |

**Pemulihan otomatis (berlaku untuk semua kondisi di atas):**
- Polling **tidak pernah berhenti** karena kegagalan: tetap dicoba tiap 2 detik tanpa refresh halaman dan tanpa batas jumlah percobaan.
- Begitu satu permintaan berhasil, badge kembali **Live**, pesan di HUD hilang, dan tampilan mengikuti data terbaru.
- Pesan kegagalan di HUD tampil selama kegagalan berlangsung dan hilang saat sukses. Tidak ada tombol "coba lagi" manual di Fase 1.

## 5. Persyaratan Non-Fungsional
- **Ringan:** hanya geometri primitif Three.js, target mulus (±60 FPS) di laptop biasa.
- **Tidak boros:** tidak ada request menumpuk (request polling berikutnya baru dijadwalkan setelah yang sebelumnya selesai).
- **Bersih:** tanpa exception JavaScript di Console browser dalam penggunaan normal. Baris merah 404/422/500 yang dicatat browser sendiri saat menguji kondisi gagal (F5) bukan error aplikasi.
- **Read-only:** aplikasi hanya membaca `office_state.json`, tidak pernah menulis atau menghapus.
- **Lokal dan port tetap:** server hanya dapat dijangkau dari laptop yang sama dan selalu di `http://localhost:5173`. Jika port 5173 sedang dipakai proses lain, server gagal menyala dengan pesan jelas dan **tidak** pindah ke port lain (`strictPort`, `ARCHITECTURE.md` bagian 3 aturan 11).
- **Viewport minimum:** layar desktop/laptop **1280 × 720**. Pada ukuran ini HUD dan panel tidak saling menimpa, kelima meja terlihat dari kamera awal, dan teks panjang tidak keluar dari panel. Panel detail menimpa (overlay) sisi kanan kanvas dengan lebar maksimal 360 px; kanvas tidak diubah ukurannya. Ukuran di bawah itu tidak diverifikasi di Fase 1.

## 6. Di Luar Ruang Lingkup (Belum Dibangun di Fase 1)
- Login/autentikasi (aplikasi murni `localhost`).
- Database eksternal (SQL/Supabase).
- Tombol aksi tulis, misalnya ACC langsung ke Telegram atau memicu Hermes (rencana Fase 2).
- Aset 3D eksternal `.glb/.gltf` yang berat.
- Deploy ke internet / hosting (hanya `npm run dev` lokal).
- Tampilan mobile (fokus layar laptop/desktop).

## 7. Kriteria Sukses (Checklist Uji)
- [ ] `npm run dev` berjalan dan halaman terbuka di `http://localhost:5173`. Jika port 5173 dipakai proses lain, perintah ini harus **gagal** dengan `Port 5173 is already in use`, bukan pindah ke 5174.
- [ ] Console browser tidak menampilkan error JavaScript (exception) saat dibuka dan saat polling normal berjalan. Catatan: saat menguji kondisi gagal (F5), browser sendiri otomatis mencatat baris merah untuk respons 404/422/500. Itu perilaku bawaan browser, bukan error aplikasi.
- [ ] `npm run build` selesai tanpa error.
- [ ] Kelima agen muncul dengan nama dan role dari JSON.
- [ ] Ubah `status` agen `riset` di JSON menjadi `working` → tampilan berubah otomatis ≤ 3 detik, tanpa refresh halaman.
- [ ] Ubah `status` agen apa pun menjadi `waiting_acc` → dalam ≤ 3 detik avatar tetap duduk dengan kepala menoleh ringan, lampu meja oranye, dan tanda seru oranye-merah berkedip, dan badge HUD ikut berubah.
- [ ] Klik meja/avatar membuka panel dengan data yang benar.
- [ ] Aturan seleksi (F4) berjalan: ganti agen, klik agen terpilih lagi, klik area kosong, dan drag kamera tidak menutup panel.
- [ ] Di viewport 1280 × 720, kelima meja, HUD, dan panel terbaca tanpa saling menimpa.
- [ ] Hapus sementara file JSON → aplikasi tidak crash, menampilkan pesan yang jelas, dan pulih sendiri saat file dikembalikan.
- [ ] Semua skenario di **Matriks Uji Pemulihan** (bagian 7.1, R1 sampai R8) lulus, atau ditandai PERLU CEK MANUAL / TIDAK DIJALANKAN dengan alasan.

### 7.1 Matriks Uji Pemulihan (F5)
Tujuan: membuktikan bahwa pemulihan otomatis benar-benar jalan, bukan hanya "tidak crash". Tidak ada fitur baru: semua skenario memakai file uji `test-data/office_state.test.json` (lewat `OFFICE_STATE_PATH`) dan perilaku yang sudah ditetapkan di F5 dan `ARCHITECTURE.md` bagian 6. **Jangan menguji pada file Hermes asli.** Setelah selesai, kembalikan file uji ke salinan persis contoh `ERD.md` bagian 2.

Kolom "Cek": **A** = bisa dijalankan agent lewat `curl.exe` atau `node` (boleh diberi status DIJALANKAN-LULUS bila ada buktinya). **M** = harus dicek pemilik di browser (agent menulis PERLU CEK MANUAL beserta langkahnya).

| # | Skenario | Cara memicu | Hasil yang diharapkan | Cek |
|---|----------|-------------|-----------------------|-----|
| R1 | File hilang lalu dikembalikan | Ganti nama file uji (mis. tambah `.bak`), **biarkan ≥ 30 detik**, kembalikan namanya | API: `200` → `404 FILE_NOT_FOUND` → `200`. HUD: **Error** + "File state tidak ditemukan"; kelima meja tetap tampil, semua `idle` "Belum ada data". Setelah file kembali: **Live** dalam ≤ 3 detik, pesan hilang, data sesuai file, tanpa refresh. Polling tetap jalan walau gagal puluhan kali | A + M |
| R2 | JSON rusak lalu diperbaiki | Hapus tanda `}` terakhir, simpan, lalu kembalikan. Ulangi dengan file yang **sudah rusak sejak server baru menyala** | API: `422 INVALID_JSON`. HUD: **Stale** + "Data sedang tidak terbaca, memakai data terakhir", data lama tetap tampil (tidak berubah jadi kosong). Rusak sejak awal (belum pernah sukses): **Error**. Diperbaiki: **Live** ≤ 3 detik | A + M |
| R3 | Dev server berhenti lalu menyala lagi | Halaman terbuka → `Ctrl+C` di terminal dev → tunggu ≥ 10 detik → jalankan perintah dev yang sama (port tetap 5173) | Saat mati: **Stale** + "Tidak bisa terhubung ke server lokal", 3D tetap tampil dengan data terakhir, tidak blank, tanpa exception JavaScript (baris merah `ERR_CONNECTION_REFUSED` dari browser itu wajar). Setelah server hidup: kembali **Live** tanpa tindakan manual. Catatan: Vite bisa me-reload halaman sendiri saat server hidup lagi (perilaku bawaan HMR); itu boleh. Yang dinilai adalah tidak blank saat mati dan kembali Live | M |
| R4 | JSON valid tapi strukturnya salah | Ganti isi file berturut-turut: `{}`, `[]`, `null`, `{"agents": 5}`, `{"agents": []}`. Lalu isi valid dengan satu agen diganti: `"riset": null`, `"skrip": "teks"`, `"produksi": []` | API tetap `200`. HUD: **Live**, **tanpa** pesan error. Lima kasus pertama: lima agen `idle` "Belum ada data" (semua `hasData: false`). Tiga kasus berikutnya: hanya agen itu yang jadi default `idle` "Belum ada data" (`hasData: false`), empat lainnya tetap sesuai file (`hasData: true`). Total badge selalu 5 | A + M |
| R5 | Nilai agen individual tidak valid | Pada satu agen: `"status": null`, `"status": "RUNNING"`, `"current_task": null`, `"current_task": 123`, `"last_output": ["x"]`, `"name": "   "` | `status` jadi `idle`. Teks bukan string atau kosong tampil "—". `name` kosong tampil key agen. `hasData` tetap `true` karena objek agennya valid, jadi meja **tidak** menampilkan "Belum ada data". Tidak crash, tidak ada exception di Console | A + M |
| R6 | Timestamp tidak valid | `updated_at` berturut-turut: `"12"`, `"riset 5"`, `"2026-13-01T10:00:00+07:00"`, `"2026-12-19T25:00:00+07:00"`, `"2026-12-19T13:60:00+07:00"`, `"2026-02-31T13:40:00+07:00"`, `"2026-02-29T13:40:00+07:00"`, `"2026-04-31T13:40:00+07:00"`, `null`, `123`, `""`. Lalu valid: `"2026-12-19T13:40:31+07:00"`, `"2026-02-28T13:40:00+07:00"`, `"2024-02-29T10:00:00+07:00"`. Lalu masa depan: `"2099-01-01T00:00:00+07:00"` | Semua yang tidak valid → "Belum ada aktivitas", **tidak pernah** muncul "Invalid Date". Yang valid → "19 Des 2026, 13:40 WIB", "28 Feb 2026, 13:40 WIB", dan "29 Feb 2024, 10:00 WIB". Masa depan (> 60 detik) tampil apa adanya + "(lebih baru dari jam laptop)". Tanggal yang tidak ada di kalender (`2026-02-31`, `2026-02-29`, `2026-04-31`) **wajib** tidak valid, walau `new Date()` menggulungnya ke bulan berikutnya (validasi ketat, `ERD.md` bagian 3) | A + M |
| R7 | Timeout 5 detik lalu pulih | Chrome DevTools → Network → throttling → *Add profile* dengan **Latency 8000 ms** → pilih profil itu. Setelah dicek, kembalikan ke *No throttling* | Dalam ≈ 5–7 detik: **Stale** (atau **Error** bila belum pernah sukses) + "Tidak bisa terhubung ke server lokal". Polling tetap berjalan dan **tidak menumpuk**: di tab Network tidak pernah ada lebih dari satu request `office-state` yang sedang pending. Setelah throttling dilepas: **Live**. Jika versi Chrome tidak menerima latensi > 5000 ms, tandai TIDAK DIJALANKAN beserta alasannya; jangan diklaim lulus | M |
| R8 | Pemulihan beruntun | Jalankan R1 lalu R2 lalu R4 berurutan **tanpa merefresh halaman** | Setiap pemulihan menghasilkan **Live** dengan data yang sesuai isi file terakhir, tanpa sisa pesan error dari kegagalan sebelumnya | M |

**Cara agent memeriksa lapis data tanpa library tambahan** (tidak boleh menambah test framework):
```bash
# fungsi murni normalizeState: harus selalu menghasilkan 5 agen dan tidak pernah melempar exception.
# Periksa juga hasData: semua false untuk 4 kasus pertama; pada kasus kelima hanya riset yang false
node --input-type=module -e "import { normalizeState } from './src/lib/normalizeState.js'; for (const x of [{}, [], null, {agents:5}, {agents:{riset:null}}]) console.log(JSON.stringify(normalizeState(x)))"
```
```bash
# validasi timestamp ketat: dua tanggal pertama valid (tercetak apa adanya), empat sisanya harus null
node --input-type=module -e "import { normalizeState } from './src/lib/normalizeState.js'; for (const t of ['2026-02-28T13:40:00+07:00','2024-02-29T10:00:00+07:00','2026-02-31T13:40:00+07:00','2026-02-29T13:40:00+07:00','2026-04-31T13:40:00+07:00','2026-12-19T13:60:00+07:00']) console.log(t, '->', normalizeState({agents:{riset:{updated_at:t}}})[1].updated_at)"
```
```powershell
# lapis middleware: status HTTP untuk R1 dan R2 (jalankan di sela tiap perubahan file uji)
curl.exe -s -o NUL -w "%{http_code}\n" http://localhost:5173/api/office-state
```

## 8. Rencana Fase 2 (Gambaran, Belum Dikerjakan)
- Tombol ACC/Tolak yang mengirim sinyal ke Hermes.
- Riwayat aktivitas per agen.
- Notifikasi suara saat ada `waiting_acc`.

## 9. Asumsi
- Hermes Agent menulis ke `office_state.json` dengan struktur seperti di `ERD.md`.
- Sebaiknya Hermes menulis file secara atomik (tulis ke file sementara, lalu ganti nama ke file asli) supaya aplikasi tidak pernah membaca file setengah jadi. Aplikasi tetap tahan terhadap kasus ini (lihat F5).
