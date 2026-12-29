import { db, konektor, supabase } from './db'

type Baris = Record<string, unknown>

const semua = (sql: string, args: unknown[] = []) => db.getAll<Baris>(sql, args)

function tampil(id: string, baris: string[]) {
  const ul = document.getElementById(id)!
  ul.replaceChildren(
    ...baris.map((teks) => Object.assign(document.createElement('li'), { textContent: teks })),
  )
}

async function gambar() {
  const catatan = await semua('SELECT nama, nominal, versi FROM spike_catatan ORDER BY nama')
  const konflik = await semua('SELECT isi_lokal, isi_server FROM konflik')
  const ditolak = await semua('SELECT isi_lokal, alasan FROM ditolak')
  tampil(
    'catatan',
    catatan.map((c) => `${c.nama} ${c.nominal} (versi ${c.versi})`),
  )
  tampil(
    'konflik',
    konflik.map((k) => `perangkat ini: ${k.isi_lokal} | server: ${k.isi_server}`),
  )
  tampil(
    'ditolak',
    ditolak.map((d) => `${d.alasan}: ${d.isi_lokal}`),
  )
}

/** Dipakai prove.mjs. */
const spike = {
  semua,
  async masuk(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw new Error(`masuk gagal: ${error.code}`)
  },
  sambung: () => db.connect(konektor),
  putus: () => db.disconnect(),
  sudahSinkron: () => db.currentStatus.hasSynced ?? false,
  antrean: async () => (await db.getUploadQueueStats()).count,
  buat: async (nama: string, nominal: string) => {
    const id = crypto.randomUUID()
    await db.execute('INSERT INTO spike_catatan (id, nama, metode, nominal, versi) VALUES (?, ?, ?, ?, 1)', [
      id,
      nama,
      'tunai',
      nominal,
    ])
    return id
  },
  ubah: (id: string, nominal: string) =>
    db.execute('UPDATE spike_catatan SET nominal = ?, versi = versi + 1 WHERE id = ?', [nominal, id]),
  bersihkanServer: async () => {
    const { error } = await supabase.from('spike_catatan').delete().gte('versi', 1)
    if (error) throw new Error(`bersihkan gagal: ${error.code}`)
  },
  bacaServer: async () => {
    const { data, error } = await supabase.from('spike_catatan').select('id, nama, nominal, versi')
    if (error) throw new Error(`baca server gagal: ${error.code}`)
    return data
  },
}

declare global {
  interface Window {
    spike?: typeof spike
  }
}

await db.init()
db.onChange({ onChange: gambar }, { tables: ['spike_catatan', 'konflik', 'ditolak'] })
await gambar()
window.spike = spike
