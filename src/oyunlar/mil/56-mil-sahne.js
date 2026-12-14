// ==== Militsioner sahnesi: aksam ustu kucuk bir kasaba, evlerin ardinda dev bir polis; fener isigi sokaklari tarar, kaciyorsun, isik seni bulur, dev el iner. Birim: 600 yukseklik
const milScene = (() => {
  const SM = innerWidth < 700,
    K = SM ? 1 : 1.5,
    LG = (g, a, b, c, d, ...s) => {
      const q = g.createLinearGradient(a, b, c, d);
      s.forEach(([o, x]) => q.addColorStop(o, x));
      return q;
    },
    P = (g, a) => {
      g.beginPath();
      a.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.closePath();
    },
    RR = (g, x, y, w, h, r) => {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      g.fill();
    };
  const bulut = once(() =>
    pix(512, 192, (x, y) => {
      const q = smo((x - 0.75) / 0.25),
        N = X => NZ(X * 5 + 9, y * 13, 256, 6),
        n = N(x) * (1 - q) + (q ? N(x - 1) * q : 0),
        v = Math.max(0, (n - 0.46) * 3) * Math.sin(Math.PI * y);
      return [190 * v, 112 * v, 86 * v];
    }),
  );
  // dev govdesi 760x720 (bas ayri)
  const govde = once(() => {
    const c = CV(760 * K, 720 * K),
      g = c.getContext('2d');
    g.scale(K, K);
    const M = LG(
      g,
      60,
      0,
      700,
      0,
      [0, '#121B2C'],
      [0.3, '#22324C'],
      [0.65, '#32486A'],
      [0.88, '#5A6584'],
      [1, '#E59A6E'],
    );
    g.fillStyle = M;
    g.beginPath();
    g.moveTo(250, 60);
    g.quadraticCurveTo(120, 74, 64, 170);
    g.quadraticCurveTo(20, 300, 0, 720);
    g.lineTo(760, 720);
    g.quadraticCurveTo(740, 300, 696, 170);
    g.quadraticCurveTo(640, 74, 510, 60);
    g.closePath();
    g.fill();
    g.fillStyle = '#0D1524';
    g.globalAlpha = 0.5;
    P(g, [
      [176, 250],
      [196, 250],
      [214, 720],
      [150, 720],
    ]);
    g.fill();
    P(g, [
      [566, 250],
      [584, 250],
      [612, 720],
      [548, 720],
    ]);
    g.fill();
    g.globalAlpha = 1;
    g.fillStyle = '#1B2940';
    P(g, [
      [262, 50],
      [380, 250],
      [498, 50],
    ]);
    g.fill();
    g.fillStyle = '#A9BAC9';
    P(g, [
      [306, 40],
      [380, 196],
      [454, 40],
    ]);
    g.fill();
    g.fillStyle = '#1A2233';
    P(g, [
      [364, 92],
      [396, 92],
      [406, 220],
      [380, 252],
      [354, 220],
    ]);
    g.fill();
    g.fillStyle = '#263A58';
    P(g, [
      [252, 52],
      [300, 36],
      [380, 216],
      [340, 262],
    ]);
    g.fill();
    P(g, [
      [508, 52],
      [460, 36],
      [380, 216],
      [420, 262],
    ]);
    g.fill();
    g.fillStyle = '#B3262C';
    P(g, [
      [258, 62],
      [288, 50],
      [304, 88],
      [276, 102],
    ]);
    g.fill();
    P(g, [
      [502, 62],
      [472, 50],
      [456, 88],
      [484, 102],
    ]);
    g.fill();
    [
      [110, 124, -0.32],
      [560, 96, 0.32],
    ].forEach(([x, y, a]) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = '#B3262C';
      RR(g, 0, 0, 112, 34, 8);
      g.fillStyle = '#E5B754';
      g.fillRect(8, 14, 96, 5);
      for (let i = 0; i < 3; i++) {
        g.beginPath();
        g.arc(28 + i * 28, 17, 6, 0, 7);
        g.fill();
      }
      g.restore();
    });
    g.strokeStyle = '#0D1524';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(380, 252);
    g.lineTo(380, 720);
    g.stroke();
    for (let i = 0; i < 5; i++) {
      g.fillStyle = '#7A5A22';
      g.beginPath();
      g.arc(408, 300 + i * 78, 12, 0, 7);
      g.fill();
      g.fillStyle = LG(g, 396, 0, 420, 0, [0, '#FFE39A'], [1, '#C28A32']);
      g.beginPath();
      g.arc(407, 298 + i * 78, 10, 0, 7);
      g.fill();
    }
    g.fillStyle = '#1A2840';
    g.fillRect(480, 312, 112, 8);
    g.fillRect(172, 312, 112, 8);
    g.fillStyle = '#E5B754';
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? 10 : 24;
      g.lineTo(536 + Math.cos(a) * r, 270 + Math.sin(a) * r);
    }
    g.fill();
    g.fillStyle = '#B3262C';
    g.beginPath();
    g.arc(536, 270, 7, 0, 7);
    g.fill();
    return c;
  });
  // bas 360x420, boyun (180,400)
  const bas = once(() => {
    const c = CV(360 * K, 430 * K),
      g = c.getContext('2d');
    g.scale(K, K);
    const D = LG(g, 60, 0, 300, 0, [0, '#7A4A40'], [0.45, '#C08064'], [0.8, '#E8AB84'], [1, '#FFCFA0']);
    g.fillStyle = LG(g, 120, 0, 240, 0, [0, '#5C3630'], [1, '#B77A5E']);
    g.fillRect(130, 320, 100, 100);
    g.fillStyle = D;
    g.beginPath();
    g.ellipse(70, 232, 20, 36, 0, 0, 7);
    g.ellipse(290, 232, 20, 36, 0, 0, 7);
    g.fill();
    g.beginPath();
    g.moveTo(76, 150);
    g.quadraticCurveTo(66, 300, 112, 348);
    g.quadraticCurveTo(180, 396, 248, 348);
    g.quadraticCurveTo(294, 300, 284, 150);
    g.closePath();
    g.fill();
    g.fillStyle = '#8E5546';
    g.globalAlpha = 0.5;
    g.beginPath();
    g.ellipse(112, 290, 26, 40, 0.3, 0, 7);
    g.fill();
    g.globalAlpha = 1;
    g.fillStyle = '#A7654F';
    g.beginPath();
    g.moveTo(180, 206);
    g.quadraticCurveTo(162, 262, 150, 276);
    g.quadraticCurveTo(180, 300, 212, 276);
    g.quadraticCurveTo(196, 262, 192, 206);
    g.fill();
    g.fillStyle = '#E9AE88';
    g.beginPath();
    g.ellipse(184, 268, 22, 15, 0, 0, 7);
    g.fill();
    g.fillStyle = '#2A1B17';
    g.beginPath();
    g.moveTo(180, 290);
    g.quadraticCurveTo(140, 284, 112, 318);
    g.quadraticCurveTo(150, 322, 180, 308);
    g.quadraticCurveTo(212, 322, 250, 318);
    g.quadraticCurveTo(222, 284, 180, 290);
    g.fill();
    g.strokeStyle = '#7A4036';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(150, 334);
    g.quadraticCurveTo(180, 328, 212, 334);
    g.stroke();
    // kasket
    const M = LG(g, 30, 0, 330, 0, [0, '#121B2C'], [0.5, '#2C4162'], [0.85, '#54648A'], [1, '#F0A272']);
    g.fillStyle = M;
    g.beginPath();
    g.moveTo(70, 130);
    g.quadraticCurveTo(6, 92, 22, 66);
    g.quadraticCurveTo(110, 6, 180, 10);
    g.quadraticCurveTo(252, 6, 338, 66);
    g.quadraticCurveTo(354, 92, 290, 130);
    g.closePath();
    g.fill();
    g.fillStyle = '#B3262C';
    g.beginPath();
    g.moveTo(68, 122);
    g.quadraticCurveTo(180, 86, 292, 122);
    g.lineTo(288, 158);
    g.quadraticCurveTo(180, 124, 72, 158);
    g.closePath();
    g.fill();
    g.fillStyle = '#E5B754';
    g.beginPath();
    g.ellipse(180, 96, 25, 29, 0, 0, 7);
    g.fill();
    g.fillStyle = '#B3262C';
    g.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        r = i % 2 ? 7 : 17;
      g.lineTo(180 + Math.cos(a) * r, 97 + Math.sin(a) * r);
    }
    g.fill();
    g.fillStyle = '#0B0F18';
    g.beginPath();
    g.moveTo(70, 156);
    g.quadraticCurveTo(180, 118, 290, 156);
    g.quadraticCurveTo(276, 196, 180, 178);
    g.quadraticCurveTo(84, 196, 70, 156);
    g.fill();
    g.strokeStyle = '#8FA0C4';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(84, 164);
    g.quadraticCurveTo(180, 134, 276, 164);
    g.stroke();
    return c;
  });
  // el 260x300, yukaridan inen; parmaklar asagi
  const el = once(() => {
    const c = CV(300 * K, 420 * K),
      g = c.getContext('2d');
    g.scale(K, K);
    const M = LG(g, 40, 0, 260, 0, [0, '#121B2C'], [0.6, '#32486A'], [1, '#7A80A0']),
      D = LG(g, 40, 0, 260, 0, [0, '#6E4238'], [0.5, '#C08064'], [1, '#FFCFA0']);
    g.fillStyle = M;
    P(g, [
      [86, 0],
      [226, 0],
      [232, 150],
      [78, 150],
    ]);
    g.fill();
    g.fillStyle = '#B3262C';
    g.fillRect(77, 134, 156, 16);
    g.fillStyle = D;
    g.beginPath();
    g.moveTo(90, 150);
    g.lineTo(220, 150);
    g.quadraticCurveTo(252, 210, 240, 270);
    g.lineTo(70, 270);
    g.quadraticCurveTo(56, 210, 90, 150);
    g.fill();
    g.lineCap = 'round';
    g.strokeStyle = D;
    [
      [84, 262, 62, 330, 96, 384, 36],
      [128, 268, 118, 352, 136, 404, 36],
      [174, 268, 184, 352, 166, 404, 36],
      [220, 262, 244, 330, 206, 388, 34],
    ].forEach(([a, b, x, y, e, f, w]) => {
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(a, b);
      g.quadraticCurveTo(x, y, e, f);
      g.stroke();
    });
    g.lineWidth = 38;
    g.beginPath();
    g.moveTo(76, 210);
    g.quadraticCurveTo(20, 250, 40, 320);
    g.stroke();
    g.strokeStyle = '#8E554680';
    g.lineWidth = 3;
    [
      [106, 262],
      [151, 266],
      [197, 262],
    ].forEach(([x, y]) => {
      g.beginPath();
      g.moveTo(x, y - 16);
      g.lineTo(x, y + 40);
      g.stroke();
    });
    return c;
  });
  // evler: on sira ve arka sira 1600x260
  const evler = mk =>
    once(() => {
      const c = CV(1600 * K, 320 * K),
        g = c.getContext('2d');
      g.scale(K, K);
      const RN = mk ? ['#2B2A33', '#33303A', '#28303A'] : ['#3F4152', '#4A4658', '#3C4A58'];
      let x = -20,
        i = 0;
      while (x < 1600) {
        const w = (mk ? 120 : 84) + 60 * hz(i, mk + 1),
          h = (mk ? 86 : 100) + (mk ? 60 : 110) * hz(i, mk + 3),
          y = 320 - h,
          r = (mk ? 34 : 26) + 22 * hz(i, 5);
        g.fillStyle = RN[i % 3];
        g.fillRect(x, y, w, h);
        g.fillStyle = mk ? ['#4A2723', '#2F2730', '#54301F'][i % 3] : ['#5A3A3C', '#4A4150', '#664238'][i % 3];
        P(g, [
          [x - 9, y + 2],
          [x + w * 0.22, y - r],
          [x + w * 0.78, y - r],
          [x + w + 9, y + 2],
        ]);
        g.fill();
        g.fillStyle = '#FFB98A40';
        P(g, [
          [x + w * 0.74, y - r],
          [x + w * 0.78, y - r],
          [x + w + 9, y + 2],
          [x + w + 2, y + 2],
        ]);
        g.fill();
        g.fillStyle = RN[(i + 1) % 3];
        g.fillRect(x + w * 0.3, y - r - 16, 12, 24);
        const s = mk ? 24 : 18;
        for (let a = x + 12; a < x + w - s; a += s * 1.5)
          for (let b = y + 14; b < 306; b += s * 1.6) {
            const on = hz(a | 0, b | 0) > 0.5;
            g.fillStyle = '#16151C';
            g.fillRect(a - 2, b - 2, s * 0.8 + 4, s + 4);
            g.fillStyle = on ? '#FFC766' : '#252A38';
            g.fillRect(a, b, s * 0.8, s);
            g.fillStyle = '#16151C';
            g.fillRect(a + s * 0.37, b, 2, s);
            g.fillRect(a, b + s * 0.45, s * 0.8, 2);
          }
        x += w + (mk ? 26 + 40 * hz(i, 8) : 4);
        i++;
      }
      return c;
    });
  const on = evler(1),
    arka = evler(0);
  prep(bulut, govde, bas, el, on, arka);
  const G = 3.7,
    B = 4.2;
  return () => {
    let T = 1,
      mx = 0;
    const kos = (c, x, y, s, T) => {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      c.rotate(0.12);
      const a = Math.sin(T * 13);
      c.strokeStyle = '#14131A';
      c.lineCap = 'round';
      c.lineWidth = 6;
      [
        [a, 1],
        [-a, 0],
      ].forEach(([q]) => {
        c.beginPath();
        c.moveTo(0, -26);
        c.lineTo(9 * q + 3, -13);
        c.lineTo(15 * q - (q < 0 ? 7 : 0), 0 - (q < 0 ? 5 : 0));
        c.stroke();
      });
      c.lineWidth = 5;
      [[-a], [a]].forEach(([q]) => {
        c.beginPath();
        c.moveTo(0, -47);
        c.lineTo(9 * q - 2, -37);
        c.lineTo(13 * q + 5, -31);
        c.stroke();
      });
      c.fillStyle = '#C9472F';
      RR(c, -8, -52, 16, 28, 6);
      c.fillStyle = '#E3B08A';
      c.beginPath();
      c.arc(3, -60, 8, 0, 7);
      c.fill();
      c.fillStyle = '#2B211E';
      c.beginPath();
      c.arc(2, -63, 8, 3, 6.5);
      c.fill();
      c.restore();
    };
    const view = (c, W, H, p, t) => {
      const card = p.mode === 'card',
        full = p.mode === 'full',
        hero = p.mode === 'hero',
        k = H / 600,
        u = full ? smo(t / 3.3) : 0,
        bul = full ? smo((t - 2) / 0.5) : 0,
        cx = W * (hero ? 0.75 : card ? 0.52 : 0.5) - mx * 9 * k,
        z = k * (card ? 0.72 : hero ? 0.66 : 0.74) * (1 + 0.1 * u),
        yer = H * (card ? 0.9 : 0.9),
        by = H * (card ? 0.24 : hero ? 0.2 : 0.2) - (full ? 14 * k * Math.sin(u * 3) : 4 * k * Math.sin(T * 0.8)),
        rx = full ? W * (0.16 + 0.36 * smo(t / 2.6)) : cx + (card ? -60 : 40) * k + Math.sin(T * 0.5) * 70 * k,
        ry = yer + H * 0.045,
        lx = full
          ? rx * bul + (1 - bul) * (cx + Math.sin(t * 2.6 + 2.2) * W * 0.3)
          : cx + Math.sin(T * 0.6) * W * (hero ? 0.16 : 0.26);
      c.fillStyle = LG(c, 0, 0, 0, H, [0, '#23344E'], [0.4, '#7A5F73'], [0.68, '#E08B67'], [0.9, '#F8C68C']);
      c.fillRect(0, 0, W, H);
      glow(c, cx + W * 0.3, H * 0.72, H * 0.7, '#FFD28A', 0.55);
      {
        const w = Math.max(W * 1.2, H * 1.9),
          x = -((T * 7 * k) % w);
        c.globalCompositeOperation = 'screen';
        c.globalAlpha = 0.55;
        for (let i = 0; i < 3; i++) if (x + i * w < W) c.drawImage(bulut(), x + i * w, -H * 0.04, w + 1, H * 0.62);
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
      }
      // dev
      {
        const n = 0.5 * Math.sin(T * 1.1) * k,
          dx = (lx - cx) * 0.1,
          gy = by + 330 * z;
        c.drawImage(govde(), cx - 380 * z, gy - 46 * z + n, 760 * z, 720 * z);
        c.save();
        c.translate(cx + dx * 0.6, gy + n);
        c.rotate(((lx - cx) / W) * 0.22);
        const s = z;
        c.drawImage(bas(), -180 * s, -400 * s, 360 * s, 430 * s);
        const ex = ((lx - cx) / W) * 16 * s,
          bl = Math.sin(T * 0.9) > 0.985 ? 0.1 : 1,
          fo = full ? bul : 0;
        [[-52], [56]].forEach(([q]) => {
          const x = q * s,
            y = -190 * s;
          c.fillStyle = '#4A2A26';
          c.beginPath();
          c.ellipse(x, y, 27 * s, 17 * s, 0, 0, 7);
          c.fill();
          c.fillStyle = '#FFF4E0';
          c.beginPath();
          c.ellipse(x, y + 1 * s, 22 * s, (12 + 3 * fo) * s * bl, 0, 0, 7);
          c.fill();
          c.save();
          c.clip();
          c.fillStyle = '#5A7F8C';
          c.beginPath();
          c.arc(x + ex, y + 4 * s, 9 * s, 0, 7);
          c.fill();
          c.fillStyle = '#0B0F14';
          c.beginPath();
          c.arc(x + ex, y + 4 * s, (5 - 2 * fo) * s, 0, 7);
          c.fill();
          c.fillStyle = '#FFF';
          c.fillRect(x + ex + 2 * s, y, 3 * s, 3 * s);
          c.restore();
          c.fillStyle = '#2A1B17';
          c.save();
          c.translate(x, y - 21 * s);
          c.rotate((q < 0 ? 1 : -1) * (0.08 + 0.28 * fo));
          RR(c, -28 * s, -5 * s, 56 * s, 10 * s, 5 * s);
          c.restore();
        });
        c.restore();
      }
      const sira = (m, w, y, dx) => {
        const h = w * 0.2;
        let x = W / 2 - w / 2 - dx;
        while (x > 0) x -= w;
        for (; x < W; x += w) c.drawImage(m, x, y - h, w + 1, h);
      };
      sira(arka(), H * 1.75, yer - H * 0.02, mx * 12 * k);
      // fener isigi: elden sokaga
      const hx = cx + (full ? 250 : 245) * z,
        hy = by + H * 0.5;
      {
        c.save();
        c.globalCompositeOperation = 'screen';
        const g = c.createLinearGradient(hx, hy, lx, ry);
        g.addColorStop(0, '#FFF2C0C8');
        g.addColorStop(1, '#FFE39A4A');
        c.fillStyle = g;
        const r = (74 - 14 * bul) * k;
        P(c, [
          [hx - 9 * k, hy],
          [hx + 9 * k, hy],
          [lx + r, ry],
          [lx - r, ry],
        ]);
        c.fill();
        c.restore();
      }
      // on evler ve sokak
      sira(on(), H * 1.95, yer + H * 0.031, mx * 22 * k + (full ? 30 * u * k : 0));
      c.fillStyle = LG(c, 0, yer - 6 * k, 0, H, [0, '#5B4A52'], [0.2, '#3B3440'], [1, '#17151E']);
      c.fillRect(0, yer - 4 * k, W, H);
      c.fillStyle = '#8A6E66';
      c.fillRect(0, yer - 5 * k, W, 3 * k);
      {
        c.save();
        c.translate(lx, ry + 4 * k);
        c.scale(1, 0.24);
        c.globalCompositeOperation = 'screen';
        glow(c, 0, 0, 125 * k, '#FFE9A8', 1);
        glow(c, 0, 0, 80 * k, '#FFF6D8', 0.8);
        c.restore();
        c.globalCompositeOperation = 'source-over';
      }
      // sokak lambalari
      for (let i = 0; i < 5; i++) {
        const x = W * (0.06 + 0.22 * i) + (i % 2 ? 9 : -7) * k,
          y = yer + 3 * k;
        c.strokeStyle = '#17151E';
        c.lineWidth = 4 * k;
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x, y - 104 * k);
        c.quadraticCurveTo(x, y - 120 * k, x + 16 * k, y - 120 * k);
        c.stroke();
        c.fillStyle = '#FFE3A0';
        c.beginPath();
        c.ellipse(x + 20 * k, y - 117 * k, 8 * k, 4 * k, 0, 0, 7);
        c.fill();
        glow(c, x + 20 * k, y - 114 * k, 44 * k, '#FFC766', 0.7);
      }
      if (!(hero && W < 500)) {
        c.fillStyle = '#0007';
        c.beginPath();
        c.ellipse(rx, ry + 9 * k, 17 * k, 4 * k, 0, 0, 7);
        c.fill();
        kos(c, rx, ry + 8 * k, k * (card ? 1.15 : 1), full && t > 2.55 ? 2.55 : T);
      }
      // dev el
      if (full && t > 2.5) {
        const q = smo((t - 2.5) / 1.15),
          s = k * 1.12;
        c.fillStyle = `rgba(8,8,14,${0.55 * q})`;
        c.beginPath();
        c.ellipse(rx, ry + 8 * k, (40 + 130 * q) * k, (8 + 20 * q) * k, 0, 0, 7);
        c.fill();
        const ey = -430 * s + (ry + 30 * k) * Math.pow(q, 1.6);
        if (ey > 0) {
          c.fillStyle = LG(c, rx - 110 * s, 0, rx + 110 * s, 0, [0, '#121B2C'], [0.6, '#32486A'], [1, '#7A80A0']);
          c.fillRect(rx - 64 * s, 0, 140 * s, ey + 2);
        }
        c.drawImage(el(), rx - 150 * s, ey, 300 * s, 420 * s);
      }
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      const k = H / 600;
      if (p.mode !== 'full') {
        view(c, W, H, p, 0);
        film(c, W, H, 0.45);
        if (p.mode === 'hero') {
          c.fillStyle = LG(c, 0, 0, W * 0.66, 0, [0, '#141A28F4'], [0.45, '#141A28BC'], [1, '#141A2800']);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t;
      if (t < B) {
        c.save();
        const a = Math.max(0, Math.sin(t * 5.2)) ** 14 * 5 * k + (t > 3.3 ? smo((t - 3.3) / 0.3) * 9 * k : 0);
        c.translate((hz(t * 66) - 0.5) * a, (hz(t * 59, 2) - 0.5) * a);
        view(c, W, H, p, t);
        c.restore();
        film(c, W, H, 0.6);
        veil(c, W, H, 1 - t / 0.6, '#0C101A');
        if (t > G) veil(c, W, H, smo(((t - G) / (B - G)) * 1.2), '#0C101A');
      } else {
        // afis: kirmizi zemin, rozet ve donen polis isiklari
        const u = t - B,
          x = W / 2,
          y = H * 0.36,
          R = Math.min(W * 0.3, H * 0.3),
          e = smo(u / 0.5);
        c.fillStyle = '#8F1D22';
        c.fillRect(0, 0, W, H);
        c.save();
        c.translate(x, y);
        for (let i = 0; i < 24; i++) {
          c.rotate(Math.PI / 12);
          c.fillStyle = i % 2 ? '#A82329' : '#7E181D';
          P(c, [
            [0, 0],
            [-W * 0.18, -W * 1.2],
            [W * 0.18, -W * 1.2],
          ]);
          c.globalAlpha = 0.6;
          c.fill();
        }
        c.globalAlpha = 1;
        c.restore();
        const f = Math.sin(u * 9);
        c.globalCompositeOperation = 'screen';
        glow(c, W * 0.08, H * 0.1, H * 0.8, '#3A6BFF', Math.max(0, f) * 0.8);
        glow(c, W * 0.92, H * 0.1, H * 0.8, '#FF4A3A', Math.max(0, -f) * 0.8);
        c.globalCompositeOperation = 'source-over';
        c.save();
        c.translate(x, y);
        c.scale(0.7 + 0.3 * e, 0.7 + 0.3 * e);
        c.globalAlpha = e;
        const Y = (n, r1, r2, col, a0 = 0) => {
          c.beginPath();
          for (let i = 0; i < n * 2; i++) {
            const a = -Math.PI / 2 + (i * Math.PI) / n + a0,
              r = i % 2 ? r2 : r1;
            c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          c.closePath();
          c.fillStyle = col;
          c.fill();
        };
        Y(24, R, R * 0.86, LG(c, -R, -R, R, R, [0, '#FFE9A8'], [0.5, '#D9A33C'], [1, '#8A5A1C']));
        c.fillStyle = '#14233C';
        c.beginPath();
        c.arc(0, 0, R * 0.74, 0, 7);
        c.fill();
        c.strokeStyle = '#E5B754';
        c.lineWidth = R * 0.025;
        c.beginPath();
        c.arc(0, 0, R * 0.68, 0, 7);
        c.stroke();
        // gozleyen goz
        const g = Math.sin(u * 2.1) * R * 0.16;
        c.fillStyle = '#FFF4E0';
        c.beginPath();
        c.moveTo(-R * 0.56, 0);
        c.quadraticCurveTo(0, -R * 0.5, R * 0.56, 0);
        c.quadraticCurveTo(0, R * 0.5, -R * 0.56, 0);
        c.fill();
        c.save();
        c.clip();
        c.fillStyle = '#4E7F92';
        c.beginPath();
        c.arc(g, 0, R * 0.22, 0, 7);
        c.fill();
        c.fillStyle = '#0B0F14';
        c.beginPath();
        c.arc(g, 0, R * 0.11, 0, 7);
        c.fill();
        c.fillStyle = '#FFF';
        c.beginPath();
        c.arc(g + R * 0.07, -R * 0.07, R * 0.035, 0, 7);
        c.fill();
        c.restore();
        c.fillStyle = '#B3262C';
        c.beginPath();
        c.moveTo(-R * 0.62, -R * 0.12);
        c.quadraticCurveTo(0, -R * 0.66, R * 0.62, -R * 0.12);
        c.quadraticCurveTo(0, -R * 0.42, -R * 0.62, -R * 0.12);
        c.fill();
        c.restore();
        c.globalAlpha = 1;
        c.fillStyle = LG(c, 0, H * 0.5, 0, H, [0, '#14101600'], [0.5, '#141016A0'], [1, '#141016E8']);
        c.fillRect(0, 0, W, H);
        veil(c, W, H, 1 - u / 0.3, '#0C101A');
        film(c, W, H, 0.5);
      }
    };
  };
})();
