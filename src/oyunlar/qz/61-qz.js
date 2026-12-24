// ==== Quarantine Zone: The Last Check paketi (oyunlar/qz/*.cs ile ayni komut adlari)
paket({
  id: 'qz',
  pal: [
    '#F2B705',
    '#1C1602',
    'linear-gradient(#14160F00,#14160FEC 60%)',
    '#ECEBDD',
    'Impact,Haettenschweiler,"Franklin Gothic Demi Cond",sans-serif',
    '100%',
  ],
  cart: ['#4A5236', '#F2E7B8'],
  tur: ['sim', 'kor'],
  introMs: 6600,
  titleMs: 4800,
  scene: qzScene,
  clip: {
    i: [{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)' }],
    o: [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: 'translateY(-7%)' },
    ],
  },
  // muhur gibi iner
  letter: [
    { opacity: 0, transform: 'scale(2.1)' },
    { opacity: 1, transform: 'scale(.94)', offset: 0.6 },
    { opacity: 1, transform: 'none' },
  ],
  css: '--bg:#14160F;--card:#1F2218;--card2:#2A2E20;--hover:#363B29;--line:#3C4230;--ink:#ECEBDD;--mute:#A7AB93;--hot:#F2B705;--hot2:#FFD04A;--onhot:#1C1602;--rust:#E0503F;--field:#0D0F0A;--track:#454B37;--knob:#ECEBDD;--tile:linear-gradient(100deg,#5A4A0E,#2A2E20);--tilemute:#EAD9A0;--hero:#14160F;--herocap:#CBCFB8;--navbg:#181B12;--disp:Impact,Haettenschweiler,"Franklin Gothic Demi Cond",sans-serif;--st:100%;--bar:#8FF2FF',
  cssc: '--cf:Impact,Haettenschweiler,"Franklin Gothic Demi Cond",sans-serif;--cs:100%;--ci:#F2E7B8;--cl:.05em;--csh:0 3px 0 #0B0D07,0 6px 26px #000C',
  // Impact tek kalinliktadir: yapay kalinlastirma olmasin; altta canli inceleme panelinin stili
  more: [
    ':root[data-g=qz] h2,:root[data-g=qz] .pk .v,:root[data-g=qz] .pks b,.c-qz #ct{font-weight:400}',
    ':root[data-g=qz] h2,:root[data-g=qz] .pks b{letter-spacing:.03em}',
    '.c-qz #ct{font-size:clamp(34px,7vw,88px);text-wrap:balance}',
    '.qzp{margin-bottom:12px;--v:var(--mute)}',
    '.qzp[data-k="1"]{--v:#6EE787}.qzp[data-k="2"]{--v:#F2B705}.qzp[data-k="3"]{--v:#FF5A48}',
    '.qzp-h{display:flex;justify-content:space-between;align-items:center;gap:6px 14px;flex-wrap:wrap}',
    '.qzp-h h2{margin:0}',
    '.qzp-inf{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--mute)}',
    '.qzp-inf b{font:400 24px/1 var(--disp);color:var(--ink);min-width:1.4em;text-align:right}',
    '.qzp-inf.hot b{color:#FF5A48}',
    '.qzp-b{display:flex;align-items:center;gap:18px;margin-top:12px;padding:14px 18px;border-radius:12px;background:var(--field);box-shadow:inset 6px 0 0 var(--v),inset 0 0 0 1px var(--line);transition:box-shadow .25s}',
    '.qzp-ic{flex:none;width:72px;height:72px;color:var(--v)}',
    '.qzp-ic svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}',
    '.qzp-t{flex:1;min-width:0}',
    '.qzp-w{display:block;font:400 38px/1.05 var(--disp);letter-spacing:.04em;color:var(--v);overflow-wrap:anywhere}',
    '.qzp[data-k="0"] .qzp-w{color:var(--ink)}',
    '.qzp-s{display:block;font-size:13px;color:var(--mute)}',
    '.qzp-m{display:flex;align-items:center;gap:6px 12px;flex-wrap:wrap;margin-top:8px;font-size:13px;min-height:18px}',
    '.qzp-p{display:flex;gap:4px}',
    '.qzp-p i{width:18px;height:8px;border-radius:2px;background:var(--track)}',
    '.qzp-p i.on{background:var(--v)}',
    '.qz-low{margin:10px 0 0!important}',
    '.qz-low.hot{color:#FFD04A!important}',
    '@media(max-width:759px){.qzp-b{gap:12px;padding:12px 12px 12px 16px}.qzp-ic{width:52px;height:52px}.qzp-w{font-size:28px}}',
  ].join(''),
  texts: {
    n_qchk: ['Kontrol', 'Checkpoint', 'Controlepost'],
    n_qbas: ['Üs', 'Base', 'Basis'],
    n_qdef: ['Savunma', 'Defence', 'Verdediging'],
    q_money: ['Para', 'Money', 'Geld'],
    q_syr: ['Şırınga', 'Syringes', 'Spuiten'],
    q_rp: ['Araştırma puanı', 'Research points', 'Onderzoekspunten'],
    qheal: ['İyileş', 'Heal', 'Genezen'],

    qz_live: ['Önündeki kişi', 'Person in front of you', 'Persoon voor je'],
    qz_inf: ['bölgede enfekte', 'infected in the zone', 'besmet in de zone'],
    qz_off: ['Oyun bekleniyor', 'Waiting for the game', 'Wachten op het spel'],
    qz_offd: [
      'Oyun açılınca sonuç burada görünür.',
      'The result shows here once the game is running.',
      'Het resultaat verschijnt hier zodra het spel draait.',
    ],
    qz_w0: ['Kimse yok', 'Nobody', 'Niemand'],
    qz_w1: ['Temiz', 'Clean', 'Schoon'],
    qz_w2: ['Hasta', 'Ill', 'Ziek'],
    qz_w3: ['Enfekte', 'Infected', 'Besmet'],
    qz_d0: ['Sıradaki kişiyi bekle.', 'Wait for the next person.', 'Wacht op de volgende persoon.'],
    qz_d1: ['Sağlıklı.', 'Healthy.', 'Gezond.'],
    qz_d2: ['Hasta ama virüs taşımıyor.', 'Ill, but not infected.', 'Ziek, maar niet besmet.'],
    qz_d3: ['Virüs taşıyor.', 'Carries the virus.', 'Draagt het virus.'],
    qz_sym: ['İşaretlenen belirti: {0} / {1}', 'Symptoms marked: {0} of {1}', 'Symptomen gemarkeerd: {0} van {1}'],
    qz_nosym: ['Belirti yok', 'No symptoms', 'Geen symptomen'],

    qmark: ['Belirtileri işaretle', 'Mark symptoms', 'Symptomen markeren'],
    qmarkd: [
      'Önündeki kişinin tüm gerçek belirtileri tablette işaretlenir.',
      'Marks all real symptoms of the person in front of you on the tablet.',
      'Markeert op de tablet alle echte symptomen van de persoon voor je.',
    ],
    qauto: ['Otomatik karar', 'Auto decision', 'Automatisch beslissen'],
    qautod: [
      'Oyun kişileri doğru yere kendisi gönderir. Sıradaki kişiden başlar.',
      'The game sends people to the right place by itself, starting with the next person.',
      'Het spel stuurt mensen zelf naar de juiste plek, vanaf de volgende persoon.',
    ],
    qshock: ['Elektroşok hazır', 'Shock always ready', 'Schok altijd klaar'],
    qshockd: ['Elektroşok için beklemezsin.', 'No waiting for the electroshock.', 'Niet wachten op de elektroschok.'],
    qsyr: ['Şırınga', 'Syringes', 'Spuiten'],
    qsyrd: ['Şırıngalarına eklenir.', 'Added to your syringes.', 'Wordt aan je spuiten toegevoegd.'],

    qres: ['Malzeme bitmez', 'Endless supplies', 'Eindeloze voorraad'],
    qresd: [
      'Üssün malzemeleri hep dolu kalır.',
      'The supplies of the base stay full.',
      'De voorraden van de basis blijven vol.',
    ],
    qturn: ['Karantinada dönüşme yok', 'No turning in quarantine', 'Niet veranderen in quarantaine'],
    qturnd: [
      'Karantinadaki insanlar zombiye dönüşmez.',
      'People in quarantine do not turn into zombies.',
      'Mensen in quarantaine veranderen niet in zombies.',
    ],
    qz_act: ['Üs işleri', 'Base jobs', 'Klussen op de basis'],
    qz_actd: ['Basınca hemen yapılır.', 'Done as soon as you press.', 'Gebeurt meteen als je drukt.'],
    qfill: ['Malzemeleri doldur', 'Fill supplies', 'Voorraad vullen'],
    qpow: ['Elektriği geri getir', 'Restore power', 'Stroom herstellen'],
    qrep: ['Tüm bölgeleri onar', 'Repair all zones', 'Alles repareren'],
    qz_low: ['Azalan malzeme: {0}', 'Supplies running low: {0}', 'Voorraden bijna op: {0}'],
    qz_lowno: ['Azalan malzeme yok.', 'No supplies are running low.', 'Geen voorraad is bijna op.'],
    qmoney: ['Para', 'Money', 'Geld'],
    qmoneyd: [
      'Parana eklenir. Büyük miktar, para başarımını açabilir.',
      'Added to your money. A big amount may unlock the money achievement.',
      'Wordt aan je geld toegevoegd. Een groot bedrag kan de geldprestatie vrijspelen.',
    ],
    qrp: ['Araştırma puanı', 'Research points', 'Onderzoekspunten'],
    qrpd: [
      'Araştırma puanlarına eklenir.',
      'Added to your research points.',
      'Wordt aan je onderzoekspunten toegevoegd.',
    ],

    qgod: ['Ölümsüzlük', 'God mode', 'Onsterfelijk'],
    qgodd: [
      'Canın sürekli dolar. Çok büyük tek bir darbe yine de öldürebilir.',
      'Your health keeps refilling. One very big hit can still kill you.',
      'Je leven vult zich steeds. Eén heel zware klap kan je nog doden.',
    ],
    qamm: ['Mühimmat bitmez', 'Endless ammo', 'Eindeloze munitie'],
    qammd: [
      'Dron ve savunma silahlarının mermisi tükenmez.',
      'Drone and defence weapons do not run out.',
      'De drone en de verdedigingswapens raken niet leeg.',
    ],
    qbase: ['Duvarlar dayanır', 'Walls hold', 'Muren houden stand'],
    qbased: [
      'Gece savunmasında üs duvarları kalıcı hasar almaz.',
      'Base walls take no lasting damage in the night defence.',
      'De muren krijgen bij de nachtverdediging geen blijvende schade.',
    ],
    qlas: ['Lazer yorulmaz', 'Tireless laser', 'Onvermoeibare laser'],
    qlasd: [
      'Laboratuvardaki lazer yorulmaz.',
      'The laser in the lab does not get tired.',
      'De laser in het lab wordt niet moe.',
    ],
    qspeed: ['Hareket hızı', 'Movement speed', 'Loopsnelheid'],
    qgame: ['Oyun hızı', 'Game speed', 'Spelsnelheid'],

    r_q_whole: ['Bozuk bir şey yok', 'Nothing is broken', 'Er is niets kapot'],
  },
  icons: {
    qchk: '<path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16"/>',
    qbas: '<path d="M3 21V10l9-6 9 6v11M3 21h18M9 21v-6h6v6"/>',
    qdef: '<path d="M9 10h6v4H9zM9 10L5 7M15 10l4-3M9 14l-4 3M15 14l4 3M2.500 7h5M16.500 7h5M2.500 17h5M16.500 17h5"/>',
    qmark: '<path d="M6 4h12v17H6zM9 3h6v3H9zM9 13l2 2 4-4"/>',
    qauto: '<path d="M4 12h9M10 8l4 4-4 4M17 4v16M20 4v16"/>',
    qshock: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
    qres: '<path d="M4 8l8-5 8 5v8l-8 5-8-5zM4 8l8 5 8-5M12 13v8"/>',
    qturn: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9 12h6M12 9v6"/>',
    qgod: I.god,
    qamm: I.ammo,
    qbase: '<path d="M3 5h18v14H3zM3 10h18M3 15h18M9 5v5M15 10v5M9 15v4"/>',
    qlas: '<path d="M3 12h9M15 12h.01M15 6v2M15 16v2M19 8l-1.500 1.500M19 16l-1.500-1.500M19 12h2"/>',
  },
  hero: {
    big: ['money', 'q_money'],
    bar: ['hp', 'max', 'health'],
    stats: [
      ['syr', 'q_syr'],
      ['rp', 'q_rp'],
    ],
    btn: 'qheal',
  },
  nav: [
    [
      'qchk',
      [
        {
          tiles: [['qmark', 'Num 3'], ['qauto', 'Num 4'], ['qshock']],
        },
        { add: 'qsyr', def: 5, max: 50, chips: [1, 5, 10, 50], full: true },
      ],
    ],
    [
      'qbas',
      [
        {
          tiles: [
            ['qres', 'Num 2'],
            ['qturn', 'Num 7'],
          ],
        },
        {
          acts: 'qz_act',
          full: true,
          key: 'Num 9',
          btns: [
            ['qfill', 0, 'qfill', 1],
            ['qpow', 0, 'qpow'],
            ['qrep', 0, 'qrep'],
          ],
        },
        { add: 'qmoney', def: 5000, max: 1000000, chips: [1000, 10000, 100000, 1000000], key: 'Num 8' },
        { add: 'qrp', def: 10, max: 500, chips: [1, 10, 100, 500] },
      ],
    ],
    [
      'qdef',
      [
        {
          tiles: [['qgod', 'Num 1'], ['qamm', 'Num 5'], ['qbase', 'Num 6'], ['qlas']],
        },
        { speed: 'qspeed', vals: [100, 125, 150, 200, 300] },
        { speed: 'qgame', vals: [50, 75, 100, 150, 200, 300], title: 'qgame', f: 'game' },
      ],
    ],
  ],
  hk: ['qgod', 'qres', 'qmark', 'qauto', 'qamm', 'qbase', 'qturn', 'add:qmoney', 'act:qfill'],
  // yagmur ve jenerator; adimlar, tarama sesi, onay; kalp atisi, alarm; celik kapi; sakin cozum
  sound({ t0, env, osc, noise }) {
    const T = QZ_T,
      at = x => t0 + x;
    // frekansi kayabilen tek nota
    const note = (type, f, f2, x, len, vol, attack = 0.005, hold = 0.02) => {
      const a = at(x),
        o = osc(type, f, a, len, env(a, attack, hold, len - attack - hold - 0.02, vol));
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, a + len * 0.8);
      return o;
    };
    const hit = (x, len, vol, f, f2, q = 1) => {
      const a = at(x);
      noise(a, len, env(a, 0.002, 0.01, len - 0.03, vol), f, f2, q);
    };
    const step = x => {
      hit(x, 0.09, 0.22, 700, 220, 1.1);
      hit(x + 0.02, 0.07, 0.06, 4200, 2600, 1.5);
    };
    const heart = (x, vol) =>
      [0, 0.17].forEach((d, i) => note('sine', 70, 38, x + d, 0.2, vol * (i ? 0.7 : 1), 0.004, 0.02));
    // yagmur ve damlalar
    noise(at(0), 6.1, env(at(0), 0.6, 4.3, 1.1, 0.09), 2800, 2200, 0.4);
    noise(at(0), 6.1, env(at(0), 0.6, 4.3, 1.1, 0.07), 500, 420, 0.5);
    for (let i = 0; i < 26; i++)
      hit(0.1 + i * 0.2 + 0.1 * hz(i, 7), 0.02, 0.05 + 0.05 * hz(i, 8), 3000 + 2500 * hz(i, 9), 2000, 4);
    // jenerator
    [50, 100.6, 151].forEach((f, i) =>
      note(i ? 'triangle' : 'sawtooth', f, 0, 0, T.slam + 0.4, i ? 0.05 : 0.045, 0.7, T.slam - 0.8),
    );
    [T.in1 + 0.1, T.in1 + 0.38, T.in1 + 0.64, T.out1 + 0.12, T.in2 + 0.2, T.in2 + 0.46].forEach(step);
    // tarama: bip ve yukari suzulen ses
    [T.scan1, T.scan2].forEach(x => {
      note('square', 1760, 0, x - 0.06, 0.07, 0.05);
      note('sine', 320, 1500, x, 0.68, 0.11, 0.05, 0.45);
      note('triangle', 640, 3000, x, 0.68, 0.035, 0.05, 0.4);
      for (let i = 0; i < 6; i++) note('sine', 2400, 0, x + 0.08 + i * 0.1, 0.035, 0.04);
    });
    // temiz onayi
    note('sine', 880, 0, T.ok, 0.14, 0.17);
    note('sine', 1318.5, 0, T.ok + 0.12, 0.3, 0.17);
    // kalp atisi hizlanir
    [T.in2 + 0.3, T.scan2 + 0.25, T.vein + 0.35, T.alarm + 0.1, T.alarm + 0.55, T.lift + 0.45].forEach((x, i) =>
      heart(x, 0.25 + i * 0.05),
    );
    // damar ugultusu
    note('sawtooth', 55, 92, T.vein, 1.3, 0.09, 0.6, 0.2);
    // alarm: iki tonlu siren
    for (let i = 0; i < 5; i++) {
      const x = T.alarm + i * 0.24;
      note('square', i % 2 ? 620 : 830, 0, x, 0.22, 0.09, 0.01, 0.17);
      note('sawtooth', i % 2 ? 310 : 415, 0, x, 0.22, 0.05, 0.01, 0.17);
    }
    // basini kaldirirken alcak hirilti
    note('sawtooth', 92, 61, T.lift, 0.55, 0.11, 0.1, 0.2);
    // kapi: zincir bosalir, yere carpar, metal cinlar
    noise(at(T.gate), T.slam - T.gate, env(at(T.gate), 0.22, 0.02, 0.04, 0.26), 500, 3200, 0.9);
    for (let i = 0; i < 9; i++) hit(T.gate + i * 0.03, 0.03, 0.12, 2400, 1800, 6);
    note('sine', 82, 28, T.slam, 0.9, 0.75, 0.002, 0.08);
    hit(T.slam, 0.6, 0.6, 1400, 90, 0.6);
    [183, 271, 419, 647, 1013].forEach((f, i) =>
      note('triangle', f, f * 0.985, T.slam, 1.2 - i * 0.15, 0.1 - i * 0.012, 0.002, 0.02),
    );
    [T.slam + 0.17, T.slam + 0.29].forEach(x => hit(x, 0.09, 0.18, 600, 200, 1.2));
    // muhur
    note('sine', 150, 55, T.stamp + 0.14, 0.24, 0.5, 0.002, 0.03);
    hit(T.stamp + 0.14, 0.12, 0.25, 900, 250, 0.9);
    // sakin cozum
    [110, 164.8, 220, 277.2, 329.6].forEach((f, i) =>
      note('triangle', f, 0, T.stamp + 0.2 + i * 0.05, 1.7, 0.085, 0.06, 0.4),
    );
  },
});

