// ==== Sin Spire sahnesi: firtinali gecede kan ayina uzanan gotik kule; kamera cepheyi tirmanir, simsek caker, gul pencerenin icinden gecer, vitray doner. Birim: 600 yukseklik
const sinScene = (() => {
  const SM = innerWidth < 700,
    LG = (g, a, b, c, d, ...s) => {
      const q = g.createLinearGradient(a, b, c, d);
      s.forEach(([o, x]) => q.addColorStop(o, x));
      return q;
    },
    P = (g, a) => {
      g.beginPath();
      a.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
      g.closePath();
    };
  // bulutlar (yatayda doner)
  const bulut = once(() => {
    const c = pix(512, 256, (x, y) => {
      const q = smo((x - 0.75) / 0.25),
        N = X => NZ(X * 6 + 20, y * 11, 256, 6),
        M = X => NZ(X * 14 + 60, y * 20, 256, 4),
        n = N(x) * (1 - q) + (q ? N(x - 1) * q : 0),
        m = M(x) * (1 - q) + (q ? M(x - 1) * q : 0),
        v = Math.max(0, (n - 0.42) * 2.6 + (m - 0.5) * 0.5) * Math.pow(Math.sin(Math.PI * y), 0.7);
      return [165 * v, 42 * v, 84 * v];
    });
    return c;
  });
  // gul pencere 400x400
  const gul = once(() => {
    const R = 400,
      k = SM ? 1 : 1.6,
      c = CV(R * k, R * k),
      g = c.getContext('2d');
    g.scale(k, k);
    g.translate(200, 200);
    g.fillStyle = '#0B060B';
    g.beginPath();
    g.arc(0, 0, 198, 0, 7);
    g.fill();
    const C = ['#D8264F', '#F0A63A', '#6E2BC4', '#B3154A', '#3A5FD0', '#E7622C'],
      cam = (f, col) => {
        g.save();
        g.beginPath();
        f();
        g.clip();
        g.fillStyle = col;
        g.fillRect(-200, -200, 400, 400);
        const q = g.createRadialGradient(0, 0, 10, 0, 0, 200);
        q.addColorStop(0, '#FFF4D8B0');
        q.addColorStop(0.45, '#FFE0B030');
        q.addColorStop(1, '#14040C90');
        g.fillStyle = q;
        g.fillRect(-200, -200, 400, 400);
        for (let i = 0; i < 26; i++) {
          g.strokeStyle = '#1A0A1266';
          g.lineWidth = 0.8;
          g.beginPath();
          const a = hz(i, 3) * 6.3,
            r = hz(i, 4) * 190;
          g.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          g.lineTo(Math.cos(a + 0.3) * (r + 30), Math.sin(a + 0.3) * (r + 30));
          g.stroke();
        }
        g.restore();
      };
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        x = Math.cos(a) * 160,
        y = Math.sin(a) * 160;
      cam(() => g.arc(x, y, 31, 0, 7), C[i % 6]);
      const b = a + Math.PI / 12;
      cam(() => g.arc(Math.cos(b) * 182, Math.sin(b) * 182, 9, 0, 7), C[(i + 3) % 6]);
      cam(
        () => {
          g.moveTo(Math.cos(a - 0.2) * 58, Math.sin(a - 0.2) * 58);
          g.quadraticCurveTo(Math.cos(a - 0.28) * 100, Math.sin(a - 0.28) * 100, Math.cos(a) * 126, Math.sin(a) * 126);
          g.quadraticCurveTo(
            Math.cos(a + 0.28) * 100,
            Math.sin(a + 0.28) * 100,
            Math.cos(a + 0.2) * 58,
            Math.sin(a + 0.2) * 58,
          );
          g.closePath();
        },
        C[(i + 1) % 6],
      );
    }
    cam(() => g.arc(0, 0, 48, 0, 7), '#E8B24A');
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      cam(() => g.arc(Math.cos(a) * 26, Math.sin(a) * 26, 14, 0, 7), C[i % 2 ? 0 : 2]);
    }
    cam(() => g.arc(0, 0, 10, 0, 7), '#FFE9B0');
    g.strokeStyle = '#1B1016';
    g.lineWidth = 7;
    [52, 128, 194].forEach(r => {
      g.beginPath();
      g.arc(0, 0, r, 0, 7);
      g.stroke();
    });
    g.strokeStyle = '#4A3340';
    g.lineWidth = 1.5;
    [49, 55, 125, 131, 191, 197].forEach(r => {
      g.beginPath();
      g.arc(0, 0, r, 0, 7);
      g.stroke();
    });
    return c;
  });
  // kule 520x1500: ust ucu (260,10), gul pencere merkezi (260,760)
  const kule = once(() => {
    const k = SM ? 0.8 : 1.35,
      c = CV(520 * k, 1500 * k),
      g = c.getContext('2d');
    g.scale(k, k);
    const tas = LG(
        g,
        60,
        0,
        460,
        0,
        [0, '#0A0710'],
        [0.3, '#1A1220'],
        [0.55, '#2C1E30'],
        [0.8, '#50304A'],
        [1, '#7C3A55'],
      ),
      kol = (x, w, y, h) => {
        g.fillStyle = tas;
        g.fillRect(x, y, w, h);
        g.fillStyle = '#0005';
        g.fillRect(x, y, w * 0.35, h);
        g.fillStyle = '#FF8FA022';
        g.fillRect(x + w - 2, y, 2, h);
      },
      sivri = (x, y, w, h) => {
        g.fillStyle = LG(g, x - w, 0, x + w, 0, [0, '#0B0811'], [0.6, '#291B2C'], [1, '#8A3D58']);
        P(g, [
          [x - w, y],
          [x, y - h],
          [x + w, y],
        ]);
        g.fill();
        g.fillStyle = '#1A101C';
        for (let i = 1; i < 8; i++) {
          const e = i / 8,
            q = w * (1 - e);
          g.beginPath();
          g.arc(x - q, y - h * e, 2.6 + 2 * (1 - e), 0, 7);
          g.arc(x + q, y - h * e, 2.6 + 2 * (1 - e), 0, 7);
          g.fill();
        }
        g.strokeStyle = '#2A1A2A';
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(x, y - h);
        g.lineTo(x, y - h - 18);
        g.moveTo(x - 6, y - h - 11);
        g.lineTo(x + 6, y - h - 11);
        g.stroke();
      },
      kemer = (x, y, w, h, f) => {
        g.beginPath();
        g.moveTo(x - w, y);
        g.lineTo(x - w, y - h * 0.55);
        g.quadraticCurveTo(x - w, y - h * 0.86, x, y - h);
        g.quadraticCurveTo(x + w, y - h * 0.86, x + w, y - h * 0.55);
        g.lineTo(x + w, y);
        g.closePath();
        g.fillStyle = f;
        g.fill();
      },
      isik = (x, y, w, h) => {
        kemer(x, y, w + 3, h + 5, '#08050A');
        kemer(x, y, w, h, LG(g, 0, y - h, 0, y, [0, '#FF9A5A'], [0.5, '#D92B4E'], [1, '#4A0E28']));
        g.fillStyle = '#12080E';
        g.fillRect(x - 1.2, y - h, 2.4, h);
        for (let i = 1; i < 5; i++) g.fillRect(x - w, y - h * 0.17 * i, w * 2, 1.6);
      };
    // arka ince kuleler
    [
      [96, 820, 34],
      [424, 820, 34],
      [60, 1020, 30],
      [460, 1020, 30],
    ].forEach(([x, y, w]) => {
      kol(x - w, w * 2, y, 1500 - y);
      sivri(x, y, w + 4, 200);
      for (let j = 0; j < 5; j++) isik(x, y + 90 + j * 120, 9, 56);
    });
    // orta govde katlar halinde
    [
      [150, 220, 620, 880],
      [172, 176, 430, 200],
      [196, 128, 300, 140],
    ].forEach(([x, w, y, h]) => kol(x, w, y, h));
    sivri(260, 304, 64, 290);
    sivri(176, 436, 15, 110);
    sivri(344, 436, 15, 110);
    sivri(152, 628, 17, 130);
    sivri(368, 628, 17, 130);
    sivri(206, 304, 9, 76);
    sivri(314, 304, 9, 76);
    for (let x = 212; x < 320; x += 32) isik(x, 418, 10, 90);
    for (let x = 196; x < 340; x += 32) isik(x, 596, 10, 118);
    g.fillStyle = '#0A060B';
    g.beginPath();
    g.arc(260, 760, 92, 0, 7);
    g.fill();
    g.drawImage(gul(), 260 - 86, 760 - 86, 172, 172);
    for (let x = 180; x < 350; x += 40) isik(x, 1010, 13, 116);
    kol(110, 300, 1060, 440);
    for (let x = 140; x < 400; x += 40) isik(x, 1230, 13, 130);
    kemer(260, 1500, 54, 190, '#050306');
    // silmeler, tas dokusu
    g.fillStyle = '#000';
    [300, 430, 620, 876, 1060, 1258].forEach((y, i) => {
      const w = [72, 94, 118, 118, 158, 158][i];
      g.fillStyle = '#0B0710';
      g.fillRect(260 - w, y, w * 2, 7);
      g.fillStyle = '#8A4560';
      g.fillRect(260 - w * 0.1, y, w * 1.1, 1.6);
    });
    g.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 2600; i++) {
      g.fillStyle = hz(i, 7) > 0.5 ? '#ffffff07' : '#0000001c';
      g.fillRect(hz(i, 1) * 520, hz(i, 2) * 1500, 4 + 9 * hz(i, 3), 3 + 3 * hz(i, 4));
    }
    return c;
  });
  const sehir = once(() => {
    const c = CV(1600 * (SM ? 0.7 : 1), 300 * (SM ? 0.7 : 1)),
      g = c.getContext('2d');
    if (SM) g.scale(0.7, 0.7);
    for (let l = 0; l < 2; l++)
      for (let i = 0; i < 46; i++) {
        const x = i * 36 + 20 * hz(i, l),
          w = 18 + 26 * hz(i, l + 2),
          h = (l ? 70 : 110) + 110 * hz(i, l + 4),
          y = 300 - h;
        g.fillStyle = l ? '#0A060C' : '#24101F';
        g.fillRect(x, y, w, h);
        P(g, [
          [x - 3, y],
          [x + w / 2, y - 26 - 50 * hz(i, l + 6)],
          [x + w + 3, y],
        ]);
        g.fill();
        if (l)
          for (let j = 0; j < 4; j++)
            if (hz(i * 5 + j, 9) > 0.55) {
              g.fillStyle = '#E0622E';
              g.fillRect(x + w * 0.3, y + 10 + j * 18, 3, 7);
            }
      }
    return c;
  });
  const kul = (c, H, x, y, z) => {
    const a = Math.max(0, -y / z),
      b = Math.min(1500, (H - y) / z),
      K = kule(),
      q = K.width / 520;
    if (b > a) c.drawImage(K, 0, a * q, 520 * q, (b - a) * q, x, y + a * z, 520 * z, (b - a) * z);
  };
  prep(bulut, gul, kule, sehir);
  const G = 3.6,
    B = 4.1;
  return () => {
    let T = 2,
      mx = 0;
    const yar = [...Array(SM ? 10 : 20)].map((_, i) => [hz(i, 51), hz(i, 52), 0.5 + hz(i, 53)]);
    const simsek = (c, x, y, h, s, k) => {
      c.strokeStyle = '#FFE3EC';
      c.lineJoin = 'round';
      const L = (x, y, h, w, s) => {
        c.lineWidth = w * k;
        c.beginPath();
        c.moveTo(x, y);
        let X = x;
        for (let i = 1; i <= 9; i++) {
          X += (hz(s, i) - 0.5) * 46 * k;
          c.lineTo(X, y + (h * i) / 9);
          if (w > 1.4 && hz(s, i + 20) > 0.7) c._b = [X, y + (h * i) / 9];
        }
        c.stroke();
      };
      glow(c, x, y + h * 0.5, h * 0.5, '#FF5C8A', 0.5);
      L(x, y, h, 2.6, s);
      L(x + 30 * k, y + h * 0.3, h * 0.45, 1.1, s + 3);
    };
    const view = (c, W, H, p, t) => {
      const card = p.mode === 'card',
        full = p.mode === 'full',
        hero = p.mode === 'hero',
        k = H / 600,
        cx = W * (hero ? 0.74 : 0.5) - mx * 12 * k,
        u = full ? smo(t / 3.2) : 0,
        z = k * (full ? 0.62 + 0.55 * u + 3.2 * Math.pow(smo((t - 2.6) / 1.5), 3) : card ? 0.5 : hero ? 0.62 : 0.6),
        fy = full ? 330 + 430 * u : card ? 470 : hero ? 470 : 430,
        Y = y => H * (card ? 0.5 : 0.48) + (y - fy) * z,
        ca = full ? [0.95, 1.1, 2.1, 2.25] : [],
        f = full
          ? Math.max(...ca.map(a => (t > a ? Math.exp(-(t - a) * 7) : 0)))
          : Math.max(0, Math.sin(T * 0.7) * Math.sin(T * 2.3) - 0.86) * 4;
      c.fillStyle = LG(c, 0, 0, 0, H, [0, '#12071A'], [0.55, '#3C0F2C'], [1, '#7E1F38']);
      c.fillRect(0, 0, W, H);
      // ay
      {
        const x = cx + (full ? 150 - 60 * u : card ? 70 : 130) * k,
          y = H * (card ? 0.3 : 0.28) + (full ? H * 0.22 * u : 0),
          r = (card ? 118 : 128) * k;
        glow(c, x, y, r * 2.5, '#FF3B5C', 0.6);
        c.fillStyle = LG(c, x - r, y - r, x + r, y + r, [0, '#FFC9A0'], [0.5, '#F0604C'], [1, '#A31D3A']);
        c.beginPath();
        c.arc(x, y, r, 0, 7);
        c.fill();
        c.save();
        c.clip();
        c.globalAlpha = 0.22;
        for (let i = 0; i < 9; i++) {
          c.fillStyle = '#7A1030';
          c.beginPath();
          c.arc(x + (hz(i, 61) - 0.5) * r * 1.7, y + (hz(i, 62) - 0.5) * r * 1.7, r * (0.08 + 0.2 * hz(i, 63)), 0, 7);
          c.fill();
        }
        c.restore();
      }
      // bulut iki katman
      for (let l = 0; l < 2; l++) {
        const w = Math.max(W * 1.3, H * 1.9),
          x = -((T * (6 + 9 * l) * k + l * 300 + mx * 8) % w);
        c.globalAlpha = 0.42 + 0.18 * l;
        c.globalCompositeOperation = 'screen';
        for (let i = 0; i < 3; i++)
          if (x + i * w < W && x + i * w + w > 0)
            c.drawImage(bulut(), x + i * w, H * (l ? 0.2 : -0.12) + (full ? H * 0.1 * u : 0), w + 1, H * 0.75);
        c.globalCompositeOperation = 'source-over';
      }
      c.globalAlpha = 1;
      if (f > 0.02) {
        c.fillStyle = `rgba(255,190,214,${Math.min(0.5, f * 0.42)})`;
        c.fillRect(0, 0, W, H);
        if (f > 0.25)
          simsek(c, cx - W * 0.23, -10, H * 0.62, full ? ca.findIndex(a => t - a < 0.3) + 2 : Math.floor(T), k);
      }
      // sehir
      {
        const s = z * 1.05,
          y = Y(full ? 1260 : 1010);
        c.drawImage(sehir(), cx - 900 * s, y - 300 * s, 1600 * s, 300 * s);
        c.fillStyle = '#0A060C';
        c.fillRect(0, y - 1, W, H);
      }
      // yarasalar
      c.fillStyle = '#08040A';
      yar.forEach(([a, b, s], i) => {
        const q = T * (0.25 + 0.2 * s) + i * 1.3,
          x = cx + Math.cos(q) * (90 + 190 * a) * k * (full ? 1 + 0.5 * u : 1),
          y = H * (0.16 + 0.5 * b) + Math.sin(q * 1.7) * 24 * k,
          w = (5 + 6 * s) * k,
          fl = Math.sin(T * 13 + i) * 0.7;
        if (Math.sin(q) < 0 && Math.abs(x - cx) < 70 * z) return;
        c.beginPath();
        c.moveTo(x, y);
        c.quadraticCurveTo(x - w * 0.6, y - w * (0.5 + fl * 0.6), x - w * 1.5, y - w * fl * 0.6);
        c.quadraticCurveTo(x - w * 0.7, y + w * 0.1, x, y + w * 0.35);
        c.quadraticCurveTo(x + w * 0.7, y + w * 0.1, x + w * 1.5, y - w * fl * 0.6);
        c.quadraticCurveTo(x + w * 0.6, y - w * (0.5 + fl * 0.6), x, y);
        c.fill();
      });
      kul(c, H, cx - 260 * z, Y(0), z);
      {
        const nb = 0.65 + 0.2 * Math.sin(T * 1.4);
        glow(c, cx, Y(760), 130 * z, '#FF5A6A', nb);
        glow(c, cx, Y(540), 90 * z, '#FF7A48', 0.35);
        if (full && t > 2.4) {
          const a = T * 0.15;
          c.save();
          c.translate(cx, Y(760));
          c.rotate(a * smo((t - 2.4) / 1));
          c.drawImage(gul(), -86 * z, -86 * z, 172 * z, 172 * z);
          c.restore();
        }
      }
      if (f > 0.05) {
        c.globalCompositeOperation = 'screen';
        c.globalAlpha = Math.min(0.35, f * 0.3);
        kul(c, H, cx - 260 * z, Y(0), z);
        c.globalAlpha = 1;
        c.globalCompositeOperation = 'source-over';
      }
      // sis ve yagmur
      for (let i = 0; i < 4; i++)
        glow(
          c,
          W * ((hz(i, 71) + T * 0.012 * (i % 2 ? 1 : -1) + 2) % 1.2),
          H * (0.9 + 0.08 * hz(i, 72)),
          H * 0.36,
          '#A03050',
          0.3,
        );
      c.strokeStyle = '#FFC9D830';
      c.lineWidth = k;
      c.beginPath();
      for (let i = 0; i < (SM ? 50 : 110); i++) {
        const s = 0.6 + hz(i, 81),
          x = (((hz(i, 82) * 1.2 - T * 0.09 * s + 9) % 1.2) - 0.1) * W,
          y = (((hz(i, 83) + T * 1.25 * s) % 1.1) - 0.05) * H;
        c.moveTo(x, y);
        c.lineTo(x - 5 * k * s, y + 22 * k * s);
      }
      c.stroke();
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      if (p.mode !== 'full') {
        view(c, W, H, p, 0);
        film(c, W, H, 0.6);
        if (p.mode === 'hero') {
          c.fillStyle = LG(c, 0, 0, W * 0.66, 0, [0, '#140A14F4'], [0.45, '#140A14BC'], [1, '#140A1400']);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t;
      if (t < B) {
        view(c, W, H, p, t);
        film(c, W, H, 0.8);
        veil(c, W, H, 1 - t / 0.6, '#08030A');
        if (t > G) veil(c, W, H, smo((t - G) / (B - G)), '#FFD9B8');
      } else {
        const u = t - B,
          r = Math.max(W * 0.62, H * 0.86) * (1.16 - 0.08 * smo(u / 2));
        c.fillStyle = '#12060E';
        c.fillRect(0, 0, W, H);
        c.save();
        c.translate(W / 2, H * 0.44);
        c.rotate(0.5 - 0.16 * u * 0.5);
        c.drawImage(gul(), -r, -r, r * 2, r * 2);
        c.restore();
        c.globalCompositeOperation = 'screen';
        for (let i = 0; i < 9; i++) {
          const a = i * 0.7 + u * 0.12,
            g = c.createLinearGradient(W / 2, H * 0.44, W / 2 + Math.cos(a) * r, H * 0.44 + Math.sin(a) * r);
          g.addColorStop(0, '#FFB07055');
          g.addColorStop(1, '#FFB07000');
          c.fillStyle = g;
          P(c, [
            [W / 2, H * 0.44],
            [W / 2 + Math.cos(a - 0.09) * r, H * 0.44 + Math.sin(a - 0.09) * r],
            [W / 2 + Math.cos(a + 0.09) * r, H * 0.44 + Math.sin(a + 0.09) * r],
          ]);
          c.fill();
        }
        c.globalCompositeOperation = 'source-over';
        c.fillStyle = LG(c, 0, H * 0.4, 0, H, [0, '#12060E00'], [0.5, '#12060EC0'], [1, '#12060EF8']);
        c.fillRect(0, 0, W, H);
        veil(c, W, H, 1 - u / 0.5, '#FFD9B8');
        film(c, W, H, 0.7);
      }
    };
  };
})();
