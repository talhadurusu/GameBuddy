// ==== R.E.P.O. sahnesi: karanlik kosk koridoru; iki kucuk robot vazoyu isinla tasir, arkadaki kapida gozler belirir; isik gider, vazo duser, yesil ekranda vergi yuzu acilir. Birim: 600 yukseklik
const repoScene = (() => {
  const SM = innerWidth < 700,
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
  // koridor 1300x600; kacis noktasi (650,262); kapi 560..740 x 170..392
  const VX = 650,
    VY = 262,
    at = (x, y, z) => [VX + (x - VX) / z, VY + (y - VY) / z];
  const hall = mk(1300, 600, SM ? 0.9 : 1.5, g => {
    g.fillStyle = '#07090A';
    g.fillRect(0, 0, 1300, 600);
    const L = -60,
      R = 1360,
      T = -130,
      F = 660,
      D = 4.6,
      seg = 9,
      z = i => Math.pow(D, i / seg);
    g.fillStyle = LG(g, 0, 0, 0, 170, [0, '#14110F'], [1, '#0B0A0A']);
    P(g, [[L, T], [R, T], at(R, T, D), at(L, T, D)]);
    g.fill();
    // damali zemin
    for (let i = 0; i < seg * 2; i++) {
      const a = Math.pow(D, i / (seg * 2)),
        b = Math.pow(D, (i + 1) / (seg * 2));
      for (let j = 0; j < 12; j++) {
        const x = L + ((R - L) * j) / 12,
          X = L + ((R - L) * (j + 1)) / 12,
          s = 1 - (0.62 * i) / (seg * 2);
        g.fillStyle = (i + j) % 2 ? `rgb(${92 * s},${74 * s},${56 * s})` : `rgb(${30 * s},${26 * s},${25 * s})`;
        P(g, [at(x, F, a), at(X, F, a), at(X, F, b), at(x, F, b)]);
        g.fill();
      }
    }
    // hali
    for (let i = 0; i < 30; i++) {
      const a = Math.pow(D, i / 30),
        b = Math.pow(D, (i + 1) / 30),
        s = 1 - (0.6 * i) / 30;
      [
        [430, 870, [112, 26, 30]],
        [446, 854, [176, 132, 62]],
        [454, 846, [94, 20, 28]],
      ].forEach(([x, X, c]) => {
        g.fillStyle = `rgb(${c.map(v => v * s)})`;
        P(g, [at(x, F, a), at(X, F, a), at(X, F, b + 0.004), at(x, F, b + 0.004)]);
        g.fill();
      });
      if (i % 3 === 1) {
        g.fillStyle = `rgb(${[176 * s, 132 * s, 62 * s]})`;
        const m = Math.pow(D, (i + 0.5) / 30);
        P(g, [at(650, F, a), at(720, F, m), at(650, F, b), at(580, F, m)]);
        g.fill();
      }
    }
    for (const [x, q] of [
      [L, 0],
      [R, 1],
    ]) {
      for (let i = 0; i < seg; i++) {
        const a = z(i),
          b = z(i + 1),
          s = 1 - (0.66 * i) / seg,
          W = (y, Y, c) => {
            g.fillStyle = `rgb(${c.map(v => v * s)})`;
            P(g, [at(x, y, a), at(x, y, b), at(x, Y, b), at(x, Y, a)]);
            g.fill();
          };
        W(T, 390, q ? [40, 62, 58] : [34, 54, 52]);
        W(390, F, q ? [70, 46, 32] : [58, 38, 27]);
        W(384, 398, [122, 84, 50]);
        W(640, F, [34, 22, 16]);
        W(T, T + 22, [84, 58, 38]);
        for (let j = 0; j < 5; j++) {
          const u = a + ((b - a) * (j + 0.5)) / 5,
            v = a + ((b - a) * (j + 0.8)) / 5;
          g.fillStyle = `rgba(120,160,140,${0.12 * s})`;
          P(g, [at(x, T + 22, u), at(x, T + 22, v), at(x, 384, v), at(x, 384, u)]);
          g.fill();
        }
        const u = a + (b - a) * 0.2,
          v = a + (b - a) * 0.8;
        g.strokeStyle = `rgba(20,10,6,${0.8 * s})`;
        g.lineWidth = 2.5 / a + 0.6;
        P(g, [at(x, 424, u), at(x, 424, v), at(x, 616, v), at(x, 616, u)]);
        g.stroke();
        if (i % 2 === (q ? 1 : 0) && i < 8) {
          const I = 0.16;
          g.fillStyle = `rgb(${[168 * s, 124 * s, 56 * s]})`;
          P(g, [at(x, 60, u), at(x, 60, v), at(x, 320, v), at(x, 320, u)]);
          g.fill();
          const m = u + (v - u) * I,
            n = v - (v - u) * I;
          g.fillStyle = `rgb(${[22 * s, 20 * s, 24 * s]})`;
          P(g, [at(x, 86, m), at(x, 86, n), at(x, 294, n), at(x, 294, m)]);
          g.fill();
          const c = (m + n) / 2,
            [cx, cy] = at(x, 180, c),
            r = 34 / c;
          g.fillStyle = `rgb(${[150 * s, 132 * s, 104 * s]})`;
          g.beginPath();
          g.ellipse(cx, cy, r * 0.42, r, 0, 0, 7);
          g.fill();
          g.fillStyle = `rgb(${[66 * s, 30 * s, 34 * s]})`;
          g.beginPath();
          g.ellipse(cx, at(x, 268, c)[1], r * 0.7, r * 0.9, 0, 3.14, 6.29);
          g.fill();
          g.fillStyle = '#000A';
          g.beginPath();
          g.arc(cx - r * 0.15, cy - r * 0.12, r * 0.1, 0, 7);
          g.arc(cx + r * 0.17, cy - r * 0.12, r * 0.1, 0, 7);
          g.fill();
        }
      }
    }
    // arka duvar ve kapi bosluğu
    const a = at(L, T, D),
      b = at(R, F, D);
    g.fillStyle = '#0F1817';
    g.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]);
    g.fillStyle = '#1C120C';
    g.fillRect(a[0], at(0, 390, D)[1], b[0] - a[0], b[1] - at(0, 390, D)[1]);
    g.fillStyle = '#4A311E';
    g.fillRect(588, 184, 124, 166);
    g.fillStyle = '#020303';
    g.fillRect(597, 193, 106, 157);
    g.fillStyle = '#2B1B10';
    P(g, [
      [597, 193],
      [574, 184],
      [574, 366],
      [597, 350],
    ]);
    g.fill();
    g.fillStyle = '#B08A3C';
    g.beginPath();
    g.arc(580, 278, 2.6, 0, 7);
    g.fill();
  });
  // govdesi yuvarlak robot 150x230; ayak (75,222)
  const bot = (c1, c2, c3) =>
    mk(150, 230, SM ? 1.4 : 2.4, g => {
      const B = LG(g, 30, 0, 124, 0, [0, c3], [0.3, c2], [0.68, c1], [1, c2]);
      g.fillStyle = '#16181A';
      g.beginPath();
      g.roundRect(46, 186, 18, 34, 6);
      g.roundRect(86, 186, 18, 34, 6);
      g.fill();
      g.fillStyle = c3;
      g.beginPath();
      g.roundRect(40, 212, 28, 11, 5);
      g.roundRect(82, 212, 28, 11, 5);
      g.fill();
      g.fillStyle = B;
      g.beginPath();
      g.roundRect(33, 112, 84, 84, [6, 6, 26, 26]);
      g.fill();
      g.fillStyle = '#0004';
      g.fillRect(33, 150, 84, 3);
      g.fillStyle = '#101214';
      g.beginPath();
      g.roundRect(60, 124, 30, 17, 4);
      g.fill();
      g.fillStyle = '#A6FF5E';
      g.fillRect(64, 130, 15, 5);
      g.fillStyle = '#0B0C0E';
      g.fillRect(37, 101, 76, 13);
      g.fillStyle = B;
      g.beginPath();
      g.moveTo(31, 103);
      g.lineTo(31, 60);
      g.bezierCurveTo(31, 6, 119, 6, 119, 60);
      g.lineTo(119, 103);
      g.closePath();
      g.fill();
      g.fillStyle = '#fff3';
      g.beginPath();
      g.ellipse(94, 38, 9, 17, 0.5, 0, 7);
      g.fill();
      for (const x of [54, 96]) {
        g.fillStyle = '#0B0C0E';
        g.beginPath();
        g.arc(x, 66, 20, 0, 7);
        g.fill();
        g.fillStyle = LG(g, 0, 48, 0, 84, [0, '#FFFFFF'], [1, '#C9D6D2']);
        g.beginPath();
        g.arc(x, 66, 17, 0, 7);
        g.fill();
      }
    });
  const b1 = bot('#FFC24A', '#D97F1C', '#6A340C'),
    b2 = bot('#7FE0F2', '#2E93B8', '#123F56');
  const cart = mk(240, 130, SM ? 1.2 : 2, g => {
    g.strokeStyle = '#C8CFCB';
    g.lineWidth = 5;
    g.lineJoin = 'round';
    g.fillStyle = '#2B302F';
    P(g, [
      [24, 36],
      [216, 36],
      [200, 98],
      [40, 98],
    ]);
    g.fill();
    g.fillStyle = '#D8B24A';
    g.beginPath();
    g.arc(84, 34, 17, 3.14, 6.29);
    g.fill();
    g.fillRect(140, 8, 30, 30);
    g.fillStyle = '#6E2E36';
    g.fillRect(144, 12, 22, 24);
    g.fillStyle = '#8FD3C8';
    P(g, [
      [108, 38],
      [104, 14],
      [114, 4],
      [126, 4],
      [134, 14],
      [130, 38],
    ]);
    g.fill();
    g.fillStyle = '#E9E3D2';
    g.beginPath();
    g.arc(188, 30, 12, 0, 7);
    g.fill();
    g.fillStyle = '#3B4240';
    P(g, [
      [24, 36],
      [216, 36],
      [200, 98],
      [40, 98],
    ]);
    g.fill();
    g.stroke();
    g.lineWidth = 2;
    for (let i = 1; i < 7; i++) {
      g.beginPath();
      g.moveTo(24 + i * 27.4, 36);
      g.lineTo(40 + i * 22.9, 98);
      g.stroke();
    }
    g.fillStyle = '#0D1512';
    g.fillRect(84, 54, 72, 28);
    g.fillStyle = '#A6FF5E';
    g.font = '700 18px Consolas,monospace';
    g.textAlign = 'center';
    g.fillText('$48K', 120, 74);
    g.fillStyle = '#0A0B0C';
    for (const x of [58, 182]) {
      g.beginPath();
      g.arc(x, 112, 14, 0, 7);
      g.fill();
    }
    g.fillStyle = '#8C9592';
    for (const x of [58, 182]) {
      g.beginPath();
      g.arc(x, 112, 5, 0, 7);
      g.fill();
    }
  });
  const vase = mk(90, 130, SM ? 1.4 : 2.4, g => {
    g.beginPath();
    g.moveTo(30, 6);
    g.lineTo(60, 6);
    g.bezierCurveTo(56, 20, 54, 24, 56, 32);
    g.bezierCurveTo(96, 52, 82, 96, 60, 122);
    g.lineTo(30, 122);
    g.bezierCurveTo(8, 96, -6, 52, 34, 32);
    g.bezierCurveTo(36, 24, 34, 20, 30, 6);
    g.closePath();
    g.fillStyle = LG(g, 6, 0, 84, 0, [0, '#8DA7C4'], [0.35, '#F4F7FB'], [0.7, '#CBD9E8'], [1, '#5E7896']);
    g.fill();
    g.save();
    g.clip();
    g.strokeStyle = '#2456A6';
    g.fillStyle = '#2456A6';
    g.lineWidth = 3;
    g.fillRect(0, 36, 90, 4);
    g.fillRect(0, 100, 90, 4);
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.arc(9 + i * 18, 52, 8, 0, 3.14);
      g.stroke();
    }
    g.beginPath();
    g.arc(45, 76, 12, 0, 7);
    g.stroke();
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785;
      g.beginPath();
      g.ellipse(45 + Math.cos(a) * 9, 76 + Math.sin(a) * 9, 6, 3, a, 0, 7);
      g.fill();
    }
    g.restore();
    g.strokeStyle = '#D8B24A';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(30, 6);
    g.lineTo(60, 6);
    g.stroke();
  });
  prep(hall, b1, b2, cart, vase);
  const G = 3.25,
    B = 4;
  return () => {
    let T = 3,
      mx = 0;
    const eyes = (c, x, y, s, dx, dy, bl) => {
      for (const o of [54, 96]) {
        const X = x + (o - 75) * s,
          Y = y + (66 - 222) * s;
        c.fillStyle = '#0A0B0D';
        c.beginPath();
        c.arc(X + dx * 7 * s, Y + dy * 7 * s, 7.5 * s, 0, 7);
        c.fill();
        c.fillStyle = '#fff';
        c.beginPath();
        c.arc(X + dx * 7 * s + 2.4 * s, Y + dy * 7 * s - 2.6 * s, 2 * s, 0, 7);
        c.fill();
        if (bl) {
          c.fillStyle = '#151719';
          c.fillRect(X - 18 * s, Y - 18 * s, 36 * s, 18 * s);
        }
      }
    };
    const view = (c, W, H, p, t) => {
      const card = p.mode === 'card',
        full = p.mode === 'full',
        k = H / 600,
        hero = p.mode === 'hero',
        z = hero ? (H / 600) * 1.26 : Math.max(H / 600, W / 1300) * (card ? 1.12 : 1.02),
        cx = hero ? 0.7 : 0.5,
        X = x => W * cx + (x - VX) * z - mx * 8 * k,
        Y = y => H * (hero ? 0.34 : 0.47) + (y - VY) * z;
      c.fillStyle = '#050607';
      c.fillRect(0, 0, W, H);
      c.drawImage(hall(), X(0), Y(0), 1300 * z, 600 * z);
      if (hero && X(0) > 0) {
        c.fillStyle = LG(c, X(0) - 1, 0, X(0) + 190 * z, 0, [0, '#050607'], [1, '#05060700']);
        c.fillRect(X(0) - 2, 0, 194 * z, H);
        c.fillStyle = LG(c, X(1300) + 1, 0, X(1300) - 120 * z, 0, [0, '#050607'], [1, '#05060700']);
        c.fillRect(X(1300) - 120 * z, 0, 122 * z, H);
      }
      const fl = full
        ? (t > 1.3 && t < 1.42) || (t > 2.2 && t < 2.3) || (t > 2.72 && t < 2.95)
          ? 0.25
          : 1
        : hz(Math.floor(T * 9), 3) > 0.965
          ? 0.55
          : 1;
      // kapidaki gozler
      const ey = full ? smo((t - 1.2) / 0.5) : 0.55 + 0.45 * Math.sin(T * 0.6),
        gr = full ? 1 + 0.9 * smo((t - 1.7) / 1.5) : 1;
      {
        const x = X(650),
          y = Y(262 - 8 * (gr - 1));
        c.save();
        c.beginPath();
        c.rect(X(597), Y(193), 106 * z, 157 * z);
        c.clip();
        c.fillStyle = '#0C1012';
        c.globalAlpha = ey * 0.9;
        c.beginPath();
        c.ellipse(x, y + 62 * z * gr, 34 * z * gr, 76 * z * gr, 0, 0, 7);
        c.fill();
        c.restore();
        c.globalAlpha = 1;
        const bl = Math.sin(T * 1.7) > 0.985 ? 0.1 : 1;
        for (const s of [-1, 1]) {
          glow(c, x + s * 13 * z * gr, y, 22 * z * gr, '#FF3B2E', ey * 0.8);
          c.fillStyle = '#FFE9D8';
          c.globalAlpha = ey;
          c.beginPath();
          c.ellipse(x + s * 13 * z * gr, y, 4.6 * z * gr, 4.6 * z * gr * bl, 0, 0, 7);
          c.fill();
        }
        c.globalAlpha = 1;
      }
      const s = z * (card ? 0.92 : 1.06),
        by = Y(548),
        x1 = X(card ? 560 : 500) + (full ? (1 - smo(t / 1.5)) * -120 * k : 0),
        x2 = X(card ? 770 : 824),
        bob = Math.abs(Math.sin(T * (full && t < 1.5 ? 9 : 1.6))) * (full && t < 1.5 ? 7 : 2.5) * k,
        look = full ? smo((t - 1.75) / 0.25) : 0;
      const sway = full ? Math.sin(T * 11) * smo((t - 1.6) / 1.2) * 14 : Math.sin(T * 1.4) * 5,
        fall = full ? cl1((t - 3) / 0.28) : 0,
        vx = X(664) + sway * k,
        vy = Y(352) + Math.sin(T * 1.8) * 7 * k + fall * fall * 170 * k;
      // isiklar
      c.save();
      c.globalCompositeOperation = 'lighter';
      const con = (x, y, tx, ty, w, col, a) => {
        const d = Math.atan2(ty - y, tx - x),
          l = Math.hypot(tx - x, ty - y) * 1.35,
          g = c.createRadialGradient(x, y, 0, x, y, l);
        g.addColorStop(0, col + '88');
        g.addColorStop(0.5, col + '33');
        g.addColorStop(1, col + '00');
        c.globalAlpha = a * fl;
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(x, y);
        c.arc(x, y, l, d - w, d + w);
        c.closePath();
        c.fill();
      };
      con(x1 + 16 * s, by - 118 * s, vx, vy - 60 * k, 0.34, '#FFE7B0', 0.95);
      con(x2 - 16 * s, by - 118 * s, vx, vy - 60 * k, 0.34, '#CFF2FF', 0.85);
      c.restore();
      glow(c, X(650), Y(60), 330 * z, '#FF9A4A', 0.34 * fl);
      glow(c, vx, vy, 210 * k, '#FFDFA0', 0.3 * fl);
      if (p.mode !== 'hero' || W > 500) {
        const q = z * 0.98;
        c.drawImage(cart(), X(card ? 835 : 875), Y(560) - 126 * q, 240 * q, 130 * q);
      }
      const bo = (o, x, f) => {
        c.fillStyle = '#0008';
        c.beginPath();
        c.ellipse(x, by + 1 * k, 50 * s, 9 * s, 0, 0, 7);
        c.fill();
        c.save();
        c.translate(x, by - bob * f);
        c.scale(s, s);
        c.drawImage(o(), -75, -222, 150, 230);
        c.restore();
      };
      bo(b1, x1, 1);
      bo(b2, x2, 0.6);
      // tutma isini
      if (fall <= 0) {
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.lineCap = 'round';
        for (const [x, col, u] of [
          [x1 + 38 * s, '#FFC24A', 1],
          [x2 - 38 * s, '#6FE0FF', -1],
        ]) {
          const y = by - 92 * s - bob;
          for (const [w, a] of [
            [12, 0.16],
            [5, 0.4],
            [1.8, 0.95],
          ]) {
            c.strokeStyle = col;
            c.globalAlpha = a;
            c.lineWidth = w * k;
            c.beginPath();
            c.moveTo(x, y);
            c.quadraticCurveTo((x + vx) / 2, y - 46 * k + 10 * k * Math.sin(T * 5 + u), vx - u * 16 * k, vy);
            c.stroke();
          }
        }
        c.restore();
      }
      if (fall < 1) {
        c.save();
        c.translate(vx, vy);
        c.rotate(sway * 0.018 + fall * 1.1);
        c.drawImage(vase(), -41 * z, -59 * z, 82 * z, 118 * z);
        c.restore();
        if (!full || t < 2.9) {
          c.textAlign = 'center';
          c.font = `700 ${19 * k}px Consolas,monospace`;
          c.fillStyle = '#A6FF5E';
          c.globalAlpha = 0.95;
          c.fillText('$12,400', vx, vy - 78 * z);
          c.globalAlpha = 1;
        }
      } else {
        const u = t - 3.28;
        for (let i = 0; i < 26; i++) {
          const a = -hz(i, 2) * 3.14,
            v = (120 + 260 * hz(i, 3)) * k,
            q = (5 + 12 * hz(i, 4)) * k;
          c.save();
          c.translate(vx + Math.cos(a) * v * u * 1.7, Y(548) + Math.sin(a) * v * u * 2 + 700 * k * u * u);
          c.rotate(i + u * 9);
          c.fillStyle = i % 4 ? '#E6EEF6' : '#2456A6';
          P(c, [
            [-q, -q * 0.5],
            [q, -q * 0.7],
            [q * 0.3, q],
          ]);
          c.fill();
          c.restore();
        }
      }
      const d = full ? smo((t - 1.7) / 0.2) - 2 * smo((t - 2.15) / 0.1) * 0 : 0;
      eyes(c, x1, by - bob, s, full ? 0.6 - 0.5 * d : 0.7, full ? 0.15 - 0.75 * look : -0.1, Math.sin(T * 0.9) > 0.992);
      eyes(
        c,
        x2,
        by - bob * 0.6,
        s,
        full ? -0.6 + 0.2 * d : -0.7,
        full ? 0.15 - 0.75 * look : -0.1,
        Math.sin(T * 0.8 + 2) > 0.992,
      );
      for (let i = 0; i < (SM ? 16 : 34); i++) {
        const x = ((hz(i, 5) + T * 0.008 * (1 + hz(i, 8))) % 1) * W,
          y = (hz(i, 6) + 0.03 * Math.sin(T * 0.5 + i)) * H;
        c.globalAlpha = 0.1 + 0.22 * hz(i, 7);
        c.fillStyle = '#FFE2B0';
        c.beginPath();
        c.arc(x, y, (0.6 + 1.3 * hz(i, 9)) * k, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
      if (fl < 1) veil(c, W, H, (1 - fl) * 0.8, '#020303');
    };
    // vergi yuzu: yesil ekran
    const tax = (c, W, H, u) => {
      const k = H / 600;
      c.fillStyle = '#030704';
      c.fillRect(0, 0, W, H);
      const on = cl1((u - 0.05) / 0.22),
        sq = u < 0.27 ? Math.max(0.006, on * on) : 1;
      c.save();
      c.translate(W / 2, H / 2);
      c.scale(1, sq);
      c.translate(-W / 2, -H / 2);
      const g = c.createRadialGradient(W / 2, H * 0.46, 0, W / 2, H * 0.46, Math.hypot(W, H) * 0.6);
      g.addColorStop(0, '#1E5A1C');
      g.addColorStop(0.55, '#0E2E10');
      g.addColorStop(1, '#040C05');
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      c.font = `700 ${15 * k}px Consolas,monospace`;
      c.textAlign = 'left';
      c.fillStyle = '#A6FF5E';
      for (let y = 0; y < Math.ceil(H / (26 * k)) + 1; y++)
        for (let x = 0; x < Math.ceil(W / (150 * k)); x++) {
          const r = hz(x * 7 + y * 13, 2);
          if (r > 0.35) {
            c.globalAlpha = 0.07 + 0.1 * hz(x, y + 1);
            c.fillText(
              (r > 0.6 ? '$ ' : '- ') + Math.floor(hz(x + Math.floor(u * 8 + r * 5), y) * 89999 + 10000),
              x * 150 * k + 18 * k,
              (y * 26 * k + u * 30 * k) % (H + 26 * k),
            );
          }
        }
      c.globalAlpha = 1;
      // yuz: ust kisimda; ad ortada kalir
      const r = W < 500 ? 58 * k : 76 * k,
        x = W / 2,
        y = H * 0.22,
        bl = u > 1.1 && u < 1.2 ? 0.1 : 1,
        pop = 1 + 0.25 * Math.exp(-u * 7) * Math.sin(u * 26);
      c.save();
      c.translate(x, y);
      c.scale(pop, pop);
      c.shadowColor = '#A6FF5E';
      c.shadowBlur = 26 * k;
      c.strokeStyle = c.fillStyle = '#C6FF8E';
      c.lineWidth = 7 * k;
      c.beginPath();
      c.arc(0, 0, r, 0, 7);
      c.stroke();
      for (const s of [-1, 1]) {
        c.beginPath();
        c.ellipse(s * r * 0.34, -r * 0.18, r * 0.11, r * 0.2 * bl, 0, 0, 7);
        c.fill();
      }
      c.beginPath();
      c.arc(0, r * 0.08, r * 0.5, 0.35, 2.79);
      c.stroke();
      c.restore();
      const n = Math.floor(48200 * smo((u - 0.4) / 1.2));
      c.textAlign = 'center';
      c.font = `700 ${34 * k}px Consolas,monospace`;
      c.fillStyle = '#A6FF5E';
      c.shadowColor = '#A6FF5E';
      c.shadowBlur = 14 * k;
      c.fillText('$' + n.toLocaleString('en-US'), W / 2, H * 0.82);
      c.shadowBlur = 0;
      c.fillStyle = '#A6FF5E33';
      c.fillRect(W * 0.5 - 150 * k, H * 0.86, 300 * k, 7 * k);
      c.fillStyle = '#A6FF5E';
      c.fillRect(W * 0.5 - 150 * k, H * 0.86, 300 * k * smo((u - 0.4) / 1.2), 7 * k);
      c.restore();
      c.fillStyle = '#0000002E';
      for (let i = 0; i < H; i += 4) c.fillRect(0, i, W, 2);
      c.fillStyle = '#C6FF8E0C';
      c.fillRect(0, ((u * 0.45) % 1.2) * H - H * 0.1, W, H * 0.1);
      if (u < 0.2) {
        c.globalAlpha = 1 - u / 0.2;
        c.fillStyle = '#E4FFC9';
        c.fillRect(0, H / 2 - 2 * k, W, 4 * k);
        c.globalAlpha = 1;
      }
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      if (p.mode !== 'full') {
        view(c, W, H, p, 0);
        film(c, W, H, 0.55);
        if (p.mode === 'hero') {
          c.fillStyle = LG(c, 0, 0, W * 0.62, 0, [0, '#080B09F2'], [0.5, '#080B09A8'], [1, '#080B0900']);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t;
      if (t < G + 0.32) {
        const z = 1 + 0.12 * smo(t / G);
        c.save();
        c.translate(W * 0.5, H * 0.5);
        c.scale(z, z);
        c.translate(-W * 0.5, -H * 0.5);
        if (t > 3.28) c.translate((hz(t * 90) - 0.5) * 14, (hz(t * 80, 2) - 0.5) * 14);
        view(c, W, H, p, t);
        c.restore();
        film(c, W, H, 0.9);
        veil(c, W, H, 1 - t / 0.55, '#020303');
        veil(c, W, H, (t - 3.42) / 0.1, '#010201');
      } else if (t < B) {
        c.fillStyle = '#010201';
        c.fillRect(0, 0, W, H);
        const u = t - G - 0.32;
        for (const q of [-1, 1]) {
          glow(
            c,
            W / 2 + (q * 40 * H) / 600,
            H * 0.45,
            (60 * H) / 600,
            '#FF3B2E',
            smo(u / 0.15) * (1 - smo((u - 0.28) / 0.1)),
          );
          c.globalAlpha = smo(u / 0.1) * (1 - smo((u - 0.28) / 0.1));
          c.fillStyle = '#FFE9D8';
          c.beginPath();
          c.arc(W / 2 + (q * 40 * H) / 600, H * 0.45, (13 * H) / 600, 0, 7);
          c.fill();
          c.globalAlpha = 1;
        }
      } else tax(c, W, H, t - B);
    };
  };
})();
