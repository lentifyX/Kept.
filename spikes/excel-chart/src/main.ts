import { buildWorkbook } from './buildWorkbook'

const button = document.querySelector<HTMLButtonElement>('#buat')!
const status = document.querySelector<HTMLParagraphElement>('#status')!

button.addEventListener('click', async () => {
  status.textContent = `Membuat (online: ${navigator.onLine})...`
  try {
    const bytes = await buildWorkbook()
    const blob = new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'kept-grafik.xlsx'
    a.click()
    status.textContent = `Selesai, ${bytes.length} byte (online: ${navigator.onLine})`
  } catch (e) {
    status.textContent = `Gagal: ${String(e)}`
  }
})
