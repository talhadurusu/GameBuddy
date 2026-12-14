// ==== Deus Ex: Mankind Divided paketi (oyunlar/Dxmd.cs ile ayni komut adlari)
paket({
  id: 'dxmd',
  pal: [
    '#E9AE45',
    '#1D1404',
    'linear-gradient(#0D0B0900,#0D0B09EC 60%)',
    '#F8ECD2',
    'Bahnschrift,"Segoe UI",sans-serif',
    '86%',
  ],
  cart: ['#2B2620', '#F0D9A8'],
  tur: ['rpg', 'nis'],
  introMs: 5700,
  titleMs: 4100,
  scene: dxmdScene,
  css: '--bg:#0E0D0C;--card:#1A1815;--card2:#272320;--hover:#332D27;--line:#332E28;--ink:#F3ECDF;--mute:#AFA391;--hot:#E9AE45;--hot2:#F5C56C;--onhot:#1D1404;--rust:#B9783A;--field:#0A0908;--track:#3A342C;--knob:#E2D7C4;--tile:linear-gradient(100deg,#4A3611,#2B241A);--tilemute:#DEC898;--hero:#14110E;--herocap:#D5C6AC;--navbg:#14120F;--disp:Bahnschrift,"Segoe UI Variable Display","Segoe UI",system-ui,sans-serif;--st:86%;--bar:#E9AE45',
  cssc: '--cf:Bahnschrift,"Segoe UI",system-ui,sans-serif;--cs:78%;--ci:#FFE9BE;--cl:.08em;--csh:0 0 30px #E9A64077,0 2px 26px #000',
  texts: {
    n_dxrun: ['Hileler', 'Cheats', 'Cheats'],
    n_dxadd: ['Ekle', 'Add', 'Toevoegen'],
    dgod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    dgodd: ['Hasar almazsın', 'You take no damage', 'Je krijgt geen schade'],
    den: ['Sınırsız enerji', 'Unlimited energy', 'Onbeperkte energie'],
    dend: [
      'Güçlendirmeler pilini harcamaz',
      'Augmentations never drain the battery',
      'Augmentaties verbruiken geen energie',
    ],
    dbul: ['Sınırsız mermi', 'Unlimited ammo', 'Onbeperkte munitie'],
    dbuld: ['Ateş edince mermin azalmaz', 'Shooting never uses up ammo', 'Schieten kost geen munitie'],
    dghost: ['Görünmezlik', 'Undetectable', 'Onzichtbaar'],
    dghostd: ['Düşmanlar seni görmez ve duymaz', 'Enemies cannot see or hear you', 'Vijanden zien en horen je niet'],
    dsta: ['Sınırsız dayanıklılık', 'Unlimited stamina', 'Onbeperkte conditie'],
    dstad: ['Koşarken yorulmazsın', 'Sprint without getting tired', 'Ren zonder moe te worden'],
    dgren: ['Sınırsız el bombası', 'Unlimited grenades', 'Onbeperkte granaten'],
    dgrend: ['Bomba ve mayın azalmaz', 'Grenades and mines never run out', 'Granaten en mijnen raken nooit op'],
    dcred: ['Bedava alışveriş', 'Free shopping', 'Gratis winkelen'],
    dcredd: ['Satın alırken kredin azalmaz', 'Buying does not cost credits', 'Kopen kost geen credits'],
    dpart: ['Sınırsız parça', 'Unlimited crafting parts', 'Onbeperkte onderdelen'],
    dpartd: [
      'Üretim ve silah geliştirme parça harcamaz',
      'Crafting and upgrades cost no parts',
      'Maken en upgraden kost geen onderdelen',
    ],
    dx_cr: ['Kredi', 'Credits', 'Credits'],
    dx_en: ['Enerji', 'Energy', 'Energie'],
    dx_px: ['Praxis', 'Praxis', 'Praxis'],
    dx_xp: ['Toplam XP', 'Total XP', 'Totale XP'],
    dheal: ['İyileş', 'Heal', 'Genezen'],
    dmoney: ['Kredi', 'Credits', 'Credits'],
    dmoneyd: [
      'Hemen eklenir. Ekrandaki sayı, envanteri açınca yenilenir.',
      'Added right away. The on-screen number updates when you open the inventory.',
      'Direct toegevoegd. Het getal ververst als je de inventaris opent.',
    ],
    dpraxis: ['Praxis', 'Praxis points', 'Praxispunten'],
    dpraxisd: [
      'Güçlendirme açmak için. Az az ekle, hepsini açmak oyunu kolaylaştırır.',
      'Used to unlock augmentations.',
      'Om augmentaties vrij te spelen.',
    ],
    dxp: ['Deneyim', 'Experience', 'Ervaring'],
    dxpd: [
      'Seviye ve praxis, oyunda bir sonraki XP kazanımında gelir.',
      'Levels and praxis arrive the next time you earn XP in game.',
      'Levels en praxis komen zodra je weer XP verdient.',
    ],
  },
  icons: {
    dxrun: '<path d="M12 3l9 16H3zM12 9l4 7H8z"/>',
    dxadd: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    dgod: I.god,
    den: '<rect x="3" y="8" width="16" height="9" rx="2"/><path d="M21 11v3M11 9l-3 4h4l-3 4"/>',
    dbul: I.ammo,
    dghost: I.inv,
    dsta: I.stam,
    dgren: '<circle cx="12" cy="14" r="7"/><path d="M10 7V4h5M15 4l4 3"/>',
    dcred: '<circle cx="12" cy="12" r="9"/><path d="M15 9a4 4 0 100 6"/>',
    dpart: I.craft,
  },
  hero: {
    big: ['money', 'dx_cr'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['en', 'dx_en'],
      ['px', 'dx_px'],
      ['xp', 'dx_xp'],
    ],
    btn: 'dheal',
  },
  nav: [
    [
      'dxrun',
      [
        {
          tiles: [
            ['dgod', 'Num 1'],
            ['den', 'Num 2'],
            ['dbul', 'Num 3'],
            ['dghost', 'Num 4'],
            ['dsta', 'Num 5'],
            ['dgren', 'Num 6'],
            ['dcred', ''],
            ['dpart', ''],
          ],
        },
      ],
    ],
    [
      'dxadd',
      [
        { add: 'dmoney', def: 5000, max: 1000000, chips: [1000, 5000, 25000, 100000], key: 'Num 7', full: true },
        { add: 'dpraxis', def: 1, max: 100, chips: [1, 3, 5, 10], key: 'Num 9' },
        { add: 'dxp', def: 1000, max: 100000, chips: [500, 1000, 5000, 20000] },
      ],
    ],
  ],
  hk: ['dgod', 'den', 'dbul', 'dghost', 'dsta', 'dgren', 'add:dmoney', 'dheal', 'add:dpraxis'],
  // yagmur, alcak synth nabzi, sistem bipleri; kirilmada cam ve derin vurus
  sound({ t0, env, osc, noise, c }) {
    noise(t0, 4, env(t0, 0.5, 2.8, 0.7, 0.16), 5200, 4200, 0.7);
    noise(t0 + 1.1, 0.9, env(t0 + 1.1, 0.02, 0.2, 0.7, 0.4), 240, 90, 0.7);
    const lp = c.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(220, t0);
    lp.frequency.linearRampToValueAtTime(1500, t0 + 3.6);
    lp.connect(env(t0, 0.5, 3.2, 0.6, 0.16));
    [55, 65.41].forEach((f, j) => {
      for (let i = 0; i < 14; i++) {
        const a = t0 + 0.1 + i * 0.26,
          e = env(a, 0.01, 0.08, 0.14, j ? 0.5 : 0.9);
        e.disconnect();
        e.connect(lp);
        osc('sawtooth', f * (i % 4 === 3 ? 1.335 : 1), a, 0.26, e);
      }
    });
    [2.25, 2.4, 2.55, 2.95, 3.05].forEach((s, i) =>
      osc('sine', [1480, 1976, 1480, 2637, 2960][i], t0 + s, 0.09, env(t0 + s, 0.002, 0.04, 0.04, 0.1)),
    );
    const h = t0 + 3.75;
    noise(h - 0.35, 0.36, env(h - 0.35, 0.3, 0.02, 0.04, 0.4), 500, 6000, 1);
    osc('sine', 84, h, 2.2, env(h, 0.004, 0.15, 1.9, 1)).frequency.exponentialRampToValueAtTime(32, h + 0.8);
    for (let i = 0; i < 26; i++) {
      const a = h + Math.random() * 0.5;
      noise(a, 0.05, env(a, 0.001, 0.01, 0.04, 0.25), 5000 + Math.random() * 5000, 4000, 6);
    }
    const l2 = c.createBiquadFilter();
    l2.type = 'lowpass';
    l2.frequency.setValueAtTime(300, h);
    l2.frequency.exponentialRampToValueAtTime(2200, h + 0.8);
    l2.frequency.exponentialRampToValueAtTime(300, h + 2.4);
    l2.connect(env(h, 0.05, 1, 1.4, 0.24));
    [55, 110, 130.81, 164.81, 196].forEach(f => [-7, 7].forEach(d => osc('sawtooth', f, h, 2.5, l2, d)));
  },
});
