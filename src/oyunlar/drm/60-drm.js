// ==== DREADMOOR paketi (oyunlar/drm/*.cs ile ayni komut adlari)

// sis altinda deniz: koyu yesil gri, hastalikli sari fener, pas
const DRM_FONT = 'Sylfaen,Constantia,Cambria,serif';

paket({
  id: 'drm',
  pal: ['#D9C25A', '#17140A', 'linear-gradient(#070C0C00,#070C0CEC 60%)', '#DCE3DA', DRM_FONT, '100%'],
  cart: ['#1E302B', '#E0CE7A'],
  tur: ['aks', 'kor'],
  introMs: 6000,
  titleMs: 5250,
  scene: drmScene,
  clip: {
    i: [{ clipPath: 'inset(50% 0 50% 0)' }, { clipPath: 'inset(0% 0 0% 0)' }],
    o: [
      { opacity: 1, filter: 'none' },
      { opacity: 0, filter: 'blur(12px) brightness(.4)' },
    ],
  },
  letter: [
    { opacity: 0, transform: 'translateY(14px)', filter: 'blur(14px)' },
    { opacity: 1, transform: 'none', filter: 'blur(0)' },
  ],
  css: `--bg:#070C0C;--card:#0F1716;--card2:#16211F;--hover:#1F2E2A;--line:#24352F;--ink:#DCE3DA;--mute:#93A59C;--hot:#D9C25A;--hot2:#EBD780;--onhot:#17140A;--rust:#C0663F;--field:#050909;--track:#2C3D37;--knob:#DCE3DA;--tile:linear-gradient(100deg,#4A3420,#132420);--tilemute:#D2C3A0;--hero:#070C0C;--herocap:#B4C4BA;--navbg:#0A1211;--disp:${DRM_FONT};--st:100%;--bar:#C0663F`,
  cssc: `--cf:${DRM_FONT};--cs:100%;--ci:#E8E4C4;--cl:.16em;--csh:0 0 28px #000,0 2px 14px #000C`,
  // yedi esya turu telefonda alt satira gecer
  more: ':root[data-g=drm] h2,:root[data-g=drm] .pk .v{letter-spacing:.04em}:root[data-g=drm] #s-dinv .seg{flex-wrap:wrap;gap:3px}:root[data-g=drm] #s-dinv .seg button{flex:1 0 auto}:root[data-g=drm] #s-dinv .seg i{display:none}:root[data-g=drm] #s-dinv .seg button.on{background:var(--hot);color:var(--onhot)}',
  texts: {
    n_dsur: ['Hayatta kal', 'Survival', 'Overleven'],
    n_dsea: ['Tekne', 'Boat', 'Boot'],
    n_dinv: ['Eşya', 'Items', 'Items'],
    n_dpos: ['Işınlan', 'Teleport', 'Teleport'],
    dm_cash: ['Para', 'Money', 'Geld'],
    dm_fuel: ['Yakıt', 'Fuel', 'Brandstof'],
    dm_hull: ['Gövde', 'Hull', 'Romp'],
    dm_oxy: ['Hava', 'Air', 'Lucht'],
    dm_rad: ['Radyasyon', 'Radiation', 'Straling'],
    drheal: ['İyileş', 'Heal', 'Genezen'],
    drgod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    drgodd: ['Sen hasar almazsın. Tekneyi korumaz.', 'Protects you, not the boat.', 'Beschermt jou, niet de boot.'],
    drsta: ['Sınırsız enerji', 'Unlimited stamina', 'Onbeperkte uithouding'],
    drstad: ['Koş, hiç yorulma.', 'Run without getting tired.', 'Ren zonder moe te worden.'],
    droxy: ['Sınırsız hava', 'Endless air', 'Eindeloze lucht'],
    droxyd: [
      'Dalarken hava bitmez. Yüzeyde süre sınırı olmadan yüzersin.',
      'Air never runs out while diving. Swim at the surface with no time limit.',
      'Lucht raakt niet op bij het duiken. Aan de oppervlakte zwem je zonder tijdslimiet.',
    ],
    drrad: ['Radyasyon yok', 'No radiation', 'Geen straling'],
    drradd: ['Radyasyon hep sıfırda kalır.', 'Radiation stays at zero.', 'Straling blijft op nul.'],
    drhull: ['Sağlam tekne', 'Unbreakable boat', 'Onbreekbare boot'],
    drhulld: ['Gövde ve motor sağlam kalır.', 'Hull and engine stay whole.', 'Romp en motor blijven heel.'],
    drfuel: ['Yakıt bitmez', 'Endless fuel', 'Eindeloze brandstof'],
    drfueld: ['Teknenin yakıtı azalmaz.', 'The boat never uses up fuel.', 'De boot verbruikt geen brandstof.'],
    drten: ['Misina kopmaz', 'Line never snaps', 'Lijn breekt niet'],
    drtend: [
      'Misina gerilmez, bu yüzden kopmaz.',
      'The line does not get tight, so it does not snap.',
      'De lijn komt niet strak te staan en breekt dus niet.',
    ],
    dm_speed: ['Hareket hızı', 'Movement speed', 'Loopsnelheid'],
    dm_jump: ['Zıplama', 'Jump height', 'Sprong'],
    dm_boat: ['Tekne hızı', 'Boat speed', 'Botsnelheid'],
    dm_care: ['Tekne bakımı', 'Boat care', 'Bootonderhoud'],
    dm_cared: ['Teknen yakınında olmalı.', 'Your boat has to be nearby.', 'Je boot moet in de buurt zijn.'],
    drrepair: ['Her şeyi onar', 'Repair everything', 'Alles repareren'],
    drrefuel: ['Depoyu doldur', 'Fill the tank', 'Tank vullen'],
    drmoney: ['Para', 'Money', 'Geld'],
    drmoneyd: ['Parana eklenir.', 'Added to your money.', 'Wordt aan je geld toegevoegd.'],
    drimp: ['Geliştirme kaynakları', 'Upgrade resources', 'Upgrademateriaal'],
    drimpd: [
      'Geliştirmede kullanılan her kaynaktan bu kadar ekler.',
      'Adds this many of each resource used for upgrades.',
      'Voegt zoveel toe van elk materiaal voor upgrades.',
    ],
    drmat: ['Eşya', 'Item', 'Item'],
    dm_note: ['Eşya envanterine eklenir.', 'The item goes to your inventory.', 'Het item gaat naar je inventaris.'],
    dm_k_mat: ['Malzeme', 'Materials', 'Materialen'],
    dm_k_med: ['Sağlık ve gereç', 'Medical and supplies', 'Medisch en spullen'],
    dm_k_bait: ['Yem', 'Bait', 'Aas'],
    dm_k_part: ['Balık parçası', 'Fish parts', 'Visdelen'],
    dm_k_ammo: ['Zıpkın oku', 'Harpoon ammo', 'Harpoenmunitie'],
    dm_k_gear: ['Olta takımı', 'Fishing gear', 'Visgerei'],
    dm_k_fish: ['Balık', 'Fish', 'Vis'],
    dm_pos: ['Konumlar', 'Locations', 'Locaties'],
    dm_posd: [
      'Üç yer kaydet, istediğin an dön. Yalnızca yürürken çalışır.',
      'Save three spots and return any time. Only while on foot.',
      'Sla drie plekken op en keer terug. Alleen te voet.',
    ],
    dm_s0: ['Kaydet 1', 'Save 1', 'Opslaan 1'],
    dm_s1: ['Kaydet 2', 'Save 2', 'Opslaan 2'],
    dm_s2: ['Kaydet 3', 'Save 3', 'Opslaan 3'],
    dm_g0: ['Git 1', 'Go 1', 'Ga 1'],
    dm_g1: ['Git 2', 'Go 2', 'Ga 2'],
    dm_g2: ['Git 3', 'Go 3', 'Ga 3'],
    drsave: ['Konum', 'Location', 'Locatie'],
    drgo: ['Konum', 'Location', 'Locatie'],
    r_dm_noboat: ['Yakında henüz tekne yok.', 'There is no boat nearby yet.', 'Er is nog geen boot in de buurt.'],
    r_dm_foot: ['Yalnızca yürürken çalışır.', 'Only while you are on foot.', 'Alleen als je te voet bent.'],
    r_dm_noimp: [
      'Geliştirme kaynakları okunamadı.',
      'Upgrade resources could not be read.',
      'Upgrademateriaal kon niet worden gelezen.',
    ],
  },
  icons: {
    dsur: '<circle cx="12" cy="10" r="7"/><circle cx="12" cy="10" r="3"/><path d="M5 21h14M8 16l-1 5M16 16l1 5"/>',
    dsea: '<path d="M3 15h18l-3 5H6zM8 15V9h6l2 6M11 9V4M3 22c3-2 6 2 9 0s6 2 9 0"/>',
    dinv: I.items,
    dpos: '<path d="M12 22s7-7 7-12a7 7 0 10-14 0c0 5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
    drgod: I.god,
    drsta: I.stam,
    droxy: '<rect x="8" y="7" width="8" height="15" rx="4"/><path d="M12 7V3M9 3h6M19 6h.01M20 11h.01"/>',
    drrad:
      '<circle cx="12" cy="12" r="2"/><path d="M12 3a9 9 0 017.8 4.5L15 10.5M19.8 16.5A9 9 0 0112 21l-.1-5.5M4.2 16.500A9 9 0 014.2 7.5L9 10.5"/>',
    drhull: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM8 12h8M12 8v8"/>',
    drfuel: '<path d="M5 21V4h9v17M3 21h13M5 10h9M14 8h3l2 3v7a1.500 1.500 0 01-3 0v-4h-2"/>',
    drten: '<path d="M5 3l8 9M13 12c5 2 4 9-1 9a4 4 0 01-4-4M8 17l-2 2"/>',
  },
  hero: {
    big: ['money', 'dm_cash'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['fuel', 'dm_fuel', '%'],
      ['hull', 'dm_hull', '%'],
      ['oxy', 'dm_oxy', '%'],
      ['rad', 'dm_rad', '%'],
    ],
    btn: 'drheal',
  },
  nav: [
    [
      'dsur',
      [
        {
          tiles: [
            ['drgod', 'Num 1'],
            ['drsta', 'Num 2'],
            ['droxy', 'Num 3'],
            ['drrad', 'Num 4'],
          ],
        },
        { speed: 'drspeed', vals: [100, 125, 150, 200, 300], title: 'dm_speed' },
        { speed: 'drjump', vals: [100, 150, 200, 300], title: 'dm_jump', f: 'jump' },
        { speed: 'drgame', vals: [50, 75, 100, 150, 200], title: 'p_gspd', f: 'game' },
      ],
    ],
    [
      'dsea',
      [
        {
          tiles: [
            ['drhull', 'Num 5'],
            ['drfuel', 'Num 6'],
            ['drten', 'Num 7'],
          ],
        },
        {
          acts: 'dm_care',
          full: true,
          btns: [
            ['drrepair', 0, 'drrepair', 1],
            ['drrefuel', 0, 'drrefuel'],
          ],
        },
        { speed: 'drboat', vals: [100, 125, 150, 200], title: 'dm_boat', f: 'boat' },
      ],
    ],
    [
      'dinv',
      [
        { add: 'drmoney', def: 1000, max: 100000, chips: [100, 1000, 10000, 100000], key: 'Num 8' },
        { add: 'drimp', def: 5, max: 50, chips: [1, 5, 10, 50] },
        {
          items: 'drmat',
          kinds: [
            ['mat', 'dm_k_mat', 5],
            ['med', 'dm_k_med', 3],
            ['bait', 'dm_k_bait', 5],
            ['part', 'dm_k_part', 10],
            ['ammo', 'dm_k_ammo', 10],
            ['gear', 'dm_k_gear', 1],
            ['fish', 'dm_k_fish', 1],
          ],
          note: 'dm_note',
        },
      ],
    ],
    [
      'dpos',
      [
        {
          acts: 'dm_pos',
          full: true,
          btns: [
            ['drsave', 0, 'dm_s0'],
            ['drsave', 1, 'dm_s1'],
            ['drsave', 2, 'dm_s2'],
            ['drgo', 0, 'dm_g0', 1],
            ['drgo', 1, 'dm_g1', 1],
            ['drgo', 2, 'dm_g2', 1],
          ],
        },
      ],
    ],
  ],
  hk: ['drgod', 'drsta', 'droxy', 'drrad', 'drhull', 'drfuel', 'drten', 'add:drmoney', 'drheal'],
  // ruzgar, govde gicirtisi, sis dudugu, gok gurultusu, sonar, dalis, kalp, hirilti, sakin cozum
  sound({ t0, env, osc, noise, c }) {
    const T = DRM_T,
      at = x => t0 + x;
    const lowpass = (f, to) => {
      const l = c.createBiquadFilter();
      l.type = 'lowpass';
      l.frequency.value = f;
      l.connect(to);
      return l;
    };
    // frekansi kayan tek nota
    const note = (type, f, f2, x, len, vol, attack = 0.005, hold = 0.02) => {
      const a = at(x),
        o = osc(type, f, a, len, env(a, attack, hold, len - attack - hold - 0.02, vol));
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + len * 0.8);
    };
    const wind = (x, len, f0, f1, vol) =>
      noise(at(x), len, env(at(x), len * 0.4, len * 0.2, len * 0.38, vol), f0, f1, 0.8);
    const creak = (x, f) => {
      for (let i = 0; i < 14; i++) {
        const a = at(x + i * 0.028 + 0.008 * hz(i, 2));
        noise(a, 0.025, env(a, 0.001, 0.004, 0.018, 0.1 + 0.08 * hz(i, 3)), f + i * 24, f, 18);
      }
    };
    const horn = (x, len) => {
      const a = at(x),
        g = lowpass(360, env(a, 0.18, len - 0.55, 0.35, 0.2));
      [73.4, 73.9, 110.4].forEach(f => osc('sawtooth', f, a, len, g));
    };
    const thunder = (x, vol) => {
      noise(at(x), 0.25, env(at(x), 0.004, 0.02, 0.2, vol * 0.6), 2400, 500, 0.7);
      noise(at(x + 0.05), 1.3, env(at(x + 0.05), 0.04, 0.2, 1.0, vol), 190, 55, 0.6);
      note('sine', 62, 30, x + 0.04, 0.9, vol * 0.5, 0.01, 0.1);
    };
    const thump = (x, vol) => {
      note('sine', 74, 38, x, 0.22, vol, 0.004, 0.02);
      note('sine', 60, 34, x + 0.14, 0.2, vol * 0.7, 0.004, 0.02);
    };
    wind(0, 2.6, 380, 640, 0.22);
    wind(0.9, 1.7, 900, 420, 0.07);
    noise(at(0), 2.4, env(at(0), 0.5, 1.2, 0.6, 0.07), 5200, 4300, 0.5);
    creak(0.1, 380);
    creak(1.15, 300);
    horn(T.horn, 1.3);
    thunder(T.bolt1, 0.45);
    thunder(T.bolt2, 0.7);
    // dev golge
    note('sine', 41, 33, T.bolt2 + 0.05, 0.9, 0.35, 0.2, 0.2);
    // sonar ve yankilari
    [
      [0, 0.22],
      [0.34, 0.09],
      [0.68, 0.04],
    ].forEach(([d, v]) => note('sine', 1180, 1150, T.ping + d, 0.6, v, 0.004, 0.03));
    // dalis: su sesi, kabarciklar, derinlik ugultusu
    noise(at(T.dive + 0.15), 1.4, env(at(T.dive + 0.15), 0.15, 0.3, 0.9, 0.3), 1300, 110, 0.7);
    [0.3, 0.42, 0.58, 0.8, 1.05].forEach((d, i) =>
      note('sine', 300 + 260 * hz(i, 3), 900 + 300 * hz(i, 4), T.dive + d, 0.11, 0.09, 0.003, 0.01),
    );
    note('sine', 48, 36, T.dive + 0.2, 3.0, 0.3, 0.7, 0.8);
    [3.0, 3.5, 4.0].forEach((x, i) => thump(x, 0.45 + i * 0.1));
    // hirilti: goz acilirken titreyen alcak ses
    const g = T.eye + 0.1,
      body = env(at(g), 0.5, 0.35, 0.5, 0.24),
      tremble = c.createGain(),
      lfo = c.createOscillator(),
      depth = c.createGain();
    tremble.gain.value = 0.7;
    tremble.connect(body);
    lfo.frequency.value = 21;
    depth.gain.value = 0.3;
    lfo.connect(depth).connect(tremble.gain);
    lfo.start(at(g));
    lfo.stop(at(g + 1.4));
    const throat = lowpass(260, tremble);
    [41, 43.6, 82.7].forEach(f =>
      osc('sawtooth', f, at(g), 1.4, throat).frequency.linearRampToValueAtTime(f * 0.8, at(g + 1.3)),
    );
    noise(at(T.slit), 0.35, env(at(T.slit), 0.01, 0.04, 0.28, 0.14), 900, 240, 2);
    // gecis
    noise(at(T.through), 0.75, env(at(T.through), 0.6, 0.02, 0.12, 0.3), 160, 2400, 0.9);
    // cozum: sis, uzak duduk, yumusak akor ve can samandirasi
    wind(T.calm - 0.2, 2.4, 300, 420, 0.12);
    [146.83, 220, 293.66, 349.23, 440].forEach((f, i) =>
      note('triangle', f, 0, T.calm + i * 0.05, 2.0, 0.08, 0.3, 0.4),
    );
    note('sine', 73.4, 0, T.calm, 2.0, 0.3, 0.1, 0.5);
    [
      [0.25, 880],
      [0.75, 659.25],
    ].forEach(([d, f]) => {
      note('sine', f, 0, T.calm + d, 1.1, 0.1, 0.003, 0.02);
      note('sine', f * 2.76, 0, T.calm + d, 0.5, 0.03, 0.003, 0.01);
    });
  },
});
