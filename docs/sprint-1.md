# Sprint 1

Isi: skema dasar database, RLS, registrasi, login, lupa kata sandi, dan keluar dari semua perangkat (FR-001, FR-002, FR-003, FR-053). Sumber: SRS Lampiran F dan Bab 3.2.1, SQAP bagian Sprint 1, dan daftar "Dibawa ke Sprint 1" di `docs/sprint-0.md`.

Kapasitas: 2 minggu, sekitar 20 jam. Perkiraan total sekitar 39 jam, hampir dua kali kapasitas; urutan di bagian akhir menentukan apa yang pindah ke Sprint 2.

Selesai jika: tes RLS lintas pemilik lolos (Lampiran F), dan FR-001, FR-002, FR-003, FR-053 memenuhi DoD-nya, kecuali kriteria bertanda "Diverifikasi menyusul".

P = Pemilik (keputusan, akun layanan, uji manual), D = pengembangan (kode, tes, dokumen). Semua tes ditulis sebelum kodenya (TDD). Tes fitur memakai test doubles lewat `src/services`; layanan asli hanya di tes integrasi Level 2.

## Kriteria penerimaan Sprint 1

Usulan dari SRS, menunggu persetujuan Pemilik (A1). Kode tes: `TC-FR-xxx-nn`, `nn` sama dengan nomor KP.

| FR     | KP di Sprint 1                         | Diverifikasi menyusul                       |
| ------ | -------------------------------------- | ------------------------------------------- |
| FR-001 | 1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 13, 14 | 11 (Sprint 3), 15 (Sprint 4), 5 (Sprint 10) |
| FR-002 | 1, 2, 4, 5, 6, 8, 11, 15               | 3, 7, 9, 10, 12, 13, 14 (Sprint 4)          |
| FR-003 | 1, 2, 3, 4, 5, 6, 7                    | 3 diulang saat UAT                          |
| FR-053 | 1, 2, 4, 5, 6                          | 3, 7 (Sprint 4)                             |

Alur dan skenario: alur 1 (daftar, verifikasi, login, unduh data); bagian keluar dari semua perangkat di alur 16; skenario browser 4 (logout menghapus data lokal, lalu login ulang). Alur 11 menunggu sinkronisasi penuh di Sprint 4.

## Keputusan yang dibutuhkan

| #   | Pertanyaan                                        | Usulan                                                                                                                                                          |
| --- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| K1  | Tabel apa yang dibuat di Sprint 1                 | Fondasi skema dan satu tabel `pengaturan_akun` (bahasa, tema, hapus otomatis tong sampah). Tabel pos, metode, dan transaksi dibuat di Sprint 2 bersama fiturnya |
| K2  | Pustaka routing                                   | `react-router` mode data. Halaman depan, daftar, masuk, lupa, atur kata sandi baru, dan area aplikasi butuh URL sendiri, termasuk tautan dari email             |
| K3  | Penghapusan akun belum terverifikasi lebih 24 jam | Tugas terjadwal `pg_cron` di database, bila tersedia di paket Free; bila tidak, hook menghapusnya saat ada pendaftaran baru                                     |
| K4  | Uji Sync Streams lintas pemilik (NFR-046)         | Di instance PowerSync Development dengan dua akun uji, seperti spike `sync-app`. PowerSync lokal di Docker terlalu berat untuk RAM Docker saat ini              |

## Tugas

### Persiapan

| #   | Tugas                                                                                               | Oleh | Jam  | Status |
| --- | --------------------------------------------------------------------------------------------------- | ---- | ---- | ------ |
| A1  | Setujui KP Sprint 1 dan daftar uji di atas, atau ubah                                               | P    | 0,5  |        |
| A2  | Jawab K1 sampai K4                                                                                  | P    | 0,25 |        |
| A3  | Nyalakan Docker, jalankan `npm run test:db`, `npm run check`, `npm run test:e2e` sebagai titik awal | P, D | 0,25 |        |
| A4  | Butir 3 (Sprint 0): deploy ulang PowerSync Production 3 atau 4-1-2027                               | P    | 0,25 |        |
| A5  | Butir 3: cek status `kept-uji` mulai 7-1-2027, catat di `docs/pembuktian-9.11.md`                   | P, D | 0,25 |        |

### Desain (Figma dulu, baru kode)

Prototipe sudah punya halaman depan, daftar, masuk, lupa kata sandi, email verifikasi terkirim dengan kirim ulang, dialog keluar dari semua perangkat, dan peringatan logout. Yang belum ada:

