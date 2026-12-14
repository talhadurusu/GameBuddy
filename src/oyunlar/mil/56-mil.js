// ==== Militsioner paketi (oyunlar/Mil.cs ile ayni komut adlari)
paket({
  id: 'mil',
  pal: [
    '#F2B84B',
    '#1C1204',
    'linear-gradient(#22304600,#141A28EC 60%)',
    '#FFF1D6',
    '"Trebuchet MS","Segoe UI",Verdana,sans-serif',
    '100%',
  ],
  cart: ['#A3262B', '#FFE7B0'],
  tur: ['aks'],
  introMs: 6300,
  titleMs: 4650,
  scene: milScene,
  css: '--bg:#141A28;--card:#1E2638;--card2:#293349;--hover:#35415B;--line:#37425A;--ink:#F6F2EA;--mute:#ADB5C7;--hot:#F2B84B;--hot2:#FFCD70;--onhot:#1C1204;--rust:#C9383D;--field:#0D121D;--track:#3A465F;--knob:#FBF4E6;--tile:linear-gradient(100deg,#6B4A16,#263048);--tilemute:#F3D9A6;--hero:#141A28;--herocap:#CBD2E2;--navbg:#192032;--disp:"Trebuchet MS","Segoe UI",Verdana,sans-serif;--st:100%;--bar:#D5484C',
  cssc: '--cf:"Arial Black","Trebuchet MS",sans-serif;--cs:100%;--ci:#FFE9B8;--cl:.02em;--csh:0 3px 0 #5E1014,0 6px 24px #0009',
  texts: {
    n_zrun: ['Hileler', 'Cheats', 'Cheats'],
    n_zmov: ['Zaman ve hareket', 'Time and movement', 'Tijd en beweging'],
    zgod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    zgodd: ['Can dolu kalır, düşmek acıtmaz', 'Full health, falling never hurts', 'Vol leven, vallen doet geen pijn'],
    zair: ['Sınırsız nefes', 'Unlimited breath', 'Onbeperkt adem'],
    zaird: ['Su altında boğulmazsın', 'You never drown underwater', 'Je verdrinkt nooit'],
    zinv: ['Dev seni görmez', 'The giant is blind', 'De reus ziet je niet'],
    zinvd: ['Polis artık seni fark etmez', 'The officer no longer notices you', 'De agent merkt je niet meer op'],
    ztim: ['Zamanı durdur', 'Freeze the clock', 'Zet de tijd stil'],
    ztimd: ['Saat ilerlemez', 'The time of day stands still', 'De klok loopt niet verder'],
    z_time: ['Saat', 'Time', 'Tijd'],
    z_air: ['Nefes', 'Breath', 'Adem'],
    zmon: ['Para', 'Money', 'Geld'],
    zmond: [
      'Çantana para eklenir. Çantanda yer olmalı.',
      'Adds money to your bag. You need some free space.',
      'Voegt geld toe aan je tas. Zorg voor vrije ruimte.',
    ],
    zfre: ['Elinden kurtul', 'Break free', 'Ontsnap'],
    z_hour: ['Saati değiştir', 'Change the time', 'Verander de tijd'],
    z_h6: ['Sabah 06', 'Morning 06', 'Ochtend 06'],
    z_h9: ['Gündüz 09', 'Day 09', 'Dag 09'],
    z_h12: ['Öğle 12', 'Noon 12', 'Middag 12'],
    z_h18: ['Akşam 18', 'Evening 18', 'Avond 18'],
    z_h23: ['Gece 23', 'Night 23', 'Nacht 23'],
    z_pos: ['Konum', 'Location', 'Locatie'],
    z_posd: [
      'Bulunduğun yeri kaydet, istediğin an dön. Aynı bölgede çalışır.',
      'Save where you stand and return any time in the same area.',
      'Sla je plek op en keer terug in hetzelfde gebied.',
    ],
    zsave: ['Konumu kaydet', 'Save location', 'Locatie opslaan'],
    zgo: ['Geri dön', 'Go back', 'Terug'],
    zhou: ['Saat', 'Time', 'Tijd'],
    r_z_nogiant: ['Dev şu an ortalıkta değil', 'The giant is not around right now', 'De reus is nu niet in de buurt'],
    r_z_full: [
      'Para eklenemedi. Çantanda yer aç',
      'Could not add money. Free up some space',
      'Geld toevoegen lukt niet. Maak ruimte vrij',
    ],
  },
  icons: {
    zrun: '<path d="M3 9c2-5 16-5 18 0l-2 4H5zM5 13c4 3 10 3 14 0M12 5v3"/>',
    zmov: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
    zgod: I.god,
    zair: '<circle cx="9" cy="14" r="5"/><circle cx="17" cy="7" r="3"/><circle cx="18" cy="17" r="1.500"/>',
    zinv: '<path d="M3 3l18 18M10 5.200A10 10 0 0122 12a13 13 0 01-3 3.600M6 7a14 14 0 00-4 5s4 7 10 7a9 9 0 004-1"/>',
    ztim: '<path d="M7 3h10M7 21h10M8 3c0 5 8 7 8 9s-8 4-8 9M16 3c0 5-8 7-8 9s8 4 8 9"/>',
  },
  hero: { big: ['time', 'z_time'], bar: ['hp', 'max', 'health'], stats: [['air', 'z_air', '%']], btn: 'zfre' },
  nav: [
    [
      'zrun',
      [
        {
          tiles: [
            ['zgod', 'Num 1'],
            ['zair', 'Num 2'],
            ['zinv', 'Num 3'],
            ['ztim', 'Num 4'],
          ],
        },
        { add: 'zmon', def: 500, max: 9999, chips: [100, 500, 1000, 5000], key: 'Num 5', full: true },
      ],
    ],
    [
      'zmov',
      [
        {
          acts: 'z_hour',
          full: true,
          btns: [
            ['zhou', 6, 'z_h6'],
            ['zhou', 9, 'z_h9'],
            ['zhou', 12, 'z_h12'],
            ['zhou', 18, 'z_h18'],
            ['zhou', 23, 'z_h23'],
          ],
        },
        { speed: 'zspeed', vals: [50, 100, 125, 150, 200, 300] },
        { speed: 'zgame', vals: [50, 75, 100, 150, 200], title: 'p_gspd', f: 'gspeed' },
        {
          acts: 'z_pos',
          full: true,
          btns: [
            ['zsave', 0, 'zsave'],
            ['zgo', 0, 'zgo', 1],
          ],
          key: 'Num 7 / 8',
        },
      ],
    ],
  ],
  hk: ['zgod', 'zair', 'zinv', 'ztim', 'add:zmon', 'zfre', 'act:zsave', 'act:zgo'],
  // agir adimlar, gerilen yaylilar, duduk; el iner, kararir, bakir akor ve siren
  sound({ t0, env, osc, noise, c }) {
    noise(t0, 4.2, env(t0, 0.6, 2.8, 0.8, 0.07), 700, 500, 0.5);
    [0.25, 1.45, 2.65].forEach((x, i) => {
      const a = t0 + x;
      osc('sine', 64, a, 0.7, env(a, 0.004, 0.12, 0.55, 0.8 + 0.1 * i)).frequency.exponentialRampToValueAtTime(
        27,
        a + 0.45,
      );
      noise(a, 0.5, env(a, 0.003, 0.06, 0.4, 0.35), 500, 70, 0.7);
      for (let j = 0; j < 5; j++)
        osc(
          'triangle',
          1900 + 400 * hz(i, j),
          a + 0.08 + j * 0.03,
          0.1,
          env(a + 0.08 + j * 0.03, 0.002, 0.01, 0.08, 0.03),
        );
    });
    [110, 116.5, 164.8].forEach((f, i) => {
      const o = osc('sawtooth', f, t0 + 0.5, 3.4, env(t0 + 0.5, 2.4, 0.7, 0.2, 0.05));
      o.frequency.linearRampToValueAtTime(f * 1.5, t0 + 3.8);
    });
    for (let i = 0; i < 15; i++) {
      const a = t0 + 0.4 + i * 0.16;
      noise(a, 0.035, env(a, 0.001, 0.008, 0.025, 0.16), 1800, 700, 2);
    }
    const w = t0 + 2.05;
    [2350, 2420].forEach(f => {
      const o = osc('square', f, w, 0.85, env(w, 0.02, 0.6, 0.2, 0.045)),
        l = c.createOscillator(),
        g = c.createGain();
      l.frequency.value = 28;
      g.gain.value = 90;
      l.connect(g);
      g.connect(o.frequency);
      l.start(w);
      l.stop(w + 0.9);
    });
    const h = t0 + 2.6;
    noise(h, 1.1, env(h, 1, 0.05, 0.05, 0.5), 180, 1400, 1);
    osc('sine', 50, h + 1.05, 0.9, env(h + 1.05, 0.004, 0.2, 0.65, 1)).frequency.exponentialRampToValueAtTime(
      25,
      h + 1.7,
    );
    noise(h + 1.05, 0.4, env(h + 1.05, 0.002, 0.06, 0.3, 0.7), 1200, 90, 0.7);
    const b = t0 + 4.2;
    [
      [73.4, 0.12],
      [146.8, 0.11],
      [174.6, 0.1],
      [220, 0.09],
      [293.7, 0.07],
    ].forEach(([f, v], i) =>
      [0, 0.62, 1.02].forEach((d, q) => {
        const a = b + d,
          n = q === 2 ? 1.1 : 0.5;
        osc('sawtooth', f * (q === 1 ? 0.944 : 1), a, n, env(a, 0.03, n * 0.4, n * 0.5, v * 0.65));
        osc('triangle', f * (q === 1 ? 0.944 : 1), a, n, env(a, 0.02, n * 0.4, n * 0.5, v));
      }),
    );
    [0, 0.62, 1.02].forEach(d => {
      const a = b + d;
      osc('sine', 82, a, 0.5, env(a, 0.003, 0.1, 0.38, 0.7)).frequency.exponentialRampToValueAtTime(38, a + 0.3);
      noise(a, 0.2, env(a, 0.001, 0.03, 0.16, 0.25), 2400, 500, 0.8);
    });
    const s = osc('sine', 620, b, 2, env(b, 0.2, 1.3, 0.5, 0.05));
    for (let i = 0; i < 5; i++) {
      s.frequency.linearRampToValueAtTime(920, b + 0.2 + i * 0.4);
      s.frequency.linearRampToValueAtTime(620, b + 0.4 + i * 0.4);
    }
  },
});
