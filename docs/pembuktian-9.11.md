# Hasil pembuktian teknis SRS 9.11

Kriteria lolos tiap butir adalah kolom "Lolos jika" di tabel SRS 9.11.

| Butir | Yang dibuktikan                                            | Status                                              |
| ----- | ---------------------------------------------------------- | --------------------------------------------------- |
| 1     | PowerSync dengan Supabase dan konflik nomor versi          | Lolos dengan layanan asli                           |
| 2     | Ekspor Excel dengan grafik asli, offline, pustaka gratis   | Lolos di Excel dan LibreOffice                      |
| 3     | Sinkronisasi dihitung sebagai aktivitas proyek             | Berjalan sejak 29-12-2026                           |
| 4     | Email Gmail SMTP sampai ke kotak masuk                     | Lolos, 6 dari 6 di kotak masuk; 1 temuan            |
| 5     | Hook pembatas email dan batas percobaan login              | Lolos di lokal dan cloud; 2 temuan                  |
| 6     | Perubahan ditolak tidak memacetkan antrean; cadangan pulih | Antrean lolos; cadangan pulih di lokal, cloud belum |

## Butir 1: PowerSync dan konflik nomor versi

Kode: `spikes/sync-db/`. Status: lolos 29-12-2026. Sisi database diuji dengan pgTAP; uji dua browser dengan Supabase dan PowerSync asli (D1.5) lolos.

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

Server hanya mengembalikan isi server; penyimpanan kedua versi di perangkat (entitas Konflik, SRS 6.1) dibuktikan di D1.5, lihat bagian berikut.

### Sisi PowerSync

Kode: `spikes/sync-app/`. PowerSync instance Development (JP) tersambung ke `Kept.` (ap-southeast-1) lewat role replikasi khusus yang hanya membaca `spike_catatan`. Singapura tidak tersedia di PowerSync. Skema `spikes/sync-db/schema.sql` dipasang di `Kept.`; RLS aktif dan `anon` tanpa hak.

Versi sebelum diubah (`trackPrevious`) dikirim sebagai versi dasar. Perubahan yang konflik atau ditolak disimpan di tabel lokal `konflik` dan `ditolak` sebelum antrean dilanjutkan. Gangguan jaringan tidak dianggap penolakan.

Jalankan (butuh `.env.cloud.local` dan `.env.spike.local` berisi dua akun uji):

```
node spikes/sync-app/prove.mjs
```

| Pemeriksaan 29-12-2026                                                        | Hasil             |
| ----------------------------------------------------------------------------- | ----------------- |
| Sync Streams per pemilik ter-deploy dan aktif                                 | Lolos             |
| Dua browser dengan layanan asli (D1.5, D6.1), 22:45 WIB, Chromium dan Firefox | Lolos, 11 dari 11 |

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

## Butir 3: sinkronisasi sebagai aktivitas proyek

Mulai 29-12-2026 23:33 WIB. Proyek `kept-uji` (ap-southeast-1, paket Free) berisi skema `spikes/sync-db/schema.sql` tanpa data dan tanpa akun, tersambung ke PowerSync instance Production (US) dengan aturan `spikes/sync-app/sync-streams.yaml`. Satu-satunya koneksi ke database adalah replikasi PowerSync.

Aturan selama uji: jangan membuka tabel, SQL Editor, atau API `kept-uji`, karena itu juga aktivitas. Status proyek dilihat dari daftar proyek saja.

- 3 atau 4-1-2027: deploy ulang instance Production di PowerSync. PowerSync paket Free mematikan instance yang lebih dari 7 hari tanpa deploy atau klien, sehingga replikasi bisa berhenti sebelum hasil terlihat.
- Mulai 7-1-2027: catat apakah `kept-uji` masih aktif atau dijeda. Apa pun hasilnya dicatat di sini.

## Butir 4: email verifikasi dan reset

Supabase `Kept.` memakai Gmail SMTP (`smtp.gmail.com`, port 465) dengan sandi aplikasi Pemilik. Batas kirim 30 email per jam. Pengirim dan penerima adalah alamat Gmail yang sama.

```
node spikes/auth-hook/prove-email.mjs verifikasi
node spikes/auth-hook/prove-email.mjs reset
```

