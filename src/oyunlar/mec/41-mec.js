// ==== Mirror's Edge Catalyst paketi (oyunlar/Mec.cs ile ayni komut adlari)
Object.assign(T, {
  n_mrun: ['Hileler', 'Cheats', 'Cheats'],
  mhp: ['Sınırsız can', 'Unlimited health', 'Onbeperkte gezondheid'],
  mhpd: ['Canın hep dolu kalır', 'Your health stays full', 'Je gezondheid blijft vol'],
  mfocus: ['Sınırsız Focus', 'Unlimited Focus', 'Onbeperkte Focus'],
  mfocusd: ['Focus hiç düşmez', 'Focus never drops', 'Focus zakt nooit'],
  m_hp: ['Can', 'Health', 'Gezondheid'],
  m_focus: ['Focus', 'Focus', 'Focus'],
  m_earned: ['Kazanılan XP', 'XP earned', 'Verdiende XP'],
  m_spent: ['Harcanan XP', 'XP spent', 'Gebruikte XP'],
  m_height: ['Yükseklik', 'Height', 'Hoogte'],
  m_tp: ['Işınlanma', 'Teleport', 'Teleporteren'],
  m_save: ['Konumu kaydet', 'Save position', 'Positie opslaan'],
  m_goto: ['Kayıtlı yere git', 'Go to saved spot', 'Naar opgeslagen plek'],
  m_up: ['5 m yukarı', '5 m up', '5 m omhoog'],
  m_undo: ['Geri al', 'Undo', 'Ongedaan maken'],
  m_at: ['Kayıtlı yer: {0}', 'Saved spot: {0}', 'Opgeslagen plek: {0}'],
  m_none: ['Kayıtlı yer yok', 'No saved spot yet', 'Nog geen plek opgeslagen'],
  m_xpt: ['XP ekle', 'Add XP', 'XP geven'],
  m_xpd: [
    'Menüde görünmesi için checkpoint yükle. Üst sınır {0} XP.',
    'Reload a checkpoint to see it in the menu. The limit is {0} XP.',
    'Laad een checkpoint om het in het menu te zien. De limiet is {0} XP.',
  ],
  m_find: ['XP aranıyor…', 'Looking for your XP…', 'XP wordt gezocht…'],
  r_m_saved: ['Konum kaydedildi', 'Position saved', 'Positie opgeslagen'],
  r_m_moved: ['Işınlandın', 'Teleported', 'Geteleporteerd'],
  r_m_nopos: [
    'Konum okunamadı. Menüde ya da yükleme ekranında olabilirsin',
    'Could not read your position. You may be in a menu or loading screen',
    'Positie niet gelezen. Misschien zit je in een menu of laadscherm',
  ],
  r_m_nosave: ['Önce konum kaydet', 'Save a position first', 'Sla eerst een positie op'],
  r_m_noback: [
    'Geri alınacak ışınlanma yok',
    'There is no teleport to undo',
    'Er is geen teleport om ongedaan te maken',
  ],
  r_m_notook: [
    'Işınlanma tutmadı, tekrar dene',
    'The teleport did not take, try again',
    'Teleporteren lukte niet, probeer het opnieuw',
  ],
  r_m_xp: [
    'XP: {1} → {2}. Menüde görmek için checkpoint yükle',
    'XP: {1} → {2}. Reload a checkpoint to see it in the menu',
    'XP: {1} → {2}. Laad een checkpoint om het in het menu te zien',
  ],
  r_m_xpmax: ['XP zaten üst sınırda', 'XP is already at the limit', 'XP zit al op de limiet'],
  r_m_noxp: [
    'XP henüz bulunamadı, birkaç saniye sonra tekrar dene',
    'XP not found yet, try again in a few seconds',
    'XP nog niet gevonden, probeer het zo opnieuw',
  ],
});
Object.assign(I, {
  mrun: '<circle cx="14.500" cy="4" r="2"/><path d="M6 9l4-2 4 2-2 5 4 2v5M12 14l-3 3-5 .5M14 9l2 3 3 .5"/>',
  mhp: '<path d="M12 20S4 15 4 9a4 4 0 018-1.500A4 4 0 0120 9c0 6-8 11-8 11zM12 10v5M9.500 12.500h5"/>',
  mfocus: '<path d="M3 8h9M3 12h13M3 16h7M14 6l7 6-7 6"/>',
});
$('#hud').insertAdjacentHTML(
  'beforeend',
  '<div class="h g-mec"><div class="mh"><div><div class="cap" data-t="m_hp"></div><div class="v"><span id="mv">–</span><small id="mvx"></small></div><div class="mbar r"><i id="mvb"></i></div></div><div><div class="mfl"><span class="cap" data-t="m_focus"></span><b id="mf">–</b></div><div class="mbar" style="margin-top:3px"><i id="mfb"></i></div></div><div class="mst"><div><b id="mxg">–</b><span class="cap" data-t="m_earned"></span></div><div><b id="mxu">–</b><span class="cap" data-t="m_spent"></span></div><div><b id="mhe">–</b><span class="cap" data-t="m_height"></span></div></div></div></div>',
);
$('#view').insertAdjacentHTML(
  'beforeend',
  '<section id="s-mrun"><div class="grid" id="mtiles"></div><div class="two"><div class="card in" style="--n:3"><h2 data-t="m_tp"></h2><div class="mtp">' +
    [
      ['save', 'F5'],
      ['goto', 'F6'],
      ['up', 'F7'],
      ['undo', 'F8'],
    ]
      .map(
        ([k, f]) =>
          `<button class="btn" id="m-${k}"><span data-t="m_${k}"></span><span class="key pc-only">${f}</span></button>`,
      )
      .join('') +
    '</div><p id="msaved" style="margin-top:12px"></p></div><div class="card in" style="--n:4"><div class="row" style="margin-bottom:12px"><h2 style="margin:0" data-t="m_xpt"></h2><span class="key pc-only">F11</span></div><div class="row"><input class="num" id="amxp" inputmode="numeric" data-max="29000" value="1000"><button class="btn p" id="bmxp" data-t="add"></button></div><div class="chips" id="mxpc"></div><p id="mxpd" style="margin-top:12px"></p></div></div></section>',
);
tiles('#mtiles', [
  ['mhp', 'F9'],
  ['mfocus', 'F10'],
]);
wire($('#amxp'));
[500, 1000, 5000, 10000].forEach(v => {
  const b = document.createElement('button');
  b.dataset.v = v;
  b.onclick = () => put($('#amxp'), v);
  $('#mxpc').append(b);
});
const mtp = k => run('m' + k, 0, t('m_' + k), $('#m-' + k)),
  mxp = () => run('mxp', val($('#amxp')), 'XP', $('#bmxp'));
