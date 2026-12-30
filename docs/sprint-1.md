# Sprint 1

Isi: skema dasar database, RLS, registrasi, login, lupa kata sandi, dan keluar dari semua perangkat (FR-001, FR-002, FR-003, FR-053). Sumber: SRS Lampiran F dan Bab 3.2.1, SQAP bagian Sprint 1, dan daftar "Dibawa ke Sprint 1" di `docs/sprint-0.md`.

Kapasitas: 2 minggu, sekitar 20 jam. Perkiraan total sekitar 41 jam, hampir dua kali kapasitas; urutan di bagian akhir menentukan apa yang pindah ke Sprint 2.

Selesai jika: tes RLS lintas pemilik lolos (Lampiran F), dan FR-001, FR-002, FR-003, FR-053 memenuhi DoD-nya, kecuali kriteria bertanda "Diverifikasi menyusul".

P = Pemilik (keputusan, akun layanan, uji manual), D = pengembangan (kode, tes, dokumen). Semua tes ditulis sebelum kodenya (TDD). Tes fitur memakai test doubles lewat `src/services`; layanan asli hanya di tes integrasi Level 2.

## Kriteria penerimaan (KP) Sprint 1

Diambil dari SRS, disetujui Pemilik 30-12-2026 (A1). FR-001 KP 16 sampai 18 dan FR-002 KP 16 ditambahkan dan disetujui Pemilik 30-12-2026 (K9, SRS v0.23). Kode tes: `TC-FR-xxx-nn`, `nn` sama dengan nomor KP.

| FR     | KP di Sprint 1                                     | Diverifikasi menyusul                       |
| ------ | -------------------------------------------------- | ------------------------------------------- |
| FR-001 | 1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 13, 14, 16, 17, 18 | 11 (Sprint 3), 15 (Sprint 4), 5 (Sprint 10) |
| FR-002 | 1, 2, 4, 5, 6, 8, 11, 15, 16                       | 3, 7, 9, 10, 12, 13, 14 (Sprint 4)          |
| FR-003 | 1, 2, 3, 4, 5, 6, 7                                | 3 diulang saat UAT                          |
| FR-053 | 1, 2, 4, 5, 6                                      | 3, 7 (Sprint 4)                             |

Alur dan skenario: alur 1 (daftar, verifikasi, login, unduh data); bagian keluar dari semua perangkat di alur 16; skenario browser 4 (logout menghapus data lokal, lalu login ulang). Alur 11 menunggu sinkronisasi penuh di Sprint 4.

## Kasus uji

Level: L1 unit (Vitest, layanan tiruan), DB (pgTAP), L2 integrasi (Supabase lokal, email uji di port 54324), E2E (Playwright), M manual di cloud.

