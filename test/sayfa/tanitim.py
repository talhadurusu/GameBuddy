"""README görsellerini programın kendi sayfasından üç dilde üretir (sahte veriyle). Kullanım: python tanitim.py [tr en nl]"""
import base64
import json
import struct
import sys
import time

from sahte import BURASI, sayfa
from tarayici import Tarayici

HEDEF = BURASI.parents[1] / "docs" / "gorsel"
DILLER = {  # afişteki yazılar
    "tr": ("Oyunların için<br>hepsi bir arada trainer", "22 oyun", "Telefondan kontrol"),
    "en": ("The all-in-one trainer<br>for your games", "22 games", "Phone control"),
    "nl": ("De alles-in-één-trainer<br>voor je spellen", "22 spellen", "Bediening via telefoon"),
}
HAZIR = "new Promise(r => { (function f() { typeof bootOn !== 'undefined' && !bootOn && CARDS.length ? r(1) : setTimeout(f, 100) })(); })"
HEPSI_YUKLU = "for (const k in OYUN) delete OYUN[k].yok; push(); document.activeElement.blur(); 1"
# gerçek telefonda pencere düğmeleri yoktur
TELEFON = "document.head.insertAdjacentHTML('beforeend', '<style>.pc-only, .key, [data-w] { display: none !important }</style>'); 1"

# [css seçici, numara, x, y]: öğenin içinde (0-1) verilen noktaya numara koyar
NUMARALA = """(liste => liste.forEach(([s, n, x, y]) => {
  const r = document.querySelector(s).getBoundingClientRect(), e = document.createElement('div');
  e.className = 'numara'; e.textContent = n;
  e.style.cssText = `position:fixed;left:${r.left + r.width * x - 14}px;top:${r.top + r.height * y - 14}px;width:28px;height:28px;border-radius:50%%;` +
    'background:#FFD23F;color:#17191F;font:700 16px/28px "Segoe UI",sans-serif;text-align:center;z-index:999;box-shadow:0 0 0 3px #17191F,0 4px 12px #000';
  document.body.append(e);
}))(%s)"""

AFIS = """<!DOCTYPE html><meta charset="utf-8"><style>
*{margin:0;box-sizing:border-box}body{width:1600px;height:800px;overflow:hidden;position:relative;color:#F4F1EA;
font-family:"Segoe UI Variable Display","Segoe UI",sans-serif;
background:radial-gradient(900px 600px at 78%% 40%%,#3A2A4E,#0000),radial-gradient(800px 600px at 10%% 100%%,#173A44,#0000),#14161C}
.yazi{position:absolute;left:84px;top:212px;width:560px}h1{font-size:104px;line-height:1;letter-spacing:-3px;font-weight:700}
small{display:block;font-size:24px;color:#A9AEBB;margin:12px 0 38px 6px}p{font-size:33px;line-height:1.35;font-weight:500}
ul{display:flex;gap:12px;list-style:none;padding:0;margin-top:38px}li{padding:10px 18px;border-radius:12px;background:#ffffff14;font-size:20px;white-space:nowrap}
img{position:absolute;display:block}.pc{left:690px;top:92px;width:960px;border-radius:18px;box-shadow:0 40px 90px #000a,0 0 0 1px #fff2;transform:perspective(2200px) rotateY(-9deg)}
.tel{left:1290px;top:262px;width:236px;border-radius:30px;border:8px solid #050608;box-shadow:0 30px 60px #000c,0 0 0 2px #fff3}</style>
<img class="pc" src="%s"><img class="tel" src="%s">
<div class="yazi"><h1>GameBuddy</h1><small>by Kazumayus</small><p>%s</p>
<ul><li>%s</li><li>%s</li><li>TR · EN · NL</li></ul></div>"""


def yaz(ad, veri):
    (HEDEF / ad).parent.mkdir(parents=True, exist_ok=True)
    (HEDEF / ad).write_bytes(veri)
    print(f"{ad}: {len(veri) // 1024} KB")
    return veri


def cek(t, kalite=88, **ayar):
    return base64.b64decode(t.komut("Page.captureScreenshot", format="webp", quality=kalite, **ayar)["data"])


def veri_adresi(webp):
    return "data:image/webp;base64," + base64.b64encode(webp).decode()


def ac(t, dil, en, boy, yogunluk=1.5, telefon=False):
    t.ac(en, boy, telefon)
    t.komut("Emulation.setDeviceMetricsOverride", width=en, height=boy, deviceScaleFactor=yogunluk, mobile=telefon)
    time.sleep(1)
    t.js(HAZIR)
    t.js(f"document.querySelector('#lang [data-v={dil}]').click(); 1")
    t.js(HEPSI_YUKLU)
    time.sleep(1.2)


def oyun_ac(t, oyun):
    t.js(f"openGame('{oyun}'); 1")
    time.sleep(0.8)
    t.js("cineSkip(); 1")
    time.sleep(3.5)


