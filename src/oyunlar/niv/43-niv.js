// ==== Nivalis Nights paketi (oyunlar/Niv.cs ile ayni komut adlari). Sahne: 43-niv-sahne.js
{
  Object.assign(T, {
    n_nrun: ['Hileler', 'Cheats', 'Cheats'],
    n_nadd: ['Ekle', 'Add', 'Toevoegen'],
    n_nsk: ['Beceriler', 'Skills', 'Vaardigheden'],
    nen: ['Sınırsız enerji', 'Unlimited energy', 'Onbeperkte energie'],
    nend: ['Gün boyu yorulmazsın', 'You never get tired', 'Je wordt nooit moe'],
    nmon: ['Para azalmasın', 'Money never drops', 'Geld daalt nooit'],
    nmond: [
      'Alışveriş yaparsın, paran geri gelir',
      'Spend freely, your money comes back',
      'Geef uit, je geld komt terug',
    ],
    ntime: ['Zamanı durdur', 'Freeze time', 'Tijd stilzetten'],
    ntimed: [
      'Saat ilerlemez, gün bitmez',
      'The clock stops, the day never ends',
      'De klok staat stil, de dag eindigt niet',
    ],
    ncurf: ['Gece yakalanma yok', 'Never caught at night', '’s Nachts nooit gepakt'],
    ncurfd: [
      'Yasak saatinde kameralar ve dronlar seni yakalamaz',
      'Cameras and drones cannot catch you during curfew',
      'Camera’s en drones pakken je niet tijdens de avondklok',
    ],
    nfuel: ['Tekne yakıtı bitmesin', 'Unlimited boat fuel', 'Onbeperkte bootbrandstof'],
    nfueld: [
      'Sürerken depo hep dolu kalır',
      'The tank stays full while you drive',
      'De tank blijft vol tijdens het varen',
    ],
    ngrow: ['Bitkiler hızlı büyüsün', 'Fast plant growth', 'Planten groeien snel'],
    ngrowd: ['Seradaki ekinler çabuk olgunlaşır', 'Greenhouse crops ripen quickly', 'Gewassen in de kas rijpen snel'],
    nspeed: ['Yürüme hızı', 'Movement speed', 'Loopsnelheid'],
    nspeedd: [
      'Yürüme ve koşma birlikte hızlanır.',
      'Speeds up both walking and sprinting.',
      'Versnelt zowel lopen als rennen.',
    ],
    n_lim: ['Para', 'Money', 'Geld'],
    n_en: ['Enerji', 'Energy', 'Energie'],
    n_clock: ['{0}. gün', 'Day {0}', 'Dag {0}'],
    n_insp: ['İlham puanı', 'Inspiration points', 'Inspiratiepunten'],
    nmoney: ['Para', 'Money', 'Geld'],
    ninsp: ['İlham puanı', 'Inspiration points', 'Inspiratiepunten'],
    ninspd: [
      'Yeni tarif geliştirirken harcanır.',
      'Spent when you develop recipes.',
      'Gebruik je bij het ontwikkelen van recepten.',
    ],
    nff: ['Saati ileri al', 'Skip time', 'Tijd vooruit'],
    nffd: [
      'Oyunun kendi hızlı sarma özelliği. Geri alınamaz.',
      'Uses the game’s own fast-forward. Cannot be undone.',
      'Gebruikt de vooruitspoelfunctie van het spel. Niet terug te draaien.',
    ],
    n_h: ['{0} saat', '{0} h', '{0} uur'],
    n_all: ['Hepsini aç', 'Unlock all', 'Alles vrijspelen'],
    n_alld: [
      'Geri alınamaz, önce kayıt al. Toplu açmak bazı başarımları bir anda verebilir.',
      'Cannot be undone, so save first. Unlocking everything may award some achievements at once.',
      'Niet terug te draaien, dus sla eerst op. Alles vrijspelen kan in één keer prestaties geven.',
    ],
    nrec: ['Tüm tarifleri öğret', 'Learn all recipes', 'Alle recepten leren'],
    nfish: ['Tüm balıkları aç', 'Unlock all fish', 'Alle vissen vrijspelen'],
    nfurn: ['Tüm mobilyaları ver', 'Give all furniture', 'Alle meubels geven'],
    nx0: ['Pazarlık', 'Barter', 'Onderhandelen'],
    nx1: ['Tekne', 'Boat', 'Boot'],
    nx2: ['Çiftçilik', 'Farming', 'Landbouw'],
    nx3: ['Balıkçılık', 'Fishing', 'Vissen'],
    nx4: ['Yönetim', 'Management', 'Beheer'],
    nx5: ['Sosyal', 'Social', 'Sociaal'],
    n_lv: ['Seviye {0}', 'Level {0}', 'Level {0}'],
    n_xp: ['Beceri XP’si ekle', 'Add skill XP', 'Vaardigheids-XP geven'],
    n_xpd: [
      'Beceriyi seç, miktarı yaz. Seviye atlatınca oyun kendi bildirimini gösterir. Geri alınamaz.',
      'Pick a skill and enter an amount. The game shows its own level-up message. Cannot be undone.',
      'Kies een vaardigheid en vul een aantal in. Het spel toont zelf de levelmelding. Niet terug te draaien.',
    ],
    r_n_lvl: ['{0}: seviye {1} → {2}', '{0}: level {1} → {2}', '{0}: level {1} → {2}'],
    r_n_top: [
      '{0} değişmedi. En yüksek seviyede olabilirsin',
      '{0} did not change. You may be at the highest level',
      '{0} is niet veranderd. Misschien zit je op het hoogste level',
    ],
    r_n_failed: [
      '{0} uygulanamadı, ayrıntı nivalis.log dosyasında',
      '{0} failed, see nivalis.log for details',
      '{0} mislukt, zie nivalis.log',
    ],
  });
  Object.assign(I, {
    nrun: '<path d="M3 11h18a9 9 0 01-18 0zM8 20h8M8 7c-1-1.500 1-2.500 0-4M12 7c-1-1.500 1-2.500 0-4M16 7c-1-1.500 1-2.500 0-4"/>',
    nadd: '<circle cx="12" cy="12" r="8.500"/><path d="M12 8v8M8 12h8"/>',
    nsk: '<path d="M4 20V13M10 20V9M16 20V5M21 20H3"/>',
    nen: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
    nmon: '<circle cx="12" cy="12" r="8.500"/><path d="M10 7v9h5M8.500 12.500h4"/>',
    ntime: '<circle cx="12" cy="12" r="8.500"/><path d="M10 9v6M14 9v6"/>',
    ncurf: '<path d="M12 4a8 8 0 108 10 6.500 6.500 0 01-8-10zM17 4v4M15 6h4"/>',
    nfuel: '<path d="M3 14h18l-2.500 5h-13zM7 14V8h7l3 6M10 8V4"/>',
    ngrow:
      '<path d="M12 21v-9M12 13c0-4 2.500-6.500 7.500-7 0 5-2.500 7.500-7.500 7zM12 16c0-3-2-5-6.500-5.500C5.500 14.500 7.500 16.500 12 16z"/>',
  });
  $('#hud').insertAdjacentHTML(
    'beforeend',
    '<div class="h g-niv"><div class="nh"><div><div class="cap" data-t="n_lim"></div><div class="v" id="nv">–</div></div><div><div class="nl"><span class="cap" data-t="n_en"></span><b id="ne">–</b></div><div class="nb"><i id="neb"></i></div></div><div class="nst"><div><b id="nc">–</b><span class="cap" id="nd"></span></div><div><b id="ni">–</b><span class="cap" data-t="n_insp"></span></div></div></div></div>',
  );
  const A = [
      ['nmoney', 5000, [1000, 5000, 25000, 100000], 1000000, 'Num 7'],
      ['ninsp', 10, [5, 10, 50, 100], 10000, 'Num 9'],
    ],
    XC = [100, 500, 1000, 5000],
    inp = (k, d, m) =>
      `<div class="row"><input class="num" id="a${k}" inputmode="numeric" data-max="${m}" value="${d}"><button class="btn p" id="b${k}" data-t="add"></button></div><div class="chips" id="c${k}"></div>`,
    head = (k, f) =>
      `<div class="row" style="justify-content:space-between;margin-bottom:10px"><h2 style="margin:0" data-t="${k}"></h2>${f ? `<span class="key pc-only">${f}</span>` : ''}</div>`;
  $('#view').insertAdjacentHTML(
    'beforeend',
    '<section id="s-nrun"><div class="grid" id="ntiles"></div><div class="card in" style="--n:8;margin-top:12px"><h2 data-t="nspeed"></h2><p data-t="nspeedd" style="margin:4px 0 12px"></p><div class="seg" id="nspd"></div></div></section><section id="s-nadd"><div class="ngr">' +
      A.map(([k, d, , m, f], n) => `<div class="card in" style="--n:${n + 1}">${head(k, f)}${inp(k, d, m)}</div>`).join(
        '',
      ) +
      '<div class="card in full" style="--n:3"><h2 data-t="nff"></h2><p data-t="nffd"></p><div class="chips" id="nffc" style="margin:0"></div></div><div class="card in full" style="--n:4"><h2 data-t="n_all"></h2><p data-t="n_alld"></p><div class="nac"><button class="btn" id="nrec" data-t="nrec"></button><button class="btn" id="nfish" data-t="nfish"></button><button class="btn" id="nfurn" data-t="nfurn"></button></div></div></div></section><section id="s-nsk"><div class="nsl" id="nsl" role="radiogroup"></div><div class="card in" style="--n:3">' +
      head('n_xp', 'Num 8') +
      '<p data-t="n_xpd" style="margin-bottom:12px"></p>' +
      inp('nxp', 500, 1000000) +
      '</div></section>',
  );
  tiles('#ntiles', [
    ['nen', 'Num 1'],
    ['nmon', 'Num 2'],
    ['ntime', 'Num 3'],
    ['ncurf', 'Num 4'],
    ['nfuel', 'Num 5'],
    ['ngrow', 'Num 6'],
  ]);
  const chips = (k, c) =>
      c.forEach(v => {
        const b = document.createElement('button');
        b.dataset.v = v;
        b.onclick = () => put($('#a' + k), v);
        $('#c' + k).append(b);
      }),
    give = k => run(k, val($('#a' + k)), t(k), $('#b' + k));
  A.forEach(([k, , c]) => {
    wire($('#a' + k));
    $('#b' + k).onclick = () => give(k);
    chips(k, c);
  });
  wire($('#anxp'));
  chips('nxp', XC);
  let sk = 0;
  const giveXp = () => run('nx' + sk, val($('#anxp')), t('nx' + sk), $('#bnxp')),
    pick = i => {
      sk = i;
      $$('#nsl button').forEach((b, j) => {
        b.classList.toggle('on', j === i);
        b.setAttribute('aria-checked', j === i);
      });
      $('#bnxp').disabled = !can('nx' + i);
    };
  $('#bnxp').onclick = giveXp;
  for (let i = 0; i < 6; i++) {
    const b = document.createElement('button');
    b.className = 'in';
    b.style.setProperty('--n', i + 1);
    b.setAttribute('role', 'radio');
    b.innerHTML = `<b data-t="nx${i}"></b><span>–</span>`;
    b.onclick = () => pick(i);
    $('#nsl').append(b);
  }
  pick(0);
  [1, 3, 6, 12].forEach(v => {
    const b = document.createElement('button');
    b.dataset.v = v;
    b.onclick = () => run('nff', v, t('nff'), b);
    $('#nffc').append(b);
  });
  armed('#nrec', 'nrec', 'nrec');
  armed('#nfish', 'nfish', 'nfish');
  armed('#nfurn', 'nfurn', 'nfurn');
  const speeds = () => {
    mkseg(
      $('#nspd'),
      [100, 125, 150, 200, 300].map(v => [v, (v / 100).toLocaleString(LOC[li]) + 'x']),
      async v => {
        hold.nspeed = Date.now() + 4000;
        const old = $('#nspd .on')?.dataset.v;
        setseg($('#nspd'), v);
        const r = await run('nspeed', +v, t('nspeed'), null);
        if (!r || !r.Ok) setseg($('#nspd'), old);
        hold.nspeed = Date.now() + 700;
      },
    );
  };

  GAMES.niv = {
    pal: [
      '#FF6E9C',
      '#2A0715',
      'linear-gradient(#0D112200,#0D1122E8 60%)',
      '#FFF1F5',
      '"Segoe UI Variable Display","Segoe UI",sans-serif',
      'normal',
    ],
    cart: ['#2B3663', '#E4E7F6'],
    tur: ['sim'],
    introMs: 5600,
    titleMs: 4050,
    nav: ['nrun', 'nadd', 'nsk'],
    scene: nivScene,
    clip: {
      i: [{ opacity: 0 }, { opacity: 1 }],
      o: [
        { opacity: 1, filter: 'none' },
        { opacity: 0, filter: 'blur(10px)' },
      ],
    },
    letter: [
      { opacity: 0 },
      { opacity: 1, offset: 0.18 },
      { opacity: 0.12, offset: 0.3 },
      { opacity: 0.9, offset: 0.42 },
      { opacity: 0.25, offset: 0.55 },
      { opacity: 1 },
    ],
    // yagmur, tekne motoru, neon vizilti, eriste tezgahi; sonra agir akor ve elektrikli piyano
    sound({ t0, env, osc, noise, c }) {
      noise(t0, 5.9, env(t0, 0.6, 4.2, 1, 0.34), 2600, 2400, 0.35);
      noise(t0, 5.9, env(t0, 0.8, 4, 1, 0.3), 700, 620, 0.5);
      const m = env(t0 + 0.1, 0.4, 0.9, 0.9, 0.34);
      [46, 69.5].forEach(f => osc('triangle', f, t0 + 0.1, 2.3, m));
      for (let i = 0; i < 14; i++) {
        const a = t0 + 0.2 + i * 0.38 + Math.random() * 0.2;
        osc(
          'sine',
          900 + Math.random() * 1500,
          a,
          0.07,
          env(a, 0.002, 0.004, 0.05, 0.05),
        ).frequency.exponentialRampToValueAtTime(420, a + 0.06);
      }
      [0.55, 0.72, 1.05, 1.3, 1.62].forEach((s, i) => {
        const a = t0 + s;
        noise(a, 0.05, env(a, 0.001, 0.006, 0.03, 0.5), 5200, 2600, 2);
        const e = env(a, 0.004, 0.07, 0.16, 0.05);
        osc('sawtooth', 100, a, 0.25, e);
        osc('square', 200, a, 0.25, e, 8);
      });
      const b = t0 + 2.2;
      noise(b, 1.5, env(b, 0.15, 0.8, 0.4, 0.5), 5200, 3600, 0.7);
      noise(b + 0.25, 0.3, env(b + 0.25, 0.08, 0.06, 0.14, 0.5), 500, 1500, 3);
      [2349, 3136].forEach((f, i) =>
        osc('sine', f, b + 0.08 + i * 0.05, 0.9, env(b + 0.08 + i * 0.05, 0.002, 0.01, 0.8, 0.07)),
      );
      const h = t0 + 3.72;
      noise(h - 0.25, 0.3, env(h - 0.25, 0.2, 0.02, 0.06, 0.5), 600, 5200, 1);
      osc('sine', 98, h, 1.6, env(h, 0.005, 0.06, 1.4, 0.9)).frequency.exponentialRampToValueAtTime(41, h + 0.5);
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.Q.value = 2;
      lp.frequency.setValueAtTime(240, h);
      lp.frequency.exponentialRampToValueAtTime(1500, h + 0.7);
      lp.frequency.exponentialRampToValueAtTime(320, h + 2.3);
      lp.connect(env(h, 0.07, 0.6, 1.8, 0.22));
      [82.41, 123.47, 164.81, 196, 246.94, 369.99].forEach(f =>
        [-8, 7].forEach(d => osc('sawtooth', f, h, 2.6, lp, d)),
      );
      [
        [659.26, 0.12],
        [739.99, 0.42],
        [987.77, 0.72],
        [880, 1.15],
        [739.99, 1.42],
      ].forEach(([f, a]) => {
        const x = h + a;
        osc('sine', f, x, 1.1, env(x, 0.004, 0.03, 0.95, 0.2));
        osc('sine', f * 2, x, 0.6, env(x, 0.003, 0.01, 0.4, 0.05));
        osc('sine', f * 7, x, 0.08, env(x, 0.001, 0.004, 0.06, 0.025));
      });
    },
    hk: ['nen', 'nmon', 'ntime', 'ncurf', 'nfuel', 'ngrow']
      .map(k => () => flip(k))
      .concat([() => give('nmoney'), giveXp, () => give('ninsp')]),
    enter() {
      pick(sk);
    },
    render(on, s) {
      num('#nv', s.money, on);
      const e = on && s.en >= 0;
      $('#ne').textContent = e ? '%' + N(s.en) : '–';
      if (li) $('#ne').textContent = e ? s.en + '%' : '–';
      $('#neb').style.transform = `scaleX(${e ? cl1(s.en / 100) : 0})`;
      $('#nc').textContent =
        on && s.hour >= 0 ? String(s.hour).padStart(2, '0') + ':' + String(s.min).padStart(2, '0') : '–';
      $('#nd').textContent = on ? t('n_clock', N(s.day)) : t('n_clock', '–');
      num('#ni', s.insp, on);
      A.forEach(([k]) => ($('#b' + k).disabled = !can(k)));
      $$('#nffc button').forEach(b => (b.disabled = !can('nff')));
      ['nrec', 'nfish', 'nfurn'].forEach(k => ($('#' + k).disabled = !can(k)));
      $$('#nspd button').forEach(b => (b.disabled = !can('nspeed')));
      if (!(hold.nspeed > Date.now())) setseg($('#nspd'), on ? s.speed : '');
      $$('#nsl button').forEach((b, i) => {
        b.lastChild.textContent = on && s.lv[i] >= 0 ? t('n_lv', s.lv[i]) + ' · ' + N(s.xp[i]) + ' XP' : '–';
      });
      $('#bnxp').disabled = !can('nx' + sk);
    },
    texts() {
      [...A.map(x => x[0]), 'nxp'].forEach(k =>
        $$('#c' + k + ' button').forEach(b => (b.textContent = N(b.dataset.v))),
      );
      $$('#nffc button').forEach(b => (b.textContent = t('n_h', b.dataset.v)));
      speeds();
    },
  };
}
