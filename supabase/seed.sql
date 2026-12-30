-- Data awal Supabase lokal, dijalankan setelah migrasi saat `npm run db:reset`. Tidak dipakai di cloud.
-- Email Pemilik uji untuk hook pendaftaran; email Pemilik asli hanya diisi langsung di database cloud.
insert into privat.konfigurasi (kunci, nilai) values ('email_pemilik', 'pemilik@contoh.test')
on conflict (kunci) do update set nilai = excluded.nilai;