| Kasus uji     | Yang diperiksa                                                                                                    | Level   |
| ------------- | ----------------------------------------------------------------------------------------------------------------- | ------- |
| TC-FR-001-01  | Belum ada akun dan email valid: akun dibuat, email verifikasi terkirim                                            | L2, E2E |
| TC-FR-001-02  | Akun sudah ada: pendaftaran ditolak                                                                               | DB, L2  |
| TC-FR-001-03  | Akun belum terverifikasi tidak dapat login                                                                        | L1, L2  |
| TC-FR-001-04  | Kata sandi kurang dari 8 karakter ditolak                                                                         | L1, L2  |
| TC-FR-001-06  | Tautan verifikasi lewat 1 jam tidak dapat dipakai                                                                 | L2, M   |
| TC-FR-001-07  | Email verifikasi dapat dikirim ulang                                                                              | L1, L2  |
| TC-FR-001-08  | Email selain email Pemilik ditolak                                                                                | DB, L2  |
| TC-FR-001-09  | Akun belum terverifikasi yang email verifikasinya lebih dari 24 jam lalu tidak menghalangi pendaftaran ulang      | DB      |
| TC-FR-001-10  | Pendaftaran tanpa nama ditolak                                                                                    | L1, DB  |
| TC-FR-001-12  | Pesan penolakan sama untuk semua alasan                                                                           | DB, L1  |
| TC-FR-001-13  | Nama lebih dari 50 karakter ditolak                                                                               | L1, DB  |
| TC-FR-001-16  | Tanpa nilai mode: berlaku mode Pemilik; nilai tidak dikenal: semua ditolak                                        | DB      |
| TC-FR-001-17  | Mode publik: dua email berbeda dapat mendaftar dan keduanya menerima email verifikasi; satu email tetap satu akun | DB, L2  |
| TC-FR-001-18  | Mode publik: tanpa nama atau nama 51 karakter ditolak dengan respons yang sama                                    | DB      |
| TC-FR-001-14  | Saat offline tidak ada akun yang dibuat                                                                           | L1      |
| TC-FR-002-01  | Kredensial benar membuka aplikasi                                                                                 | L1, E2E |
| TC-FR-002-02  | Kredensial salah menampilkan pesan tanpa membuka data                                                             | L1, L2  |
| TC-FR-002-04  | Logout mengakhiri sesi                                                                                            | L1, E2E |
| TC-FR-002-05  | Login pertama menampilkan progres unduhan                                                                         | L1, E2E |
| TC-FR-002-06  | Login saat offline di perangkat baru ditolak                                                                      | L1, E2E |
| TC-FR-002-08  | Logout lalu login kembali: data sebelumnya tampil                                                                 | E2E     |
| TC-FR-002-11  | Setelah logout, data lokal terhapus                                                                               | L1, E2E |
| TC-FR-002-15  | Aplikasi baru dapat dipakai setelah unduhan selesai                                                               | L1      |
| TC-FR-002-16  | Akun B masuk di browser yang menyimpan data A: data A tidak tampil; saat A masuk lagi, datanya utuh               | L1, E2E |
| TC-FR-003-01  | Email terdaftar menerima tautan pengaturan ulang                                                                  | L2      |
| TC-FR-003-02  | Kata sandi baru berhasil, kata sandi lama ditolak                                                                 | L2      |
| TC-FR-003-03  | Tautan lewat 1 jam tidak dapat dipakai                                                                            | L2, M   |
| TC-FR-003-04  | Email tidak terdaftar: pesan sama, tidak ada email                                                                | L1, L2  |
| TC-FR-003-05  | Kata sandi baru kurang dari 8 karakter ditolak                                                                    | L1, L2  |
| TC-FR-003-06  | Setelah atur ulang, sesi di perangkat lain berakhir                                                               | L2      |
| TC-FR-003-07  | Saat offline tidak ada email yang dikirim                                                                         | L1      |
| TC-FR-053-01  | Perangkat lain meminta login ulang setelah token habis                                                            | L2, E2E |
| TC-FR-053-02  | Data tidak tampil sebelum login ulang                                                                             | L1, E2E |
| TC-FR-053-04  | Tanpa konfirmasi, tidak ada sesi yang diakhiri                                                                    | L1      |
| TC-FR-053-05  | Saat offline, tindakan tidak dapat dijalankan                                                                     | L1      |
| TC-FR-053-06  | Pesan bahwa perangkat hilang yang tidak pernah online tidak terjangkau                                            | L1      |
| TC-NFR-046-01 | RLS aktif di setiap tabel, kebijakan hanya untuk pemilik, `anon` tanpa hak                                        | DB      |
| TC-NFR-046-02 | Akun lain tidak dapat membaca atau menulis, per tabel                                                             | DB      |
| TC-NFR-046-03 | Sync Streams hanya mengirim data pemilik                                                                          | L2 (K4) |
| TC-NFR-046-04 | Dua akun lewat API dengan sesi masing-masing: tidak dapat membaca, mengubah, atau menghapus data akun lain        | L2      |
| TC-NFR-049-01 | Database menolak nilai di luar batas (`pengaturan_akun`)                                                          | DB      |

Tes fondasi tanpa KP Sprint 1: hak bawaan tabel dan fungsi baru tertutup (F-14), skema `privat` tertutup, dan penjaga versi yang dipakai deteksi konflik (FR-042, Sprint 4).

## Keputusan

