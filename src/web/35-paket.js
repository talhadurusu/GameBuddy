// ---- ortak oyun sayfasi: paket({...}) tanimdan ust bolumu, karolari, ekleme kartlarini ve esya listesini kurar.
// Renk, yazi tipi, sahne ve ses her oyunun kendi dosyasindadir (oyunlar/<id>).
Object.assign(T, {
  p_spd: ['Hareket hızı', 'Movement speed', 'Loopsnelheid'],
  p_gspd: ['Oyun hızı', 'Game speed', 'Spelsnelheid'],
  p_q: ['Eşya ara', 'Search items', 'Items zoeken'],
  p_n: ['Adet', 'Amount', 'Aantal'],
  p_host: [
    'Bu odayı başkası kurmuş. Hileler yalnızca tek başınayken ya da odayı sen kurunca çalışır.',
    'Someone else is hosting. Cheats only work solo or when you host.',
    'Iemand anders is host. Cheats werken alleen solo of als jij host.',
  ],
  r_given: ['{0} × {2} eklendi', '{0} × {2} added', '{0} × {2} toegevoegd'],
  r_p_saved: ['Konum kaydedildi', 'Location saved', 'Locatie opgeslagen'],
  r_p_nopos: ['Önce bir konum kaydet', 'Save a location first', 'Sla eerst een locatie op'],
  r_p_failed: ['{0} uygulanamadı', '{0} did not work', '{0} is niet gelukt'],
  r_p_next: [
    '{0}: {1} → {2}. Seviye, sonraki puan kazanımında artar',
    '{0}: {1} → {2}. You level up the next time you earn points',
    '{0}: {1} → {2}. Je stijgt een level zodra je weer punten krijgt',
  ],
});
/* d: id, css, cssc(gecis yazisi), texts, icons, hero{big:[alan,metin],bar:[hp,max,metin],stats:[[alan,metin,ek]],btn}, nav:[[ad,[parcalar]]]
   parca: {tiles:[[op,tus]]} | {add:op,def,max,chips,key} | {acts:baslik,btns:[[op,a,metin,vurgu]],key,full,arm} | {speed:op,vals,title,f,names,desc} | {items:op,kinds,max,def,note} ; hk: op listesi (toggle / 'add:op' / 'act:op') */
