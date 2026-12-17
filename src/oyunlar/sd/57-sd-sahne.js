// ==== SurrounDead sahnesi: terk edilmis yol kenari benzinligi, gun batimi; arkadan bir hayatta kalan, sisin icinden yuruyen zombiler. Tum cisimler duz golgeli, tek isik yonlu cokgenlerden kurulur. Birim: metre
const sdScene = (() => {
  const SM = innerWidth < 700,
    K = SM ? 1 : 1.5,
    PI = Math.PI,
    PI2 = PI * 2,
    LG = (g, a, b, c, d, ...s) => {
      const q = g.createLinearGradient(a, b, c, d);
      s.forEach(([o, x]) => q.addColorStop(o, x));
      return q;
    },
    lrp = (a, b, t) => a + (b - a) * t,
    hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)),
    mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t),
    rgb = (a, al = 1) => `rgba(${a[0] | 0},${a[1] | 0},${a[2] | 0},${al})`;
  // malzemeler: golgeden isiga dort ton
  const MT = Object.fromEntries(
    Object.entries({
      fol: ['#141E26', '#26353B', '#3F5253', '#B8806E'],
      bark: ['#1C1620', '#33283A', '#5A4448', '#C08A78'],
      road: ['#1C1824', '#2C2630', '#443B46', '#9A6E70'],
      dirt: ['#1A1520', '#2C2430', '#4A3B42', '#A07268'],
      conc: ['#2A2434', '#4A4054', '#82697A', '#F0AA92'],
      wall: ['#262030', '#463C54', '#7A6676', '#E2A58E'],
      roof: ['#1A1620', '#2E2838', '#55485A', '#D88E80'],
      steel: ['#1C1A24', '#34303E', '#5C5568', '#C89484'],
      red: ['#3A1C26', '#6A2E38', '#B04E4C', '#FF9A80'],
      car: ['#221C2A', '#40344A', '#6A5468', '#E0907C'],
      glass: ['#0E0C14', '#1A1624', '#2E2A40', '#8E6A7C'],
      skin: ['#222C2E', '#3E4C4A', '#6C7E70', '#C8A08A'],
      zc1: ['#1A1822', '#2C2A3A', '#4E4858', '#B07A74'],
      zc2: ['#201A1C', '#3A2E2E', '#62504A', '#C48C70'],
      zc3: ['#141C24', '#243442', '#40586A', '#98807C'],
      pant: ['#14141C', '#24242E', '#3E3C48', '#8E6A70'],
      jac: ['#161C26', '#2A3646', '#4E5C70', '#C09088'],
      pack: ['#14131A', '#272530', '#43404A', '#B08A74'],
      beanie: ['#4A2430', '#B05A58', '#FF8A75', '#FFD0B0'],
      gun: ['#121018', '#232029', '#403C4A', '#B88E84'],
      sign: ['#2E2A34', '#5A5260', '#948A94', '#E8C4AC'],
      lamp: ['#6A4A30', '#B88050', '#FFD2A0', '#FFF0D8'],
      hair: ['#0E0C10', '#1C1818', '#322A28', '#7A5A50'],
      grs: ['#1B2026', '#2E3434', '#4A4B43', '#A88470'],
      hf: ['#7A4A62', '#A06A7A', '#C98A86', '#FFA088'],
      hm: ['#3C2C4A', '#5A4260', '#8A5A6C', '#D88878'],
      hn: ['#1E1A2C', '#2E2840', '#4A3C54', '#A0707A'],
    }).map(([k, v]) => [k, v.map(hex)]),
  );
  const tone = (m, u, s = 0) => {
      const x = Math.min(0.999, Math.max(0, u)) * 3,
        i = x | 0,
        c = mix(MT[m][i], MT[m][i + 1], x - i);
      if (s) {
        c[0] += (hz(s, 1) - 0.5) * 14;
        c[1] += (hz(s, 2) - 0.5) * 7;
        c[2] += (hz(s, 3) - 0.5) * 14;
      }
      return c;
    },
    PAL = {},
    pal = (m, v = 0) => PAL[m + v] || (PAL[m + v] = Array.from({ length: 12 }, (_, l) => rgb(tone(m, l / 11, v ? v * 7 + 1 : 0))));
  // tek isik: ufka yakin, onde sagda. Yuzey parlakligi 0..11 basamak
  const LD = [0.5, 0.32, 0.8].map((v, _, a) => v / Math.hypot(...a)),
    lvl = (x, y, z, f) => {
      const u =
        0.12 + 0.18 * (y * 0.5 + 0.5) + 0.11 * (0.5 - z * 0.5) + 1.1 * Math.max(0, x * LD[0] + y * LD[1] + z * LD[2]) + f;
      return u <= 0 ? 0 : u >= 1 ? 11 : (u * 11 + 0.5) | 0;
    };
  // ---- kamera ve izdusum
  const C = { x: 0, y: 0, z: 0, cy: 1, sy: 0, cp: 1, sp: 0, f: 700, ox: 0, oy: 0, pit: 0 };
  let QX = 0,
    QY = 0,
    QZ = 1,
    PX = 0,
    PY = 0,
    PZ = 1,
    RX = 0,
    RY = 0,
    RZ = 0;
  const setc = (x, y, z, yaw, pit, f, ox, oy) => {
      C.x = x;
      C.y = y;
      C.z = z;
      C.cy = Math.cos(yaw);
      C.sy = Math.sin(yaw);
      C.cp = Math.cos(pit);
      C.sp = Math.sin(pit);
      C.f = f;
      C.ox = ox;
      C.oy = oy;
      C.pit = pit;
    },
    cs = (x, y, z) => {
      x -= C.x;
      y -= C.y;
      z -= C.z;
      const b = x * C.sy + z * C.cy;
      QX = x * C.cy - z * C.sy;
      QY = y * C.cp + b * C.sp;
      QZ = b * C.cp - y * C.sp;
    },
    pj = (x, y, z) => {
      cs(x, y, z);
      PZ = QZ;
      const k = C.f / Math.max(QZ, 0.05);
      PX = C.ox + QX * k;
      PY = C.oy - QY * k;
    };
  // yere yatan cokgen, yakin dilimle kesilir
  const GB = new Float32Array(96);
  let GS = true;
  const gpoly = (g, a, n, col) => {
    let m = 0,
      o = 0;
    for (let i = 0; i < n; i++) {
      cs(a[i * 3], a[i * 3 + 1], a[i * 3 + 2]);
      GB[m * 3] = QX;
      GB[m * 3 + 1] = QY;
      GB[m * 3 + 2] = QZ;
      m++;
    }
    g.beginPath();
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m,
        za = GB[i * 3 + 2],
        zb = GB[j * 3 + 2];
      if (za >= 0.3) {
        const k = C.f / za;
        o++ ? g.lineTo(C.ox + GB[i * 3] * k, C.oy - GB[i * 3 + 1] * k) : g.moveTo(C.ox + GB[i * 3] * k, C.oy - GB[i * 3 + 1] * k);
      }
      if (za >= 0.3 !== zb >= 0.3) {
        const t = (0.3 - za) / (zb - za),
          k = C.f / 0.3,
          x = C.ox + lrp(GB[i * 3], GB[j * 3], t) * k,
          y = C.oy - lrp(GB[i * 3 + 1], GB[j * 3 + 1], t) * k;
        o++ ? g.lineTo(x, y) : g.moveTo(x, y);
      }
    }
    if (o < 3) return;
    g.closePath();
    g.fillStyle = col;
    g.fill();
    if (GS) {
      g.strokeStyle = col;
      g.stroke();
    }
  };
  // ---- 3x3 matrisler
  const f9 = () => new Float32Array(9),
    RI = Float32Array.of(1, 0, 0, 0, 1, 0, 0, 0, 1),
    EM = f9(),
    E = (o, x, y, z) => {
      const cx = Math.cos(x),
        sx = Math.sin(x),
        cy = Math.cos(y),
        sy = Math.sin(y),
        cz = Math.cos(z),
        sz = Math.sin(z);
      o[0] = cy * cz + sy * sx * sz;
      o[1] = -cy * sz + sy * sx * cz;
      o[2] = sy * cx;
      o[3] = cx * sz;
      o[4] = cx * cz;
      o[5] = -sx;
      o[6] = -sy * cz + cy * sx * sz;
      o[7] = sy * sz + cy * sx * cz;
      o[8] = cy * cx;
    },
    mj = (o, A, x, y, z) => {
      E(EM, x, y, z);
      for (let i = 0; i < 9; i += 3)
        for (let j = 0; j < 3; j++) o[i + j] = A[i] * EM[j] + A[i + 1] * EM[3 + j] + A[i + 2] * EM[6 + j];
    },
    rv = (R, x, y, z) => {
      RX = R[0] * x + R[1] * y + R[2] * z;
      RY = R[3] * x + R[4] * y + R[5] * z;
      RZ = R[6] * x + R[7] * y + R[8] * z;
    };
  // ---- govde parcasi: n kenarli kesik prizma (n=4: kutu, yaricaplar yari boyut). Yerel y ekseni boyunca h
  const HC = {},
    WX = new Float32Array(40),
    WY = new Float32Array(40),
    WZ = new Float32Array(40),
    SX = new Float32Array(40),
    SY = new Float32Array(40);
  const hull = (g, R, px, py, pz, n, a, b, c, d, hh, pl, fl) => {
    const q = HC[n] || (HC[n] = Array.from({ length: n }, (_, k) => [Math.cos(((k + 0.5) * PI2) / n), Math.sin(((k + 0.5) * PI2) / n)])),
      s = n === 4 ? 1.4142 : 1;
    for (let k = 0; k < n; k++)
      for (let e = 0; e < 2; e++) {
        const lx = q[k][0] * s * (e ? c : a),
          ly = e ? hh : 0,
          lz = q[k][1] * s * (e ? d : b),
          i = k * 2 + e,
          x = px + R[0] * lx + R[1] * ly + R[2] * lz,
          y = py + R[3] * lx + R[4] * ly + R[5] * lz,
          z = pz + R[6] * lx + R[7] * ly + R[8] * lz;
        pj(x, y, z);
        if (PZ < 0.4) return;
        WX[i] = x;
        WY[i] = y;
        WZ[i] = z;
        SX[i] = PX;
        SY[i] = PY;
      }
    const ny = (a - c) / (hh || 1),
      sk = (C.f * Math.max(a, b, c, d, Math.abs(hh))) / PZ > 5;
    const face = (nx, nyy, nz, i0, i1, i2, i3) => {
      const l = Math.hypot(nx, nyy, nz) || 1,
        wx = (R[0] * nx + R[1] * nyy + R[2] * nz) / l,
        wy = (R[3] * nx + R[4] * nyy + R[5] * nz) / l,
        wz = (R[6] * nx + R[7] * nyy + R[8] * nz) / l,
        mx = (WX[i0] + WX[i2]) / 2 - C.x,
        my = (WY[i0] + WY[i2]) / 2 - C.y,
        mz = (WZ[i0] + WZ[i2]) / 2 - C.z;
      if (wx * mx + wy * my + wz * mz >= 0) return;
      const col = pl[lvl(wx, wy, wz, fl)];
      g.beginPath();
      g.moveTo(SX[i0], SY[i0]);
      g.lineTo(SX[i1], SY[i1]);
      g.lineTo(SX[i2], SY[i2]);
      if (i3 >= 0) g.lineTo(SX[i3], SY[i3]);
      g.closePath();
      g.fillStyle = col;
      g.fill();
      if (sk) {
        g.strokeStyle = col;
        g.stroke();
      }
    };
    for (let k = 0; k < n; k++) {
      const k2 = (k + 1) % n,
        fi = ((k + 1) * PI2) / n;
      face(Math.cos(fi), ny, Math.sin(fi), k * 2, k2 * 2, k2 * 2 + 1, k * 2 + 1);
    }
    const sg = hh < 0 ? -1 : 1;
    for (let e = 0; e < 2; e++) {
      const h2 = n >> 1;
      if (hh < 0 && e === 0) continue;
      let nn = e ? sg : -sg;
      const i0 = e,
        i2 = h2 * 2 + e;
      const lx = R[1] * nn,
        ly = R[4] * nn,
        lz = R[7] * nn,
        mx = (WX[i0] + WX[i2]) / 2 - C.x,
        my = (WY[i0] + WY[i2]) / 2 - C.y,
        mz = (WZ[i0] + WZ[i2]) / 2 - C.z;
      if (lx * mx + ly * my + lz * mz >= 0) continue;
      g.beginPath();
      for (let k = 0; k < n; k++) k ? g.lineTo(SX[k * 2 + e], SY[k * 2 + e]) : g.moveTo(SX[e], SY[e]);
      g.closePath();
      g.fillStyle = g.strokeStyle = pl[lvl(lx, ly, lz, fl)];
      g.fill();
      g.stroke();
    }
  };
  // parcalar once listelenir, uzaktan yakina siralanip cizilir
  const PLR = Array.from({ length: 56 }, () => ({ R: f9(), x: 0, y: 0, z: 0, n: 4, a: 0, b: 0, c: 0, d: 0, h: 0, p: null, f: 0, k: 0 }));
  let pn = 0,
    SC = 1;
  const part = (R, x, y, z, n, a, b, c, d, h, p, f = 0, bias = 0) => {
      const o = PLR[pn++];
      o.R.set(R);
      o.x = x;
      o.y = y;
      o.z = z;
      o.n = n;
      o.a = a * SC;
      o.b = b * SC;
      o.c = c * SC;
      o.d = d * SC;
      o.h = h * SC;
      o.p = p;
      o.f = f;
      pj(x + R[1] * o.h * 0.5, y + R[4] * o.h * 0.5, z + R[7] * o.h * 0.5);
      o.k = PZ + bias;
    },
    flush = g => {
      for (let i = 1; i < pn; i++) {
        const o = PLR[i];
        let j = i - 1;
        while (j >= 0 && PLR[j].k < o.k) {
          PLR[j + 1] = PLR[j];
          j--;
        }
        PLR[j + 1] = o;
      }
      for (let i = 0; i < pn; i++) {
        const o = PLR[i];
        hull(g, o.R, o.x, o.y, o.z, o.n, o.a, o.b, o.c, o.d, o.h, o.p, o.f);
      }
      pn = 0;
    };
  // ---- figur: yuruyus dongusu (iki bacak, diz, ayak yere basar) ve durus
  let GA = 0,
    GK = 0,
    LMP = [3.5, 1.2, -1.5, 0, -0.1, 1],
    MZL = [0, 0, 0];
  const gait = (c, A, ts, Kf) => {
    c -= Math.floor(c);
    if (c < ts) {
      const u = c / ts;
      GA = A * (1 - 2 * u);
      GK = 0.1 + 0.12 * Math.sin(u * PI);
    } else {
      const u = (c - ts) / (1 - ts),
        e = u * u * (3 - 2 * u);
      GA = A * (2 * e - 1);
      GK = 0.1 + Kf * Math.pow(Math.sin(u * PI), 0.8);
    }
  };
  const RB = f9(),
    RP = f9(),
    RT = f9(),
    RH = f9(),
    RA = f9(),
    RO = f9(),
    RL = f9(),
    RK = f9(),
    RF = f9(),
    RW = f9();
  const ZPAL = [0, 1, 2].map(v => ({
      sk: pal('skin', v),
      sh: pal(['zc1', 'zc2', 'zc3'][v], v),
      pt: pal('pant', v),
      hr: pal('hair', v),
    })),
    SPAL = { jc: pal('jac'), pk: pal('pack'), pt: pal('pant', 1), bn: pal('beanie'), gn: pal('gun'), sk: pal('skin', 2), lp: pal('lamp'), hr: pal('hair', 1) };
  const L1 = 0.46,
    L2 = 0.45;
  // F: x,z konum; psi yon; s olcek; v tur; c dongu; rb kosu orani; hy bas donusu; lm topal; k 0 zombi 1 hayatta kalan
  const pose = (F, fl) => {
    const zb = F.k === 0,
      s = (SC = F.s),
      rb = F.rb,
      v = F.v,
      c0 = F.c + (zb ? 0.05 * Math.sin(PI2 * F.c * 2 + v * 2) : 0),
      phi = PI2 * c0,
      Zp = ZPAL[v];
    pn = 0;
    pj(F.x, 0, F.z);
    const nr = PZ < 16;
    E(RB, 0, F.psi, 0);
    let a0, k0, a1, k1;
    if (zb) {
      const A = lrp(0.4, 0.82, rb),
        ts = lrp(0.64, 0.46, rb),
        Kf = lrp(0.55, 1.5, rb),
        l0 = lrp(F.lm, 1, rb * 0.6);
      gait(c0, A * l0, ts, Kf * l0);
      a0 = GA;
      k0 = GK;
      gait(c0 + 0.5, A, ts, Kf);
      a1 = GA;
      k1 = GK;
    } else {
      const sw = Math.sin(F.c * PI2 * 0.5);
      a0 = 0.1 + 0.02 * sw;
      k0 = 0.04;
      a1 = -0.1;
      k1 = 0.1 - 0.03 * sw;
    }
    const dY = Math.max(L1 * Math.cos(a0) + L2 * Math.cos(a0 - k0), L1 * Math.cos(a1) + L2 * Math.cos(a1 - k1)) + 0.08;
    rv(RB, zb ? 0.035 * Math.sin(phi) : 0, 0, 0);
    const X = F.x + RX * s,
      Z = F.z + RZ * s,
      Y = (dY + 0.07) * s,
      br = zb ? 0 : 0.012 * Math.sin(F.c * PI2);
    mj(RP, RB, 0, zb ? 0.13 * Math.sin(phi) : 0, zb ? 0.05 * Math.cos(phi) : 0);
    // bacaklar
    for (let q = 0; q < 2; q++) {
      const sd = q ? -1 : 1,
        a = q ? a1 : a0,
        k = q ? k1 : k0;
      rv(RP, sd * (zb ? 0.1 : 0.125), -0.07, 0);
      const hx = X + RX * s,
        hy = Y + RY * s,
        hz2 = Z + RZ * s;
      mj(RL, RP, -a, 0, sd * (zb ? 0.03 : 0.07));
      part(RL, hx, hy, hz2, 6, zb ? 0.1 : 0.12, zb ? 0.1 : 0.12, zb ? 0.07 : 0.085, zb ? 0.07 : 0.085, -L1, zb ? Zp.pt : SPAL.pt);
      rv(RL, 0, -L1, 0);
      const kx = hx + RX * s,
        ky = hy + RY * s,
        kz = hz2 + RZ * s;
      mj(RK, RL, k, 0, 0);
      part(RK, kx, ky, kz, 6, zb ? 0.07 : 0.085, zb ? 0.07 : 0.085, zb ? 0.05 : 0.065, zb ? 0.05 : 0.065, -L2, zb ? Zp.pt : SPAL.pt);
      rv(RK, 0, -L2, 0);
      const ax = kx + RX * s,
        ay = ky + RY * s,
        az = kz + RZ * s;
      mj(RF, RB, -0.35 * (a / 0.5) + 0.3 * k, 0, 0);
      rv(RF, 0, 0, 0.05);
      part(RF, ax + RX * s, ay + RY * s, az + RZ * s, 4, 0.055, 0.13, 0.05, 0.11, -0.08, SPAL.gn);
      if (!zb) part(RK, ax, ay, az, 6, 0.07, 0.07, 0.062, 0.062, 0.14, SPAL.gn);
    }
    rv(RP, 0, -0.1, 0);
    part(RP, X + RX * s, Y + RY * s, Z + RZ * s, 4, 0.15, 0.1, 0.17, 0.11, 0.19, zb ? Zp.pt : SPAL.pt);
    rv(RP, 0, 0.09, 0);
    const bx = X + RX * s,
      by = Y + RY * s,
      bz = Z + RZ * s;
    // govde ve bas
    const lean = zb ? lrp(0.56, 0.36, rb) + 0.05 * Math.sin(2 * phi) : 0.04 + br,
      aim = F.aim || 0;
    mj(RT, RP, lean, zb ? -0.18 * Math.sin(phi) : F.yw * 0.5, zb ? -0.07 * Math.cos(phi) + 0.14 : 0);
    part(RT, bx, by, bz, 4, zb ? 0.17 : 0.18, zb ? 0.1 : 0.11, zb ? 0.235 : 0.27, zb ? 0.125 : 0.14, 0.55, zb ? Zp.sh : SPAL.jc);
    rv(RT, 0, 0.56, 0.02);
    const nx = bx + RX * s,
      ny = by + RY * s,
      nz = bz + RZ * s;
    mj(
      RH,
      RT,
      zb ? lrp(0.12, -0.1, rb) + 0.06 * Math.sin(2 * phi + 1) - lean * 0.35 : -0.05 - lean * 0.4,
      zb ? F.hy + 0.08 * Math.sin(phi * 0.5 + v) : F.yw * 0.55,
      zb ? (v & 1 ? 0.24 : -0.24) : 0,
    );
    part(RH, nx, ny, nz, 6, zb ? 0.075 : 0.06, zb ? 0.085 : 0.06, 0.1, 0.11, zb ? 0.24 : 0.22, zb ? Zp.sk : SPAL.hr);
    if (!zb) part(RT, nx, ny - 0.03 * s, nz, 6, 0.06, 0.06, 0.05, 0.05, 0.1, SPAL.sk);
    if (zb) {
      for (let q = 0; q < (nr ? 2 : 0); q++) {
        rv(RH, q ? -0.04 : 0.04, 0.15, 0.1);
        part(RH, nx + RX * s, ny + RY * s, nz + RZ * s, 4, 0.022, 0.012, 0.02, 0.01, 0.03, Zp.hr);
      }
      if (nr) {
        rv(RH, 0, 0.06, 0.098);
        part(RH, nx + RX * s, ny + RY * s, nz + RZ * s, 4, 0.04, 0.01, 0.035, 0.01, 0.02, Zp.hr);
      }
      rv(RH, 0, 0.17, -0.01);
      if (v) part(RH, nx + RX * s, ny + RY * s, nz + RZ * s, 6, 0.105, 0.11, 0.075, 0.08, 0.09, Zp.hr);
    } else {
      rv(RH, 0, 0.145, -0.01);
      const cx = nx + RX * s,
        cy = ny + RY * s,
        cz = nz + RZ * s;
      part(RH, cx, cy, cz, 6, 0.106, 0.112, 0.112, 0.118, 0.04, SPAL.bn);
      rv(RH, 0, 0.185, -0.01);
      part(RH, nx + RX * s, ny + RY * s, nz + RZ * s, 6, 0.112, 0.118, 0.06, 0.065, 0.06, SPAL.bn);
      rv(RT, 0, 0.5, 0);
      part(RT, bx + RX * s, by + RY * s, bz + RZ * s, 6, 0.14, 0.12, 0.09, 0.08, 0.11, SPAL.jc, 0, -0.1);
    }
    // kollar
    for (let q = 0; q < 2; q++) {
      const sd = q ? -1 : 1;
      let sh, el, ro;
      if (zb) {
        const re = ((v + 1) & 1 ? 1 : -1) === sd;
        sh = re ? lrp(1.35, 1.3, rb) + 0.1 * Math.sin(phi + 1) : lrp(0.8, 1.2, rb) - 0.3 * Math.sin(phi) * sd;
        el = re ? lrp(0.3, 0.45, rb) : lrp(0.15, 0.7, rb);
        ro = 0.12;
      } else if (sd < 0) {
        sh = lrp(1.05, 1.42, aim) + F.kick;
        el = lrp(0.9, 0.35, aim);
        ro = lrp(-0.34, -0.16, aim);
      } else {
        sh = lrp(0.95, 1.32, aim) + F.kick;
        el = lrp(1.05, 0.5, aim);
        ro = lrp(-0.2, -0.1, aim);
      }
      rv(RT, sd * (zb ? 0.225 : 0.26), 0.5, 0);
      const sx = bx + RX * s,
        sy = by + RY * s,
        sz = bz + RZ * s,
        slv = zb ? Zp.sh : SPAL.jc;
      mj(RA, RT, -(sh - lean), 0, sd * ro);
      part(RA, sx, sy, sz, 6, 0.062, 0.062, 0.052, 0.052, -0.3, slv);
      rv(RA, 0, -0.3, 0);
      const ex = sx + RX * s,
        ey = sy + RY * s,
        ez = sz + RZ * s;
      mj(RO, RA, -el, 0, 0);
      part(RO, ex, ey, ez, 6, 0.052, 0.052, 0.042, 0.042, -0.28, zb ? Zp.sk : SPAL.jc);
      rv(RO, 0, -0.28, 0);
      const hx = ex + RX * s,
        hy = ey + RY * s,
        hz2 = ez + RZ * s;
      part(RO, hx, hy, hz2, 4, 0.04, 0.03, 0.035, 0.025, -0.1, zb ? Zp.sk : SPAL.gn);
    }
    if (!zb) {
      // sirt cantasi, yatak rulosu, tufek
      rv(RT, 0, 0.02, -0.19);
      part(RT, bx + RX * s, by + RY * s, bz + RZ * s, 4, 0.17, 0.09, 0.17, 0.11, 0.45, SPAL.pk);
      for (let q = 0; q < 2; q++) {
        rv(RT, q ? -0.2 : 0.2, 0.04, -0.2);
        part(RT, bx + RX * s, by + RY * s, bz + RZ * s, 4, 0.05, 0.07, 0.05, 0.06, 0.28, SPAL.pk, -0.04);
      }
      mj(RW, RT, 0, 0, -PI / 2);
      rv(RT, -0.17, 0.47, -0.2);
      part(RW, bx + RX * s, by + RY * s, bz + RZ * s, 6, 0.07, 0.07, 0.07, 0.07, 0.34, SPAL.gn, 0.1, -0.3);
      mj(RW, RT, PI / 2 - lrp(-0.3, 0.0, aim) - F.kick * 0.5, lrp(0.28, 0.02, aim), 0);
      rv(RT, lrp(0.12, 0.13, aim), lrp(0.34, 0.47, aim), lrp(0.04, 0.08, aim));
      const rx = bx + RX * s,
        ry = by + RY * s,
        rz = bz + RZ * s;
      part(RW, rx, ry, rz, 4, 0.035, 0.055, 0.03, 0.045, 0.55, SPAL.gn);
      rv(RW, 0, 0.55, 0);
      part(RW, rx + RX * s, ry + RY * s, rz + RZ * s, 6, 0.016, 0.016, 0.014, 0.014, 0.5, SPAL.gn);
      rv(RW, 0, 1.05, 0);
      MZL = [rx + RX * s, ry + RY * s, rz + RZ * s];
      rv(RW, 0, 0.8, 0);
      part(RW, rx + RX * s, ry + RY * s, rz + RZ * s, 6, 0.03, 0.03, 0.03, 0.03, 0.1, SPAL.lp, F.on * 0.5);
      LMP = [rx + RX * s, ry + RY * s, rz + RZ * s, RW[1], RW[4], RW[7]];
    }
    flush(F.g);
  };
  const mkF = () => ({ g: null, x: 0, z: 0, psi: 0, s: 1, v: 0, c: 0, rb: 0, hy: 0, lm: 1, k: 0, yw: 0, aim: 0, kick: 0, on: 0 });
  const SV = mkF();
  SV.k = 1;
  // ---- onceden cizilen resimler
  const PPM = 22 * K,
    ZW = 1.5 * PPM,
    ZH = 2.1 * PPM,
    ATY = [0, 0],
    atlas = pit =>
      once(() => {
        const c = CV(8 * ZW, 18 * ZH),
          g = c.getContext('2d'),
          F = mkF(),
          f = PPM * 40;
        g.lineJoin = 'round';
        g.lineWidth = 0.6;
        F.g = g;
        for (let v = 0; v < 3; v++)
          for (let ph = 0; ph < 6; ph++)
            for (let h = 0; h < 8; h++) {
              g.save();
              g.translate(h * ZW, (v * 6 + ph) * ZH);
              g.beginPath();
              g.rect(0, 0, ZW, ZH);
              g.clip();
              setc(0, 0.9 + 40 * Math.sin(pit), -40 * Math.cos(pit), 0, pit, f, ZW / 2, ZH * 0.46);
              F.v = v;
              F.c = ph / 6;
              F.psi = (h * PI) / 4;
              F.lm = 0.7;
              F.hy = 0;
              pose(F, 0);
              g.restore();
            }
        pj(0, 0, 0);
        ATY[pit > 0.5 ? 1 : 0] = PY;
        return c;
      });
  const TP = 34 * K,
    TW = 7.6 * TP,
    TH = 12.6 * TP,
    TY = [0, 0],
    trees = pit =>
      once(() => {
        const c = CV(3 * TW, TH),
          g = c.getContext('2d');
        g.lineJoin = 'round';
        g.lineWidth = 0.7;
        for (let v = 0; v < 3; v++) {
          g.save();
          g.translate(v * TW, 0);
          SC = 1;
          setc(0, 5 + 70 * Math.sin(pit), -70 * Math.cos(pit), 0, pit, TP * 70, TW / 2, TH * 0.55);
          if (pit > 0.5) {
            // ustten: yildiz seklinde konifer, ucgen yuzler
            const cx = TW / 2,
              cy = TH * 0.5;
            for (let i = 0; i < 4; i++) {
              const R = (3.1 - i * 0.62) * TP,
                np = 9 + (v + i) % 2,
                rot = hz(v * 5 + i, 3) * 6;
              for (let k = 0; k < np * 2; k++) {
                const a0 = rot + (k * PI) / np,
                  a1 = rot + ((k + 1) * PI) / np,
                  r0 = k % 2 ? R * 0.58 : R,
                  r1 = k % 2 ? R : R * 0.58,
                  am = (a0 + a1) / 2,
                  u = 0.1 + 0.3 * Math.max(0, Math.cos(am - 0.9)) + (hz(k + i * 31, v) - 0.5) * 0.1 + i * 0.04;
                g.fillStyle = g.strokeStyle = rgb(tone('fol', u, v * 40 + i * 7 + k));
                g.beginPath();
                g.moveTo(cx, cy - i * 0.1 * TP);
                g.lineTo(cx + Math.cos(a0) * r0, cy - i * 0.1 * TP + Math.sin(a0) * r0 * 0.9);
                g.lineTo(cx + Math.cos(a1) * r1, cy - i * 0.1 * TP + Math.sin(a1) * r1 * 0.9);
                g.closePath();
                g.fill();
                g.stroke();
              }
            }
            g.restore();
            continue;
          }
          part(RI, 0, 0, 0, 6, 0.3, 0.3, 0.2, 0.2, 3, pal('bark', v), 0, 5);
          const nT = 4 + (v === 1 ? 1 : 0),
            r0 = [2.7, 2.2, 1.7, 1.2, 0.8];
          SC = 1;
          for (let i = 0; i < nT; i++) {
            mj(RA, RI, 0, i * 0.9 + v, 0);
            part(RA, 0, 1.3 + i * (v === 2 ? 1.75 : 2), 0, 7, r0[i], r0[i], 0, 0, 3.4 - i * 0.12, pal('fol', v * 3 + i), 0, -i);
          }
          flush(g);
          g.restore();
        }
        TY[pit > 0.5 ? 1 : 0] = pit > 0.5 ? TH * 0.5 + 0.4 * TP : (pj(0, 0, 0), PY);
        return c;
      });
  const treeS = trees(0.06),
    treeT = trees(1.0),
    atS = atlas(0.1),
    atT = atlas(0.96);
  // arka plan: gok, gunes, bulut, uc tepe sirasi (aci basina 700 birim, ufuk 430)
  const pano = once(() => {
    const w = 1900,
      h = 760,
      c = CV(w * K, h * K),
      g = c.getContext('2d'),
      hy = 430,
      sx = 1342,
      sy = 392;
    g.scale(K, K);
    g.lineJoin = 'round';
    g.lineWidth = 0.7;
    let q = g.createRadialGradient(sx, sy, 0, sx, sy, 385);
    [
      [0, '#FFC8A0F0'],
      [0.1, '#FFA27AC0'],
      [0.35, '#FF8A7560'],
      [1, '#FF8A7500'],
    ].forEach(([o, x]) => q.addColorStop(o, x));
    g.fillStyle = q;
    g.fillRect(0, 0, w, h);
    g.fillStyle = LG(g, 0, sy - 70, 0, sy + 70, [0, '#FFEBD2'], [1, '#FFB48A']);
    g.beginPath();
    g.arc(sx, sy, 64, 0, 7);
    g.fill();
    // bulut seritleri
    g.filter = 'blur(2.5px)';
    for (let i = 0; i < 11; i++) {
      const x = 80 + i * 170 + hz(i, 1) * 90,
        y = 190 + hz(i, 2) * 190 - (i % 3) * 18,
        l = 220 + hz(i, 3) * 360,
        t = 8 + hz(i, 4) * 16,
        near = Math.max(0, 1 - Math.abs(x - sx) / 700);
      g.fillStyle = `rgba(${(255 * (0.7 + 0.3 * near)) | 0},${(130 + 40 * near) | 0},${(120 + 20 * near) | 0},${0.35 + 0.3 * near})`;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + l * 0.3, y - t);
      g.lineTo(x + l, y - t * 0.25);
      g.lineTo(x + l * 0.7, y + t * 0.3);
      g.closePath();
      g.fill();
      g.fillStyle = 'rgba(54,36,70,0.5)';
      g.beginPath();
      g.moveTo(x + l * 0.05, y + t * 0.2);
      g.lineTo(x + l * 0.7, y + t * 0.3);
      g.lineTo(x + l * 0.85, y + t * 0.9);
      g.lineTo(x + l * 0.3, y + t * 1.1);
      g.closePath();
      g.fill();
    }
    g.filter = 'none';
    // tepeler: ucgen yuzler, egim sagi gostereni isik alir
    const sira = (m, base, amp, seed, step, sis, fog) => {
      const n = Math.ceil(w / step) + 2,
        T = [],
        M = [];
      for (let i = 0; i < n; i++) {
        const x = i * step - step * 0.5 + (hz(i, seed) - 0.5) * step * 0.5;
        T.push([x, base - amp * (NZ(i * 0.17 + seed * 7, seed * 5.3, 256, 3) * 1.25 - 0.18)]);
        M.push([x + (hz(i, seed + 4) - 0.5) * step * 0.4, 0]);
        M[i][1] = lrp(T[i][1], base + 12, 0.45 + (hz(i, seed + 2) - 0.5) * 0.2);
      }
      const tri = (a, b, d, u, k) => {
        const col = rgb(tone(m, u, seed * 100 + k));
        g.fillStyle = g.strokeStyle = col;
        g.beginPath();
        g.moveTo(a[0], a[1]);
        g.lineTo(b[0], b[1]);
        g.lineTo(d[0], d[1]);
        g.closePath();
        g.fill();
        g.stroke();
      };
      for (let i = 0; i < n - 1; i++) {
        const sl = (T[i + 1][1] - T[i][1]) / step,
          u = Math.min(0.95, Math.max(0.1, 0.42 + sl * 5.5)) + (hz(i, seed + 7) - 0.5) * 0.08;
        tri(T[i], T[i + 1], M[i], u, i);
        tri(T[i + 1], M[i + 1], M[i], u * 0.8 - 0.05, i + 400);
        g.fillStyle = g.strokeStyle = rgb(tone(m, 0.22, seed));
        g.beginPath();
        g.moveTo(M[i][0], M[i][1]);
        g.lineTo(M[i + 1][0], M[i + 1][1]);
        g.lineTo(M[i + 1][0], base + 14);
        g.lineTo(M[i][0], base + 14);
        g.closePath();
        g.fill();
        g.stroke();
        if (sis) {
          // agac dizisi: kucuk ucgen dislerle
          for (let x = T[i][0]; x < T[i + 1][0]; x += 7) {
            const y = lrp(T[i][1], T[i + 1][1], (x - T[i][0]) / step) + 1,
              hh = 8 + hz(x | 0, seed) * 12;
            g.fillStyle = g.strokeStyle = rgb(mix(tone(m, 0.18 + hz(x | 0, 3) * 0.1), hex(fog), 0.3));
            g.beginPath();
            g.moveTo(x - 4.5, y + 2);
            g.lineTo(x, y - hh);
            g.lineTo(x + 4.5, y + 2);
            g.closePath();
            g.fill();
            g.stroke();
          }
        }
      }
      g.fillStyle = LG(g, 0, base - amp * 1.15, 0, base + 14, [0, fog + '00'], [1, fog + 'D8']);
      g.fillRect(0, base - amp * 1.15, w, amp * 1.15 + 14);
    };
    sira('hf', hy - 4, 70, 3, 46, 0, '#F29A88');
    sira('hm', hy - 2, 46, 5, 36, 0, '#C07A80');
    sira('hn', hy, 30, 8, 30, 1, '#7A546C');
    g.globalCompositeOperation = 'destination-in';
    g.fillStyle = LG(g, 0, 0, w, 0, [0, '#0000'], [0.04, '#000F'], [0.96, '#000F'], [1, '#0000']);
    g.fillRect(0, 0, w, h);
    g.fillStyle = LG(g, 0, 0, 0, h, [0, '#0000'], [0.34, '#000F'], [1, '#000F']);
    g.fillRect(0, 0, w, h);
    return c;
  });
  // ---- sabit dunya
  const STAT = [],
    add = (x, y, z, r, d, o, b = 0, P) => (STAT.push({ x, y, z, r, d, o, b, P, nr: 0, dt: null }), STAT[STAT.length - 1]);
  const quad = (x0, x1, z0, z1, y = 0) => Float32Array.of(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1),
    drawQ = (g, it) => {
      GS = it.nr < 160;
      for (const [a, n, col] of it.o) gpoly(g, a, n, col);
      GS = true;
      if (it.nr < 70 && it.dt) for (const [a, n, col] of it.dt) gpoly(g, a, n, col);
    };
  // yol, kenarlar ve arazi: 10 m'lik dilimler, arazi ucgenleri hafif farkli tonda
  const csx = 17,
    csz = 6,
    mkx = csx + 18,
    ICX = 24.8,
    ICZ = 5;
  const arazi = (q, x0, x1, z, i, k) => {
    const zm = z + 5 + (hz(i, 80 + k) - 0.5) * 6,
      T = (x, y, a) => {
        const cx = (x[0] + x[3] + x[6]) / 3,
          cz = (x[2] + x[5] + x[8]) / 3;
        q.push([x, 3, rgb(tone('grs', 0.27 + 0.12 * NZ((cx + 300) * 0.02, (cz + 300) * 0.02, 256, 3) + (hz(i * 9 + a, k) - 0.5) * 0.02, 0))]);
      };
    T(Float32Array.of(x0, 0, z, x1, 0, z, x0, 0, zm), 0, 0);
    T(Float32Array.of(x1, 0, z, x1, 0, z + 10, x0, 0, zm), 0, 1);
    T(Float32Array.of(x0, 0, z + 10, x0, 0, zm, x1, 0, z + 10), 0, 2);
    T(Float32Array.of(x0, 0, zm, x1, 0, z + 10, x1, 0, z), 0, 3);
  };
  const weeds = (q, x, z, i) => {
    for (let b = 0; b < 4; b++) {
      const h = 0.22 + hz(i, b) * 0.22,
        o = (hz(i, b + 9) - 0.5) * 0.3,
        d = (hz(i, b + 5) - 0.5) * 0.3;
      q.push([Float32Array.of(x + d - 0.035, 0, z + d, x + d + 0.035, 0, z + d, x + d + o, h, z + d), 3, rgb(tone('fol', 0.4 + hz(i, b + 2) * 0.3, i * 5 + b))]);
    }
  };
  // beton yuzeyi ayrintilari: derz, catlak, yag lekesi, su birikintisi, cop
  const detay = (q, x, z, i) => {
    const w = 9.7,
      d = 10.1,
      dk = rgb(tone('conc', 0.08));
    q.push([quad(x, x + 0.08, z, z + d, 0.012), 4, dk], [quad(x, x + w, z, z + 0.08, 0.012), 4, dk]);
    const cx = x + 1 + hz(i, 1) * 7,
      cz = z + 1 + hz(i, 2) * 7;
    q.push([Float32Array.of(cx, 0.013, cz, cx + 0.05, 0.013, cz, cx + 1.4, 0.013, cz + 1.9, cx + 1.35, 0.013, cz + 1.9), 4, dk]);
    q.push([Float32Array.of(cx + 1.4, 0.013, cz + 1.9, cx + 1.45, 0.013, cz + 1.9, cx + 2.4, 0.013, cz + 2.5, cx + 2.35, 0.013, cz + 2.5), 4, dk]);
    weeds(q, cx + 1.4, cz + 1.9, i);
    if (i % 3 === 0) {
      const ox = x + 2 + hz(i, 3) * 5,
        oz = z + 2 + hz(i, 4) * 5,
        a = [];
      for (let k = 0; k < 7; k++) a.push(ox + Math.cos(k * 0.9) * (0.9 + hz(i, k) * 0.6), 0.014, oz + Math.sin(k * 0.9) * (0.6 + hz(i, k + 8) * 0.5));
      q.push([Float32Array.from(a), 7, 'rgba(12,8,18,0.45)']);
    }
    if (i % 4 === 1) {
      const ox = x + 3 + hz(i, 5) * 4,
        oz = z + 3 + hz(i, 6) * 4,
        a = [];
      for (let k = 0; k < 8; k++) a.push(ox + Math.cos(k * 0.785) * (1.3 + hz(i, k) * 0.5), 0.016, oz + Math.sin(k * 0.785) * (0.8 + hz(i, k + 8) * 0.4));
      q.push([Float32Array.from(a), 8, 'rgba(200,120,130,0.3)']);
      q.push([Float32Array.of(ox - 0.5, 0.017, oz, ox + 0.2, 0.017, oz - 0.2, ox + 0.6, 0.017, oz + 0.1), 3, 'rgba(255,214,176,0.2)']);
    }
    const lx = x + 1 + hz(i, 7) * 8,
      lz = z + 1 + hz(i, 8) * 8;
    q.push([quad(lx, lx + 0.2, lz, lz + 0.13, 0.02), 4, rgb(tone('sign', 0.5 + hz(i, 9) * 0.2))]);
    q.push([quad(lx + 1.3, lx + 1.45, lz + 0.8, lz + 0.95, 0.02), 4, rgb(tone('red', 0.5))]);
  };
  for (let z = -130, i = 0; z < 300; z += 10, i++) {
    const st = z >= -10 && z < 20,
      q = [];
    arazi(q, -140, -50, z, i, 0);
    arazi(q, -50, -8.5, z, i, 1);
    if (st) arazi(q, 44, 140, z, i, 2);
    else arazi(q, 5.6, 50, z, i, 2), arazi(q, 50, 140, z, i, 3);
    q.push(
      [quad(-4.3, 4.3, z, z + 10), 4, rgb(tone('road', 0.6 + (hz(i, 1) - 0.5) * 0.12, i + 1))],
      [quad(4.3, 5.6, z, z + 10), 4, rgb(tone('conc', 0.36 + (hz(i, 2) - 0.5) * 0.06, i + 40))],
      [quad(-8.5, -4.3, z, z + 10), 4, rgb(tone('grs', 0.38 + (hz(i, 3) - 0.5) * 0.06, i + 80))],
      [quad(-0.08, 0.08, z + 3, z + 6.4, 0.01), 4, rgb(tone('sign', 0.62))],
      [quad(-4.0, -3.9, z + 0.4, z + 9.6, 0.01), 4, rgb(tone('sign', 0.4))],
      [quad(3.9, 4.0, z + 0.4, z + 9.6, 0.01), 4, rgb(tone('sign', 0.4))],
    );
    for (let k = 0; k < 3; k++) {
      const cx = (hz(i, 10 + k) - 0.5) * 6.4,
        cz = z + 1 + k * 3 + hz(i, 14 + k) * 2;
      q.push([Float32Array.of(cx - 0.035, 0.01, cz, cx + 0.035, 0.01, cz, cx + 0.5 + 0.035, 0.01, cz + 2.4, cx + 0.5 - 0.035, 0.01, cz + 2.4), 4, rgb(tone('road', 0.1))]);
    }
    const dq = [];
    for (let k = 0; k < 5; k++) dq.push([quad(4.3, 4.58, z + k * 2 + 0.1, z + k * 2 + 1.75, 0.02), 4, rgb(tone('conc', 0.55 + hz(i + k, 5) * 0.1, k))]);
    for (let k = 0; k < 4; k++) {
      const wx = k % 2 ? 6 + hz(i, 90 + k) * 8 : -5 - hz(i, 90 + k) * 8;
      if (st && wx > 0) continue;
      weeds(dq, wx, z + hz(i, 94 + k) * 10, i + k);
    }
    for (let k = 0; k < 6; k++) weeds(dq, k % 2 ? 5.9 + hz(i, 100 + k) * 2 : -4.8 - hz(i, 100 + k) * 3, z + hz(i, 110 + k) * 10, i * 7 + k);
    for (let k = 0; k < 4; k++) {
      const zp = z + k * 2.5;
      for (const fx of st ? [-9.6] : [-9.6, 9.2]) {
        dq.push([Float32Array.of(fx - 0.06, 0, zp, fx + 0.06, 0, zp, fx + 0.06, 0.95, zp, fx - 0.06, 0.95, zp), 4, rgb(tone('bark', 0.34))]);
        dq.push([quad(fx - 0.04, fx + 0.04, zp, zp + 2.5, 0.8), 4, rgb(tone('bark', 0.5))], [quad(fx - 0.04, fx + 0.04, zp, zp + 2.5, 0.45), 4, rgb(tone('bark', 0.45))]);
      }
    }
    add(0, 0, z, 8, drawQ, q, 0, Float32Array.of(-140, z, 140, z, 140, z + 10, -140, z + 10)).dt = dq;
  }
  // beton avlu
  for (let x = 5.6, i = 0; x < 44; x += 9.6)
    for (let z = -10; z < 20; z += 10, i++) {
      const dq = [];
      detay(dq, x, z, i);
      add(
        x,
        0,
        z,
        8,
        drawQ,
        [[quad(x, x + 9.7, z, z + 10.1), 4, rgb(tone('conc', 0.5 + (hz(i, 6) - 0.5) * 0.08, i + 7))]],
        0,
        Float32Array.of(x, z, x + 9.6, z, x + 9.6, z + 10, x, z + 10),
      ).dt = dq;
    }
  // agaclar
  for (let gx = -8; gx < 9; gx++)
    for (let gz = -6; gz < 14; gz++) {
      const i = gx * 40 + gz + 500,
        x = gx * 20 + (hz(i, 1) - 0.5) * 16,
        z = gz * 20 + (hz(i, 2) - 0.5) * 16;
      if (hz(i, 3) > 0.5 || Math.abs(x) < 12 || (x > -2 && x < 56 && z > -24 && z < 36)) continue;
      add(x, 0, z, 6, drawTree, { v: i % 3, s: 0.8 + hz(i, 4) * 0.55 });
    }
  function drawTree(g, it) {
    pj(it.x, 0, it.z);
    const top = C.pit > 0.5 ? 1 : 0,
      s = ((C.f / PZ) * it.o.s) / TP;
    g.drawImage(top ? treeT() : treeS(), it.o.v * TW, 0, TW, TH, PX - (TW / 2) * s, PY - TY[top] * s, TW * s, TH * s);
  }
  // telefon diregi
  for (let z = -110, i = 0; z < 280; z += 38, i++) add(-10.5, 3, z + (hz(i, 3) - 0.5) * 8, 4, drawPole, null);
  function drawPole(g, it) {
    SC = 1;
    part(RI, it.x, 0, it.z, 4, 0.13, 0.13, 0.1, 0.1, 7.6, pal('bark', 1));
    part(RI, it.x, 6.7, it.z, 4, 0.95, 0.05, 0.95, 0.05, 0.12, pal('bark', 1));
    part(RI, it.x, 7.1, it.z, 4, 0.6, 0.05, 0.6, 0.05, 0.12, pal('bark', 1));
    flush(g);
  }
  // benzinlik: sacak, direkler, pompalar
  add(csx, 2, csz, 14, drawStation, null, 0);
  const PM = [
    [csx - 2.4, csz - 1.9],
    [csx - 2.4, csz + 2],
    [csx + 2.4, csz - 1.9],
    [csx + 2.4, csz + 2],
  ];
  function drawStation(g) {
    SC = 1;
    const sl = pal('roof'),
      rd = pal('red'),
      st = pal('steel'),
      cn = pal('conc', 2);
    part(RI, csx, 4.1, csz, 4, 7.5, 4.9, 7.5, 4.9, 0.5, rd, 0, -2);
    part(RI, csx, 4.6, csz, 4, 7.2, 4.6, 7.2, 4.6, 0.32, sl, 0, -2);
    for (const [x, z] of [
      [csx - 6.3, csz - 3.6],
      [csx + 6.3, csz - 3.6],
      [csx - 6.3, csz + 3.6],
      [csx + 6.3, csz + 3.6],
    ])
      part(RI, x, 0, z, 4, 0.28, 0.28, 0.26, 0.26, 4.1, cn);
    for (const [x, z] of PM) {
      part(RI, x, 0, z, 4, 0.42, 0.28, 0.4, 0.26, 1.5, rd);
      part(RI, x, 1.5, z, 4, 0.46, 0.3, 0.46, 0.3, 0.2, st);
    }
    flush(g);
    for (const [x, z] of PM) gpoly(g, Float32Array.of(x - 0.2, 1.05, z - 0.29, x + 0.2, 1.05, z - 0.29, x + 0.2, 1.3, z - 0.29, x - 0.2, 1.3, z - 0.29), 4, 'rgba(255,210,160,0.9)');
    for (const x of [csx - 3.5, csx + 3.7]) gpoly(g, Float32Array.of(x - 0.9, 4.4, csz - 1.6, x + 0.9, 4.4, csz - 1.6, x + 0.9, 4.4, csz + 1.6, x - 0.9, 4.4, csz + 1.6), 4, 'rgba(255,230,190,0.95)');
  }
  // market binasi
  add(mkx, 2, 4.5, 14, drawStore, null);
  function drawStore(g) {
    SC = 1;
    part(RI, mkx, 0, 4.5, 4, 6, 9.5, 6, 9.5, 3.7, pal('wall'));
    part(RI, mkx, 3.7, 4.5, 4, 6.3, 9.8, 6.3, 9.8, 0.45, pal('roof'));
    flush(g);
    const wx = mkx - 6.03;
    for (let i = 0; i < 3; i++) {
      const z = -2.5 + i * 5.2;
      gpoly(g, Float32Array.of(wx, 0.9, z, wx, 0.9, z + 3.6, wx, 2.7, z + 3.6, wx, 2.7, z), 4, i !== 1 ? 'rgba(255,210,150,0.92)' : 'rgba(26,20,34,0.95)');
    }
    gpoly(g, Float32Array.of(mkx - 5, 0.9, -5.03, mkx - 1, 0.9, -5.03, mkx - 1, 2.7, -5.03, mkx - 5, 2.7, -5.03), 4, 'rgba(255,196,140,0.85)');
  }
  // tabela diregi: kirik, bos tabela
  add(7.6, 4, -8.5, 8, drawSign, null);
  function drawSign(g) {
    SC = 1;
    part(RI, 7.6, 0, -8.5, 6, 0.17, 0.17, 0.12, 0.12, 9.6, pal('steel'));
    mj(RW, RI, 0, 0, PI / 2 + 0.05);
    part(RW, 7.6, 9.2, -8.5, 4, 0.06, 0.06, 0.06, 0.06, 1.7, pal('steel'));
    mj(RA, RI, 0, 0, 0.34);
    part(RA, 6.1 + 0.52 * 0.5 * 0, 7.3, -8.55, 4, 1.45, 0.07, 1.45, 0.07, 1.9, pal('sign'), 0, -0.2);
    part(RA, 5.9, 7.86, -8.62, 4, 1.35, 0.03, 1.35, 0.03, 0.34, pal('red'), 0, -0.3);
    flush(g);
  }
  // kaza yapmis araba
  add(-2.4, 0.8, 16, 6, drawCar, null);
  function drawCar(g) {
    SC = 1;
    const R = RO,
      cr = pal('car'),
      gl = pal('glass'),
      gn = pal('gun');
    mj(R, RI, 0.0, 0.6, 0.06);
    const P = (x, y, z) => {
      rv(R, x, y, z);
      return [-2.4 + RX, RY, 16 + RZ];
    };
    let p = P(0, 0.3, 0);
    part(R, p[0], p[1], p[2], 4, 0.9, 2.2, 0.88, 2.15, 0.65, cr);
    p = P(0, 0.95, -0.2);
    part(R, p[0], p[1], p[2], 4, 0.8, 1.1, 0.68, 0.8, 0.6, gl);
    p = P(0, 1.55, -0.2);
    part(R, p[0], p[1], p[2], 4, 0.7, 0.82, 0.7, 0.8, 0.09, cr);
    mj(RW, R, 0, 0, PI / 2);
    for (const [x, z, o] of [
      [-0.9, 1.4, 0],
      [0.9, 1.4, 1],
      [-0.9, -1.4, 1],
      [0.9, -1.4, 1],
    ]) {
      if (!o) continue;
      p = P(x + (x > 0 ? 0.14 : -0.14), 0.36, z);
      part(RW, p[0], p[1], p[2], 8, 0.36, 0.36, 0.36, 0.36, x > 0 ? 0.28 : -0.28, gn);
    }
    mj(RF, R, -0.8, 0, 0);
    p = P(0, 0.95, 0.95);
    part(RF, p[0], p[1], p[2], 4, 0.76, 0.5, 0.76, 0.5, 0.07, cr);
    flush(g);
  }
  // sokak lambasi
  add(5.4, 3, 13, 6, drawLamp, null);
  function drawLamp(g) {
    SC = 1;
    part(RI, 5.4, 0, 13, 6, 0.12, 0.12, 0.08, 0.08, 6.8, pal('steel'));
    mj(RW, RI, 0, 0, PI / 2 - 0.1);
    part(RW, 5.4, 6.8, 13, 4, 0.05, 0.05, 0.05, 0.05, 1.6, pal('steel'));
    part(RI, 3.9, 6.55, 13, 4, 0.36, 0.2, 0.3, 0.16, 0.2, pal('lamp'), 0.4);
    flush(g);
  }
  // ---- zombi havuzu ve ogeler
  const NZB = 840,
    ZB = Array.from({ length: NZB }, () => mkF()),
    ZA = new Float32Array(NZB),
    ZI = [],
    SB = new Float32Array(12),
    LST = [],
    KEY = new Float64Array(2048);
  let FL = 0,
    LAMP = 1,
    TT = 0;
  // uzun, yumusak golge: isik onde sagda, golge geriye ve sola uzanir
  const shadow = (g, x, z, w, hgt, al) => {
    const len = hgt * 2.3,
      ex = x - 0.53 * len,
      ez = z - 0.85 * len,
      px = 0.85 * w,
      pz = -0.53 * w;
    SB[0] = x + px;
    SB[2] = z + pz;
    SB[3] = x - px;
    SB[5] = z - pz;
    SB[6] = ex - px * 0.35;
    SB[8] = ez - pz * 0.35;
    SB[9] = ex + px * 0.35;
    SB[11] = ez + pz * 0.35;
    SB[1] = SB[4] = SB[7] = SB[10] = 0.015;
    gpoly(g, SB, 4, `rgba(14,8,22,${al * 0.55})`);
  };
  function drawZ(g, it) {
    const i = it.o,
      z = ZB[i];
    pj(z.x, 0, z.z);
    const d = PZ,
      top = C.pit > 0.5 ? 1 : 0;
    if (!top) shadow(g, z.x, z.z, 0.3 * z.s, 1.8 * z.s, 0.5);
    if (!top && d < 52 && z.live) {
      z.g = g;
      pose(z, FL * 0.7);
    } else {
      const s = (C.f / d / PPM) * z.s,
        h = (Math.round(z.psi / (PI / 4)) % 8 + 8) % 8,
        ph = Math.floor(((z.c * 6) % 6 + 6) % 6),
        im = top ? atT() : atS();
      if (ZA[i] < 1) g.globalAlpha = ZA[i];
      g.drawImage(im, h * ZW, (z.v * 6 + ph) * ZH, ZW, ZH, PX - (ZW / 2) * s, PY - ATY[top] * s, ZW * s, ZH * s);
      g.globalAlpha = 1;
    }
  }
  const SVI = {
    x: 0,
    y: 0.9,
    z: 0,
    r: 0,
    b: 0,
    o: null,
    d: g => {
      SV.g = g;
      shadow(g, SV.x, SV.z, 0.3, 1.8, 0.5);
      pose(SV, FL * 0.3);
    },
  };
  const BMI = { x: 0, y: 0, z: 0, r: 0, b: 0, o: null, d: g => beamFx(g) };
  function drawGlow(g, it) {
    pj(it.x, it.y, it.z);
    if (PZ < 1) return;
    glow(g, PX, PY, (C.f * it.o[0]) / PZ, it.o[1], it.o[2] * LAMP);
  }
  // ogeye bagli isik: pencere ve lambalar
  add(csx - 3.5, 4.2, csz, 0, drawGlow, [9, '#FFD2A0', 0.6]);
  add(csx + 3.7, 4.2, csz, 0, drawGlow, [9, '#FFD2A0', 0.6]);
  add(mkx - 6.2, 1.8, 0.2, 0, drawGlow, [7, '#FFC890', 0.5]);
  add(mkx - 6.2, 1.8, 10, 0, drawGlow, [7, '#FFC890', 0.5]);
  add(3.9, 6.4, 13, 0, drawGlow, [6, '#FFD2A0', 0.6]);
  const poolAt = (g, x, z, r, a) => {
    pj(x, 0, z);
    if (PZ < 1) return;
    const k = (C.f * r) / PZ,
      el = Math.max(0.07, Math.min(1, C.y / Math.hypot(C.y, PZ * 1.0)));
    g.save();
    g.translate(PX, PY);
    g.scale(1, el);
    glow(g, 0, 0, k, '#FFD2A0', a * LAMP);
    g.restore();
  };
  // sis perdeleri: ufuk bandina, derinlige gore
  const VL = [300, 210, 140, 95, 62, 46, 34, 24, 15].map((d, i) => ({
    x: 0,
    y: 0,
    z: 0,
    r: 0,
    b: 0,
    o: { d, a: 0, a0: [0.34, 0.3, 0.28, 0.26, 0.22, 0.2, 0.17, 0.14, 0.1][i], c: mix(hex('#D68780'), hex('#3E2E4C'), i / 8) },
    d: (g, it) => {
      const o = it.o,
        a = o.a0 * FOGK;
      if (a < 0.01) return;
      const wx = C.x + C.sy * o.d,
        wz = C.z + C.cy * o.d;
      pj(wx, 0, wz);
      const y1 = PY;
      pj(wx, 8, wz);
      const y0 = Math.min(PY, y1 - 4);
      if (y1 < 0) return;
      g.fillStyle = LG(g, 0, y0, 0, y1, [0, rgb(o.c, 0)], [0.7, rgb(o.c, a * 0.85)], [1, rgb(o.c, a)]);
      g.fillRect(0, y0, 4000, y1 - y0 + 1);
    },
  }));
  let FOGK = 1;
  // ---- sahne durumu
  const S = { r0: 0, nz: 0, beam: 0, flash: 0, veilA: 0, veilC: '#0C101A', dark: 0, crow: 0, t: 0, pad: 0 },
    G = x => {
      const t = Math.max(0, x);
      return 0.5 * (t <= 1 ? t * t * t - (t * t * t * t) / 2 : 0.5 + (t - 1));
    },
    ST = { x: 3.6, z: -2.0 },
    zset = (i, x, z, psi, c, rb, v, s, live, hy = 0) => {
      const Z = ZB[i];
      Z.x = x;
      Z.z = z;
      Z.psi = psi;
      Z.c = c;
      Z.rb = rb;
      Z.v = v;
      Z.s = s;
      Z.lm = 0.62 + 0.3 * hz(i, 9);
      Z.live = live;
      Z.ring = false;
      Z.hy = hy;
      ZA[i] = 1;
    };
  const scene = (W, H, p, T0, mxv) => {
    const full = p.mode === 'full',
      card = p.mode === 'card',
      t = full ? p.t : T0,
      f0 = Math.min(H * 0.95, W * 1.25),
      f = Math.max(f0, W * 0.55),
      pt = Math.min(1, Math.max(0, (1.15 - W / H) / 0.6));
    let nz = 0;
    FOGK = 1;
    FL = 0;
    S.beam = S.flash = S.crow = S.pad = 0;
    S.r0 = 99999;
    S.veilA = 0;
    S.t = t;
    S.dark = 0;
    SV.v = 0;
    SV.s = 1;
    SV.kick = 0;
    SV.on = 0;
    SV.aim = 0;
    SV.yw = 0;
    SV.psi = 0;
    SV.x = ST.x;
    SV.z = ST.z;
    SV.c = T0 * 0.27;
    LAMP = 0.92 + 0.05 * Math.sin(T0 * 2.1) + 0.03 * Math.sin(T0 * 5.3 + 1);
    if (!full) {
      // duran sahne: hayatta kalan yolun basinda, benzinlik uzakta; zombiler gorunmeyen kenarda dolasir
      const ZO = -32;
      SV.z = ZO;
      SV.yw = 0.28 * Math.sin(T0 * 0.45) + 0.1;
      SV.on = 1;
      SV.c = T0 * 0.27;
      for (let i = 0; i < 7; i++) {
        const near = i < 4,
          dir = i % 3 === 0 ? -1 : 1,
          v = 0.7 * dir,
          span = near ? 44 : 120,
          x = ((((hz(i, 31) * span + v * T0) % span) + span) % span) - span / 2 + (near ? -2 : 6),
          z = near ? ZO + 13 + hz(i, 32) * 9 : ZO + 42 + hz(i, 32) * 30;
        zset(nz++, x, z, Math.atan2(v, -0.35), hz(i, 33) + T0 * 0.6, 0, i % 3, near ? 1 : 1.2, near);
      }
      if (card) setc(5.2, 1.5, ZO - 6, 0.02 - mxv * 0.03, 0, f, W * 0.5, H * 0.46);
      else setc(5.2, 1.5, ZO - 9, 0.02 - mxv * 0.03, 0, f, W * 0.7, H * 0.44);
      S.beam = 1;
      S.crow = 1;
    } else {
      FOGK = lrp(1.15, 0.5, smo((t - 1.9) / 0.8));
      const run = smo((t - 3.1) / 0.5),
        tm = Math.min(t, 6.6),
        dist = 0.72 * tm + 14 * G((tm - 3.1) / 0.5),
        cyc = 0.62 * tm + 1.58 * G((tm - 3.1) / 0.5);
      for (let i = 0; i < 10; i++) {
        const hot = i % 3 === 0,
          x0 = hot ? [-1, 1.5, 6.5, 9][i / 3] : -11 + (i / 9) * 27 + (hz(i, 2) - 0.5) * 3,
          z0 = hot ? 10 + 3 * hz(i, 3) : 18 + 14 * hz(i, 3),
          dx = (hot ? ST.x + (i % 2 ? 1.2 : -1.0) : ST.x) - x0,
          dz = (hot ? ST.z + 1.5 : ST.z) - z0,
          L = Math.hypot(dx, dz),
          cap = L - (hot ? 0.3 : 8),
          d = cap * (1 - Math.exp((-dist * (0.9 + 0.2 * hz(i, 4))) / cap));
        zset(nz++, x0 + (dx / L) * d, z0 + (dz / L) * d, Math.atan2(dx, dz), hz(i, 5) + cyc, run, i % 3, 0.95 + 0.12 * hz(i, 6), true, lrp((hz(i, 8) - 0.5) * 1.3, 0, smo((t - 2.55 - hz(i, 7) * 0.25) / 0.18)));
      }
      for (let i = 0; i < 20; i++) {
        zset(nz++, -40 + hz(i, 41) * 100, 46 + hz(i, 42) * 90 - 0.72 * t, PI + (hz(i, 43) - 0.5) * 0.6, hz(i, 44) + cyc, 0, i % 3, 1, false);
        ZA[nz - 1] = 1 - smo((t - 4.4) / 0.4);
      }
      const nR = SM ? 340 : 520,
        rs = lrp(1, 0.75, pt),
        zs = lrp(1.2, 1.5, pt);
      S.r0 = nz;
      for (let i = 0; i < nR; i++) {
        const a = (hz(i, 61) < 0.7 ? ((hz(i, 60) * 7) | 0) * 0.9 + 0.3 + (hz(i, 51) - 0.5) * 0.8 : hz(i, 51) * PI2) + 0.04 * Math.sin(t * 0.7 + i),
          r = (22 + 55 * Math.pow(hz(i, 52), 1.6)) * rs - (1.6 + 1.4 * hz(i, 54)) * Math.max(0, t - 4.4),
          x = ICX + Math.cos(a) * r;
        zset(nz++, x, ICZ + Math.sin(a) * r, Math.atan2(-Math.cos(a), -Math.sin(a)), hz(i, 53) + t * 0.55, 0, i % 3, zs, false);
        ZB[nz - 1].ring = true;
        ZA[nz - 1] = Math.abs(x) < 4 && hz(i, 62) < 0.6 ? 0 : smo((t - 4.3) / 0.6) * smo((r - 12) / 6);
      }
      const bx = lrp(5.6, 5.15, pt);
      if (t < 1.6) {
        const u = smo(t / 1.6);
        setc(lrp(0.5, 1.4, u), lrp(1.9, 2.0, u), lrp(-80, -30, t / 1.6), lrp(0.1, 0.2, u) + pt * 0.14, 0.02, f, W * 0.5, H * 0.5);
        S.crow = 2;
      } else if (t < 3.2) {
        const u = (t - 1.6) / 1.6;
        setc(lrp(bx - 1.1, bx - 1.4, u), 1.45, lrp(-5.9, -5.3, u), lrp(0.02, -0.05, u), 0, f * lrp(1.35, 0.95, pt), W * 0.5, H * 0.47);
        SV.on = t > 2.0 && !(t > 2.07 && t < 2.14) ? 1 : 0;
        SV.yw = lrp(-0.8, 0.6, smo((t - 2.15) / 0.95));
        S.beam = 1;
      } else if (t < 4.6) {
        let fire = 0;
        for (const [t0, am] of [
          [3.38, 1],
          [3.58, 0.45],
          [3.78, 1],
          [3.98, 0.45],
          [4.15, 1],
          [4.3, 0.45],
        ]) {
          const d = t - t0;
          if (d >= 0 && d < 0.16) fire = Math.max(fire, am * Math.exp(-d / 0.06));
        }
        S.flash = FL = fire;
        const sh = (hz((t * 30) | 0, 1) - 0.5) * 2,
          sh2 = (hz((t * 30) | 0, 2) - 0.5) * 2,
          kk = (H / 600) * fire;
        setc(lrp(bx - 0.9, bx - 1.1, (t - 3.2) / 1.4) + sh * 0.02 * fire, 1.25 + sh2 * 0.02 * fire, lrp(-5.0, -4.6, (t - 3.2) / 1.4), 0.0, 0, f * lrp(1.55, 1.05, pt), W * 0.5 + sh * 4 * kk, H * 0.5 + sh2 * 4 * kk);
        SV.aim = 1;
        SV.on = 1;
        SV.yw = 0.1;
        SV.kick = -0.07 * fire;
        S.beam = 1;
      } else {
        const u = smo((t - 4.6) / 2.0),
          k = lrp(1, 0.85, pt),
          tz = ICZ,
          ey = lrp(34, 56, u) * k,
          ez = tz - lrp(36, 40, u) * k;
        setc(ICX, ey, ez, 0, Math.atan2(ey, tz - ez), f * lrp(0.95, 1.15, pt), W * 0.5, H * lrp(0.5, 0.42, pt));
      }
      S.pad = smo((t - 4.2) / 0.7);
      const w1 = Math.max(0, 1 - Math.abs(t - 1.6) / 0.34),
        w2 = Math.max(0, 1 - Math.abs(t - 3.2) / 0.1),
        w3 = Math.max(0, 1 - Math.abs(t - 4.6) / 0.42);
      S.veilA = Math.max(smo(w1) * 0.96, smo(w3) * 0.88, 1 - t / 0.5);
      S.veilC = t < 0.5 ? '#0C101A' : w3 > w1 ? '#5E4262' : '#9A6070';
      if (w2 > 0 && smo(w2) * 0.5 > S.veilA) {
        S.veilA = smo(w2) * 0.5;
        S.veilC = '#FFD2A0';
      }
    }
    S.nz = nz;
  };
  const assets = () => {
    pano();
    treeS();
    treeT();
    atS();
    atT();
  };
  const crow = (g, x, y, z, ang, ph, s) => {
    const ca = Math.cos(ang),
      sa = Math.sin(ang),
      w = Math.sin(ph) * 0.5;
    pj(x, y, z);
    if (PZ < 0.5) return;
    const k = C.f / PZ,
      b = PX,
      c = PY;
    g.fillStyle = '#1B1626';
    for (let sd = -1; sd < 2; sd += 2) {
      pj(x + sa * 0.9 * s * sd * 0 + ca * 0.9 * s * sd, y + w * s, z - sa * 0.9 * s * sd);
      const tx = PX,
        ty = PY;
      pj(x + sa * 0.35 * s, y, z + ca * 0.35 * s);
      g.beginPath();
      g.moveTo(b, c);
      g.lineTo(tx, ty);
      g.lineTo(PX, PY);
      g.closePath();
      g.fill();
    }
    g.beginPath();
    g.ellipse(b, c, 0.28 * k * s, 0.1 * k * s, 0, 0, 7);
    g.fill();
  };
  // karga suruleri: konak olmayan yerde gokyuzunde
  const crows = (g, W, H) => {
    const t = S.t;
    if (S.crow === 2) {
      for (let i = 0; i < 9; i++) {
        const t0 = 0.5 + hz(i, 1) * 0.5,
          u = Math.max(0, t - t0),
          x = csx - 4 + (hz(i, 2) - 0.5) * 9,
          z = csz + (hz(i, 3) - 0.5) * 5;
        if (u > 0) {
          const vx = (hz(i, 4) - 0.35) * 9,
            vz = 4 + hz(i, 5) * 5;
          crow(g, x + vx * u, 5.3 + 7 * (1 - Math.exp(-1.4 * u)), z + vz * u, Math.atan2(vx, vz), u * 17 + i, 1.5);
        } else crow(g, x, 5.2, z, 0.5, 0, 0.3);
      }
    } else if (S.crow === 1)
      for (let i = 0; i < 4; i++) {
        const a = TT * 0.07 + i * 1.7,
          r = 30 + i * 6;
        crow(g, ST.x + 40 + Math.cos(a) * r, 24 + i * 3 + Math.sin(a * 2) * 2, 110 + Math.sin(a) * 18, a + PI / 2, TT * 9 + i * 2, 2.2);
      }
    void W;
    void H;
  };
  function beamFx(g) {
    if (!SV.on) return;
    const [lx, ly, lz, dx, dy, dz] = LMP,
      tg = Math.min(34, dy < -0.03 ? -ly / dy : 34),
      gx = lx + dx * tg,
      gz = lz + dz * tg,
      gy = Math.max(0, ly + dy * tg),
      nh = Math.hypot(dx, dz) || 1,
      rx = dz / nh,
      rz = -dx / nh,
      w = tg * 0.2 + 0.2;
    pj(lx, ly, lz);
    if (PZ < 0.5) return;
    const x0 = PX,
      y0 = PY;
    pj(gx + rx * w, gy, gz + rz * w);
    const x1 = PX,
      y1 = PY;
    pj(gx - rx * w, gy, gz - rz * w);
    const x2 = PX,
      y2 = PY;
    pj(gx, gy, gz);
    const x3 = PX,
      y3 = PY;
    g.save();
    g.globalCompositeOperation = 'lighter';
    g.fillStyle = LG(g, x0, y0, x3, y3, [0, 'rgba(255,226,176,0.7)'], [0.4, 'rgba(255,214,160,0.3)'], [1, 'rgba(255,200,150,0.06)']);
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.lineTo(x2, y2);
    g.closePath();
    g.fill();
    g.restore();
    poolAt(g, gx, gz, w * 1.3, 0.6);
    // toz zerreleri: ayni tohum, yavas suzulur
    g.save();
    g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 22; i++) {
      const u = 0.06 + 0.9 * Math.pow(hz(i, 1), 1.4),
        an = hz(i, 2) * PI2 + TT * 0.25 * (hz(i, 3) - 0.5),
        rad = u * w * Math.sqrt(hz(i, 4)),
        px = lx + dx * tg * u + rx * Math.cos(an) * rad + Math.sin(TT * 0.4 + i) * 0.12,
        py = ly + dy * tg * u + Math.sin(an) * rad * 0.7 + Math.sin(TT * 0.3 + i * 1.3) * 0.1,
        pz = lz + dz * tg * u + rz * Math.cos(an) * rad;
      pj(px, py, pz);
      if (PZ < 0.6) continue;
      const a = 0.55 * (0.35 + 0.65 * Math.pow(Math.sin(TT * 1.3 + i * 2.1), 2)) * (1 - u * 0.5);
      g.fillStyle = `rgba(255,230,190,${a})`;
      g.beginPath();
      g.arc(PX, PY, Math.max(0.5, (0.018 * C.f) / PZ), 0, 7);
      g.fill();
    }
    g.restore();
  }
  const BH = new Int32Array(96),
    BN = new Int32Array(NZB);
  function crowd(g, W, H) {
    BH.fill(-1);
    for (let i = S.r0; i < S.nz; i++) {
      const z = ZB[i];
      if (ZA[i] <= 0.01) continue;
      pj(z.x, 0, z.z);
      if (PZ < 1 || PX < -30 || PX > W + 30 || PY < -40 || PY > H + 40) continue;
      z.sx = PX;
      z.sy = PY;
      z.sc = (C.f / PZ / PPM) * z.s;
      const b = Math.max(0, Math.min(95, (((PY + 40) / (H + 80)) * 96) | 0));
      BN[i] = BH[b];
      BH[b] = i;
    }
    const im = atT();
    for (let b = 0; b < 96; b++)
      for (let i = BH[b]; i >= 0; i = BN[i]) {
        const z = ZB[i],
          a = ZA[i],
          s = z.sc,
          h = ((Math.round(z.psi / (PI / 4)) % 8) + 8) % 8,
          ph = Math.floor((((z.c * 6) % 6) + 6) % 6);
        if (a < 1) g.globalAlpha = a;
        g.drawImage(im, h * ZW, (z.v * 6 + ph) * ZH, ZW, ZH, z.sx - (ZW / 2) * s, z.sy - ATY[1] * s, ZW * s, ZH * s);
        if (a < 1) g.globalAlpha = 1;
      }
  }
  const dith = once(() => pix(96, 96, (x, y) => [128, 128, 128, 6 + 10 * hz((x * 96) | 0, ((y * 96) | 0) + 3)]));
  const draw = (g, W, H, p, T0, mxv) => {
    TT = T0;
    assets();
    scene(W, H, p, T0, mxv);
    g.lineJoin = 'round';
    g.lineWidth = 0.6;
    const hy = C.oy - C.f * Math.tan(C.pit);
    if (hy > 0) {
      g.fillStyle = LG(g, 0, hy - C.f * 1.1, 0, hy, [0, '#1B1628'], [0.45, '#3A2A4A'], [0.78, '#8A4A5C'], [1, '#FF8A75']);
      g.fillRect(0, 0, W, Math.min(H, hy) + 1);
      const s = C.f / 700;
      g.drawImage(pano(), C.ox - 950 * s, hy - 430 * s, 1900 * s, 760 * s);
    }
    g.fillStyle = LG(g, 0, hy, 0, hy + C.f * 1.1, [0, '#B27878'], [0.05, '#6C4C64'], [0.2, '#34293A'], [0.5, '#1F1926'], [1, '#15111B']);
    g.fillRect(0, Math.max(0, hy), W, H);
    if (C.pit > 0.5) {
      g.beginPath();
      for (let i = 0; i < S.nz; i++) {
        const z = ZB[i];
        if (ZA[i] <= 0.3) continue;
        const e = 4.1 * z.s;
        for (let k = 0; k < 4; k++) {
          const sd = k < 2 ? 1 : -1,
            m = k === 1 || k === 2 ? 1 : 0.35,
            dd = m === 1 ? 0 : 1;
          pj(z.x + sd * 0.25 * z.s * 0.85 - 0.53 * e * dd, 0, z.z - sd * 0.25 * z.s * 0.53 - 0.85 * e * dd);
          k ? g.lineTo(PX, PY) : g.moveTo(PX, PY);
        }
        g.closePath();
      }
      g.fillStyle = 'rgba(14,8,22,0.3)';
      g.fill();
    }
    // once yer cokgenleri (uzaktan yakina), sonra isik havuzu, sonra cisimler ve sis
    let ln = 0;
    const wide = W / 2 + 80;
    for (let i = 0; i < STAT.length; i++) {
      const it = STAT[i];
      if (!it.P) continue;
      let d = 0,
        near = 1e9;
      for (let j = 0; j < it.P.length; j += 2) {
        pj(it.P[j], 0, it.P[j + 1]);
        if (PZ > d) d = PZ;
        if (PZ < near) near = PZ;
      }
      if (d < 0.5 || near > 300) continue;
      it.nr = near;
      KEY[ln] = Math.round(d * 8) * 2048 + ln;
      LST[ln++] = it;
    }
    let sub = KEY.subarray(0, ln).sort();
    for (let i = ln - 1; i >= 0; i--) LST[sub[i] % 2048].d(g, LST[sub[i] % 2048]);
    poolAt(g, ICX - 2, ICZ + 1, 30, 0.7);
    poolAt(g, 3.9, 13, 7, 0.4);
    ln = 0;
    const push = (it, d) => {
      KEY[ln] = Math.round(Math.max(0, d) * 8) * 2048 + ln;
      LST[ln++] = it;
    };
    for (let i = 0; i < STAT.length; i++) {
      const it = STAT[i];
      if (it.P) continue;
      pj(it.x, it.y, it.z);
      const d = PZ;
      if (d < -it.r || d > 330) continue;
      if (it.d === drawTree && (d < 1 || Math.abs(PX - C.ox) > wide + (it.r * 3 * C.f) / d)) continue;
      push(it, d);
    }
    for (let i = 0; i < S.nz; i++) {
      const z = ZB[i];
      if (ZA[i] <= 0.01) continue;
      pj(z.x, 0.9, z.z);
      if (PZ < 1.2 || PZ > 380 || Math.abs(PX - C.ox) > wide + (3 * C.f) / PZ) continue;
      if (z.ring && C.pit > 0.5) continue;
      const it = ZI[i] || (ZI[i] = { x: 0, y: 0, z: 0, r: 0, b: 0, o: i, d: drawZ });
      push(it, PZ);
    }
    pj(SV.x, 0.9, SV.z);
    push(SVI, PZ);
    if (S.beam && SV.on) {
      pj(LMP[0], LMP[1], LMP[2]);
      push(BMI, PZ);
    }
    if (C.pit < 0.6) for (let i = 0; i < VL.length; i++) push(VL[i], VL[i].o.d);
    sub = KEY.subarray(0, ln).sort();
    for (let i = ln - 1; i >= 0; i--) LST[sub[i] % 2048].d(g, LST[sub[i] % 2048]);
    if (C.pit > 0.5) crowd(g, W, H);
    // atis: karga, el feneri, namlu
    crows(g, W, H);
    if (S.flash > 0.02) {
      pj(MZL[0], MZL[1], MZL[2]);
      if (PZ > 0.5) {
        glow(g, PX, PY, Math.max(W, H) * 0.9, '#FFC890', 0.3 * S.flash);
        glow(g, PX, PY, (C.f * 1.1) / PZ, '#FFF0D8', S.flash);
        const R = ((C.f * 0.5) / PZ) * (0.5 + 0.5 * S.flash);
        g.save();
        g.globalCompositeOperation = 'lighter';
        g.translate(PX, PY);
        for (let q = 0; q < 2; q++) {
          g.rotate(q * 0.4 + 0.2);
          g.fillStyle = q ? 'rgba(255,214,160,0.7)' : 'rgba(255,240,210,0.8)';
          g.beginPath();
          for (let k = 0; k < 16; k++) {
            const r = k % 2 ? R * 0.13 : R * (q ? 0.7 : 1) * (0.75 + 0.25 * hz(k, 5));
            g.lineTo(Math.cos((k * PI) / 8) * r, Math.sin((k * PI) / 8) * r);
          }
          g.closePath();
          g.fill();
        }
        g.restore();
        poolAt(g, ST.x + 0.8, ST.z + 5, 10, 0.9 * S.flash);
      }
    }
    // kenar kararmasi ve ekran duzenleri
    const vg = g.createRadialGradient(W / 2, H * 0.48, Math.min(W, H) * 0.4, W / 2, H / 2, Math.hypot(W, H) * 0.62);
    vg.addColorStop(0, 'rgba(14,10,20,0)');
    vg.addColorStop(1, 'rgba(14,10,20,0.62)');
    g.fillStyle = vg;
    g.fillRect(0, 0, W, H);
    if (p.mode === 'card') {
      g.fillStyle = LG(g, 0, H * 0.5, 0, H, [0, 'rgba(18,14,26,0)'], [0.6, 'rgba(18,14,26,0.4)'], [1, 'rgba(18,14,26,0.85)']);
      g.fillRect(0, 0, W, H);
    } else if (p.mode === 'hero') {
      g.fillStyle = LG(g, 0, 0, W * 0.6, 0, [0, 'rgba(18,14,26,0.94)'], [0.5, 'rgba(18,14,26,0.62)'], [1, 'rgba(18,14,26,0)']);
      g.fillRect(0, 0, W, H);
    } else if (S.pad > 0) {
      const q = g.createRadialGradient(W / 2, H * 0.5, 0, W / 2, H * 0.5, Math.max(W * 0.34, H * 0.42));
      q.addColorStop(0, `rgba(12,8,20,${0.72 * S.pad})`);
      q.addColorStop(0.65, `rgba(12,8,20,${0.5 * S.pad})`);
      q.addColorStop(1, 'rgba(14,10,22,0)');
      g.fillStyle = q;
      g.fillRect(0, 0, W, H);
    }
    g.fillStyle = g.createPattern(dith(), 'repeat');
    g.fillRect(0, 0, W, H);
    veil(g, W, H, S.veilA, S.veilC);
  };
  prep(pano, treeS, treeT, atS, atT);
  return () => {
    let T = 0,
      mx = 0;
    return (c, W, H, dt, s, p) => {
      T += dt;
      mx += ((p.tx || 0) - mx) * Math.min(1, dt * 4);
      draw(c, W, H, p, T, mx);
    };
  };
})();
