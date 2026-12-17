# SurrounDead esya listesi: esyalar.py'nin urettigi esyalar_ham.txt dosyasindan oyun paketinin gomulu listesini yazar
# (src/oyunlar/sd/sd_esya.txt). Satir: tur|alt (tur metin anahtari)|ad|asset yolu (DataAssets'e gore, uzantisiz)|en cok
# Kullanim: python sd_liste.py <esyalar_ham.txt> <sd_esya.txt>
import re
import sys

# klasor on eki -> tur. Uzun on ek once gelir
TUR = [
    ("Weapons/Melee", "mel"),
    ("Weapons", "wea"),
    ("Attachments/Ammo", "amm"),
    ("Attachments/Mags", "amm"),
    ("Attachments/Equipment", "clo"),
    ("Attachments", "att"),
    ("Equipment/Backpacks", "bag"),
    ("Equipment/Container", "bag"),
    ("Equipment/Tools", "oth"),
    ("Equipment/Flashlight", "oth"),
    ("Equipment/Binoculars", "oth"),
    ("Equipment", "clo"),
    ("Consumables/Medical", "med"),
    ("Consumables", "foo"),
    ("CraftingMaterials", "mat"),
    ("Buildable", "bld"),
    ("Keycards", "key"),
    ("Currency", "oth"),
    ("Other", "oth"),
]
YIGIN_ENCOK = 999  # komut: sira * 1000 + adet
CAGRI_ENCOK = 20  # bir eklemede en cok bu kadar yigin


def tur(klasor):
    for on, t in TUR:
        if klasor == on or klasor.startswith(on + "/"):
            return t
    raise SystemExit("tur yok: " + klasor)


def oku(yol):
    satir = []
    for l in open(yol, encoding="utf-8"):
        if l.startswith("#") or not l.strip():
            continue
        c = l.rstrip("\n").split("\t")
        if len(c) < 15 or c[14] != "N":
            continue
        ad = c[2].strip()
        if len(ad) > 1 and ad[0] == ad[-1] and ad[0] in "'\"":
            ad = ad[1:-1]
        rel = c[0].split("/Inventory/Items/DataAssets/")[1].split(".")[0]
        klasor, _, nm = rel.rpartition("/")
        yigin = int(c[7]) if c[7].strip().isdigit() else 1
        satir.append([tur(klasor), ad, rel, nm, max(1, yigin)])
    return satir


def main():
    satir = oku(sys.argv[1])
    sayi = {}
    for s in satir:
        sayi[s[1]] = sayi.get(s[1], 0) + 1
    cikti = []
    for t, ad, rel, nm, yigin in sorted(satir, key=lambda s: (s[0], s[1].lower(), s[3])):
        if sayi[ad] > 1:  # ayni gorunen ad: varlik adini ekle (arama da bulur)
            ad = f"{ad} ({re.sub(r'^DA_', '', nm)})"
        if "|" in ad or "|" in rel:
            raise SystemExit("ayirici: " + ad)
        cikti.append(f"{t}|sd_k_{t}|{ad}|{rel}|{min(YIGIN_ENCOK, CAGRI_ENCOK * yigin)}")
    open(sys.argv[2], "w", encoding="utf-8", newline="\n").write("\n".join(cikti) + "\n")
    print(len(cikti), "esya")


main()
