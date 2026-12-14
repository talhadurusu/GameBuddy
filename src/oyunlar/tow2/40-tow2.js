// ---- The Outer Worlds 2 paketi. Blok icinde: adlari diger oyunlarla carpismaz.
{
  Object.assign(I, {
    char: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
    prog: '<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>',
    items: '<path d="M4 8l8-5 8 5v8l-8 5-8-5zM4 8l8 5 8-5M12 13v8"/>',
    craft: '<path d="M14 6a4 4 0 015-3l-2.500 2.500 2 2L21 5a4 4 0 01-5 5l-9 10-3-3 10-9z"/>',
    god: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/>',
    minhp:
      '<path d="M12 20S4 15 4 9a4 4 0 018-1.500A4 4 0 0120 9c0 6-8 11-8 11zM7 11h3l1.500-2.500L13.500 13l1-2H17"/>',
    ammo: '<path d="M8 21V9c0-3 1.500-5 2.500-6C11.500 4 13 6 13 9v12zM8 17h5M17 21v-9c0-2 .7-3.500 1.500-4.500"/>',
    inv: '<path d="M3 12s3-6 9-6c2 0 3.500.6 5 1.500M21 12s-3 6-9 6c-2 0-3.500-.6-5-1.500M4 20L20 4"/>',
    ttd: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    stam: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
    enc: '<path d="M6 9h12l2 12H4zM9 9a3 3 0 116 0"/>',
    dj: '<path d="M6 13l6-6 6 6M6 20l6-6 6 6"/>',
    Silah: '<path d="M3 8h17v4h-8l-1 3H8l-1 5H3l2-8H3zM20 8V6"/>',
    Zırh: '<path d="M8 3l4 2 4-2 5 4-3 4v10H6V11L3 7z"/>',
    Kask: '<path d="M4 14a8 8 0 0116 0v5h-5l-2-4H4zM13 15h7"/>',
    Mod: '<circle cx="12" cy="12" r="3.500"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
    Sarf: '<path d="M9 3h6v4l3 4v10H6V11l3-4zM6 14h12"/>',
  });
  $('#hud').insertAdjacentHTML(
    'beforeend',
    `<div class="h g-tow2"><div><div class="cap" data-t="money"></div><div id="cash">–</div></div><div id="stats"><div><b id="slv">–</b><span class="cap" data-t="level"></span></div><div><b id="ssk">–</b><span class="cap" data-t="skillpt"></span></div><div><b id="spk">–</b><span class="cap" data-t="perkpt"></span></div></div><div id="hpbox"><div><div id="hpt">–</div><div class="cap" data-t="health"></div></div><button class="btn p" id="heal" data-t="healbtn"></button></div></div>`,
  );
  $('#view').insertAdjacentHTML(
    'beforeend',
    `<section id="s-char"><div class="two"><div class="card in" style="--n:0"><h2 data-t="money"></h2><div class="row"><input class="num" id="amoney" inputmode="numeric" data-max="10000000" value="10000"><button class="btn p" id="bmoney" data-t="addmoney"></button></div><div class="chips" id="cash4"></div></div>
     <div class="card in" style="--n:1"><h2 data-t="speed"></h2><div class="seg" id="speed"></div><p style="margin-top:12px" data-t="speedd"></p></div></div><div class="grid" id="tiles"></div></section>
<section id="s-prog"><div class="two"><div class="card in"><h2 data-t="points"></h2><div id="steps"></div></div><div class="card in" style="--n:1;display:flex;flex-direction:column;gap:10px"><h2 style="margin:0" data-t="tree"></h2><p data-t="respecd"></p><button class="btn" id="brespec" data-t="respec"></button><p style="margin-top:10px" data-t="maxd"></p><button class="btn" id="bmax" data-t="maxskills"></button></div></div></section>
<section id="s-items"><div class="card in keyc"><svg class="i" viewBox="0 0 24 24"><circle cx="8" cy="8" r="4.500"/><path d="M11.500 11.500L20 20M16 16l-2.500 2.500M18.500 18.500L16.500 20.500"/></svg><div class="kt"><h2 data-t="boxkey"></h2><p data-t="boxkeyd"></p></div><input class="num" id="akey" inputmode="numeric" data-max="50" value="10"><button class="btn p" id="bkey" data-t="give"></button></div><div class="seg in" id="kinds"></div><div class="find in" style="--n:1"><svg class="i" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/></svg><input id="q" autocomplete="off" spellcheck="false"></div><div id="fam"></div><div class="grid" id="list"></div></section>
<section id="s-craft"><div class="two"><div class="card in"><h2 data-t="mats"></h2><p data-t="matsd"></p><div class="row" style="margin-top:14px"><input class="num" id="amats" inputmode="numeric" data-max="99999" value="100" style="width:110px;flex:none"><button class="btn p" id="bmats" style="flex:1" data-t="givemats"></button></div><p id="matdef" style="margin-top:10px"></p></div><div class="card in" style="--n:1"><h2 data-t="recipes"></h2><p data-t="recipesd"></p><button class="btn" id="brec" style="margin-top:14px;width:100%" data-t="learn"></button></div></div></section>`,
  );
  // esya turleri: uzun ad once
  const TY = [
    ['Nişancı tüfeği', 'Marksman rifle', 'Precisiegeweer'],
    ['Taarruz tüfeği', 'Assault rifle', 'Aanvalsgeweer'],
    ['Keskin nişancı', 'Sniper rifle', 'Sluipschutter'],
    ['Hafif makineli', 'SMG', 'Machinepistool'],
    ['Ağır makineli', 'Heavy machine gun', 'Zwaar machinegeweer'],
    ['Yakın dövüş', 'Melee', 'Melee'],
    ['Bilim silahı', 'Science weapon', 'Wetenschapswapen'],
    ['Keskin n.', 'Sniper', 'Sluipschutter'],
    ['Nişancı', 'Marksman', 'Precisie'],
    ['Taarruz', 'Assault', 'Aanval'],
    ['Tabanca', 'Pistol', 'Pistool'],
    ['Pompalı', 'Shotgun', 'Shotgun'],
    ['Makineli', 'Machine gun', 'Machinegeweer'],
    ['Fırlatıcı', 'Launcher', 'Lanceerder'],
    ['Tek el', 'One-handed', 'Eenhandig'],
    ['Çift el', 'Two-handed', 'Tweehandig'],
    ['Özel', 'Special', 'Speciaal'],
    ['Minigun', 'Minigun', 'Minigun'],
    ['SMG', 'SMG', 'SMG'],
    ['Yiyecek', 'Food', 'Eten'],
    ['İçecek', 'Drink', 'Drinken'],
    ['Alkol', 'Alcohol', 'Alcohol'],
    ['İlaç', 'Medicine', 'Medicijn'],
    ['Bomba', 'Throwable', 'Werpbaar'],
    ['Mermi', 'Ammo', 'Munitie'],
  ];
  const fam = ty => TY.find(x => ty.startsWith(x[0])),
    ttype = ty => {
      const f = fam(ty);
      return f ? f[li] + ty.slice(f[0].length) : ty;
    };
  // ---- karakter ve gelisim
  tiles('#tiles', [
    ['god', 'Num 5'],
    ['inv'],
    ['ammo', 'Num 6'],
    ['minhp'],
    ['ttd'],
    ['stam'],
    ['enc', 'Num 7'],
    ['dj'],
  ]);
  [1000, 10000, 100000, 1000000].forEach(v => {
    const b = document.createElement('button');
    b.dataset.n = v;
    b.onclick = () => put($('#amoney'), v);
    $('#cash4').append(b);
  });
  const STEP = [
      ['skill', 10, 1, 900, 'Num 2'],
      ['perk', 5, 1, 500, 'Num 3'],
      ['xp', 5000, 1000, 1000000, 'Num 4'],
      ['companion', 1, 1, 50],
    ],
    doStep = {};
  STEP.forEach(([k, d, s, m, key]) => {
    const r = document.createElement('div');
    r.className = 'step';
    r.innerHTML = `<div class="row"><b data-t="${k}"></b>${key ? `<span class="key pc-only">${key}</span>` : ''}</div><button class="btn">−</button><input class="num" inputmode="numeric" data-max="${m}" value="${d}"><button class="btn">+</button><button class="btn p" id="b-${k}" data-t="add"></button>`;
    const [, mi, i, pl, g] = r.children;
    wire(i);
    mi.onclick = () => put(i, val(i) - s);
    pl.onclick = () => put(i, val(i) === 1 && s > 1 ? s : val(i) + s);
    doStep[k] = () => run(k, val(i), t(k), g);
    g.onclick = doStep[k];
    $('#steps').append(r);
  });
  $$('#amoney,#amats,#akey').forEach(e => wire(e));
  async function money() {
    const e = $('#amoney'),
      v = val(e),
      r = await run('money', v, t('money'), $('#bmoney'));
    if (r && r.Ok) fly($('#bmoney'), '+' + N(v), '#cash');
  }
  const heal = () => run('heal', 0, t('health'), $('#heal'));
  $('#bmoney').onclick = money;
  $('#heal').onclick = heal;
  $('#brespec').onclick = e => run('respec', 0, t('respec'), e.currentTarget);
  $('#bkey').onclick = e => run('key', val($('#akey')), t('boxkey'), e.currentTarget);
  $('#bmats').onclick = e => run('mats', val($('#amats')), t('mats'), e.currentTarget);
  armed('#bmax', 'maxskills', 'maxskills');
  armed('#brec', 'recipes', 'learn');
  // ---- esyalar
  let items = [],
    kind = 'Silah',
    ff = '',
    giving = false,
    itemOk = null;
  const KINDS = ['Silah', 'Zırh', 'Kask', 'Mod', 'Sarf'];
  function list() {
    const q = $('#q').value.toLocaleLowerCase(LOC[li]).trim(),
      all = items.filter(x => x[1] === kind),
      fs = [
        ...new Set(
          all
            .map(x => {
              const f = fam(x[2]);
              return f ? f[0] : '';
            })
            .filter(Boolean),
        ),
      ];
    const F = $('#fam');
    F.innerHTML = '';
    F.style.display = fs.length > 1 ? '' : 'none';
    $('#list').style.marginTop = fs.length > 1 ? '' : '12px';
    if (fs.length > 1)
      ['', ...fs].forEach(f => {
        const b = document.createElement('button');
        b.textContent = f ? ttype(f) : t('all');
        b.className = f === ff ? 'on' : '';
        b.onclick = () => {
          ff = f;
          list();
        };
        F.append(b);
      });
    const G = $('#list');
    G.innerHTML = '';
    const s = all.filter(
      x =>
        (!ff || (fam(x[2]) || [])[0] === ff) &&
        (!q || (x[3] + ' ' + ttype(x[2])).toLocaleLowerCase(LOC[li]).includes(q)),
    );
    if (items.length && !s.length) {
      const p = document.createElement('div');
      p.className = 'none';
      p.textContent = t('nores');
      G.append(p);
    }
    s.forEach((x, n) => {
      const d = document.createElement('div');
      d.className = 'it' + (n < 14 ? ' in' : '');
      d.style.setProperty('--n', n);
      d.innerHTML = ico(kind) + '<div class="t"><b></b><small></small></div><button class="btn p"></button>';
      d.querySelector('b').textContent = x[3];
      d.querySelector('small').textContent = ttype(x[2]);
      const b = d.querySelector('button');
      b.textContent = x[4] > 1 ? t('given', x[4]) : t('give');
      b.disabled = !can('item');
      b.onclick = () => giveItem(x, b);
      G.append(d);
    });
  }
  async function giveItem(x, b) {
    if (giving) return;
    giving = true;
    try {
      await run('item', x[0], (x[4] > 1 ? x[4] + ' ' : '') + x[3], b);
    } finally {
      giving = false;
    }
  }
  $('#q').oninput = list;
  function speeds() {
    mkseg(
      $('#speed'),
      [50, 100, 150, 200, 300].map(v => [v, (v / 100).toLocaleString(LOC[li]) + 'x']),
      async v => {
        hold.speed = Date.now() + 4000;
        const old = $('#speed .on')?.dataset.v;
        setseg($('#speed'), v);
        const r = await run('speed', +v, t('speed'), null);
        if (!r || !r.Ok) setseg($('#speed'), old);
        hold.speed = Date.now() + 600;
      },
    );
  }
  function render(on, s) {
    s = s || {};
    num('#cash', s.money, on);
    num('#slv', s.level, on && s.sane);
    num('#ssk', s.skill, on && s.sane);
    num('#spk', s.perk, on && s.sane);
    $('#hpt').textContent = on && s.max ? N(s.hp) + ' / ' + N(s.max) : '–';
    const full = on && s.hp >= s.max - 0.5;
    $('#heal').disabled = !can('heal') || full;
    $('#heal').textContent = t(full ? 'full' : 'healbtn');
    $('#bmoney').disabled = !can('money');
    for (const k in doStep) $('#b-' + k).disabled = !can(k);
    $('#brespec').disabled = !can('respec');
    $('#bmax').disabled = !can('maxskills');
    $('#bmats').disabled = !can('mats');
    $('#bkey').disabled = !can('key');
    $('#brec').disabled = !can('recipes');
    $('#matdef').textContent = on && s.mat > 0 ? t('matdef', N(s.mat)) : '';
    if (!(hold.speed > Date.now())) setseg($('#speed'), on ? s.speed : 100);
    $$('#speed button').forEach(b => (b.disabled = !can('speed')));
    const io = can('item');
    if (io !== itemOk) {
      itemOk = io;
      $$('#list .btn').forEach(b => (b.disabled = !io));
    }
  }
  function texts() {
    $('#q').placeholder = t('search');
    $$('#cash4 button').forEach(b => (b.textContent = N(b.dataset.n)));
    mkseg(
      $('#kinds'),
      KINDS.map(k => [k, t(k)]),
      k => {
        kind = k;
        ff = '';
        $('#q').value = '';
        setseg($('#kinds'), k);
        list();
      },
    );
    setseg($('#kinds'), kind);
    speeds();
    list();
  }
  async function enter() {
    if (!items.length) {
      const r = await getItems('tow2');
      if (Array.isArray(r)) items = r;
    }
    list();
  }
  // ---- sahne: halka can, yildiz hizi oyun hizi, kalkan olumsuzluk, soluk gezegen gorunmezlik
  // giris: uzay yirtigi acilir, icinden cikan roket kavis cizip gezegene iner (sureler saniye)
  // perdeler: uzay (0-2.2) > atmosfere giris (2.2-3.5) > inis (3.5-5.05) > baslik
  const RK = { open: 0.12, fly: 0.45, land: 2.25, cam: 1.15, entry: 2.2, descend: 3.5, touch: 5.05 };
  // ---- gemi: burnu +x yonunde, art deco sirket gemisi. Govde silindir gibi golgelenir; plaka, percin, pirinc halka, kopru camlari
  const PX = 420,
    MAT = {
      ivory: [232, 216, 184],
      ivory2: [214, 196, 162],
      teal: [36, 88, 92],
      orange: [204, 86, 38],
      brass: [198, 146, 76],
      gun: [78, 76, 80],
      dark: [40, 40, 46],
    };
  const prof = (P, x) => {
    let i = 0;
    while (i < P.length - 2 && x > P[i + 1][0]) i++;
    const [a, A] = P[i],
      [b, B] = P[i + 1],
      h = b - a,
      t = cl1((x - a) / h),
      p = P[Math.max(0, i - 1)],
      n = P[Math.min(P.length - 1, i + 2)],
      m = ((B - p[1]) / (b - p[0] || 1)) * h,
      q = ((n[1] - A) / (n[0] - a || 1)) * h,
      t2 = t * t,
      t3 = t2 * t;
    return Math.max(0, A * (2 * t3 - 3 * t2 + 1) + m * (t3 - 2 * t2 + t) + B * (3 * t2 - 2 * t3) + q * (t3 - t2));
  };
  const shipArt = once(() => {
    const c = CV(3.2 * PX, 2 * PX),
      g = c.getContext('2d');
    g.translate(1.7 * PX, PX);
    g.scale(PX, PX);
    const lit = (col, v, met) => {
      const n = Math.sqrt(Math.max(0, 1 - v * v)),
        d = Math.max(0, -v * 0.74 + n * 0.58),
        sp = Math.pow(Math.max(0, Math.cos(Math.asin(v) + 0.72)), met ? 22 : 34) * (met ? 0.75 : 0.42),
        rim = cl1((v - 0.8) / 0.2) * 0.34,
        k = 0.17 + 0.98 * d;
      return col.map((q, i) => Math.min(255, q * k + 255 * sp * [1, 0.95, 0.84][i] + [255, 140, 70][i] * rim));
    };
    const strips = {},
      strip = (n, f, met) => strips[n] || (strips[n] = pix(1, 256, (x, y) => lit(f(y * 2 - 1), y * 2 - 1, met)));
    const turn = (P, x0, x1, cy, mat) => {
      for (let x = x0; x < x1; x += 1 / PX) {
        const r = prof(P, x);
        if (r > 0.001) g.drawImage(mat(x), 0, 0, 1, 256, x, cy - r, 1.6 / PX, r * 2);
      }
    };
    const S = n => strip(n, () => MAT[n], n === 'brass' || n === 'gun' || n === 'dark'),
      two = (a, b) => strip(a + b, v => (v > 0.34 ? MAT[b] : v > 0.29 ? MAT.brass : MAT[a]));
    const ln = (w, col, f) => {
        g.lineWidth = w;
        g.strokeStyle = col;
        g.beginPath();
        f();
        g.stroke();
      },
      tint = (m, k) => `rgb(${MAT[m].map(v => Math.min(255, (v * k) | 0))})`;
    // kanatlar
    for (const s of [-1, 1]) {
      const fin = () => {
          g.beginPath();
          g.moveTo(-0.12, 0.24 * s);
          g.bezierCurveTo(-0.42, 0.34 * s, -0.72, 0.6 * s, -0.98, 0.86 * s);
          g.quadraticCurveTo(-1.2, 0.9 * s, -1.3, 0.84 * s);
          g.bezierCurveTo(-1.16, 0.66 * s, -1.04, 0.4 * s, -0.9, 0.16 * s);
          g.closePath();
        },
        q = g.createLinearGradient(-0.3, 0.2 * s, -1.05, 0.86 * s),
        u = s < 0 ? 1.25 : 0.62;
      q.addColorStop(0, tint('teal', u * 0.75));
      q.addColorStop(0.55, tint('teal', u * 1.15));
      q.addColorStop(1, tint('teal', u * 0.8));
      g.fillStyle = q;
      fin();
      g.fill();
      g.save();
      fin();
      g.clip();
      g.fillStyle = tint('orange', s < 0 ? 1.05 : 0.62);
      g.beginPath();
      g.moveTo(-0.66, 0.5 * s);
      g.lineTo(-0.76, 0.5 * s);
      g.lineTo(-1.4, 1.1 * s);
      g.lineTo(-1.2, 1.1 * s);
      g.fill();
      for (let i = 0; i < 6; i++)
        for (const [w, col, o] of [
          [0.008, '#0007', 0],
          [0.004, '#fff3', 0.008],
        ])
          ln(w, col, () => {
            g.moveTo(-0.3 - i * 0.11 - o, 0.2 * s);
            g.bezierCurveTo(
              -0.6 - i * 0.09 - o,
              0.45 * s,
              -0.9 - i * 0.06 - o,
              0.7 * s,
              -1.12 - i * 0.04 - o,
              0.95 * s,
            );
          });
      g.restore();
      ln(0.022, s < 0 ? '#E0B06A' : '#7E5A30', () => {
        g.moveTo(-0.14, 0.25 * s);
        g.bezierCurveTo(-0.42, 0.34 * s, -0.72, 0.6 * s, -0.98, 0.86 * s);
        g.quadraticCurveTo(-1.2, 0.9 * s, -1.3, 0.84 * s);
      });
      ln(0.006, '#0006', () => {
        g.moveTo(-1.3, 0.84 * s);
        g.bezierCurveTo(-1.16, 0.66 * s, -1.04, 0.4 * s, -0.9, 0.16 * s);
      });
    }
    // yan motorlar
    const pod = [
      [-1.02, 0.07],
      [-0.9, 0.1],
      [-0.6, 0.118],
      [-0.2, 0.108],
      [0, 0.085],
      [0.1, 0.06],
      [0.2, 0.018],
      [0.3, 0.004],
    ];
    for (const s of [-1, 1]) {
      const y = 0.43 * s;
      g.fillStyle = s < 0 ? '#3A4448' : '#1C2226';
      g.beginPath();
      g.moveTo(-0.1, 0.26 * s);
      g.lineTo(-0.18, y);
      g.lineTo(-0.78, y);
      g.lineTo(-0.7, 0.2 * s);
      g.fill();
      for (let i = 0; i < 5; i++)
        ln(0.007, '#0008', () => {
          g.moveTo(-0.2 - i * 0.11, 0.24 * s);
          g.lineTo(-0.26 - i * 0.11, y);
        });
      turn(pod, -1.02, 0.3, y, x =>
        x > 0.1
          ? S('brass')
          : x > 0.07
            ? S('dark')
            : x > -0.04
              ? S('orange')
              : x > -0.07
                ? S('brass')
                : x < -0.82
                  ? S(Math.floor(x * 38) & 1 ? 'gun' : 'dark')
                  : x < -0.79
                    ? S('brass')
                    : S('ivory2'),
      );
      for (const x of [-0.22, -0.42, -0.62])
        ln(0.005, '#3A241A99', () => g.ellipse(x, y, 0.014, prof(pod, x), 0, -1.57, 1.57));
      for (let i = 0; i < 5; i++) {
        g.fillStyle = '#16181CCC';
        g.fillRect(-0.6 + i * 0.035, y - 0.03, 0.016, 0.06);
      }
      g.fillStyle = '#0A0A0C';
      g.beginPath();
      g.ellipse(-1.02, y, 0.02, 0.066, 0, 0, 7);
      g.fill();
    }
    // ana motor cani
    turn(
      [
        [-1.16, 0.21],
        [-1.08, 0.185],
        [-0.98, 0.14],
        [-0.9, 0.12],
      ],
      -1.16,
      -0.9,
      0,
      x => S(Math.floor(-x * 60) % 3 ? 'gun' : 'brass'),
    );
    g.fillStyle = '#120C0C';
    g.beginPath();
    g.ellipse(-1.16, 0, 0.035, 0.2, 0, 0, 7);
    g.fill();
    ln(0.012, '#C79350', () => g.ellipse(-1.16, 0, 0.035, 0.205, 0, 0, 7));
    // govde
    const hull = [
        [-0.94, 0.165],
        [-0.82, 0.205],
        [-0.6, 0.262],
        [-0.25, 0.302],
        [0.15, 0.302],
        [0.5, 0.264],
        [0.8, 0.2],
        [1.02, 0.128],
        [1.14, 0.078],
        [1.24, 0.034],
        [1.32, 0.006],
        [1.42, 0.004],
      ],
      R = x => prof(hull, x);
    turn(hull, -0.94, 1.42, 0, x =>
      x > 1.12
        ? S('brass')
        : x > 1.095
          ? S('dark')
          : x > 1.02
            ? S('orange')
            : x > 1.0
              ? S('brass')
              : x > 0.6
                ? two('ivory', 'teal')
                : x > 0.585
                  ? S('brass')
                  : x > 0.53
                    ? S('orange')
                    : x > 0.515
                      ? S('brass')
                      : x > -0.56
                        ? two('ivory', 'teal')
                        : x > -0.6
                          ? S('brass')
                          : x > -0.64
                            ? S('dark')
                            : x > -0.67
                              ? S('brass')
                              : S(Math.floor(x * 34) & 1 ? 'gun' : 'dark'),
    );
    // plakalar, derzler, percinler (acili cizgiler govdeyi izler)
    const th = [-1.2, -0.82, -0.45, -0.08, 0.35, 0.7, 1.1],
      xs = [-0.54, -0.4, -0.22, -0.04, 0.16, 0.34, 0.5, 0.63, 0.76, 0.88, 0.99];
    let sd = 3;
    const rn = () => hz(sd++, 21),
      f = (x, t) => R(x) * Math.sin(t);
    for (let i = 0; i < xs.length - 1; i++)
      for (let k = 0; k < th.length - 1; k++) {
        if (i === 6) continue;
        const a = xs[i],
          b = xs[i + 1];
        g.beginPath();
        g.moveTo(a, f(a, th[k]));
        g.lineTo(b, f(b, th[k]));
        g.lineTo(b, f(b, th[k + 1]));
        g.lineTo(a, f(a, th[k + 1]));
        g.closePath();
        const v = rn();
        g.fillStyle = v < 0.5 ? `rgba(60,30,14,${(0.5 - v) * 0.34})` : `rgba(255,248,230,${(v - 0.5) * 0.22})`;
        g.fill();
      }
    for (const t of th.slice(1, -1))
      for (const [w, col, o] of [
        [0.0055, '#3A241A88', 0],
        [0.003, '#FFF6', 0.006],
      ])
        ln(w, col, () => {
          g.moveTo(-0.54, f(-0.54, t) + o);
          for (let x = -0.52; x < 1; x += 0.02) g.lineTo(x, f(x, t) + o);
        });
    for (const x of xs) {
      const r = R(x);
      ln(0.0055, '#3A241A99', () => g.ellipse(x, 0, 0.1 * r, r, 0, -1.57, 1.57));
      ln(0.003, '#FFF5', () => g.ellipse(x - 0.007, 0, 0.1 * r, r, 0, -1.57, 1.57));
      for (let t = -1.35; t < 1.4; t += 0.13) {
        const px = x + 0.014 + 0.1 * r * Math.cos(t),
          py = r * Math.sin(t);
        g.fillStyle = '#2A1A1499';
        g.fillRect(px, py, 0.0055, 0.0055);
        g.fillStyle = '#FFF9';
        g.fillRect(px, py - 0.002, 0.003, 0.003);
      }
    }
    // kopru: cikintili kabin, kaburgali camlar
    const top = () => {
        g.moveTo(0.4, -0.262);
        g.bezierCurveTo(0.46, -0.37, 0.6, -0.372, 0.72, -0.315);
        g.bezierCurveTo(0.82, -0.268, 0.88, -0.21, 0.92, -0.16);
      },
      cab = () => {
        g.beginPath();
        top();
        g.lineTo(0.4, -0.2);
        g.closePath();
      };
    g.save();
    const cg = g.createLinearGradient(0, -0.37, 0, -0.18);
    cg.addColorStop(0, '#F7E7C4');
    cg.addColorStop(0.35, '#C49A5C');
    cg.addColorStop(1, '#4A3222');
    g.fillStyle = cg;
    cab();
    g.fill();
    cab();
    g.clip();
    const gg = g.createLinearGradient(0.5, -0.34, 0.8, -0.2);
    gg.addColorStop(0, '#FFF1B8');
    gg.addColorStop(0.3, '#FFC65A');
    gg.addColorStop(0.62, '#3F8F92');
    gg.addColorStop(1, '#123C46');
    for (let i = 0; i < 5; i++) {
      const x = 0.475 + i * 0.078,
        a = i * i * 0.0075;
      g.fillStyle = gg;
      g.beginPath();
      g.moveTo(x, -0.322 + a);
      g.lineTo(x + 0.062, -0.318 + (i + 1) * (i + 1) * 0.0072);
      g.lineTo(x + 0.07, -0.222 + i * 0.012);
      g.lineTo(x + 0.004, -0.232 + i * 0.008);
      g.closePath();
      g.fill();
      g.fillStyle = '#FFFB';
      g.beginPath();
      g.moveTo(x + 0.008, -0.312 + a);
      g.lineTo(x + 0.026, -0.311 + a);
      g.lineTo(x + 0.012, -0.25);
      g.lineTo(x + 0.006, -0.25);
      g.fill();
    }
    g.restore();
    ln(0.008, '#5A3A22', top);
    // lombozlar, kapak, izgara
    for (let i = 0; i < 7; i++) {
      const x = -0.46 + i * 0.125,
        y = -0.155,
        on = i % 3 !== 1,
        q = g.createRadialGradient(x - 0.006, y - 0.006, 0, x, y, 0.02);
      g.fillStyle = '#6A4524';
      g.beginPath();
      g.arc(x, y, 0.026, 0, 7);
      g.fill();
      ln(0.007, '#E8BE7C', () => g.arc(x, y, 0.0235, 0, 7));
      q.addColorStop(0, on ? '#FFF6D0' : '#7FB9B6');
      q.addColorStop(1, on ? '#F0A03C' : '#17434A');
      g.fillStyle = q;
      g.beginPath();
      g.arc(x, y, 0.0185, 0, 7);
      g.fill();
    }
    ln(0.007, '#3A241ACC', () => g.roundRect(0.2, -0.1, 0.1, 0.17, 0.03));
    ln(0.003, '#FFF8', () => g.roundRect(0.205, -0.094, 0.09, 0.158, 0.026));
    g.fillStyle = '#C2552C';
    g.fillRect(0.225, -0.02, 0.05, 0.012);
    g.fillStyle = '#1B1D20CC';
    for (let i = 0; i < 6; i++) g.fillRect(0.655 + i * 0.022, -0.02, 0.011, 0.075);
    // yazi, uyari seridi
    g.save();
    g.scale(1 / PX, 1 / PX);
    g.textBaseline = 'middle';
    const tx = (s, x, y, z, sp, col) => {
      g.font = `700 ${z}px Bahnschrift,"Segoe UI",sans-serif`;
      if ('letterSpacing' in g) g.letterSpacing = sp + 'px';
      g.fillStyle = col;
      g.fillText(s, x * PX, y * PX);
    };
    tx('KAZUMAYUS', -0.5, -0.02, 36, 7, '#1E4B50E8');
    tx('GB-02  BUDDY LINE', -0.495, 0.047, 17, 3, '#B4502A');
    g.restore();
    g.save();
    g.beginPath();
    g.rect(-0.54, 0.13, 0.32, 0.028);
    g.clip();
    for (let i = 0; i < 14; i++) {
      g.fillStyle = i % 2 ? '#E5A23C' : '#222326';
      g.beginPath();
      g.moveTo(-0.56 + i * 0.03, 0.16);
      g.lineTo(-0.53 + i * 0.03, 0.16);
      g.lineTo(-0.51 + i * 0.03, 0.125);
      g.lineTo(-0.54 + i * 0.03, 0.125);
      g.fill();
    }
    g.restore();
    // anten, boru
    ln(0.009, '#9A7440', () => {
      g.moveTo(0.05, -0.3);
      g.lineTo(0.02, -0.43);
      g.moveTo(0, -0.39);
      g.lineTo(0.045, -0.4);
    });
    g.fillStyle = '#FF6A3C';
    g.beginPath();
    g.arc(0.02, -0.435, 0.012, 0, 7);
    g.fill();
    for (const [w, col, o] of [
      [0.014, '#2B2E33', 0],
      [0.005, '#8F979A', -0.005],
    ])
      ln(w, col, () => {
        g.moveTo(-0.5, 0.232 + o);
        g.bezierCurveTo(-0.3, 0.262 + o, 0.1, 0.272 + o, 0.42, 0.232 + o);
      });
    for (const x of [-0.4, -0.15, 0.1, 0.32]) {
      g.fillStyle = '#C79350';
      g.fillRect(x, 0.235, 0.018, 0.032);
    }
    // yipranma: yalnizca cizili yerlere is, akinti, cizik
    g.globalCompositeOperation = 'source-atop';
    const so = g.createLinearGradient(-1.2, 0, -0.45, 0);
    so.addColorStop(0, '#0C0808D0');
    so.addColorStop(0.5, '#1A0F0A66');
    so.addColorStop(1, '#1A0F0A00');
    g.fillStyle = so;
    g.fillRect(-1.7, -1, 1.4, 2);
    const no = g.createLinearGradient(1.4, 0, 0.86, 0);
    no.addColorStop(0, '#2A120AB0');
    no.addColorStop(1, '#2A120A00');
    g.fillStyle = no;
    g.fillRect(0.86, -0.4, 0.6, 0.8);
    for (let i = 0; i < 46; i++) {
      const x = -0.8 + rn() * 1.8,
        y = (rn() - 0.5) * 0.6,
        l = 0.03 + rn() * 0.16,
        q = g.createLinearGradient(x, 0, x - l, 0);
      q.addColorStop(0, '#3A1E1266');
      q.addColorStop(1, '#3A1E1200');
      g.fillStyle = q;
      g.fillRect(x - l, y, l, 0.004 + rn() * 0.01);
    }
    for (let i = 0; i < 70; i++) {
      g.fillStyle = rn() < 0.5 ? '#FFF6E055' : '#2A181055';
      g.fillRect(-1.1 + rn() * 2.2, (rn() - 0.5) * 1.5, 0.004 + rn() * 0.02, 0.0025);
    }
    g.globalAlpha = 0.16;
    g.scale(0.0011, 0.0011);
    g.fillStyle = g.createPattern(rock(), 'repeat');
    g.fillRect(-1600, -1000, 3200, 2000);
    return c;
  });
  const shipSmall = once(() => {
    const a = shipArt(),
      c = CV(a.width / 4, a.height / 4),
      g = c.getContext('2d');
    g.imageSmoothingQuality = 'high';
    g.drawImage(a, 0, 0, c.width, c.height);
    return c;
  });
  // alev: toplamali isik, titreyen kenar, sok elmaslari
  function jet(c, x, y, w, L, it, sd) {
    if (L < 0.03) return;
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (const [k, l, a, A, B] of [
      [1.55, 1, 0.42, '#FF6A1E', '#C2300A'],
      [1, 0.82, 0.6, '#FFA63C', '#F25A14'],
      [0.55, 0.6, 0.9, '#FFF2C4', '#FFB347'],
    ]) {
      const len = L * l * (1 + 0.09 * Math.sin(it * 61 + sd) + 0.05 * Math.sin(it * 97 + sd * 3)),
        h = w * k,
        g = c.createLinearGradient(x, 0, x - len, 0),
        n = 10,
        pt = (i, s) => {
          const t = i / n,
            q = Math.pow(1 - t, 0.7) * (0.8 + 1.5 * t * (1 - t)) * (1 + 0.1 * Math.sin(it * 48 - i * 1.7 + sd + s));
          c.lineTo(x - len * t, y + s * h * q);
        };
      g.addColorStop(0, A);
      g.addColorStop(0.35, B);
      g.addColorStop(1, B + '00');
      c.globalAlpha = a;
      c.fillStyle = g;
      c.beginPath();
      for (let i = 0; i <= n; i++) pt(i, -1);
      for (let i = n; i >= 0; i--) pt(i, 1);
      c.fill();
    }
    c.fillStyle = '#FFF8E0';
    for (let i = 0; i < 4; i++) {
      c.globalAlpha = (0.6 - i * 0.13) * (0.8 + 0.2 * Math.sin(it * 70 + i));
      c.beginPath();
      c.ellipse(x - L * (0.1 + i * 0.12), y, L * 0.035, w * (0.3 - i * 0.05), 0, 0, 7);
      c.fill();
    }
    c.restore();
  }
  function legs(c, leg) {
    if (leg < 0.01) return;
    for (const k of [-1, 1]) {
      const hx = -0.62,
        hy = 0.24 * k,
        fx = -0.95 - 0.43 * leg,
        fy = (0.34 + 0.46 * leg) * k,
        mx = (hx + fx) / 2 - 0.02,
        my = (hy + fy) / 2,
        L = (w, col, a, b, d, e) => {
          c.lineWidth = w;
          c.strokeStyle = col;
          c.beginPath();
          c.moveTo(a, b);
          c.lineTo(d, e);
          c.stroke();
        };
      c.lineCap = 'round';
      L(0.085, '#191A1E', hx, hy, mx, my);
      L(0.05, '#6E6A68', hx, hy - 0.008, mx, my - 0.008);
      L(0.016, '#CFC4AE', hx, hy - 0.02, mx, my - 0.02);
      L(0.045, '#B98A4C', mx, my, fx, fy);
      L(0.015, '#F2D59C', mx, my - 0.01, fx, fy - 0.01);
      L(0.026, '#2A2B30', -0.9, 0.15 * k, mx - 0.06, my + 0.02 * k);
      c.fillStyle = '#B98A4C';
      c.beginPath();
      c.arc(mx, my, 0.04, 0, 7);
      c.fill();
      c.fillStyle = '#232428';
      c.beginPath();
      c.roundRect(fx - 0.035, fy - 0.14, 0.06, 0.28, 0.02);
      c.fill();
      c.fillStyle = '#8A7350';
      c.fillRect(fx + 0.018, fy - 0.12, 0.012, 0.24);
    }
  }
  function ship(c, sc, it, flame, leg) {
    c.save();
    c.scale(sc, sc);
    const f = flame * (1 + 0.06 * Math.sin(it * 70));
    if (f > 0.02) {
      glow(c, -1.3, 0, 0.5 + 0.9 * f, '#FF8A32', 0.55 * cl1(f * 1.5));
      jet(c, -1.15, 0, 0.17, 1.5 * f, it, 0);
      for (const s of [-1, 1]) jet(c, -1.02, 0.43 * s, 0.055, 0.75 * f, it, s + 3);
    }
    legs(c, leg);
    c.imageSmoothingQuality = 'high';
    c.drawImage(sc < 70 ? shipSmall() : shipArt(), -1.7, -1, 3.2, 2);
    if (f > 0.02)
      for (const [y, r] of [
        [0, 0.2],
        [-0.43, 0.065],
        [0.43, 0.065],
      ])
        glow(c, y ? -1.02 : -1.16, y, r * 1.7, '#FFC36A', 0.9);
    if (Math.sin(it * 8) > 0.2) glow(c, 0.02, -0.435, 0.09, '#FF6A3C', 0.9);
    c.restore();
  }
  // 2. perde: atmosfere giris
  function entry(c, W, H, it) {
    const q = cl1((it - RK.entry) / (RK.descend - RK.entry)),
      m = Math.min(W, H),
      a = 0.62 + 0.1 * Math.sin(it * 1.7) + 0.1 * q,
      ca = Math.cos(a),
      sa = Math.sin(a),
      D = Math.hypot(W, H),
      sh = (1 - Math.abs(q - 0.45) * 1.3) * m * 0.008;
    c.save();
    const mixc = (A, B) => 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * smo(q * 1.1))) + ')',
      g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, mixc([6, 14, 22], [30, 82, 92]));
    g.addColorStop(0.5, mixc([26, 40, 52], [150, 120, 96]));
    g.addColorStop(0.8, mixc([122, 66, 44], [226, 158, 98]));
    g.addColorStop(1, mixc([200, 112, 58], [248, 206, 146]));
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    // gezegen yuzeyi: ayni doku, kavisli ufuk, atmosfer isigi
    const R = Math.max(W, H) * (1.15 + q * 1.5),
      hy = H * (0.7 + q * 0.36),
      cx = W * 0.5,
      cy = hy + R,
      at = c.createRadialGradient(cx, cy, R * 0.985, cx, cy, R * 1.1);
    at.addColorStop(0, '#FFD9A0E0');
    at.addColorStop(0.25, '#F29A5266');
    at.addColorStop(1, '#3FA0A000');
    c.fillStyle = at;
    c.fillRect(0, 0, W, H);
    c.save();
    c.beginPath();
    c.arc(cx, cy, R, 0, 7);
    c.clip();
    const ts = R * 0.95;
    const tx = texture(),
      tk = tx.width / 768;
    c.drawImage(tx, (60 + q * 60) * tk, 60 * tk, 250 * tk, 150 * tk, cx - ts, hy - R * 0.04, ts * 2, ts * 0.95);
    const sg = c.createLinearGradient(0, hy, 0, hy + H * 0.4);
    sg.addColorStop(0, '#FFDCA8C0');
    sg.addColorStop(0.25, '#F0A86055');
    sg.addColorStop(1, '#3A1C1666');
    c.fillStyle = sg;
    c.fillRect(0, hy - 5, W, H);
    c.restore();
    c.translate((hz(Math.floor(it * 45)) - 0.5) * 2 * sh, (hz(Math.floor(it * 45), 2) - 0.5) * 2 * sh);
    const pf = puff(),
      cloud = (i, near) => {
        const z = near ? 1.5 + hz(i, 6) : 0.5 + hz(i, 6) * 0.7,
          t = (hz(i, 7) + it * (near ? 1.25 : 0.42 + z * 0.2)) % 1,
          o = (hz(i, 8) - 0.5) * D * (near ? 1.5 : 1.1),
          d = (0.95 - t * 1.9) * D,
          x = W / 2 + ca * d - sa * o,
          y = H / 2 + sa * d + ca * o,
          w = m * (near ? 1.1 : 0.62) * z;
        c.save();
        c.globalAlpha = (near ? 0.42 : 0.2 + 0.5 * q) * Math.sin(t * 3.14) * cl1(q * 5);
        c.translate(x, y);
        c.rotate(a * 0.35);
        c.drawImage(pf, -w / 2, -w * 0.2, w, w * 0.42);
        c.restore();
      };
    for (let i = 0; i < 14; i++) cloud(i, false);
    c.save();
    c.globalCompositeOperation = 'lighter';
    c.lineCap = 'round';
    for (let i = 0; i < 30; i++) {
      const z = 0.4 + hz(i, 3) * 0.8,
        t = (hz(i, 4) + it * (1.2 + z)) % 1,
        o = (hz(i, 5) - 0.5) * D * 1.1,
        d = (0.7 - t * 1.4) * D,
        x = W / 2 + ca * d - sa * o,
        y = H / 2 + sa * d + ca * o,
        l = m * 0.24 * z,
        s = c.createLinearGradient(x, y, x + ca * l, y + sa * l);
      s.addColorStop(0, '#FFE3B800');
      s.addColorStop(1, '#FFE3B8');
      c.globalAlpha = 0.22 * z * Math.sin(t * 3.14);
      c.strokeStyle = s;
      c.lineWidth = z * m * 0.0026;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + ca * l, y + sa * l);
      c.stroke();
    }
    c.restore();
    // plazma: govdeyi saran isik, arkaya uzayan tutamlar
    const sc = m * (0.2 + 0.03 * q),
      heat = Math.sin(Math.PI * cl1(0.1 + q * 0.98));
    c.save();
    c.translate(W * 0.52 - ca * m * 0.02, H * 0.44);
    c.rotate(a);
    c.save();
    c.globalCompositeOperation = 'lighter';
    glow(c, sc * 1.1, 0, sc * 1.5, '#FF7A2A', 0.75 * heat);
    c.filter = `blur(${(sc * 0.1).toFixed(1)}px)`;
    for (let k = 0; k < 7; k++) {
      const s = k - 3,
        w = sc * (0.2 + 0.05 * Math.sin(it * 31 + k)),
        L = sc * (5.2 - Math.abs(s) * 0.75) * (1 + 0.1 * Math.sin(it * 37 + k * 2)),
        y0 = s * sc * 0.16,
        g = c.createLinearGradient(sc * 1.45, 0, -L, 0);
      g.addColorStop(0, '#FFF0C8');
      g.addColorStop(0.18, '#FFB050');
      g.addColorStop(0.5, '#E2561E');
      g.addColorStop(1, '#7A1C0A00');
      c.globalAlpha = heat * (0.4 - 0.05 * Math.abs(s));
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(sc * 1.5, y0 * 0.25);
      c.bezierCurveTo(
        sc * 1.2,
        y0 * 2.4 - w,
        -sc * 0.8,
        y0 * 2.6 - w * 1.5,
        -L,
        y0 * 2.2 + sc * 0.2 * Math.sin(it * 9 + k),
      );
      c.bezierCurveTo(-sc * 0.8, y0 * 2.6 + w * 1.5, sc * 1.2, y0 * 2.4 + w, sc * 1.5, y0 * 0.25);
      c.fill();
    }
    c.restore();
    ship(c, sc, it, 0.35, 0);
    c.save();
    c.globalCompositeOperation = 'lighter';
    for (let k = 3; k >= 0; k--) {
      c.filter = `blur(${(sc * (0.012 + k * 0.022)).toFixed(1)}px)`;
      c.globalAlpha = heat * (0.55 - k * 0.12);
      c.strokeStyle = ['#FFFFFF', '#FFE2A8', '#FF9A3C', '#E2501A'][k];
      c.lineWidth = sc * (0.025 + k * 0.055);
      c.beginPath();
      c.moveTo(sc * (0.35 - k * 0.1), -sc * (0.46 + k * 0.05));
      c.bezierCurveTo(sc * 1.1, -sc * (0.4 + k * 0.04), sc * (1.5 + k * 0.03), -sc * 0.17, sc * (1.52 + k * 0.04), 0);
      c.bezierCurveTo(
        sc * (1.5 + k * 0.03),
        sc * 0.17,
        sc * 1.1,
        sc * (0.4 + k * 0.04),
        sc * (0.35 - k * 0.1),
        sc * (0.46 + k * 0.05),
      );
      c.stroke();
    }
    c.filter = 'none';
    for (let i = 0; i < 34; i++) {
      const t = (hz(i, 9) + it * (1.7 + hz(i, 16))) % 1,
        s = i % 2 ? 1 : -1,
        x = sc * (1.3 - t * 7),
        y = s * sc * (0.2 + t * (0.25 + hz(i, 10) * 1.1));
      c.globalAlpha = heat * (1 - t);
      c.strokeStyle = i % 3 ? '#FFB85C' : '#FFF1CC';
      c.lineWidth = sc * 0.018;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + sc * (0.1 + 0.2 * hz(i, 17)), y - s * sc * 0.02);
      c.stroke();
    }
    c.restore();
    c.restore();
    for (let i = 20; i < 25; i++) cloud(i, true);
    c.restore();
    film(c, W, H, 0.8);
    veil(c, W, H, 1 - (it - RK.entry) / 0.28, '#FFE2B0');
    veil(c, W, H, 1 - (RK.descend - it) / 0.3, '#FFEFD6');
  }
  // 3. perde icin katmanlar: kayaliklar, koloni, zemin ve inis pisti (boyut degismedikce bir kez cizilir)
  let stage = null;
  function build(W, H) {
    const q = Math.min(1.5, Math.max(1, window.devicePixelRatio || 1)),
      m = Math.min(W, H),
      G = H * 0.64,
      tall = H > W,
      mk = f =>
        once(() => {
          const c = CV(W * q, H * 1.02 * q),
            g = c.getContext('2d');
          g.scale(q, q);
          f(g);
          return c;
        }),
      hx = v =>
        Math.round(cl1(v) * 255)
          .toString(16)
          .padStart(2, '0');
    const mesa = (g, base, amp, sd, f, light, haze) => {
      const R = rock(),
        ht = x => {
          const n = NZ((x / m) * f + sd, sd, 256, 3),
            b = smo((n - 0.47) * 9),
            t = smo((n - 0.6) * 14);
          return (
            amp *
            (0.1 +
              0.18 * NZ((x / m) * f * 2 + sd * 3, 3, 256, 4) +
              0.5 * b +
              0.3 * t +
              0.035 * NZ((x / m) * 40, sd, 256, 2))
          );
        };
      let p = ht(-2);
      for (let x = 0; x < W + 1; x++) {
        const h = ht(x),
          sl = h - p;
        p = p * 0.6 + h * 0.4;
        g.drawImage(R, (x * 1.3) % 511, 10, 1, 236, x, base - h, 1.5, h + H * 0.05);
        g.fillStyle = `rgba(26,10,16,${cl1(cl1(0.5 - sl * 0.16) * 0.55 + NZ((x / m) * 26, sd + 5, 256, 2) * 0.35 - 0.12)})`;
        g.fillRect(x, base - h, 1.5, h + H * 0.05);
        if (sl > 1.2) {
          g.fillStyle = 'rgba(255,208,140,.35)';
          g.fillRect(x, base - h, 1.5, h * 0.8);
        }
        g.fillStyle = 'rgba(255,224,170,.55)';
        g.fillRect(x, base - h, 1.5, 1.2);
      }
      g.globalCompositeOperation = 'source-atop';
      const z = g.createLinearGradient(0, base - amp, 0, base);
      z.addColorStop(0, haze + hx(light * 0.6));
      z.addColorStop(1, haze + hx(light * 1.15));
      g.fillStyle = z;
      g.fillRect(0, 0, W, H * 1.02);
      g.globalCompositeOperation = 'source-over';
    };
    // deco kule: kademeli govde, dikey kaburgalar, pencereler, gunes tarafinda isik
    const tower = (g, x, y, w, h, sd) => {
      let yy = y,
        ww = w;
      [0.46, 0.28, 0.16, 0.1].forEach((t, i) => {
        const hh = h * t,
          b = g.createLinearGradient(x - ww / 2, 0, x + ww / 2, 0);
        b.addColorStop(0, '#2A171B');
        b.addColorStop(0.62, '#4A2A28');
        b.addColorStop(0.93, '#A0603E');
        b.addColorStop(1, '#FFC98A');
        g.fillStyle = b;
        g.fillRect(x - ww / 2, yy - hh, ww, hh + 1);
        g.fillStyle = '#1A0E12AA';
        for (let r = 1; r < 5; r++) g.fillRect(x - ww / 2 + (ww * r) / 5, yy - hh, Math.max(0.6, ww * 0.03), hh);
        g.fillStyle = '#FFD08A';
        for (let r = 0; r < 5; r++)
          for (let v = 0; v * w * 0.16 < hh - w * 0.1; v++)
            if (hz(r * 31 + v * 7 + i * 97, sd) > 0.55) {
              g.globalAlpha = 0.45 + 0.55 * hz(v + r, sd + 1);
              g.fillRect(x - ww / 2 + (ww * (r + 0.35)) / 5, yy - hh + w * 0.06 + v * w * 0.16, ww * 0.09, w * 0.06);
            }
        g.globalAlpha = 1;
        g.fillStyle = '#E0A060';
        g.fillRect(x - ww * 0.54, yy - hh - w * 0.025, ww * 1.08, Math.max(0.8, w * 0.035));
        yy -= hh;
        ww *= 0.7;
      });
      g.strokeStyle = '#4A2A28';
      g.lineWidth = Math.max(0.8, w * 0.05);
      g.beginPath();
      g.moveTo(x, yy);
      g.lineTo(x, yy - h * 0.24);
      g.stroke();
    };
    const dome = (g, x, y, r) => {
      const b = g.createRadialGradient(x + r * 0.45, y - r * 0.55, r * 0.05, x, y, r * 1.1);
      b.addColorStop(0, '#FFE6B4');
      b.addColorStop(0.25, '#C98A5A');
      b.addColorStop(0.6, '#4E6E6C');
      b.addColorStop(1, '#1D2C32');
      g.fillStyle = b;
      g.beginPath();
      g.arc(x, y, r, Math.PI, 0);
      g.fill();
      g.strokeStyle = '#1B1418AA';
      g.lineWidth = Math.max(0.6, r * 0.03);
      for (const k of [0.25, 0.55, 0.85]) {
        g.beginPath();
        g.ellipse(x, y, r * k, r, 0, Math.PI, 0);
        g.stroke();
      }
      for (const k of [0.35, 0.7]) {
        g.beginPath();
        g.ellipse(x, y - r * k, r * Math.sqrt(1 - k * k), r * 0.05, 0, 0, 7);
        g.stroke();
      }
      g.fillStyle = '#3A2224';
      g.fillRect(x - r * 1.08, y - r * 0.1, r * 2.16, r * 0.12);
      g.fillStyle = '#FFCB7A';
      for (let i = 0; i < 9; i++) g.fillRect(x - r + r * 0.23 * i, y - r * 0.07, r * 0.07, r * 0.04);
    };
    const far = mk(g => mesa(g, G - m * 0.025, m * 0.26, 2.3, 2.1, 0.82, '#F2B987')),
      mid = mk(g => mesa(g, G - m * 0.008, m * 0.17, 9.1, 2.9, 0.5, '#DB9064'));
    const town = mk(g => {
      const x = W * 0.2,
        y = G + m * 0.004,
        u = m * 0.1;
      for (const [a, w, h, s] of [
        [-1.25, 0.3, 1.5, 1],
        [-0.72, 0.42, 2.5, 2],
        [-0.2, 0.34, 1.9, 3],
        [1.1, 0.28, 1.25, 4],
      ])
        tower(g, x + a * u, y, w * u, h * u, s);
      dome(g, x + 0.48 * u, y, 0.52 * u);
      dome(g, x - 1.75 * u, y, 0.34 * u);
      dome(g, x + 1.62 * u, y, 0.26 * u);
      if (!tall) {
        const X = W * 0.87;
        tower(g, X, y, 0.2 * u, 1.05 * u, 7);
        tower(g, X + 0.32 * u, y, 0.16 * u, 0.75 * u, 8);
        dome(g, X - 0.38 * u, y, 0.26 * u);
      }
      g.fillStyle = '#3A2224';
      g.fillRect(x - 2.3 * u, y - 0.05 * u, 4.6 * u, 0.07 * u);
      g.globalCompositeOperation = 'source-atop';
      const z = g.createLinearGradient(0, y - 2.6 * u, 0, y);
      z.addColorStop(0, '#E8A67455');
      z.addColorStop(1, '#EBA672A0');
      g.fillStyle = z;
      g.fillRect(0, 0, W, H);
    });
    const sc = Math.min(H * 0.135, W * 0.23),
      py = G + m * 0.05,
      pr = sc * 1.9,
      pe = 0.17;
    const ground = mk(g => {
      const S = soil();
      for (let y = 0; y < H - G + H * 0.02; y++) {
        const z = 1 / (y / m + 0.035),
          v = (z * 38) % 255,
          w = Math.min(512, z * 36 + 40);
        g.drawImage(S, (512 - w) / 2, v, w, 1, -2, G + y, W + 4, 1.4);
      }
      const z = g.createLinearGradient(0, G, 0, H);
      z.addColorStop(0, '#F0A870D8');
      z.addColorStop(0.1, '#D9875455');
      z.addColorStop(0.45, '#3A181830');
      z.addColorStop(1, '#120A10E0');
      g.fillStyle = z;
      g.fillRect(0, G, W, H);
      // kayalar
      for (let i = 0; i < 60; i++) {
        const t = Math.pow(hz(i, 31), 1.6),
          y = G + m * 0.015 + t * (H - G) * 0.85,
          x = hz(i, 32) * W,
          r = m * (0.002 + 0.02 * t * hz(i, 33));
        if (Math.hypot((x - W / 2) / pr, (y - py) / pr / pe) < 1.35) continue;
        g.fillStyle = '#1D0F1277';
        g.beginPath();
        g.ellipse(x - r * 1.2, y + r * 0.2, r * 2.4, r * 0.35, 0, 0, 7);
        g.fill();
        const b = g.createLinearGradient(x - r, y, x + r, y - r);
        b.addColorStop(0, '#2A1618');
        b.addColorStop(0.6, '#7A4030');
        b.addColorStop(1, '#E8A66C');
        g.fillStyle = b;
        g.beginPath();
        g.moveTo(x - r, y + r * 0.2);
        g.lineTo(x - r * 0.7, y - r * 0.6);
        g.lineTo(x - r * 0.1, y - r * (0.8 + hz(i, 34) * 0.5));
        g.lineTo(x + r * 0.7, y - r * 0.5);
        g.lineTo(x + r, y + r * 0.2);
        g.fill();
      }
      // inis pisti: kalin celik tabla, plakalar, uyari halkasi
      const X = W / 2,
        el = r => {
          g.beginPath();
          g.ellipse(X, py, r, r * pe, 0, 0, 7);
        };
      g.fillStyle = '#0C070A88';
      g.beginPath();
      g.ellipse(X - pr * 0.14, py + pr * 0.12, pr * 1.16, pr * pe * 1.15, 0, 0, 7);
      g.fill();
      const e = g.createLinearGradient(X - pr, 0, X + pr, 0);
      e.addColorStop(0, '#1A1518');
      e.addColorStop(0.7, '#4A3630');
      e.addColorStop(1, '#C98A58');
      g.fillStyle = e;
      g.beginPath();
      g.ellipse(X, py + pr * 0.075, pr, pr * pe, 0, 0, Math.PI);
      g.ellipse(X, py, pr, pr * pe, 0, Math.PI, 0, true);
      g.fill();
      const t = g.createLinearGradient(X - pr, py - pr * pe, X + pr, py + pr * pe);
      t.addColorStop(0, '#3B3436');
      t.addColorStop(0.55, '#5E4E48');
      t.addColorStop(1, '#A07A5C');
      g.fillStyle = t;
      el(pr);
      g.fill();
      g.save();
      el(pr);
      g.clip();
      g.strokeStyle = '#1A141788';
      g.lineWidth = Math.max(0.7, pr * 0.006);
      for (let i = 0; i < 24; i++) {
        const a = (i / 24) * 6.283;
        g.beginPath();
        g.moveTo(X + Math.cos(a) * pr * 0.42, py + Math.sin(a) * pr * 0.42 * pe);
        g.lineTo(X + Math.cos(a) * pr, py + Math.sin(a) * pr * pe);
        g.stroke();
      }
      for (const k of [0.42, 0.62, 0.8]) {
        el(pr * k);
        g.stroke();
      }
      for (let i = 0; i < 40; i += 2) {
        g.fillStyle = '#E0A03C';
        g.beginPath();
        g.ellipse(X, py, pr * 0.97, pr * 0.97 * pe, 0, (i / 40) * 6.283, ((i + 1) / 40) * 6.283);
        g.ellipse(X, py, pr * 0.89, pr * 0.89 * pe, 0, ((i + 1) / 40) * 6.283, (i / 40) * 6.283, true);
        g.fill();
      }
      g.strokeStyle = '#E8DCC0AA';
      g.lineWidth = pr * 0.018;
      el(pr * 0.36);
      g.stroke();
      const b = g.createRadialGradient(X, py, 0, X, py, pr * 0.8);
      b.addColorStop(0, '#0A0708D0');
      b.addColorStop(1, '#0A070800');
      g.save();
      g.translate(0, py * (1 - pe));
      g.scale(1, pe);
      g.fillStyle = b;
      g.fillRect(X - pr, py - pr, pr * 2, pr * 2);
      g.restore();
      g.globalAlpha = 0.25;
      g.fillStyle = g.createPattern(soil(), 'repeat');
      g.fillRect(X - pr, py - pr, pr * 2, pr * 2);
      g.restore();
      g.globalAlpha = 1;
      // servis kulesi: kafes ayak, platform, hortum
      const tx = X - sc * (tall ? 1.42 : 2.15),
        tw = sc * 0.3,
        thh = sc * 2.5,
        ty = py + pr * 0.02,
        L = (a, b, c, d, w, col) => {
          g.strokeStyle = col;
          g.lineWidth = w;
          g.beginPath();
          g.moveTo(a, b);
          g.lineTo(c, d);
          g.stroke();
        };
      g.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const a = ty - (thh * i) / 9,
          b = ty - (thh * (i + 1)) / 9;
        L(tx - tw / 2, a, tx + tw / 2, b, sc * 0.012, '#3A2A28');
        L(tx + tw / 2, a, tx - tw / 2, b, sc * 0.012, '#4C3530');
        L(tx - tw / 2, b, tx + tw / 2, b, sc * 0.016, '#5A3E34');
      }
      L(tx - tw / 2, ty, tx - tw / 2, ty - thh, sc * 0.035, '#2A1E20');
      L(tx + tw / 2, ty, tx + tw / 2, ty - thh, sc * 0.035, '#6A4838');
      L(tx + tw / 2 + sc * 0.012, ty, tx + tw / 2 + sc * 0.012, ty - thh, sc * 0.01, '#FFC98A');
      g.fillStyle = '#B4502A';
      g.fillRect(tx - tw * 0.8, ty - thh - sc * 0.07, tw * 1.6, sc * 0.08);
      g.fillStyle = '#F0A060';
      g.fillRect(tx - tw * 0.8, ty - thh - sc * 0.07, tw * 1.6, sc * 0.015);
      const al = tall ? 0.3 : 0.62;
      g.fillStyle = '#4A3430';
      g.fillRect(tx + tw / 2, ty - thh * 0.62, sc * al, sc * 0.05);
      g.fillStyle = '#E0A060';
      g.fillRect(tx + tw / 2, ty - thh * 0.62, sc * al, sc * 0.01);
      g.strokeStyle = '#1E181C';
      g.lineWidth = sc * 0.03;
      g.beginPath();
      g.moveTo(tx + tw / 2, ty - thh * 0.5);
      g.quadraticCurveTo(tx + tw / 2 + sc * al * 0.5, ty - thh * 0.3, tx + tw / 2 + sc * al, ty - thh * 0.58);
      g.stroke();
      g.fillStyle = '#FFD694';
      for (let i = 1; i < 9; i += 2) g.fillRect(tx - tw * 0.1, ty - (thh * i) / 9 - sc * 0.02, tw * 0.2, sc * 0.03);
      if (!tall)
        for (const [dx, h] of [
          [0, 0.5],
          [0.36, 0.42],
        ]) {
          const x = X + sc * (2.25 + dx),
            b = py - pr * 0.01,
            r = sc * 0.15,
            k = g.createLinearGradient(x - r, 0, x + r, 0);
          k.addColorStop(0, '#33201F');
          k.addColorStop(0.6, '#C9B08A');
          k.addColorStop(0.85, '#FFF0CC');
          k.addColorStop(1, '#B98A5C');
          g.fillStyle = k;
          g.beginPath();
          g.roundRect(x - r, b - h * sc, r * 2, h * sc, r * 0.7);
          g.fill();
          g.fillStyle = '#1D0F1299';
          g.beginPath();
          g.ellipse(x - r * 0.7, b, r * 2, r * 0.3, 0, 0, 7);
          g.globalCompositeOperation = 'destination-over';
          g.fill();
          g.globalCompositeOperation = 'source-over';
          g.fillStyle = '#1D0F1288';
          g.beginPath();
          g.ellipse(x - r * 0.5, b + r * 0.04, r * 1.9, r * 0.22, 0, 0, 7);
          g.fill();
          g.fillStyle = k;
          g.beginPath();
          g.roundRect(x - r, b - h * sc, r * 2, h * sc, r * 0.5);
          g.fill();
          g.fillStyle = '#2F6266';
          g.fillRect(x - r, b - h * sc * 0.62, r * 2, h * sc * 0.16);
          g.fillStyle = '#1B1418AA';
          g.fillRect(x - r, b - h * sc * 0.28, r * 2, sc * 0.01);
        }
    });
    return (stage = { W, H, far, mid, town, ground, sc, py, pr, pe, tall });
  }
  function landing(c, W, H, it) {
    const S = stage && stage.W === W && stage.H === H ? stage : build(W, H),
      { sc, py, pr, pe, tall } = S,
      q = cl1((it - RK.descend) / (RK.touch - RK.descend)),
      e = 1 - Math.pow(1 - q, 2.3),
      m = Math.min(W, H),
      G = H * 0.64,
      pan = (1 - e) * H * 0.34,
      af = it - RK.touch,
      X = W / 2,
      z = 1 + 0.05 * smo((it - RK.descend) / 3.4);
    c.save();
    c.translate(X, H * 0.5);
    c.scale(z, z);
    c.translate(-X, -H * 0.5);
    const g = c.createLinearGradient(0, 0, 0, G + pan);
    g.addColorStop(0, '#123C4A');
    g.addColorStop(0.35, '#3F7F80');
    g.addColorStop(0.62, '#C9A577');
    g.addColorStop(0.85, '#F5BC7C');
    g.addColorStop(1, '#FFE0AE');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    if (af > 0 && af < 0.3) c.translate(0, Math.sin(af * 60) * m * 0.005 * (1 - af / 0.3));
    for (let i = 0; i < 40; i++) {
      c.globalAlpha = 0.5 * hz(i, 41) * (1 - i / 60);
      c.fillStyle = '#FFF';
      c.fillRect(hz(i, 42) * W, hz(i, 43) * H * 0.28, 1.3, 1.3);
    }
    c.globalAlpha = 1;
    // gunes ve halkali dev
    const ux = W * (tall ? 0.72 : 0.64),
      uy = G - m * 0.07 + pan * 0.4;
    glow(c, ux, uy, m * 0.75, '#FFB866', 0.5);
    glow(c, ux, uy, m * 0.16, '#FFF0CC', 1);
    const bx = W * (tall ? 0.76 : 0.8),
      by = H * 0.2 + pan * 0.22,
      br = m * (tall ? 0.16 : 0.145),
      ring = (f, t) => {
        c.save();
        c.translate(bx, by);
        c.rotate(-0.32);
        for (let i = 0; i < 9; i++) {
          c.globalAlpha = [0.5, 0.75, 0.6, 0.12, 0.65, 0.8, 0.5, 0.3, 0.16][i];
          c.strokeStyle = i % 2 ? '#FFE9C6' : '#D9A878';
          c.lineWidth = br * 0.062;
          c.beginPath();
          c.ellipse(0, 0, br * (1.38 + i * 0.066), br * (1.38 + i * 0.066) * 0.24, 0, f, t);
          c.stroke();
        }
        c.restore();
      };
    ring(Math.PI, 6.283);
    c.save();
    c.translate(bx, by);
    c.rotate(-0.32);
    sphere(c, gas(), 0, 0, br, it * 0.004, 56);
    c.restore();
    const sh = c.createRadialGradient(bx - br * 0.3, by + br * 0.4, br * 0.2, bx - br * 0.1, by + br * 0.2, br * 1.5);
    sh.addColorStop(0, '#FFE6BC22');
    sh.addColorStop(0.55, '#2C5F6C55');
    sh.addColorStop(1, '#143F4CF2');
    c.fillStyle = sh;
    c.beginPath();
    c.arc(bx, by, br + 0.6, 0, 7);
    c.fill();
    ring(0, Math.PI);
    const pf = puff();
    for (let i = 0; i < 9; i++) {
      const w = m * (0.5 + hz(i, 12) * 0.6),
        x = (((hz(i, 11) + it * 0.006 * (1 + (i % 3))) % 1.4) - 0.2) * W,
        y = H * (0.1 + hz(i, 13) * 0.36) + pan * 0.4;
      c.globalAlpha = 0.16 + 0.2 * hz(i, 14);
      c.drawImage(pf, x - w / 2, y - w * 0.08, w, w * 0.17);
    }
    c.globalAlpha = 1;
    c.drawImage(S.far(), 0, pan * 0.5, W, H * 1.02);
    c.drawImage(S.mid(), 0, pan * 0.68, W, H * 1.02);
    const hg = c.createLinearGradient(0, G - m * 0.12 + pan * 0.7, 0, G + pan);
    hg.addColorStop(0, '#FFD09A00');
    hg.addColorStop(1, '#FFD09A88');
    c.fillStyle = hg;
    c.fillRect(0, G - m * 0.12 + pan * 0.7, W, m * 0.14 + pan * 0.3);
    c.drawImage(S.town(), 0, pan * 0.86, W, H * 1.02);
    c.drawImage(S.ground(), 0, pan, W, H * 1.02);
    const tx = X - sc * (tall ? 1.42 : 2.15);
    if (Math.sin(it * 6) > 0) glow(c, tx, py - sc * 2.62 + pan, sc * 0.28, '#FF5A32', 1);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.283 + 0.26,
        on = Math.sin(it * 7 - i * 0.6) > 0.1;
      glow(
        c,
        X + Math.cos(a) * pr * 0.93,
        py + pan + Math.sin(a) * pr * 0.93 * pe,
        pr * 0.075,
        on ? '#8FF0DE' : '#2B8A84',
        on ? 1 : 0.4,
      );
    }
    // gemi dik iner: once hizli, sonra motorla yavaslar; konunca bacaklar esner
    const gy = py + pr * 0.05 + pan,
      sq = af > 0 ? 0.06 * Math.exp(-af * 6) * Math.cos(af * 17) : 0,
      ry = gy - sc * 1.4 - (1 - e) * H * 0.95,
      sway = (1 - q) * (1 - q) * Math.sin(it * 4.6),
      th = af < 0 ? smo((q - 0.12) / 0.45) : cl1(1 - af / 0.16),
      lo = cl1(1.4 - (gy - ry) / sc / 3.2);
    if (th > 0.01 && lo > 0) {
      c.save();
      c.translate(0, gy * 0.8);
      c.scale(1, 0.2);
      glow(c, X, gy, pr * 1.5, '#FF9A46', th * lo * 0.95);
      c.restore();
      glow(c, X, gy - sc * 0.1, sc * 1.5, '#FFB25E', th * lo * 0.45);
    }
    if (af > -0.3) {
      c.save();
      c.globalAlpha = 0.6 * smo((af + 0.3) / 0.4);
      c.translate(X - sc * 0.35, gy);
      c.scale(1, 0.16);
      const s = c.createRadialGradient(0, 0, 0, 0, 0, sc * 1.2);
      s.addColorStop(0, '#08040A');
      s.addColorStop(1, '#08040A00');
      c.fillStyle = s;
      c.fillRect(-sc * 1.2, -sc * 1.2, sc * 2.4, sc * 2.4);
      c.restore();
    }
    const dust = f => {
      const t0 = it - (RK.touch - 0.62);
      if (t0 < 0) return;
      for (let i = 0; i < 44; i++) {
        if ((i % 2 === 0) !== f) continue;
        const b = hz(i, 13) * 0.6,
          t = (t0 - b) / (1.7 + hz(i, 18));
        if (t <= 0 || t >= 1) continue;
        const d = i % 4 < 2 ? 1 : -1,
          r = 1 - Math.pow(1 - t, 2.6),
          x = X + d * sc * (0.3 + r * (1.4 + hz(i, 14) * 3)),
          y = gy - sc * (0.05 + t * (0.12 + hz(i, 15) * 0.5)) + (f ? sc * 0.14 : -sc * 0.06),
          w = sc * (0.7 + t * 1.9);
        c.globalAlpha = Math.sin(Math.min(1, t * 4) * 1.57) * (1 - t) * 0.62;
        c.drawImage(dustPuff(), x - w / 2, y - w * 0.34, w, w * 0.62);
      }
      c.globalAlpha = 1;
    };
    dust(false);
    c.save();
    c.translate(X + sway * sc * 0.6, ry + sq * sc * 1.3);
    c.rotate(-Math.PI / 2 + sway * 0.13);
    ship(
      c,
      sc,
      it,
      af < 0.16 ? Math.min(0.3 + 0.62 * th, Math.max(0.14, (gy - ry - sc * 1.12) / sc / 1.5)) * (af > 0 ? th : 1) : 0,
      smo((q - 0.36) / 0.32),
    );
    c.restore();
    dust(true);
    c.restore();
    film(c, W, H);
    veil(c, W, H, 1 - (it - RK.descend) / 0.4, '#FFEFD6');
  }
  prep(
    puff,
    rock,
    texture,
    shipSmall,
    soil,
    gas,
    grain,
    dustPuff,
    () => build(innerWidth, innerHeight),
    ...['far', 'mid', 'town', 'ground'].map(k => () => stage[k]()),
  );
  function flight(W, H, X, Y, R, it) {
    const q = cl1((it - RK.fly) / (RK.land - RK.fly)),
      P = [
        [W * 0.85, H * 0.17],
        [W * 0.36, -H * 0.16],
        [W * 0.02, H * 0.62],
        [X - R * 0.12, Y + R * 0.1],
      ],
      B = v => {
        const z = 1 - v;
        return [0, 1].map(
          k => z * z * z * P[0][k] + 3 * z * z * v * P[1][k] + 3 * z * v * v * P[2][k] + v * v * v * P[3][k],
        );
      },
      v = q < 0.5 ? 1.6 * q * q + 0.2 * q : 1 - (1 - q),
      pos = B(v),
      a = B(Math.max(0, v - 0.012)),
      b = B(Math.min(1, v + 0.012));
    return { q, v, B, pos, an: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  }
  function rocket(c, W, H, X, Y, R, it) {
    const cl = v => Math.max(0, Math.min(1, v)),
      sm = v => v * v * (3 - 2 * v),
      rx = W * 0.85,
      ry = H * 0.17,
      u = Math.max(26, R * 0.36);
    const op = sm(cl((it - RK.open) / 0.32)) * (1 - sm(cl((it - 1) / 0.35)));
    if (op > 0.01) {
      const h = R * 1.05 * op,
        w = R * 0.34 * op,
        n = 26,
        pts = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283,
          j = 1 + 0.13 * Math.sin(i * 5.3 + it * 17) + 0.08 * Math.sin(i * 11.7 - it * 23);
        pts.push([Math.cos(a) * w * j, Math.sin(a) * h * j * (i % 2 ? 0.93 : 1.06)]);
      }
      c.save();
      c.translate(rx, ry);
      c.rotate(0.42);
      const halo = c.createRadialGradient(0, 0, w * 0.3, 0, 0, h * 1.7);
      halo.addColorStop(0, '#8FF0DE88');
      halo.addColorStop(0.45, '#B65BD044');
      halo.addColorStop(1, '#B65BD000');
      c.fillStyle = halo;
      c.fillRect(-h * 2, -h * 2, h * 4, h * 4);
      const path = () => {
        c.beginPath();
        pts.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
        c.closePath();
      };
      path();
      const g = c.createLinearGradient(-w, 0, w, 0);
      g.addColorStop(0, '#2A0F45');
      g.addColorStop(0.5, '#05030C');
      g.addColorStop(1, '#153B5A');
      c.fillStyle = g;
      c.fill();
      c.save();
      path();
      c.clip();
      for (let i = 0; i < 5; i++) {
        c.strokeStyle = ['#B65BD0', '#8FF0DE', '#F2A33A'][i % 3] + '88';
        c.lineWidth = 1.5;
        c.beginPath();
        c.ellipse(0, 0, w * (0.2 + ((it * 0.9 + i * 0.2) % 1)), h * (0.2 + ((it * 0.9 + i * 0.2) % 1)), 0, 0, 7);
        c.stroke();
      }
      c.restore();
      path();
      c.lineJoin = 'round';
      c.strokeStyle = '#B65BD0AA';
      c.lineWidth = 7;
      c.stroke();
      c.strokeStyle = '#CFFFF4';
      c.lineWidth = 2.2;
      c.stroke();
      for (let i = 0; i < 12; i++) {
        const q = (it * 1.7 + i * 0.083) % 1,
          a = i * 2.4;
        c.globalAlpha = (1 - q) * op;
        c.fillStyle = i % 2 ? '#CFFFF4' : '#E59BF0';
        c.beginPath();
        c.arc(Math.cos(a) * w * (1 + q * 3.2), Math.sin(a) * h * (1 + q * 0.5), 2.6 * (1 - q) + 0.5, 0, 7);
        c.fill();
      }
      c.restore();
    }
    const { q, v, B, pos, an } = flight(W, H, X, Y, R, it);
    if (it > RK.fly && q < 1) {
      const sc = u * Math.min(1, q / 0.12) * (1.2 - 1.02 * sm(v));
      // iz
      c.save();
      c.lineCap = 'round';
      c.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 34; i++) {
        const a = Math.max(0, v - i * 0.009),
          b = Math.max(0, v - (i + 1) * 0.009);
        if (a <= 0) break;
        const A = B(a),
          D = B(b),
          f = 1 - i / 34;
        for (const [w, k, col] of [
          [0.42, 0.22, '#C8481A'],
          [0.2, 0.4, '#FF9A46'],
          [0.07, 0.8, '#FFF0CC'],
        ]) {
          c.globalAlpha = f * f * k;
          c.strokeStyle = col;
          c.lineWidth = sc * w * f + 0.4;
          c.beginPath();
          c.moveTo(A[0], A[1]);
          c.lineTo(D[0], D[1]);
          c.stroke();
        }
      }
      c.restore();
      c.save();
      c.translate(pos[0], pos[1]);
      c.rotate(an);
      c.scale(sc, sc);
      ship(c, 1, it, 0.7, 0);
      c.restore();
    }
  }
  function planet() {
    let rot = Math.random() * 512,
      hpA = 0,
      shA = 0,
      inA = 0,
      spA = 1,
      mx = 0,
      my = 0,
      comet = null,
      nextC = 3 + Math.random() * 3;
    const stars = [...Array(120)].map(() => ({
      x: Math.random(),
      y: Math.random(),
      z: 0.25 + Math.random() * 0.75,
      p: Math.random() * 6,
    }));
    return function draw(c, W, H, dt, s, p) {
      const hero = p.mode === 'hero',
        fullS = p.mode === 'full',
        k = 1 - Math.pow(0.002, dt || 1),
        it = p.t || 0,
        boost = fullS ? 1 + 16 * Math.pow(Math.max(0, 1 - it / 1.3), 2) : 1;
      s = s && s.on ? s : null;
      const tog = (s && s.tog) || {};
      hpA += ((s && s.max ? s.hp / s.max : 0) - hpA) * k;
      shA += ((hero && tog.god ? 1 : 0) - shA) * k;
      inA += ((hero && tog.inv ? 1 : 0) - inA) * k;
      spA += ((s && s.speed ? s.speed / 100 : hero ? 0.5 : 1) - spA) * k;
      mx += ((p.tx || 0) - mx) * k;
      my += ((p.ty || 0) - my) * k;
      rot = (rot + dt * 9 * spA) % 512;
      const sm = W < 560,
        m = Math.min(W, H),
        sp = spA * boost,
        tm = performance.now() / 1000;
      let R, X, Y;
      if (hero) {
        R = sm ? 44 : 84;
        X = sm ? W - 78 : W - 345;
        Y = sm ? 71 : H / 2 + 4;
      } else if (fullS) {
        const z = 1 - Math.pow(1 - Math.min(1, it / 1.6), 3);
        R = m * (0.17 + 0.06 * z + 0.008 * it);
        X = W / 2;
        Y = H * 0.4;
      } else {
        R = Math.min(H * 0.33, W * 0.2);
        X = W - R * 1.75;
        Y = H * 0.45;
      }
      X -= mx * 10;
      Y -= my * 6;
      const u = hero ? 1 : R / 84;
      if (fullS && it >= RK.entry) {
        it < RK.descend ? entry(c, W, H, it) : landing(c, W, H, it);
        return;
      }
      c.save();
      if (hero) c.clearRect(0, 0, W, H);
      else {
        const b = c.createLinearGradient(0, 0, W, H * 0.45);
        b.addColorStop(0, '#07141B');
        b.addColorStop(0.6, '#0F2F39');
        b.addColorStop(1, '#174852');
        c.fillStyle = b;
        c.fillRect(0, 0, W, H);
        glow(c, W * 0.9, H * 0.1, Math.max(W, H) * 0.6, '#3E8C8E', 0.3);
        glow(c, W * 0.12, H * 0.95, Math.max(W, H) * 0.5, '#8A4A3A', 0.28);
        glow(c, W * 0.3, H * 0.2, Math.max(W, H) * 0.35, '#2A5E74', 0.3);
      }
      if (fullS) {
        const z = cl1((it - RK.cam) / (RK.entry - RK.cam)),
          f = smo(z * 1.5),
          Z = Math.exp(2.05 * z * z),
          o = flight(W, H, X, Y, R, it).pos,
          fx = o[0] + (X - o[0]) * 0.25,
          fy = o[1] + (Y - o[1]) * 0.25;
        c.translate(W / 2, H * (0.4 + 0.08 * f));
        c.scale(Z, Z);
        c.translate(-(W / 2 + (fx - W / 2) * f), -(H * 0.4 + (fy - H * 0.4) * f));
      } // kamera gezegene odaklanir
      c.fillStyle = '#F6EBD3';
      for (const a of stars) {
        a.x -= dt * 0.012 * a.z * sp;
        if (a.x < 0) a.x += 1;
        const l = Math.max(0, sp - 1) * 7 * a.z;
        c.globalAlpha = (0.35 + 0.65 * a.z) * (0.75 + 0.25 * Math.sin(tm * 1.6 + a.p));
        c.fillRect(a.x * W - mx * 22 * a.z, a.y * H - my * 10 * a.z, 1.1 + a.z + l, 0.8 + a.z * 0.8);
      }
      c.globalAlpha = 1;
      if (comet) {
        comet.t += dt * 0.7;
        const q = comet.t,
          x = W * (0.9 - q * 0.9),
          y = comet.y + q * 70,
          g = c.createLinearGradient(x, y, x + 80, y - 12);
        g.addColorStop(0, '#F6EBD3');
        g.addColorStop(1, '#F6EBD300');
        c.strokeStyle = g;
        c.lineWidth = 2;
        c.globalAlpha = Math.sin(Math.min(1, q) * 3.14);
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + 80, y - 12);
        c.stroke();
        c.globalAlpha = 1;
        if (q >= 1) {
          comet = null;
          nextC = 5 + Math.random() * 8;
        }
      } else if ((nextC -= dt) < 0) comet = { t: 0, y: Math.random() * H * 0.5 };
      // gezegen
      c.save();
      c.globalAlpha = 1 - inA * (0.72 + 0.08 * Math.sin(tm * 3));
      const gl = c.createRadialGradient(X, Y, R * 0.9, X, Y, R * 1.7);
      gl.addColorStop(0, '#FF9C5A2E');
      gl.addColorStop(0.4, '#C8705A14');
      gl.addColorStop(1, '#C8705A00');
      c.fillStyle = gl;
      c.fillRect(X - R * 2, Y - R * 2, R * 4, R * 4);
      c.save();
      c.translate(X, Y);
      c.rotate(-0.32);
      sphere(c, texture(), 0, 0, R, rot / 512, hero ? 72 : fullS ? 150 : 64);
      c.restore();
      const sh = c.createRadialGradient(X - R * 0.5, Y - R * 0.5, R * 0.1, X - R * 0.22, Y - R * 0.22, R * 1.32);
      sh.addColorStop(0, '#FFE9C440');
      sh.addColorStop(0.45, '#1A0E1600');
      sh.addColorStop(0.78, '#0B1118B0');
      sh.addColorStop(1, '#060B11F6');
      c.fillStyle = sh;
      c.beginPath();
      c.arc(X, Y, R + 0.6, 0, 7);
      c.fill();
      const am = c.createRadialGradient(X, Y, R * 0.86, X, Y, R * 1.07);
      am.addColorStop(0, '#FFC58A00');
      am.addColorStop(0.62, '#FFC58A55');
      am.addColorStop(0.7, '#FFD9A866');
      am.addColorStop(1, '#FFB06600');
      c.fillStyle = am;
      c.beginPath();
      c.arc(X, Y, R * 1.07, 0, 7);
      c.fill();
      const dk = c.createLinearGradient(X - R * 0.7, Y - R * 0.7, X + R * 0.7, Y + R * 0.7);
      dk.addColorStop(0.45, '#08121800');
      dk.addColorStop(1, '#081218AA');
      c.fillStyle = dk;
      c.beginPath();
      c.arc(X, Y, R * 1.02, 0, 7);
      c.fill();
      c.restore();
      // uydu: arkadayken gezegenin ardinda kalir
      const ma = tm * 0.35 * Math.max(0.4, spA),
        mz = Math.sin(ma),
        px = X + Math.cos(ma) * R * 1.72,
        py = Y + mz * R * 0.34 - 6 * u;
      if (mz > 0 || Math.hypot(px - X, py - Y) > R) {
        const mr = (7 + mz * 2) * u,
          mg = c.createRadialGradient(
            px - mr * 0.45,
            py - mr * 0.45,
            mr * 0.1,
            px - mr * 0.2,
            py - mr * 0.2,
            mr * 1.35,
          );
        mg.addColorStop(0, '#FFF0D2');
        mg.addColorStop(0.45, '#CDA87C');
        mg.addColorStop(0.8, '#5A4238');
        mg.addColorStop(1, '#15161C');
        c.fillStyle = mg;
        c.beginPath();
        c.arc(px, py, mr, 0, 7);
        c.fill();
        c.fillStyle = '#7A5A4655';
        for (const [a, b, r] of [
          [-0.3, -0.1, 0.2],
          [0.15, 0.25, 0.26],
          [0.1, -0.45, 0.13],
          [-0.45, 0.35, 0.14],
        ]) {
          c.beginPath();
          c.arc(px + a * mr, py + b * mr, r * mr, 0, 7);
          c.fill();
        }
      }
      if (hero) {
        const rr = R + 13;
        c.lineWidth = 6;
        c.lineCap = 'round';
        c.strokeStyle = '#0B151899';
        c.beginPath();
        c.arc(X, Y, rr, 0, 7);
        c.stroke();
        if (hpA > 0.004) {
          c.strokeStyle = hpA < 0.3 ? `rgba(216,64,74,${0.75 + 0.25 * Math.sin(tm * 6)})` : '#E2525B';
          c.beginPath();
          c.arc(X, Y, rr, -1.571, -1.571 + 6.283 * Math.min(0.9999, hpA));
          c.stroke();
        }
        if (shA > 0.01) {
          c.globalAlpha = shA;
          c.strokeStyle = '#FFD98A';
          c.lineWidth = 2;
          for (let i = 0; i < 3; i++) {
            c.beginPath();
            c.arc(X, Y, rr + 9 + i * 0.1, tm * 0.8 + i * 2.094, tm * 0.8 + i * 2.094 + 1.5);
            c.stroke();
          }
        }
      }
      if (fullS) rocket(c, W, H, X, Y, R, it);
      c.restore();
      if (fullS) {
        if (!stage || stage.W !== W || stage.H !== H) build(W, H);
        const n = ['far', 'mid', 'town', 'ground'][Math.floor(it * 20)];
        if (n) stage[n]();
        film(c, W, H, 0.8);
      }
      if (fullS) veil(c, W, H, 1 - (RK.entry - it) / 0.22, '#FFE2B0');
    };
  }
  GAMES.tow2 = {
    tur: ['rpg', 'nis'],
    introMs: 5900,
    titleMs: 4950,
    nav: ['char', 'prog', 'items', 'craft'],
    color: '#F2A33A',
    scene: planet,
    hk: [
      money,
      () => doStep.skill(),
      () => doStep.perk(),
      () => doStep.xp(),
      () => flip('god'),
      () => flip('ammo'),
      () => flip('enc'),
      heal,
    ],
    render,
    texts,
    enter,
  };
}
