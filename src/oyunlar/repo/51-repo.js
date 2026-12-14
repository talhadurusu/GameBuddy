// ==== R.E.P.O. paketi (oyunlar/Repo.cs ile ayni komut adlari)
paket({
  id: 'repo',
  pal: [
    '#A6FF5E',
    '#0C1706',
    'linear-gradient(#10180F00,#0A0F0AEC 60%)',
    '#EAFBD8',
    '"Lucida Console",Consolas,"Cascadia Mono",monospace',
    '100%',
  ],
  cart: ['#2F3B2C', '#C6FF8E'],
  tur: ['kor'],
  introMs: 6300,
  titleMs: 4350,
  scene: repoScene,
  css: '--bg:#090D0A;--card:#131A14;--card2:#1D271E;--hover:#283529;--line:#2B392C;--ink:#EFF5EB;--mute:#9FB09E;--hot:#A6FF5E;--hot2:#BDFF85;--onhot:#0C1706;--rust:#E0503C;--field:#060906;--track:#2D3C2E;--knob:#E6F2DE;--tile:linear-gradient(100deg,#2C4A1A,#1B251C);--tilemute:#BFE39C;--hero:#080B09;--herocap:#BCCDB8;--navbg:#0D130E;--disp:"Lucida Console",Consolas,"Cascadia Mono",monospace;--st:100%;--bar:#E0503C',
  cssc: '--cf:"Lucida Console",Consolas,"Cascadia Mono",monospace;--cs:100%;--ci:#E4FFC9;--cl:.08em;--csh:0 0 26px #A6FF5EAA,0 0 4px #A6FF5E',
  more: ':root[data-g=repo] .pk .v{font-size:34px;letter-spacing:-.02em}:root[data-g=repo] .pks b{font-size:19px;letter-spacing:-.03em}@media(max-width:759px){:root[data-g=repo] .pk .v{font-size:26px}:root[data-g=repo] .pks b{font-size:16px}}',
  texts: {
    n_qrun: ['Hileler', 'Cheats', 'Cheats'],
    n_qup: ['Geliştirme', 'Upgrades', 'Upgrades'],
    qgod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    qgodd: ['Hiçbir şey canını azaltmaz', 'Nothing lowers your health', 'Niets verlaagt je leven'],
    qrun: ['Sınırsız enerji', 'Unlimited energy', 'Onbeperkte energie'],
    qrund: ['Koşarken yorulmazsın', 'Sprint as long as you like', 'Ren zo lang je wilt'],
    qsee: ['Canavarlar seni görmez', 'Monsters cannot see you', 'Monsters zien je niet'],
    qseed: ['Yanlarından geçsen de fark etmezler', 'They ignore you even up close', 'Ze negeren je, ook van dichtbij'],
    qval: ['Eşyalar kırılmaz', 'Loot never breaks', 'Buit breekt niet'],
    qvald: ['Düşürsen de değeri azalmaz', 'Drop it and it keeps its value', 'Laat het vallen, de waarde blijft'],
    qone: ['Tek vuruş', 'One-hit kills', 'Eén klap'],
    qoned: ['Canavarlar ilk darbede ölür', 'Monsters die on the first hit', 'Monsters sterven bij de eerste klap'],
    qbat: ['Pil bitmez', 'Batteries stay full', 'Batterijen blijven vol'],
    qbatd: ['Silah ve aletlerin hep dolu', 'Your weapons and tools stay charged', 'Je wapens en tools blijven geladen'],
    qgrab: ['Süper kavrama', 'Super grip', 'Superkracht'],
    qgrabd: [
      'En ağır eşyayı tek başına kaldır',
      'Lift the heaviest loot on your own',
      'Til de zwaarste buit alleen op',
    ],
    q_cash: ['Para (bin $)', 'Money ($K)', 'Geld ($K)'],
    q_lv: ['Seviye', 'Level', 'Level'],
    q_en: ['Enerji', 'Energy', 'Energie'],
    qcash: ['Para', 'Money', 'Geld'],
    qcashd: [
      'Bin dolar olarak eklenir. Mağazada ve kamyonda görünür.',
      'Added in thousands of dollars. Shows in the shop and the truck.',
      'In duizenden dollars. Zichtbaar in de winkel en de truck.',
    ],
    qheal: ['İyileş', 'Heal', 'Genezen'],
    qrev: ['Canlan', 'Revive', 'Herleef'],
    qkill: ['Canavarları öldür', 'Kill all monsters', 'Dood alle monsters'],
    q_now: ['Anında', 'Right now', 'Direct'],
    q_nowd: [
      'Canavarları öldürmek yalnızca bölümün içinde çalışır.',
      'Killing monsters only works inside a level.',
      'Monsters doden werkt alleen in een level.',
    ],
    r_q_alive: ['Zaten hayattasın', 'You are already alive', 'Je leeft al'],
    r_q_none: ['Şu anda ortada canavar yok', 'There are no monsters right now', 'Er zijn nu geen monsters'],
    qup: ['Geliştirme', 'Upgrade', 'Upgrade'],
    qall: ['Hepsinden birer tane ekle', 'Add one of each', 'Van elk één erbij'],
    q_body: ['Vücut', 'Body', 'Lichaam'],
    q_bodyd: [
      'Her basış bir seviye ekler ve bu oyunun kaydında kalır.',
      'Each press adds one level and stays in this run.',
      'Elke druk geeft één niveau en blijft in deze run.',
    ],
    q_grab: ['Kavrama', 'Grip', 'Grip'],
    q_tum: ['Yuvarlanma', 'Tumble', 'Tuimelen'],
    q_all: ['Hepsi', 'Everything', 'Alles'],
    q_u0: ['Can', 'Health', 'Leven'],
    q_u1: ['Enerji', 'Stamina', 'Energie'],
    q_u2: ['Koşu hızı', 'Sprint speed', 'Rensnelheid'],
    q_u3: ['Ek zıplama', 'Extra jump', 'Extra sprong'],
    q_u4: ['Güç', 'Strength', 'Kracht'],
    q_u5: ['Menzil', 'Range', 'Bereik'],
    q_u6: ['Fırlatma', 'Throw', 'Werpen'],
    q_u7: ['Fırlama', 'Launch', 'Lancering'],
    q_u8: ['Tırmanma', 'Climb', 'Klimmen'],
    q_u9: ['Kanat', 'Wings', 'Vleugels'],
    q_u10: ['Dinlenme', 'Crouch rest', 'Hurkrust'],
    q_u11: ['Harita', 'Map count', 'Kaartteller'],
  },
  icons: {
    qrun: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
    qup: '<path d="M12 20V6M6 11l6-6 6 6M5 21h14"/>',
    qgod: I.god,
    qsee: '<path d="M3 3l18 18M10 6c6-1 10 3 12 6-1 1.500-2 3-4 4M6 8c-2 1-3 2.500-4 4 3 5 8 7 13 5"/>',
    qval: '<path d="M9 3h6l-1 4c5 3 5 9 1 14H9C5 16 5 10 10 7z"/>',
    qone: '<circle cx="12" cy="12" r="8"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
    qbat: '<path d="M3 8h15v8H3zM21 11v2M6 11v2M10 11v2M14 11v2"/>',
    qgrab:
      '<path d="M7 11V6a1.500 1.500 0 013 0V4a1.500 1.500 0 013 0v2a1.500 1.500 0 013 0v2a1.500 1.500 0 013 0v7c0 4-3 6-6 6-4 0-5-2-9-8 1-1 2-1 3 0z"/>',
  },
  hero: {
    big: ['cash', 'q_cash'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['level', 'q_lv'],
      ['en', 'q_en'],
    ],
    btn: 'qheal',
  },
  nav: [
    [
      'qrun',
      [
        {
          tiles: [
            ['qgod', 'Num 1'],
            ['qrun', 'Num 2'],
            ['qsee', 'Num 3'],
            ['qval', 'Num 4'],
            ['qone', 'Num 5'],
            ['qbat', 'Num 6'],
            ['qgrab', 'Num 7'],
          ],
        },
        { add: 'qcash', def: 50, max: 1000, chips: [10, 50, 250, 1000], key: 'Num 8' },
        {
          acts: 'q_now',
          btns: [
            ['qkill', 0, 'qkill', true],
            ['qrev', 0, 'qrev'],
          ],
        },
        { speed: 'qspeed', vals: [100, 125, 150, 200, 300] },
      ],
    ],
    [
      'qup',
      [
        {
          acts: 'q_body',
          full: true,
          btns: [
            ['qup', 0, 'q_u0'],
            ['qup', 1, 'q_u1'],
            ['qup', 2, 'q_u2'],
            ['qup', 3, 'q_u3'],
            ['qup', 10, 'q_u10'],
            ['qup', 11, 'q_u11'],
          ],
        },
        {
          acts: 'q_grab',
          btns: [
            ['qup', 4, 'q_u4'],
            ['qup', 5, 'q_u5'],
            ['qup', 6, 'q_u6'],
          ],
        },
        {
          acts: 'q_tum',
          btns: [
            ['qup', 7, 'q_u7'],
            ['qup', 8, 'q_u8'],
            ['qup', 9, 'q_u9'],
          ],
        },
        { acts: 'q_all', full: true, btns: [['qall', 0, 'qall', true]] },
      ],
    ],
  ],
  hk: ['qgod', 'qrun', 'qsee', 'qval', 'qone', 'qbat', 'qgrab', 'add:qcash', 'qheal'],
  // kosk ugultusu, tik tak, isik cizirtisi; buyuyen tehdit, vazo kirilir, sessizlik; ekran acilir, kasa ve neseli sekiz bit
  sound({ t0, env, osc, noise, c }) {
    noise(t0, 3.3, env(t0, 0.8, 2.1, 0.4, 0.3), 160, 110, 0.5);
    [41.2, 41.6, 61.7].forEach(f => osc('sine', f, t0, 3.3, env(t0, 0.8, 2, 0.4, 0.2)));
    for (let i = 0; i < 6; i++) {
      const a = t0 + 0.3 + i * 0.5;
      noise(a, 0.03, env(a, 0.001, 0.01, 0.02, 0.2), i % 2 ? 2600 : 1900, 1500, 6);
    }
    [1.3, 2.2, 2.72].forEach(x => {
      const a = t0 + x;
      osc('sawtooth', 100, a, 0.14, env(a, 0.002, 0.07, 0.05, 0.12));
      noise(a, 0.12, env(a, 0.001, 0.05, 0.06, 0.16), 5200, 3000, 2);
    });
    [0.15, 0.4, 0.65, 0.9, 1.15].forEach((x, i) => {
      const a = t0 + x;
      osc('triangle', i % 2 ? 240 : 200, a, 0.07, env(a, 0.003, 0.02, 0.05, 0.1));
    });
    const q = t0 + 1.75;
    [220, 233, 311, 329.6].forEach((f, i) => {
      const o = osc('sawtooth', f * 0.5, q, 1.4, env(q, 0.9, 0.3, 0.18, 0.07));
      o.frequency.linearRampToValueAtTime(f * 0.74, q + 1.4);
    });
    [0.0, 0.45, 0.9].forEach(x => osc('sine', 52, q + x, 0.3, env(q + x, 0.004, 0.08, 0.2, 0.5)));
    const k = t0 + 3.28;
    noise(k, 0.5, env(k, 0.001, 0.06, 0.42, 0.6), 5200, 1800, 0.7);
    for (let i = 0; i < 12; i++) {
      const a = k + 0.02 + i * 0.028 + 0.03 * hz(i, 2);
      osc('triangle', 1900 + 3200 * hz(i, 4), a, 0.16, env(a, 0.001, 0.02, 0.13, 0.09));
    }
    osc('sine', 70, k, 0.3, env(k, 0.002, 0.06, 0.22, 0.6));
    const r = t0 + 3.62;
    osc('sawtooth', 58, r, 0.32, env(r, 0.05, 0.14, 0.12, 0.22)).frequency.linearRampToValueAtTime(40, r + 0.3);
    const b = t0 + 4;
    noise(b, 0.2, env(b, 0.002, 0.05, 0.14, 0.28), 7000, 900, 0.8);
    osc('sine', 15000 * 0.1, b, 0.5, env(b, 0.01, 0.2, 0.28, 0.04));
    [
      [0.25, 392],
      [0.38, 523.3],
      [0.51, 659.3],
      [0.64, 784],
      [0.9, 659.3],
      [1.03, 784],
      [1.16, 1046.5],
    ].forEach(([x, f]) => {
      const a = b + x;
      osc('square', f, a, 0.13, env(a, 0.003, 0.07, 0.05, 0.11));
      osc('square', f / 2, a, 0.13, env(a, 0.003, 0.07, 0.05, 0.07));
    });
    for (let i = 0; i < 14; i++) {
      const a = b + 0.4 + i * 0.08;
      osc('square', 1300 + i * 40, a, 0.03, env(a, 0.001, 0.01, 0.02, 0.04));
    }
    const e = b + 1.62;
    [1568, 2093].forEach((f, i) => osc('triangle', f, e + i * 0.07, 0.8, env(e + i * 0.07, 0.002, 0.1, 0.66, 0.17)));
    osc('sine', 49, b + 0.25, 1.6, env(b + 0.25, 0.02, 0.9, 0.6, 0.45));
  },
});
