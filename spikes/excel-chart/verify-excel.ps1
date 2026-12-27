# Verifikasi di Microsoft Excel lewat COM: grafik asli, terhubung ke sel, dan dapat diedit.
$ErrorActionPreference = 'Stop'
$out = Join-Path $PSScriptRoot 'out'
$file = Join-Path $out 'kept-grafik.xlsx'
$edited = Join-Path $out 'kept-grafik-diedit.xlsx'
$types = @{ 5 = 'xlPie'; 57 = 'xlBarClustered'; -4120 = 'xlDoughnut'; 51 = 'xlColumnClustered' }

$x = New-Object -ComObject Excel.Application
$x.Visible = $false
$x.DisplayAlerts = $false
try {
  $wb = $x.Workbooks.Open($file)
  $ws = $wb.Worksheets.Item(1)
  $n = $ws.ChartObjects().Count
  "Lembar: $($ws.Name); jumlah grafik: $n"
  for ($i = 1; $i -le $n; $i++) {
    $c = $ws.ChartObjects($i).Chart
    $t = if ($c.HasTitle) { $c.ChartTitle.Text } else { '-' }
    "Grafik ${i}: jenis $($types[[int]$c.ChartType]) ($($c.ChartType)); judul '$t'; seri $($c.SeriesCollection().Count)"
    for ($s = 1; $s -le $c.SeriesCollection().Count; $s++) {
      "  seri ${s}: $($c.SeriesCollection($s).Formula)"
    }
  }

  [void]$ws.ChartObjects(1).Chart.Export((Join-Path $out 'asli-grafik-1.png'))
  [void]$ws.ChartObjects(2).Chart.Export((Join-Path $out 'asli-grafik-2.png'))

  # Ubah data sumber: grafik harus mengikuti nilai sel baru.
  $ws.Range('C2').Value2 = 2000000
  $pie = $ws.ChartObjects(1).Chart
  $pie.Refresh()
  "Nilai pertama seri lingkaran setelah C2 diubah: $(@($pie.SeriesCollection(1).Values)[0])"

  # Edit grafik: judul dan jenis.
  $pie.ChartTitle.Text = 'Diedit di Excel'
  $bar = $ws.ChartObjects(2).Chart
  $bar.ChartType = 51
  "Setelah diedit: judul '$($pie.ChartTitle.Text)', jenis grafik 2 $($types[[int]$bar.ChartType])"

  [void]$pie.Export((Join-Path $out 'excel-grafik-1.png'))
  [void]$bar.Export((Join-Path $out 'excel-grafik-2.png'))
  if (Test-Path $edited) { Remove-Item $edited }
  $wb.SaveAs($edited, 51)
  $wb.Close($false)

  $wb2 = $x.Workbooks.Open($edited)
  "Dibuka ulang setelah disimpan: $($wb2.Worksheets.Item(1).ChartObjects().Count) grafik"
  $wb2.Close($false)
}
finally {
  $x.Quit()
  [void][Runtime.InteropServices.Marshal]::ReleaseComObject($x)
}
