// ==== INDUSTRIA 2 paketi (oyunlar/Ind.cs ile ayni komut adlari)
paket({
  id: 'ind',
  pal: [
    '#F0703C',
    '#1A0A03',
    'linear-gradient(#0F1D2300,#0B1418EC 60%)',
    '#FFF0E4',
    'Bahnschrift,"DIN Alternate","Arial Narrow",sans-serif',
    '88%',
  ],
  cart: ['#9FB4B8', '#1A2A2E'],
  tur: ['nis', 'kor'],
  introMs: 6100,
  titleMs: 4550,
  scene: indScene,
  css: '--bg:#0B1418;--card:#142127;--card2:#1D2E36;--hover:#283D47;--line:#2A3E47;--ink:#EEF5F6;--mute:#9DB3BA;--hot:#F0703C;--hot2:#FF8C5A;--onhot:#1A0A03;--rust:#6FB3C4;--field:#070E11;--track:#2E444E;--knob:#E6EFF1;--tile:linear-gradient(100deg,#6A2D16,#1C2D35);--tilemute:#F3C2AA;--hero:#0B1418;--herocap:#BCD0D6;--navbg:#101B20;--disp:Bahnschrift,"DIN Alternate","Arial Narrow",sans-serif;--st:88%;--bar:#F0703C',
  cssc: '--cf:Bahnschrift,"DIN Condensed","Arial Narrow",sans-serif;--cs:82%;--ci:#FFF3E6;--cl:.1em;--csh:0 2px 22px #0008',
  texts: {
    n_jrun: ['Hileler', 'Cheats', 'Cheats'],
    n_jmov: ['Hareket', 'Movement', 'Beweging'],
    jgod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    jgodd: ['Tek darbe bile öldürmez', 'Not even a big hit kills you', 'Zelfs een zware klap doodt je niet'],
    jene: ['Sınırsız enerji', 'Unlimited energy', 'Onbeperkte energie'],
    jened: ['Durmadan koşabilirsin', 'Sprint without stopping', 'Ren zonder te stoppen'],
    jfue: ['Fener hep yanar', 'Endless lantern', 'Eindeloze lantaarn'],
    jfued: ['Fenerin yakıtı azalmaz', 'Lantern fuel never runs low', 'De brandstof raakt niet op'],
    jmag: ['Şarjör hiç bitmez', 'Endless magazine', 'Eindeloos magazijn'],
    jmagd: [
      'Silahını bir kez doldur, hep dolu kalsın',
      'Reload once and it stays full',
      'Herlaad één keer, blijft vol',
    ],
    jinv: ['Görünmezlik', 'Invisibility', 'Onzichtbaar'],
    jinvd: ['Düşmanlar seni yok sayar', 'Enemies ignore you', 'Vijanden negeren je'],
    jone: ['Tek vuruş', 'One-hit kills', 'Eén klap'],
    joned: ['Düşmanlar ilk darbede düşer', 'Enemies fall on the first hit', 'Vijanden vallen bij de eerste klap'],
    j_pet: ['Petrikor', 'Petrichor', 'Petrichor'],
    j_en: ['Enerji', 'Energy', 'Energie'],
    j_bat: ['Pil', 'Batteries', 'Batterijen'],
    j_via: ['Şifa şişesi', 'Health vials', 'Flesjes'],
    jheal: ['İyileş', 'Heal', 'Genezen'],
    jammo: ['Mermi', 'Ammo', 'Munitie'],
    jammod: ['Beş mermi türünün hepsine eklenir.', 'Added to all five ammo types.', 'Voor alle vijf soorten munitie.'],
    jpet: ['Petrikor', 'Petrichor', 'Petrichor'],
    jpetd: ['Geliştirmelerde harca.', 'Spend it on upgrades.', 'Geef het uit aan upgrades.'],
    jbat: ['Pil', 'Batteries', 'Batterijen'],
    jbatd: [
      'Pil isteyen yerlerde kullan.',
      'Use them wherever batteries are needed.',
      'Gebruik ze waar batterijen nodig zijn.',
    ],
    jvia: ['Şifa şişesi', 'Health vials', 'Geneesflesjes'],
    jviad: ['Canın azalınca kullan.', 'Use one when your health is low.', 'Gebruik er een als je weinig leven hebt.'],
    j_mat: ['Üretim malzemeleri', 'Crafting materials', 'Materialen'],
    j_matd: [
      'Metal, barut, elektronik, kumaş ve kimyasal tamamlanır.',
      'Fills up metal, gunpowder, electronics, fabric and chemicals.',
      'Vult metaal, buskruit, elektronica, stof en chemicaliën aan.',
    ],
    jmat: ['Hepsini doldur', 'Fill everything', 'Alles vullen'],
    j_pos: ['Konum', 'Location', 'Locatie'],
    j_posd: [
      'Bulunduğun yeri kaydet, istediğin an dön. Aynı bölgede çalışır.',
      'Save where you stand and return any time in the same area.',
      'Sla je plek op en keer terug in hetzelfde gebied.',
    ],
    jsave: ['Konumu kaydet', 'Save location', 'Locatie opslaan'],
    jgo: ['Geri dön', 'Go back', 'Terug'],
    r_j_ammo: ['Her mermi türüne {2} eklendi', '{2} added to every ammo type', '{2} toegevoegd aan elke soort'],
  },
  icons: {
    jrun: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v5M12 16v5M3 12h5M16 12h5"/>',
    jmov: '<path d="M13 4l7 8-7 8M4 4l7 8-7 8"/>',
    jgod: I.god,
    jene: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
    jfue: '<path d="M8 8h8v11H8zM9 8a3 3 0 016 0M7 19h10v3H7zM12 11v5"/>',
    jmag: '<path d="M7 21V9l2-5h6l2 5v12zM7 12h10M7 16h10"/>',
    jinv: '<path d="M3 3l18 18M10 5.200A10 10 0 0122 12a13 13 0 01-3 3.600M6 7a14 14 0 00-4 5s4 7 10 7a9 9 0 004-1"/>',
    jone: '<circle cx="12" cy="12" r="8"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
  },
  hero: {
    big: ['pet', 'j_pet'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['en', 'j_en', '%'],
      ['bat', 'j_bat'],
      ['via', 'j_via'],
    ],
    btn: 'jheal',
  },
  nav: [
    [
      'jrun',
      [
        {
          tiles: [
            ['jgod', 'Num 1'],
            ['jene', 'Num 2'],
            ['jfue', 'Num 3'],
            ['jmag', 'Num 4'],
            ['jinv', 'Num 5'],
            ['jone', 'Num 6'],
          ],
        },
        { add: 'jammo', def: 50, max: 999, chips: [10, 50, 100, 250], key: 'Num 7' },
        { add: 'jpet', def: 500, max: 100000, chips: [100, 500, 2500, 10000] },
        { add: 'jbat', def: 5, max: 99, chips: [1, 5, 10, 25] },
        { add: 'jvia', def: 2, max: 20, chips: [1, 2, 5, 10] },
        { acts: 'j_mat', full: true, btns: [['jmat', 0, 'jmat', 1]] },
      ],
    ],
    [
      'jmov',
      [
        { speed: 'jspeed', vals: [50, 100, 125, 150, 200, 300] },
        { speed: 'jgame', vals: [50, 75, 100, 150, 200], title: 'p_gspd', f: 'gspeed' },
        {
          acts: 'j_pos',
          full: true,
          btns: [
            ['jsave', 0, 'jsave'],
            ['jgo', 0, 'jgo', 1],
          ],
          key: 'Num 9',
        },
      ],
    ],
  ],
  hk: ['jgod', 'jene', 'jfue', 'jmag', 'jinv', 'jone', 'add:jammo', 'jheal', 'act:jgo'],
  // kar ruzgari, role tikirtilari, trafo ugultusu yukselir; kapi acilir, beyaz patlama, makine akoru
  sound({ t0, env, osc, noise, c }) {
    noise(t0, 4, env(t0, 0.6, 2.6, 0.8, 0.2), 520, 980, 0.7);
    [50, 100, 150, 200].forEach((f, i) =>
      osc(i % 2 ? 'square' : 'sawtooth', f, t0, 4, env(t0, 2.2, 1.5, 0.3, [0.2, 0.05, 0.035, 0.02][i])),
    );
    for (let i = 0; i < 16; i++) {
      const a = t0 + 0.35 + i * 0.09;
      noise(a, 0.04, env(a, 0.001, 0.008, 0.03, 0.5), 3600, 1400, 3);
      osc('square', 130 + 14 * i, a, 0.12, env(a, 0.002, 0.03, 0.08, 0.07));
    }
    const r = t0 + 1.8;
    [110, 164.8, 220.7].forEach((f, i) =>
      osc('sawtooth', f, r, 2.3, env(r, 2.1, 0.1, 0.1, 0.08)).frequency.exponentialRampToValueAtTime(f * 4, r + 2.25),
    );
    noise(r, 2.25, env(r, 2, 0.1, 0.15, 0.5), 260, 5200, 1.2);
    for (let i = 0; i < 14; i++) {
      const a = t0 + 1.9 + hz(i, 91) * 2;
      noise(a, 0.05, env(a, 0.001, 0.01, 0.04, 0.35), 7000, 2500, 1.5);
    }
    const b = t0 + 4.1;
    noise(b, 1.1, env(b, 0.002, 0.15, 0.9, 0.65), 5200, 90, 0.6);
    osc('sine', 88, b, 1.9, env(b, 0.003, 0.35, 1.5, 1)).frequency.exponentialRampToValueAtTime(29, b + 0.7);
    [
      [65.4, 0.12],
      [130.8, 0.09],
      [155.6, 0.08],
      [196, 0.08],
      [311.1, 0.05],
    ].forEach(([f, v]) => {
      osc('sawtooth', f, b, 2, env(b, 0.03, 0.9, 1, v * 0.6));
      osc('triangle', f * 1.004, b, 2, env(b, 0.05, 0.9, 1, v));
    });
    [0.5, 1, 1.5].forEach(x => {
      const a = b + x;
      osc('square', 55, a, 0.2, env(a, 0.002, 0.05, 0.14, 0.16));
      noise(a, 0.12, env(a, 0.001, 0.02, 0.09, 0.3), 1400, 300, 1.5);
    });
  },
});
