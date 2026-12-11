Add-Type -AssemblyName System.Drawing
$srcPath = "C:\Users\HP\Desktop\Smart_Campus\web\src\assets\logo-original.png"
$raw = New-Object System.Drawing.Bitmap $srcPath
$src = New-Object System.Drawing.Bitmap $raw.Width, $raw.Height, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$g0 = [System.Drawing.Graphics]::FromImage($src)
$g0.DrawImage($raw, 0, 0, $raw.Width, $raw.Height)
$g0.Dispose()
$raw.Dispose()

function Save-FloodCrop {
  param($source, $rect, $outPath, $targetW)

  $crop = $source.Clone($rect, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $w = $crop.Width; $h = $crop.Height

  # Flood-fill the outer background from every border pixel, treating light pixels
  # (lum >= 236) as connected background. Interior whites are left intact.
  $isBg = New-Object bool[] ($w * $h)
  $stack = New-Object System.Collections.Generic.Stack[int]
  $push = { param($x, $y) $idx = $y * $w + $x; if (-not $isBg[$idx]) { $p = $crop.GetPixel($x, $y); if ((($p.R + $p.G + $p.B) / 3) -ge 236) { $isBg[$idx] = $true; $stack.Push($idx) } } }
  for ($x = 0; $x -lt $w; $x++) { & $push $x 0; & $push $x ($h - 1) }
  for ($y = 0; $y -lt $h; $y++) { & $push 0 $y; & $push ($w - 1) $y }

  while ($stack.Count -gt 0) {
    $idx = $stack.Pop()
    $x = $idx % $w; $y = [int][Math]::Floor($idx / $w)
    if ($x -gt 0) { & $push ($x - 1) $y }
    if ($x -lt $w - 1) { & $push ($x + 1) $y }
    if ($y -gt 0) { & $push $x ($y - 1) }
    if ($y -lt $h - 1) { & $push $x ($y + 1) }
  }

  # Apply alpha + premultiply on a byte buffer for speed.
  $bd = $crop.LockBits((New-Object System.Drawing.Rectangle 0, 0, $w, $h), [System.Drawing.Imaging.ImageLockMode]::ReadWrite, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $bytes = $bd.Stride * $h
  $buffer = New-Object byte[] $bytes
  [System.Runtime.InteropServices.Marshal]::Copy($bd.Scan0, $buffer, 0, $bytes)

  for ($y = 0; $y -lt $h; $y++) {
    $rowStart = $y * $bd.Stride
    for ($x = 0; $x -lt $w; $x++) {
      if (-not $isBg[$y * $w + $x]) { continue }
      $i = $rowStart + $x * 4
      $buffer[$i] = 0; $buffer[$i + 1] = 0; $buffer[$i + 2] = 0; $buffer[$i + 3] = 0
    }
  }
  [System.Runtime.InteropServices.Marshal]::Copy($buffer, 0, $bd.Scan0, $bytes)
  $crop.UnlockBits($bd)

  $finalH = [int][Math]::Round($h * $targetW / $w)
  $final = New-Object System.Drawing.Bitmap $targetW, $finalH, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $fg = [System.Drawing.Graphics]::FromImage($final)
  $fg.Clear([System.Drawing.Color]::Transparent)
  $fg.CompositingMode = [System.Drawing.Drawing2D.CompositingMode]::SourceCopy
  $fg.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $fg.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $fg.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $fg.DrawImage($crop, (New-Object System.Drawing.Rectangle 0, 0, $targetW, $finalH), (New-Object System.Drawing.Rectangle 0, 0, $w, $h), [System.Drawing.GraphicsUnit]::Pixel)
  $fg.Dispose()
  $crop.Dispose()
  $final.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  "saved $outPath ${targetW}x${finalH}"
  $final.Dispose()
}

# Emblem only: detected bounds x=1432..2568 y=1464..2024 + 16px padding.
Save-FloodCrop $src (New-Object System.Drawing.Rectangle (1432 - 16), (1464 - 16), (2568 - 1432 + 32), (2024 - 1464 + 32)) "$PWD\src\assets\logo.png" 512

$src.Dispose()
