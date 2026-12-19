# ERD & Data Schema — Virtual AI Office 3D

Proyek ini **tidak memakai SQL database**. Sumber data tunggal adalah file JSON lokal:

`D:\hermes-agent\office-workspace\office_state.json`

File ini **ditulis oleh Hermes Agent** dan **hanya dibaca** oleh aplikasi ini.

## 1. Diagram Entitas (Mermaid)
```mermaid
erDiagram
    OFFICE_STATE ||--|{ AGENT_STATE : "memiliki 5"
    OFFICE_STATE {
        object agents "map: key agen ke AGENT_STATE"
    }
    AGENT_STATE {
        string agent_key PK "key di agents, bukan field di dalam objek"
        string name "Nama tampilan asisten"
        string role "Peran singkat"
        string status "idle, working, atau waiting_acc"
        string current_task "Tugas yang sedang dikerjakan"
        string last_output "Path file hasil terakhir"
        string updated_at "ISO-8601 WIB +07:00, boleh kosong"
    }
```

## 2. Isi `office_state.json` (Contoh Nyata dari Hermes)
```json
{
  "agents": {
    "sekretaris": {
      "name": "Sekretaris Pribadi",
      "role": "Morning briefing, jadwal, todo, prioritas harian",
      "status": "idle",
      "current_task": "",
      "last_output": "D:\\hermes-agent\\office-workspace\\laporan\\briefing_2026-12-19.md",
      "updated_at": "2026-12-19T13:40:31+07:00"
    },
    "riset": {
      "name": "Asisten Riset",
      "role": "Riset topik/tren, catatan ke riset/",
      "status": "idle",
      "current_task": "",
      "last_output": "",
      "updated_at": ""
    },
    "skrip": {
      "name": "Kreator Skrip & Brief",
      "role": "Brief & skrip konten di konten/, menunggu ACC",
      "status": "idle",
      "current_task": "",
      "last_output": "",
      "updated_at": ""
    },
    "produksi": {
      "name": "Tim Produksi",
      "role": "Eksekusi produksi setelah ACC eksplisit",
      "status": "idle",
      "current_task": "",
      "last_output": "",
      "updated_at": ""
    },
    "arsip": {
      "name": "Admin Arsip D",
      "role": "Merapikan file Drive D aman + log pemindahan",
      "status": "idle",
      "current_task": "",
      "last_output": "",
      "updated_at": ""
    }
  }
}
```

Hal penting dari contoh di atas:
- **Tidak ada field `id` di dalam objek agen.** ID agen = **key-nya** (`sekretaris`, `riset`, dst).
- Backslash Windows ditulis ganda (`\\`) di file. Setelah dibaca JSON, nilainya menjadi satu backslash biasa. Itu normal.
- Agen yang belum pernah bekerja punya `updated_at` dan `last_output` berupa string kosong `""`.
- Properti `hasData` **tidak ada** di JSON ini. Ia dibuat oleh frontend saat normalisasi (bagian 4).

## 3. Kamus Field

| Field | Tipe | Wajib | Aturan |
|-------|------|-------|--------|
| *(key)* | string | Ya | Salah satu dari: `sekretaris`, `riset`, `skrip`, `produksi`, `arsip`. Dipakai aplikasi sebagai `id` agen |
| `name` | string | Tidak | Jika kosong, tampilkan key agen |
| `role` | string | Tidak | Jika kosong, tampilkan "—" |
| `status` | string (enum) | Ya | Hanya: `idle`, `working`, `waiting_acc`. Selain itu dianggap `idle` |
| `current_task` | string | Tidak | Boleh kosong. Tampilkan "—" jika kosong |
| `last_output` | string | Tidak | Path file hasil terakhir. **Hanya ditampilkan sebagai teks**, aplikasi tidak membuka atau membaca file tersebut |
| `updated_at` | string | Tidak | ISO-8601 dengan zona waktu WIB (`+07:00`). Dianggap valid hanya jika lolos **validasi ketat** (subbagian "Validasi ketat `updated_at`" di bawah): cocok pola ISO-8601 **dan** tanggal kalendernya benar-benar ada. Lolos pola saja tidak cukup, dan `new Date()` plus cek NaN saja **tidak boleh** dipakai sebagai penilai. Selain itu → `null` → tampilkan "Belum ada aktivitas" |