def canli(kareler, en, boy):
    """(süre ms, webp) karelerinden hareketli webp kurar."""
    uc = lambda n: struct.pack("<I", n)[:3]
    parca = lambda ad, v: ad + struct.pack("<I", len(v)) + v + b"\0" * (len(v) % 2)
    govde = parca(b"VP8X", b"\x02\0\0\0" + uc(en - 1) + uc(boy - 1)) + parca(b"ANIM", b"\0" * 6)
    for sure, webp in kareler:
        goruntu, yer = b"", 12
        while yer < len(webp):
            ad, n = webp[yer:yer + 4], struct.unpack_from("<I", webp, yer + 4)[0]
            if ad in (b"VP8 ", b"VP8L", b"ALPH"):
                goruntu += webp[yer:yer + 8 + n + n % 2]
            yer += 8 + n + n % 2
        govde += parca(b"ANMF", uc(0) + uc(0) + uc(en - 1) + uc(boy - 1) + uc(sure) + b"\x02" + goruntu)
    return b"RIFF" + struct.pack("<I", len(govde) + 4) + b"WEBP" + govde


def film(t, dil):
    """Kategori seç, kartuşu tak, geçişi izle, hile aç: tek hareketli görsel."""
    ac(t, dil, 1112, 772, 1)
    olaylar = [
        (900, "document.querySelector('#kat [data-k=rpg]').click()"),
        (2300, "CARDS.find(c => c.id === 'cp77').el.click()"),
        (13600, "document.querySelectorAll('section.on .tile')[2].click()"),
        (14800, "document.querySelectorAll('section.on .tile')[4].click()"),
    ]
    t.js("".join(f"setTimeout(() => {{ {kod} }}, {an});" for an, kod in olaylar) + "1")
    en, boy = 834, 579
    bas = onceki = time.time()
    kareler = []
    while time.time() - bas < 17.5:
        resim = cek(t, 62, clip={"x": 0, "y": 0, "width": 1112, "height": 772, "scale": 0.75})
        simdi = time.time()
        if kareler and kareler[-1][1] == resim:
            kareler[-1][0] += round((simdi - onceki) * 1000)
        else:
            kareler.append([round((simdi - onceki) * 1000) or 1, resim])
        onceki = simdi
        time.sleep(max(0, 0.085 - (time.time() - simdi)))
    print(len(kareler), "kare")
    yaz(f"{dil}/tanitim.webp", canli(kareler, en, boy))


def kartuslar(t):
    ac(t, "tr", 1180, 1900, 2)
    t.js("""document.head.insertAdjacentHTML('beforeend', `<style>
      html, body, #app, main, #view { background: none !important } #dock, .gc small, .gc .btn { display: none !important }
      .gc .cb { filter: none !important } .gc .fo { padding-top: 4px !important } </style>`); 1""")
    t.komut("Emulation.setDefaultBackgroundColorOverride", color={"r": 0, "g": 0, "b": 0, "a": 0})
    time.sleep(0.8)
    yerler = json.loads(t.js("""JSON.stringify(CARDS.map(c => { const r = c.el.getBoundingClientRect();
      return [c.id, r.left - 6, r.top - 4, r.width + 12, r.height + 12]; }))"""))
    for id, x, y, en, boy in yerler:
        yaz(f"oyun-{id}.webp", cek(t, 84, clip={"x": x, "y": y, "width": en, "height": boy, "scale": 1}))
    t.komut("Emulation.setDefaultBackgroundColorOverride")


def ekranlar(t, dil):
    ac(t, dil, 1112, 772)
    kutuphane = cek(t)
    t.js(NUMARALA % json.dumps([
        ["#kat button:not([hidden]):last-of-type", 1, 1.3, 0.5],
        [".gc .btn", 2, 0.9, 0.5],
        ["#snd", 3, -0.35, 0.5],
        ["#lang", 4, 0.5, 1.75],
        ["#nav button:nth-of-type(2)", 5, 0.88, 0.5],
    ]))
    yaz(f"{dil}/kutuphane.webp", cek(t))

    ac(t, dil, 1112, 772)
    oyun_ac(t, "cp77")
    t.js(NUMARALA % json.dumps([
        ["#status", 1, 1.12, 0.5],
        ["#hero", 2, 0.36, 0.14],
        ["section.on .tile .sw", 3, 1.36, 0.5],
        ["section.on .tile .key", 4, -0.6, 0.5],
        ["section.on .num", 5, 0.2, 0.5],
    ]))
    yaz(f"{dil}/oyun.webp", cek(t))

    ac(t, dil, 390, 844, 2, True)
    oyun_ac(t, "wit3")
    t.js(TELEFON)
    time.sleep(0.5)
    telefon = yaz(f"{dil}/telefon.webp", cek(t))
    film(t, dil)
    return kutuphane, telefon


def main():
    afisler = {}
    with Tarayici(sayfa(), BURASI.parents[1] / "cikti" / "sayfa") as t:
        for dil in sys.argv[1:] or DILLER:
            afisler[dil] = ekranlar(t, dil)
        kartuslar(t)
        hata = list(t.hatalar)

    for dil, resimler in afisler.items():
        with Tarayici(AFIS % (*map(veri_adresi, resimler), *DILLER[dil]), HEDEF) as t:
            t.ac(1600, 800)
            time.sleep(1.5)
            yaz(f"{dil}/afis.webp", cek(t, 90))
    if hata:
        raise SystemExit("\n".join(hata))


if __name__ == "__main__":
    main()