// ---- canli inceleme paneli (Kontrol sayfasinin basi) ve us sayfasindaki azalan malzeme notu
(() => {
  const ICONS = {
    off: '<circle cx="24" cy="24" r="19" stroke-dasharray="5 6"/><path d="M19 24h10"/>',
    0: '<circle cx="24" cy="16" r="8" stroke-dasharray="4 4"/><path d="M9 42c1-10 7-15 15-15s14 5 15 15" stroke-dasharray="4 4"/>',
    1: '<path d="M24 4l17 7v13c0 11-7 17-17 20C14 41 7 35 7 24V11z"/><path d="M15 24l7 7 12-13" stroke-width="4"/>',
    2: '<circle cx="24" cy="24" r="19"/><path d="M20 13h8v7h7v8h-7v7h-8v-7h-7v-8h7z"/>',
    3: '<path d="M24 5l21 37H3z"/><path d="M24 18v12" stroke-width="4"/><path d="M24 36v.2" stroke-width="5"/>',
  };
  const card = document.createElement('div');
  card.className = 'card in qzp';
  card.style.setProperty('--n', 2);
  card.innerHTML =
    '<div class="qzp-h"><h2 data-t="qz_live"></h2><span class="qzp-inf"><b id="qz-inf">–</b><span data-t="qz_inf"></span></span></div>' +
    '<div class="qzp-b" role="status"><span class="qzp-ic"><svg viewBox="0 0 48 48" aria-hidden="true"></svg></span>' +
    '<span class="qzp-t"><b class="qzp-w"></b><span class="qzp-s"></span><span class="qzp-m"><span></span><span class="qzp-p"></span></span></span></div>';
  $('#s-qchk').prepend(card);
  const low = document.createElement('p');
  low.className = 'qz-low';
  $('#s-qbas .pkc').after(low);

  const q = s => card.querySelector(s),
    inf = $('#qz-inf');
  let last = '';
  // yalnizca bir sey degisince yeniden yazar: titreme olmaz
  function panel(on, s) {
    const who = on && s.who >= 0 && s.who <= 3 ? s.who : -1,
      sym = who > 0 && s.wsym >= 0 ? s.wsym : -1,
      mark = sym > 0 ? Math.max(0, Math.min(sym, s.wmark || 0)) : 0,
      count = on && s.inf >= 0 ? s.inf : -1,
      key = [li, who, sym, mark, count].join();
    if (key === last) return;
    last = key;
    const k = who < 0 ? 'off' : who;
    card.dataset.k = k;
    q('svg').innerHTML = ICONS[k];
    q('.qzp-w').textContent = t(who < 0 ? 'qz_off' : 'qz_w' + who);
    q('.qzp-s').textContent = t(who < 0 ? 'qz_offd' : 'qz_d' + who);
    q('.qzp-m>span').textContent = sym > 0 ? t('qz_sym', mark, sym) : sym === 0 ? t('qz_nosym') : '';
    q('.qzp-p').innerHTML = Array.from({ length: Math.min(8, Math.max(0, sym)) }, (_, i) =>
      i < mark ? '<i class="on"></i>' : '<i></i>',
    ).join('');
    inf.textContent = count < 0 ? '–' : N(count);
    inf.parentElement.classList.toggle('hot', count > 0);
  }
  function supplies(on, s) {
    const n = on && s.low >= 0 ? s.low : -1,
      text = n < 0 ? '' : n ? t('qz_low', N(n)) : t('qz_lowno');
    if (low.textContent !== text) low.textContent = text;
    low.classList.toggle('hot', n > 0);
  }
  const base = GAMES.qz.render;
  GAMES.qz.render = (on, s) => {
    base(on, s);
    panel(on, s);
    supplies(on, s);
  };
})();
