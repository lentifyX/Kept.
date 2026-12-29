// Verifikasi di LibreOffice: berkas .xlsx dibuka tanpa tampilan dan disimpan sebagai .ods,
// lalu isi .ods diperiksa: grafik harus berupa objek grafik (chart:chart), bukan gambar.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import JSZip from 'jszip'

const out = fileURLToPath(new URL('./out/', import.meta.url))
const xlsx = join(out, 'kept-grafik.xlsx')
const soffice = [
  'C:/Program Files/LibreOffice/program/soffice.com',
  'C:/Program Files (x86)/LibreOffice/program/soffice.com',
].find(existsSync)
if (!soffice) throw new Error('LibreOffice tidak ditemukan')

// Profil sementara agar tidak bentrok dengan LibreOffice yang sedang terbuka.
const profile = join(out, 'lo-profile')
rmSync(profile, { recursive: true, force: true })
const run = (fmt) =>
  execFileSync(
    soffice,
    [
      `-env:UserInstallation=${pathToFileURL(profile).href}`,
      '--headless',
      '--convert-to',
      fmt,
      '--outdir',
      out,
      xlsx,
    ],
    { stdio: 'pipe' },
  )

console.log('versi:', execFileSync(soffice, ['--version']).toString().trim())
run('ods')
run('pdf')

const zip = await JSZip.loadAsync(readFileSync(join(out, 'kept-grafik.ods')))
const content = await zip.file('content.xml').async('string')
const objects = [...content.matchAll(/<draw:object\b[^>]*xlink:href="\.\/([^"]+)"/g)].map((m) => m[1])
const frames = content.match(/<draw:frame\b[\s\S]*?<\/draw:frame>/g) ?? []
const images = (content.match(/<draw:image\b/g) ?? []).length
const previews = frames.filter((f) => f.includes('<draw:object') && f.includes('<draw:image')).length
console.log(
  'objek tersemat:',
  objects.length,
  '| gambar:',
  images,
  '| gambar pratinjau di bingkai yang sama dengan objek:',
  previews,
)

for (const name of objects) {
  const xml = await zip.file(`${name}/content.xml`)?.async('string')
  if (!xml) {
    console.log(`${name}: bukan objek grafik`)
    continue
  }
  const cls = xml.match(/<chart:chart\b[^>]*chart:class="([^"]+)"/)?.[1]
  const title = xml.match(/<chart:title\b[\s\S]*?<\/chart:title>/)?.[0].replace(/<[^>]+>/g, '')
  const series = (xml.match(/<chart:series\b/g) ?? []).length
  const ranges = [...xml.matchAll(/chart:values-cell-range-address="([^"]+)"/g)].map((m) => m[1])
  const horizontal =
    /chart:vertical="true"/.test((await zip.file(`${name}/styles.xml`)?.async('string')) ?? '') ||
    /chart:vertical="true"/.test(xml)
  console.log(
    `${name}: jenis ${cls}${cls === 'chart:bar' ? (horizontal ? ' (mendatar)' : ' (tegak)') : ''}; judul "${title}"; seri ${series}; rentang ${ranges.join(', ')}`,
  )
}
rmSync(profile, { recursive: true, force: true })
