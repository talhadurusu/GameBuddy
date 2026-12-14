// ==== CONTROL Resonant sahnesi: kendi uzerine katlanan sehir; dort duvari binalardan bir tunel, ucunda ters siyah piramit, havada asili insanlar, onde ozel silahiyla bir siluet. Sehir doner, piramit acilir, ekran kirmiziya keser. Birim: 600 yukseklik
const ctrlScene = (() => {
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
      a.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.closePath();
    };
  const beton = once(() =>
    pix(320, 200, (x, y) => {
      const n = NZ(x * 9, y * 9, 256, 6),
        m = NZ(x * 60, y * 3 + 9, 256, 3),
        v = 0.62 + (n - 0.5) * 0.5 + (m - 0.5) * 0.18;
      return [214 * v + 14, 20 * v + 4, 30 * v + 6];
    }),
  );
  // bina cepheleri: 6 cesit, 64x64 pencere dokusu
  const cephe = once(() =>
    [...Array(6)].map((_, i) => {
      const c = CV(96, 192),
        g = c.getContext('2d'),
        b = ['#5B5A5C', '#494A50', '#6A6462', '#3E4048', '#57514F', '#4A4340'][i];
      g.fillStyle = b;
      g.fillRect(0, 0, 96, 192);
      for (let q = 0; q < 900; q++) {
        g.fillStyle = hz(q, i) > 0.5 ? '#ffffff08' : '#00000012';
        g.fillRect(hz(q, i + 1) * 96, hz(q, i + 2) * 192, 2 + 6 * hz(q, 3), 2);
      }
      const cx = [6, 8, 5, 4, 7, 6][i],
        w = 96 / cx;
      for (let y = 0; y < 16; y++)
        for (let x = 0; x < cx; x++) {
          const on = hz(x + y * 9, i * 7 + 2) > 0.86;
          g.fillStyle = on ? '#FFC9B0' : '#15161A';
          if (i % 3 === 1) g.fillRect(x * w + 1, y * 12 + 3, w - 2, 6);
          else g.fillRect(x * w + w * 0.22, y * 12 + 2, w * 0.56, 8);
          if (!on) {
            g.fillStyle = '#ffffff10';
            g.fillRect(x * w + w * 0.22, y * 12 + 2, w * 0.56, 2);
          }
        }
      g.fillStyle = '#0004';
      for (let y = 0; y < 192; y += 48) g.fillRect(0, y, 96, 2);
      return c;
    }),
  );
  // asili insan 60x150
  const asili = mk(60, 150, SM ? 1 : 1.6, g => {
    g.fillStyle = '#0C0809';
    g.beginPath();
    g.ellipse(30, 16, 8, 10, 0.2, 0, 7);
    g.fill();
    P(g, [
      [22, 27],
      [38, 27],
      [42, 40],
      [37, 78],
      [24, 78],
      [18, 40],
    ]);
    g.fill();
    g.lineCap = 'round';
    g.strokeStyle = '#0C0809';
    const L = (w, a) => {
      g.lineWidth = w;
      g.beginPath();
      a.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p)));
      g.stroke();
    };
    L(7, [
      [20, 34],
      [12, 58],
      [9, 82],
    ]);
    L(7, [
      [40, 34],
      [49, 56],
      [52, 79],
    ]);
    L(9, [
      [26, 76],
      [24, 106],
      [21, 134],
    ]);
    L(9, [
      [35, 76],
      [37, 106],
      [35, 138],
    ]);
    L(5, [
      [21, 134],
      [18, 146],
    ]);
    L(5, [
      [35, 138],
      [34, 149],
    ]);
    g.strokeStyle = '#FF2A3480';
    L(1.4, [
      [38, 27],
      [42, 40],
      [49, 56],
      [52, 79],
    ]);
    L(1.2, [
      [37, 78],
      [41, 106],
      [39, 138],
    ]);
  });
  // silah tasiyan siluet, arkadan 240x300; ayak (110,292)
  const kisi = mk(260, 300, SM ? 1.3 : 2.2, g => {
    const K = LG(g, 60, 0, 170, 0, [0, '#08080A'], [0.65, '#1B1A1E'], [0.92, '#5C1A20'], [1, '#FF3B45']);
    g.fillStyle = '#0B0B0D';
    P(g, [
      [88, 176],
      [110, 182],
      [104, 236],
      [98, 290],
      [72, 290],
      [82, 236],
    ]);
    g.fill();
    g.fillStyle = LG(g, 108, 0, 146, 0, [0, '#0B0B0D'], [0.8, '#1A1719'], [1, '#8C1F28']);
    P(g, [
      [110, 182],
      [136, 176],
      [140, 236],
      [148, 290],
      [122, 290],
      [116, 238],
    ]);
    g.fill();
    g.fillStyle = '#050506';
    g.fillRect(66, 282, 33, 11);
    g.fillRect(121, 282, 33, 11);
    g.fillStyle = K;
    g.beginPath();
    g.moveTo(94, 66);
    g.quadraticCurveTo(70, 70, 62, 94);
    g.lineTo(48, 150);
    g.lineTo(60, 156);
    g.lineTo(80, 112);
    g.lineTo(80, 196);
    g.lineTo(144, 196);
    g.lineTo(144, 112);
    g.lineTo(166, 146);
    g.lineTo(178, 138);
    g.lineTo(160, 92);
    g.quadraticCurveTo(152, 70, 130, 66);
    g.closePath();
    g.fill();
    P(g, [
      [80, 186],
      [144, 186],
      [154, 232],
      [132, 226],
      [112, 236],
      [90, 226],
      [70, 232],
    ]);
    g.fill();
    g.strokeStyle = '#0007';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(112, 72);
    g.lineTo(112, 226);
    g.stroke();
    g.fillStyle = '#141216';
    P(g, [
      [94, 66],
      [112, 78],
      [130, 66],
      [126, 56],
      [98, 56],
    ]);
    g.fill();
    g.fillStyle = '#6E4A40';
    g.fillRect(104, 48, 17, 12);
    g.fillStyle = LG(g, 94, 0, 132, 0, [0, '#0A090B'], [0.7, '#231A1B'], [1, '#FF4650']);
    g.beginPath();
    g.ellipse(112, 34, 17, 21, 0, 0, 7);
    g.fill();
    g.fillStyle = '#6E4A40';
    g.beginPath();
    g.arc(173, 144, 7, 0, 7);
    g.arc(53, 156, 7, 0, 7);
    g.fill();
  });
  prep(beton, cephe, asili, kisi);
  const G = 3.3,
    B = 3.9;
  return () => {
    let T = 2,
      mx = 0;
    const kutu = [];
    for (let z = 0; z < 11; z++)
      for (let w = 0; w < 4; w++)
        for (let i = 0; i < 4; i++)
          kutu.push([
            z,
            w,
            i,
            0.12 + 0.36 * hz(z * 7 + w, i + 3) * (w === 0 ? 0.0 : 1),
            Math.floor(hz(z + w * 3, i + 9) * 6),
            hz(z * 3 + i, w + 5),
          ]);
    // tunel: duvar 0 sokak, 1 sag, 2 tavan, 3 sol; u yatay -1..1, d duvardan iceri
    const view = (c, W, H, p, t) => {
      const card = p.mode === 'card',
        full = p.mode === 'full',
        hero = p.mode === 'hero',
        k = H / 600,
        cx = W * (hero ? 0.72 : card ? 0.56 : 0.5) - mx * 10 * k,
        cy = H * (card ? 0.44 : hero ? 0.5 : 0.45),
        R = Math.max(H * 0.78, full || card ? W * 0.46 : H * 0.95),
        hiz = full ? t * 0.5 + 1.6 * Math.pow(smo(t / 3.3), 2) : T * 0.06,
        rot = full ? 1.5708 * smo((t - 1.1) / 1.5) + 0.06 * Math.sin(t) : 0.05 * Math.sin(T * 0.25) + (card ? 0.0 : 0);
      c.fillStyle = '#16080A';
      c.fillRect(0, 0, W, H);
      c.save();
      c.translate(cx, cy);
      c.rotate(rot);
      const A = LG(c, 0, -R, 0, R, [0, '#1B0C0E'], [0.5, '#A01A22'], [1, '#1B0C0E']);
      c.fillStyle = A;
      c.fillRect(-R * 2, -R * 2, R * 4, R * 4);
      glow(c, 0, 0, R * 0.85, '#FF3A40', 1);
      glow(c, 0, 0, R * 0.32, '#FFD9C8', 0.7);
      const f = hiz % 1,
        F = 0.62,
        pr = (w, u, d, z) => {
          const s = F / z,
            a = u * s * R * 1.42,
            b = (1 - d) * s * R * 1.42;
          return w === 0 ? [a, b] : w === 1 ? [b, -a] : w === 2 ? [-a, -b] : [-b, a];
        },
        N = 11;
      for (let q = N - 1; q >= 0; q--) {
        const id = (((q + Math.floor(hiz)) % N) + N) % N,
          z0 = 0.42 + (q - f) * 0.5,
          z1 = z0 + 0.43;
        if (z1 < 0.3) continue;
        const fo = cl1((z0 - 0.4) / 4.6),
          Z = Math.max(0.24, z0);
        // sokak
        {
          const a = pr(0, -1, 0, Z),
            b = pr(0, 1, 0, Z),
            e = pr(0, 1, 0, z0 + 0.5),
            g = pr(0, -1, 0, z0 + 0.5);
          c.fillStyle = '#1A1517';
          P(c, [a, b, e, g]);
          c.fill();
          const m = pr(0, -0.015, 0, Z),
            n = pr(0, 0.015, 0, Z),
            o = pr(0, 0.015, 0, z0 + 0.22),
            r = pr(0, -0.015, 0, z0 + 0.22);
          c.fillStyle = '#D8C8C0';
          P(c, [m, n, o, r]);
          c.fill();
        }
        for (const K of kutu) {
          if (K[0] !== id || K[1] === 0) continue;
          const w = K[1],
            u0 = -1 + K[2] * 0.5 + 0.03,
            u1 = u0 + 0.44,
            d = K[3],
            T0 = pr(w, u0, d, Z),
            T1 = pr(w, u1, d, Z),
            Q0 = pr(w, u0, 0, Z),
            Q1 = pr(w, u1, 0, Z),
            U0 = pr(w, u0, d, z1),
            U1 = pr(w, u1, d, z1),
            V0 = pr(w, u0, 0, z1),
            V1 = pr(w, u1, 0, z1),
            sh = (x, y) =>
              `rgb(${[x[0] * (1 - fo) + 150 * fo, x[1] * (1 - fo) + 26 * fo, x[2] * (1 - fo) + 34 * fo].map(v => (v * y) | 0)})`;
          c.fillStyle = sh([40, 36, 38], 1);
          P(c, [T0, T1, U1, U0]);
          c.fill();
          const mid = (u0 + u1) / 2;
          c.fillStyle = sh([26, 23, 25], 1);
          if (mid > 0) {
            P(c, [T0, Q0, V0, U0]);
            c.fill();
          } else {
            P(c, [T1, Q1, V1, U1]);
            c.fill();
          }
          // on yuz dokusu (dik dortgen)
          if (z0 > 0.3) {
            const im = cephe()[K[4]],
              sx = Math.hypot(T1[0] - T0[0], T1[1] - T0[1]),
              sy = Math.hypot(Q0[0] - T0[0], Q0[1] - T0[1]),
              an = Math.atan2(T1[1] - T0[1], T1[0] - T0[0]);
            c.save();
            c.translate(T0[0], T0[1]);
            c.rotate(an);
            const ter = w === 2 ? 1 : 1;
            c.scale(1, ter);
            c.drawImage(im, 0, 0, 96, 192 * Math.min(1, d / 0.46), 0, 0, sx + 0.6, sy + 0.6);
            c.fillStyle = `rgba(${(170 * fo + 10) | 0},${(24 * fo) | 0},${(32 * fo) | 0},${0.2 + 0.74 * fo})`;
            c.fillRect(0, 0, sx + 0.6, sy + 0.6);
            c.fillStyle = '#FF6A6A30';
            c.fillRect(0, 0, sx, 1.4 * k);
            c.restore();
          }
        }
      }
      // ters piramit
      {
        const s = R * (full ? 0.2 + 0.5 * Math.pow(smo((t - 1.4) / 1.9), 3) : 0.2),
          r2 = -rot;
        c.save();
        c.rotate(r2 * (full ? 1 : 1));
        c.translate(0, -s * 0.14 + 4 * k * Math.sin(T * 0.8));
        glow(c, 0, 0, s * 1.5, '#FF2A34', 0.8);
        c.fillStyle = '#050406';
        P(c, [
          [-s * 0.74, -s * 0.5],
          [s * 0.74, -s * 0.5],
          [0, s * 0.72],
        ]);
        c.fill();
        c.fillStyle = '#1B0D10';
        P(c, [
          [-s * 0.74, -s * 0.5],
          [s * 0.1, -s * 0.5],
          [0, s * 0.72],
        ]);
        c.fill();
        c.strokeStyle = '#FF4A52';
        c.lineWidth = 1.6 * k;
        P(c, [
          [-s * 0.74, -s * 0.5],
          [s * 0.74, -s * 0.5],
          [0, s * 0.72],
        ]);
        c.stroke();
        c.strokeStyle = '#FF4A5255';
        for (let i = 1; i < 5; i++) {
          const e = i / 5;
          c.beginPath();
          c.moveTo(-s * 0.74 * (1 - e), -s * 0.5 + s * 1.22 * e);
          c.lineTo(s * 0.74 * (1 - e), -s * 0.5 + s * 1.22 * e);
          c.stroke();
        }
        c.restore();
      }
      c.restore();
      // asili insanlar
      for (let i = 0; i < (SM ? 6 : 9); i++) {
        const z = 0.35 + 0.65 * hz(i, 21),
          x = (((hz(i, 22) * 1.2 + (full ? t * 0.02 * z : 0)) % 1.2) - 0.1) * W,
          y = H * (0.08 + 0.42 * hz(i, 23)) + 5 * k * Math.sin(T * 0.9 + i * 2),
          s = k * (0.32 + 0.55 * z) * (full ? 1 + 0.35 * smo(t / 3.3) * z : 1);
        if (Math.abs(x - cx) < H * 0.17) continue;
        c.save();
        c.translate(x, y);
        c.rotate(0.1 * Math.sin(T * 0.5 + i));
        c.globalAlpha = 0.55 + 0.45 * z;
        c.drawImage(asili(), -30 * s, 0, 60 * s, 150 * s);
        c.restore();
      }
      c.globalAlpha = 1;
      // enkaz
      for (let i = 0; i < (SM ? 16 : 34); i++) {
        const a = hz(i, 31) * 6.283,
          q = (hz(i, 32) + T * 0.035 * (full ? 1 + 4 * smo(t / 3) : 1)) % 1,
          r = R * (0.16 + 1.1 * q),
          x = cx + Math.cos(a + rot * 0.4) * r,
          y = cy + Math.sin(a + rot * 0.4) * r * 0.8,
          s = (2 + 15 * q * hz(i, 33)) * k;
        c.save();
        c.translate(x, y);
        c.rotate(T * (hz(i, 34) - 0.5) * 2 + i);
        c.globalAlpha = cl1(q * 5) * 0.95;
        c.fillStyle = '#100B0D';
        P(c, [
          [-s, -s * 0.5],
          [s * 0.6, -s * 0.7],
          [s, s * 0.4],
          [-s * 0.3, s * 0.7],
        ]);
        c.fill();
        c.fillStyle = '#C2303A';
        P(c, [
          [s * 0.6, -s * 0.7],
          [s, s * 0.4],
          [s * 0.7, s * 0.3],
        ]);
        c.fill();
        c.restore();
      }
      c.globalAlpha = 1;
      if (hero && W < 500) return;
      // siluet ve bicim degistiren silah
      {
        const x = hero ? cx - W * 0.0 : W * (card ? 0.45 : 0.44),
          y = H * (card ? 1.04 : hero ? 1.05 : 1.02),
          s = k * (card ? 1.16 : hero ? 1.02 : 1.42);
        c.fillStyle = '#0008';
        c.beginPath();
        c.ellipse(x, H * 0.985, 90 * s, 10 * s, 0, 0, 7);
        c.fill();
        const hx = x + (173 - 110) * s,
          hy = y + (144 - 292) * s,
          m = full ? smo((t - 1.7) / 0.7) : 0.5 + 0.5 * Math.sin(T * 0.5),
          an = -0.52 - (full ? 0.75 * smo((t - 2.2) / 0.6) : 0.06 * Math.sin(T));
        c.save();
        c.translate(hx, hy);
        c.rotate(an + 1.5708);
        c.scale(s, s);
        glow(c, 0, -88, 70, '#FF2A34', 0.75);
        c.strokeStyle = '#1C191D';
        c.lineWidth = 7;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(0, 26);
        c.lineTo(0, -70);
        c.stroke();
        c.strokeStyle = '#FF4650';
        c.lineWidth = 1.4;
        c.beginPath();
        c.moveTo(3, 22);
        c.lineTo(3, -66);
        c.stroke();
        for (let i = 0; i < 13; i++) {
          const r = hz(i, 41),
            px = (-30 + 60 * hz(i, 42)) * (0.55 + 0.6 * m) + Math.sin(T * 3 + i) * 1.6,
            py = -62 - 58 * hz(i, 43) * (0.6 + 0.6 * m) + Math.cos(T * 2.6 + i) * 1.6,
            z = 9 + 13 * r;
          c.save();
          c.translate(px, py);
          c.rotate(r * 1.2 * m);
          c.fillStyle = '#0D0C0F';
          c.fillRect(-z / 2, -z / 2, z, z * 1.3);
          c.fillStyle = '#37262A';
          c.fillRect(-z / 2, -z / 2, z, z * 0.28);
          c.fillStyle = '#FF4650';
          c.fillRect(z / 2 - 1.5, -z / 2, 1.5, z * 1.3);
          c.restore();
        }
        c.restore();
        c.drawImage(kisi(), x - 110 * s, y - 292 * s, 260 * s, 300 * s);
      }
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      const k = H / 600;
      if (p.mode !== 'full') {
        view(c, W, H, p, 0);
        film(c, W, H, 0.5);
        if (p.mode === 'hero') {
          c.fillStyle = LG(c, 0, 0, W * 0.66, 0, [0, '#100E10F4'], [0.45, '#100E10BC'], [1, '#100E1000']);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t;
      if (t < B) {
        c.save();
        if (t > 2.2) {
          const a = smo((t - 2.2) / 1.2) * 7 * k;
          c.translate((hz(t * 70) - 0.5) * a, (hz(t * 61, 2) - 0.5) * a);
        }
        view(c, W, H, p, t);
        c.restore();
        film(c, W, H, 0.8);
        veil(c, W, H, 1 - t / 0.5, '#0A0506');
        if (t > G) {
          const u = (t - G) / (B - G);
          for (let i = 0; i < 9; i++) {
            const a = smo((u - 0.07 * hz(i, 3) * 4) / 0.5),
              h = H / 9;
            c.fillStyle = '#D3141E';
            c.fillRect(i % 2 ? W * (1 - a) : 0, i * h - 1, W * a, h + 2);
          }
        }
      } else {
        const u = t - B;
        c.drawImage(beton(), 0, 0, W, H);
        c.fillStyle = '#D3141ECC';
        c.fillRect(0, 0, W, H);
        c.globalAlpha = 0.35;
        c.drawImage(beton(), -W * 0.1 - u * 10 * k, -H * 0.1, W * 1.3, H * 1.3);
        c.globalAlpha = 1;
        // siyah ters piramit ve beyaz cizgiler
        const s = Math.max(H * 0.62, W * 0.36) * (1 + 0.03 * u),
          e = smo(u / 0.5),
          x = W / 2,
          y = H * 0.4 - (1 - e) * H * 0.5;
        c.fillStyle = '#0A0607';
        P(c, [
          [x - s * 1.02, y - s * 0.78],
          [x + s * 1.02, y - s * 0.78],
          [x, y + s * 0.86],
        ]);
        c.fill();
        c.fillStyle = '#180B0D';
        P(c, [
          [x - s * 1.02, y - s * 0.78],
          [x - s * 0.1, y - s * 0.78],
          [x, y + s * 0.86],
        ]);
        c.fill();
        c.fillStyle = '#FFFFFF';
        const b = smo((u - 0.15) / 0.4);
        c.fillRect(W * 0.06, H * 0.025, W * 0.88 * b, 3 * k);
        c.fillRect(W * 0.94 - W * 0.88 * b, H * 0.975 - 3 * k, W * 0.88 * b, 3 * k);
        c.fillStyle = '#0A0607';
        for (let i = 0; i < 5; i++) {
          const a = smo((u - 0.1 - 0.06 * i) / 0.3);
          c.fillRect(0, H * (0.12 + 0.17 * i), W * 0.04 * a, H * 0.1);
          c.fillRect(W - W * 0.04 * a, H * (0.12 + 0.17 * i), W * 0.04 * a, H * 0.1);
        }
        veil(c, W, H, (1 - u / 0.14) * 0.85, '#FFFFFF');
        film(c, W, H, 0.35);
      }
    };
  };
})();
