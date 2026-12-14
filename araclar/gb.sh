# paketler.txt: id|exe adi|Tekil klasoru|dll (varsa; kaynagi oyunlar/<ad>.c)
K="$(cd "$(dirname "$0")/.." && pwd -W)"; S="$K/cikti"; N="$K/src"; cd "$N"
rm -rf "$S/gb_pv" "$S/gb_out"; mkdir -p "$S/gb_out"
b(){ dotnet publish -c Release "$@" 2>&1 | grep -E 'error|warning' | sort -u; rm -rf bin obj; }
b -p:Onizleme=1 -o "$S/gb_pv"; b -o "$S/gb_out/hub"
while IFS='|' read -r id exe yer dll; do [ -z "$id" ] && continue; b -p:Tek=$id -o "$S/gb_out/$id"
 [ -n "$dll" ] && [ ! -f "$S/gb_out/$dll" ] && gcc -O2 -Wall -Wno-misleading-indentation -shared -static -s -o "$S/gb_out/$dll" "oyunlar/${dll%.dll}.c" -luser32 2>&1 | grep -E 'error|warning'; done < <(tr -d '\r' < "$K/araclar/paketler.txt")
ls "$S/gb_out"
