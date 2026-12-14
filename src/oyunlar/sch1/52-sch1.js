// ==== Schedule I paketi (oyunlar/Sch1.cs ile ayni komut adlari)
paket({
  id: 'sch1',
  pal: [
    '#5BC8F5',
    '#08202F',
    'linear-gradient(#1A203A00,#10142AEC 60%)',
    '#E4F6FF',
    '"Segoe UI Variable Display","Segoe UI Black","Segoe UI",Arial,sans-serif',
    '100%',
  ],
  cart: ['#2C86BE', '#FFFFFF'],
  tur: ['sim'],
  introMs: 6000,
  titleMs: 4250,
  scene: sch1Scene,
  css: '--bg:#10142A;--card:#1A1F3A;--card2:#252B4C;--hover:#313960;--line:#353D64;--ink:#F2F5FD;--mute:#A8B1D0;--hot:#5BC8F5;--hot2:#86D8FA;--onhot:#08202F;--rust:#E25C6E;--field:#0B0E20;--track:#39416A;--knob:#EAF1FC;--tile:linear-gradient(100deg,#1D5373,#232A4A);--tilemute:#B5DCF0;--hero:#10142A;--herocap:#C5CEEA;--navbg:#141931;--disp:"Segoe UI Variable Display","Segoe UI Semibold","Segoe UI",Arial,sans-serif;--st:100%;--bar:#E25C6E',
  cssc: '--cf:"Segoe UI Black","Segoe UI Variable Display","Segoe UI",Arial,sans-serif;--cs:100%;--ci:#FFFFFF;--cl:.02em;--csh:0 4px 0 #0E2033,0 10px 30px #0E203388',
  texts: {
    n_urun: ['Hileler', 'Cheats', 'Cheats'],
    n_uitm: ['Eşya', 'Items', 'Items'],
    n_uwld: ['Dünya', 'World', 'Wereld'],
    ugod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    ugodd: ['Canın sürekli dolu tutulur', 'Your health is kept full', 'Je leven blijft vol'],
    usta: ['Sınırsız enerji', 'Unlimited stamina', 'Onbeperkte uithouding'],
    ustad: ['Koş, hiç yorulma', 'Sprint without tiring', 'Ren zonder moe te worden'],
    upol: ['Polis seni görmez', 'Police ignore you', 'Politie negeert je'],
    upold: ['Sokağa çıkma yasağında bile karışmazlar', 'Even after curfew', 'Ook na de avondklok'],
    ugrow: ['Bitkiler hemen büyür', 'Plants grow instantly', 'Planten groeien meteen'],
    ugrowd: [
      'Ekilen her şey birkaç saniyede hazır',
      'Everything you plant is ready in seconds',
      'Alles wat je plant is zo klaar',
    ],
    u_cash: ['Nakit', 'Cash', 'Contant'],
    u_bank: ['Banka', 'Bank', 'Bank'],
    u_rank: ['Rütbe', 'Rank', 'Rang'],
    u_tier: ['Kademe', 'Tier', 'Trap'],
    uheal: ['İyileş', 'Heal', 'Genezen'],
    ucash: ['Nakit para', 'Cash', 'Contant geld'],
    ubank: ['Banka hesabı', 'Bank balance', 'Banksaldo'],
    uxp: ['Tecrübe', 'XP', 'XP'],
    uxpd: ['Rütbeni yükseltir.', 'Raises your rank.', 'Verhoogt je rang.'],
    u_now: ['Anında', 'Right now', 'Direct'],
    uwant: ['Aranmayı sil', 'Clear wanted', 'Wis politie'],
    uplant: ['Bitkileri büyüt', 'Grow plants', 'Kweek planten'],
    utrash: ['Çöpleri temizle', 'Clear trash', 'Ruim afval op'],
    u_hand: ['Elindeki eşya', 'Item in your hand', 'Item in je hand'],
    u_handd: [
      'Önce oyunda eşyayı eline al.',
      'Hold the item in the game first.',
      'Houd het item eerst vast in het spel.',
    ],
    uqual: ['Kalite', 'Quality', 'Kwaliteit'],
    u_q3: ['Premium', 'Premium', 'Premium'],
    u_q4: ['Cennetlik', 'Heavenly', 'Hemels'],
    uqty: ['Adet', 'Amount', 'Aantal'],
    u_n20: ['20 adet yap', 'Make it 20', 'Maak er 20'],
    u_n100: ['100 adet yap', 'Make it 100', 'Maak er 100'],
    u_time: ['Günün saati', 'Time of day', 'Tijdstip'],
    utime: ['Saat', 'Time', 'Tijd'],
    u_t7: ['Sabah', 'Morning', 'Ochtend'],
    u_t12: ['Öğle', 'Noon', 'Middag'],
    u_t18: ['Akşam', 'Evening', 'Avond'],
    u_t22: ['Gece', 'Night', 'Nacht'],
    uregion: ['Bölge', 'Region', 'Regio'],
    u_reg: ['Bölge aç', 'Unlock a region', 'Ontgrendel een regio'],
    u_regd: [
      'Açılan bölge oyun kaydında açık kalır.',
      'An unlocked region stays unlocked in your save.',
      'Een ontgrendelde regio blijft open in je save.',
    ],
    u_r1: ['Westville', 'Westville', 'Westville'],
    u_r2: ['Downtown', 'Downtown', 'Downtown'],
    u_r3: ['Docks', 'Docks', 'Docks'],
    u_r4: ['Suburbia', 'Suburbia', 'Suburbia'],
    u_r5: ['Uptown', 'Uptown', 'Uptown'],
    u_jump: ['Zıplama', 'Jump height', 'Spronghoogte'],
    u_k1: ['Ürün', 'Product', 'Product'],
    u_k2: ['Malzeme', 'Supplies', 'Spullen'],
    u_k3: ['Tarım', 'Growing', 'Kweken'],
    u_k4: ['Alet', 'Tools', 'Tools'],
    u_k5: ['Silah', 'Weapons', 'Wapens'],
    u_k6: ['Eşya', 'Furniture', 'Meubels'],
    u_k7: ['Giyim', 'Clothes', 'Kleding'],
    u_note: [
      'Eşya üstüne gelir. Üstünde boş yer olmalı.',
      'Items go to your inventory. You need a free slot.',
      'Items gaan naar je inventaris. Je hebt een vrij vak nodig.',
    ],
    e_uurun: ['Ürün', 'Product', 'Product'],
    e_upak: ['Paket', 'Packaging', 'Verpakking'],
    e_uham: ['Karışım malzemesi', 'Ingredient', 'Ingrediënt'],
    e_utar: ['Tarım', 'Growing', 'Kweken'],
    e_ualet: ['Alet', 'Tool', 'Gereedschap'],
    e_umak: ['İstasyon', 'Station', 'Station'],
    e_usil: ['Silah', 'Weapon', 'Wapen'],
    e_umob: ['Mobilya', 'Furniture', 'Meubel'],
    e_uisik: ['Işık', 'Lighting', 'Verlichting'],
    e_udek: ['Süs', 'Decoration', 'Decoratie'],
    e_udep: ['Depo', 'Storage', 'Opslag'],
    e_ugiy: ['Giyim', 'Clothing', 'Kleding'],
  },
  icons: {
    urun: '<path d="M3 17c2 2 4 2 6 2h6c2 0 4 0 6-2M7 22h.01M17 22h.01M9 19l2-7 5-1M13 6a2 2 0 100-4 2 2 0 000 4zM11 12l1-4 5 2"/>',
    uitm: I.items,
    uwld: '<path d="M3 21h18M5 21V10l7-6 7 6v11M10 21v-6h4v6"/>',
    ugod: I.god,
    usta: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
    upol: '<path d="M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5zM9 9l6 6M15 9l-6 6"/>',
    ugrow: '<path d="M12 22V11M12 14c-5 0-8-3-8-8 5 0 8 3 8 8zM12 11c0-5 3-8 8-8 0 5-3 8-8 8z"/>',
  },
  hero: {
    big: ['cash', 'u_cash'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['bank', 'u_bank'],
      ['rank', 'u_rank'],
      ['tier', 'u_tier'],
    ],
    btn: 'uheal',
  },
  nav: [
    [
      'urun',
      [
        {
          tiles: [
            ['ugod', 'Num 1'],
            ['usta', 'Num 2'],
            ['upol', 'Num 3'],
            ['ugrow', 'Num 4'],
          ],
        },
        { add: 'ucash', def: 1000, max: 1000000, chips: [1000, 10000, 100000, 1000000], key: 'Num 5' },
        { add: 'ubank', def: 10000, max: 1000000, chips: [1000, 10000, 100000, 1000000] },
        { add: 'uxp', def: 500, max: 50000, chips: [100, 500, 5000, 50000] },
        {
          acts: 'u_now',
          btns: [
            ['uwant', 0, 'uwant'],
            ['uplant', 0, 'uplant'],
            ['utrash', 0, 'utrash'],
          ],
        },
      ],
    ],
    [
      'uitm',
      [
        {
          items: 'uitem',
          kinds: [
            ['urun', 'u_k1', 20],
            ['malzeme', 'u_k2', 10],
            ['tarim', 'u_k3', 10],
            ['alet', 'u_k4', 1],
            ['silah', 'u_k5', 1],
            ['esya', 'u_k6', 1],
            ['giyim', 'u_k7', 1],
          ],
          note: 'u_note',
        },
        {
          acts: 'u_hand',
          full: true,
          btns: [
            ['uqual', 3, 'u_q3'],
            ['uqual', 4, 'u_q4'],
            ['uqty', 20, 'u_n20'],
            ['uqty', 100, 'u_n100'],
          ],
        },
      ],
    ],
    [
      'uwld',
      [
        { speed: 'uspeed', vals: [100, 125, 150, 200, 300] },
        { speed: 'ujump', vals: [100, 125, 150, 200, 300], title: 'u_jump', f: 'jump' },
        {
          acts: 'u_time',
          full: true,
          btns: [
            ['utime', 700, 'u_t7'],
            ['utime', 1200, 'u_t12'],
            ['utime', 1800, 'u_t18'],
            ['utime', 2200, 'u_t22'],
          ],
        },
        {
          acts: 'u_reg',
          full: true,
          btns: [
            ['uregion', 1, 'u_r1'],
            ['uregion', 2, 'u_r2'],
            ['uregion', 3, 'u_r3'],
            ['uregion', 4, 'u_r4'],
            ['uregion', 5, 'u_r5'],
          ],
        },
      ],
    ],
  ],
  hk: ['ugod', 'usta', 'upol', 'ugrow', 'add:ucash', 'act:uplant', 'act:uwant', 'uheal'],
  // tembel bas ve davul, kaykay tekeri; siren yaklasir, ziplama; yazarkasa ve parlak akorlar
  sound({ t0, env, osc, noise, c }) {
    const bt = 0.47;
    for (let i = 0; i < 7; i++) {
      const a = t0 + 0.1 + i * bt;
      osc(
        'sine',
        i % 2 ? 0.1 : 120,
        a,
        0.2,
        env(a, 0.002, 0.05, 0.15, i % 2 ? 0.001 : 0.55),
      ).frequency.exponentialRampToValueAtTime(i % 2 ? 0.1 : 45, a + 0.12);
      if (i % 2) noise(a, 0.16, env(a, 0.001, 0.04, 0.12, 0.26), 2400, 1500, 0.8);
      noise(a + bt / 2, 0.04, env(a + bt / 2, 0.001, 0.01, 0.03, 0.12), 8000, 7000, 1);
    }
    [
      [0, 82.4],
      [0.7, 98],
      [0.94, 110],
      [1.64, 82.4],
      [1.88, 73.4],
      [2.58, 98],
      [2.82, 123.5],
    ].forEach(([x, f]) => {
      const a = t0 + 0.1 + x;
      osc('triangle', f, a, 0.4, env(a, 0.01, 0.12, 0.26, 0.42));
      osc('sine', f / 2, a, 0.4, env(a, 0.01, 0.14, 0.24, 0.3));
    });
    [
      [0, [329.6, 415.3, 493.9]],
      [1.88, [293.7, 370, 440]],
    ].forEach(([x, l]) =>
      l.forEach(f => osc('triangle', f, t0 + 0.1 + x, 1.5, env(t0 + 0.1 + x, 0.03, 0.5, 0.9, 0.06))),
    );
    noise(t0 + 0.2, 2.15, env(t0 + 0.2, 0.5, 1.3, 0.3, 0.3), 420, 640, 1.6);
    const j = t0 + 2.35;
    noise(j, 0.07, env(j, 0.001, 0.02, 0.05, 0.6), 1500, 700, 1.2);
    noise(j + 0.62, 0.12, env(j + 0.62, 0.001, 0.03, 0.09, 0.6), 900, 400, 1);
    const s = osc('square', 620, t0 + 1.5, 1.9, env(t0 + 1.5, 1.1, 0.5, 0.3, 0.055));
    for (let i = 0; i < 10; i++) s.frequency.linearRampToValueAtTime(i % 2 ? 620 : 930, t0 + 1.6 + i * 0.19);
    const g = t0 + 3.35;
    noise(g, 0.6, env(g, 0.45, 0.05, 0.1, 0.4), 500, 6500, 0.9);
    const b = t0 + 3.95;
    [
      [0, 1318.5],
      [0.07, 1975.5],
    ].forEach(([x, f]) => {
      osc('sine', f, b + x, 1, env(b + x, 0.002, 0.15, 0.8, 0.26));
      osc('triangle', f * 2.01, b + x, 0.5, env(b + x, 0.002, 0.06, 0.4, 0.08));
    });
    noise(b, 0.09, env(b, 0.001, 0.03, 0.06, 0.5), 3400, 2200, 1);
    [
      [0, [261.6, 329.6, 392, 523.3]],
      [0.47, [349.2, 440, 523.3, 698.5]],
      [0.94, [392, 493.9, 587.3, 784]],
    ].forEach(([x, l]) =>
      l.forEach(f => {
        osc('sawtooth', f, b + x, 0.42, env(b + x, 0.008, 0.2, 0.2, 0.045));
        osc('triangle', f, b + x, 0.42, env(b + x, 0.008, 0.2, 0.2, 0.07));
      }),
    );
    [
      [0, 130.8],
      [0.47, 87.3],
      [0.94, 98],
    ].forEach(([x, f]) => {
      osc('triangle', f, b + x, 0.45, env(b + x, 0.008, 0.2, 0.22, 0.4));
      osc('sine', 140, b + x, 0.2, env(b + x, 0.002, 0.05, 0.14, 0.6)).frequency.exponentialRampToValueAtTime(
        45,
        b + x + 0.12,
      );
    });
    for (let i = 0; i < 20; i++) {
      const a = b + 0.1 + hz(i, 3) * 1.5;
      noise(a, 0.05, env(a, 0.004, 0.015, 0.03, 0.1), 5200, 3000, 1.5);
    }
  },
});
