// ---- cizim malzemesi: gurultu, kuresel doku, silindir golgesi. Agir resimler bir kez cizilip saklanir
const CV = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, w | 0);
    c.height = Math.max(1, h | 0);
    return c;
  },
  cl1 = v => Math.max(0, Math.min(1, v)),
  smo = v => ((v = cl1(v)), v * v * (3 - 2 * v)),
  hz = (i, n = 1) => {
    const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5;
    return v - Math.floor(v);
  },
  once = f => {
    let v;
    return () => v || (v = f());
  };
const NZ = (() => {
  const T = new Float32Array(65536);
  let s = 91;
  for (let i = 0; i < 65536; i++) T[i] = (s = (s * 16807) % 2147483647) / 2147483647;
  const n = (x, y, p) => {
    const X = Math.floor(x),
      Y = Math.floor(y);
    let u = x - X,
      v = y - Y;
    u = u * u * (3 - 2 * u);
    v = v * v * (3 - 2 * v);
    const a = ((X % p) + p) % p,
      b = (a + 1) % p,
      r = (Y & 255) * 256,
      q = ((Y + 1) & 255) * 256;
    return (T[r + a] * (1 - u) + T[r + b] * u) * (1 - v) + (T[q + a] * (1 - u) + T[q + b] * u) * v;
  };
  return (x, y, p = 256, o = 5) => {
    let v = 0,
      a = 0.5,
      f = 1;
    for (let i = 0; i < o; i++) {
      v += a * n(x * f, y * f + i * 17, Math.min(256, p * f));
      a *= 0.5;
      f *= 2;
    }
    return v / (1 - Math.pow(0.5, o));
  };
})();
const pix = (w, h, f) => {
    const c = CV(w, h),
      g = c.getContext('2d'),
      d = g.createImageData(w, h),
      p = d.data;
    for (let y = 0, i = 0; y < h; y++)
      for (let x = 0; x < w; x++, i += 4) {
        const q = f(x / w, y / h);
        p[i] = q[0];
        p[i + 1] = q[1];
        p[i + 2] = q[2];
        p[i + 3] = q[3] === undefined ? 255 : q[3];
      }
    g.putImageData(d, 0, 0);
    return c;
  },
  ramp = (R, t) => {
    t = cl1(t) * (R.length - 1);
    const i = Math.min(R.length - 2, t | 0),
      f = t - i;
    return R[i].map((v, j) => v + (R[i + 1][j] - v) * f);
  };
// kayalik col gezegeni ve halkali gaz devi
const texture = once(() =>
    pix(...(Math.min(innerWidth, innerHeight) < 600 ? [480, 240] : [768, 384]), (x, y) => {
      const w = NZ(x * 4, y * 3, 4, 4),
        q = NZ(x * 8 + w * 2.2, y * 9 + w * 2.6, 8, 6),
        lat = Math.abs(y - 0.5) * 2,
        rg = 1 - Math.abs(2 * NZ(x * 12, y * 10 + 40, 12, 5) - 1),
        C = ramp(
          [
            [74, 30, 24],
            [128, 52, 30],
            [184, 84, 40],
            [216, 126, 62],
            [236, 176, 108],
          ],
          q * 1.5 - 0.27 - (rg > 0.86 ? (rg - 0.86) * 2.2 : 0),
        ),
        cl = cl1((NZ(x * 6 + q * 0.9, y * 11 + w * 3 + 90, 6, 6) - 0.53) * 4.6) * 0.8,
        ice = smo((lat + q * 0.22 - 0.96) * 7),
        t = Math.max(cl, ice);
      return C.map((v, i) => v + ([255, 238, 212][i] - v) * t);
    }),
  ),
  gas = once(() =>
    pix(384, 192, (x, y) => {
      const w = NZ(x * 4, y * 6, 4, 5),
        b = NZ(0.5, y * 13 + (w - 0.5) * 1.5, 256, 3),
        f = NZ(x * 10 + w * 3, y * 46, 10, 4);
      return ramp(
        [
          [150, 82, 58],
          [206, 134, 88],
          [236, 190, 138],
          [250, 226, 184],
          [214, 148, 104],
        ],
        b * 1.5 - 0.25 + (f - 0.5) * 0.2,
      );
    }),
  ),
  puff = once(() =>
    pix(256, 160, (x, y) => {
      const dx = (x - 0.5) * 2,
        dy = (y - 0.5) * 2,
        n = NZ(x * 5, y * 4 + 7, 256, 6),
        a = cl1((1 - dx * dx - dy * dy * 1.25) * 1.25 - (1 - n) * 1.15 + 0.18);
      return [255, 255, 255, 255 * Math.pow(a, 1.2)];
    }),
  ),
  rock = once(() =>
    pix(512, 256, (x, y) => {
      const w = NZ(x * 6, y * 3, 6, 4),
        b = NZ(x * 2, y * 26 + (w - 0.5) * 3, 2, 4),
        cr = NZ(x * 64, y * 3 + 20, 64, 3),
        C = ramp(
          [
            [92, 38, 30],
            [142, 62, 40],
            [188, 98, 58],
            [214, 138, 88],
          ],
          b * 1.25 - 0.1,
        );
      return C.map(v => v * (0.72 + 0.5 * cr));
    }),
  ),
  soil = once(() =>
    pix(512, 256, (x, y) => {
      const a = NZ(x * 8, y * 8, 8, 6),
        s = NZ(x * 64, y * 64, 64, 2);
      return ramp(
        [
          [58, 28, 26],
          [104, 50, 36],
          [150, 78, 50],
          [186, 112, 70],
        ],
        a * 1.3 - 0.2 + (s - 0.5) * 0.35,
      );
    }),
  ),
  grain = once(() =>
    pix(160, 160, () => {
      const v = Math.random() * 255;
      return [v, v, v, 26];
    }),
  ),
  dustPuff = once(() => {
    const c = CV(256, 160),
      g = c.getContext('2d');
    g.drawImage(puff(), 0, 0);
    g.globalCompositeOperation = 'source-in';
    const q = g.createLinearGradient(0, 0, 200, 160);
    q.addColorStop(0, '#FFDDB0');
    q.addColorStop(0.5, '#D79A6A');
    q.addColorStop(1, '#8A5240');
    g.fillStyle = q;
    g.fillRect(0, 0, 256, 160);
    return c;
  }),
  glow = (c, x, y, r, col, a = 1) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col + 'FF');
    g.addColorStop(0.25, col + '77');
    g.addColorStop(1, col + '00');
    c.save();
    c.globalAlpha = cl1(a);
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
    c.restore();
  };
