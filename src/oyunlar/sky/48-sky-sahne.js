// ==== Skyrim sahnesi: karli zirve, kadim nara duvari; ejderha daglarin ustunden suzulur, dalar ve ates puskurur; alev dagilinca yildizlarda ejder amblemi yanar. Birim: 600 yukseklik
const skyScene = (() => {
  const SM = innerWidth < 700,
    K = SM ? 0.9 : 1.5,
    LG = (g, a, b, c, d, ...s) => {
      const q = g.createLinearGradient(a, b, c, d);
      s.forEach(([o, x]) => q.addColorStop(o, x));
      return q;
    },
    mk = (w, h, k, f) =>
      once(() => {
        const c = CV(w * k, h * k),
          g = c.getContext('2d');
        g.scale(k, k);
        f(g);
        return c;
      }),
    P = (g, a) => {
      g.beginPath();
      a.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.closePath();
    };
  const sky = once(() =>
    pix(320, 200, (x, y) => {
      const n = NZ(x * 4, y * 5 + 1, 256, 6),
        m = NZ(x * 9 + n * 2, y * 7, 256, 5),
        C = ramp(
          [
            [28, 36, 48],
            [62, 76, 92],
            [112, 124, 136],
            [172, 174, 172],
            [214, 206, 190],
          ],
          y * 0.95 + (n - 0.5) * 0.55 + (m - 0.5) * 0.2,
        );
      return C;
    }),
  );
  const cloud = once(() =>
    pix(320, 120, (x, y) => {
      const w = NZ(x * 4, y * 3 + 5, 4, 5),
        n = NZ(x * 4 + w, y * 4 + w * 2, 4, 6);
      return [226, 230, 232, 255 * cl1((n - 0.42) * 2.4) * Math.sin(y * 3.1416)];
    }),
  );
  // gercek kabartili dag: yukseklik alani isiklanir
  const mount = (sd, amp, base, rough, lit, dark, snow, top) =>
    once(() => {
      const w = SM ? 520 : 900,
        h = SM ? 220 : 380;
      const H = new Float32Array(w + 2);
      for (let x = 0; x < w + 2; x++) {
        const u = x / w;
        H[x] = base + amp * Math.pow(1 - Math.abs(NZ(u * 4, sd, 4, 6) - 0.5) * 2, rough);
      }
      return pix(w, h, (x, y) => {
        const i = Math.min(w - 1, (x * w) | 0),
          e = 1 - H[i];
        if (y < e) return [0, 0, 0, 0];
        const d = y - e,
          r = NZ(x * 8, d * 5 + sd, 8, 6),
          r2 = NZ(x * 8 + 0.012, d * 5 + sd + 0.012, 8, 6),
          r3 = NZ(x * 30, d * 16 + sd, 30, 4),
          l = cl1(0.5 + (r - r2) * 9 + (r3 - 0.5) * 0.5),
          s = cl1((1 - d / (top || 0.3) + (r - 0.5) * 1.5) * 2.2) * cl1(0.3 + l * 1.2);
        const a = Math.min(1, ((y - e) * h) / 1.5);
        return [0, 1, 2]
          .map(k => {
            const c = dark[k] + (lit[k] - dark[k]) * l;
            return c + (snow[k] * (0.62 + 0.4 * l) - c) * s;
          })
          .concat(255 * a);
      });
    });
  const far = mount(3.3, 0.62, 0.16, 2.2, [140, 150, 164], [92, 104, 122], [226, 230, 236], 0.5),
    mid = mount(11.7, 0.5, 0.1, 1.6, [96, 102, 108], [38, 46, 56], [232, 236, 240], 0.34),
    near = mount(29.1, 0.3, 0.12, 1.1, [66, 68, 68], [18, 22, 26], [220, 226, 232], 0.2);
  // kadim duvar 420x200
  const wall = mk(420, 210, SM ? 1.1 : 1.8, g => {
    g.fillStyle = LG(g, 0, 20, 0, 210, [0, '#6A6F70'], [0.5, '#484D50'], [1, '#25292D']);
    g.beginPath();
    g.moveTo(8, 206);
    g.lineTo(20, 96);
    g.quadraticCurveTo(60, 66, 130, 60);
    g.lineTo(150, 34);
    g.lineTo(190, 20);
    g.lineTo(210, 6);
    g.lineTo(230, 20);
    g.lineTo(270, 34);
    g.lineTo(290, 60);
    g.quadraticCurveTo(360, 66, 400, 96);
    g.lineTo(412, 206);
    g.fill();
    g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 260; i++) {
      g.fillStyle = hz(i, 3) > 0.5 ? '#0000001E' : '#FFFFFF10';
      g.fillRect(hz(i, 1) * 420, hz(i, 2) * 210, 4 + 22 * hz(i, 4), 1 + 2 * hz(i, 5));
    }
    g.fillStyle = '#0006';
    P(g, [
      [210, 30],
      [184, 60],
      [196, 64],
      [190, 84],
      [210, 96],
      [230, 84],
      [224, 64],
      [236, 60],
    ]);
    g.fill();
    g.fillStyle = '#0003';
    P(g, [
      [30, 104],
      [128, 74],
      [128, 200],
      [24, 200],
    ]);
    g.fill();
    P(g, [
      [390, 104],
      [292, 74],
      [292, 200],
      [396, 200],
    ]);
    g.fill();
    g.strokeStyle = '#0C0F12B0';
    g.lineWidth = 2;
    g.lineCap = 'round';
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 24; i++) {
        const x = 40 + i * 14.6,
          y = 112 + r * 23;
        if (hz(i + r * 31, 7) < 0.1) continue;
        const a = hz(i, r + 9);
        g.beginPath();
        g.moveTo(x - 3, y - 6);
        g.lineTo(x + (a - 0.5) * 5, y + 5);
        if (a > 0.35) {
          g.moveTo(x, y - 6);
          g.lineTo(x + 4, y + 3);
        }
        if (a > 0.65) {
          g.moveTo(x - 4, y + 6);
          g.lineTo(x - 1, y + 8);
        }
        g.stroke();
      }
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#EEF2F5';
    g.beginPath();
    g.moveTo(16, 100);
    g.quadraticCurveTo(60, 62, 130, 57);
    g.lineTo(150, 31);
    g.lineTo(210, 3);
    g.lineTo(270, 31);
    g.lineTo(290, 57);
    g.quadraticCurveTo(360, 62, 404, 100);
    g.quadraticCurveTo(350, 76, 288, 68);
    g.lineTo(266, 42);
    g.lineTo(210, 16);
    g.lineTo(154, 42);
    g.lineTo(132, 68);
    g.quadraticCurveTo(70, 76, 16, 100);
    g.fill();
    g.beginPath();
    g.ellipse(210, 208, 210, 9, 0, 0, 7);
    g.fill();
  });
  // ejderhasoyu: boynuzlu migfer, kurk, kilic, kalkan; arkadan. Ayak (80,250)
  const hero = mk(160, 258, SM ? 1.4 : 2.2, g => {
    const L = LG(g, 40, 0, 124, 0, [0, '#191C20'], [0.55, '#3F4246'], [1, '#848A8E']);
    g.fillStyle = '#23201E';
    for (const d of [-1, 1]) {
      P(g, [
        [80 + d * 4, 164],
        [80 + d * 22, 164],
        [80 + d * 24, 210],
        [80 + d * 21, 246],
        [80 + d * 6, 246],
        [80 + d * 5, 206],
      ]);
      g.fill();
    }
    g.fillStyle = '#5E4A36';
    for (const d of [-1, 1]) {
      P(g, [
        [80 + d * 5, 204],
        [80 + d * 25, 202],
        [80 + d * 25, 226],
        [80 + d * 5, 228],
      ]);
      g.fill();
    }
    g.fillStyle = '#17181A';
    for (const d of [-1, 1]) {
      g.beginPath();
      g.ellipse(80 + d * 14, 247, 12, 6, 0, 0, 7);
      g.fill();
    }
    g.fillStyle = '#4A3526';
    P(g, [
      [54, 138],
      [106, 138],
      [112, 188],
      [98, 182],
      [90, 194],
      [80, 184],
      [70, 194],
      [62, 182],
      [48, 188],
    ]);
    g.fill();
    g.fillStyle = L;
    P(g, [
      [50, 88],
      [110, 88],
      [106, 146],
      [54, 146],
    ]);
    g.fill();
    g.fillStyle = '#2E2219';
    g.fillRect(52, 136, 56, 9);
    g.fillStyle = '#A98B57';
    g.fillRect(74, 135, 12, 11);
    g.strokeStyle = '#2A2C2F';
    g.lineWidth = 15;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(112, 98);
    g.lineTo(124, 130);
    g.lineTo(130, 154);
    g.stroke();
    g.strokeStyle = LG(g, 130, 150, 142, 250, [0, '#7E8A92'], [1, '#EEF5F9']);
    g.lineWidth = 5.5;
    g.beginPath();
    g.moveTo(131, 164);
    g.lineTo(146, 240);
    g.stroke();
    g.strokeStyle = '#8F713F';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(122, 166);
    g.lineTo(142, 162);
    g.stroke();
    g.fillStyle = '#3B3027';
    g.beginPath();
    g.arc(38, 138, 31, 0, 7);
    g.fill();
    g.fillStyle = LG(g, 10, 110, 66, 166, [0, '#6A6F73'], [1, '#2B2E32']);
    g.beginPath();
    g.arc(38, 138, 26, 0, 7);
    g.fill();
    g.strokeStyle = '#1B1D20';
    g.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const a = i * 0.785;
      g.beginPath();
      g.moveTo(38 - Math.cos(a) * 26, 138 - Math.sin(a) * 26);
      g.lineTo(38 + Math.cos(a) * 26, 138 + Math.sin(a) * 26);
      g.stroke();
    }
    g.fillStyle = '#9AA2A6';
    g.beginPath();
    g.arc(38, 138, 7, 0, 7);
    g.fill();
    for (let i = 0; i < 60; i++) {
      g.fillStyle = ['#6E5B47', '#57463A', '#8B755C'][i % 3];
      g.beginPath();
      g.ellipse(46 + hz(i, 1) * 68, 84 + hz(i, 2) * 20, 6, 10, (hz(i, 3) - 0.5) * 1.2, 0, 7);
      g.fill();
    }
    g.fillStyle = LG(g, 62, 30, 98, 80, [0, '#34383C'], [0.6, '#6C7378'], [1, '#AEB6BA']);
    g.beginPath();
    g.moveTo(61, 78);
    g.quadraticCurveTo(57, 40, 80, 36);
    g.quadraticCurveTo(103, 40, 99, 78);
    g.quadraticCurveTo(80, 86, 61, 78);
    g.fill();
    g.fillStyle = '#0004';
    g.fillRect(77, 37, 6, 42);
    g.strokeStyle = '#1B1D2088';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(61, 64);
    g.quadraticCurveTo(80, 70, 99, 64);
    g.stroke();
    for (const d of [-1, 1]) {
      g.fillStyle = LG(g, 80 + d * 18, 60, 80 + d * 44, 10, [0, '#6B5C48'], [1, '#E6DAC0']);
      g.beginPath();
      g.moveTo(80 + d * 17, 46);
      g.bezierCurveTo(80 + d * 40, 44, 80 + d * 46, 28, 80 + d * 37, 6);
      g.bezierCurveTo(80 + d * 38, 26, 80 + d * 30, 34, 80 + d * 16, 34);
      g.fill();
    }
  });
  // ejderha: w kanat cirpisi -1..1; agiz saga bakar
  const dragon = (c, w, fire) => {
    const W = (d, a) => {
      c.save();
      c.scale(1, 1);
      const up = -w * 62 * a,
        tip = [-70 - d * 16, -58 + up * 1.5],
        jo = [10 - d * 6, -60 + up * 0.9];
      c.fillStyle = d ? '#1A1513' : LG(c, 0, -140, 0, 40, [0, '#5B4438'], [1, '#2A1F1B']);
      c.beginPath();
      c.moveTo(26, -8);
      c.lineTo(jo[0] + 14, jo[1]);
      c.quadraticCurveTo(jo[0] - 40, jo[1] - 40, tip[0] - 90, tip[1]);
      c.quadraticCurveTo(tip[0] - 30, tip[1] + 46, tip[0] - 46, tip[1] + 86);
      c.quadraticCurveTo(tip[0] + 4, tip[1] + 62, tip[0] + 14, tip[1] + 104);
      c.quadraticCurveTo(-34, 0, -24, 6);
      c.closePath();
      c.fill();
      c.strokeStyle = d ? '#0E0B0A' : '#171110';
      c.lineWidth = 3.5;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(26, -8);
      c.lineTo(jo[0] + 14, jo[1]);
      c.quadraticCurveTo(jo[0] - 40, jo[1] - 40, tip[0] - 90, tip[1]);
      c.stroke();
      c.lineWidth = 2;
      for (const q of [
        [-46, 86],
        [14, 104],
      ]) {
        c.beginPath();
        c.moveTo(jo[0] + 14, jo[1]);
        c.quadraticCurveTo(jo[0] - 20, jo[1] + 10, tip[0] + q[0], tip[1] + q[1]);
        c.stroke();
      }
      c.restore();
    };
    W(1, 0.9);
    const B = LG(c, 0, -30, 0, 30, [0, '#4A3A32'], [0.6, '#251C19'], [1, '#120D0C']);
    c.fillStyle = B;
    const tl = Math.sin(w * 2) * 10;
    c.beginPath();
    c.moveTo(60, -14);
    c.bezierCurveTo(30, -28, -20, -24, -60, -8);
    c.bezierCurveTo(-110, 6, -150, 4, -200, -14 + tl);
    c.lineTo(-222, -30 + tl);
    c.lineTo(-216, -8 + tl);
    c.lineTo(-226, 8 + tl);
    c.lineTo(-198, -2 + tl);
    c.bezierCurveTo(-140, 24, -90, 30, -50, 20);
    c.bezierCurveTo(-10, 30, 40, 26, 62, 8);
    c.closePath();
    c.fill();
    c.beginPath();
    c.moveTo(44, -18);
    c.bezierCurveTo(80, -30, 100, -46, 130, -44);
    c.lineTo(138, -24);
    c.bezierCurveTo(110, -18, 90, 0, 54, 14);
    c.closePath();
    c.fill();
    for (let i = 0; i < 9; i++) {
      const u = i / 8,
        x = -70 + u * 190,
        y = -12 - 14 * Math.sin(u * 2.6) - (u > 0.65 ? (u - 0.65) * 70 : 0);
      c.fillStyle = '#15100F';
      c.beginPath();
      c.moveTo(x - 6, y + 4);
      c.lineTo(x - 6, y - 11);
      c.lineTo(x + 7, y + 3);
      c.fill();
    }
    c.fillStyle = '#1B1412';
    for (const d of [0, 1]) {
      c.beginPath();
      c.moveTo(-30 + d * 14, 14);
      c.lineTo(-58 + d * 14, 36);
      c.lineTo(-76 + d * 14, 34);
      c.lineTo(-66 + d * 14, 42);
      c.lineTo(-46 + d * 14, 42);
      c.lineTo(-14 + d * 14, 20);
      c.fill();
    }
    c.save();
    c.translate(130, -36);
    c.rotate(0.12);
    const o = fire ? 0.34 : 0.05;
    c.fillStyle = B;
    c.beginPath();
    c.moveTo(-8, -12);
    c.quadraticCurveTo(14, -22, 30, -12);
    c.lineTo(62, -3);
    c.lineTo(64, 3);
    c.lineTo(20, 6);
    c.lineTo(-6, 14);
    c.closePath();
    c.fill();
    c.save();
    c.rotate(o);
    c.beginPath();
    c.moveTo(-4, 8);
    c.lineTo(54, 7);
    c.lineTo(50, 12);
    c.lineTo(8, 18);
    c.closePath();
    c.fill();
    c.restore();
    c.fillStyle = '#D8CDB6';
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(28 + i * 8, 4);
      c.lineTo(31 + i * 8, 10);
      c.lineTo(34 + i * 8, 4);
      c.fill();
    }
    c.fillStyle = '#2E2420';
    c.beginPath();
    c.moveTo(2, -14);
    c.lineTo(-38, -34);
    c.lineTo(-12, -8);
    c.fill();
    c.beginPath();
    c.moveTo(-4, -4);
    c.lineTo(-36, -12);
    c.lineTo(-10, 4);
    c.fill();
    c.fillStyle = '#FFB545';
    c.beginPath();
    c.ellipse(20, -8, 3.6, 2, 0.2, 0, 7);
    c.fill();
    c.restore();
    W(0, 1);
  };
  // amblem: kendi cizimimiz, tek parca ejder kivrimi
  const emblem = (c, a) => {
    c.save();
    c.globalAlpha = a;
    c.fillStyle = LG(c, 0, -170, 0, 170, [0, '#F7F4EC'], [0.5, '#C9CBC8'], [1, '#8B9296']);
    c.shadowColor = '#FFF6DA';
    c.shadowBlur = 22;
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      c.beginPath();
      c.moveTo(6, -60);
      c.bezierCurveTo(50, -110, 110, -120, 132, -168);
      c.bezierCurveTo(140, -110, 120, -76, 96, -60);
      c.lineTo(118, -58);
      c.bezierCurveTo(104, -30, 84, -18, 66, -14);
      c.lineTo(86, -4);
      c.bezierCurveTo(66, 22, 44, 26, 30, 24);
      c.bezierCurveTo(40, -6, 34, -30, 6, -40);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(4, -150);
      c.lineTo(22, -178);
      c.lineTo(18, -138);
      c.lineTo(30, -118);
      c.lineTo(16, -96);
      c.lineTo(3, -74);
      c.closePath();
      c.fill();
      c.beginPath();
      c.moveTo(4, -28);
      c.bezierCurveTo(26, 0, 24, 60, 4, 84);
      c.bezierCurveTo(34, 96, 26, 140, 2, 176);
      c.lineTo(2, 120);
      c.lineTo(10, 108);
      c.lineTo(2, 96);
      c.closePath();
      c.fill();
      c.restore();
    }
    c.restore();
  };
  prep(sky, cloud, far, mid, near, wall, hero);
  const A = 3,
    B = 4.4;
  return () => {
    let T = 3,
      mx = 0;
    const land = (c, W, H, p, z) => {
      const card = p.mode === 'card',
        full = p.mode === 'full',
        k = H / 600,
        hy = H * (card ? 0.7 : 0.76);
      c.save();
      c.translate(W / 2, hy);
      c.scale(z, z);
      c.translate(-W / 2, -hy);
      c.drawImage(sky(), 0, 0, W, H);
      glow(c, W * 0.62, H * 0.4, H * 0.55, '#FFF1D2', 0.45);
      const cl = (y, h, a, s) => {
        const w = h * 3.2,
          x = -(((T * s * k + mx * 14) % w) + w) % w;
        c.globalAlpha = a;
        for (let i = x; i < W; i += w - 1) c.drawImage(cloud(), i, y, w, h);
        c.globalAlpha = 1;
      };
      cl(H * 0.02, H * 0.34, 0.55, 5);
      const lay = (o, h, y, f) => {
        const w = h * 2.37,
          x = -(((f * k - mx * f * 0.05) % w) + w) % w;
        for (let i = x; i < W * 1.04; i += w - 1) c.drawImage(o(), i, y - h, w, h);
      };
      lay(far, H * 0.6, hy + 10 * k, 260);
      cl(hy - 120 * k, 130 * k, 0.8, -7);
      lay(mid, H * 0.46, hy + 30 * k, 520);
      cl(hy - 60 * k, 100 * k, 0.7, 9);
      c.restore();
      return [k, hy, card, full];
    };
    const front = (c, W, H, p, [k, hy, card, full]) => {
      const lay = (o, h, y, f) => {
        const w = h * 2.37;
        for (let i = -(((f * k - mx * f * 0.06) % w) + w) % w; i < W; i += w - 1) c.drawImage(o(), i, y - h, w, h);
      };
      if (!card) lay(near, H * 0.3, hy + 80 * k, 300);
      c.fillStyle = LG(c, 0, hy, 0, H, [0, '#DDE4E9'], [0.5, '#AEB9C3'], [1, '#5E6B78']);
      c.beginPath();
      c.moveTo(0, H);
      c.lineTo(0, hy + 34 * k);
      c.bezierCurveTo(W * 0.3, hy + 2 * k, W * 0.6, hy + 4 * k, W, hy + 42 * k);
      c.lineTo(W, H);
      c.fill();
      c.strokeStyle = '#8797A555';
      c.lineWidth = 2 * k;
      for (let i = 0; i < 7; i++) {
        c.beginPath();
        c.moveTo(0, hy + (54 + i * 17) * k);
        c.bezierCurveTo(W * 0.3, hy + (24 + i * 18) * k, W * 0.6, hy + (34 + i * 15) * k, W, hy + (62 + i * 17) * k);
        c.stroke();
      }
      const s = k * (card ? 0.95 : full ? 1.12 : 0.72),
        wx = W * (card ? 0.5 : full ? 0.36 : 0.62),
        wy = hy + (card ? 26 : 34) * k;
      c.drawImage(wall(), wx - 210 * s, wy - 200 * s, 420 * s, 210 * s);
      const hx = W * (card ? 0.5 : full ? 0.62 : 0.83),
        hs = k * (card ? 0.8 : full ? 1.2 : 0.72),
        gy = card ? H * 0.96 : wy + (full ? 74 : 50) * k;
      c.fillStyle = '#3D495680';
      c.beginPath();
      c.ellipse(hx, gy - 4 * hs, 46 * hs, 8 * hs, 0, 0, 7);
      c.fill();
      c.drawImage(hero(), hx - 80 * hs, gy - 250 * hs, 160 * hs, 258 * hs);
      c.fillStyle = '#FFF';
      for (let i = 0; i < (SM ? 50 : 130); i++) {
        const x = ((((hz(i, 61) - T * 0.11 * (0.6 + hz(i, 62))) % 1) + 1) % 1) * W,
          y = ((hz(i, 63) + T * 0.09 * (0.5 + hz(i, 64))) % 1) * H;
        c.globalAlpha = 0.25 + 0.6 * hz(i, 65);
        c.beginPath();
        c.arc(x, y, (0.8 + 1.9 * hz(i, 66)) * k, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
      return [hx, gy - 160 * hs];
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      if (p.mode !== 'full') {
        const q = land(c, W, H, p, 1),
          k = H / 600;
        c.save();
        c.translate((((T * 0.035 + 0.3) % 1.3) - 0.12) * W, H * (0.22 + 0.04 * Math.sin(T * 0.8)));
        c.scale(k * 0.55, k * 0.55);
        dragon(c, Math.sin(T * 2.6), 0);
        c.restore();
        front(c, W, H, p, q);
        if (p.mode === 'hero') {
          c.fillStyle = LG(c, 0, 0, W * 0.64, 0, [0, '#14191FF2'], [0.5, '#14191FB0'], [1, '#14191F00']);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t,
        k = H / 600;
      if (t < B) {
        const q = land(c, W, H, p, 1 + 0.07 * smo(t / B)),
          u = t / A,
          bx = t < A ? W * (-0.25 + 1.0 * smo(u)) : W * 0.75 - W * 0.2 * smo((t - A) / 0.5),
          by = t < A ? H * (0.56 - 0.26 * Math.sin(u * 2.4)) : H * (0.385 - 0.03 * smo((t - A) / 0.6)),
          sc = k * (t < A ? 0.42 + 0.46 * smo(u * 1.1) : 0.88 + 0.3 * smo((t - A) / 1));
        const dv = t > A - 0.4;
        const fl = dv ? -1 : 1; // donup kahramana dalar
        const D = () => {
          c.save();
          c.translate(bx, by);
          c.scale(fl * sc, sc);
          c.rotate(dv ? 0.34 : -0.12 + 0.3 * u * u);
          dragon(c, Math.sin(T * (dv ? 9 : 5)), t > A);
          c.restore();
        };
        if (t < A * 0.55) D();
        const h = front(c, W, H, p, q);
        if (t >= A * 0.55) D();
        if (t > A - 0.2) {
          const f = smo((t - A + 0.2) / 0.5),
            mx0 = bx - 178 * sc,
            my0 = by + 34 * sc;
          c.save();
          c.globalCompositeOperation = 'lighter';
          const n = SM ? 50 : 110;
          for (let i = 0; i < n; i++) {
            const v = (hz(i, 81) + T * 2.6 * (0.7 + 0.5 * hz(i, 82))) % 1;
            if (v > f * 1.2) continue;
            const x = mx0 + (h[0] - W * 0.12 - mx0) * v * 1.25 + (hz(i, 83) - 0.5) * 190 * k * v,
              y = my0 + (h[1] + 30 * k - my0) * v * 1.15 + (hz(i, 84) - 0.5) * 150 * k * v;
            glow(
              c,
              x,
              y,
              (16 + 120 * v) * k,
              v < 0.3 ? '#FFF0B8' : v < 0.65 ? '#FFA03C' : '#E2481A',
              0.55 * (1 - v * 0.55),
            );
          }
          c.restore();
          veil(c, W, H, smo((t - B + 0.5) / 0.5), '#FFC46A');
        }
        veil(c, W, H, 1 - t / 0.7, '#0A0D11');
      } else {
        const u = t - B;
        c.fillStyle = LG(c, 0, 0, 0, H, [0, '#05070C'], [0.6, '#101824'], [1, '#1D2836']);
        c.fillRect(0, 0, W, H);
        for (let i = 0; i < (SM ? 120 : 300); i++) {
          c.globalAlpha = (0.25 + 0.7 * hz(i, 3)) * (0.7 + 0.3 * Math.sin(T * 2 + i));
          c.fillStyle = hz(i, 9) > 0.8 ? '#FFE9C4' : '#DCE8FF';
          const z = (0.6 + 1.6 * Math.pow(hz(i, 4), 3)) * k;
          c.beginPath();
          c.arc(hz(i, 1) * W, hz(i, 2) * H, z, 0, 7);
          c.fill();
        }
        c.globalAlpha = 1;
        glow(c, W / 2, H * 0.4, H * 0.6, '#5A7AA8', 0.35);
        c.save();
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < (SM ? 40 : 90); i++) {
          const v = (hz(i, 91) + u * 0.22 * (0.6 + hz(i, 92))) % 1;
          c.globalAlpha = (1 - v) * cl1(1.6 - u * 0.5);
          c.fillStyle = '#FFA64A';
          c.beginPath();
          c.arc(hz(i, 93) * W + Math.sin(T + i) * 12 * k, H * (1 - v), (1 + 2.2 * hz(i, 94)) * k, 0, 7);
          c.fill();
        }
        c.restore();
        const e = smo(u / 0.9);
        c.save();
        c.translate(W / 2, H * 0.37);
        const z = k * (1.12 + 0.12 * (1 - e));
        c.scale(z, z);
        emblem(c, e * 0.92);
        c.restore();
        c.fillStyle = '#05070C55';
        c.fillRect(0, 0, W, H);
        veil(c, W, H, 1 - u / 0.6, '#FFC46A');
      }
      film(c, W, H, 0.8);
    };
  };
})();
