# GameBuddy

Tek kişilik oyunlar için hepsi bir arada trainer. *by Kazumayus*

Her oyun ayrı bir paket: kendi rengi, sahnesi, geçişi ve sesi var. Arayüz Türkçe, İngilizce ve Hollandaca; telefondan da kontrol edilebilir.

## Oyunlar

| Oyun | Yöntem | Durum |
|---|---|---|
| The Outer Worlds 2 | DLL | Bitti |
| Mirror's Edge Catalyst | Bellek | Bitti |
| The Witcher 3 | Oyunun komut kapısı | Gerçek oyunda denenmedi |
| Nivalis Nights | DLL (Unity) | Gerçek oyunda denenmedi |

## Derleme

Gerekenler: Windows, .NET 10 SDK, mingw gcc, WebView2 Runtime.

```
bash araclar/gb.sh
powershell -ExecutionPolicy Bypass -File araclar/teslim.ps1
```

İlk komut her şeyi `cikti` klasörüne derler. İkincisi dosyaları Defender ile tarar ve yerlerine kopyalar.

## Klasörler

- `src`: uygulama (C# WPF + WebView2)
- `src/oyunlar`: oyun paketleri
- `src/web`: arayüz, sahneler ve sesler
- `src/test`: sahte oyunlar
- `araclar`: derleme, teslim ve test betikleri
