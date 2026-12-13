$d=Split-Path $PSScriptRoot; $S="$d\cikti\gb_out"
$mp=Get-ChildItem "$env:ProgramData\Microsoft\Windows Defender\Platform\*\MpCmdRun.exe" | Sort-Object FullName | Select-Object -Last 1 -ExpandProperty FullName
& $mp -Scan -ScanType 3 -File $S -DisableRemediation | Select-Object -Last 1 | % { $_ -replace '.*\\','' }; $c=$LASTEXITCODE; "cikis=$c"; if($c -ne 0){return}
$t1="$d\Tekil\The Outer Worlds 2"; $t2="$d\Tekil\Mirrors Edge Catalyst"; $t3="$d\Tekil\The Witcher 3"; $t4="$d\Tekil\Nivalis Nights"; New-Item -ItemType Directory -Force $t3,$t4 | Out-Null
foreach($m in @(@("$S\hub\GameBuddy.exe",$d),@("$S\hub\WebView2Loader.dll",$d),@("$S\tow2.dll",$d),@("$S\tow2\TOW2Trainer.exe",$t1),@("$S\tow2\WebView2Loader.dll",$t1),@("$S\tow2.dll",$t1),@("$S\mec\MirrorsEdgeTrainer.exe",$t2),@("$S\mec\WebView2Loader.dll",$t2),@("$S\wit3\Witcher3Trainer.exe",$t3),@("$S\wit3\WebView2Loader.dll",$t3),@("$S\niv.dll",$d),@("$S\niv.dll",$t4),@("$S\niv\NivalisTrainer.exe",$t4),@("$S\niv\WebView2Loader.dll",$t4))){
 $to=Join-Path $m[1] (Split-Path $m[0] -Leaf); if((Test-Path $to) -and (Get-FileHash $m[0]).Hash -eq (Get-FileHash $to).Hash){continue}
 Remove-Item "$to.eski" -ErrorAction SilentlyContinue; try{ Copy-Item $m[0] $to -Force -ErrorAction Stop }catch{ Rename-Item -LiteralPath $to "$(Split-Path $to -Leaf).eski"; Copy-Item $m[0] $to }
 "$($to.Substring($d.Length+1)) ayni: " + ((Get-FileHash $m[0]).Hash -eq (Get-FileHash $to).Hash) }
& $mp -Scan -ScanType 3 -File $d -DisableRemediation | Select-Object -Last 1; "D cikis=$LASTEXITCODE"
Get-ChildItem $d -Recurse -Filter *.eski | % FullName; Get-Process GameBuddy -ErrorAction SilentlyContinue | % { "acik GameBuddy $($_.Id)" }
