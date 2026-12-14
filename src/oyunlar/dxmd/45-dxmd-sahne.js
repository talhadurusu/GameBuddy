// ==== Deus Ex: Mankind Divided sahnesi: yagmurlu altin Prag gecesi, catida duran ajan; sonra goz icinden altin HUD; sonra ucgen kirilmasi. Birim: 600 yukseklik
const dxmdScene = (() => {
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
      const n = NZ(x * 5 + 3, y * 7, 256, 6),
        m = NZ(x * 9 + n * 2, y * 5 + 40, 256, 5),
        b = Math.exp(-Math.pow((x - 0.58) * 2.1, 2) - Math.pow((y - 1) * 2.2, 2)),
        C = ramp(
          [
            [10, 11, 14],
            [30, 27, 24],
            [74, 56, 30],
            [156, 108, 44],
            [236, 180, 86],
          ],
          Math.pow(y, 1.8) * 0.34 + b * 0.52 + (m - 0.5) * 0.34,
        );
      return C;
    }),
  );
  // uzak siluet: kuleler, kubbeler, modern bloklar, isikli pencereler
  const city = (sd, h0, h1, n, top, bot, lit) =>
    mk(1400, 360, K, g => {
      const W = 1400,
        B = 360;
      g.fillStyle = LG(g, 0, 40, 0, B, [0, top], [1, bot]);
      const win = [];
      for (let i = 0; i < n; i++) {
        const w = (W / n) * (1 + 0.5 * hz(i, sd)),
          x = (i * W) / n - 10,
          h = h0 + (h1 - h0) * Math.pow(hz(i, sd + 1), 1.5),
          y = B - h,
          q = hz(i, sd + 2);
        if (q < 0.22) {
          const c = x + w / 2,
            s = w * 0.2;
          g.fillRect(c - s, y, s * 2, h);
          P(g, [
            [c - s * 1.3, y + 1],
            [c - s * 0.8, y - h * 0.12],
            [c - s * 0.22, y - h * 0.2],
            [c, y - h * 0.46],
            [c + s * 0.22, y - h * 0.2],
            [c + s * 0.8, y - h * 0.12],
            [c + s * 1.3, y + 1],
          ]);
          g.fill();
          for (const d of [-1, 1]) {
            P(g, [
              [c + d * s * 1.2 - 3, y + 2],
              [c + d * s * 1.2, y - h * 0.2],
              [c + d * s * 1.2 + 3, y + 2],
            ]);
            g.fill();
          }
        } else if (q < 0.36) {
          const c = x + w / 2,
            s = w * 0.32;
          g.fillRect(c - s, y, s * 2, h);
          g.beginPath();
          g.moveTo(c - s, y);
          g.bezierCurveTo(c - s * 1.25, y - s * 0.7, c - s * 0.5, y - s * 1.1, c - s * 0.2, y - s * 1.4);
          g.lineTo(c, y - s * 2.2);
          g.lineTo(c + s * 0.2, y - s * 1.4);
          g.bezierCurveTo(c + s * 0.5, y - s * 1.1, c + s * 1.25, y - s * 0.7, c + s, y);
          g.fill();
        } else if (q < 0.66) {
          P(g, [
            [x, B],
            [x, y],
            [x + w * 0.5, y - w * 0.34],
            [x + w, y],
            [x + w, B],
          ]);
          g.fill();
          g.fillRect(x + w * 0.7, y - w * 0.34, w * 0.1, w * 0.4);
        } else {
          const k = hz(i, sd + 5) * w * 0.5;
          P(g, [
            [x, B],
            [x, y + k * 0.5],
            [x + w * 0.6, y - k],
            [x + w, y + k * 0.3],
            [x + w, B],
          ]);
          g.fill();
          g.fillRect(x + w * 0.58, y - k - h * 0.16, 1.6, h * 0.18);
        }
        for (let a = 0; a < w / 8 - 1; a++)
          for (let b = 1; b < h / 11; b++)
            if (hz(a * 7 + b * 31 + i * 13, sd + 9) < lit) win.push([x + 5 + a * 8, y + b * 11, hz(a + b * 3, i)]);
      }
      g.globalCompositeOperation = 'source-atop';
      win.forEach(([x, y, r]) => {
        g.fillStyle = r > 0.8 ? '#BFE0E8B0' : r > 0.3 ? '#F2B64CC8' : '#FFDF9AE0';
        g.fillRect(x, y, 3.4, 5);
      });
      const q = LG(g, 0, 120, 0, B, [0, '#D99A3A00'], [1, '#D99A3A44']);
      g.fillStyle = q;
      g.fillRect(0, 0, W, B);
    });
  const far = city(11, 60, 220, 26, '#2A241C', '#5A4426', 0.05),
    mid = city(29, 70, 190, 17, '#131317', '#2A2219', 0.16);
  // cati: korkuluk, anten, baca, buhar deligi
  const roof = mk(1100, 170, K, g => {
    g.fillStyle = LG(g, 0, 60, 0, 170, [0, '#1A1817'], [1, '#060607']);
    g.fillRect(0, 72, 1100, 98);
    g.fillStyle = '#0B0B0D';
    g.fillRect(0, 62, 1100, 12);
    g.fillStyle = '#D9A24A55';
    g.fillRect(0, 61, 1100, 1.6);
    for (let i = 0; i < 28; i++) {
      g.fillStyle = i % 2 ? '#0E0E10' : '#131315';
      g.fillRect(i * 40, 76, 38, 16);
    }
    g.fillStyle = '#0C0C0E';
    g.fillRect(60, 6, 54, 60);
    g.fillRect(52, 0, 70, 10);
    g.fillRect(150, 26, 30, 40);
    g.strokeStyle = '#0C0C0E';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(930, 64);
    g.lineTo(930, -40);
    g.moveTo(905, 0);
    g.lineTo(955, 0);
    g.moveTo(912, -18 + 36);
    g.lineTo(948, 18);
    g.stroke();
    g.fillRect(980, 24, 90, 42);
    g.fillStyle = '#D9A24A44';
    g.fillRect(980, 23, 90, 1.5);
    g.fillRect(52, -1, 70, 1.5);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = '#E7B45C16';
      g.fillRect(hz(i, 4) * 1100, 96 + hz(i, 5) * 70, 20 + hz(i, 6) * 70, 1);
    }
  });
  // ajan, arkadan-yandan: uzun ceket, kolda acilan bicak. 220x340, ayak y=332
  const man = mk(220, 340, SM ? 1.4 : 2.2, g => {
    const b = LG(g, 50, 0, 170, 0, [0, '#050506'], [0.6, '#151517'], [0.86, '#3A2F20'], [1, '#D69B45']);
    g.fillStyle = b;
    P(g, [
      [92, 206],
      [84, 260],
      [82, 318],
      [74, 330],
      [104, 331],
      [106, 300],
      [110, 250],
      [113, 214],
    ]);
    g.fill();
    P(g, [
      [112, 206],
      [120, 256],
      [128, 316],
      [126, 331],
      [156, 331],
      [148, 318],
      [142, 256],
      [138, 204],
    ]);
    g.fill();
    g.beginPath();
    g.moveTo(84, 84);
    g.bezierCurveTo(66, 92, 62, 130, 64, 168);
    g.bezierCurveTo(58, 220, 46, 262, 40, 296);
    g.lineTo(66, 302);
    g.lineTo(74, 284);
    g.lineTo(80, 306);
    g.lineTo(104, 300);
    g.lineTo(110, 236);
    g.lineTo(122, 302);
    g.lineTo(148, 306);
    g.lineTo(158, 282);
    g.lineTo(172, 292);
    g.bezierCurveTo(160, 240, 152, 206, 152, 168);
    g.bezierCurveTo(156, 128, 152, 94, 134, 84);
    g.lineTo(122, 74);
    g.lineTo(98, 74);
    g.closePath();
    g.fill();
    g.strokeStyle = '#000A';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(109, 92);
    g.lineTo(110, 236);
    g.moveTo(76, 150);
    g.quadraticCurveTo(108, 160, 146, 150);
    g.moveTo(86, 180);
    g.lineTo(74, 280);
    g.moveTo(134, 180);
    g.lineTo(148, 290);
    g.stroke();
    g.strokeStyle = '#C98F3E66';
    g.beginPath();
    g.moveTo(76, 146);
    g.quadraticCurveTo(108, 156, 146, 146);
    g.stroke();
    // omuz deseni
    g.strokeStyle = '#B88A4266';
    g.lineWidth = 0.9;
    for (let i = 0; i < 5; i++) {
      g.beginPath();
      g.moveTo(126 + i * 4, 88 + i * 2);
      g.lineTo(134 + i * 3, 112);
      g.lineTo(128 + i * 4, 132);
      g.stroke();
    }
    // sol kol sarkik, sag kol hafif acik ve bicak
    g.fillStyle = '#08080A';
    g.beginPath();
    g.moveTo(80, 88);
    g.bezierCurveTo(60, 104, 54, 140, 50, 180);
    g.lineTo(46, 206);
    g.lineTo(58, 212);
    g.lineTo(66, 184);
    g.lineTo(78, 130);
    g.fill();
    g.fillStyle = b;
    g.beginPath();
    g.moveTo(138, 88);
    g.bezierCurveTo(158, 102, 166, 132, 174, 164);
    g.lineTo(184, 188);
    g.lineTo(172, 196);
    g.lineTo(158, 168);
    g.lineTo(142, 130);
    g.fill();
    g.fillStyle = '#1B1B1E';
    g.beginPath();
    g.ellipse(180, 196, 8, 10, -0.4, 0, 7);
    g.fill();
    g.fillStyle = LG(g, 180, 190, 206, 270, [0, '#6B5128'], [0.4, '#F6D793'], [1, '#FFF3D0']);
    P(g, [
      [172, 176],
      [179, 174],
      [210, 262],
      [206, 276],
      [199, 262],
    ]);
    g.fill();
    // boyun, yuksek yaka, bas
    g.fillStyle = b;
    P(g, [
      [92, 80],
      [90, 56],
      [100, 62],
      [118, 62],
      [132, 54],
      [130, 80],
    ]);
    g.fill();
    g.beginPath();
    g.moveTo(94, 56);
    g.bezierCurveTo(88, 30, 98, 14, 114, 14);
    g.bezierCurveTo(130, 14, 136, 28, 133, 44);
    g.lineTo(130, 58);
    g.lineTo(120, 68);
    g.lineTo(102, 66);
    g.closePath();
    g.fill();
    g.fillStyle = '#050506';
    g.beginPath();
    g.moveTo(93, 50);
    g.bezierCurveTo(84, 36, 87, 20, 98, 14);
    g.bezierCurveTo(106, 7, 122, 6, 130, 13);
    g.bezierCurveTo(137, 17, 138, 26, 134, 32);
    g.bezierCurveTo(126, 25, 116, 25, 108, 31);
    g.lineTo(103, 44);
    g.closePath();
    g.fill();
    g.fillStyle = '#F2BE5E';
    P(g, [
      [124, 36],
      [136, 35],
      [134, 42],
      [126, 43],
    ]);
    g.fill();
  });
  // goz yakin plani 900x600
  const eye = mk(900, 600, SM ? 0.8 : 1.3, g => {
    g.fillStyle = LG(g, 0, 0, 900, 600, [0, '#2A1C13'], [0.5, '#6A4628'], [1, '#1A110C']);
    g.fillRect(0, 0, 900, 600);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = hz(i, 3) > 0.5 ? '#0000001E' : '#F2C08414';
      g.beginPath();
      g.arc(hz(i, 1) * 900, hz(i, 2) * 600, 1 + 2.5 * hz(i, 4), 0, 7);
      g.fill();
    }
    const lid = () => {
      g.beginPath();
      g.moveTo(170, 322);
      g.bezierCurveTo(290, 176, 560, 150, 742, 300);
      g.bezierCurveTo(600, 420, 330, 430, 170, 322);
      g.closePath();
    };
    g.save();
    lid();
    g.clip();
    g.fillStyle = LG(g, 0, 200, 0, 430, [0, '#5E554A'], [0.4, '#CFC6B6'], [1, '#8E8474']);
    g.fillRect(0, 0, 900, 600);
    const q = g.createRadialGradient(462, 290, 20, 462, 290, 122);
    q.addColorStop(0, '#1A1204');
    q.addColorStop(0.36, '#5A3C0C');
    q.addColorStop(0.7, '#D99A2C');
    q.addColorStop(0.92, '#F8D27A');
    q.addColorStop(1, '#3A2708');
    g.fillStyle = q;
    g.beginPath();
    g.arc(462, 290, 122, 0, 7);
    g.fill();
    g.strokeStyle = '#2A1B0488';
    for (let i = 0; i < 90; i++) {
      const a = i * 0.0698;
      g.lineWidth = 1 + hz(i);
      g.beginPath();
      g.moveTo(462 + Math.cos(a) * 52, 290 + Math.sin(a) * 52);
      g.lineTo(462 + Math.cos(a) * (92 + 24 * hz(i, 2)), 290 + Math.sin(a) * (92 + 24 * hz(i, 2)));
      g.stroke();
    }
    g.strokeStyle = '#FFE7A8';
    g.lineWidth = 2.4;
    for (const [r, a, b] of [
      [70, 0.2, 1.5],
      [70, 2.2, 3.6],
      [70, 4.3, 5.7],
      [100, 1, 2.4],
      [100, 3.4, 4.6],
      [100, 5.4, 6.6],
    ]) {
      g.beginPath();
      g.arc(462, 290, r, a, b);
      g.stroke();
    }
    g.fillStyle = '#050403';
    g.beginPath();
    g.arc(462, 290, 44, 0, 7);
    g.fill();
    g.fillStyle = '#FFF8E2D0';
    g.beginPath();
    g.ellipse(424, 250, 20, 12, -0.6, 0, 7);
    g.fill();
    g.fillStyle = LG(g, 0, 180, 0, 290, [0, '#000C'], [1, '#0000']);
    g.fillRect(0, 150, 900, 160);
    g.restore();
    g.strokeStyle = '#0D0805';
    g.lineWidth = 9;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(170, 322);
    g.bezierCurveTo(290, 176, 560, 150, 742, 300);
    g.stroke();
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(170, 322);
    g.bezierCurveTo(330, 430, 600, 420, 742, 300);
    g.stroke();
    for (let i = 0; i < 46; i++) {
      const u = i / 45,
        x = (1 - u) ** 3 * 170 + 3 * (1 - u) ** 2 * u * 290 + 3 * (1 - u) * u * u * 560 + u ** 3 * 742,
        y = (1 - u) ** 3 * 322 + 3 * (1 - u) ** 2 * u * 176 + 3 * (1 - u) * u * u * 150 + u ** 3 * 300;
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + (u - 0.5) * 40, y - 20, x + (u - 0.5) * 80, y - 34 - 14 * hz(i));
      g.stroke();
    }
    g.strokeStyle = '#0A0705';
    for (let i = 0; i < 130; i++) {
      const u = i / 130,
        x = 110 + u * 640,
        y = 150 - Math.sin(u * 2.5) * 76 + hz(i, 7) * 34;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, y + 14);
      g.quadraticCurveTo(x + 18, y - 4, x + 46, y - 12);
      g.stroke();
    }
    g.strokeStyle = '#0B0806';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(770, 210);
    g.lineTo(812, 300);
    g.lineTo(786, 392);
    g.stroke();
    g.strokeStyle = '#D9A24A';
    g.lineWidth = 1.6;
    g.stroke();
  });
  const tri = (c, x, y, r, a, f, s) => {
    c.beginPath();
    for (let i = 0; i < 3; i++) {
      const q = a + i * 2.0944;
      i ? c.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r) : c.moveTo(x + Math.cos(q) * r, y + Math.sin(q) * r);
    }
    c.closePath();
    if (f) {
      c.fillStyle = f;
      c.fill();
    }
    if (s) {
      c.strokeStyle = s;
      c.stroke();
    }
  };
  prep(sky, far, mid, roof, man, eye);
  const A = 2.2,
    B = 3.75;
  return () => {
    let T = 3,
      mx = 0;
    const town = (c, W, H, p, z) => {
      const card = p.mode === 'card',
        full = p.mode === 'full',
        pt = H > W,
        k = H / 600,
        hy = H * (card ? 0.82 : 0.84);
      c.drawImage(sky(), 0, 0, W, H);
      glow(c, W * 0.58, hy * 0.9, H * 0.6, '#E9A640', 0.36);
      c.save();
      c.translate(W * 0.5, hy);
      c.scale(z, z);
      c.translate(-W * 0.5, -hy);
      const lay = (o, w0, h0, s, sp, off, y) => {
        const w = w0 * s * k,
          h = h0 * s * k,
          o0 = -(((((T * 1.2 + mx * 30) * sp + off) * k) % w) + w) % w;
        for (let x = o0 - w * (z > 1); x < W * 1.2; x += w - 1) c.drawImage(o(), x, y - h, w, h);
      };
      lay(far, 1400, 360, 0.9, 0.12, 180, hy - 20 * k);
      c.globalAlpha = 0.5;
      for (let i = 0; i < 4; i++)
        c.drawImage(
          dustPuff(),
          (((hz(i, 8) + T * 0.006) % 1.3) - 0.2) * W,
          hy - 150 * k - i * 12 * k,
          W * 0.6,
          120 * k,
        );
      c.globalAlpha = 1;
      lay(mid, 1400, 360, 1, 0.3, 620, hy + 20 * k);
      // gezen isildak ve uzakta dronlar
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        const x = W * (0.3 + i * 0.46),
          a = -1.57 + Math.sin(T * 0.35 + i * 2) * 0.5;
        c.fillStyle = LG(
          c,
          x,
          hy,
          x + Math.cos(a) * H * 0.9,
          hy + Math.sin(a) * H * 0.9,
          [0, '#F6C66A3C'],
          [1, '#F6C66A00'],
        );
        P(c, [
          [x, hy],
          [x + Math.cos(a - 0.05) * H, hy + Math.sin(a - 0.05) * H],
          [x + Math.cos(a + 0.05) * H, hy + Math.sin(a + 0.05) * H],
        ]);
        c.fill();
      }
      c.restore();
      for (let i = 0; i < 3; i++) {
        const x = (((hz(i, 20) + T * 0.02 * (1 + i * 0.3)) % 1.2) - 0.1) * W,
          y = hy * (0.28 + 0.14 * i) + Math.sin(T + i) * 5 * k;
        c.fillStyle = '#08080A';
        c.fillRect(x - 6 * k, y, 12 * k, 2.4 * k);
        if ((T * 2 + i) % 1 < 0.3) glow(c, x, y, 16 * k, i % 2 ? '#FF5A3A' : '#FFD27A', 0.9);
      }
      c.restore();
      const rw = 1100 * k * (card ? 0.8 : 1),
        ry = H - 150 * k * (card ? 0.62 : 1);
      c.drawImage(roof(), 0, 0, 1100 * K, 170 * K, (W - rw) / 2, ry - 12 * k, rw, 170 * k);
      if (rw < W) {
        c.fillStyle = '#0A0A0B';
        c.fillRect(0, ry + 50 * k, W, H);
        c.drawImage(roof(), (W - rw) / 2 - rw + 1, ry - 12 * k, rw, 170 * k);
        c.drawImage(roof(), (W + rw) / 2 - 1, ry - 12 * k, rw, 170 * k);
      }
      const s = k * (card ? 0.72 : full ? (pt ? 0.86 : 1.04) : 0.66),
        fx = W * (card ? 0.5 : full ? 0.5 : 0.72),
        fy = H - (card ? 18 : full ? 28 : 22) * k;
      c.drawImage(man(), fx - 110 * s, fy - 332 * s, 220 * s, 340 * s);
      glow(c, fx + 90 * s, fy - 110 * s, 60 * s, '#FFD98A', 0.35 + 0.15 * Math.sin(T * 2));
      // yagmur
      c.save();
      c.strokeStyle = '#F0D2A0';
      c.lineWidth = 1;
      c.globalAlpha = 0.2;
      c.beginPath();
      for (let i = 0; i < (card ? 50 : SM ? 110 : 220); i++) {
        const v = 0.8 + hz(i, 31) * 0.9,
          x = ((hz(i, 32) + T * 0.05) % 1) * W * 1.1,
          y = ((hz(i, 33) + T * v * 1.3) % 1) * H;
        c.moveTo(x, y);
        c.lineTo(x - 3 * k, y + 17 * k * v);
      }
      c.stroke();
      c.restore();
    };
    const look = (c, W, H, t) => {
      const s = Math.max(W / 900, H / 600) * (1.04 + t * 0.5),
        pt = H > W,
        cx = 462,
        cy = 290;
      c.save();
      c.translate(W / 2, H / 2);
      c.scale(s, s);
      c.translate(-cx, -cy);
      c.drawImage(eye(), 0, 0, 900, 600);
      const u = smo(t / 0.5);
      c.globalCompositeOperation = 'lighter';
      glow(c, cx, cy, 170, '#FFC24A', 0.35 * u + 0.2 * Math.sin(t * 9));
      c.strokeStyle = '#FFD98A';
      c.lineWidth = 1.2;
      for (let i = 0; i < 4; i++) {
        c.globalAlpha = u * (0.9 - i * 0.16);
        const r = (58 + i * 22) * (1.7 - 0.7 * u),
          a = T * (i % 2 ? 1.4 : -1) + i;
        c.beginPath();
        c.arc(cx, cy, r, a, a + 1.6 + i * 0.5);
        c.stroke();
        c.beginPath();
        c.arc(cx, cy, r, a + 3.1, a + 4 + i * 0.3);
        c.stroke();
      }
      c.restore();
      // altin HUD ucgenleri
      const k = H / 600;
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.lineWidth = 1.3 * k;
      for (let i = 0; i < 14; i++) {
        const q = smo((t - 0.35 - i * 0.04) / 0.3);
        if (q <= 0) continue;
        const a = i * 0.449,
          r = (pt ? 180 : 260) * k + (i % 3) * 34 * k;
        c.globalAlpha = q * 0.8;
        tri(
          c,
          W / 2 + Math.cos(a) * r * (pt ? 0.8 : 1.4),
          H / 2 + Math.sin(a) * r * (pt ? 1.5 : 0.8),
          (16 + (i % 4) * 9) * k * (2 - q),
          a + T * 0.4,
          i % 3 ? null : '#F2B64C30',
          '#F2C46A',
        );
      }
      c.restore();
      veil(c, W, H, 0.25 * (1 - u), '#000');
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      if (p.mode !== 'full') {
        town(c, W, H, p, 1);
        if (p.mode === 'hero') {
          c.fillStyle = LG(c, 0, 0, W * 0.66, 0, [0, '#0B0A09F2'], [0.5, '#0B0A09B0'], [1, '#0B0A0900']);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t,
        k = H / 600;
      if (t < A) {
        town(c, W, H, p, 1 + 0.1 * smo(t / A));
        veil(c, W, H, 1 - t / 0.5, '#050505');
        if (t > 1.1 && t < 1.25) veil(c, W, H, 0.35, '#FFE2A8');
        veil(c, W, H, (t - A + 0.12) / 0.12, '#050505');
      } else if (t < B) {
        look(c, W, H, t - A);
        veil(c, W, H, 1 - (t - A) / 0.2, '#050505');
        veil(c, W, H, (t - B + 0.1) / 0.1, '#FFD98A');
      } else {
        const u = t - B;
        c.fillStyle = '#070605';
        c.fillRect(0, 0, W, H);
        c.globalAlpha = 0.45 * smo(u / 1.2);
        town(c, W, H, { ...p }, 1.12);
        c.globalAlpha = 1;
        veil(c, W, H, 0.5, '#070605');
        glow(c, W / 2, H * 0.5, H * 0.7, '#E9A640', 0.3 + 0.4 * Math.exp(-u * 3));
        const n = SM ? 46 : 80;
        for (let i = 0; i < n; i++) {
          const a = hz(i, 41) * 6.283,
            v = 0.25 + hz(i, 42) * 0.9,
            e = 1 - Math.exp(-u * 2.2 * v),
            r = e * Math.max(W, H) * 0.75 * v + 30 * k,
            x = W / 2 + Math.cos(a) * r,
            y = H * 0.5 + Math.sin(a) * r * 0.75,
            z = (8 + hz(i, 43) * 46) * k * (1 - 0.3 * e);
          c.globalAlpha = 0.9 - 0.35 * e;
          c.lineWidth = 1;
          tri(
            c,
            x,
            y,
            z,
            a * 3 + u * (hz(i, 44) - 0.5) * 2,
            i % 4 === 0 ? '#F2B64C' : i % 4 === 1 ? '#8A6226' : i % 4 === 2 ? '#17130D' : '#D9A24A30',
            i % 4 > 1 ? '#F2C46A88' : null,
          );
        }
        c.globalAlpha = 1;
        veil(c, W, H, 1 - u / 0.35, '#FFE2A8');
      }
      film(c, W, H, 0.8);
    };
  };
})();
