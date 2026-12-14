// ==== Silent Hill 2 sahnesi: sisli yol, kasaba tabelasi, arkasi donuk yuruyen adam; siren calar, duvar kagidi gibi soyulan pasli oteki dunya; yeniden sis. Birim: 600 yukseklik
const sh2Scene = (() => {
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
  const fogTile = once(() =>
      pix(320, 180, (x, y) => {
        const w = NZ(x * 4, y * 3, 4, 5),
          n = NZ(x * 4 + w, y * 4 + w * 1.5, 4, 6);
        return [206, 210, 206, 255 * cl1((n - 0.34) * 1.7) * Math.sin(y * 3.1416)];
      }),
    ),
    rust = once(() =>
      pix(SM ? 300 : 560, SM ? 210 : 380, (x, y) => {
        const w = NZ(x * 5, y * 5, 256, 5),
          n = NZ(x * 12 + w * 3, y * 9 + w * 4, 256, 6),
          d = NZ(x * 40, y * 5 + 20, 256, 4),
          C = ramp(
            [
              [14, 8, 7],
              [48, 18, 12],
              [104, 40, 20],
              [150, 70, 34],
              [92, 74, 62],
            ],
            n * 1.35 - 0.2 + (d - 0.5) * 0.25,
          ),
          v = 0.55 + 0.6 * w;
        return C.map(q => q * v);
      }),
    );
  const tree = (g, x, y, h, a, d, s) => {
    if (d < 1 || h < 5) return;
    const X = x + Math.cos(a) * h,
      Y = y + Math.sin(a) * h;
    g.lineWidth = Math.max(0.6, d * 1.25);
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo((x + X) / 2 + hz(s, 3) * 6 - 3, (y + Y) / 2, X, Y);
    g.stroke();
    const n = 2 + (hz(s, 4) > 0.6);
    for (let i = 0; i < n; i++)
      tree(
        g,
        X,
        Y,
        h * (0.62 + 0.2 * hz(s, i + 5)),
        a + (i - (n - 1) / 2) * 0.75 + (hz(s, i + 9) - 0.5) * 0.5,
        d - 1,
        s * 3.7 + i + 1,
      );
  };
  const woods = (sd, n, col, h) =>
    mk(900, 420, K, g => {
      g.strokeStyle = col;
      g.lineCap = 'round';
      for (let i = 0; i < n; i++)
        tree(
          g,
          ((i + hz(i, sd)) * 900) / n,
          420,
          h * (0.7 + 0.6 * hz(i, sd + 1)),
          -1.57 + (hz(i, sd + 2) - 0.5) * 0.25,
          6,
          i + sd,
        );
    });
  const far = woods(3, 9, '#8E9592', 66),
    near = woods(17, 6, '#3B4140', 92);
  // yol yuzeyi (perspektif) 900x260
  const road = mk(900, 260, K, g => {
    g.fillStyle = LG(g, 0, 0, 0, 260, [0, '#A7ADAA'], [0.25, '#747B79'], [1, '#252A2B']);
    g.fillRect(0, 0, 900, 260);
    P(g, [
      [430, 0],
      [470, 0],
      [900, 260],
      [0, 260],
    ]);
    g.fillStyle = LG(g, 0, 0, 0, 260, [0, '#9AA09E'], [0.3, '#5A6061'], [1, '#15191B']);
    g.fill();
    for (let i = 0; i < 600; i++) {
      const v = Math.pow(hz(i, 2), 0.6),
        y = v * 260;
      g.fillStyle = hz(i, 3) > 0.5 ? '#0000001C' : '#FFFFFF12';
      g.fillRect(450 + (hz(i, 1) - 0.5) * 2 * (20 + 430 * v), y, 1 + 9 * v, 1 + 1.6 * v);
    }
    for (let i = 0; i < 9; i++) {
      const a = Math.pow(i / 9, 1.7),
        b = Math.pow((i + 0.5) / 9, 1.7);
      P(g, [
        [450 - 1 - 6 * a, a * 260],
        [450 + 1 + 6 * a, a * 260],
        [450 + 1 + 6 * b, b * 260],
        [450 - 1 - 6 * b, b * 260],
      ]);
      g.fillStyle = '#CFC9A4' + ['30', '3A', '44', '50', '5C', '66', '70', '7A', '80'][i];
      g.fill();
    }
    g.strokeStyle = '#0B0D0E88';
    g.lineWidth = 1.4;
    for (let i = 0; i < 7; i++) {
      g.beginPath();
      let x = 150 + i * 95,
        y = 255;
      g.moveTo(x, y);
      for (let k = 0; k < 7; k++) {
        x += (450 - x) * 0.14 + (hz(i * 9 + k) - 0.5) * 24;
        y -= 15;
        g.lineTo(x, y);
      }
      g.stroke();
    }
  });
  // tabela 300x230
  const sign = mk(300, 230, SM ? 1.2 : 2, g => {
    g.fillStyle = '#3A332B';
    g.fillRect(46, 120, 12, 110);
    g.fillRect(242, 120, 12, 110);
    const a = LG(g, 0, 20, 0, 150, [0, '#5E6A60'], [1, '#39443D']);
    g.fillStyle = '#2A2620';
    g.beginPath();
    g.roundRect(14, 16, 272, 126, 10);
    g.fill();
    g.fillStyle = a;
    g.beginPath();
    g.roundRect(21, 23, 258, 112, 7);
    g.fill();
    g.strokeStyle = '#C9C6AE';
    g.lineWidth = 2;
    g.beginPath();
    g.roundRect(28, 30, 244, 98, 5);
    g.stroke();
    g.fillStyle = '#D8D4BC';
    g.textAlign = 'center';
    g.font = 'italic 600 19px Georgia,serif';
    g.fillText('Welcome to', 150, 62);
    g.font = '600 33px Georgia,serif';
    g.fillText('Silent Hill', 150, 99);
    g.font = '12px Georgia,serif';
    g.fillText('South Vale', 150, 118);
    g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 160; i++) {
      g.fillStyle = hz(i, 2) > 0.5 ? '#6B3A1E2E' : '#1612102E';
      g.beginPath();
      g.ellipse(hz(i, 1) * 300, hz(i, 3) * 150, 2 + 9 * hz(i, 4), 1 + 4 * hz(i, 5), hz(i) * 3, 0, 7);
      g.fill();
    }
    for (let i = 0; i < 26; i++) {
      g.fillStyle = LG(g, 0, 130, 0, 60, [0, '#5B2C16AA'], [1, '#5B2C1600']);
      g.fillRect(hz(i, 8) * 290, 60, 1.5 + 3 * hz(i, 9), 80);
    }
  });
  // adam: haki mont, arkadan, yuruyus. f: adim acisi
  const man = (g, f, dark) => {
    const c = (a, b) => (dark ? b : a),
      s = Math.sin(f),
      leg = (d, q) => {
        g.fillStyle = c('#2E3534', '#120A08');
        P(g, [
          [d * 3 - 8, -92],
          [d * 3 + 9, -92],
          [d * 8 + 8 + q * 3, -46],
          [d * 8 + 9, -6 - Math.max(0, q) * 9],
          [d * 8 - 7, -6 - Math.max(0, q) * 9],
          [d * 8 - 8 + q * 2, -48],
        ]);
        g.fill();
        g.fillStyle = c('#1C1B19', '#0B0605');
        g.beginPath();
        g.ellipse(d * 8 + 1, -4 - Math.max(0, q) * 9, 10, 5, 0, 0, 7);
        g.fill();
      };
    leg(-1, s);
    leg(1, -s);
    const J = LG(
      g,
      -30,
      0,
      32,
      0,
      [0, c('#3B4233', '#170D09')],
      [0.5, c('#5F6650', '#2E170F')],
      [1, c('#454B3A', '#1B0F0B')],
    );
    for (const d of [-1, 1]) {
      g.save();
      g.translate(d * 24, -160);
      g.rotate(d * -0.07 + s * d * 0.09);
      g.fillStyle = J;
      g.beginPath();
      g.roundRect(-8.5, -6, 17, 66, 8);
      g.fill();
      g.fillStyle = c('#B08C74', '#3A1C13');
      g.beginPath();
      g.ellipse(0, 64, 5.5, 8, 0, 0, 7);
      g.fill();
      g.restore();
    }
    g.fillStyle = J;
    g.beginPath();
    g.moveTo(-28, -164);
    g.quadraticCurveTo(-14, -176, 0, -177);
    g.quadraticCurveTo(14, -176, 28, -164);
    g.lineTo(26, -110);
    g.lineTo(25, -84);
    g.quadraticCurveTo(0, -78, -25, -84);
    g.lineTo(-26, -110);
    g.closePath();
    g.fill();
    g.strokeStyle = '#0004';
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(-26, -104);
    g.lineTo(26, -104);
    g.moveTo(-24, -148);
    g.quadraticCurveTo(0, -140, 24, -148);
    g.moveTo(0, -142);
    g.lineTo(0, -84);
    g.stroke();
    g.fillStyle = c('#4C5340', '#23120C');
    g.beginPath();
    g.ellipse(0, -174, 14, 8, 0, 0, 7);
    g.fill();
    g.fillStyle = c('#B7937A', '#3C1D14');
    g.fillRect(-6, -186, 12, 12);
    g.beginPath();
    g.ellipse(0, -195, 11.5, 14, 0, 0, 7);
    g.fill();
    g.fillStyle = c('#8A7046', '#1E110B');
    g.beginPath();
    g.ellipse(0, -199, 13, 14.5, 0, 0, 7);
    g.fill();
    g.fillRect(-11, -199, 22, 12);
    g.strokeStyle = c('#6D5734', '#120906');
    g.lineWidth = 1;
    for (let i = 0; i < 7; i++) {
      g.beginPath();
      g.moveTo(-9 + i * 3, -211);
      g.quadraticCurveTo(-11 + i * 3.6, -196, -9 + i * 3, -186);
      g.stroke();
    }
  };
  // oteki dunya: pasli izgara koridor + zincirler
  const other = mk(900, 600, SM ? 0.8 : 1.25, g => {
    g.drawImage(rust(), 0, 0, 900, 600);
    g.fillStyle = '#0009';
    P(g, [
      [330, 190],
      [570, 190],
      [570, 430],
      [330, 430],
    ]);
    g.fill();
    for (const [a, b] of [
      [
        [0, 0],
        [330, 190],
      ],
      [
        [900, 0],
        [570, 190],
      ],
      [
        [0, 600],
        [330, 430],
      ],
      [
        [900, 600],
        [570, 430],
      ],
    ]) {
      g.strokeStyle = '#000C';
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(...a);
      g.lineTo(...b);
      g.stroke();
    }
    g.strokeStyle = '#0B060588';
    for (let i = 0; i < 34; i++) {
      const u = i / 33;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(u * 900, 600);
      g.lineTo(330 + u * 240, 430);
      g.stroke();
    }
    for (let i = 0; i < 16; i++) {
      const v = Math.pow(i / 15, 1.8),
        y = 430 + 170 * v,
        x = 330 - 330 * v;
      g.lineWidth = 1 + 3 * v;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(900 - x, y);
      g.stroke();
    }
    for (let i = 0; i < 9; i++) {
      const v = Math.pow(i / 8, 1.6),
        x = 330 - 330 * v;
      for (const d of [0, 1]) {
        const X = d ? 900 - x : x;
        g.lineWidth = 2 + 7 * v;
        g.strokeStyle = '#150A07';
        g.beginPath();
        g.moveTo(X, 190 - 190 * v);
        g.lineTo(X, 430 + 170 * v);
        g.stroke();
      }
    }
    for (let i = 0; i < 24; i++) {
      const x = hz(i, 5) * 900;
      g.fillStyle = LG(g, 0, 0, 0, 200 + 300 * hz(i, 6), [0, '#3A0A06CC'], [1, '#3A0A0600']);
      g.fillRect(x, 0, 3 + 16 * hz(i, 7), 200 + 300 * hz(i, 6));
    }
    const q = g.createRadialGradient(450, 300, 60, 450, 300, 560);
    q.addColorStop(0, '#FF6A2A22');
    q.addColorStop(0.35, '#0000');
    q.addColorStop(1, '#000D');
    g.fillStyle = q;
    g.fillRect(0, 0, 900, 600);
  });
  // piramit basli siluet
  const pyr = mk(260, 420, SM ? 1 : 1.7, g => {
    g.fillStyle = LG(g, 0, 0, 260, 0, [0, '#060302'], [0.6, '#1B0C07'], [1, '#5A2412']);
    P(g, [
      [70, 190],
      [190, 186],
      [204, 300],
      [216, 412],
      [52, 412],
      [62, 300],
    ]);
    g.fill();
    P(g, [
      [66, 200],
      [40, 260],
      [46, 330],
      [62, 332],
      [64, 268],
      [84, 226],
    ]);
    g.fill();
    P(g, [
      [188, 198],
      [214, 256],
      [206, 330],
      [190, 332],
      [194, 268],
      [176, 226],
    ]);
    g.fill();
    g.fillStyle = LG(g, 40, 40, 230, 200, [0, '#1A0B07'], [0.5, '#4A1E10'], [1, '#8A3C1C']);
    P(g, [
      [126, 14],
      [226, 196],
      [150, 232],
      [34, 190],
    ]);
    g.fill();
    g.fillStyle = '#0008';
    P(g, [
      [126, 14],
      [34, 190],
      [150, 232],
    ]);
    g.fill();
    g.strokeStyle = '#A0522A88';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(126, 14);
    g.lineTo(150, 232);
    g.stroke();
    g.fillStyle = LG(g, 0, 100, 0, 420, [0, '#6A4632'], [1, '#1C0E08']);
    P(g, [
      [216, 318],
      [232, 322],
      [252, 420],
      [206, 420],
    ]);
    g.fill();
  });
  prep(fogTile, rust, far, near, road, sign, other, pyr);
  const A = 2.5,
    B = 4.3;
  return () => {
    let T = 2,
      mx = 0;
    const fog = (c, W, H, y, h, a, sp, col) => {
      const f = fogTile(),
        w = Math.max(W * 1.1, h * 2.4),
        x = -(((T * sp * w * 0.02 + mx * 20) % w) + w) % w;
      c.save();
      c.globalAlpha = a;
      for (let i = x; i < W; i += w - 1) c.drawImage(f, i, y, w, h);
      c.restore();
    };
    const town = (c, W, H, p, walk) => {
      const card = p.mode === 'card',
        full = p.mode === 'full',
        k = H / 600,
        hy = H * (card ? 0.56 : 0.6);
      c.fillStyle = LG(c, 0, 0, 0, H, [0, '#7E8784'], [0.45, '#B4BAB6'], [0.62, '#C6CAC5'], [1, '#6B7270']);
      c.fillRect(0, 0, W, H);
      const z = 1 + walk * 0.1;
      c.save();
      c.translate(W / 2, hy);
      c.scale(z, z);
      c.translate(-W / 2, -hy);
      const lay = (o, s, off, y, a) => {
        const w = 900 * s * k;
        c.globalAlpha = a;
        for (let x = -(((off * k - mx * 18 * s) % w) + w) % w; x < W * 1.1; x += w - 1)
          c.drawImage(o(), x, y - 420 * s * k, w, 420 * s * k);
        c.globalAlpha = 1;
      };
      lay(far, 0.62, 120, hy + 12 * k, 0.5);
      fog(c, W, H, hy - 190 * k, 230 * k, 0.7, 1);
      const rw = Math.max(W * 1.1, 900 * k);
      c.drawImage(road(), (W - rw) / 2, hy, rw, H - hy + 30 * k);
      lay(near, 0.84, 330, hy + 40 * k, 0.62);
      fog(c, W, H, hy - 120 * k, 220 * k, 0.75, -1.4);
      if (!card) {
        const s = k * (full ? 0.86 : 0.62),
          x = full ? W * 0.5 - (W > H ? 330 : 190) * k : W * 0.46;
        c.globalAlpha = 0.94;
        c.drawImage(sign(), x, hy - 96 * s, 300 * s * 1.02, 230 * s);
        c.globalAlpha = 1;
      }
      c.restore();
      const ms = k * (card ? 1.15 : full ? 1.5 : 1) * (1 - 0.16 * walk),
        px = W * (card ? 0.5 : full ? 0.54 : 0.76),
        py = H - (card ? H * 0.12 : full ? 40 * k : 24 * k) - walk * 46 * k,
        f = T * (full ? 5.2 : 0);
      c.save();
      c.translate(px, py);
      c.scale(ms, ms);
      c.fillStyle = '#0D101066';
      c.beginPath();
      c.ellipse(0, -1, 30, 6, 0, 0, 7);
      c.fill();
      c.translate(0, -Math.abs(Math.sin(f)) * 2.4);
      man(c, f, 0);
      c.restore();
      fog(c, W, H, H * 0.5, H * 0.62, card ? 0.42 : 0.5, 2.4);
      fog(c, W, H, H * 0.2, H * 0.8, 0.3, -2);
      c.fillStyle = '#F4F6F2';
      for (let i = 0; i < (SM ? 26 : 60); i++) {
        const x = ((hz(i, 3) + T * 0.01 * (1 + hz(i, 5))) % 1) * W,
          y = ((hz(i, 4) + T * 0.03 * (0.5 + hz(i, 6))) % 1) * H;
        c.globalAlpha = 0.16 + 0.3 * hz(i, 7);
        c.beginPath();
        c.arc(x + Math.sin(T + i) * 6 * k, y, (0.7 + 1.6 * hz(i, 8)) * k, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
    };
    const hell = (c, W, H, t) => {
      const s = Math.max(W / 900, H / 600) * (1.05 + t * 0.09),
        k = H / 600,
        j = t < 0.5 ? (Math.random() - 0.5) * 8 * k : 0;
      c.save();
      c.translate(W / 2 + j, H / 2);
      c.scale(s, s);
      c.translate(-450, -300);
      c.drawImage(other(), 0, 0, 900, 600);
      c.restore();
      const fl = 0.5 + 0.5 * Math.sin(T * 21) * Math.sin(T * 7.3),
        u = smo((t - 0.45) / 1.2);
      glow(c, W / 2, H * 0.5, H * 0.45, '#FF7A36', 0.25 + 0.3 * fl);
      const ps = k * (0.62 + 0.34 * u);
      c.globalAlpha = smo((t - 0.2) / 0.5);
      c.drawImage(pyr(), W / 2 - 130 * ps, H * 0.76 - 420 * ps + 60 * k * u, 260 * ps, 420 * ps);
      c.globalAlpha = 1;
      for (let i = 0; i < (SM ? 30 : 70); i++) {
        const x = ((hz(i, 13) + T * 0.02) % 1) * W,
          y = (1.1 - ((hz(i, 14) + T * 0.11 * (0.4 + hz(i, 15))) % 1.2)) * H;
        c.globalAlpha = 0.35 + 0.5 * hz(i, 16);
        c.fillStyle = hz(i, 17) > 0.6 ? '#FF8A3C' : '#120806';
        c.fillRect(x, y, (1.5 + 3 * hz(i, 18)) * k, (1.5 + 2.5 * hz(i, 19)) * k);
      }
      c.globalAlpha = 1;
      if (hz(Math.floor(T * 14)) > 0.8) veil(c, W, H, 0.4, '#050202');
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      if (p.mode !== 'full') {
        town(c, W, H, p, 0);
        if (p.mode === 'hero') {
          c.fillStyle = LG(c, 0, 0, W * 0.7, 0, [0, '#1B1F1FF0'], [0.5, '#1B1F1FB8'], [1, '#1B1F1F00']);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t,
        k = H / 600;
      if (t < A) {
        town(c, W, H, p, smo(t / A));
        veil(c, W, H, 1 - t / 0.6, '#101313');
        if (t > A - 0.9) {
          const u = (t - A + 0.9) / 0.9; // dunya pul pul soyulur
          c.save();
          const n = SM ? 9 : 14,
            q = W / n,
            m = Math.ceil(H / q);
          c.beginPath();
          for (let i = 0; i < n; i++)
            for (let b = 0; b < m; b++) {
              const r = hz(i * 13 + b * 7, 3) * 0.75;
              if (u > r) {
                const z = smo((u - r) / 0.22) * 1.06;
                const X = (i + 0.5) * q,
                  Y = (b + 0.5) * q;
                for (let a = 0; a < 7; a++) {
                  const an = a * 0.8976 + hz(i + b * 5),
                    R = q * 0.78 * z * (0.8 + 0.4 * hz(i * 7 + a, b));
                  a
                    ? c.lineTo(X + Math.cos(an) * R, Y + Math.sin(an) * R)
                    : c.moveTo(X + Math.cos(an) * R, Y + Math.sin(an) * R);
                }
                c.closePath();
              }
            }
          c.clip();
          hell(c, W, H, 0);
          c.restore();
        }
      } else if (t < B) {
        hell(c, W, H, t - A);
        veil(c, W, H, (t - B + 0.16) / 0.16, '#E9ECE8');
      } else {
        const u = t - B;
        town(c, W, H, p, 1);
        fog(c, W, H, 0, H, 0.5 + 0.4 * Math.exp(-u), 3);
        c.fillStyle = '#1B202066';
        c.fillRect(0, 0, W, H);
        veil(c, W, H, 1 - u / 0.9, '#E9ECE8');
      }
      film(c, W, H, 0.9);
    };
  };
})();
