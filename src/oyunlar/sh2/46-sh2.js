// ==== Silent Hill 2 paketi (oyunlar/Sh2.cs ile ayni komut adlari)
paket({
  id: 'sh2',
  pal: [
    '#C9583A',
    '#FFF4EE',
    'linear-gradient(#2A302F00,#1E2322EC 60%)',
    '#F0F1EC',
    'Georgia,"Times New Roman",serif',
    '100%',
  ],
  cart: ['#5C6563', '#EDEFEA'],
  tur: ['kor'],
  introMs: 6400,
  titleMs: 4800,
  scene: sh2Scene,
  css: '--bg:#151817;--card:#1F2422;--card2:#2B312F;--hover:#37403D;--line:#38403D;--ink:#ECEEE9;--mute:#A3ADA8;--hot:#C9583A;--hot2:#DD7350;--onhot:#FFF4EE;--rust:#8A4A34;--field:#0F1211;--track:#3C4542;--knob:#D7DCD6;--tile:linear-gradient(100deg,#55291D,#2A2422);--tilemute:#DDB8AA;--hero:#1B1F1F;--herocap:#C3CBC6;--navbg:#1A1E1D;--disp:Georgia,"Times New Roman",serif;--st:100%;--bar:#C9583A',
  cssc: '--cf:Georgia,"Times New Roman",serif;--cs:100%;--ci:#F3F4EF;--cl:.06em;--csh:0 0 34px #000A,0 2px 22px #000C',
  texts: {
    n_hrun: ['Hileler', 'Cheats', 'Cheats'],
    n_hitm: ['Eşya', 'Items', 'Items'],
    n_hmov: ['Hareket', 'Movement', 'Beweging'],
    hgod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    hgodd: ['Hiçbir darbe öldürmez', 'No hit can kill you', 'Geen klap is dodelijk'],
    hammo: ['Sınırsız mermi', 'Unlimited ammo', 'Onbeperkte munitie'],
    hammod: ['Şarjör hiç boşalmaz', 'The magazine never empties', 'Het magazijn raakt nooit leeg'],
    hone: ['Tek vuruş', 'One-hit kills', 'Eén klap'],
    honed: ['Boss savaşlarında kapat', 'Turn it off for boss fights', 'Zet uit bij eindbazen'],
    hfrz: ['Düşmanları dondur', 'Freeze enemies', 'Vijanden bevriezen'],
    hfrzd: ['Yaratıklar yerinde kalır', 'Creatures stop moving', 'Wezens bewegen niet meer'],
    hmed: ['İlaç bitmez', 'Unlimited healing', 'Onbeperkt genezen'],
    hmedd: [
      'Elindeki içecek ve şırınga azalmaz',
      'Health drinks and syringes never run out',
      'Drankjes en spuiten raken niet op',
    ],
    h_hg: ['Tabanca', 'Handgun', 'Pistool'],
    h_sg: ['Pompalı', 'Shotgun', 'Shotgun'],
    h_rf: ['Tüfek', 'Rifle', 'Geweer'],
    h_dr: ['İçecek', 'Drinks', 'Drankjes'],
    h_sy: ['Şırınga', 'Syringes', 'Spuiten'],
    h_am: ['Tabanca mermisi', 'Handgun ammo', 'Pistoolkogels'],
    hheal: ['İyileş', 'Heal', 'Genezen'],
    hbul: ['Tabanca mermisi', 'Handgun ammo', 'Pistoolkogels'],
    hdrink: ['Sağlık içeceği', 'Health drink', 'Gezondheidsdrank'],
    hsyr: ['Şırınga', 'Syringe', 'Spuit'],
    e_ammo: ['Mermi', 'Ammo', 'Munitie'],
    e_heal: ['İyileştirici', 'Healing', 'Genezing'],
    e_gun: ['Silah', 'Gun', 'Vuurwapen'],
    e_melee: ['Yakın dövüş', 'Melee', 'Melee'],
    h_k1: ['Mermi', 'Ammo', 'Munitie'],
    h_k2: ['İlaç', 'Healing', 'Genezing'],
    h_k3: ['Silah', 'Weapons', 'Wapens'],
    h_note: [
      'Silahları hikâyede bulmadan eklemek oyunun akışını bozabilir. Önce oyunu kaydet.',
      'Adding weapons before the story gives them can break progress. Save first.',
      'Wapens toevoegen vóór het verhaal ze geeft kan problemen geven. Sla eerst op.',
    ],
    h_pos: ['Konum', 'Location', 'Locatie'],
    h_posd: [
      'Bulunduğun yeri kaydet, istediğin an dön. Aynı bölgede çalışır.',
      'Save where you stand and return any time in the same area.',
      'Sla je plek op en keer terug in hetzelfde gebied.',
    ],
    hsave: ['Konumu kaydet', 'Save location', 'Locatie opslaan'],
    hgo: ['Geri dön', 'Go back', 'Terug'],
  },
  icons: {
    hrun: '<path d="M3 12h4l2-6 4 12 2-6h6"/>',
    hitm: I.items,
    hmov: '<path d="M13 4l7 8-7 8M4 4l7 8-7 8"/>',
    hgod: I.god,
    hammo: I.ammo,
    hone: '<circle cx="12" cy="12" r="8"/><path d="M12 2v6M12 16v6M2 12h6M16 12h6"/>',
    hfrz: '<path d="M12 2v20M3.500 7l17 10M20.500 7l-17 10"/>',
    hmed: '<path d="M14 4l6 6M17 7l-9 9-4 4M12 6l6 6M10 10l4 4"/>',
  },
  hero: {
    big: ['n0', 'h_am'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['n1', 'h_sg'],
      ['n2', 'h_rf'],
      ['n3', 'h_dr'],
      ['n4', 'h_sy'],
    ],
    btn: 'hheal',
  },
  nav: [
    [
      'hrun',
      [
        {
          tiles: [
            ['hgod', 'Num 1'],
            ['hammo', 'Num 2'],
            ['hone', 'Num 3'],
            ['hfrz', 'Num 4'],
            ['hmed', 'Num 5'],
          ],
        },
        { add: 'hbul', def: 30, max: 200, chips: [10, 30, 60, 120], key: 'Num 7', full: true },
        { add: 'hdrink', def: 5, max: 99, chips: [1, 5, 10] },
        { add: 'hsyr', def: 3, max: 99, chips: [1, 3, 10] },
      ],
    ],
    [
      'hitm',
      [
        {
          items: 'hitem',
          kinds: [
            ['mermi', 'h_k1', 30],
            ['sarf', 'h_k2', 5],
            ['silah', 'h_k3', 1],
          ],
          note: 'h_note',
        },
      ],
    ],
    [
      'hmov',
      [
        { speed: 'hspeed', vals: [50, 100, 125, 150, 200, 300] },
        { speed: 'hgame', vals: [50, 75, 100, 150, 200], title: 'p_gspd', f: 'gspeed' },
        {
          acts: 'h_pos',
          full: true,
          btns: [
            ['hsave', 0, 'hsave'],
            ['hgo', 0, 'hgo', 1],
          ],
          key: 'Num 6 / 9',
        },
      ],
    ],
  ],
  hk: ['hgod', 'hammo', 'hone', 'hfrz', 'hmed', 'act:hsave', 'add:hbul', 'hheal', 'act:hgo'],
  // ruzgar ve telsiz cizirtisi, ayak sesleri; siren yukselir, metal gicirtisi; sonra tek mandolin/piyano motifi
  sound({ t0, env, osc, noise, c }) {
    noise(t0, 6.2, env(t0, 0.8, 4.4, 1, 0.2), 420, 700, 0.5);
    for (let i = 0; i < 5; i++) {
      const a = t0 + 0.35 + i * 0.6;
      noise(a, 0.09, env(a, 0.004, 0.02, 0.06, 0.4), 900, 300, 1.2);
    }
    for (let i = 0; i < 40; i++) {
      const a = t0 + 1.2 + Math.pow(i / 40, 0.8) * 1.3;
      noise(a, 0.03, env(a, 0.001, 0.01, 0.02, 0.05 + (0.16 * i) / 40), 2500 + Math.random() * 3500, 2000, 3);
    }
    const s = t0 + 1.5,
      e = env(s, 1, 1.5, 0.5, 0.3),
      f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 1500;
    f.connect(e);
    [1, 1.007, 0.502].forEach(m => {
      const o = osc('sawtooth', 160 * m, s, 3, f);
      o.frequency.linearRampToValueAtTime(520 * m, s + 1.4);
      o.frequency.linearRampToValueAtTime(470 * m, s + 2.2);
      o.frequency.linearRampToValueAtTime(210 * m, s + 3);
    });
    const h = t0 + 2.5;
    osc('sine', 58, h, 1.9, env(h, 0.01, 0.8, 1, 0.9)).frequency.exponentialRampToValueAtTime(34, h + 1.6);
    for (let i = 0; i < 4; i++) {
      const a = h + 0.2 + i * 0.4;
      noise(a, 0.34, env(a, 0.05, 0.1, 0.2, 0.28), 700 + i * 260, 260, 14);
      noise(a, 0.2, env(a, 0.002, 0.03, 0.15, 0.5), 150, 60, 0.8);
    }
    const m = t0 + 4.45;
    [
      [0, 329.6],
      [0.28, 392],
      [0.56, 493.9],
      [0.84, 440],
      [1.2, 392],
      [1.5, 370],
    ].forEach(([d, q]) => {
      const a = m + d;
      osc('triangle', q, a, 1.3, env(a, 0.004, 0.05, 1.2, 0.3));
      osc('sine', q * 2, a, 0.7, env(a, 0.003, 0.03, 0.6, 0.1));
      osc('triangle', q * 1.004, a + 0.05, 1.1, env(a + 0.05, 0.004, 0.05, 1, 0.14));
    });
    const l = env(m, 0.6, 1, 1.2, 0.16);
    [82.4, 123.5, 164.8].forEach(q => osc('triangle', q, m, 2.7, l));
  },
});
