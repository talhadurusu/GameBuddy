// ==== The Boss Gangster sahnesi: yagmurlu gece caddesi, fedoralı patron, siyah sedan; murekkep, kemik, pirinc ve tek kan kirmizisi ile afis bicimi. Kamera sedanla kayar, pesinden kibrit, sonra kent haritasi bolge bolge pirinc yanar
const tbgScene = (() => {
  const INK = '#12100E',
    DK = '#0B0A09',
    BONE = '#EFE4CF',
    BRASS = '#C79A4B',
    OX = '#8E1F24',
    Q = Math.min(window.devicePixelRatio || 1, 1.5),
    LG = (g, a, b, c, d, ...s) => {
      const q = g.createLinearGradient(a, b, c, d);
      s.forEach(([o, x]) => q.addColorStop(o, x));
      return q;
    },
    P = (g, a) => {
      g.beginPath();
      a.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.closePath();
    },
    RND = s => () => (s = (s * 16807) % 2147483647) / 2147483647,
    lerp = (a, b, t) => a + (b - a) * t,
    ea = t => 1 - Math.pow(1 - cl1(t), 3),
    seg = (t, a, b) => cl1((t - a) / (b - a)),
    al = (h, a) =>
      h +
      Math.round(cl1(a) * 255)
        .toString(16)
        .padStart(2, '0');
  // ---- onbellek: boyuta gore cizilmis katmanlar
  const MEM = new Map(),
    plate = (key, W, H, f) => {
      let v = MEM.get(key);
      if (!v) {
        if (MEM.size > 14) MEM.delete(MEM.keys().next().value);
        v = CV(W * Q, H * Q);
        const g = v.getContext('2d');
        g.scale(Q, Q);
        v.x = f(g);
        MEM.set(key, v);
      }
      return v;
    },
    kz = (W, H) => (W | 0) + 'x' + (H | 0);
  // ---- kucuk malzemeler: isik hale, duman, gren
  const mkHalo = (r, g, b) =>
      once(() =>
        pix(128, 128, (x, y) => [r, g, b, 255 * Math.pow(cl1(1 - Math.hypot(x - 0.5, y - 0.5) * 2), 2.4)]),
      ),
    hW = mkHalo(255, 236, 200),
    hB = mkHalo(226, 166, 80),
    hO = mkHalo(190, 40, 40),
    mkSmoke = (r, g, b) =>
      once(() =>
        pix(192, 192, (x, y) => {
          const dx = (x - 0.5) * 2,
            dy = (y - 0.5) * 2,
            n = NZ(x * 3 + r, y * 3, 256, 5);
          return [r, g, b, 255 * Math.pow(cl1((1 - dx * dx - dy * dy) * 1.5 + (n - 0.5) * 2.2 - 0.25), 1.2)];
        }),
      ),
    smM = mkSmoke(128, 108, 80),
    smD = mkSmoke(14, 12, 10),
    grn = once(() =>
      pix(160, 160, (x, y) => {
        const v = hz((x * 160) | 0 | (((y * 160) | 0) << 8), 1.7) * 255;
        return [v, v, v, 34];
      }),
    ),
    bloom = (c, h, x, y, r, a, sy = 1) => {
      if (a <= 0.004) return;
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = cl1(a);
      c.drawImage(h(), x - r, y - r * sy, 2 * r, 2 * r * sy);
      c.restore();
    },
    // kose kararmasi katmanlara islenir; film greni tek gecis, yeri zamanla adimlanir (rastgele degil)
    vignette = (g, W, H) => {
      const q = g.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.3, W / 2, H / 2, Math.hypot(W, H) * 0.62);
      q.addColorStop(0, '#12100E00');
      q.addColorStop(1, '#12100EC8');
      g.fillStyle = q;
      g.fillRect(0, 0, W, H);
    },
    finish = (c, W, H, T, a = 1) => {
      const gp = plate('g' + kz(W, H), W + 160, H + 160, g => {
          g.fillStyle = g.createPattern(grn(), 'repeat');
          g.fillRect(0, 0, W + 160, H + 160);
        }),
        f = Math.floor(T * 12);
      c.globalAlpha = 0.55 * a;
      c.drawImage(gp, -hz(f, 3) * 160, -hz(f, 7) * 160, W + 160, H + 160);
      c.globalAlpha = 1;
    },
    // yari ton noktalari: f(x,y) 0..1 kaplama
    halftone = (g, x0, y0, x1, y1, st, f, col) => {
      g.fillStyle = col;
      g.beginPath();
      for (let y = y0, r = 0; y < y1; y += st * 0.87, r++)
        for (let x = x0 + (r % 2 ? st / 2 : 0); x < x1; x += st) {
          const v = f(x, y);
          if (v > 0.05) {
            const d = st * 0.62 * Math.sqrt(cl1(v));
            g.moveTo(x + d, y);
            g.arc(x, y, d, 0, 7);
          }
        }
      g.fill();
    },
    // yagmur: sabit tohumlu seritler, zamanla akar
    rain = (c, W, H, T, n, a) => {
      c.save();
      c.strokeStyle = BONE;
      c.lineWidth = 1;
      for (let k = 0; k < 2; k++) {
        c.globalAlpha = a * (k ? 1 : 0.55);
        c.beginPath();
        for (let i = k; i < n; i += 2) {
          const l = H * (0.025 + 0.05 * hz(i, 4)) * (k ? 1.3 : 0.8),
            x = hz(i, 1) * (W + H * 0.3),
            y = ((hz(i, 2) + T * (0.85 + 0.5 * hz(i, 3)) * (k ? 1.1 : 0.8)) % 1) * (H + l * 2) - l;
          c.moveTo(x, y);
          c.lineTo(x - l * 0.18, y + l);
        }
        c.stroke();
      }
      c.restore();
    };
  // ---- art deco kule: basamakli govde, sivri uc, yanik pencereler (L: yansima listesi)
  const tower = (g, x, yb, w, h, R, col, lit, wcol, p, L) => {
    let y = yb;
    [
      [1, 0.55],
      [0.78, 0.2],
      [0.56, 0.13],
      [0.32, 0.07],
    ].forEach(([f, hf]) => {
      const tw = w * f,
        th = h * hf;
      g.fillStyle = col;
      g.fillRect(x - tw / 2, y - th, tw, th);
      g.fillStyle = al(BONE, 0.1);
      g.fillRect(x - tw / 2, y - th, Math.max(1, p * 0.2), th);
      g.fillStyle = wcol;
      for (let wy = y - th + p * 0.7; wy < y - p * 0.8; wy += p * 1.5)
        for (let wx = x - tw / 2 + p * 0.7; wx < x + tw / 2 - p * 1.1; wx += p * 1.3) {
          const r = R(),
            q = R();
          if (r < lit) {
            g.globalAlpha = 0.4 + 0.6 * q;
            g.fillRect(wx, wy, p * 0.5, p * 0.78);
            if (L) L.push([wx + p * 0.25, wy + p * 0.39, p * 0.5, p * 0.78, yb, g.globalAlpha]);
          }
        }
      g.globalAlpha = 1;
      y -= th;
    });
    g.fillStyle = col;
    g.fillRect(x - w * 0.012, y - h * 0.14, w * 0.024, h * 0.14);
  };
  const skyline = (g, x0, x1, yb, hmin, hmax, seed, col, lit, wcol, wmin, wmax, p) => {
    const R = RND(seed);
    for (let x = x0; x < x1; ) {
      const w = wmin + R() * (wmax - wmin),
        h = hmin + R() * (hmax - hmin);
      tower(g, x + w / 2, yb, w, h, R, col, lit, wcol, p || Math.max(3, Math.min(8, w / 9)));
      x += w * (0.55 + R() * 0.5);
    }
  };
  // ---- insan silueti: ayak (0,0), baslar y=-7.8 birim (bas boyu 1 birim). o: n burun, cg puro, t burun yonu, w genislik, hb/hh sapka
  const fig = (g, o) => {
    const n = o.n || 0,
      w = o.w || 1,
      t = o.t || 0;
    g.save();
    if (o.ln) g.rotate(o.ln);
    g.save();
    g.translate(0, -7.1);
    g.rotate(o.ht || 0);
    g.scale(o.hb || 1, o.hh || 1);
    g.translate(0, 7.1);
    if (o.bare) {
      g.beginPath();
      g.ellipse(0, -7.1, 0.44, 0.48, 0, 0, 7);
      g.fill();
    } else {
      g.beginPath();
    g.moveTo(-0.84, -7.06);
    g.bezierCurveTo(-0.5, -7.3, 0.5, -7.32, 0.84, -7.1);
    g.bezierCurveTo(0.5, -6.94, -0.45, -6.9, -0.84, -7.06);
    g.fill();
    g.beginPath();
    g.moveTo(-0.52, -7.1);
    g.bezierCurveTo(-0.54, -7.45, -0.48, -7.7, -0.3, -7.77);
    g.bezierCurveTo(-0.18, -7.8, -0.08, -7.7, 0.02, -7.7);
    g.bezierCurveTo(0.12, -7.7, 0.2, -7.82, 0.34, -7.77);
    g.bezierCurveTo(0.5, -7.7, 0.54, -7.4, 0.54, -7.1);
    g.fill();
    }
    g.restore();
    g.beginPath();
    g.moveTo(-0.4, -7.04);
    g.lineTo(-0.41, -6.92);
    g.quadraticCurveTo(-0.41 - n, -6.84, -0.4 - n * 1.1, -6.76);
    g.lineTo(-0.37, -6.72);
    g.lineTo(-0.4, -6.64);
    g.quadraticCurveTo(-0.41, -6.52, -0.33, -6.47);
    g.quadraticCurveTo(-0.2, -6.4, -0.08, -6.34);
    g.lineTo(0.3, -6.34);
    g.quadraticCurveTo(0.42, -6.7, 0.4, -7.04);
    g.fill();
    if (o.cg) {
      g.beginPath();
      g.roundRect(-1.0, -6.69, 0.64, 0.11, 0.05);
      g.fill();
    }
    g.save();
    g.scale(w, 1);
    g.beginPath();
    g.moveTo(-0.3, -6.44);
    g.bezierCurveTo(-0.55, -6.4, -0.95, -6.24, -1.16, -6.02);
    g.bezierCurveTo(-1.36, -5.92, -1.4, -5.6, -1.38, -5.2);
    g.bezierCurveTo(-1.37, -4.7, -1.36, -4.3, -1.34, -3.95);
    g.quadraticCurveTo(-1.36, -3.55, -1.28, -3.34);
    g.quadraticCurveTo(-1.2, -3.14, -1.1, -3.34);
    g.quadraticCurveTo(-1.04, -3.6, -1.04, -3.95);
    g.bezierCurveTo(-1.06, -3.2, -1.2, -2.5, -1.32, -1.9);
    g.bezierCurveTo(-0.9, -1.8, -0.4, -1.76, 0, -1.78);
    g.bezierCurveTo(0.4, -1.76, 0.9, -1.8, 1.32, -1.9);
    g.bezierCurveTo(1.2, -2.5, 1.1, -3.1, 1.14, -3.7);
    g.bezierCurveTo(1.32, -4.1, 1.46, -4.5, 1.4, -5.2);
    g.bezierCurveTo(1.4, -5.6, 1.36, -5.92, 1.16, -6.02);
    g.bezierCurveTo(0.95, -6.24, 0.55, -6.4, 0.3, -6.44);
    g.closePath();
    g.fill();
    if (o.pk) {
      g.fillRect(-1.38 * w, -3.98, 0.4 * w, 0.8);
      g.beginPath();
      g.ellipse(-1.44 * w, -4.3, 0.2, 0.42, 0.2, 0, 7);
      g.ellipse(1.46 * w, -4.4, 0.2, 0.42, -0.2, 0, 7);
      g.fill();
    }
    g.restore();
    [-1, 1].forEach(s => {
      g.beginPath();
      g.moveTo(s * 0.06, -1.9);
      g.lineTo(s * 0.66, -1.9);
      g.bezierCurveTo(s * 0.64, -1.2, s * 0.6, -0.7, s * 0.57, -0.26);
      g.lineTo(s * 0.1, -0.26);
      g.bezierCurveTo(s * 0.1, -0.7, s * 0.1, -1.2, s * 0.06, -1.9);
      g.fill();
      g.beginPath();
      g.roundRect(Math.min(s * 0.08, s * 0.66) - t, -0.27, 0.58 + t, 0.27, 0.1);
      g.fill();
    });
    g.restore();
  };
  // sprite: silueti koyu doldurur, isik yonlerine ince kenar isigi ekler
  const FS = new Map(),
    figS = (key, o, hp, lights, det) => {
      const k = key + (hp | 0);
      let v = FS.get(k);
      if (v) return v;
      const u = hp / 7.9,
        w = Math.ceil(u * 3.4),
        h = Math.ceil(hp + u * 0.3),
        c = CV(w, h),
        g = c.getContext('2d'),
        s = CV(w, h),
        q = s.getContext('2d'),
        tr = x => {
          x.translate(w / 2, h - u * 0.12);
          x.scale(u, u);
        };
      g.save();
      tr(g);
      g.fillStyle = DK;
      fig(g, o);
      g.restore();
      lights.forEach(([dx, dy, col, a]) => {
        q.clearRect(0, 0, w, h);
        q.save();
        tr(q);
        q.fillStyle = col;
        fig(q, o);
        q.globalCompositeOperation = 'destination-out';
        q.translate(dx, dy);
        fig(q, o);
        q.restore();
        g.globalAlpha = a;
        g.drawImage(s, 0, 0);
      });
      g.globalAlpha = 1;
      if (det) {
        g.save();
        g.globalCompositeOperation = 'source-atop';
        tr(g);
        det(g);
        g.restore();
      }
      c.u = u;
      c.ox = w / 2;
      c.oy = h - u * 0.12;
      FS.set(k, c);
      return c;
    };
  // patron: palto kivrimlari, sapka seridi, omuz isigi
  const mkDet = a => g => {
    g.lineCap = 'round';
    g.lineWidth = 0.05;
    g.strokeStyle = al(BONE, 0.09);
    [
      [-0.7, -5.6, -0.95, -3.5, -1.1, -1.9],
      [-0.2, -5.4, -0.3, -3.5, -0.32, -1.8],
      [0.5, -5.5, 0.65, -3.4, 0.8, -1.85],
    ].forEach(([a, b, c, d, e, f]) => {
      g.beginPath();
      g.moveTo(a, b);
      g.quadraticCurveTo(c, d, e, f);
      g.stroke();
    });
    g.strokeStyle = al(BONE, 0.07);
    g.beginPath();
    g.moveTo(-1.2, -3.7);
    g.quadraticCurveTo(0, -3.5, 1.2, -3.7);
    g.moveTo(0, -3.0);
    g.lineTo(0.06, -1.8);
    g.stroke();
    g.strokeStyle = al(BRASS, 0.55);
    g.lineWidth = 0.06;
    g.beginPath();
    g.moveTo(-0.52, -7.22);
    g.quadraticCurveTo(0, -7.12, 0.54, -7.22);
    g.stroke();
    g.fillStyle = LG(g, -1.5, 0, 1.5, 0, [0, al(BRASS, a)], [0.6, al(BRASS, 0)]);
    g.fillRect(-1.5, -6.5, 3, 4.4);
  };
  const bossDet = mkDet(0.26),
    bossDetQ = mkDet(0.05);
  const BOSS = { n: 0.18, cg: 1, t: 0.3 },
    bossS = hp => figS('b', BOSS, hp, [[0.07, 0.03, BONE, 0.85], [0.15, 0.07, BRASS, 0.4]], bossDet),
    bossP = hp => figS('p', BOSS, hp, [[0.045, 0.02, BONE, 0.55]], bossDetQ);
  // ---- on gorunumlu sedan 400x440 (yukseklik CY kat), zemin y=250 (birim)
  const CY = 1.75,
    carF = once(() => {
      const K = 2,
        c = CV(400 * K, 440 * K),
        g = c.getContext('2d');
      g.scale(K, K * CY);
      // yuvarlak koseli cokgen
      const rp = (g, p, r) => {
        const n = p.length;
        g.beginPath();
        for (let i = 0; i < n; i++) {
          const a = p[(i + n - 1) % n],
            b = p[i],
            d = p[(i + 1) % n],
            m1 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
            m2 = [(b[0] + d[0]) / 2, (b[1] + d[1]) / 2];
          if (!i) g.moveTo(...m1);
          g.arcTo(b[0], b[1], m2[0], m2[1], r);
        }
        g.closePath();
      };
      const both = f =>
        [0, 1].forEach(s => {
          g.save();
          if (s) {
            g.translate(400, 0);
            g.scale(-1, 1);
          }
          f();
          g.restore();
        });
      const L = [
          [200, 230],
          [26, 230],
          [8, 214],
          [3, 188],
          [4, 160],
          [12, 134],
          [40, 116],
          [96, 110],
          [108, 108],
          [114, 100],
          [122, 68],
          [134, 48],
          [148, 41],
          [200, 39],
        ],
        full = L.concat(L.slice(1, -1).reverse().map(([x, y]) => [400 - x, y]));
      // lastikler
      both(() => {
        g.fillStyle = '#050505';
        g.beginPath();
        g.roundRect(32, 200, 56, 52, 10);
        g.fill();
        g.fillStyle = al(BONE, 0.12);
        g.fillRect(34, 206, 2, 38);
      });
      // govde
      rp(g, full, 12);
      g.fillStyle = LG(g, 0, 38, 0, 230, [0, '#2E2720'], [0.3, '#19150F'], [1, '#0A0908']);
      g.fill();
      // kaput ustu ve blok cizgileri
      P(g, [
        [124, 106],
        [276, 106],
        [290, 134],
        [110, 134],
      ]);
      g.fillStyle = LG(g, 0, 106, 0, 134, [0, '#463A2C'], [1, '#18130F']);
      g.fill();
      g.strokeStyle = al(BONE, 0.14);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(200, 108);
      g.lineTo(200, 132);
      both(() => {
        g.moveTo(112, 136);
        g.quadraticCurveTo(126, 170, 122, 214);
      });
      g.stroke();
      // on cam: iki parca, orta direk, gunesluk
      both(() => {
        P(g, [
          [118, 100],
          [196, 100],
          [196, 54],
          [140, 54],
        ]);
        g.fillStyle = LG(g, 0, 54, 0, 101, [0, '#5A4630'], [0.6, '#211A12'], [1, '#0E0C0A']);
        g.fill();
        P(g, [
          [140, 100],
          [158, 100],
          [182, 54],
          [172, 54],
        ]);
        g.fillStyle = al(BONE, 0.1);
        g.fill();
        g.fillStyle = '#0B0A09';
        g.fillRect(130, 44, 70, 8);
      });
      g.fillStyle = DK;
      g.fillRect(197, 50, 6, 54);
      // kenar isigi
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.strokeStyle = al(BONE, 0.55);
      g.lineWidth = 1.6;
      both(() => {
        g.beginPath();
        g.moveTo(6, 146);
        g.quadraticCurveTo(14, 124, 42, 116);
        g.lineTo(96, 110);
        g.moveTo(122, 68);
        g.lineTo(134, 48);
        g.lineTo(148, 41);
        g.lineTo(200, 39);
        g.stroke();
      });
      // izgara
      g.beginPath();
      g.roundRect(142, 138, 116, 84, 10);
      g.fillStyle = '#080706';
      g.fill();
      g.strokeStyle = al(BRASS, 0.9);
      g.lineWidth = 2.4;
      g.stroke();
      g.strokeStyle = al(BRASS, 0.5);
      g.lineWidth = 1.4;
      g.beginPath();
      for (let x = 152; x < 250; x += 7) {
        g.moveTo(x, 146);
        g.lineTo(x, 214);
      }
      g.stroke();
      P(g, [
        [191, 134],
        [209, 134],
        [200, 114],
      ]);
      g.fillStyle = al(BRASS, 0.95);
      g.fill();
      // tampon
      g.beginPath();
      g.roundRect(12, 216, 376, 17, 8);
      g.fillStyle = LG(g, 0, 216, 0, 233, [0, '#F0E2BC'], [0.45, '#9A7B42'], [1, '#2E2312']);
      g.fill();
      g.fillStyle = '#0B0A09';
      [112, 282].forEach(x => g.fillRect(x, 202, 6, 16));
      // farlar (blok ustunde, govdenin onunde)
      [58, 342].forEach(x => {
        g.fillStyle = '#0A0908';
        g.beginPath();
        g.arc(x, 156, 20, 0, 7);
        g.fill();
        g.strokeStyle = al(BONE, 0.75);
        g.lineWidth = 2.6;
        g.stroke();
        const q = g.createRadialGradient(x - 3, 152, 2, x, 156, 16);
        q.addColorStop(0, '#FFF6DA');
        q.addColorStop(0.55, '#F0CE86');
        q.addColorStop(1, '#A57B38');
        g.fillStyle = q;
        g.beginPath();
        g.arc(x, 156, 15.5, 0, 7);
        g.fill();
      });
      return c;
    });
  // ---- cadde: tek kacis noktali perspektif. G: vx,hy kacis noktasi, f odak, ch kamera yuksekligi (m)
  const geo = (W, H, m) =>
      m === 'h'
        ? { vx: W * 0.64, hy: H * 0.5, f: Math.min(H * 1.5, W * 0.5), ch: 1.2 }
        : { vx: W / 2, hy: H * (W < H ? 0.43 : 0.5), f: Math.min(H * 0.95, W * 1.2), ch: 0.95 },
    pj = (G, X, Y, z) => [G.vx + (X * G.f) / z, G.hy + ((G.ch - Y) * G.f) / z];
  const avenue = (g, W, H, G, stage, L) => {
    const { vx, hy, f, ch } = G,
      p = (X, Y, z) => pj(G, X, Y, z);
    if (stage < 2) {
    // gok ve ufuk isigi
    if (!stage) {
      g.fillStyle = LG(g, 0, 0, 0, hy, [0, '#080706'], [0.5, '#17110C'], [0.82, '#463520'], [1, '#8F7038']);
      g.fillRect(0, 0, W, H);
      L.r0 = RND(7);
    }
    // uzak kuleler
    const R0 = L.r0;
    for (let i = stage ? 15 : 0; i < (stage ? 30 : 15); i++) {
      const z = 240 + R0() * 200,
        s = f / z,
        X = (R0() - 0.5) * ((W * z) / f) * 1.3,
        w = 14 + R0() * 32,
        h = 50 + R0() * 120 * (R0() > 0.6 ? 1.4 : 1);
      tower(g, vx + X * s, hy + ch * s, w * s, h * s, R0, i % 3 ? '#1B150F' : '#241B12', 0.2, BRASS, Math.max(3, 2.6 * s), L);
    }
    // ana kule: kacis noktasinin yaninda, ucunda kan kirmizisi isik
    if (stage) {
      const z = 360,
        s = f / z,
        x = vx + 14 * s,
        yb = hy + ch * s;
      tower(g, x, yb, 34 * s, 112 * s, R0, '#120E0A', 0.3, BRASS, Math.max(3, 2.6 * s), L);
      bloom(g, hO, x, yb - 112 * s - 6, 16 * s + 8, 0.9);
    }
    // sis
    if (stage) {
      g.fillStyle = LG(g, 0, hy - H * 0.2, 0, hy + 4, [0, '#8F703800'], [1, al(BRASS, 0.5)]);
      g.fillRect(0, hy - H * 0.2, W, H * 0.2 + 4);
    }
    }
    // yan binalar (uzaktan yakina)
    [-1, 1].forEach(side => {
      if (stage < (side < 0 ? 2 : 4) || stage > (side < 0 ? 3 : 5)) return;
      const R = RND(side > 0 ? 11 : 5),
        S = [];
      for (let z = 1.2; z < 190; ) {
        const dz = 7 + R() * 9,
          gap = R() < 0.17 ? 5 : 0;
        S.push([z, z + dz, 16 + R() * 34 * (R() > 0.8 ? 2 : 1), R(), gap]);
        z += dz + gap;
      }
      S.reverse().forEach(([z0, z1, h, r, gap], si) => {
        if (stage !== (side < 0 ? 2 : 4) + (si < S.length / 2 ? 0 : 1)) return;
        const X = side * 7.5,
          tn = Math.min(1, z0 / 150),
          base = [lerp(23, 58, tn), lerp(19, 44, tn), lerp(15, 30, tn)].map(Math.round),
          col = `rgb(${base})`;
        // arasokaga bakan yuz
        if (gap || z1 > 180) {
          P(g, [p(X, 0, z1), p(X, h, z1), p(side * 40, h, z1), p(side * 40, 0, z1)]);
          g.fillStyle = al('#0D0A08', 1);
          g.fill();
        }
        const q = [p(X, 0, z0), p(X, 0, z1), p(X, h, z1), p(X, h, z0)];
        P(g, q);
        g.fillStyle = LG(g, 0, q[3][1], 0, q[0][1], [0, col], [1, `rgb(${base.map(v => Math.round(v * 1.5))})`]);
        g.fill();
        // geri cekilen ust kat
        if (h > 26) {
          const X2 = side * 9.6,
            h0 = h * 0.72,
            q2 = [p(X2, h0, z0 + 1), p(X2, h0, z1 - 1), p(X2, h + 7, z1 - 1), p(X2, h + 7, z0 + 1)];
          P(g, q2);
          g.fillStyle = col;
          g.fill();
          P(g, [p(X, h0, z0), p(X2, h0, z0 + 1), p(X2, h + 7, z0 + 1), p(X, h + 7, z0)]);
          g.fillStyle = '#0D0A08';
          g.fill();
        }
        // korniş cizgileri
        g.strokeStyle = al(BONE, 0.14 * (1 - tn));
        g.lineWidth = 1;
        [h, h * 0.72].forEach(Y => {
          g.beginPath();
          g.moveTo(...p(X, Y, z0));
          g.lineTo(...p(X, Y, z1));
          g.stroke();
        });
        // pencereler
        const nr = Math.floor((h - 4) / 3.2);
        for (let j = 0; j < nr; j++)
          for (let zc = z0 + 1.1; zc < z1 - 2; zc += 2.3) {
            const Y = 4 + j * 3.2,
              rr = R(),
              on = rr < (z0 < 12 ? 0.07 : 0.3),
              a4 = [p(X, Y, zc), p(X, Y, zc + 1.2), p(X, Y + 1.7, zc + 1.2), p(X, Y + 1.7, zc)];
            if (a4[0][1] < -20 && a4[3][1] < -20) continue;
            P(g, a4);
            g.fillStyle = on ? al(BRASS, 0.55 + 0.45 * R()) : al('#000000', 0.28);
            g.fill();
            if (on) {
              const wpx = Math.abs(a4[1][0] - a4[0][0]),
                hpx = Math.abs(a4[0][1] - a4[3][1]);
              if (wpx <= 7) L.push([(a4[0][0] + a4[1][0]) / 2, (a4[0][1] + a4[3][1]) / 2, Math.max(1, wpx), hpx, p(X, 0, zc)[1], 0.5]);
              if (hpx > 10 && wpx > 4) {
                g.strokeStyle = al(DK, 0.7);
                g.lineWidth = Math.max(1, hpx * 0.07);
                g.beginPath();
                for (let k = 1; k < 5; k++) {
                  const u = k / 5;
                  g.moveTo(a4[0][0], lerp(a4[0][1], a4[3][1], u));
                  g.lineTo(a4[1][0], lerp(a4[1][1], a4[2][1], u));
                }
                g.stroke();
              }
            }
          }
        // dukkan vitrinleri ve tente
        if (r > 0.35 && !gap && z0 > 9) {
          const a4 = [p(X, 0.3, z0 + 0.8), p(X, 0.3, z1 - 0.8), p(X, 3.1, z1 - 0.8), p(X, 3.1, z0 + 0.8)];
          P(g, a4);
          g.fillStyle = LG(g, 0, a4[3][1], 0, a4[0][1], [0, al(BRASS, 0.18)], [1, al('#F0D8A0', 0.7)]);
          g.fill();
          P(g, [p(X, 3.1, z0 + 0.5), p(X, 3.1, z1 - 0.5), p(X + side * -0.9, 2.5, z1 - 0.5), p(X + side * -0.9, 2.5, z0 + 0.5)]);
          g.fillStyle = r > 0.7 ? '#4E1216' : '#1A1511';
          g.fill();
        }
        // dikey tabela: kan kirmizisi, pirinc cerceve (yola dik)
        if (si % 5 === 2 && z0 > 6 && z0 < 90) {
          const x0 = side * 7.45,
            x1 = side * 6.7,
            a4 = [p(x0, 7.5, z0 + 1), p(x1, 7.5, z0 + 1), p(x1, 3.6, z0 + 1), p(x0, 3.6, z0 + 1)];
          P(g, a4);
          g.fillStyle = OX;
          g.fill();
          g.strokeStyle = al(BRASS, 0.9);
          g.lineWidth = Math.max(1, (f / z0) * 0.06);
          g.stroke();
          g.strokeStyle = al(BONE, 0.8);
          g.beginPath();
          g.moveTo(...p((x0 + x1) / 2, 7, z0 + 1));
          g.lineTo(...p((x0 + x1) / 2, 4.1, z0 + 1));
          g.stroke();
          const [sx, sy] = p((x0 + x1) / 2, 5.5, z0 + 1);
          bloom(g, hO, sx, sy, (f / z0) * 2.4, 0.5);
        }
      });
    });
    if (stage < 6) return;
    if (stage === 6) {
    // zemin
    g.fillStyle = LG(g, 0, hy, 0, H, [0, '#34281A'], [0.12, '#1C150F'], [1, '#0A0908']);
    P(g, [
      [0, hy],
      [W, hy],
      [W, H],
      [0, H],
    ]);
    g.fill();
    // kaldirim (hafif aydinlik) ve bordur
    [-1, 1].forEach(s => {
      P(g, [p(s * 7.5, 0, 400), p(s * 5, 0, 400), p(s * 5, 0, 0.8), p(s * 7.5, 0, 0.8)]);
      g.fillStyle = al('#241C14', 0.9);
      g.fill();
      g.strokeStyle = al(BRASS, 0.35);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(...p(s * 5, 0, 400));
      g.lineTo(...p(s * 5, 0, 0.8));
      g.stroke();
    });
    return;
    }
    // islak yol: uzak isiklarin yansimasi
    bloom(g, hB, vx, hy + H * 0.06, W * 0.5, 0.45, 0.35);
    g.save();
    g.globalCompositeOperation = 'lighter';
    L.forEach(([x, y, w, h, yb, a]) => {
      const cy = yb + (yb - y);
      if (cy > H + 20 || yb < hy - 2) return;
      g.fillStyle = al(BRASS, 0.2 * a);
      g.fillRect(x - w / 2, cy - h * 1.3, Math.max(1, w), h * 2.6);
    });
    // yol parlama cizgileri
    const R2 = RND(31);
    for (let i = 0; i < 70; i++) {
      const y = hy + 6 + Math.pow(R2(), 1.6) * (H - hy),
        w = (8 + R2() * 90) * ((y - hy) / (H - hy) + 0.15),
        x = vx + (R2() - 0.5) * (y - hy) * 2.4;
      g.fillStyle = al(BONE, 0.035 + 0.06 * R2());
      g.fillRect(x - w / 2, y, w, 1);
    }
    g.restore();
    vignette(g, W, H);
    return G;
  };
  // kayan seritler (yolun orta cizgisi)
  const dashes = (c, G, zc, a) => {
    c.save();
    for (let i = 0; i < 12; i++) {
      const z = 2.2 + ((((i * 5 - zc) % 60) + 60) % 60);
      if (z > 55) continue;
      const q = [pj(G, -0.08, 0, z), pj(G, 0.08, 0, z), pj(G, 0.08, 0, z + 2.4), pj(G, -0.08, 0, z + 2.4)];
      P(c, q);
      c.fillStyle = al(BONE, a * 0.3 * smo((z - 3) / 5) * (1 - smo((z - 25) / 30)));
      c.fill();
    }
    c.restore();
  };
  // sokak lambalari: halo, zeminde uzayan yansima
  const lamps = (c, G, zc, a) => {
    for (let i = 0; i < 18; i++) {
      const s = i % 2 ? 1 : -1,
        z = 2.4 + ((((i >> 1) * 11 - zc + (s > 0 ? 5 : 0)) % 99) + 99) % 99;
      const al2 = a * smo((z - 1.6) / 3) * (1 - smo((z - 55) / 40)),
        [x, y] = pj(G, s * 5.6, 5, z),
        [bx, by] = pj(G, s * 5.8, 0, z),
        k = G.f / z;
      if (al2 < 0.01) continue;
      c.strokeStyle = al(BRASS, 0.55 * al2);
      c.lineWidth = Math.max(0.7, k * 0.07);
      c.beginPath();
      c.moveTo(bx, by);
      c.lineTo(bx, y);
      c.lineTo(x, y);
      c.stroke();
      bloom(c, hB, x, y, k * 2.8 + 6, 0.8 * al2);
      bloom(c, hW, x, y, k * 0.8 + 3, 0.95 * al2);
      bloom(c, hB, bx - s * k * 0.5, by + k * 0.2, k * 4.5, 0.55 * al2, 0.2);
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.globalAlpha = 0.42 * al2;
      c.drawImage(hB(), bx - k * 0.35, by, k * 0.7, Math.min(k * 5, 700));
      c.restore();
    }
  };
  // ---- kart: pencere onunde patron, jaluzi isigi, sehir
  const cardPlate = (g, W, H) => {
    const wx0 = W * 0.2,
      wx1 = W * 0.94,
      wy0 = H * 0.05,
      wy1 = H * 0.73,
      cc = Math.min(W, H) * 0.07,
      pt = Math.max(3.2, H * 0.03),
      wp = () =>
        P(g, [
          [wx0, wy0 + cc],
          [wx0 + cc, wy0],
          [wx1 - cc, wy0],
          [wx1, wy0 + cc],
          [wx1, wy1],
          [wx0, wy1],
        ]);
    g.fillStyle = LG(g, 0, 0, 0, H, [0, '#1D1712'], [1, INK]);
    g.fillRect(0, 0, W, H);
    g.save();
    wp();
    g.clip();
    g.fillStyle = LG(g, 0, wy0, 0, wy1, [0, '#6A5028'], [0.35, '#B58C48'], [0.75, '#E3C888'], [1, '#F3E3C0']);
    g.fillRect(wx0, wy0, wx1 - wx0, wy1 - wy0);
    skyline(g, wx0, wx1, wy1 + 2, H * 0.14, H * 0.36, 21, '#9B7A3E', 0, BRASS, W * 0.06, W * 0.12);
    skyline(g, wx0 - 10, wx1, wy1 + 2, H * 0.08, H * 0.3, 8, '#1C1611', 0.3, '#F1DDAE', W * 0.07, W * 0.14);
    // jaluzi: ust yarida seritler, aralarindan isik
    const bh = (wy1 - wy0) * 0.17;
    for (let y = wy0; y < wy0 + bh; y += pt * 0.8) {
      g.fillStyle = '#16110D';
      g.fillRect(wx0, y, wx1 - wx0, pt * 0.56);
      g.fillStyle = al(BONE, 0.3);
      g.fillRect(wx0, y, wx1 - wx0, 1);
    }
    g.fillStyle = '#16110D';
    g.fillRect(wx0, wy0 + bh, wx1 - wx0, pt * 0.9);
    g.fillRect(wx0 + (wx1 - wx0) * 0.62, wy0, Math.max(2, W * 0.012), wy1 - wy0);
    g.fillRect(wx0, wy0 + (wy1 - wy0) * 0.64, wx1 - wx0, Math.max(2, H * 0.012));
    // cam uzerinde yagmur izleri
    for (let i = 0; i < 16; i++) {
      const x = wx0 + hz(i, 1) * (wx1 - wx0),
        y = wy0 + bh + hz(i, 2) * (wy1 - wy0) * 0.5,
        l = hz(i, 3) * H * 0.26 + 4;
      g.strokeStyle = al(INK, 0.2);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 0.6, y + l);
      g.stroke();
      g.fillStyle = al(BONE, 0.55);
      g.beginPath();
      g.arc(x + 0.6, y + l, Math.max(0.7, H * 0.005), 0, 7);
      g.fill();
    }
    g.restore();
    wp();
    g.strokeStyle = al(BRASS, 0.8);
    g.lineWidth = Math.max(1.2, H * 0.012);
    g.stroke();
    g.fillStyle = '#261D15';
    g.fillRect(wx0 - W * 0.02, wy1, wx1 - wx0 + W * 0.04, H * 0.025);
    g.fillStyle = al(BRASS, 0.6);
    g.fillRect(wx0 - W * 0.02, wy1, wx1 - wx0 + W * 0.04, 1);
    // pencereden duvara tasan isik ve yari ton
    bloom(g, hB, (wx0 + wx1) / 2, (wy0 + wy1) / 2, W * 0.75, 0.2);
    halftone(g, 0, 0, wx0 - 2, H, Math.max(3, H * 0.026), (x, y) => cl1(((wx0 - x) / wx0) * 1.4 - 0.12) * 0.9, '#0F0D0B');
    // patron, ona dogru sagdan gelen isikla; jaluzi seritleri omuzlarina dusuyor
    const u = H * 0.15,
      fx = W * 0.4,
      feet = H * 0.07 + 7.8 * u,
      sp = bossS(Math.round(u * 7.9 * Q)),
      tmp = CV(sp.width, sp.height),
      t2 = tmp.getContext('2d');
    t2.drawImage(sp, 0, 0);
    t2.globalCompositeOperation = 'source-atop';
    for (let k = 0; k < 4; k++) {
      const y = sp.height * (0.06 + 0.15 * k),
        h = pt * Q * 1.3;
      P(t2, [
        [0, y],
        [sp.width, y - sp.width * 0.3],
        [sp.width, y - sp.width * 0.3 + h],
        [0, y + h],
      ]);
      t2.fillStyle = al(BRASS, 0.14);
      t2.fill();
    }
    g.save();
    g.translate(fx, feet);
    g.scale(-1 / Q, 1 / Q);
    g.drawImage(tmp, -sp.ox, -sp.oy);
    g.restore();
    g.fillStyle = LG(g, 0, H * 0.58, 0, H, [0, al(INK, 0)], [1, al(INK, 0.9)]);
    g.fillRect(0, H * 0.58, W, H * 0.42);
    vignette(g, W, H);
    return { u, ex: fx + 0.98 * u, ey: feet - 6.64 * u };
  };
  const smoke = (c, x, y, u, T, n, sp, am = 0.8) => {
    for (let i = 0; i < n; i++) {
      const a = (T * sp + i / n) % 1,
        r = u * (0.45 + a * 1.9);
      c.save();
      c.translate(x + a * u * 3.4 + Math.sin(a * 6 + i * 1.7) * u * 0.5, y - a * u * 5.6);
      c.rotate(i * 1.3 + a);
      c.globalAlpha = Math.pow(Math.sin(Math.PI * a), 0.8) * am;
      c.drawImage(smM(), -r, -r, 2 * r, 2 * r);
      c.restore();
    }
  };
  const ember = (c, x, y, r, T, a) => {
    const f = 0.78 + 0.16 * Math.sin(T * 5.3) + 0.08 * Math.sin(T * 13.1);
    bloom(c, hO, x, y, r * 1.1, 0.8 * f * a);
    bloom(c, hB, x, y, r * 0.5, 0.9 * f * a);
    bloom(c, hB, x, y, r * 0.2, f * a);
  };
  const drawCard = (c, W, H, T, mx) => {
    const pl = plate('c' + kz(W, H), W, H, g => cardPlate(g, W, H)),
      { u, ex, ey } = pl.x;
    c.save();
    c.translate(W / 2 - mx * W * 0.014, H / 2);
    c.scale(1.04, 1.04);
    c.translate(-W / 2, -H / 2);
    c.drawImage(pl, 0, 0, W, H);
    smoke(c, ex, ey, u, T, 8, 0.07);
    ember(c, ex, ey, u * 0.8, T, 1);
    c.restore();
    rain(c, W, H, T, 34, 0.16);
    finish(c, W, H, T, 0.8);
  };
  // ---- hero: yagmurlu cadde, uzakta sedan
  const placeCar = (c, G, z, X, a, T) => {
    const { vx, hy, f, ch } = G,
      s = (1.9 * f) / z / 400,
      sx = vx + (X * f) / z,
      by = hy + (ch * f) / z,
      hs = (cx, cy) => [sx + (cx - 200) * s, by - (250 - cy) * CY * s];
    // zemin golgesi ve yansima
    c.save();
    c.fillStyle = '#000000';
    c.globalAlpha = 0.7 * a;
    c.beginPath();
    c.ellipse(sx, by, 215 * s, 22 * s, 0, 0, 7);
    c.fill();
    c.globalAlpha = 0.22 * a;
    c.translate(sx - 200 * s, by);
    c.scale(s, -s * 0.8);
    c.drawImage(carF(), 0, -250 * CY, 400, 440);
    c.restore();
    c.save();
    c.globalAlpha = a;
    c.drawImage(carF(), sx - 200 * s, by - 250 * CY * s, 400 * s, 440 * s);
    c.restore();
    const fl = 0.85 + 0.1 * Math.sin(T * 1.7);
    [58, 342].forEach(px => {
      const [x, y] = hs(px, 156);
      bloom(c, hW, x, y, 120 * s, 0.95 * a * fl);
      bloom(c, hB, x, y, 380 * s, 0.5 * a * fl);
    });
    // yerdeki isik havuzu
    bloom(c, hB, sx, by + 70 * s, 520 * s, 0.55 * a * fl, 0.28);
    return { sx, by, s, hs };
  };
  const drawHero = (c, W, H, T) => {
    const [G, av] = aPlate(W, H, 'h');
    c.fillStyle = DK;
    c.fillRect(0, 0, W, H);
    if (!av) return;
    // duragan her sey (cadde, lambalar, araba, yazi karartmasi) tek katmanda
    const pl = plate('hf' + kz(W, H), W, H, g => {
      g.drawImage(av, 0, 0, W, H);
      lamps(g, G, 0, 1);
      placeCar(g, G, 5.2, 1.7, 1, 0);
      g.fillStyle = LG(g, 0, 0, W * 0.66, 0, [0, al(INK, 0.95)], [0.5, al(INK, 0.72)], [1, al(INK, 0)]);
      g.fillRect(0, 0, W, H);
    });
    c.drawImage(pl, 0, 0, W, H);
    smoke(c, G.vx + (1.7 * G.f) / 5.2 + 40, G.hy + (G.ch * G.f) / 5.2 - 8, H * 0.04, T, 3, 0.05);
    rain(c, W, H, T, 70, 0.2);
    finish(c, W, H, T, 0.8);
  };
  // ---- yakin plan: kibritin isiginda sapka kenari ve yuzun alt yarisi, yandan (1000x560 birim; alev (288,350), puro ucu (298,336))
  const RGd = (g, x, y, r0, r1, ...s) => {
    const q = g.createRadialGradient(x, y, r0, x, y, r1);
    s.forEach(([o, c]) => q.addColorStop(o, c));
    return q;
  };
  const faceS = once(() => {
    const K = 1.5,
      c = CV(1000 * K, 560 * K),
      g = c.getContext('2d');
    g.scale(K, K);
    g.fillStyle = DK;
    g.fillRect(0, 0, 1000, 560);
    // palto yakasi ve gomlek
    g.fillStyle = '#0D0B09';
    g.beginPath();
    g.moveTo(420, 560);
    g.lineTo(496, 496);
    g.bezierCurveTo(560, 482, 640, 482, 710, 494);
    g.lineTo(1010, 540);
    g.lineTo(1010, 560);
    g.fill();
    g.strokeStyle = al(BRASS, 0.55);
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(498, 496);
    g.bezierCurveTo(560, 482, 640, 482, 710, 494);
    g.stroke();
    g.fillStyle = LG(g, 460, 0, 600, 0, [0, al('#D9C6A0', 0.45)], [1, al('#3A2E22', 0.4)]);
    P(g, [
      [506, 462],
      [566, 486],
      [560, 560],
      [470, 560],
      [478, 512],
    ]);
    g.fill();
    g.fillStyle = al(INK, 0.55);
    P(g, [
      [506, 462],
      [566, 486],
      [560, 520],
      [500, 500],
    ]);
    g.fill();
    // puro: agizdan sola, ucu alevde
    g.save();
    g.translate(494, 352);
    g.rotate(-0.05);
    g.beginPath();
    g.roundRect(-196, -18, 200, 32, 5);
    g.fillStyle = LG(g, -196, 0, 4, 0, [0, '#D49A52'], [0.25, '#8A5A30'], [1, '#2C1B11']);
    g.fill();
    g.strokeStyle = al(BONE, 0.5);
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(-190, -16);
    g.lineTo(-4, -16);
    g.stroke();
    g.fillStyle = OX;
    g.fillRect(-92, -18, 20, 32);
    g.fillStyle = al(BRASS, 0.9);
    g.fillRect(-93, -18, 2, 32);
    g.fillRect(-73, -18, 2, 32);
    g.fillStyle = '#2C1B12';
    g.beginPath();
    g.ellipse(-196, -2, 6, 15, 0, 0, 7);
    g.fill();
    g.restore();
    // yuz (profil), solda isik
    const prof = () => {
      g.beginPath();
      g.moveTo(512, 150);
      g.lineTo(512, 176);
      g.lineTo(504, 206);
      g.bezierCurveTo(498, 236, 482, 264, 456, 290);
      g.bezierCurveTo(446, 302, 450, 314, 460, 316);
      g.bezierCurveTo(476, 318, 490, 314, 496, 316);
      g.lineTo(498, 322);
      g.bezierCurveTo(494, 332, 484, 336, 486, 342);
      g.lineTo(490, 348);
      g.lineTo(488, 354);
      g.bezierCurveTo(478, 360, 478, 372, 486, 378);
      g.lineTo(492, 386);
      g.bezierCurveTo(486, 398, 480, 420, 488, 440);
      g.lineTo(500, 452);
      g.bezierCurveTo(540, 466, 600, 482, 670, 478);
      g.lineTo(900, 520);
      g.lineTo(900, 150);
      g.closePath();
    };
    g.save();
    prof();
    g.fillStyle = '#17110D';
    g.fill();
    g.clip();
    g.fillStyle = RGd(g, 290, 346, 10, 330, [0, '#FFEBC0'], [0.16, '#F5CD88'], [0.42, al('#B98040', 0.9)], [0.75, al('#4A2A1A', 0.75)], [1, al(INK, 0)]);
    g.fillRect(400, 140, 520, 400);
    // gozluk golgesi (sapka altinda) ve arkaya dogru kararma
    g.fillStyle = LG(g, 0, 150, 0, 250, [0, al(INK, 1)], [0.6, al(INK, 0.7)], [1, al(INK, 0)]);
    g.fillRect(440, 140, 500, 120);
    g.fillStyle = LG(g, 500, 0, 770, 0, [0, al(INK, 0)], [0.4, al(INK, 0.6)], [1, al(INK, 0.97)]);
    g.fillRect(480, 140, 440, 400);
    // burun deligi, dudaklar, cene golgesi
    g.fillStyle = al('#120C09', 0.9);
    g.beginPath();
    g.ellipse(474, 307, 9, 4.5, -0.5, 0, 7);
    g.fill();
    g.fillStyle = LG(g, 484, 0, 524, 0, [0, al('#9A4A38', 0.85)], [1, al('#9A4A38', 0)]);
    g.beginPath();
    g.moveTo(498, 322);
    g.bezierCurveTo(494, 332, 484, 336, 486, 342);
    g.lineTo(490, 348);
    g.lineTo(530, 346);
    g.lineTo(530, 324);
    g.fill();
    g.fillStyle = LG(g, 476, 0, 520, 0, [0, al('#A85440', 0.85)], [1, al('#A85440', 0)]);
    g.beginPath();
    g.moveTo(488, 354);
    g.bezierCurveTo(478, 360, 478, 372, 486, 378);
    g.lineTo(530, 376);
    g.lineTo(530, 356);
    g.fill();
    g.strokeStyle = al(INK, 0.95);
    g.lineWidth = 2.6;
    g.beginPath();
    g.moveTo(490, 350);
    g.quadraticCurveTo(530, 350, 570, 360);
    g.stroke();
    g.fillStyle = al(INK, 0.55);
    g.beginPath();
    g.ellipse(560, 478, 90, 16, 0.08, 0, 7);
    g.fill();
    halftone(g, 500, 200, 780, 500, 5, (x, y) => cl1((x - 540) / 170) * 0.55 * (y > 225 ? 1 : 0) * (1 - cl1((x - 700) / 60)), INK);
    halftone(g, 492, 392, 700, 484, 3.6, (x, y) => cl1((y - 396) / 70) * 0.3 * (1 - cl1((x - 500) / 190)), INK);
    g.strokeStyle = LG(g, 440, 0, 640, 0, [0, al('#FFF1CC', 0.85)], [1, al('#FFF1CC', 0)]);
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(504, 206);
    g.bezierCurveTo(498, 236, 482, 264, 456, 290);
    g.bezierCurveTo(446, 302, 450, 314, 460, 316);
    g.bezierCurveTo(476, 318, 490, 314, 496, 316);
    g.lineTo(498, 322);
    g.bezierCurveTo(494, 332, 484, 336, 486, 342);
    g.lineTo(490, 348);
    g.lineTo(488, 354);
    g.bezierCurveTo(478, 360, 478, 372, 486, 378);
    g.lineTo(492, 386);
    g.bezierCurveTo(486, 398, 480, 420, 488, 440);
    g.lineTo(500, 452);
    g.bezierCurveTo(540, 466, 600, 482, 670, 478);
    g.stroke();
    g.restore();
    // sapka kenari: alt yuzu alevle aydinlik, on ucu parlak
    const brim = () => {
      g.beginPath();
      g.moveTo(250, -10);
      g.lineTo(1010, -10);
      g.lineTo(1010, 172);
      g.bezierCurveTo(860, 178, 700, 176, 560, 164);
      g.bezierCurveTo(450, 154, 340, 156, 266, 166);
      g.bezierCurveTo(238, 170, 232, 146, 252, 128);
      g.bezierCurveTo(300, 90, 300, 30, 250, -10);
    };
    g.save();
    brim();
    g.fillStyle = LG(g, 0, 40, 0, 176, [0, '#0C0A08'], [1, '#2B1F14']);
    g.fill();
    g.clip();
    g.fillStyle = RGd(g, 290, 346, 20, 420, [0, al('#F8DCA0', 0.95)], [0.5, al(BRASS, 0.5)], [1, al(BRASS, 0)]);
    g.fillRect(0, 0, 1000, 200);
    g.restore();
    g.strokeStyle = LG(g, 240, 0, 760, 0, [0, al('#F6DDA6', 0.85)], [1, al('#F6DDA6', 0.1)]);
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(1010, 172);
    g.bezierCurveTo(860, 178, 700, 176, 560, 164);
    g.bezierCurveTo(450, 154, 340, 156, 266, 166);
    g.bezierCurveTo(238, 170, 232, 146, 252, 128);
    g.stroke();
    // kibriti tutan el (alt solda), sap ve basi
    g.fillStyle = RGd(g, 290, 346, 20, 330, [0, '#6E4C2A'], [0.5, '#2A1D12'], [1, '#0F0B08']);
    g.beginPath();
    g.moveTo(-10, 480);
    g.bezierCurveTo(60, 478, 130, 470, 170, 462);
    g.bezierCurveTo(196, 456, 210, 474, 192, 488);
    g.bezierCurveTo(150, 510, 110, 530, 80, 560);
    g.lineTo(-10, 560);
    g.fill();
    g.strokeStyle = al(BRASS, 0.55);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(30, 478);
    g.bezierCurveTo(100, 474, 140, 468, 170, 462);
    g.stroke();
    g.strokeStyle = '#8A6A38';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(190, 470);
    g.lineTo(284, 358);
    g.stroke();
    g.fillStyle = OX;
    g.beginPath();
    g.arc(285, 355, 6.5, 0, 7);
    g.fill();
    g.fillStyle = RGd(g, 290, 346, 20, 330, [0, '#8A6232'], [0.5, '#35251A'], [1, '#120D09']);
    [
      [168, 452, -0.85],
      [180, 468, -0.4],
    ].forEach(([x, y, a]) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.beginPath();
      g.roundRect(-8, -9, 56, 18, 9);
      g.fill();
      g.strokeStyle = al(BRASS, 0.6);
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(-4, -9);
      g.lineTo(44, -9);
      g.stroke();
      g.restore();
    });
    // kenarlari karanliga erit
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = LG(g, 0, 0, 1000, 0, [0, '#00000000'], [0.06, '#000000FF'], [0.94, '#000000FF'], [1, '#00000000']);
    g.fillRect(-10, -10, 1020, 580);
    g.fillStyle = LG(g, 0, 0, 0, 560, [0, '#00000000'], [0.1, '#000000FF'], [0.84, '#000000FF'], [1, '#00000000']);
    g.fillRect(-10, -10, 1020, 580);
    return c;
  });
  const matchGeo = (W, H) => {
    const pt = cl1((1.1 - W / H) / 0.5),
      s = lerp(Math.max(H / 600, W / 760), W / 400, pt),
      ox = W / 2 - lerp(298, 379, pt) * s,
      oy = H * 0.49 - 340 * s;
    return { s, ox, oy, ex: ox + 299 * s, ey: oy + 337 * s, pt };
  };
  let MOUTH = null;
  const shotC = (c, W, H, t, T) => {
    const tt = t - 3.3;
    c.fillStyle = DK;
    c.fillRect(0, 0, W, H);
    if (tt < 0) return;
    const { s, ox, oy } = matchGeo(W, H),
      ign = ea(seg(tt, 0, 0.12)),
      fs = ign * (1 - smo(seg(tt, 0.75, 1.0))),
      fl = 1 + 0.08 * Math.sin(tt * 37) + 0.05 * Math.sin(tt * 61 + 2),
      em = smo(seg(tt, 0.5, 0.8)) * (0.85 + 0.15 * Math.sin(tt * 9)) * (1 + 0.6 * Math.sin(Math.PI * seg(tt, 0.5, 1.2))),
      L = ign * lerp(1, 0.3, smo(seg(tt, 0.7, 1.05))) * (0.93 + 0.07 * fl),
      fx = ox + 287 * s,
      fy = oy + 350 * s;
    c.globalAlpha = cl1(L);
    c.drawImage(faceS(), ox, oy, 1000 * s, 560 * s);
    c.globalAlpha = 1;
    bloom(c, hB, fx, fy, H * 0.4, 0.34 * fs * fl);
    bloom(c, hB, fx - 6 * s, fy - 20 * s, H * 0.16, 0.3 * fs * fl);
    if (fs > 0.01) {
      c.save();
      c.translate(fx, fy);
      c.scale(s * fs * (1 + 0.05 * Math.sin(tt * 43)), s * fs * (1 + 0.12 * Math.sin(tt * 29 + 1)));
      c.rotate(0.1 * Math.sin(tt * 21) - 0.06);
      c.beginPath();
      c.moveTo(0, 4);
      c.bezierCurveTo(-17, -2, -17, -30, 0, -68);
      c.bezierCurveTo(17, -30, 17, -2, 0, 4);
      c.fillStyle = RGd(c, 0, -14, 2, 36, [0, '#FFF8E6'], [0.4, '#FFD98A'], [0.75, BRASS], [1, al(OX, 0.8)]);
      c.fill();
      c.restore();
    }
    ember(c, ox + 299 * s, oy + 337 * s, H * 0.2, T, em * (1 - 0.5 * fs));
    if (tt < 0.22) {
      c.save();
      c.globalCompositeOperation = 'lighter';
      c.fillStyle = al(BONE, 0.38 * (1 - seg(tt, 0, 0.22)));
      c.fillRect(0, 0, W, H);
      c.restore();
    }
    MOUTH = [ox + 494 * s, oy + 350 * s];
  };
  // ---- son plan: patron arkadan, yuksek deco pencere, gece kenti. Pencere arkasi iki katman: koyu siluet ve yanik pencereler (bantlar sirayla yanar)
  const pent = (W, H) => {
    const port = W < H,
      wx0 = W * (port ? 0.05 : 0.07),
      wx1 = W * (port ? 0.95 : 0.93),
      wy0 = H * 0.04,
      wy1 = H * (port ? 0.64 : 0.7),
      wh = wy1 - wy0;
    return { port, wx0, wx1, wy0, wy1, wh, ww: wx1 - wx0, cc: Math.min(W, H) * 0.09, yb: wy1 - wh * 0.14 };
  };
  // katmanlar: [yukseklik alt, ust, tohum, renk, pencere adimi, genislik alt, ust]
  const PL = [
    [0.3, 0.72, 5, '#100C09', 4.4, 0.08, 0.16],
    [0.28, 0.6, 17, '#3A2C1B', 3.4, 0.05, 0.1],
    [0.2, 0.5, 29, '#6A5030', 2.6, 0.04, 0.08],
  ];
  const pentBack = (g, W, H) => {
    const { wx0, wx1, wy0, wy1, wh, ww, yb } = pent(W, H),
      k = wh / 500;
    g.save();
    g.beginPath();
    g.rect(wx0, wy0, ww, wh);
    g.clip();
    g.fillStyle = LG(g, 0, wy0, 0, wy1, [0, '#070605'], [0.45, '#2A2014'], [0.8, '#7A5C30'], [1, '#B38C4A']);
    g.fillRect(wx0, wy0, ww, wh);
    bloom(g, hB, (wx0 + wx1) / 2, yb, ww * 0.6, 0.5, 0.4);
    // uzaktan yakina: far, orta, yakin
    for (let i = 2; i >= 0; i--) {
      const [a, b, sd, col, pp, w0, w1] = PL[i];
      skyline(g, wx0 - 20, wx1 + 20, yb + (2 - i) * -2 + (i === 0 ? wh * 0.02 : 0), wh * a, wh * b, sd, col, 0, BRASS, ww * w0, ww * w1, pp * k * 1.4);
    }
    // nehir: parilti cizgileri
    g.fillStyle = LG(g, 0, yb, 0, wy1, [0, '#0E0B08'], [1, '#1B150E']);
    g.fillRect(wx0, yb + wh * 0.02, ww, wy1 - yb);
    const R = RND(41);
    for (let q = 0; q < 90; q++) {
      const y = yb + wh * 0.05 + R() * (wy1 - yb - wh * 0.05),
        w = (6 + R() * 50) * k * 2;
      g.fillStyle = al(BRASS, 0.05 + 0.12 * R());
      g.fillRect(wx0 + R() * ww, y, w, 1);
    }
    // asma kopru: tabliye, iki kule, halatlar
    const dy = yb + wh * 0.035,
      t1 = wx0 + ww * 0.3,
      t2 = wx0 + ww * 0.72,
      th = wh * 0.2;
    g.fillStyle = '#17120D';
    g.fillRect(wx0, dy, ww, 3 * k + 1);
    g.fillRect(t1 - 3 * k, dy - th, 6 * k, th);
    g.fillRect(t2 - 3 * k, dy - th, 6 * k, th);
    g.strokeStyle = al(BRASS, 0.3);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(wx0, dy - th * 0.1);
    g.quadraticCurveTo((wx0 + t1) / 2, dy + th * 0.05, t1, dy - th);
    g.quadraticCurveTo((t1 + t2) / 2, dy + th * 0.25, t2, dy - th);
    g.quadraticCurveTo((t2 + wx1) / 2, dy + th * 0.05, wx1, dy - th * 0.1);
    g.stroke();
    g.strokeStyle = al(BRASS, 0.14);
    g.beginPath();
    for (let x = t1 + 8 * k; x < t2; x += 12 * k) {
      const u = (x - t1) / (t2 - t1);
      g.moveTo(x, dy);
      g.lineTo(x, (1 - u) * (1 - u) * (dy - th) + 2 * u * (1 - u) * (dy + th * 0.25) + u * u * (dy - th));
    }
    g.stroke();
    g.restore();
  };
  // yanik pencereler: katman basina ayri tuval, kopru lambalari orta katmanda
  const pentLit = (g, W, H, i) => {
    const { wx0, wx1, wy0, wy1, wh, ww, yb } = pent(W, H),
      k = wh / 500,
      [a, b, sd, , pp, w0, w1] = PL[i];
    g.save();
    g.beginPath();
    g.rect(wx0, wy0, ww, wy1 - wy0);
    g.clip();
    skyline(g, wx0 - 20, wx1 + 20, yb + (i === 0 ? wh * 0.02 : 0) + (2 - i) * -2, wh * a, wh * b, sd, '#00000000', 0.24, i === 2 ? '#F1DDAE' : BRASS, ww * w0, ww * w1, pp * k * 1.4);
    if (i === 1) {
      g.fillStyle = al('#F6E2B0', 0.85);
      const dy = yb + wh * 0.035;
      for (let x = wx0 + 6 * k; x < wx1; x += 11 * k) g.fillRect(x, dy - 2 * k, 1.6 * k + 0.4, 1.6 * k + 0.4);
    }
    g.restore();
  };
  const pentFront = (g, W, H) => {
    const { port, wx0, wx1, wy0, wy1, wh, ww, cc } = pent(W, H),
      sill = H * 0.026,
      wp = () => {
        g.moveTo(wx0, wy0 + cc);
        g.lineTo(wx0 + cc, wy0);
        g.lineTo(wx1 - cc, wy0);
        g.lineTo(wx1, wy0 + cc);
        g.lineTo(wx1, wy1);
        g.lineTo(wx0, wy1);
        g.closePath();
      };
    // duvar (pencere deligi), pervazi ve zemin
    g.beginPath();
    g.rect(0, 0, W, wy1 + sill);
    wp();
    g.fillStyle = LG(g, 0, 0, 0, wy1, [0, '#1C1612'], [1, '#100D0A']);
    g.fill('evenodd');
    g.fillStyle = al(BONE, 0.04);
    for (let x = W * 0.01; x < wx0 - 4; x += 7) g.fillRect(x, 0, 1, wy1);
    g.fillStyle = '#251C14';
    g.fillRect(wx0 - W * 0.015, wy1, ww + W * 0.03, sill);
    g.fillStyle = al(BRASS, 0.6);
    g.fillRect(wx0 - W * 0.015, wy1, ww + W * 0.03, 1);
    g.fillStyle = LG(g, 0, wy1 + sill, 0, H, [0, al('#0C0A08', 0.8)], [1, al('#0C0A08', 0.97)]);
    g.fillRect(0, wy1 + sill, W, H - wy1 - sill);
    // cam: jaluzi toplanmis, orta direkler, yagmur
    g.save();
    g.beginPath();
    wp();
    g.clip();
    const bh = wh * 0.07,
      pt = Math.max(2.4, wh * 0.014);
    for (let y = wy0; y < wy0 + bh; y += pt) {
      g.fillStyle = '#15100C';
      g.fillRect(wx0, y, ww, pt * 0.68);
      g.fillStyle = al(BONE, 0.22);
      g.fillRect(wx0, y, ww, 1);
    }
    g.fillStyle = '#15100C';
    [0.34, 0.66].forEach(f => g.fillRect(wx0 + ww * f - W * 0.006, wy0, W * 0.012, wh));
    g.fillRect(wx0, wy0 + wh * 0.4, ww, Math.max(2, H * 0.01));
    g.strokeStyle = al(BRASS, 0.35);
    g.lineWidth = 1;
    g.beginPath();
    [0.34, 0.66].forEach(f => {
      g.moveTo(wx0 + ww * f - W * 0.006, wy0);
      g.lineTo(wx0 + ww * f - W * 0.006, wy1);
    });
    g.stroke();
    for (let i = 0; i < 44; i++) {
      const x = wx0 + hz(i, 1) * ww,
        y = wy0 + bh + hz(i, 2) * wh * 0.6,
        l = hz(i, 3) * H * 0.18 + 5;
      g.strokeStyle = al(BONE, 0.1);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + 0.6, y + l);
      g.stroke();
      g.fillStyle = al(BONE, 0.4);
      g.beginPath();
      g.arc(x + 0.6, y + l, Math.max(0.7, H * 0.0035), 0, 7);
      g.fill();
    }
    g.restore();
    g.beginPath();
    wp();
    g.strokeStyle = al(BRASS, 0.85);
    g.lineWidth = Math.max(2, H * 0.011);
    g.lineJoin = 'round';
    g.stroke();
    void port;
    vignette(g, W, H);
  };
  // yanik pencere katmanini 8 dikey banda bolen kucuk tuvaller (parca cizimi hizli olsun)
  const splitBands = (pl, G) => {
    pl.b = [];
    for (let b = 0; b < 5; b++) {
      const bw = Math.ceil((G.ww / 5) * Q) + Q,
        c = CV(bw, Math.ceil(G.wh * Q));
      c.getContext('2d').drawImage(pl, Math.floor((G.wx0 + (G.ww * b) / 5) * Q), Math.floor(G.wy0 * Q), bw, c.height, 0, 0, bw, c.height);
      pl.b.push(c);
    }
    return pl.b;
  };
  const shotD = (c, W, H, t, T) => {
    const G = pent(W, H),
      { wx0, ww, wy0, wy1, wh, yb } = G,
      k = kz(W, H),
      mg = matchGeo(W, H),
      back = plate('pb' + k, W, H, g => pentBack(g, W, H)),
      front = plate('pf' + k, W, H, g => pentFront(g, W, H)),
      u = G.port ? W / 2 - mg.ex : H * 0.115,
      fx = mg.ex + u,
      feet = mg.ey + 6.635 * u,
      sp = bossP(Math.round(u * 7.9 * Q)),
      z = 1 + 0.05 * seg(t, 4.3, 6.8);
    c.fillStyle = DK;
    c.fillRect(0, 0, W, H);
    c.save();
    c.translate(mg.ex, mg.ey);
    c.scale(z, z);
    c.translate(-mg.ex, -mg.ey);
    c.drawImage(back, 0, 0, W, H);
    // pencereler yakin katmandan uzaga, soft dalga halinde yanar
    let lit = 0;
    for (let i = 0; i < 3; i++) {
      const bands = plate('pl' + i + k, W, H, g => pentLit(g, W, H, i)).b || splitBands(plate('pl' + i + k, W, H, g => pentLit(g, W, H, i)), G);
      for (let b = 0; b < 5; b++) {
        const a = ea(seg(t, 4.75 + i * 0.4 + b * 0.14, 5.3 + i * 0.4 + b * 0.14)),
          x = wx0 + (ww * b) / 5;
        lit += a / 15;
        if (a > 0.01) {
          c.globalAlpha = a;
          c.drawImage(bands[b], x, wy0, ww / 5 + 1, wh);
        }
      }
    }
    c.globalAlpha = 1;
    bloom(c, hB, wx0 + ww / 2, yb, ww * 0.5, 0.35 * lit, 0.4);
    // kirmizi tabela yanip sonuyor
    if (t > 5.5) {
      const sx = wx0 + ww * 0.2,
        sy = yb - wh * 0.32,
        f = t < 6.1 ? (Math.sin(t * 60) > 0.2 ? 1 : 0.2) : 1;
      c.fillStyle = al(OX, f);
      c.fillRect(sx, sy, ww * 0.01 + 1, wh * 0.1);
      c.fillStyle = al(BONE, 0.7 * f);
      c.fillRect(sx + ww * 0.004, sy + wh * 0.01, 1, wh * 0.08);
      bloom(c, hO, sx, sy + wh * 0.05, wh * 0.12, f);
    }
    // zemin yansimasi
    c.save();
    c.beginPath();
    c.rect(0, wy1, W, H - wy1);
    c.clip();
    c.globalAlpha = 0.4;
    c.translate(0, 2 * wy1);
    c.scale(1, -1);
    c.drawImage(back, 0, 0, W, H);
    c.restore();
    bloom(c, hB, wx0 + ww / 2, wy1 + H * 0.08, ww * 0.35, 0.22 * lit, 0.25);
    c.drawImage(front, 0, 0, W, H);
    c.save();
    c.translate(fx, feet);
    c.scale(1 / Q, 1 / Q);
    c.drawImage(sp, -sp.ox, -sp.oy);
    c.restore();
    smoke(c, mg.ex, mg.ey, u * 0.7, T, 3, 0.06, 0.3);
    ember(c, mg.ex, mg.ey, u * 0.8, T, 1);
    c.restore();
    // baslik icin sakin karanlik
    c.fillStyle = LG(c, 0, H * 0.58, 0, H, [0, al(INK, 0)], [0.4, al(INK, 0.4)], [1, al(INK, 0.6)]);
    c.fillRect(0, H * 0.58, W, H * 0.42);
    rain(c, W, H, T, 50, 0.1);
  };
  // ---- sahne 1-2: cadde ve inis. Cadde katmani ilk karelerde parca parca cizilir (tek karede takilma olmasin)
  const AVS = new Map(),
    aPlate = (W, H, m = 'f') => {
      const key = m + kz(W, H);
      let v = AVS.get(key);
      if (!v) {
        if (AVS.size > 6) AVS.delete(AVS.keys().next().value);
        const c = CV(W * Q, H * Q),
          g = c.getContext('2d');
        g.scale(Q, Q);
        v = { c, g, G: geo(W, H, m), st: 0, L: [] };
        AVS.set(key, v);
      }
      if (v.st < 8) avenue(v.g, W, H, v.G, v.st++, v.L);
      return [v.G, v.st >= 8 ? v.c : null];
    };
  const shotA = (c, W, H, t, T) => {
    const [G, pl] = aPlate(W, H),
      { vx, hy } = G,
      zc = t * 15,
      pr = cl1((t - 0.1) / 1.65),
      zz = 1.1 + 62 * Math.pow(1 - pr, 1.7);
    c.fillStyle = DK;
    c.fillRect(0, 0, W, H);
    if (!pl) return;
    c.save();
    const zm = 1 + 0.06 * smo(t / 2);
    c.translate(vx, hy);
    c.scale(zm, zm);
    c.translate(-vx, -hy + Math.sin(t * 3) * 0.8);
    c.drawImage(pl, 0, 0, W, H);
    dashes(c, G, zc, 1);
    lamps(c, G, zc, 1);
    const car = placeCar(c, G, zz, -1.55, smo(t / 0.3), T);
    // farlarin tarttigi sis ve yatay mercek cizgisi
    const [hx, hyy] = car.hs(200, 156),
      near = smo((pr - 0.4) / 0.6);
    c.restore();
    if (near > 0.02) {
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = LG(c, hx - W * 0.9, 0, hx + W * 0.9, 0, [0, al(BRASS, 0)], [0.5, al('#F3D9A0', 0.3 * near)], [1, al(BRASS, 0)]);
    c.fillRect(0, 0, W, H);
    c.fillStyle = LG(c, 0, hyy - 3, 0, hyy + 3, [0, al(BONE, 0)], [0.5, al(BONE, 0.32 * near)], [1, al(BONE, 0)]);
    c.fillRect(0, hyy - 3, W, 6);
    c.restore();
    }
    rain(c, W, H, t, 90, 0.22);
  };
  // takim uyesi: son konum (sprite secimi sabit kalsin), isik yonu arkadaki farlara gore
  const crewFin = (G, W, H, i) => {
    const port = W < H,
      z0 = 8.4,
      sp = Math.min(1.0, (W * 0.5) / (7.5 * (G.f / z0))),
      xc = (0.19 * W * z0) / (1.5 * G.f),
      z = z0 + (port ? 0.45 * i : 0.2 * (i % 2)),
      Xw = xc * (port ? 0.8 : 1) + (i - 2.5) * sp,
      x = pj(G, Xw, 0, z)[0];
    return { z, Xw, hp: ((1.8 * G.f) / z) * (CREW[i].sc || 1), sd: x < G.vx + W * 0.1 ? -1 : 1 };
  };
  const crewS = (cf, i) =>
    figS('c' + i + cf.sd, CREW[i], Math.round(cf.hp * 1.5 * Q), [[cf.sd * 0.07, 0.02, BRASS, 0.75], [cf.sd * 0.035, 0.05, BONE, 0.55]]);
  const bgB = (g, W, H) => {
    const [G, pl] = aPlate(W, H),
      { vx, hy, f, ch } = G,
      ay = hy + H * 0.12,
      gl = vx + W * 0.1;
    g.save();
    g.translate(vx, ay);
    g.scale(1.5, 1.5);
    g.translate(-vx, -ay);
    g.drawImage(pl, 0, 0, W, H);
    g.fillStyle = al(INK, 0.4);
    g.fillRect(-W, -H, W * 3, H * 3);
    // arkadaki farlar: kadroyu degil, silueti cizen isik
    bloom(g, hB, gl, hy, H * 0.95, 0.5);
    bloom(g, hW, gl, hy, H * 0.42, 0.75);
    bloom(g, hB, gl, hy + (ch * f) / 10, W * 0.55, 0.55, 0.16);
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = LG(g, 0, hy, 0, H, [0, al(BRASS, 0.34)], [1, al(BRASS, 0)]);
    P(g, [
      [gl - 12, hy],
      [gl + 12, hy],
      [gl + W * 0.45, H],
      [gl - W * 0.45, H],
    ]);
    g.fill();
    g.restore();
  };
  const CREW = [
      { w: 0.9, ht: 0.05 },
      { w: 0.98, hb: 1.1, hh: 0.95, ln: 0.07, sc: 1.04 },
      { w: 0.86, hb: 0.92, hh: 1.1, pk: 1, ht: -0.06, sc: 0.94 },
      { w: 0.94, bare: 1, sc: 1.02 },
      { w: 1.04, hb: 1.15, hh: 0.9, ht: 0.1, sc: 1.07 },
      { w: 0.88, hb: 0.95, hh: 1.05, pk: 1, ln: -0.05, sc: 0.97 },
    ],
    shotB = (c, W, H, t, T) => {
      const [G, pl] = aPlate(W, H),
        { vx, hy, f, ch } = G,
        tt = t - 1.7,
        ay = hy + H * 0.12,
        gy = H * 0.935,
        port = W < H,
        ux = Math.min(W * 1.5, Math.max(W, H * 1.25)),
        X = fx => W / 2 + (fx + (port ? -0.02 : -0.045) - 0.5) * ux,
        Y = fy => H * fy,
        gl = vx + W * 0.1;
      c.fillStyle = DK;
      c.fillRect(0, 0, W, H);
      if (!pl) return;
      c.drawImage(plate('b' + kz(W, H), W, H, g => bgB(g, W, H)), 0, 0, W, H);
      c.save();
      c.translate(vx, ay);
      c.scale(1.5, 1.5);
      c.translate(-vx, -ay);
      for (let i = 0; i < 6; i++) {
        const cf = crewFin(G, W, H, i),
          a = ea(seg(tt, 0.35 + 0.1 * i, 0.7 + 0.1 * i)),
          [x, yb] = pj(G, cf.Xw - (1 - a) * 5, 0, cf.z),
          hp = cf.hp,
          u = hp / 7.8,
          spr = crewS(cf, i),
          k = u / spr.u;
        if (a <= 0.01) continue;
        // arkadan isik: golge seridi onumuze uzanir
        c.fillStyle = LG(c, 0, yb, 0, H, [0, al(DK, 0.7 * a * a)], [1, al(DK, 0)]);
        P(c, [
          [x - u * 0.7, yb],
          [x + u * 0.7, yb],
          [x + (x - gl) * 1.5 + u * 4, H],
          [x + (x - gl) * 1.5 - u * 4, H],
        ]);
        c.fill();
        c.save();
        c.globalAlpha = 0.09 * a;
        c.translate(x, yb);
        c.scale(k, -k * 0.6);
        c.drawImage(spr, -spr.ox, -spr.oy);
        c.restore();
        c.save();
        c.translate(x, yb);
        c.scale(k, k);
        c.drawImage(spr, -spr.ox, -spr.oy);
        c.restore();
      }
      c.restore();
      // on plan: acik kapi, palto ve ayakkabi
      const o = ea(seg(tt, 0, 0.45)),
        lift = (1 - ea(seg(tt, 0.45, 0.8))) * H * 0.2 + (1 - ea(seg(tt, 0.1, 0.5))) * H * 0.7,
        lA = ea(seg(tt, 0.5, 0.9)),
        dxs = -(1 - o) * 0.2,
        dw = lerp(0.12, 0.3, o);
      c.save();
      c.beginPath();
      c.moveTo(X(0.02 + dxs), Y(0.14));
      c.bezierCurveTo(X(0.1 + dxs), Y(0.1), X(0.2 + dxs), Y(0.15), X(dw + dxs), Y(0.24));
      c.lineTo(X(dw + dxs), Y(0.76));
      c.lineTo(X(0.02 + dxs), Y(0.92));
      c.closePath();
      c.fillStyle = LG(c, X(0.02), 0, X(0.3), 0, [0, '#0A0908'], [1, '#1A1410']);
      c.fill();
      c.strokeStyle = al(BONE, 0.45);
      c.lineWidth = Math.max(1.5, H * 0.003);
      c.beginPath();
      c.moveTo(X(0.02 + dxs), Y(0.14));
      c.bezierCurveTo(X(0.1 + dxs), Y(0.1), X(0.2 + dxs), Y(0.15), X(dw + dxs), Y(0.24));
      c.stroke();
      c.beginPath();
      c.moveTo(X(0.05 + dxs), Y(0.22));
      c.bezierCurveTo(X(0.11 + dxs), Y(0.19), X(0.19 + dxs), Y(0.23), X(dw - 0.025 + dxs), Y(0.29));
      c.lineTo(X(dw - 0.025 + dxs), Y(0.45));
      c.lineTo(X(0.05 + dxs), Y(0.46));
      c.closePath();
      c.fillStyle = LG(c, X(0.05), Y(0.2), X(0.28), Y(0.46), [0, '#0D0B09'], [0.5, '#16110D'], [0.58, al(BRASS, 0.26)], [0.66, '#16110D'], [1, '#1E1710']);
      c.fill();
      c.beginPath();
      c.moveTo(X(0.03 + dxs), Y(0.5));
      c.lineTo(X(dw + dxs), Y(0.49));
      c.stroke();
      c.fillStyle = al(BRASS, 0.85);
      c.beginPath();
      c.roundRect(X(dw - 0.1 + dxs), Y(0.53), 0.05 * ux, Y(0.014), 4);
      c.fill();
      // patron: palto, pacha, ayakkabi
      const boss = () => {
        c.fillStyle = LG(c, X(0.34), 0, X(0.51), 0, [0, '#0D0B09'], [0.65, '#16120E'], [1, '#2E2318']);
        c.beginPath();
        c.moveTo(X(0.34), Y(0.43));
        c.lineTo(X(0.51), Y(0.43));
        c.bezierCurveTo(X(0.5), Y(0.6), X(0.475), Y(0.74), X(0.468), Y(0.82));
        c.lineTo(X(0.48), Y(0.835));
        c.lineTo(X(0.37), Y(0.835));
        c.lineTo(X(0.378), Y(0.82));
        c.bezierCurveTo(X(0.37), Y(0.74), X(0.35), Y(0.6), X(0.34), Y(0.43));
        c.fill();
        c.fillStyle = '#0A0908';
        c.beginPath();
        c.moveTo(X(0.373), Y(0.82));
        c.lineTo(X(0.377), Y(0.84));
        c.bezierCurveTo(X(0.42), Y(0.845), X(0.46), Y(0.862), X(0.5), Y(0.872));
        c.bezierCurveTo(X(0.55), Y(0.882), X(0.59), Y(0.9), X(0.598), Y(0.918));
        c.bezierCurveTo(X(0.6), Y(0.93), X(0.59), Y(0.937), X(0.57), Y(0.937));
        c.lineTo(X(0.378), Y(0.937));
        c.bezierCurveTo(X(0.366), Y(0.935), X(0.365), Y(0.9), X(0.366), Y(0.86));
        c.fill();
        c.fillStyle = LG(c, X(0.3), 0, X(0.6), 0, [0, '#080706'], [0.7, '#0E0B09'], [1, '#2A2016']);
        c.beginPath();
        c.moveTo(X(0.3), Y(-0.05));
        c.lineTo(X(0.6), Y(-0.05));
        c.bezierCurveTo(X(0.62), Y(0.2), X(0.58), Y(0.34), X(0.555), Y(0.45));
        c.bezierCurveTo(X(0.53), Y(0.5), X(0.5), Y(0.43), X(0.47), Y(0.47));
        c.bezierCurveTo(X(0.44), Y(0.5), X(0.42), Y(0.43), X(0.39), Y(0.47));
        c.bezierCurveTo(X(0.36), Y(0.5), X(0.33), Y(0.42), X(0.3), Y(0.46));
        c.fill();
      };
      const rimB = () => {
        c.lineWidth = Math.max(1.5, H * 0.003);
        c.strokeStyle = al(BONE, 0.5);
        c.beginPath();
        c.moveTo(X(0.6), Y(0.0));
        c.bezierCurveTo(X(0.62), Y(0.2), X(0.58), Y(0.34), X(0.555), Y(0.45));
        c.moveTo(X(0.51), Y(0.43));
        c.bezierCurveTo(X(0.5), Y(0.6), X(0.475), Y(0.74), X(0.468), Y(0.82));
        c.stroke();
        c.strokeStyle = al(BONE, 0.7);
        c.beginPath();
        c.moveTo(X(0.42), Y(0.85));
        c.bezierCurveTo(X(0.46), Y(0.866), X(0.52), Y(0.875), X(0.56), Y(0.89));
        c.stroke();
        c.strokeStyle = al(BRASS, 0.7);
        c.beginPath();
        c.moveTo(X(0.378), Y(0.937));
        c.lineTo(X(0.57), Y(0.937));
        c.stroke();
        // palto kivrimlari ve hemde isik
        c.strokeStyle = al(BONE, 0.12);
        c.beginPath();
        [
          [0.36, 0.05, 0.33, 0.44],
          [0.43, 0.08, 0.42, 0.46],
          [0.5, 0.06, 0.52, 0.46],
          [0.56, 0.1, 0.56, 0.44],
        ].forEach(([a, b, d, e]) => {
          c.moveTo(X(a), Y(b));
          c.quadraticCurveTo(X((a + d) / 2 + 0.02), Y((b + e) / 2), X(d), Y(e));
        });
        c.stroke();
        c.strokeStyle = al(BRASS, 0.22);
        c.lineWidth = Math.max(1.2, H * 0.0025);
        c.beginPath();
        c.moveTo(X(0.3), Y(0.46));
        c.bezierCurveTo(X(0.33), Y(0.42), X(0.36), Y(0.5), X(0.39), Y(0.47));
        c.bezierCurveTo(X(0.42), Y(0.43), X(0.44), Y(0.5), X(0.47), Y(0.47));
        c.stroke();
        // pacha: kat ve manset
        c.strokeStyle = al(BONE, 0.2);
        c.beginPath();
        c.moveTo(X(0.445), Y(0.5));
        c.lineTo(X(0.43), Y(0.8));
        c.stroke();
        c.fillStyle = al('#000000', 0.5);
        c.fillRect(X(0.371), Y(0.8), 0.108 * ux, Y(0.03));
        c.strokeStyle = al(BONE, 0.3);
        c.beginPath();
        c.moveTo(X(0.373), Y(0.8));
        c.lineTo(X(0.478), Y(0.8));
        c.stroke();
        // ayakkabi: taban, topuk, burun parlakligi
        c.fillStyle = '#050403';
        c.fillRect(X(0.366), Y(0.925), 0.065 * ux, Y(0.02));
        c.strokeStyle = al(BONE, 0.5);
        c.lineWidth = Math.max(1.5, H * 0.003);
        c.beginPath();
        c.moveTo(X(0.52), Y(0.884));
        c.bezierCurveTo(X(0.56), Y(0.892), X(0.585), Y(0.905), X(0.592), Y(0.918));
        c.stroke();
      };
      c.save();
      c.globalAlpha = 0.22 * lA;
      c.translate(0, 2 * gy);
      c.scale(1, -1);
      c.translate(0, -lift);
      boss();
      c.restore();
      c.save();
      c.translate(0, -lift);
      boss();
      rimB();
      c.restore();
      // adim: halkalar ve damlalar
      const st = tt - 0.8;
      if (st > 0) {
        for (let r = 0; r < 3; r++) {
          const q = st - r * 0.14;
          if (q <= 0 || q > 1.1) continue;
          c.strokeStyle = al(BONE, 0.55 * (1 - q / 1.1));
          c.lineWidth = Math.max(1, H * 0.003);
          c.beginPath();
          c.ellipse(X(0.48), gy, (0.02 + q * 0.14) * ux, (0.004 + q * 0.026) * H, 0, 0, 7);
          c.stroke();
        }
        c.fillStyle = al(BONE, 0.55);
        for (let i = 0; i < 10; i++) {
          const a = hz(i, 1) * 3.1 + 0.02,
            v = 0.1 + hz(i, 2) * 0.2,
            q = st,
            x = X(0.48) + Math.cos(a) * (hz(i, 3) - 0.5) * 2 * v * q * ux,
            y = gy - Math.sin(a) * v * q * H * 1.4 + q * q * H * 0.8;
          if (q < 0.45 && y <= gy) {
            c.beginPath();
            c.arc(x, y, Math.max(1, H * 0.002), 0, 7);
            c.fill();
          }
        }
      }
      c.restore();
      rain(c, W, H, T, 110, 0.2);
    };
  // ---- duman: karenin ustunu kaplar, sonra karanlik gri olup cekilir
  let SL = null;
  const smokeFill = (c, W, H, a, k, T, mouth) => {
    if (a <= 0.003) return;
    const w = Math.ceil(W / 4),
      h = Math.ceil(H / 4);
    if (!SL || SL.w !== w || SL.h !== h) {
      const cv = CV(w, h);
      SL = { w, h, c: cv, g: cv.getContext('2d') };
    }
    const g = SL.g,
      e = ea(seg(T, 0, 1)),
      mx = Math.max(W, H);
    g.setTransform(0.25, 0, 0, 0.25, 0, 0);
    g.clearRect(0, 0, W, H);
    g.globalAlpha = 0.22 * (1 - k);
    g.fillStyle = '#5A4A34';
    g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.3 * k;
    g.fillStyle = INK;
    g.fillRect(0, 0, W, H);
    for (let i = 0; i < 12; i++) {
      const bx = W * hz(i, 1),
        by = H * (0.1 + 0.8 * hz(i, 2)),
        r = mx * (0.28 + 0.3 * hz(i, 3)) * (0.3 + 0.7 * e),
        x = lerp(mouth[0], bx, e) + Math.sin(T * 0.5 + i) * W * 0.03,
        y = lerp(mouth[1], by, e) - T * H * 0.01,
        q = 0.5 + 0.5 * hz(i, 4),
        dk = i % 2 ? 0.55 : 0;
      g.save();
      g.translate(x, y);
      g.rotate(i * 0.9 + T * 0.1 * (i % 2 ? 1 : -1));
      g.globalAlpha = q * (1 - Math.max(k, dk));
      g.drawImage(smM(), -r, -r, 2 * r, 2 * r);
      g.globalAlpha = q * Math.max(k, dk);
      g.drawImage(smD(), -r, -r, 2 * r, 2 * r);
      g.restore();
    }
    c.globalAlpha = a;
    c.drawImage(SL.c, 0, 0, W, H);
    c.globalAlpha = 1;
  };
  const WQ = {};
  let LY = null;
  const full = (c, W, H, t, T) => {
    const S = [
        [0, shotA],
        [1.65, shotB],
        [3.15, shotC],
        [4.3, shotD],
      ],
      FD = 0.32;
    let b = 0;
    S.forEach(([s], i) => {
      if (t >= s + FD) b = i;
    });
    // agir katmanlar ilk karelerde birer birer hazirlanir
    const kk = kz(W, H);
    WQ[kk] =
      WQ[kk] ||
      [
        () => [hW, hB, hO, smM, smD, grn].forEach(f => f()),
        () => carF(),
        () => plate('pb' + kk, W, H, g => pentBack(g, W, H)),
        () => plate('pl0' + kk, W, H, g => pentLit(g, W, H, 0)),
        () => plate('pl1' + kk, W, H, g => pentLit(g, W, H, 1)),
        () => plate('pl2' + kk, W, H, g => pentLit(g, W, H, 2)),
        () => plate('pf' + kk, W, H, g => pentFront(g, W, H)),
        () => faceS(),
        () => bossP(Math.round(pent(W, H).port ? (W / 2 - matchGeo(W, H).ex) * 7.9 * Q : H * 0.115 * 7.9 * Q)),
        () => ['pl0', 'pl1', 'pl2'].forEach((q, i) => splitBands(plate(q + kk, W, H, g => pentLit(g, W, H, i)), pent(W, H))),
        () => plate('b' + kk, W, H, g => bgB(g, W, H)),
        ...[0, 1, 2, 3, 4, 5].map(i => () => crewS(crewFin(aPlate(W, H)[0], W, H, i), i)),
      ];
    const wq = WQ[kk].shift();
    if (wq) wq();
    S[b][1](c, W, H, t, T);
    for (let i = b + 1; i < S.length; i++) {
      if (t < S[i][0]) continue;
      if (!LY || LY.w !== W * Q || LY.h !== H * Q) {
        const cv = CV(W * Q, H * Q);
        LY = { w: W * Q, h: H * Q, c: cv, g: cv.getContext('2d') };
      }
      LY.g.setTransform(Q, 0, 0, Q, 0, 0);
      LY.g.clearRect(0, 0, W, H);
      S[i][1](LY.g, W, H, t, T);
      c.globalAlpha = ea(seg(t, S[i][0], S[i][0] + FD));
      c.drawImage(LY.c, 0, 0, W, H);
      c.globalAlpha = 1;
    }
    // gecis parlamalari: farlardan kapiya, kibritin cakmasi
    const fb = (t0, w) => Math.max(0, 1 - Math.abs(t - t0) / w);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = al('#F3D9A0', 0.4 * fb(1.78, 0.2));
    c.fillRect(0, 0, W, H);
    c.restore();
    // duman
    const mouth = MOUTH || [W / 2, H * 0.5],
      sT = Math.max(0, t - 3.85);
    smokeFill(c, W, H, ea(seg(t, 3.85, 4.5)) * (1 - 0.8 * smo(seg(t, 4.5, 5.3))), smo(seg(t, 4.35, 5.0)), sT, mouth);
    finish(c, W, H, t, 0.9);
    c.fillStyle = al(DK, 1 - seg(t, 0, 0.5));
    if (t < 0.5) c.fillRect(0, 0, W, H);
  };
  return () => {
    let T = 1,
      mx = 0;
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      if (p.mode === 'full') full(c, W, H, p.t, T);
      else if (p.mode === 'hero') drawHero(c, W, H, T);
      else drawCard(c, W, H, T, mx);
    };
  };
})();
