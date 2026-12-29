# Sprint 0

Isi: akun layanan gratis dan pembuktian teknis SRS 9.11. Struktur proyek sudah selesai sebelum sprint dimulai.

Kapasitas: 2 minggu, sekitar 20 jam. Perkiraan total 25 jam; sisanya pindah ke Sprint 1.

Selesai jika: butir 9.11 nomor 1, 4, dan 5 terbukti; butir 2, 3, dan 6 punya hasil atau jadwal.

## Keputusan

- Pembuktian 9.11 adalah kode spike. Kolom "Lolos jika" di tabel 9.11 menjadi kriteria penerimaannya. Kode spike tidak masuk `supabase/migrations` Sprint 1.
- Butir 3 dijalankan di proyek Supabase gratis kedua (calon produksi), karena tes email dan login di proyek pengembangan juga dihitung sebagai aktivitas. Proyek kedua belum berisi data asli.
- Pengembangan fitur memakai test doubles untuk layanan luar. Pembuktian 9.11 justru memakai layanan asli, karena yang diuji adalah perilaku layanan itu.

## Tugas

P = Pemilik, C = Claude.

### Lingkungan lokal

| #   | Tugas                                                 | Oleh | Jam  | Status                                   |
| --- | ----------------------------------------------------- | ---- | ---- | ---------------------------------------- |
| B1  | Nyalakan Docker Desktop, jalankan `npm run db:start`  | P    | 0,5  | Selesai 27-12                            |
| B2  | `npm run test:db` lolos                               | C    | 0,5  | Selesai 27-12                            |
| B3  | Isi `.env.development.local` dari `npm run db:status` | P    | 0,25 | Selesai 27-12; URL PowerSync menunggu C2 |

### Akun layanan

| #   | Tugas                                                                                | Oleh | Jam  | Status |
| --- | ------------------------------------------------------------------------------------ | ---- | ---- | ------ |
| C1  | Supabase: akun, proyek pengembangan, dan proyek kedua untuk butir 3                  | P    | 0,5  |        |
| C2  | PowerSync: akun dan instance yang terhubung ke proyek pengembangan                   | P    | 0,5  |        |
| C3  | Vercel Hobby: impor repo, deploy pertama tampil di `*.vercel.app`                    | P    | 0,5  |        |
| C4  | Gmail: Verifikasi 2 Langkah, sandi aplikasi, SMTP di dashboard Supabase pengembangan | P    | 0,5  |        |
| C5  | URL dan kunci publik layanan pengembangan masuk berkas env lokal                     | P    | 0,25 |        |

### Pembuktian 9.11

| #    | Tugas                                                                                                   | Oleh | Jam  | Status                                                     |
| ---- | ------------------------------------------------------------------------------------------------------- | ---- | ---- | ---------------------------------------------------------- |
| D1.1 | Butir 1: tabel uji dengan `akun_id`, nomor versi, dan RLS                                               | C    | 1    | Selesai 29-12; 9 tes pgTAP                                 |
| D1.2 | Butir 1: aturan sinkronisasi PowerSync per pemilik                                                      | C, P | 1    |                                                            |
| D1.3 | Butir 1: skema SQLite lokal, koneksi, dan konektor unggah                                               | C    | 2    |                                                            |
| D1.4 | Butir 1: RPC unggah memeriksa versi dan mengembalikan konflik                                           | C    | 1,5  | Selesai 29-12; 14 tes pgTAP                                |
| D1.5 | Butir 1: ubah baris sama di dua browser saat offline, online satu per satu                              | C, P | 1,5  |                                                            |
| D4.1 | Butir 4: email verifikasi dan reset, masing-masing 3 kali                                               | P    | 0,5  |                                                            |
| D4.2 | Butir 4: catat kotak masuk atau spam; bila gagal, coba SMTP gratis lain                                 | P    | 0,25 |                                                            |
| D5.1 | Butir 5: hook pembatas email; periksa tersedia di paket gratis                                          | C, P | 1    | Lokal lolos 29-12; 2 temuan; paket gratis menunggu C1      |
| D5.2 | Butir 5: daftar dengan email lain ditolak dengan pesan yang sama                                        | P    | 0,25 |                                                            |
| D5.3 | Butir 5: login salah berulang, catat batas yang berlaku (NFR-024)                                       | P    | 0,25 |                                                            |
| D3.1 | Butir 3: hubungkan proyek kedua ke PowerSync, biarkan hanya menerima sinkronisasi lebih dari 7 hari     | P    | 0,5  |                                                            |
| D6.1 | Butir 6: perubahan dengan nama bentrok ditolak beserta alasan, perubahan lain tetap terunggah           | C    | 1,5  |                                                            |
| D6.2 | Butir 6: skrip `pg_dump` lewat Docker ke `backups/`                                                     | C    | 1    | Selesai 29-12                                              |
| D6.3 | Butir 6: pulihkan ke database kosong, bandingkan jumlah baris dan saldo per metode                      | C    | 1    | Selesai 29-12; temuan hak akses diperbaiki                 |
| D2.1 | Butir 2: cari pustaka gratis untuk grafik Excel asli di browser, offline                                | C    | 1    | Belum ada pustaka siap pakai; dua pendekatan diuji di D2.2 |
| D2.2 | Butir 2: diagram lingkaran dan batang, buka di Excel dan LibreOffice; bila gagal, grafik sebagai gambar | C, P | 1,5  | Selesai 27-12; lolos di Excel dan LibreOffice              |
| D7   | Catat hasil keenam butir di `docs/pembuktian-9.11.md`                                                   | C    | 0,5  | Butir 1, 5, 6 (sebagian) dan 2 terisi                      |

### Mutu

| #   | Tugas                                                                                      | Oleh | Jam  | Status                                     |
| --- | ------------------------------------------------------------------------------------------ | ---- | ---- | ------------------------------------------ |
| E1  | Pemindai rahasia (gitleaks) di hook `pre-commit`                                           | C    | 0,5  | Hook siap; gitleaks 8.30.1 terpasang 27-12 |
| E2  | Skrip pemasang hook Git untuk clone baru                                                   | C    | 0,5  | Selesai                                    |
| E3  | Putuskan FR yang bergantung pada FR di sprint lebih akhir (FR-001, FR-003, FR-013, FR-052) | P    | 0,5  |                                            |
| E4  | Terima atau tolak risiko kerentanan sedang di `workbox-build`                              | P    | 0,1  |                                            |
| E5  | Cadangkan dokumen lokal ke lokasi kedua                                                    | P    | 0,25 |                                            |

### Penutupan

| #   | Tugas                                         | Oleh | Jam | Status |
| --- | --------------------------------------------- | ---- | --- | ------ |
| F1  | ADR hasil 9.11: sinkronisasi, email, cadangan | C    | 0,5 |        |
| F2  | Hapus atau pisahkan kode spike                | C    | 0,5 |        |
| F3  | Tinjau kriteria selesai sprint                | P, C | 0,5 |        |

## Urutan

1. C1 sampai C5, B1 sampai B3.
2. D1.1 sampai D1.3, lalu D3.1 segera, agar 7 hari tunggu berjalan selama sprint. D3.1 butuh sinkronisasi yang sudah jalan.
3. D1.4, D1.5, lalu D4 dan D5.
4. D6, D2, E.
5. D7, F.

Bila waktu tidak cukup, D2 dan D6 yang digeser; keduanya tidak termasuk syarat selesai.
