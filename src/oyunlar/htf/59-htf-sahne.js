// ==== How to Fish sahnesi: aksam denizi, tekne ve can, can batar, kamera suya dalar, altin balik firlar ve sicrama ekrani doldurur.
// Dunya birimi: 600 yukseklik; su yuzeyi y=330, yan kesit (su altini gorursun). Hepsi koddan cizilir.
// Gecis (full) zaman cizelgesi, ses (59-htf.js) ayni degerleri kullanir.
const HTF_T = {
  nibble1: 0.95, // ilk dokunus
  nibble2: 1.42, // ikinci, daha guclu
  lift: 1.72, // can bir an kalkar
  snap: 1.95, // can suya cekilir
  dive: 3.05, // kamera dibe vardi
  whale: 2.75, // dev golge girer
  tight: 3.62, // misina gerilir
  shoot: 3.78, // balik yukari firlar
  burst: 4.35, // yuzeyi yarar
  apex: 4.8, // havada en yuksek
  land: 5.2, // tekneye duser
};

const htfScene = (() => {
  const SM = innerWidth < 700,
    K = SM ? 1.1 : 1.6,
    TAU = Math.PI * 2;
  const SU = 330, // su yuzeyi
    HORIZON = 296,
    SKY_TOP = -700,
    WATER_TOP = SU - 4,
    WATER_H = 2800,
    CAM_DEEP = 900,
    BOAT_X = 450,
    FLOAT_X = 735,
    BURST_X = 781, // balik yuzeyi bu x'te yarar
    SUN_X = 1110,
    SUN_Y = 262;
  // olta: kayiktan elin tuttugu yer ve rest uc noktasi (dunya)
  const ROD_BASE = [96, -74],
    ROD_TIP = [240, -162];
  const COL = {
    coral: '#E8503A',
    brass: '#C9A24B',
  };
  const T = HTF_T;

  // ---- kucuk yardimcilar
  function lerp(a, b, u) {
    return a + (b - a) * u;
  }
  function seg(t, a, b) {
    return cl1((t - a) / (b - a));
  }
  function easeInOut(u) {
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }
  function easeOut(u) {
    return 1 - Math.pow(1 - u, 3);
  }
  function mod(a, n) {
    return ((a % n) + n) % n;
  }
  // 0..1 yarim sinus darbesi: t0'da baslar, w saniye surer
  function pulse(t, t0, w) {
    const u = (t - t0) / w;
    return u > 0 && u < 1 ? Math.sin(u * Math.PI) : 0;
  }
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
  // bir kez cizilip saklanan resim; k: cozunurluk katsayisi
  function sprite(w, h, k, draw) {
    return once(() => {
      const cv = CV(w * k, h * k),
        g = cv.getContext('2d');
      g.scale(k, k);
      draw(g);
      return cv;
    });
  }
  function poly(g, pts) {
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.closePath();
  }
  // dort uclu parilti yildizi
  function star(c, x, y, r, rot, alpha) {
    if (alpha <= 0.01) return;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.globalAlpha = cl1(alpha);
    c.beginPath();
    c.moveTo(0, -r);
    c.quadraticCurveTo(r * 0.1, -r * 0.1, r, 0);
    c.quadraticCurveTo(r * 0.1, r * 0.1, 0, r);
    c.quadraticCurveTo(-r * 0.1, r * 0.1, -r, 0);
    c.quadraticCurveTo(-r * 0.1, -r * 0.1, 0, -r);
    c.fill();
    c.restore();
  }

  // ---- gokyuzu, deniz sutunu, uzak deniz seridi (1 piksel genisliginde dokular, gerilerek cizilir)
  const skyTex = once(() => {
    const h = SU - SKY_TOP,
      cv = CV(4, h),
      g = cv.getContext('2d'),
      at = y => (y - SKY_TOP) / h;
    g.fillStyle = linear(g, 0, 0, 0, h, [
      [at(-700), '#131E3A'],
      [at(-330), '#2B3C69'],
      [at(-130), '#675F8F'],
      [at(40), '#BC7A8C'],
      [at(170), '#EE946C'],
      [at(260), '#FFB874'],
      [at(330), '#FFDDA2'],
    ]);
    g.fillRect(0, 0, 4, h);
    return cv;
  });
  const waterTex = once(() => {
    const cv = CV(4, WATER_H),
      g = cv.getContext('2d');
    g.fillStyle = linear(g, 0, 0, 0, WATER_H, [
      [0, '#5CC0B2'],
      [30 / WATER_H, '#3FA6A3'],
      [130 / WATER_H, '#2A8892'],
      [320 / WATER_H, '#1D6C7C'],
      [650 / WATER_H, '#134F62'],
      [1100 / WATER_H, '#0B3849'],
      [1700 / WATER_H, '#06232F'],
      [1, '#031219'],
    ]);
    g.fillRect(0, 0, 4, WATER_H);
    return cv;
  });
  const farSeaTex = once(() => {
    const h = SU - HORIZON + 6,
      cv = CV(4, h),
      g = cv.getContext('2d');
    g.fillStyle = linear(g, 0, 0, 0, h, [
      [0, '#FFD59C'],
      [0.3, '#EDA27F'],
      [0.62, '#6A9CA2'],
      [1, '#2E8089'],
    ]);
    g.fillRect(0, 0, 4, h);
    return cv;
  });

  // ---- bulutlar: ustu mor, alti gun batimi turuncusu
  function cloudSprite(seed) {
    return sprite(400, 120, K, g => {
      // yumusak yuvarlak lekeler: ustu mor golge, alti gun batimi sicakligi
      for (let i = 0; i < 16; i++) {
        const x = 70 + (260 * i) / 15 + 14 * (hz(i, seed) - 0.5),
          y = 62 + 16 * Math.sin(i * 0.9 + seed) + 8 * (hz(i, seed + 1) - 0.5),
          rx = 40 + 22 * hz(i, seed + 2),
          squash = 0.26 + 0.14 * hz(i, seed + 3);
        g.save();
        g.translate(x, y);
        g.scale(1, squash);
        g.fillStyle = radial(g, 0, 0, 0, rx, [
          [0, '#FFC8928C'],
          [0.5, '#F0A08A66'],
          [1, '#B58AA800'],
        ]);
        g.fillRect(-rx, -rx, rx * 2, rx * 2);
        g.restore();
      }
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = linear(g, 0, 20, 0, 100, [
        [0, '#8D79A8AA'],
        [0.55, '#F2A58A00'],
        [1, '#FFD09A55'],
      ]);
      g.fillRect(0, 0, 400, 120);
    });
  }
  const clouds = [cloudSprite(3), cloudSprite(11), cloudSprite(23)];
  const CLOUD_LIST = [
    { i: 0, x: 120, y: 70, s: 1.0, v: 5, a: 0.8 },
    { i: 1, x: 640, y: 128, s: 1.25, v: 3.5, a: 0.7 },
    { i: 2, x: 1010, y: 52, s: 0.85, v: 4.5, a: 0.75 },
    { i: 0, x: 1450, y: 150, s: 0.7, v: 3, a: 0.6 },
    { i: 1, x: -260, y: 36, s: 1.1, v: 4, a: 0.6 },
  ];

  // ---- adalar: koyu silueti, sirt ve palmiyeler
  function palm(g, x, y, h, lean) {
    g.strokeStyle = '#14293A';
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + lean * 0.2, y - h * 0.6, x + lean, y - h);
    g.stroke();
    g.fillStyle = '#16303F';
    const tx = x + lean,
      ty = y - h;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * (0.08 + (0.84 * i) / 6),
        len = 20 + 6 * hz(i, 4),
        ex = tx + Math.cos(a) * len,
        ey = ty + Math.sin(a) * len * 0.55 + len * 0.3,
        mx = tx + Math.cos(a) * len * 0.55,
        my = ty + Math.sin(a) * len * 0.9 - 4;
      g.beginPath();
      g.moveTo(tx, ty);
      g.quadraticCurveTo(mx, my - 2.5, ex, ey);
      g.quadraticCurveTo(mx, my + 3, tx, ty);
      g.fill();
    }
  }
  const islandBig = sprite(420, 150, K, g => {
    g.fillStyle = linear(g, 0, 50, 0, 150, [
      [0, '#34566B'],
      [1, '#142B3A'],
    ]);
    g.beginPath();
    g.moveTo(0, 150);
    g.bezierCurveTo(26, 134, 54, 112, 94, 102);
    g.bezierCurveTo(130, 94, 152, 106, 188, 82);
    g.bezierCurveTo(224, 60, 264, 68, 294, 94);
    g.bezierCurveTo(332, 100, 382, 122, 420, 150);
    g.closePath();
    g.fill();
    palm(g, 214, 80, 44, 10);
    palm(g, 232, 82, 38, -6);
    palm(g, 118, 100, 30, 8);
    palm(g, 306, 100, 26, -8);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = linear(g, 0, 40, 0, 120, [
      [0, '#F6A87A70'],
      [1, '#F6A87A00'],
    ]);
    g.fillRect(0, 0, 420, 150);
  });
  const islandFar = sprite(300, 70, K, g => {
    g.fillStyle = linear(g, 0, 0, 0, 70, [
      [0, '#9B8FA3'],
      [1, '#7E8DA0'],
    ]);
    g.beginPath();
    g.moveTo(0, 70);
    g.bezierCurveTo(40, 56, 70, 30, 120, 28);
    g.bezierCurveTo(170, 26, 210, 46, 240, 52);
    g.bezierCurveTo(262, 56, 280, 64, 300, 70);
    g.closePath();
    g.fill();
  });

  // ---- tekne govdesi (kenardan; orijin su cizgisinin ortasi, +x pruva)
  const boatSprite = sprite(340, 190, K, g => {
    g.translate(170, 130);
    // dis motor
    g.fillStyle = linear(g, -146, 0, -112, 0, [
      [0, '#2B3640'],
      [1, '#46535E'],
    ]);
    g.beginPath();
    g.roundRect(-140, -64, 30, 46, 6);
    g.fill();
    g.fillStyle = linear(g, 0, -74, 0, -48, [
      [0, '#F26B52'],
      [1, '#C93D2E'],
    ]);
    g.beginPath();
    g.roundRect(-144, -74, 38, 24, [10, 10, 4, 4]);
    g.fill();
    g.fillStyle = '#FFF3DC';
    g.fillRect(-143, -62, 36, 3);
    g.fillStyle = '#39464F';
    poly(g, [
      [-132, -20],
      [-116, -20],
      [-120, 38],
      [-130, 38],
    ]);
    g.fill();
    g.fillStyle = '#26323A';
    g.beginPath();
    g.ellipse(-124, 40, 9, 3.6, 0, 0, TAU);
    g.fill();
    // govde
    const hull = () => {
      g.beginPath();
      g.moveTo(-122, -34);
      g.bezierCurveTo(-60, -30, 40, -40, 124, -54);
      g.bezierCurveTo(136, -40, 128, -14, 102, 5);
      g.bezierCurveTo(72, 17, 30, 18, -10, 18);
      g.lineTo(-100, 18);
      g.bezierCurveTo(-114, 12, -122, -10, -122, -34);
      g.closePath();
    };
    hull();
    g.fillStyle = linear(g, 0, -54, 0, 18, [
      [0, '#FFF9EA'],
      [0.55, '#F0E3C8'],
      [1, '#CDBB98'],
    ]);
    g.fill();
    g.save();
    hull();
    g.clip();
    // mercan serit
    g.strokeStyle = '#E8503A';
    g.lineWidth = 8;
    g.beginPath();
    g.moveTo(-130, -18);
    g.bezierCurveTo(-60, -14, 40, -24, 134, -38);
    g.stroke();
    g.strokeStyle = '#FFF3DC';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-130, -10);
    g.bezierCurveTo(-60, -6, 40, -16, 134, -30);
    g.stroke();
    // su cizgisi alt boyasi
    g.fillStyle = '#1D5560';
    g.fillRect(-130, 0, 270, 30);
    g.fillStyle = '#FFF3DC';
    g.globalAlpha = 0.7;
    g.fillRect(-130, -1.5, 270, 1.8);
    g.globalAlpha = 1;
    // gorunum: uclarda koyulasma, ustte parilti
    g.fillStyle = linear(g, -122, 0, 126, 0, [
      [0, '#00000030'],
      [0.25, '#00000000'],
      [0.8, '#00000000'],
      [1, '#00000026'],
    ]);
    g.fillRect(-130, -60, 270, 90);
    g.restore();
    // korkuluk: pirinc
    g.strokeStyle = COL.brass;
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-122, -35);
    g.bezierCurveTo(-60, -31, 40, -41, 124, -55);
    g.stroke();
    g.strokeStyle = '#FFE9A8';
    g.lineWidth = 0.9;
    g.beginPath();
    g.moveTo(-118, -36.2);
    g.bezierCurveTo(-60, -32.4, 40, -42.4, 118, -55.6);
    g.stroke();
    // konsol ve cam
    g.fillStyle = linear(g, 0, -66, 0, -44, [
      [0, '#EE5A43'],
      [1, '#BE3A2B'],
    ]);
    g.beginPath();
    g.roundRect(-34, -66, 46, 22, [6, 6, 2, 2]);
    g.fill();
    g.fillStyle = '#26323A';
    g.beginPath();
    g.arc(-14, -56, 5, 0, TAU);
    g.fill();
    g.strokeStyle = COL.brass;
    g.lineWidth = 1.6;
    g.beginPath();
    g.arc(-14, -56, 5, 0, TAU);
    g.stroke();
    g.fillStyle = linear(g, -20, -100, 6, -64, [
      [0, '#CFF1EE99'],
      [1, '#5FA9B466'],
    ]);
    poly(g, [
      [-30, -66],
      [-14, -100],
      [2, -100],
      [6, -66],
    ]);
    g.fill();
    g.strokeStyle = COL.brass;
    g.lineWidth = 2.2;
    g.lineJoin = 'round';
    g.stroke();
    g.strokeStyle = '#FFFFFF99';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-20, -68);
    g.lineTo(-10, -92);
    g.stroke();
    // pruvada bir ip bagli bitti
    g.fillStyle = COL.brass;
    g.beginPath();
    g.arc(114, -50, 3, 0, TAU);
    g.fill();
  });

  // ---- can (balikcinin can'i): koyu, mercan ust, beyaz alt; orijin govdenin ortasi, yukari bakar
  const floatSprite = sprite(34, 84, K * 1.3, g => {
    g.translate(17, 52);
    g.fillStyle = '#E8503A';
    g.fillRect(-1.4, -42, 2.8, 16);
    g.fillStyle = '#FFF3DC';
    g.beginPath();
    g.arc(0, -43, 2.6, 0, TAU);
    g.fill();
    const body = () => {
      g.beginPath();
      g.ellipse(0, -2, 9.5, 15, 0, 0, TAU);
    };
    g.save();
    body();
    g.clip();
    g.fillStyle = linear(g, -9, 0, 9, 0, [
      [0, '#C93D2E'],
      [0.4, '#FF7058'],
      [1, '#C0382A'],
    ]);
    g.fillRect(-12, -20, 24, 18);
    g.fillStyle = linear(g, -9, 0, 9, 0, [
      [0, '#CFC3AA'],
      [0.4, '#FFFFFF'],
      [1, '#D9CDB5'],
    ]);
    g.fillRect(-12, -2, 24, 18);
    g.restore();
    g.strokeStyle = COL.brass;
    g.lineWidth = 2;
    g.beginPath();
    g.ellipse(0, -2, 9.4, 2.4, 0, 0, TAU);
    g.stroke();
    g.fillStyle = '#FFFFFFB0';
    g.beginPath();
    g.ellipse(-3.6, -10, 2, 4.5, 0.2, 0, TAU);
    g.fill();
    g.strokeStyle = '#2B2B2B';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(0, 13);
    g.lineTo(0, 26);
    g.stroke();
    g.fillStyle = COL.brass;
    g.fillRect(-2.2, 12, 4.4, 3);
  });

  // ---- balik resimleri
  // bakis: sag; govde 112x64 (burun 106,33; kuyruk sapi 14,33); kuyruk ayri, uzerinde donsun diye
  const FISH_LOOK = [
    { back: '#2C7C8C', mid: '#8CCFCB', belly: '#EAF6EC', fin: '#4BA8AE' },
    { back: '#BF4430', mid: '#F08A58', belly: '#FFE3C2', fin: '#E4623C' },
    { back: '#B98C22', mid: '#F0CB62', belly: '#FFF0BF', fin: '#D8A63A' },
    { back: '#3C5266', mid: '#8A9CA8', belly: '#E8563C', fin: '#D4442F', teeth: true },
  ];
  const DEPTH_TINT = [null, '#0F4F5E55', '#0B3C4CB0'];
  function tintCopy(src, col) {
    if (!col) return src;
    const cv = CV(src.width, src.height),
      g = cv.getContext('2d');
    g.drawImage(src, 0, 0);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = col;
    g.fillRect(0, 0, cv.width, cv.height);
    return cv;
  }
  function paintFishBody(g, L) {
    const outline = () => {
      g.beginPath();
      g.moveTo(106, 33);
      g.bezierCurveTo(98, 13, 70, 6, 46, 9);
      g.bezierCurveTo(30, 11, 20, 22, 14, 31);
      g.lineTo(14, 35);
      g.bezierCurveTo(20, 45, 30, 55, 48, 56);
      g.bezierCurveTo(72, 58, 98, 52, 106, 33);
      g.closePath();
    };
    g.fillStyle = L.fin;
    g.beginPath();
    g.moveTo(36, 11);
    g.quadraticCurveTo(48, -4, 72, 8);
    g.quadraticCurveTo(54, 10, 36, 11);
    g.fill();
    g.beginPath();
    g.moveTo(50, 54);
    g.quadraticCurveTo(48, 65, 38, 66);
    g.quadraticCurveTo(54, 61, 66, 55);
    g.fill();
    outline();
    g.fillStyle = linear(g, 0, 8, 0, 58, [
      [0, L.back],
      [0.5, L.mid],
      [1, L.belly],
    ]);
    g.fill();
    g.save();
    outline();
    g.clip();
    g.strokeStyle = '#FFFFFF55';
    g.lineWidth = 2.6;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(92, 17);
    g.quadraticCurveTo(64, 10, 38, 17);
    g.stroke();
    g.strokeStyle = '#00000024';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(78, 14);
    g.quadraticCurveTo(70, 33, 78, 52);
    g.stroke();
    g.restore();
    g.fillStyle = L.fin;
    g.globalAlpha = 0.85;
    g.beginPath();
    g.moveTo(70, 40);
    g.quadraticCurveTo(58, 40, 52, 48);
    g.quadraticCurveTo(66, 48, 74, 44);
    g.fill();
    g.globalAlpha = 1;
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(90, 28, 4.6, 0, TAU);
    g.fill();
    g.fillStyle = '#10171C';
    g.beginPath();
    g.arc(91, 28, 2.9, 0, TAU);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(92, 27, 0.9, 0, TAU);
    g.fill();
    if (L.teeth) {
      g.fillStyle = '#FFF6E6';
      for (let i = 0; i < 4; i++) {
        const x = 104 - i * 3.6;
        poly(g, [
          [x, 36 + i * 0.4],
          [x - 1.8, 36 + i * 0.4],
          [x - 0.9, 40.4 + i * 0.4],
        ]);
        g.fill();
      }
    }
  }
  function paintFishTail(g, L) {
    g.translate(40, 30);
    g.fillStyle = linear(g, -34, 0, 0, 0, [
      [0, L.fin],
      [1, L.mid],
    ]);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-8, -4, -18, -14, -32, -26);
    g.bezierCurveTo(-26, -10, -24, -4, -26, 0);
    g.bezierCurveTo(-24, 4, -26, 10, -32, 26);
    g.bezierCurveTo(-18, 14, -8, 4, 0, 0);
    g.fill();
  }
  const fishCache = {};
  // k: bakis tipi, d: derinlik seviyesi (0 yakin, 1 orta, 2 uzak)
  function fishSet(k, d) {
    const id = k * 3 + d;
    if (!fishCache[id]) {
      const L = FISH_LOOK[k],
        body = sprite(112, 68, K, g => paintFishBody(g, L)),
        tail = sprite(44, 60, K, g => paintFishTail(g, L)),
        tint = DEPTH_TINT[d];
      fishCache[id] = { body: tintCopy(body(), tint), tail: tintCopy(tail(), tint) };
    }
    return fishCache[id];
  }
  // fugu: yuvarlak, dikenli
  const puffBody = sprite(120, 108, K * 1.2, g => {
    const cx = 58,
      cy = 54,
      R = 38;
    g.fillStyle = '#F2E2B4';
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * TAU;
      if (Math.cos(a) > 0.82 && Math.sin(a) > -0.2 && Math.sin(a) < 0.5) continue;
      const x = cx + Math.cos(a) * R,
        y = cy + Math.sin(a) * R * 0.95;
      poly(g, [
        [x + Math.cos(a - 0.1) * -3, y + Math.sin(a - 0.1) * -3],
        [x + Math.cos(a) * 8.5, y + Math.sin(a) * 8.5],
        [x + Math.cos(a + 0.1) * -3, y + Math.sin(a + 0.1) * -3],
      ]);
      g.fill();
    }
    g.fillStyle = radial(g, cx - 8, cy - 14, 4, R + 6, [
      [0, '#E7B25E'],
      [0.7, '#C58A3C'],
      [1, '#8F5E26'],
    ]);
    g.beginPath();
    g.ellipse(cx, cy, R, R * 0.95, 0, 0, TAU);
    g.fill();
    g.save();
    g.beginPath();
    g.ellipse(cx, cy, R, R * 0.95, 0, 0, TAU);
    g.clip();
    g.fillStyle = linear(g, 0, cy + 6, 0, cy + R, [
      [0, '#FBF0CF00'],
      [1, '#FBF0CF'],
    ]);
    g.fillRect(0, cy, 120, R);
    g.fillStyle = '#6A4217AA';
    for (let i = 0; i < 16; i++) {
      g.beginPath();
      g.arc(cx - 30 + 60 * hz(i, 7), cy - 30 + 36 * hz(i, 8), 1.6 + 2.2 * hz(i, 9), 0, TAU);
      g.fill();
    }
    g.restore();
    g.fillStyle = '#FFFFFF';
    g.beginPath();
    g.arc(cx + 22, cy - 10, 9.5, 0, TAU);
    g.fill();
    g.fillStyle = '#10171C';
    g.beginPath();
    g.arc(cx + 24, cy - 9, 5.6, 0, TAU);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(cx + 26, cy - 11, 1.8, 0, TAU);
    g.fill();
    g.fillStyle = '#8F5E26';
    g.beginPath();
    g.ellipse(cx + 36, cy + 4, 5, 3.6, 0.2, 0, TAU);
    g.fill();
    g.fillStyle = '#E9C98A99';
    g.beginPath();
    g.moveTo(cx + 4, cy + 10);
    g.quadraticCurveTo(cx - 8, cy + 8, cx - 12, cy + 20);
    g.quadraticCurveTo(cx + 2, cy + 20, cx + 10, cy + 14);
    g.fill();
  });
  const puffTail = sprite(44, 60, K, g => paintFishTail(g, { fin: '#C58A3C', mid: '#E7B25E' }));

  // altin balik: govde 300x150 (burun 292,78; kuyruk sapi 46,78) ve kuyruk
  const GOLD_NOSE = 146,
    GOLD_BODY_W = 300,
    GOLD_BODY_H = 154;
  const goldBody = sprite(GOLD_BODY_W, GOLD_BODY_H, K * 1.4, g => {
    g.translate(0, 8);
    const outline = () => {
      g.beginPath();
      g.moveTo(294, 78);
      g.bezierCurveTo(286, 40, 246, 16, 196, 14);
      g.bezierCurveTo(140, 12, 84, 40, 48, 68);
      g.lineTo(48, 90);
      g.bezierCurveTo(84, 120, 150, 144, 200, 142);
      g.bezierCurveTo(250, 140, 286, 114, 294, 78);
      g.closePath();
    };
    // yuzgecler (govdenin arkasinda)
    g.fillStyle = linear(g, 0, -10, 0, 40, [
      [0, '#F6B93A'],
      [1, '#C8701A'],
    ]);
    g.beginPath();
    g.moveTo(112, 28);
    g.bezierCurveTo(130, -4, 164, -14, 214, 14);
    g.bezierCurveTo(176, 12, 140, 18, 112, 28);
    g.fill();
    g.strokeStyle = '#8F4F0E99';
    g.lineWidth = 1.2;
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.moveTo(130 + i * 9, 24 - i * 0.4);
      g.lineTo(138 + i * 9.5, 4 + Math.abs(i - 4) * 2.6);
      g.stroke();
    }
    g.fillStyle = '#E39A2AEE';
    g.beginPath();
    g.moveTo(110, 130);
    g.quadraticCurveTo(100, 152, 80, 152);
    g.quadraticCurveTo(116, 146, 140, 136);
    g.fill();
    g.beginPath();
    g.moveTo(170, 140);
    g.quadraticCurveTo(168, 152, 152, 152);
    g.quadraticCurveTo(180, 150, 200, 142);
    g.fill();
    // govde
    outline();
    g.fillStyle = linear(g, 0, 14, 0, 142, [
      [0, '#B96C10'],
      [0.28, '#F0AE2A'],
      [0.58, '#FFD964'],
      [0.82, '#FFEFA8'],
      [1, '#FFF8D8'],
    ]);
    g.fill();
    g.save();
    outline();
    g.clip();
    // pullar
    g.strokeStyle = '#9A5A0E';
    g.lineWidth = 1.2;
    for (let r = 0; r < 8; r++) {
      for (let q = 0; q < 14; q++) {
        const x = 62 + q * 15.5 + (r % 2) * 7.5,
          y = 30 + r * 14;
        g.globalAlpha = 0.2 + 0.18 * hz(q * 9 + r, 2);
        g.beginPath();
        g.arc(x, y, 8, 0.35, Math.PI - 0.35);
        g.stroke();
        g.globalAlpha = 0.12;
        g.fillStyle = '#FFF6C8';
        g.beginPath();
        g.arc(x - 2, y + 2, 3, 0, TAU);
        g.fill();
      }
    }
    g.globalAlpha = 1;
    // sirt parlamasi
    g.strokeStyle = '#FFF7D2CC';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(246, 34);
    g.bezierCurveTo(200, 20, 140, 26, 92, 54);
    g.stroke();
    g.strokeStyle = '#FFFFFFAA';
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(264, 48);
    g.bezierCurveTo(250, 38, 238, 34, 226, 32);
    g.stroke();
    // karin golgesi
    g.fillStyle = linear(g, 0, 100, 0, 142, [
      [0, '#C0701800'],
      [1, '#C0701822'],
    ]);
    g.fillRect(0, 100, 300, 50);
    g.restore();
    // solungac
    g.strokeStyle = '#8A4F0DCC';
    g.lineWidth = 3.2;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(214, 30);
    g.bezierCurveTo(196, 62, 198, 98, 218, 126);
    g.stroke();
    g.strokeStyle = '#FFF2B855';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(220, 34);
    g.bezierCurveTo(204, 62, 206, 96, 224, 122);
    g.stroke();
    // gogus yuzgeci
    g.fillStyle = '#F3A92CDD';
    g.beginPath();
    g.moveTo(204, 96);
    g.bezierCurveTo(176, 94, 154, 108, 142, 128);
    g.bezierCurveTo(170, 126, 196, 116, 212, 104);
    g.fill();
    g.strokeStyle = '#8F4F0E77';
    g.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(206, 98 + i * 1.5);
      g.lineTo(150 + i * 5, 124 + i * 0.6);
      g.stroke();
    }
    // agiz
    g.strokeStyle = '#7A4509';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(294, 80);
    g.quadraticCurveTo(280, 90, 266, 86);
    g.stroke();
    // goz
    g.fillStyle = '#8F560C';
    g.beginPath();
    g.arc(256, 62, 15, 0, TAU);
    g.fill();
    g.fillStyle = '#FFF8DE';
    g.beginPath();
    g.arc(256, 62, 11.4, 0, TAU);
    g.fill();
    g.fillStyle = '#1A1208';
    g.beginPath();
    g.arc(259, 62, 7.2, 0, TAU);
    g.fill();
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(262, 59, 2.6, 0, TAU);
    g.fill();
  });
  const goldTail = sprite(110, 130, K * 1.4, g => {
    g.translate(106, 65);
    g.fillStyle = linear(g, -100, 0, 0, 0, [
      [0, '#D8861E'],
      [0.55, '#F6B93A'],
      [1, '#FFD060'],
    ]);
    g.beginPath();
    g.moveTo(0, 0);
    g.bezierCurveTo(-18, -12, -44, -36, -90, -60);
    g.bezierCurveTo(-76, -30, -70, -12, -72, 0);
    g.bezierCurveTo(-70, 12, -76, 30, -90, 60);
    g.bezierCurveTo(-44, 36, -18, 12, 0, 0);
    g.fill();
    g.strokeStyle = '#8F4F0E88';
    g.lineWidth = 1.2;
    for (let i = -4; i <= 4; i++) {
      g.beginPath();
      g.moveTo(-2, i * 0.8);
      g.quadraticCurveTo(-40, i * 5, -84 + Math.abs(i) * 1.5, i * 13);
      g.stroke();
    }
    g.strokeStyle = '#FFF6C877';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-6, -4);
    g.bezierCurveTo(-30, -22, -52, -40, -82, -56);
    g.stroke();
  });

  // dev balik golgesi: yumusak olsun diye kucuk cizilip buyutulur
  const whaleSprite = sprite(1000, 380, 0.42, g => {
    g.fillStyle = linear(g, 0, 70, 0, 330, [
      [0, '#03141C'],
      [0.6, '#082633'],
      [1, '#0E3B4C'],
    ]);
    g.beginPath();
    g.moveTo(992, 196);
    g.bezierCurveTo(992, 126, 912, 82, 770, 80);
    g.bezierCurveTo(600, 78, 420, 100, 290, 142);
    g.bezierCurveTo(220, 164, 170, 178, 124, 180);
    g.bezierCurveTo(96, 176, 64, 146, 22, 112);
    g.bezierCurveTo(34, 150, 66, 186, 86, 198);
    g.bezierCurveTo(66, 216, 38, 250, 26, 288);
    g.bezierCurveTo(68, 254, 104, 226, 130, 214);
    g.bezierCurveTo(250, 250, 430, 318, 650, 326);
    g.bezierCurveTo(850, 332, 984, 290, 992, 196);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(700, 306);
    g.bezierCurveTo(690, 346, 650, 372, 598, 380);
    g.bezierCurveTo(652, 358, 708, 336, 770, 318);
    g.closePath();
    g.fill();
    g.strokeStyle = '#000000';
    g.globalAlpha = 0.3;
    g.lineWidth = 3;
    for (let i = 0; i < 12; i++) {
      g.beginPath();
      g.moveTo(790 + i * 10, 258 + i * 1.4);
      g.lineTo(930 + i * 3, 262 + i * 2);
      g.stroke();
    }
  });

  // ---- yardimci doku resimleri
  const bubbleSprite = sprite(40, 40, 2, g => {
    g.fillStyle = radial(g, 20, 20, 5, 19, [
      [0, '#FFFFFF08'],
      [0.8, '#D8FFF722'],
      [1, '#FFFFFFAA'],
    ]);
    g.beginPath();
    g.arc(20, 20, 18, 0, TAU);
    g.fill();
    g.strokeStyle = '#FFFFFFE0';
    g.lineWidth = 2;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(20, 20, 12.5, 3.6, 4.5);
    g.stroke();
  });
  // isik huzmesi: ustte parlak, asagida erir, kenarlar yumusak
  const shaftSprite = sprite(128, 512, 1, g => {
    g.fillStyle = linear(g, 0, 0, 128, 0, [
      [0, '#D4FBEE00'],
      [0.5, '#D4FBEEFF'],
      [1, '#D4FBEE00'],
    ]);
    g.fillRect(0, 0, 128, 512);
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = linear(g, 0, 0, 0, 512, [
      [0, '#FFFFFFFF'],
      [0.45, '#FFFFFF66'],
      [1, '#FFFFFF00'],
    ]);
    g.fillRect(0, 0, 128, 512);
  });
  const foamSprite = sprite(256, 160, 1, g => {
    for (let i = 0; i < 26; i++) {
      const x = 128 + (hz(i, 2) - 0.5) * 170,
        y = 80 + (hz(i, 3) - 0.5) * 90,
        r = 16 + 30 * hz(i, 4);
      g.fillStyle = radial(g, x, y, 0, r, [
        [0, '#FFFFFFF2'],
        [0.6, '#F6EBD8B0'],
        [1, '#F6EBD800'],
      ]);
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  });
  // gunes isigi: genis turuncu hale ve dar sicak cekirdek
  const sunGlow = sprite(256, 256, 1, g => {
    g.fillStyle = radial(g, 128, 128, 0, 128, [
      [0, '#FFF1CCFF'],
      [0.06, '#FFE2A0E0'],
      [0.16, '#FFB86A66'],
      [0.4, '#FFA85A3A'],
      [0.75, '#FF8A5A12'],
      [1, '#FF8A5A00'],
    ]);
    g.fillRect(0, 0, 256, 256);
  });
  const sunDisc = sprite(120, 120, 1, g => {
    g.fillStyle = radial(g, 60, 60, 0, 42, [
      [0, '#FFFBEA'],
      [0.72, '#FFE9B0'],
      [1, '#FFC878'],
    ]);
    g.beginPath();
    g.arc(60, 60, 38, 0, TAU);
    g.fill();
  });

  // dunya koordinatli gradyanlar: bir kez kurulur, her karede yeniden kullanilir
  const GRAD = once(() => {
    const g = CV(1, 1).getContext('2d');
    return {
      reflect: linear(g, 0, SU, 0, SU + 150, [
        [0, '#FFB07A55'],
        [1, '#FFB07A00'],
      ]),
      hull: radial(g, 0, 0, 0, 190, [
        [0, '#2E9AA070'],
        [0.7, '#2E9AA030'],
        [1, '#2E9AA000'],
      ]),
      crown: linear(g, 0, 0, 0, -260, [
        [0, '#F6EBD8'],
        [0.5, '#FFFFFFE0'],
        [1, '#E8FAF4A0'],
      ]),
    };
  });

  // agir resimleri uygulama bostayken hazirla
  prep(
    skyTex,
    waterTex,
    farSeaTex,
    boatSprite,
    floatSprite,
    goldBody,
    goldTail,
    whaleSprite,
    islandBig,
    islandFar,
    puffBody,
    puffTail,
    bubbleSprite,
    shaftSprite,
    foamSprite,
    sunDisc,
    sunGlow,
    ...clouds,
    () => {
      for (let k = 0; k < FISH_LOOK.length; k++) for (let d = 0; d < 3; d++) fishSet(k, d);
    },
  );

  // ---- balik surusu tanimlari (dunya konumlari; par: kamera ile birlikte ne kadar kayar)
  // y: kamera yukarida (camTop=0) iken ekrandaki yukseklik; derin gruplarda deep() ile hesaplanir
  function deep(screenY, par) {
    return screenY + par * CAM_DEEP;
  }
  const TITLE_DROP = 100,
    SPAN = 2000,
    X_START = -400;
  const SCHOOLS = [
    // yuzeye yakin: kart ve baslikta gorunen
    { n: 8, y: 420, ys: 50, par: 1, kinds: [0, 2], size: 0.5, speed: 16, d: 1, seed: 5 },
    { n: 5, y: 458, ys: 36, par: 0.85, kinds: [1], size: 0.58, speed: -11, d: 1, seed: 9 },
    // dalis sirasinda gecenler
    { n: 16, y: deep(190, 0.45), ys: 190, par: 0.45, kinds: [0, 1], size: 0.5, speed: 13, d: 2, seed: 13 },
    { n: 11, y: deep(260, 0.7), ys: 260, par: 0.7, kinds: [0, 2, 1], size: 0.74, speed: -18, d: 1, seed: 17 },
    { n: 6, y: deep(300, 1), ys: 340, par: 1, kinds: [2, 1, 3], size: 1.0, speed: 24, d: 0, seed: 21 },
  ];
  // fugu ve pirana: tek tek, yakinda
  const LONERS = [
    { puff: true, x: 540, y: 428, par: 1, speed: 7, size: 0.8, seed: 31 },
    { kind: 3, x: 910, y: 440, par: 1, speed: -12, size: 0.8, seed: 33 },
    { kind: 3, x: 960, y: 453, par: 1, speed: -12, size: 0.7, seed: 35 },
    { puff: true, x: 600, y: deep(300, 1), par: 1, speed: 6, size: 1.0, seed: 37 },
    { puff: true, x: 1100, y: deep(160, 0.7), par: 0.7, speed: -9, size: 0.9, seed: 39 },
  ];
  SCHOOLS.concat(LONERS).forEach(q => {
    q.back = q.par < 0.8;
    // gecis basliginin yazildigi yerin altina insin
    q.low = q.y < 500 ? TITLE_DROP : 0;
  });

  // ---- dalga ve sahne durumu (yeniden kullanilan nesneler; kare basina ayirma yok)
  const WV = { x0: 0, dx: 16, n: 0, y: new Float32Array(640) };
  const VIEW = { z: 1, ox: 0, oy: 0, xl: 0, xr: 0, yt: 0, yb: 0 };
  const ST = {
    tt: 0,
    full: false,
    camTop: 0,
    camShake: 0,
    // balik: ortasi, bakis acisi, olcek, gorunurluk
    fx: 0,
    fy: 0,
    fa: 0,
    fs: 0.62,
    fvis: 0,
    // agiz (kanca) ve can
    mx: 0,
    my: 0,
    flx: FLOAT_X,
    fly: SU,
    fla: 0,
    ten: 0.25,
    bend: 0,
    rock: 0,
    hooked: false,
  };
  const RIPPLES = [
    { t: T.nibble1, x: FLOAT_X, a: 3 },
    { t: T.nibble2, x: FLOAT_X, a: 5 },
    { t: T.snap, x: FLOAT_X, a: 11 },
    { t: T.burst, x: BURST_X, a: 24 },
    { t: T.land, x: BOAT_X - 40, a: 12 },
  ];

  // yuzey yuksekligi: iki uzun dalga, bir kucuk titresim ve halkalar
  function waveY(x, t, full) {
    let y =
      SU +
      3.1 * Math.sin(x * 0.011 + t * 1.25) +
      1.9 * Math.sin(x * 0.026 - t * 0.9 + 1.3) +
      0.9 * Math.sin(x * 0.058 + t * 2.1);
    if (full) {
      for (let i = 0; i < RIPPLES.length; i++) {
        const r = RIPPLES[i],
          u = t - r.t;
        if (u > 0 && u < 2.2) {
          const d = Math.abs(x - r.x);
          y += r.a * Math.exp(-d / 90) * Math.exp(-u * 2.2) * Math.sin(d * 0.07 - u * 14);
        }
      }
    }
    return y;
  }
  function buildWave(v, t, full) {
    const w = v.xr - v.xl + 80,
      dx = Math.max(14, w / 600),
      n = Math.min(WV.y.length - 1, Math.ceil(w / dx));
    WV.x0 = v.xl - 40;
    WV.dx = dx;
    WV.n = n;
    for (let i = 0; i <= n; i++) WV.y[i] = waveY(WV.x0 + i * dx, t, full);
  }
  function wavePath(c, bottom) {
    c.beginPath();
    c.moveTo(WV.x0, bottom);
    for (let i = 0; i <= WV.n; i++) c.lineTo(WV.x0 + i * WV.dx, WV.y[i]);
    c.lineTo(WV.x0 + WV.n * WV.dx, bottom);
    c.closePath();
  }
  function waveLine(c) {
    c.beginPath();
    for (let i = 0; i <= WV.n; i++) {
      if (i) c.lineTo(WV.x0 + i * WV.dx, WV.y[i]);
      else c.moveTo(WV.x0, WV.y[0]);
    }
  }

  // ---- zaman cizelgesi: kamera, balik, can, olta (full); diger kiplerde sakin
  function timeline(t, full, S) {
    S.full = full;
    S.tt = t;
    S.rock = 0;
    S.hooked = false;
    if (!full) {
      calmState(t, S);
      return;
    }
    S.camShake = 0;
    const dive = seg(t, T.snap, T.dive),
      dp = easeInOut(dive);
    S.rock = 0.045 * pulse(t, T.burst, 0.7) + 0.03 * pulse(t, T.land, 0.6) + 0.012 * Math.sin(t * 2.2);
    // olta: egilme (dokunus, cekis, vurus)
    let bend = 0.12 * pulse(t, T.nibble1, 0.3) + 0.22 * pulse(t, T.nibble2, 0.35) - 0.08 * pulse(t, T.lift, 0.22);
    if (t >= T.snap) bend += 0.9 * easeOut(seg(t, T.snap, T.snap + 0.25));
    if (t >= T.tight)
      bend += 0.14 * Math.sin(t * 46) * Math.exp(-(t - T.tight) * 4) + 0.12 * seg(t, T.tight, T.tight + 0.1);
    if (t >= T.shoot) bend -= 0.5 * seg(t, T.shoot, T.burst);
    if (t >= T.burst) {
      const u = t - T.burst;
      bend = -0.55 * Math.exp(-u * 5.5) * Math.cos(u * 22) - 0.1 * seg(u, 0.2, 0.9) * (1 - seg(u, 0.9, 1.1));
    }
    S.bend = bend;
    S.ten = 0.22 + 0.2 * seg(t, T.lift, T.snap);
    // can ve balik
    S.camTop = 0;
    S.fvis = 0;
    S.hooked = t >= T.snap;
    // yaklasan balik: altindan, soldan sagdan
    const bx = FLOAT_X,
      by = SU + 72;
    if (t < T.snap) {
      const u = seg(t, 1.15, T.snap),
        e = easeOut(u);
      S.mx = bx + (1 - e) * 210;
      S.my = by + (1 - e) * 230;
      S.fa = 0.9 - 0.45 * e;
      S.fvis = Math.pow(seg(t, 1.35, 1.92), 1.6) * 0.95;
      S.fs = 0.5 + 0.12 * seg(t, 1.2, T.snap);
      S.ten = 0.22 + 0.25 * seg(t, T.lift, T.snap);
      mouthToFish(S);
      return;
    }
    S.fvis = 1;
    S.fs = 0.62;
    if (t < T.dive) {
      S.camTop = CAM_DEEP * dp;
      S.mx = lerp(bx, bx + 60, easeOut(dive));
      S.my = S.camTop + lerp(by, 345, dive) + 150 * Math.sin(Math.PI * dive);
      S.fa = lerp(0.9 - 0.45, -1.3, easeOut(seg(t, T.snap, T.snap + 0.4)));
      S.ten = 0.9;
      mouthToFish(S);
      return;
    }
    if (t < T.shoot) {
      const u = seg(t, T.dive, T.shoot);
      const calmUp = seg(t, T.dive, T.dive + 0.3);
      S.mx = bx + 60 + 28 * calmUp * Math.sin(t * 3.4) * (1 - seg(t, T.tight, T.shoot));
      S.my = CAM_DEEP + 345 + 30 * u + 9 * calmUp * Math.sin(t * 6.1);
      S.camTop = S.my - 345;
      // once asagi bakar, sonra basini yukari cevirir
      const turn = easeInOut(seg(t, T.whale + 0.55, T.tight + 0.1));
      S.fa = lerp(-1.3, 1.5, turn) + 0.1 * calmUp * Math.sin(t * 7) * (1 - turn);
      S.ten = t >= T.tight ? 1 : 0.8 + 0.2 * seg(t, T.whale, T.tight);
      mouthToFish(S);
      S.camShake = 2.2 * seg(t, T.whale, T.whale + 0.4) * (1 - seg(t, T.whale + 1.1, T.whale + 1.6));
      if (t > T.tight) S.camShake = 4 * Math.exp(-(t - T.tight) * 7);
      return;
    }
    const y0 = CAM_DEEP + 345 + 30 + 0;
    if (t < T.burst) {
      const u = seg(t, T.shoot, T.burst);
      S.mx = BURST_X;
      S.my = y0 - (y0 - SU) * (0.4 * u + 0.6 * u * u);
      S.camTop = Math.max(0, S.my - 345);
      S.fa = 1.5;
      S.ten = 1;
      mouthToFish(S);
      return;
    }
    // havada: merkezin atis yolu; yuzeyi yarmadan once agiz basta gider
    flight(t, S);
  }
  // sakin kipler: kucuk bir altin balik yuzer
  function calmState(t, S) {
    S.camTop = 0;
    S.camShake = 0;
    S.bend = 0.05 * Math.sin(t * 1.1);
    S.ten = 0.3;
    S.fvis = 0.85;
    S.fs = 0.4;
    S.fx = 600 + 70 * Math.sin(t * 0.3);
    S.fy = 394 + 7 * Math.sin(t * 0.55 + 1);
    S.fa = -0.1 * Math.cos(t * 0.3);
    S.hooked = false;
    S.mx = S.fx;
    S.my = S.fy;
  }
  // agiz konumu -> balik merkezi (balik soldan bakar: bakis ayna)
  function mouthToFish(S) {
    const a = S.fa,
      s = S.fs,
      ox = -(GOLD_NOSE - 6) * s,
      oy = 6 * s,
      ca = Math.cos(a),
      sa = Math.sin(a);
    S.fx = S.mx - (ox * ca - oy * sa);
    S.fy = S.my - (ox * sa + oy * ca);
  }
  // yuzeyden sonra: tekneye dogru atis
  function flight(t, S) {
    const u = t - T.burst,
      V = 2650,
      G = 5842,
      cx0 = BURST_X + 10,
      cy0 = SU + 86,
      vx = (BOAT_X - 62 - cx0) / 0.85;
    S.fs = lerp(0.62, 0.46, easeInOut(seg(u, 0.4, 0.95))) + 0.1 * Math.sin(Math.PI * seg(u, 0, 0.7));
    S.fvis = 1;
    S.hooked = true;
    if (t < T.land + 0.0) {
      S.fx = cx0 + vx * u;
      S.fy = cy0 - V * u + 0.5 * G * u * u;
      const vy = -V + G * u;
      S.fa = Math.atan2(-vy, -vx);
      // yere inerken yatay duruma gelir
      S.fa = lerp(S.fa, -0.1, easeInOut(seg(u, 0.55, 0.85)));
    } else {
      const w = t - T.land,
        flop = Math.exp(-w * 2.6);
      S.fx = BOAT_X - 62;
      S.fy = SU - 50 - Math.abs(Math.sin(w * 9)) * 22 * flop;
      S.fa = -0.1 + 0.2 * Math.sin(w * 11) * flop;
    }
    // agiz konumu (hesapla)
    const a = S.fa,
      s = S.fs,
      ox = -(GOLD_NOSE - 6) * s,
      oy = 6 * s;
    S.mx = S.fx + (ox * Math.cos(a) - oy * Math.sin(a));
    S.my = S.fy + (ox * Math.sin(a) + oy * Math.cos(a));
    S.camTop = 0;
    // kamera havada yukari bakar
    if (t < T.burst + 0.01) S.camTop = Math.max(0, S.my - 345);
    else S.camTop = -230 * Math.tanh(Math.max(0, 300 - S.fy) / 230);
    S.ten = t < T.apex ? 1 : lerp(1, 0.15, seg(t, T.apex, T.land));
    if (t >= T.land) S.ten = 0.1;
    S.camShake = 5 * Math.exp(-u * 6);
  }

  // ---- gorunum: kipe gore olcek ve konum
  function setView(v, mode, W, H, camTop, tx) {
    let z, fx, fy, wx;
    if (mode === 'card') {
      z = Math.max(0.34, W / 390);
      wx = 610;
      fx = 0.5;
      fy = 0.37;
    } else if (mode === 'hero') {
      z = Math.max(0.62, H / 300);
      wx = 760;
      fx = W < 600 ? 0.7 : 0.72;
      fy = 0.5;
    } else {
      z = Math.min(Math.max(W / 1300, H / 600), W / 620);
      wx = W < H ? 590 : 600;
      fx = 0.5;
      fy = 0.55;
    }
    v.z = z;
    v.ox = W * fx - wx * z - tx * 12 * (H / 600);
    v.oy = H * fy - SU * z;
    v.xl = -v.ox / z;
    v.xr = (W - v.ox) / z;
    v.yt = camTop - v.oy / z;
    v.yb = camTop + (H - v.oy) / z;
  }

  // ---- cizim parcalari
  function drawSky(c, v, tt) {
    if (v.yt > SU) return;
    c.drawImage(skyTex(), v.xl, SKY_TOP, v.xr - v.xl, SU - SKY_TOP + 1);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.globalAlpha = 0.9;
    c.drawImage(sunGlow(), SUN_X - 520, SUN_Y + 12 - 520, 1040, 1040);
    c.globalAlpha = 1;
    c.restore();
    c.drawImage(sunDisc(), SUN_X - 60, SUN_Y - 60);
    CLOUD_LIST.forEach(o => {
      const x = mod(o.x + tt * o.v + 500, 2400) - 700;
      c.globalAlpha = o.a;
      c.drawImage(clouds[o.i](), x, o.y, 400 * o.s, 120 * o.s);
    });
    c.globalAlpha = 1;
    drawBirds(c, tt);
  }
  function gull(c, x, y, s, flap, wing) {
    const tip = 2 - flap * 8,
      sh = -5 - flap * 2.5;
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    c.beginPath();
    c.moveTo(-wing, tip);
    c.quadraticCurveTo(-wing * 0.5, sh - 4, 0, 0);
    c.quadraticCurveTo(wing * 0.5, sh - 4, wing, tip);
    c.stroke();
    c.beginPath();
    c.ellipse(0, 1.2, 3.4, 1.7, 0, 0, TAU);
    c.fill();
    c.restore();
  }
  function drawBirds(c, tt) {
    c.strokeStyle = '#2B2F52';
    c.fillStyle = '#2B2F52';
    c.lineWidth = 2;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.globalAlpha = 0.9;
    for (let i = 0; i < 3; i++) {
      const x = mod(180 + i * 410 + tt * (20 + 6 * i) + 400, 1900) - 500,
        y = 96 + i * 38 + 5 * Math.sin(tt * 0.6 + i * 2);
      gull(c, x, y, 1 - i * 0.12, Math.sin(tt * (5.5 + i) + i * 1.7), 16);
    }
    // albatros: buyuk, yavas, kanatlari uzun
    const ax = mod(tt * 11 + 900, 2100) - 600,
      ay = 52 + 7 * Math.sin(tt * 0.35);
    c.lineWidth = 2.4;
    gull(c, ax, ay, 1.5, 0.28 * Math.sin(tt * 1.3), 30);
    c.globalAlpha = 1;
  }
  function drawFarSea(c, v, tt) {
    if (v.yt > SU + 10) return;
    c.drawImage(farSeaTex(), v.xl, HORIZON, v.xr - v.xl, SU - HORIZON + 6);
    c.drawImage(islandFar(), 120, HORIZON - 66, 300, 70);
    c.drawImage(islandBig(), 650, HORIZON - 120, 420, 150);
    // gunes yolu: kisa kirpisan cizgiler
    c.fillStyle = '#FFF0C8';
    for (let i = 0; i < 26; i++) {
      const y = HORIZON + 3 + 25 * hz(i, 3) * hz(i, 3),
        spread = 18 + (y - HORIZON) * 3,
        x = SUN_X + (hz(i, 4) - 0.5) * spread * 2,
        w = 5 + 20 * hz(i, 5) * (1 + (y - HORIZON) * 0.04);
      c.globalAlpha = 0.18 + 0.5 * Math.abs(Math.sin(tt * (1.2 + hz(i, 6)) + i * 3.1));
      c.fillRect(x - w / 2, y, w, 1.3);
    }
    c.globalAlpha = 1;
    // uzak dalga sirtlari
    c.strokeStyle = '#FFE2B455';
    c.lineWidth = 1.1;
    for (let r = 0; r < 4; r++) {
      const y = HORIZON + 6 + r * 6.5;
      c.beginPath();
      for (let x = v.xl; x <= v.xr + 30; x += 30) {
        const yy = y + 0.9 * Math.sin(x * 0.04 + tt * 0.7 + r * 2);
        if (x === v.xl) c.moveTo(x, yy);
        else c.lineTo(x, yy);
      }
      c.stroke();
    }
  }
  // su govdesi: doku, isik huzmeleri, parilti; dalga yoluyla kirpilir
  function drawWaterBody(c, v, tt) {
    c.save();
    wavePath(c, v.yb + 20);
    c.clip();
    c.drawImage(waterTex(), v.xl - 40, WATER_TOP, v.xr - v.xl + 80, WATER_H);
    // yuzeye yakin yumusak gokyuzu yansimasi
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = GRAD().reflect;
    c.fillRect(v.xl - 40, SU - 6, v.xr - v.xl + 80, 160);
    drawShafts(c, v, tt);
    drawCaustics(c, v, tt);
    c.restore();
  }
  function drawShafts(c, v, tt) {
    const spr = shaftSprite();
    for (let i = 0; i < 9; i++) {
      const x = -300 + i * 230 + 60 * hz(i, 5),
        w = 90 + 130 * hz(i, 6),
        a = 0.05 + 0.1 * (0.5 + 0.5 * Math.sin(tt * 0.45 + i * 1.7)),
        len = 1500;
      c.save();
      c.globalAlpha = a;
      c.transform(1, 0, -0.26, 1, x, SU);
      c.drawImage(spr, -w / 2, 0, w, len);
      c.restore();
    }
  }
  function drawCaustics(c, v, tt) {
    c.strokeStyle = '#E8FFF4';
    c.lineWidth = 1.4;
    for (let r = 0; r < 5; r++) {
      c.globalAlpha = 0.1 - r * 0.014;
      c.beginPath();
      const y0 = SU + 22 + r * 24;
      for (let x = v.xl - 20; x <= v.xr + 40; x += 22) {
        const y = y0 + 5 * Math.sin(x * 0.03 + tt * (1.1 + r * 0.2) + r) + 3 * Math.sin(x * 0.07 - tt * 1.6);
        if (x < v.xl - 19) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.stroke();
    }
    c.globalAlpha = 1;
  }
  // kopukler: dalga cizgisi boyunca
  function drawFoam(c, v, tt, S) {
    c.save();
    waveLine(c);
    c.strokeStyle = '#FFF3DC40';
    c.lineWidth = 9;
    c.lineJoin = 'round';
    c.stroke();
    c.strokeStyle = '#FFF6E6E6';
    c.lineWidth = 2.6;
    c.stroke();
    c.fillStyle = '#FFF6E6';
    for (let i = 0; i < 30; i++) {
      const x = v.xl + mod(hz(i, 3) * 2400 + tt * (6 + 8 * hz(i, 4)), v.xr - v.xl + 40) - 20,
        j = Math.max(0, Math.min(WV.n, Math.round((x - WV.x0) / WV.dx)));
      c.globalAlpha = 0.35 + 0.4 * hz(i, 5);
      c.beginPath();
      c.arc(x, WV.y[j] + 1.5 + 2.5 * hz(i, 6), 1 + 2.1 * hz(i, 7), 0, TAU);
      c.fill();
    }
    c.restore();
  }

  // tekne: dalga ustunde, hafifce egilir
  // teknenin dalga uzerindeki egimi (dalga egimi + vurus sarsintisi)
  function boatRock(tt, S) {
    const i0 = Math.max(1, Math.min(WV.n - 1, Math.round((BOAT_X - WV.x0) / WV.dx))),
      slope = (WV.y[Math.min(WV.n, i0 + 4)] - WV.y[Math.max(0, i0 - 4)]) / (8 * WV.dx);
    return S.rock * Math.sin(tt * 7) + Math.atan(slope) * 0.9;
  }
  function drawBoat(c, tt, S, rock) {
    const y = TMP.boatY;
    c.save();
    c.translate(BOAT_X, y + 4);
    c.rotate(rock);
    // oturan balikci, olta, el
    c.drawImage(boatSprite(), -170, -130, 340, 190);
    drawAngler(c, tt, S);
    // pruvada sallanan kucuk bayrak
    c.fillStyle = COL.coral;
    c.strokeStyle = COL.brass;
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(114, -50);
    c.lineTo(114, -92);
    c.stroke();
    const f = Math.sin(tt * 5);
    c.beginPath();
    c.moveTo(114, -92);
    c.quadraticCurveTo(124, -92 + f, 134, -88 + f * 2);
    c.quadraticCurveTo(124, -82, 114, -82);
    c.fill();
    c.restore();
  }
  function drawAngler(c, tt, S) {
    const cheer = S.full ? seg(tt, T.land, T.land + 0.35) : 0,
      lean = 0.05 + 0.1 * S.bend + 0.05 * Math.sin(tt * 1.1);
    c.save();
    c.translate(62, -46);
    // bacak
    c.strokeStyle = '#25405A';
    c.lineWidth = 13;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-4, 0);
    c.lineTo(26, -3);
    c.stroke();
    c.rotate(lean);
    // govde
    c.fillStyle = linear(c, -10, -44, 14, 0, [
      [0, '#F3BC4A'],
      [1, '#C98F26'],
    ]);
    c.beginPath();
    c.roundRect(-11, -46, 25, 48, [11, 12, 5, 5]);
    c.fill();
    c.fillStyle = '#00000022';
    c.fillRect(1, -40, 1.6, 38);
    // bas
    c.fillStyle = '#E9B48A';
    c.beginPath();
    c.arc(7, -60, 9.5, 0, TAU);
    c.fill();
    c.fillStyle = '#C97F5C';
    c.beginPath();
    c.arc(13, -58, 2, 0, TAU);
    c.fill();
    c.fillStyle = '#2A2F3A';
    c.beginPath();
    c.arc(12, -62, 1.4, 0, TAU);
    c.fill();
    // sapka
    c.fillStyle = COL.coral;
    c.beginPath();
    c.moveTo(-3, -62);
    c.bezierCurveTo(-3, -76, 18, -76, 17, -62);
    c.closePath();
    c.fill();
    c.beginPath();
    c.roundRect(10, -64, 14, 3.6, 2);
    c.fill();
    c.fillStyle = '#FFF3DC';
    c.fillRect(-3, -66, 20, 2);
    c.restore();
    // kollar: biri olta tutar, biri sevinirken kalkar
    const sx = 62 - 4,
      sy = -46 - 38;
    c.strokeStyle = '#E4A63A';
    c.lineWidth = 7;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(sx, sy);
    c.quadraticCurveTo(sx + 14, sy + 4, ROD_BASE[0] - 2, ROD_BASE[1] + 2);
    c.stroke();
    c.strokeStyle = '#E9B48A';
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(ROD_BASE[0] - 8, ROD_BASE[1] + 3);
    c.lineTo(ROD_BASE[0] + 1, ROD_BASE[1]);
    c.stroke();
    if (cheer > 0) {
      const w = Math.sin(tt * 14) * 0.15;
      c.strokeStyle = '#E4A63A';
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(sx - 2, sy + 2);
      c.lineTo(sx - 6 - 6 * cheer, sy - 26 * cheer + w * 10);
      c.stroke();
      c.strokeStyle = '#E9B48A';
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(sx - 6 - 6 * cheer, sy - 26 * cheer + w * 10);
      c.lineTo(sx - 7 - 7 * cheer, sy - 32 * cheer + w * 12);
      c.stroke();
    }
  }
  // olta ucunu yerel kayik koordinatindan dunyaya cevir (tekne donuyor)
  function rodPoint(rock, bend, s) {
    const lx = lerp(ROD_BASE[0], ROD_TIP[0], s) + bend * 46 * s * s,
      ly = lerp(ROD_BASE[1], ROD_TIP[1], s) + bend * 70 * s * s;
    return toWorld(lx, ly, rock);
  }
  const FLOAT_SCALE = 1.4,
    FLOAT_REACH = 60 * FLOAT_SCALE;
  const TMP = { x: 0, y: 0, boatY: SU };
  function toWorld(lx, ly, rock) {
    const ca = Math.cos(rock),
      sa = Math.sin(rock);
    TMP.x = BOAT_X + lx * ca - ly * sa;
    TMP.y = TMP.boatY + 4 + lx * sa + ly * ca;
    return TMP;
  }
  function drawRod(c, rock, bend) {
    c.save();
    c.lineCap = 'round';
    for (let i = 0; i < 14; i++) {
      const a = rodPoint(rock, bend, i / 14),
        ax = a.x,
        ay = a.y,
        b = rodPoint(rock, bend, (i + 1) / 14);
      c.strokeStyle = i < 3 ? '#4B3626' : '#2A211B';
      c.lineWidth = 4.2 - 2.8 * (i / 14);
      c.beginPath();
      c.moveTo(ax, ay);
      c.lineTo(b.x, b.y);
      c.stroke();
    }
    // makara
    const m = rodPoint(rock, bend, 0.12);
    c.fillStyle = COL.brass;
    c.beginPath();
    c.arc(m.x, m.y + 6, 5, 0, TAU);
    c.fill();
    c.fillStyle = '#7A5C1A';
    c.beginPath();
    c.arc(m.x, m.y + 6, 2, 0, TAU);
    c.fill();
    c.restore();
  }
  function drawLine(c, tipX, tipY, ex, ey, ten) {
    const sag = (1 - ten) * (22 + Math.hypot(ex - tipX, ey - tipY) * 0.1);
    c.strokeStyle = '#F8F1DC';
    c.globalAlpha = 0.85;
    c.lineWidth = 1.2;
    c.beginPath();
    c.moveTo(tipX, tipY);
    c.quadraticCurveTo((tipX + ex) / 2, (tipY + ey) / 2 + sag, ex, ey);
    c.stroke();
    c.globalAlpha = 1;
  }
  // altin balik: govde, kuyruk (hizli sallanir), parilti
  function drawGold(c, S, tt, full) {
    if (S.fvis <= 0.01) return;
    const s = S.fs,
      wag = Math.sin(tt * (full ? 14 : 5)) * (full ? 0.4 : 0.28);
    c.save();
    c.translate(S.fx, S.fy);
    c.rotate(S.fa);
    c.scale(-s, s);
    c.globalAlpha = S.fvis;
    glow(c, 0, 0, 230, '#FFC94A', 0.5 * S.fvis);
    // govdenin ortasi (150, 78) dugum
    c.translate(-150, -78);
    c.save();
    c.translate(48, 78);
    c.rotate(wag);
    c.drawImage(goldTail(), -106, -65, 110, 130);
    c.restore();
    c.drawImage(goldBody(), 0, -8, GOLD_BODY_W, GOLD_BODY_H);
    c.restore();
    // yildiz parlamalari: balik ustunde, dunya cevirisinde
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = '#FFF6D0';
    for (let i = 0; i < 5; i++) {
      const ph = tt * 1.6 + i * 0.37,
        k = mod(ph, 1),
        a = Math.sin(k * Math.PI),
        x = S.fx + (hz(i + Math.floor(ph), 3) - 0.5) * 150 * s * 1.6,
        y = S.fy + (hz(i + Math.floor(ph), 4) - 0.5) * 80 * s * 1.6;
      star(c, x, y, (6 + 10 * hz(i, 6)) * s * 1.6, k * 2, a * 0.9 * S.fvis);
    }
    c.restore();
  }
  function drawSchools(c, v, tt, camTop, back) {
    for (let g = 0; g < SCHOOLS.length; g++) {
      const q = SCHOOLS[g];
      if (q.back !== back) continue;
      for (let i = 0; i < q.n; i++) {
        const x = X_START + mod(hz(i, q.seed) * SPAN + q.speed * tt, SPAN),
          y =
            q.y +
            (ST.full ? q.low : 0) +
            (hz(i, q.seed + 1) - 0.5) * q.ys +
            Math.sin(tt * 0.9 + i * 2.1) * 6 +
            (1 - q.par) * camTop,
          s = q.size * (0.8 + 0.4 * hz(i, q.seed + 2));
        if (x < v.xl - 120 || x > v.xr + 120 || y < v.yt - 80 || y > v.yb + 80) continue;
        fishAt(c, fishSet(q.kinds[i % q.kinds.length], q.d), x, y, s, q.speed >= 0 ? 1 : -1, tt + i);
      }
    }
  }
  function fishAt(c, set, x, y, s, dir, ph) {
    const wag = Math.sin(ph * 9) * 0.35;
    c.save();
    c.translate(x, y);
    c.scale(dir * s, s);
    c.drawImage(set.body, -56, -33, 112, 68);
    c.save();
    c.translate(-42, 0);
    c.rotate(wag);
    c.drawImage(set.tail, -40, -30, 44, 60);
    c.restore();
    c.restore();
  }
  function drawLoners(c, v, tt, camTop, back) {
    for (let i = 0; i < LONERS.length; i++) {
      const q = LONERS[i];
      if (q.back !== back) continue;
      const x = X_START + mod(q.x - X_START + q.speed * tt, SPAN),
        y = q.y + (ST.full ? q.low : 0) + 6 * Math.sin(tt * 0.8 + i) + (1 - q.par) * camTop;
      if (x < v.xl - 120 || x > v.xr + 120 || y < v.yt - 80 || y > v.yb + 80) continue;
      const dir = q.speed >= 0 ? 1 : -1;
      c.save();
      c.translate(x, y);
      c.scale(dir * q.size, q.size);
      if (q.puff) {
        c.drawImage(puffBody(), -58, -54, 120, 108);
        c.save();
        c.translate(-36, 0);
        c.rotate(Math.sin(tt * 7 + i) * 0.4);
        c.drawImage(puffTail(), -40, -30, 44, 60);
        c.restore();
      } else {
        const set = fishSet(q.kind, 0);
        c.drawImage(set.body, -56, -33, 112, 68);
        c.save();
        c.translate(-42, 0);
        c.rotate(Math.sin(tt * 10 + i) * 0.35);
        c.drawImage(set.tail, -40, -30, 44, 60);
        c.restore();
      }
      c.restore();
    }
  }
  // buyuk golge: yavas gecer
  function drawWhale(c, v, tt, camTop) {
    if (!ST.full) {
      const x = mod(tt * 9, 3400) - 1400;
      c.globalAlpha = 0.55;
      c.save();
      c.translate(x, 700);
      c.scale(1.2, 1.2);
      c.drawImage(whaleSprite(), -500, -190, 1000, 380);
      c.restore();
      c.globalAlpha = 1;
      return;
    }
    const u = seg(tt, T.whale - 0.2, T.whale + 2.3);
    if (u <= 0 || u >= 1) return;
    const x = lerp(-420, 1560, u),
      par = 0.4,
      y = deep(255, par) + (1 - par) * camTop + 12 * Math.sin(tt * 1.4);
    c.save();
    c.translate(x, y);
    c.rotate(0.03 * Math.sin(tt * 1.1));
    c.scale(1.28, 1.28 + 0.04 * Math.sin(tt * 1.9));
    c.globalAlpha =
      0.93 * Math.min(1, seg(tt, T.whale - 0.2, T.whale + 0.4)) * (1 - seg(tt, T.whale + 2, T.whale + 2.3));
    c.drawImage(whaleSprite(), -500, -190, 1000, 380);
    c.restore();
  }
  function drawBubbles(c, v, tt, S) {
    const spr = bubbleSprite(),
      under = S.full ? seg(tt, T.snap, T.snap + 0.4) : 1;
    for (let i = 0; i < 46; i++) {
      const spd = 26 + 48 * hz(i, 3),
        span = 1700,
        y = SU + 20 + mod(hz(i, 2) * span - spd * tt, span),
        x = hz(i, 1) * 1900 - 300 + 14 * Math.sin(tt * 1.3 + i * 1.9),
        r = 2.4 + 8 * hz(i, 4) * hz(i, 4);
      if (x < v.xl - 20 || x > v.xr + 20 || y < v.yt - 20 || y > v.yb + 20) continue;
      c.globalAlpha = (0.35 + 0.4 * hz(i, 5)) * under * (S.full ? 1 : 0.7);
      c.drawImage(spr, x - r, y - r, r * 2, r * 2);
    }
    // kanca ardindan kabarcik izi
    if (S.full && S.hooked && tt < T.burst + 0.1) {
      for (let i = 0; i < 14; i++) {
        const age = mod(tt * 2.4 + i / 14, 1),
          bx = S.fx + 20 * Math.sin(i * 3.3 + tt * 4) + (hz(i, 8) - 0.5) * 60 * age,
          by = S.fy - age * 160 * (tt > T.shoot ? 0.2 : 1) + 40,
          r = 3 + 6 * hz(i, 9);
        c.globalAlpha = (1 - age) * 0.7;
        c.drawImage(spr, bx - r, by - r, r * 2, r * 2);
      }
    }
    c.globalAlpha = 1;
  }
  function drawMotes(c, v, tt, S) {
    c.fillStyle = '#E8FFF4';
    for (let b = 0; b < 3; b++) {
      c.globalAlpha = 0.14 + b * 0.05;
      c.beginPath();
      for (let i = 0; i < 26; i++) {
        const k = b * 26 + i,
          x = hz(k, 11) * 1900 - 300 + 10 * Math.sin(tt * 0.3 + k),
          y = SU + 30 + mod(hz(k, 12) * 1700 + tt * (3 + b * 2), 1700);
        if (x < v.xl || x > v.xr || y < v.yt || y > v.yb) continue;
        c.moveTo(x + 1.3 + b * 0.5, y);
        c.arc(x, y, 1.3 + b * 0.5, 0, TAU);
      }
      c.fill();
    }
    c.globalAlpha = 1;
  }
  // yuzeyden atilan fiskirma, damlalar, halka
  function drawSplash(c, v, tt, S) {
    if (!S.full) return;
    const u = tt - T.burst;
    if (u > 0 && u < 2.2) {
      const x0 = BURST_X,
        y0 = waveY(x0, tt, true);
      // taj: kollar gibi sivrilen su
      c.save();
      c.translate(0, y0);
      c.fillStyle = GRAD().crown;
      for (let j = 0; j < 15; j++) {
        const o = (j - 7) * 17 + (hz(j, 5) - 0.5) * 10,
          h = (70 + 150 * hz(j, 6)) * (1 - Math.abs(j - 7) / 11),
          w = 9 + 10 * hz(j, 7),
          k = Math.sin(Math.PI * seg(u, 0, 0.62)),
          fade = 1 - seg(u, 0.35, 0.85);
        if (k <= 0 || fade <= 0) continue;
        c.globalAlpha = 0.92 * fade;
        c.beginPath();
        c.moveTo(x0 + o - w, 3);
        c.quadraticCurveTo(x0 + o - w * 0.5, -h * k * 0.6, x0 + o * 1.35, -h * k);
        c.quadraticCurveTo(x0 + o + w * 0.5, -h * k * 0.6, x0 + o + w, 3);
        c.fill();
      }
      c.restore();
      // kopuk halkalari
      c.strokeStyle = '#FFF3DC';
      for (let r = 0; r < 3; r++) {
        const k = seg(u, r * 0.1, 1.4 + r * 0.2);
        c.globalAlpha = (1 - k) * 0.7;
        c.lineWidth = 3.4 - r;
        c.beginPath();
        c.ellipse(x0, y0 + 2, 40 + 520 * easeOut(k), 4 + 22 * easeOut(k), 0, 0, TAU);
        c.stroke();
      }
      // damlalar
      c.strokeStyle = '#FFF6E4';
      c.lineCap = 'round';
      for (let i = 0; i < 96; i++) {
        const a = -Math.PI / 2 + (hz(i, 1) - 0.5) * 2.2,
          sp = 350 + 1250 * Math.pow(hz(i, 2), 1.4),
          d = 0.04 * hz(i, 4),
          q = u - d;
        if (q <= 0 || q > 1.7) continue;
        const vx = Math.cos(a) * sp,
          vy = Math.sin(a) * sp + 3000 * q,
          x = x0 + Math.cos(a) * sp * q,
          y = y0 + Math.sin(a) * sp * q + 1500 * q * q,
          w = 1.5 + 6.5 * hz(i, 3) * hz(i, 3);
        if (q > 0.3 && y > y0 + 4) continue;
        c.globalAlpha = 0.95 * (1 - seg(q, 0.9, 1.7));
        c.lineWidth = w;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x - vx * 0.013, y - vy * 0.013);
        c.stroke();
      }
      c.globalAlpha = 1;
    }
    // tekneye inis: minik sicrama ve parilti
    const w = tt - T.land;
    if (w > 0 && w < 1.6) {
      c.fillStyle = '#FFF6D0';
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 16; i++) {
        const a = -Math.PI * (0.1 + 0.8 * hz(i, 1)),
          sp = 90 + 220 * hz(i, 2),
          x = BOAT_X - 40 + Math.cos(a) * sp * w,
          y = SU - 60 + Math.sin(a) * sp * w + 520 * w * w;
        star(c, x, y, 3 + 7 * hz(i, 3), w * 4 + i, (1 - w / 1.6) * 0.95);
      }
      c.restore();
    }
  }
  // ekran uzerinde: kopuk perdesi ve lens damlalari
  function drawScreenSplash(c, W, H, tt) {
    const k = H / 600;
    const veil = smo((tt - T.burst + 0.03) / 0.09) * (1 - smo((tt - T.burst - 0.02) / 0.3));
    if (veil > 0.01) {
      const spr = foamSprite();
      c.save();
      c.fillStyle = '#EFFAF3';
      c.globalAlpha = veil * 0.22;
      c.fillRect(0, 0, W, H);
      c.globalAlpha = 1;
      for (let i = 0; i < 18; i++) {
        const x = W * (0.02 + 0.96 * hz(i, 1)),
          y = H * (0.12 + 0.76 * hz(i, 2)) + 40 * k * seg(tt, T.burst + 0.2, T.burst + 1.0) * (0.4 + hz(i, 4)),
          s = (2.2 + 3.4 * hz(i, 3)) * k * (0.6 + 0.4 * smo((tt - T.burst) / 0.2));
        c.globalAlpha = veil * (0.4 + 0.35 * hz(i, 5));
        c.drawImage(spr, x - 128 * s, y - 80 * s, 256 * s, 160 * s);
      }
      c.restore();
    }
    // lens damlalari
    const u0 = T.burst + 0.06;
    if (tt > u0 && tt < u0 + 2.3) {
      for (let i = 0; i < 18; i++) {
        const u = tt - u0 - 0.06 * hz(i, 6),
          x = W * (0.03 + 0.94 * hz(i, 1)),
          r = (3 + 11 * hz(i, 2) * hz(i, 2)) * Math.max(0.7, k),
          slide = Math.max(0, u - 0.5 - 0.5 * hz(i, 3)),
          y = H * (0.06 + 0.8 * hz(i, 4)) + slide * (40 + 130 * hz(i, 5)) * k * (1 + slide),
          a = smo(u / 0.1) * (1 - smo((u - 1.1 - hz(i, 7) * 0.9) / 0.8));
        if (a <= 0.01) continue;
        c.globalAlpha = a;
        if (slide > 0) {
          c.strokeStyle = '#FFFFFF2A';
          c.lineWidth = r * 0.7;
          c.beginPath();
          c.moveTo(x, y - slide * (50 + 90 * hz(i, 5)) * k);
          c.lineTo(x, y);
          c.stroke();
        }
        c.fillStyle = radial(c, x - r * 0.3, y - r * 0.3, 0, r * 1.2, [
          [0, '#FFFFFF38'],
          [1, '#B8E8E414'],
        ]);
        c.beginPath();
        c.arc(x, y, r, 0, TAU);
        c.fill();
        c.strokeStyle = '#FFFFFFA8';
        c.lineWidth = Math.max(1, r * 0.12);
        c.beginPath();
        c.arc(x, y, r, 3.6, 5.2);
        c.stroke();
        c.fillStyle = '#FFFFFFD0';
        c.beginPath();
        c.arc(x - r * 0.4, y - r * 0.4, r * 0.2, 0, TAU);
        c.fill();
      }
      c.globalAlpha = 1;
    }
  }
  // yukari firlarken hiz cizgileri
  function drawSpeedLines(c, v, tt, S) {
    const k = seg(tt, T.shoot, T.shoot + 0.1) * (1 - seg(tt, T.burst - 0.05, T.burst + 0.05));
    if (k <= 0) return;
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = '#CFFFF2';
    c.lineCap = 'round';
    for (let i = 0; i < 26; i++) {
      const x = v.xl + hz(i, 1) * (v.xr - v.xl),
        y = S.camTop + mod(hz(i, 2) * 700 + tt * 2400 * (0.6 + hz(i, 3)), 900) - 150,
        len = 60 + 180 * hz(i, 4);
      c.globalAlpha = k * (0.05 + 0.22 * hz(i, 5));
      c.lineWidth = 1 + 2.4 * hz(i, 6);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x, y + len);
      c.stroke();
    }
    c.restore();
  }

  // ---- ana: tek kare
  function renderFrame(c, W, H, mode, tt, S, mx) {
    const full = mode === 'full';
    timeline(tt, full, S);
    S.camTop += S.camShake ? (Math.sin(tt * 61) + Math.sin(tt * 47 + 1)) * S.camShake * 0.5 : 0;
    setView(VIEW, mode, W, H, S.camTop, mx);
    buildWave(VIEW, tt, full);
    const v = VIEW;
    c.fillStyle = '#041A22';
    c.fillRect(0, 0, W, H);
    c.save();
    c.translate(v.ox, v.oy - S.camTop * v.z);
    c.scale(v.z, v.z);
    drawSky(c, v, tt);
    drawFarSea(c, v, tt);
    drawWaterBody(c, v, tt);
    // uzak katman: dev golge ve uzak suruler (teknenin arkasinda)
    c.save();
    wavePath(c, v.yb + 20);
    c.clip();
    drawWhale(c, v, tt, S.camTop);
    drawSchools(c, v, tt, S.camTop, true);
    drawLoners(c, v, tt, S.camTop, true);
    drawMotes(c, v, tt, S);
    c.restore();
    // tekne ve olta
    const boatIdx = Math.max(1, Math.min(WV.n - 1, Math.round((BOAT_X - WV.x0) / WV.dx)));
    TMP.boatY = WV.y[boatIdx];
    // ucan balik teknenin icine dusuyor: tekneden once cizilir, sonra yan duvar onu ortsun
    const behindBoat = full && tt >= T.burst + 0.5;
    if (behindBoat) drawGold(c, S, tt, full);
    const rock = boatRock(tt, S),
      tip = rodPoint(rock, S.bend, 1);
    floatState(tt, S, tip.x, tip.y);
    const tipX = tip.x,
      tipY = tip.y,
      landed = full && tt >= T.land + 0.05;
    if (landed) drawFloatPart(c);
    drawBoat(c, tt, S, rock);
    drawRod(c, rock, S.bend);
    // su altindaki parcalara hafif su tonu (tekne alti)
    c.save();
    wavePath(c, v.yb + 20);
    c.clip();
    c.translate(BOAT_X, SU + 4);
    c.scale(1, 0.3);
    c.fillStyle = GRAD().hull;
    c.fillRect(-190, -190, 380, 380);
    c.restore();
    // yakin katman
    c.save();
    wavePath(c, v.yb + 20);
    c.clip();
    drawSchools(c, v, tt, S.camTop, false);
    drawLoners(c, v, tt, S.camTop, false);
    if (!behindBoat && !full) drawGold(c, S, tt, full);
    drawBubbles(c, v, tt, S);
    c.restore();
    if (full && !behindBoat) drawGold(c, S, tt, full);
    // misina ve can
    drawLine(c, tipX, tipY, FL.ex, FL.ey, S.ten);
    if (!landed) drawFloatPart(c);
    drawFoam(c, v, tt, S);
    drawSplash(c, v, tt, S);
    if (full) drawSpeedLines(c, v, tt, S);
    c.restore();
  }
  // can: konum, egim ve misinanin bagli oldugu ust uc
  const FL = { x: 0, y: 0, ang: 0, ex: 0, ey: 0 };
  function floatState(tt, S, tipX, tipY) {
    if (S.full && tt >= T.land + 0.05) {
      // tekneye dustu: can balikla birlikte teknede yatar
      FL.x = S.mx - 4;
      FL.y = S.my + 10;
      FL.ang = 1.35;
    } else if (!S.full || tt < T.snap) {
      // yuzeyde: dalgayla kabarir, dokunuslarda batar
      let dip = 2.2 * Math.sin(tt * 1.7) + 1.1 * Math.sin(tt * 3.1);
      let ang = 0.06 * Math.sin(tt * 1.3);
      if (S.full) {
        dip += 7 * pulse(tt, T.nibble1, 0.3) + 12 * pulse(tt, T.nibble2, 0.36) - 4 * pulse(tt, T.lift, 0.22);
        ang += 0.08 * pulse(tt, T.nibble2, 0.36);
      }
      FL.x = FLOAT_X;
      FL.y = waveYAt(FLOAT_X) + 3 + dip;
      FL.ang = ang;
    } else {
      // kanca: agizdan misina boyunca yukari; cekilince can misinaya hizalanir
      const dx = tipX - S.mx,
        dy = tipY - S.my,
        d = Math.hypot(dx, dy) || 1,
        k = easeOut(seg(tt, T.snap, T.snap + 0.14)),
        along = FLOAT_REACH * 0.8;
      FL.x = lerp(FLOAT_X, S.mx + (dx / d) * along, k);
      FL.y = lerp(waveYAt(FLOAT_X) + 9, S.my + (dy / d) * along, k);
      FL.ang = lerp(0, Math.atan2(dx, -dy), k);
    }
    FL.ex = FL.x + Math.sin(FL.ang) * FLOAT_REACH * 0.7;
    FL.ey = FL.y - Math.cos(FL.ang) * FLOAT_REACH * 0.7;
  }
  function drawFloatPart(c) {
    c.save();
    c.translate(FL.x, FL.y);
    drawFloatClipped(c, FL.x, FL.y, FL.ang);
    c.restore();
  }
  function waveYAt(x) {
    const j = Math.max(0, Math.min(WV.n, Math.round((x - WV.x0) / WV.dx)));
    return WV.y[j];
  }
  // can: su cizgisinin ustu tam, alti yarisaydam (sudan gorunur)
  function drawFloatClipped(c, fx, fy, ang) {
    const spr = floatSprite(),
      f = FLOAT_SCALE,
      wl = waveYAt(fx) - fy,
      ox = -17 * f,
      oy = -52 * f;
    c.save();
    c.rotate(-ang);
    c.beginPath();
    c.rect(-100, -240, 200, 240 + wl);
    c.clip();
    c.rotate(ang);
    c.drawImage(spr, ox, oy, 34 * f, 84 * f);
    c.restore();
    c.save();
    c.rotate(-ang);
    c.beginPath();
    c.rect(-100, wl, 200, 300);
    c.clip();
    c.rotate(ang);
    c.globalAlpha = 0.72;
    c.drawImage(spr, ox, oy, 34 * f, 84 * f);
    c.restore();
  }

  // ---- gece karartmasi/kenar
  function vignette(c, W, H, a, col) {
    const g = c.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.34, W / 2, H / 2, Math.hypot(W, H) * 0.62);
    g.addColorStop(0, col + '00');
    g.addColorStop(1, col + 'C8');
    c.save();
    c.globalAlpha = a;
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.restore();
  }

  // ---- disari verilen sahne
  return () => {
    let T0 = 6 + Math.random() * 40,
      mx = 0;
    return (c, W, H, dt, s, p) => {
      T0 += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      const mode = p.mode || 'card';
      if (mode !== 'full') {
        renderFrame(c, W, H, mode, T0, ST, mx);
        vignette(c, W, H, 0.5, '#031319');
        if (mode === 'hero') {
          const wide = Math.min(W, 760);
          c.fillStyle = linear(c, 0, 0, wide, 0, [
            [0, '#0A1A20F4'],
            [0.55, '#0A1A20B0'],
            [1, '#0A1A2000'],
          ]);
          c.fillRect(0, 0, W, H);
          c.fillStyle = linear(c, 0, 0, 0, H, [
            [0, '#0A1A2040'],
            [0.3, '#0A1A2000'],
            [1, '#0A1A2066'],
          ]);
          c.fillRect(0, 0, W, H);
        } else {
          c.fillStyle = linear(c, 0, H * 0.55, 0, H, [
            [0, '#0A1A2000'],
            [1, '#0A1A2088'],
          ]);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t;
      renderFrame(c, W, H, 'full', t, ST, 0);
      const dep = cl1(ST.camTop / CAM_DEEP);
      vignette(c, W, H, 0.45 + 0.4 * dep, '#031319');
      drawScreenSplash(c, W, H, t);
      // girisi yumusak ac
      veil(c, W, H, 1 - t / 0.7, '#052029');
    };
  };
})();
