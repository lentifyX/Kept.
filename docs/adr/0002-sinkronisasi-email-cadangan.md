# ADR 0002: Sinkronisasi, pendaftaran, email, dan cadangan

Tanggal: 2026-12-30 · Status: diterima

## Konteks

SRS 9.11 meminta enam hal dibuktikan sebelum implementasi. Hasil lengkap ada di `docs/pembuktian-9.11.md`. ADR ini mencatat keputusan yang dibawa ke Sprint 1 dan sesudahnya.

## Keputusan

### Sinkronisasi (butir 1 dan 6)

- PowerSync Web SDK dengan Supabase tetap dipakai. Tidak perlu meninjau ulang lapisan sinkronisasi.
- Unduhan disaring Sync Streams per pemilik (`akun_id = auth.user_id()`), terpisah dari RLS.
- Unggahan lewat RPC yang memeriksa versi dasar. RPC menjawab `ok`, `konflik` beserta isi server, atau `ditolak` beserta alasan, dan tidak melempar galat untuk kasus yang diketahui.
- Setiap ubah menaikkan `versi` tepat satu, dijaga pemicu database. Klien mengirim versi sebelum diubah (`trackPrevious`) sebagai versi dasar.
- Konflik dan penolakan disimpan di tabel lokal sebelum antrean dilanjutkan. Hanya gangguan jaringan atau layanan yang membuat antrean diulang.
- Uang disimpan sebagai bilangan bulat dalam sen (SRS Bab 6). Spike memakai `numeric(16, 2)`, yang sampai di klien sebagai teks; tipe itu tidak dibawa ke skema Sprint 1.

### Layanan

- Supabase di ap-southeast-1. PowerSync di JP karena Singapura tidak tersedia dan region tidak bisa diubah setelah instance dibuat.
- Client Auth PowerSync memakai JWKS Supabase dan JWT Audience `authenticated`. Tanpa audience itu, semua klien ditolak 401.

### Pendaftaran (butir 5)

- Hook Before User Created membatasi pendaftaran ke email Pemilik. Hook tersedia di paket Free.
- Setelah akun Pemilik terverifikasi, pendaftaran ditutup dan dibuka lagi saat akun dihapus (FR-043).
- API admin tidak melewati hook. Kunci rahasia hanya boleh ada di env lokal.
- Batas login memakai bawaan Supabase: 150 permintaan per 5 menit per IP; 429 muncul setelah sekitar 31 percobaan beruntun.

### Email (butir 4)

- Gmail SMTP lewat Supabase Auth, port 465, dengan sandi aplikasi yang hanya disimpan di dashboard Supabase. 6 dari 6 email uji masuk kotak masuk.
- Masa berlaku tautan verifikasi dan reset diatur satu nilai yang sama di Supabase. Nilainya 1 jam (SRS v0.21); pengiriman ulang tersedia.

### Cadangan (butir 6)

- `supabase db dump` menghasilkan peran, skema, dan data, ditambah manifes untuk pembanding.
- Pemulihan mencabut hak bawaan sebelum memuat skema, lalu membandingkan jumlah baris, saldo per metode, RLS, dan hak akses.

## Akibat

- Migrasi Sprint 1 mencabut hak `anon` secara eksplisit, dan pgTAP memeriksa hak akses tiap tabel dan fungsi.
- Setiap tabel tersinkron butuh `versi`, pemicu versi, stream per pemilik, dan tes lintas pemilik.
- Belum terbukti: pemulihan ke proyek cloud kosong (wajib sebelum Rilis 1) dan apakah sinkronisasi mencegah proyek dijeda (butir 3).
- Kode spike tetap di `spikes/`, terpisah dari aplikasi, dan dihapus bertahap (`spikes/README.md`). Fitur ditulis ulang dengan TDD.