### Validasi ketat `updated_at`
Dilakukan di dalam `normalizeState()` (fungsi bantu murni di `src/lib/normalizeState.js`), tanpa dependensi tambahan. Format timestamp sumber dari Hermes **tidak berubah**.

Alasannya: JavaScript (mesin V8/Chrome, Node) menormalisasi tanggal yang tidak ada di kalender. `new Date('2026-02-31T13:40:00+07:00')` **bukan NaN**, melainkan digulung menjadi 3 Maret 2026. Jadi cek `isNaN(new Date(...))` saja meloloskan tanggal palsu.

Urutan pengecekan (gagal di langkah mana pun → `null`):
1. Nilai harus bertipe string, lalu di-trim.
2. Harus cocok dengan pola berikut (komponen tanggal, jam, dan menit wajib ada; detik, pecahan detik, dan zona waktu mengikuti pola ISO-8601 yang sudah ditetapkan):
   ```text
   ^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$
   ```
3. Semua komponen harus berada di rentang kalender yang benar:
   - bulan 1 sampai 12;
   - hari 1 sampai jumlah hari bulan itu (Januari 31, Februari 28 atau 29, dst.). Februari 29 hanya valid di tahun kabisat: tahun habis dibagi 4 dan tidak habis dibagi 100, atau habis dibagi 400;
   - jam 0 sampai 23, menit 0 sampai 59, detik 0 sampai 59 (bila ada);
   - zona waktu selain `Z`: jam offset 0 sampai 23 dan menit offset 0 sampai 59.
4. Hanya jika langkah 1 sampai 3 lolos, bentuk `Date` dari komponen yang sudah tervalidasi untuk konversi dan format. Jika hasilnya tetap NaN (jaga-jaga), anggap tidak valid.

Aturan zona waktu tidak berubah: string tanpa zona dibaca sebagai waktu lokal laptop (bagian 8), dan Hermes sebaiknya selalu menulis `+07:00`.

| Contoh `updated_at` | Hasil |
|---------------------|-------|
| `2026-02-28T13:40:00+07:00` | valid |
| `2024-02-29T10:00:00+07:00` (tahun kabisat) | valid |
| `2026-02-31T13:40:00+07:00` | **tidak valid** → `null` |
| `2026-02-29T13:40:00+07:00` (2026 bukan kabisat) | **tidak valid** → `null` |
| `2026-04-31T13:40:00+07:00` | **tidak valid** → `null` |
| `2026-12-19T13:60:00+07:00`, `2026-13-01T10:00:00+07:00` | **tidak valid** → `null` |
| `12`, `riset 5`, `""`, `null`, `123` | **tidak valid** → `null` |

Jangan sampai muncul "Invalid Date" di layar.

## 4. Aturan Normalisasi (dilakukan di `normalizeState()`)

**Dua lapis pengecekan data (jangan dicampur):**

| Lapis | Dilakukan oleh | Yang dicek | Jika gagal |
|-------|----------------|-----------|-----------|
| 1. Sintaks JSON | Middleware (`JSON.parse`) | Apakah teksnya JSON yang valid | `INVALID_JSON` (HTTP 422), tampilan memakai data valid terakhir |
| 2. Struktur data | `normalizeState()` di frontend | Apakah bentuknya sesuai bagian 3 | **Tidak pernah error.** Bagian yang salah diganti nilai default |

Contoh: `{}`, `[]`, `null`, atau `{"agents": 5}` adalah JSON yang **valid secara sintaks**. Semuanya lolos lapis 1, lalu lapis 2 menghasilkan 5 agen default (`idle`, "Belum ada data"). Badge koneksi tetap **Live** karena file berhasil dibaca, dan tidak ada `errorCode`. `normalizeState()` tidak boleh melempar exception.

**Aturan normalisasi:**

