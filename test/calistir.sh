#!/usr/bin/env bash
# Oyun açmadan, sahte süreçlere karşı testler. Önce: bash araclar/derle.sh
# Kullanım: bash test/calistir.sh [bellek dökümü klasörü]
#   Deus Ex ve Tomb Raider testleri o klasörde dxmd.bin ve sotr.bin ister (araclar/cozumleme/ortak/dokum.py üretir).
set -uo pipefail

KOK="$(cd "$(dirname "$0")/.." && pwd -W)"
CIKTI="$KOK/cikti/test"
DOKUM="${1:-}"
kalan=()

proje() { # proje <klasör> <ad>: test programını derler
  dotnet build "$KOK/test/$1/$2.csproj" -c Release -o "$CIKTI/$2" --nologo -v q 2>&1 | grep -E ' error ' | sort -u
  rm -rf "$KOK/test/$1/obj"
}

sahte() { gcc -O2 "${@:3}" -o "$CIKTI/$1" "$KOK/test/sahte/$2" -luser32 -lwinmm; }

dene() { # dene <ad> <komut...>: çıktıda KALDI ya da SORUN varsa başarısız sayar
  local ad="$1" sonuc; shift
  sonuc="$(cd "$CIKTI" && timeout 90 "$@" 2>&1)"
  if [ $? -ne 0 ] || grep -qE 'KALDI|SORUN|Exception' <<<"$sonuc"; then
    kalan+=("$ad"); echo "KALDI  $ad"; echo "$sonuc" | tail -25
  else
    echo "geçti  $ad ($(grep -ciE 'gecti|\bok\b' <<<"$sonuc") kontrol)"
  fi
}

mkdir -p "$CIKTI"
DIS="-Wl,--image-base,0x10000000"

proje niv NivTest
cp "$KOK/cikti/dll/niv.dll" "$CIKTI/NivTest/"
sahte NivTest/GameAssembly.dll sahte_niv.c -shared -DDLL
sahte NivTest/sahte_niv.exe sahte_niv.c -municode
dene niv dotnet NivTest/NivTest.dll "$CIKTI/NivTest/sahte_niv.exe"

proje bellek BellekTest
sahte sahte_ctrl.exe sahte_ctrl.c $DIS
dene ctrl dotnet BellekTest/BellekTest.dll Ctrl "$CIKTI/sahte_ctrl.exe" x "ygod:1:done yene:1:done yult:1:done yone:1:done ycur:100:y_cur yheal:0:done"
if [ -f "$DOKUM/dxmd.bin" ]; then
  sahte sahte_dx.exe sahte_dx.c $DIS
  dene dxmd dotnet BellekTest/BellekTest.dll Dxmd "$CIKTI/sahte_dx.exe" "$DOKUM/dxmd.bin" "dgod:1:done dmoney:500:changed dpraxis:2:changed"
fi
if [ -f "$DOKUM/sotr.bin" ]; then
  sahte sahte_sotr.exe sahte_sotr.c $DIS
  dene sotr dotnet BellekTest/BellekTest.dll Sotr "$CIKTI/sahte_sotr.exe" "$DOKUM/sotr.bin" "lgod:1:done lammo:1:done lone:1:done lheal:0:done"
fi

proje mec MecTest
sahte MirrorsEdgeCatalyst.exe sahte_mec.c -Wl,--disable-dynamicbase,--image-base,0x140000000
(cd "$CIKTI" && ./MirrorsEdgeCatalyst.exe ok mec_gunluk.txt &) # testin sonunda MecTest kapatır
sleep 1
dene mec dotnet MecTest/MecTest.dll

proje wit3 Wit3Test
dene wit3 dotnet Wit3Test/Wit3Test.dll "C:/Windows/System32/cmd.exe" # kopyası witcher3.exe yerine geçer, çalıştırılmaz

[ ${#kalan[@]} -eq 0 ] && echo "TAMAM" || { echo "KALDI: ${kalan[*]}"; exit 1; }
