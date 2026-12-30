-- Hanya lokal; email Pemilik asli diisi langsung di database cloud.
insert into privat.konfigurasi (kunci, nilai) values ('email_pemilik', 'pemilik@contoh.test')
on conflict (kunci) do update set nilai = excluded.nilai;