function paket(d) {
  for (const k in d.texts) if (T[k] && T[k].join() !== d.texts[k].join()) console.error('cift ad', d.id, k);
  Object.assign(T, d.texts);
  Object.assign(I, d.icons || {});
  const st = document.createElement('style'),
    Q = d.id + '-',
    up = [],
    tx = [],
    ent = [],
    isT = new Set(),
    h = d.hero,
    ea = (k, v) => t(k, v);
  st.textContent = `:root[data-g=${d.id}]{${d.css}}:root[data-g=${d.id}] .g-${d.id}{display:block}.c-${d.id}{${d.cssc}}${d.more || ''}`;
  document.head.append(st);
  $('#hud').insertAdjacentHTML(
    'beforeend',
    `<div class="h g-${d.id}"><div class="pk"><div>${h.big ? `<div class="cap" data-t="${h.big[1]}"></div><div class="v" id="${Q}big">–</div>` : ''}</div>${h.bar ? `<div><div class="pkl"><span class="cap" data-t="${h.bar[2]}"></span><b id="${Q}hp">–</b></div><div class="pkb"><i id="${Q}bar"></i></div></div>` : '<div></div>'}<div class="pks">${(h.stats || []).map(([f, k]) => `<div><b id="${Q}s-${f}">–</b><span class="cap" data-t="${k}"></span></div>`).join('')}${h.btn ? `<button class="btn" id="${Q}hb" data-t="${h.btn}"></button>` : ''}</div></div></div>`,
  );
  const fire = {};
  if (h.btn) {
    fire[h.btn] = () => run(h.btn, 0, t(h.btn), $('#' + Q + 'hb'));
    $('#' + Q + 'hb').onclick = fire[h.btn];
    up.push(() => ($('#' + Q + 'hb').disabled = !can(h.btn)));
  }
  const btn = (box, op, a, k, cls, arm) => {
    const b = document.createElement('button');
    b.className = 'btn' + (cls ? ' p' : '');
    const nm = () => (T[op] ? t(op) : t(k));
    let tm;
    const off = () => {
        clearTimeout(tm);
        b.classList.remove('arm');
        b.textContent = lab();
      },
      lab = () => (Array.isArray(k) ? t(k[0], k[1]) : t(k));
    b.onclick = () => {
      if (arm && !b.classList.contains('arm')) {
        b.classList.add('arm');
        b.textContent = t('sure');
        tm = setTimeout(off, 4000);
        return;
      }
      if (arm) off();
      return run(op, a, nm(), b);
    };
    box.append(b);
    up.push(() => (b.disabled = !can(op)));
    tx.push(off);
    return b;
  };
  d.nav.forEach(([page, parts]) => {
    const s = document.createElement('section');
    s.id = 's-' + page;
    $('#view').append(s);
    let grid = null,
      n = 1;
    parts.forEach((p, i) => {
      const G = () => {
          if (!grid) {
            grid = document.createElement('div');
            grid.className = 'pkg';
            if (i) grid.style.marginTop = '12px';
            s.append(grid);
          }
          return grid;
        },
        card = (full, title, desc, key) => {
          const c = document.createElement('div');
          c.className = 'card in' + (full ? ' full' : '');
          c.style.setProperty('--n', ++n);
          c.innerHTML = `<div class="row" style="justify-content:space-between;margin-bottom:${desc ? 4 : 10}px"><h2 style="margin:0" data-t="${title}"></h2>${key ? `<span class="key pc-only">${key}</span>` : ''}</div>${desc && T[desc] ? `<p data-t="${desc}"></p>` : ''}`;
          G().append(c);
          return c;
        };
      if (p.tiles) {
        const g = document.createElement('div');
        g.className = 'grid';
        g.id = Q + 'tl' + i + page;
        if (i) g.style.marginTop = '12px';
        s.append(g);
        grid = null;
        p.tiles.forEach(x => isT.add(x[0]));
        tiles('#' + g.id, p.tiles);
      } else if (p.add) {
        const c = card(p.full, p.add, p.add + 'd', p.key);
        c.insertAdjacentHTML(
          'beforeend',
          `<div class="row"><input class="num" inputmode="numeric" data-max="${p.max}" value="${p.def}"><button class="btn p" data-t="add"></button></div><div class="chips"></div>`,
        );
        const inp = c.querySelector('input'),
          b = c.querySelector('.btn');
        wire(inp);
        inp.setAttribute('aria-label', p.add);
        fire['add:' + p.add] = b.onclick = () => run(p.add, val(inp), t(p.add), b);
        p.chips.forEach(v => {
          const x = document.createElement('button');
          x.onclick = () => put(inp, v);
          c.querySelector('.chips').append(x);
          tx.push(() => (x.textContent = N(v)));
        });
        tx.push(() => put(inp, val(inp)));
        up.push(() => (b.disabled = !can(p.add)));
      } else if (p.acts) {
        const c = card(p.full, p.acts, p.acts + 'd', p.key),
          g = document.createElement('div');
        g.className = 'pkc';
        c.append(g);
        p.btns.forEach(([op, a, k, hot]) => {
          const b = btn(g, op, a, k || op, hot, p.arm);
          fire['act:' + op] = () => b.click();
        });
      } else if (p.speed) {
        const c = card(true, p.title || 'p_spd', p.desc, p.key),
          g = document.createElement('div');
        g.className = 'seg';
        c.append(g);
        let cur = '';
        tx.push(() => {
          mkseg(
            g,
            p.vals.map((v, j) => [v, p.names ? t(p.names[j]) : (v / 100).toLocaleString(LOC[li]) + 'x']),
            async v => {
              hold[p.speed] = Date.now() + 4000;
              const old = g.querySelector('.on')?.dataset.v;
              setseg(g, v);
              const r = await run(p.speed, +v, t(p.title || 'p_spd'), null);
              if (!r || !r.Ok) setseg(g, old);
              hold[p.speed] = Date.now() + 700;
            },
          );
          setseg(g, cur);
        });
        up.push((on, S) => {
          g.querySelectorAll('button').forEach(b => (b.disabled = !can(p.speed)));
          if (!(hold[p.speed] > Date.now())) setseg(g, (cur = on ? S[p.f || 'speed'] : ''));
        });
      } else if (p.items) {
        const w = document.createElement('div');
        w.style.marginTop = i ? '12px' : 0;
        w.innerHTML = `<div class="seg in" style="--n:2;margin-bottom:12px"></div><div class="pkf in" style="--n:3"><input class="pkq" type="text" spellcheck="false" autocomplete="off"><input class="num" inputmode="numeric" data-max="999" value="1"></div><p class="in" style="--n:3;color:var(--mute);margin:0 2px 12px" data-t="${p.note}"></p><div class="pki"></div>`;
        s.append(w);
        grid = null;
        const sg = w.querySelector('.seg'),
          q = w.querySelector('.pkq'),
          cn = w.querySelector('.num'),
          B = w.querySelector('.pki');
        wire(cn);
        let its = [],
          kind = p.kinds[0][0],
          was = null;
        const K = k => p.kinds.find(x => x[0] === k) || p.kinds[0];
        const ad = x => {
            const a = x[3].split('~');
            return a[1] && li ? a[1] : a[0];
          },
          list = () => {
            const f = q.value.toLocaleLowerCase(LOC[li]).trim(),
              ty = x => t(T[x[2]] ? x[2] : K(x[1])[1]);
            B.innerHTML = '';
            const r = its
              .filter(x => (f ? (x[3] + ' ' + ty(x)).toLocaleLowerCase(LOC[li]).includes(f) : x[1] === kind))
              .slice(0, 400);
            if (its.length && !r.length) {
              const z = document.createElement('div');
              z.className = 'pkno';
              z.textContent = t('nores');
              B.append(z);
            }
            r.forEach(x => {
              const e = document.createElement('div');
              e.className = 'it';
              e.innerHTML = '<div><b></b><span></span></div><button class="btn"></button>';
              e.querySelector('b').textContent = e.querySelector('b').title = ad(x);
              e.querySelector('span').textContent = ty(x);
              const b = e.querySelector('button');
              b.textContent = t('add');
              b.disabled = !can(p.items);
              b.onclick = () =>
                run(p.items, x[0] * 1000 + Math.min(x[4], x[1] === kind ? val(cn) : K(x[1])[2]), ad(x), b);
              B.append(e);
            });
          };
        const pick = k => {
          kind = k;
          setseg(sg, k);
          cn.dataset.max = Math.max(1, ...its.filter(x => x[1] === k).map(x => x[4]));
          put(cn, K(k)[2]);
          q.value = '';
          list();
        };
        q.oninput = list;
        tx.push(() => {
          mkseg(
            sg,
            p.kinds.map(k => [k[0], t(k[1])]),
            pick,
          );
          setseg(sg, kind);
          q.placeholder = t('p_q');
          q.setAttribute('aria-label', t('p_q'));
          cn.setAttribute('aria-label', t('p_n'));
          list();
        });
        ent.push(async () => {
          if (!its.length) {
            const r = await getItems(d.id);
            if (Array.isArray(r)) its = r;
            pick(kind);
          }
        });
        up.push(() => {
          const o = can(p.items);
          if (o !== was) {
            was = o;
            B.querySelectorAll('.btn').forEach(b => (b.disabled = !o));
          }
        });
      }
    });
  });
  GAMES[d.id] = {
    pal: d.pal,
    cart: d.cart,
    tur: d.tur,
    introMs: d.introMs,
    titleMs: d.titleMs,
    nav: d.nav.map(x => x[0]),
    scene: d.scene,
    clip: d.clip || {
      i: [{ opacity: 0 }, { opacity: 1 }],
      o: [
        { opacity: 1, filter: 'none' },
        { opacity: 0, filter: 'blur(10px)' },
      ],
    },
    letter: d.letter || [
      { opacity: 0, transform: 'translateY(6px)' },
      { opacity: 1, transform: 'none' },
    ],
    sound: d.sound,
    hk: d.hk.map(k => (isT.has(k) ? () => flip(k) : () => fire[k] && fire[k]())),
    enter() {
      ent.forEach(f => f());
    },
    texts() {
      tx.forEach(f => f());
    },
    render(on, s) {
      if (h.big) {
        const v = s && s[h.big[0]];
        if (typeof v === 'string') $('#' + Q + 'big').textContent = on ? v : '–';
        else num('#' + Q + 'big', v, on);
      }
      if (h.bar) {
        const a = on ? s[h.bar[0]] : -1,
          m = on ? s[h.bar[1]] : 0,
          ok = a >= 0 && m > 0;
        $('#' + Q + 'hp').textContent = ok ? N(Math.round(a)) + ' / ' + N(Math.round(m)) : '–';
        $('#' + Q + 'bar').style.transform = `scaleX(${ok ? cl1(a / m) : 0})`;
      }
      (h.stats || []).forEach(([f, k, x]) => {
        const v = s[f];
        $('#' + Q + 's-' + f).textContent =
          on && v != null && v !== -1
            ? typeof v === 'number'
              ? v.toLocaleString(LOC[li], { maximumFractionDigits: 1 }) + (x || '')
              : v
            : '–';
      });
      up.forEach(f => f(on, s));
    },
  };
}