['save', 'goto', 'up', 'undo'].forEach(k => ($('#m-' + k).onclick = () => mtp(k)));
$('#bmxp').onclick = mxp;
// ---- sahne: kirmizi izin uzunlugu can, tempo ve hiz cizgileri Focus
// kosucu: eklem acilari derece, 0 asagi, + ileri. Olculer 33 birimlik insan boyuna gore (uyluk 8, baldir 8, govde 9.6)
const RUN = (() => {
  const D = Math.PI / 180,
    ST = 48,
    DU = 0.3,
    si = a => Math.sin(a * D),
    co = a => Math.cos(a * D);
  // anahtarlar arasi Hermite: hicbir pozda durmadan akar; uclarda verilen hizla birlesir
  const spline = (K, m0, m1) => {
    const n = K.length,
      M = K.map((k, i) => {
        if (!i && m0) return m0;
        if (i === n - 1 && m1) return m1;
        const a = K[Math.max(0, i - 1)],
          b = K[Math.min(n - 1, i + 1)];
        if (!i || i === n - 1) return k[1].map((v, j) => (b[1][j] - a[1][j]) / (b[0] - a[0]));
        const h0 = k[0] - a[0],
          h1 = b[0] - k[0];
        return k[1].map((v, j) => {
          const d0 = (v - a[1][j]) / h0,
            d1 = (b[1][j] - v) / h1;
          return (d0 * h1 + d1 * h0) / (h0 + h1);
        });
      });
    return q => {
      let i = 0;
      while (i < n - 2 && q > K[i + 1][0]) i++;
      const [a, A] = K[i],
        [b, B] = K[i + 1],
        h = b - a,
        t = Math.max(0, Math.min(1, (q - a) / h)),
        t2 = t * t,
        t3 = t2 * t;
      return A.map(
        (v, j) =>
          v * (2 * t3 - 3 * t2 + 1) +
          M[i][j] * h * (t3 - 2 * t2 + t) +
          B[j] * (3 * t2 - 2 * t3) +
          M[i + 1][j] * h * (t3 - t2),
      );
    };
  };
  const ik = (x, y, a, b, s) => {
    const d = Math.max(0.5, Math.min(a + b - 0.04, Math.hypot(x, y))),
      t = Math.atan2(x, y) / D,
      A = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))) / D,
      B = Math.acos(Math.max(-1, Math.min(1, (b * b + d * d - a * a) / (2 * b * d)))) / D;
    return [t + s * A, t - s * B];
  };
  const hipK = spline(
      [
        [0, [15.9]],
        [0.13, [15.1]],
        [0.3, [16.2]],
        [0.4, [16.8]],
        [0.5, [15.9]],
      ],
      [-11],
      [-11],
    ),
    footK = spline([
      [0, [76]],
      [0.07, [68]],
      [0.17, [62]],
      [0.3, [27]],
    ]);
  const stance = (f, dip) => {
    const ft = footK(f)[0],
      hy = hipK(f)[0] - dip,
      bx = 8.1 - ST * f,
      [t, k] = ik(bx - 3.8 * si(ft), hy - 3.8 * co(ft), 8, 8, 1);
    return [t, k, ft];
  };
  const d3 = (a, b, h) => a.map((v, i) => (b[i] - v) / h),
    A0 = stance(0, 0),
    A1 = stance(DU, 0);
  const swing = spline(
    [
      [DU, A1],
      [0.39, [-17, -86, -38]],
      [0.5, [8, -103, -48]],
      [0.62, [42, -78, -14]],
      [0.74, [64, -18, 48]],
      [0.85, [60, 24, 94]],
      [0.94, [45, 15, 88]],
      [1, A0],
    ],
    d3(stance(DU - 0.02, 0), A1, 0.02),
    d3(A0, stance(0.02, 0), 0.02),
  );
  const leg = (f, dip) => {
    f = ((f % 1) + 1) % 1;
    return f < DU ? stance(f, dip) : swing(f);
  };
  const arm = f => {
    const c = Math.cos(6.283 * (f - 0.76));
    const u = -13 - 43 * c;
    return [u, u + 93 - 17 * c];
  };
  // kosu pozu: [x,y,govde,bel,kafa,takla, bacak1 uyluk/baldir/ayak, bacak2, kol1 ust/alt, kol2]
  const run = (f, dip = 0) => [
    0,
    hipK(((f % 0.5) + 0.5) % 0.5)[0] - dip,
    13 + 2 * Math.sin(12.566 * f + 0.6) + dip * 5,
    5,
    7,
    0,
    ...leg(f, dip),
    ...leg(f + 0.5, 0),
    ...arm(f),
    ...arm(f + 0.5),
  ];
  // hareketler: T sure, L yol, K pozlar (x ve y: kalcanin yeri), pin: elin dunyada tuttugu nokta [q0,q1,x,y]
  const MV = {
    slide: {
      T: 0.86,
      L: 86,
      K: [
        [0.17, [15, 11.5, -8, 8, 8, 0, 78, 60, 122, 12, -62, -5, -55, 10, 45, 100]],
        [0.3, [26.5, 4.2, -44, 16, 26, 0, 87, 80, 150, 112, 30, 92, -72, -30, 62, 112]],
        [0.48, [42, 3, -54, 20, 34, 0, 89, 86, 156, 119, 36, 100, -66, -34, 74, 122]],
        [0.64, [55.5, 3.4, -44, 20, 28, 0, 88, 82, 152, 118, 30, 96, -60, -30, 70, 118]],
        [0.8, [69, 8.6, 8, 14, 10, 0, 84, 14, 84, 88, -34, 58, -30, 30, 35, 95]],
        [0.91, [78.5, 13.8, 20, 8, 6, 0, 66, 8, 84, 20, -58, 2, -48, 20, 32, 128]],
      ],
    },
    vault: {
      T: 0.62,
      L: 62,
      pin: [[0.3, 0.56, 34, 17.6]],
      K: [
        [0.16, [10, 19.2, 32, 8, -4, 0, 38, -42, 20, -26, -62, -10, 50, 96, 74, 104]],
        [0.32, [20.5, 23.4, 62, 10, -22, 0, 50, -62, -8, -4, -84, -30, 66, 52, 72, 56]],
        [0.48, [30.5, 25.2, 66, 16, -24, 0, 92, -52, 2, 74, -64, -10, 22, 10, 26, 14]],
        [0.64, [40.5, 23.6, 40, 14, -8, 0, 106, -2, 62, 88, -24, 40, -42, -16, -36, -8]],
        [0.82, [51.5, 19.6, 14, 8, 4, 0, 74, 34, 104, 30, -46, 16, -50, 10, 12, 84]],
      ],
    },
    leap: {
      T: 0.6,
      L: 60,
      ap: 8,
      K: [
        [0.2, 0, [8, 6, 6, 0, 84, 6, 74, -36, -62, -14, -62, -10, 48, 118]],
        [0.45, 0, [6, 4, 6, 0, 86, 50, 118, -44, -74, -30, -84, -46, 78, 112]],
        [0.72, 0, [14, 6, 2, 0, 68, 42, 110, -30, -92, -42, -70, -28, 62, 104]],
      ],
    },
    flip: {
      T: 0.82,
      L: 82,
      ap: 17,
      K: [
        [0.13, 0, [14, 0, 4, 0, 62, -20, 48, -14, -50, 0, 96, 138, 112, 148]],
        [0.3, 0, [44, 26, 26, 78, 108, -18, 48, 98, -26, 40, 62, 82, 58, 78]],
        [0.48, 0, [54, 34, 32, 180, 124, -24, 40, 118, -30, 34, 48, 74, 44, 70]],
        [0.66, 0, [46, 28, 26, 284, 114, -14, 50, 104, -22, 42, 52, 80, 46, 74]],
        [0.83, 0, [22, 8, 6, 344, 72, 26, 98, 34, -40, 22, -38, 20, 50, 96]],
      ],
    },
    ledge: {
      T: 1.6,
      L: 56,
      sw: 1,
      pin: [[0.24, 0.8, 31.4, 40.4]],
      K: [
        [0.12, [19, 23.4, 10, -4, -8, 0, 72, 10, 78, -18, -58, -8, 128, 150, 150, 164]],
        [0.235, [25, 21.2, 2, -4, -12, 0, 46, 6, 70, 16, -26, 36, 158, 168, 166, 172]],
        [0.35, [23.2, 18.2, -4, -4, -14, 0, 44, 2, 58, 22, -22, 30, 168, 174, 172, 176]],
        [0.48, [23.4, 23.6, 6, 4, -14, 0, 70, -8, 52, 12, -30, 28, 150, 170, 150, 172]],
        [0.61, [24.2, 34.5, 34, 14, -16, 0, 62, -22, 42, 26, -40, 18, 60, 120, 60, 120]],
        [0.73, [25.6, 45.2, 52, 16, -18, 0, 112, -18, 56, 8, -34, 20, 30, 10, 32, 12]],
        [0.85, [31.6, 50.4, 44, 12, -12, 0, 84, -22, 60, 4, -66, -8, 6, 8, -14, 20]],
        [0.93, [41.5, 54.6, 26, 8, -2, 0, 34, -26, 48, 48, -52, 12, 24, 100, -44, 20]],
      ],
    },
    drop: {
      T: 1.5,
      L: 126,
      roll: [0.5, 0.82],
      K: [
        [0.12, [18, 20.4, 8, 0, 4, 0, 58, 0, 66, -14, -56, -6, 96, 136, -96, -128]],
        [0.26, [39, 10, 4, -2, 6, 0, 52, 6, 70, 12, -38, 26, 112, 150, -104, -140]],
        [0.38, [57, -14, 12, 4, 2, 0, 34, 8, 78, 18, -12, 56, 82, 112, -70, -40]],
        [0.425, [63.8, -25.4, 26, 10, 2, 0, 40, -8, 66, 28, -22, 50, 70, 92, 20, 56]],
        [0.49, [73, -32, 62, 26, 10, 10, 98, -34, 42, 88, -42, 34, 66, 66, 56, 60]],
        [0.57, [82, -34.4, 64, 40, 34, 110, 122, -28, 40, 116, -34, 34, 56, 74, 50, 70]],
        [0.66, [91.5, -34.8, 64, 42, 36, 215, 126, -28, 40, 120, -34, 34, 52, 74, 46, 70]],
        [0.76, [101, -34.4, 60, 34, 24, 315, 118, -30, 42, 104, -40, 32, 56, 76, 40, 64]],
        [0.84, [108.5, -31, 44, 20, 6, 360, 102, -24, 54, 62, -48, 20, 40, 80, 10, 50]],
        [0.92, [116.6, -26, 28, 10, 4, 360, 72, 2, 78, 2, -62, -4, -20, 50, 30, 110]],
      ],
    },
  };
  const DH = { flip: -8, ledge: 40, leap: -6, drop: -40 },
    mul = (a, k) => a.map(v => v * k);
  const build = (t, dh) => {
    const m = MV[t],
      { T, L } = m,
      V = 100 * T,
      vp = V / ST,
      s = run(DU - 0.5),
      e = run(m.sw ? 0.5 : 0),
      e2 = run(m.sw ? 0.52 : 0.02),
      s0 = run(DU - 0.52),
      at = q => [L * q, 16.2 + (dh + 15.9 - 16.2) * q + m.ap * 4 * q * (1 - q)];
    s[0] = 0;
    e[0] = L;
    e[1] += dh;
    e2[1] += dh;
    const m0 = mul(d3(s0, s, 0.02), vp),
      m1 = mul(d3(e, e2, 0.02), vp);
    m0[0] = m1[0] = V;
    if (m.ap) {
      m0[1] = dh + 4 * m.ap;
      m1[1] = dh - 4 * m.ap;
    }
    if (t === 'flip' || t === 'drop') e[5] = 360;
    m0[5] = m1[5] = 0;
    return spline([[0, s], ...m.K.map(k => (m.ap ? [k[0], [...at(k[0]), ...k[2]]] : k)), [1, e]], m0, m1);
  };
  // parkur: kosu parcalari her zaman yere basistan itise kadar surer, boylece ayaklar kaymaz
  const segs = [],
    near = [];
  {
    let u = 0,
      h = 0,
      st = 0,
      dip = 0;
    const go = n => {
      const l = ST * (DU + n / 2);
      segs.push({ t: '', u0: u, u1: u + l, h, dip });
      u += l;
      dip = 0;
    };
    for (const [n, t, d] of [
      [1, 'slide'],
      [1, 'flip', -8],
      [1, 'ledge', 40],
      [2, 'vault'],
      [1, 'leap', -6],
      [2, 'slide'],
      [1, 'drop', -40],
      [2, 'vault'],
      [1, 'wall', 6],
      [2, 'slide'],
      [1, 'leap', 8],
      [1, 'vault'],
    ]) {
      go(n);
      if (t === 'wall') {
        const l = ST * 2.2;
        segs.push({ t, u0: u, u1: u + l, h, dh: d, w: 1 });
        near.push({ x: st, w: u - 2 - st, h, wall: l + 4 });
        u += l;
        st = u + 2;
        h += d;
        dip = 2.4;
        continue;
      }
      const m = MV[t],
        sg = { t, u0: u, u1: u + m.L, h, dh: d || 0, m, f: build(t, d || 0) };
      segs.push(sg);
      if (d) {
        const E = t === 'ledge' ? 30 : t === 'drop' ? 54 : m.L + 2;
        near.push({ x: st, w: u - 2 - st, h });
        st = u + E;
        dip = t === 'flip' ? 3.6 : t === 'leap' ? 2.4 : 0;
      } else near.push({ prop: t, x: u, h });
      u += m.L;
      h += d || 0;
    }
    go(1);
    near.push({ x: st, w: u - st, h, join: 1 });
    near.len = segs.len = u;
  }
  const seg = u => {
    const n = Math.floor(u / segs.len),
      U = u - n * segs.len;
    let i = 0;
    while (i < segs.length - 1 && U >= segs[i].u1) i++;
    return [segs[i], U - segs[i].u0, n * segs.len + segs[i].u0];
  };
  const bump = (z, h, p) => h * Math.pow(Math.max(0, Math.sin(Math.PI * z)), p || 1);
  // rehber cizgi: ayaklarin gectigi yol
  const line = u => {
    const [s, x] = seg(u),
      m = s.m,
      z = x / (s.u1 - s.u0),
      S = v => ((v = Math.max(0, Math.min(1, v))), v * v * (3 - 2 * v));
    if (!s.t || s.t === 'slide') return s.h;
    if (s.w) return s.h + s.dh * z + bump(z, 17, 0.8);
    if (m.ap) return s.h + s.dh * z + m.ap * 4 * z * (1 - z);
    if (s.t === 'vault') return s.h + bump(S((x - 4) / (m.L - 8)), 19.5);
    if (s.t === 'ledge') return s.h + 40 * S((x - 4) / 27) + bump((x - 20) / 30, 1.5);
    const q = Math.min(1, x / 62);
    return s.h + 14 * q - 54 * q * q;
  };
  const pose = u => {
    const [s, x, b] = seg(u);
    if (!s.t || s.w) {
      const f = s.w ? DU + 0.5 + x / ST : x / ST,
        z = x / (s.u1 - s.u0),
        g = s.w ? s.dh * z + bump(z, 17, 0.8) : 0,
        P = run(f, s.dip && x < ST * DU ? s.dip * Math.sin((Math.PI * x) / (ST * DU)) : 0);
      if (s.w) P[2] -= 9 * Math.sin(Math.PI * z);
      return { P, x: u, y: s.h + g, t: s.t };
    }
    const q = x / s.m.L,
      P = s.f(q);
    return { P, x: b + P[0], y: s.h, t: s.t, q, s, b };
  };
  // iskelet: kalca merkezli ekran noktalari (y asagi)
  const bones = u => {
    const o = pose(u),
      P = o.P,
      H = [0, 0],
      v = (p, a, l) => [p[0] + si(a) * l, p[1] + co(a) * l],
      up = (p, a, l) => [p[0] + si(a) * l, p[1] - co(a) * l];
    const j = { H };
    j.M = up(H, P[2], 4.6);
    j.S = up(j.M, P[2] + P[3], 5);
    j.N = up(j.S, P[2] + P[3] + P[4] * 0.5, 2.3);
    j.C = up(j.N, P[2] + P[3] + P[4], 2.5);
    j.ca = P[2] + P[3] + P[4];
    for (const [n, i] of [
      ['1', 6],
      ['2', 9],
    ]) {
      const k = v(H, P[i], 8),
        a = v(k, P[i + 1], 8);
      j['K' + n] = k;
      j['A' + n] = a;
      j['B' + n] = v(a, P[i + 2], 3.8);
      j['f' + n] = P[i + 2];
    }
    let hx = o.x,
      hy = o.y + P[1];
    for (const [n, i, dx] of [
      ['1', 12, -0.7],
      ['2', 14, 0.9],
    ]) {
      let a = P[i],
        b = P[i + 1];
      if (o.s && o.s.m.pin)
        for (const [q0, q1, px, py] of o.s.m.pin) {
          const w = sm1((o.q - q0 + 0.07) / 0.07) * sm1((q1 + 0.08 - o.q) / 0.08);
          if (w > 0) {
            const [c, d] = ik(o.b + px + dx - hx - j.S[0], hy - (o.y + py) - j.S[1], 6, 6.6, -1);
            const nr = (t, r) => {
              while (t - r > 180) t -= 360;
              while (t - r < -180) t += 360;
              return t;
            };
            a += (nr(c, a) - a) * w;
            b += (nr(d, b) - b) * w;
          }
        }
      const e = v(j.S, a, 6);
      j['E' + n] = e;
      j['W' + n] = v(e, b, 5);
      j['h' + n] = v(e, b, 6.6);
    }
    if (P[5]) {
      const c0 = [
          j.H[0] + (j.S[0] - j.H[0]) * 0.35 + j.K1[0] * 0.15,
          j.H[1] + (j.S[1] - j.H[1]) * 0.35 + j.K1[1] * 0.15,
        ],
        C = co(P[5]),
        Z = si(P[5]);
      for (const k in j)
        if (j[k].length) {
          const x = j[k][0] - c0[0],
            y = j[k][1] - c0[1];
          j[k] = [c0[0] + x * C - y * Z, c0[1] + x * Z + y * C];
        }
      j.ca += P[5];
      j.f1 -= P[5];
      j.f2 -= P[5];
    }
    // yuvarlanirken en alttaki nokta tam yere deger
    if (o.s && o.s.m.roll) {
      const [a, b] = o.s.m.roll,
        w = sm1((o.q - a + 0.04) / 0.05) * sm1((b + 0.05 - o.q) / 0.06);
      if (w > 0) {
        const low = Math.max(
          ...[
            ['H', 2.2],
            ['M', 2.2],
            ['S', 2.2],
            ['C', 2.3],
            ['K1', 1.5],
            ['K2', 1.5],
            ['A1', 1],
            ['A2', 1],
            ['B1', 0.7],
            ['B2', 0.7],
            ['W1', 0.8],
            ['W2', 0.8],
          ].map(([k, r]) => j[k][1] + r),
        );
        hy += (o.y + o.s.dh + low - hy) * w;
      }
    }
    j.x = hx;
    j.y = hy;
    j.t = o.t;
    j.q = o.q;
    return j;
  };
  const sm1 = v => (v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v));
  // siluet: daralan uzuvlar, baldir ve omuz hacmi, ayakkabi, at kuyrugu
  const draw = (c, j, k, hair) => {
    c.save();
    c.scale(k, k);
    c.fillStyle = '#14161A';
    const dot = (p, r) => {
        c.beginPath();
        c.arc(p[0], p[1], r, 0, 7);
        c.fill();
      },
      tp = (a, b, r, s) => {
        const x = b[0] - a[0],
          y = b[1] - a[1],
          d = Math.hypot(x, y) || 1,
          n = [-y / d, x / d];
        dot(a, r);
        dot(b, s);
        c.beginPath();
        c.moveTo(a[0] + n[0] * r, a[1] + n[1] * r);
        c.lineTo(b[0] + n[0] * s, b[1] + n[1] * s);
        c.lineTo(b[0] - n[0] * s, b[1] - n[1] * s);
        c.lineTo(a[0] - n[0] * r, a[1] - n[1] * r);
        c.fill();
      },
      mix = (a, b, t, o = 0) => {
        const x = b[0] - a[0],
          y = b[1] - a[1],
          d = Math.hypot(x, y) || 1;
        return [a[0] + x * t - (y / d) * o, a[1] + y * t + (x / d) * o];
      };
    for (const n of ['2', '1']) {
      const K = j['K' + n],
        A = j['A' + n],
        f = j['f' + n],
        B = j['B' + n];
      const t = mix(j.H, K, 0.3);
      tp(j.H, t, 1.95, 2);
      tp(t, K, 2, 1.28);
      const g = mix(K, A, 0.3, 0.42);
      tp(K, g, 1.2, 1.38);
      tp(g, A, 1.38, 0.68);
      const F = [si(f + 22), co(f + 22)],
        U = [F[1], -F[0]],
        q = (a, b) => [A[0] + F[0] * a + U[0] * b, A[1] + F[1] * a + U[1] * b];
      c.beginPath();
      c.moveTo(...q(-1.35, 0.1));
      c.lineTo(...q(0.5, 0.95));
      c.quadraticCurveTo(...q(2.6, 0.1), ...q(4.7, -0.65));
      c.quadraticCurveTo(...q(5.3, -1.75), ...q(4.2, -1.85));
      c.lineTo(...q(-1.3, -1.85));
      c.quadraticCurveTo(...q(-2, -0.8), ...q(-1.35, 0.1));
      c.fill();
    }
    tp(j.H, j.M, 2.05, 1.6);
    const ch = mix(j.M, j.S, 0.62, 0.35);
    tp(j.M, ch, 1.6, 2.3);
    tp(ch, j.S, 2.3, 1.5);
    tp(j.S, j.N, 1.35, 0.9);
    tp(j.N, j.C, 0.9, 1);
    for (const n of ['2', '1']) {
      const E = j['E' + n],
        w = j['W' + n];
      tp(j.S, E, 1.3, 0.86);
      const g = mix(E, w, 0.3);
      tp(E, g, 0.86, 0.92);
      tp(g, w, 0.92, 0.52);
      tp(w, j['h' + n], 0.62, 0.55);
    }
    c.save();
    c.translate(j.C[0], j.C[1]);
    c.rotate(j.ca * D);
    c.beginPath();
    c.ellipse(0.15, -0.3, 2.05, 2.5, 0.12, 0, 7);
    c.fill();
    c.beginPath();
    c.moveTo(1.6, -0.6);
    c.lineTo(2.55, 0.35);
    c.lineTo(1.5, 1.9);
    c.lineTo(0.2, 1.6);
    c.fill();
    c.restore();
    const b = [j.C[0] - co(j.ca) * 1.7 + si(j.ca) * 0.9, j.C[1] - si(j.ca) * 1.7 - co(j.ca) * 0.9],
      h1 = [b[0] + Math.cos(hair[0]) * 2.6, b[1] + Math.sin(hair[0]) * 2.6],
      h2 = [h1[0] + Math.cos(hair[1]) * 2.6, h1[1] + Math.sin(hair[1]) * 2.6];
    tp(b, h1, 0.75, 0.8);
    tp(h1, h2, 0.8, 0.12);
    c.restore();
  };
  return { segs, near, seg, line, bones, draw, start: segs[1].u0 - 24 };
})();
// ---- sahne: kirmizi izin uzunlugu can, tempo ve hiz cizgileri Focus
const TILES = [],
  fullK = (W, H) => Math.max(0.8, Math.min(H / 330, W / 420));
