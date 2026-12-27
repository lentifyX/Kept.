# ADR 0001: Struktur repositori dan alat pengembangan

Tanggal: 2026-12-27 · Status: diterima

## Konteks

Kept dikembangkan satu orang sebagai satu basis kode web (SRS 2.5), dengan tes di laptop tanpa CI (SRS 9.1) dan semua layanan gratis.

## Keputusan

- Satu aplikasi Vite di akar repositori. `prototype/` tetap terpisah dengan dependensinya sendiri dan tidak ikut di-lint atau dites.
- Lapisan kode: `src/domain` (rumus murni), `src/data` (SQLite dan PowerSync), `src/services` (antarmuka layanan), `src/ui` (React), `src/i18n` (teks).
- Skema dan RLS lewat migrasi di `supabase/migrations`, tes database dengan pgTAP di `supabase/tests`.
- Alat: TypeScript 6.0 (TypeScript 7 belum didukung typescript-eslint), Vitest, Playwright, ESLint, Prettier, Supabase CLI sebagai dependensi proyek, vite-plugin-pwa dengan pembaruan lewat tombol (FR-055), i18next.

## Akibat

- `npm run test:all` menjalankan semua level tes berurutan; tes database butuh Docker Desktop.
- Saat TypeScript 7 didukung typescript-eslint, versi TypeScript bisa dinaikkan.
