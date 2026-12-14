// ==== Sin Spire paketi (oyunlar/Sin.cs ile ayni komut adlari)
paket({
  id: 'sin',
  pal: [
    '#E8436B',
    '#FFFFFF',
    'linear-gradient(#1E0A1800,#140A14EC 60%)',
    '#FFE4EA',
    '"Palatino Linotype",Constantia,Georgia,serif',
    '100%',
  ],
  cart: ['#5C1330', '#FFDCC2'],
  tur: ['aks', 'kor'],
  introMs: 6200,
  titleMs: 4550,
  scene: sinScene,
  css: '--bg:#140A14;--card:#221320;--card2:#301B2D;--hover:#3E243A;--line:#422A3E;--ink:#FCEFF2;--mute:#C3A5B2;--hot:#D42F5A;--hot2:#E9486F;--onhot:#FFFFFF;--rust:#E8A23E;--field:#0D060D;--track:#4A3045;--knob:#FBEDEF;--tile:linear-gradient(100deg,#661532,#2C1828);--tilemute:#F1B9C6;--hero:#140A14;--herocap:#DDBFC9;--navbg:#1B0F1A;--disp:"Palatino Linotype",Constantia,Georgia,serif;--st:100%;--bar:#D42F5A',
  cssc: '--cf:"Old English Text MT","Palatino Linotype",Georgia,serif;--cs:100%;--ci:#FFE9D6;--cl:.02em;--csh:0 0 30px #E8436B90,0 2px 24px #000',
  texts: {
    n_frun: ['Hileler', 'Cheats', 'Cheats'],
    n_fmov: ['Hareket', 'Movement', 'Beweging'],
    fgod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    fgodd: ['Can dolu kalır, hasar işlemez', 'Health stays full, no damage', 'Leven blijft vol, geen schade'],
    fsta: ['Sınırsız dayanıklılık', 'Unlimited stamina', 'Onbeperkte conditie'],
    fstad: ['Koş, vur, blokla', 'Run, hit and block', 'Ren, sla en blokkeer'],
    fsan: ['Akıl sağlığı dolu', 'Full sanity', 'Volledig verstand'],
    fsand: ['Karanlık seni etkilemez', 'The dark cannot touch you', 'Het duister raakt je niet'],
    fmag: ['Şarjör hiç bitmez', 'Endless magazine', 'Eindeloos magazijn'],
    fmagd: ['Elindeki silah hep dolu', 'Your weapon stays loaded', 'Je wapen blijft geladen'],
    fdur: ['Silah yıpranmaz', 'No weapon wear', 'Geen slijtage'],
    fdurd: ['Elindeki silah kırılmaz', 'Your weapon never breaks', 'Je wapen breekt nooit'],
    fone: ['Tek vuruş', 'One-hit kills', 'Eén klap'],
    foned: ['Düşmanlar ilk darbede düşer', 'Enemies fall on the first hit', 'Vijanden vallen bij de eerste klap'],
    f_mon: ['Para', 'Money', 'Geld'],
    f_sta: ['Dayanıklılık', 'Stamina', 'Conditie'],
    f_san: ['Akıl sağlığı', 'Sanity', 'Verstand'],
    f_skl: ['Yetenek puanı', 'Skill points', 'Skillpunten'],
    fheal: ['Yenile', 'Restore', 'Herstel'],
    fmon: ['Para', 'Money', 'Geld'],
    fmond: ['Dükkânda harca.', 'Spend it in the shop.', 'Geef het uit in de winkel.'],
    fskl: ['Yetenek puanı', 'Skill points', 'Vaardigheidspunten'],
    fskld: ['Yetenek menüsünde harcanır.', 'Spend them in the skill menu.', 'Geef ze uit in het vaardigheidsmenu.'],
    fammo: ['Yedek mermi', 'Reserve ammo', 'Reservemunitie'],
    fammod: [
      'Taşıdığın her mermi türüne eklenir.',
      'Added to every ammo type you carry.',
      'Voor elk soort munitie dat je draagt.',
    ],
    fkey: ['Anahtarlar', 'Keys', 'Sleutels'],
    fkeyd: ['Gümüş ve altın anahtar eklenir.', 'Adds silver and gold keys.', 'Voegt zilveren en gouden sleutels toe.'],
    f_pos: ['Konum', 'Location', 'Locatie'],
    f_posd: [
      'Bulunduğun yeri kaydet, istediğin an dön. Aynı bölgede çalışır.',
      'Save where you stand and return any time in the same area.',
      'Sla je plek op en keer terug in hetzelfde gebied.',
    ],
    fsave: ['Konumu kaydet', 'Save location', 'Locatie opslaan'],
    fgo: ['Geri dön', 'Go back', 'Terug'],
    r_f_ammo: ['{2} mermi türüne eklendi', 'Added to {2} ammo types', 'Toegevoegd aan {2} soorten munitie'],
    r_f_noammo: ['Önce mermili bir silah al', 'Pick up a gun with ammo first', 'Pak eerst een vuurwapen'],
  },
  icons: {
    frun: '<path d="M12 2l2 7h-4zM8 22V12l4-4 4 4v10zM12 14v5"/>',
    fmov: '<path d="M13 4l7 8-7 8M4 4l7 8-7 8"/>',
    fgod: I.god,
    fsta: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
    fsan: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    fmag: '<path d="M7 21V9l2-5h6l2 5v12zM7 12h10M7 16h10"/>',
    fdur: '<path d="M14 3l7 7-3 3-7-7zM11 9l-8 8 4 4 8-8"/>',
    fone: '<circle cx="12" cy="12" r="8"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
  },
  hero: {
    big: ['mon', 'f_mon'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['sta', 'f_sta', '%'],
      ['san', 'f_san', '%'],
      ['skl', 'f_skl'],
    ],
    btn: 'fheal',
  },
  nav: [
    [
      'frun',
      [
        {
          tiles: [
            ['fgod', 'Num 1'],
            ['fsta', 'Num 2'],
            ['fsan', 'Num 3'],
            ['fmag', 'Num 4'],
            ['fdur', 'Num 5'],
            ['fone', 'Num 6'],
          ],
        },
        { add: 'fmon', def: 500, max: 100000, chips: [100, 500, 2500, 10000], key: 'Num 7' },
        { add: 'fammo', def: 50, max: 500, chips: [10, 50, 100, 250] },
        { add: 'fskl', def: 3, max: 50, chips: [1, 3, 5, 10] },
        { add: 'fkey', def: 1, max: 20, chips: [1, 3, 5, 10] },
      ],
    ],
    [
      'fmov',
      [
        { speed: 'fspeed', vals: [50, 100, 125, 150, 200, 300] },
        { speed: 'fgame', vals: [50, 75, 100, 150, 200], title: 'p_gspd', f: 'gspeed' },
        {
          acts: 'f_pos',
          full: true,
          btns: [
            ['fsave', 0, 'fsave'],
            ['fgo', 0, 'fgo', 1],
          ],
          key: 'Num 9',
        },
      ],
    ],
  ],
  hk: ['fgod', 'fsta', 'fsan', 'fmag', 'fdur', 'fone', 'add:fmon', 'fheal', 'act:fgo'],
  // kilise orgu, yagmur ve gok gurultusu; pencereye girerken yukselen org, can sesi
  sound({ t0, env, osc, noise, c }) {
    noise(t0, 4.2, env(t0, 0.5, 3, 0.6, 0.16), 5200, 4200, 0.5);
    const org = (f, a, d, v) =>
      [1, 2, 3, 4].forEach((h, i) =>
        osc(i ? 'sine' : 'triangle', f * h, a, d, env(a, 0.06, d * 0.6, d * 0.35, v / (1 + i * 1.3))),
      );
    [
      [73.4, 0],
      [110, 0.02],
      [174.6, 0.04],
    ].forEach(([f, d]) => org(f, t0 + 0.15 + d, 1.5, 0.13));
    [
      [69.3, 0],
      [110, 0],
      [164.8, 0],
    ].forEach(([f]) => org(f, t0 + 1.55, 1.3, 0.14));
    [
      [58.3, 0],
      [116.5, 0],
      [146.8, 0],
      [233, 0],
    ].forEach(([f]) => org(f, t0 + 2.75, 1.5, 0.14));
    [0.95, 2.1].forEach((x, i) => {
      const a = t0 + x;
      noise(a, 0.16, env(a, 0.001, 0.03, 0.12, 0.75), 6000, 900, 0.6);
      noise(a + 0.1, 1.5, env(a + 0.1, 0.02, 0.3, 1.1, 0.75), 420, 60, 0.7);
      osc('sine', 60, a + 0.1, 1.2, env(a + 0.1, 0.01, 0.3, 0.85, 0.5)).frequency.exponentialRampToValueAtTime(
        28,
        a + 1,
      );
    });
    const r = t0 + 3;
    noise(r, 1.1, env(r, 1, 0.04, 0.06, 0.45), 400, 6500, 1);
    const b = t0 + 4.1;
    [146.8, 174.6, 220, 293.7, 440].forEach((f, i) => org(f, b, 1.9, 0.1 - 0.012 * i));
    org(73.4, b, 2, 0.2);
    noise(b, 0.7, env(b, 0.003, 0.1, 0.6, 0.4), 3000, 200, 0.7);
    [
      [293.7, 1],
      [704, 0.55],
      [880, 0.42],
      [1230, 0.3],
      [1760, 0.18],
    ].forEach(([f, v]) => osc('sine', f, b, 2.1, env(b, 0.002, 0.15, 1.9, 0.26 * v)));
  },
});
