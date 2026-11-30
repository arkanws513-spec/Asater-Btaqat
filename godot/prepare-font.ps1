$ErrorActionPreference = 'Stop'
$fontDir = Join-Path $PSScriptRoot 'fonts'
$fontPath = Join-Path $fontDir 'NotoSansArabic.ttf'
$licensePath = Join-Path $fontDir 'OFL.txt'
$fontUrl = 'https://raw.githubusercontent.com/google/fonts/main/ofl/notosansarabic/NotoSansArabic%5Bwdth%2Cwght%5D.ttf'
$licenseUrl = 'https://raw.githubusercontent.com/google/fonts/main/ofl/notosansarabic/OFL.txt'
$expectedSha256 = '63111B5B2E074DD48CC67692E0A2726D86EE94C1C37FE8598257B7B4E87E869E'
New-Item -ItemType Directory -Path $fontDir -Force | Out-Null
if (-not (Test-Path $fontPath) -or (Get-FileHash $fontPath -Algorithm SHA256).Hash -ne $expectedSha256) {
    Invoke-WebRequest -Uri $fontUrl -OutFile $fontPath -TimeoutSec 60
}
$actualSha256 = (Get-FileHash $fontPath -Algorithm SHA256).Hash
if ($actualSha256 -ne $expectedSha256) { throw 'Noto Sans Arabic font checksum mismatch.' }
if (-not (Test-Path $licensePath)) { Invoke-WebRequest -Uri $licenseUrl -OutFile $licensePath -TimeoutSec 30 }
Write-Output 'Noto Sans Arabic is ready.'