| #   | Pertanyaan                                        | Keputusan Pemilik 30-12-2026                                                                                                                                                                                                                                                                                         |
| --- | ------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| K1  | Tabel apa yang dibuat di Sprint 1                 | Fondasi skema dan satu tabel `pengaturan_akun` (bahasa, tema, hapus otomatis tong sampah). Tabel pos, metode, dan transaksi dibuat di Sprint 2 bersama fiturnya                                                                                                                                                      |
| K2  | Pustaka routing                                   | `react-router` mode data. Halaman depan, daftar, masuk, lupa, atur kata sandi baru, dan area aplikasi butuh URL sendiri, termasuk tautan dari email                                                                                                                                                                  |
| K3  | Penghapusan akun belum terverifikasi lebih 24 jam | Tugas terjadwal `pg_cron` di database, bila tersedia di paket Free; bila tidak, hook menghapusnya saat ada pendaftaran baru                                                                                                                                                                                          |
| K4  | Uji Sync Streams lintas pemilik (NFR-046)         | Di instance PowerSync Development dengan dua akun uji, seperti spike `sync-app`. PowerSync lokal di Docker terlalu berat untuk RAM Docker saat ini                                                                                                                                                                   |
| K5  | Teks desain G1 sampai G4 yang tidak ada di SRS    | Tetap dipakai: tautan "sekali pakai", aplikasi "terbuka otomatis" setelah unduhan, penghapusan 24 jam disebut di pesan akun belum terverifikasi, dan tautan "Daftar sekarang" di halaman masuk                                                                                                                       |
| K6  | Awal hitungan 24 jam akun belum terverifikasi     | Dari email verifikasi terakhir, atau dari waktu akun dibuat bila belum ada email. Berlaku untuk hook dan penghapusan (SRS v0.22)                                                                                                                                                                                     |
| K7  | Panjang kata sandi                                | 8 sampai 72 karakter, mengikuti batas Supabase Auth; formulir menolak lebih dari 72 sebelum dikirim (SRS v0.22)                                                                                                                                                                                                      |
| K8  | Pendaftaran di cloud                              | Tertutup secara bawaan; dibuka beberapa menit hanya saat Pemilik mendaftar (BE9), lalu ditutup lagi. Saat tertutup, semua email dijawab sama (422 `signup_disabled`, diuji di lokal). Menutup F-15 dan F-19                                                                                                          |
| K9  | Dasar pendaftaran publik                          | Disiapkan di Sprint 1 tanpa dibuka: kunci `mode_pendaftaran` di `privat.konfigurasi` (`pemilik` bawaan, `publik`, nilai lain menolak semua). Setiap akun hanya mengakses datanya sendiri; data lokal di browser terpisah per akun. Sebelum dibuka: tinjau UU PDP, batas Gmail SMTP, captcha, dan F-19 di mode publik |
| K10 | Satuan batas 72 kata sandi                        | 72 byte, mengikuti cara Supabase Auth menghitung; batas bawah tetap 8 karakter (SRS v0.24)                                                                                                                                                                                                                           |
| K11 | Pilihan di FE1 sampai FE9                         | Disetujui: alamat halaman berbahasa Inggris, logout hanya perangkat ini, pesan sama untuk 429 di pendaftaran dan lupa kata sandi, tautan reset sekali per kunjungan, font Poppins dari aplikasi, halaman depan versi ringkas, isian konfirmasi kata sandi, tanpa indikator kekuatan kata sandi                       |
| K12 | Tombol Masuk saat offline                         | Aktif seperti desain G2b; menekannya tidak mengirim apa pun dan pesan offline tetap tampil. Tombol daftar tetap mati saat offline. Pesan butuh internet di daftar, kirim ulang verifikasi, lupa, dan atur kata sandi bernada galat seperti G2b                                                                       |

## Tugas

### Persiapan

