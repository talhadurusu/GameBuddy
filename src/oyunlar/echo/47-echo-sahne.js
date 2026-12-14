// ==== Echoes of the End sahnesi: kuzey isiklari altinda buzul daglari, rune tasi ve pelerinli buyucu; buyu patlamasi kirik tas parcalarini havada tutar; parcalar birlesip kopru olur. Birim: 600 yukseklik
const echoScene = (() => {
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
      const n = NZ(x * 5, y * 6 + 3, 256, 6),
        b = Math.exp(-Math.pow((x - 0.5) * 1.7, 2) - Math.pow((y - 0.92) * 2.6, 2)),
        C = ramp(
          [
            [9, 16, 36],
            [22, 38, 72],
            [58, 82, 122],
            [150, 150, 170],
            [246, 206, 170],
          ],
          Math.pow(y, 1.5) * 0.42 + b * 0.42 + (n - 0.5) * 0.22,
        );
      return C;
    }),
  );
  const aur = once(() =>
    pix(384, 140, (x, y) => {
      const w = NZ(x * 5, 2, 5, 4),
        q = Math.abs(y - 0.62 + 0.36 * (w - 0.5) + 0.12 * Math.sin(x * 12.566)),
        r = NZ(x * 34, y * 0.6 + 9, 34, 3),
        e = Math.max(0, y - 0.1),
        a = cl1(1 - (y > 0.62 + 0.3 * (w - 0.5) ? q * 7 : q * 1.8)) * (0.35 + 0.8 * r) * cl1(e * 4);
      return [70 + 90 * (1 - y), 226 - 40 * (1 - y), 190 + 50 * (1 - y), 210 * a];
    }),
  );
  // daglar: golgeli iki yuz + kar
  const range = (sd, n, h0, h1, lit, dk, snow) =>
    mk(1400, 420, K, g => {
      const pts = [];
      for (let i = 0; i <= n; i++) {
        pts.push([
          (i * 1400) / n + (hz(i % n, sd) - 0.5) * 40 * (i % n ? 1 : 0),
          420 - h0 - (h1 - h0) * (i % 2 ? hz(i, sd + 1) * 0.8 + 0.2 : hz(i % n, sd + 2) * 0.3),
        ]);
      }
      g.fillStyle = dk;
      P(g, [...pts, [1400, 420], [0, 420]]);
      g.fill();
      for (let i = 1; i < n; i++) {
        const [a, b] = pts[i],
          u = pts[i - 1],
          v = pts[i + 1];
        if (b >= u[1] || b >= v[1]) continue;
        g.fillStyle = lit;
        g.beginPath();
        g.moveTo(a, b);
        g.lineTo(u[0], u[1]);
        let x = u[0],
          y = u[1];
        const m = [a - 12, 420];
        g.lineTo(u[0], 420);
        g.lineTo(m[0], 420);
        let X = m[0],
          Y = 420;
        for (let k = 0; k < 7; k++) {
          Y -= (420 - b) / 7;
          X = m[0] + ((a - m[0]) * (k + 1)) / 7 + (hz(k + i * 9, sd) - 0.5) * 34 * (k < 6 ? 1 : 0);
          g.lineTo(X, Y);
        }
        g.closePath();
        g.fill();
        const H = 420 - b;
        g.fillStyle = snow;
        g.beginPath();
        g.moveTo(a, b);
        const L = [],
          R = [];
        for (let k = 1; k <= 5; k++) {
          const q = (k / 5) * 0.5;
          L.push([
            a + (u[0] - a) * q * (0.8 + 0.4 * hz(k, i + sd)),
            b + (u[1] - b) * q + ((k % 2 ? 18 : -6) * H) / 260,
          ]);
          R.push([
            a + (v[0] - a) * q * (0.8 + 0.4 * hz(k + 9, i + sd)),
            b + (v[1] - b) * q + ((k % 2 ? -6 : 16) * H) / 260,
          ]);
        }
        L.forEach(q => g.lineTo(...q));
        g.lineTo(a - 6, b + H * 0.22);
        R.reverse().forEach(q => g.lineTo(...q));
        g.closePath();
        g.fill();
      }
      g.globalCompositeOperation = 'source-atop';
      const f = LG(g, 0, 120, 0, 420, [0, '#A9B6CF00'], [1, '#B7BED0AA']);
      g.fillStyle = f;
      g.fillRect(0, 0, 1400, 420);
    });
  const far = range(5, 16, 110, 330, '#7A89AE', '#4D5D86', '#E4EAF6'),
    mid = range(23, 12, 70, 300, '#4A5B80', '#25324F', '#C9D6EC');
  // on plan: yosunlu kaya ucurumu 1000x200
  const cliff = mk(1000, 220, K, g => {
    g.fillStyle = LG(g, 0, 20, 0, 220, [0, '#2E3A38'], [0.3, '#1B2428'], [1, '#0A0F14']);
    g.beginPath();
    g.moveTo(0, 220);
    g.lineTo(0, 58);
    for (let i = 0; i <= 40; i++) g.lineTo(i * 25, 52 + Math.sin(i * 0.5) * 7 + hz(i, 3) * 9);
    g.lineTo(1000, 220);
    g.fill();
    for (let i = 0; i < 260; i++) {
      const x = hz(i, 1) * 1000,
        y = 52 + Math.sin(x / 50) * 7 + hz(i, 2) * 14;
      g.strokeStyle = hz(i, 4) > 0.5 ? '#6E8A5A88' : '#3F5A4A';
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, y + 6);
      g.lineTo(x + (hz(i, 5) - 0.5) * 5, y - 5 - 6 * hz(i, 6));
      g.stroke();
    }
    for (let i = 0; i < 34; i++) {
      const x = hz(i, 8) * 1000,
        y = 90 + hz(i, 9) * 120;
      g.fillStyle = '#FFFFFF08';
      P(g, [
        [x, y],
        [x + 40 * hz(i, 10) + 14, y - 10],
        [x + 60, y + 24],
        [x + 10, y + 30],
      ]);
      g.fill();
    }
  });
  const RU = [
    [
      [0, -10],
      [0, 10],
    ],
    [
      [0, -10],
      [7, -3],
      [0, 3],
    ],
    [
      [-7, 10],
      [0, -10],
      [7, 10],
    ],
    [
      [-6, -10],
      [6, 10],
    ],
    [
      [-6, 10],
      [6, -10],
    ],
    [
      [0, -10],
      [0, 10],
      [7, 4],
    ],
    [
      [-6, -10],
      [-6, 10],
      [6, -2],
      [6, 10],
    ],
  ];
  const stone = mk(120, 220, SM ? 1.2 : 2, g => {
    g.fillStyle = LG(g, 10, 0, 110, 0, [0, '#1B242E'], [0.55, '#3C4B58'], [1, '#8296A2']);
    P(g, [
      [26, 214],
      [18, 70],
      [38, 20],
      [64, 8],
      [92, 30],
      [104, 90],
      [98, 214],
    ]);
    g.fill();
    g.fillStyle = '#0004';
    P(g, [
      [26, 214],
      [18, 70],
      [38, 20],
      [52, 60],
      [46, 214],
    ]);
    g.fill();
    for (let i = 0; i < 70; i++) {
      g.fillStyle = hz(i, 3) > 0.5 ? '#0000001C' : '#FFFFFF12';
      g.fillRect(20 + hz(i, 1) * 78, 30 + hz(i, 2) * 180, 3 + 9 * hz(i, 4), 1.5);
    }
    g.fillStyle = '#5E7A4E';
    g.beginPath();
    g.ellipse(60, 212, 52, 8, 0, 0, 7);
    g.fill();
  });
  // buyucu: kizil sac, deri zirh, kurk yaka, pelerin. Ayak (90,300)
  const ryn = mk(200, 310, SM ? 1.4 : 2.2, g => {
    const L = LG(g, 50, 0, 140, 0, [0, '#11151C'], [0.6, '#33353C'], [1, '#6E7A86']);
    g.fillStyle = '#14181F';
    P(g, [
      [76, 186],
      [72, 240],
      [70, 292],
      [62, 302],
      [86, 303],
      [88, 290],
      [92, 236],
      [95, 190],
    ]);
    g.fill();
    P(g, [
      [94, 186],
      [102, 238],
      [110, 290],
      [108, 302],
      [134, 302],
      [124, 290],
      [118, 236],
      [114, 184],
    ]);
    g.fill();
    g.fillStyle = LG(g, 20, 90, 110, 280, [0, '#5A2730'], [0.6, '#3A1A26'], [1, '#1C0F18']);
    g.beginPath();
    g.moveTo(74, 86);
    g.bezierCurveTo(50, 130, 40, 190, 14, 262);
    g.lineTo(34, 256);
    g.lineTo(44, 274);
    g.lineTo(60, 258);
    g.lineTo(76, 272);
    g.lineTo(90, 200);
    g.lineTo(104, 90);
    g.closePath();
    g.fill();
    g.fillStyle = L;
    g.beginPath();
    g.moveTo(72, 90);
    g.bezierCurveTo(66, 120, 72, 150, 74, 168);
    g.lineTo(68, 212);
    g.lineTo(84, 204);
    g.lineTo(94, 216);
    g.lineTo(106, 204);
    g.lineTo(122, 210);
    g.lineTo(116, 166);
    g.bezierCurveTo(120, 140, 122, 110, 114, 88);
    g.closePath();
    g.fill();
    g.fillStyle = '#5F4630';
    g.fillRect(72, 160, 46, 8);
    g.fillStyle = '#D9B56A';
    g.fillRect(91, 159, 8, 10);
    g.strokeStyle = '#8D6B45';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(78, 96);
    g.lineTo(112, 160);
    g.stroke();
    // sol kol geride kilic, sag kol one uzanmis
    g.strokeStyle = '#20252E';
    g.lineWidth = 13;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(78, 100);
    g.lineTo(58, 136);
    g.lineTo(50, 166);
    g.stroke();
    g.strokeStyle = LG(g, 50, 170, 8, 250, [0, '#8FA3B4'], [1, '#EAF4FF']);
    g.lineWidth = 4.5;
    g.beginPath();
    g.moveTo(52, 158);
    g.lineTo(14, 232);
    g.stroke();
    g.strokeStyle = '#C49A55';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(40, 164);
    g.lineTo(58, 174);
    g.stroke();
    g.strokeStyle = '#2B313B';
    g.lineWidth = 13;
    g.beginPath();
    g.moveTo(110, 100);
    g.lineTo(138, 112);
    g.lineTo(164, 98);
    g.stroke();
    g.strokeStyle = '#6C5238';
    g.lineWidth = 11;
    g.beginPath();
    g.moveTo(142, 110);
    g.lineTo(158, 101);
    g.stroke();
    g.fillStyle = '#E0B79C';
    g.beginPath();
    g.ellipse(170, 95, 6, 5, -0.4, 0, 7);
    g.fill();
    g.strokeStyle = '#7FF0E2';
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(116, 104);
    g.lineTo(130, 112);
    g.lineTo(138, 106);
    g.lineTo(150, 104);
    g.stroke();
    g.fillStyle = '#6B5B4C';
    for (let i = 0; i < 26; i++) {
      g.beginPath();
      g.ellipse(72 + i * 1.8, 86 + Math.sin(i * 0.4) * 4 + hz(i) * 4, 6, 8, hz(i, 2) * 3, 0, 7);
      g.fill();
    }
    g.fillStyle = '#E3BDA3';
    g.fillRect(90, 66, 12, 14);
    g.beginPath();
    g.ellipse(99, 54, 12.5, 15, 0.08, 0, 7);
    g.fill();
    P(g, [
      [109, 50],
      [116, 57],
      [110, 60],
    ]);
    g.fill();
    g.fillStyle = '#2A1A18';
    g.fillRect(104, 51, 4, 1.8);
    const h = LG(g, 60, 30, 112, 80, [0, '#6E2A1C'], [0.6, '#B4512E'], [1, '#E88A4E']);
    g.fillStyle = h;
    g.beginPath();
    g.moveTo(110, 42);
    g.bezierCurveTo(108, 30, 88, 28, 82, 42);
    g.bezierCurveTo(74, 50, 74, 62, 66, 74);
    g.bezierCurveTo(58, 86, 52, 88, 44, 92);
    g.bezierCurveTo(56, 96, 66, 94, 74, 88);
    g.bezierCurveTo(84, 82, 90, 74, 91, 60);
    g.bezierCurveTo(96, 52, 102, 46, 110, 42);
    g.fill();
    g.strokeStyle = '#F3A868';
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(106, 38);
    g.bezierCurveTo(92, 38, 86, 54, 78, 70);
    g.stroke();
  });
  const shard = (c, x, y, r, a, sd, col, ed) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.beginPath();
    for (let i = 0; i < 6; i++) {
      const q = i * 1.047,
        z = r * (0.6 + 0.55 * hz(i, sd));
      i ? c.lineTo(Math.cos(q) * z, Math.sin(q) * z * 0.72) : c.moveTo(Math.cos(q) * z, 0);
    }
    c.closePath();
    c.fillStyle = col;
    c.fill();
    c.strokeStyle = ed;
    c.lineWidth = 1.3;
    c.stroke();
    c.fillStyle = '#FFFFFF14';
    c.beginPath();
    c.moveTo(-r * 0.4, -r * 0.2);
    c.lineTo(r * 0.5, -r * 0.34);
    c.lineTo(r * 0.1, r * 0.1);
    c.fill();
    c.restore();
  };
  const rune = (c, x, y, s, i, a, col = '#8FF5E6') => {
    c.save();
    c.globalAlpha = a;
    c.translate(x, y);
    c.scale(s, s);
    c.strokeStyle = col;
    c.lineWidth = 2;
    c.lineCap = 'round';
    c.beginPath();
    RU[i % RU.length].forEach((p, j) => (j ? c.lineTo(...p) : c.moveTo(...p)));
    c.stroke();
    c.restore();
  };
  prep(sky, aur, far, mid, cliff, stone, ryn);
  const A = 2.4,
    B = 4;
  return () => {
    let T = 4,
      mx = 0;
    const back = (c, W, H, hy, k) => {
      c.drawImage(sky(), 0, 0, W, H);
      c.fillStyle = '#E9F2FF';
      for (let i = 0; i < (SM ? 40 : 90); i++) {
        c.globalAlpha = (0.3 + 0.5 * hz(i, 3)) * (0.7 + 0.3 * Math.sin(T * 2 + i));
        const s = (0.7 + hz(i, 4)) * k;
        c.fillRect(hz(i, 1) * W, hz(i, 2) * H * 0.42, s, s);
      }
      c.save();
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 2; i++) {
        const w = W * 1.5,
          x = -(((T * (i ? 5 : -3) * k + i * 300) % w) + w) % w;
        c.globalAlpha = 0.75 - 0.25 * i + 0.12 * Math.sin(T * 0.7 + i);
        for (let q = x; q < W; q += w) c.drawImage(aur(), q, H * (0.02 + 0.06 * i), w, H * 0.46);
      }
      c.restore();
      glow(c, W * 0.5, hy, H * 0.5, '#FFCF9E', 0.4);
      const lay = (o, s, off, y) => {
        const w = 1400 * s * k;
        for (let x = -(((off * k - mx * 24 * s) % w) + w) % w; x < W * 1.05; x += w)
          c.drawImage(o(), x, y - 420 * s * k, w, 420 * s * k);
      };
      lay(far, 0.62, 200, hy + 8 * k);
      c.globalAlpha = 0.5;
      for (let i = 0; i < 4; i++)
        c.drawImage(puff(), (((hz(i, 8) + T * 0.008) % 1.4) - 0.3) * W, hy - 70 * k - i * 10 * k, W * 0.7, 100 * k);
      c.globalAlpha = 1;
      lay(mid, 0.7, 620, hy + 50 * k);
    };
    const view = (c, W, H, p, z, cast) => {
      const card = p.mode === 'card',
        full = p.mode === 'full',
        k = H / 600,
        hy = H * (card ? 0.66 : 0.7);
      c.save();
      c.translate(W / 2, hy);
      c.scale(z, z);
      c.translate(-W / 2, -hy);
      back(c, W, H, hy, k);
      c.restore();
      const cw = Math.max(W * 1.06, 1000 * k * (card ? 0.8 : 1)),
        cy = H - 200 * k * (card ? 0.8 : 1);
      c.drawImage(cliff(), (W - cw) / 2, cy, cw, 220 * k);
      const s = k * (card ? 0.8 : full ? 1.04 : 0.7),
        fx = W * (card ? 0.4 : full ? 0.42 : 0.68),
        fy = cy + 70 * k * (card ? 0.95 : 1),
        sx = fx + (card ? 120 : 190) * s,
        ss = s * 1.05;
      c.drawImage(stone(), sx - 60 * ss, fy - 206 * ss, 120 * ss, 220 * ss);
      const pl = 0.55 + 0.45 * Math.sin(T * 2.2);
      for (let i = 0; i < 4; i++) rune(c, sx + 2 * ss, fy - (168 - i * 38) * ss, ss * 1.05, i + 2, 0.55 + 0.45 * pl);
      glow(c, sx, fy - 110 * ss, 110 * ss, '#6FF0E0', 0.28 + 0.2 * pl + cast * 0.4);
      c.drawImage(ryn(), fx - 90 * s, fy - 300 * s, 200 * s, 310 * s);
      glow(c, fx + 80 * s, fy - 206 * s, (44 + 60 * cast) * s, '#7FF5E8', 0.6 + 0.3 * pl);
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.strokeStyle = '#8FF5E6';
      for (let i = 0; i < 5; i++) {
        c.globalAlpha = 0.25 + 0.25 * cast;
        c.lineWidth = 1.2;
        c.beginPath();
        for (let q = 0; q <= 12; q++) {
          const u = q / 12,
            x = fx + 80 * s + (sx - fx - 80 * s) * u,
            y = fy - 206 * s + 96 * s * u + Math.sin(u * 9 + T * 4 + i * 1.3) * (8 + 9 * cast) * s * Math.sin(u * 3.14);
          q ? c.lineTo(x, y) : c.moveTo(x, y);
        }
        c.stroke();
      }
      c.restore();
      for (let i = 0; i < (card ? 5 : 9); i++) {
        const a = hz(i, 51) * 6.28 + T * 0.15,
          r = (90 + 120 * hz(i, 52)) * s;
        shard(
          c,
          sx + Math.cos(a) * r * 1.1,
          fy - (150 + 90 * hz(i, 53)) * s + Math.sin(T * 0.9 + i) * 7 * s,
          (6 + 13 * hz(i, 54)) * s,
          a,
          i,
          '#26313E',
          '#6FA8AE',
        );
      }
      c.fillStyle = '#F3F8FF';
      for (let i = 0; i < (SM ? 30 : 80); i++) {
        const x = ((((hz(i, 61) - T * 0.03 * (0.6 + hz(i, 62))) % 1) + 1) % 1) * W,
          y = ((hz(i, 63) + T * 0.05 * (0.5 + hz(i, 64))) % 1) * H;
        c.globalAlpha = 0.25 + 0.5 * hz(i, 65);
        c.beginPath();
        c.arc(x, y, (0.8 + 1.7 * hz(i, 66)) * k, 0, 7);
        c.fill();
      }
      c.globalAlpha = 1;
      return [sx, fy - 110 * ss];
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      if (p.mode !== 'full') {
        view(c, W, H, p, 1, 0);
        if (p.mode === 'hero') {
          c.fillStyle = LG(c, 0, 0, W * 0.66, 0, [0, '#0D1526F2'], [0.5, '#0D1526AA'], [1, '#0D152600']);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t,
        k = H / 600;
      if (t < A) {
        const z = smo((t - 1.2) / 1.2),
          o = view(c, W, H, p, 1 + 0.09 * smo(t / A), z);
        const u = cl1((t - 1.6) / 0.8);
        if (u > 0) {
          c.save();
          c.globalCompositeOperation = 'lighter';
          for (let i = 0; i < 3; i++) {
            const q = cl1(u * 1.3 - i * 0.16);
            if (q <= 0) continue;
            c.globalAlpha = 1 - q;
            c.strokeStyle = '#A8FFF2';
            c.lineWidth = (10 - 8 * q) * k;
            c.beginPath();
            c.arc(o[0], o[1], q * Math.max(W, H) * 0.8, 0, 7);
            c.stroke();
          }
          c.restore();
        }
        veil(c, W, H, 1 - t / 0.6, '#060A14');
        veil(c, W, H, (t - A + 0.14) / 0.14, '#C9FFF6');
      } else {
        const u = t - A,
          in2 = t < B,
          v = in2 ? 0 : t - B;
        back(c, W, H, H * 0.74, k);
        veil(c, W, H, 0.42, '#0A1226');
        const ox = W * 0.5,
          oy = H * 0.46;
        glow(c, ox, oy, H * (0.5 + 0.1 * Math.sin(T * 3)), '#5FE8DA', 0.5);
        const n = SM ? 44 : 76,
          e = in2 ? 1 - Math.exp(-u * 2.4) : 1,
          j = in2 ? 0 : smo(v / 0.9);
        for (let i = 0; i < n; i++) {
          const a = hz(i, 71) * 6.283 + u * 0.12,
            r = (50 + Math.pow(hz(i, 72), 0.7) * 430) * k * e,
            q = i / (n - 1),
            ax = ox + Math.cos(a) * r * (W > H ? 1.35 : 0.8),
            ay = oy + Math.sin(a) * r * 0.85,
            bx = (q * 1.1 - 0.05) * W,
            by = H * 0.9 - Math.sin(q * 3.1416) * H * 0.1 + (hz(i, 73) - 0.5) * 22 * k,
            x = ax + (bx - ax) * j,
            y = ay + (by - ay) * j + Math.sin(T * 1.3 + i) * 4 * k * (1 - j * 0.7),
            z = (10 + 30 * hz(i, 74)) * k;
          shard(
            c,
            x,
            y,
            z,
            a * 2 * (1 - j) + u * (hz(i, 75) - 0.5) * (1 - j),
            i,
            i % 3 ? '#202C3C' : '#34465A',
            '#7FD8D4',
          );
          if (i % 6 === 0) glow(c, x, y, z * 1.8, '#6FF0E0', 0.4);
        }
        for (let i = 0; i < 12; i++) {
          const a = i * 0.5236 + T * 0.35,
            r = (in2 ? 120 + 60 * u : 210) * k;
          rune(
            c,
            ox + Math.cos(a) * r,
            (in2 ? oy : H * 0.4) + Math.sin(a) * r * 0.9,
            k * 1.5,
            i,
            0.75 * (in2 ? cl1(u * 2) : 1),
          );
        }
        c.save();
        c.globalCompositeOperation = 'lighter';
        c.strokeStyle = '#8FF5E6';
        c.globalAlpha = 0.5;
        c.lineWidth = 1.5 * k;
        for (const r of [96, 236]) {
          c.beginPath();
          c.arc(ox, in2 ? oy : H * 0.4, r * k, 0, 7);
          c.stroke();
        }
        c.restore();
        veil(c, W, H, 1 - u / 0.4, '#C9FFF6');
      }
      film(c, W, H, 0.7);
    };
  };
})();
