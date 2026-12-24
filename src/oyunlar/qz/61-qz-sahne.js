// ==== Quarantine Zone sahnesi: yagmurlu aksam, kontrol noktasi. Sira ilerler, tarayicidan gecer:
// ilk kisi temiz, ikincisinde damar agi yayilir, alarm calar, celik kapi iner.
// Dunya birimi: 600 yukseklik, x=0 tarayicinin ortasi. Her sey koddan cizilir, yazi yok.
// Gecis (full) zaman cizelgesi; ses (61-qz.js) ayni degerleri kullanir.
const QZ_T = {
  in1: 0.25, // ilk kisi yuruyup girer
  scan1: 1.0, // ilk tarama cizgisi
  ok: 1.75, // yesil onay
  out1: 2.05, // ilk kisi cikar
  in2: 2.15, // ikinci kisi girer
  scan2: 2.75, // ikinci tarama
  vein: 2.95, // damarlar yayilmaya baslar
  alarm: 3.55, // her sey kirmiziya doner
  lift: 3.9, // basini kaldirir
  gate: 4.45, // kapi birakilir
  slam: 4.75, // kapi yere carpar
  stamp: 5.2, // muhur
};

const qzScene = (() => {
  const SM = innerWidth < 700,
    K = SM ? 1 : 1.5,
    TAU = Math.PI * 2,
    T = QZ_T,
    FEET = 462, // tarayicidaki kisinin ayak cizgisi
    TOP = 182, // tarama cizgisinin basladigi yer
    CYAN = '143,242,255',
    GREEN = '110,231,135',
    RED = '255,74,56',
    AMBER = '242,183,5';

  // ---- kucuk yardimcilar
  const lerp = (a, b, u) => a + (b - a) * u;
  const seg = (t, a, b) => cl1((t - a) / (b - a));
  const ease = u => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const out = u => 1 - Math.pow(1 - u, 3);
  function linear(g, x0, y0, x1, y1, stops) {
    const q = g.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(([o, c]) => q.addColorStop(o, c));
    return q;
  }
  function radial(g, x, y, r, stops) {
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach(([o, c]) => q.addColorStop(o, c));
    return q;
  }
  // bir kez cizilip saklanan resim; (x0,y0) resmin sol ust kosesinin dunya yeri
  function sprite(x0, y0, w, h, k, draw) {
    const make = once(() => {
      const cv = CV(w * k, h * k),
        g = cv.getContext('2d');
      g.scale(k, k);
      g.translate(-x0, -y0);
      draw(g);
      return cv;
    });
    return g => g.drawImage(make(), x0, y0, w, h);
  }
  function box(g, x, y, w, h, fill) {
    g.fillStyle = fill;
    g.fillRect(x, y, w, h);
  }
  function path(g, pts) {
    g.beginPath();
    pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
    g.closePath();
  }
  function line(g, x0, y0, x1, y1) {
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.stroke();
  }
  // ikaz seridi: egik amber-siyah bant
  function hazard(g, x, y, w, h, step = 22) {
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    box(g, x, y, w, h, '#C99A0C');
    g.fillStyle = '#16170F';
    for (let i = x - h; i < x + w + h; i += step * 2) {
      path(g, [
        [i, y + h],
        [i + step, y + h],
        [i + step + h, y],
        [i + h, y],
      ]);
      g.fill();
    }
    g.restore();
  }

  // ---- arka plan: gok, yikik sehir, tel orgu, kule, islak beton (tek resim)
  function paintSky(g) {
    const sky = linear(g, 0, -100, 0, 372, [
      [0, '#0C1114'],
      [0.45, '#1E2A2C'],
      [0.75, '#41483B'],
      [0.92, '#8A7A45'],
      [1, '#B59448'],
    ]);
    box(g, -800, -100, 1600, 472, sky);
    for (let i = 0; i < 70; i++) {
      const x = -800 + 1600 * hz(i, 1),
        y = -60 + 330 * hz(i, 2),
        r = 70 + 150 * hz(i, 3);
      g.save();
      g.translate(x, y);
      g.scale(1, 0.2 + 0.12 * hz(i, 4));
      g.fillStyle = radial(g, 0, 0, r, [
        [0, hz(i, 5) > 0.4 ? '#0B101270' : '#7D856E22'],
        [1, '#0B101200'],
      ]);
      g.fillRect(-r, -r, r * 2, r * 2);
      g.restore();
    }
  }
  function paintCity(g) {
    [
      ['#47493A', 352, 46, 40, 1],
      ['#2B3029', 370, 62, 52, 9],
    ].forEach(([col, base, high, wide, sd]) => {
      let x = -800;
      for (let i = 0; x < 800; i++) {
        const w = wide * (0.5 + hz(i, sd)),
          h = high * (0.25 + 1.1 * hz(i, sd + 1));
        g.fillStyle = col;
        path(g, [
          [x, base + 20],
          [x, base - h],
          [x + w * 0.3, base - h - 6 * hz(i, sd + 2)],
          [x + w * 0.5, base - h + 9 * hz(i, sd + 3)],
          [x + w, base - h * 0.82],
          [x + w, base + 20],
        ]);
        g.fill();
        for (let k = 0; k < 4; k++)
          if (hz(i * 7 + k, sd + 4) > 0.82)
            box(g, x + 4 + (w - 10) * hz(k, i), base - h * hz(i, k + 2), 2, 3, '#D8A94A88');
        x += w + 4;
      }
    });
    box(
      g,
      -800,
      330,
      1600,
      50,
      linear(g, 0, 330, 0, 380, [
        [0, '#8D8A6000'],
        [1, '#8D8A6055'],
      ]),
    );
  }
  function paintFence(g) {
    g.strokeStyle = '#10130F';
    g.lineWidth = 1;
    g.save();
    g.beginPath();
    g.rect(-800, 312, 1600, 84);
    g.clip();
    g.globalAlpha = 0.6;
    for (let x = -880; x < 800; x += 13) {
      line(g, x, 396, x + 84, 312);
      line(g, x, 312, x + 84, 396);
    }
    g.restore();
    for (let x = -780; x < 800; x += 130) {
      box(g, x, 298, 5, 100, '#141812');
      box(g, x + 1, 298, 1, 100, '#8B8F6A55');
    }
    g.lineWidth = 2;
    line(g, -800, 312, 800, 312);
    // jiletli tel
    g.lineWidth = 1.1;
    for (let x = -800; x < 800; x += 9) {
      g.beginPath();
      g.ellipse(x, 303, 7, 10, 0.4, 0, TAU);
      g.stroke();
    }
  }
  function paintTower(g, x) {
    g.strokeStyle = '#171B15';
    g.lineWidth = 5;
    line(g, x - 30, 398, x - 17, 200);
    line(g, x + 30, 398, x + 17, 200);
    g.lineWidth = 2;
    for (let y = 210; y < 390; y += 46) {
      const w = 18 + (y - 200) * 0.06;
      line(g, x - w, y, x + w, y + 40);
      line(g, x + w, y, x - w, y + 40);
    }
    box(g, x - 34, 196, 68, 8, '#20251C');
    box(g, x - 26, 164, 52, 32, '#1B1F18');
    box(g, x - 20, 172, 40, 14, '#C9A24B66');
    path(g, [
      [x - 34, 166],
      [x, 148],
      [x + 34, 166],
    ]);
    g.fillStyle = '#242A1F';
    g.fill();
  }
  function paintGround(g) {
    box(
      g,
      -800,
      394,
      1600,
      306,
      linear(g, 0, 394, 0, 700, [
        [0, '#4A4D42'],
        [0.25, '#2E322C'],
        [1, '#0E100D'],
      ]),
    );
    // beton derzleri
    g.strokeStyle = '#0B0D0A66';
    g.lineWidth = 1.4;
    for (let x = -1400; x <= 1400; x += 175) line(g, x * 0.45, 394, x * 1.3, 700);
    [412, 446, 506, 596].forEach(y => line(g, -800, y, 800, y));
    // su birikintilerindeki isik yansimalari
    for (let i = 0; i < 260; i++) {
      const y = 402 + 280 * hz(i, 21),
        x = -800 + 1600 * hz(i, 22);
      box(g, x, y, 8 + 46 * hz(i, 23), 1 + 1.4 * hz(i, 24), hz(i, 25) > 0.5 ? '#C9C39A18' : '#0000002A');
    }
    [
      [-300, 1],
      [0, 1.3],
      [300, 1],
    ].forEach(([x, s]) => {
      g.save();
      g.translate(x, 500);
      g.scale(s * 0.4, 1.7);
      g.fillStyle = radial(g, 0, 0, 70, [
        [0, x ? '#E8DBA030' : '#8FF2FF24'],
        [1, '#00000000'],
      ]);
      g.fillRect(-70, -70, 140, 140);
      g.restore();
    });
  }
  // projektor diregi
  function paintMast(g, x, lean) {
    box(g, x - 4, 96, 8, 330, '#151912');
    box(g, x - 3, 96, 2, 330, '#9A9C7433');
    box(g, x - 12, 420, 24, 12, '#1D2119');
    g.save();
    g.translate(x, 92);
    g.rotate(lean);
    box(g, -26, -13, 52, 24, '#1B1F18');
    for (let i = 0; i < 3; i++) box(g, -22 + i * 16, -8, 12, 14, '#FFF6D2');
    g.restore();
  }
  const backdrop = sprite(-800, -100, 1600, 800, K, g => {
    paintSky(g);
    paintCity(g);
    paintTower(g, -345);
    paintFence(g);
    paintGround(g);
    paintMast(g, -235, 0.35);
    paintMast(g, 262, -0.35);
  });

  // ---- beton bariyerler (siranin onunde kalir)
  function paintBarrier(g, x, y, w) {
    path(g, [
      [x, y + 46],
      [x + 5, y + 30],
      [x + 14, y],
      [x + w - 14, y],
      [x + w - 5, y + 30],
      [x + w, y + 46],
    ]);
    g.fillStyle = linear(g, 0, y, 0, y + 46, [
      [0, '#7C7F6E'],
      [0.6, '#4B4F43'],
      [1, '#262922'],
    ]);
    g.fill();
    hazard(g, x + 14, y + 6, w - 28, 10, 9);
    box(g, x + 14, y, w - 28, 2, '#D9D9B866');
  }
  const barriers = sprite(-800, 420, 1600, 80, K, g => {
    for (let i = 0; i < 6; i++) {
      paintBarrier(g, -792 + i * 108, 430, 100);
      paintBarrier(g, 148 + i * 108, 430, 100);
    }
  });

  // ---- isik konisi ve parilti
  const cone = sprite(-150, 0, 300, 440, 1, g => {
    g.fillStyle = linear(g, 0, 0, 0, 440, [
      [0, '#FFF3C850'],
      [1, '#FFF3C800'],
    ]);
    for (let i = 0; i < 5; i++) {
      g.globalAlpha = 0.3;
      path(g, [
        [-10, 0],
        [10, 0],
        [70 + i * 18, 440],
        [-70 - i * 18, 440],
      ]);
      g.fill();
    }
  });
  const halo = sprite(-60, -60, 120, 120, 1, g => {
    box(
      g,
      -60,
      -60,
      120,
      120,
      radial(g, 0, 0, 60, [
        [0, '#FFF6D0CC'],
        [0.25, '#FFE9A040'],
        [1, '#FFE9A000'],
      ]),
    );
  });
  function lamps(g, t) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    [
      [-228, 96, -0.3],
      [255, 96, 0.3],
    ].forEach(([x, y, a], i) => {
      g.save();
      g.translate(x, y);
      g.globalAlpha = 0.85 + 0.15 * Math.sin(t * 23 + i * 2) * Math.sin(t * 7 + i);
      g.save();
      g.rotate(a);
      cone(g);
      g.restore();
      halo(g);
      g.restore();
    });
    // kuledeki arama isigi
    g.translate(-345, 178);
    g.rotate(-1.15 + 0.55 * Math.sin(t * 0.7));
    g.globalAlpha = 0.45;
    g.scale(0.55, 1.1);
    cone(g);
    g.restore();
  }

  // ---- insan silueti: iki daire arasi konik uzuvlar
  function limb(g, ax, ay, ar, bx, by, br) {
    const a = Math.atan2(by - ay, bx - ax),
      s = Math.acos(Math.max(-1, Math.min(1, (ar - br) / Math.hypot(bx - ax, by - ay))));
    g.beginPath();
    g.arc(ax, ay, ar, a + s, a - s + TAU);
    g.arc(bx, by, br, a - s, a + s);
    g.closePath();
    g.fill();
  }
  // p: {step: adim fazi, walk: 0..1, head: basin one egikligi 0..1, pack, hood}
  function body(g, p) {
    const sw = Math.sin(p.step) * p.walk,
      lift = Math.max(0, Math.cos(p.step)) * p.walk,
      lift2 = Math.max(0, -Math.cos(p.step)) * p.walk;
    // bacaklar
    [
      [-1, lift, sw],
      [1, lift2, -sw],
    ].forEach(([s, up, fwd]) => {
      const kx = s * 17 + fwd * 7,
        ky = -66 - up * 6,
        fx = s * 19 + fwd * 14,
        fy = -7 - up * 13;
      limb(g, s * 13, -122, 15, kx, ky, 9.5);
      limb(g, kx, ky, 10, fx, fy, 6);
      limb(g, fx, fy + 1, 7, fx + s * 6, fy + 2, 5);
    });
    // sirt cantasi
    if (p.pack) limb(g, -20, -186, 22, -18, -142, 18);
    // govde
    g.beginPath();
    g.moveTo(-12, -214);
    g.bezierCurveTo(-30, -210, -46, -206, -43, -188);
    g.bezierCurveTo(-38, -166, -28, -150, -28, -136);
    g.bezierCurveTo(-29, -126, -34, -118, -30, -110);
    g.quadraticCurveTo(0, -102, 30, -110);
    g.bezierCurveTo(34, -118, 29, -126, 28, -136);
    g.bezierCurveTo(28, -150, 38, -166, 43, -188);
    g.bezierCurveTo(46, -206, 30, -210, 12, -214);
    g.closePath();
    g.fill();
    // kollar
    [-1, 1].forEach(s => {
      const swing = sw * s * 8;
      limb(g, s * 37, -193, 11, s * 48 + swing, -148, 8);
      limb(g, s * 48 + swing, -148, 8, s * 52 + swing * 1.8, -104, 5.5);
      limb(g, s * 52 + swing * 1.8, -104, 5.5, s * 52 + swing * 2, -90, 5);
    });
    // boyun ve bas
    limb(g, 0, -214, 9, 0, -224 + p.head * 8, 9);
    g.beginPath();
    g.ellipse(0, -238 + p.head * 16, 16.5, 20 - p.head * 4, 0, 0, TAU);
    g.fill();
    if (p.hood) limb(g, 0, -240 + p.head * 16, 21, 0, -216, 17);
  }
  const P = { step: 0, walk: 0, head: 0, pack: false, hood: false };
  function pose(step, walk, head, pack, hood) {
    P.step = step;
    P.walk = walk;
    P.head = head;
    P.pack = pack;
    P.hood = hood;
    return P;
  }
  // siluet: once isik kenari (hafif kaydirilmis), sonra koyu govde
  function person(g, x, y, s, p, col, rim, wide = 1) {
    g.save();
    g.translate(x, y - Math.abs(Math.sin(p.step)) * 3 * p.walk);
    g.scale(s * wide, s);
    if (rim) {
      g.fillStyle = rim;
      g.save();
      g.translate(-1.8, -1.6);
      body(g, p);
      g.restore();
      g.save();
      g.translate(1.8, -1.6);
      body(g, p);
      g.restore();
    }
    g.fillStyle = col;
    body(g, p);
    g.restore();
  }
  function shadow(g, x, y, rx) {
    g.fillStyle = '#05060466';
    g.beginPath();
    g.ellipse(x, y, rx, rx * 0.14, 0, 0, TAU);
    g.fill();
  }
  // bariyerin arkasinda bekleyen sira; adim: siranin ilerledigi mesafe
  function queue(g, t, adim, walk) {
    for (let i = 4; i >= 0; i--) {
      const x = -148 - i * 66 - 8 * hz(i, 31) + (adim % 1) * 66,
        s = 0.64 + 0.15 * hz(i, 32) - i * 0.008,
        wide = 0.76 + 0.34 * hz(i, 34),
        sway = Math.sin(t * 1.3 + i * 2) * 1.2;
      shadow(g, x, 438, 28);
      person(
        g,
        x + sway,
        438,
        s,
        pose(t * 6 + i, walk, 0.35 + 0.5 * hz(i, 33), i % 2 === 0, i % 3 === 1),
        i > 2 ? '#22271F' : '#191D17',
        '#C9C08A40',
        wide,
      );
    }
  }

  // ---- tarayici cercevesi
  const frame = sprite(-124, 130, 248, 370, SM ? 1.4 : 2.2, g => {
    path(g, [
      [-92, 462],
      [92, 462],
      [118, 488],
      [-118, 488],
    ]);
    g.fillStyle = '#20251D';
    g.fill();
    hazard(g, -112, 480, 224, 7, 8);
    [-1, 1].forEach(s => {
      const x = s < 0 ? -106 : 80;
      box(
        g,
        x,
        156,
        26,
        324,
        linear(g, x, 0, x + 26, 0, [
          [0, '#2F352A'],
          [0.5, '#565E45'],
          [1, '#22271F'],
        ]),
      );
      box(g, x - 3, 452, 32, 30, '#2A2F25');
      hazard(g, x - 3, 456, 32, 12, 7);
      for (let y = 180; y < 450; y += 54) {
        box(g, x + 4, y, 3, 3, '#A9AE8A');
        box(g, x + 19, y, 3, 3, '#A9AE8A');
      }
      box(g, s < 0 ? -84 : 80, 180, 4, 262, '#0E100C');
    });
    box(
      g,
      -114,
      138,
      228,
      34,
      linear(g, 0, 138, 0, 172, [
        [0, '#616A4C'],
        [1, '#252A20'],
      ]),
    );
    box(g, -114, 138, 228, 2, '#D6D9B066');
    hazard(g, -112, 160, 224, 9, 9);
    box(g, -44, 144, 88, 11, '#0E100C');
  });
  // cerceve isiklari: rgb duruma gore degisir
  function frameLights(g, rgb, a) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = `rgba(${rgb},${0.8 * a})`;
    g.fillRect(-83.5, 181, 3, 260);
    g.fillRect(80.5, 181, 3, 260);
    for (let i = 0; i < 7; i++) g.fillRect(-39 + i * 12, 147, 7, 5);
    g.fillStyle = `rgba(${rgb},${0.12 * a})`;
    g.fillRect(-90, 181, 16, 260);
    g.fillRect(74, 181, 16, 260);
    g.restore();
  }

  // ---- tarama goruntusu: isi haritasi ve iskelet (kisinin yerel koordinati)
  function heat(g, hot) {
    box(g, -80, -265, 160, 270, hot ? '#2A0907' : '#062A33');
    [
      [0, -182, 62, 1],
      [0, -238, 28, 0.8],
      [0, -126, 46, 0.6],
    ].forEach(([x, y, r, a]) => {
      box(
        g,
        x - r,
        y - r,
        r * 2,
        r * 2,
        radial(g, x, y, r, [
          [0, hot ? `rgba(255,120,40,${0.75 * a})` : `rgba(60,200,170,${0.55 * a})`],
          [1, 'rgba(0,0,0,0)'],
        ]),
      );
    });
  }
  function bones(g, col, head) {
    g.strokeStyle = col;
    g.fillStyle = col;
    g.lineCap = 'round';
    const hy = -240 + head * 16;
    g.beginPath();
    g.ellipse(0, hy, 11, 12.5, 0, 0, TAU);
    g.fill();
    box(g, -6, hy + 8, 12, 9, col);
    g.fillStyle = '#04141A';
    [-4.5, 4.5].forEach(x => {
      g.beginPath();
      g.ellipse(x, hy + 1, 3, 3.4, 0, 0, TAU);
      g.fill();
    });
    g.lineWidth = 4.2;
    for (let y = -212; y < -124; y += 7.5) line(g, 0, y, 0, y + 3);
    g.lineWidth = 2.2;
    for (let i = 0; i < 6; i++) {
      const y = -200 + i * 9.5,
        w = 24 - Math.abs(i - 2) * 2.6;
      [-1, 1].forEach(s => {
        g.beginPath();
        g.moveTo(0, y);
        g.quadraticCurveTo(s * w, y - 4, s * w, y + 6);
        g.quadraticCurveTo(s * w * 0.8, y + 11, s * 5, y + 9);
        g.stroke();
      });
    }
    g.lineWidth = 3;
    [-1, 1].forEach(s => {
      line(g, s * 4, -205, s * 34, -198);
      line(g, s * 37, -192, s * 47, -150);
      line(g, s * 48, -146, s * 52, -108);
      line(g, s * 45, -146, s * 49, -108);
      for (let i = -1; i < 2; i++) line(g, s * 52, -102, s * (52 + i * 3), -90);
      line(g, s * 13, -118, s * 17, -68);
      line(g, s * 17, -63, s * 19, -12);
      line(g, s * 3, -130, s * 18, -124);
      line(g, s * 18, -124, s * 7, -108);
    });
  }
  // damar agi: koldan goguse dallanir; her parca kokten uzakligini tasir
  const VEINS = (() => {
    const list = [];
    const branch = (pts, d0, width, seed) => {
      let d = d0;
      for (let i = 1; i < pts.length; i++) {
        const [ax, ay] = pts[i - 1],
          [bx, by] = pts[i],
          len = Math.hypot(bx - ax, by - ay),
          n = Math.ceil(len / 7);
        let px = ax,
          py = ay;
        for (let k = 1; k <= n; k++) {
          const u = k / n,
            j = k < n ? (hz(seed + i * 13 + k, 41) - 0.5) * 6 : 0,
            x = lerp(ax, bx, u) + j,
            y = lerp(ay, by, u) - j * 0.6,
            w = width * (1 - d / 300);
          d += len / n;
          list.push([px, py, x, y, d, w]);
          if (width > 1.4 && hz(seed + i * 7 + k, 43) > 0.45) {
            const a = hz(seed + k, 44 + i) * TAU,
              l = 7 + 12 * hz(seed + k, 45);
            branch(
              [
                [x, y],
                [x + Math.cos(a) * l, y + Math.sin(a) * l],
              ],
              d,
              width * 0.45,
              seed + k * 5 + i,
            );
          }
          px = x;
          py = y;
        }
      }
      return d;
    };
    const root = [
      [52, -100],
      [50, -128],
      [47, -150],
      [42, -174],
      [35, -192],
      [18, -188],
      [4, -176],
    ];
    const d = branch(root, 0, 4.6, 1);
    branch(
      [
        [4, -176],
        [-14, -184],
        [-28, -170],
      ],
      d,
      3.4,
      70,
    );
    branch(
      [
        [4, -176],
        [-4, -152],
        [8, -136],
      ],
      d,
      3.2,
      90,
    );
    branch(
      [
        [18, -188],
        [8, -206],
        [6, -224],
      ],
      d - 24,
      3,
      120,
    );
    return list;
  })();
  const VEIN_LEN = VEINS.reduce((m, v) => Math.max(m, v[4]), 0);
  function veins(g, grow, t) {
    if (grow <= 0) return;
    const reach = grow * VEIN_LEN,
      beat = 0.75 + 0.25 * Math.pow(Math.sin(t * 9), 2);
    g.lineCap = 'round';
    // koldan yayilan koyu leke
    [
      [44, -140, 30],
      [30, -188, 34],
      [0, -172, 44],
    ].forEach(([x, y, r], i) => {
      const a = cl1(grow * 2.6 - i * 0.75);
      box(
        g,
        x - r,
        y - r,
        r * 2,
        r * 2,
        radial(g, x, y, r, [
          [0, `rgba(70,0,6,${0.78 * a})`],
          [1, 'rgba(70,0,6,0)'],
        ]),
      );
    });
    [
      [`rgba(${RED},${0.34 * beat})`, 4.2],
      [`rgba(255,70,48,${beat})`, 2.3],
      ['#160003', 1.35],
    ].forEach(([col, k]) => {
      g.strokeStyle = col;
      for (const v of VEINS) {
        if (v[4] > reach) continue;
        g.lineWidth = v[5] * k;
        line(g, v[0], v[1], v[2], v[3]);
      }
    });
  }
  // tarama cizgisinin gectigi yerde kisi rontgen gorunur
  function xray(g, x, p, lineY, grow, hot, t, fade) {
    g.save();
    g.globalAlpha = 1 - fade * 0.88;
    g.beginPath();
    g.rect(-200, TOP - 40, 400, lineY - TOP + 40);
    g.clip();
    g.translate(x, FEET);
    g.save();
    g.scale(1.02, 1.01);
    g.fillStyle = `rgba(${hot ? RED : CYAN},0.85)`;
    body(g, p);
    g.restore();
    g.fillStyle = hot ? '#240706' : '#05222B';
    body(g, p);
    g.globalCompositeOperation = 'source-atop';
    g.restore();
    // isi ve kemikler govde bicimine kirpilir
    g.save();
    g.globalAlpha = 1 - fade * 0.8;
    g.beginPath();
    g.rect(x - 70, TOP - 30, 140, lineY - TOP + 30);
    g.clip();
    g.translate(x, FEET);
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = 0.7;
    silhouetteClip(g, p);
    heat(g, hot);
    g.restore();
    bones(g, hot ? '#FFC2AE' : '#C9FBFF', p.head);
    g.globalAlpha = 1;
    veins(g, grow, t);
    g.restore();
  }
  // govde + bas kaba kirpma yolu (isi haritasi disariya tasmasin)
  function silhouetteClip(g, p) {
    g.beginPath();
    g.ellipse(0, -238 + p.head * 16, 16, 19, 0, 0, TAU);
    path2(g, [
      [-12, -214],
      [-42, -198],
      [-30, -150],
      [-30, -112],
      [-22, -8],
      [-10, -8],
      [0, -100],
      [10, -8],
      [22, -8],
      [30, -112],
      [30, -150],
      [42, -198],
      [12, -214],
    ]);
    g.clip();
  }
  function path2(g, pts) {
    pts.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])));
    g.closePath();
  }
  function scanLine(g, y, rgb) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = linear(g, 0, y - 34, 0, y, [
      [0, `rgba(${rgb},0)`],
      [1, `rgba(${rgb},0.42)`],
    ]);
    g.fillRect(-80, y - 34, 160, 34);
    g.fillStyle = `rgba(${rgb},0.95)`;
    g.fillRect(-84, y - 1.2, 168, 2.4);
    g.fillStyle = '#FFFFFF';
    g.fillRect(-88, y - 2.5, 7, 5);
    g.fillRect(81, y - 2.5, 7, 5);
    g.restore();
  }
  // koseli takip cercevesi; k: kilitlenme 0..1
  function bracket(g, x, y, w, h, k, rgb) {
    if (k <= 0) return;
    const grow = 1 + (1 - out(k)) * 1.1,
      hw = (w / 2) * grow,
      hh = (h / 2) * grow,
      c = Math.min(hw, hh) * 0.45;
    g.strokeStyle = `rgba(${rgb},${cl1(k * 2)})`;
    g.lineWidth = 2.2;
    [-1, 1].forEach(sx =>
      [-1, 1].forEach(sy => {
        g.beginPath();
        g.moveTo(x + sx * hw, y + sy * (hh - c));
        g.lineTo(x + sx * hw, y + sy * hh);
        g.lineTo(x + sx * (hw - c), y + sy * hh);
        g.stroke();
      }),
    );
  }
  // yan olcum panelleri: kalp cizgisi ve cubuklar
  function vitals(g, px, t, a, rgb, fast) {
    if (a <= 0) return;
    g.save();
    g.globalAlpha = a;
    [-1, 1].forEach(s => {
      const x = s * px - 32;
      box(g, x, 226, 64, 96, '#07100FD0');
      g.strokeStyle = `rgba(${rgb},0.55)`;
      g.lineWidth = 1;
      g.strokeRect(x + 0.5, 226.5, 63, 95);
      box(g, x, 226, 18, 3, `rgb(${rgb})`);
      if (s < 0) {
        g.beginPath();
        for (let i = 0; i <= 54; i++) {
          const u = (((i / 54) * 1.6 + t * (fast ? 2.4 : 1.1)) % 0.8) / 0.8,
            v =
              u < 0.1
                ? u * 60
                : u < 0.2
                  ? 6 - (u - 0.1) * 280
                  : u < 0.3
                    ? -22 + (u - 0.2) * 300
                    : u < 0.36
                      ? 8 - (u - 0.3) * 133
                      : 0;
          g[i ? 'lineTo' : 'moveTo'](x + 5 + i, 260 - v * 0.8);
        }
        g.strokeStyle = `rgb(${rgb})`;
        g.lineWidth = 1.6;
        g.stroke();
        for (let i = 0; i < 3; i++)
          box(
            g,
            x + 6,
            290 + i * 9,
            52 * (0.35 + 0.6 * hz(i, fast ? 51 : 52)) * cl1(a * 1.4 - i * 0.15),
            4,
            `rgba(${rgb},0.8)`,
          );
      } else {
        // ates olcer
        const lv = fast ? 0.9 : 0.45;
        g.strokeStyle = `rgba(${rgb},0.9)`;
        g.lineWidth = 2;
        g.beginPath();
        g.roundRect(x + 12, 236, 10, 62, 5);
        g.stroke();
        box(g, x + 15, 296 - 56 * lv, 4, 56 * lv, `rgb(${rgb})`);
        g.fillStyle = `rgb(${rgb})`;
        g.beginPath();
        g.arc(x + 17, 304, 9, 0, TAU);
        g.fill();
        for (let i = 0; i < 7; i++) box(g, x + 30, 240 + i * 9, i % 3 ? 8 : 16, 2, `rgba(${rgb},0.6)`);
      }
    });
    g.restore();
  }
  // onay / tehlike rozeti (cercevenin ustunde)
  function badge(g, k, ok) {
    if (k <= 0) return;
    const rgb = ok ? GREEN : RED;
    g.save();
    g.translate(0, 114);
    g.scale(1 + (1 - out(k)) * 0.8, 1 + (1 - out(k)) * 0.8);
    g.globalAlpha = cl1(k * 2.5);
    g.fillStyle = '#0A100CE0';
    g.strokeStyle = `rgb(${rgb})`;
    g.lineWidth = 3;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    if (ok) {
      g.beginPath();
      g.arc(0, 0, 18, 0, TAU);
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(-8, 1);
      g.lineTo(-2, 7);
      g.lineTo(9, -6);
      g.stroke();
    } else {
      path(g, [
        [0, -21],
        [22, 16],
        [-22, 16],
      ]);
      g.fill();
      g.stroke();
      line(g, 0, -8, 0, 3);
      line(g, 0, 10, 0, 10.2);
    }
    g.restore();
  }

  // ---- yagmur: iki katman, zamana bagli
  function rain(g, t, half, n, len, speed, alpha, width) {
    g.strokeStyle = `rgba(198,220,222,${alpha})`;
    g.lineWidth = width;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const y = ((hz(i, 61) * 760 + t * speed * (0.8 + 0.4 * hz(i, 62))) % 760) - 80,
        x = -half - 40 + ((hz(i, 63) * (half * 2 + 80) + y * 0.16) % (half * 2 + 80));
      g.moveTo(x, y);
      g.lineTo(x + len * 0.16, y + len);
    }
    g.stroke();
  }
  function splashes(g, t, half) {
    g.strokeStyle = '#D6E6E066';
    g.lineWidth = 1;
    for (let i = 0; i < 26; i++) {
      const u = (t * 2.2 + hz(i, 71)) % 1,
        c = Math.floor(t * 2.2 + hz(i, 71)),
        x = -half + half * 2 * hz(i + c * 31, 72),
        y = 446 + 150 * hz(i + c * 17, 73);
      g.globalAlpha = 1 - u;
      g.beginPath();
      g.ellipse(x, y, 2 + 9 * u, 0.6 + 2 * u, 0, Math.PI, TAU);
      g.stroke();
    }
    g.globalAlpha = 1;
  }

  // ---- alarm: kirmizi bogma ve doner lamba
  function alarmWash(g, t, k, half) {
    if (k <= 0) return;
    const pulse = 0.65 + 0.35 * Math.sin((t - T.alarm) * 14);
    g.save();
    g.globalCompositeOperation = 'multiply';
    box(g, -2400, -100, 4800, 800, `rgba(255,96,74,${0.78 * k})`);
    g.globalCompositeOperation = 'lighter';
    box(g, -2400, -100, 4800, 800, `rgba(150,8,0,${0.22 * k * pulse})`);
    [-93, 93].forEach(x => {
      g.save();
      g.translate(x, 134);
      g.rotate(t * 7 + x);
      g.fillStyle = linear(g, -half, 0, half, 0, [
        [0, 'rgba(255,60,30,0)'],
        [0.5, `rgba(255,60,30,${0.4 * k})`],
        [1, 'rgba(255,60,30,0)'],
      ]);
      path(g, [
        [-half, -46],
        [0, -3],
        [half, -46],
        [half, 46],
        [0, 3],
        [-half, 46],
      ]);
      g.fill();
      g.restore();
      box(g, x - 7, 126, 14, 12, `rgba(255,120,90,${k})`);
    });
    g.restore();
  }

  // ---- celik kapi ve muhur
  const gateSprite = sprite(-800, -120, 1600, 740, K, g => {
    box(
      g,
      -800,
      -120,
      1600,
      740,
      linear(g, 0, -120, 0, 620, [
        [0, '#2B2F25'],
        [0.55, '#41473A'],
        [1, '#1C1F18'],
      ]),
    );
    for (let y = -100; y < 540; y += 40) {
      box(g, -800, y, 1600, 2, '#AEB39055');
      box(
        g,
        -800,
        y + 2,
        1600,
        12,
        linear(g, 0, y, 0, y + 14, [
          [0, '#FFFFFF14'],
          [1, '#00000000'],
        ]),
      );
      box(g, -800, y + 36, 1600, 4, '#0C0E0A88');
    }
    for (let x = -760; x < 800; x += 190) {
      box(g, x, -120, 16, 660, '#2A2E24');
      box(g, x, -120, 2, 660, '#B9BD9A44');
      for (let y = -90; y < 540; y += 40) {
        g.fillStyle = '#9CA07E';
        g.beginPath();
        g.arc(x + 8, y + 22, 2.6, 0, TAU);
        g.fill();
      }
    }
    for (let i = 0; i < 260; i++)
      box(g, -800 + 1600 * hz(i, 81), -100 + 640 * hz(i, 82), 1 + 2 * hz(i, 83), 6 + 40 * hz(i, 84), '#6B4A2024');
    hazard(g, -800, 66, 1600, 26, 24);
    hazard(g, -800, 564, 1600, 36, 26);
    box(g, -800, 600, 1600, 20, '#0B0C08');
    // orta bolum koyu: baslik burada okunur
    box(
      g,
      -800,
      330,
      1600,
      210,
      linear(g, 0, 330, 0, 540, [
        [0, '#0B0D0800'],
        [0.3, '#0B0D08B8'],
        [0.8, '#0B0D08B8'],
        [1, '#0B0D0800'],
      ]),
    );
  });
  const stampSprite = sprite(-80, -80, 160, 160, SM ? 1.6 : 2.4, g => {
    g.strokeStyle = g.fillStyle = `rgb(${AMBER})`;
    [
      [72, 5],
      [62, 1.6],
    ].forEach(([r, w]) => {
      g.lineWidth = w;
      g.beginPath();
      g.arc(0, 0, r, 0, TAU);
      g.stroke();
    });
    for (let i = 0; i < 24; i++) {
      const a = (i * TAU) / 24;
      g.lineWidth = 3;
      line(g, Math.cos(a) * 64.5, Math.sin(a) * 64.5, Math.cos(a) * 69, Math.sin(a) * 69);
    }
    // kalkan ve onay
    g.lineWidth = 6;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(0, -42);
    g.lineTo(34, -28);
    g.bezierCurveTo(34, 8, 22, 30, 0, 43);
    g.bezierCurveTo(-22, 30, -34, 8, -34, -28);
    g.closePath();
    g.stroke();
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(-16, -2);
    g.lineTo(-4, 11);
    g.lineTo(18, -14);
    g.stroke();
    // murekkep asinmasi
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 520; i++) {
      g.beginPath();
      g.arc((hz(i, 91) - 0.5) * 156, (hz(i, 92) - 0.5) * 156, 0.4 + 1.5 * hz(i, 93) * hz(i, 94), 0, TAU);
      g.fill();
    }
  });
  function gate(g, t, half) {
    if (t < T.gate) return;
    const fall = seg(t, T.gate, T.slam),
      bounce = t > T.slam ? Math.abs(Math.sin((t - T.slam) * 20)) * 14 * Math.max(0, 1 - (t - T.slam) * 3.5) : 0,
      y = -760 * (1 - fall * fall) - bounce;
    g.save();
    g.translate(0, y);
    gateSprite(g);
    g.globalCompositeOperation = 'lighter';
    box(
      g,
      -330,
      -100,
      660,
      660,
      radial(g, 0, 225, 330, [
        [0, 'rgba(255,238,180,0.17)'],
        [1, 'rgba(255,238,180,0)'],
      ]),
    );
    g.restore();
    // carpma tozu ve kivilcim
    const u = seg(t, T.slam, T.slam + 0.7);
    if (u > 0 && u < 1) {
      for (let i = 0; i < 46; i++) {
        const x = (hz(i, 95) - 0.5) * 2 * half,
          r = (6 + 26 * hz(i, 96)) * (0.4 + out(u));
        g.fillStyle = `rgba(190,188,156,${0.22 * (1 - u)})`;
        g.beginPath();
        g.ellipse(x, 590 - out(u) * 60 * hz(i, 97), r, r * 0.55, 0, 0, TAU);
        g.fill();
      }
      g.strokeStyle = `rgba(255,208,74,${1 - u})`;
      g.lineWidth = 1.6;
      for (let i = 0; i < 30; i++) {
        const x = (hz(i, 98) - 0.5) * 2 * half,
          dx = (hz(i, 99) - 0.5) * 120,
          dy = -150 * hz(i, 100) * u + 190 * u * u;
        line(g, x + dx * u, 588 + dy, x + dx * (u + 0.05), 588 + dy + 4);
      }
    }
    const s = seg(t, T.stamp, T.stamp + 0.2);
    if (s > 0) {
      g.save();
      g.translate(0, 232);
      g.rotate(-0.14);
      const k = 1 + (1 - s * s) * 0.9;
      g.scale(k * 1.08, k * 1.08);
      g.globalAlpha = s * 0.92;
      stampSprite(g);
      g.restore();
    }
    rain(g, t, half, SM ? 30 : 60, 30, 850, 0.14 * fall, 1);
  }

  // ---- zaman cizelgesi: o anki kisiler, cizgi, durum
  const S = {};
  function visit(t, inAt, inDur, outAt) {
    const a = ease(seg(t, inAt, inAt + inDur)),
      b = outAt === null ? 0 : ease(seg(t, outAt, outAt + 0.55));
    return {
      x: lerp(-168, 0, a) + lerp(0, 190, b),
      walk: Math.max(a > 0 && a < 1 ? 1 : 0, b > 0 && b < 1 ? 1 : 0),
      k: a,
      gone: b >= 1,
    };
  }
  function fullState(t) {
    const second = t >= T.in2 + 0.25;
    S.t = t;
    S.bad = second;
    S.first = visit(t, T.in1, 0.7, T.out1);
    S.second = t >= T.in2 ? visit(t, T.in2, 0.6, null) : null;
    const from = second ? T.scan2 : T.scan1;
    S.scan = seg(t, from, from + 0.68);
    S.lock = seg(t, from + 0.3, from + 0.75);
    S.ok = second ? 0 : seg(t, T.ok, T.ok + 0.25) * (1 - seg(t, T.out1, T.out1 + 0.3));
    S.grow = out(seg(t, T.vein, T.vein + 1.15));
    S.alarm = out(seg(t, T.alarm, T.alarm + 0.18));
    S.head = second ? 1 - ease(seg(t, T.lift, T.lift + 0.4)) : 0.15;
    S.adim = seg(t, T.in1, T.in1 + 0.8) + seg(t, T.in2, T.in2 + 0.7);
    S.step = t > T.in1 && t < T.in1 + 0.8 ? 0.8 : t > T.in2 && t < T.in2 + 0.7 ? 0.8 : 0;
    S.zoom = 1 + 0.07 * ease(seg(t, T.scan2, T.alarm)) + 0.16 * ease(seg(t, T.lift, T.gate + 0.1));
    S.zoom = lerp(S.zoom, 1, ease(seg(t, T.gate, T.slam)));
    S.shake = t > T.slam ? 9 * Math.max(0, 1 - (t - T.slam) * 3) : S.alarm * 0.8 * (t < T.gate ? 1 : 0);
    return S;
  }
  // kart ve ust serit: 6.4 saniyelik dongu, bir temiz bir enfekte
  function loopState(time) {
    const DUR = 6.4,
      n = Math.floor(time / DUR),
      u = time - n * DUR,
      bad = n % 2 === 1;
    S.t = time;
    S.bad = bad;
    const v = visit(u, 0.1, 0.9, 5.4);
    S.first = bad ? null : v;
    S.second = bad ? v : null;
    S.scan = seg(u, 1.2, 2.6);
    S.lock = seg(u, 1.8, 2.5) * (1 - seg(u, 5.2, 5.5));
    S.ok = bad ? 0 : seg(u, 2.7, 3) * (1 - seg(u, 5.3, 5.6));
    S.grow = bad ? out(seg(u, 1.8, 4)) : 0;
    S.alarm = bad ? seg(u, 3.2, 3.6) * (1 - seg(u, 5.2, 5.6)) * 0.8 : 0;
    S.head = bad ? 1 - ease(seg(u, 3.6, 4.3)) : 0.15;
    S.adim = seg(u, 0.1, 1);
    S.step = u < 1 ? 0.8 : 0;
    S.zoom = 1;
    S.shake = 0;
    return S;
  }

  // ---- tarayicidaki kisi ve olcumler
  function subject(g, S) {
    const v = S.second && (S.bad || !S.first || S.first.gone) ? S.second : S.first,
      t = S.t;
    // cikmakta olan ilk kisi ikincinin arkasinda gorunur
    if (S.first && S.second && v === S.second && !S.first.gone)
      person(g, S.first.x, FEET, 1, pose(t * 8, S.first.walk, 0.15, true, false), '#171B15', '#8FF2FF44');
    if (!v || v.gone) return null;
    const walking = v.walk > 0 || v.k < 1,
      p = pose(t * 8, v.walk, S.head, !S.bad, S.bad);
    shadow(g, v.x, FEET + 4, 56);
    person(g, v.x, FEET, 1, p, '#14180F', S.alarm > 0.4 ? '#FF7A6066' : '#B9F4FF55');
    return walking ? null : p;
  }
  // basini kaldirinca: koyu yuz ve bize bakan iki goz (alarm boyasindan sonra cizilir)
  function face(g, S) {
    if (!S.bad || !S.second || S.second.k < 1 || S.second.gone) return;
    const a = seg(1 - S.head, 0.3, 1) * cl1(S.alarm * 2);
    if (a <= 0) return;
    const x = S.second.x,
      y = FEET - 238 + S.head * 16;
    g.save();
    g.fillStyle = `rgba(22,3,2,${0.92 * a})`;
    g.beginPath();
    g.ellipse(x, y, 15, 19, 0, 0, TAU);
    g.fill();
    g.globalCompositeOperation = 'lighter';
    [-6, 6].forEach(dx => {
      const ex = x + dx,
        ey = y - 2;
      g.fillStyle = radial(g, ex, ey, 8, [
        [0, `rgba(255,70,30,${a})`],
        [1, 'rgba(255,60,30,0)'],
      ]);
      g.fillRect(ex - 8, ey - 8, 16, 16);
      g.fillStyle = `rgba(255,232,190,${a})`;
      path(g, [
        [ex - 3.6, ey - dx * 0.08],
        [ex, ey - 1.6],
        [ex + 3.6, ey + dx * 0.08],
        [ex, ey + 1.6],
      ]);
      g.fill();
    });
    g.restore();
  }
  function scanner(g, S, half) {
    frame(g);
    const hot = S.bad && S.alarm > 0.5,
      rgb = hot ? RED : S.ok > 0.3 ? GREEN : CYAN;
    frameLights(g, rgb, 0.75 + 0.25 * Math.sin(S.t * 5));
    const p = subject(g, S);
    const scanning = S.scan > 0 && S.scan < 1,
      lineY = lerp(TOP, FEET + 2, ease(S.scan));
    if (p && S.scan > 0) {
      xray(g, 0, p, lineY, S.bad ? S.grow : 0, hot, S.t, S.bad ? 1 - seg(S.head, 0.1, 0.8) : 0);
    }
    if (p && scanning) scanLine(g, lineY, rgb);
    if (p) {
      const jit = Math.sin(S.t * 13) * 1.2 * (1 - S.lock),
        hy = FEET - 238 + S.head * 16;
      bracket(g, jit, hy, 46, 52, S.lock, rgb);
      bracket(g, -jit, FEET - 172, 74, 58, seg(S.lock, 0.2, 1), rgb);
      bracket(g, 49 + jit, FEET - 126, 28, 56, seg(S.lock, 0.4, 1), S.bad && S.grow > 0.05 ? RED : rgb);
    }
    const px = Math.min(146, half - 36);
    vitals(g, px, S.t, p ? seg(S.scan, 0.05, 0.4) : 0, rgb, S.bad && S.grow > 0.1);
    badge(g, S.ok, true);
    if (S.bad) badge(g, seg(S.alarm, 0, 1), false);
  }

  // ---- tek kare
  function world(g, S, half) {
    // genis ust seritte arka plan yanlara tekrarlanir
    if (half > 800) {
      [-1600, 1600].forEach(x => {
        g.save();
        g.translate(x, 0);
        backdrop(g);
        g.restore();
      });
    }
    backdrop(g);
    lamps(g, S.t);
    rain(g, S.t, half, SM ? 90 : 160, 16, 520, 0.16, 0.8);
    queue(g, S.t, S.adim, S.step);
    barriers(g);
    scanner(g, S, half);
    splashes(g, S.t, half);
    rain(g, S.t, half, SM ? 55 : 110, 34, 900, 0.3, 1.2);
    alarmWash(g, S.t, S.alarm, half);
    face(g, S);
  }
  function vignette(g, W, H, a) {
    const q = g.createRadialGradient(W / 2, H * 0.46, Math.min(W, H) * 0.34, W / 2, H / 2, Math.hypot(W, H) * 0.62);
    q.addColorStop(0, 'rgba(8,10,6,0)');
    q.addColorStop(1, `rgba(8,10,6,${a})`);
    box(g, 0, 0, W, H, q);
  }
  function render(g, W, H, mode, S) {
    let z, ox, oy;
    if (mode === 'full') {
      z = Math.min(H / 600, W / 280);
      ox = W / 2;
      oy = (H - 600 * z) / 2;
    } else if (mode === 'hero') {
      z = H / 385;
      ox = W - Math.max(150 * z, W * 0.24);
      oy = -100 * z;
    } else {
      z = H / 420;
      ox = W / 2;
      oy = -76 * z;
    }
    const half = Math.max(ox, W - ox) / z;
    box(g, 0, 0, W, H, '#0C0F0C');
    g.save();
    g.translate(ox, oy + 300 * z);
    g.scale(z * S.zoom, z * S.zoom);
    g.translate(Math.sin(S.t * 67) * S.shake * 0.6, -300 + Math.sin(S.t * 53) * S.shake);
    world(g, S, half);
    g.restore();
    if (mode === 'full') {
      g.save();
      g.translate(ox, oy + Math.sin(S.t * 53) * S.shake * z);
      g.scale(z, z);
      gate(g, S.t, half);
      g.restore();
    }
  }
  function heroShade(g, W, H) {
    box(
      g,
      0,
      0,
      W,
      H,
      linear(g, 0, 0, Math.min(W * 0.8, 900), 0, [
        [0, '#14160FF0'],
        [0.45, '#14160FA8'],
        [1, '#14160F00'],
      ]),
    );
    box(
      g,
      0,
      0,
      W,
      H,
      linear(g, 0, H * 0.5, 0, H, [
        [0, '#14160F00'],
        [1, '#14160F99'],
      ]),
    );
  }

  return () => {
    let time = 1.9 + Math.random() * 0.5,
      warm = false;
    return (g, W, H, dt, s, p) => {
      time += dt;
      const mode = p.mode || 'card';
      if (mode === 'full') {
        // kapi ve muhur resimleri bastan hazirlanir: inerken takilma olmasin (ustu hemen ortulur)
        if (!warm) {
          gateSprite(g);
          stampSprite(g);
          warm = true;
        }
        render(g, W, H, mode, fullState(p.t));
        vignette(g, W, H, 0.7);
        const open = 1 - seg(p.t, 0, 0.6);
        if (open > 0) box(g, 0, 0, W, H, `rgba(10,13,9,${open})`);
        return;
      }
      render(g, W, H, mode, loopState(time));
      vignette(g, W, H, mode === 'hero' ? 0.25 : 0.55);
      if (mode === 'hero') heroShade(g, W, H);
    };
  };
})();