| #   | Tugas                                                                                               | Oleh | Jam  | Status                                         |
| --- | --------------------------------------------------------------------------------------------------- | ---- | ---- | ---------------------------------------------- |
| A1  | Setujui KP Sprint 1 dan daftar uji di atas, atau ubah                                               | P    | 0,5  | Selesai 30-12                                  |
| A2  | Jawab K1 sampai K4                                                                                  | P    | 0,25 | Selesai 30-12                                  |
| A3  | Nyalakan Docker, jalankan `npm run test:db`, `npm run check`, `npm run test:e2e` sebagai titik awal | P, D | 0,25 | Selesai 30-12; test:db 1, check 8, e2e 4 lolos |
| A4  | Butir 3 (Sprint 0): deploy ulang PowerSync Production 3 atau 4-1-2027                               | P    | 0,25 |                                                |
| A5  | Butir 3: cek status `kept-uji` mulai 7-1-2027, catat di `docs/pembuktian-9.11.md`                   | P, D | 0,25 |                                                |

### Desain (Figma dulu, baru kode)

Berkas desain: https://www.figma.com/design/rvR6gDTs5eNInGNJR6FmZZ (halaman Layar, desktop 1366 px dan mobile 390 px). Prototipe sudah punya halaman depan, daftar, masuk, lupa kata sandi, email verifikasi terkirim dengan kirim ulang, dialog keluar dari semua perangkat, dan peringatan logout. Yang belum ada:

| #   | Tugas                                                                                             | Oleh | Jam | Status                                                              |
| --- | ------------------------------------------------------------------------------------------------- | ---- | --- | ------------------------------------------------------------------- |
| G1  | Halaman atur kata sandi baru dari tautan email, termasuk keadaan tautan kedaluwarsa               | D, P | 1   | Selesai 30-12; Figma "Kept - Sprint 1 auth", frame 6:3 sampai 6:117 |
| G2  | Layar unduhan data pertama dengan progres, dan pesan login ditolak saat offline di perangkat baru | D, P | 1   | Selesai 30-12; frame 6:139 sampai 6:225                             |
| G3  | Keadaan sesi berakhir di perangkat lain: data disembunyikan, login ulang, data lokal tetap ada    | D, P | 0,5 | Selesai 30-12; frame 6:265, 6:311                                   |
| G4  | Pesan percobaan login dibatasi (NFR-024) dan pesan akun belum terverifikasi                       | D, P | 0,5 | Selesai 30-12; frame 6:345 sampai 6:482                             |
| G5  | Ganti teks "berlaku 24 jam" di layar verifikasi menjadi 1 jam (SRS v0.21)                         | D    | 0,1 | Selesai 30-12; build prototipe lolos                                |

### Backend (Supabase: migrasi, RLS, fungsi, konfigurasi)

