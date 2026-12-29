# Spike

Kode pembuktian teknis SRS 9.11. Bukan kode aplikasi: tidak diimpor `src`, tidak masuk build, dan tidak masuk `supabase/migrations`. Fitur ditulis ulang dengan TDD. Hasil ada di `docs/pembuktian-9.11.md`, keputusan di `docs/adr/0002-sinkronisasi-email-cadangan.md`.

| Folder        | Butir   | Dihapus setelah                                               |
| ------------- | ------- | ------------------------------------------------------------- |
| `sync-db`     | 1, 3, 6 | RPC unggah dan sinkronisasi fitur jadi (Sprint 4)             |
| `sync-app`    | 1, 3, 6 | Sinkronisasi fitur jadi (Sprint 4)                            |
| `auth-hook`   | 4, 5    | Pendaftaran jadi dan hook spike di `Kept.` diganti (Sprint 1) |
| `backup`      | 6       | Skrip cadangan jadi dan pemulihan cloud terbukti (Sprint 5)   |
| `excel-chart` | 2       | Ekspor laporan jadi (Sprint 10)                               |

## Menjalankan ulang `auth-hook/prove.mjs`

Hook spike tidak lagi menyala di Supabase lokal. Tambahkan sementara di bagian `auth` pada `supabase/config.jsonc`, jalankan `npm run db:stop` lalu `npm run db:start`, dan hapus lagi setelah selesai:

```jsonc
"hook": {
  "before_user_created": {
    "enabled": true,
    "uri": "pg-functions://postgres/spike_privat/sebelum_pengguna_dibuat"
  }
}
```

Fungsinya harus terpasang lebih dulu (`node spikes/auth-hook/apply.mjs`), atau semua pendaftaran lokal gagal.
