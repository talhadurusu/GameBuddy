"""Sahte veriyle tek dosyalık sayfa üretir. Kullanım: python sahte.py [çıktı.html]"""
import json
import sys
from pathlib import Path

BURASI = Path(__file__).resolve().parent
SRC = BURASI.parents[1] / "src"


def oku(dosya):
    return Path(dosya).read_text(encoding="utf-8")


def esyalar(id, oyun):
    """Eşya dosyasını uygulamanın sayfaya verdiği biçime çevirir: [sıra, tür, alt tür, ad, adet]"""
    adet = oyun.get("adet")
    satirlar = [s.strip().split("|") for s in oku(SRC / "oyunlar" / id / oyun["esya"]).split("\n") if s.strip()]
    return [[i, *p[:3], adet.get(p[0], adet[""]) if adet else int(p[4])] for i, p in enumerate(satirlar)]


def sayfa(ek=""):
    """Uygulamadaki birleştirmenin aynısı: dosyalar ad sırasıyla; önce css, sonra js."""
    dosyalar = sorted([*(SRC / "web").iterdir(), *(SRC / "oyunlar").glob("*/*.*s")], key=lambda f: f.name)
    birlestir = lambda uzanti: "\n".join(oku(f) for f in dosyalar if f.suffix == uzanti)

    oyunlar = json.loads(oku(BURASI / "sahte.json"))
    esya = {id: esyalar(id, o) for id, o in oyunlar.items() if "esya" in o}
    for o in oyunlar.values():
        o["durum"].update(status="ready", detail="", on=True, can=dict.fromkeys([*o["durum"]["tog"], *o["op"].split()], True))
    sahte = f"<script>const OYUN={json.dumps(oyunlar)},ESYA={json.dumps(esya)};\n{oku(BURASI / 'sahte.js')}</script>"

    h = oku(SRC / "web" / "index.html").replace("/*CSS*/", birlestir(".css")).replace("/*JS*/", birlestir(".js"))
    return h.replace("{{AD}}", "GameBuddy").replace("<style>", sahte + "<style>", 1) + ek


if __name__ == "__main__":
    cikti = Path(sys.argv[1] if len(sys.argv) > 1 else BURASI.parents[1] / "cikti" / "sayfa.html")
    cikti.parent.mkdir(exist_ok=True)
    cikti.write_text(sayfa(), encoding="utf-8")
    print(cikti)
