// ==== Cyberpunk 2077 sahnesi: yagmurlu Night City, catida parlayan yakali ceketiyle bir siluet, hava araci gecer; goruntu bozulur, sari ekranda kod akar ve ad yanar. Birim: 600 yukseklik
const cpScene = (() => {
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
    },
    NE = ['#FF2E5F', '#18E0F2', '#FCEE0A', '#FF7A1F', '#B14CFF'];
  const sky = once(() =>
    pix(300, 180, (x, y) => {
      const n = NZ(x * 4, y * 4 + 3, 256, 6),
        m = NZ(x * 8 + n * 2, y * 7, 256, 5);
      return ramp(
        [
          [9, 9, 24],
          [26, 20, 52],
          [74, 30, 78],
          [150, 48, 84],
          [232, 104, 84],
        ],
        Math.pow(y, 1.5) * 0.98 + (n - 0.5) * 0.34 + (m - 0.5) * 0.16,
      );
    }),
  );
  const smog = once(() =>
    pix(320, 110, (x, y) => {
      const w = NZ(x * 4, y * 3 + 5, 4, 5),
        n = NZ(x * 4 + w, y * 4 + w * 2, 4, 6);
      return [236, 96, 120, 235 * cl1((n - 0.4) * 2) * Math.sin(y * 3.1416)];
    }),
  );
  // sehir katmani 1200x460, yatayda tekrar eder
  const city = (sd, n, lo, hi, base, win, sign) =>
    mk(1200, 460, SM ? 0.8 : 1.3, g => {
      for (let i = 0; i < n; i++) {
        const w = 46 + 90 * hz(i, sd),
          x = (i * 1200) / n - 10 + 20 * hz(i, sd + 1),
          h = lo + (hi - lo) * Math.pow(hz(i, sd + 2), 1.3),
          y = 460 - h;
        for (const ox of x + w > 1200 ? [0, -1200] : [0]) {
          const X = x + ox;
          g.fillStyle = LG(g, X, 0, X + w, 0, [0, base[0]], [0.35, base[1]], [1, base[2]]);
          g.fillRect(X, y, w, h);
          const k = hz(i, sd + 3);
          if (k > 0.6) {
            g.fillRect(X + w * 0.2, y - 24, w * 0.6, 25);
            g.fillRect(X + w * 0.46, y - 70, 3, 50);
          } else if (k > 0.3) {
            P(g, [
              [X, y + 1],
              [X + w * 0.3, y - 22],
              [X + w, y - 22],
              [X + w, y + 1],
            ]);
            g.fill();
          }
          g.fillStyle = '#0003';
          for (let q = 1; q < 4; q++) g.fillRect(X + (w * q) / 4, y, 2, h);
          const cw = win > 1 ? 7 : 5,
            rh = win > 1 ? 10 : 8;
          for (let r = 0; r < (h - 10) / rh; r++) {
            const on = hz(r, i + sd * 7) > 0.36;
            for (let c = 0; c < (w - 8) / cw; c++) {
              const v = hz(c * 3.1 + r * 17, i * 5 + sd);
              if (on && v > 0.58) {
                g.fillStyle =
                  v > 0.93 ? '#7FF3FF' : v > 0.86 ? '#FF7A9A' : ['#FFD08A', '#FFB066', '#E8C8FF'][(c + r + i) % 3];
                g.globalAlpha = 0.25 + 0.65 * hz(v * 91, r);
                g.fillRect(X + 5 + c * cw, y + 8 + r * rh, cw - 2.5, rh - 5);
              }
            }
          }
          g.globalAlpha = 1;
          if (sign && hz(i, sd + 4) > 0.35) {
            const col = NE[i % 5],
              vert = hz(i, sd + 5) > 0.4,
              sw = vert ? 15 : w * 0.74,
              sh = vert ? 70 + 60 * hz(i, sd + 6) : 20,
              sx = X + (vert ? w - 19 : w * 0.13),
              sy = y + 18 + 40 * hz(i, sd + 7);
            g.save();
            g.shadowColor = col;
            g.shadowBlur = 16;
            g.fillStyle = '#0A0714';
            g.fillRect(sx, sy, sw, sh);
            g.strokeStyle = col;
            g.lineWidth = 1.8;
            g.strokeRect(sx, sy, sw, sh);
            g.lineWidth = 1.7;
            const N = vert ? Math.floor(sh / 15) : Math.floor(sw / 14);
            for (let j = 0; j < N; j++) {
              const a = vert ? sx + 3.5 : sx + 4 + j * 14,
                b = vert ? sy + 4 + j * 15 : sy + 5;
              g.beginPath();
              for (let s = 0; s < 4; s++) {
                const p = hz(j * 7 + s, i + sd),
                  q = hz(j * 5 + s, i * 3);
                if (p > 0.5) {
                  g.moveTo(a, b + q * 9);
                  g.lineTo(a + 8, b + q * 9);
                } else {
                  g.moveTo(a + q * 8, b);
                  g.lineTo(a + q * 8, b + 10);
                }
              }
              g.stroke();
            }
            g.restore();
          }
        }
      }
    });
  const far = city(3, 26, 120, 330, ['#2B1D49', '#3A2355', '#6B2F63'], 1, 0),
    mid = city(11, 17, 120, 370, ['#140F2A', '#20153B', '#472250'], 1, 1),
    near = city(23, 11, 60, 250, ['#08070F', '#100C1E', '#2A1533'], 2, 1);
  // hava araci 190x70
  const av = mk(200, 80, SM ? 1.2 : 2, g => {
    g.fillStyle = LG(g, 0, 14, 0, 62, [0, '#6B7488'], [0.45, '#2B3040'], [1, '#0D0F17']);
    g.beginPath();
    g.moveTo(8, 42);
    g.lineTo(30, 22);
    g.lineTo(96, 14);
    g.lineTo(150, 22);
    g.lineTo(190, 40);
    g.lineTo(176, 54);
    g.lineTo(40, 58);
    g.closePath();
    g.fill();
    g.fillStyle = LG(g, 120, 16, 180, 44, [0, '#18303F'], [1, '#6BE2F0']);
    P(g, [
      [128, 21],
      [150, 25],
      [178, 39],
      [134, 37],
    ]);
    g.fill();
    g.fillStyle = '#05060B';
    g.beginPath();
    g.roundRect(22, 44, 44, 18, 6);
    g.roundRect(120, 46, 40, 16, 6);
    g.fill();
    g.fillStyle = '#FF6A2A';
    g.fillRect(26, 58, 36, 4);
    g.fillRect(124, 58, 32, 4);
    g.fillStyle = '#FCEE0A';
    g.fillRect(70, 34, 40, 3);
    g.fillStyle = '#FF2E5F';
    g.fillRect(8, 40, 10, 4);
  });
  // cati ve siluet 260x330: arkadan; ayak (130,322)
  const v = mk(260, 330, SM ? 1.3 : 2.2, g => {
    const J = LG(
        g,
        60,
        0,
        200,
        0,
        [0, '#1C1609'],
        [0.25, '#5C4A12'],
        [0.62, '#C9A81C'],
        [0.9, '#FFF06A'],
        [1, '#FF6F8E'],
      ),
      D = LG(g, 80, 0, 180, 0, [0, '#07080D'], [0.7, '#1C2130'], [1, '#6A4A78']);
    g.fillStyle = D;
    P(g, [
      [96, 196],
      [130, 200],
      [126, 262],
      [118, 322],
      [88, 322],
      [94, 262],
    ]);
    g.fill();
    P(g, [
      [130, 200],
      [164, 196],
      [168, 262],
      [176, 322],
      [146, 322],
      [138, 262],
    ]);
    g.fill();
    g.fillStyle = '#0A0B11';
    g.fillRect(84, 308, 36, 16);
    g.fillRect(144, 308, 36, 16);
    g.fillStyle = '#18E0F2';
    g.fillRect(86, 318, 32, 1.6);
    g.fillRect(146, 318, 32, 1.6);
    g.fillStyle = J;
    g.beginPath();
    g.moveTo(98, 84);
    g.quadraticCurveTo(72, 90, 66, 120);
    g.lineTo(54, 178);
    g.lineTo(58, 214);
    g.lineTo(78, 214);
    g.lineTo(84, 176);
    g.lineTo(90, 204);
    g.lineTo(170, 204);
    g.lineTo(176, 176);
    g.lineTo(182, 214);
    g.lineTo(202, 214);
    g.lineTo(206, 178);
    g.lineTo(194, 120);
    g.quadraticCurveTo(188, 90, 162, 84);
    g.closePath();
    g.fill();
    g.fillStyle = '#0D0C12';
    g.fillRect(88, 196, 84, 10);
    g.fillRect(56, 206, 24, 10);
    g.fillRect(180, 206, 24, 10);
    g.strokeStyle = '#0006';
    g.lineWidth = 2;
    for (const a of [
      [90, 120, 84, 176],
      [170, 120, 176, 176],
      [130, 92, 130, 196],
    ]) {
      g.beginPath();
      g.moveTo(a[0], a[1]);
      g.lineTo(a[2], a[3]);
      g.stroke();
    }
    g.save();
    g.shadowColor = '#FF2E5F';
    g.shadowBlur = 10;
    g.strokeStyle = '#FF2E5F';
    g.lineWidth = 3.4;
    g.beginPath();
    g.arc(130, 142, 24, 0, 7);
    g.stroke();
    g.beginPath();
    g.moveTo(112, 134);
    g.lineTo(124, 142);
    g.moveTo(148, 134);
    g.lineTo(136, 142);
    g.moveTo(116, 156);
    for (let i = 1; i < 5; i++) g.lineTo(116 + i * 7, i % 2 ? 150 : 156);
    g.stroke();
    g.restore();
    g.save();
    g.shadowColor = '#18E0F2';
    g.shadowBlur = 18;
    g.fillStyle = '#BFFAFF';
    g.beginPath();
    g.moveTo(100, 84);
    g.quadraticCurveTo(130, 66, 160, 84);
    g.lineTo(157, 92);
    g.quadraticCurveTo(130, 76, 103, 92);
    g.closePath();
    g.fill();
    g.restore();
    g.fillStyle = '#8A5A48';
    g.fillRect(119, 62, 22, 18);
    const H = LG(g, 104, 0, 158, 0, [0, '#0B0810'], [0.7, '#2A1522'], [1, '#FF5F86']);
    g.fillStyle = H;
    g.beginPath();
    g.ellipse(130, 44, 23, 27, 0, 0, 7);
    g.fill();
    for (let i = 0; i < 13; i++) {
      const a = -2.9 + i * 0.23;
      P(g, [
        [130 + Math.cos(a) * 18, 42 + Math.sin(a) * 20],
        [130 + Math.cos(a) * (30 + 8 * hz(i, 2)) + 3, 40 + Math.sin(a) * (31 + 8 * hz(i, 3))],
        [130 + Math.cos(a + 0.3) * 18, 42 + Math.sin(a + 0.3) * 20],
      ]);
      g.fill();
    }
    g.fillStyle = '#18E0F2';
    g.fillRect(150, 48, 3, 7);
  });
  const code = mk(900, 560, 1, g => {
    g.font = '700 15px Consolas,monospace';
    const S = ['1C', '55', 'BD', 'E9', '7A', 'FF'];
    for (let y = 0; y < 24; y++)
      for (let x = 0; x < 30; x++) {
        const r = hz(x * 3 + y * 31, 5);
        if (r > 0.3) {
          g.globalAlpha = 0.1 + 0.5 * hz(x, y + 2);
          g.fillStyle = '#14120A';
          g.fillText(S[Math.floor(r * 37) % 6], x * 30 + 6, y * 23 + 18);
        }
      }
  });
  prep(sky, smog, far, mid, near, av, v, code);
  const G = 3.35,
    B = 3.95;
  return () => {
    let T = 7,
      mx = 0;
    const view = (c, W, H, p, t) => {
      const card = p.mode === 'card',
        full = p.mode === 'full',
        k = H / 600;
      c.drawImage(sky(), 0, 0, W, H);
      glow(c, W * 0.66, H * 0.78, H * 0.8, '#FF4A6E', 0.5);
      const lay = (o, h, y, f, a) => {
          const w = h * 2.609,
            x = -(((f * k - mx * f * 0.04 + T * a) % w) + w) % w;
          for (let i = x; i < W; i += w - 0.5) c.drawImage(o(), i, y - h, w, h);
        },
        mi = (y, h, a, s) => {
          const w = h * 3.4,
            x = -(((T * s * k) % w) + w) % w;
          c.globalAlpha = a;
          for (let i = x; i < W; i += w - 1) c.drawImage(smog(), i, y, w, h);
          c.globalAlpha = 1;
        };
      lay(far, H * 0.74, H * 0.94, 130, 0);
      mi(H * 0.5, H * 0.34, 0.5, 7);
      lay(mid, H * 0.78, H * 1.02, 420, 0);
      // dev hologram: yuzen balik
      {
        const hx = W * (card ? 0.7 : full ? 0.74 : 0.62),
          hy = H * (card ? 0.3 : 0.34),
          q = k * (card ? 0.8 : 1);
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.translate(hx, hy + 6 * k * Math.sin(T));
        c.rotate(-0.25 + 0.05 * Math.sin(T * 0.7));
        c.scale(q, q);
        const s = Math.sin(T * 2.2);
        for (const [col, o] of [
          ['#18E0F2', 0],
          ['#FF2E5F', 3],
        ]) {
          c.strokeStyle = c.fillStyle = col;
          c.lineWidth = 1.8;
          c.globalAlpha = 0.75;
          const b = () => {
            c.beginPath();
            c.moveTo(62 + o, 0);
            c.bezierCurveTo(40 + o, -30, -20, -30, -52, s * 5);
            c.bezierCurveTo(-70, s * 9 - 4, -88, s * 16 - 26, -104, s * 18 - 20);
            c.bezierCurveTo(-94, s * 14, -94, s * 14 + 6, -104, s * 18 + 22);
            c.bezierCurveTo(-86, s * 14 + 20, -70, s * 9 + 6, -52, s * 5 + 3);
            c.bezierCurveTo(-20, 30, 40 + o, 30, 62 + o, 0);
          };
          b();
          c.stroke();
          c.globalAlpha = 0.14;
          c.fill();
          c.globalAlpha = 0.6;
          for (let i = 0; i < 5; i++)
            for (let j = -1; j < 2; j++) {
              c.beginPath();
              c.arc(30 - i * 16 + o, j * 10, 7, 1.8, 4.5);
              c.stroke();
            }
          c.beginPath();
          c.moveTo(6, -22);
          c.quadraticCurveTo(-14, -48 - s * 4, -34, -40);
          c.lineTo(-26, -18);
          c.stroke();
          c.beginPath();
          c.arc(46 + o, -6, 3, 0, 7);
          c.fill();
        }
        c.restore();
      }
      lay(near, H * 0.56, H * 1.08, 700, 0);
      mi(H * 0.74, H * 0.26, 0.4, -9);
      const ax = full ? -0.2 + 1.45 * smo((t - 0.2) / 2.9) : ((T * 0.045) % 1.5) - 0.2,
        az = full ? 1.15 : card ? 0.62 : 0.5;
      {
        const x = W * ax,
          y = H * (full ? 0.24 - 0.06 * Math.sin(ax * 3) : 0.16),
          q = k * az;
        c.save();
        c.translate(x, y + 3 * Math.sin(T * 2));
        c.scale(q, q);
        c.drawImage(av(), -100, -40, 200, 80);
        c.restore();
        glow(c, x - 58 * q, y + 26 * q, 46 * q, '#FF6A2A', 0.6);
        glow(c, x + 40 * q, y + 26 * q, 46 * q, '#FF6A2A', 0.6);
        glow(c, x + 84 * q, y, 30 * q, '#BFFAFF', 0.7);
      }
      // cati kenari ve siluet
      if (p.mode !== 'hero') {
        const y = H * (card ? 0.94 : 0.93);
        c.fillStyle = LG(c, 0, y, 0, H, [0, '#191324'], [1, '#06050B']);
        c.fillRect(0, y, W, H - y);
        c.fillStyle = '#FF2E5F90';
        c.fillRect(0, y, W, 1.6 * k);
        const s = k * (card ? 0.98 : 1.3),
          x = W * (card ? 0.4 : 0.3);
        c.globalAlpha = 0.35;
        c.save();
        c.translate(x, y + 2 * k);
        c.scale(s, -s * 0.25);
        c.drawImage(v(), -130, -322, 260, 330);
        c.restore();
        c.globalAlpha = 1;
        c.drawImage(v(), x - 130 * s, y - 322 * s + 6 * k, 260 * s, 330 * s);
      }
      c.strokeStyle = '#BFD8FF';
      c.lineWidth = Math.max(0.6, k);
      c.globalAlpha = 0.24;
      c.beginPath();
      for (let i = 0; i < (SM ? 50 : 120); i++) {
        const z = 0.5 + hz(i, 7),
          x = ((hz(i, 5) + T * 0.05) % 1) * W * 1.1 - 20,
          y = ((hz(i, 6) + T * (1.3 + z)) % 1) * H * 1.1 - 20;
        c.moveTo(x, y);
        c.lineTo(x - 3 * k * z, y + 24 * k * z);
      }
      c.stroke();
      c.globalAlpha = 1;
    };
    // goruntu bozulmasi: yatay dilimler kayar
    const glitch = (c, W, H, a) => {
      const q = Math.floor(T * 22);
      for (let i = 0; i < 12 * a; i++) {
        const y = hz(i, q) * H,
          h = (0.01 + 0.07 * hz(i, q + 1)) * H,
          d = (hz(i, q + 2) - 0.5) * W * 0.16 * a,
          R = c.getTransform();
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        const s = R.a;
        c.drawImage(c.canvas, 0, y * s, W * s, h * s, d * s, y * s, W * s, h * s);
        c.restore();
        if (hz(i, q + 3) > 0.72) {
          c.globalAlpha = 0.75 * a;
          c.fillStyle = ['#FCEE0A', '#18E0F2', '#FF2E5F'][i % 3];
          c.fillRect(hz(i, q + 4) * W, y, W * 0.22 * hz(i, q + 5), h * 0.3);
          c.globalAlpha = 1;
        }
      }
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      if (p.mode !== 'full') {
        view(c, W, H, p, 0);
        if (p.mode === 'hero') {
          c.fillStyle = LG(c, 0, 0, W * 0.64, 0, [0, '#0B0A12F4'], [0.5, '#0B0A12B8'], [1, '#0B0A1200']);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t,
        k = H / 600;
      if (t < B) {
        const z = 1.02 + 0.1 * smo(t / B);
        c.save();
        c.translate(W * 0.4, H * 0.55);
        c.scale(z, z);
        c.translate(-W * 0.4, -H * 0.55);
        view(c, W, H, p, t);
        c.restore();
        film(c, W, H, 0.7);
        const g = t > 1.45 && t < 1.62 ? 0.5 : t > G ? smo((t - G) / (B - G)) * 1.2 + 0.2 : 0;
        if (g) glitch(c, W, H, Math.min(1.3, g));
        veil(c, W, H, 1 - t / 0.5, '#05040A');
      } else {
        const u = t - B;
        c.fillStyle = '#FCEE0A';
        c.fillRect(0, 0, W, H);
        c.fillStyle = LG(c, 0, 0, 0, H, [0, '#FFF65A'], [1, '#E9D400']);
        c.fillRect(0, 0, W, H);
        const q = Math.max(W / 900, H / 560),
          dy = (u * 26 * k) % (23 * q);
        c.drawImage(code(), 0, -dy, 900 * q, 560 * q);
        c.fillStyle = '#FCEE0A';
        c.globalAlpha = 0.7;
        c.fillRect(0, H * 0.3, W, H * 0.4);
        c.globalAlpha = 1;
        c.fillStyle = '#100E08';
        P(c, [
          [0, 0],
          [W, 0],
          [W, H * 0.07],
          [W * 0.62, H * 0.07],
          [W * 0.6, H * 0.1],
          [0, H * 0.1],
        ]);
        c.fill();
        P(c, [
          [0, H],
          [W, H],
          [W, H * 0.9],
          [W * 0.4, H * 0.9],
          [W * 0.38, H * 0.93],
          [0, H * 0.93],
        ]);
        c.fill();
        for (let i = 0; i < 26; i++) {
          c.fillRect(W * 0.04 + i * 7 * k, H * 0.83, hz(i, 3) > 0.5 ? 4 * k : 2 * k, H * 0.04);
        }
        c.fillStyle = '#18E0F2';
        c.fillRect(0, H * 0.1, W * 0.22 * smo(u / 0.5), 3 * k);
        c.fillStyle = '#FF2E5F';
        c.fillRect(W - W * 0.3 * smo(u / 0.6), H * 0.9 - 3 * k, W * 0.3, 3 * k);
        const b = u < 0.55 ? 1 - u / 0.55 : u > 1.25 && u < 1.36 ? 0.5 : 0;
        if (b) glitch(c, W, H, b);
        c.fillStyle = '#0000000C';
        for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1);
      }
    };
  };
})();
