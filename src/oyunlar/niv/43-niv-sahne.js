// ==== Nivalis Nights sahnesi: yagmurlu neon kanal sehri, rihtimda eriste tezgahi, gecen tekne; sonra kase yakin plani ve sehrin isiklari. Birim: 600 yukseklik
const nivScene = (() => {
  const TW = 1500,
    LH = 470,
    SM = innerWidth < 700,
    DK = SM ? 0.8 : 1.2,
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
  const PK = '#FF5C93',
    AM = '#FFB45C',
    TL = '#4FE0D0',
    BL = '#6FA8FF',
    RD2 = '#FF6A4D',
    NEON = [PK, AM, TL, RD2, BL];
  const sky = once(() =>
    pix(320, 220, (x, y) => {
      const n = NZ(x * 4, y * 5 + 9, 256, 6),
        m = NZ(x * 7 + n * 2, y * 12 + 70, 256, 5),
        b = Math.exp(-Math.pow((x - 0.6) * 1.7, 2) - Math.pow((y - 1) * 1.5, 2)),
        C = ramp(
          [
            [8, 12, 28],
            [17, 25, 50],
            [42, 44, 82],
            [112, 70, 104],
            [196, 110, 108],
          ],
          Math.pow(y, 1.35) * 0.62 + b * 0.36,
        ),
        k = smo((m - 0.42) * 3.4);
      return C.map((v, i) => v + ([92, 70, 104][i] * (0.35 + y * 0.8) - v) * k * 0.5);
    }),
  );
  // --- tabelalar: uydurma yazi ve simgeler, neon boru gorunumu
  const tube = (g, p, col, w = 2) => {
    g.save();
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = col;
    g.shadowColor = col;
    g.shadowBlur = 14;
    g.lineWidth = w;
    g.stroke(p);
    g.shadowBlur = 5;
    g.stroke(p);
    g.shadowBlur = 0;
    g.strokeStyle = '#FFF6F0';
    g.globalAlpha = 0.85;
    g.lineWidth = w * 0.42;
    g.stroke(p);
    g.restore();
  };
  const GL = [
      'M1 2H11M6 2V14M2 8H10',
      'M2 1V13H11M6 4V10',
      'M1 4H11M3 4V14M9 4V14M3 9H9',
      'M6 1L1 8H11L6 14',
      'M1 2H11V8H1V14H11',
      'M2 1L10 7L2 13M11 1V14',
      'M1 7H11M6 1V7M2 13C4 9 8 9 10 13',
      'M1 2H11M1 7H8M6 2C6 9 4 12 1 14',
      'M6 1V14M1 5L11 10M11 5L1 10',
    ].map(d => new Path2D(d)),
    IC = {
      bowl: new Path2D(
        'M4 22H52C51 38 42 44 28 44S5 38 4 22M16 44V48H40V44M12 22C14 15 20 15 22 22M24 22C26 14 33 14 35 22M37 22C38 17 43 17 45 22M18 11C15 7 21 5 18 1M28 10C25 6 31 4 28 0M38 11C35 7 41 5 38 1',
      ),
      fish: new Path2D('M4 16C14 2 32 2 42 16C32 30 14 30 4 16M42 16L54 6V26ZM13 13V14M24 8C28 13 28 19 24 24'),
      moon: new Path2D('M26 2A16 16 0 1026 34A13 13 0 0126 2M34 10V16M31 13H37'),
      cup: new Path2D('M4 4H32L18 20ZM18 20V34M10 34H26M8 9H28'),
    };
  const sign = (g, x, y, n, col, sd, s = 1) => {
    const w = 20 * s,
      h = (n * 18 + 8) * s;
    g.fillStyle = '#0A0E1CE6';
    g.fillRect(x, y, w, h);
    g.fillStyle = col + '20';
    g.fillRect(x, y, w, h);
    const b = new Path2D();
    b.roundRect(x + 1.5 * s, y + 1.5 * s, w - 3 * s, h - 3 * s, 3 * s);
    tube(g, b, col, 1.3 * s);
    for (let i = 0; i < n; i++) {
      const p = new Path2D();
      p.addPath(GL[(hz(i, sd) * GL.length) | 0], new DOMMatrix([s, 0, 0, s, x + 4 * s, y + (6 + i * 18) * s]));
      tube(g, p, col, 1.7 * s);
    }
  };
  // --- bina sirasi: govde + pencereler (a), neon (b). Iki resim ayri: gecis sirasinda isiklar sonradan yanar
  const row = (sd, n, h0, h1, w0, w1, top, bot, win, dens, fog, sg) => {
    const R = [];
    let X = -30,
      i = 0;
    while (X < TW - 20) {
      const w = w0 + (w1 - w0) * hz(i, sd),
        h = h0 + (h1 - h0) * Math.pow(hz(i, sd + 1), 1.3);
      R.push([X, w, h, i]);
      X += w * (0.82 + 0.3 * hz(i, sd + 2));
      i++;
    }
    R.sort((a, b) => b[2] - a[2]);
    const body = mk(TW, LH, DK, g => {
        for (const [x, w, h, i] of R) {
          const y = LH - h,
            st = hz(i, sd + 3);
          g.fillStyle = LG(g, x, 0, x + w, 0, [0, top], [0.72, bot], [1, top]);
          if (st > 0.45) {
            g.fillRect(x + w * 0.14, y - h * 0.1, w * 0.6, h * 0.12);
            g.fillRect(x + w * 0.26, y - h * 0.16, w * 0.3, h * 0.08);
          }
          if (st < 0.3) {
            g.beginPath();
            g.moveTo(x, y + 1);
            g.lineTo(x + w * 0.5, y - h * 0.07);
            g.lineTo(x + w, y + 1);
            g.fill();
          }
          g.fillRect(x, y, w, h);
          g.fillStyle = top;
          for (let k = 0; k < 3; k++) {
            const ax = x + w * (0.2 + 0.3 * k + 0.1 * hz(k, i)),
              ah = 8 + hz(k, i + sd) * 34;
            g.fillRect(ax, y - h * (st > 0.45 ? 0.16 : 0.04) - ah, 1.2, ah + 6);
          }
          if (st > 0.3 && st < 0.6) g.fillRect(x + w * 0.6, y - 12, w * 0.22, 13);
          g.fillStyle = '#00000030';
          g.fillRect(x, y, w * 0.16, h);
          g.fillStyle = '#FFFFFF0D';
          g.fillRect(x + w * 0.92, y, w * 0.03, h);
          const px = win * 1.75,
            py = win * 2.5;
          for (let c = 0; c * px < w - px * 1.4; c++)
            for (let r = 0; r * py < h - py; r++) {
              const q = hz(c * 7 + r * 13, sd + i),
                band = hz(r, sd + i * 3) > 0.82;
              if (q > dens && !band) {
                if (q > 0.96) {
                  g.fillStyle = '#00000040';
                  g.fillRect(x + px * 0.6 + c * px, y + py * 0.6 + r * py, win, win * 1.3);
                }
                continue;
              }
              const k = hz(c + r * 5, sd + i + 9),
                wc = band ? '#8FE6E8' : k < 0.6 ? '#FFC98A' : k < 0.8 ? '#FF9E7A' : k < 0.92 ? '#9ED2FF' : '#FF8FB5';
              g.globalAlpha = band ? 0.34 : 0.28 + 0.62 * hz(c * 3 + r, i + sd);
              g.fillStyle = wc;
              g.fillRect(x + px * 0.6 + c * px, y + py * 0.6 + r * py, win, win * 1.3);
              g.globalAlpha = 1;
            }
          for (let k = 0; k < 5; k++) {
            g.fillStyle = '#0000002B';
            g.fillRect(x, y + h * (0.12 + 0.2 * k), w, 1.5);
          }
        }
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = LG(g, 0, LH - h1 * 1.1, 0, LH, [0, fog + '18'], [0.6, fog + '66'], [1, fog + 'C8']);
        g.fillRect(0, 0, TW, LH);
      }),
      neon =
        sg &&
        mk(TW, LH, DK, g => {
          for (const [x, w, h, i] of R) {
            const y = LH - h,
              c = NEON[(hz(i, sd + 20) * 5) | 0],
              q = hz(i, sd + 21);
            if (q < 0.62)
              sign(
                g,
                x + w * (q < 0.3 ? 0.04 : 0.68),
                y + h * (0.12 + 0.2 * hz(i, 4)),
                2 + ((hz(i, sd + 5) * 3) | 0),
                c,
                i + sd,
                sg,
              );
            if (q > 0.45 && w > 50) {
              const ic = Object.values(IC)[(hz(i, sd + 6) * 4) | 0],
                p = new Path2D(),
                s = sg * 0.8;
              p.addPath(ic, new DOMMatrix([s, 0, 0, s, x + w * 0.2, y + h * (0.06 + 0.1 * hz(i, 8))]));
              tube(g, p, NEON[(hz(i, sd + 23) * 5) | 0], 2 * sg);
            }
            if (q > 0.75) {
              const p = new Path2D();
              p.moveTo(x + w, y + 2);
              p.lineTo(x + w, y + h * 0.8);
              tube(g, p, c, 1.5);
            }
            if (q < 0.2) {
              const p = new Path2D();
              p.moveTo(x, y);
              p.lineTo(x + w, y);
              tube(g, p, c, 1.5);
            }
          }
        });
    return { body, neon };
  };
  const far = row(3, 30, 120, 400, 34, 80, '#2B3158', '#3A3C68', 2, 0.2, '#8A5578'),
    mid = row(11, 16, 110, 350, 60, 120, '#171E3C', '#222B50', 3.1, 0.3, '#54406A', 0.8),
    near = row(27, 9, 80, 235, 96, 170, '#0C1126', '#151C38', 4.4, 0.36, '#1E2444', 1.1);
  // --- eriste tezgahi: 460x330, rihtim ust kenari y=262
  const poly = (g, P) => {
    g.beginPath();
    g.moveTo(...P[0]);
    const n = P.length,
      k = 0.16;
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
  const diner = (g, x, y, s, hair, coat, hood) => {
    g.save();
    g.translate(x, y);
    g.scale(s, 1 * Math.abs(s));
    g.fillStyle = '#0A0D18';
    g.fillRect(-1.5, -30, 3, 30);
    g.fillRect(-9, -2, 18, 2.5);
    g.beginPath();
    g.ellipse(0, -31, 12, 3, 0, 0, 7);
    g.fill(); // tabure
    g.strokeStyle = '#0E1222';
    g.lineWidth = 6.5;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(-4, -35);
    g.lineTo(13, -33);
    g.lineTo(12, -14);
    g.stroke();
    g.beginPath();
    g.moveTo(8, -13);
    g.lineTo(17, -12);
    g.stroke();
    g.fillStyle = LG(g, -13, 0, 14, 0, [0, '#0B0F1E'], [0.6, coat], [1, '#FFB876']);
    poly(g, [
      [-9, -31],
      [-11, -46],
      [-10, -60],
      [-5, -68],
      [2, -70],
      [8, -67],
      [10, -58],
      [9, -44],
      [10, -32],
      [0, -29],
    ]);
    g.fill();
    g.strokeStyle = coat;
    g.lineWidth = 5.4;
    g.beginPath();
    g.moveTo(1, -63);
    g.quadraticCurveTo(4, -50, 11, -50);
    g.lineTo(20, -54);
    g.stroke();
    g.strokeStyle = '#FFB876AA';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(3, -60);
    g.quadraticCurveTo(7, -52, 20, -56);
    g.stroke();
    g.fillStyle = '#D98F66';
    g.fillRect(0, -74, 5, 7);
    g.beginPath();
    g.ellipse(4.5, -79, 6.4, 7.8, 0.12, 0, 7);
    g.fill();
    g.beginPath();
    g.moveTo(10, -80);
    g.lineTo(12.6, -76.6);
    g.lineTo(10, -75.6);
    g.fill();
    g.fillStyle = hair;
    if (hood) {
      poly(g, [
        [-6, -66],
        [-6, -80],
        [-1, -89],
        [6, -89],
        [9, -85],
        [4, -83],
        [2, -76],
        [4, -69],
        [0, -65],
      ]);
      g.fill();
    } else {
      poly(g, [
        [-3, -72],
        [-4, -81],
        [0, -88],
        [7, -88.5],
        [11, -84],
        [6, -83],
        [3, -79],
        [2, -73],
      ]);
      g.fill();
    }
    g.restore();
  };
  const bar = mk(460, 400, SM ? 1.2 : 2, g => {
    // duvar ve ic mekan
    g.fillStyle = '#10152A';
    g.fillRect(58, 92, 344, 172);
    g.fillStyle = RG(g, 235, 150, 10, 220, [0, '#FFD79A'], [0.4, '#E8914E'], [0.8, '#8C4433'], [1, '#4A2530']);
    g.fillRect(72, 112, 316, 104);
    g.fillStyle = '#5A2C2A88';
    for (let i = 0; i < 17; i++) g.fillRect(72 + i * 19.8, 112, 1.2, 104);
    for (const y of [139, 164]) {
      g.fillStyle = '#3C1D20';
      g.fillRect(78, y, 118, 3);
      g.fillRect(292, y, 90, 3);
      for (let i = 0; i < 20; i++) {
        const x = i < 12 ? 82 + i * 9.4 : 296 + (i - 12) * 10.6,
          h = 8 + hz(i, y) * 9;
        g.fillStyle = ['#7FB7A0', '#C8553F', '#F0D9A8', '#4D6B8C', '#A86A3C'][(hz(i, y + 1) * 5) | 0];
        g.fillRect(x, y - h, 5 + hz(i, 2) * 2, h);
        g.fillStyle = '#FFF5';
        g.fillRect(x + 1, y - h + 1, 1, h - 2);
      }
    }
    // menu levhalari
    for (let i = 0; i < 4; i++) {
      const x = 206 + i * 20;
      g.fillStyle = '#F3E2BE';
      g.fillRect(x, 118, 14, 34);
      g.fillStyle = '#B23A34';
      for (let k = 0; k < 4; k++) g.fillRect(x + 4 + hz(k, i) * 2, 122 + k * 7, 6 - hz(k, i + 3) * 2, 1.8);
    }
    // asci
    g.fillStyle = LG(g, 232, 0, 272, 0, [0, '#E9E2D6'], [0.7, '#F8F3E8'], [1, '#C8B6A0']);
    poly(g, [
      [228, 218],
      [231, 186],
      [238, 177],
      [250, 174],
      [262, 177],
      [269, 187],
      [271, 218],
    ]);
    g.fill();
    g.fillStyle = '#22314E';
    g.fillRect(238, 192, 24, 28);
    g.strokeStyle = '#22314E';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(240, 193);
    g.lineTo(245, 176);
    g.moveTo(260, 193);
    g.lineTo(255, 176);
    g.stroke();
    g.fillStyle = '#C98259';
    g.fillRect(246, 168, 8, 9);
    g.beginPath();
    g.ellipse(250, 160, 8.4, 10, 0, 0, 7);
    g.fill();
    g.fillStyle = '#1C1420';
    poly(g, [
      [241, 160],
      [241, 151],
      [250, 146.5],
      [259, 151],
      [259, 160],
      [256, 154],
      [244, 154],
    ]);
    g.fill();
    g.fillStyle = '#C8433C';
    g.fillRect(241.5, 152, 17, 3.6);
    g.fillStyle = '#2A1512';
    g.fillRect(245.5, 159, 2.4, 1.5);
    g.fillRect(252.5, 159, 2.4, 1.5);
    g.fillRect(247.5, 165, 5, 1);
    g.strokeStyle = '#F0E8DA';
    g.lineWidth = 7;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(266, 186);
    g.quadraticCurveTo(276, 198, 288, 199);
    g.stroke();
    g.fillStyle = '#C98259';
    g.beginPath();
    g.arc(290, 199, 3.6, 0, 7);
    g.fill();
    // kazan ve kaseler
    g.fillStyle = LG(g, 288, 0, 330, 0, [0, '#5C6470'], [0.4, '#D5DCE2'], [1, '#3D444F']);
    g.beginPath();
    g.roundRect(288, 193, 42, 25, 4);
    g.fill();
    g.fillStyle = '#2A2F38';
    g.fillRect(284, 192, 50, 3);
    for (const x of [126, 170, 212, 352]) {
      g.fillStyle = '#F5EEE2';
      g.beginPath();
      g.moveTo(x - 11, 207);
      g.lineTo(x + 11, 207);
      g.quadraticCurveTo(x + 9, 217, x, 217);
      g.quadraticCurveTo(x - 9, 217, x - 11, 207);
      g.fill();
      g.fillStyle = '#C8433C';
      g.fillRect(x - 10, 209.5, 20, 1.6);
      g.fillStyle = '#F2C56B';
      g.beginPath();
      g.ellipse(x, 207, 10, 2, 0, 0, 7);
      g.fill();
    }
    // tezgah
    g.fillStyle = LG(g, 0, 216, 0, 264, [0, '#8A4B34'], [0.1, '#5B2F28'], [1, '#22131C']);
    g.fillRect(58, 216, 344, 48);
    g.fillStyle = '#C9794E';
    g.fillRect(54, 214, 352, 4.5);
    g.fillStyle = '#0004';
    for (let i = 0; i < 22; i++) g.fillRect(62 + i * 15.5, 220, 1.2, 44);
    // sacak: cizgili tente, dalgali alt kenar
    for (let i = 0; i < 16; i++) {
      const a = 44 + i * 23.25,
        b = 40 + i * 23.75;
      g.fillStyle = i % 2 ? '#EAD9C0' : '#B93A3F';
      g.beginPath();
      g.moveTo(58 + i * 21.5, 74);
      g.lineTo(58 + (i + 1) * 21.5, 74);
      g.lineTo(b + 23.75, 108);
      g.quadraticCurveTo(b + 12, 119, b, 108);
      g.fill();
    }
    g.fillStyle = LG(g, 0, 74, 0, 116, [0, '#05081890'], [0.6, '#05081840'], [1, '#05081800']);
    g.fillRect(36, 74, 390, 44);
    g.fillStyle = '#1A2038';
    g.fillRect(52, 64, 356, 12);
    g.fillStyle = '#3A4264';
    g.fillRect(52, 64, 356, 2);
    // ust kat: borular, klima, anten
    g.fillStyle = '#12182F';
    g.fillRect(84, 18, 292, 48);
    g.fillStyle = '#1D2544';
    g.fillRect(84, 18, 292, 3);
    g.fillStyle = '#0B1022';
    g.fillRect(330, 30, 34, 26);
    g.strokeStyle = '#39436A';
    g.lineWidth = 1;
    g.strokeRect(330, 30, 34, 26);
    g.beginPath();
    g.arc(347, 43, 9, 0, 7);
    g.moveTo(338, 43);
    g.lineTo(356, 43);
    g.moveTo(347, 34);
    g.lineTo(347, 52);
    g.stroke();
    g.fillStyle = '#252E50';
    g.fillRect(96, 4, 3, 16);
    g.fillRect(90, 8, 15, 2);
    g.fillRect(366, 56, 5, 160);
    // rihtim: tas kenar, kaziklar
    g.fillStyle = LG(g, 0, 262, 0, 330, [0, '#3C4362'], [0.07, '#20263F'], [1, '#0B0F1F']);
    g.fillRect(0, 262, 460, 44);
    g.fillStyle = '#FFB56B30';
    g.fillRect(50, 262, 360, 5);
    g.fillStyle = '#0B0F1FAA';
    for (let i = 0; i < 13; i++) g.fillRect(i * 38 + 10, 268, 1.5, 38);
    g.fillRect(0, 284, 460, 1.5);
    g.fillStyle = '#0A0D1B';
    for (let i = 0; i < 7; i++) g.fillRect(24 + i * 68, 300, 11, 100);
    diner(g, 118, 262, 1, '#171322', '#2E3C62', false);
    diner(g, 188, 262, 0.98, '#7C3148', '#7C3148', true);
    diner(g, 362, 262, -1, '#C9A06A', '#28424A', false);
    // rihtim isigi ve semsiyelik saksi
    g.fillStyle = '#141A30';
    g.fillRect(424, 196, 3, 66);
    g.fillRect(414, 194, 14, 3);
    g.fillStyle = '#FFE0A8';
    g.fillRect(412, 197, 10, 2.5);
    g.fillStyle = '#24343A';
    g.fillRect(26, 246, 20, 16);
    g.fillStyle = '#3F7A5C';
    for (let i = 0; i < 9; i++) {
      g.save();
      g.translate(36, 247);
      g.rotate((i - 4) * 0.27);
      g.beginPath();
      g.ellipse(0, -11, 2.6, 12, 0, 0, 7);
      g.fill();
      g.restore();
    }
  });
  const barNeon = mk(460, 400, SM ? 1.2 : 2, g => {
    const p = new Path2D();
    p.addPath(IC.bowl, new DOMMatrix([1.1, 0, 0, 1.1, 202, 4]));
    tube(g, p, PK, 2.6);
    for (let i = 0; i < 3; i++) {
      const q = new Path2D();
      q.addPath(GL[[4, 0, 6][i]], new DOMMatrix([1.9, 0, 0, 1.9, 112 + i * 28, 26]));
      tube(g, q, AM, 2.4);
    }
    for (let i = 0; i < 2; i++) {
      const q = new Path2D();
      q.addPath(GL[[2, 8][i]], new DOMMatrix([1.9, 0, 0, 1.9, 274 + i * 26, 26]));
      tube(g, q, AM, 2.4);
    }
    const l = new Path2D();
    l.moveTo(52, 77);
    l.lineTo(408, 77);
    tube(g, l, TL, 1.6);
  });
  const lantern = mk(40, 54, 3, g => {
    g.fillStyle = RG(g, 20, 26, 2, 22, [0, '#FFF0C0'], [0.45, '#FF9A4A'], [1, '#B8322E']);
    g.beginPath();
    g.ellipse(20, 26, 14, 16, 0, 0, 7);
    g.fill();
    g.strokeStyle = '#7A1E2055';
    g.lineWidth = 1;
    for (let i = -2; i < 3; i++) {
      g.beginPath();
      g.ellipse(20, 26, Math.abs(i) * 6 + 0.5, 16, 0, 0, 7);
      g.stroke();
    }
    g.fillStyle = '#1B1220';
    g.fillRect(13, 8, 14, 4);
    g.fillRect(13, 40, 14, 4);
    g.fillRect(19.5, 0, 1, 9);
    g.fillStyle = '#C8433C';
    g.fillRect(19, 44, 2, 8);
  });
  // --- tekne: burun solda, kabin icinde dumenci, 260x110, su hatti y=88
  const boat = mk(260, 110, SM ? 1.4 : 2.2, g => {
    g.fillStyle = LG(g, 0, 56, 0, 100, [0, '#3B4A6E'], [0.3, '#222C4A'], [1, '#0A0E1D']);
    g.beginPath();
    g.moveTo(4, 56);
    g.quadraticCurveTo(60, 64, 236, 60);
    g.lineTo(244, 64);
    g.quadraticCurveTo(242, 90, 226, 96);
    g.lineTo(58, 97);
    g.quadraticCurveTo(26, 88, 4, 56);
    g.fill();
    g.strokeStyle = '#E07A52';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(8, 60);
    g.quadraticCurveTo(64, 69, 243, 65);
    g.stroke();
    g.strokeStyle = '#8FA2CC66';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(4, 56);
    g.quadraticCurveTo(60, 64, 236, 60);
    g.stroke();
    g.fillStyle = '#161D36';
    g.beginPath();
    g.moveTo(96, 62);
    g.lineTo(108, 24);
    g.lineTo(188, 22);
    g.lineTo(196, 62);
    g.fill();
    g.fillStyle = LG(g, 0, 28, 0, 56, [0, '#FFDFA0'], [1, '#E88B4C']);
    g.beginPath();
    g.moveTo(105, 52);
    g.lineTo(112, 30);
    g.lineTo(138, 29.5);
    g.lineTo(138, 52);
    g.fill();
    g.fillRect(143, 29, 20, 23);
    g.fillRect(168, 29, 16, 23);
    g.fillStyle = '#1A1524';
    poly(g, [
      [118, 52],
      [120, 43],
      [125, 40],
      [130, 42],
      [132, 52],
    ]);
    g.fill();
    g.beginPath();
    g.ellipse(124.5, 36, 3.7, 4.5, 0, 0, 7);
    g.fill();
    g.fillRect(119, 32, 10, 2);
    g.fillStyle = '#2A3558';
    g.fillRect(102, 19, 92, 5);
    g.fillStyle = '#1A2038';
    g.fillRect(178, 2, 2, 18);
    g.fillStyle = '#FF6A5A';
    g.beginPath();
    g.arc(179, 3, 2.4, 0, 7);
    g.fill();
    [
      [204, 48, 24, 13, '#4B3A32'],
      [208, 38, 16, 11, '#6A4A36'],
      [66, 49, 20, 12, '#35566A'],
    ].forEach(([x, y, w, h, c]) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
      g.fillStyle = '#0004';
      g.fillRect(x, y + h * 0.45, w, 1.5);
    });
    g.fillStyle = '#2A2030';
    for (let i = 0; i < 4; i++) {
      g.beginPath();
      g.ellipse(80 + i * 42, 75, 6, 8, 0, 0, 7);
      g.fill();
    }
  });
  const steam = once(() => {
    const c = CV(200, 200),
      g = c.getContext('2d');
    g.drawImage(
      pix(100, 100, (x, y) => {
        const r = Math.hypot(x - 0.5, y - 0.5) * 2,
          n = NZ(x * 4, y * 4 + 30, 256, 5);
        return [255, 236, 222, 255 * smo((1 - r) * 1.3) * smo((n - 0.3) * 2.2)];
      }),
      0,
      0,
      200,
      200,
    );
    return c;
  });
  const puffs = (c, x, y, k, T, n, a) => {
    c.save();
    c.globalCompositeOperation = 'screen';
    for (let i = 0; i < n; i++) {
      const u = (T * 0.16 + i / n) % 1,
        r = (16 + u * 58) * k;
      c.globalAlpha = a * Math.sin(u * 3.14) * (0.6 + 0.4 * hz(i));
      c.drawImage(steam(), x + Math.sin(T * 0.5 + i * 2.1 + u * 3) * 12 * k * u - r / 2, y - u * 120 * k - r / 2, r, r);
    }
    c.restore();
  };

  // --- yakin plan: kase. 900x560
  const bowl = mk(900, 560, SM ? 0.8 : 1.3, g => {
    g.fillStyle = LG(g, 0, 400, 0, 560, [0, '#6B3A2A'], [0.08, '#4A261F'], [1, '#160B10']);
    g.fillRect(0, 400, 900, 160);
    for (let i = 0; i < 60; i++) {
      g.fillStyle = hz(i, 3) > 0.5 ? '#0003' : '#FFB97A14';
      g.fillRect(hz(i, 1) * 900, 404 + hz(i, 2) * 150, 60 + hz(i, 4) * 200, 1.2);
    }
    g.fillStyle = RG(g, 450, 470, 60, 330, [0, '#000C'], [1, '#0000']);
    g.save();
    g.scale(1, 0.28);
    g.translate(0, 1290);
    g.fillRect(60, 150, 800, 600);
    g.restore();
    // govde
    const P = new Path2D('M170 238C176 372 270 470 380 486H520C630 470 724 372 730 238Z');
    g.fillStyle = LG(
      g,
      170,
      0,
      730,
      0,
      [0, '#1B2340'],
      [0.2, '#42548C'],
      [0.42, '#23305A'],
      [0.8, '#111730'],
      [1, '#8A4A52'],
    );
    g.fill(P);
    g.save();
    g.clip(P);
    g.strokeStyle = '#DCE4F5';
    g.lineWidth = 2.4;
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 18; i++) {
        const x = 140 + i * 38 + (r % 2) * 19,
          y = 330 + r * 36;
        g.globalAlpha = 0.34;
        for (const q of [17, 11, 5]) {
          g.beginPath();
          g.arc(x, y, q, Math.PI, 0);
          g.stroke();
        }
      }
    g.globalAlpha = 1;
    g.fillStyle = LG(g, 0, 238, 0, 486, [0, '#0000'], [1, '#050817B0']);
    g.fillRect(160, 238, 580, 250);
    g.fillStyle = '#F3F7FF30';
    g.beginPath();
    g.ellipse(262, 330, 13, 66, 0.36, 0, 7);
    g.fill();
    g.restore();
    g.fillStyle = '#141A33';
    g.beginPath();
    g.ellipse(450, 488, 84, 13, 0, 0, 7);
    g.fill();
    // agiz ve corba
    g.fillStyle = LG(g, 170, 0, 730, 0, [0, '#8FA0CC'], [0.3, '#F2F5FC'], [0.7, '#AEBBDD'], [1, '#F0A890']);
    g.beginPath();
    g.ellipse(450, 238, 281, 74, 0, 0, 7);
    g.fill();
    g.fillStyle = '#1A2242';
    g.beginPath();
    g.ellipse(450, 241, 268, 67, 0, 0, 7);
    g.fill();
    g.save();
    g.beginPath();
    g.ellipse(450, 249, 256, 59, 0, 0, 7);
    g.clip();
    g.fillStyle = RG(g, 430, 236, 20, 270, [0, '#F2B45A'], [0.55, '#CE7A2C'], [1, '#7C3A16']);
    g.fillRect(180, 180, 540, 140);
    // eriste yatagi
    for (let i = 0; i < 120; i++) {
      const x = 250 + hz(i, 1) * 330,
        y = 212 + hz(i, 2) * 66,
        a = hz(i, 3) * 3;
      g.strokeStyle = ['#F8DFA0', '#EBC06C', '#FFF0C4', '#D9A24C'][i % 4];
      g.lineWidth = 4.4;
      g.beginPath();
      g.moveTo(x, y);
      g.bezierCurveTo(
        x + 50 * Math.cos(a),
        y + 16 * Math.sin(a),
        x + 80 * Math.cos(a + 1),
        y + 18 * Math.sin(a + 2),
        x + 110 * Math.cos(a + 0.6),
        y + 20 * Math.sin(a + 1),
      );
      g.stroke();
    }
    for (let i = 0; i < 34; i++) {
      g.fillStyle = '#FFE9A840';
      g.beginPath();
      g.ellipse(210 + hz(i, 7) * 480, 205 + hz(i, 8) * 90, 3 + hz(i, 9) * 9, 1 + hz(i, 9) * 2.6, 0, 0, 7);
      g.fill();
    }
    // et dilimleri
    for (let i = 0; i < 3; i++) {
      const x = 560 + i * 34,
        y = 226 + i * 13;
      g.fillStyle = '#8A3F2C';
      g.beginPath();
      g.ellipse(x, y + 5, 58, 21, 0.12, 0, 7);
      g.fill();
      g.fillStyle = RG(g, x, y, 4, 58, [0, '#E8A584'], [0.5, '#C9745A'], [0.8, '#F3CDB0'], [1, '#9A4A34']);
      g.beginPath();
      g.ellipse(x, y, 58, 20, 0.12, 0, 7);
      g.fill();
      g.strokeStyle = '#FBE4CF';
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(x - 4, y, 34, 10, 0.12, 0.4, 4.4);
      g.stroke();
    }
    // yarim yumurtalar
    for (const [x, y, r] of [
      [330, 262, -0.1],
      [408, 281, 0.08],
    ]) {
      g.fillStyle = '#B98A5E';
      g.beginPath();
      g.ellipse(x, y + 5, 45, 19, r, 0, 7);
      g.fill();
      g.fillStyle = '#FFF8EC';
      g.beginPath();
      g.ellipse(x, y, 44, 18, r, 0, 7);
      g.fill();
      g.fillStyle = RG(g, x - 5, y - 3, 2, 25, [0, '#FFC23E'], [0.7, '#F0891C'], [1, '#D96A10']);
      g.beginPath();
      g.ellipse(x + 2, y, 24, 11, r, 0, 7);
      g.fill();
      g.fillStyle = '#FFFC';
      g.beginPath();
      g.ellipse(x - 7, y - 4, 6, 2, r, 0, 7);
      g.fill();
    }
    for (let i = 0; i < 40; i++) {
      const x = 450 + (hz(i, 11) - 0.5) * 230,
        y = 236 + (hz(i, 12) - 0.5) * 70;
      g.strokeStyle = i % 3 ? '#6FB04A' : '#B7DE7C';
      g.lineWidth = 2.6;
      g.beginPath();
      g.ellipse(x, y, 5.4, 3, hz(i, 13) * 3, 0, 7);
      g.stroke();
    }
    g.restore();
    g.strokeStyle = '#FFFFFF88';
    g.lineWidth = 2.5;
    g.beginPath();
    g.ellipse(450, 239, 276, 71, 0, 2.2, 3.9);
    g.stroke();
    // yosun yapraklari
    for (const [x, a] of [
      [232, -0.22],
      [262, -0.1],
    ]) {
      g.save();
      g.translate(x, 246);
      g.rotate(a);
      g.fillStyle = LG(g, 0, -120, 50, 0, [0, '#2C4A3C'], [0.5, '#14251F'], [1, '#0A1512']);
      g.fillRect(-26, -116, 54, 118);
      g.fillStyle = '#8FC7A01C';
      for (let i = 0; i < 60; i++) g.fillRect(-26 + hz(i, x) * 52, -116 + hz(i, x + 1) * 114, 3 + hz(i, 5) * 8, 1);
      g.fillStyle = '#FFB07A44';
      g.fillRect(26, -116, 2, 118);
      g.restore();
    }
  });
  // arka planda bulanik sehir isiklari
  const BK = Array.from({ length: 46 }, (_, i) => [
    hz(i, 31),
    hz(i, 32) * 0.74,
    14 + hz(i, 33) * 46,
    NEON[(hz(i, 34) * 5) | 0],
    0.16 + hz(i, 35) * 0.34,
  ]);
  const bokeh = mk(900, 560, 0.6, g => {
    g.fillStyle = LG(g, 0, 0, 0, 560, [0, '#0B1027'], [0.7, '#2C2348'], [1, '#3A2234']);
    g.fillRect(0, 0, 900, 560);
    for (const [x, y, r, c, a] of BK) {
      g.globalAlpha = a;
      g.fillStyle = RG(g, x * 900, y * 560, r * 0.5, r, [0, c + 'C0'], [0.86, c + 'FF'], [1, c + '00']);
      g.fillRect(x * 900 - r, y * 560 - r, r * 2, r * 2);
    }
  });
  function dish(c, W, H, t, T) {
    const P = H > W,
      k = Math.max(P ? H / 860 : H / 560, W / (P ? 620 : 900)) * (1.1 + 0.1 * smo(t / 1.5)),
      cx = W / 2,
      cy = H * (P ? 0.6 : 0.62) + (1 - smo(t / 0.7)) * H * 0.1;
    const bk = Math.max(W / 900, H / 560) * 1.2;
    c.drawImage(bokeh(), W / 2 - 450 * bk - t * 16, H / 2 - 280 * bk, 900 * bk, 560 * bk);
    c.save();
    c.translate(cx, cy);
    c.scale(k, k);
    c.translate(-450, -300);
    c.fillStyle = '#160B10';
    c.fillRect(-600, 556, 2100, 600);
    const tb = c.createLinearGradient(0, 400, 0, 560);
    tb.addColorStop(0, '#6B3A2A');
    tb.addColorStop(0.08, '#4A261F');
    tb.addColorStop(1, '#160B10');
    c.fillStyle = tb;
    c.fillRect(-600, 400, 602, 160);
    c.fillRect(898, 400, 700, 160);
    c.drawImage(bowl(), 0, 0, 900, 560);
    // cubuklar eristeyi kaldirir
    const u = smo((t - 0.2) / 0.9),
      x = 470,
      y = 236 - u * 150,
      sw = Math.sin(T * 2.2) * 3;
    if (u > 0.02) {
      c.lineCap = 'round';
      for (let i = 0; i < 26; i++) {
        const o = (i - 13) * 1.9,
          d = hz(i, 41);
        c.strokeStyle = ['#FFE9B4', '#F0C878', '#FFF4D2', '#DDA854'][i % 4];
        c.lineWidth = 3.8;
        c.beginPath();
        c.moveTo(x + o * 0.7, y - 4 + Math.abs(o) * 0.2);
        c.bezierCurveTo(
          x + o * 1.3 + sw,
          y + 50 * u,
          x + o * 1.7 - sw * 0.6 + (d - 0.5) * 10,
          y + 110 * u,
          x + o * 2.3 + (d - 0.5) * 18,
          238 + d * 14,
        );
        c.stroke();
      }
      for (let i = 0; i < 9; i++) {
        c.strokeStyle = i % 2 ? '#FFF0C8' : '#E9BE6C';
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(x - 13 + i * 1.5, y + 8);
        c.quadraticCurveTo(x - 6 + i, y - 13 - i * 0.5, x + 14 - i * 0.8, y + 8);
        c.stroke();
      }
      for (const q of [0, 1]) {
        c.save();
        c.translate(x - 24, y + (q ? 5 : -7));
        c.rotate(-0.34 - (q ? 0.05 : 0));
        c.fillStyle = LG(c, 0, -5, 0, 5, [0, '#E0705A'], [0.4, '#A82F30'], [1, '#4E1218']);
        c.beginPath();
        c.moveTo(0, -2.4);
        c.lineTo(620, -8);
        c.lineTo(620, 8);
        c.lineTo(0, 2.4);
        c.fill();
        c.fillStyle = '#FFC9A888';
        c.fillRect(20, -2.4, 560, 1.2);
        c.restore();
      }
    }
    c.restore();
    puffs(c, cx - 40 * k, cy - 70 * k, k * 2.6, T + 3, 9, 0.42);
    puffs(c, cx + 90 * k, cy - 60 * k, k * 2.2, T * 1.1, 7, 0.34);
    glow(c, cx + W * 0.2, cy - H * 0.5, H * 0.8, '#FF9A4E', 0.3);
    c.fillStyle = LG(c, 0, H * 0.6, 0, H, [0, '#0A061000'], [1, '#0A0610D0']);
    c.fillRect(0, H * 0.6, W, H * 0.4);
  }

  prep(sky, far.body, mid.body, mid.neon, near.body, near.neon, bar, barNeon, lantern, boat, steam, bokeh, bowl);
  const CUT1 = 2.15,
    CUT2 = 3.7;
  return () => {
    let T = 3,
      mx = 0,
      buf = null,
      bg = null;
    const DR = Array.from({ length: 170 }, (_, i) => [hz(i, 51), hz(i, 52), 0.5 + hz(i, 53) * 0.8]),
      RP = Array.from({ length: 26 }, (_, i) => [hz(i, 61), hz(i, 62), hz(i, 63)]);
    // L: isiklarin yanma orani 0..1, cam: ileri kayma 0..1
    const city = (c, W, H, p, L, cam, bx) => {
      const full = p.mode === 'full',
        card = p.mode === 'card',
        port = H > W,
        k = H / 600,
        WL = H * (card ? 0.64 : full ? (port ? 0.7 : 0.735) : 0.74),
        q = full ? 1 : 1.5,
        bw = Math.ceil(W * q),
        bh = Math.ceil(WL * q);
      if (!buf || buf.width !== bw || buf.height !== bh) {
        buf = CV(bw, bh);
        bg = buf.getContext('2d');
      }
      const g = bg;
      g.setTransform(q, 0, 0, q, 0, 0);
      g.globalAlpha = 1;
      g.drawImage(sky(), 0, 0, W, WL);
      glow(g, W * 0.62, WL, H * 0.62, '#FF8A6A', 0.24 + 0.2 * L);
      // ucan araclar
      g.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 7; i++) {
        const s = i % 2 ? 1 : -1,
          x = ((((hz(i, 71) + s * T * (0.012 + 0.012 * hz(i, 72))) % 1) + 1) % 1) * W * 1.1 - W * 0.05,
          y = WL * (0.12 + 0.4 * hz(i, 73)) + Math.sin(T * 0.4 + i) * 3 * k;
        g.fillStyle = s > 0 ? '#FF6A5A' : '#CFE6FF';
        g.globalAlpha = 0.8;
        g.fillRect(x, y, 3 * k, 1.4 * k);
        g.globalAlpha = 0.25;
        g.fillRect(x - s * 16 * k, y + 0.3 * k, 16 * k * s, 0.8 * k);
      }
      g.globalCompositeOperation = 'source-over';
      g.globalAlpha = 1;
      const pan = T * 3 + mx * 30,
        lay = (o, sp, s, off, lo) => {
          const w = TW * s * k,
            h = LH * s * k,
            z = -((((pan * sp + off) * k) % w) + w) % w;
          for (let x = z; x < W; x += w - 0.5) {
            g.drawImage(o.body(), x, WL - h + 2, w, h);
            if (o.neon) {
              const a = cl1(L * 3 - lo);
              if (a > 0) {
                const fl =
                  a < 1
                    ? hz(Math.floor(T * 22), lo) > 0.45
                      ? a
                      : a * 0.15
                    : 0.9 + 0.1 * Math.sin(T * 7 + lo * 9) * (hz(Math.floor(T * 3), 5) > 0.8 ? 1 : 0.1);
                g.save();
                g.globalCompositeOperation = 'lighter';
                g.globalAlpha = fl;
                g.drawImage(o.neon(), x, WL - h + 2, w, h);
                g.restore();
              }
            }
          }
        };
      const z = 1 + cam * 0.5;
      const zoom = (f, s) => {
        g.save();
        g.translate(W * 0.5, WL);
        g.scale(1 + (z - 1) * s, 1 + (z - 1) * s);
        g.translate(-W * 0.5, -WL);
        f();
        g.restore();
      };
      const hz1 = (a, y, col) => {
        g.fillStyle = LG(g, 0, WL - y * k, 0, WL, [0, col + '00'], [1, col + a]);
        g.fillRect(-W, WL - y * k, W * 3, y * k + 2);
      };
      zoom(() => lay(far, 0.15, 0.94, 200, 0), 0.35);
      hz1('A0', 210, '#B06A7C');
      zoom(() => lay(mid, 0.35, 1, 620, 0.4), 0.7);
      hz1('90', 150, '#5A4A7C');
      zoom(() => lay(near, 0.6, 1, port ? 260 : 130, 1), 1);
      hz1('80', 70, '#2A2C54');
      // tezgah
      const s = k * (card ? 1.02 : full ? (port ? 1.08 : 1.34) : 1.12),
        fx = W * (card ? 0.5 : full ? (port ? 0.5 : 0.6) : 0.735),
        bX = fx - 230 * s - mx * 14 * k,
        bY = WL - 303 * s;
      zoom(() => {
        if ((!port && !card) || W > 460 * s) {
          g.fillStyle = LG(g, 0, bY + 262 * s, 0, bY + 330 * s, [0, '#3C4362'], [0.07, '#20263F'], [1, '#0B0F1F']);
          g.fillRect(fx + 200 * s, bY + 262 * s, W, 43 * s);
          if (full || card) g.fillRect(-W, bY + 262 * s, W + fx - 200 * s, 43 * s);
          g.fillStyle = '#0B0F1F88';
          for (let x = fx + (port ? -400 : card ? -300 : 225) * s; x < W * 1.3; x += 38 * s)
            g.fillRect(x, bY + 270 * s, 1.5 * s, 35 * s);
        }
        g.drawImage(bar(), bX, bY, 460 * s, 400 * s);
        const a = cl1(L * 3 - 0.3),
          f = hz(Math.floor(T * 2.2), 9) > 0.93 && hz(Math.floor(T * 26), 3) > 0.5 ? 0.35 : 1;
        if (L < 1) {
          g.fillStyle = `rgba(6,9,22,${0.62 * (1 - cl1(L * 2.5))})`;
          g.fillRect(bX + 36 * s, bY, 396 * s, 262 * s);
        }
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.globalAlpha = a * f;
        g.drawImage(barNeon(), bX, bY, 460 * s, 400 * s);
        g.restore();
        glow(g, bX + 234 * s, bY + 30 * s, 95 * s, PK, 0.34 * a * f);
        glow(g, bX + 230 * s, bY + 165 * s, 230 * s, '#FF9A4E', 0.42 * cl1(L * 2.5));
        for (let i = 0; i < 6; i++) {
          const x = bX + (62 + i * 67) * s,
            y = bY + 112 * s,
            r = Math.sin(T * 1.5 + i * 1.3) * 0.07;
          g.save();
          g.translate(x, y);
          g.rotate(r);
          g.drawImage(lantern(), -13 * s, -2 * s, 26 * s, 35 * s);
          g.restore();
          glow(g, x, y + 15 * s, 34 * s, '#FF9448', 0.5 * cl1(L * 2.5));
        }
        puffs(g, bX + 309 * s, bY + 190 * s, s * 0.8, T, 6, 0.3);
        glow(g, bX + 417 * s, bY + 199 * s, 40 * s, '#FFDFA0', 0.7 * cl1(L * 2.5));
      }, 1);
      // su: ters goruntu, yatay seritlerle dalgalanir
      c.save();
      c.drawImage(buf, 0, 0, bw, bh, 0, 0, W, WL);
      c.fillStyle = '#080C1C';
      c.fillRect(0, WL, W, H - WL);
      const wh = H - WL,
        n = card ? 26 : Math.min(64, Math.ceil(wh / 4)),
        sh = wh / n;
      c.globalAlpha = 0.82;
      for (let i = 0; i < n; i++) {
        const d = (i + 0.5) / n,
          sy = bh - ((i + 1) / n) * Math.min(bh, wh * 1.5 * q),
          amp = (1 + d * 9) * k,
          dx = Math.sin(T * 2.1 + i * 0.9) * amp * 0.55 + Math.sin(T * 3.3 - i * 0.37) * amp * 0.45,
          sx = 1 + d * 0.06;
        c.save();
        c.translate(0, WL + (i + 1) * sh + 0.4);
        c.scale(1, -1);
        c.drawImage(
          buf,
          0,
          Math.max(0, sy),
          bw,
          Math.max(1, Math.min(bh, wh * 1.5 * q) / n),
          W / 2 - (W * sx) / 2 + dx,
          0,
          W * sx,
          sh + 0.8,
        );
        c.restore();
      }
      c.globalAlpha = 1;
      c.fillStyle = LG(c, 0, WL, 0, H, [0, '#0A0F2440'], [0.5, '#0A0F2470'], [1, '#060916D8']);
      c.fillRect(0, WL, W, wh);
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < (card ? 14 : 40); i++) {
        const y = WL + Math.pow(hz(i, 81), 1.4) * wh,
          x = ((((hz(i, 82) + T * 0.01 * (hz(i, 83) - 0.5)) % 1) + 1) % 1) * W,
          w = (14 + hz(i, 84) * 60) * k * (0.4 + (y - WL) / wh);
        c.fillStyle = ['#FF9C6A', '#FF7AA8', '#7FD8E0'][i % 3];
        c.globalAlpha = 0.1 + 0.13 * Math.sin(T * 2 + i * 2.4);
        if (c.globalAlpha > 0) c.fillRect(x, y, w, 1.1 * k);
      }
      c.restore();
      // yagmur halkalari
      c.save();
      c.strokeStyle = '#BFD4FF';
      c.lineWidth = 0.8 * k;
      for (let i = 0; i < (card ? 8 : RP.length); i++) {
        const [a, b, d] = RP[i],
          u = (T * 0.9 + d) % 1,
          cyc = Math.floor(T * 0.9 + d),
          x = hz(i, (cyc % 97) + 3) * W,
          y = WL + (0.08 + 0.9 * b) * wh,
          r = (2 + u * 13) * k * (0.4 + b);
        c.globalAlpha = (1 - u) * 0.3;
        c.beginPath();
        c.ellipse(x, y, r, r * 0.28, 0, 0, 7);
        c.stroke();
      }
      c.restore();
      // tekne
      if (bx !== null) {
        const bs = k * (card ? 0.62 : full ? (port ? 0.95 : 1.25) : 0.85),
          x = bx === undefined ? W * 1.15 - ((T * 9 * k + W * 0.5) % (W * 1.5)) : bx * W,
          y = WL + wh * (card ? 0.5 : full ? 0.42 : 0.46) + Math.sin(T * 1.6) * 1.6 * k,
          w = 260 * bs,
          h = 110 * bs;
        c.save();
        c.translate(x, y);
        c.rotate(Math.sin(T * 1.2) * 0.008);
        c.save();
        c.globalAlpha = 0.34;
        c.scale(1, -0.7);
        c.drawImage(boat(), 0, -h * 0.08, w, h);
        c.restore();
        c.drawImage(boat(), 0, -h * 0.84, w, h);
        c.restore();
        glow(c, x + 135 * bs, y - 46 * bs, 80 * bs, '#FFB060', 0.4);
        c.save();
        c.strokeStyle = '#D8E4FF';
        c.globalAlpha = 0.28;
        c.lineWidth = 1.2 * k;
        c.beginPath();
        c.moveTo(x + 30 * bs, y + 10 * bs);
        c.quadraticCurveTo(x + 150 * bs, y + 17 * bs, x + 320 * bs, y + 11 * bs);
        c.moveTo(x + 60 * bs, y + 15 * bs);
        c.quadraticCurveTo(x + 180 * bs, y + 24 * bs, x + 300 * bs, y + 19 * bs);
        c.stroke();
        c.restore();
      }
    };
    const rain = (c, W, H, n, a) => {
      const k = Math.max(H, W * 0.5) / 600;
      c.save();
      c.lineCap = 'round';
      for (let j = 0; j < 2; j++) {
        c.strokeStyle = j ? '#E6EEFF' : '#9DB4E6';
        c.globalAlpha = a * (j ? 0.34 : 0.22);
        c.lineWidth = (j ? 1.1 : 0.7) * k;
        c.beginPath();
        for (let i = j; i < n; i += 2) {
          const [x, y, s] = DR[i],
            Y = ((y + T * (1.1 + s * 0.9)) % 1) * H * 1.2 - H * 0.1,
            X = ((((x - T * 0.06 * s) % 1) + 1) % 1) * W * 1.1;
          c.moveTo(X, Y);
          c.lineTo(X - 3.5 * s * k, Y + (j ? 24 : 15) * s * k);
        }
        c.stroke();
      }
      c.restore();
    };
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      if (p.mode !== 'full') {
        city(c, W, H, p, 1, 0, p.mode === 'card' ? null : undefined);
        rain(c, W, H, p.mode === 'card' ? 46 : 110, 0.9);
        if (p.mode === 'hero') {
          c.fillStyle = LG(c, 0, 0, W * 0.62, 0, [0, '#090D1EE6'], [0.55, '#090D1E8C'], [1, '#090D1E00']);
          c.fillRect(0, 0, W, H);
        }
        return;
      }
      const t = p.t;
      if (t < CUT1) {
        city(c, W, H, p, smo((t - 0.35) / 1.5), 0.72 - 0.5 * smo(t / CUT1), 1.02 - t * 0.3);
        rain(c, W, H, 170, 1);
        veil(c, W, H, 1 - t / 0.55, '#050816');
        veil(c, W, H, (t - CUT1 + 0.16) / 0.16, '#FFD9A8');
      } else if (t < CUT2) {
        dish(c, W, H, t - CUT1, T);
        veil(c, W, H, 1 - (t - CUT1) / 0.28, '#FFD9A8');
        veil(c, W, H, (t - CUT2 + 0.12) / 0.12, '#FFE3EC');
      } else {
        const u = t - CUT2;
        city(c, W, H, p, 1, 0.16 * (1 - smo(u / 1.6)), null);
        rain(c, W, H, 170, 1);
        veil(c, W, H, 1 - u / 0.4, '#FFC4D8');
        c.globalAlpha = smo(u / 0.5);
        c.fillStyle = LG(
          c,
          0,
          0,
          0,
          H,
          [0, '#070A1A90'],
          [0.3, '#070A1A30'],
          [0.6, '#070A1A30'],
          [0.78, '#070A1AA8'],
          [1, '#070A1AC0'],
        );
        c.fillRect(0, 0, W, H);
        c.globalAlpha = 1;
      }
      film(c, W, H, 0.7);
    };
  };
})();
