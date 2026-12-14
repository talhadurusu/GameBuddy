"""Bir sahnenin seçilen anlarını tek resimde yan yana çizer.

Kullanım: python kare.py <oyun> [anlar=1,2,3] [kip=full|hero|card] [en=1120] [boy=780]
"""
import sys

from sahte import BURASI, sayfa
from tarayici import Tarayici

CIZ = """(() => {
  const anlar = [%s], kip = '%s', W = %d, H = %d, SUTUN = 3, EN = 1400;
  const w = EN / SUTUN - 4, h = w * H / W, tuval = document.createElement('canvas'), c = document.createElement('canvas');
  tuval.width = EN; tuval.height = Math.round((h + 4) * Math.ceil(anlar.length / SUTUN));
  tuval.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;background:#000';
  c.width = W; c.height = H;
  const x = tuval.getContext('2d'), g = c.getContext('2d'), ciz = GAMES['%s'].scene(), ADIM = 1 / 15;
  for (let t = 0, n = 0; n < anlar.length && t < 30; t += ADIM) {
    ciz(g, W, H, ADIM, null, { mode: kip, tx: 0, ty: 0, t });
    if (t >= anlar[n]) { x.drawImage(c, (n %% SUTUN) * (w + 4), (n / SUTUN | 0) * (h + 4), w, h); n++; }
  }
  document.body.append(tuval);
  return tuval.height;
})()"""


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    oyun, anlar, kip, en, boy = (sys.argv[1:] + ["1,2,3", "full", "1120", "780"][len(sys.argv) - 2:])[:5]
    with Tarayici(sayfa(), BURASI.parents[1] / "cikti" / "sayfa") as t:
        t.ac(1400, 900)
        t.js("new Promise(r => setTimeout(r, 2000))")
        yukseklik = t.js(CIZ % (anlar, kip, int(en), int(boy), oyun))
        if t.hatalar:
            sys.exit("\n".join(t.hatalar))
        t.komut("Emulation.setDeviceMetricsOverride", width=1400, height=yukseklik, deviceScaleFactor=1, mobile=False)
        print(t.resim(f"{oyun}_kare_{kip}"))


if __name__ == "__main__":
    main()
