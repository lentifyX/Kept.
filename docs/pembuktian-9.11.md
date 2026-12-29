# Hasil pembuktian teknis SRS 9.11

Kriteria lolos tiap butir adalah kolom "Lolos jika" di tabel SRS 9.11.

| Butir | Yang dibuktikan                                            | Status                               |
| ----- | ---------------------------------------------------------- | ------------------------------------ |
| 1     | PowerSync dengan Supabase dan konflik nomor versi          | Sisi database lolos; PowerSync belum |
| 2     | Ekspor Excel dengan grafik asli, offline, pustaka gratis   | Lolos di Excel dan LibreOffice       |
| 3     | Sinkronisasi dihitung sebagai aktivitas proyek             | Belum dijalankan                     |
| 4     | Email Gmail SMTP sampai ke kotak masuk                     | Belum dijalankan                     |
| 5     | Hook pembatas email dan batas percobaan login              | Belum dijalankan                     |
| 6     | Perubahan ditolak tidak memacetkan antrean; cadangan pulih | Belum dijalankan                     |

## Butir 1: PowerSync dan konflik nomor versi

Kode: `spikes/sync-db/`. Status: sisi database selesai; PowerSync dan uji dua browser (D1.2, D1.3, D1.5) menunggu akun PowerSync.

Isi: tabel `spike_catatan` dengan `akun_id`, `dibuat_pada`, `diubah_pada`, `versi` (SRS 6.1) dan RLS per pemilik; trigger yang mewajibkan setiap ubah menaikkan versi tepat satu dan melarang pindah pemilik; RPC `spike_unggah(op, id, versi_dasar, data)` yang mengembalikan `ok`, `konflik` beserta isi server, atau `ditolak` beserta alasan, tanpa melempar galat.

Jalankan ulang (Supabase lokal menyala):

```
node spikes/sync-db/apply.mjs
npx supabase test db spikes/sync-db/tests
```

Hasil 29-12-2026, Supabase lokal (Postgres 17): 23 dari 23 tes pgTAP lolos.

| Pemeriksaan                                                                       | Hasil                                                                     |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Pengguna B tidak bisa membaca, mengubah, menghapus, atau membuat data atas nama A | Lolos                                                                     |
| `anon` tidak punya akses                                                          | Lolos                                                                     |
| Ubah langsung tanpa menaikkan versi, atau memindah pemilik                        | Ditolak                                                                   |
| Dua perangkat mengubah dari versi 1: yang kedua                                   | `konflik`, isi server dikembalikan, data perangkat pertama tidak tertimpa |
| Ubah dari versi terbaru setelah konflik                                           | Diterima                                                                  |
| Hapus dari versi usang                                                            | `konflik`                                                                 |
| Nama bentrok dan nominal tidak valid di tengah antrean (butir 6, sisi database)   | Ditolak beserta alasan; perubahan sesudahnya tetap diterima               |
| Uji mutasi: pemeriksaan versi di RPC dihapus                                      | 5 tes gagal, termasuk "tidak tertimpa diam-diam"                          |
| Uji mutasi: kebijakan RLS dibuka (`using (true)`)                                 | Tes gagal                                                                 |

Belum terbukti: "kedua versi tersimpan dan tampil" di aplikasi. Server hanya mengembalikan isi server; penyimpanan konflik di perangkat (entitas Konflik, SRS 6.1) diuji di D1.5.

## Butir 2: Excel dengan grafik asli

Kode: `spikes/excel-chart/`.

Cara: data dan format sel ditulis dengan exceljs 4.4.0 (MIT). exceljs tidak bisa membuat grafik, jadi bagian grafik (DrawingML `xl/charts/chartN.xml`, `xl/drawings/drawing1.xml`, relasi, dan content type) disisipkan ke berkas hasilnya dengan JSZip 3.10.1 (MIT). Grafik merujuk rentang sel dan menyimpan nilai cache.

Pustaka lain yang diperiksa: SheetJS CE, xlsx-js-style, dan xlsx-populate tidak bisa membuat grafik. xlsx-chart 0.4.3 bisa, tetapi hanya di Node (membaca templat dengan `fs`) dan tidak diperbarui sejak 2022.

Jalankan ulang:

```
cd spikes/excel-chart
npm install
npm run prove
powershell -File verify-excel.ps1
node verify-libreoffice.mjs
```

Hasil 27-12-2026:

| Pemeriksaan                                             | Hasil                                                                                            |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Dibuat di Chromium (Playwright) dengan jaringan diputus | Lolos, 0 permintaan jaringan, berkas 10 KB                                                       |
| Dibuka di Microsoft Excel 16 (Windows)                  | Lolos, 2 grafik; dibuka dengan peringatan menyala tanpa dialog perbaikan dan tanpa log perbaikan |
| Jenis grafik                                            | Lingkaran (`xlPie`) dan batang mendatar berkelompok (`xlBarClustered`, 2 seri)                   |
| Terhubung ke sel                                        | Lolos, rumus seri `=SERIES(Ringkasan!$C$1,Ringkasan!$A$2:$A$5,...)`; mengubah C2 mengubah grafik |
| Dapat diedit                                            | Lolos, judul dan jenis grafik diubah, disimpan, dibuka ulang tetap 2 grafik                      |
| Label persen lingkaran                                  | Satu desimal, koma desimal sesuai lokal (56,3%)                                                  |
| Dibuka di LibreOffice 26.8.4 (Windows, tanpa tampilan)  | Lolos, 2 objek grafik (`chart:chart`), bukan gambar; pratinjau gambar hanya pendamping objek     |
| Jenis grafik di LibreOffice                             | Lingkaran (`chart:circle`) dan batang mendatar (`chart:bar`, 2 seri); judul terbawa              |
| Terhubung ke sel di LibreOffice                         | Lolos, rentang `Ringkasan.C2:Ringkasan.C5` dan `Ringkasan.B2:Ringkasan.B5`                       |
| Tampilan di LibreOffice (ekspor PDF)                    | Kedua grafik tampil; persen sesuai data (44,6%)                                                  |

Kesimpulan: lolos. Grafik sebagai gambar (cadangan di SRS 5.2) tidak diperlukan. "Dapat diedit" di LibreOffice disimpulkan dari bentuknya sebagai objek grafik yang merujuk sel; pengeditan lewat antarmuka LibreOffice belum dicoba.
