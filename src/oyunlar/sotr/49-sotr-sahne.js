// ==== Shadow of the Tomb Raider sahnesi: yagmur ormani, Maya piramidi, yayini geren Lara; tutulma baslar, ok ucar; gunes kararinca tac parlar, magara isik huzmesi. Birim: 600 yukseklik
const sotrScene = (() => {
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
      const n = NZ(x * 4, y * 5 + 7, 256, 6),
        m = NZ(x * 9 + n * 2, y * 8, 256, 5);
      return ramp(
        [
          [20, 32, 38],
          [58, 74, 66],
          [136, 118, 72],
          [214, 152, 76],
          [240, 196, 124],
        ],
        Math.pow(y, 1.2) * 0.95 + (n - 0.5) * 0.42 + (m - 0.5) * 0.18,
      );
    }),
  );
  const mist = once(() =>
    pix(320, 120, (x, y) => {
      const w = NZ(x * 4, y * 3 + 5, 4, 5),
        n = NZ(x * 4 + w, y * 4 + w * 2, 4, 6);
      return [236, 206, 160, 255 * cl1((n - 0.4) * 2) * Math.sin(y * 3.1416)];
    }),
  );
  const hills = (sd, h, a, b) =>
    once(() => {
      const W = SM ? 420 : 720,
        HH = SM ? 120 : 200;
      return pix(W, HH, (x, y) => {
        const e = 1 - h * (0.45 + 0.55 * NZ(x * 4, sd, 4, 5)) - 0.05 * NZ(x * 44, sd + 3, 44, 3);
        if (y < e) return [0, 0, 0, 0];
        const r = NZ(x * 46, y * 22 + sd, 46, 4),
          d = cl1((y - e) * 3.2),
          v = 0.62 + 0.8 * (r - 0.25) * (1 - d * 0.5);
        return [0, 1, 2].map(i => (a[i] + (b[i] - a[i]) * d) * v).concat(255);
      });
    });
  const far = hills(3, 0.8, [120, 118, 84], [168, 140, 96]),
    mid = hills(9, 0.7, [42, 62, 44], [88, 92, 62]);
  // basamakli piramit 460x330
  const pyr = mk(460, 330, SM ? 1.1 : 1.8, g => {
    const L = 7;
    for (let i = 0; i < L; i++) {
      const w = 430 - i * 52,
        x = 230 - w / 2,
        y = 330 - (i + 1) * 36,
        lit = LG(g, x, 0, x + w, 0, [0, '#2E2D26'], [0.45, '#5C5440'], [1, '#B58F57']);
      g.fillStyle = lit;
      P(g, [
        [x + 7, y],
        [x + w - 7, y],
        [x + w, y + 36],
        [x, y + 36],
      ]);
      g.fill();
      g.fillStyle = '#FFE0A026';
      g.fillRect(x + 7, y, w - 14, 3);
      g.fillStyle = '#0003';
      g.fillRect(x + 3, y + 30, w - 6, 6);
      for (let j = 0; j < w / 22; j++) {
        g.fillStyle = hz(i * 40 + j, 2) > 0.5 ? '#0000001E' : '#FFE8B012';
        g.fillRect(x + 8 + j * 22 + (i % 2) * 9, y + 4 + hz(j, i) * 20, 18, 9);
      }
    }
    g.fillStyle = '#4C4636';
    g.fillRect(176, 28, 108, 52);
    g.fillStyle = LG(g, 176, 0, 284, 0, [0, '#3A372D'], [1, '#B99660']);
    g.fillRect(176, 28, 108, 52);
    g.fillStyle = '#14120E';
    for (const x of [192, 222, 252]) g.fillRect(x, 44, 17, 36);
    g.fillStyle = '#7F6A46';
    g.fillRect(168, 20, 124, 10);
    g.fillRect(190, 4, 80, 17);
    for (let i = 0; i < 7; i++) {
      g.fillStyle = '#14120E66';
      g.fillRect(195 + i * 11, 7, 5, 10);
    }
    g.fillStyle = LG(g, 190, 0, 270, 0, [0, '#4A4434'], [1, '#8F7A50']);
    P(g, [
      [204, 80],
      [256, 80],
      [280, 330],
      [180, 330],
    ]);
    g.fill();
    g.strokeStyle = '#1D1B1588';
    g.lineWidth = 1.4;
    for (let i = 0; i < 42; i++) {
      const u = i / 42,
        y = 80 + 250 * u,
        h = 26 + 24 * u;
      g.beginPath();
      g.moveTo(230 - h, y);
      g.lineTo(230 + h, y);
      g.stroke();
    }
    g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 60; i++) {
      g.fillStyle = ['#31452A99', '#45592F99', '#26371F99'][i % 3];
      g.beginPath();
      g.ellipse(
        hz(i, 5) * 460,
        330 - Math.pow(hz(i, 6), 1.6) * 300,
        8 + 24 * hz(i, 7),
        4 + 9 * hz(i, 8),
        hz(i) * 3,
        0,
        7,
      );
      g.fill();
    }
  });
  // on yapraklar
  const palm = (g, x, y, r, a, col) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    g.strokeStyle = g.fillStyle = col;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(r * 0.5, -r * 0.22, r, r * 0.08);
    g.stroke();
    for (let i = 1; i < 20; i++) {
      const u = i / 20,
        px = r * u,
        py = -r * 0.44 * u * (1 - u) + r * 0.08 * u * u,
        l = r * 0.34 * Math.sin(u * 2.7 + 0.3);
      for (const d of [-1, 1]) {
        g.beginPath();
        g.moveTo(px, py);
        g.quadraticCurveTo(px + l * 0.5, py + d * l * 0.45, px + l * 0.75, py + d * l * 0.95 + l * 0.2);
        g.quadraticCurveTo(px + l * 0.25, py + d * l * 0.5, px - 4, py);
        g.fill();
      }
    }
    g.restore();
  };
  const leaves = mk(1000, 600, SM ? 0.8 : 1.3, g => {
    for (let i = 0; i < 9; i++)
      palm(
        g,
        -30 + hz(i, 2) * 60,
        120 + i * 62,
        190 + 120 * hz(i, 3),
        -0.7 + hz(i, 4) * 1.3,
        ['#0D1710', '#14231A', '#0A120D'][i % 3],
      );
    for (let i = 0; i < 9; i++)
      palm(
        g,
        1030 - hz(i, 12) * 60,
        90 + i * 66,
        190 + 130 * hz(i, 13),
        3.14 - 0.6 + hz(i, 14) * 1.2,
        ['#0D1710', '#16271B', '#0A120D'][i % 3],
      );
    for (let i = 0; i < 26; i++)
      palm(g, i * 41, 620, 90 + 60 * hz(i, 22), -1.57 + (hz(i, 23) - 0.5) * 1.7, ['#0A120D', '#101C14'][i % 2]);
    g.strokeStyle = '#0C1510';
    for (let i = 0; i < 7; i++) {
      const x = [40, 90, 150, 860, 905, 950, 980][i];
      g.lineWidth = 2 + 3 * hz(i, 31);
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + 20, 120, x - 24, 220, x + 8, 300 + 130 * hz(i, 32));
      g.stroke();
    }
  });
  // Lara: yandan, yay gerili; sag bakar. Ayak (110,300)
  const lara = mk(240, 312, SM ? 1.4 : 2.2, g => {
    const S = LG(g, 70, 0, 150, 0, [0, '#8A5A40'], [0.6, '#C98F69'], [1, '#F0BC8C']),
      T = LG(g, 80, 0, 134, 0, [0, '#1B3A40'], [0.6, '#2F6468'], [1, '#69A09A']),
      J = LG(g, 70, 0, 150, 0, [0, '#1E1D1A'], [0.6, '#3F3B32'], [1, '#7A6E58']);
    g.fillStyle = J;
    P(g, [
      [92, 160],
      [112, 162],
      [108, 216],
      [92, 250],
      [78, 294],
      [62, 290],
      [72, 244],
      [82, 204],
    ]);
    g.fill();
    P(g, [
      [100, 160],
      [126, 158],
      [138, 206],
      [142, 250],
      [152, 292],
      [134, 296],
      [124, 252],
      [112, 214],
    ]);
    g.fill();
    g.fillStyle = '#17130F';
    P(g, [
      [60, 276],
      [80, 282],
      [76, 304],
      [52, 304],
      [56, 296],
    ]);
    g.fill();
    P(g, [
      [132, 280],
      [152, 276],
      [160, 296],
      [172, 304],
      [134, 304],
    ]);
    g.fill();
    g.fillStyle = '#4A3322';
    P(g, [
      [104, 190],
      [128, 186],
      [130, 196],
      [106, 202],
    ]);
    g.fill();
    P(g, [
      [108, 196],
      [124, 194],
      [122, 220],
      [112, 222],
    ]);
    g.fill();
    g.fillStyle = T;
    g.beginPath();
    g.moveTo(90, 96);
    g.bezierCurveTo(84, 120, 92, 142, 90, 164);
    g.lineTo(127, 162);
    g.bezierCurveTo(126, 140, 134, 118, 126, 94);
    g.closePath();
    g.fill();
    g.fillStyle = '#33241A';
    g.fillRect(89, 156, 39, 8);
    g.fillStyle = '#C9A25E';
    g.fillRect(110, 156, 8, 8);
    // sirtta sadak ve balta
    g.save();
    g.translate(88, 104);
    g.rotate(-0.35);
    g.fillStyle = '#3A281C';
    g.beginPath();
    g.roundRect(-9, -12, 14, 62, 5);
    g.fill();
    g.strokeStyle = '#D9CDB4';
    g.lineWidth = 1.6;
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.moveTo(-7 + i * 3.4, -12);
      g.lineTo(-8 + i * 3.6, -28);
      g.stroke();
    }
    g.fillStyle = '#8B2E22';
    for (let i = 0; i < 4; i++) g.fillRect(-9 + i * 3.6, -30, 3, 9);
    g.restore();
    g.strokeStyle = '#33241A';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(92, 98);
    g.lineTo(126, 140);
    g.stroke();
    // yay kolu (one) ve ceken kol
    g.lineCap = 'round';
    g.strokeStyle = S;
    g.lineWidth = 11;
    g.beginPath();
    g.moveTo(120, 102);
    g.lineTo(154, 100);
    g.stroke();
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(154, 100);
    g.lineTo(190, 96);
    g.stroke();
    g.strokeStyle = '#2A2018';
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(166, 99);
    g.lineTo(182, 97);
    g.stroke();
    g.strokeStyle = '#4A3020';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(176, 24);
    g.quadraticCurveTo(212, 56, 192, 96);
    g.quadraticCurveTo(212, 136, 176, 170);
    g.stroke();
    g.strokeStyle = '#8F6A44';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(177, 26);
    g.quadraticCurveTo(210, 57, 190, 96);
    g.stroke();
    g.strokeStyle = S;
    g.lineWidth = 11;
    g.beginPath();
    g.moveTo(98, 102);
    g.lineTo(72, 94);
    g.stroke();
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(72, 94);
    g.lineTo(118, 90);
    g.stroke();
    g.fillStyle = S;
    g.fillRect(102, 74, 12, 24);
    g.beginPath();
    g.ellipse(112, 60, 13, 16, 0.05, 0, 7);
    g.fill();
    P(g, [
      [123, 56],
      [130, 64],
      [123, 67],
    ]);
    g.fill();
    g.fillStyle = '#8E3F34';
    g.fillRect(119, 71, 6, 2);
    g.fillStyle = '#1B120D';
    g.fillRect(117, 56, 5, 2.4);
    g.strokeStyle = '#2A1A12';
    g.lineWidth = 1.8;
    g.beginPath();
    g.moveTo(115, 52);
    g.lineTo(123, 52);
    g.stroke();
    const H = LG(g, 80, 30, 126, 80, [0, '#1E110B'], [0.6, '#4A2A1A'], [1, '#8A5430']);
    g.fillStyle = H;
    g.beginPath();
    g.moveTo(123, 48);
    g.bezierCurveTo(120, 36, 98, 34, 94, 52);
    g.bezierCurveTo(92, 64, 98, 72, 104, 76);
    g.bezierCurveTo(108, 66, 106, 58, 112, 52);
    g.closePath();
    g.fill();
    g.beginPath();
    g.moveTo(96, 50);
    g.bezierCurveTo(74, 52, 70, 74, 60, 96);
    g.bezierCurveTo(56, 110, 62, 118, 66, 124);
    g.bezierCurveTo(66, 104, 82, 92, 88, 74);
    g.bezierCurveTo(92, 68, 98, 62, 98, 56);
    g.closePath();
    g.fill();
  });
  const string = (c, s, pull) => {
    c.strokeStyle = '#E9DCC0';
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(176, 24);
    c.lineTo(pull ? 118 : 181, pull ? 90 : 97);
    c.lineTo(176, 170);
    c.stroke();
    if (pull) {
      c.strokeStyle = '#D8C7A0';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(118, 90);
      c.lineTo(206, 96);
      c.stroke();
      c.fillStyle = '#E9EEF0';
      c.beginPath();
      c.moveTo(204, 91);
      c.lineTo(220, 97);
      c.lineTo(204, 101);
      c.fill();
    }
  };
  const cave = mk(900, 600, SM ? 0.8 : 1.25, g => {
    for (let L = 0; L < 4; L++) {
      const u = L / 3;
      g.fillStyle = ['#2E2618', '#1F1A12', '#14110C', '#0A0907'][L];
      g.beginPath();
      for (let i = 0; i <= 70; i++) {
        const a = (i / 70) * 6.283,
          r = (190 + L * 72) * (1 + 0.24 * (NZ((i / 70) * 6, L * 5 + 1, 6, 4) - 0.5) * 2);
        const x = 450 + Math.cos(a) * r * 1.45,
          y = 290 + Math.sin(a) * r;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.closePath();
      g.rect(900, 0, -900, 600);
      g.fill('evenodd');
    }
    for (let i = 0; i < 26; i++) {
      const x = hz(i, 1) * 900,
        l = 40 + 120 * hz(i, 2);
      g.fillStyle = '#0A0907';
      P(g, [
        [x - 12, 0],
        [x + 14, 0],
        [x + 2, l + 50],
      ]);
      g.fill();
    }
  });
  prep(sky, mist, far, mid, pyr, leaves, lara, cave);
  const A = 2.5,
    B = 4.1;
  return () => {
    let T = 3,
      mx = 0;
    const view = (c, W, H, p, ec, shot) => {
      const card = p.mode === 'card',
        full = p.mode === 'full',
        k = H / 600,
        hy = H * 0.72,
        sx = W * (card ? 0.64 : full ? 0.6 : 0.66),
        sy = H * (card ? 0.26 : full ? 0.19 : 0.25);
      c.drawImage(sky(), 0, 0, W, H);
      glow(c, sx, sy, H * 0.5, '#FFC36A', 0.75 * (1 - ec * 0.6));
      const sr = (card ? 40 : 46) * k;
      c.fillStyle = '#FFF2CC';
      c.beginPath();
      c.arc(sx, sy, sr, 0, 7);
      c.fill();
      const lay = (o, h, y, f) => {
        const w = h * 3.6,
          x = -(((f * k - mx * f * 0.05) % w) + w) % w;
        for (let i = x; i < W * 1.04; i += w - 1) c.drawImage(o(), i, y - h, w, h);
      };
      lay(far, H * 0.36, hy + 10 * k, 200);
      const mi = (y, h, a, s) => {
        const w = h * 3.4,
          x = -(((T * s * k) % w) + w) % w;
        c.globalAlpha = a;
        for (let i = x; i < W; i += w - 1) c.drawImage(mist(), i, y, w, h);
        c.globalAlpha = 1;
      };
      mi(hy - 130 * k, 130 * k, 0.6, 6);
      const ps = k * (card ? 0.95 : full ? 0.8 : 0.82),
        px = card ? W * 0.5 : full ? W * 0.6 : W * 0.63;
      c.drawImage(pyr(), px - 230 * ps - mx * 8, hy + 18 * k - 330 * ps, 460 * ps, 330 * ps);
      mi(hy - 80 * k, 120 * k, 0.6, -8);
      c.fillStyle = '#22301F';
      c.fillRect(0, hy + 50 * k, W, H);
      lay(mid, H * 0.3, hy + 64 * k, 520);
      if (ec > 0) {
        const mvx = sx + (1 - ec) * sr * 2.3,
          mvy = sy - (1 - ec) * sr * 0.7;
        veil(c, W, H, 0.62 * smo((ec - 0.35) / 0.65), '#0B0A14');
        c.save();
        c.beginPath();
        c.arc(sx, sy, sr * 1.01, 0, 7);
        c.clip();
        c.fillStyle = '#0A0810';
        c.beginPath();
        c.arc(mvx, mvy, sr * 1.03, 0, 7);
        c.fill();
        c.restore();
        if (ec > 0.9) {
          const q = (ec - 0.9) * 10;
          c.save();
          c.globalCompositeOperation = 'lighter';
          c.strokeStyle = '#FFD58A';
          c.lineWidth = 3 * k;
          c.globalAlpha = q;
          c.beginPath();
          c.arc(sx, sy, sr * 1.02, 0, 7);
          c.stroke();
          for (let i = 0; i < 40; i++) {
            const a = i * 0.157 + 0.05 * Math.sin(T + i);
            c.globalAlpha = q * 0.16;
            c.lineWidth = (1 + 3 * hz(i, 3)) * k;
            c.beginPath();
            c.moveTo(sx + Math.cos(a) * sr, sy + Math.sin(a) * sr);
            c.lineTo(sx + Math.cos(a) * sr * (1.7 + 1.4 * hz(i, 4)), sy + Math.sin(a) * sr * (1.7 + 1.4 * hz(i, 4)));
            c.stroke();
          }
          c.restore();
          glow(c, sx, sy, sr * 4, '#FFB45A', 0.6 * q);
        }
      }
      const gy = card ? H * 0.98 : H * 0.97;
      c.fillStyle = '#0C130D';
      c.beginPath();
      c.moveTo(0, H);
      c.lineTo(0, gy - 30 * k);
      c.bezierCurveTo(W * 0.3, gy - 52 * k, W * 0.6, gy - 20 * k, W, gy - 40 * k);
      c.lineTo(W, H);
      c.fill();
      const s = k * (card ? 1.02 : full ? 1.28 : 0.74),
        lx = W * (card ? 0.4 : full ? 0.24 : 0.82),
        ly = gy - 26 * k;
      if (p.mode !== 'hero') {
        c.save();
        c.translate(lx - 110 * s, ly - 300 * s);
        c.scale(s, s);
        c.drawImage(lara(), 0, 0, 240, 312);
        string(c, s, !shot);
        c.restore();
      } else {
        c.save();
        c.translate(lx - 110 * s, ly - 300 * s);
        c.scale(s, s);
        c.drawImage(lara(), 0, 0, 240, 312);
        string(c, s, true);
        c.restore();
      }
      const lw = Math.max(W * 1.04, 1000 * k * 0.8);
      c.drawImage(leaves(), (W - lw) / 2 - mx * 22, H - 600 * k * (card ? 0.94 : 1.02), lw, 612 * k);
      c.fillStyle = '#FFE2A0';
      for (let i = 0; i < (SM ? 22 : 50); i++) {
        const x = ((((hz(i, 61) + T * 0.012 * (hz(i, 62) - 0.3)) % 1) + 1) % 1) * W,
          y = ((((hz(i, 63) - T * 0.02 * (0.4 + hz(i, 64))) % 1) + 1) % 1) * H;
        c.globalAlpha = (0.25 + 0.5 * hz(i, 65)) * (0.5 + 0.5 * Math.sin(T * 2 + i * 3));
        c.beginPath();
        c.arc(x, y, (0.8 + 1.6 * hz(i, 66)) * k, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
      return [lx + 96 * s, ly - 204 * s, sx, sy];
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      if (p.mode !== 'full') {
        view(c, W, H, p, 0, 0);
        if (p.mode === 'hero') {
          c.fillStyle = LG(c, 0, 0, W * 0.64, 0, [0, '#10160FF2'], [0.5, '#10160FB0'], [1, '#10160F00']);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t,
        k = H / 600;
      if (t < B) {
        const sh = t > A,
          ec = smo((t - 0.5) / (A - 0.3)),
          z = 1 + 0.05 * smo(t / B);
        c.save();
        c.translate(W / 2, H * 0.6);
        c.scale(z, z);
        c.translate(-W / 2, -H * 0.6);
        const q = view(c, W, H, p, ec, sh);
        if (sh) {
          const u = (t - A) / 0.5;
          if (u < 1.4) {
            const x = q[0] + (q[2] - q[0]) * u,
              y = q[1] + (q[3] - q[1]) * u - 60 * k * Math.sin(Math.min(1, u) * 3.14),
              a = Math.atan2(q[3] - q[1] - 60 * k * 3.14 * Math.cos(Math.min(1, u) * 3.14), q[2] - q[0]),
              r = 1 - 0.6 * Math.min(1, u);
            c.save();
            c.translate(x, y);
            c.rotate(a);
            c.scale(r, r);
            c.strokeStyle = '#FFE3AE';
            c.lineWidth = 3 * k;
            c.beginPath();
            c.moveTo(-70 * k, 0);
            c.lineTo(0, 0);
            c.stroke();
            c.globalAlpha = 0.4;
            c.lineWidth = 7 * k;
            c.beginPath();
            c.moveTo(-190 * k, 0);
            c.lineTo(-60 * k, 0);
            c.stroke();
            c.restore();
          }
        }
        c.restore();
        veil(c, W, H, 1 - t / 0.6, '#070A07');
        veil(c, W, H, smo((t - B + 0.45) / 0.45), '#FFE0A0');
      } else {
        const u = t - B,
          s2 = Math.max(W / 900, H / 600) * (1.08 - 0.05 * smo(u / 2));
        c.fillStyle = '#E8B766';
        c.fillRect(0, 0, W, H);
        c.fillStyle = LG(c, 0, 0, 0, H, [0, '#FFE9B8'], [0.5, '#C98F45'], [1, '#3A2815']);
        c.fillRect(0, 0, W, H);
        const ps = k * 0.86;
        c.globalAlpha = 0.8;
        c.drawImage(pyr(), W / 2 - 230 * ps, H * 0.66 - 330 * ps, 460 * ps, 330 * ps);
        c.globalAlpha = 1;
        c.save();
        c.translate(W / 2, H / 2);
        c.scale(s2, s2);
        c.translate(-450, -290);
        c.drawImage(cave(), 0, 0, 900, 600);
        c.restore();
        c.save();
        c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 7; i++) {
          const a = -0.6 + i * 0.2 + 0.03 * Math.sin(T * 0.6 + i);
          c.globalAlpha = 0.1 + 0.06 * Math.sin(T * 0.9 + i * 2);
          c.fillStyle = '#FFD590';
          P(c, [
            [W / 2 - 20 * k, H * 0.18],
            [W / 2 + 20 * k, H * 0.18],
            [W / 2 + Math.sin(a) * W * 0.8 + 70 * k, H * 1.05],
            [W / 2 + Math.sin(a) * W * 0.8 - 70 * k, H * 1.05],
          ]);
          c.fill();
        }
        c.restore();
        for (let i = 0; i < (SM ? 30 : 70); i++) {
          c.globalAlpha = 0.2 + 0.5 * hz(i, 71) * (0.6 + 0.4 * Math.sin(T * 1.5 + i));
          c.fillStyle = '#FFE7B8';
          c.beginPath();
          c.arc(
            ((hz(i, 72) + T * 0.008) % 1) * W,
            ((hz(i, 73) + T * 0.012) % 1) * H,
            (0.8 + 1.7 * hz(i, 74)) * k,
            0,
            7,
          );
          c.fill();
        }
        c.globalAlpha = 1;
        c.fillStyle = '#0B08045A';
        c.fillRect(0, 0, W, H);
        veil(c, W, H, 1 - u / 0.7, '#FFE0A0');
      }
      film(c, W, H, 0.7);
    };
  };
})();