| #    | Tugas                                                                                                                                                                                                                           | Oleh | Jam  | Status                                                           |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ---- | ---------------------------------------------------------------- |
| BE1  | Migrasi fondasi: cabut hak bawaan `anon`, `authenticated`, `service_role` di `public` (F-14); skema `privat` untuk fungsi dan konfigurasi server                                                                                | D    | 1    | Selesai 30-12                                                    |
| BE2  | Fungsi umum: pemicu `diubah_pada` dan nomor versi (naik tepat satu, pemilik tidak berubah), dipakai semua tabel tersinkron                                                                                                      | D    | 1    | Selesai 30-12                                                    |
| BE3  | Tabel `pengaturan_akun` dengan atribut umum (SRS 6.1), batasan nilai (NFR-049), RLS baca dan tulis hanya pemilik (NFR-046)                                                                                                      | D    | 1    | Selesai 30-12                                                    |
| BE4  | Hook Before User Created versi fitur: email Pemilik di `privat.konfigurasi`, tolak email lain, nama kosong atau lebih 50 karakter, dan akun kedua; satu respons untuk semua penolakan (FR-001, NFR-048)                         | D    | 1,5  | Selesai 30-12                                                    |
| BE5  | Penghapusan akun belum terverifikasi setelah 24 jam (FR-001), sesuai K3                                                                                                                                                         | D    | 1    | Selesai 30-12; `pg_cron` setiap jam                              |
| BE6  | `supabase/config.jsonc`: kata sandi minimal 8, tautan email 3600 detik, verifikasi email menyala, hook fitur terpasang, alamat tautan email untuk lokal dan Vercel                                                              | D    | 0,5  | Selesai 30-12; `supabase/seed.sql` mengisi email uji lokal       |
| BE7  | Sync Streams `pengaturan_akun` per pemilik, menggantikan aturan spike                                                                                                                                                           | D, P | 0,5  | Kode selesai 30-12; pgTAP 8 baru; pemasangan di PowerSync oleh P |
| BE8  | Cloud `Kept.`: matikan pendaftaran lebih dulu (K8), hapus skema, hook, dan akun spike, pasang migrasi (`supabase db push`), isi email Pemilik di database, terapkan pengaturan BE6 di dashboard; tabel akun harus kosong        | P, D | 1    |                                                                  |
| BE9  | Jendela pendaftaran (K8): nyalakan pendaftaran, daftar dari aplikasi, buka tautan verifikasi, matikan lagi; masuk dengan kata sandi sendiri dan cek nama di sapaan; bila gagal, hapus akun di dashboard dan ulangi (F-15, F-19) | P    | 0,25 |                                                                  |
| BE10 | Mode pendaftaran di hook (K9): `pemilik` seperti BE4, `publik` menerima email apa pun dengan nama 1 sampai 50 karakter tanpa batas satu akun, nilai lain menolak semua; respons penolakan tetap satu (FR-001 KP 16 sampai 18)   | D    | 0,5  | Selesai 30-12; pgTAP 18 lolos                                    |

Hasil BE4 sampai BE6 (30-12):

- Batas 24 jam dihitung dari email verifikasi terakhir, atau dari waktu akun dibuat bila belum ada email. Hook dan penghapusan memakai batas yang sama, sehingga akun yang baru dikirimi ulang email verifikasi tidak terhapus sebelum tautannya dipakai (K6).
- Supabase Auth menolak kata sandi lebih dari 72 karakter (400 `validation_failed`), sedangkan SRS v0.21 menulis 8 sampai 128 karakter. SRS v0.22 menjadi 8 sampai 72, dan FE2 menolak lebih dari 72 (K7).
- Email yang sudah terdaftar dijawab 422 `user_already_exists`, email lain 403 `signup_rejected`. Tidak ada akun atau email baru, tetapi keberadaan email Pemilik terbaca lewat API sampai BE9 dijalankan (F-15).
- Selama pendaftaran terbuka dan akun belum ada, pendaftar pertama dengan email Pemilik menentukan kata sandi dan nama. Pendaftaran Pemilik sesudahnya hanya mengirim ulang email verifikasi, dan setelah tautan dibuka akun terverifikasi dengan kata sandi pendaftar pertama (diuji di lokal, F-19). Ditutup lewat K8 (BE8, BE9).
- Pengaturan untuk BE8 di dashboard `Kept.`: kata sandi minimal 8; hook Before User Created ke `privat.sebelum_pengguna_dibuat`; Site URL `https://kept-mu-ochre.vercel.app`; daftar alamat tautan sesuai `config.jsonc`; masa berlaku tautan 3600 detik.

### Frontend (UI, PWA, data lokal)

