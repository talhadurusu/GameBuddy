// ==== Schedule I sahnesi: aksam ustu sahil kasabasi; kaykayli bir siluet yoldan gecer, sokak isiklari ve motel tabelasi yanar, polis arabasi arkadan gelir; saat 4:00'e atar, gokten para yagar. Birim: 600 yukseklik
const sch1Scene = (() => {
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
    R = (g, x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    };
  const gok = (a, sd) =>
    once(() =>
      pix(260, 150, (x, y) => {
        const n = NZ(x * 4, y * 9 + sd, 256, 5),
          m = NZ(x * 9 + n * 2, y * 16 + sd, 256, 5),
          b = ramp(a, Math.pow(y, 1.15)),
          k = cl1((n * 0.6 + m * 0.5 - 0.5) * 3.4) * cl1(1.25 - Math.abs(y - 0.5) * 1.6),
          l = [255, 188, 140].map((v, i) => v * 0.75 + b[i] * 0.3);
        return b.map((v, i) => v + (Math.min(255, l[i]) - v) * k * 0.6);
      }),
    );
  const gun = gok(
      [
        [40, 66, 122],
        [96, 104, 158],
        [218, 130, 132],
        [255, 178, 112],
        [255, 214, 150],
      ],
      3,
    ),
    gece = once(() =>
      pix(260, 150, (x, y) => {
        const n = NZ(x * 5, y * 9 + 7, 256, 5),
          b = ramp(
            [
              [8, 12, 34],
              [18, 26, 62],
              [44, 46, 96],
              [92, 66, 116],
            ],
            Math.pow(y, 1.3),
          );
        return b.map(v => v + (n - 0.5) * 22);
      }),
    );
  // tepeler ve cam agaclari 1400x260
  const tepe = mk(1400, 260, SM ? 0.8 : 1.2, g => {
    [
      [150, 64, '#4A4A78', 1],
      [190, 46, '#30365C', 2],
    ].forEach(([y, a, c, s]) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, 260);
      for (let x = 0; x <= 1400; x += 10) {
        const u = (x / 1400) * 6.283;
        g.lineTo(x, y - a * (0.5 * Math.sin(u * 2 + s) + 0.3 * Math.sin(u * 5 + s * 2) + 0.2 * Math.sin(u * 9)));
      }
      g.lineTo(1400, 260);
      g.fill();
      for (let i = 0; i < 90 * s; i++) {
        const x = hz(i, s) * 1400,
          u = (x / 1400) * 6.283,
          b = y - a * (0.5 * Math.sin(u * 2 + s) + 0.3 * Math.sin(u * 5 + s * 2) + 0.2 * Math.sin(u * 9)) + 6,
          h = (14 + 20 * hz(i, s + 3)) * (0.7 + 0.4 * s);
        for (let q = 0; q < 3; q++)
          (P(g, [
            [x - h * 0.28 + q * 2, b - h * 0.25 * q],
            [x, b - h * (0.55 + 0.2 * q)],
            [x + h * 0.28 - q * 2, b - h * 0.25 * q],
          ]),
            g.fill());
      }
    });
  });
  // kasaba 1800x330: ev, motel, dukkan, karavan; W = yanan pencereler
  const kasaba = gc =>
    mk(1800, 330, SM ? 0.9 : 1.5, g => {
      const cam = (x, y, w, h, i) => {
          const on = gc && hz(i, 9) > 0.25;
          g.save();
          if (on) {
            g.shadowColor = '#FFC56A';
            g.shadowBlur = 12;
          }
          R(g, x, y, w, h, on ? '#FFD58C' : gc ? '#1A2240' : '#6C86AE');
          g.restore();
          R(g, x + w / 2 - 1, y, 2, h, '#0005');
          if (!on)
            (P(g, [
              [x, y],
              [x + w * 0.6, y],
              [x, y + h * 0.7],
            ]),
              (g.fillStyle = '#fff2'),
              g.fill());
        },
        c = h => {
          if (!gc) return h;
          const n = parseInt(h.slice(1), 16);
          return `rgb(${[(n >> 16) * 0.4, ((n >> 8) & 255) * 0.42, (n & 255) * 0.62].map(Math.floor)})`;
        };
      // ev 1
      R(g, 40, 170, 220, 160, c('#D98E6C'));
      for (let y = 178; y < 330; y += 10) R(g, 40, y, 220, 1.5, '#0002');
      g.fillStyle = c('#5A3F4C');
      P(g, [
        [20, 172],
        [150, 92],
        [280, 172],
      ]);
      g.fill();
      R(g, 206, 96, 22, 50, c('#8A5548'));
      R(g, 126, 238, 44, 92, c('#3D5A73'));
      g.fillStyle = c('#E8C37A');
      g.beginPath();
      g.arc(162, 286, 3, 0, 7);
      g.fill();
      cam(62, 206, 44, 44, 1);
      cam(190, 206, 44, 44, 2);
      R(g, 118, 232, 60, 6, c('#F1E2C8'));
      // motel
      R(g, 330, 130, 420, 200, c('#6FB1AE'));
      R(g, 318, 118, 444, 16, c('#F1E2C8'));
      R(g, 330, 226, 420, 8, c('#F1E2C8'));
      for (let i = 0; i < 6; i++) {
        const x = 346 + i * 68;
        R(g, x, 150, 24, 72, c('#C9554E'));
        cam(x + 30, 156, 28, 30, 10 + i);
        R(g, x, 250, 24, 80, c('#C9554E'));
        cam(x + 30, 258, 28, 30, 20 + i);
      }
      for (let x = 330; x <= 750; x += 14) R(g, x, 206, 2, 22, c('#F1E2C8'));
      R(g, 330, 204, 420, 3, c('#F1E2C8'));
      // dukkan
      R(g, 830, 150, 260, 180, c('#C7A66A'));
      R(g, 820, 138, 280, 16, c('#7A4B3A'));
      R(g, 850, 206, 150, 86, gc ? '#FFDD9A' : c('#8FB2C9'));
      if (gc) {
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.restore();
      }
      for (let i = 0; i < 4; i++) R(g, 850 + i * 50 - 1, 206, 3, 86, c('#4A3A35'));
      for (let i = 0; i < 9; i++)
        R(
          g,
          860 + i * 15,
          262 - 18 * hz(i, 4),
          10,
          30 + 18 * hz(i, 4),
          c(['#C9554E', '#3F7D8C', '#E8C37A', '#6B8F4E'][i % 4]),
        );
      R(g, 1022, 212, 46, 118, c('#4A3A35'));
      cam(1028, 220, 34, 50, 31);
      for (let i = 0; i < 10; i++) {
        g.fillStyle = c(i % 2 ? '#F4EBDC' : '#C9554E');
        P(g, [
          [840 + i * 24, 176],
          [864 + i * 24, 176],
          [868 + i * 24.5, 204],
          [842 + i * 24.5, 204],
        ]);
        g.fill();
      }
      R(g, 880, 96, 120, 38, c('#3F4F6E'));
      g.fillStyle = gc ? '#9EF0FF' : '#E8EEF4';
      g.font = '700 21px "Segoe UI",sans-serif';
      g.textAlign = 'center';
      g.fillText('GAS-MART', 940, 122);
      // karavan
      R(g, 1180, 212, 230, 86, c('#EDE4D0'));
      g.beginPath();
      g.roundRect(1176, 200, 238, 96, 16);
      g.fillStyle = c('#EDE4D0');
      g.fill();
      R(g, 1176, 246, 238, 10, c('#D98E3C'));
      R(g, 1176, 260, 238, 5, c('#8A4F3A'));
      cam(1196, 214, 46, 26, 40);
      cam(1330, 214, 60, 26, 41);
      R(g, 1270, 214, 34, 80, c('#B8AE9A'));
      g.fillStyle = gc ? '#0A0D18' : '#22222C';
      for (const x of [1216, 1372]) {
        g.beginPath();
        g.arc(x, 300, 20, 0, 7);
        g.fill();
      }
      // ev 2
      R(g, 1500, 176, 240, 154, c('#7E8FB8'));
      g.fillStyle = c('#3F3C58');
      P(g, [
        [1480, 180],
        [1530, 112],
        [1710, 112],
        [1760, 180],
      ]);
      g.fill();
      R(g, 1596, 236, 46, 94, c('#E0A64C'));
      cam(1520, 206, 52, 42, 50);
      cam(1664, 206, 52, 42, 51);
      for (const [x, h] of [
        [296, 120],
        [792, 150],
        [1136, 130],
        [1452, 160],
        [1782, 130],
      ]) {
        R(g, x - 4, 330 - h * 0.3, 8, h * 0.3, c('#4A3328'));
        g.fillStyle = c('#2F5E4C');
        for (let q = 0; q < 4; q++) {
          P(g, [
            [x - 34 + q * 6, 330 - h * (0.2 + 0.18 * q)],
            [x, 330 - h * (0.52 + 0.17 * q)],
            [x + 34 - q * 6, 330 - h * (0.2 + 0.18 * q)],
          ]);
          g.fill();
        }
      }
    });
  const tg = kasaba(0),
    tn = kasaba(1);
  // polis arabasi 260x100, yon saga
  const araba = mk(270, 104, SM ? 1.2 : 2, g => {
    g.fillStyle = '#12151F';
    g.beginPath();
    g.moveTo(8, 74);
    g.lineTo(10, 50);
    g.lineTo(58, 44);
    g.lineTo(88, 18);
    g.lineTo(168, 18);
    g.lineTo(200, 44);
    g.lineTo(256, 54);
    g.lineTo(262, 76);
    g.closePath();
    g.fill();
    R(g, 92, 46, 86, 32, '#E9EDF2');
    g.fillStyle = '#7FA3BF';
    P(g, [
      [68, 44],
      [92, 23],
      [124, 23],
      [124, 44],
    ]);
    g.fill();
    P(g, [
      [130, 44],
      [130, 23],
      [164, 23],
      [190, 44],
    ]);
    g.fill();
    R(g, 118, 10, 34, 8, '#2A2E3A');
    g.fillStyle = '#12151F';
    g.font = '700 15px "Segoe UI",sans-serif';
    g.textAlign = 'center';
    g.fillText('POLICE', 135, 67);
    R(g, 8, 74, 254, 6, '#05070C');
    for (const x of [58, 212]) {
      g.fillStyle = '#05060A';
      g.beginPath();
      g.arc(x, 78, 20, 0, 7);
      g.fill();
      g.fillStyle = '#9AA3B0';
      g.beginPath();
      g.arc(x, 78, 9, 0, 7);
      g.fill();
    }
    R(g, 252, 54, 10, 9, '#FFF3C9');
    R(g, 8, 52, 7, 10, '#E0483C');
  });
  // kaykayci 170x260; ayak (85,236); saga bakar
  const kay = mk(170, 264, SM ? 1.4 : 2.4, g => {
    const O = '#171A26',
      K = LG(g, 40, 0, 130, 0, [0, '#1E5E84'], [0.55, '#3AA7DC'], [1, '#8FDCFF']);
    g.lineJoin = g.lineCap = 'round';
    const bac = (a, w, c) => {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      a.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.stroke();
    };
    bac(
      [
        [74, 158],
        [58, 194],
        [46, 228],
      ],
      22,
      '#1D2740',
    );
    bac(
      [
        [92, 158],
        [112, 188],
        [116, 228],
      ],
      22,
      '#2B3A5C',
    );
    R(g, 30, 226, 34, 12, '#F2F2EE');
    R(g, 104, 226, 36, 12, '#F2F2EE');
    R(g, 30, 235, 34, 4, '#C9554E');
    R(g, 104, 235, 36, 4, '#C9554E');
    bac(
      [
        [66, 100],
        [34, 124],
        [18, 104],
      ],
      18,
      '#1E5E84',
    );
    g.fillStyle = K;
    g.beginPath();
    g.moveTo(58, 84);
    g.quadraticCurveTo(84, 72, 110, 86);
    g.lineTo(114, 164);
    g.quadraticCurveTo(84, 174, 56, 164);
    g.closePath();
    g.fill();
    g.fillStyle = '#0003';
    g.beginPath();
    g.roundRect(70, 132, 32, 22, 6);
    g.fill();
    bac(
      [
        [104, 100],
        [132, 126],
        [152, 112],
      ],
      18,
      '#3AA7DC',
    );
    g.fillStyle = '#E9B48C';
    for (const [x, y] of [
      [16, 102],
      [155, 110],
    ]) {
      g.beginPath();
      g.arc(x, y, 9, 0, 7);
      g.fill();
    }
    // sirt cantasi
    g.fillStyle = '#C9554E';
    g.beginPath();
    g.roundRect(38, 88, 28, 56, 9);
    g.fill();
    g.fillStyle = '#8E342F';
    g.fillRect(40, 116, 24, 4);
    g.fillStyle = '#E9B48C';
    g.beginPath();
    g.roundRect(66, 28, 48, 52, [18, 18, 20, 20]);
    g.fill();
    g.beginPath();
    g.arc(116, 58, 6, 0, 7);
    g.fill();
    g.fillStyle = O;
    g.beginPath();
    g.ellipse(96, 50, 4, 6, 0, 0, 7);
    g.ellipse(110, 50, 3.4, 6, 0, 0, 7);
    g.fill();
    g.strokeStyle = O;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(101, 62, 8, 0.5, 2.2);
    g.stroke();
    g.beginPath();
    g.moveTo(89, 39);
    g.lineTo(99, 40);
    g.stroke();
    g.fillStyle = '#2A2F44';
    g.beginPath();
    g.moveTo(62, 40);
    g.bezierCurveTo(60, 6, 118, 4, 117, 36);
    g.lineTo(138, 38);
    g.lineTo(136, 44);
    g.lineTo(62, 44);
    g.closePath();
    g.fill();
    g.fillStyle = '#FFC56A';
    g.beginPath();
    g.arc(96, 24, 6, 0, 7);
    g.fill();
    g.fillStyle = '#B4743C';
    g.beginPath();
    g.moveTo(8, 232);
    g.quadraticCurveTo(14, 240, 26, 240);
    g.lineTo(144, 240);
    g.quadraticCurveTo(156, 240, 162, 231);
    g.lineTo(162, 237);
    g.quadraticCurveTo(156, 247, 144, 247);
    g.lineTo(26, 247);
    g.quadraticCurveTo(12, 247, 8, 238);
    g.closePath();
    g.fill();
    g.fillStyle = '#FFE08A';
    for (const x of [40, 130]) {
      g.beginPath();
      g.arc(x, 252, 7, 0, 7);
      g.fill();
    }
    g.fillStyle = '#8A6A2A';
    for (const x of [40, 130]) {
      g.beginPath();
      g.arc(x, 252, 2.6, 0, 7);
      g.fill();
    }
  });
  const para = mk(96, 46, SM ? 1 : 2, g => {
    R(g, 0, 0, 96, 46, '#7FC08A');
    R(g, 4, 4, 88, 38, '#A9DDB0');
    R(g, 7, 7, 82, 32, '#7FC08A');
    g.fillStyle = '#DDF3DF';
    g.beginPath();
    g.ellipse(48, 23, 15, 13, 0, 0, 7);
    g.fill();
    g.fillStyle = '#3E7F52';
    g.font = '700 20px "Segoe UI",sans-serif';
    g.textAlign = 'center';
    g.fillText('$', 48, 30);
    g.font = '700 10px "Segoe UI",sans-serif';
    g.fillText('100', 18, 17);
    g.fillText('100', 78, 37);
  });
  prep(gun, gece, tepe, tg, tn, araba, kay, para);
  const G = 3.35,
    B = 3.95;
  return () => {
    let T = 4,
      mx = 0;
    const view = (c, W, H, p, t) => {
      const card = p.mode === 'card',
        full = p.mode === 'full',
        k = H / 600,
        n = full ? smo((t - 0.5) / 2.1) : 0.42,
        sp = full ? T * 190 : T * 34,
        yl = H * 0.83;
      c.drawImage(gun(), 0, 0, W, H * 0.8);
      c.globalAlpha = n;
      c.drawImage(gece(), 0, 0, W, H * 0.8);
      c.globalAlpha = 1;
      for (let i = 0; i < 70; i++) {
        const a = cl1(n * 1.6 - 0.5) * (0.4 + 0.6 * Math.abs(Math.sin(T + i)));
        if (a <= 0) break;
        c.globalAlpha = a;
        c.fillStyle = '#fff';
        c.fillRect(hz(i, 3) * W, hz(i, 4) * H * 0.42, 1.5 * k, 1.5 * k);
      }
      c.globalAlpha = 1;
      const sx = W * (card ? 0.7 : 0.74),
        sy = H * (0.4 + 0.34 * n);
      glow(c, sx, sy, 190 * k, '#FFB070', 0.9 * (1 - n * 0.75));
      c.fillStyle = '#FFE9BE';
      c.globalAlpha = 1 - n * 0.4;
      c.beginPath();
      c.arc(sx, sy, 36 * k, 0, 7);
      c.fill();
      c.globalAlpha = 1;
      const lay = (o, w, h, y, f, al = 1) => {
        const x = -(((f * k - mx * 10 * k) % (w * k)) + w * k) % (w * k);
        c.globalAlpha = al;
        for (let i = x; i < W; i += w * k - 0.5) c.drawImage(o(), i, y - h * k, w * k, h * k);
        c.globalAlpha = 1;
      };
      lay(tepe, 1400, 260, H * 0.72, sp * 0.08);
      veil(c, W, H * 0.72, n * 0.28, '#0C1230');
      // deniz seridi
      c.fillStyle = LG(c, 0, H * 0.66, 0, H * 0.76, [0, '#E79A86'], [1, '#4C5F92']);
      c.fillRect(0, H * 0.665, W, H * 0.1);
      c.fillStyle = '#10183C';
      c.globalAlpha = n * 0.75;
      c.fillRect(0, H * 0.665, W, H * 0.1);
      c.globalAlpha = 0.5;
      c.fillStyle = '#FFE0B0';
      for (let i = 0; i < 26; i++)
        c.fillRect(
          sx + (hz(i, 2) - 0.5) * 150 * k,
          H * (0.67 + 0.09 * hz(i, 5)),
          (8 + 26 * hz(i, Math.floor(T * 3))) * k,
          1.4 * k,
        );
      c.globalAlpha = 1;
      const ts = full ? 1.04 : 0.98;
      lay(tg, 1800 * ts, 330 * ts, H * 0.775, sp * 0.42 + (card ? 700 : full ? 620 : 560));
      lay(tn, 1800 * ts, 330 * ts, H * 0.775, sp * 0.42 + (card ? 700 : full ? 620 : 560), cl1(n * 1.5 - 0.2));
      // motel tabelasi
      const w = 1800 * ts * k,
        off = -((((sp * 0.42 + (card ? 700 : full ? 620 : 560)) * k - mx * 10 * k) % w) + w) % w;
      for (let i = off; i < W; i += w) {
        const x = i + 770 * ts * k,
          y = H * 0.775 - 330 * ts * k;
        c.fillStyle = '#1B2036';
        c.fillRect(x - 3 * k, y + 40 * k, 7 * k, 290 * ts * k);
        const on = n > 0.35 && hz(Math.floor(T * 13), 5) > 0.12;
        c.fillStyle = '#241B3A';
        c.beginPath();
        c.roundRect(x - 58 * k, y - 14 * k, 116 * k, 64 * k, 10 * k);
        c.fill();
        if (on) glow(c, x, y + 18 * k, 120 * k, '#FF5C8A', 0.55);
        c.strokeStyle = on ? '#FF8FB0' : '#6B4A63';
        c.lineWidth = 3 * k;
        c.stroke();
        c.fillStyle = on ? '#FFE3EC' : '#8D7288';
        c.font = `700 ${27 * k}px "Segoe UI",sans-serif`;
        c.textAlign = 'center';
        c.fillText('MOTEL', x, y + 28 * k);
      }
      // kaldirim ve yol
      c.fillStyle = LG(
        c,
        0,
        H * 0.77,
        0,
        yl,
        [0, n > 0.5 ? '#3D4262' : '#9C8E92'],
        [1, n > 0.5 ? '#2E3250' : '#83777E'],
      );
      c.fillRect(0, H * 0.772, W, yl - H * 0.772);
      c.fillStyle = n > 0.5 ? '#565B7E' : '#B9ABA8';
      c.fillRect(0, yl - 4 * k, W, 5 * k);
      c.fillStyle = LG(c, 0, yl, 0, H, [0, '#31334A'], [1, '#191B2B']);
      c.fillRect(0, yl + 1 * k, W, H);
      c.fillStyle = '#E7C46A';
      const ds = 150 * k,
        o = -((sp * k) % ds);
      for (let x = o; x < W; x += ds) {
        P(c, [
          [x, H * 0.925],
          [x + 78 * k, H * 0.925],
          [x + 70 * k, H * 0.937],
          [x - 10 * k, H * 0.937],
        ]);
        c.fill();
      }
      // sokak lambalari
      const ls = 430 * k,
        lo = -((sp * 0.8 * k) % ls);
      for (let x = lo - ls; x < W + ls; x += ls) {
        const X = x + ls * 0.5;
        c.strokeStyle = '#1A1E33';
        c.lineWidth = 6 * k;
        c.beginPath();
        c.moveTo(X, yl);
        c.lineTo(X, yl - 250 * k);
        c.quadraticCurveTo(X, yl - 276 * k, X + 46 * k, yl - 274 * k);
        c.stroke();
        const a = cl1((n - 0.3) * 4);
        if (a > 0) {
          c.save();
          c.globalCompositeOperation = 'lighter';
          c.globalAlpha = a * 0.3;
          c.fillStyle = LG(c, 0, yl - 270 * k, 0, yl + 30 * k, [0, '#FFD28A'], [1, '#FFD28A00']);
          P(c, [
            [X + 38 * k, yl - 270 * k],
            [X + 62 * k, yl - 270 * k],
            [X + 140 * k, yl + 30 * k],
            [X - 40 * k, yl + 30 * k],
          ]);
          c.fill();
          c.restore();
          glow(c, X + 50 * k, yl - 268 * k, 50 * k, '#FFD28A', a);
        }
      }
      // polis
      if (full && t > 1.5) {
        const x = -280 * k + W * 0.36 * smo((t - 1.5) / 1.5),
          y = H * 0.865,
          f = Math.floor(T * 7) % 2,
          q = 1.15 * k;
        glow(c, x + (120 + (f ? -14 : 14)) * q, y - 92 * q, 230 * k, f ? '#FF3048' : '#3A7BFF', 0.9);
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = 0.3;
        c.fillStyle = LG(c, x + 250 * q, 0, x + 640 * q, 0, [0, '#FFF0C0'], [1, '#FFF0C000']);
        P(c, [
          [x + 250 * q, y - 44 * q],
          [x + 640 * q, y - 90 * q],
          [x + 640 * q, y + 40 * q],
          [x + 250 * q, y - 34 * q],
        ]);
        c.fill();
        c.restore();
        c.drawImage(araba(), x, y - 96 * q, 270 * q, 104 * q);
        c.fillStyle = f ? '#FF3048' : '#3A7BFF';
        c.fillRect(x + (f ? 118 : 135) * q, y - (96 - 9) * q, 17 * q, 9 * q);
      }
      // kaykayci
      if (p.mode !== 'hero' || W > 560) {
        const s = k * (card ? 1.18 : 1.22),
          x = full ? W * (-0.12 + 0.62 * smo(t / 1.2) + 0.1 * smo((t - 1.2) / 2.2)) : W * (card ? 0.42 : 0.7),
          hop = full ? Math.max(0, Math.sin(cl1((t - 2.35) / 0.62) * 3.1416)) * 92 * k : 0,
          y = H * 0.955 - hop - Math.abs(Math.sin(T * 3)) * 2 * k,
          r = full ? -0.28 * Math.sin(cl1((t - 2.35) / 0.62) * 6.283) * 0.9 : 0.03 * Math.sin(T * 1.3);
        c.fillStyle = '#0006';
        c.beginPath();
        c.ellipse(x, H * 0.958, 78 * s * (1 - hop / (300 * k)), 8 * s, 0, 0, 7);
        c.fill();
        c.save();
        c.translate(x, y);
        c.rotate(r);
        c.scale(s, s);
        c.drawImage(kay(), -85, -258, 170, 264);
        c.restore();
        if (full) {
          c.strokeStyle = '#FFFFFF66';
          c.lineWidth = 2 * k;
          for (let i = 0; i < 5; i++) {
            const a = x - (130 + 70 * hz(i, Math.floor(T * 12))) * k,
              b = y - (30 + i * 42) * k;
            c.beginPath();
            c.moveTo(a, b);
            c.lineTo(a - (50 + 60 * hz(i, 3)) * k, b);
            c.stroke();
          }
        }
      }
      if (!full) saat(c, W, H, p, n);
    };
    const saat = (c, W, H, p, n) => {
      const card = p.mode === 'card',
        full = p.mode === 'full',
        k = H / 600;
      const m = full ? 16 * 60 + n * 12 * 60 : 21 * 60 + (Math.floor(T) % 60),
        hh = Math.floor(m / 60) % 24,
        mm = Math.floor((m % 60) / 5) * 5,
        w = card ? 104 : 128,
        x = W - (w + 18) * k,
        y = card ? 18 * k : p.mode === 'hero' ? H - 60 * k : 22 * k;
      if (p.mode !== 'hero') {
        c.fillStyle = '#0D1226CC';
        c.beginPath();
        c.roundRect(x, y, w * k, 40 * k, 12 * k);
        c.fill();
        c.fillStyle = '#BFE8FF';
        c.font = `600 ${22 * k}px "Segoe UI",sans-serif`;
        c.textAlign = 'center';
        c.fillText(String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'), x + (w * k) / 2, y + 28 * k);
      }
    };
    const yag = (c, W, H, u, n, a) => {
      const k = H / 600;
      for (let i = 0; i < n; i++) {
        const z = 0.5 + 0.9 * hz(i, 11),
          v = (200 + 170 * hz(i, 2)) * z * k,
          y = ((hz(i, 3) * 1.3 * H + u * v) % (H * 1.3)) - H * 0.15,
          x = hz(i, 4) * W + Math.sin(u * 2 + i) * 26 * k,
          f = Math.cos(u * (3 + 3 * hz(i, 5)) + i * 2);
        c.save();
        c.translate(x, y);
        c.rotate(hz(i, 6) * 6 + u * 0.7 * (i % 2 ? 1 : -1));
        c.scale(z * k * 0.95, z * k * 0.95 * (Math.abs(f) < 0.12 ? 0.12 : f));
        c.globalAlpha = a * (0.55 + (0.45 * z) / 1.4);
        c.drawImage(para(), -48, -23, 96, 46);
        c.restore();
      }
      c.globalAlpha = 1;
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      if (p.mode !== 'full') {
        view(c, W, H, p, 0);
        if (p.mode === 'hero') {
          c.fillStyle = LG(c, 0, 0, W * 0.64, 0, [0, '#10142AF4'], [0.5, '#10142AB0'], [1, '#10142A00']);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t,
        k = H / 600;
      if (t < B) {
        const z = 1.02 + 0.1 * smo((t - 1.6) / 1.8);
        c.save();
        c.translate(W * 0.46, H * 0.8);
        c.scale(z, z);
        c.translate(-W * 0.46, -H * 0.8);
        view(c, W, H, p, t);
        c.restore();
        saat(c, W, H, p, smo((t - 0.5) / 2.1));
        film(c, W, H, 0.45);
        veil(c, W, H, 1 - t / 0.45, '#0A0D1E');
        if (t > G) {
          const u = (t - G) / (B - G),
            e = smo(u * 1.15);
          c.fillStyle = '#58C4F2';
          c.beginPath();
          c.arc(W * 0.5, H * 0.5, Math.hypot(W, H) * 0.56 * e, 0, 7);
          c.fill();
          if (u < 1) {
            const q = 1 + 0.6 * (1 - e);
            c.globalAlpha = e;
            c.fillStyle = '#0E2033';
            c.font = `700 ${92 * k * q}px "Segoe UI",sans-serif`;
            c.textAlign = 'center';
            c.fillText(
              '0' + (3 + Math.round(u)) + ':' + (u > 0.5 ? '00' : String(45 + Math.floor(u * 28)).padStart(2, '0')),
              W / 2,
              H * 0.5 + 32 * k,
            );
            c.globalAlpha = 1;
          }
        }
      } else {
        const u = t - B,
          g = LG(c, 0, 0, 0, H, [0, '#8ADBFA'], [0.55, '#4CB9EC'], [1, '#2A8CCB']);
        c.fillStyle = g;
        c.fillRect(0, 0, W, H);
        c.save();
        c.translate(W / 2, H * 0.5);
        c.rotate(u * 0.07);
        for (let i = 0; i < 16; i++) {
          c.fillStyle = i % 2 ? '#FFFFFF1E' : '#FFFFFF08';
          c.beginPath();
          c.moveTo(0, 0);
          c.arc(0, 0, Math.hypot(W, H), i * 0.3927, (i + 1) * 0.3927);
          c.fill();
        }
        c.restore();
        yag(c, W, H, u + 0.6, SM ? 26 : 54, 1);
        c.fillStyle = '#0E2033';
        P(c, [
          [0, H * 0.93],
          [W, H * 0.885],
          [W, H],
          [0, H],
        ]);
        c.fill();
        c.fillStyle = '#FFC94D';
        P(c, [
          [0, H * 0.93],
          [W * smo(u / 0.5), H * (0.93 - 0.045 * smo(u / 0.5))],
          [W * smo(u / 0.5), H * (0.944 - 0.045 * smo(u / 0.5))],
          [0, H * 0.944],
        ]);
        c.fill();
        const a = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W * 0.42);
        a.addColorStop(0, '#1C6FA8B0');
        a.addColorStop(1, '#1C6FA800');
        c.fillStyle = a;
        c.fillRect(0, 0, W, H);
        veil(c, W, H, (1 - u / 0.18) * 0.7, '#FFFFFF');
      }
    };
  };
})();
