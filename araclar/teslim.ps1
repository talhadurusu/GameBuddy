$d=Split-Path $PSScriptRoot; $S="$d\cikti\gb_out"
$mp=Get-ChildItem "$env:ProgramData\Microsoft\Windows Defender\Platform\*\MpCmdRun.exe" | Sort-Object FullName | Select-Object -Last 1 -ExpandProperty FullName
& $mp -Scan -ScanType 3 -File $S -DisableRemediation | Select-Object -Last 1 | % { $_ -replace '.*\\','' }; $c=$LASTEXITCODE; "cikis=$c"; if($c -ne 0){return}
$m0=@(@("$S\hub\GameBuddy.exe",$d),@("$S\hub\WebView2Loader.dll",$d))
foreach($l in Get-Content "$PSScriptRoot\paketler.txt"){ if(!$l){continue}; $id,$exe,$yer,$dll=$l.Split('|'); $t="$d\Tekil\$yer"; New-Item -ItemType Directory -Force $t | Out-Null
 $m0+=,@("$S\$id\$exe.exe",$t); $m0+=,@("$S\$id\WebView2Loader.dll",$t); if($dll){ $m0+=,@("$S\$dll",$d); $m0+=,@("$S\$dll",$t) } }
foreach($m in $m0){
 $to=Join-Path $m[1] (Split-Path $m[0] -Leaf); if((Test-Path $to) -and (Get-FileHash $m[0]).Hash -eq (Get-FileHash $to).Hash){continue}
 Remove-Item "$to.eski" -ErrorAction SilentlyContinue; try{ Copy-Item $m[0] $to -Force -ErrorAction Stop }catch{ Rename-Item -LiteralPath $to "$(Split-Path $to -Leaf).eski"; Copy-Item $m[0] $to }
 "$($to.Substring($d.Length+1)) ayni: " + ((Get-FileHash $m[0]).Hash -eq (Get-FileHash $to).Hash) }
& $mp -Scan -ScanType 3 -File $d -DisableRemediation | Select-Object -Last 1; "D cikis=$LASTEXITCODE"
Get-ChildItem $d -Recurse -Filter *.eski | % FullName; Get-Process GameBuddy -ErrorAction SilentlyContinue | % { "acik GameBuddy $($_.Id)" }
