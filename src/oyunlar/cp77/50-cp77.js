// ==== Cyberpunk 2077 paketi (oyunlar/Cp77.cs ile ayni komut adlari)
paket({
  id: 'cp77',
  pal: [
    '#FCEE0A',
    '#14120A',
    'linear-gradient(#1A132600,#0B0A12EC 60%)',
    '#FFF9B8',
    '"Bahnschrift","Segoe UI Semibold",Rajdhani,sans-serif',
    '75%',
  ],
  cart: ['#D8C800', '#14120A'],
  tur: ['rpg', 'nis'],
  introMs: 6100,
  titleMs: 4250,
  scene: cpScene,
  css: '--bg:#0B0A12;--card:#15131F;--card2:#211D30;--hover:#2D2841;--line:#322C47;--ink:#F3F1F8;--mute:#A9A3BC;--hot:#FCEE0A;--hot2:#FFF65A;--onhot:#14120A;--rust:#FF2E5F;--field:#08070E;--track:#352F4A;--knob:#EDE9F7;--tile:linear-gradient(100deg,#4A4510,#1D1A2A);--tilemute:#E6DF9A;--hero:#0B0A12;--herocap:#CFC8E2;--navbg:#100E19;--disp:"Bahnschrift","Segoe UI Semibold",Rajdhani,sans-serif;--st:75%;--bar:#FF2E5F',
  cssc: '--cf:"Bahnschrift","Segoe UI Semibold",Rajdhani,sans-serif;--cs:75%;--ci:#14120A;--cl:.04em;--csh:4px 0 0 #18E0F2,-4px 0 0 #FF2E5F',
  texts: {
    n_vrun: ['Hileler', 'Cheats', 'Cheats'],
    n_vchar: ['Karakter', 'Character', 'Personage'],
    n_vitm: ['Eşya', 'Items', 'Items'],
    n_vmov: ['Dünya', 'World', 'Wereld'],
    vgod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    vgodd: ['Hiçbir şey canını azaltmaz', 'Nothing lowers your health', 'Niets verlaagt je leven'],
    vammo: ['Sınırsız mermi', 'Unlimited ammo', 'Onbeperkte munitie'],
    vammod: ['Şarjör değiştirmeden ateş et', 'Fire without reloading', 'Schiet zonder herladen'],
    vsta: ['Sınırsız enerji', 'Unlimited stamina', 'Onbeperkte uithouding'],
    vstad: ['Koş, vur, hiç yorulma', 'Run and fight without tiring', 'Ren en vecht zonder moe te worden'],
    vram: ['Sınırsız RAM', 'Unlimited RAM', 'Onbeperkt RAM'],
    vramd: ['Hızlı hackler için RAM hep dolu', 'RAM stays full for quickhacks', 'RAM blijft vol voor quickhacks'],
    vinv: ['Görünmezlik', 'Invisible', 'Onzichtbaar'],
    vinvd: ['Düşmanlar seni görmez', 'Enemies cannot see you', 'Vijanden zien je niet'],
    vcop: ['Polis peşine düşmez', 'No police chase', 'Geen politie'],
    vcopd: [
      'Aranma seviyen hemen sıfırlanır',
      'Your wanted level resets at once',
      'Je gezochtheid gaat direct naar nul',
    ],
    vone: ['Tek vuruş', 'One-hit kills', 'Eén klap'],
    voned: ['Verdiğin hasar kat kat artar', 'Your damage goes through the roof', 'Je schade schiet omhoog'],
    vcarry: ['Sınırsız yük', 'No weight limit', 'Geen gewichtslimiet'],
    vcarryd: [
      'Ne kadar toplarsan topla yavaşlamazsın',
      'Carry everything without slowing down',
      'Draag alles zonder te vertragen',
    ],
    v_cash: ['Avrodolar', 'Eddies', 'Eddies'],
    v_lv: ['Seviye', 'Level', 'Level'],
    v_cred: ['Ün', 'Cred', 'Cred'],
    v_px: ['Kazanım', 'Perks', 'Perks'],
    v_attr: ['Nitelik', 'Attr.', 'Attr.'],
    vheal: ['İyileş', 'Heal', 'Genezen'],
    vcash: ['Avrodolar', 'Eurodollars', 'Eurodollars'],
    vperk: ['Kazanım puanı', 'Perk points', 'Perkpunten'],
    vattr: ['Nitelik puanı', 'Attribute points', 'Attribuutpunten'],
    vrel: ['Kalıntı puanı', 'Relic points', 'Relic-punten'],
    vreld: ['Phantom Liberty gerekir.', 'Needs Phantom Liberty.', 'Vereist Phantom Liberty.'],
    vxp: ['Tecrübe', 'XP', 'XP'],
    vcred: ['Sokak ünü', 'Street Cred', 'Street Cred'],
    v_k1: ['Malzeme', 'Parts', 'Onderdelen'],
    v_k2: ['İlaç', 'Meds', 'Medicijn'],
    v_k3: ['Hack', 'Hacks', 'Hacks'],
    v_k4: ['Siber', 'Cyber', 'Cyber'],
    v_k5: ['Silah', 'Guns', 'Wapens'],
    v_k6: ['Eklenti', 'Mods', 'Mods'],
    v_note: [
      'Siber donanımı takmak için bir ripperdoca git. Silahlar ve parçalar en yüksek düzeyde gelir.',
      'Visit a ripperdoc to install cyberware. Weapons and parts come at their highest tier.',
      'Ga naar een ripperdoc om cyberware te plaatsen. Wapens en onderdelen komen op het hoogste niveau.',
    ],
    e_vpar: ['Üretim parçası', 'Crafting part', 'Onderdeel'],
    e_vmer: ['Cephane', 'Ammo', 'Munitie'],
    e_vilac: ['İyileştirici', 'Healing', 'Genezing'],
    e_vguc: ['Güçlendirici', 'Booster', 'Booster'],
    e_vcip: ['Çip', 'Shard', 'Shard'],
    e_vhack: ['Hızlı hack', 'Quickhack', 'Quickhack'],
    e_vkol: ['Kol donanımı', 'Arm cyberware', 'Arm-cyberware'],
    e_vimp: ['Siber donanım', 'Cyberware', 'Cyberware'],
    e_vates: ['Ateşli silah', 'Firearm', 'Vuurwapen'],
    e_vyakin: ['Yakın dövüş', 'Melee', 'Slagwapen'],
    e_vekl: ['Silah eklentisi', 'Weapon mod', 'Wapenmod'],
    v_time: ['Günün saati', 'Time of day', 'Tijdstip'],
    v_t0: ['Gece', 'Night', 'Nacht'],
    v_t6: ['Sabah', 'Morning', 'Ochtend'],
    v_t12: ['Öğle', 'Noon', 'Middag'],
    v_t18: ['Akşam', 'Evening', 'Avond'],
  },
  icons: {
    vrun: '<path d="M3 5h18M3 5l4 6h10l4-6M9 11v8M15 11v5l-6 3"/>',
    vchar: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-8 8-8s8 3 8 8"/>',
    vitm: I.items,
    vmov: '<path d="M3 21V9h6v12M9 21V3h7v18M16 21v-9h5v9M12 7h1M12 11h1M12 15h1"/>',
    vgod: I.god,
    vammo: '<path d="M9 21V9c0-3 1-5 3-7 2 2 3 4 3 7v12zM9 17h6"/>',
    vsta: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
    vram: '<path d="M3 7h18v10H3zM7 17v3M12 17v3M17 17v3M7 11v2M12 11v2M17 11v2"/>',
    vinv: '<path d="M3 3l18 18M10 6c6-1 10 3 12 6-1 1.500-2 3-4 4M6 8c-2 1-3 2.500-4 4 3 5 8 7 13 5"/>',
    vcop: '<path d="M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5zM9 9l6 6M15 9l-6 6"/>',
    vone: '<circle cx="12" cy="12" r="8"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
    vcarry: '<path d="M6 9h12l2 12H4zM9 9V6a3 3 0 016 0v3"/>',
  },
  hero: {
    big: ['cash', 'v_cash'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['lv', 'v_lv'],
      ['cred', 'v_cred'],
      ['px', 'v_px'],
      ['attr', 'v_attr'],
    ],
    btn: 'vheal',
  },
  nav: [
    [
      'vrun',
      [
        {
          tiles: [
            ['vgod', 'Num 1'],
            ['vammo', 'Num 2'],
            ['vsta', 'Num 3'],
            ['vram', 'Num 4'],
            ['vinv', 'Num 5'],
            ['vcop', 'Num 6'],
            ['vone', 'Num 7'],
            ['vcarry'],
          ],
        },
        { add: 'vcash', def: 10000, max: 1000000, chips: [10000, 50000, 250000, 1000000], key: 'Num 8', full: true },
      ],
    ],
    [
      'vchar',
      [
        { add: 'vperk', def: 5, max: 50, chips: [1, 5, 10, 25] },
        { add: 'vattr', def: 3, max: 50, chips: [1, 3, 10, 25] },
        { add: 'vxp', def: 5000, max: 50000, chips: [1000, 5000, 50000] },
        { add: 'vcred', def: 5000, max: 50000, chips: [1000, 5000, 50000] },
        { add: 'vrel', def: 3, max: 20, chips: [1, 3, 10, 20], full: true },
      ],
    ],
    [
      'vitm',
      [
        {
          items: 'vitem',
          kinds: [
            ['malzeme', 'v_k1', 50],
            ['ilac', 'v_k2', 5],
            ['hack', 'v_k3', 1],
            ['siber', 'v_k4', 1],
            ['silah', 'v_k5', 1],
            ['eklenti', 'v_k6', 1],
          ],
          note: 'v_note',
        },
      ],
    ],
    [
      'vmov',
      [
        { speed: 'vspeed', vals: [100, 125, 150, 200, 300] },
        { speed: 'vgame', vals: [25, 50, 100, 150, 200], title: 'p_gspd', f: 'gspeed' },
        {
          acts: 'v_time',
          full: true,
          btns: [
            ['vtime', 6, 'v_t6'],
            ['vtime', 12, 'v_t12'],
            ['vtime', 18, 'v_t18'],
            ['vtime', 0, 'v_t0'],
          ],
        },
      ],
    ],
  ],
  hk: ['vgod', 'vammo', 'vsta', 'vram', 'vinv', 'vcop', 'vone', 'add:vcash', 'vheal'],
  // yagmur ve sehir ugultusu, hava araci gecer; goruntu bozulur; sari ekranda agir elektronik vurus
  sound({ t0, env, osc, noise, c }) {
    noise(t0, 4.1, env(t0, 0.5, 3, 0.6, 0.2), 4200, 5200, 0.6);
    const l = c.createBiquadFilter();
    l.type = 'lowpass';
    l.frequency.setValueAtTime(240, t0);
    l.frequency.linearRampToValueAtTime(1500, t0 + 3.3);
    l.Q.value = 5;
    l.connect(env(t0 + 0.2, 0.8, 2.3, 0.7, 0.34));
    [55, 55.5, 110.4].forEach(f => osc('sawtooth', f, t0 + 0.2, 3.8, l));
    for (let i = 0; i < 14; i++) {
      const a = t0 + 0.5 + i * 0.2;
      osc('square', [220, 261.6, 329.6, 392][i % 4] * (i % 3 ? 1 : 2), a, 0.1, env(a, 0.004, 0.03, 0.07, 0.045));
    }
    noise(t0 + 0.5, 2.4, env(t0 + 0.5, 1, 0.5, 0.9, 0.4), 240, 900, 1.2);
    const g = t0 + 3.35;
    for (let i = 0; i < 14; i++) {
      const a = g + i * 0.045;
      osc('square', 120 + 2400 * hz(i, 4), a, 0.035, env(a, 0.001, 0.02, 0.012, 0.11));
      noise(a, 0.03, env(a, 0.001, 0.015, 0.012, 0.2), 800 + 5000 * hz(i, 5), 800, 2);
    }
    const b = t0 + 3.95,
      d = c.createWaveShaper(),
      q = new Float32Array(257);
    for (let i = 0; i < 257; i++) q[i] = Math.tanh((i / 128 - 1) * 4);
    d.curve = q;
    const o = env(b, 0.004, 1.5, 0.5, 0.34);
    d.connect(o);
    [
      [0, 55],
      [0.3, 55],
      [0.45, 65.4],
      [0.75, 49],
      [1.05, 55],
      [1.35, 82.4],
    ].forEach(([x, f]) => {
      const a = b + x,
        e = c.createGain();
      e.gain.setValueAtTime(0.0001, a);
      e.gain.linearRampToValueAtTime(0.8, a + 0.01);
      e.gain.exponentialRampToValueAtTime(0.01, a + 0.28);
      e.connect(d);
      osc('sawtooth', f, a, 0.3, e);
      osc('square', f * 2.01, a, 0.3, e);
    });
    [0, 0.6, 1.2].forEach(x => {
      const a = b + x;
      osc('sine', 160, a, 0.3, env(a, 0.002, 0.05, 0.24, 0.8)).frequency.exponentialRampToValueAtTime(42, a + 0.16);
    });
    [0.3, 0.9, 1.5].forEach(x => noise(b + x, 0.16, env(b + x, 0.001, 0.03, 0.12, 0.34), 2400, 1500, 0.8));
    osc('sine', 34, b, 2, env(b, 0.02, 0.7, 1.2, 0.7));
  },
});