| #    | Tugas                                                                                                                                                                                | Oleh | Jam | Status                                                             |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---- | --- | ------------------------------------------------------------------ |
| FE1  | Antarmuka `AuthService` di `src/services` dengan implementasi Supabase dan tiruan untuk tes                                                                                          | D    | 1,5 | Selesai 30-12                                                      |
| FE2  | Aturan validasi di `src/domain`: nama 1 sampai 50 karakter, email, kata sandi minimal 8 karakter dan maksimal 72 byte (K7, K10)                                                      | D    | 0,5 | Selesai 30-12                                                      |
| FE3  | Routing dan pembagian halaman publik dan halaman yang butuh sesi (K2)                                                                                                                | D    | 1   | Selesai 30-12                                                      |
| FE4  | Halaman daftar: form, pesan penolakan seragam untuk penolakan hook, email terdaftar, dan pendaftaran tertutup, tombol mati saat offline (FR-001 KP 1, 2, 4, 8, 10, 12 sampai 14)     | D    | 1,5 | Selesai 30-12                                                      |
| FE5  | Halaman verifikasi terkirim dan kirim ulang, termasuk batas kirim (KP 7)                                                                                                             | D    | 0,5 | Selesai 30-12                                                      |
| FE6  | Halaman masuk: kredensial salah, akun belum terverifikasi, percobaan dibatasi, offline di perangkat baru ditolak (FR-001 KP 3, FR-002 KP 1, 2, 6)                                    | D    | 1,5 | Selesai 30-12                                                      |
| FE7  | Lupa kata sandi: pesan sama untuk email terdaftar dan tidak, tombol mati saat offline (FR-003 KP 1, 4, 7)                                                                            | D    | 0,5 | Selesai 30-12                                                      |
| FE8  | Halaman atur kata sandi baru: minimal 8, tautan kedaluwarsa, sesi perangkat lain diakhiri setelah berhasil (FR-003 KP 2, 3, 5, 6)                                                    | D    | 1,5 | Selesai 30-12                                                      |
| FE9  | Sesi: simpan sesi, pantau perubahan sesi, logout menghapus data lokal, database lokal terpisah per akun (FR-002 KP 4, 8, 11, 16)                                                     | D    | 1,5 | Selesai 30-12; E2E di Q6                                           |
| FE10 | Login pertama: sambung PowerSync, progres unduhan, aplikasi terbuka setelah unduhan selesai (FR-002 KP 5, 15)                                                                        | D    | 1,5 | Selesai 30-12                                                      |
| FE11 | Keluar dari semua perangkat di Pengaturan: konfirmasi, mati saat offline, pesan perangkat hilang; perangkat lain menyembunyikan data tanpa menghapusnya (FR-053 KP 1, 2, 4 sampai 6) | D    | 1,5 | Selesai 30-12                                                      |
| FE12 | Teks Indonesia dan Inggris untuk semua layar baru; tampilan mulai lebar 360 px                                                                                                       | D    | 1   | Teks id dan en untuk G2a dan Pengaturan; lebar 390 px tanpa luapan |

Hasil FE1 sampai FE9 dengan Q4 (30-12):

- Red: 7 berkas Vitest dan 1 berkas L2 gagal karena modul belum ada. Green: Vitest 71 lolos (63 baru), L2 28 lolos (11 baru untuk adapter Supabase). Uji mutasi tertangkap: logout tanpa menghapus data lokal, sesi berakhir yang menghapus data, batas 72 dihitung per karakter, tombol daftar aktif saat offline (7 tes unit gagal); logout global dan jawaban berbeda untuk permintaan reset beruntun (2 tes L2 gagal).
- Setelah Red, helper `tests/unit/renderApp.tsx` diubah agar menunggu sesi awal selesai dibaca; isi pemeriksaan tes tidak berubah. Tes asap E2E diganti karena halaman sementara diganti halaman depan.
- Supabase Auth menghitung batas atas kata sandi dalam byte (37 huruf `é` = 74 byte ditolak) dan batas bawah dalam karakter (4 huruf `é` = 8 byte ditolak). Validasi di `src/domain/account.ts` mengikuti keduanya.
- Satu pesan untuk semua penolakan pendaftaran selain offline. Lupa kata sandi menampilkan pesan yang sama untuk semua jawaban selain offline, termasuk 429 yang hanya muncul untuk email terdaftar.
- Logout hanya mengakhiri sesi perangkat ini (`scope: 'local'`), diuji L2: sesi perangkat lain tetap dapat diperbarui.
- Database lokal: satu berkas per akun (`kept-<id akun>.db`), diperiksa di Chromium dengan dua akun. Logout mengosongkan berkas akun itu; sesi yang berakhir dari luar hanya menutupnya.
- Alur di Chromium terhadap Supabase lokal lolos: daftar, login sebelum verifikasi ditolak, tautan verifikasi membuka aplikasi, kata sandi salah dan benar, logout, atur ulang kata sandi, tautan yang sudah dipakai ditolak. Lima halaman tanpa luapan pada lebar 360 px.
- Alamat: `/`, `/signup`, `/signup/check-email`, `/login`, `/forgot-password`, `/reset-password`, `/app`. Tautan verifikasi kembali ke `/login`, tautan reset ke `/reset-password`. Halaman `/reset-password` memakai tautan sekali per kunjungan, agar tidak menjadi jalan ganti kata sandi tanpa kata sandi lama.
- Font Poppins disajikan dari aplikasi dan disimpan service worker, tanpa permintaan ke Google Fonts. Halaman depan masih versi ringkas (judul, masuk, daftar, bahasa). `/app` berisi sapaan dan tombol keluar sampai dashboard dibuat.
- Pencocokan dengan ekspor desain G1a sampai G4b (`docs/desain/sprint-1/`, 30-12): halaman sesi berakhir kini berjudul "Sesi berakhir" tanpa tautan daftar (tes G3 baru, Red lalu Green); lencana offline di atas judul dengan warna peringatan; pesan login offline bernada galat; tautan "Kembali ke login" di halaman tautan kedaluwarsa berupa teks; isian konfirmasi kata sandi tanpa tombol Tampilkan; placeholder kata sandi di login. Vitest 72 dan E2E 4 lolos. Tombol Masuk saat offline tetap nonaktif (TC-FR-002-06), sedangkan desain G2b menampilkannya aktif.
- Menyusul: pesan "Sesi berakhir" setelah aplikasi dimuat ulang belum tampil, karena akun sebelumnya tidak dicatat (FE11). TC-FR-002-08, 11, 16 di browser (Q6). `VITE_POWERSYNC_URL` di env lokal masih kosong, sehingga aplikasi lokal berjalan tanpa layanan akun.

