// ==== The Witcher 3 paketi (oyunlar/Wit3.cs ile ayni komut adlari). Sahne: 42-wit3-sahne.js
{
  Object.assign(T, {
    n_wrun: ['Hileler', 'Cheats', 'Cheats'],
    n_wadd: ['Ekle', 'Add', 'Toevoegen'],
    whp: ['Sınırsız can', 'Unlimited health', 'Onbeperkte gezondheid'],
    whpd: [
      'Canın hep dolu kalır, ölmezsin',
      'Health stays full, you cannot die',
      'Gezondheid blijft vol, je gaat niet dood',
    ],
    wst: ['Sınırsız dayanıklılık', 'Unlimited stamina', 'Onbeperkte uithouding'],
    wstd: [
      'Koşarken ve dövüşürken hiç düşmez',
      'Never drops while running or fighting',
      'Zakt nooit bij rennen of vechten',
    ],
    wmg: ['Sınırsız büyü', 'Unlimited signs', 'Onbeperkte tekens'],
    wmgd: [
      'İşaretleri art arda yap: Igni, Quen, Aard…',
      'Cast signs back to back: Igni, Quen, Aard…',
      'Tekens achter elkaar: Igni, Quen, Aard…',
    ],
    wad: ['Sınırsız adrenalin', 'Unlimited adrenaline', 'Onbeperkte adrenaline'],
    wadd: ['Adrenalin puanların hep dolu', 'Adrenaline points stay full', 'Adrenalinepunten blijven vol'],
    wtx: ['Zehirlenme yok', 'No toxicity', 'Geen toxiciteit'],
    wtxd: ['İksirleri istediğin kadar iç', 'Drink as many potions as you like', 'Drink zoveel drankjes als je wilt'],
    w_hp: ['Can', 'Vitality', 'Vitaliteit'],
    w_st: ['Dayanıklılık', 'Stamina', 'Uithouding'],
    w_tx: ['Zehir', 'Toxicity', 'Toxiciteit'],
    wmoney: ['Kron', 'Crowns', 'Kronen'],
    w_lv: ['Seviye', 'Level', 'Level'],
    w_sp: ['Yetenek puanı', 'Ability points', 'Vaardigheidspunten'],
    wskill: ['Yetenek puanı', 'Ability points', 'Vaardigheidspunten'],
    wxp: ['XP', 'XP', 'XP'],
    wlvl: ['Seviye atla', 'Level up', 'Level omhoog'],
    w_lvd: [
      'Her seviye kendi yetenek puanını da verir. Geri alınamaz, önce kayıt al.',
      'Each level also gives its ability point. This cannot be undone, so save first.',
      'Elk level geeft ook een vaardigheidspunt. Dit kan niet ongedaan worden gemaakt, dus sla eerst op.',
    ],
    w_ach: ['Başarımlar', 'Achievements', 'Prestaties'],
    w_ach1: [
      'Açık. Oyun başarımları kapatmamış.',
      'On. The game has not turned achievements off.',
      'Aan. Het spel heeft prestaties niet uitgezet.',
    ],
    w_ach0: [
      'Kapalı. Oyun bu kayıtta başarımları kapatmış.',
      'Off. The game has turned achievements off for this save.',
      'Uit. Het spel heeft prestaties uitgezet voor deze save.',
    ],
    w_ach9: [
      'Kaydın yüklenince burada görünür.',
      'Shown here once your save is loaded.',
      'Verschijnt hier zodra je save is geladen.',
    ],
    w_mod: ['Oyun klasöründeki dosya', 'File in the game folder', 'Bestand in de spelmap'],
    w_modd: [
      'Oyunu buradan açınca mods\\modGameBuddy klasörüne küçük bir betik konur. Oyunun kendi dosyaları değişmez.',
      'Starting the game here puts one small script in mods\\modGameBuddy. The game’s own files are not changed.',
      'Als je het spel hier start, komt er een klein script in mods\\modGameBuddy. De bestanden van het spel blijven gelijk.',
    ],
    w_del: ['Betiği kaldır', 'Remove the script', 'Script verwijderen'],
    st_w_nonet: [
      'Oyunu kapat ve GameBuddy’den başlat',
      'Close the game and start it from GameBuddy',
      'Sluit het spel en start het vanuit GameBuddy',
    ],
    st_w_nomod: [
      'Betik yüklenmedi. Oyunu kapat ve GameBuddy’den başlat',
      'Script not loaded. Close the game and start it from GameBuddy',
      'Script niet geladen. Sluit het spel en start het vanuit GameBuddy',
    ],
    st_w_blind: [
      'Oyun yanıt veriyor ama değerler okunamıyor',
      'The game answers but values cannot be read',
      'Het spel antwoordt, maar waarden zijn niet leesbaar',
    ],
    r_w_add: ['{0}: {1} → {2}', '{0}: {1} → {2}', '{0}: {1} → {2}'],
    r_w_top: [
      '{0} değişmedi. En yüksek seviyede olabilirsin',
      '{0} did not change. You may be at the highest level',
      '{0} is niet veranderd. Misschien zit je op het hoogste level',
    ],
    r_w_none: [
      '{0} değişmedi, tekrar dene',
      '{0} did not change, try again',
      '{0} is niet veranderd, probeer het opnieuw',
    ],
    r_w_clean: [
      'Betik kaldırıldı. Oyunu yeniden açınca etkisi biter',
      'Script removed. It stops working after you restart the game',
      'Script verwijderd. Het stopt na een herstart van het spel',
    ],
    r_w_noclean: [
      'Betik kaldırılamadı. Oyunu kapatıp tekrar dene',
      'Could not remove the script. Close the game and try again',
      'Script niet verwijderd. Sluit het spel en probeer opnieuw',
    ],
  });
  Object.assign(I, {
    wrun: '<path d="M5 3l11 11M14 16l4-4M16 14l4 5M19 3L8 14M6 12l4 4M8 14l-4 5"/>',
    wadd: '<circle cx="12" cy="12" r="8.500"/><path d="M12 8v8M8 12h8"/>',
    whp: '<path d="M12 20S4 15 4 9a4 4 0 018-1.500A4 4 0 0120 9c0 6-8 11-8 11z"/>',
    wst: '<path d="M13 3L5 13h6l-1 8 9-11h-6z"/>',
    wmg: '<path d="M12 3c3 4 6 6 6 10.500A6 6 0 0112 20a6 6 0 01-6-6.500C6 11 8 10 8.500 7c2 1 2.500 2.500 2.500 4 1.500-2 1.500-5 1-8z"/>',
    wad: '<path d="M3 13h4l2-7 4 13 3-9 1.500 3H21"/>',
    wtx: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3M7.500 15h9"/>',
  });
  const bar = (k, c) =>
      `<div><div class="wl"><span class="cap" data-t="w_${k}"></span><b id="wn-${k}">–</b></div><div class="wb" style="--wc:${c};margin-top:3px"><i id="wb-${k}"></i></div></div>`,
    val1 = (id, k) => `<div><b id="${id}">–</b><span class="cap" data-t="${k}"></span></div>`;
  $('#hud').insertAdjacentHTML(
    'beforeend',
    `<div class="h g-wit3"><div class="wh"><div><div class="cap" data-t="w_hp"></div><div class="v"><span id="wv">–</span><small id="wvx"></small></div><div class="wb" style="--wc:#D23A32"><i id="wb-hp"></i></div></div>${bar('st', '#E0B24A')}${bar('tx', '#7FB04A')}<div class="wst">${val1('wmo', 'wmoney')}${val1('wlv', 'w_lv')}${val1('wsp', 'w_sp')}</div></div></div>`,
  );
  const A = [
    ['wmoney', 5000, [1000, 5000, 25000, 100000], 1000000, 'Num 7'],
    ['wskill', 5, [1, 5, 10, 50], 500, 'Num 8'],
    ['wxp', 1000, [500, 1000, 5000, 20000], 1000000, 'Num 9'],
    ['wlvl', 1, [1, 5, 10], 100, ''],
  ];
  $('#view').insertAdjacentHTML(
    'beforeend',
    '<section id="s-wrun"><div class="grid" id="wtiles"></div><div class="wgr" style="margin-top:12px"><div class="card in" style="--n:6"><h2 data-t="w_ach"></h2><p id="wach"></p></div><div class="card in" style="--n:7"><h2 data-t="w_mod"></h2><p data-t="w_modd" style="margin-bottom:12px"></p><button class="btn" id="wdel" data-t="w_del"></button></div></div></section><section id="s-wadd"><div class="wgr">' +
      A.map(
        ([k, d, , m, f], n) =>
          `<div class="card in" style="--n:${n + 1}"><div class="row" style="margin-bottom:12px"><h2 style="margin:0" data-t="${k}"></h2>${f ? `<span class="key pc-only">${f}</span>` : ''}</div><div class="row"><input class="num" id="a${k}" inputmode="numeric" data-max="${m}" value="${d}"><button class="btn p" id="b${k}" data-t="add"></button></div><div class="chips" id="c${k}"></div>${k === 'wlvl' ? '<p data-t="w_lvd" style="margin-top:12px"></p>' : ''}</div>`,
      ).join('') +
      '</div></section>',
  );
  tiles('#wtiles', [
    ['whp', 'Num 1'],
    ['wst', 'Num 2'],
    ['wmg', 'Num 3'],
    ['wad', 'Num 4'],
    ['wtx', 'Num 5'],
  ]);
  const give = k => run(k, val($('#a' + k)), t(k), $('#b' + k));
  A.forEach(([k, , c]) => {
    wire($('#a' + k));
    $('#b' + k).onclick = () => give(k);
    c.forEach(v => {
      const b = document.createElement('button');
      b.dataset.v = v;
      b.onclick = () => put($('#a' + k), v);
      $('#c' + k).append(b);
    });
  });
  $('#wdel').onclick = async () => {
    const r = (await send('wclean')) || { Code: 'w_noclean' };
    toast(t('r_' + r.Code), !!r.Ok);
  };

  GAMES.wit3 = {
    pal: [
      '#C9302C',
      '#FFFFFF',
      'linear-gradient(#0B101600,#0B1016E6 62%)',
      '#EDE7DA',
      '"Palatino Linotype","Book Antiqua",Georgia,serif',
      'normal',
    ],
    tur: ['rpg', 'aks'],
    introMs: 5400,
    titleMs: 3850,
    nav: ['wrun', 'wadd'],
    color: '#C9302C',
    scene: wit3Scene,
    clip: { i: [{ opacity: 0 }, { opacity: 1 }], o: [{ opacity: 1 }, { opacity: 0 }] },
    letter: [
      { opacity: 0, transform: 'translateY(14px)', filter: 'blur(12px)' },
      { opacity: 1, transform: 'none', filter: 'blur(0)' },
    ],
    // ruzgar, kilicin cekilisi, runler, kesik ve yayli akor
    sound({ t0, env, osc, noise, c }) {
      noise(t0, 2.1, env(t0, 0.5, 0.9, 0.6, 0.5), 260, 520, 0.6);
      noise(t0 + 0.2, 1.7, env(t0 + 0.2, 0.6, 0.4, 0.6, 0.1), 1500, 2600, 3);
      const sa = t0 + 1.7;
      noise(sa, 0.5, env(sa, 0.02, 0.1, 0.4, 0.6), 2200, 7600, 2.2);
      [1870, 2790, 4130, 5560].forEach((f, i) =>
        osc('sine', f, sa + 0.28, 2, env(sa + 0.28, 0.004, 0.02, 1.5 - i * 0.2, 0.12 - i * 0.02), i * 4),
      );
      [0, 3, 5, 7, 10, 12, 15, 17, 19, 22].forEach((n, i) =>
        osc(
          'triangle',
          196 * Math.pow(2, n / 12),
          t0 + 2.6 + i * 0.075,
          0.6,
          env(t0 + 2.6 + i * 0.075, 0.01, 0.02, 0.5, 0.07),
        ),
      );
      const h = t0 + 3.5;
      noise(h - 0.12, 0.4, env(h - 0.12, 0.1, 0.01, 0.28, 1.3), 5200, 700, 1);
      osc('sine', 110, h, 1.5, env(h, 0.004, 0.06, 1.3, 1)).frequency.exponentialRampToValueAtTime(32, h + 1);
      noise(h, 2.2, env(h, 0.02, 0.3, 1.8, 0.5), 700, 120, 0.6);
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(300, h);
      lp.frequency.exponentialRampToValueAtTime(1700, h + 0.8);
      lp.frequency.exponentialRampToValueAtTime(260, h + 2.6);
      lp.connect(env(h, 0.06, 0.7, 1.9, 0.26));
      [73.42, 110, 146.83, 174.61, 220].forEach(f => [-6, 6].forEach(d => osc('sawtooth', f, h, 2.8, lp, d)));
      [
        [293.66, 0.35],
        [349.23, 0.75],
        [329.63, 1],
        [220, 1.35],
      ].forEach(([f, a]) => {
        const b = c.createBiquadFilter();
        b.type = 'bandpass';
        b.frequency.value = f * 2.5;
        b.Q.value = 1.4;
        b.connect(env(h + a, 0.06, 0.12, 0.6, 0.2));
        osc('sawtooth', f, h + a, 0.9, b);
      });
    },
    hk: ['whp', 'wst', 'wmg', 'wad', 'wtx']
      .map(k => () => flip(k))
      .concat(['wmoney', 'wskill', 'wxp'].map(k => () => give(k))),
    enter() {},
    render(on, s) {
      const h = on && s.max > 0,
        b = (e, v, m) => ($(e).style.transform = `scaleX(${h && m > 0 ? cl1(v / m) : 0})`);
      num('#wv', h ? s.hp : -1, h);
      $('#wvx').textContent = h ? ' / ' + N(s.max) : '';
      b('#wb-hp', s.hp, s.max);
      $('#wn-st').textContent = h ? N(s.st) : '–';
      b('#wb-st', s.st, s.stmax);
      $('#wn-tx').textContent = h ? N(s.tox) : '–';
      b('#wb-tx', s.tox, s.toxmax);
      num('#wmo', s.money, on);
      num('#wlv', s.level, on);
      num('#wsp', s.sp, on);
      A.forEach(([k]) => ($('#b' + k).disabled = !can(k)));
      $('#wach').textContent = t(on ? (s.ach === 0 ? 'w_ach0' : 'w_ach1') : 'w_ach9');
    },
    texts() {
      A.forEach(([k]) => $$('#c' + k + ' button').forEach(b => (b.textContent = N(b.dataset.v))));
    },
  };
}
