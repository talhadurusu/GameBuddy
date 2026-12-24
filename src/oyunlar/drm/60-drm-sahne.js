// ==== DREADMOOR sahnesi: sisli gece denizi, paslı trol, batık şehir, şimşekte dev gölge, sonar, derine dalış, dev göz.
// Dünya birimi: 600 yükseklik; ufuk y=0, deniz aşağıda. Her şey koddan çizilir, durum yalnızca zamandan gelir.
// Geçiş (full) zaman çizelgesi; ses (60-drm.js) aynı değerleri kullanır.
const DRM_T = {
  horn: 0.2, // sis düdüğü
  bolt1: 0.75, // şehir görünür
  bolt2: 1.5, // dev gölge görünür
  ping: 2.0, // sonar
  dive: 2.3, // fener suya iner
  dark: 3.35, // kara su
  eye: 3.55, // göz açılmaya başlar
  slit: 4.25, // göz bebeği daralır
  through: 4.65, // bebeğin içinden geçiş
  calm: 5.3, // sakin sis
};

const drmScene = (() => {
  const SM = innerWidth < 700,
    K = SM ? 1 : 1.5,
    TAU = Math.PI * 2;
  const T = DRM_T;

  // ---- küçük yardımcılar
  const lerp = (a, b, u) => a + (b - a) * u,
    seg = (t, a, b) => cl1((t - a) / (b - a)),
    mod = (a, n) => ((a % n) + n) % n,
    easeIn = u => u * u * u,
    easeOut = u => 1 - Math.pow(1 - u, 3),
    ease = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  function linear(g, x0, y0, x1, y1, stops) {
    const q = g.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([o, col]) => q.addColorStop(o, col));
    return q;
  }
  function radial(g, x, y, r0, r1, stops) {
    const q = g.createRadialGradient(x, y, r0, x, y, r1);
    stops.forEach(([o, col]) => q.addColorStop(o, col));
    return q;
  }
  // bir kez çizilip saklanan resim; k: çözünürlük katsayısı
  function sprite(w, h, k, draw) {
    return once(() => {
      const cv = CV(w * k, h * k),
        g = cv.getContext('2d');
      g.scale(k, k);
      draw(g);
      return cv;
    });
  }
  function path(g, pts) {
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.closePath();
  }
  // yumuşak ışık lekesi (yatay basık olabilir)
  const lamp = sprite(128, 128, 1, g => {
    g.fillStyle = radial(g, 64, 64, 0, 64, [
      [0, '#FFE9A0FF'],
      [0.18, '#E8C25C99'],
      [0.5, '#B8862A33'],
      [1, '#B8862A00'],
    ]);
    g.fillRect(0, 0, 128, 128);
  });
  function halo(c, x, y, rx, ry, a) {
    if (a <= 0.01) return;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = cl1(a);
    c.drawImage(lamp(), x - rx, y - ry, rx * 2, ry * 2);
    c.restore();
  }

  // ---- hazır dokular
  // fırtına bulutları: koyu yeşil gri, altı hafif soluk
  const cloudTex = once(() =>
    pix(384, 160, (x, y) => {
      const w = NZ(x * 4, y * 4, 4, 4),
        n = NZ(x * 6 + w * 2, y * 9 + w * 2, 6, 5),
        d = cl1((n - 0.4) * 3.2) * (1 - smo((y - 0.72) / 0.28)) * smo(y / 0.3),
        lit = cl1((NZ(x * 6 + w * 2, y * 9 + w * 2 + 0.35, 6, 4) - n) * 7 + 0.4);
      return [lerp(8, 56, lit), lerp(15, 74, lit), lerp(15, 68, lit), 255 * d];
    }),
  );
  const fogTex = once(() =>
    pix(256, 96, (x, y) => {
      const dx = (x - 0.5) * 2,
        dy = (y - 0.5) * 2,
        n = NZ(x * 7, y * 5 + 3, 256, 5),
        a = cl1((1 - dx * dx - dy * dy) * 1.3 - (1 - n) * 0.9 + 0.1);
      return [128, 150, 140, 255 * Math.pow(a, 1.3)];
    }),
  );
  // pas ve boya lekeleri (gövde üstüne)
  const rustTex = once(() =>
    pix(256, 96, (x, y) => {
      const n = NZ(x * 14, y * 7, 14, 5),
        drip = NZ(x * 60, y * 2.4, 60, 3),
        rust = cl1((n - 0.5) * 4) + cl1((drip - 0.56) * 4) * cl1(1.1 - y),
        C = ramp(
          [
            [70, 34, 20],
            [122, 62, 30],
            [158, 96, 44],
          ],
          NZ(x * 40, y * 30, 40, 3) * 1.4 - 0.2,
        );
      return [C[0], C[1], C[2], 210 * cl1(rust)];
    }),
  );

  // ---- batık şehir: yıkık yüksek binalar
  function tower(g, x, w, h, seed, base) {
    const top = base - h,
      lean = (hz(seed, 4) - 0.5) * 0.07;
    g.save();
    g.translate(x, base);
    g.rotate(lean);
    const pts = [[-w / 2, 4]];
    pts.push([-w / 2, -h + 12 * hz(seed, 1)]);
    for (let i = 1; i < 6; i++) pts.push([-w / 2 + (w * i) / 6, -h + 30 * hz(seed, 5 + i) * (i % 2 ? 1 : 0.3)]);
    pts.push([w / 2, -h + 24 * hz(seed, 2)], [w / 2, 4]);
    path(g, pts);
    g.fill();
    // boş pencereler
    g.globalCompositeOperation = 'destination-out';
    for (let y = -h + 34; y < -12; y += 11)
      for (let i = -w / 2 + 5; i < w / 2 - 6; i += 9)
        if (hz(i + seed, y) > 0.55) {
          g.globalAlpha = 0.28 + 0.3 * hz(y, i);
          g.fillRect(i, y, 4, 5);
        }
    g.restore();
    // çıplak demirler
    if (hz(seed, 9) > 0.45) g.fillRect(x - 1 + lean * h, top - 24, 1.6, 30);
  }
  function citySprite(seed, color, tall) {
    return sprite(1200, 260, K * 0.8, g => {
      g.fillStyle = color;
      for (let i = 0; i < 24; i++) {
        const x = 30 + i * 49 + 26 * (hz(i, seed) - 0.5),
          w = 20 + 34 * hz(i, seed + 1),
          h = 24 + tall * Math.pow(hz(i, seed + 2), 1.7);
        if (hz(i, seed + 3) > 0.22) tower(g, x, w, h, seed * 40 + i, 252);
      }
      // devrilmiş vinç
      g.strokeStyle = color;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(330, 250);
      g.lineTo(372, 252 - tall * 0.95);
      g.lineTo(470, 252 - tall * 0.78);
      g.moveTo(372, 252 - tall * 0.95);
      g.lineTo(348, 252 - tall * 0.7);
      g.stroke();
      g.globalCompositeOperation = 'destination-out';
      g.fillStyle = linear(g, 0, 214, 0, 260, [
        [0, '#0000'],
        [1, '#000'],
      ]);
      g.fillRect(0, 214, 1200, 46);
    });
  }
  const cityFar = citySprite(3, '#14221F', 150),
    cityNear = citySprite(8, '#060D0C', 190);

  // ---- dev yaratık: kambur sırt, dikenler, kafa ve yarı açık çene
  const beastSprite = sprite(900, 430, K * 0.8, g => {
    g.fillStyle = '#030807';
    // sırt ve boyun
    g.beginPath();
    g.moveTo(10, 430);
    g.bezierCurveTo(60, 230, 190, 120, 330, 118);
    g.bezierCurveTo(440, 118, 500, 190, 545, 205);
    g.bezierCurveTo(585, 120, 660, 70, 745, 80);
    g.bezierCurveTo(815, 90, 870, 140, 892, 190);
    g.lineTo(840, 196);
    g.bezierCurveTo(800, 180, 750, 184, 720, 205);
    g.bezierCurveTo(770, 232, 820, 248, 868, 252);
    g.bezierCurveTo(830, 312, 740, 322, 680, 296);
    g.bezierCurveTo(640, 330, 650, 390, 690, 430);
    g.closePath();
    g.fill();
    // sırt dikenleri
    for (let i = 0; i < 12; i++) {
      const u = i / 11,
        x = 70 + 450 * u,
        y = 300 - 190 * Math.sin(u * 2.4 + 0.3) + 8,
        h = 34 + 70 * Math.sin(u * Math.PI) * (0.6 + 0.6 * hz(i, 2));
      path(g, [
        [x - 16, y + 22],
        [x - 18, y - h],
        [x + 20, y + 14],
      ]);
      g.fill();
    }
    // dişler
    for (let i = 0; i < 8; i++) {
      const x = 730 + i * 17,
        y = 204 - Math.max(0, i - 3) * 2;
      path(g, [
        [x, y - 8],
        [x + 5, y + 20 + 9 * hz(i, 4)],
        [x + 11, y - 8],
      ]);
      g.fill();
      path(g, [
        [x + 8, 236 + i * 2.6],
        [x + 14, 212 + i * 3 - 8 * hz(i, 6)],
        [x + 18, 238 + i * 2.6],
      ]);
      g.fill();
    }
    // uzun uzuvlar
    g.strokeStyle = '#030807';
    g.lineCap = 'round';
    [
      [160, 430, 40, 250, 70, 60, 22],
      [600, 430, 560, 300, 610, 250, 14],
    ].forEach(([x0, y0, cx, cy, x1, y1, w]) => {
      for (let k = 0; k < 3; k++) {
        g.lineWidth = w * (1 - k * 0.3);
        g.beginPath();
        g.moveTo(x0, y0);
        g.quadraticCurveTo(cx - k * 14, cy - k * 8, lerp(x0, x1, 0.55 + k * 0.22), lerp(y0, y1, 0.55 + k * 0.22));
        g.stroke();
      }
    });
    // kenar ışığı
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = linear(g, 0, 60, 0, 330, [
      [0, '#6F9486AA'],
      [0.18, '#3A574E55'],
      [0.6, '#0000'],
    ]);
    g.fillRect(0, 0, 900, 430);
  });

  // ---- trol teknesi; sağa bakar, su hattı y=0, orta x=0 (resimde 210,190)
  function hullPath(g) {
    g.beginPath();
    g.moveTo(-168, -40);
    g.bezierCurveTo(-90, -32, 40, -30, 100, -40);
    g.bezierCurveTo(130, -46, 160, -56, 182, -66);
    g.bezierCurveTo(172, -28, 156, 4, 130, 24);
    g.lineTo(-140, 24);
    g.bezierCurveTo(-158, 6, -166, -16, -168, -40);
    g.closePath();
  }
  function drawHull(g) {
    hullPath(g);
    g.fillStyle = linear(g, 0, -60, 0, 24, [
      [0, '#24302B'],
      [0.55, '#141C19'],
      [1, '#080C0B'],
    ]);
    g.fill();
    g.save();
    hullPath(g);
    g.clip();
    g.drawImage(rustTex(), -172, -66, 358, 94);
    g.fillStyle = '#3A140C';
    g.fillRect(-172, -4, 358, 30);
    g.fillStyle = linear(g, 0, -4, 0, 24, [
      [0, '#0004'],
      [1, '#000D'],
    ]);
    g.fillRect(-172, -4, 358, 30);
    // sac ek yerleri ve perçinler
    g.strokeStyle = '#00000088';
    g.lineWidth = 1;
    for (let x = -130; x < 170; x += 46) {
      g.beginPath();
      g.moveTo(x, -50);
      g.lineTo(x - 5, 22);
      g.stroke();
      g.fillStyle = '#8A9A8A44';
      for (let y = -28; y < 16; y += 9) g.fillRect(x + 2, y, 1.4, 1.4);
    }
    g.restore();
    // küpeşte ve korkuluk
    g.strokeStyle = '#63503A';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(-168, -40);
    g.bezierCurveTo(-90, -32, 40, -30, 100, -40);
    g.bezierCurveTo(130, -46, 160, -56, 182, -66);
    g.stroke();
    g.strokeStyle = '#1B2622';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-164, -52);
    g.quadraticCurveTo(0, -40, 176, -78);
    for (let x = -160; x < 180; x += 24) {
      const y = x < 90 ? -37 : -37 - (x - 90) * 0.3;
      g.moveTo(x, y);
      g.lineTo(x, y - 12);
    }
    g.stroke();
    // usturmaça lastikleri
    g.strokeStyle = '#050807';
    g.lineWidth = 5;
    [-118, -58, 66].forEach(x => {
      g.beginPath();
      g.arc(x, -12, 9, 0, TAU);
      g.stroke();
    });
  }
  function drawHouse(g) {
    const body = linear(g, -60, -120, 20, -34, [
      [0, '#27342F'],
      [1, '#101715'],
    ]);
    g.fillStyle = body;
    path(g, [
      [-64, -34],
      [-60, -104],
      [20, -104],
      [34, -34],
    ]);
    g.fill();
    g.fillStyle = '#35291D';
    g.fillRect(-70, -112, 100, 9);
    g.fillStyle = '#1C2623';
    g.fillRect(-40, -124, 46, 13);
    // pencere çerçeveleri (ışık canlı çizilir)
    g.fillStyle = '#0A0F0E';
    [-53, -30, -7].forEach(x => g.fillRect(x, -94, 20, 24));
    // baca
    g.fillStyle = '#2A1A12';
    g.fillRect(-92, -104, 17, 70);
    g.fillStyle = '#0B0F0E';
    g.fillRect(-94, -110, 21, 8);
  }
  function drawRig(g) {
    g.strokeStyle = '#1A2521';
    g.lineCap = 'round';
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(12, -108);
    g.lineTo(16, -184);
    g.moveTo(-4, -162);
    g.lineTo(38, -162);
    // kıç vinç ayağı
    g.moveTo(-158, -38);
    g.lineTo(-138, -128);
    g.lineTo(-106, -36);
    g.stroke();
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(16, -182);
    g.lineTo(176, -76);
    g.moveTo(16, -182);
    g.lineTo(-138, -128);
    g.moveTo(-4, -162);
    g.lineTo(-40, -124);
    g.moveTo(38, -162);
    g.lineTo(100, -44);
    g.moveTo(-138, -128);
    g.lineTo(-166, -20);
    g.stroke();
    // vinç tamburu ve halka
    g.fillStyle = '#4A2E1C';
    g.beginPath();
    g.arc(-134, -46, 10, 0, TAU);
    g.fill();
    g.strokeStyle = '#090D0C';
    g.lineWidth = 2;
    g.stroke();
    // pruvada zıpkın topu
    g.strokeStyle = '#2E3A35';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(142, -52);
    g.lineTo(140, -70);
    g.moveTo(132, -70);
    g.lineTo(166, -80);
    g.stroke();
    g.strokeStyle = '#97A49A';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(160, -79);
    g.lineTo(188, -87);
    g.moveTo(188, -87);
    g.lineTo(180, -91);
    g.moveTo(188, -87);
    g.lineTo(182, -80);
    g.stroke();
  }
  const boatSprite = sprite(380, 240, K * 1.3, g => {
    g.translate(180, 200);
    drawRig(g);
    drawHouse(g);
    drawHull(g);
  });

  // ---- deniz: katmanlı ağır dalgalar
  const LAYERS = [
    { y: 2, amp: 5, len: 0.021, spd: 0.9, top: '#16302B', low: '#091513', crest: 0.14 },
    { y: 22, amp: 10, len: 0.014, spd: 1.15, top: '#122A25', low: '#06100E', crest: 0.17 },
    { y: 62, amp: 17, len: 0.01, spd: 1.35, top: '#0E211D', low: '#030807', crest: 0.2 },
    { y: 128, amp: 24, len: 0.0075, spd: 1.55, top: '#0A1815', low: '#010303', crest: 0.14 },
  ];
  function waveY(L, x, t, swell) {
    const a = x * L.len,
      p = t * L.spd;
    return (
      L.y +
      L.amp *
        swell *
        (Math.sin(a + p) * 0.62 + Math.sin(a * 2.3 - p * 1.4 + L.y) * 0.3 + 0.1 * Math.sin(a * 6.1 + p * 2))
    );
  }
  function drawWave(c, v, L, t, swell, flash) {
    const step = 14;
    c.beginPath();
    c.moveTo(v.xl - step, waveY(L, v.xl - step, t, swell));
    for (let x = v.xl; x <= v.xr + step; x += step) c.lineTo(x, waveY(L, x, t, swell));
    c.strokeStyle = '#B9D6C4';
    c.globalAlpha = L.crest + flash * 0.35;
    c.lineWidth = 1.3;
    c.stroke();
    c.globalAlpha = 1;
    c.lineTo(v.xr + step, L.y + 420);
    c.lineTo(v.xl - step, L.y + 420);
    c.closePath();
    c.fillStyle = linear(c, 0, L.y - L.amp, 0, L.y + 120, [
      [0, L.top],
      [1, L.low],
    ]);
    c.fill();
    // köpük çizgileri
    c.fillStyle = '#A8C6B6';
    for (let i = 0; i < 22; i++) {
      const x = v.xl + mod(hz(i, L.y + 3) * 1700 + t * 9 * L.spd, v.xr - v.xl),
        y = waveY(L, x, t, swell) + 4 + 16 * hz(i, L.y + 5);
      c.globalAlpha = (0.05 + 0.12 * Math.abs(Math.sin(t * 1.3 + i))) * (1 + flash * 2);
      c.fillRect(x, y, 6 + 22 * hz(i, L.y + 7), 1.2);
    }
    c.globalAlpha = 1;
  }

  // ---- gökyüzü, şimşek
  function drawSky(c, v, t, flash) {
    c.fillStyle = linear(c, 0, -420, 0, 20, [
      [0, '#030707'],
      [0.55, '#0A1514'],
      [0.9, '#1B2F2A'],
      [1, '#27392F'],
    ]);
    c.fillRect(v.xl, v.yt, v.xr - v.xl, 40 - v.yt);
    const tex = cloudTex(),
      w = 1100;
    [
      [-700, 340, 3, 0.7],
      [-440, 340, 5, 0.95],
      [-270, 230, 9, 0.6],
    ].forEach(([y, h, spd, a], i) => {
      c.globalAlpha = a;
      for (let x = v.xl - mod(v.xl - t * spd - i * 400, w); x < v.xr; x += w) c.drawImage(tex, x, y, w + 1, h);
    });
    c.globalAlpha = 1;
    if (flash > 0.01) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = cl1(flash);
      c.fillStyle = radial(c, v.flashX, -130, 0, 620, [
        [0, '#A9CDBF'],
        [0.45, '#4C766A'],
        [1, '#0000'],
      ]);
      c.fillRect(v.xl, v.yt, v.xr - v.xl, 40 - v.yt);
      c.restore();
    }
  }
  function drawBolt(c, x, seed, a) {
    if (a <= 0.05) return;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.lineJoin = 'round';
    const pts = [[x, -460]];
    for (let i = 1; i <= 14; i++) pts.push([x + (hz(i, seed) - 0.5) * 60 + i * 5, -460 + i * 29]);
    [
      [9, '#4E8C7A', 0.3],
      [2.2, '#E4FFF4', 0.95],
    ].forEach(([w, col, al]) => {
      c.lineWidth = w;
      c.strokeStyle = col;
      c.globalAlpha = al * cl1(a);
      c.beginPath();
      pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
      c.moveTo(pts[6][0], pts[6][1]);
      for (let i = 1; i < 6; i++) c.lineTo(pts[6][0] - i * 17 + 14 * hz(i, seed + 2), pts[6][1] + i * 21);
      c.stroke();
    });
    c.restore();
  }
  // çift çakan ışık: t0 anında, sönerek
  function strike(t, t0) {
    const u = t - t0;
    if (u < 0 || u > 0.7) return 0;
    return Math.max(u < 0.09 ? 0.85 : 0, u > 0.16 ? Math.exp(-(u - 0.16) * 6) : 0.12);
  }

  // ---- sis ve yağmur
  function drawFog(c, v, t, y, h, speed, alpha, seed) {
    const tex = fogTex(),
      w = 620;
    for (let i = 0; i < 6; i++) {
      const x = v.xl - w + mod(i * 330 + hz(i, seed) * 180 + t * speed - v.xl, v.xr - v.xl + w);
      c.globalAlpha = alpha * (0.55 + 0.45 * hz(i, seed + 1));
      c.drawImage(tex, x, y - h / 2 + 26 * (hz(i, seed + 2) - 0.5), w, h);
    }
    c.globalAlpha = 1;
  }
  function drawRain(c, W, H, t, amount) {
    if (amount <= 0.02) return;
    const k = H / 600,
      n = Math.round((SM ? 110 : 220) * Math.min(1.4, W / H));
    c.strokeStyle = '#A9C4BA';
    for (let layer = 0; layer < 2; layer++) {
      const len = (16 + layer * 18) * k;
      c.globalAlpha = (0.11 + layer * 0.09) * amount;
      c.lineWidth = 0.7 + layer * 0.6;
      c.beginPath();
      for (let i = 0; i < n / (layer + 1); i++) {
        const y = mod(hz(i, 2 + layer) * (H + 80) + t * (760 + layer * 380) * k, H + 80) - 40,
          x = mod(hz(i, 4 + layer) * (W + 200) - y * 0.22, W + 200) - 100;
        c.moveTo(x, y);
        c.lineTo(x - len * 0.22, y + len);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  }

  // ---- tekne: dalgaya oturur, pencere ışığı, projektör, yansıma
  function boatPose(x, t, swell, pose) {
    const L = LAYERS[1],
      l = waveY(L, x - 110, t, swell),
      r = waveY(L, x + 110, t, swell);
    pose.x = x;
    pose.y = (l + r) / 2 - 4;
    pose.a = Math.atan2(r - l, 220) * 0.8 + 0.018 * Math.sin(t * 1.7) * swell;
    return pose;
  }
  function drawBeam(c, t, strength) {
    const ang = -0.1 + 0.2 * Math.sin(t * 0.85) + 0.05 * Math.sin(t * 2.1);
    c.save();
    c.translate(-4, -126);
    c.rotate(ang);
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = strength;
    [
      [90, 0.18],
      [46, 0.22],
    ].forEach(([spread, a]) => {
      c.fillStyle = linear(c, 0, 0, 640, 0, [
        [0, `rgba(226,214,134,${a})`],
        [0.45, `rgba(190,196,130,${a * 0.45})`],
        [1, 'rgba(150,180,130,0)'],
      ]);
      path(c, [
        [8, -5],
        [640, -spread],
        [640, spread],
        [8, 5],
      ]);
      c.fill();
    });
    c.restore();
    halo(c, -4, -126, 26, 26, strength);
    c.fillStyle = '#FFF4C0';
    c.beginPath();
    c.arc(-4, -126, 4.5, 0, TAU);
    c.fill();
  }
  function drawBoat(c, t, pose, scale) {
    c.save();
    c.translate(pose.x, pose.y);
    c.scale(scale, scale);
    c.rotate(pose.a);
    const flick = 0.9 + 0.06 * Math.sin(t * 13) + 0.04 * Math.sin(t * 31);
    halo(c, -22, -84, 140, 92, 0.34 * flick);
    c.drawImage(boatSprite(), -180, -200, 380, 240);
    // pencereler
    c.globalAlpha = flick;
    c.fillStyle = '#E9BE55';
    [-51, -28, -5].forEach(x => c.fillRect(x, -92, 16, 20));
    c.globalAlpha = 1;
    // içerideki kaptan gölgesi
    c.fillStyle = '#2A1E0C';
    c.beginPath();
    c.arc(-21, -81, 5, 0, TAU);
    c.rect(-28, -77, 14, 5);
    c.fill();
    c.fillRect(-43.6, -92, 1.4, 20);
    c.fillRect(2.4, -92, 1.4, 20);
    halo(c, -20, -82, 52, 34, 0.5 * flick);
    // direk feneri ve borda lambası
    const blink = Math.sin(t * 2.4) > 0.2 ? 0.9 : 0.25;
    halo(c, 16, -186, 16, 16, blink);
    halo(c, 92, -48, 20, 20, 0.6 * flick);
    c.fillStyle = '#FFE9A0';
    c.fillRect(90.5, -50, 3, 4);
    drawBeam(c, t, 0.85 * flick);
    c.restore();
  }
  // ışığın sudaki titreyen izi
  function drawReflection(c, t, pose, scale) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = '#E3BC58';
    for (let i = 0; i < 26; i++) {
      const d = i / 26,
        y = pose.y + (20 + d * 150) * scale,
        w = (10 + 36 * hz(i, 3)) * scale * (1 - d * 0.5),
        x = pose.x - 24 * scale + Math.sin(t * 2.2 + i * 1.9) * (6 + 22 * d) * scale;
      c.globalAlpha = 0.3 * (1 - d) * (0.55 + 0.45 * Math.sin(t * 3.1 + i * 2.7));
      c.fillRect(x - w / 2, y, w, 1.6 * scale);
    }
    c.restore();
  }
  function drawSonar(c, pose, u) {
    if (u <= 0 || u >= 1.2) return;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = '#8FE6B4';
    for (let i = 0; i < 3; i++) {
      const k = seg(u - i * 0.16, 0, 0.85);
      if (k <= 0 || k >= 1) continue;
      c.globalAlpha = (1 - k) * 0.85;
      c.lineWidth = 3 - i * 0.8;
      c.beginPath();
      c.ellipse(pose.x, pose.y + 24, 30 + 520 * easeOut(k), 7 + 128 * easeOut(k), 0, 0, TAU);
      c.stroke();
    }
    c.restore();
  }

  // ---- yüzey sahnesi (geçişin ilk yarısı, kart ve üst şerit, sakin son)
  const POSE = { x: 0, y: 0, a: 0 };
  function drawCities(c, v, flash, calm) {
    c.globalAlpha = calm ? 0.55 : 0.75 + 0.25 * flash;
    c.drawImage(cityFar(), v.cityX - 640, -228, 1200, 260);
    c.globalAlpha = calm ? 0.25 : 0.5 + 0.5 * flash;
    c.drawImage(cityNear(), v.cityX - 540 + (calm ? 0 : 60), -240, 1200, 260);
    c.globalAlpha = 1;
  }
  function drawBeast(c, v, t, a) {
    if (a <= 0.01) return;
    const x = v.beastX,
      // alt kenarı hep dalgaların altında kalır
      y = Math.max(-368, 50 - 430 * v.beastS) + 7 * Math.sin(t * 0.8);
    // arkasında soluk aydınlık: karaltı okunsun
    const gx = x + 520 * v.beastS,
      gy = y + 190 * v.beastS,
      gr = 520 * v.beastS;
    c.fillStyle = radial(c, gx, gy, 0, gr, [
      [0, `rgba(118,166,148,${0.55 * cl1(a)})`],
      [1, 'rgba(118,166,148,0)'],
    ]);
    c.fillRect(gx - gr, gy - gr, gr * 2, gr * 2);
    c.globalAlpha = cl1(a);
    c.drawImage(beastSprite(), x, y, 900 * v.beastS, 430 * v.beastS);
    c.globalAlpha = 1;
    // gözü
    const ex = x + 762 * v.beastS,
      ey = y + 128 * v.beastS;
    halo(c, ex, ey, 30, 16, a);
    c.fillStyle = '#F4E08A';
    c.globalAlpha = cl1(a);
    c.beginPath();
    c.ellipse(ex, ey, 8, 3.6, 0.2, 0, TAU);
    c.fill();
    c.globalAlpha = 1;
  }
  // o: {swell, rain, flash, city, beast, calm, boatX, boatS, ping}
  function drawSurface(c, v, t, o) {
    drawSky(c, v, t, o.flash);
    drawCities(c, v, o.city, o.calm);
    drawBeast(c, v, t, o.beast);
    drawFog(c, v, t, -14, 100, 7, o.calm ? 0.5 : 0.34, 3);
    boatPose(o.boatX, t, o.swell, POSE);
    drawWave(c, v, LAYERS[0], t, o.swell, o.flash);
    drawFog(c, v, t, 14, 58, 14, o.calm ? 0.34 : 0.2, 7);
    drawBoat(c, t, POSE, o.boatS);
    drawWave(c, v, LAYERS[1], t, o.swell, o.flash);
    drawReflection(c, t, POSE, o.boatS);
    drawSonar(c, POSE, o.ping);
    drawWave(c, v, LAYERS[2], t, o.swell, o.flash);
    drawFog(c, v, t, 76, 70, -18, 0.15, 11);
    drawWave(c, v, LAYERS[3], t, o.swell, o.flash);
  }

  // ---- görünüm: kipe göre ölçek ve konum
  function setView(v, mode, W, H, tx) {
    let z, fx, fy, wx;
    if (mode === 'card') {
      z = Math.max(0.3, W / 480);
      wx = 0;
      fx = 0.5;
      fy = 0.68;
    } else if (mode === 'hero') {
      z = Math.max(0.5, H / 390);
      wx = 0;
      fx = W < 600 ? 0.66 : 0.7;
      fy = 0.68;
    } else {
      z = Math.min(Math.max(W / 1100, H / 620), W / 520);
      wx = 0;
      fx = 0.5;
      fy = 0.6;
    }
    v.z = z;
    v.ox = W * fx - wx * z - tx * 14 * (H / 600);
    v.oy = H * fy;
    v.xl = -v.ox / z;
    v.xr = (W - v.ox) / z;
    v.yt = -v.oy / z;
  }
  function placeLandmarks(v, W) {
    const narrow = W / v.z < 700;
    v.cityX = narrow ? -90 : 0;
    v.beastS = narrow ? 0.68 : 1.15;
    v.beastX = narrow ? -385 : -660;
    v.flashX = narrow ? -80 : -240;
  }
  function paintWorld(c, v, camY, draw) {
    c.save();
    c.translate(v.ox, v.oy - camY * v.z);
    c.scale(v.z, v.z);
    draw();
    c.restore();
  }

  // ---- derine dalış (ekran koordinatı)
  function drawRuins(c, W, H, u) {
    const s = Math.max(W / 1200, H / 700);
    [
      [cityFar, 1.3, 0.55, 0.2],
      [cityNear, 1.9, 0.8, 0.55],
    ].forEach(([tex, k, a, lag], i) => {
      const w = 1200 * s * k,
        h = 260 * s * k,
        y = H * (1.35 + lag) - u * H * (1.1 + lag * 0.8) - h * 0.5;
      c.globalAlpha = a * (1 - seg(u, 0.65, 1));
      c.drawImage(tex(), W / 2 - w * (0.45 + 0.1 * i), y, w, h);
    });
    c.globalAlpha = 1;
  }
  function drawSnow(c, W, H, t, scroll, a) {
    c.fillStyle = '#B5CDBE';
    for (let b = 0; b < 3; b++) {
      const r = (0.7 + b * 0.6) * Math.max(0.8, H / 700);
      c.globalAlpha = (0.1 + b * 0.07) * a;
      c.beginPath();
      for (let i = 0; i < 40; i++) {
        const k = b * 40 + i,
          x = mod(hz(k, 11) * W + 12 * Math.sin(t * 0.7 + k), W),
          y = mod(hz(k, 12) * H - scroll * H * (0.3 + b * 0.35) - t * (6 + b * 5), H);
        c.moveTo(x + r, y);
        c.arc(x, y, r, 0, TAU);
      }
      c.fill();
    }
    c.globalAlpha = 1;
  }
  // dalgıç: pirinç başlık, ağır çizmeler, hava hortumu, elinde fener
  const diverSprite = sprite(180, 220, K * 1.4, g => {
    g.translate(80, 104);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const limb = (w, col, pts) => {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.beginPath();
      pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.stroke();
    };
    limb(17, '#17221E', [
      [-6, 26],
      [-18, 52],
      [-22, 78],
    ]);
    limb(17, '#1F2C27', [
      [8, 26],
      [14, 54],
      [8, 80],
    ]);
    g.fillStyle = '#4A321C';
    g.fillRect(-34, 76, 24, 13);
    g.fillRect(-2, 78, 25, 13);
    g.fillStyle = '#3A2A1A';
    g.beginPath();
    g.roundRect(-34, -26, 20, 46, 8);
    g.fill();
    g.fillStyle = linear(g, -20, -30, 24, 30, [
      [0, '#24332D'],
      [1, '#3D4A36'],
    ]);
    g.beginPath();
    g.roundRect(-20, -28, 40, 60, 16);
    g.fill();
    g.fillStyle = '#5A4426';
    g.fillRect(-19, 14, 38, 7);
    limb(13, '#1B2723', [
      [-12, -16],
      [-32, 4],
      [-30, 26],
    ]);
    limb(13, '#33422F', [
      [12, -16],
      [34, -4],
      [50, 2],
    ]);
    // başlık
    g.fillStyle = radial(g, 10, -52, 2, 30, [
      [0, '#B89454'],
      [0.55, '#6E5128'],
      [1, '#2C1F10'],
    ]);
    g.beginPath();
    g.arc(2, -46, 23, 0, TAU);
    g.fill();
    g.fillStyle = '#4C381C';
    g.fillRect(-20, -30, 42, 8);
    g.strokeStyle = '#8C6D38';
    g.lineWidth = 3;
    g.fillStyle = '#0B1A18';
    g.beginPath();
    g.arc(10, -46, 11, 0, TAU);
    g.fill();
    g.stroke();
    g.strokeStyle = '#E9D58A88';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(10, -46, 7, -0.9, 0.5);
    g.stroke();
    // fener
    g.strokeStyle = '#6A5230';
    g.beginPath();
    g.moveTo(52, 2);
    g.lineTo(58, 12);
    g.stroke();
    g.fillStyle = '#FFE58E';
    g.fillRect(52, 14, 13, 17);
    g.fillStyle = '#3A2A18';
    g.fillRect(50, 11, 17, 4);
    g.fillRect(50, 30, 17, 4);
    g.fillRect(57.6, 14, 1.8, 17);
  });
  function drawDiver(c, W, H, t, u) {
    const k = (H / 600) * lerp(1.25, 0.45, ease(u)),
      x = W * 0.5 + Math.sin(t * 2) * 9 * k - 20 * k,
      y = H * lerp(-0.1, 0.72, easeOut(u * 0.75 + 0.25 * u * u)),
      dim = 1 - seg(u, 0.62, 1);
    halo(c, x + 58 * k, y + 22 * k, 250 * k, 230 * k, 0.55 * dim);
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    c.rotate(0.1 * Math.sin(t * 1.6));
    // hava hortumu yukarı uzanır
    c.strokeStyle = '#3C4A40';
    c.globalAlpha = dim;
    c.lineWidth = 3.5;
    c.beginPath();
    c.moveTo(-8, -66);
    c.bezierCurveTo(-60, -170, 40, -280, -20, -900);
    c.stroke();
    c.drawImage(diverSprite(), -80, -104, 180, 220);
    c.restore();
    halo(c, x + 58 * k, y + 22 * k, 46 * k, 46 * k, 0.9 * dim);
    // kabarcıklar
    c.strokeStyle = '#BFE0CF';
    c.lineWidth = 1.2;
    for (let i = 0; i < 14; i++) {
      const age = mod(t * 0.9 + i / 14, 1);
      c.globalAlpha = (1 - age) * 0.5 * dim;
      c.beginPath();
      c.arc(x + Math.sin(i * 5 + t * 3) * 14 * k * age, y - (60 + age * 220) * k, (2 + 4 * hz(i, 3)) * k, 0, TAU);
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  // su çizgisi: kamera batarken merceğin üstüne doğru yükselir
  function waterLine(c, W, H, t, lineY) {
    c.beginPath();
    for (let i = 0; i <= 48; i++) {
      const x = (W * i) / 48,
        y = lineY + (Math.sin(i * 0.45 + t * 7) * 0.014 + Math.sin(i * 1.05 - t * 5) * 0.006) * H;
      if (i) c.lineTo(x, y);
      else c.moveTo(x, y);
    }
  }
  function drawDeep(c, W, H, t, lineY, u) {
    const top = Math.max(0, lineY - H * 0.03);
    c.save();
    waterLine(c, W, H, t, lineY);
    c.lineTo(W, H + 2);
    c.lineTo(0, H + 2);
    c.closePath();
    c.clip();
    const fade = seg(u, 0, 0.85);
    const rgb = `${lerp(16, 3, fade) | 0},${lerp(42, 8, fade) | 0},${lerp(36, 8, fade) | 0}`;
    c.fillStyle = linear(c, 0, top, 0, Math.max(H, top + 1), [
      [0, `rgb(${rgb})`],
      [1, '#010303'],
    ]);
    c.fillRect(0, top, W, H - top);
    // yüzeyden süzülen ışık
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = '#4E7A62';
    for (let i = 0; i < 5; i++) {
      const x = W * (0.1 + 0.2 * i) + 30 * Math.sin(t + i * 2);
      c.globalAlpha = 0.07 * (1 - fade);
      path(c, [
        [x, top],
        [x + W * 0.06, top],
        [x - W * 0.05, H],
        [x - W * 0.2, H],
      ]);
      c.fill();
    }
    c.globalCompositeOperation = 'source-over';
    c.globalAlpha = 1;
    halo(c, W / 2, H * 0.92, W * 0.75, H * 0.5, 0.2 * seg(u, 0.15, 0.45) * (1 - seg(u, 0.7, 1)));
    drawRuins(c, W, H, u);
    drawSnow(c, W, H, t, u * 1.6, 1);
    drawDiver(c, W, H, t, u);
    c.restore();
    if (lineY > -H * 0.05) {
      waterLine(c, W, H, t, lineY);
      c.strokeStyle = '#9FC4B0';
      c.globalAlpha = 0.55;
      c.lineWidth = Math.max(2, H * 0.006);
      c.stroke();
      c.globalAlpha = 1;
    }
  }

  // ---- dev göz
  const irisTex = once(() => {
    const n = SM ? 320 : 448;
    return pix(n, n, (x, y) => {
      const dx = x * 2 - 1,
        dy = y * 2 - 1,
        r = Math.hypot(dx, dy),
        a = Math.atan2(dy, dx) / TAU + 0.5,
        w = NZ(a * 24, r * 5, 24, 4),
        fib = NZ(a * 96 + w * 3, r * 3.5, 96, 4),
        spot = NZ(dx * 9 + 9, dy * 9 + 9, 256, 4),
        C = ramp(
          [
            [250, 214, 92],
            [196, 158, 46],
            [116, 112, 38],
            [46, 68, 36],
            [8, 18, 12],
          ],
          r * 1.05 + (spot - 0.5) * 0.5,
        ),
        m = 0.35 + 1.35 * fib * fib + (w - 0.5) * 0.5,
        rim = 1 - smo((r - 0.86) / 0.14);
      return [C[0] * m * rim, C[1] * m * rim, C[2] * m * rim, 255 * (1 - smo((r - 0.985) / 0.015))];
    });
  });
  const skinTex = once(() =>
    pix(384, 384, (x, y) => {
      const w = NZ(x * 7, y * 7, 7, 4),
        n = NZ(x * 18 + w * 4, y * 26 + w * 4, 256, 4),
        ridge = 1 - Math.abs(n - 0.5) * 5,
        v = NZ(x * 4, y * 4 + 9, 4, 5),
        m = cl1(ridge) * 0.7 + v * 0.8;
      return [10 + 26 * m, 17 + 38 * m, 15 + 31 * m];
    }),
  );
  const EYE = { cx: 0, cy: 0, rx: 0, ir: 0 };
  // göz kapağı açıklığı: badem biçimi
  function lidPath(c, open) {
    const { cx, cy, rx } = EYE,
      up = rx * 0.66 * open,
      down = rx * 0.5 * open;
    c.beginPath();
    c.moveTo(cx - rx, cy);
    c.bezierCurveTo(cx - rx * 0.5, cy - up, cx + rx * 0.45, cy - up * 1.05, cx + rx, cy - rx * 0.03);
    c.bezierCurveTo(cx + rx * 0.45, cy + down, cx - rx * 0.5, cy + down * 1.05, cx - rx, cy);
    c.closePath();
  }
  function drawLidFolds(c, open) {
    const { cx, cy, rx } = EYE;
    for (let i = 1; i <= 4; i++) {
      const lift = rx * (0.66 * open + i * 0.09),
        drop = rx * (0.5 * open + i * 0.085),
        wide = rx * (1 + i * 0.07);
      [-lift, drop].forEach(h => {
        c.beginPath();
        c.moveTo(cx - wide, cy);
        c.bezierCurveTo(cx - wide * 0.5, cy + h, cx + wide * 0.45, cy + h * 1.05, cx + wide, cy);
        c.strokeStyle = '#000000';
        c.lineWidth = rx * 0.028;
        c.globalAlpha = 0.6 - i * 0.1;
        c.stroke();
        c.strokeStyle = '#4C6656';
        c.lineWidth = rx * 0.006;
        c.globalAlpha = 0.5 - i * 0.09;
        c.stroke();
      });
    }
    c.globalAlpha = 1;
  }
  function drawVeins(c) {
    const { cx, cy, rx, ir } = EYE;
    c.strokeStyle = '#8A3A28';
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * TAU + hz(i, 3),
        x0 = cx + Math.cos(a) * rx * 1.05,
        y0 = cy + Math.sin(a) * rx * 0.6,
        x1 = cx + Math.cos(a + (hz(i, 4) - 0.5) * 0.5) * ir * 0.96,
        y1 = cy + Math.sin(a + (hz(i, 4) - 0.5) * 0.5) * ir * 0.96;
      c.globalAlpha = 0.25 + 0.35 * hz(i, 5);
      c.lineWidth = rx * (0.002 + 0.004 * hz(i, 6));
      c.beginPath();
      c.moveTo(x0, y0);
      c.quadraticCurveTo(
        (x0 + x1) / 2 + (hz(i, 7) - 0.5) * rx * 0.2,
        (y0 + y1) / 2 + (hz(i, 8) - 0.5) * rx * 0.2,
        x1,
        y1,
      );
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  function pupilPath(c, pw, ph) {
    c.beginPath();
    c.ellipse(EYE.cx, EYE.cy, pw, ph, 0, 0, TAU);
  }
  function drawBall(c, t, pw, ph) {
    const { cx, cy, rx, ir } = EYE;
    c.fillStyle = radial(c, cx, cy, ir * 0.6, rx * 1.05, [
      [0, '#4A5232'],
      [0.45, '#26301F'],
      [1, '#040706'],
    ]);
    c.fillRect(cx - rx, cy - rx, rx * 2, rx * 2);
    drawVeins(c);
    const look = Math.sin(t * 2.3) * ir * 0.012;
    c.save();
    c.translate(cx + look, cy);
    c.rotate(0.02 * Math.sin(t * 1.7));
    c.drawImage(irisTex(), -ir, -ir, ir * 2, ir * 2);
    c.restore();
    c.fillStyle = '#000';
    c.shadowColor = '#000';
    c.shadowBlur = ir * 0.08;
    pupilPath(c, pw, ph);
    c.fill();
    c.shadowBlur = 0;
    // ıslak parlama ve fenerin yansıması
    halo(c, cx - ir * 0.42, cy - ir * 0.4, ir * 0.26, ir * 0.18, 0.55);
    c.fillStyle = '#EAF4D8';
    c.globalAlpha = 0.75;
    c.beginPath();
    c.ellipse(cx - ir * 0.4, cy - ir * 0.39, ir * 0.055, ir * 0.035, -0.6, 0, TAU);
    c.arc(cx + ir * 0.3, cy + ir * 0.36, ir * 0.016, 0, TAU);
    c.fill();
    c.globalAlpha = 1;
  }
  // open: kapak, narrow: bebek daralması, zoom: göze yaklaşma
  function drawEye(c, W, H, t, open, narrow, zoom) {
    EYE.cx = W / 2;
    EYE.cy = H * 0.48;
    EYE.rx = Math.max(W * 0.62, Math.min(H * 0.8, W * 1.05));
    EYE.ir = EYE.rx * 0.5;
    const ir = EYE.ir,
      pw = ir * lerp(0.46, 0.13, narrow),
      ph = ir * lerp(0.62, 0.74, narrow);
    c.save();
    c.translate(EYE.cx, EYE.cy);
    c.scale(zoom, zoom);
    c.translate(-EYE.cx, -EYE.cy);
    const s = Math.max(W, H) * 1.3;
    c.drawImage(skinTex(), EYE.cx - s / 2, EYE.cy - s / 2, s, s);
    c.fillStyle = radial(c, EYE.cx, EYE.cy, EYE.rx * 0.5, s * 0.6, [
      [0, '#0000'],
      [1, '#000F'],
    ]);
    c.fillRect(EYE.cx - s / 2, EYE.cy - s / 2, s, s);
    drawLidFolds(c, open);
    if (open > 0.005) {
      c.save();
      lidPath(c, open);
      c.clip();
      drawBall(c, t, pw, ph);
      // üst kapağın gölgesi
      c.fillStyle = linear(c, 0, EYE.cy - EYE.rx * 0.5 * open, 0, EYE.cy, [
        [0, '#000E'],
        [1, '#0000'],
      ]);
      c.fillRect(EYE.cx - EYE.rx, EYE.cy - EYE.rx * open, EYE.rx * 2, EYE.rx * open);
      c.restore();
      lidPath(c, open);
      c.strokeStyle = '#010201';
      c.lineWidth = EYE.rx * 0.035;
      c.stroke();
      c.strokeStyle = '#7A8A5A55';
      c.lineWidth = EYE.rx * 0.006;
      c.stroke();
    }
    c.restore();
    return { pw: pw * zoom, ph: ph * zoom };
  }

  // ---- son: sakin sis, teknenin ışığı; başlık için orta boş kalır
  function drawCalm(c, v, W, H, t, scale) {
    c.save();
    c.translate(W / 2, H / 2);
    c.scale(scale, scale);
    c.translate(-W / 2, -H / 2);
    const z = v.z,
      oy = v.oy,
      xl = v.xl,
      xr = v.xr,
      yt = v.yt;
    v.oy = H * 0.6;
    v.yt = -v.oy / z;
    const narrow = W / z < 700;
    paintWorld(c, v, 0, () =>
      drawSurface(c, v, t, {
        swell: 0.28,
        flash: 0.16,
        city: 0,
        beast: 0,
        calm: true,
        boatX: narrow ? 0 : 190,
        boatS: 0.72,
        ping: 0,
      }),
    );
    v.oy = oy;
    v.yt = yt;
    v.xl = xl;
    v.xr = xr;
    c.restore();
    drawRain(c, W, H, t, 0.35);
  }

  // ---- geçiş bölümleri
  function fullSurface(c, v, W, H, t, tx) {
    const sink = ease(seg(t, T.dive, T.dive + 0.7)),
      camY = sink * 150,
      f1 = strike(t, T.bolt1),
      f2 = strike(t, T.bolt2),
      flash = Math.max(f1, f2);
    if (f2 > f1) v.flashX = v.beastX + 420 * v.beastS;
    paintWorld(c, v, camY, () => {
      drawSurface(c, v, t, {
        swell: 1.2,
        flash,
        city: flash,
        beast: t < T.bolt2 ? 0 : f2 * 2 + 0.16 * (1 - seg(t, T.bolt2 + 0.3, T.bolt2 + 0.9)),
        calm: false,
        boatX: 40,
        boatS: 1.12,
        ping: (t - T.ping) * 1.1,
      });
      drawBolt(c, v.flashX - 250, 5, t < T.bolt2 ? f1 : 0);
      drawBolt(c, v.beastX + 720 * v.beastS + 120, 9, f2);
    });
    drawRain(c, W, H, t, 1 - seg(sink, 0, 0.35));
    // kamera su altına geçer
    const lineY = H * (1.06 - 1.18 * sink);
    if (sink > 0) drawDeep(c, W, H, t, lineY, seg(t, T.dive + 0.2, T.dark + 0.15));
    if (flash > 0.02) {
      c.fillStyle = '#CFEBDD';
      c.globalAlpha = flash * 0.12;
      c.fillRect(0, 0, W, H);
      c.globalAlpha = 1;
    }
  }
  function fullEye(c, v, W, H, t) {
    const open = ease(seg(t, T.eye, T.eye + 0.5)),
      narrow = easeOut(seg(t, T.slit, T.slit + 0.22)),
      dive = easeIn(seg(t, T.through, T.calm)),
      zoom = 1 + 0.07 * seg(t, T.eye, T.through) + dive * 3.2;
    const P = drawEye(c, W, H, t, open, narrow, zoom);
    drawSnow(c, W, H, t, t * 0.2, 0.5 * (1 - dive));
    // karadan belirme
    const veil = 1 - seg(t, T.eye - 0.1, T.eye + 0.35);
    if (veil > 0) {
      c.globalAlpha = veil;
      c.fillStyle = '#010303';
      c.fillRect(0, 0, W, H);
      c.globalAlpha = 1;
    }
    if (dive <= 0) return;
    // bebek genişler, içinden sakin deniz görünür
    const grow = easeIn(seg(t, T.through + 0.08, T.calm)),
      pw = lerp(P.pw * 0.92, Math.hypot(W, H), grow),
      ph = lerp(P.ph * 0.92, Math.hypot(W, H), grow);
    c.save();
    pupilPath(c, pw, ph);
    c.clip();
    drawCalm(c, v, W, H, t, 1 + 0.25 * (1 - grow));
    c.fillStyle = '#000';
    c.globalAlpha = 1 - seg(t, T.through + 0.1, T.calm - 0.15);
    c.fillRect(0, 0, W, H);
    c.restore();
    c.save();
    c.strokeStyle = '#000';
    c.globalAlpha = 0.6 * (1 - grow);
    c.lineWidth = Math.max(8, pw * 0.14);
    pupilPath(c, pw, ph);
    c.stroke();
    c.restore();
  }
  function renderFull(c, v, W, H, t, tx) {
    if (t < T.dark + 0.15) fullSurface(c, v, W, H, t, tx);
    else if (t < T.calm) fullEye(c, v, W, H, t);
    else drawCalm(c, v, W, H, t, 1);
    // dalışın sonu karanlığa gömülür
    const black = seg(t, T.dark - 0.25, T.dark + 0.1) * (t < T.dark + 0.15 ? 1 : 0);
    if (black > 0) {
      c.globalAlpha = black;
      c.fillStyle = '#010303';
      c.fillRect(0, 0, W, H);
      c.globalAlpha = 1;
    }
  }
  // kart ve üst şerit: ağır dalga, ara ara şimşek ve uzaktaki gölge
  function renderLoop(c, v, W, H, t, mode) {
    const u = mod(t + 7.6, 11),
      f = strike(u, 8.4);
    paintWorld(c, v, 0, () => {
      drawSurface(c, v, t, {
        swell: 0.75,
        flash: 0.2 + f * 0.8,
        city: 0.3 + f,
        beast: f * 1.1 + (u > 8.4 && u < 10 ? 0.1 : 0),
        calm: false,
        boatX: 0,
        boatS: mode === 'card' ? 1 : 0.9,
        ping: mod(t, 7) - 5.4,
      });
      drawBolt(c, v.beastX + 260, 9, f);
    });
    drawRain(c, W, H, t, 0.7);
  }
  function vignette(c, W, H, mode) {
    c.fillStyle = radial(c, W * 0.55, H * 0.55, Math.min(W, H) * 0.35, Math.hypot(W, H) * 0.65, [
      [0, '#0000'],
      [1, '#000A'],
    ]);
    c.fillRect(0, 0, W, H);
    if (mode !== 'hero') return;
    // üst şeritte yazılar solda: orası sakin ve koyu
    c.fillStyle = linear(c, 0, 0, W * 0.72, 0, [
      [0, '#050A0AE6'],
      [0.55, '#050A0A99'],
      [1, '#050A0A00'],
    ]);
    c.fillRect(0, 0, W * 0.72, H);
  }

  return () => {
    const view = { z: 1 };
    let clock = 0;
    return (c, W, H, dt, state, p) => {
      const mode = p.mode,
        full = mode === 'full';
      clock += dt;
      const t = full ? p.t : clock + 1.3;
      setView(view, mode, W, H, p.tx || 0);
      placeLandmarks(view, W);
      c.save();
      c.fillStyle = '#030808';
      c.fillRect(0, 0, W, H);
      if (full) renderFull(c, view, W, H, t, p.tx || 0);
      else renderLoop(c, view, W, H, t, mode);
      vignette(c, W, H, mode);
      c.restore();
    };
  };
})();
