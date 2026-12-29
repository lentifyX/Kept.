# Sprint 0

Isi: akun layanan gratis dan pembuktian teknis SRS 9.11. Struktur proyek sudah selesai sebelum sprint dimulai.

Kapasitas: 2 minggu, sekitar 20 jam. Perkiraan total 25 jam; sisanya pindah ke Sprint 1.

Selesai jika: butir 9.11 nomor 1, 4, dan 5 terbukti; butir 2, 3, dan 6 punya hasil atau jadwal.

## Keputusan

- Pembuktian 9.11 adalah kode spike. Kolom "Lolos jika" di tabel 9.11 menjadi kriteria penerimaannya. Kode spike tidak masuk `supabase/migrations` Sprint 1.
- Butir 3 dijalankan di proyek Supabase gratis kedua (calon produksi), karena tes email dan login di proyek pengembangan juga dihitung sebagai aktivitas. Proyek kedua belum berisi data asli.
- Pengembangan fitur memakai test doubles untuk layanan luar. Pembuktian 9.11 justru memakai layanan asli, karena yang diuji adalah perilaku layanan itu.

## Tugas

P = Pemilik (keputusan, akun layanan, uji manual), D = pengembangan (kode, tes, dokumen).

### Lingkungan lokal

| #   | Tugas                                                 | Oleh | Jam  | Status                                                   |
| --- | ----------------------------------------------------- | ---- | ---- | -------------------------------------------------------- |
| B1  | Nyalakan Docker Desktop, jalankan `npm run db:start`  | P    | 0,5  | Selesai 27-12                                            |
| B2  | `npm run test:db` lolos                               | D    | 0,5  | Selesai 27-12                                            |
| B3  | Isi `.env.development.local` dari `npm run db:status` | P    | 0,25 | Selesai 27-12; URL PowerSync cloud di `.env.cloud.local` |

### Akun layanan

| #   | Tugas                                                                                | Oleh | Jam  | Status                                                                |
| --- | ------------------------------------------------------------------------------------ | ---- | ---- | --------------------------------------------------------------------- |
| C1  | Supabase: akun, proyek pengembangan, dan proyek kedua untuk butir 3                  | P    | 0,5  | Selesai 29-12; `Kept.` dan `kept-uji` di ap-southeast-1               |
| C2  | PowerSync: akun dan instance yang terhubung ke proyek pengembangan                   | P    | 0,5  | Selesai 29-12; instance Development di JP, tersambung ke `Kept.`      |
| C3  | Vercel Hobby: impor repo, deploy pertama tampil di `*.vercel.app`                    | P    | 0,5  | Selesai 29-12; kept-mu-ochre.vercel.app, PWA dan offline lolos        |
| C4  | Gmail: Verifikasi 2 Langkah, sandi aplikasi, SMTP di dashboard Supabase pengembangan | P    | 0,5  | Selesai 30-12; Gmail SMTP port 465 di `Kept.`, batas 30 email per jam |
| C5  | URL dan kunci publik layanan pengembangan masuk berkas env lokal                     | P    | 0,25 | Selesai 29-12; di `.env.cloud.local`                                  |

### Pembuktian 9.11

| #    | Tugas                                                                                                   | Oleh | Jam  | Status                                                                                 |
| ---- | ------------------------------------------------------------------------------------------------------- | ---- | ---- | -------------------------------------------------------------------------------------- |
| D1.1 | Butir 1: tabel uji dengan `akun_id`, nomor versi, dan RLS                                               | D    | 1    | Selesai 29-12; 9 tes pgTAP                                                             |
| D1.2 | Butir 1: aturan sinkronisasi PowerSync per pemilik                                                      | D, P | 1    | Selesai 29-12; aktif di instance Development, `spikes/sync-app/sync-streams.yaml`      |
| D1.3 | Butir 1: skema SQLite lokal, koneksi, dan konektor unggah                                               | D    | 2    | Selesai 29-12; lolos dengan layanan asli lewat D1.5                                    |
| D1.4 | Butir 1: RPC unggah memeriksa versi dan mengembalikan konflik                                           | D    | 1,5  | Selesai 29-12; 14 tes pgTAP                                                            |
| D1.5 | Butir 1: ubah baris sama di dua browser saat offline, online satu per satu                              | D, P | 1,5  | Selesai 29-12; 11 dari 11 pemeriksaan lolos, Chromium dan Firefox                      |
| D4.1 | Butir 4: email verifikasi dan reset, masing-masing 3 kali                                               | P    | 0,5  | Selesai 30-12; 3 verifikasi dan 3 reset terkirim                                       |
| D4.2 | Butir 4: catat kotak masuk atau spam; bila gagal, coba SMTP gratis lain                                 | P    | 0,25 | Selesai 30-12; 6 dari 6 di kotak masuk; 1 temuan masa berlaku tautan                   |
| D5.1 | Butir 5: hook pembatas email; periksa tersedia di paket gratis                                          | D, P | 1    | Selesai 29-12; tersedia di paket Free dan menyala di `Kept.`; 2 temuan                 |
| D5.2 | Butir 5: daftar dengan email lain ditolak dengan pesan yang sama                                        | P    | 0,25 | Selesai 29-12; 3 dari 3 ditolak 403 `signup_rejected`                                  |
| D5.3 | Butir 5: login salah berulang, catat batas yang berlaku (NFR-024)                                       | P    | 0,25 | Selesai 29-12; 429 setelah sekitar 31 percobaan beruntun; batas 150 per 5 menit per IP |
| D3.1 | Butir 3: hubungkan proyek kedua ke PowerSync, biarkan hanya menerima sinkronisasi lebih dari 7 hari     | P    | 0,5  | Berjalan sejak 29-12 23:33 WIB; cek status proyek mulai 7-1-2027                       |
| D6.1 | Butir 6: perubahan dengan nama bentrok ditolak beserta alasan, perubahan lain tetap terunggah           | D    | 1,5  | Selesai 29-12; satu jalan dengan D1.5                                                  |
| D6.2 | Butir 6: skrip `pg_dump` lewat Docker ke `backups/`                                                     | D    | 1    | Selesai 29-12                                                                          |
| D6.3 | Butir 6: pulihkan ke database kosong, bandingkan jumlah baris dan saldo per metode                      | D    | 1    | Selesai 29-12; temuan hak akses diperbaiki                                             |
| D2.1 | Butir 2: cari pustaka gratis untuk grafik Excel asli di browser, offline                                | D    | 1    | Belum ada pustaka siap pakai; dua pendekatan diuji di D2.2                             |
| D2.2 | Butir 2: diagram lingkaran dan batang, buka di Excel dan LibreOffice; bila gagal, grafik sebagai gambar | D, P | 1,5  | Selesai 27-12; lolos di Excel dan LibreOffice                                          |
| D7   | Catat hasil keenam butir di `docs/pembuktian-9.11.md`                                                   | D    | 0,5  | Butir 1, 2, 4, 5 terisi; 6 tanpa pemulihan cloud; 3 menunggu 7-1-2027                  |

