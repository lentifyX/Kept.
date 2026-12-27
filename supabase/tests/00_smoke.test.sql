-- Tes database dijalankan dengan `npm run test:db` (pgTAP, Supabase lokal).
-- Tes RLS lintas pemilik untuk setiap tabel ditambahkan mulai Sprint 1 (SRS 9.9).
begin;
select plan(1);

select has_schema('public', 'skema public tersedia');

select * from finish();
rollback;
