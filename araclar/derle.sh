#!/usr/bin/env bash
# Her şeyi cikti/ klasörüne derler: GameBuddy, sahte verili deneme sürümü, tek oyunluk exe'ler ve DLL'ler.
# Kullanım: bash araclar/derle.sh [oyun...]   Oyun verilirse yalnızca onların tek sürümü yenilenir.
set -uo pipefail

KOK="$(cd "$(dirname "$0")/.." && pwd -W)"
CIKTI="$KOK/cikti"
hata=0

ozellik() { sed -n "s:.*<$2>\(.*\)</$2>.*:\1:p" "$KOK/src/oyunlar/$1/oyun.props"; }

yayinla() { # yayinla <çıktı klasörü> [msbuild ayarı...]
  local yer="$1" sonuc; shift
  sonuc="$(dotnet publish "$KOK/src/GameBuddy.csproj" -c Release -o "$CIKTI/$yer" "$@" 2>&1)" || hata=1
  grep -E ' (error|warning) ' <<<"$sonuc" | sort -u
  rm -rf "$KOK/src/bin" "$KOK/src/obj"
}

dll() { # dll <ad.dll>: kaynağı src/ortak/<ad>.c ya da src/oyunlar/<ad>/<ad>.c
  local ad="${1%.dll}" kaynak="$KOK/src/ortak/${1%.dll}.c"
  [ -f "$kaynak" ] || kaynak="$KOK/src/oyunlar/$ad/$ad.c"
  gcc -O2 -Wall -shared -static -s -o "$CIKTI/dll/$1" "$kaynak" -luser32 || hata=1
}

mkdir -p "$CIKTI/dll"
if [ $# -eq 0 ]; then
  rm -rf "$CIKTI/hub" "$CIKTI/deneme" "$CIKTI/tek" "$CIKTI/dll"
  mkdir -p "$CIKTI/dll"
  yayinla hub
  yayinla deneme -p:Onizleme=1
  set -- $(ls "$KOK/src/oyunlar")
fi
for ad in $(for id in "$@"; do ozellik "$id" Dll; done | sort -u); do dll "$ad"; done
for id in "$@"; do yayinla "tek/$id" -p:Tek="$id"; done

[ $hata -eq 0 ] && echo "Derlendi: $# oyun" || echo "HATA: derleme tamamlanmadı"
exit $hata
