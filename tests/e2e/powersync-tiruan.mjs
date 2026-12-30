// Server PowerSync tiruan untuk E2E: PowerSync lokal di Docker terlalu berat (K4), dan permintaan sinkron
// berjalan di SharedWorker yang tidak dapat dicegat Playwright. Setiap koneksi menerima checkpoint kosong,
// lalu checkpoint selesai setelah jeda agar layar unduhan pertama (G2a) sempat tampil.
import { createServer } from 'node:http'

const PORT = Number(process.env.POWERSYNC_TIRUAN_PORT ?? 8099)
const JEDA_MS = 1500
const cors = {
  'access-control-allow-origin': '*',
  'access-control-allow-headers': '*',
  'access-control-allow-methods': '*',
}

createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, cors)
    return res.end()
  }
  if (req.method === 'POST' && req.url?.startsWith('/sync/stream')) {
    res.writeHead(200, { ...cors, 'content-type': 'application/x-ndjson' })
    const checkpoint = {
      last_op_id: '1',
      write_checkpoint: null,
      buckets: [{ bucket: 'pengaturan_akun', checksum: 0, count: 0, priority: 3 }],
    }
    res.write(`${JSON.stringify({ checkpoint })}\n`)
    const timer = setTimeout(
      () => res.write(`${JSON.stringify({ checkpoint_complete: { last_op_id: '1' } })}\n`),
      JEDA_MS,
    )
    req.on('close', () => clearTimeout(timer))
    return
  }
  if (req.url === '/') {
    res.writeHead(200, cors)
    return res.end('ok')
  }
  res.writeHead(404, cors)
  res.end()
}).listen(PORT)