1. Aplikasi **selalu** menghasilkan tepat 5 agen sesuai urutan: `sekretaris`, `riset`, `skrip`, `produksi`, `arsip`.
2. Field `id` pada hasil normalisasi **diambil dari key** di `agents`, bukan dari isi objek.
3. Agen yang tidak ada di JSON → dibuat default: `status: "idle"`, field teks `null`, `hasData: false` (UI menampilkan "Belum ada data").
4. Key agen di luar 5 id di atas → **diabaikan**.
5. `status` tidak dikenal → `idle`.
6. String kosong (`""`), string yang hanya berisi spasi, `null`, atau `undefined` pada field teks → dijadikan `null`, ditampilkan sebagai "—".
7. `updated_at` yang tidak lolos validasi ketat (subbagian "Validasi ketat `updated_at`" di atas: kosong, bukan pola ISO-8601, atau tanggal/waktunya tidak ada di kalender) → `null`. Jangan memakai `new Date()` dan cek NaN saja untuk menilai validitas, karena `new Date('12')` dan `new Date('riset 5')` dianggap tanggal, dan `new Date('2026-02-31T13:40:00+07:00')` digulung ke bulan berikutnya. Jangan sampai muncul "Invalid Date" di layar.
8. Jika isi file bukan objek (mis. `[]`, `null`, angka, teks) atau `agents` tidak ada / bukan objek → perlakukan seperti file kosong (semua agen default). Ini **bukan** error.
9. Jika nilai satu agen bukan objek (mis. `null`, teks, angka, array) → agen itu dibuat default (termasuk `hasData: false`), sama seperti agen yang hilang.
10. Field teks yang tipenya bukan string (angka, objek, array, boolean) → `null`. Tidak ada konversi otomatis.
11. `normalizeState()` hanya menghasilkan **salinan** untuk tampilan. Data sumber tidak diubah dan tidak pernah ditulis balik.
12. Setiap agen hasil normalisasi memiliki properti `hasData` (boolean). Definisi lengkap di subbagian berikut. `hasData` dibuat oleh frontend, **bukan** field JSON Hermes.

### Bentuk hasil normalisasi dan `hasData`
`normalizeState()` mengembalikan **array 5 objek** (urutan aturan 1). Setiap objek berisi `id`, `name`, `role`, `status`, `current_task`, `last_output`, `updated_at` (nama field sama dengan di JSON), ditambah `hasData`.

| `hasData` | Kondisi |
|-----------|---------|
| `true` | Key agen ditemukan di `agents` **dan** nilainya objek yang valid (objek biasa: bukan `null`, bukan array, bukan teks, angka, atau boolean) |
| `false` | Key agen tidak ditemukan, nilainya `null`, atau nilainya bukan objek |

Aturan:
- `hasData` **bukan field JSON**. Hermes tidak menulisnya, dan ia tidak pernah ditambahkan ke file sumber maupun ke kontrak API `/api/office-state`. Ia hanya dihitung oleh `normalizeState()` di frontend.
- Field teks yang kosong **tidak otomatis** berarti agen tidak punya data. Agen dengan objek valid tetapi semua teksnya kosong (atau objek kosong `{}`) tetap `hasData: true`. Field kosongnya tampil "—" (aturan 6) dan `updated_at` kosong tampil "Belum ada aktivitas".
- `hasData: false` → UI menampilkan "Belum ada data". Agen itu tetap muncul di kantor dengan `status: "idle"`.
- `status` dan field lain tetap mengikuti aturan 5, 6, 7, dan 10, apa pun nilai `hasData`.

Contoh hasil (agen `riset` ada di JSON, ditulis ringkas):
```js
{ id: 'riset', name: 'Asisten Riset', status: 'idle', hasData: true }
```
Contoh agen `riset` tidak ada, `null`, atau bukan objek:
```js
{ id: 'riset', name: null, role: null, status: 'idle', current_task: null, last_output: null, updated_at: null, hasData: false }
```
Nama yang ditampilkan untuk agen tanpa `name` adalah key-nya (bagian 3).

## 5. Arti Status

| Status | Arti | Tampilan |
|--------|------|----------|
| `idle` | Agen menganggur / menunggu tugas | Lampu hijau redup |
| `working` | Agen sedang mengerjakan tugas | Lampu & layar biru menyala |
| `waiting_acc` | Agen menunggu persetujuan pemilik. Contoh: `skrip` yang menunggu ACC, atau `produksi` yang baru jalan setelah ACC eksplisit | Avatar tetap duduk dan kepala menoleh ringan, lampu meja oranye, tanda seru oranye-merah berkedip di atas kepala |