| Pemeriksaan 30-12-2026                            | Hasil                                        |
| ------------------------------------------------- | -------------------------------------------- |
| Permintaan ke Auth (log)                          | 6 dari 6 dijawab 200, 02:34 sampai 02:39 WIB |
| Email verifikasi (dilihat Pemilik di Gmail)       | 3 dari 3 di kotak masuk                      |
| Email reset kata sandi (dilihat Pemilik di Gmail) | 3 dari 3 di kotak masuk                      |

Kesimpulan: lolos. Penyedia SMTP lain tidak diperlukan. Belum diuji: membuka tautannya sampai akun terverifikasi atau kata sandi berganti; itu bagian fitur Sprint 1 (FR-001, FR-003).

Temuan: Supabase hanya punya satu masa berlaku untuk semua tautan email (Email OTP expiration, bawaan 1 jam). SRS v0.20 meminta tautan verifikasi 24 jam (FR-001 KP 6) dan reset 1 jam (FR-003 KP 3), sehingga keduanya tidak bisa dipenuhi bersamaan dengan pengaturan bawaan. Pilihan: 1 jam untuk keduanya (SRS diubah; pengiriman ulang sudah tersedia), atau 24 jam untuk keduanya (tautan reset lebih lama berlaku). Keputusan Pemilik 30-12-2026: 1 jam untuk keduanya (SRS v0.21).

## Butir 6: perubahan ditolak dan pemulihan cadangan

Kode: `spikes/backup/`. Sisi antrean di database diuji di butir 1 (`02_unggah.test.sql`). Antrean unggah PowerSync (D6.1) lolos 29-12-2026 di `spikes/sync-app/prove.mjs`: perubahan dengan nama bentrok ditolak dengan alasan `nama_bentrok` dan isinya tersimpan di perangkat, perubahan sesudahnya tetap terunggah dan sampai di perangkat lain.

Cadangan (`backup.mjs`): `supabase db dump` menulis `roles.sql`, `schema.sql`, dan `data.sql` ke `backups/<waktu>/`, ditambah `manifest.json` berisi ringkasan isi. Bawaan Supabase lokal; untuk cloud, isi `KEPT_DB_URL` di berkas env lokal. CLI dipanggil tanpa shell agar URL berisi kata sandi tidak ditafsirkan ulang.

Pemulihan (`restore.mjs`, hanya Supabase lokal): `supabase db reset`, lalu ketiga berkas dimuat dalam satu transaksi dengan trigger dimatikan, lalu dibandingkan dengan `manifest.json`.

Jalankan ulang (Supabase lokal menyala; `restore.mjs` menghapus isi database lokal):

```
node spikes/sync-db/apply.mjs
node spikes/backup/seed.mjs
node spikes/backup/backup.mjs
node spikes/backup/restore.mjs
```

Hasil 29-12-2026, data sintetis 2 akun dan 600 catatan:

| Pemeriksaan                                       | Hasil                                                               |
| ------------------------------------------------- | ------------------------------------------------------------------- |
| Isi cadangan                                      | `auth.users`, tabel, fungsi, trigger, kebijakan RLS, dan GRANT ikut |
| Database kosong setelah reset                     | Ya                                                                  |
| Jumlah akun dan catatan                           | Sama (2 dan 600)                                                    |
| Saldo per akun per metode                         | Sama (6 kelompok)                                                   |
| Sidik md5 seluruh baris, termasuk versi dan waktu | Sama                                                                |
| RLS aktif dan jumlah kebijakan                    | Sama                                                                |
| Hak akses, percobaan pertama                      | **Beda**: `anon` mendapat SELECT pada tabel dan EXECUTE pada RPC    |
| Hak akses, setelah perbaikan                      | Sama                                                                |
| Tes pgTAP spike pada database hasil pulihan       | 23 dari 23 lolos                                                    |

Temuan: Supabase memberi hak bawaan `GRANT ALL` ke `anon`, `authenticated`, dan `service_role` untuk setiap tabel dan fungsi baru di `public`. `pg_dump` menulis GRANT yang ada, tetapi tidak menulis REVOKE terhadap hak bawaan itu, karena pembandingnya hak bawaan Postgres. Saat dipulihkan, objek dibuat ulang dengan hak bawaan Supabase sehingga REVOKE dari `anon` hilang. RLS tetap menahan baris, tetapi lapisan hak akses hilang.

