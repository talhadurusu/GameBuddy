// ==== How to Fish paketi (oyunlar/Htf.cs ile ayni komut adlari)
paket({
  id: 'htf',
  pal: [
    '#FF7A55',
    '#2A0E06',
    'linear-gradient(#0A1A2000,#0A1A20EC 60%)',
    '#FFF3DC',
    'Candara,"Segoe UI",sans-serif',
    '100%',
  ],
  cart: ['#0F4650', '#FFE9C9'],
  tur: ['sim'],
  introMs: 6300,
  titleMs: 4500,
  scene: htfScene,
  clip: {
    i: [{ clipPath: 'circle(0% at 50% 58%)' }, { clipPath: 'circle(125% at 50% 58%)' }],
    o: [
      { opacity: 1, filter: 'none' },
      { opacity: 0, filter: 'blur(10px)' },
    ],
  },
  letter: [
    { opacity: 0, transform: 'translateY(34px) scale(.9)', filter: 'blur(8px)' },
    { opacity: 1, transform: 'none', filter: 'blur(0)' },
  ],
  css: '--bg:#0A1A20;--card:#112830;--card2:#17343E;--hover:#1F434F;--line:#244752;--ink:#F4EEDF;--mute:#9DB8B7;--hot:#FF7A55;--hot2:#FF9672;--onhot:#2A0E06;--rust:#E5483B;--field:#071317;--track:#2C505B;--knob:#F4EEDF;--tile:linear-gradient(100deg,#5E3426,#14303A);--tilemute:#F0CDB8;--hero:#0A1A20;--herocap:#B7D0CD;--navbg:#0D2128;--disp:Candara,"Segoe UI",sans-serif;--st:100%;--bar:#E8503A',
  cssc: '--cf:Candara,"Segoe UI",sans-serif;--cs:100%;--ci:#FFF3DC;--cl:.04em;--csh:0 2px 0 #08323C,0 8px 30px #02161CCC',
  texts: {
    n_fsea: ['Balık', 'Fishing', 'Vissen'],
    n_fch: ['Hileler', 'Cheats', 'Cheats'],
    f_cash: ['Para', 'Cash', 'Geld'],
    f_euro: ['Euro', 'Euro', 'Euro'],
    f_food: ['Tokluk', 'Food', 'Eten'],
    fgod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    fgodd: [
      'Hasar almazsın, havada da zıplarsın. Odadaki herkes için çalışır.',
      'No damage, and you can jump in the air. Works for everyone in your room.',
      'Geen schade, en je kunt in de lucht springen. Werkt voor iedereen in je kamer.',
    ],
    ffood: ['Hep tok', 'Never hungry', 'Nooit honger'],
    ffoodd: [
      'Açlık hep dolu kalır. Zehir ve ateş söner.',
      'Hunger stays full. Poison and fire go out.',
      'Je honger blijft vol. Gif en vuur gaan uit.',
    ],
    fbite: ['Hemen yem kapar', 'Instant bite', 'Direct beet'],
    fbited: [
      'Balık hemen yemi kapar. Oltayı sarmana gerek yok.',
      'Fish bite right away. No need to reel.',
      'Vissen bijten meteen. Inhalen hoeft niet.',
    ],
    fkeep: ['Yem bitmez', 'Endless bait', 'Eindeloos aas'],
    fkeepd: ['Yem hiç tükenmez.', 'Bait is never used up.', 'Aas raakt nooit op.'],
    fshiny: ['Hep parlak balık', 'Always shiny', 'Altijd glanzend'],
    fshinyd: [
      'Tuttuğun her balık parlak olur. Normalde onda biri parlar.',
      'Every fish you hook is shiny. Normally it is one in ten.',
      'Elke vis die je vangt is glanzend. Normaal is het er één op tien.',
    ],
    famm: ['Sınırsız mermi', 'Unlimited ammo', 'Onbeperkt munitie'],
    fammd: ['Şarjör hep dolu kalır.', 'The magazine stays full.', 'Het magazijn blijft vol.'],
    fone: ['Tek vuruş', 'One hit kills', 'Eén klap'],
    foned: [
      'Tek vuruş öldürür. Odadaki herkes için çalışır.',
      'One hit is enough to kill. Works for everyone in your room.',
      'Eén klap is genoeg om te doden. Werkt voor iedereen in je kamer.',
    ],
    fcash: ['Para', 'Cash', 'Geld'],
    fcashd: ['Parana eklenir.', 'Added to your cash.', 'Wordt aan je geld toegevoegd.'],
    feuro: ['Euro', 'Euro', 'Euro'],
    feurod: ['İkinci para birimi.', 'The second currency.', 'De tweede valuta.'],
    fbait: ['Yem ekle', 'Add bait', 'Aas erbij'],
    fbaitd: [
      'İğnende duran yeme ekler.',
      'Adds to the bait that is on your hook now.',
      'Komt erbij op het aas dat nu aan je haak zit.',
    ],
    fheal: ['İyileş', 'Heal', 'Genezen'],
    frare: ['Nadir balık', 'Rare fish', 'Zeldzame vis'],
    frared: [
      'Nadir balıkları ne sıklıkla tutacağını seç. "Eşit" seçeneğinde yemindeki her balık diğerleri kadar olasıdır. "En nadir" seçeneğinde iğnendeki yemin yalnızca en nadir balığını tutarsın. Patronlar ve çöpler değişmez.',
      'Pick how often you catch the rarer fish. At "Equal", every fish of your bait is as likely as the others. At "Rarest", you catch only the rarest fish of the bait on your hook. Bosses and junk stay as they are.',
      'Kies hoe vaak je de zeldzamere vissen vangt. Bij "Gelijk" is elke vis van je aas even waarschijnlijk. Bij "Zeldzaamst" vang je alleen de zeldzaamste vis van het aas aan je haak. Bazen en rommel blijven zoals ze zijn.',
    ],
    frn0: ['Normal', 'Normal', 'Normaal'],
    frn1: ['Daha sık', 'More', 'Vaker'],
    frn2: ['Eşit', 'Equal', 'Gelijk'],
    frn3: ['En nadir', 'Rarest', 'Zeldzaamst'],
    fboat: ['Tekne hızı', 'Boat speed', 'Botsnelheid'],
    r_f_nobait: [
      'İğnende özel yem yok. Önce birini seç.',
      'No special bait on your hook. Pick one first.',
      'Geen speciaal aas aan je haak. Kies er eerst een.',
    ],
    r_f_dead: [
      'Öldün. Geri dönene kadar bekle.',
      'You are dead. Wait until you are back.',
      'Je bent dood. Wacht tot je terug bent.',
    ],
    r_f_noboat: ['Henüz bir tekne yok.', 'There is no boat yet.', 'Er is nog geen boot.'],
  },
  icons: {
    fsea: '<path d="M3 12c3-5 8-6 12-3l4-3v12l-4-3c-4 3-9 2-12-3zM8 11.500h.01"/>',
    fch: '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM19 16l.8 2.200L22 19l-2.200.8L19 22l-.8-2.200L16 19l2.200-.8z"/>',
    fgod: I.god,
    ffood: '<path d="M7 3v7a2 2 0 004 0V3M9 3v18M17 3c-2 2-3 5-3 8h3v10"/>',
    fbite: '<path d="M13 3v11a5 5 0 01-10 0M3 14l-1.500-2.500M3 14l2.500-1.500"/>',
    fkeep: '<path d="M7 9a3 3 0 100 6c3 0 7-6 10-6a3 3 0 010 6c-3 0-7-6-10-6z"/>',
    fshiny: '<path d="M12 2l2.500 7.500L22 12l-7.500 2.500L12 22l-2.500-7.500L2 12l7.500-2.500z"/>',
    famm: I.ammo,
    fone: '<circle cx="12" cy="12" r="8"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
    fcash:
      '<circle cx="12" cy="12" r="9"/><path d="M12 6.500v11M9.500 9.500c0-1.200 1-2 2.500-2s2.500.8 2.500 2-1 1.800-2.500 2-2.500.8-2.500 2 1 2 2.500 2 2.500-.8 2.500-2"/>',
    feuro: '<path d="M17 6a7 7 0 100 12M4 10h9M4 14h9"/>',
    fbait: '<path d="M8 3h8v3H8zM6 6h12v15H6zM9 11h6"/>',
  },
  hero: {
    big: ['cash', 'f_cash'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['euro', 'f_euro'],
      ['food', 'f_food'],
    ],
    btn: 'fheal',
  },
  nav: [
    [
      'fsea',
      [
        {
          tiles: [
            ['fbite', 'Num 3'],
            ['fkeep', 'Num 4'],
            ['fshiny', 'Num 5'],
          ],
        },
        {
          speed: 'frare',
          f: 'rare',
          vals: [0, 1, 2, 3],
          names: ['frn0', 'frn1', 'frn2', 'frn3'],
          title: 'frare',
          desc: 'frared',
        },
        { add: 'fbait', def: 5, max: 20, chips: [1, 5, 10, 20] },
      ],
    ],
    [
      'fch',
      [
        {
          tiles: [
            ['fgod', 'Num 1'],
            ['ffood', 'Num 2'],
            ['famm', 'Num 6'],
            ['fone', 'Num 7'],
          ],
        },
        { add: 'fcash', def: 5000, max: 1000000, chips: [1000, 10000, 100000, 1000000], key: 'Num 8' },
        { add: 'feuro', def: 100, max: 10000, chips: [10, 100, 1000, 10000] },
        { speed: 'fspeed', vals: [100, 125, 150, 200, 300] },
        { speed: 'fboat', vals: [100, 150, 200, 300], title: 'fboat', f: 'boat' },
      ],
    ],
  ],
  hk: ['fgod', 'ffood', 'fbite', 'fkeep', 'fshiny', 'famm', 'fone', 'add:fcash', 'fheal'],
  // dalga, martilar, plop, makara tiki; dibe dalis, dev golge, misina gerilir; firlama, sicrama; neseli kisa cozum
  sound({ t0, env, osc, noise }) {
    const T = HTF_T,
      at = x => t0 + x;
    // frekansi kayan tek nota
    const note = (type, f, f2, x, len, vol, attack = 0.005, hold = 0.02) => {
      const a = at(x),
        o = osc(type, f, a, len, env(a, attack, hold, len - attack - hold - 0.02, vol));
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + len * 0.7);
      return o;
    };
    const tick = (x, vol, f = 3400) => {
      const a = at(x);
      noise(a, 0.03, env(a, 0.001, 0.004, 0.02, vol), f, f * 0.7, 5);
    };
    const plop = (x, f, vol) => {
      const a = at(x);
      note('sine', f, f * 2.3, x, 0.16, vol, 0.002, 0.01);
      noise(a, 0.09, env(a, 0.001, 0.01, 0.07, vol * 0.7), 1400, 3200, 1.6);
    };
    const gull = (x, f, vol) => {
      const a = at(x),
        o = osc('triangle', f, a, 0.38, env(a, 0.03, 0.08, 0.24, vol));
      o.frequency.linearRampToValueAtTime(f * 1.5, a + 0.1);
      o.frequency.linearRampToValueAtTime(f * 1.04, a + 0.34);
      osc('sine', f * 2, a, 0.34, env(a, 0.03, 0.06, 0.22, vol * 0.4));
    };
    // yumusak dalgalar
    [
      [0.0, 1.9, 0.17],
      [1.15, 1.8, 0.14],
      [2.0, 1.2, 0.1],
    ].forEach(([x, len, vol]) => {
      const a = at(x);
      noise(a, len, env(a, len * 0.45, 0.05, len * 0.45, vol), 560, 240, 0.5);
    });
    noise(at(0), 2.0, env(at(0), 0.8, 0.8, 0.35, 0.04), 3600, 2600, 0.4);
    gull(0.3, 1500, 0.07);
    gull(0.62, 1680, 0.05);
    gull(1.3, 1420, 0.045);
    // dokunuslar
    plop(T.nibble1, 330, 0.2);
    plop(T.nibble2, 270, 0.3);
    // makara tiki: gerildikce sikilasir
    for (let i = 0; i < 8; i++) tick(T.lift + i * (0.03 + 0.005 * (8 - i)), 0.05 + i * 0.006);
    // can batar: glup ve suya cekilis
    note('sine', 560, 130, T.snap, 0.26, 0.38, 0.002, 0.02);
    noise(at(T.snap), 0.55, env(at(T.snap), 0.02, 0.1, 0.4, 0.3), 2400, 280, 0.8);
    tick(T.snap + 0.02, 0.2, 2600);
    // dalis: sualti boguklugu, kabarciklar
    const d0 = T.snap + 0.1;
    noise(at(d0), 1.5, env(at(d0), 0.35, 0.3, 0.8, 0.24), 800, 150, 0.7);
    note('sine', 56, 40, d0, 3.2, 0.3, 0.9, 0.7);
    [2.12, 2.25, 2.4, 2.58, 2.79, 3.02, 3.31].forEach((x, i) =>
      note('sine', 420 + 520 * hz(i, 3), 1700, x, 0.11, 0.13, 0.003, 0.01),
    );
    // dev golge: derin ses ve uzaktan bir cagri
    const w = T.whale;
    note('sine', 47, 36, w, 2.3, 0.42, 0.8, 0.5);
    note('triangle', 94, 72, w + 0.1, 2.0, 0.08, 0.7, 0.4);
    const wc = osc('sine', 170, at(w + 0.3), 1.5, env(at(w + 0.3), 0.5, 0.2, 0.7, 0.09));
    wc.frequency.linearRampToValueAtTime(112, at(w + 1.7));
    noise(at(w), 1.9, env(at(w), 0.7, 0.3, 0.8, 0.18), 260, 120, 0.6);
    // misina hizlanir ve gerilir
    for (let i = 0; i < 12; i++) tick(T.tight - 0.4 + i * 0.033, 0.05 + i * 0.006, 2400);
    const g = T.tight;
    noise(at(g - 0.08), 0.12, env(at(g - 0.08), 0.06, 0.01, 0.04, 0.16), 2400, 6500, 2);
    note('sine', 920, 760, g, 0.55, 0.22, 0.002, 0.03);
    note('triangle', 1840, 1500, g, 0.3, 0.06, 0.002, 0.02);
    noise(at(g), 0.3, env(at(g), 0.01, 0.05, 0.2, 0.08), 900, 1500, 9);
    // firlama
    const s = T.shoot;
    noise(at(s), T.burst - s + 0.05, env(at(s), 0.5, 0.02, 0.06, 0.34), 320, 4600, 0.8);
    note('sine', 190, 820, s, T.burst - s, 0.16, 0.4, 0.1);
    // sicrama
    const b = T.burst;
    noise(at(b), 1.2, env(at(b), 0.004, 0.08, 1.0, 0.74), 7200, 700, 0.5);
    noise(at(b), 0.8, env(at(b), 0.003, 0.05, 0.7, 0.5), 2600, 380, 0.6);
    note('sine', 118, 40, b, 0.5, 0.62, 0.002, 0.06);
    for (let i = 0; i < 18; i++)
      note(
        'sine',
        1700 + 3200 * hz(i, 5),
        0,
        b + 0.06 + i * 0.043 + 0.03 * hz(i, 6),
        0.12,
        0.045 + 0.06 * hz(i, 7),
        0.002,
        0.01,
      );
    // neseli cozum: kisa motif, sonra inisle birlikte akor
    [
      [0.17, 784],
      [0.29, 1046.5],
      [0.41, 1318.5],
      [0.57, 1568],
    ].forEach(([x, f], i) => {
      note('triangle', f, 0, b + x, i === 3 ? 0.7 : 0.25, 0.16, 0.003, 0.05);
      note('sine', f * 2, 0, b + x, i === 3 ? 0.6 : 0.2, 0.05, 0.003, 0.03);
    });
    const l = T.land;
    note('sine', 170, 70, l, 0.2, 0.34, 0.002, 0.03);
    noise(at(l), 0.2, env(at(l), 0.002, 0.03, 0.15, 0.2), 900, 320, 1.2);
    [261.63, 392, 523.25, 659.25, 783.99].forEach((f, i) =>
      note('triangle', f, 0, l + 0.03 + i * 0.035, 1.5, 0.11, 0.015, 0.25),
    );
    [2093, 2637, 3136].forEach((f, i) => note('sine', f, 0, l + 0.06 + i * 0.07, 0.5, 0.07, 0.002, 0.04));
    [l + 0.17, l + 0.35].forEach(x => noise(at(x), 0.06, env(at(x), 0.001, 0.01, 0.045, 0.1), 700, 380, 1.4));
    noise(at(b + 0.7), 2.4, env(at(b + 0.7), 0.9, 0.2, 1.2, 0.1), 520, 250, 0.5);
  },
});