// dokuyu kureye sarar
function sphere(c, tx, X, Y, R, rot, n) {
  const tw = tx.width,
    th = tx.height;
  c.save();
  c.beginPath();
  c.arc(X, Y, R, 0, 7);
  c.clip();
  for (let i = 0; i < n; i++) {
    const a = -1 + (2 * i) / n,
      b = -1 + (2 * (i + 1)) / n,
      u0 = Math.asin(a) / 6.2832,
      u1 = Math.asin(b) / 6.2832;
    let s = ((((u0 + rot) % 1) + 1) % 1) * tw;
    const w = Math.max(0.5, (u1 - u0) * tw);
    if (s + w > tw) s = tw - w;
    c.drawImage(tx, s, 0, w, th, X + a * R, Y - R, (b - a) * R + 0.7, 2 * R);
  }
  c.restore();
}
const film = (c, W, H, a = 1) => {
  const g = c.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.35, W / 2, H / 2, Math.hypot(W, H) * 0.6);
  g.addColorStop(0, '#0A0D1200');
  g.addColorStop(1, '#0A0D12B0');
  c.save();
  c.globalAlpha = a;
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.globalAlpha = 0.5 * a;
  c.fillStyle = c.createPattern(grain(), 'repeat');
  c.translate(-Math.random() * 160, -Math.random() * 160);
  c.fillRect(0, 0, W + 160, H + 160);
  c.restore();
};
const veil = (c, W, H, a, col) => {
  if (a <= 0) return;
  c.globalAlpha = cl1(a);
  c.fillStyle = col;
  c.fillRect(0, 0, W, H);
  c.globalAlpha = 1;
};
// agir cizimler uygulama bostayken sirayla hazirlanir, gecis sirasinda takilma olmaz
// (gecis oynarken bekler; bir hazirligin ekledigi isler siranin onune girer)
const PREP = [],
  prep = (...f) => {
    if (prep.in) PREP.unshift(...f);
    else PREP.push(...f);
    if (prep.on) return;
    prep.on = true;
    (function go() {
      if (!PREP.length) {
        prep.on = false;
        return;
      }
      if (document.querySelector('#cine.s,#ins,#boot')) {
        setTimeout(go, 300);
        return;
      }
      (window.requestIdleCallback || (q => setTimeout(q, 40)))(
        () => {
          if (!document.querySelector('#cine.s,#ins,#boot')) {
            prep.in = true;
            try {
              PREP.shift()();
            } catch (e) {}
            prep.in = false;
          }
          go();
        },
        { timeout: 1500 },
      );
    })();
  };
