# Geliştirme

Kodla ilgilenenler için. Programı kullanmak için [README](../README.md) yeterli.

## Oyunlar ve yöntemleri

| Oyun | Klasör | Yöntem | Durum |
|---|---|---|---|
| The Outer Worlds 2 | `tow2` | DLL | Bitti |
| Mirror's Edge Catalyst | `mec` | Bellek | Bitti |
| The Witcher 3 | `wit3` | Oyunun komut kapısı | Gerçek oyunda denenmedi |
| Nivalis Nights | `niv` | DLL (Unity) | Gerçek oyunda denenmedi |
| S.T.A.L.K.E.R. 2 | `st2` | DLL (Unreal) | Gerçek oyunda denenmedi |
| Deus Ex: Mankind Divided | `dxmd` | Bellek | Gerçek kayıtta denenmedi |
| Silent Hill 2 | `sh2` | Unreal | Gerçek kayıtta denenmedi |
| Echoes of the End | `echo` | Unreal | Gerçek kayıtta denenmedi |
| Skyrim Special Edition | `sky` | Bellek | Gerçek kayıtta denenmedi |
| Shadow of the Tomb Raider | `sotr` | Bellek | Gerçek kayıtta denenmedi |
| Cyberpunk 2077 | `cp77` | REDengine | Gerçek kayıtta denenmedi |
| CONTROL Resonant | `ctrl` | Bellek | Gerçek kayıtta denenmedi |
| R.E.P.O. | `repo` | Unity | Gerçek kayıtta denenmedi |
| Schedule I | `sch1` | Unity | Gerçek kayıtta denenmedi |
| Sin Spire | `sin` | Unreal | Gerçek kayıtta denenmedi |
| INDUSTRIA 2 Playtest | `ind` | Unreal | Gerçek kayıtta denenmedi |
| Militsioner Demo | `mil` | Unreal | Gerçek kayıtta denenmedi |
| The Boss Gangster | `tbg` | Unity | Gerçek oyunda denenmedi |
| How to Fish | `htf` | Unity | Gerçek oyunda denenmedi |
| SurrounDead | `sd` | Unreal | Gerçek kayıtta denenmedi |
| DREADMOOR | `drm` | Unreal | Gerçek oyunda denenmedi |
| Quarantine Zone: The Last Check | `qz` | Unreal | Gerçek oyunda denenmedi |

## Klasörler

```
src/                uygulama (C# WPF + WebView2)
  ortak/            oyunların paylaştığı okuyucular: bellek, Unreal, Unity, REDengine
  oyunlar/<id>/     bir oyunun her şeyi: C# paketi, sayfa, sahne, stil, eşya listesi, DLL kaynağı
  web/              ortak arayüz
test/               oyun açmadan çalışan testler
  sahte/            sahte oyun süreçleri
  sayfa/            sayfa denetimi (gizli Chrome)
araclar/            derleme ve teslim
  cozumleme/        yeni oyun incelerken kullanılan okuyucular
docs/               bu belge ve README görselleri
cikti/, Tekil/      derlenmiş dosyalar (depoya girmez)
```

## Derleme

Gerekenler: Windows, .NET 10 SDK, mingw gcc, Git Bash.

```
bash araclar/derle.sh                                      # hepsi; tek oyun için: derle.sh mil
powershell -ExecutionPolicy Bypass -File araclar/teslim.ps1  # tara, kopyala, yeniden tara, GameBuddy.zip yap
```

## Test

```
bash test/calistir.sh                # bellek ve DLL kodu, sahte süreçlere karşı
python test/sayfa/denet.py hepsi     # bütün sayfalar; PC ve telefon, üç dil
python test/sayfa/kare.py mil 1,2,3  # bir sahnenin kareleri
python test/sayfa/tanitim.py         # README görsellerini üç dilde yeniden çeker (docs/gorsel)
```

## Yeni oyun eklemek

1. `src/oyunlar/<id>/` klasörünü aç:
   - `oyun.props`: ad, exe adı, `Tekil` klasörü, varsa DLL
   - `<Id>.cs`: `Pack` (ya da `BellekPaket`, `UePaket`) alt sınıfı
   - `NN-<id>.js` ve `NN-<id>-sahne.js`: sayfa (`paket({...})`) ve sahne; kütüphane kategorisi `tur: ['rpg', 'nis']` satırıdır (seçenekler `src/web/88-kategori.js` içinde); `NN` yükleme sırasıdır
2. `src/Hub.cs` içindeki `Oyunlar` listesine bir satır ekle.
3. `test/sayfa/sahte.json` dosyasına örnek durum ekle, sonra denetimi çalıştır.

Biçim kuralları `.editorconfig`, `.prettierrc.json` ve `.clang-format` dosyalarında.