### Mutu

| #   | Tugas                                                                                      | Oleh | Jam  | Status                                                              |
| --- | ------------------------------------------------------------------------------------------ | ---- | ---- | ------------------------------------------------------------------- |
| E1  | Pemindai rahasia (gitleaks) di hook `pre-commit`                                           | D    | 0,5  | Hook siap; gitleaks 8.30.1 terpasang 27-12                          |
| E2  | Skrip pemasang hook Git untuk clone baru                                                   | D    | 0,5  | Selesai                                                             |
| E3  | Putuskan FR yang bergantung pada FR di sprint lebih akhir (FR-001, FR-003, FR-013, FR-052) | P    | 0,5  | Diputuskan 29-12: selesai bersyarat disetujui                       |
| E4  | Terima atau tolak risiko kerentanan sedang di `workbox-build`                              | P    | 0,1  | Diputuskan 29-12: risiko diterima, ditinjau sebelum Rilis 1         |
| E5  | Cadangkan dokumen lokal ke lokasi kedua                                                    | P    | 0,25 | Zip dokumen lokal dibuat 29-12; Pemilik menyimpannya di luar laptop |

### Penutupan

| #   | Tugas                                         | Oleh | Jam | Status                                                                          |
| --- | --------------------------------------------- | ---- | --- | ------------------------------------------------------------------------------- |
| F1  | ADR hasil 9.11: sinkronisasi, email, cadangan | D    | 0,5 | Selesai 30-12; ADR 0002                                                         |
| F2  | Hapus atau pisahkan kode spike                | D    | 0,5 | Selesai 30-12; dipisahkan di `spikes/`, hook spike lepas dari konfigurasi lokal |
| F3  | Tinjau kriteria selesai sprint                | P, D | 0,5 | Selesai 30-12; Sprint 0 ditutup Pemilik                                         |

## Tinjauan akhir (30-12-2026)

Sprint 0 ditutup Pemilik. Hasil butir 3 dicatat menyusul setelah 7-1-2027.

| Kriteria                              | Hasil                                                                                                   |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Butir 1, 4, dan 5 terbukti            | Terpenuhi                                                                                               |
| Butir 2, 3, 6 punya hasil atau jadwal | Terpenuhi: 2 lolos; 3 berjalan, dicek mulai 7-1-2027; 6 lolos di lokal, pemulihan cloud sebelum Rilis 1 |

Dibawa ke Sprint 1:

- Tautan email verifikasi dan reset berlaku 1 jam (SRS v0.21); `Kept.` sudah 3600 detik, samakan di proyek produksi.
- Naikkan panjang kata sandi minimal di Supabase dari 6 ke 8 (FR-001 KP 4), di cloud dan `supabase/config.jsonc`.
- Ganti hook dan skema spike di `Kept.` dengan migrasi, lalu tutup pendaftaran setelah akun Pemilik terverifikasi.
- Migrasi mencabut hak `anon` secara eksplisit; pgTAP memeriksa hak akses.
- Uang disimpan sebagai bilangan bulat dalam sen, bukan `numeric`.
- Header keamanan di `vercel.json` (CSP, `X-Content-Type-Options`, `Referrer-Policy`) sebelum login dipakai; CSP mengizinkan alamat Supabase dan PowerSync.
- Samakan versi Node di Vercel (26.x) dengan `.nvmrc` (24).

## Urutan

1. C1 sampai C5, B1 sampai B3.
2. D1.1 sampai D1.3, lalu D3.1 segera, agar 7 hari tunggu berjalan selama sprint. D3.1 butuh sinkronisasi yang sudah jalan.
3. D1.4, D1.5, lalu D4 dan D5.
4. D6, D2, E.
5. D7, F.

Bila waktu tidak cukup, D2 dan D6 yang digeser; keduanya tidak termasuk syarat selesai.
