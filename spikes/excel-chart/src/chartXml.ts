// Spike SRS 9.11 butir 2: menyisipkan grafik Excel asli (DrawingML) ke berkas .xlsx.
import JSZip from 'jszip'

export type Series = { name: string; nameRef: string; ref: string; values: number[] }
export type ChartSpec = {
  type: 'pie' | 'bar'
  title: string
  categories: { ref: string; values: string[] }
  series: Series[]
  numFmt: string
  anchor: { fromCol: number; fromRow: number; toCol: number; toRow: number }
}

const NS_C = 'http://schemas.openxmlformats.org/drawingml/2006/chart'
const NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main'
const NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const NS_XDR = 'http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing'
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

function strCache(values: string[]) {
  return `<c:strCache><c:ptCount val="${values.length}"/>${values
    .map((v, i) => `<c:pt idx="${i}"><c:v>${esc(v)}</c:v></c:pt>`)
    .join('')}</c:strCache>`
}

function numCache(values: number[], fmt: string) {
  return `<c:numCache><c:formatCode>${esc(fmt)}</c:formatCode><c:ptCount val="${values.length}"/>${values
    .map((v, i) => `<c:pt idx="${i}"><c:v>${v}</c:v></c:pt>`)
    .join('')}</c:numCache>`
}

function seriesXml(spec: ChartSpec, s: Series, i: number) {
  const tx = `<c:tx><c:strRef><c:f>${esc(s.nameRef)}</c:f>${strCache([s.name])}</c:strRef></c:tx>`
  const cat = `<c:cat><c:strRef><c:f>${esc(spec.categories.ref)}</c:f>${strCache(spec.categories.values)}</c:strRef></c:cat>`
  const val = `<c:val><c:numRef><c:f>${esc(s.ref)}</c:f>${numCache(s.values, spec.numFmt)}</c:numRef></c:val>`
  if (spec.type === 'pie') {
    // Persen satu desimal (SRS: label irisan memakai satu desimal).
    const dLbls =
      '<c:dLbls><c:numFmt formatCode="0.0%" sourceLinked="0"/><c:showLegendKey val="0"/><c:showVal val="0"/>' +
      '<c:showCatName val="0"/><c:showSerName val="0"/><c:showPercent val="1"/><c:showBubbleSize val="0"/>' +
      '<c:showLeaderLines val="1"/></c:dLbls>'
    return `<c:ser><c:idx val="${i}"/><c:order val="${i}"/>${tx}${dLbls}${cat}${val}</c:ser>`
  }
  return `<c:ser><c:idx val="${i}"/><c:order val="${i}"/>${tx}<c:invertIfNegative val="0"/>${cat}${val}</c:ser>`
}

export function chartXml(spec: ChartSpec) {
  const series = spec.series.map((s, i) => seriesXml(spec, s, i)).join('')
  const title =
    `<c:title><c:tx><c:rich><a:bodyPr/><a:p><a:r><a:t>${esc(spec.title)}</a:t></a:r></a:p></c:rich></c:tx>` +
    '<c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/>'
  const plot =
    spec.type === 'pie'
      ? `<c:pieChart><c:varyColors val="1"/>${series}<c:firstSliceAng val="0"/></c:pieChart>`
      : '<c:barChart><c:barDir val="bar"/><c:grouping val="clustered"/><c:varyColors val="0"/>' +
        `${series}<c:gapWidth val="80"/><c:axId val="5001"/><c:axId val="5002"/></c:barChart>` +
        '<c:catAx><c:axId val="5001"/><c:scaling><c:orientation val="maxMin"/></c:scaling><c:delete val="0"/>' +
        '<c:axPos val="l"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="out"/>' +
        '<c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="5002"/><c:crosses val="autoZero"/>' +
        '<c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx>' +
        '<c:valAx><c:axId val="5002"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/>' +
        `<c:axPos val="b"/><c:majorGridlines/><c:numFmt formatCode="${esc(spec.numFmt)}" sourceLinked="0"/>` +
        '<c:majorTickMark val="out"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="5001"/>' +
        '<c:crosses val="max"/><c:crossBetween val="between"/></c:valAx>'
  return (
    `${XML}<c:chartSpace xmlns:c="${NS_C}" xmlns:a="${NS_A}" xmlns:r="${NS_R}"><c:roundedCorners val="0"/>` +
    `<c:chart>${title}<c:plotArea><c:layout/>${plot}</c:plotArea>` +
    '<c:legend><c:legendPos val="r"/><c:overlay val="0"/></c:legend><c:plotVisOnly val="1"/>' +
    '<c:dispBlanksAs val="gap"/></c:chart></c:chartSpace>'
  )
}

