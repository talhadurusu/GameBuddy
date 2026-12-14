"""Oyun sayfalarını PC ve telefon boyutunda açar; hata, taşma, eksik metin ve kısayolları denetler.

Kullanım: python denet.py <oyun>... | hepsi     Resimler cikti/sayfa klasörüne yazılır.
"""
import json
import sys
import time

from sahte import BURASI, sayfa
from tarayici import Tarayici

DILLER = ("tr", "en", "nl")
BOYUTLAR = (("pc", 1112, 772, False), ("tel", 390, 844, True))

DIL_SEC = """li = %d;
document.querySelectorAll('[data-t]').forEach(e => e.textContent = t(e.dataset.t));
Object.values(GAMES).forEach(g => g.texts && g.texts()); 1"""

# [yatay taşma, taşan düğmeler, çevirisi olmayan metinler, bozuk değerler]
SORUNLAR = """(() => {
  const tasan = e => e.offsetParent &&
    (e.getBoundingClientRect().right > innerWidth + 1 || (e.tagName === 'BUTTON' && e.scrollWidth > e.clientWidth + 2));
  const sayfa = document.querySelector('section.on'), ust = document.querySelector('.h.g-%s');
  return JSON.stringify([
    document.documentElement.scrollWidth > innerWidth,
    [...sayfa.querySelectorAll('*')].filter(tasan).map(e => e.textContent.slice(0, 40)),
    [sayfa, ust].flatMap(k => k ? [...k.querySelectorAll('[data-t]')] : []).filter(e => !T[e.dataset.t]).map(e => e.dataset.t),
    [sayfa, ust].filter(k => k && /NaN|undefined|\\[object/.test(k.innerText)).map(k => k.className),
  ]);
})()"""
TEMIZ = "[false,[],[],[]]"

KARE_OLC = "window.__k = []; (function q(t) { __k.push(t); if (__k.length < 600) requestAnimationFrame(q) })(performance.now());"
KARE_YAZ = """(() => {
  const d = __k.slice(1).map((v, i) => v - __k[i]).sort((a, b) => a - b);
  return `kare ort ${(d.reduce((a, b) => a + b, 0) / d.length).toFixed(1)} ms, en uzun ${d[d.length - 1].toFixed(0)} ms`;
})()"""


def denetle(t, oyun):
    iyi = True
    for ad, en, boy, telefon in BOYUTLAR:
        t.ac(en, boy, telefon)
        time.sleep(3)
        gecis = t.js(f"GAMES.{oyun}.introMs") / 1000
        t.js(f"{KARE_OLC} openGame('{oyun}'); 1")
        time.sleep(gecis + 1.4)
        t.resim(f"{oyun}_{ad}_baslik")
        time.sleep(t.js(f"GAMES.{oyun}.titleMs || 3000") / 1000)
        kare = t.js(KARE_YAZ)
        for i, dil in enumerate(DILLER):
            t.js(DIL_SEC % i)
            for bolum in t.js(f"GAMES.{oyun}.nav.join()").split(","):
                t.js(f"go('{bolum}'); 1")
                time.sleep(0.6)
                if i == 0:
                    t.resim(f"{oyun}_{ad}_{bolum}")
                sorun = t.js(SORUNLAR % oyun)
                if sorun != TEMIZ:
                    iyi = False
                    print("  SORUN", ad, dil, bolum, sorun)
        t.js(DIL_SEC % 0)
        t.js(f"ops.length = 0; go(GAMES.{oyun}.nav[0]); GAMES.{oyun}.hk.forEach(f => f()); 1")
        time.sleep(1.2)
        giden, beklenen = json.loads(t.js("JSON.stringify(ops)")), t.js(f"GAMES.{oyun}.hk.length")
        iyi &= len(giden) == beklenen
        print(f"  {ad}: kısayol {len(giden)}/{beklenen}, {kare}")
    return iyi


KATEGORI = """(() => {
  const sorun = CARDS.filter(c => !(GAMES[c.id].tur || []).length || GAMES[c.id].tur.some(k => !KAT[k])).map(c => c.id);
  const sayilar = [...document.querySelectorAll('#kat button:not([hidden])')].map(b => {
    b.click();
    const n = CARDS.filter(c => c.el.offsetWidth).length;
    if (n !== +b.children[1].textContent) sorun.push(b.textContent);
    return b.children[0].textContent + ' ' + n;
  });
  if (document.documentElement.scrollWidth > innerWidth) sorun.push('taşma');
  if (document.querySelector('#kat').getBoundingClientRect().left < 0 || document.querySelector('main').scrollLeft) sorun.push('yana kaydı');
  // gizli kartın oyunu kapanınca kart yeniden görünmeli
  insStage('tow2', true); insStop();
  if (CARDS.some(c => c.el.hidden)) sorun.push('gizli kart');
  document.querySelector('#kat button[data-k=kor]').click();
  return JSON.stringify([sorun, sayilar]);
})()"""


def kutuphane(t):
    """Her oyunun geçerli bir türü var mı, düğmedeki sayı görünen kart sayısıyla aynı mı?"""
    iyi = True
    for ad, en, boy, telefon in BOYUTLAR:
        t.ac(en, boy, telefon)
        time.sleep(1)
        t.js("new Promise(r => { (function f() { typeof bootOn !== 'undefined' && !bootOn && CARDS.length ? r(1) : setTimeout(f, 100) })(); })")
        time.sleep(0.5)
        t.resim(f"kutuphane_{ad}")
        sorun, sayilar = json.loads(t.js(KATEGORI))
        time.sleep(0.6)
        t.resim(f"kutuphane_{ad}_tur")
        iyi &= not sorun
        print(f"  {ad}: {', '.join(sayilar)}", *(["SORUN", sorun] if sorun else []))
    return iyi


def main():
    oyunlar = sys.argv[1:]
    if not oyunlar:
        sys.exit(__doc__)
    if oyunlar == ["hepsi"]:
        oyunlar = list(json.loads((BURASI / "sahte.json").read_text(encoding="utf-8")))
    kalan = []
    with Tarayici(sayfa(), BURASI.parents[1] / "cikti" / "sayfa") as t:
        print("kütüphane")
        if not kutuphane(t) or t.hatalar:
            kalan.append("kütüphane")
            print(*("  HATA " + h for h in t.hatalar), sep="\n")
        for oyun in oyunlar:
            print(oyun)
            t.hatalar.clear()
            if not denetle(t, oyun) or t.hatalar:
                kalan.append(oyun)
                print(*("  HATA " + h for h in t.hatalar), sep="\n")
    print("KALDI: " + " ".join(kalan) if kalan else f"GEÇTİ: {len(oyunlar)} oyun")
    sys.exit(bool(kalan))


if __name__ == "__main__":
    main()