| #   | Tugas                                                                                             | Oleh | Jam | Status |
| --- | ------------------------------------------------------------------------------------------------- | ---- | --- | ------ |
| G1  | Halaman atur kata sandi baru dari tautan email, termasuk keadaan tautan kedaluwarsa               | D, P | 1   |        |
| G2  | Layar unduhan data pertama dengan progres, dan pesan login ditolak saat offline di perangkat baru | D, P | 1   |        |
| G3  | Keadaan sesi berakhir di perangkat lain: data disembunyikan, login ulang, data lokal tetap ada    | D, P | 0,5 |        |
| G4  | Pesan percobaan login dibatasi (NFR-024) dan pesan akun belum terverifikasi                       | D, P | 0,5 |        |
| G5  | Ganti teks "berlaku 24 jam" di layar verifikasi menjadi 1 jam (SRS v0.21)                         | D    | 0,1 |        |

### Backend (Supabase: migrasi, RLS, fungsi, konfigurasi)

| #   | Tugas                                                                                                                                                                                                   | Oleh | Jam | Status |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | --- | ------ |
| BE1 | Migrasi fondasi: cabut hak bawaan `anon`, `authenticated`, `service_role` di `public` (F-14); skema `privat` untuk fungsi dan konfigurasi server                                                        | D    | 1   |        |
| BE2 | Fungsi umum: pemicu `diubah_pada` dan nomor versi (naik tepat satu, pemilik tidak berubah), dipakai semua tabel tersinkron                                                                              | D    | 1   |        |
| BE3 | Tabel `pengaturan_akun` dengan atribut umum (SRS 6.1), batasan nilai (NFR-049), RLS baca dan tulis hanya pemilik (NFR-046)                                                                              | D    | 1   |        |
| BE4 | Hook Before User Created versi fitur: email Pemilik di `privat.konfigurasi`, tolak email lain, nama kosong atau lebih 50 karakter, dan akun kedua; satu respons untuk semua penolakan (FR-001, NFR-048) | D    | 1,5 |        |
| BE5 | Penghapusan akun belum terverifikasi setelah 24 jam (FR-001), sesuai K3                                                                                                                                 | D    | 1   |        |
| BE6 | `supabase/config.jsonc`: kata sandi minimal 8, tautan email 3600 detik, verifikasi email menyala, hook fitur terpasang, alamat tautan email untuk lokal dan Vercel                                      | D    | 0,5 |        |
| BE7 | Sync Streams `pengaturan_akun` per pemilik, menggantikan aturan spike                                                                                                                                   | D, P | 0,5 |        |
| BE8 | Cloud `Kept.`: hapus skema dan hook spike, pasang migrasi (`supabase db push`), isi email Pemilik di database, terapkan pengaturan BE6 di dashboard                                                     | P, D | 1   |        |
| BE9 | Tutup pendaftaran (`enable_signup` mati) setelah akun Pemilik terverifikasi di cloud (F-15)                                                                                                             | P    | 0,1 |        |

### Frontend (UI, PWA, data lokal)

| #    | Tugas                                                                                                                                                                                | Oleh | Jam | Status |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- | --- | ------ |
| FE1  | Antarmuka `AuthService` di `src/services` dengan implementasi Supabase dan tiruan untuk tes                                                                                          | D    | 1,5 |        |
| FE2  | Aturan validasi di `src/domain`: nama 1 sampai 50 karakter, email, kata sandi minimal 8                                                                                              | D    | 0,5 |        |
| FE3  | Routing dan pembagian halaman publik dan halaman yang butuh sesi (K2)                                                                                                                | D    | 1   |        |
| FE4  | Halaman daftar: form, pesan penolakan seragam, tombol mati saat offline (FR-001 KP 1, 2, 4, 8, 10, 12 sampai 14)                                                                     | D    | 1,5 |        |
| FE5  | Halaman verifikasi terkirim dan kirim ulang, termasuk batas kirim (KP 7)                                                                                                             | D    | 0,5 |        |
| FE6  | Halaman masuk: kredensial salah, akun belum terverifikasi, percobaan dibatasi, offline di perangkat baru ditolak (FR-001 KP 3, FR-002 KP 1, 2, 6)                                    | D    | 1,5 |        |
| FE7  | Lupa kata sandi: pesan sama untuk email terdaftar dan tidak, tombol mati saat offline (FR-003 KP 1, 4, 7)                                                                            | D    | 0,5 |        |
| FE8  | Halaman atur kata sandi baru: minimal 8, tautan kedaluwarsa, sesi perangkat lain diakhiri setelah berhasil (FR-003 KP 2, 3, 5, 6)                                                    | D    | 1,5 |        |
| FE9  | Sesi: simpan sesi, pantau perubahan sesi, logout menghapus data lokal (FR-002 KP 4, 8, 11)                                                                                           | D    | 1,5 |        |
| FE10 | Login pertama: sambung PowerSync, progres unduhan, aplikasi terbuka setelah unduhan selesai (FR-002 KP 5, 15)                                                                        | D    | 1,5 |        |
| FE11 | Keluar dari semua perangkat di Pengaturan: konfirmasi, mati saat offline, pesan perangkat hilang; perangkat lain menyembunyikan data tanpa menghapusnya (FR-053 KP 1, 2, 4 sampai 6) | D    | 1,5 |        |
| FE12 | Teks Indonesia dan Inggris untuk semua layar baru; tampilan mulai lebar 360 px                                                                                                       | D    | 1   |        |

