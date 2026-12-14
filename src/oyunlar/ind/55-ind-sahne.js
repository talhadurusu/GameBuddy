// ==== INDUSTRIA 2 sahnesi: karli gecede beton bir halka makine (ATLAS); bobinler sirayla yanar, kablolar titrer, onde fenerli bir kadin; kapi acilir, isik patlar, afis. Birim: 600 yukseklik
const indScene = (() => {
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
    },
    K = SM ? 1 : 1.5;
  const beton = once(() =>
    pix(256, 256, (x, y) => {
      const n = NZ(x * 7, y * 7, 256, 6),
        m = NZ(x * 40, y * 5 + 9, 256, 4),
        v = 0.5 + (n - 0.5) * 0.55 + (m - 0.5) * 0.3;
      return [112 * v + 10, 120 * v + 14, 126 * v + 18];
    }),
  );
  // halka makine 700x700, merkez (350,350), ic yaricap 190
  const halka = once(() => {
    const c = CV(700 * K, 700 * K),
      g = c.getContext('2d');
    g.scale(K, K);
    g.translate(350, 350);
    const H = (r1, r2, f) => {
      g.beginPath();
      g.arc(0, 0, r1, 0, Math.PI * 2);
      g.arc(0, 0, r2, 0, Math.PI * 2, true);
      g.fillStyle = f;
      g.fill();
    };
    for (let i = 0; i < 16; i++) {
      g.save();
      g.rotate((i * Math.PI) / 8 + 0.196);
      g.fillStyle = LG(g, -40, 0, 40, 0, [0, '#10171C'], [0.5, '#33424B'], [1, '#151E24']);
      P(g, [
        [-34, -250],
        [34, -250],
        [26, -338],
        [-26, -338],
      ]);
      g.fill();
      g.fillStyle = '#0B1115';
      g.fillRect(-20, -330, 40, 7);
      g.fillRect(-23, -312, 46, 5);
      g.restore();
    }
    g.save();
    g.beginPath();
    g.arc(0, 0, 296, 0, Math.PI * 2);
    g.arc(0, 0, 214, 0, Math.PI * 2, true);
    g.clip();
    g.drawImage(beton(), -300, -300, 600, 600);
    g.fillStyle = LG(g, -200, -300, 200, 300, [0, '#9FB6C230'], [0.5, '#0B121700'], [1, '#05090CC8']);
    g.fillRect(-300, -300, 600, 600);
    g.restore();
    for (let i = 0; i < 32; i++) {
      g.save();
      g.rotate((i * Math.PI) / 16);
      g.fillStyle = '#0C1216B0';
      g.fillRect(-1.5, -296, 3, 82);
      g.fillStyle = '#1B252B';
      g.beginPath();
      g.arc(12, -284, 3.4, 0, 7);
      g.arc(12, -226, 3.4, 0, 7);
      g.fill();
      g.restore();
    }
    H(300, 292, '#0A0F13');
    H(222, 206, '#0E161B');
    H(206, 188, LG(g, -190, -190, 190, 190, [0, '#8A6A4A'], [0.4, '#3B2A1E'], [0.7, '#B08358'], [1, '#2B1E16']));
    H(190, 186, '#080C0F');
    for (let i = 0; i < 16; i++) {
      g.save();
      g.rotate((i * Math.PI) / 8);
      g.fillStyle = '#0A0F12';
      g.beginPath();
      g.arc(0, -255, 23, 0, 7);
      g.fill();
      g.strokeStyle = '#4B5A63';
      g.lineWidth = 2.5;
      g.stroke();
      g.strokeStyle = '#7B4E33';
      g.lineWidth = 2;
      for (let r = 6; r < 19; r += 3.5) {
        g.beginPath();
        g.arc(0, -255, r, 0, 7);
        g.stroke();
      }
      g.restore();
    }
    return c;
  });
  // fenerli kadin, arkadan 160x300, ayak (80,292)
  const kadin = once(() => {
    const c = CV(180 * K * 1.3, 300 * K * 1.3),
      g = c.getContext('2d');
    g.scale(K * 1.3, K * 1.3);
    const M = LG(g, 40, 0, 124, 0, [0, '#0C1216'], [0.55, '#26333A'], [0.85, '#3E5058'], [1, '#F28A4E']);
    g.fillStyle = '#0D1317';
    P(g, [
      [60, 188],
      [80, 190],
      [78, 240],
      [76, 290],
      [56, 290],
      [58, 240],
    ]);
    g.fill();
    P(g, [
      [80, 190],
      [102, 188],
      [104, 240],
      [106, 290],
      [86, 290],
      [84, 240],
    ]);
    g.fill();
    g.fillStyle = '#070A0C';
    g.fillRect(52, 280, 27, 13);
    g.fillRect(84, 280, 27, 13);
    g.fillStyle = M;
    P(g, [
      [58, 74],
      [102, 74],
      [112, 96],
      [110, 150],
      [116, 222],
      [80, 230],
      [46, 222],
      [52, 150],
      [48, 96],
    ]);
    g.fill();
    g.fillStyle = '#1B262C';
    g.fillRect(50, 146, 62, 9);
    g.fillStyle = '#C9A05E';
    g.fillRect(77, 146, 8, 9);
    g.fillStyle = M;
    P(g, [
      [50, 80],
      [40, 104],
      [34, 158],
      [46, 162],
      [56, 112],
    ]);
    g.fill();
    P(g, [
      [108, 80],
      [122, 104],
      [136, 142],
      [126, 150],
      [104, 112],
    ]);
    g.fill();
    g.fillStyle = '#C98E6C';
    g.beginPath();
    g.arc(131, 149, 6, 0, 7);
    g.arc(40, 164, 6, 0, 7);
    g.fill();
    g.fillStyle = '#32424A';
    g.beginPath();
    g.ellipse(80, 74, 27, 11, 0, 0, 7);
    g.fill();
    g.fillStyle = '#8C2B1E';
    P(g, [
      [58, 64],
      [102, 64],
      [105, 78],
      [80, 84],
      [55, 78],
    ]);
    g.fill();
    g.fillStyle = '#A83A28';
    P(g, [
      [90, 76],
      [104, 78],
      [108, 122],
      [96, 120],
    ]);
    g.fill();
    g.fillStyle = '#15100E';
    g.beginPath();
    g.ellipse(80, 42, 19, 22, 0, 0, 7);
    g.fill();
    P(g, [
      [62, 44],
      [98, 44],
      [97, 66],
      [63, 66],
    ]);
    g.fill();
    g.strokeStyle = '#F28A4E';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(80, 42, 19, -0.7, 0.7);
    g.stroke();
    g.strokeStyle = '#0A0D0F';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(134, 160, 8, 3.3, 6.1);
    g.stroke();
    g.fillStyle = '#15100C';
    g.fillRect(124, 160, 20, 5);
    g.fillRect(124, 186, 20, 6);
    g.fillStyle = '#FFD9A0';
    g.fillRect(127, 165, 14, 21);
    g.fillStyle = '#FFF6DC';
    g.fillRect(131, 169, 6, 14);
    return c;
  });
  const cam = once(() => {
    const c = CV(900 * K, 420 * K),
      g = c.getContext('2d');
    g.scale(K, K);
    for (let l = 0; l < 2; l++)
      for (let i = 0; i < (l ? 15 : 24); i++) {
        const x = i * (l ? 64 : 40) + 24 * hz(i, l),
          h = (l ? 230 : 150) + 120 * hz(i, l + 2),
          w = h * 0.2;
        g.fillStyle = l ? '#0A1418' : '#1B2F38';
        for (let j = 0; j < 9; j++) {
          const e = j / 9;
          P(g, [
            [x, 420 - h + h * e * 0.86 - 12],
            [x + w * (0.25 + e * 0.8) + 5 * hz(i + j, 3), 420 - h + h * (e + 0.16) * 0.92],
            [x - w * (0.25 + e * 0.8) - 5 * hz(i + j, 5), 420 - h + h * (e + 0.16) * 0.92],
          ]);
          g.fill();
        }
        if (!l) {
          g.fillStyle = '#C9DCE320';
          for (let j = 1; j < 8; j++) {
            const e = j / 9;
            P(g, [
              [x, 420 - h + h * e * 0.86 - 8],
              [x + w * (0.2 + e * 0.7), 420 - h + h * (e + 0.12) * 0.92],
              [x, 420 - h + h * (e + 0.07) * 0.9],
            ]);
            g.fill();
          }
        }
      }
    return c;
  });
  prep(beton, halka, kadin, cam);
  const G = 3.5,
    B = 4.1;
  return () => {
    let T = 1,
      mx = 0;
    const kar = [...Array(SM ? 70 : 150)].map((_, i) => [hz(i, 11), hz(i, 12), 0.3 + 0.7 * hz(i, 13)]);
    const view = (c, W, H, p, t) => {
      const card = p.mode === 'card',
        full = p.mode === 'full',
        hero = p.mode === 'hero',
        k = H / 600,
        u = full ? smo(t / 3.4) : 0,
        it = full ? Math.pow(smo((t - 2.9) / 1.1), 2) : 0,
        cx = W * (hero ? 0.74 : card ? 0.54 : 0.5) - mx * 10 * k,
        cy = H * (card ? 0.4 : 0.43),
        s = k * (full ? 0.7 + 0.18 * u + 1.5 * it : card ? 0.72 : hero ? 0.72 : 0.74),
        acik = full ? smo((t - 1.9) / 1.2) : 0.55 + 0.12 * Math.sin(T * 0.8),
        tit = full ? smo((t - 1.5) / 1.6) * 3 * k : 0;
      c.fillStyle = LG(c, 0, 0, 0, H, [0, '#081217'], [0.5, '#16303B'], [0.8, '#2E5360'], [1, '#3F6470']);
      c.fillRect(0, 0, W, H);
      glow(c, cx, cy, H * 0.75, '#4F8B9C', 0.4);
      // cam agaclari
      {
        const w = Math.max(W * 0.62, H * 1.1),
          h = w * 0.466;
        c.drawImage(cam(), -mx * 14 * k - w * 0.14, H * 0.86 - h, w, h);
        c.save();
        c.scale(-1, 1);
        c.drawImage(cam(), -W - w * 0.14 + mx * 14 * k, H * 0.86 - h, w, h);
        c.restore();
      }
      c.save();
      c.translate(cx + (hz(Math.floor(T * 50)) - 0.5) * tit, cy + (hz(Math.floor(T * 50), 4) - 0.5) * tit);
      // destek ayaklari
      c.fillStyle = LG(c, -260 * s, 0, 260 * s, 0, [0, '#0B1215'], [0.5, '#24323A'], [1, '#0B1215']);
      [[-1], [1]].forEach(([d]) => {
        P(c, [
          [d * 150 * s, 200 * s],
          [d * 235 * s, 150 * s],
          [d * 330 * s, 620 * s],
          [d * 200 * s, 620 * s],
        ]);
        c.fill();
      });
      // kapi ici
      c.save();
      c.beginPath();
      c.arc(0, 0, 190 * s, 0, 7);
      c.fillStyle = '#04080A';
      c.fill();
      c.clip();
      const pul = 0.9 + 0.1 * Math.sin(T * 9);
      glow(c, 0, 0, 230 * s * (0.35 + 0.75 * acik), '#FF5A2A', acik * pul);
      glow(c, 0, 0, 150 * s * (0.3 + 0.8 * acik), '#FFC98A', acik * pul);
      c.lineWidth = 1.6 * s;
      for (let i = 0; i < 9; i++) {
        const r = (i / 9 + T * 0.16 * (1 + 3 * it)) % 1;
        c.strokeStyle = `rgba(255,190,130,${0.5 * acik * (1 - r)})`;
        c.beginPath();
        for (let a = 0; a <= 40; a++) {
          const q = (a / 40) * 6.2832,
            R = 190 * s * (1 - r) * (1 + 0.05 * Math.sin(q * 5 + T * 3 + i));
          a ? c.lineTo(Math.cos(q) * R, Math.sin(q) * R) : c.moveTo(Math.cos(q) * R, Math.sin(q) * R);
        }
        c.stroke();
      }
      c.fillStyle = '#FFF1D6';
      c.globalAlpha = acik;
      c.beginPath();
      c.ellipse(0, 0, (18 + 6 * Math.sin(T * 2)) * s * (1 + 5 * it), 46 * s * acik * (1 + 4 * it), 0, 0, 7);
      c.fill();
      c.globalAlpha = 1;
      c.restore();
      c.save();
      c.rotate(full ? 0.5 * Math.pow(u, 2) : T * 0.02);
      c.drawImage(halka(), -350 * s, -350 * s, 700 * s, 700 * s);
      for (let i = 0; i < 16; i++) {
        const on = full
          ? cl1((t - 0.35 - i * 0.09) * 7)
          : Math.floor(T * 3) % 16 === i || hz(i, Math.floor(T * 0.7)) > 0.4
            ? 1
            : 0.25;
        c.save();
        c.rotate((i * Math.PI) / 8);
        if (on > 0.02) {
          glow(c, 0, -255 * s, 46 * s, '#FF6A30', on * 0.9);
          c.globalAlpha = on;
          c.fillStyle = '#FFE2B8';
          c.beginPath();
          c.arc(0, -255 * s, 6 * s, 0, 7);
          c.fill();
          c.globalAlpha = 1;
        }
        c.restore();
      }
      c.restore();
      // elektrik
      if (acik > 0.5) {
        c.strokeStyle = '#FFE4C4';
        for (let i = 0; i < (full ? 5 : 2); i++) {
          const q = Math.floor(T * 14) + i * 9,
            a = hz(q, 1) * 6.283,
            b = a + 0.7 + hz(q, 2);
          if (hz(q, 3) > 0.65) continue;
          c.lineWidth = 1.5 * s;
          c.beginPath();
          for (let j = 0; j <= 7; j++) {
            const e = a + ((b - a) * j) / 7,
              r = (192 + (hz(q, j + 5) - 0.3) * 46 * Math.sin((Math.PI * j) / 7)) * s;
            j ? c.lineTo(Math.cos(e) * r, Math.sin(e) * r) : c.moveTo(Math.cos(e) * r, Math.sin(e) * r);
          }
          c.stroke();
        }
      }
      c.restore();
      // kablolar
      c.strokeStyle = '#070C0F';
      for (let i = 0; i < 5; i++) {
        c.lineWidth = (3 + 2 * hz(i, 31)) * k;
        const y = H * (0.02 + 0.05 * i);
        c.beginPath();
        c.moveTo(-10, y);
        c.quadraticCurveTo(
          cx - W * 0.2,
          H * (0.3 + 0.06 * i) + 3 * k * Math.sin(T * 1.5 + i),
          cx - (170 + 18 * i) * s,
          cy - (250 - 20 * i) * s,
        );
        c.stroke();
        c.beginPath();
        c.moveTo(W + 10, y * 1.4);
        c.quadraticCurveTo(
          cx + W * 0.22,
          H * (0.26 + 0.07 * i) + 3 * k * Math.sin(T * 1.3 + i),
          cx + (170 + 18 * i) * s,
          cy - (250 - 20 * i) * s,
        );
        c.stroke();
      }
      // karli zemin
      {
        const y = H * (card ? 0.84 : 0.83),
          g = LG(c, 0, y, 0, H, [0, '#B9D3DA'], [0.25, '#6C909C'], [1, '#1B343D']);
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(0, H);
        c.lineTo(0, y + 10 * k);
        for (let i = 0; i <= 12; i++)
          c.lineTo((W * i) / 12, y + (6 * Math.sin(i * 1.7) + 5 * Math.sin(i * 0.8 + 2)) * k);
        c.lineTo(W, H);
        c.fill();
        c.save();
        c.globalCompositeOperation = 'screen';
        c.translate(cx, y + 6 * k);
        c.scale(1, 0.2);
        glow(c, 0, 0, 330 * s, '#FF7A3C', acik * 0.95);
        c.restore();
      }
      // kadin
      if (!(hero && W < 500)) {
        const q = k * (card ? 1.02 : hero ? 0.82 : 0.98) * (full ? 1 - 0.1 * u : 1),
          x = cx - (card ? 4 : 0) * k,
          y = H * (card ? 0.99 : 0.965),
          sw = Math.sin(T * 1.6) * 0.8 * k;
        c.globalAlpha = full ? 1 - it : 1;
        c.fillStyle = '#04080A90';
        P(c, [
          [x - 18 * q, y - 4 * q],
          [x + 18 * q, y - 4 * q],
          [x + 70 * q, y + 90 * q],
          [x - 70 * q, y + 90 * q],
        ]);
        c.fill();
        glow(c, x + 54 * q, y - 118 * q, 105 * q, '#FFB35C', 0.75 * (0.9 + 0.1 * Math.sin(T * 11)));
        c.drawImage(kadin(), x - 80 * q, y - 292 * q + sw * 0.3, 180 * q, 300 * q);
        c.globalAlpha = 1;
      }
      // kar
      c.fillStyle = '#EAF4F7';
      kar.forEach(([a, b, z], i) => {
        let x = (((a * 1.2 + T * (0.03 + 0.05 * z) + 0.02 * Math.sin(T + i)) % 1.2) - 0.1) * W,
          y = (((b + T * (0.05 + 0.1 * z)) % 1.06) - 0.03) * H;
        if (full && t > 1.9) {
          const e = smo((t - 1.9) / 1.8) * 0.8,
            dx = cx - x,
            dy = cy - y;
          x += dx * e;
          y += dy * e;
        }
        c.globalAlpha = 0.3 + 0.6 * z;
        c.beginPath();
        c.arc(x, y, (0.7 + 1.7 * z) * k, 0, 7);
        c.fill();
      });
      c.globalAlpha = 1;
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      const k = H / 600;
      if (p.mode !== 'full') {
        view(c, W, H, p, 0);
        film(c, W, H, 0.65);
        if (p.mode === 'hero') {
          c.fillStyle = LG(c, 0, 0, W * 0.66, 0, [0, '#0B1418F4'], [0.45, '#0B1418BC'], [1, '#0B141800']);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t;
      if (t < B) {
        view(c, W, H, p, t);
        film(c, W, H, 0.85);
        veil(c, W, H, 1 - t / 0.6, '#04080A');
        if (t > G) veil(c, W, H, smo((t - G) / (B - G)), '#FFF0DA');
      } else {
        const u = t - B;
        c.fillStyle = '#E9DFCC';
        c.fillRect(0, 0, W, H);
        c.save();
        c.globalAlpha = 0.16;
        c.globalCompositeOperation = 'multiply';
        c.drawImage(beton(), 0, 0, W, H);
        c.restore();
        const x = W / 2,
          y = H * 0.4,
          R = Math.max(W * 0.3, H * 0.42),
          e = smo(u / 0.6);
        c.fillStyle = '#D9481F';
        c.beginPath();
        c.arc(x, y, R * (0.6 + 0.4 * e), 0, 7);
        c.fill();
        c.save();
        c.translate(x, y);
        c.rotate(u * 0.12);
        for (let i = 0; i < 24; i++) {
          const a = smo((u - 0.02 * i) / 0.3);
          c.save();
          c.rotate((i * Math.PI) / 12);
          c.fillStyle = '#13201F';
          P(c, [
            [-R * 0.035, -R * 1.06],
            [R * 0.035, -R * 1.06],
            [R * 0.05, -R * (1.06 + 0.24 * a)],
            [-R * 0.05, -R * (1.06 + 0.24 * a)],
          ]);
          c.fill();
          c.restore();
        }
        c.rotate(-u * 0.3);
        for (let i = 0; i < 8; i++) {
          c.save();
          c.rotate((i * Math.PI) / 4);
          c.fillStyle = i % 2 ? '#13201F' : '#1C2E2D';
          const q = 0.34 - 0.1 * e;
          P(c, [
            [0, -R * 0.96],
            [R * 0.52, -R * 0.78],
            [R * q * 0.8, -R * q],
            [0, -R * q * 1.1],
          ]);
          c.fill();
          c.restore();
        }
        c.restore();
        c.fillStyle = '#E9DFCC';
        c.beginPath();
        c.arc(x, y, R * 0.2, 0, 7);
        c.fill();
        c.fillStyle = '#13201F';
        c.beginPath();
        c.arc(x, y, R * 0.09, 0, 7);
        c.fill();
        c.fillStyle = LG(c, 0, H * 0.5, 0, H, [0, '#13201F00'], [0.45, '#13201FD8'], [1, '#13201F']);
        c.fillRect(0, 0, W, H);
        veil(c, W, H, 1 - u / 0.45, '#FFF0DA');
        film(c, W, H, 0.4);
      }
    };
  };
})();
