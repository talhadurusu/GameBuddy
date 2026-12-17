// ==== The Boss Gangster paketi (oyunlar/Tbg.cs ile ayni komut adlari)
paket({
  id: 'tbg',
  pal: [
    '#C79A4B',
    '#1A1208',
    'linear-gradient(#12100E00,#0C0A09EC 60%)',
    '#F3EBDD',
    '"Bodoni MT","Didot",Georgia,serif',
    '100%',
  ],
  cart: ['#6E1A1F', '#F3E3C2'],
  tur: ['aks', 'sim'],
  introMs: 6600,
  titleMs: 4900,
  scene: tbgScene,
  css: '--bg:#12100E;--card:#1C1816;--card2:#262019;--hover:#322A21;--line:#3A3028;--ink:#F3EBDD;--mute:#B3A48F;--hot:#C79A4B;--hot2:#DDB466;--onhot:#1A1208;--rust:#B8353B;--field:#0C0A09;--track:#43372B;--knob:#F3EBDD;--tile:linear-gradient(100deg,#4B3A1E,#2A2018);--tilemute:#E0CDA6;--hero:#12100E;--herocap:#CBBDA6;--navbg:#171311;--disp:"Bodoni MT","Didot",Georgia,serif;--st:100%;--bar:#A52A30',
  cssc: '--cf:"Bodoni MT","Didot",Georgia,serif;--cs:100%;--ci:#F3E3C2;--cl:.05em;--csh:0 2px 0 #3A0E11,0 8px 28px #000A',
  texts: {
    n_bhil: ['Hileler', 'Cheats', 'Cheats'],
    n_bekp: ['Ekip', 'Crew', 'Crew'],
    n_besy: ['Eşyalar', 'Items', 'Items'],
    n_bzam: ['Zaman', 'Time', 'Tijd'],
    bgod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    bgodd: ['Canın hiç bitmez', 'Your health never runs out', 'Je leven raakt nooit op'],
    bteam: ['Ekibin ölümsüz', 'Crew cannot die', 'Crew onsterfelijk'],
    bteamd: ['Adamlarının canı da bitmez', 'Your men never go down', 'Je mannen gaan nooit neer'],
    bsta: ['Sınırsız dayanıklılık', 'Unlimited stamina', 'Onbeperkte uithouding'],
    bstad: ['Koş, hiç yorulma', 'Sprint without tiring', 'Ren zonder moe te worden'],
    bamm: ['Sınırsız mermi', 'Unlimited ammo', 'Onbeperkt munitie'],
    bammd: ['Şarjör hep dolu', 'The magazine stays full', 'Het magazijn blijft vol'],
    bdur: ['Eşyalar aşınmaz', 'Gear never wears out', 'Spullen slijten niet'],
    bdurd: ['Silah ve zırh hep yeni gibi', 'Weapons and armour stay new', 'Wapens en pantser blijven als nieuw'],
    bpol: ['Polis seni aramaz', 'Police leave you alone', 'Politie laat je met rust'],
    bpold: ['Tutuklanmazsın, aranmazsın', 'No arrests, no wanted level', 'Geen arrestaties, niet gezocht'],
    bdmg: ['Ağır vuruş', 'Heavy hits', 'Zware klappen'],
    bdmgd: ['Vuruşların on kat güçlü', 'Your hits are ten times stronger', 'Je klappen zijn tien keer sterker'],
    bmon: ['Para', 'Money', 'Geld'],
    bmond: [
      'Parana eklenir. Üst sınır 2 milyar.',
      'Adds money. Capped at 2 billion.',
      'Voegt geld toe. Maximaal 2 miljard.',
    ],
    bpre: ['Prestij', 'Prestige', 'Prestige'],
    bpred: ['Üst sınır 9999.', 'The limit is 9999.', 'De limiet is 9999.'],
    bres: ['Araştırma puanı', 'Research points', 'Onderzoekspunten'],
    bresd: [
      'Araştırma ağacında harcanır.',
      'Spend them in the research tree.',
      'Besteed ze in de onderzoeksboom.',
    ],
    brel: ['Polis ilişkisi', 'Police relations', 'Politierelatie'],
    breld: [
      'Yüksek olursa polis daha yumuşak davranır. En çok 100.',
      'Higher means friendlier cops. Up to 100.',
      'Hoger betekent vriendelijkere agenten. Tot 100.',
    ],
    b_money: ['Para', 'Money', 'Geld'],
    b_prest: ['Prestij', 'Prestige', 'Prestige'],
    b_res: ['Araştırma', 'Research', 'Onderzoek'],
    b_day: ['Gün', 'Day', 'Dag'],
    bheal: ['Herkesi iyileştir', 'Heal everyone', 'Genees iedereen'],
    b_care: ['Bakım', 'Care', 'Verzorging'],
    barm: ['Zırhı onar', 'Repair armour', 'Herstel pantser'],
    bcar: ['Arabayı onar', 'Repair car', 'Herstel auto'],
    b_skp: ['Senin becerin', 'Your skill', 'Jouw vaardigheid'],
    b_skpd: [
      'Seçtiğin beceriyi 10. seviyeye çıkarır.',
      'Raises the chosen skill to level 10.',
      'Zet de gekozen vaardigheid op level 10.',
    ],
    b_skt: ['Bütün ekip', 'Whole crew', 'Hele crew'],
    b_sktd: [
      'Seçtiğin beceriyi herkes için 10. seviyeye çıkarır.',
      'Raises the chosen skill to level 10 for everyone.',
      'Zet de gekozen vaardigheid voor iedereen op level 10.',
    ],
    b_ska: ['Hepsi birden', 'All at once', 'Alles tegelijk'],
    ball: ['Tüm becerileri 10 yap', 'Max all your skills', 'Al je vaardigheden op 10'],
    b_s0: ['Güç', 'Power', 'Kracht'],
    b_s1: ['Dövüş', 'Fight', 'Vechten'],
    b_s2: ['Görüş', 'Vision', 'Zicht'],
    b_s3: ['Karizma', 'Charisma', 'Charisma'],
    b_s4: ['Yankesicilik', 'Pickpocket', 'Zakkenrollen'],
    b_s5: ['Üretim', 'Craft', 'Maken'],
    b_s6: ['Ticaret', 'Trade', 'Handel'],
    b_s7: ['Kilit açma', 'Lockpicking', 'Sloten kraken'],
    b_k1: ['Silah', 'Weapons', 'Wapens'],
    b_k2: ['Zırh', 'Armour', 'Pantser'],
    b_k3: ['İçki', 'Drinks', 'Drank'],
    b_k4: ['Ürün', 'Goods', 'Waren'],
    b_k5: ['Alet', 'Tools', 'Tools'],
    b_k6: ['Malzeme', 'Parts', 'Spullen'],
    b_k7: ['Yapı', 'Props', 'Props'],
    b_note: [
      'Eşya çantana girer. Çantanda boş yer olmalı.',
      'Items go into your bag. You need free space.',
      'Items gaan in je tas. Je hebt vrije ruimte nodig.',
    ],
    e_bmel: ['Yakın dövüş', 'Melee', 'Melee'],
    e_bgun: ['Ateşli silah', 'Firearm', 'Vuurwapen'],
    e_barm: ['Zırh', 'Armour', 'Pantser'],
    e_bcha: ['Takı', 'Charm', 'Amulet'],
    e_bdrk: ['İçki', 'Drink', 'Drank'],
    e_bgod: ['Ürün', 'Product', 'Product'],
    e_btol: ['Alet', 'Tool', 'Gereedschap'],
    e_bpla: ['Bitki', 'Plant', 'Plant'],
    e_bmat: ['Malzeme', 'Material', 'Materiaal'],
    e_bing: ['Katkı', 'Ingredient', 'Ingrediënt'],
    e_bstn: ['Yapı', 'Placeable', 'Plaatsbaar'],
    b_time: ['Günün sayacı', 'Day clock', 'Dagklok'],
    b_timed: [
      'Oyunun gün sayacını bu saate getirir. Gökyüzü değişmez.',
      'Moves the game day clock to this hour. The sky stays as it is.',
      'Zet de dagklok van het spel op dit uur. De lucht blijft zoals hij is.',
    ],
    b_h6: ['Sabah 06', 'Morning 06', 'Ochtend 06'],
    b_h12: ['Öğle 12', 'Noon 12', 'Middag 12'],
    b_h18: ['Akşam 18', 'Evening 18', 'Avond 18'],
    b_h23: ['Gece 23', 'Night 23', 'Nacht 23'],
    b_dayc: ['Gün', 'Day', 'Dag'],
    b_daycd: [
      'Günü bitirir, yeni güne geçer. Oyun kendiliğinden kaydeder.',
      'Ends the day and starts the next. The game autosaves.',
      'Beëindigt de dag en start de volgende. Het spel slaat zelf op.',
    ],
    bday: ['Sonraki güne geç', 'Next day', 'Volgende dag'],
    b_pos: ['Konum', 'Location', 'Locatie'],
    b_posd: [
      'Bulunduğun yeri kaydet, istediğin an dön. Arabadayken çalışmaz.',
      'Save where you stand and return any time. Not while in a car.',
      'Sla je plek op en keer terug wanneer je wilt. Niet in een auto.',
    ],
    bsave: ['Konumu kaydet', 'Save location', 'Locatie opslaan'],
    bgo: ['Geri dön', 'Go back', 'Terug'],
    r_b_car: ['Arabadayken olmaz', 'Not while in a car', 'Niet in een auto'],
    r_b_nocar: ['Önce bir arabaya bin', 'Get in a car first', 'Stap eerst in een auto'],
    r_b_full: ['Çantanda yer yok', 'Your bag is full', 'Je tas zit vol'],
    r_b_noitem: ['Oyun bu eşyayı bulamadı', 'The game could not find this item', 'Het spel vond dit item niet'],
    r_b_max: ['Zaten en üst sınırda', 'Already at the limit', 'Al op het maximum'],
    r_b_healed: ['{2} kişi iyileşti', '{2} healed', '{2} genezen'],
    r_b_armed: ['{2} zırh onarıldı', '{2} armour repaired', '{2} pantser hersteld'],
    r_b_none: ['Yapılacak bir şey yok', 'Nothing to do', 'Niets te doen'],
    r_b_stop: ['Zaman şu an akmıyor', 'Time is not flowing right now', 'De tijd loopt nu niet'],
  },
  icons: {
    bhil: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.500"/><path d="M6 9v.01M18 15v.01"/>',
    bekp: '<circle cx="9" cy="8" r="3.500"/><path d="M2 20c1-4 4-6 7-6s6 2 7 6M16 4.500a3.500 3.500 0 010 7M18 14c2 1 3.500 3 4 6"/>',
    besy: I.items,
    bzam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
    bgod: I.god,
    bteam: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM12 9v6M9 12h6"/>',
    bsta: I.stam,
    bamm: I.ammo,
    bdur: I.craft,
    bpol: '<path d="M12 2l8 3v6c0 6-4 9-8 11-4-2-8-5-8-11V5zM9 9l6 6M15 9l-6 6"/>',
    bdmg: '<path d="M5 19l9-9M11 4l9 9M8 7l9 9-3 3-9-9z"/>',
  },
  hero: {
    big: ['money', 'b_money'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['prest', 'b_prest'],
      ['res', 'b_res'],
      ['day', 'b_day'],
    ],
    btn: 'bheal',
  },
  nav: [
    [
      'bhil',
      [
        {
          tiles: [
            ['bgod', 'Num 1'],
            ['bteam', 'Num 2'],
            ['bsta', 'Num 3'],
            ['bamm', 'Num 4'],
            ['bdur', 'Num 5'],
            ['bpol', 'Num 6'],
            ['bdmg', 'Num 7'],
          ],
        },
        { add: 'bmon', def: 10000, max: 1000000, chips: [1000, 10000, 100000, 1000000], key: 'Num 8' },
        { add: 'bpre', def: 100, max: 9999, chips: [10, 100, 1000, 9999] },
        { add: 'bres', def: 10, max: 9999, chips: [5, 10, 100, 1000] },
        { add: 'brel', def: 10, max: 100, chips: [5, 10, 50, 100] },
      ],
    ],
    [
      'bekp',
      [
        {
          acts: 'b_care',
          full: true,
          btns: [
            ['bheal', 0, 'bheal', 1],
            ['barm', 0, 'barm'],
            ['bcar', 0, 'bcar'],
          ],
          key: 'Num 9',
        },
        {
          acts: 'b_skp',
          btns: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ['bskl', i, 'b_s' + i]),
        },
        {
          acts: 'b_skt',
          btns: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ['bskt', i, 'b_s' + i]),
        },
        { acts: 'b_ska', full: true, btns: [['ball', 0, 'ball']] },
      ],
    ],
    [
      'besy',
      [
        {
          items: 'bitem',
          kinds: [
            ['silah', 'b_k1', 1],
            ['zirh', 'b_k2', 1],
            ['icki', 'b_k3', 6],
            ['urun', 'b_k4', 5],
            ['alet', 'b_k5', 5],
            ['malzeme', 'b_k6', 10],
            ['yapi', 'b_k7', 1],
          ],
          note: 'b_note',
        },
      ],
    ],
    [
      'bzam',
      [
        {
          acts: 'b_time',
          full: true,
          btns: [
            ['bhour', 6, 'b_h6'],
            ['bhour', 12, 'b_h12'],
            ['bhour', 18, 'b_h18'],
            ['bhour', 23, 'b_h23'],
          ],
        },
        { acts: 'b_dayc', full: true, arm: true, btns: [['bday', 0, 'bday']] },
        { speed: 'btimes', vals: [50, 100, 150, 200, 300], title: 'p_gspd', f: 'gspeed' },
        { speed: 'bspeed', vals: [100, 125, 150, 200, 300] },
        {
          acts: 'b_pos',
          full: true,
          btns: [
            ['bsave', 0, 'bsave'],
            ['bgo', 0, 'bgo', 1],
          ],
        },
      ],
    ],
  ],
  hk: ['bgod', 'bteam', 'bsta', 'bamm', 'bdur', 'bpol', 'bdmg', 'add:bmon', 'bheal'],
  // yagmurlu cadde ve gecen araba, kapi ve adimlar, kibrit ve nefes; pirinc korolu caz-noir akoru
  sound({ t0, env, osc, noise, c }) {
    const lp = (f, to, q = 0.7) => {
      const b = c.createBiquadFilter();
      b.type = 'lowpass';
      b.frequency.value = f;
      b.Q.value = q;
      b.connect(to);
      return b;
    };
    // ince yagmur her yerde
    noise(t0, 6.4, env(t0, 0.7, 5, 0.8, 0.06), 5200, 4300, 0.5);
    // 0-1.7: islak caddeden gecen araba, yaklasirken ve uzaklasirken suzgec ters yone gider
    noise(t0, 0.95, env(t0, 0.8, 0.05, 0.1, 0.5), 380, 2400, 0.8);
    noise(t0 + 0.85, 0.85, env(t0 + 0.85, 0.02, 0.1, 0.7, 0.5), 2000, 300, 0.8);
    noise(t0 + 0.7, 0.3, env(t0 + 0.7, 0.01, 0.06, 0.22, 0.28), 1600, 600, 0.6);
    const m = osc('sawtooth', 122, t0, 1.7, lp(430, env(t0, 0.8, 0.1, 0.8, 0.1)));
    m.frequency.setValueAtTime(122, t0 + 0.8);
    m.frequency.exponentialRampToValueAtTime(84, t0 + 1.35);
    // 1.7-3.3: kapi ve yavas adimlar
    const d = t0 + 1.78;
    osc('sine', 95, d, 0.3, env(d, 0.002, 0.02, 0.22, 0.85)).frequency.exponentialRampToValueAtTime(38, d + 0.2);
    noise(d, 0.14, env(d, 0.001, 0.01, 0.12, 0.55), 900, 200, 0.8);
    noise(d + 0.11, 0.05, env(d + 0.11, 0.001, 0.005, 0.04, 0.25), 3200, 1500, 1.2);
    [2.2, 2.75, 3.25].forEach((x, i) => {
      const a = t0 + x;
      osc('sine', 120, a, 0.2, env(a, 0.002, 0.02, 0.16, 0.5 - i * 0.04)).frequency.exponentialRampToValueAtTime(
        52,
        a + 0.13,
      );
      noise(a, 0.12, env(a, 0.002, 0.015, 0.1, 0.3), 1800, 700, 0.9);
    });
    // 3.3-4.6: kibrit cakilir, alev, citirti, nefes
    const k = t0 + 3.35;
    noise(k, 0.22, env(k, 0.01, 0.05, 0.16, 0.8), 4200, 2000, 1.2);
    noise(k + 0.2, 0.6, env(k + 0.2, 0.05, 0.1, 0.5, 0.4), 900, 3200, 0.7);
    for (let i = 0; i < 16; i++) {
      const a = t0 + 3.65 + hz(i, 5) * 0.9;
      noise(a, 0.03, env(a, 0.001, 0.005, 0.025, 0.14 + hz(i, 2) * 0.2), 3500 + hz(i, 9) * 3000, 2000, 1.5);
    }
    noise(t0 + 3.95, 0.55, env(t0 + 3.95, 0.3, 0.05, 0.25, 0.2), 500, 1100, 0.8);
    noise(t0 + 4.3, 0.6, env(t0 + 4.3, 0.04, 0.1, 0.45, 0.2), 900, 350, 0.8);
    // 4.6-6.6: alcak pirinc ve kontrbas pizzicato, sicak akor
    const b = t0 + 4.6;
    [146.8, 174.6, 220, 277.2].forEach(f => {
      osc('sawtooth', f, b, 2, lp(1000, env(b, 0.35, 0.5, 1.2, 0.045)));
      osc('triangle', f, b, 2, env(b, 0.35, 0.5, 1.2, 0.07));
    });
    [
      [0, 73.4],
      [0.5, 55],
      [1, 87.3],
      [1.5, 55],
    ].forEach(([x, f]) => {
      const a = b + x;
      osc('triangle', f, a, 0.55, env(a, 0.004, 0.03, 0.48, 0.55));
      osc('sine', f * 2, a, 0.25, env(a, 0.003, 0.01, 0.2, 0.18));
      noise(a, 0.04, env(a, 0.001, 0.004, 0.035, 0.18), 700, 350, 1);
    });
    for (let i = 0; i < 6; i++) {
      const a = b + 0.25 + i * 0.33;
      noise(a, 0.04, env(a, 0.001, 0.005, 0.03, 0.05), 7000, 6000, 1);
    }
  },
});
