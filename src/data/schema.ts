import { column, Schema, Table } from '@powersync/web'

// Kolom id di sisi lokal berisi akun_id (ERD SRS 6.3); pemetaannya di Sync Streams (BE7).
const pengaturan_akun = new Table({
  bahasa: column.text,
  tema: column.text,
  hapus_otomatis_tong_sampah_hari: column.integer,
  dibuat_pada: column.text,
  diubah_pada: column.text,
  versi: column.integer,
})

export const schema = new Schema({ pengaturan_akun })
