// Membuat berkas .xlsx di Chromium dalam keadaan offline, lalu menyimpannya ke out/.
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { extname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from '@playwright/test'

const dist = new URL('./dist/', import.meta.url)
const types = { '.html': 'text/html', '.js': 'text/javascript' }
const server = createServer(async (req, res) => {
  try {
    const path = req.url === '/' ? 'index.html' : req.url.slice(1)
    const body = await readFile(new URL(path, dist))
    res.writeHead(200, { 'content-type': types[extname(path)] ?? 'application/octet-stream' }).end(body)
  } catch {
    res.writeHead(404).end()
  }
})
await new Promise((r) => server.listen(4190, r))

const browser = await chromium.launch()
const context = await browser.newContext({ acceptDownloads: true })
const page = await context.newPage()
await page.goto('http://localhost:4190/')

// Putus jaringan: tidak ada permintaan yang boleh keluar selama pembuatan berkas.
await context.setOffline(true)
const requests = []
page.on('request', (r) => requests.push(r.url()))

const [download] = await Promise.all([page.waitForEvent('download'), page.click('#buat')])
await mkdir(new URL('./out/', import.meta.url), { recursive: true })
const target = join(fileURLToPath(new URL('./out/', import.meta.url)), 'kept-grafik.xlsx')
await download.saveAs(target)
console.log('status:', await page.textContent('#status'))
console.log('permintaan jaringan saat offline:', requests.filter((u) => !u.startsWith('blob:')).length)
console.log('berkas:', target)

await browser.close()
server.close()
