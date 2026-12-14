# cikti/ klasörünü Defender ile tarar, temizse exe ve DLL'leri yerlerine kopyalar, sonra yeniden tarar
# ve arkadaşlara verilecek cikti\GameBuddy.zip dosyasını yapar.
# Açık bir program varsa eskisi .eski adıyla kenara alınır.
$kok = Split-Path $PSScriptRoot
$cikti = "$kok\cikti"
$tarayici = Get-ChildItem "$env:ProgramData\Microsoft\Windows Defender\Platform\*\MpCmdRun.exe" |
    Sort-Object FullName | Select-Object -Last 1 -ExpandProperty FullName

function Test-Temiz($klasor) {
    & $tarayici -Scan -ScanType 3 -File $klasor -DisableRemediation | Select-Object -Last 1 | Out-Host
    return $LASTEXITCODE -eq 0
}

function Copy-Dosya($kaynak, $klasor) {
    $hedef = Join-Path $klasor (Split-Path $kaynak -Leaf)
    $ozet = (Get-FileHash -LiteralPath $kaynak).Hash
    if ((Test-Path -LiteralPath $hedef) -and $ozet -eq (Get-FileHash -LiteralPath $hedef).Hash) { return }
    Remove-Item -LiteralPath "$hedef.eski" -ErrorAction SilentlyContinue
    try { Copy-Item -LiteralPath $kaynak $hedef -Force -ErrorAction Stop }
    catch {
        Rename-Item -LiteralPath $hedef "$(Split-Path $hedef -Leaf).eski"
        Copy-Item -LiteralPath $kaynak $hedef -ErrorAction Stop
    }
    if ($ozet -ne (Get-FileHash -LiteralPath $hedef).Hash) { throw "Kopya farklı: $hedef" }
    "Yenilendi: $($hedef.Substring($kok.Length + 1))"
}

$ErrorActionPreference = 'Stop'
if (-not (Test-Temiz $cikti)) { Write-Output 'Tarama temiz değil, kopyalanmadı.'; exit 1 }

Get-ChildItem "$cikti\hub\*" -Include *.exe, *.dll | ForEach-Object { Copy-Dosya $_.FullName $kok }
foreach ($oyun in Get-ChildItem "$kok\src\oyunlar" -Directory) {
    $bilgi = ([xml](Get-Content "$($oyun.FullName)\oyun.props" -Raw -Encoding UTF8)).Project.PropertyGroup
    $hedef = "$kok\Tekil\$($bilgi.Klasor)"
    New-Item -ItemType Directory -Force $hedef | Out-Null
    Get-ChildItem "$cikti\tek\$($oyun.Name)\*" -Include *.exe, *.dll | ForEach-Object { Copy-Dosya $_.FullName $hedef }
    if ($bilgi.Dll) {
        Copy-Dosya "$cikti\dll\$($bilgi.Dll)" $kok
        Copy-Dosya "$cikti\dll\$($bilgi.Dll)" $hedef
    }
}

if (-not (Test-Temiz $kok)) { exit 1 }
Compress-Archive -Path "$kok\*.exe", "$kok\*.dll" -DestinationPath "$cikti\GameBuddy.zip" -Force
Get-ChildItem $kok -Recurse -Filter *.eski | ForEach-Object { "Eski dosya duruyor: $($_.FullName)" }
Get-Process GameBuddy -ErrorAction SilentlyContinue | ForEach-Object { "Açık GameBuddy: $($_.Id)" }
