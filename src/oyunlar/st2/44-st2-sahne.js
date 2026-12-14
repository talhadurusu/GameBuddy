// ==== S.T.A.L.K.E.R. 2 sahnesi: sisli Bolge, radar duvari, yikik koy, sirtindan gorunen gezgin; dedektor yakin plani; sonra kizil emisyon. Birim: 600 yukseklik
const st2Scene = (() => {
  const SM = innerWidth < 700,
    DK = SM ? 0.9 : 1.5,
    LG = (g, x0, y0, x1, y1, ...s) => {
      const q = g.createLinearGradient(x0, y0, x1, y1);
      s.forEach(([o, c]) => q.addColorStop(o, c));
      return q;
    },
    RG = (g, x, y, r0, r1, ...s) => {
      const q = g.createRadialGradient(x, y, r0, x, y, r1);
      s.forEach(([o, c]) => q.addColorStop(o, c));
      return q;
    };
  const mk = (w, h, k, f) =>
    once(() => {
      const c = CV(w * k, h * k),
        g = c.getContext('2d');
      g.scale(k, k);
      f(g);
      return c;
    });
  const path = (g, P) => {
      g.beginPath();
      P.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.closePath();
    },
    soft = (g, P, k = 0.17) => {
      const n = P.length;
      g.beginPath();
      g.moveTo(...P[0]);
      for (let i = 0; i < n; i++) {
        const a = P[(i + n - 1) % n],
          b = P[i],
          c = P[(i + 1) % n],
          d = P[(i + 2) % n];
        g.bezierCurveTo(
          b[0] + (c[0] - a[0]) * k,
          b[1] + (c[1] - a[1]) * k,
          c[0] - (d[0] - b[0]) * k,
          c[1] - (d[1] - b[1]) * k,
          ...c,
        );
      }
      g.closePath();
    };
  // gokyuzu: durgun hava ve emisyon
  const cloud = (x, y, f) => {
    const v = 0.25 + y * 0.95,
      w = NZ((x * 5) / v, 14 / v, 256, 5);
    return NZ((x * f) / v + w * 1.5, 20 / v + w * 1.1 + 3, 256, 6);
  };
  const calm2 = once(() =>
      pix(360, 220, (x, y) => {
        const n = cloud(x, y, 6),
          b = Math.exp(-Math.pow((x - 0.63) * 2.1, 2) - Math.pow((y - 0.96) * 2.6, 2)),
          C = ramp(
            [
              [38, 44, 44],
              [70, 77, 71],
              [116, 119, 98],
              [178, 168, 120],
              [232, 212, 150],
            ],
            Math.pow(y, 1.7) * 0.62 + b * 0.42,
          ),
          k = smo((n - 0.38) * 3.2);
        return C.map((v, i) => v * (0.62 + 0.55 * k) + [8, 8, 4][i]);
      }),
    ),
    rage = once(() =>
      pix(360, 220, (x, y) => {
        const n = cloud(x, y, 7),
          q = 1 - Math.abs(2 * NZ(x * 9 + n * 2, y * 15 + 60, 256, 5) - 1),
          b = Math.exp(-Math.pow((x - 0.6) * 1.7, 2) - Math.pow((y - 0.9) * 2, 2)),
          t = n * 0.85 - 0.12 + b * 0.5 + Math.pow(q, 6) * 0.5 * (0.3 + y);
        return ramp(
          [
            [20, 4, 6],
            [74, 10, 10],
            [150, 26, 14],
            [226, 78, 24],
            [255, 186, 92],
          ],
          t,
        );
      }),
    );
  // --- radar duvari (Duga): 900x330, direkler ve yatay kafesler
  const duga = mk(900, 330, DK, g => {
    g.strokeStyle = '#3A413C';
    g.lineCap = 'round';
    const n = 13,
      top = i => (i < 8 ? 14 + i * 0.5 : 92 + (i - 8) * 2),
      x = i => 30 + i * 70;
    for (let i = 0; i < n; i++) {
      const X = x(i),
        y = top(i);
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(X - 5, 330);
      g.lineTo(X - 3, y);
      g.moveTo(X + 5, 330);
      g.lineTo(X + 3, y);
      g.stroke();
      g.lineWidth = 0.8;
      g.beginPath();
      for (let k = y; k < 326; k += 11) {
        g.moveTo(X - 4, k);
        g.lineTo(X + 4, k + 11);
        g.moveTo(X + 4, k);
        g.lineTo(X - 4, k + 11);
      }
      g.stroke();
      g.lineWidth = 0.7;
      g.beginPath();
      g.moveTo(X, y + 6);
      g.lineTo(X - 30, 330);
      g.moveTo(X, y + 6);
      g.lineTo(X + 30, 330);
      g.stroke();
    }
    for (let i = 0; i < n - 1; i++) {
      const y0 = Math.max(top(i), top(i + 1)),
        a = x(i),
        b = x(i + 1);
      for (let k = 0; ; k++) {
        const y = y0 + 10 + k * 23;
        if (y > 306) break;
        g.lineWidth = 0.9;
        g.beginPath();
        g.moveTo(a, y);
        g.lineTo(b, y);
        g.stroke();
        g.lineWidth = 0.55;
        g.beginPath();
        g.moveTo(a, y + 5);
        g.lineTo(b, y + 5);
        for (let q = 0; q < 4; q++) {
          const X = a + 9 + q * 17.4;
          g.rect(X - 4, y - 3.5, 8, 11);
          g.moveTo(X, y - 6);
          g.lineTo(X, y + 10);
        }
        g.stroke();
      }
    }
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = LG(g, 0, 0, 0, 330, [0, '#8A8F7A30'], [0.55, '#9A9A7A78'], [1, '#B5AB80D8']);
    g.fillRect(0, 0, 900, 330);
  });
  // --- agac cizgisi
  const pine = (g, x, y, h, s) => {
    g.beginPath();
    g.moveTo(x, y - h);
    for (let i = 1; i <= 9; i++) {
      const u = i / 9,
        w = h * 0.2 * u * (0.72 + 0.5 * hz(i, s));
      g.lineTo(x + w, y - h + h * u * 0.93);
      g.lineTo(x + w * 0.48, y - h + h * u * 0.9);
    }
    g.lineTo(x + h * 0.02, y);
    g.lineTo(x - h * 0.02, y);
    for (let i = 9; i > 0; i--) {
      const u = i / 9,
        w = h * 0.2 * u * (0.72 + 0.5 * hz(i, s + 3));
      g.lineTo(x - w * 0.48, y - h + h * u * 0.9);
      g.lineTo(x - w, y - h + h * u * 0.93);
    }
    g.closePath();
    g.fill();
  };
  const bare = (g, x, y, a, l, w, d, s) => {
    const X = x + Math.cos(a) * l,
      Y = y + Math.sin(a) * l;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a + 0.25) * l * 0.5, y + Math.sin(a + 0.25) * l * 0.5, X, Y);
    g.stroke();
    if (d > 0) {
      const n = d > 3 ? 2 : 3;
      for (let i = 0; i < n; i++)
        bare(
          g,
          X,
          Y,
          a + (hz(i + d * 3, s) - 0.5) * 1.7,
          l * (0.6 + 0.22 * hz(i, s + d)),
          w * 0.62,
          d - 1,
          s + i * 7 + 1,
        );
    }
  };
  const wood = (sd, n, h0, h1, top, bot) =>
    mk(1300, 170, DK, g => {
      g.fillStyle = LG(g, 0, 20, 0, 170, [0, top], [1, bot]);
      g.strokeStyle = top;
      for (let i = 0; i < n; i++) {
        const x = ((i + hz(i, sd)) * 1300) / n,
          h = h0 + (h1 - h0) * hz(i, sd + 1);
        if (hz(i, sd + 2) > 0.2) pine(g, x, 168, h, sd + i);
        else {
          g.lineCap = 'round';
          bare(g, x, 168, -1.57, h * 0.32, h * 0.035, 4, sd + i);
        }
      }
      g.fillRect(0, 158, 1300, 14);
    });
  const far = wood(3, 110, 40, 92, '#6E7361', '#A39D78'),
    mid = wood(17, 58, 70, 150, '#3A4238', '#6B6C54');
  // --- yikik koy ve elektrik direkleri: 1200x300, zemin y=250
  const town = mk(1200, 300, DK, g => {
    const house = (x, w, h, r, s) => {
      const y = 250,
        b = y - h;
      g.fillStyle = LG(g, x, 0, x + w, 0, [0, '#1F2521'], [0.65, '#343A31'], [1, '#4C4E3D']);
      g.fillRect(x, b, w, h);
      for (let i = 0; i < 26; i++) {
        g.fillStyle = hz(i, s) > 0.5 ? '#0000001C' : '#C9BE8A12';
        g.fillRect(x + hz(i, s + 1) * w * 0.9, b + hz(i, s + 2) * h, w * 0.1 + 6 * hz(i, s + 3), 2);
      }
      g.fillStyle = '#171C19';
      path(g, [
        [x - 9, b + 3],
        [x + w * 0.2, b - r * 0.8],
        [x + w * 0.34, b - r],
        [x + w * 0.44, b - r * 0.62],
        [x + w * 0.5, b - r * 0.9],
        [x + w * 0.66, b - r * 0.86],
        [x + w + 8, b + 3],
      ]);
      g.fill();
      g.strokeStyle = '#4A4C3C';
      g.lineWidth = 1;
      g.beginPath();
      for (let i = 0; i < 9; i++) {
        g.moveTo(x + w * (0.18 + 0.07 * i), b - r * (0.75 - 0.05 * i));
        g.lineTo(x + w * (0.14 + 0.09 * i), b + 2);
      }
      g.stroke();
      g.fillStyle = '#12100E';
      g.fillRect(x + w * 0.74, b - r * 1.15, w * 0.09, r * 0.8);
      for (let i = 0; i < 3; i++) {
        const X = x + w * (0.12 + 0.3 * i),
          Y = b + h * 0.28;
        if (i === 1 && s % 2) {
          g.fillStyle = '#0B0E0C';
          g.fillRect(X, Y, w * 0.17, h * 0.72);
          continue;
        }
        g.fillStyle = '#0A0D0B';
        g.fillRect(X, Y, w * 0.16, h * 0.36);
        g.strokeStyle = '#5A5A46';
        g.lineWidth = 1.6;
        g.strokeRect(X, Y, w * 0.16, h * 0.36);
        g.beginPath();
        g.moveTo(X + w * 0.08, Y);
        g.lineTo(X + w * 0.08, Y + h * 0.36);
        if (hz(i, s) > 0.5) {
          g.moveTo(X - 2, Y + h * 0.08);
          g.lineTo(X + w * 0.18, Y + h * 0.26);
        }
        g.stroke();
      }
    };
    house(150, 120, 62, 44, 4);
    house(330, 88, 50, 38, 7);
    house(800, 140, 70, 52, 9);
    house(1010, 92, 54, 34, 12);
    // su kulesi
    g.strokeStyle = '#262C27';
    g.lineWidth = 3;
    g.beginPath();
    for (const d of [-16, 16]) {
      g.moveTo(560 + d * 1.5, 250);
      g.lineTo(560 + d * 0.8, 122);
    }
    g.stroke();
    g.lineWidth = 1.2;
    g.beginPath();
    for (let i = 0; i < 5; i++) {
      const a = 250 - i * 25,
        w0 = 24 - i * 2.2,
        w1 = 24 - (i + 1) * 2.2;
      g.moveTo(560 - w0, a);
      g.lineTo(560 + w1, a - 25);
      g.moveTo(560 + w0, a);
      g.lineTo(560 - w1, a - 25);
    }
    g.stroke();
    g.fillStyle = LG(g, 532, 0, 590, 0, [0, '#1E2420'], [0.7, '#4B4838'], [1, '#7A6C48']);
    g.fillRect(534, 82, 52, 42);
    path(g, [
      [530, 83],
      [560, 62],
      [590, 83],
    ]);
    g.fill();
    g.fillStyle = '#8A4A2A44';
    for (let i = 0; i < 8; i++) g.fillRect(537 + i * 6, 84 + hz(i) * 8, 2, 30 * hz(i, 4) + 8);
    // direkler ve teller
    const P = [60, 290, 480, 700, 930, 1140],
      T = i => 132 + hz(i, 5) * 22;
    g.strokeStyle = '#20251F';
    P.forEach((x, i) => {
      const t = T(i),
        l = (hz(i, 9) - 0.5) * 10;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(x, 252);
      g.lineTo(x + l, t);
      g.stroke();
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(x + l - 18, t + 9);
      g.lineTo(x + l + 18, t + 7);
      g.stroke();
    });
    g.lineWidth = 0.9;
    g.beginPath();
    for (let i = 0; i < 5; i++)
      for (const d of [-16, 0, 16]) {
        const a = P[i] + (hz(i, 9) - 0.5) * 10 + d,
          b = P[i + 1] + (hz(i + 1, 9) - 0.5) * 10 + d;
        g.moveTo(a, T(i) + 8);
        if (i === 2 && d === 16) {
          g.quadraticCurveTo(a + 20, 220, a + 34, 250);
          continue;
        }
        g.quadraticCurveTo((a + b) / 2, Math.max(T(i), T(i + 1)) + 38, b, T(i + 1) + 8);
      }
    g.stroke();
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = LG(g, 0, 90, 0, 260, [0, '#9C967000'], [1, '#A79E7488']);
    g.fillRect(0, 0, 1200, 300);
  });
  // --- on cayir
  const grass = (sd, n, h0, h1, col, hi, bt) =>
    mk(1300, 190, DK, g => {
      g.lineCap = 'round';
      for (let i = 0; i < n; i++) {
        const x = hz(i, sd) * 1300,
          h = h0 + (h1 - h0) * Math.pow(hz(i, sd + 1), 1.8),
          l = (hz(i, sd + 2) - 0.42) * h * 0.7,
          q = hz(i, sd + 3);
        g.strokeStyle = q > 0.8 ? hi : q > 0.4 ? col : '#14170F';
        g.lineWidth = 1 + hz(i, sd + 4) * 1.9;
        g.beginPath();
        g.moveTo(x, 190);
        g.quadraticCurveTo(x + l * 0.2, 190 - h * 0.6, x + l, 190 - h);
        g.stroke();
        if (q > 0.93) {
          g.fillStyle = hi;
          for (let k = 0; k < 6; k++) {
            g.beginPath();
            g.ellipse(x + l - k * l * 0.04 + (k % 2 ? 2 : -2), 190 - h + k * 4, 1.4, 3, 0.4, 0, 7);
            g.fill();
          }
        }
      }
      g.fillStyle = LG(g, 0, 120, 0, 190, [0, bt + '00'], [1, bt]);
      g.fillRect(0, 120, 1300, 70);
    });
  const gr1 = grass(5, SM ? 1100 : 2000, 24, 86, '#3C3F28', '#857A48', '#1B1D13'),
    gr2 = grass(31, SM ? 700 : 1200, 40, 160, '#1C2014', '#4A4629', '#0D100A');
  // --- gezgin, arkadan: 200x330, ayak y=322
  const man = mk(200, 330, SM ? 1.4 : 2.2, g => {
    const body = LG(g, 50, 0, 150, 0, [0, '#0E120F'], [0.55, '#242A22'], [0.85, '#3C4032'], [1, '#8C8458']);
    // bacaklar, botlar
    for (const [P, q] of [
      [
        [
          [70, 196],
          [66, 240],
          [70, 276],
          [68, 306],
          [84, 308],
          [90, 276],
          [96, 236],
          [99, 200],
        ],
        0,
      ],
      [
        [
          [101, 200],
          [106, 238],
          [114, 274],
          [118, 304],
          [135, 304],
          [134, 272],
          [132, 236],
          [130, 196],
        ],
        1,
      ],
    ]) {
      g.fillStyle = body;
      soft(g, P);
      g.fill();
      g.strokeStyle = '#0007';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(P[1][0] + 5, P[1][1] + 8);
      g.quadraticCurveTo(P[1][0] + 16, P[1][1] + 14, P[1][0] + 24, P[1][1] + 6);
      g.stroke();
      g.fillStyle = '#12130F';
      soft(
        g,
        q
          ? [
              [114, 292],
              [136, 290],
              [140, 308],
              [141, 321],
              [115, 322],
            ]
          : [
              [64, 294],
              [87, 294],
              [88, 310],
              [86, 322],
              [60, 322],
            ],
        0.1,
      );
      g.fill();
      g.fillStyle = '#8C845866';
      g.fillRect(q ? 136 : 84, 296, 2, 20);
    }
    // ceket etegi ve govde
    g.fillStyle = body;
    soft(g, [
      [62, 96],
      [74, 78],
      [100, 72],
      [126, 78],
      [139, 96],
      [142, 150],
      [140, 196],
      [146, 226],
      [122, 220],
      [100, 226],
      [78, 219],
      [55, 226],
      [61, 196],
      [58, 150],
    ]);
    g.fill();
    g.strokeStyle = '#0008';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(100, 190);
    g.quadraticCurveTo(98, 210, 101, 225);
    g.moveTo(76, 196);
    g.lineTo(70, 220);
    g.moveTo(126, 196);
    g.lineTo(134, 220);
    g.stroke();
    // kollar: sol sarkik, sag dedektor tutuyor
    g.fillStyle = LG(g, 38, 0, 74, 0, [0, '#0C0F0C'], [1, '#20261F']);
    soft(g, [
      [64, 88],
      [52, 104],
      [46, 138],
      [43, 170],
      [47, 194],
      [58, 194],
      [62, 168],
      [67, 138],
      [74, 104],
    ]);
    g.fill();
    g.fillStyle = '#1A1712';
    g.beginPath();
    g.ellipse(52, 200, 7.5, 10, 0.1, 0, 7);
    g.fill();
    g.fillStyle = LG(g, 126, 0, 172, 0, [0, '#1E241D'], [0.7, '#3A3E31'], [1, '#9A9060']);
    soft(g, [
      [136, 88],
      [148, 102],
      [158, 128],
      [166, 150],
      [176, 146],
      [180, 154],
      [168, 166],
      [154, 162],
      [143, 142],
      [130, 112],
    ]);
    g.fill();
    g.fillStyle = '#1A1712';
    g.beginPath();
    g.ellipse(178, 149, 8, 7.5, -0.4, 0, 7);
    g.fill();
    g.fillStyle = '#2B2E28';
    g.save();
    g.translate(184, 141);
    g.rotate(0.16);
    g.fillRect(-8, -15, 17, 23);
    g.fillStyle = '#D9E86A';
    g.fillRect(-5, -12, 11, 9);
    g.restore();
    // sirt cantasi, kivrik mat, kayislar
    g.fillStyle = LG(g, 62, 0, 140, 0, [0, '#151812'], [0.5, '#3A3826'], [0.9, '#5A5436'], [1, '#A0935A']);
    soft(
      g,
      [
        [68, 100],
        [80, 91],
        [120, 91],
        [133, 100],
        [136, 140],
        [134, 180],
        [122, 190],
        [79, 190],
        [67, 180],
        [64, 140],
      ],
      0.12,
    );
    g.fill();
    g.fillStyle = '#24241A';
    soft(
      g,
      [
        [72, 104],
        [84, 97],
        [117, 97],
        [129, 104],
        [130, 128],
        [116, 136],
        [85, 136],
        [71, 128],
      ],
      0.12,
    );
    g.fill();
    g.strokeStyle = '#0B0C09';
    g.lineWidth = 3;
    for (const x of [84, 117]) {
      g.beginPath();
      g.moveTo(x, 97);
      g.lineTo(x, 188);
      g.stroke();
    }
    g.fillStyle = '#8A7E50';
    g.fillRect(81.5, 134, 5, 6);
    g.fillRect(114.5, 134, 5, 6);
    g.strokeStyle = '#8C845840';
    g.lineWidth = 1;
    g.strokeRect(76, 146, 48, 34);
    g.fillStyle = LG(g, 0, 74, 0, 96, [0, '#6E6644'], [0.4, '#413E2B'], [1, '#14150F']);
    g.beginPath();
    g.roundRect(58, 75, 84, 21, 10);
    g.fill();
    g.strokeStyle = '#0B0C09';
    g.lineWidth = 2.4;
    for (const x of [78, 122]) {
      g.beginPath();
      g.moveTo(x, 75);
      g.lineTo(x, 96);
      g.stroke();
    }
    g.fillStyle = '#1A1B13';
    g.beginPath();
    g.ellipse(141, 85.5, 4, 10, 0, 0, 7);
    g.fill();
    g.strokeStyle = '#6E6644';
    g.lineWidth = 1;
    g.beginPath();
    g.ellipse(141, 85.5, 2, 5.5, 0, 0, 7);
    g.stroke();
    // tufek: capraz asili
    g.save();
    g.translate(100, 140);
    g.rotate(-0.62);
    g.fillStyle = '#0B0D0B';
    g.fillRect(-92, -4, 60, 4);
    g.fillRect(-70, -6.5, 26, 8);
    g.fillRect(-40, -7, 52, 12);
    path(g, [
      [-18, 4],
      [-4, 4],
      [-9, 24],
      [-13, 38],
      [-25, 36],
      [-20, 20],
    ]);
    g.fill();
    path(g, [
      [12, -6],
      [58, -3],
      [60, 14],
      [40, 12],
      [12, 5],
    ]);
    g.fill();
    path(g, [
      [6, 4],
      [14, 4],
      [18, 20],
      [10, 21],
    ]);
    g.fill();
    g.fillStyle = '#5A3A22';
    g.fillRect(-66, -3.5, 22, 4);
    g.fillRect(20, -1, 34, 5);
    g.fillStyle = '#A89C6880';
    g.fillRect(-92, -4.5, 58, 1);
    g.fillRect(-40, -7.5, 52, 1);
    g.restore();
    // kapuson, maske kayisi
    g.fillStyle = LG(g, 76, 0, 126, 0, [0, '#121612'], [0.6, '#2C3229'], [0.9, '#4A4C3A'], [1, '#B0A468']);
    soft(g, [
      [78, 80],
      [74, 60],
      [78, 40],
      [89, 28],
      [102, 25],
      [115, 30],
      [124, 44],
      [126, 62],
      [121, 80],
      [100, 86],
    ]);
    g.fill();
    g.strokeStyle = '#0009';
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(101, 27);
    g.quadraticCurveTo(97, 54, 100, 84);
    g.moveTo(84, 42);
    g.quadraticCurveTo(80, 62, 84, 78);
    g.moveTo(116, 42);
    g.quadraticCurveTo(121, 62, 116, 79);
    g.stroke();
    g.fillStyle = '#0F110E';
    g.beginPath();
    g.ellipse(126, 62, 6, 8, 0, 0, 7);
    g.fill();
    g.fillStyle = '#3C3E30';
    g.beginPath();
    g.ellipse(129, 62, 3, 6, 0, 0, 7);
    g.fill();
  });
  const manE = mk(200, 330, SM ? 1.4 : 2.2, g => {
    g.drawImage(man(), 0, 0, 200, 330);
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = LG(g, 50, 0, 190, 0, [0, '#0C0303E6'], [0.62, '#140505D8'], [0.86, '#7A2A12A0'], [1, '#FF9A4AB0']);
    g.fillRect(0, 0, 200, 330);
  });
  // --- uyari levhasi
  const board = mk(80, 120, 2, g => {
    g.save();
    g.translate(40, 42);
    g.rotate(-0.07);
    g.fillStyle = '#26281F';
    g.fillRect(-2, 20, 5, 64);
    path(g, [
      [0, -38],
      [40, 32],
      [-40, 32],
    ]);
    g.fillStyle = '#16170F';
    g.fill();
    path(g, [
      [0, -31],
      [34, 28],
      [-34, 28],
    ]);
    g.fillStyle = LG(g, -30, -30, 30, 30, [0, '#D8B23A'], [0.6, '#B58A28'], [1, '#7C5A20']);
    g.fill();
    g.translate(0, 9);
    g.fillStyle = '#17160F';
    for (let i = 0; i < 3; i++) {
      g.save();
      g.rotate(i * 2.0944);
      g.beginPath();
      g.arc(0, 0, 15, -2.09, -1.05);
      g.arc(0, 0, 5, -1.05, -2.09, true);
      g.fill();
      g.restore();
    }
    g.beginPath();
    g.arc(0, 0, 3, 0, 7);
    g.fill();
    g.fillStyle = '#6A3A1CAA';
    for (let i = 0; i < 14; i++)
      g.fillRect((hz(i, 2) - 0.5) * 50, hz(i, 3) * 30 - 12, 2 + 3 * hz(i, 5), 2 + 6 * hz(i, 6));
    g.fillStyle = '#0B0B08';
    for (const [x, y] of [
      [-9, -10],
      [12, 12],
    ]) {
      g.beginPath();
      g.arc(x, y, 2.2, 0, 7);
      g.fill();
    }
    g.restore();
  });
  // --- artefakt: damarli kaya + ic isik. 220x220
  const art = once(() =>
    pix(220, 220, (x, y) => {
      const dx = (x - 0.5) * 2,
        dy = (y - 0.5) * 2,
        a = Math.atan2(dy, dx),
        r = Math.hypot(dx, dy * 1.14),
        R = 0.6 + 0.12 * NZ(Math.cos(a) * 1.6 + 4, Math.sin(a) * 1.6 + 4, 256, 3) + 0.06 * Math.sin(a * 5 + 1);
      if (r > R + 0.02) return [0, 0, 0, 0];
      const z = Math.sqrt(cl1(1 - (r * r) / (R * R))),
        n = NZ(x * 9, y * 9 + 40, 256, 5),
        v = Math.pow(1 - Math.abs(2 * NZ(x * 6 + n, y * 6 + n + 90, 256, 4) - 1), 9),
        l = cl1(z * 0.55 - dx * 0.3 - dy * 0.45 + 0.15),
        b = [58 + 90 * l + n * 30, 52 + 76 * l + n * 26, 36 + 48 * l + n * 16],
        h = cl1(v * 1.5);
      return [b[0] * (1 - h) + 255 * h, b[1] * (1 - h) + 226 * h, b[2] * (1 - h) + 120 * h, 255 * cl1((R - r) * 40)];
    }),
  );
  const arc = (c, x0, y0, x1, y1, k, s, w) => {
    c.beginPath();
    c.moveTo(x0, y0);
    const n = 9,
      L = Math.hypot(x1 - x0, y1 - y0);
    for (let i = 1; i < n; i++) {
      const u = i / n,
        a = (hz(i, s) - 0.5) * L * 0.3 * Math.sin(u * 3.14),
        b = (hz(i, s + 9) - 0.5) * L * 0.12;
      c.lineTo(x0 + (x1 - x0) * u - ((y1 - y0) / L) * a + b, y0 + (y1 - y0) * u + ((x1 - x0) / L) * a);
    }
    c.lineTo(x1, y1);
    c.lineWidth = w * k;
    c.stroke();
  };
  // artefakt ve cevresinde donen taslar, yapraklar
  function relic(c, x, y, k, T, E, big) {
    const ph = Math.sin(T * 1.3) * 5 * k,
      G = '#FFCF5A';
    glow(c, x, y + ph, 150 * k, G, 0.34 + 0.1 * Math.sin(T * 3));
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = '#FFE9A8';
    for (let i = 0; i < 3; i++) {
      const s = Math.floor(T * 9 + i * 3.3);
      if (hz(s, i + 40) > 0.55) {
        const a = hz(s, i) * 6.28;
        c.globalAlpha = 0.75;
        arc(c, x, y + ph, x + Math.cos(a) * 95 * k, y + ph + Math.sin(a) * 70 * k, k, s + i, 1.3);
      }
    }
    c.restore();
    const N2 = big ? 46 : 26,
      bit = f => {
        for (let i = 0; i < N2; i++) {
          const a = T * (1.1 + hz(i, 3) * 0.8) + i * 2.4,
            z = Math.sin(a);
          if (z > 0 !== f) continue;
          const r = (62 + hz(i, 1) * 70) * k,
            X = x + Math.cos(a) * r,
            Y = y + ph + z * r * 0.26 + (hz(i, 2) - 0.5) * 88 * k,
            s = (1.2 + hz(i, 5) * 3.6) * k * (1 + z * 0.25);
          c.save();
          c.translate(X, Y);
          c.rotate(T * 2 + i);
          c.fillStyle = i % 3 ? '#26281C' : '#A8873A';
          c.fillRect(-s, -s * 0.5, s * 2, s);
          c.restore();
        }
      };
    bit(false);
    c.save();
    c.translate(x, y + ph);
    c.rotate(T * 0.35);
    const R = 62 * k;
    c.drawImage(art(), -R, -R, R * 2, R * 2);
    c.restore();
    glow(c, x, y + ph, 58 * k, '#FFE28A', 0.4 + 0.12 * Math.sin(T * 3));
    bit(true);
  }
  // --- dedektor yakin plani: 620x600
  const dev = mk(620, 600, SM ? 0.9 : 1.4, g => {
    // eldivenli el arkasi
    g.fillStyle = LG(g, 60, 0, 560, 0, [0, '#15140F'], [0.5, '#2E2B20'], [1, '#544B32']);
    soft(
      g,
      [
        [120, 600],
        [112, 480],
        [128, 380],
        [170, 330],
        [450, 330],
        [500, 390],
        [516, 490],
        [510, 600],
      ],
      0.14,
    );
    g.fill();
    // govde
    g.fillStyle = LG(
      g,
      130,
      0,
      490,
      0,
      [0, '#1C211D'],
      [0.16, '#4C5548'],
      [0.5, '#39413A'],
      [0.88, '#232923'],
      [1, '#7C774F'],
    );
    g.beginPath();
    g.roundRect(138, 60, 346, 470, [46, 46, 34, 34]);
    g.fill();
    g.strokeStyle = '#0B0E0B';
    g.lineWidth = 3;
    g.stroke();
    g.strokeStyle = '#8E957A55';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(146, 68, 330, 454, [40, 40, 28, 28]);
    g.stroke();
    g.fillStyle = '#1A1E1A';
    g.fillRect(400, 4, 20, 62);
    g.fillStyle = '#3A4038';
    for (let i = 0; i < 6; i++) g.fillRect(398, 10 + i * 9, 24, 4);
    g.fillStyle = '#2A2F29';
    g.fillRect(196, 40, 60, 24);
    for (const [x, y] of [
      [166, 90],
      [456, 90],
      [166, 500],
      [456, 500],
    ]) {
      g.fillStyle = RG(g, x - 2, y - 2, 1, 9, [0, '#A8A98C'], [1, '#2A2D25']);
      g.beginPath();
      g.arc(x, y, 8, 0, 7);
      g.fill();
      g.strokeStyle = '#0B0E0B';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x - 5, y - 4);
      g.lineTo(x + 5, y + 4);
      g.stroke();
    }
    // ekran yuvasi
    g.fillStyle = LG(g, 0, 96, 0, 368, [0, '#0A0D0A'], [1, '#5C614E']);
    g.beginPath();
    g.arc(311, 232, 139, 0, 7);
    g.fill();
    g.fillStyle = '#0E120D';
    g.beginPath();
    g.arc(311, 232, 130, 0, 7);
    g.fill();
    g.fillStyle = RG(g, 311, 232, 10, 124, [0, '#2E3A14'], [0.8, '#141C0A'], [1, '#0A0E06']);
    g.beginPath();
    g.arc(311, 232, 122, 0, 7);
    g.fill();
    // alt panel: gosterge, tuslar, etiket
    g.fillStyle = '#0F130F';
    g.beginPath();
    g.roundRect(184, 394, 150, 74, 8);
    g.fill();
    g.fillStyle = LG(g, 0, 400, 0, 462, [0, '#E9DDA8'], [1, '#B9A468']);
    g.beginPath();
    g.roundRect(190, 400, 138, 62, 5);
    g.fill();
    g.strokeStyle = '#2A2416';
    g.lineWidth = 1.6;
    g.beginPath();
    for (let i = 0; i <= 20; i++) {
      const a = -2.5 + i * 0.0935,
        r = i % 5 ? 44 : 38;
      g.moveTo(259 + Math.cos(a) * 50, 468 + Math.sin(a) * 50);
      g.lineTo(259 + Math.cos(a) * r, 468 + Math.sin(a) * r);
    }
    g.stroke();
    g.strokeStyle = '#B0301C';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(259, 468, 53, -1.15, -0.64);
    g.stroke();
    for (let i = 0; i < 3; i++) {
      g.fillStyle = '#0D100D';
      g.beginPath();
      g.arc(372 + i * 38, 444, 15, 0, 7);
      g.fill();
      g.fillStyle = RG(
        g,
        368 + i * 38,
        440,
        1,
        13,
        [0, ['#B4472C', '#8C917A', '#8C917A'][i]],
        [1, ['#5C1C10', '#3A3F34', '#3A3F34'][i]],
      );
      g.beginPath();
      g.arc(372 + i * 38, 444, 11.5, 0, 7);
      g.fill();
    }
    g.fillStyle = '#D8B23A';
    g.fillRect(356, 396, 108, 15);
    g.fillStyle = '#17160F';
    for (let i = 0; i < 8; i++)
      (path(g, [
        [358 + i * 14, 411],
        [365 + i * 14, 396],
        [371 + i * 14, 396],
        [364 + i * 14, 411],
      ]),
        g.fill());
    for (let i = 0; i < 70; i++) {
      g.fillStyle = hz(i, 2) > 0.5 ? '#C9C39A22' : '#00000033';
      g.save();
      g.translate(150 + hz(i, 3) * 320, 74 + hz(i, 4) * 440);
      g.rotate(hz(i, 5) * 3);
      g.fillRect(0, 0, 4 + hz(i, 6) * 26, 1);
      g.restore();
    }
    // parmaklar
    for (const [P, x] of [
      [
        [
          [96, 360],
          [104, 336],
          [150, 330],
          [178, 346],
          [180, 366],
          [150, 374],
          [110, 384],
        ],
        0,
      ],
      [
        [
          [92, 412],
          [102, 388],
          [152, 384],
          [184, 398],
          [184, 420],
          [152, 428],
          [106, 434],
        ],
        0,
      ],
      [
        [
          [96, 464],
          [106, 440],
          [150, 436],
          [178, 450],
          [178, 470],
          [148, 478],
          [112, 484],
        ],
        0,
      ],
      [
        [
          [540, 300],
          [526, 274],
          [490, 280],
          [458, 312],
          [450, 342],
          [466, 354],
          [500, 338],
          [536, 350],
        ],
        1,
      ],
    ]) {
      g.fillStyle = x
        ? LG(g, 450, 0, 546, 0, [0, '#2A281D'], [1, '#8A7C4E'])
        : LG(g, 90, 0, 186, 0, [0, '#14130E'], [1, '#423D2B']);
      soft(g, P);
      g.fill();
      g.strokeStyle = '#0009';
      g.lineWidth = 2;
      g.stroke();
      g.strokeStyle = '#A0925A33';
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo((P[2][0] + P[1][0]) / 2, P[1][1] + 10);
      g.lineTo((P[2][0] + P[1][0]) / 2 + 4, P[1][1] + 34);
      g.stroke();
    }
  });
  function scan(c, W, H, t, T) {
    const P = H > W,
      k = Math.max(P ? W / 470 : H / 640, H / (P ? 1250 : 700)) * (1.06 + 0.05 * t);
    c.fillStyle = LG(c, 0, 0, 0, H, [0, '#4A4E3C'], [0.5, '#7C7650'], [0.62, '#3A3A28'], [1, '#12140D']);
    c.fillRect(0, 0, W, H);
    c.save();
    c.globalAlpha = 0.5;
    for (let i = 0; i < 26; i++) {
      const x = hz(i, 61) * W,
        y = H * (0.5 + hz(i, 62) * 0.16),
        r = (20 + hz(i, 63) * 60) * k;
      c.fillStyle = RG(c, x, y, r * 0.2, r, [0, '#2A2E20C0'], [1, '#2A2E2000']);
      c.fillRect(x - r, y - r * 2, r * 2, r * 3);
    }
    c.restore();
    const ax = W * (P ? 0.5 : 0.75),
      ay = H * (P ? 0.2 : 0.4);
    relic(c, ax, ay, k * (P ? 0.9 : 1.35), T, 0, true);
    puffs(c, W, H, H * 0.62, T * 1.6, '#C9BE8C', 0.3, 5);
    const u = smo(t / 0.5),
      x = W * (P ? 0.5 : 0.36),
      y = H * (P ? 0.66 : 0.55) + (1 - u) * H * 0.25 + Math.sin(T * 1.7) * 4 * k;
    c.save();
    c.translate(x, y);
    c.rotate(-0.08 + Math.sin(T * 1.1) * 0.012);
    c.scale(k, k);
    c.translate(-311, -290);
    c.drawImage(dev(), 0, 0, 620, 600);
    // canli ekran
    const sw = (T * 3.4) % 6.283;
    c.save();
    c.beginPath();
    c.arc(311, 232, 121, 0, 7);
    c.clip();
    c.globalCompositeOperation = 'lighter';
    c.strokeStyle = '#C9E05A';
    for (const r of [38, 78, 116]) {
      c.globalAlpha = 0.34;
      c.lineWidth = 1.4;
      c.beginPath();
      c.arc(311, 232, r, 0, 7);
      c.stroke();
    }
    c.beginPath();
    c.moveTo(190, 232);
    c.lineTo(432, 232);
    c.moveTo(311, 110);
    c.lineTo(311, 354);
    c.stroke();
    for (let i = 0; i < 26; i++) {
      c.globalAlpha = 0.26 * (1 - i / 26);
      c.fillStyle = '#C4E04A';
      c.beginPath();
      c.moveTo(311, 232);
      c.arc(311, 232, 122, sw - i * 0.05 - 0.05, sw - i * 0.05);
      c.fill();
    }
    const rr = 92 - 62 * smo(t / 1.4),
      ba = -0.75,
      bx = 311 + Math.cos(ba) * rr,
      by = 232 + Math.sin(ba) * rr,
      pl = Math.pow(1 - ((T * (1.6 + t * 2.4)) % 1), 2);
    c.globalAlpha = 1;
    glow(c, bx, by, 30 + pl * 22, '#FFE36A', 0.55 + 0.45 * pl);
    c.fillStyle = '#FFF6C8';
    c.beginPath();
    c.arc(bx, by, 5, 0, 7);
    c.fill();
    c.strokeStyle = '#FFE36A';
    c.globalAlpha = pl;
    c.lineWidth = 2;
    c.beginPath();
    c.arc(bx, by, 10 + (1 - pl) * 34, 0, 7);
    c.stroke();
    c.restore();
    c.fillStyle = '#FFFFFF12';
    c.beginPath();
    c.ellipse(276, 178, 70, 34, -0.6, 0, 7);
    c.fill();
    const a = -2.4 + 1.55 * smo(t / 1.3) + Math.sin(T * 23) * 0.04;
    c.strokeStyle = '#7A1E10';
    c.lineWidth = 2.6;
    c.beginPath();
    c.moveTo(259, 466);
    c.lineTo(259 + Math.cos(a) * 48, 466 + Math.sin(a) * 48);
    c.stroke();
    c.fillStyle = '#17160F';
    c.beginPath();
    c.arc(259, 464, 5, Math.PI, 0);
    c.fill();
    if (pl > 0.4) glow(c, 372, 444, 40, '#FF5A34', pl);
    c.restore();
  }
  const puffs = (c, W, H, y, T, col, a, n) => {
    const d = tint(col);
    c.save();
    for (let i = 0; i < n; i++) {
      const w = W * (0.5 + 0.4 * hz(i, 71)),
        h = H * (0.13 + 0.1 * hz(i, 72)),
        x = (((hz(i, 73) + T * 0.012 * (0.5 + hz(i, 74))) % 1.6) - 0.4) * W;
      c.globalAlpha = a * (0.6 + 0.4 * Math.sin(T * 0.5 + i * 2));
      c.drawImage(d, x, y - h * 0.6 + (hz(i, 75) - 0.5) * H * 0.06, w, h);
    }
    c.restore();
  };
  const tn = {},
    tint = col =>
      tn[col] ||
      (tn[col] = (() => {
        const c = CV(256, 160),
          g = c.getContext('2d');
        g.drawImage(puff(), 0, 0);
        g.globalCompositeOperation = 'source-in';
        g.fillStyle = col;
        g.fillRect(0, 0, 256, 160);
        return c;
      })());

  prep(calm2, rage, duga, far, mid, town, gr1, gr2, man, manE, board, art, dev);
  const CUT1 = 2.15,
    CUT2 = 3.7;
  return () => {
    let T = 5,
      mx = 0;
    const ASH = Array.from({ length: 120 }, (_, i) => [hz(i, 51), hz(i, 52), 0.4 + hz(i, 53)]);
    // E: emisyon 0..1, cam: yaklasma
    const zone = (c, W, H, p, E, cam) => {
      const full = p.mode === 'full',
        card = p.mode === 'card',
        port = H > W,
        k = H / 600,
        hy = H * (card ? 0.7 : port ? 0.64 : 0.68),
        pan = T * 2.2 + mx * 26,
        z = 1 + cam * 0.16;
      c.drawImage(calm2(), 0, 0, W, hy + 4);
      if (E > 0) {
        c.globalAlpha = E;
        const d = 1 + 0.05 * Math.sin(T * 0.9);
        c.drawImage(rage(), W * (0.5 - 0.5 * d), hy * (1 - d), W * d, hy * d + 4);
        c.globalAlpha = 1;
      }
      const sx = W * (card ? 0.6 : 0.63);
      glow(c, sx, hy * 0.96, H * 0.55, E > 0.5 ? '#FF7A34' : '#F2DC9A', 0.4 + 0.3 * E);
      if (E > 0.3 && hz(Math.floor(T * 7), 5) > 0.72) {
        const s = Math.floor(T * 7),
          x = W * hz(s, 6);
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = E;
        c.strokeStyle = '#FFD9A0';
        arc(c, x, 0, x + (hz(s, 7) - 0.5) * W * 0.3, hy * (0.5 + 0.4 * hz(s, 8)), k, s, 2.4);
        c.restore();
        veil(c, W, H, 0.1 * E, '#FFB070');
      }
      const red = (x, a) => {
        if (E > 0) {
          c.save();
          c.globalCompositeOperation = 'multiply';
          c.globalAlpha = E * a;
          c.fillStyle = LG(c, 0, x - 60 * k, 0, x + 110 * k, [0, '#FFFFFF'], [1, '#8A2A18']);
          c.fillRect(0, x - 60 * k, W, H);
          c.restore();
        }
      };
      c.save();
      c.translate(W * 0.55, hy);
      c.scale(z, z);
      c.translate(-W * 0.55, -hy);
      const lay = (o, w0, h0, s, sp, off, y) => {
        const w = w0 * s * k,
          h = h0 * s * k,
          o0 = -((((pan * sp + off) * k) % w) + w) % w;
        for (let x = o0 - w * (z > 1 ? 1 : 0); x < W * 1.2; x += w - 0.6) c.drawImage(o(), x, y - h, w, h);
      };
      {
        const s = k * (card ? 0.62 : port ? 0.8 : 1.02),
          x = W * (card ? 0.52 : port ? 0.28 : 0.46) - mx * 5 * k;
        c.globalAlpha = 0.9;
        c.drawImage(duga(), x, hy - 322 * s, 900 * s, 330 * s);
        c.globalAlpha = 1;
      }
      lay(far, 1300, 170, 0.86, 0.1, 40, hy + 6 * k);
      puffs(c, W, H, hy - 4 * k, T, E > 0.5 ? '#C8552C' : '#D6CC9C', 0.5, 4);
      lay(mid, 1300, 170, 0.92, 0.2, 500, hy + 12 * k);
      lay(town, 1200, 300, card ? 0.8 : 1, 0.34, port ? 700 : card ? 520 : 330, hy + (card ? 44 : 54) * k);
      puffs(c, W, H, hy + 14 * k, T * 1.3 + 9, E > 0.5 ? '#A8401F' : '#C4B988', 0.46, 5);
      // zemin
      c.fillStyle = LG(
        c,
        0,
        hy + 2 * k,
        0,
        H,
        [0, '#6A6545'],
        [0.16, '#3A3B28'],
        [(74 * k) / (H - hy), '#1B1D13'],
        [1, '#0D0F0A'],
      );
      c.fillRect(-W * 0.2, hy + 3 * k, W * 1.4, H - hy + 40);
      c.fillStyle = '#8E855A2E';
      for (let i = 0; i < 40; i++) {
        const y = hy + Math.pow(hz(i, 81), 1.6) * (H - hy),
          q = (y - hy) / (H - hy);
        c.fillRect(hz(i, 82) * W, y, (30 + 90 * hz(i, 83)) * k * (0.3 + q), 1.2 * k * (0.4 + q));
      }
      lay(gr1, 1300, 190, 0.62, 0.55, 200, hy + 74 * k);
      // toprak yol, cayiri ikiye boler
      const rx = W * (card ? 0.42 : full ? 0.5 : 0.7);
      c.fillStyle = LG(c, 0, hy, 0, H, [0, '#8A805A'], [0.3, '#4A4530'], [1, '#25231A']);
      path(c, [
        [rx + 26 * k, hy + 5 * k],
        [rx + 34 * k, hy + 5 * k],
        [rx + 190 * k, H + 9],
        [rx - 120 * k, H + 9],
      ]);
      c.fill();
      c.fillStyle = '#14150E66';
      path(c, [
        [rx + 28 * k, hy + 5 * k],
        [rx + 29.5 * k, hy + 5 * k],
        [rx - 10 * k, H + 9],
        [rx - 60 * k, H + 9],
      ]);
      c.fill();
      path(c, [
        [rx + 31 * k, hy + 5 * k],
        [rx + 32.5 * k, hy + 5 * k],
        [rx + 140 * k, H + 9],
        [rx + 96 * k, H + 9],
      ]);
      c.fill();
      c.restore();
      red(hy * 0.55, 0.8);
      // artefakt (kutuphane ve oyun sayfasi), gezgin, levha
      const ms = k * (card ? 0.74 : full ? (port ? 0.95 : 1.02) : 0.8),
        fx = W * (card ? 0.33 : full ? 0.5 : 0.66),
        fy = H - (card ? 8 : full ? 22 : 4) * k,
        bob = Math.sin(T * 1.8) * 1.5 * k;
      if (E < 1)
        relic(
          c,
          W * (card ? 0.72 : full ? (port ? 0.8 : 0.76) : 0.87),
          hy + (card ? 4 : -6) * k,
          k * (card ? 0.62 : port ? 0.6 : 0.8),
          T,
          E,
        );
      if (!card) {
        const bx = W * (full ? (port ? 0.08 : 0.12) : 0.53),
          bs = k * (full ? 1.15 : 0.8);
        c.drawImage(board(), bx - 40 * bs, hy + (full ? 130 : 104) * k - 120 * bs, 80 * bs, 120 * bs);
      }
      c.fillStyle = RG(c, fx, fy, 4, 70 * ms, [0, '#000A'], [1, '#0000']);
      c.save();
      c.translate(0, fy);
      c.scale(1, 0.2);
      c.translate(0, -fy);
      c.fillRect(fx - 80 * ms, fy - 80 * ms, 160 * ms, 160 * ms);
      c.restore();
      c.drawImage(man(), fx - 100 * ms, fy - 322 * ms + bob, 200 * ms, 330 * ms);
      if (E > 0) {
        c.globalAlpha = E;
        c.drawImage(manE(), fx - 100 * ms, fy - 322 * ms + bob, 200 * ms, 330 * ms);
        c.globalAlpha = 1;
      }
      glow(c, fx + 84 * ms, fy - 188 * ms + bob, 34 * ms, '#D9E86A', 0.5 + 0.3 * Math.sin(T * 9));
      if (E > 0) {
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.globalAlpha = E * 0.3;
        c.fillStyle = RG(c, W * 0.6, hy, 10, H * 0.7, [0, '#FF6A2A66'], [1, '#FF6A2A00']);
        c.fillRect(0, 0, W, H);
        c.restore();
      }
      // on ot
      {
        const w = 1300 * k,
          h = 190 * k * (card ? 0.5 : 0.8),
          o = -(((pan * 1.3 * k) % w) + w) % w;
        for (let x = o; x < W; x += w - 1) c.drawImage(gr2(), x, H - h + (card ? 14 : 26) * k, w, h);
      }
      // kul ve tozlar
      c.save();
      for (let i = 0; i < (card ? 30 : ASH.length); i++) {
        const [a, b, s] = ASH[i],
          x = ((a + T * (0.018 + 0.05 * E) * s) % 1.1) * W,
          y = ((((b + Math.sin(T * 0.5 + i) * 0.02 + T * 0.012 * (E ? -2 : 1) * s) % 1) + 1) % 1) * H;
        c.globalAlpha = 0.25 + 0.5 * E;
        c.fillStyle = E > 0.4 ? (i % 3 ? '#FF8A44' : '#2A0C08') : i % 2 ? '#E6DCAE' : '#1B1D14';
        c.fillRect(x, y, s * 2 * k, s * 1.5 * k);
      }
      c.restore();
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      if (p.mode !== 'full') {
        zone(c, W, H, p, 0, 0);
        if (p.mode === 'hero') {
          c.fillStyle = LG(c, 0, 0, W * 0.64, 0, [0, '#0F120CEE'], [0.55, '#0F120C9C'], [1, '#0F120C00']);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t;
      if (t < CUT1) {
        zone(c, W, H, p, 0, smo(t / CUT1) * 1.2);
        veil(c, W, H, 1 - t / 0.55, '#0A0C08');
        veil(c, W, H, (t - CUT1 + 0.14) / 0.14, '#0A0C08');
      } else if (t < CUT2) {
        scan(c, W, H, t - CUT1, T);
        veil(c, W, H, 1 - (t - CUT1) / 0.22, '#0A0C08');
        veil(c, W, H, (t - CUT2 + 0.16) / 0.16, '#FFD08A');
      } else {
        const u = t - CUT2,
          sh = (Math.max(0, 1 - u / 0.9) * 9 * H) / 600;
        c.save();
        c.translate(Math.sin(T * 61) * sh, Math.cos(T * 53) * sh);
        zone(c, W, H, p, 1, 0.7 + 0.25 * smo(u / 1.8));
        c.restore();
        // sok dalgasi
        const w = u / 0.8;
        if (w < 1) {
          c.save();
          c.globalCompositeOperation = 'lighter';
          c.globalAlpha = (1 - w) * 0.8;
          c.translate(W * 0.6, H * 0.66);
          c.scale(1, 0.42);
          const R = W * (0.1 + w * 1.2);
          c.fillStyle = RG(
            c,
            0,
            0,
            R * 0.55,
            R,
            [0, '#FF9A4A00'],
            [0.72, '#FFB468'],
            [0.86, '#FFE0B0'],
            [1, '#FFC27A00'],
          );
          c.fillRect(-R, -R, R * 2, R * 2);
          c.restore();
        }
        veil(c, W, H, 1 - u / 0.5, '#FFB468');
        c.globalAlpha = smo(u / 0.5);
        c.fillStyle = LG(c, 0, 0, 0, H, [0, '#120302A0'], [0.3, '#12030240'], [0.62, '#12030248'], [1, '#120302C8']);
        c.fillRect(0, 0, W, H);
        c.globalAlpha = 1;
      }
      film(c, W, H, 0.75);
    };
  };
})();