Perbaikan di `restore.mjs`: sebelum `schema.sql`, hak bawaan dicabut dengan `ALTER DEFAULT PRIVILEGES ... REVOKE ALL`, sehingga objek hanya menerima GRANT yang tertulis di cadangan. `schema.sql` memasang ulang hak bawaan di bagian akhir; hasilnya sama dengan sebelum pemulihan.

Akibat untuk Sprint 1: setiap migrasi mencabut hak `anon` secara eksplisit, dan pgTAP memeriksa hak akses setiap tabel dan fungsi.

Belum terbukti: pemulihan dari cadangan proyek cloud ke proyek cloud kosong.

## Butir 5: hook pembatas pendaftaran

Kode: `spikes/auth-hook/`. Status: diuji di Supabase lokal. Di proyek cloud `Kept.` (paket Free, 29-12-2026) hook tersedia dan menyala; email Pemilik diisi 30-12-2026 langsung di database. Batas login di dashboard: 150 permintaan per 5 menit per IP (termasuk penyegaran token). Uji lewat API cloud (`node spikes/auth-hook/prove-cloud.mjs`) 29-12-2026, dibaca dari log Auth: 3 dari 3 pendaftaran (email lain, tanpa nama, nama 51 karakter) ditolak 403 `signup_rejected`; login salah beruntun ditahan 429 `over_request_rate_limit` setelah sekitar 31 percobaan dalam beberapa detik. Pendaftaran email Pemilik di cloud diterima 30-12-2026 (200, lewat `prove-email.mjs`).

Isi: fungsi `spike_privat.sebelum_pengguna_dibuat` dipasang sebagai hook Before User Created. Email Pemilik dibaca dari tabel `spike_privat.konfigurasi` yang diisi langsung di database, tidak di repo; tanpa isian, semua pendaftaran ditolak. Hook menolak email selain email Pemilik, nama kosong atau lebih dari 50 karakter, dan pendaftaran saat sudah ada akun terverifikasi atau akun belum terverifikasi yang lebih muda dari 24 jam. Semua penolakan memakai respons yang sama. Verifikasi email dinyalakan di Supabase lokal untuk uji ini.

Jalankan ulang (Supabase lokal menyala dengan hook dinyalakan sementara, lihat `spikes/README.md`; mengubah `auth.users` lokal):

```
node spikes/auth-hook/apply.mjs
node spikes/auth-hook/prove.mjs
```

Hasil 29-12-2026, permintaan langsung ke API Auth dengan kunci publik:

| Skenario                                                                                                                 | Respons                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Email lain; email Pemilik tanpa nama; nama 51 karakter; ada akun belum terverifikasi < 24 jam; email Pemilik belum diisi | 403 `signup_rejected`, sama untuk semua                                                    |
| Email Pemilik (huruf besar), akun lama belum terverifikasi > 24 jam                                                      | 200, akun dibuat                                                                           |
| Email lain setelah akun ada, terverifikasi atau belum                                                                    | 403 `signup_rejected`                                                                      |
| Masuk sebelum verifikasi                                                                                                 | 400 `email_not_confirmed`                                                                  |
| Email Pemilik lagi, akun belum terverifikasi                                                                             | 200 (Auth mengirim ulang verifikasi; hook tidak dipanggil); 429 bila diulang terlalu cepat |
| Email Pemilik lagi, akun terverifikasi                                                                                   | 422 `user_already_exists`                                                                  |
| API admin dengan kunci rahasia membuat akun email lain                                                                   | 200, akun dibuat                                                                           |

Temuan 1: hook hanya dipanggil saat akun baru akan dibuat. Untuk email yang sudah terdaftar, Auth menjawab sendiri (200, 422, atau 429), berbeda dari 403 untuk email lain. Siapa pun dapat mengetahui email Pemilik dan keberadaan akunnya lewat API, sehingga FR-001 KP 12 tidak terpenuhi di tingkat API. Pilihan: menutup pendaftaran (`enable_signup` mati) setelah akun Pemilik terverifikasi, sehingga semua pendaftaran mendapat respons yang sama dan dibuka lagi bila akun dihapus (FR-043); atau menerima risikonya, karena email hanya pengenal login dan percobaan login dibatasi.

Temuan 2: API admin (kunci rahasia) tidak melewati hook. Kunci rahasia hanya ada di berkas env lokal (NFR-047), tetapi NFR-048 meminta server menolak email lain juga untuk permintaan langsung. Cadangan di SRS 9.11: pemicu database pada `auth.users`, yang berlaku untuk semua jalur.
