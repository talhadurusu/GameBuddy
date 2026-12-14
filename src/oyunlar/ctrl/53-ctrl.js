// ==== CONTROL Resonant paketi (oyunlar/Ctrl.cs ile ayni komut adlari)
paket({
  id: 'ctrl',
  pal: [
    '#F0323C',
    '#FFFFFF',
    'linear-gradient(#1C0A0C00,#100E10EC 60%)',
    '#FFE9E6',
    '"Helvetica Neue","Arial Nova",Arial,sans-serif',
    '100%',
  ],
  cart: ['#B5141D', '#FFFFFF'],
  tur: ['aks', 'rpg'],
  introMs: 6000,
  titleMs: 4250,
  scene: ctrlScene,
  css: '--bg:#100E10;--card:#1B181B;--card2:#282327;--hover:#352E33;--line:#3A3338;--ink:#F7F3F3;--mute:#B5A9AC;--hot:#DC2A34;--hot2:#EE434C;--onhot:#FFFFFF;--rust:#DC2A34;--field:#0A090A;--track:#40373C;--knob:#F5EEEE;--tile:linear-gradient(100deg,#5E161C,#251F23);--tilemute:#F0BDBD;--hero:#100E10;--herocap:#D9C9CA;--navbg:#161316;--disp:"Helvetica Neue","Arial Nova",Arial,sans-serif;--st:100%;--bar:#DC2A34',
  cssc: '--cf:"Arial Black","Helvetica Neue",Arial,sans-serif;--cs:100%;--ci:#FFFFFF;--cl:.02em;--csh:0 2px 24px #0009',
  texts: {
    n_yrun: ['Hileler', 'Cheats', 'Cheats'],
    ygod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    ygodd: ['Hasar işlemez, can dolu kalır', 'No damage, health stays full', 'Geen schade, leven blijft vol'],
    yene: ['Sınırsız güç', 'Unlimited energy', 'Onbeperkte energie'],
    yened: ['Yeteneklerini durmadan kullan', 'Use your abilities nonstop', 'Gebruik je krachten non-stop'],
    yult: ['Nihai yetenek hep hazır', 'Ultimate always ready', 'Ultimate altijd klaar'],
    yultd: ['Nihai yetenek çubuğu dolu kalır', 'Your ultimate bar stays full', 'Je ultimate-balk blijft vol'],
    yone: ['Tek vuruş', 'One-hit kills', 'Eén klap'],
    yoned: ['Düşmanlar ilk darbede ölür', 'Enemies die on the first hit', 'Vijanden sterven bij de eerste klap'],
    y_lv: ['Seviye', 'Level', 'Level'],
    y_en: ['Güç', 'Energy', 'Energie'],
    y_ul: ['Nihai', 'Ultimate', 'Ultimate'],
    y_cr: ['Malzeme türü', 'Resource types', 'Soorten grondstof'],
    yheal: ['İyileş', 'Heal', 'Genezen'],
    ycur: ['Para ve malzemeler', 'Money and materials', 'Geld en materialen'],
    ycurd: [
      'Elinde bulunan her türe bu kadar eklenir. Oyunun üst sınırı aşılmaz. Elinde en az bir tane olmalı.',
      "Adds this much to every type you own, up to the game's own limit. You need at least one of it.",
      'Voegt dit toe aan elk soort dat je hebt, tot de limiet van het spel. Je moet er minstens één hebben.',
    ],
    r_y_cur: ['{2} türe eklendi', 'Added to {2} types', 'Toegevoegd aan {2} soorten'],
    r_y_full: ['Hepsi zaten üst sınırda', 'Everything is already at its limit', 'Alles zit al op de limiet'],
  },
  icons: {
    yrun: '<path d="M3 5h18L12 21zM8 5l4 16M16 5l-4 16"/>',
    ygod: I.god,
    yene: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
    yult: '<path d="M12 2l3 6 6 1-4.500 4.500 1 6.500-5.500-3-5.500 3 1-6.500L3 9l6-1z"/>',
    yone: '<circle cx="12" cy="12" r="8"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
  },
  hero: {
    big: ['lv', 'y_lv'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['en', 'y_en', '%'],
      ['ul', 'y_ul', '%'],
      ['cur', 'y_cr'],
    ],
    btn: 'yheal',
  },
  nav: [
    [
      'yrun',
      [
        {
          tiles: [
            ['ygod', 'Num 1'],
            ['yene', 'Num 2'],
            ['yult', 'Num 3'],
            ['yone', 'Num 4'],
          ],
        },
        { add: 'ycur', def: 500, max: 100000, chips: [100, 500, 5000, 50000], key: 'Num 5', full: true },
      ],
    ],
  ],
  hk: ['ygod', 'yene', 'yult', 'yone', 'add:ycur', 'yheal'],
  // derin ugultu, fisiltilar ve burulan metal; sehir dondukce yukselir, kirmizida agir koro vurusu
  sound({ t0, env, osc, noise, c }) {
    [36.7, 36.9, 55, 73.6].forEach((f, i) =>
      osc(i > 1 ? 'triangle' : 'sawtooth', f, t0, 3.9, env(t0, 1.2, 2.2, 0.5, i > 1 ? 0.2 : 0.09)),
    );
    for (let i = 0; i < 18; i++) {
      const a = t0 + 0.2 + hz(i, 2) * 2.9;
      noise(
        a,
        0.22,
        env(a, 0.06, 0.05, 0.11, 0.09 + 0.08 * hz(i, 5)),
        3200 + 3000 * hz(i, 3),
        2400 + 1800 * hz(i, 4),
        3.5,
      );
    }
    const r = t0 + 1.1;
    [98, 103.8, 146.8].forEach((f, i) => {
      const o = osc('sawtooth', f, r, 2.3, env(r, 1.5, 0.6, 0.2, 0.055));
      o.frequency.exponentialRampToValueAtTime(f * 2.02, r + 2.2);
    });
    noise(r, 2.2, env(r, 1.7, 0.3, 0.2, 0.5), 180, 1500, 1.4);
    [1.12, 1.7, 2.15, 2.5, 2.78, 3, 3.18].forEach((x, i) => {
      const a = t0 + x;
      osc('sine', 70, a, 0.28, env(a, 0.003, 0.06, 0.2, 0.35 + 0.05 * i)).frequency.exponentialRampToValueAtTime(
        34,
        a + 0.2,
      );
      osc('square', 410 + 90 * i, a, 0.09, env(a, 0.002, 0.02, 0.06, 0.035));
    });
    for (let i = 0; i < 9; i++) {
      const a = t0 + 3.3 + i * 0.055;
      noise(a, 0.06, env(a, 0.001, 0.02, 0.04, 0.35), 1600 - 90 * i, 500, 1);
    }
    const b = t0 + 3.9;
    noise(b, 0.8, env(b, 0.002, 0.1, 0.7, 0.6), 2600, 120, 0.7);
    osc('sine', 96, b, 1.8, env(b, 0.003, 0.3, 1.4, 0.95)).frequency.exponentialRampToValueAtTime(31, b + 0.5);
    [
      [73.4, 0.13],
      [110, 0.1],
      [146.8, 0.1],
      [220, 0.07],
      [293.7, 0.06],
      [349.2, 0.05],
      [440, 0.035],
    ].forEach(([f, v], i) => {
      osc('sawtooth', f * 0.998, b, 1.9, env(b, 0.02, 0.9, 0.95, v * 0.5));
      osc('triangle', f * 1.003, b, 1.9, env(b, 0.05, 0.9, 0.9, v));
    });
    [0.55, 1.1].forEach(x => {
      osc('sine', 80, b + x, 0.5, env(b + x, 0.003, 0.1, 0.38, 0.6)).frequency.exponentialRampToValueAtTime(
        33,
        b + x + 0.3,
      );
      noise(b + x, 0.2, env(b + x, 0.001, 0.04, 0.15, 0.22), 900, 200, 0.8);
    });
  },
});
