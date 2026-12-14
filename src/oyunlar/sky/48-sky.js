// ==== Skyrim paketi (oyunlar/Sky.cs ile ayni komut adlari)
paket({
  id: 'sky',
  pal: [
    '#C8B27A',
    '#17130A',
    'linear-gradient(#1A1F2600,#11161CEC 60%)',
    '#F1EEE4',
    '"Trajan Pro","Cinzel","Palatino Linotype",Georgia,serif',
    '100%',
  ],
  cart: ['#4B5560', '#E9E6DA'],
  tur: ['rpg'],
  introMs: 7000,
  titleMs: 5000,
  scene: skyScene,
  css: '--bg:#0F1317;--card:#191E24;--card2:#242B33;--hover:#303943;--line:#313A44;--ink:#EEEDE7;--mute:#A5AEB6;--hot:#C8B27A;--hot2:#DDC88F;--onhot:#17130A;--rust:#B5482C;--field:#0A0D10;--track:#343E48;--knob:#E2E1DA;--tile:linear-gradient(100deg,#4A4128,#232A31);--tilemute:#D9CDA8;--hero:#14191F;--herocap:#C6CCD1;--navbg:#14191E;--disp:"Palatino Linotype","Book Antiqua",Georgia,serif;--st:100%;--bar:#B23A2C',
  cssc: '--cf:"Palatino Linotype","Book Antiqua",Georgia,serif;--cs:100%;--ci:#F5F1E4;--cl:.08em;--csh:0 0 30px #000,0 2px 22px #000C',
  texts: {
    n_krun: ['Hileler', 'Cheats', 'Cheats'],
    n_kchar: ['Karakter', 'Character', 'Personage'],
    n_kitm: ['Eşya', 'Items', 'Items'],
    n_kmov: ['Dünya', 'World', 'Wereld'],
    kgod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    kgodd: [
      'Can, büyü, ok ve yük sınırı da kalkar',
      'Also frees magicka, arrows and weight',
      'Ook magicka, pijlen en gewicht vrij',
    ],
    kmag: ['Sınırsız büyü', 'Unlimited magicka', 'Onbeperkte magicka'],
    kmagd: ['Büyü gücü hemen dolar', 'Magicka refills at once', 'Magicka vult direct aan'],
    ksta: ['Sınırsız dayanıklılık', 'Unlimited stamina', 'Onbeperkte uithouding'],
    kstad: ['Koş ve vur, hiç yorulma', 'Sprint and strike without tiring', 'Ren en sla zonder moe te worden'],
    kone: ['Tek vuruş', 'One-hit kills', 'Eén klap'],
    koned: ['Silah hasarı 50 katına çıkar', 'Weapon damage is 50 times higher', 'Wapenschade is 50 keer hoger'],
    kshout: ['Beklemesiz nara', 'No shout cooldown', 'Schreeuw zonder wachttijd'],
    kshoutd: ['Naralar art arda kullanılır', 'Use shouts back to back', 'Gebruik schreeuwen achter elkaar'],
    kghost: ['Görünmez ol', 'Undetected', 'Onopgemerkt'],
    kghostd: ['Kimse seni fark etmez', 'Nobody notices you', 'Niemand merkt je op'],
    kcai: ['Savaş durur', 'Stop combat', 'Gevechten stoppen'],
    kcaid: ['Düşmanlar saldırmaz', 'Enemies do not attack', 'Vijanden vallen niet aan'],
    kclip: ['Duvarlardan geç', 'Walk through walls', 'Door muren lopen'],
    kclipd: ['Havada da yürürsün', 'You can walk on air too', 'Je loopt ook door de lucht'],
    k_gold: ['Altın', 'Gold', 'Goud'],
    k_mag: ['Büyü', 'Magicka', 'Magicka'],
    k_sta: ['Dayanıklılık', 'Stamina', 'Uithouding'],
    k_px: ['Puan', 'Perks', 'Perks'],
    k_soul: ['Ruh', 'Souls', 'Zielen'],
    kheal: ['İyileş', 'Heal', 'Genezen'],
    kgold: ['Altın', 'Gold', 'Goud'],
    kperk: ['Yetenek puanı', 'Perk points', 'Perkpunten'],
    ksoul: ['Ejderha ruhu', 'Dragon souls', 'Drakenzielen'],
    kcarry: ['Taşıma sınırı', 'Carry weight', 'Draagvermogen'],
    kcarryd: ['Kalıcıdır, kayda geçer.', 'Permanent, stored in your save.', 'Blijvend, komt in je save.'],
    k_k1: ['Malzeme', 'Loot', 'Spullen'],
    k_k2: ['Ok', 'Arrows', 'Pijlen'],
    k_k3: ['İksir', 'Potions', 'Dranken'],
    k_k4: ['Silah', 'Arms', 'Wapens'],
    k_k5: ['Zırh', 'Armour', 'Pantser'],
    k_k6: ['Büyü', 'Spells', 'Spreuken'],
    k_k7: ['Yetenek', 'Skills', 'Skills'],
    k_note: [
      'Büyüler kitap olarak gelir, okuyunca öğrenirsin. Yeteneklerde adet, kaç seviye artacağıdır.',
      'Spells arrive as books, read them to learn. For skills the amount is the number of levels.',
      'Spreuken komen als boeken, lees ze om te leren. Bij vaardigheden is het aantal het aantal niveaus.',
    ],
    e_maden: ['Maden ve külçe', 'Ore and ingots', 'Erts en staven'],
    e_deri: ['Deri ve post', 'Leather and pelts', 'Leer en pelzen'],
    e_tas: ['Değerli taş', 'Gems', 'Edelstenen'],
    e_ruh: ['Ruh taşı', 'Soul gem', 'Zielsteen'],
    e_diger: ['Gereç', 'Supplies', 'Benodigdheden'],
    e_ok: ['Ok', 'Arrow', 'Pijl'],
    e_bolt: ['Arbalet oku', 'Bolt', 'Kruisboogpijl'],
    e_iksir: ['İksir', 'Potion', 'Drank'],
    e_zehir: ['Zehir', 'Poison', 'Gif'],
    e_bitki: ['Simya malzemesi', 'Ingredient', 'Ingrediënt'],
    e_yay: ['Yay', 'Bow', 'Boog'],
    e_tek: ['Tek elli', 'One-handed', 'Eénhandig'],
    e_iki: ['İki elli', 'Two-handed', 'Tweehandig'],
    e_agir: ['Ağır zırh', 'Heavy armour', 'Zwaar pantser'],
    e_hafif: ['Hafif zırh', 'Light armour', 'Licht pantser'],
    e_kitap: ['Büyü kitabı', 'Spell tome', 'Spreukenboek'],
    e_dovus: ['Savaş', 'Combat', 'Gevecht'],
    e_gizli: ['Gizlilik', 'Stealth', 'Sluipen'],
    e_sihir: ['Sihir', 'Magic', 'Magie'],
    k_law: ['Suç kaydı', 'Bounty', 'Premie'],
    k_lawd: [
      'Dokuz bölgedeki cezaların hepsini siler.',
      'Clears your bounty in all nine holds.',
      "Wist je premie in alle negen regio's.",
    ],
    kfine: ['Cezaları sil', 'Clear bounties', 'Premies wissen'],
    k_map: ['Harita', 'Map', 'Kaart'],
    k_mapd: [
      'Bütün yerleri gösterir ve hızlı yolculuğa açar. Geri alınamaz, önce kaydet.',
      'Reveals every place and allows fast travel. Cannot be undone, save first.',
      'Toont elke plek en staat snelreizen toe. Niet ongedaan te maken, sla eerst op.',
    ],
    kmap: ['Haritayı aç', 'Reveal map', 'Kaart onthullen'],
    k_time: ['Günün saati', 'Time of day', 'Tijdstip'],
    k_t0: ['Gece', 'Night', 'Nacht'],
    k_t6: ['Sabah', 'Morning', 'Ochtend'],
    k_t12: ['Öğle', 'Noon', 'Middag'],
    k_t18: ['Akşam', 'Evening', 'Avond'],
    k_pos: ['Konum', 'Location', 'Locatie'],
    k_posd: [
      'Bulunduğun yeri kaydet, istediğin an dön. Aynı bölgede çalışır.',
      'Save where you stand and return any time in the same area.',
      'Sla je plek op en keer terug in hetzelfde gebied.',
    ],
    ksave: ['Konumu kaydet', 'Save location', 'Locatie opslaan'],
    kgo: ['Geri dön', 'Go back', 'Terug'],
  },
  icons: {
    krun: '<path d="M14 4l6-1-1 6L9 19l-4-4zM5 15l-2 2 4 4 2-2"/>',
    kchar: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-8 8-8s8 3 8 8"/>',
    kitm: I.items,
    kmov: '<path d="M2 20L9 7l4 7 2-3 7 9z"/>',
    kgod: I.god,
    kmag: '<path d="M12 2l2.500 7.500L22 12l-7.500 2.500L12 22l-2.500-7.500L2 12l7.500-2.500z"/>',
    ksta: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
    kone: '<circle cx="12" cy="12" r="8"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
    kshout: '<path d="M4 10v4h4l6 5V5L8 10zM17 9c1.500 2 1.500 4 0 6M20 6c3 4 3 8 0 12"/>',
    kghost: '<path d="M3 3l18 18M10 6c6-1 10 3 12 6-1 1.500-2 3-4 4M6 8c-2 1-3 2.500-4 4 3 5 8 7 13 5"/>',
    kcai: '<path d="M9 5v14M15 5v14"/>',
    kclip: '<path d="M4 4h7v16H4zM15 12h6M18 9l3 3-3 3"/>',
  },
  hero: {
    big: ['gold', 'k_gold'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['mag', 'k_mag'],
      ['sta', 'k_sta'],
      ['px', 'k_px'],
      ['soul', 'k_soul'],
    ],
    btn: 'kheal',
  },
  nav: [
    [
      'krun',
      [
        {
          tiles: [
            ['kgod', 'Num 1'],
            ['kmag', 'Num 2'],
            ['ksta', 'Num 3'],
            ['kone', 'Num 4'],
            ['kshout', 'Num 5'],
            ['kghost', 'Num 6'],
            ['kcai'],
            ['kclip'],
          ],
        },
        { add: 'kgold', def: 1000, max: 100000, chips: [1000, 10000, 50000, 100000], key: 'Num 7', full: true },
      ],
    ],
    [
      'kchar',
      [
        { add: 'kperk', def: 5, max: 50, chips: [1, 5, 10, 25] },
        { add: 'ksoul', def: 3, max: 50, chips: [1, 3, 10, 25] },
        { add: 'kcarry', def: 500, max: 5000, chips: [100, 500, 1000, 5000] },
        { acts: 'k_law', btns: [['kfine', 0, 'kfine', 1]] },
      ],
    ],
    [
      'kitm',
      [
        {
          items: 'kitem',
          kinds: [
            ['malzeme', 'k_k1', 20],
            ['cephane', 'k_k2', 100],
            ['iksir', 'k_k3', 5],
            ['silah', 'k_k4', 1],
            ['zirh', 'k_k5', 1],
            ['buyu', 'k_k6', 1],
            ['yetenek', 'k_k7', 5],
          ],
          note: 'k_note',
        },
      ],
    ],
    [
      'kmov',
      [
        { speed: 'kspeed', vals: [50, 100, 125, 150, 200, 300] },
        { speed: 'kgame', vals: [50, 75, 100, 150, 200], title: 'p_gspd', f: 'gspeed' },
        {
          acts: 'k_pos',
          btns: [
            ['ksave', 0, 'ksave'],
            ['kgo', 0, 'kgo', 1],
          ],
          key: 'Num 9',
        },
        {
          acts: 'k_time',
          btns: [
            ['ktime', 6, 'k_t6'],
            ['ktime', 12, 'k_t12'],
            ['ktime', 18, 'k_t18'],
            ['ktime', 0, 'k_t0'],
          ],
        },
        { acts: 'k_map', full: true, arm: true, btns: [['kmap', 0, 'kmap']] },
      ],
    ],
  ],
  hk: ['kgod', 'kmag', 'ksta', 'kone', 'kshout', 'kghost', 'add:kgold', 'kheal', 'act:kgo'],
  // kar ruzgari, davul ve erkek koro; kanat cirpisi ve kukreme; ates; sonunda koro akoru ve boru
  sound({ t0, env, osc, noise, c }) {
    noise(t0, 4.6, env(t0, 0.8, 3.4, 0.8, 0.26), 500, 1100, 0.6);
    const V = (a, d, f, g) => {
      const l = c.createBiquadFilter();
      l.type = 'bandpass';
      l.frequency.value = 620;
      l.Q.value = 1.1;
      l.connect(env(a, 0.12, d, 0.3, g));
      [1, 1.006, 0.994, 0.5].forEach(m => osc('sawtooth', f * m, a, d + 0.5, l));
    };
    [0, 0.5, 1, 1.25, 1.5, 2, 2.5].forEach((d, i) => {
      const a = t0 + 0.2 + d;
      osc('sine', i % 2 ? 88 : 72, a, 0.5, env(a, 0.003, 0.05, 0.42, 0.8)).frequency.exponentialRampToValueAtTime(
        38,
        a + 0.35,
      );
      noise(a, 0.14, env(a, 0.002, 0.02, 0.11, 0.25), 300, 90, 0.8);
    });
    [
      [0.2, 110],
      [0.95, 130.8],
      [1.7, 146.8],
      [2.3, 164.8],
    ].forEach(([d, f]) => {
      V(t0 + d, 0.6, f, 0.34);
      V(t0 + d, 0.6, f * 1.5, 0.18);
    });
    for (let i = 0; i < 5; i++) {
      const a = t0 + 1.1 + i * 0.36;
      noise(a, 0.3, env(a, 0.07, 0.05, 0.18, 0.3 + 0.07 * i), 260, 90, 0.9);
    }
    const r = t0 + 2.75,
      g = env(r, 0.08, 0.8, 0.7, 0.5),
      f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1250;
    f.connect(g);
    [96, 101, 143, 61].forEach(q => {
      const o = osc('sawtooth', q, r, 1.6, f);
      o.frequency.linearRampToValueAtTime(q * 1.7, r + 0.35);
      o.frequency.exponentialRampToValueAtTime(q * 0.6, r + 1.5);
    });
    noise(r + 0.1, 1.7, env(r + 0.1, 0.15, 0.9, 0.6, 0.8), 900, 260, 0.6);
    noise(r + 0.2, 1.6, env(r + 0.2, 0.2, 0.8, 0.5, 0.3), 4200, 1500, 0.7);
    const m = t0 + 4.45;
    osc('sine', 55, m, 2.6, env(m, 0.01, 0.9, 1.5, 0.9));
    [110, 164.8, 220, 261.6, 329.6].forEach((q, i) => {
      const a = m + 0.06 + i * 0.05;
      V(a, 1.3, q, 0.2);
      osc('triangle', q, a, 2.4, env(a, 0.2, 0.8, 1.2, 0.12));
    });
    [
      [0.5, 220],
      [0.85, 261.6],
      [1.2, 329.6],
    ].forEach(([d, q]) => {
      const a = m + d,
        l = c.createBiquadFilter();
      l.type = 'lowpass';
      l.frequency.value = q * 4;
      l.connect(env(a, 0.04, 0.22, 0.7, 0.16));
      [1, 1.004].forEach(z => osc('sawtooth', q * z, a, 1, l));
    });
  },
});
