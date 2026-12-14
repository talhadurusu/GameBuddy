// ==== Shadow of the Tomb Raider paketi (oyunlar/Sotr.cs ile ayni komut adlari)
paket({
  id: 'sotr',
  pal: [
    '#D9A047',
    '#1D1204',
    'linear-gradient(#1C241A00,#121811EC 60%)',
    '#F6EBD2',
    '"Gill Sans MT","Gill Sans","Trebuchet MS",sans-serif',
    '100%',
  ],
  cart: ['#5A5B3A', '#F0E4C6'],
  tur: ['aks'],
  introMs: 6300,
  titleMs: 4600,
  scene: sotrScene,
  css: '--bg:#0E130E;--card:#1A211A;--card2:#262F25;--hover:#333E31;--line:#334031;--ink:#F3EEDF;--mute:#AEB5A0;--hot:#D9A047;--hot2:#ECB962;--onhot:#1D1204;--rust:#A5482C;--field:#090D09;--track:#36422F;--knob:#EADFC6;--tile:linear-gradient(100deg,#55401A,#242D22);--tilemute:#E3CB9B;--hero:#10160F;--herocap:#CFD1B8;--navbg:#131913;--disp:"Gill Sans MT","Gill Sans","Trebuchet MS",sans-serif;--st:100%;--bar:#C2502F',
  cssc: '--cf:"Gill Sans MT","Gill Sans","Trebuchet MS",sans-serif;--cs:100%;--ci:#FFF3D6;--cl:.1em;--csh:0 0 34px #D9A04788,0 2px 22px #000C',
  texts: {
    n_lrun: ['Hileler', 'Cheats', 'Cheats'],
    n_litems: ['Malzeme', 'Materials', 'Materialen'],
    lgod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    lgodd: [
      'Can hep dolu, darbeler işlemez',
      'Health stays full, hits do nothing',
      'Leven blijft vol, klappen doen niets',
    ],
    lammo: ['Cephane bitmez', 'Ammo never runs out', 'Munitie raakt niet op'],
    lammod: [
      'Çantandaki ok ve mermi azalmaz',
      'Arrows and ammo in your pack stay put',
      'Pijlen en munitie in je tas blijven',
    ],
    lmat: ['Malzeme bitmez', 'Materials never run out', 'Materialen raken niet op'],
    lmatd: ['Üretince ve geliştirince azalmaz', 'Crafting and upgrades cost nothing', 'Maken en verbeteren kost niets'],
    lone: ['Tek vuruş', 'One-hit kills', 'Eén klap'],
    loned: ['Boss savaşlarında kapat', 'Turn it off for boss fights', 'Zet uit bij eindbazen'],
    l_sp: ['Yetenek puanı', 'Skill points', 'Vaardigheidspunten'],
    l_xp: ['Tecrübe', 'XP', 'XP'],
    l_ok: ['Ok', 'Arrows', 'Pijlen'],
    lheal: ['İyileş', 'Heal', 'Genezen'],
    lskill: ['Yetenek puanı', 'Skill points', 'Vaardigheidspunten'],
    lxp: ['Tecrübe', 'XP', 'XP'],
    lxpd: [
      'Bir sonraki tecrübe kazanışında seviyene işlenir.',
      'Counts toward your level the next time you earn XP.',
      'Telt mee zodra je weer XP verdient.',
    ],
    lres: ['Bütün temel malzemeler', 'All basic materials', 'Alle basismaterialen'],
    lresd: [
      'Çantanda en az bir kez bulunan her malzemeye eklenir.',
      'Added to every material you have had at least once.',
      'Wordt toegevoegd aan elk materiaal dat je ooit had.',
    ],
    l_k1: ['Temel', 'Basic', 'Basis'],
    l_k2: ['Nadir', 'Rare', 'Zeldzaam'],
    l_k3: ['Cephane', 'Ammo', 'Munitie'],
    l_note: [
      'Bir malzemenin eklenmesi için oyunda ondan en az bir tane bulmuş olman gerekir.',
      'You need to have found a material at least once before you can add more.',
      'Je moet een materiaal minstens één keer gevonden hebben voordat je meer kunt toevoegen.',
    ],
    e_lbitki: ['Bitki', 'Plant', 'Plant'],
    e_lmal: ['Üretim malzemesi', 'Crafting material', 'Materiaal'],
    e_nadir: ['Nadir malzeme', 'Rare material', 'Zeldzaam materiaal'],
    e_okm: ['Ok', 'Arrow', 'Pijl'],
    e_kur: ['Mermi', 'Ammo', 'Munitie'],
    r_l_first: [
      'Önce oyunda bundan bir tane bul, sonra ekleyebilirsin.',
      'Find one of these in the game first, then you can add more.',
      'Vind er eerst een in het spel, daarna kun je meer toevoegen.',
    ],
  },
  icons: {
    lrun: '<path d="M5 3c9 3 13 9 14 18M5 3l14 18M3 12h9M9 9l3 3-3 3"/>',
    litems: I.items,
    lgod: I.god,
    lammo: '<path d="M4 20L19 5M14 4h6v6M4 20l1-5M4 20l5-1"/>',
    lmat: '<path d="M12 21V10M12 14c-5 0-7-3-7-8 5 0 7 3 7 8zM12 11c0-4 2-7 7-7 0 5-3 7-7 7z"/>',
    lone: '<circle cx="12" cy="12" r="8"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
  },
  hero: {
    big: ['sp', 'l_sp'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['xp', 'l_xp'],
      ['ok', 'l_ok'],
    ],
    btn: 'lheal',
  },
  nav: [
    [
      'lrun',
      [
        {
          tiles: [
            ['lgod', 'Num 1'],
            ['lammo', 'Num 2'],
            ['lmat', 'Num 3'],
            ['lone', 'Num 4'],
          ],
        },
        { add: 'lskill', def: 5, max: 50, chips: [1, 5, 10, 25], key: 'Num 7' },
        { add: 'lxp', def: 1000, max: 20000, chips: [1000, 5000, 20000], key: 'Num 5' },
        { add: 'lres', def: 50, max: 500, chips: [10, 50, 100, 500], key: 'Num 6', full: true },
      ],
    ],
    [
      'litems',
      [
        {
          items: 'litem',
          kinds: [
            ['temel', 'l_k1', 50],
            ['nadir', 'l_k2', 10],
            ['mermi', 'l_k3', 30],
          ],
          note: 'l_note',
        },
      ],
    ],
  ],
  hk: ['lgod', 'lammo', 'lmat', 'lone', 'add:lxp', 'add:lres', 'add:lskill', 'lheal'],
  // orman sesi ve tahta davul; yay gerilir, ok cikar; tutulma ugultusu; flut motifi
  sound({ t0, env, osc, noise, c }) {
    noise(t0, 4.4, env(t0, 0.6, 3.4, 0.5, 0.14), 2600, 3200, 0.7);
    for (let i = 0; i < 16; i++) {
      const a = t0 + 0.2 + hz(i, 3) * 2.4,
        f = 1900 + 1500 * hz(i, 4);
      osc('sine', f, a, 0.16, env(a, 0.01, 0.03, 0.1, 0.04)).frequency.linearRampToValueAtTime(f * 1.25, a + 0.12);
    }
    [0, 0.3, 0.45, 0.9, 1.2, 1.35, 1.8, 1.95, 2.1, 2.25].forEach((d, i) => {
      const a = t0 + 0.1 + d;
      osc('sine', i % 3 ? 190 : 120, a, 0.3, env(a, 0.002, 0.02, 0.24, 0.5)).frequency.exponentialRampToValueAtTime(
        60,
        a + 0.2,
      );
      noise(a, 0.05, env(a, 0.001, 0.01, 0.035, 0.16), 1400, 500, 2);
    });
    noise(t0 + 1.5, 0.95, env(t0 + 1.5, 0.7, 0.15, 0.08, 0.22), 300, 900, 9);
    const h = t0 + 2.5;
    noise(h, 0.3, env(h, 0.002, 0.03, 0.25, 0.6), 5200, 700, 1.2);
    osc('triangle', 240, h, 0.4, env(h, 0.002, 0.03, 0.33, 0.4)).frequency.exponentialRampToValueAtTime(90, h + 0.25);
    const l = c.createBiquadFilter();
    l.type = 'lowpass';
    l.frequency.value = 700;
    l.connect(env(h + 0.1, 0.5, 0.7, 0.6, 0.5));
    [55, 55.4, 82.4, 110].forEach(f => osc('sawtooth', f, h + 0.1, 2, l));
    osc('sine', 41, h + 0.4, 1.6, env(h + 0.4, 0.2, 0.6, 0.7, 0.9));
    const m = t0 + 4.1;
    [
      [0, 440],
      [0.32, 523.3],
      [0.52, 587.3],
      [0.86, 523.3],
      [1.06, 440],
      [1.36, 392],
      [1.66, 440],
    ].forEach(([d, f]) => {
      const a = m + d,
        e = env(a, 0.05, 0.2, 0.5, 0.26);
      osc('sine', f, a, 0.9, e);
      osc('triangle', f * 1.003, a, 0.9, env(a, 0.06, 0.16, 0.45, 0.08));
      noise(a, 0.2, env(a, 0.03, 0.05, 0.1, 0.05), f * 2, f * 2, 5);
    });
    const q = env(m, 0.5, 1, 0.9, 0.2);
    [110, 164.8, 220, 329.6].forEach(f => osc('triangle', f, m, 2.5, q));
  },
});
