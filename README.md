# Kept.

Pencatat keuangan pribadi berbasis web (PWA) yang tetap bisa dipakai saat offline.

**Status:** kerangka proyek siap, fitur belum dibuat.

## Teknologi

React, TypeScript, Vite, dan Tailwind; SQLite di browser lewat PowerSync; Supabase (Postgres, Auth, RLS); hosting di Vercel Hobby (hanya pemakaian nonkomersial). Semua layanan memakai paket gratis.

## Mulai

Butuh Node.js 24, Git, dan Docker Desktop (untuk database lokal).

```
npm install
npm run hooks:install
npx playwright install chromium firefox
cp .env.example .env.development.local
npm run dev
```

Aplikasi terbuka di http://localhost:5173. Aplikasi tetap berjalan tanpa isi `.env`; sinkronisasi butuh akun Supabase dan PowerSync.

## Perintah

| Perintah                              | Fungsi                                                  |
| ------------------------------------- | ------------------------------------------------------- |
| `npm run dev`                         | Server pengembangan                                     |
| `npm run build` / `npm run preview`   | Build produksi dan pratinjaunya (port 4173)             |
| `npm run check`                       | Tipe, lint, format, dan tes unit                        |
| `npm test` / `npm run test:watch`     | Tes unit (Vitest)                                       |
| `npm run test:coverage`               | Tes unit dengan batas cakupan                           |
| `npm run test:db`                     | Tes database dan RLS (pgTAP, butuh Supabase lokal)      |
| `npm run test:integration`            | Tes Auth dan email lokal (mengosongkan akun lokal)      |
| `npm run test:e2e`                    | Tes browser (Playwright: Chrome, Edge, Firefox, 360 px) |
| `npm run test:all`                    | Semua tes berurutan                                     |
| `npm run db:start` / `db:stop`        | Supabase lokal di Docker                                |
| `npm run db:reset`                    | Bangun ulang database lokal dari migrasi                |
| `npm run db:migration -- <nama>`      | Buat berkas migrasi baru                                |
| `npm run lint:fix` / `npm run format` | Rapikan kode                                            |
| `npm run prototype`                   | Prototipe antarmuka (`cd prototype && npm ci` dulu)     |

## Struktur

```
src/domain     rumus dan aturan bisnis, TypeScript murni
src/data       SQLite lokal dan PowerSync
src/services   antarmuka layanan luar
src/ui         komponen React
src/i18n       teks Inggris dan Indonesia
supabase/      konfigurasi, migrasi, dan tes database
tests/         tes unit, integrasi, e2e, dan data uji sintetis
docs/adr/      catatan keputusan arsitektur
prototype/     prototipe antarmuka (acuan desain, data simulasi)
```

## Commit

Satu commit untuk satu konteks (FE, BE, QA, dokumentasi, atau chore), dengan format `tipe(scope): deskripsi`, misalnya `feat(transaksi): tambah form catat pengeluaran`.

## Dokumen

- [Prototipe antarmuka](https://www.figma.com/make/mYtBVN3xPE8PMb5SUSDbAi) (acuan desain)
- [Catatan keputusan arsitektur](docs/adr/)

## Aturan repositori

Jangan commit rahasia (terutama kunci `service_role` Supabase), berkas `.env`, atau data keuangan asli. Kunci `service_role` juga tidak boleh masuk variabel berawalan `VITE_`; aplikasi menolaknya saat dijalankan.

Hook Git di `.githooks/` memeriksa format pesan commit, menolak berkas lokal saja, dan memindai rahasia. Pasang dengan `npm run hooks:install`. [gitleaks](https://github.com/gitleaks/gitleaks) dipakai bila terpasang.

## Lisensi

MIT, lihat [LICENSE](LICENSE).
