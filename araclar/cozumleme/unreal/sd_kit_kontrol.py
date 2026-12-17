# SdEsya.cs'deki set (kit) adlarinin sd_esya.txt'de bulundugunu denetler. Kullanim: python sd_kit_kontrol.py
import re
from pathlib import Path

D = Path(__file__).resolve().parents[3] / "src" / "oyunlar" / "sd"
kodlar = [l.split("|")[3] for l in (D / "sd_esya.txt").read_text(encoding="utf-8").splitlines() if l]
kit = (D / "SdEsya.cs").read_text(encoding="utf-8")
kit = kit[kit.index("Kits = ["):kit.index("];", kit.index("Kits = ["))]
eksik = []
for ad in sorted(set(re.findall(r'\("([A-Za-z0-9]+)", -?\d+\)', kit))):
    if not any(k.endswith("/DA_" + ad) for k in kodlar):
        eksik.append(ad)
print("EKSIK: " + ", ".join(eksik) if eksik else "tum set adlari listede")
raise SystemExit(bool(eksik))