### Mutu (QA)

| #   | Tugas                                                                                                                                                                                           | Oleh | Jam | Status |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | --- | ------ |
| Q1  | Daftar kasus uji `TC-FR-001-nn` sampai `TC-FR-053-nn` dari KP yang disetujui, dicatat di matriks keterlacakan SQAP                                                                              | D    | 0,5 |        |
| Q2  | pgTAP: RLS lintas pemilik `pengaturan_akun` (baca, tambah, ubah, hapus), `anon` tanpa hak, batasan nilai, pemicu versi                                                                          | D    | 1   |        |
| Q3  | pgTAP: hook menolak setiap alasan dengan respons sama, menerima email Pemilik, akun belum terverifikasi lebih 24 jam tidak menghalangi                                                          | D    | 1   |        |
| Q4  | Vitest: validasi domain dan halaman dengan `AuthService` tiruan                                                                                                                                 | D    | 2   |        |
| Q5  | Integrasi Level 2 di Supabase lokal: daftar, login sebelum verifikasi ditolak, reset lewat email uji lokal (port 54324), kata sandi pendek ditolak, keluar global mencabut token perangkat lain | D    | 2   |        |
| Q6  | Playwright: alur 1, keluar dari semua perangkat dengan dua konteks browser, skenario browser 4                                                                                                  | D    | 2   |        |
| Q7  | Sync Streams lintas pemilik di PowerSync Development (K4)                                                                                                                                       | D, P | 1   |        |
| Q8  | Manual di cloud: email verifikasi dan reset dari migrasi final masuk kotak masuk; tautan lewat 1 jam ditolak                                                                                    | P    | 0,5 |        |

### Infrastruktur

| #   | Tugas                                                                                                                        | Oleh | Jam  | Status |
| --- | ---------------------------------------------------------------------------------------------------------------------------- | ---- | ---- | ------ |
| I1  | Header keamanan di `vercel.json`: CSP yang mengizinkan Supabase dan PowerSync, `X-Content-Type-Options`, `Referrer-Policy`   | D    | 1    |        |
| I2  | Versi Node di Vercel 24, sama dengan `.nvmrc`                                                                                | P    | 0,1  |        |
| I3  | Variabel `VITE_` Production di Vercel: URL Supabase, kunci publishable, URL PowerSync Production. Tanpa kunci rahasia (F-16) | P    | 0,25 |        |
| I4  | Supabase cloud: Site URL dan Redirect URL ke alamat Vercel dan `localhost`, agar tautan email membuka aplikasi               | P    | 0,25 |        |

### Dokumentasi dan penutupan

| #   | Tugas                                                                                                  | Oleh | Jam | Status |
| --- | ------------------------------------------------------------------------------------------------------ | ---- | --- | ------ |
| X1  | ADR 0003: fondasi skema (atribut umum, versi, uang dalam sen, hak akses) dan struktur sesi di aplikasi | D    | 0,5 |        |
| X2  | Hapus `spikes/auth-hook` setelah BE4 dan BE8 selesai (`spikes/README.md`)                              | D    | 0,1 |        |
| X3  | Perbarui SQAP (matriks, metrik aktual) dan catat hasil di dokumen ini                                  | D    | 0,5 |        |
| X4  | Tinjau kriteria selesai sprint                                                                         | P, D | 0,5 |        |

## Urutan

1. A1 sampai A3. Tes fitur tidak dimulai sebelum A1 selesai.
2. BE1 sampai BE3 dengan Q2: memenuhi syarat selesai sprint lebih dulu.
3. BE4 sampai BE6 dengan Q3 dan Q5.
4. G1 sampai G5, lalu FE1 sampai FE9 dengan Q4.
5. BE7, FE10, FE11, Q6, Q7.
6. BE8, BE9, I1 sampai I4, Q8, lalu X1 sampai X4.

A4 dan A5 dikerjakan pada tanggalnya. Bila waktu tidak cukup, FE10, FE11, BE7, dan Q7 pindah ke Sprint 2; FR-002 dan FR-053 lalu berstatus belum selesai.