## 6. Aturan Penulisan oleh Hermes (Rekomendasi)
- Tulis file secara **atomik**: simpan ke file sementara dulu (misal `office_state.json.tmp`), lalu ganti nama ke `office_state.json` (di Python: `os.replace`). Ini mencegah aplikasi membaca file setengah jadi.
- Gunakan encoding **UTF-8 tanpa BOM**. Jika ada BOM di awal file, middleware membuangnya sebelum membaca JSON.
- Perbarui `updated_at` setiap kali status atau tugas agen berubah.
- Penulisan atomik adalah tanggung jawab **Hermes**. Dashboard tidak bergantung padanya dan tetap tahan terhadap file setengah jadi (lihat `INVALID_JSON` di `ARCHITECTURE.md` bagian 3), tetapi dashboard **tidak pernah menulis, mengganti nama, atau menghapus** file apa pun di folder Hermes.

## 7. Catatan
- Tidak ada relasi antar agen di Fase 1. Setiap agen berdiri sendiri.
- Jika Fase 2 menambah riwayat aktivitas atau tombol ACC, skema ini akan diperbarui di dokumen ini lebih dulu sebelum kode ditulis.

## 8. Tampilan di UI (Bukan Bagian dari JSON)
Bagian ini hanya mengatur cara data **ditampilkan**. Isi file JSON tidak berubah.

### Format `updated_at`
- Format tampilan: `D MMM YYYY, HH:mm WIB`, contoh: **19 Des 2026, 13:40 WIB**.
- Dikonversi ke zona waktu `Asia/Jakarta`, jam 24 jam, bulan singkatan bahasa Indonesia.
- Gunakan `Intl.DateTimeFormat('id-ID', ...)` dengan `formatToParts()` lalu rakit sendiri hasilnya, supaya pemisah jam pasti titik dua (`13:40`) dan bukan titik. Tanpa library tambahan.
- Nilai kosong atau tidak valid → tampilkan "Belum ada aktivitas".
- `updated_at` yang **lebih dari 60 detik di masa depan** dibanding jam laptop tetap ditampilkan apa adanya, ditambah penanda kecil "(lebih baru dari jam laptop)". Data sumber tidak diubah atau dikoreksi dan tidak dianggap error. Toleransi 60 detik untuk selisih jam yang kecil.
- String tanpa zona waktu (mis. `2026-12-19T13:40:31`) dibaca sebagai waktu lokal laptop (WIB). Hermes sebaiknya selalu menulis offset `+07:00`.

### Teks panjang
Teks selalu ditampilkan sebagai **teks biasa** lewat React. Dilarang memakai `dangerouslySetInnerHTML` atau `innerHTML` untuk data dari JSON.

| Field | Di label 3D | Di panel detail |
|-------|-------------|-----------------|
| `name` | Satu baris, maksimal 24 karakter lalu "…" | Tampil penuh, boleh turun baris |
| `role` | Tidak ditampilkan | Tampil penuh, boleh turun baris |
| `current_task` | Tidak ditampilkan | Tampil penuh, baris baru dipertahankan, tinggi maksimal sekitar 8 baris lalu bisa di-scroll di dalam panel |
| `last_output` | Tidak ditampilkan | Path panjang dipecah di titik mana saja (`break-all`), tampil penuh, tidak ada tombol buka file |

Demi performa, teks yang lebih dari **2000 karakter** dipotong di tampilan dan diberi tanda "… (dipotong)". Data sumber tidak berubah.

### Warna aksen default per agen
Dipakai untuk **baju avatar** dan garis kecil di bawah label nama, agar kelima agen mudah dibedakan. Warna ini **tidak boleh** dipakai untuk lampu, monitor, atau tanda seru, karena bentrok dengan warna status.

| `id` | Warna aksen | Hex (usulan) |
|------|-------------|--------------|
| `sekretaris` | Ungu | `#8B5CF6` |
| `riset` | Pink | `#EC4899` |
| `skrip` | Kuning emas | `#EAB308` |
| `produksi` | Cokelat | `#A16207` |
| `arsip` | Abu-abu kebiruan | `#94A3B8` |

Disimpan di `src/lib/constants.js` (misalnya `AGENT_ACCENTS`). Hex di atas hanya usulan awal dan boleh diganti pemilik.