Hasil BE7, FE10, FE11, dan Q6 (30-12):

- BE7: migrasi `replikasi_powersync` membuat role `powersync_role` (replikasi, tanpa LOGIN) dengan hak SELECT hanya pada `pengaturan_akun`, serta publikasi `powersync` yang hanya berisi tabel itu. Hak LOGIN dan kata sandi diberikan P di setiap proyek, di luar repositori. Sync Streams di `powersync/sync-streams.yaml` (kolom `id` = `akun_id`). pgTAP 101 lolos (8 baru); uji mutasi (hak INSERT, tabel `privat` di publikasi) membuat 3 tes gagal.
- FE10: database dibuka lalu tersambung ke PowerSync; token dari sesi Supabase. Login pertama di perangkat menampilkan G2a dengan progres, dan aplikasi terbuka setelah unduhan selesai. Perangkat yang sudah pernah mengunduh langsung terbuka. Unggah data belum ada karena Sprint 1 belum menulis data lokal.
- FE11: halaman `/app/settings` dengan kartu Akun seperti prototipe: keluar dari semua perangkat (mati saat offline, dialog konfirmasi dengan pesan perangkat hilang) dan keluar. Data lokal baru dihapus setelah server mencabut semua sesi, sehingga kegagalan jaringan tidak menghapus apa pun. Akun terakhir dicatat di browser, sehingga "Sesi berakhir" tetap tampil setelah dimuat ulang; logout menghapus catatan itu.
- Red: 12 tes unit dan 3 tes L2 gagal karena fungsi dan halaman belum ada. Green: Vitest 86, L2 31 (3 baru), pgTAP 101. Uji mutasi: data dihapus sebelum sesi dicabut (2 gagal), tanpa penjaga unduhan (3 gagal), akun terakhir tidak dicatat (1 gagal), logout global menjadi lokal (2 tes L2 gagal).
- Q6: `tests/e2e/akun.spec.ts` berjalan di Chromium terhadap Supabase lokal bila menyala. PowerSync diganti server tiruan `tests/e2e/powersync-tiruan.mjs` (checkpoint kosong), karena PowerSync lokal terlalu berat (K4) dan permintaan sinkron dari SharedWorker tidak dapat dicegat Playwright. Lolos: alur 1, TC-FR-002-06, skenario browser 4, bagian keluar dari semua perangkat di alur 16 dengan dua konteks, dan TC-FR-002-16.
- E2E menemukan bug: kejadian sesi dari Supabase untuk akun yang sama datang saat database masih dibuka, sehingga G2a sempat tampil di perangkat yang sudah sinkron. Diperbaiki dengan tes unit baru (Red lalu Green).
- Menyusul: unduhan nyata dan Sync Streams lintas pemilik di PowerSync Development (Q7) setelah BE8 dan pemasangan BE7. TC-FR-002-08 baru memeriksa bahwa aplikasi terbuka lagi; data yang tampil diperiksa setelah ada tabel data di Sprint 2. Batas 1 jam untuk perangkat lain diuji dengan memundurkan masa berlaku token di browser.