function anchorXml(spec: ChartSpec, i: number) {
  const { fromCol, fromRow, toCol, toRow } = spec.anchor
  const pt = (tag: string, col: number, row: number) =>
    `<xdr:${tag}><xdr:col>${col}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${row}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:${tag}>`
  return (
    `<xdr:twoCellAnchor>${pt('from', fromCol, fromRow)}${pt('to', toCol, toRow)}` +
    `<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${i + 2}" name="Grafik ${i + 1}"/>` +
    '<xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm>' +
    `<a:graphic><a:graphicData uri="${NS_C}"><c:chart xmlns:c="${NS_C}" xmlns:r="${NS_R}" r:id="rId${i + 1}"/>` +
    '</a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>'
  )
}

/** Menambahkan grafik ke lembar pertama (xl/worksheets/sheet1.xml). */
export async function addCharts(xlsx: ArrayBuffer | Uint8Array, charts: ChartSpec[]): Promise<Uint8Array> {
  const zip = await JSZip.loadAsync(xlsx)
  const sheetPath = 'xl/worksheets/sheet1.xml'
  const sheetRelsPath = 'xl/worksheets/_rels/sheet1.xml.rels'

  charts.forEach((spec, i) => zip.file(`xl/charts/chart${i + 1}.xml`, chartXml(spec)))
  zip.file(
    'xl/drawings/drawing1.xml',
    `${XML}<xdr:wsDr xmlns:xdr="${NS_XDR}" xmlns:a="${NS_A}">${charts.map(anchorXml).join('')}</xdr:wsDr>`,
  )
  zip.file(
    'xl/drawings/_rels/drawing1.xml.rels',
    `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${charts
      .map(
        (_, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/chart" Target="../charts/chart${i + 1}.xml"/>`,
      )
      .join('')}</Relationships>`,
  )

  // Relasi lembar ke drawing, digabung dengan relasi yang mungkin sudah ada.
  const drawingRelId = 'rIdKeptDrawing1'
  const drawingRel = `<Relationship Id="${drawingRelId}" Type="${REL}/drawing" Target="../drawings/drawing1.xml"/>`
  const existingRels = await zip.file(sheetRelsPath)?.async('string')
  zip.file(
    sheetRelsPath,
    existingRels
      ? existingRels.replace('</Relationships>', `${drawingRel}</Relationships>`)
      : `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${drawingRel}</Relationships>`,
  )

  // <drawing> harus sebelum legacyDrawing, tableParts, dan extLst menurut skema.
  let sheet = await zip.file(sheetPath)!.async('string')
  if (!sheet.includes(`xmlns:r="${NS_R}"`))
    sheet = sheet.replace('<worksheet ', `<worksheet xmlns:r="${NS_R}" `)
  const drawingTag = `<drawing r:id="${drawingRelId}"/>`
  const before = [
    '<legacyDrawing',
    '<legacyDrawingHF',
    '<picture',
    '<oleObjects',
    '<controls',
    '<webPublishItems',
    '<tableParts',
    '<extLst',
    '</worksheet>',
  ]
    .map((t) => sheet.indexOf(t))
    .filter((n) => n >= 0)
  const at = Math.min(...before)
  sheet = sheet.slice(0, at) + drawingTag + sheet.slice(at)
  zip.file(sheetPath, sheet)

  let types = await zip.file('[Content_Types].xml')!.async('string')
  const overrides =
    '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>' +
    charts
      .map(
        (_, i) =>
          `<Override PartName="/xl/charts/chart${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>`,
      )
      .join('')
  types = types.replace('</Types>', `${overrides}</Types>`)
  zip.file('[Content_Types].xml', types)

  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE' })
}
