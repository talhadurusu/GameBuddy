K="$(cd "$(dirname "$0")/.." && pwd -W)"; S="$K/cikti"; N="$K/src"; cd "$N"
rm -rf "$S/gb_pv" "$S/gb_out"; mkdir -p "$S/gb_out"
b(){ dotnet publish -c Release "$@" 2>&1 | grep -E 'error|warning' | sort -u; rm -rf bin obj; }
b -p:Onizleme=1 -o "$S/gb_pv"; b -o "$S/gb_out/hub"; b -p:Tek=tow2 -o "$S/gb_out/tow2"; b -p:Tek=mec -o "$S/gb_out/mec"; b -p:Tek=wit3 -o "$S/gb_out/wit3"; b -p:Tek=niv -o "$S/gb_out/niv"
gcc -O2 -Wall -Wno-misleading-indentation -shared -static -s -o "$S/gb_out/tow2.dll" oyunlar/tow2.c -luser32 2>&1 | grep -E 'error|warning'
gcc -O2 -Wall -Wno-misleading-indentation -shared -static -s -o "$S/gb_out/niv.dll" oyunlar/niv.c -luser32 2>&1 | grep -E 'error|warning'
