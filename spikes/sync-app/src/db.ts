import {
  column,
  PowerSyncDatabase,
  Schema,
  Table,
  type CommonPowerSyncDatabase,
  type CrudEntry,
  type PowerSyncBackendConnector,
} from '@powersync/web'
import { createClient } from '@supabase/supabase-js'

const env = import.meta.env as Record<string, string>

export const supabase = createClient(env.VITE_SUPABASE_URL!, env.VITE_SUPABASE_PUBLISHABLE_KEY!)

const spike_catatan = new Table(
  {
    akun_id: column.text,
    nama: column.text,
    metode: column.text,
    // numeric(16,2) dikirim PowerSync sebagai teks agar tidak kehilangan presisi.
    nominal: column.text,
    versi: column.integer,
  },
  // Versi sebelum diubah menjadi versi dasar saat unggah.
  { trackPrevious: { columns: ['versi'] } },
)

// Hanya di perangkat ini: perubahan yang konflik atau ditolak tidak boleh hilang (NFR-011).
const konflik = new Table(
  { catatan_id: column.text, op: column.text, isi_lokal: column.text, isi_server: column.text },
  { localOnly: true },
)
const ditolak = new Table(
  { catatan_id: column.text, op: column.text, isi_lokal: column.text, alasan: column.text },
  { localOnly: true },
)

export const db = new PowerSyncDatabase({
  schema: new Schema({ spike_catatan, konflik, ditolak }),
  database: { dbFilename: 'kept-spike.db' },
})

type HasilUnggah =
  | { status: 'ok'; versi: number | null }
  | { status: 'konflik'; server: Record<string, unknown> }
  | { status: 'ditolak'; alasan: string }

async function unggah(entry: CrudEntry): Promise<HasilUnggah> {
  const { data, error } = await supabase.rpc('spike_unggah', {
    p_op: entry.op,
    p_id: entry.id,
    p_versi_dasar: entry.previousValues?.versi ?? null,
    p_data: entry.opData ?? {},
  })
  // Gangguan jaringan atau layanan: lempar, PowerSync mengulang otomatis (FR-050 KP 10).
  if (error) throw new Error(`unggah gagal: ${error.code} ${error.message}`)
  return data as HasilUnggah
}

export const konektor: PowerSyncBackendConnector = {
  async fetchCredentials() {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    if (!data.session) return null
    return { endpoint: env.VITE_POWERSYNC_URL!, token: data.session.access_token }
  },

  async uploadData(database: CommonPowerSyncDatabase) {
    const transaksi = await database.getNextCrudTransaction()
    if (!transaksi) return
    for (const entry of transaksi.crud) {
      const hasil = await unggah(entry)
      if (hasil.status === 'ok') continue
      const id = `${entry.id}:${entry.clientId}`
      const isi = JSON.stringify(entry.opData ?? {})
      await database.writeTransaction(async (tx) => {
        if (hasil.status === 'konflik') {
          await tx.execute('DELETE FROM konflik WHERE id = ?', [id])
          await tx.execute(
            'INSERT INTO konflik (id, catatan_id, op, isi_lokal, isi_server) VALUES (?, ?, ?, ?, ?)',
            [id, entry.id, entry.op, isi, JSON.stringify(hasil.server)],
          )
        } else {
          await tx.execute('DELETE FROM ditolak WHERE id = ?', [id])
          await tx.execute(
            'INSERT INTO ditolak (id, catatan_id, op, isi_lokal, alasan) VALUES (?, ?, ?, ?, ?)',
            [id, entry.id, entry.op, isi, hasil.alasan],
          )
        }
      })
    }
    // Konflik dan penolakan sudah tersimpan, jadi antrean boleh lanjut.
    await transaksi.complete()
  },
}
