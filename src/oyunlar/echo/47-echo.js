// ==== Echoes of the End paketi (oyunlar/Echo.cs ile ayni komut adlari)
paket({
  id: 'echo',
  pal: [
    '#5FE3D4',
    '#04201F',
    'linear-gradient(#0E182C00,#0B1424EC 60%)',
    '#EAF6FF',
    '"Palatino Linotype","Book Antiqua",Georgia,serif',
    '100%',
  ],
  cart: ['#35507A', '#DFF5F5'],
  tur: ['aks'],
  introMs: 6100,
  titleMs: 4500,
  scene: echoScene,
  css: '--bg:#0C1322;--card:#151F33;--card2:#1F2C45;--hover:#2A3A58;--line:#2A3852;--ink:#EAF2FB;--mute:#9DB0CB;--hot:#5FE3D4;--hot2:#86F0E3;--onhot:#04201F;--rust:#E88A4E;--field:#080E1A;--track:#2D3C59;--knob:#DCE8F5;--tile:linear-gradient(100deg,#135450,#1A2B44);--tilemute:#A9DFDB;--hero:#0D1526;--herocap:#BFD0E6;--navbg:#101929;--disp:"Palatino Linotype","Book Antiqua",Georgia,serif;--st:100%;--bar:#E8705A',
  cssc: '--cf:"Palatino Linotype","Book Antiqua",Georgia,serif;--cs:100%;--ci:#E6FFFB;--cl:.05em;--csh:0 0 34px #5FE3D477,0 2px 24px #000',
  texts: {
    n_erun: ['Hileler', 'Cheats', 'Cheats'],
    n_emov: ['Hareket', 'Movement', 'Beweging'],
    egod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    egodd: ['Hiçbir darbe öldürmez', 'No hit can kill you', 'Geen klap is dodelijk'],
    eent: ['Sınırsız entropi', 'Unlimited entropy', 'Onbeperkte entropie'],
    eentd: ['Büyü gücün hep dolu', 'Your magic is always full', 'Je magie is altijd vol'],
    edrn: ['Sınırsız drenaj', 'Unlimited drain', 'Onbeperkte drain'],
    edrnd: ['Drenaj ölçeri hep dolu', 'The drain meter stays full', 'De drainmeter blijft vol'],
    eone: ['Tek vuruş', 'One-hit kills', 'Eén klap'],
    eoned: ['Bosslar hariç', 'Bosses excluded', 'Behalve eindbazen'],
    efrz: ['Düşmanları dondur', 'Freeze enemies', 'Vijanden bevriezen'],
    efrzd: ['Düşmanlar yerinde kalır', 'Enemies stop moving', 'Vijanden bewegen niet meer'],
    e_hp: ['Entropi', 'Entropy', 'Entropie'],
    e_dr: ['Drenaj', 'Drain', 'Drain'],
    e_sp: ['Yetenek puanı', 'Skill points', 'Vaardigheidspunten'],
    eheal: ['Yenile', 'Restore', 'Herstellen'],
    eskill: ['Yetenek puanı', 'Skill points', 'Vaardigheidspunten'],
    eskilld: [
      'Yetenek ağacında harcanır. Kalıcı olması için oyunu kaydet.',
      'Spend them in the skill tree. Save the game to keep them.',
      'Geef ze uit in de vaardigheidsboom. Sla het spel op om ze te houden.',
    ],
    e_pos: ['Konum', 'Location', 'Locatie'],
    e_posd: [
      'Bulunduğun yeri kaydet, istediğin an dön. Aynı bölgede çalışır.',
      'Save where you stand and return any time in the same area.',
      'Sla je plek op en keer terug in hetzelfde gebied.',
    ],
    esave: ['Konumu kaydet', 'Save location', 'Locatie opslaan'],
    ego: ['Geri dön', 'Go back', 'Terug'],
  },
  icons: {
    erun: '<path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',
    emov: '<path d="M13 4l7 8-7 8M4 4l7 8-7 8"/>',
    egod: I.god,
    eent: '<path d="M12 3c5 6 6 8 6 11a6 6 0 01-12 0c0-3 1-5 6-11zM12 11v7"/>',
    edrn: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
    eone: '<circle cx="12" cy="12" r="8"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
    efrz: '<path d="M12 2v20M3.500 7l17 10M20.500 7l-17 10"/>',
  },
  hero: {
    big: ['sp', 'e_sp'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['en', 'e_hp'],
      ['dr', 'e_dr'],
    ],
    btn: 'eheal',
  },
  nav: [
    [
      'erun',
      [
        {
          tiles: [
            ['egod', 'Num 1'],
            ['eent', 'Num 2'],
            ['edrn', 'Num 3'],
            ['eone', 'Num 4'],
            ['efrz', 'Num 5'],
          ],
        },
        { add: 'eskill', def: 3, max: 50, chips: [1, 3, 5, 10], key: 'Num 7', full: true },
      ],
    ],
    [
      'emov',
      [
        { speed: 'espeed', vals: [50, 100, 125, 150, 200, 300] },
        { speed: 'egame', vals: [50, 75, 100, 150, 200], title: 'p_gspd', f: 'gspeed' },
        {
          acts: 'e_pos',
          full: true,
          btns: [
            ['esave', 0, 'esave'],
            ['ego', 0, 'ego', 1],
          ],
          key: 'Num 6 / 9',
        },
      ],
    ],
  ],
  hk: ['egod', 'eent', 'edrn', 'eone', 'efrz', 'act:esave', 'add:eskill', 'eheal', 'act:ego'],
  // buz ruzgari ve koro; buyu yukselir, patlama; tas parcalari cinlar, rune akoru
  sound({ t0, env, osc, noise, c }) {
    noise(t0, 3, env(t0, 0.6, 1.8, 0.6, 0.2), 700, 1400, 0.6);
    const l = c.createBiquadFilter();
    l.type = 'lowpass';
    l.frequency.value = 1300;
    l.connect(env(t0, 0.7, 4.2, 1.2, 0.2));
    [146.8, 220, 293.7, 349.2].forEach((f, i) =>
      [-6, 6].forEach(d => osc(i % 2 ? 'triangle' : 'sawtooth', f, t0 + 0.1, 6, l, d)),
    );
    const r = osc('sine', 220, t0 + 1.1, 1.35, env(t0 + 1.1, 1.1, 0.1, 0.15, 0.3));
    r.frequency.exponentialRampToValueAtTime(1760, t0 + 2.4);
    noise(t0 + 1.2, 1.2, env(t0 + 1.2, 1.05, 0.05, 0.1, 0.4), 600, 7000, 1);
    const h = t0 + 2.4;
    osc('sine', 92, h, 1.8, env(h, 0.004, 0.2, 1.5, 1)).frequency.exponentialRampToValueAtTime(30, h + 1);
    noise(h, 1.4, env(h, 0.004, 0.1, 1.2, 0.6), 2600, 120, 0.6);
    for (let i = 0; i < 22; i++) {
      const a = h + 0.05 + Math.random() * 1.5;
      osc(
        'sine',
        [1174.7, 1396.9, 1760, 2349.3][i % 4] * (1 + (Math.random() - 0.5) * 0.01),
        a,
        0.5,
        env(a, 0.002, 0.02, 0.45, 0.06),
      );
    }
    const m = t0 + 4;
    for (let i = 0; i < 12; i++)
      noise(m + i * 0.06, 0.08, env(m + i * 0.06, 0.002, 0.02, 0.06, 0.3), 1200 + i * 120, 500, 3);
    [
      [0, 293.7],
      [0.22, 440],
      [0.44, 587.3],
      [0.7, 698.5],
    ].forEach(([d, f]) => {
      const a = m + d;
      osc('triangle', f, a, 1.6, env(a, 0.006, 0.1, 1.4, 0.26));
      osc('sine', f * 2.01, a, 1, env(a, 0.004, 0.05, 0.9, 0.09));
    });
    osc('sine', 73.4, m, 2.1, env(m, 0.02, 0.8, 1.2, 0.6));
  },
});