function city() {
  let seed = 7,
    u = -1,
    cam = null,
    cy = 0,
    hp = 0,
    fo = 0.3,
    gl = 0,
    ex = 0,
    mx = 0,
    my = 0,
    age = 0,
    par = 0,
    ly = 0,
    hair = [3.1, 3.1];
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const make = (n, w0, w1, h0, h1, g0, g1) => {
    const a = [];
    let x = 0;
    for (let i = 0; i < n; i++) {
      const w = w0 + rnd() * (w1 - w0);
      a.push({ x, w, h: h0 + rnd() * (h1 - h0), r: rnd(), q: rnd() });
      x += w + g0 + rnd() * (g1 - g0);
    }
    a.len = x;
    return a;
  };
  const far = make(26, 34, 80, 40, 130, 0, 14),
    mid = make(18, 60, 120, 14, 84, 6, 40),
    str = [...Array(22)].map(() => ({ x: rnd(), y: rnd(), l: 0.4 + rnd() * 0.6 })),
    { near } = RUN;
  // sehir bir kez cizilip serit olarak saklanir, her karede yalnizca kaydirilir
  const rgb = (v, a = 1) => `rgba(${v.map(q => Math.round(Math.max(0, Math.min(255, q))))},${a})`,
    mixv = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
    bake = (len, k, up, dn, fn) => {
      const q = Math.min(7000 / len, k * Math.min(2, window.devicePixelRatio || 1)),
        c = CV(len * q, (up + dn) * q),
        g = c.getContext('2d');
      g.scale(q, q);
      g.translate(0, up);
      fn(g);
      return { c, up, k, h: up + dn, len };
    },
    blit = (c, t, off, W, y, k) => {
      const L = t.len * k;
      let x = -((((off * k) % L) + L) % L);
      for (; x < W; x += L) c.drawImage(t.c, x, y - t.up * k, L + 0.6, t.h * k);
    };
  const roofBox = (g, x, y, w, h, f, s) => {
    const b = g.createLinearGradient(0, y - h, 0, y);
    b.addColorStop(0, rgb(mixv(f, [255, 255, 255], 0.4)));
    b.addColorStop(1, rgb(f));
    g.fillStyle = b;
    g.fillRect(x, y - h, w, h);
    g.fillStyle = rgb(s);
    g.beginPath();
    g.moveTo(x + w, y - h);
    g.lineTo(x + w + h * 0.22, y - h * 0.86);
    g.lineTo(x + w + h * 0.22, y);
    g.lineTo(x + w, y);
    g.fill();
    g.strokeStyle = rgb(s, 0.8);
    g.lineWidth = 0.35;
    for (let i = 1; i < 5; i++) {
      g.beginPath();
      g.moveTo(x + w * 0.1, y - (h * i) / 5.2);
      g.lineTo(x + w * 0.9, y - (h * i) / 5.2);
      g.stroke();
    }
  };
  function tower(g, b, P, dep) {
    const { x, w, h } = b,
      y = -h,
      B = 150,
      sw = Math.min(13, w * 0.22),
      id = b.x + b.w,
      face = g.createLinearGradient(x, 0, x + w, 0);
    face.addColorStop(0, rgb(mixv(P.face, [255, 255, 255], 0.55)));
    face.addColorStop(1, rgb(P.face));
    const sd = g.createLinearGradient(x + w, 0, x + w + sw, 0);
    sd.addColorStop(0, rgb(mixv(P.side, [90, 130, 155], 0.22)));
    sd.addColorStop(1, rgb(P.side));
    g.fillStyle = sd;
    g.beginPath();
    g.moveTo(x + w, y);
    g.lineTo(x + w + sw, y + sw * 0.6);
    g.lineTo(x + w + sw, B);
    g.lineTo(x + w, B);
    g.fill();
    g.fillStyle = face;
    g.fillRect(x, y, w + 0.2, B - y);
    const st = P.step,
      rows = Math.min(60, ((B - y - 5) / st) | 0),
      cols = Math.max(3, Math.round(w / (st * 1.05))),
      cw = (w * 0.9) / cols,
      pane = (X, Y, W, H, i, j) => {
        const n = NZ(i * 0.35 + id, j * 0.22 + id * 0.3, 256, 3);
        g.fillStyle = rgb(mixv(P.glass, P.sky, cl1((n - 0.35) * 2.6)), 0.95);
        g.fillRect(X, Y, W, H);
      };
    if (b.q < 0.38) {
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) pane(x + w * 0.05 + i * cw, y + 5 + j * st, cw * 0.93, st * 0.9, i, j);
      g.save();
      g.beginPath();
      g.rect(x + w * 0.05, y + 5, w * 0.9, rows * st);
      g.clip();
      g.fillStyle = 'rgba(255,255,255,.3)';
      for (const [a, d] of [
        [0.1, 0.22],
        [0.45, 0.08],
        [1, 0.3],
      ]) {
        g.beginPath();
        g.moveTo(x + w * a, y);
        g.lineTo(x + w * (a + d), y);
        g.lineTo(x + w * (a + d) - w * 0.9, y + w * 1.7);
        g.lineTo(x + w * a - w * 0.9, y + w * 1.7);
        g.fill();
      }
      g.restore();
    } else if (b.q < 0.68) {
      for (let j = 0; j < rows; j++) {
        for (let i = 0; i < cols; i++) pane(x + w * 0.05 + i * cw, y + 6 + j * st, cw * 0.95, st * 0.5, i, j);
        g.fillStyle = 'rgba(60,90,110,.16)';
        g.fillRect(x + w * 0.05, y + 6 + j * st, w * 0.9, st * 0.1);
        g.fillStyle = 'rgba(255,255,255,.8)';
        g.fillRect(x, y + 6 + j * st + st * 0.5, w, st * 0.09);
      }
    } else if (b.q < 0.86) {
      const n = Math.max(4, Math.round(w / (st * 0.75)));
      for (let i = 0; i < n; i++) {
        const X = x + w * 0.05 + (i * w * 0.9) / n,
          v = g.createLinearGradient(0, y, 0, B);
        v.addColorStop(0, rgb(P.sky));
        v.addColorStop(1, rgb(P.glass));
        g.fillStyle = v;
        g.fillRect(X, y + 5, ((w * 0.9) / n) * 0.55, B - y);
        g.fillStyle = 'rgba(60,90,110,.18)';
        g.fillRect(X, y + 5, ((w * 0.9) / n) * 0.12, B - y);
      }
      g.fillStyle = rgb(P.face);
      for (let j = 4; j < rows; j += 5) g.fillRect(x, y + 5 + j * st, w, st * 0.5);
    } else
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++)
          if (hz(i + j * 13, id) > 0.16) {
            pane(x + w * 0.07 + i * cw, y + 6 + j * st, cw * 0.55, st * 0.55, i, j);
            g.fillStyle = 'rgba(255,255,255,.85)';
            g.fillRect(x + w * 0.07 + i * cw, y + 6 + j * st + st * 0.55, cw * 0.6, st * 0.1);
          }
    g.fillStyle = rgb(mixv(P.side, [70, 105, 130], 0.25), 0.5);
    for (let j = 0; j < rows; j += 1) g.fillRect(x + w + sw * 0.12, y + 6 + j * st + sw * 0.3, sw * 0.76, st * 0.42);
    if (b.r > 0.76) {
      const X = x + w * (0.14 + 0.5 * hz(id, 5)),
        W = w * 0.12,
        r = g.createLinearGradient(X, 0, X + W, 0);
      r.addColorStop(0, P.red[0]);
      r.addColorStop(1, P.red[1]);
      g.fillStyle = r;
      g.fillRect(X, y, W, B - y);
      g.fillStyle = 'rgba(60,0,8,.16)';
      for (let j = 0; j < 40; j++) g.fillRect(X, y + j * st * 1.4, W, 0.5);
    }
    g.fillStyle = 'rgba(255,255,255,.95)';
    g.fillRect(x - 0.4, y - 1.2, w + 0.8, 1.9);
    g.fillStyle = 'rgba(70,105,130,.25)';
    g.fillRect(x, y + 0.7, w, 1);
    for (let i = 0; i < 3; i++)
      if (hz(i, id) > 0.3)
        roofBox(
          g,
          x + w * (0.08 + i * 0.3),
          y - 1.2,
          w * (0.12 + 0.1 * hz(i, id + 1)),
          3 + 5 * hz(i, id + 2),
          P.face,
          P.side,
        );
    g.strokeStyle = rgb(P.side);
    g.lineWidth = 0.7;
    if (hz(1, id + 3) > 0.5) {
      const a = x + w * 0.6;
      g.beginPath();
      g.moveTo(a, y);
      g.lineTo(a, y - 16);
      g.moveTo(a - 2, y - 11);
      g.lineTo(a + 2, y - 11);
      g.moveTo(a - 1.4, y - 13.5);
      g.lineTo(a + 1.4, y - 13.5);
      g.stroke();
    }
    if (dep && hz(2, id + 4) > 0.8) {
      const a = x + w * 0.4,
        t = y - 46,
        L = (p, q, r, s, lw) => {
          g.lineWidth = lw;
          g.beginPath();
          g.moveTo(p, q);
          g.lineTo(r, s);
          g.stroke();
        };
      g.strokeStyle = P.red[1];
      L(a, y, a, t, 1.1);
      L(a + 2, y, a + 2, t, 0.6);
      for (let i = 0; i < 14; i++) L(a, y - i * 3.2, a + 2, y - (i + 1) * 3.2, 0.35);
      L(a - 17, t, a + 44, t, 1);
      L(a + 1, t - 8, a + 44, t, 0.4);
      L(a + 1, t - 8, a - 17, t, 0.4);
      L(a + 1, t, a + 1, t - 8, 0.9);
      L(a + 30, t, a + 30, t + 15, 0.3);
      g.fillStyle = rgb(P.side);
      g.fillRect(a - 17, t, 6, 4);
    }
  }
  const hazeOver = (g, len, a, b, y0, y1, col) => {
    g.globalCompositeOperation = 'source-atop';
    const z = g.createLinearGradient(0, y0, 0, y1);
    z.addColorStop(0, rgb(col, a));
    z.addColorStop(1, rgb(col, b));
    g.fillStyle = z;
    g.fillRect(0, y0 - 60, len, 400);
    g.globalCompositeOperation = 'source-over';
  };
  const PF = {
      face: [214, 228, 236],
      side: [176, 200, 214],
      glass: [158, 190, 208],
      sky: [206, 226, 237],
      red: ['#E9A9B0', '#D98E98'],
      step: 6,
    },
    PM = {
      face: [234, 241, 245],
      side: [160, 186, 202],
      glass: [112, 158, 184],
      sky: [196, 224, 238],
      red: ['#EF8F99', '#D9606E'],
      step: 7,
    };
  const row = (a, k, P, hz0) =>
    bake(a.len, k, 190, 150, g => {
      for (const o of [-a.len, 0]) for (const b of a) tower(g, o ? { ...b, x: b.x + o } : b, P, true);
      hazeOver(g, a.len, hz0[0], hz0[1], -130, 70, [240, 247, 250]);
    });
  // yakin catilar: kosucunun dunyasi, yukseklik 0 sifir cizgisi
  const roofs = k =>
    bake(near.len, k, 124, 130, g => {
      const D = 130;
      for (const b of near) {
        if (b.prop) continue;
        const { x, w } = b,
          y = -b.h,
          sw = 8,
          id = Math.round(b.x);
        if (b.wall) {
          const X = x + w,
            G = b.wall,
            t = y - 64,
            v = g.createLinearGradient(0, t, 0, D);
          v.addColorStop(0, '#E7F0F4');
          v.addColorStop(1, '#BCD0DB');
          g.fillStyle = v;
          g.fillRect(X, t, G, D - t);
          const n = Math.round(G / 13);
          for (let i = 0; i < n; i++)
            for (let j = 0; j < 12; j++) {
              const q = NZ(i * 0.4 + 3, j * 0.3 + id, 256, 3);
              g.fillStyle = rgb(mixv([150, 190, 210], [226, 239, 245], cl1((q - 0.3) * 2.2)));
              g.fillRect(X + (i * G) / n + 0.5, t + 6 + j * 14, G / n - 1, 13);
            }
          g.fillStyle = 'rgba(255,255,255,.35)';
          for (const a of [0.1, 0.5, 0.62]) {
            g.beginPath();
            g.moveTo(X + G * a, t + 6);
            g.lineTo(X + G * (a + 0.07), t + 6);
            g.lineTo(X + G * (a + 0.07) - 40, t + 90);
            g.lineTo(X + G * a - 40, t + 90);
            g.fill();
          }
          const r = g.createLinearGradient(0, t, 0, t + 5);
          r.addColorStop(0, '#FF3B4A');
          r.addColorStop(1, '#B40016');
          g.fillStyle = r;
          g.fillRect(X, t, G, 5);
        }
        if (!b.join) {
          const s = g.createLinearGradient(x + w, 0, x + w + sw, 0);
          s.addColorStop(0, '#8FA9B8');
          s.addColorStop(1, '#B5C8D3');
          g.fillStyle = s;
          g.beginPath();
          g.moveTo(x + w, y);
          g.lineTo(x + w + sw, y + sw * 0.6);
          g.lineTo(x + w + sw, D);
          g.lineTo(x + w, D);
          g.fill();
        }
        const f = g.createLinearGradient(0, y, 0, y + 120);
        f.addColorStop(0, '#F6FAFB');
        f.addColorStop(1, '#C6D7E0');
        g.fillStyle = f;
        g.fillRect(x, y, w + 0.4, D - y);
        for (let j = 0; j < 8; j++) {
          const Y = y + 11 + j * 18;
          if (Y > D) break;
          const n = Math.max(2, Math.round((w - 8) / 11)),
            cw = (w - 8) / n;
          g.fillStyle = 'rgba(50,80,100,.22)';
          g.fillRect(x + 4, Y - 0.7, w - 8, 0.9);
          for (let i = 0; i < n; i++) {
            const q = NZ(i * 0.3 + id, j * 0.4 + 7, 256, 3);
            const v = g.createLinearGradient(0, Y, 0, Y + 9.5);
            const c0 = mixv([104, 152, 180], [198, 226, 240], cl1((q - 0.32) * 2.4));
            v.addColorStop(0, rgb(mixv(c0, [255, 255, 255], 0.25)));
            v.addColorStop(1, rgb(c0));
            g.fillStyle = v;
            g.fillRect(x + 4 + i * cw, Y, cw - 0.7, 9.5);
            if (hz(i + j * 9, id) > 0.7) {
              g.fillStyle = 'rgba(255,255,255,.4)';
              g.beginPath();
              g.moveTo(x + 4 + i * cw + 2, Y);
              g.lineTo(x + 4 + i * cw + 5, Y);
              g.lineTo(x + 4 + i * cw + 1.5, Y + 9.5);
              g.lineTo(x + 4 + i * cw, Y + 9.5);
              g.lineTo(x + 4 + i * cw, Y + 5);
              g.fill();
            }
          }
          g.fillStyle = '#FFFFFF';
          g.fillRect(x + 3.4, Y + 9.5, w - 6.8, 0.9);
          g.strokeStyle = 'rgba(90,120,140,.2)';
          g.lineWidth = 0.3;
          for (let X = x + 22; X < x + w; X += 22) {
            g.beginPath();
            g.moveTo(X, Y + 10.4);
            g.lineTo(X, Y + 17);
            g.stroke();
          }
        }
        // kirmizi cephe paneli
        if (w > 70) {
          const X = x + w * (0.18 + 0.5 * hz(id, 61)),
            r = g.createLinearGradient(X, 0, X + 9, 0);
          r.addColorStop(0, '#F01A2E');
          r.addColorStop(1, '#B90018');
          g.fillStyle = r;
          g.fillRect(X, y + 3.4, 9, D);
          g.fillStyle = 'rgba(70,0,10,.2)';
          for (let j = 0; j < 24; j++) g.fillRect(X, y + 8 + j * 6, 9, 0.5);
        }
        // cati kenari ve uzaktaki soluk cati esyalari
        for (let X = x + 10; X < x + w - 16; X += 26 + 18 * hz(X, id)) {
          if (near.some(p => p.prop && X + 14 > p.x + 8 && X < p.x + 84)) continue;
          const t = hz(X, id + 2);
          if (t < 0.38) roofBox(g, X, y, 9 + 5 * t, 5 + 6 * t, [216, 228, 235], [170, 191, 204]);
          else if (t < 0.6) {
            g.strokeStyle = '#B9CCD7';
            g.lineWidth = 1.5;
            g.lineCap = 'round';
            g.beginPath();
            g.moveTo(X, y);
            g.lineTo(X, y - 7);
            g.quadraticCurveTo(X, y - 9.5, X + 3, y - 9.5);
            g.lineTo(X + 5, y - 9.5);
            g.stroke();
          } else if (t < 0.82) {
            g.strokeStyle = '#C3D3DC';
            g.lineWidth = 0.6;
            g.beginPath();
            for (let i = 0; i < 5; i++) {
              g.moveTo(X + i * 5, y);
              g.lineTo(X + i * 5, y - 9);
            }
            g.moveTo(X, y - 9);
            g.lineTo(X + 20, y - 9);
            g.moveTo(X, y - 5);
            g.lineTo(X + 20, y - 5);
            g.stroke();
          }
        }
        g.fillStyle = '#FFFFFF';
        g.fillRect(x - 0.5 * (x > 0), y - 0.2, w + (b.join ? 0.5 : 1), 2.6);
        const e = g.createLinearGradient(0, y + 2.4, 0, y + 6);
        e.addColorStop(0, 'rgba(60,90,110,.35)');
        e.addColorStop(1, 'rgba(60,90,110,0)');
        g.fillStyle = e;
        g.fillRect(x, y + 2.4, w + 0.4, 3.6);
      }
      for (const b of near) {
        if (!b.prop) continue;
        const x = b.x,
          y = -b.h;
        const sh = (a, w) => {
          g.fillStyle = 'rgba(60,90,110,.28)';
          g.beginPath();
          g.ellipse(a + w / 2, y + 0.7, w / 2 + 3, 1, 0, 0, 7);
          g.fill();
        };
        if (b.prop === 'slide') {
          sh(x + 33, 32);
          for (const X of [x + 36, x + 60]) {
            const s = g.createLinearGradient(X, 0, X + 2.4, 0);
            s.addColorStop(0, '#DCE6EB');
            s.addColorStop(1, '#7F98A7');
            g.fillStyle = s;
            g.fillRect(X, y - 23, 2.4, 23);
            g.fillStyle = '#8DA5B3';
            g.fillRect(X - 1.2, y - 1, 4.8, 1);
          }
          const r = g.createLinearGradient(0, y - 24, 0, y - 19);
          r.addColorStop(0, '#FF5A66');
          r.addColorStop(0.3, '#F0142A');
          r.addColorStop(1, '#8E0012');
          g.fillStyle = r;
          g.beginPath();
          g.roundRect(x + 31, y - 24, 36, 5, 1.2);
          g.fill();
          g.fillStyle = '#FFFFFF66';
          g.fillRect(x + 32, y - 23.2, 34, 0.6);
          g.fillStyle = '#7A0010';
          for (const X of [x + 35.4, x + 59.4]) g.fillRect(X, y - 24.4, 3.6, 5.8);
        } else {
          sh(x + 25, 20);
          const s = g.createLinearGradient(x + 42, 0, x + 46, 0);
          s.addColorStop(0, '#8AA2B0');
          s.addColorStop(1, '#A9BDC9');
          g.fillStyle = s;
          g.fillRect(x + 42, y - 17, 3.6, 17);
          const v = g.createLinearGradient(0, y - 17, 0, y);
          v.addColorStop(0, '#EDF3F6');
          v.addColorStop(1, '#BCCDD7');
          g.fillStyle = v;
          g.fillRect(x + 25, y - 17, 17.2, 17);
          g.strokeStyle = '#8FA6B4';
          g.lineWidth = 0.4;
          g.strokeRect(x + 26.3, y - 13.6, 14.6, 12);
          g.fillStyle = '#5F7A8A';
          g.beginPath();
          g.arc(x + 33.6, y - 7.6, 5, 0, 7);
          g.fill();
          g.strokeStyle = '#C9D8E0';
          g.lineWidth = 0.45;
          for (const r of [1.4, 2.6, 3.8, 5]) {
            g.beginPath();
            g.arc(x + 33.6, y - 7.6, r, 0, 7);
            g.stroke();
          }
          for (let i = 0; i < 8; i++) {
            const a = i * 0.785;
            g.beginPath();
            g.moveTo(x + 33.6, y - 7.6);
            g.lineTo(x + 33.6 + Math.cos(a) * 5, y - 7.6 + Math.sin(a) * 5);
            g.stroke();
          }
          const r = g.createLinearGradient(0, y - 17, 0, y - 14.6);
          r.addColorStop(0, '#FF4A58');
          r.addColorStop(1, '#B40016');
          g.fillStyle = r;
          g.fillRect(x + 24.6, y - 17.2, 18, 2.4);
        }
      }
      hazeOver(g, near.len, 0, 0.75, 20, 125, [236, 244, 248]);
    });
  const tiles3 = (k, kk) => {
    let t = TILES.find(t => Math.abs(t.k / k - 1) < 0.25 && Math.abs(t.kk / kk - 1) < 0.25);
    if (!t) {
      t = {
        k,
        kk,
        far: once(() => row(far, k, PF, [0.42, 0.95])),
        mid: once(() => row(mid, k, PM, [0.12, 0.9])),
        near: once(() => roofs(kk)),
      };
      TILES.push(t);
      if (TILES.length > 3) TILES.shift();
    }
    return t;
  };
  city.prep = (W, H) => {
    const k = fullK(W, H);
    return [
      [1.04, 1.664],
      [k, k * 1.95],
    ].flatMap(([a, b]) => ['far', 'mid', 'near'].map(n => () => tiles3(a, b)[n]()));
  };
  return function draw(c, W, H, dt, s, p) {
    dt = Math.min(0.05, dt || 0);
    p = p || {};
    const on = s && s.on ? s : null,
      e = 1 - Math.pow(0.004, dt || 0.016),
      full = p.mode === 'full',
      hero = p.mode === 'hero';
    hp += ((on ? (on.max ? on.hp / on.max : 0) : 0.75) - hp) * e;
    fo += ((on && on.focus >= 0 ? on.focus / 100 : 0.35) - fo) * e;
    gl += ((on && on.tog && on.tog.mhp ? 1 : 0) - gl) * e;
    ex += ((on && on.tog && on.tog.mfocus ? 1 : 0) - ex) * e;
    mx += ((p.tx || 0) - mx) * e;
    my += ((p.ty || 0) - my) * e;
    age += dt;
    if (u < 0) u = full ? RUN.start : Math.random() * near.len;
    const v = full ? 104 : 72 + fo * 34;
    {
      const [g] = RUN.seg(u);
      u += v * dt * (g.m ? g.m.L / g.m.T / 100 : 1);
    }
    const j = RUN.bones(u);
    if (cam === null) {
      cam = j.x;
      cy = j.y - 16;
      ly = j.y;
    }
    cam += v * dt * 0.9;
    cam += (j.x - cam) * (1 - Math.exp(-dt * 3.2));
    cy += (RUN.line(j.x + 8) - cy) * (1 - Math.exp(-dt * 3));
    par = j.x * 1.45;
    {
      const vy = dt ? (j.y - ly) / dt : 0;
      ly = j.y;
      const a = 3.1 + Math.max(-0.9, Math.min(1.1, -vy * 0.012)) * -1 + 0.16 * Math.sin(age * 11);
      hair[0] += (a - hair[0]) * (1 - Math.exp(-dt * 16));
      hair[1] += (hair[0] + 0.25 * Math.sin(age * 13) - hair[1]) * (1 - Math.exp(-dt * 9));
    }
    c.save();
    c.globalAlpha = 1;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const sky = c.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#7FB9D8');
    sky.addColorStop(0.4, '#BFDFEE');
    sky.addColorStop(0.78, '#F1F8FB');
    sky.addColorStop(1, '#FFFFFF');
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    if (full) {
      const z = 1 + Math.min(1, age / 4) * 0.09;
      c.translate(W * 0.55, H * 0.5);
      c.scale(z, z);
      c.translate(-W * 0.55, -H * 0.5);
    }
    const k = full ? fullK(W, H) : H / (hero ? 205 : 190),
      kk = k * (full ? 1.95 : 1.6),
      Y = H * (full ? 0.62 : 0.76) - my * 5,
      rx = W * (hero ? (W < 560 ? 0.78 : 0.68) : full ? 0.46 : 0.56) - mx * 10,
      TL = tiles3(k, kk);
    const sun = c.createRadialGradient(W * 0.2, H * 0.1, 0, W * 0.2, H * 0.1, Math.max(W, H) * 0.6);
    sun.addColorStop(0, '#FFFFFF');
    sun.addColorStop(0.12, '#FFFDF4D0');
    sun.addColorStop(1, '#FFFFFF00');
    c.fillStyle = sun;
    c.fillRect(0, 0, W, H);
    const pf = puff();
    for (let i = 0; i < 6; i++) {
      const w = H * (0.7 + 0.7 * hz(i, 71)),
        L = W + w * 2,
        x = ((((hz(i, 72) * L - par * k * 0.03 - age * 3 * (1 + (i % 2))) % L) + L) % L) - w;
      c.globalAlpha = 0.55 + 0.35 * hz(i, 73);
      c.drawImage(pf, x, H * (0.02 + 0.3 * hz(i, 74)) - w * 0.12, w, w * 0.32);
    }
    c.globalAlpha = 1;
    blit(c, TL.far(), par * 0.12 + mx * 6, W, Y + (4 + cy * 0.12) * k, k);
    blit(c, TL.mid(), par * 0.38 + mx * 12, W, Y + (6 + cy * 0.35) * k, k);
    const mist = c.createLinearGradient(0, Y - 70 * k, 0, Y + 40 * k);
    mist.addColorStop(0, '#F2F8FB00');
    mist.addColorStop(1, '#F2F8FBB8');
    c.fillStyle = mist;
    c.fillRect(0, 0, W, H);
    const ns = Math.round(str.length * Math.min(1, fo * 0.45 + ex * 0.55));
    c.strokeStyle = '#FFFFFF';
    c.lineWidth = 1.6 * k;
    for (let i = 0; i < ns; i++) {
      const a = str[i],
        x = W * 1.2 - ((a.x * W * 1.4 + par * k * (1.6 + a.l)) % (W * 1.4)),
        y = H * (0.08 + a.y * 0.55),
        l = (24 + 60 * fo + 50 * ex) * a.l * k;
      c.globalAlpha = 0.35 + 0.5 * a.l;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + l, y);
      c.stroke();
    }
    c.globalAlpha = 1;
    // catilar ve engeller: kosucuyla ayni olcek
    const sx = x => rx + (x - cam) * kk,
      sy = y => Y - (y - cy) * kk;
    blit(c, TL.near(), cam - rx / kk, W, sy(0), kk);
    // rehber cizgi: geride kalan iz = can, ondeki ince kisim yol
    const line = (a, b, w, al) => {
      if (b - a < 1) return;
      c.globalAlpha = al;
      c.lineWidth = w * k;
      c.beginPath();
      for (let q = a; ; q = Math.min(b, q + 2)) {
        const x = sx(q),
          y = sy(RUN.line(q) - 0.6);
        q === a ? c.moveTo(x, y) : c.lineTo(x, y);
        if (q >= b) break;
      }
      c.stroke();
    };
    c.strokeStyle = '#E1001A';
    line(j.x, cam + (W - rx) / kk + 10, 1.4, 0.35);
    const tl = Math.max(0, hp) * (hero && W >= 560 ? (rx / kk) * 0.62 : rx / kk);
    line(Math.max(0, j.x - tl), j.x, 3.4, 1);
    c.strokeStyle = '#FF6A76';
    line(Math.max(0, j.x - tl), j.x, 1, 0.9);
    c.globalAlpha = 1;
    if (!j.t || j.t === 'slide') {
      c.fillStyle = '#34505F';
      c.globalAlpha = 0.3;
      c.beginPath();
      c.ellipse(sx(j.x) + 2 * kk, sy(RUN.line(j.x)) + 0.9 * kk, (j.t ? 15 : 9) * kk, 1.1 * kk, 0, 0, 7);
      c.fill();
      c.globalAlpha = 1;
    }
    const X = sx(j.x),
      hy = sy(j.y) - 1.1 * kk;
    if (gl > 0.01) {
      const r = 1.3 * kk,
        g = c.createRadialGradient(X, hy - 4 * r, 6 * r, X, hy - 4 * r, 26 * r);
      g.addColorStop(0, '#E1001A00');
      g.addColorStop(0.75, '#E1001A2E');
      g.addColorStop(1, '#E1001A00');
      c.globalAlpha = gl * (0.8 + 0.2 * Math.sin(age * 3));
      c.fillStyle = g;
      c.beginPath();
      c.arc(X, hy - 4 * r, 26 * r, 0, 7);
      c.fill();
      c.globalAlpha = 1;
    }
    if (j.t === 'slide' && j.q > 0.25 && j.q < 0.82) {
      c.fillStyle = '#AFC0CA';
      for (let i = 0; i < 8; i++) {
        const a = (age * 2.6 + i * 0.125) % 1;
        c.globalAlpha = (1 - a) * 0.55;
        c.beginPath();
        c.arc(
          X + (8 - a * 30) * kk,
          sy(RUN.line(j.x)) - (1 + a * 6 * (((i * 5) % 7) / 6)) * kk,
          (0.7 + a * 1.8) * kk,
          0,
          7,
        );
        c.fill();
      }
      c.globalAlpha = 1;
    }
    c.save();
    c.translate(X, hy);
    RUN.draw(c, j, kk, hair);
    c.restore();
    c.restore();
    if (full) film(c, W, H, 0.28);
    if (hero) {
      const n = W < 560,
        g = c.createLinearGradient(0, 0, W * (n ? 0.78 : 0.6), 0);
      g.addColorStop(0, '#F6F9FAF5');
      g.addColorStop(n ? 0.65 : 0.5, '#F6F9FAD0');
      g.addColorStop(1, '#F6F9FA00');
      c.save();
      c.globalAlpha = 1;
      c.fillStyle = g;
      c.fillRect(0, 0, W, H);
      c.restore();
    }
  };
}
GAMES.mec = {
  tur: ['aks'],
  introMs: 3500,
  nav: ['mrun'],
  color: '#E1001A',
  scene: city,
  hk: [
    () => mtp('save'),
    () => mtp('goto'),
    () => mtp('up'),
    () => mtp('undo'),
    () => flip('mhp'),
    () => flip('mfocus'),
    mxp,
  ],
  enter() {},
  render(on, s) {
    const h = on && s.max > 0;
    num('#mv', h ? s.hp : -1, h);
    $('#mvx').textContent = h ? ' / ' + N(s.max) : '';
    $('#mvb').style.transform = `scaleX(${h ? Math.max(0, Math.min(1, s.hp / s.max)) : 0})`;
    const f = on && s.focus >= 0;
    $('#mf').textContent = f ? N(s.focus) : '–';
    $('#mfb').style.transform = `scaleX(${f ? s.focus / 100 : 0})`;
    num('#mxg', s.xp, on && s.xp >= 0);
    num('#mxu', s.used, on && s.used >= 0);
    $('#mhe').textContent = on && s.pos ? N(Math.round(s.pos[1])) + ' m' : '–';
    for (const k of ['save', 'goto', 'up', 'undo']) $('#m-' + k).disabled = !can('m' + k);
    $('#bmxp').disabled = !can('mxp');
    $('#msaved').textContent = on && s.saved ? t('m_at', s.saved.map(N).join(' · ')) : t('m_none');
    $('#mxpd').textContent = on && s.xp < 0 ? t('m_find') : t('m_xpd', N(29000));
  },
  texts() {
    $$('#mxpc button').forEach(b => (b.textContent = N(b.dataset.v)));
  },
};
prep(puff, () => {
  city();
  prep(...city.prep(innerWidth, innerHeight));
});
