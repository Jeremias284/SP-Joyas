# SP Joyas — Achica y optimiza fotos con el motor de imágenes de Windows (WIC).
# Lo usa importar-fotos.js; no hace falta ejecutarlo a mano.
# Recibe un JSON con [{ "src": "...", "dst": "..." }] y genera JPG de máximo $Max px.
param([string]$Lista, [int]$Max = 1000, [int]$Calidad = 80)

Add-Type -AssemblyName PresentationCore
$trabajos = Get-Content -Raw -Encoding UTF8 $Lista | ConvertFrom-Json

foreach ($t in $trabajos) {
  $fs = $null
  try {
    $fs = [System.IO.File]::OpenRead($t.src)
    $dec = [System.Windows.Media.Imaging.BitmapDecoder]::Create($fs,
      [System.Windows.Media.Imaging.BitmapCreateOptions]::PreservePixelFormat,
      [System.Windows.Media.Imaging.BitmapCacheOption]::OnLoad)
    $frame = $dec.Frames[0]

    # Rotación guardada por el celular (EXIF "Orientation")
    $orient = 1
    try {
      $q = $frame.Metadata.GetQuery("/app1/ifd/{ushort=274}")
      if ($q) { $orient = [int]$q }
    } catch { }

    $escala = [Math]::Min(1.0, $Max / [Math]::Max($frame.PixelWidth, $frame.PixelHeight))
    $grupo = New-Object System.Windows.Media.TransformGroup
    $grupo.Children.Add((New-Object System.Windows.Media.ScaleTransform($escala, $escala)))
    switch ($orient) {
      3 { $grupo.Children.Add((New-Object System.Windows.Media.RotateTransform(180))) }
      6 { $grupo.Children.Add((New-Object System.Windows.Media.RotateTransform(90))) }
      8 { $grupo.Children.Add((New-Object System.Windows.Media.RotateTransform(270))) }
    }
    $img = New-Object System.Windows.Media.Imaging.TransformedBitmap($frame, $grupo)
    $img = New-Object System.Windows.Media.Imaging.FormatConvertedBitmap($img, [System.Windows.Media.PixelFormats]::Bgr24, $null, 0)

    $enc = New-Object System.Windows.Media.Imaging.JpegBitmapEncoder
    $enc.QualityLevel = $Calidad
    $enc.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($img))
    [System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName($t.dst)) | Out-Null
    $out = [System.IO.File]::Create($t.dst)
    $enc.Save($out)
    $out.Close()
    Write-Output ("OK`t" + $t.dst)
  } catch {
    Write-Output ("ERROR`t" + $t.src + "`t" + $_.Exception.Message)
  } finally {
    if ($fs) { $fs.Close() }
  }
}
