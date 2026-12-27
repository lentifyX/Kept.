# Hasil pembuktian teknis SRS 9.11

Kriteria lolos tiap butir adalah kolom "Lolos jika" di tabel SRS 9.11.

| Butir | Yang dibuktikan                                            | Status                               |
| ----- | ---------------------------------------------------------- | ------------------------------------ |
| 1     | PowerSync dengan Supabase dan konflik nomor versi          | Belum dijalankan                     |
| 2     | Ekspor Excel dengan grafik asli, offline, pustaka gratis   | Excel lolos; LibreOffice belum diuji |
| 3     | Sinkronisasi dihitung sebagai aktivitas proyek             | Belum dijalankan                     |
| 4     | Email Gmail SMTP sampai ke kotak masuk                     | Belum dijalankan                     |
| 5     | Hook pembatas email dan batas percobaan login              | Belum dijalankan                     |
| 6     | Perubahan ditolak tidak memacetkan antrean; cadangan pulih | Belum dijalankan                     |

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
```

Hasil 27-12-2026:

| Pemeriksaan                                             | Hasil                                                                                            |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Dibuat di Chromium (Playwright) dengan jaringan diputus | Lolos, 0 permintaan jaringan, berkas 10 KB                                                       |
| Dibuka di Microsoft Excel 16 (Windows)                  | Lolos, 2 grafik terbaca utuh (dialog perbaikan tidak teramati karena peringatan dimatikan)       |
| Jenis grafik                                            | Lingkaran (`xlPie`) dan batang mendatar berkelompok (`xlBarClustered`, 2 seri)                   |
| Terhubung ke sel                                        | Lolos, rumus seri `=SERIES(Ringkasan!$C$1,Ringkasan!$A$2:$A$5,...)`; mengubah C2 mengubah grafik |
| Dapat diedit                                            | Lolos, judul dan jenis grafik diubah, disimpan, dibuka ulang tetap 2 grafik                      |
| Label persen lingkaran                                  | Satu desimal, koma desimal sesuai lokal (56,3%)                                                  |
| Dibuka di LibreOffice                                   | Belum diuji, LibreOffice belum terpasang                                                         |
