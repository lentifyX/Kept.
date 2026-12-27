import ExcelJS from 'exceljs'
import { addCharts, type ChartSpec } from './chartXml'

// Data sintetis, bukan data keuangan asli.
const rows = [
  { pos: 'Makan', budget: 1_500_000, realisasi: 1_250_000.5 },
  { pos: 'Transportasi', budget: 500_000, realisasi: 450_000 },
  { pos: 'Tagihan', budget: 800_000, realisasi: 800_000 },
  { pos: 'Hiburan', budget: 200_000, realisasi: 300_000 },
]
const RUPIAH = '"Rp" #,##0.00'

export async function buildWorkbook(): Promise<Uint8Array> {
  const wb = new ExcelJS.Workbook()
  const ws = wb.addWorksheet('Ringkasan')
  ws.columns = [
    { header: 'Pos', key: 'pos', width: 16 },
    { header: 'Budget', key: 'budget', width: 18, style: { numFmt: RUPIAH } },
    { header: 'Realisasi', key: 'realisasi', width: 18, style: { numFmt: RUPIAH } },
  ]
  ws.addRows(rows)
  ws.getRow(1).font = { bold: true }

  const last = rows.length + 1
  const categories = { ref: `'Ringkasan'!$A$2:$A$${last}`, values: rows.map((r) => r.pos) }
  const charts: ChartSpec[] = [
    {
      type: 'pie',
      title: 'Pengeluaran per pos',
      categories,
      series: [
        {
          name: 'Realisasi',
          nameRef: "'Ringkasan'!$C$1",
          ref: `'Ringkasan'!$C$2:$C$${last}`,
          values: rows.map((r) => r.realisasi),
        },
      ],
      numFmt: RUPIAH,
      anchor: { fromCol: 4, fromRow: 0, toCol: 11, toRow: 16 },
    },
    {
      type: 'bar',
      title: 'Budget vs realisasi',
      categories,
      series: [
        {
          name: 'Budget',
          nameRef: "'Ringkasan'!$B$1",
          ref: `'Ringkasan'!$B$2:$B$${last}`,
          values: rows.map((r) => r.budget),
        },
        {
          name: 'Realisasi',
          nameRef: "'Ringkasan'!$C$1",
          ref: `'Ringkasan'!$C$2:$C$${last}`,
          values: rows.map((r) => r.realisasi),
        },
      ],
      numFmt: '#,##0',
      anchor: { fromCol: 4, fromRow: 17, toCol: 11, toRow: 33 },
    },
  ]

  const base = await wb.xlsx.writeBuffer()
  return addCharts(base as ArrayBuffer, charts)
}
