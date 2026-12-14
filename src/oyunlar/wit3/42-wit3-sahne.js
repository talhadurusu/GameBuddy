// ==== The Witcher 3 sahnesi: ay isiginda karli vadi, harabe kale, camlar, kayalikta bir avci; sonra kilic, runler ve kesik. Birim: 600 yukseklik
const wit3Scene = (() => {
  const U = 600,
    TW = 1800,
    DK = innerWidth < 700 ? 0.8 : 1.25;
  const mk = (f, h) =>
      once(() => {
        const c = CV(TW * DK, h * DK),
          g = c.getContext('2d');
        g.scale(DK, DK);
        f(g);
        return { c, h };
      }),
    stops = (q, ...s) => {
      s.forEach(([o, c]) => q.addColorStop(o, c));
      return q;
    };
  const sky = once(() =>
    pix(360, 240, (x, y) => {
      const n = NZ(x * 5, y * 9 + 3, 256, 6),
        m = NZ(x * 9 + n * 2, y * 20 + 50, 256, 5),
        r = Math.hypot((x - 0.66) * 1.5, y - 0.3),
        lit = Math.exp(-r * 3.4),
        C = ramp(
          [
            [9, 14, 24],
            [19, 30, 46],
            [42, 60, 80],
            [86, 106, 122],
          ],
          y * 0.95 + lit * 0.45,
        ),
        cl = smo((m - 0.47) * 4.2) * smo(1.25 - y * 0.9);
      return C.map((v, i) => v + cl * ([150, 166, 184][i] * (0.16 + lit * 0.85) - v * 0.32));
    }),
  );
  const moon = once(() =>
    pix(220, 220, (x, y) => {
      const r = Math.hypot(x * 2 - 1, y * 2 - 1),
        s = NZ(x * 8 + 5, y * 8 - 4 + 64, 256, 5),
        c = NZ(x * 16, y * 16 + 30, 256, 3),
        v = (0.74 + 0.26 * smo((s - 0.36) * 4)) * (0.93 + 0.12 * c) * (1 - 0.2 * r * r);
      return [242 * v, 240 * v, 228 * v, 255 * cl1((1 - r) * 70)];
    }),
  );
  // karli dag sirasi: sirt cizgisi boyunca isikli ve golgeli yuz
  const ridge = (sd, base, amp, f, lit, dark, haze) =>
    once(() => {
      const w = 900,
        h = 300,
        top = [];
      for (let x = 0; x < w; x++) {
        let v = 0,
          a = 1,
          q = f;
        for (let o = 0; o < 6; o++) {
          v += a * (1 - Math.abs(2 * NZ((x / w) * q, sd + o * 9, q, 1) - 1));
          a *= 0.48;
          q *= 2;
        }
        top.push(h - base - amp * (v / 1.9));
      }
      return pix(w, h, (X, Y) => {
        const x = (X * w) | 0,
          y = Y * h,
          d = y - top[x];
        if (d < 0) return [0, 0, 0, d > -1 ? 255 * (1 + d) : 0];
        const n = NZ(X * 34 + (x % 37) * 0.004, Y * 13 + sd, 34, 6),
          e = NZ(X * 34 + (x % 37) * 0.004 + 0.3, Y * 13 + sd - 0.15, 34, 6),
          rg = Math.pow(1 - Math.abs(2 * NZ(X * 46, Y * 9 + sd + 80, 46, 5) - 1), 2),
          sl = (top[(x + 5) % w] - top[(x + w - 5) % w]) / 10,
          s = cl1(0.52 + (n - e) * 6 - sl * 0.5),
          sn = cl1(0.35 + 0.75 * rg + (60 - d) * 0.004),
          C = lit.map((v, i) => dark[i] + (v - dark[i]) * s * (0.35 + 0.65 * sn)),
          m = cl1(d / 150);
        return C.map((v, i) => v + (haze[i] - v) * m * 0.85);
      });
    });
  const mFar = ridge(5, 92, 168, 5, [150, 168, 188], [48, 64, 84], [98, 118, 136]),
    mMid = ridge(31, 48, 150, 7, [122, 140, 158], [46, 61, 77], [80, 100, 116]);
  // harabe kale: burclar, mazgallar, yikik sur
  const keep = once(() => {
    const k = 2,
      c = CV(330 * k, 250 * k),
      g = c.getContext('2d');
    g.scale(k, k);
    const tw = (x, w, y, roof, br) => {
      g.fillStyle = stops(g.createLinearGradient(x, 0, x + w, 0), [0, '#141D27'], [0.62, '#2A3846'], [1, '#66798A']);
      g.beginPath();
      g.moveTo(x - 2, 250);
      g.lineTo(x, y);
      if (br) {
        for (let i = 0; i <= 6; i++) g.lineTo(x + (w * i) / 6, y + br * hz(i, x) * (i / 6));
      } else g.lineTo(x + w, y);
      g.lineTo(x + w + 3, 250);
      g.fill();
      if (!br) {
        g.fillRect(x - 4, y - 7, w + 8, 9);
        for (let i = 0; i < w + 6; i += 7) g.fillRect(x - 4 + i, y - 13, 4, 7);
      }
      if (roof) {
        g.fillStyle = stops(g.createLinearGradient(x, 0, x + w, 0), [0, '#10161E'], [0.7, '#34434F'], [1, '#A6B6C2']);
        g.beginPath();
        g.moveTo(x - 6, y - 8);
        g.quadraticCurveTo(x + w * 0.42, y - roof * 0.45, x + w / 2, y - roof);
        g.quadraticCurveTo(x + w * 0.58, y - roof * 0.45, x + w + 6, y - 8);
        g.fill();
        g.fillRect(x + w / 2 - 0.6, y - roof - 12, 1.2, 13);
      }
      for (let i = 0; i < w * 2; i++) {
        g.fillStyle = hz(i, x) > 0.5 ? '#0006' : '#9FB2C022';
        g.fillRect(x + hz(i, 3) * w, y + 4 + hz(i, 4) * (240 - y), 2 + hz(i, 5) * 4, 1);
      }
    };
    tw(4, 60, 178, 0, 34);
    tw(60, 206, 158, 0, 0);
    tw(92, 44, 104, 60);
    tw(150, 34, 90, 66);
    tw(196, 52, 118, 0, 26);
    tw(262, 30, 132, 46);
    tw(288, 38, 190, 0, 22);
    [
      [112, 122],
      [166, 104],
      [168, 132],
      [218, 150],
      [276, 152],
      [84, 176],
      [140, 178],
      [234, 180],
    ].forEach(([x, y], i) => {
      g.fillStyle = i % 3 === 1 ? '#FFB45A' : '#070B10';
      g.beginPath();
      g.arc(x, y, 2, Math.PI, 0);
      g.lineTo(x + 2, y + 7);
      g.lineTo(x - 2, y + 7);
      g.fill();
    });
    g.globalCompositeOperation = 'source-atop';
    g.fillStyle = stops(g.createLinearGradient(0, 70, 0, 250), [0, '#48607400'], [1, '#48607AE8']);
    g.fillRect(0, 0, 330, 250);
    g.globalCompositeOperation = 'destination-out';
    g.fillStyle = stops(g.createLinearGradient(0, 165, 0, 248), [0, '#0000'], [1, '#000']);
    g.fillRect(0, 165, 330, 85);
    return c;
  });
  // tek cam: golgeli dallar, ay tarafinda kar
  const pine = (g, x, y, h, col, sn, sd) => {
    const n = Math.round(13 + h / 22),
      w = h * 0.2;
    g.fillStyle = col;
    g.fillRect(x - h * 0.011, y - h * 0.5, h * 0.022, h * 0.52);
    for (let s = 0; s < 2; s++)
      for (let i = 0; i < n; i++) {
        const f = i / (n - 1),
          yy = y - h + f * h * 0.93,
          ww = w * (0.07 + Math.pow(f, 0.85) * 0.95) * (0.78 + 0.42 * hz(i, sd)),
          dr = h * 0.035 * (1 + f * 1.5);
        g.fillStyle = s ? sn : col;
        g.beginPath();
        if (!s)
          for (const q of [1, -1]) {
            const W2 = ww * (0.86 + 0.28 * hz(i + q * 5, sd + 1)) * q;
            g.moveTo(x, yy - dr * 1.3);
            g.lineTo(x + W2 * 0.45, yy + dr * 0.15);
            g.lineTo(x + W2, yy + dr * (0.9 + 0.4 * hz(i, sd + q)));
            for (let j = 3; j >= 0; j--) {
              g.lineTo(x + W2 * (j * 0.25 + 0.1), yy + dr * (0.5 + 0.14 * j));
              g.lineTo(x + W2 * j * 0.25, yy + dr * (1.1 + 0.1 * j));
            }
            g.closePath();
          }
        else {
          const W2 = ww * (0.7 + 0.2 * hz(i, sd + 9));
          g.moveTo(x + W2 * 0.12, yy - dr * 0.75);
          g.quadraticCurveTo(x + W2 * 0.5, yy - dr * 0.1, x + W2 * 0.98, yy + dr * 0.72);
          g.quadraticCurveTo(x + W2 * 0.5, yy + dr * 0.32, x + W2 * 0.12, yy - dr * 0.2);
        }
        g.fill();
      }
  };
  const wood = (sd, cnt, hm, col, sn, fog) =>
    mk(
      g => {
        const N = [];
        for (let i = 0; i < cnt; i++)
          N.push([
            ((i + hz(i, sd) * 0.9) / cnt) * TW,
            hm * (0.5 + 0.55 * hz(i, sd + 1) * (0.6 + 0.8 * NZ((i / cnt) * 7, sd, 7, 2))),
          ]);
        const by = hm * 1.12;
        N.sort((a, b) => b[1] - a[1]).forEach(([x, h], i) => {
          for (const o of [-TW, 0, TW])
            if (x + o > -130 && x + o < TW + 130) pine(g, x + o, by + hz(i, sd + 4) * 8, h, col, sn, i + sd);
        });
        g.fillStyle = col;
        g.beginPath();
        g.moveTo(0, by + 95);
        for (let x = 0; x <= TW; x += 12) g.lineTo(x, by - 4 - hm * 0.16 * NZ((x / TW) * 9, sd + 3, 9, 4));
        g.lineTo(TW, by + 95);
        g.fill();
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = stops(g.createLinearGradient(0, by - hm * 0.95, 0, by), [0, fog + '00'], [1, fog + 'D8']);
        g.fillRect(0, 0, TW, by + 90);
      },
      hm * 1.12 + 60,
    );
  const w1 = wood(3, 120, 92, '#33485A', '#8296A655', '#6F8798'),
    w2 = wood(17, 66, 150, '#1B2A37', '#7288994D', '#4A6070');
  const FR = {},
    fir = (h, d) =>
      FR[d] ||
      (FR[d] = (() => {
        const k = DK * 1.1,
          c = CV(h * 0.62 * k, h * 1.06 * k),
          g = c.getContext('2d');
        c.k = k;
        g.scale(k, k);
        pine(g, h * 0.31, h * 1.03, h, '#070C11', '#50657655', d);
        return c;
      })());
  const mist = once(() => {
    const c = CV(700, 180),
      g = c.getContext('2d');
    g.drawImage(
      pix(350, 90, (x, y) => {
        const n = NZ(x * 5, y * 3, 5, 5),
          a = smo((n - 0.36) * 2.9) * Math.pow(Math.sin(y * 3.1416), 1.5);
        return [186, 204, 216, 190 * a];
      }),
      0,
      0,
      700,
      180,
    );
    return c;
  });
  const tile = (c, l, off, y, k, W) => {
    const w = TW * k;
    for (let x = -(((off * k) % w) + w) % w; x < W; x += w - 0.5) c.drawImage(l.c, x, y, w, l.h * k);
  };
  // kayalik: karli kaya yuzu
  const cliff = once(() =>
    pix(1140, 330, (X, Y) => {
      X *= 1.5;
      const y = Y * 330,
        e = 64 + 18 * NZ(X * 9, 2, 256, 4) + Math.pow(cl1((0.36 - X) / 0.36), 1.7) * 210 + Math.max(0, X - 0.6) * 70,
        d = y - e;
      if (d < 0) return [0, 0, 0, d > -1.2 ? 255 * (1 + d / 1.2) : 0];
      const n = NZ(X * 24, Y * 13 + 60, 256, 6),
        q = NZ(X * 24 + 0.3, Y * 13 + 59.7, 256, 6),
        cr = Math.abs(2 * NZ(X * 7 + Y * 2, Y * 5 + 20, 256, 5) - 1),
        cv = Math.abs(2 * NZ(X * 13 - Y * 3, Y * 3 + 140, 256, 4) - 1),
        s = cl1(0.44 + (n - q) * 6.5),
        sn = smo((9 + n * 24 - d) / 8) + smo((n - q) * 9 - 0.35) * 0.55 * cl1(1.2 - d / 190),
        C = ramp(
          [
            [9, 13, 18],
            [28, 37, 47],
            [66, 81, 95],
          ],
          (s * (1 - 0.5 * cl1(d / 230)) + 0.08) * (0.35 + 0.65 * smo(Math.min(cr * 9, cv * 12))),
        );
      return C.map((v, i) => v + ([178, 196, 212][i] * (0.5 + 0.5 * n) - v) * cl1(sn));
    }),
  );
  // avci: arkadan, hafif yan; agirlik sol bacakta, sirtinda iki kilic
  const BODY = [
    [-11, 0],
    [-13, -3],
    [-10, -8],
    [-11, -22],
    [-12.5, -34],
    [-11, -46],
    [-12, -55],
    [-10, -62],
    [-13.5, -70],
    [-18, -66],
    [-22, -57],
    [-24, -49],
    [-26.5, -47],
    [-28.5, -50],
    [-26, -58],
    [-22, -68],
    [-18.5, -77],
    [-14, -83],
    [-7, -86.5],
    [-4, -89],
    [-4.6, -94],
    [-4.4, -99],
    [-1, -103.2],
    [3.6, -102.6],
    [6.2, -98.6],
    [6.4, -95.8],
    [7.6, -93.2],
    [6.3, -92],
    [5.8, -89.6],
    [4, -87.6],
    [9, -85],
    [14.6, -81.5],
    [17.2, -74],
    [18.2, -64],
    [19.2, -54],
    [18.4, -45],
    [16.8, -41.5],
    [14, -43.5],
    [14.6, -52],
    [12.6, -62],
    [11.4, -68],
    [10, -60],
    [11.6, -52],
    [11, -42],
    [12.5, -30],
    [13.4, -18],
    [13.6, -8],
    [17.6, -3],
    [17.4, 0],
    [8.6, 0],
    [8, -10],
    [6.4, -24],
    [3, -38],
    [0.4, -43],
    [-1.6, -36],
    [-3.6, -22],
    [-4.4, -9],
    [-3.4, -2],
    [-3.6, 0],
  ];
  const smoothPath = (g, P) => {
    g.beginPath();
    g.moveTo(...P[0]);
    const n = P.length,
      k = 0.145;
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
  const hunter = once(() => {
    const k = 5,
      c = CV(90 * k, 130 * k),
      g = c.getContext('2d');
    g.scale(k, k);
    g.translate(45, 124);
    const sw = (x, y, a, far) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.fillStyle = stops(g.createLinearGradient(-2, 0, 2, 0), [0, '#0B0E12'], [0.6, '#20262C'], [1, '#6E7D89']);
      g.beginPath();
      g.moveTo(-1.9, 0);
      g.lineTo(1.9, 0);
      g.lineTo(1.4, 56);
      g.lineTo(0, 60);
      g.lineTo(-1.4, 56);
      g.fill();
      g.fillStyle = far ? '#C6D2DA' : '#8E9BA5';
      g.beginPath();
      g.moveTo(-6.4, -1.8);
      g.quadraticCurveTo(0, 0.6, 6.4, -1.8);
      g.lineTo(6, 0.4);
      g.quadraticCurveTo(0, 2.4, -6, 0.4);
      g.fill();
      g.fillStyle = '#1A1512';
      g.fillRect(-1, -15, 2, 14);
      g.fillStyle = '#5E6A73';
      for (let i = 0; i < 5; i++) g.fillRect(-1, -14 + i * 2.7, 2, 0.5);
      g.fillStyle = far ? '#E4ECF1' : '#A9B5BD';
      g.beginPath();
      g.arc(0, -16.4, 1.9, 0, 7);
      g.fill();
      g.restore();
    };
    smoothPath(g, BODY);
    g.fillStyle = stops(g.createLinearGradient(-26, 0, 22, 0), [0, '#0A0E13'], [0.55, '#151C24'], [1, '#34424F']);
    g.fill();
    g.save();
    smoothPath(g, BODY);
    g.clip();
    g.strokeStyle = '#05080B';
    g.lineWidth = 0.8;
    for (let i = 0; i < 9; i++) {
      g.beginPath();
      g.moveTo(-14, -80 + i * 3.4);
      g.quadraticCurveTo(0, -77 + i * 3.4, 14, -80 + i * 3.4);
      g.stroke();
    }
    g.fillStyle = '#2B2019';
    g.fillRect(-16, -51, 32, 3.4);
    g.fillStyle = '#8C9AA4';
    g.fillRect(-1.4, -51.2, 4, 3.8);
    g.strokeStyle = '#3A2C22';
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(-14, -56);
    g.lineTo(12, -83);
    g.stroke();
    g.fillStyle = '#0D1217';
    [-13, 4].forEach(x => {
      for (let i = 0; i < 3; i++) g.fillRect(x, -18 + i * 4.5, 14, 1.1);
    });
    for (let i = 0; i < 150; i++) {
      g.fillStyle = i % 2 ? '#7D90A01C' : '#0004';
      g.fillRect(-26 + hz(i, 1) * 46, -86 + hz(i, 2) * 84, 0.5 + hz(i, 3) * 2.6, 0.6);
    }
    g.restore();
    [
      [-13, -81, 7.6, 5],
      [12, -80.6, 6.6, 4.8],
    ].forEach(([x, y, a, b], n) => {
      g.fillStyle = stops(
        g.createLinearGradient(x - a, y - b, x + a, y + b),
        [0, '#2B3742'],
        [n ? 0.2 : 0.9, n ? '#70828F' : '#10161C'],
      );
      for (let i = 2; i >= 0; i--) {
        g.beginPath();
        g.ellipse(x + (n ? i : -i) * 1.3, y + i * 3.1, a - i * 0.9, b - i * 0.5, n ? 0.35 : -0.35, 0, 7);
        g.fill();
        g.strokeStyle = '#05080BAA';
        g.lineWidth = 0.5;
        g.stroke();
      }
    });
    // ay tarafinin parlak kenari
    const r = CV(90 * k, 130 * k),
      h = r.getContext('2d');
    h.drawImage(c, 0, 0);
    h.globalCompositeOperation = 'destination-out';
    h.drawImage(c, -0.55 * k, 0.25 * k);
    h.globalCompositeOperation = 'source-in';
    h.fillStyle = '#DCE8F0';
    h.fillRect(0, 0, r.width, r.height);
    g.save();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 0.7;
    g.drawImage(r, 0, 0);
    g.restore();
    sw(15.5, -93, 0.5, true);
    sw(8.6, -96, 0.36, false);
    // beyaz sac
    g.fillStyle = stops(g.createLinearGradient(-5, 0, 7, 0), [0, '#7C8A95'], [0.6, '#BAC6CE'], [1, '#F2F7FA']);
    g.beginPath();
    g.moveTo(-4.4, -91.5);
    g.bezierCurveTo(-6.2, -97, -5.2, -103.2, 0.8, -103.8);
    g.bezierCurveTo(5.8, -104, 7.2, -100.4, 6.4, -97);
    g.bezierCurveTo(4.9, -96, 5, -93, 4.2, -90);
    g.bezierCurveTo(1, -88, -3, -88.6, -4.4, -91.5);
    g.fill();
    g.lineWidth = 0.3;
    for (let i = 0; i < 16; i++) {
      g.strokeStyle = i % 3 ? '#5F6E7A99' : '#F4F8FA99';
      g.beginPath();
      g.moveTo(5.6 - i * 0.5, -99.5 - Math.sin((i / 15) * 3.14) * 3.6);
      g.quadraticCurveTo(1 - i * 0.35, -99 + i * 0.25, -2.6, -95.4 + i * 0.1);
      g.stroke();
    }
    g.strokeStyle = '#5F6E7A99';
    for (let i = 0; i < 7; i++) {
      g.beginPath();
      g.moveTo(-3 + i * 1.1, -94.5);
      g.quadraticCurveTo(-3.2 + i * 1.05, -92, -2.8 + i, -89.4);
      g.stroke();
    }
    g.fillStyle = '#4A3628';
    g.fillRect(-3.6, -96.2, 2.4, 1.8);
    return c;
  });
  function avci(c, x, y, s, t) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    const w = (a, b) => Math.sin(t * 1.7 + a) * b + Math.sin(t * 3.9 + a * 2.1) * b * 0.4;
    // pelerin ruzgarda
    for (let j = 0; j < 2; j++) {
      const P = [];
      for (let i = 0; i <= 8; i++) {
        const f = i / 8;
        P.push([-9 + j * 4 - f * (26 - j * 7) - w(f * 3 + j, 4 * f), -74 + f * (52 + j * 8) + w(f * 4 + 1 + j, 3 * f)]);
      }
      c.fillStyle = j ? '#10161D' : '#1C2630';
      c.beginPath();
      c.moveTo(6, -78);
      P.forEach((p, i) => (i ? c.quadraticCurveTo(P[i - 1][0] - 1, p[1] - 2, ...p) : c.lineTo(...p)));
      const e = P[8];
      for (let i = 1; i <= 4; i++) c.lineTo(e[0] + i * 5.4, e[1] + (i % 2 ? -5 : 1) + w(i, 1.4));
      c.lineTo(9, -48);
      c.closePath();
      c.fill();
    }
    c.drawImage(hunter(), -45, -124, 90, 130);
    c.lineCap = 'round';
    for (let i = 0; i < 11; i++) {
      c.strokeStyle = i % 3 ? '#D5DEE4' : '#8E9CA7';
      c.lineWidth = 0.9 - 0.04 * i;
      c.beginPath();
      c.moveTo(-2.6 + i * 0.28, -94 + i * 0.45);
      c.bezierCurveTo(
        -8 - w(i * 0.2, 1),
        -93 + i * 0.5,
        -11 - w(i * 0.2 + 1, 2),
        -88 + i * 0.8,
        -15 - i * 0.5 - w(i * 0.24 + 2, 3.4),
        -85 + i * 1.15 + w(i * 0.3, 2),
      );
      c.stroke();
    }
    c.restore();
  }

  // ---- kilic: elmas kesitli gumus namlu, oluk ve runler. Uzunluk 1500, ucu sagda
  const SW = 1500,
    SH = 230,
    RN = [
      'M0 0V30M0 4L12 12M0 15L12 23',
      'M0 0V30M0 2L12 9L0 17',
      'M0 30V0L13 11V30',
      'M0 0V30M13 0V30M0 9L13 21',
      'M6 0V30M0 8L6 0L12 8',
      'M0 0L13 30M13 0L0 30',
      'M0 0V30M0 0L12 8L0 16L12 30',
      'M6 0V30M0 11L12 19',
      'M12 0L0 10L12 20L0 30',
      'M0 0V30M0 3L12 0M0 13L12 10',
    ].map(d => new Path2D(d));
  const steel = once(() => {
    const k = innerWidth < 700 ? 1 : 1.4,
      x0 = 330,
      x1 = 1488,
      hw = x => 30 * (1 - (0.2 * (x - x0)) / (x1 - x0)) * Math.sqrt(cl1((x1 - x) / 58));
    return pix((x1 - x0) * k, 66 * k, (X, Y) => {
      const h = hw(x0 + X * (x1 - x0)),
        u = ((Y - 0.5) * 66) / Math.max(1, h),
        a = Math.abs(u);
      if (a > 1) return [0, 0, 0, 0];
      const fu = X < 0.74 ? 0.27 * smo((0.74 - X) * 14) : 0;
      let v = u < 0 ? 0.74 : 0.5;
      if (a < fu) v = 0.3 + 0.4 * ((u / fu) * 0.5 + 0.5);
      else if (a > 0.83) v = u < 0 ? 0.97 : 0.64;
      if (fu && Math.abs(a - fu) < 0.035) v = u < 0 ? 0.2 : 0.95;
      if (a < 0.03 && !fu) v = 0.98;
      v +=
        (NZ(X * 5, Y * 150, 256, 2) - 0.5) * 0.15 +
        (NZ(X * 90, Y * 9, 256, 2) - 0.5) * 0.07 +
        (NZ(X * 7, 3, 256, 3) - 0.5) * 0.5;
      return ramp(
        [
          [17, 23, 31],
          [68, 82, 96],
          [148, 164, 177],
          [240, 247, 252],
        ],
        v,
      ).concat(255 * cl1((1 - a) * h));
    });
  });
  const sword = once(() => {
    const k = innerWidth < 700 ? 1 : 1.4,
      c = CV(SW * k, SH * k),
      g = c.getContext('2d');
    g.scale(k, k);
    g.drawImage(steel(), 330, SH / 2 - 33, 1158, 66);
    g.translate(0, SH / 2);
    const M = (y0, y1) =>
      stops(
        g.createLinearGradient(0, y0, 0, y1),
        [0, '#49545D'],
        [0.2, '#EEF4F8'],
        [0.42, '#8E9CA6'],
        [0.7, '#39434C'],
        [0.9, '#7F8D97'],
        [1, '#20272D'],
      );
    // kabza: capraz deri sarim, bilezikler
    g.fillStyle = stops(
      g.createLinearGradient(0, -17, 0, 17),
      [0, '#3B2317'],
      [0.28, '#8A5638'],
      [0.6, '#3E2518'],
      [1, '#140B07'],
    );
    g.save();
    g.beginPath();
    g.moveTo(92, -13);
    g.quadraticCurveTo(190, -20, 302, -14);
    g.lineTo(302, 14);
    g.quadraticCurveTo(190, 20, 92, 13);
    g.closePath();
    g.fill();
    g.clip();
    for (let x = 70; x < 320; x += 17) {
      g.strokeStyle = '#0E0704CC';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x, -20);
      g.lineTo(x + 20, 20);
      g.stroke();
      g.strokeStyle = '#C08A6255';
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x + 3, -20);
      g.lineTo(x + 23, 20);
      g.stroke();
    }
    g.restore();
    [94, 194, 296].forEach(x => {
      g.fillStyle = M(-18, 18);
      g.beginPath();
      g.roundRect(x - 5, -18, 10, 36, 3);
      g.fill();
    });
    // topuz: basik kure, icinde kirmizi tas
    g.fillStyle = stops(
      g.createRadialGradient(54, -13, 3, 62, 0, 36),
      [0, '#FBFDFF'],
      [0.35, '#A5B2BB'],
      [0.75, '#47525B'],
      [1, '#171D22'],
    );
    g.beginPath();
    g.ellipse(62, 0, 29, 30, 0, 0, 7);
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = '#20282E';
    g.beginPath();
    g.arc(60, 0, 15, 0, 7);
    g.stroke();
    g.fillStyle = stops(g.createRadialGradient(55, -5, 1, 60, 0, 14), [0, '#FFC2AC'], [0.3, '#D02A22'], [1, '#3A0606']);
    g.beginPath();
    g.arc(60, 0, 13, 0, 7);
    g.fill();
    // balcak: uca dogru kivrilan kollar, ortada kalkan
    for (const s of [-1, 1]) {
      g.save();
      g.scale(1, s);
      g.fillStyle = stops(
        g.createLinearGradient(304, 0, 340, 0),
        [0, '#2A333A'],
        [0.33, '#E4ECF1'],
        [0.67, '#7C8A94'],
        [1, '#2B343B'],
      );
      g.beginPath();
      g.moveTo(304, 0);
      g.lineTo(306, -40);
      g.bezierCurveTo(308, -72, 322, -84, 346, -96);
      g.bezierCurveTo(354, -99, 358, -90, 351, -86);
      g.bezierCurveTo(336, -76, 334, -60, 334, -36);
      g.lineTo(338, 0);
      g.fill();
      g.strokeStyle = '#10161B99';
      g.lineWidth = 1.4;
      g.stroke();
      g.beginPath();
      g.moveTo(316, -8);
      g.quadraticCurveTo(316, -60, 338, -84);
      g.strokeStyle = '#FFFFFF66';
      g.lineWidth = 2;
      g.stroke();
      g.restore();
    }
    g.fillStyle = M(-30, 30);
    g.beginPath();
    g.moveTo(300, -27);
    g.lineTo(352, -25);
    g.lineTo(384, 0);
    g.lineTo(352, 25);
    g.lineTo(300, 27);
    g.closePath();
    g.fill();
    g.strokeStyle = '#141A1F';
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.moveTo(312, -15);
    g.lineTo(346, -14);
    g.lineTo(364, 0);
    g.lineTo(346, 14);
    g.lineTo(312, 15);
    g.closePath();
    g.stroke();
    return c;
  });
  // yakin plan: kilic ekrani capraz keser, ay yansimasi kayar, runler sirayla yanar
  function blade(c, W, H, t, T) {
    const L = Math.hypot(W, H),
      P = H > W,
      k = (P ? H * 1.3 : W * 1.42) / SW,
      a = P ? -1.18 : -0.21,
      inn = smo(t / 0.75),
      push = 1 + 0.07 * smo(t / 1.7);
    c.fillStyle = stops(
      c.createRadialGradient(W * 0.6, H * 0.4, 0, W * 0.6, H * 0.4, L * 0.7),
      [0, '#2B3B4B'],
      [0.5, '#111A23'],
      [1, '#040608'],
    );
    c.fillRect(0, 0, W, H);
    c.save();
    c.globalAlpha = 0.5;
    const mw = Math.max(W, H * 1.6);
    for (let i = 0; i < 2; i++)
      c.drawImage(mist(), -mw * 0.3 + ((T * 26 * (i + 1)) % (mw * 0.3)), H * (0.12 + i * 0.4), mw * 1.5, H * 0.62);
    c.restore();
    c.save();
    c.translate(W / 2, H / 2);
    c.rotate(a);
    c.scale(k * push, k * push);
    c.translate(-(P ? 690 : 740) - (1 - inn) * SW * 1.25 + t * 14, -SH / 2);
    c.drawImage(sword(), 0, 0, SW, SH);
    const sx = 330 + 1150 * smo(t - 0.35);
    c.save();
    c.beginPath();
    c.moveTo(384, SH / 2 - 29);
    c.lineTo(1430, SH / 2 - 24);
    c.lineTo(1488, SH / 2);
    c.lineTo(1430, SH / 2 + 24);
    c.lineTo(384, SH / 2 + 29);
    c.clip();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = stops(
      c.createLinearGradient(sx - 150, 0, sx + 150, 60),
      [0, '#9FC4E000'],
      [0.5, '#E8F6FFD0'],
      [1, '#9FC4E000'],
    );
    c.fillRect(sx - 240, 0, 480, SH);
    c.restore();
    c.lineCap = 'round';
    for (let i = 0; i < 10; i++) {
      const on = cl1((t - 0.62 - i * 0.075) * 5),
        x = 452 + i * 66,
        f = on * (0.82 + 0.18 * Math.sin(T * 17 + i * 2));
      c.save();
      c.translate(x, SH / 2 - 12);
      c.scale(0.8, 0.8);
      c.lineWidth = 4;
      c.strokeStyle = '#10161CDD';
      c.stroke(RN[i]);
      c.lineWidth = 1.2;
      c.translate(1.2, 1.2);
      c.strokeStyle = '#FFFFFF66';
      c.stroke(RN[i]);
      c.translate(-1.2, -1.2);
      if (on > 0) {
        c.globalCompositeOperation = 'lighter';
        [
          [19, 0.1],
          [11, 0.2],
          [6, 0.5],
        ].forEach(([w, o]) => {
          c.lineWidth = w;
          c.strokeStyle = `rgba(255,74,26,${o * f})`;
          c.stroke(RN[i]);
        });
        c.lineWidth = 2.6;
        c.strokeStyle = `rgba(255,226,170,${f})`;
        c.stroke(RN[i]);
      }
      c.restore();
      if (on > 0 && on < 1) glow(c, x + 3, SH / 2, 90, '#FF7A30', (1 - on) * 0.9);
    }
    c.restore();
    const fl = t > 0.8 && t < 1.6 ? cl1(1 - Math.abs(sx - 1120) / 70) : 0;
    if (fl > 0) {
      const dx = (1120 - 740) * k;
      glow(c, W / 2 + dx * Math.cos(a), H / 2 + dx * Math.sin(a), 160 * k + 60, '#DFF2FF', fl);
    }
  }

  const CUT = 3.5; // kesme ani
  prep(
    sky,
    moon,
    mFar,
    mMid,
    keep,
    w1,
    w2,
    mist,
    cliff,
    hunter,
    () => fir(330, 5),
    () => fir(250, 8),
    () => fir(180, 12),
    () => fir(300, 21),
    () => fir(360, 25),
    steel,
    sword,
  );
  return () => {
    const B = Array.from({ length: 120 }, (_, i) => [hz(i, 1), hz(i, 2), 0.35 + hz(i, 3) * 0.9, hz(i, 4) * 7]);
    let T = 0,
      mx = 0;
    const land = (c, W, H, p, heat, cam) => {
      const full = p.mode === 'full',
        port = H > W,
        k = Math.max(H / U, full && !port ? W / 1250 : 0),
        fx = full ? (port ? 0.56 : 0.64) : p.mode === 'card' ? 0.78 : 0.74,
        pan = T * 5 + mx * 26 + cam * 120,
        z = full ? 1 + 0.1 * cam : 1;
      c.save();
      c.translate(W * fx, H * 0.6);
      c.scale(z, z);
      c.translate(-W * fx, -H * 0.6);
      const sw = Math.max(W, H * 1.5) * 1.04;
      c.drawImage(sky(), Math.min(0, Math.max(W - sw, W * fx - sw * 0.66)), -H * 0.02, sw, H * 0.9);
      const mr = (full ? 128 : 104) * k * (port ? 0.8 : 1),
        X = W * fx - mx * 8,
        Y = H * (full ? 0.4 : 0.42);
      glow(c, X, Y, mr * 3.6, heat ? '#FF5A30' : '#A8C4DA', 0.5 + heat * 0.3);
      c.drawImage(moon(), X - mr, Y - mr, mr * 2, mr * 2);
      const mw = 1500 * k,
        fog = (y, h, v, o, a) => {
          c.globalAlpha = a;
          for (let x = -((((T * v + o) * k) % mw) + mw) % mw; x < W; x += mw - 1) c.drawImage(mist(), x, y, mw, h);
          c.globalAlpha = 1;
        };
      fog(Y - mr * 1.1, mr * 1.7, 7, 0, 0.5);
      fog(Y + mr * 0.3, mr * 1.7, 12, 480, 0.5);
      const R = (m, o, y, s) => {
        const w = TW * s * k,
          h = 430 * s * k;
        for (let x = -(((pan * o * k) % w) + w) % w; x < W; x += w - 0.6) c.drawImage(m, x, H - y * k - h, w, h);
      };
      R(mFar(), 0.12, 118, 0.62);
      R(mMid(), 0.22, 70, 0.6);
      c.drawImage(keep(), W * (port ? 0.2 : full ? 0.27 : 0.5) - (pan * 0.1 + 100) * k, H - 372 * k, 205 * k, 155 * k);
      tile(c, w1(), pan * 0.34 + 300, H - 282 * k, k, W);
      fog(H - 290 * k, 120 * k, 11, 0, 0.62);
      tile(c, w2(), pan * 0.6, H - 232 * k, k, W);
      fog(H - 190 * k, 150 * k, 19, 600, 0.6);
      const ax = W * fx,
        cw = 500 * k,
        s = k * (full ? 1.5 : 1.3),
        top = H - (full ? (port ? 196 : 176) : 150) * k,
        cy = top - cw * 0.094;
      c.drawImage(cliff(), ax - cw * 0.47, cy, cw * 1.5, cw * 0.434);
      for (let x = ax + cw * 1.03, f = -1; x < W; x += cw * 0.8, f = -f) {
        c.save();
        c.translate(f < 0 ? x + cw * 0.8 - 1 : x - 1, 0);
        c.scale(f, 1);
        c.drawImage(cliff(), 532, 0, 608, 330, 0, cy, cw * 0.8, cw * 0.434);
        c.restore();
      }
      avci(c, ax, top + 6 * k, s, T);
      // on plan camlari iki yanda, ortasi acik
      const sp = full ? cam * 90 : 0,
        q = 1 + cam * 0.25;
      [
        [-0.03, 330, 5],
        [0.055, 250, 8],
        [0.135, 180, 12],
        [0.95, 300, 21],
        [1.03, 360, 25],
      ].forEach(([x, h, d], i) => {
        if (!full && (i > 2 || p.mode === 'hero')) return;
        const l = fir(h, d);
        c.drawImage(
          l,
          W * x + (x < 0.5 ? -sp : sp) * k - (l.width / l.k / 2) * k - mx * 30,
          H - (h - 14) * k * q,
          (l.width / l.k) * k * q,
          (l.height / l.k) * k * q,
        );
      });
      c.fillStyle = stops(c.createLinearGradient(0, H - 120 * k, 0, H), [0, '#0A121A00'], [1, '#0A121AE0']);
      c.fillRect(0, H - 120 * k, W, 120 * k);
      if (heat) {
        c.globalCompositeOperation = 'multiply';
        c.fillStyle = '#F0452C';
        c.fillRect(-W, -H, W * 3, H * 3);
        c.globalCompositeOperation = 'lighter';
        c.fillStyle = stops(
          c.createLinearGradient(0, H, 0, H * 0.25),
          [0, 'rgba(255,84,20,.4)'],
          [0.45, 'rgba(190,40,14,.16)'],
          [1, 'rgba(120,10,10,0)'],
        );
        c.fillRect(-W, -H, W * 3, H * 3);
      }
      c.restore();
    };
    // kar ya da kor
    const flakes = (c, W, H, heat, n) => {
      const k = Math.max(H, W * 0.5) / 600;
      c.save();
      if (heat) c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < n; i++) {
        const [a, b, s, o] = B[i],
          up = heat ? -1 : 1,
          y = ((((b + up * T * (0.05 + 0.07 * s)) % 1) + 1) % 1) * H * 1.1 - H * 0.05,
          x = ((((a - T * (0.05 + 0.05 * s) + Math.sin(T * 0.9 + o) * 0.012) % 1) + 1) % 1) * W * 1.06 - W * 0.03,
          r = s * 1.7 * k;
        if (heat) {
          const f = 0.55 + 0.45 * Math.sin(T * 9 + o * 5);
          c.fillStyle = `rgba(255,${(120 + 80 * f) | 0},50,${f * 0.9})`;
          c.fillRect(x, y, r * 1.2, r * 1.2);
          if (i % 5 === 0) glow(c, x, y, r * 7, '#FF6A20', f * 0.4);
        } else {
          c.fillStyle = `rgba(226,236,243,${0.2 + s * 0.4})`;
          c.beginPath();
          c.ellipse(x, y, r * 1.5, r, -0.5, 0, 7);
          c.fill();
        }
      }
      c.restore();
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      if (p.mode !== 'full') {
        land(c, W, H, p, 0, 0);
        flakes(c, W, H, 0, p.mode === 'card' ? 34 : 64);
        if (p.mode === 'hero') {
          c.fillStyle = stops(
            c.createLinearGradient(0, 0, W * 0.62, 0),
            [0, '#0B1016D8'],
            [0.55, '#0B101680'],
            [1, '#0B101600'],
          );
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t;
      if (t < 1.95) {
        land(c, W, H, p, 0, Math.pow(t / 1.95, 1.5) * 0.9);
        flakes(c, W, H, 0, 90);
        veil(c, W, H, 1 - t / 0.5, '#05080B');
        veil(c, W, H, (t - 1.7) / 0.25, '#EAF4FA');
      } else if (t < CUT) {
        blade(c, W, H, t - 1.95, T);
        flakes(c, W, H, 0, 40);
        veil(c, W, H, 1 - (t - 1.95) / 0.3, '#EAF4FA');
      } else {
        const u = t - CUT,
          d = smo(u / 0.62),
          L = Math.hypot(W, H),
          a = H > W ? -0.95 : -0.36;
        land(c, W, H, p, 1, 0.18 - 0.1 * smo(u / 3));
        flakes(c, W, H, 1, 120);
        // ekran kesik boyunca ikiye ayrilir
        if (d < 1)
          for (const q of [-1, 1]) {
            c.save();
            c.translate(W / 2, H / 2);
            c.rotate(a);
            c.translate(q * d * L * 0.05, q * (d * d * L * 0.62 + u * 5));
            c.beginPath();
            c.rect(-L, q < 0 ? -L : 0, L * 2, L);
            c.clip();
            c.rotate(-a + q * d * 0.05);
            c.translate(-W / 2, -H / 2);
            blade(c, W, H, CUT - 1.95, T);
            c.restore();
          }
        const e = cl1(1 - u / 0.75);
        if (e > 0) {
          c.save();
          c.translate(W / 2, H / 2);
          c.rotate(a);
          c.globalCompositeOperation = 'lighter';
          const r = cl1(u / 0.1);
          [
            [H * 0.09, 0.16, '255,90,30'],
            [H * 0.035, 0.5, '255,150,70'],
            [H * 0.009, 1, '255,246,226'],
          ].forEach(([w, o, C]) => {
            w *= 0.25 + e;
            c.fillStyle = stops(
              c.createLinearGradient(0, -w, 0, w),
              [0, `rgba(${C},0)`],
              [0.5, `rgba(${C},${o * e})`],
              [1, `rgba(${C},0)`],
            );
            c.beginPath();
            c.moveTo(-L * 0.62, 0);
            c.quadraticCurveTo(0, -w * 2, -L * 0.62 + L * 1.24 * r, 0);
            c.quadraticCurveTo(0, w * 2, -L * 0.62, 0);
            c.fill();
          });
          c.restore();
          veil(c, W, H, 0.75 * (1 - u / 0.16), '#FFF2DC');
        }
        c.globalAlpha = smo((u - 0.2) / 0.6);
        c.fillStyle = stops(
          c.createLinearGradient(0, H * 0.5, 0, H),
          [0, '#0A040300'],
          [0.55, '#0A0403A8'],
          [1, '#0A0403D8'],
        );
        c.fillRect(0, H * 0.5, W, H * 0.5);
        c.globalAlpha = 1;
      }
      film(c, W, H, 0.75);
    };
  };
})();