### Mutu (QA)

| #   | Tugas                                                                                                                                                                                           | Oleh | Jam | Status                                                                         |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | --- | ------------------------------------------------------------------------------ |
| Q1  | Daftar kasus uji `TC-FR-001-nn` sampai `TC-FR-053-nn` dari KP yang disetujui, dicatat di matriks keterlacakan SQAP                                                                              | D    | 0,5 | Selesai 30-12; daftar di bagian Kasus uji                                      |
| Q2  | pgTAP: RLS lintas pemilik `pengaturan_akun` (baca, tambah, ubah, hapus), `anon` tanpa hak, batasan nilai, pemicu versi                                                                          | D    | 1   | Selesai 30-12; 38 tes, uji mutasi menangkap RLS, hak anon, dan versi           |
| Q3  | pgTAP: hook menolak setiap alasan dengan respons sama, menerima email Pemilik, akun belum terverifikasi lebih 24 jam tidak menghalangi                                                          | D    | 1   | Selesai 30-12; 36 tes (hook 26, penghapusan 10); uji mutasi membuat 8 gagal    |
| Q4  | Vitest: validasi domain dan halaman dengan `AuthService` tiruan                                                                                                                                 | D    | 2   | Selesai 30-12; Vitest 71 dan L2 adapter 11 lolos; uji mutasi tertangkap        |
| Q5  | Integrasi Level 2 di Supabase lokal: daftar, login sebelum verifikasi ditolak, reset lewat email uji lokal (port 54324), kata sandi pendek ditolak, keluar global mencabut token perangkat lain | D    | 2   | Selesai 30-12; `npm run test:integration` 15 lolos, 16 TC                      |
| Q6  | Playwright: alur 1, keluar dari semua perangkat dengan dua konteks browser, skenario browser 4                                                                                                  | D    | 2   | Selesai 30-12; 5 tes Chromium dengan PowerSync tiruan                          |
| Q7  | Sync Streams lintas pemilik di PowerSync Development (K4)                                                                                                                                       | D, P | 1   | Menunggu BE8 dan pemasangan BE7 di PowerSync                                   |
| Q8  | Manual di cloud: email verifikasi dan reset dari migrasi final masuk kotak masuk; tautan lewat 1 jam ditolak; saat pendaftaran tertutup, email Pemilik dan email lain dijawab sama              | P    | 0,5 |                                                                                |
| Q9  | Mode pendaftaran: pgTAP (TC-FR-001-16 sampai 18) dan integrasi L2 (TC-FR-001-17, TC-NFR-046-04)                                                                                                 | D    | 1   | Selesai 30-12; Red 8 dan 2 gagal, Green 93 dan 17 lolos; uji mutasi tertangkap |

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
3. BE4 sampai BE6 dengan Q3 dan Q5, lalu BE10 dengan Q9.
4. G1 sampai G5, lalu FE1 sampai FE9 dengan Q4.
5. BE7, FE10, FE11, Q6, Q7.
6. BE8, BE9, I1 sampai I4, Q8, lalu X1 sampai X4.

A4 dan A5 dikerjakan pada tanggalnya. Bila waktu tidak cukup, FE10, FE11, BE7, dan Q7 pindah ke Sprint 2; FR-002 dan FR-053 lalu berstatus belum selesai.
