// ---- telefon paneli (yalnizca pencerede)
$('#ron').onclick = () => send('remoteon');
$('#roff').onclick = () => send('remoteoff');
$('#rnew').onclick = () => send('newcode');
let lastQr = '',
  askId = 0,
  devK = '';
$('#askyes').onclick = () => send('allow', askId);
$('#askno').onclick = () => send('deny', askId);
function phone() {
  if (!R) return;
  const q = R.ask;
  if ((q ? q.id : 0) !== askId) {
    askId = q ? q.id : 0;
    $('#ask').classList.toggle('s', !!q);
    if (q) {
      $('#askn').textContent = q.name + ' · ' + q.ip;
      $('#askno').focus();
    }
  }
  $('#phoff').style.display = R.on ? 'none' : '';
  $('#phon').style.display = R.on ? '' : 'none';
  $('#rerr').textContent = R.error ? t(R.error) : '';
  if (R.on) {
    $('#code').textContent = R.code;
    $('#url').textContent = R.url;
    $('#rpub').style.display = R.pub ? '' : 'none';
    $('#rcount').textContent = t('autooff');
    $('#fp').textContent = R.print;
    const k = li + JSON.stringify(R.devs);
    if (k !== devK) {
      devK = k;
      const D = $('#devs');
      D.innerHTML = '';
      R.devs.forEach(d => {
        const r = document.createElement('div');
        r.className = 'dev' + (d.live ? ' l' : '');
        r.innerHTML = '<i></i><span></span><button class="btn"></button>';
        r.children[1].textContent = d.name + ' · ' + d.ip;
        r.children[2].textContent = t('kick');
        r.children[2].onclick = () => send('kick', d.id);
        D.append(r);
      });
    }
    if (lastQr !== R.qr) {
      lastQr = R.qr;
      $('#qr').innerHTML = '';
      const i = new Image();
      i.src = R.qr;
      i.alt = 'QR';
      $('#qr').append(i);
    }
  }
}
// ---- kutuphane kartlari
const CARDS = [],
  launch = async g => {
    const r = await send('start', 0, g);
    if (r && r.code === 'error') toast(t('r_error') + ': ' + (r.detail || ''), false);
    else if (r && r.ok) openGame(g);
  };
const PAL = {
  tow2: [
    '#F2A33A',
    '#1B1206',
    'linear-gradient(#0B151800,#0B1518E8 45%)',
    '#F6EBD3',
    'Bahnschrift,"Roboto Condensed",sans-serif',
    'condensed',
  ],
  mec: [
    '#E1001A',
    '#fff',
    'linear-gradient(#ffffff00,#fffffff2 45%)',
    '#14171A',
    'Bahnschrift,"Segoe UI",sans-serif',
    'normal',
  ],
};
function cards() {
  if (CARDS.length || !M || M.single) return;
  M.lib.forEach((x, i) => {
    if (!GAMES[x.id]) return;
    const d = document.createElement('div'),
      p = GAMES[x.id].pal || PAL[x.id];
    d.className = 'gc in';
    d.tabIndex = 0;
    d.setAttribute('role', 'button');
    d.style.setProperty('--n', i * 2 + 1);
    ['--gc', '--go', '--gb', '--gi', '--gf', '--gs'].forEach((v, j) => d.style.setProperty(v, p[j]));
    const sh = GAMES[x.id].cart || CART[x.id] || ['#2E3138', '#E6E3DB'];
    d.style.setProperty('--sh', sh[0]);
    d.style.setProperty('--si', sh[1]);
    d.innerHTML = INNER;
    d.querySelector('b').textContent = x.title;
    d.onclick = () => openGame(x.id);
    d.onkeydown = e => {
      if (e.target === d && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        openGame(x.id);
      }
    };
    const b = d.querySelector('.btn');
    if (b)
      b.onclick = async e => {
        e.stopPropagation();
        const y = M.lib[i];
        if (y.run) openGame(x.id);
        else launch(x.id);
      };
    const c = {
      id: x.id,
      i,
      el: d,
      cv: d.querySelector('canvas'),
      draw: GAMES[x.id].scene(),
      p: { mode: 'card', tx: 0, ty: 0 },
    };
    d.onpointermove = e => {
      const r = d.getBoundingClientRect();
      c.p.tx = (e.clientX - r.left) / r.width - 0.5;
      c.p.ty = (e.clientY - r.top) / r.height - 0.5;
      if (e.pointerType === 'mouse') {
        d.style.setProperty('--ry', c.p.tx * 14 + 'deg');
        d.style.setProperty('--rx', -c.p.ty * 9 + 'deg');
      }
    };
    d.onpointerleave = () => {
      c.p.tx = c.p.ty = 0;
      d.style.removeProperty('--rx');
      d.style.removeProperty('--ry');
    };
    CARDS.push(c);
    $('#lib').append(d);
  });
}
function libRender() {
  dockText();
  katCiz();
  CARDS.forEach(c => {
    const x = M.lib[c.i];
    c.el.classList.toggle('run', x.run);
    c.el.querySelector('small span').textContent = t(x.run ? 'g_run' : x.found ? 'g_ok' : 'g_no');
    const b = c.el.querySelector('.btn');
    if (b) {
      b.style.display = x.run ? 'none' : '';
      b.textContent = t(x.found ? 'g_start' : 'g_pick');
    }
  });
}
// ---- canli durum
let first = true,
  busyCine = null;
function onHub(m) {
  M = m;
  cards();
  const want = m.active || '';
  if ((!want || GAMES[want]) && (first || want !== (busyCine ?? G))) {
    const f = first;
    first = false;
    change(want, f);
  }
  S = m.active === G && G ? m.game : null;
  render();
  bootGo(want);
}
function openGame(g) {
  if (!M || M.single || g === (M.active || '')) return;
  const i = g ? M.lib.findIndex(x => x.id === g) : -1;
  send('open', i);
}
function render() {
  const on = !!(S && S.on),
    s = S || {};
  if (lost || G) {
    const st = lost ? 'lost' : s.status || 'closed';
    const tt = G && M && !M.single && innerWidth >= 760 ? M.lib.find(x => x.id === G).title + ' · ' : '';
    $('#stx').textContent = S || lost ? tt + t('st_' + st, s.detail || '') : '…';
    $('#dot').style.setProperty(
      '--c',
      st === 'ready' || st === 'paused'
        ? 'var(--ok)'
        : ['closed', 'unknown', 'error', 'lost'].includes(st)
          ? 'var(--red)'
          : '#F2A33A',
    );
    const sb = $('#start');
    if (sb) sb.style.display = S && st === 'closed' ? '' : 'none';
  } else if (M) {
    const r = M.lib.filter(x => x.run);
    $('#stx').textContent = r.length ? r.map(x => x.title).join(', ') : t('st_lib', M.lib.length);
    $('#dot').style.setProperty('--c', r.length ? 'var(--ok)' : 'var(--mute)');
  }
  if (M && !M.single && !G) libRender();
  if (G) {
    $$(`#s-${page} .tile`).forEach(b => {
      const k = b.dataset.op;
      b.disabled = !can(k);
      if (!(hold[k] > Date.now())) b.classList.toggle('on', on && !!s.tog[k]);
      b.setAttribute('aria-checked', b.classList.contains('on'));
    });
    GAMES[G].render(on, s);
  }
  const w = s.risky ? 'risky' : s.old ? 'old' : '';
  $('#warn').classList.toggle('s', !!w);
  if (w) $('#wtx').textContent = t(w);
  phone();
  wake();
}
function texts() {
  document.documentElement.lang = L[li];
  $$('[data-t]').forEach(e => {
    if (!e.classList.contains('arm')) e.textContent = t(e.dataset.t);
  });
  sndIcon();
  buildNav();
  for (const g in GAMES) GAMES[g].texts();
  $$('.num').forEach(e => put(e, val(e)));
  for (const k in shown) $(k).textContent = N(shown[k].to);
  go(page);
  render();
  requestAnimationFrame(place);
}
mkseg(
  $('#lang'),
  L.map(l => [l, l.toUpperCase()]),
  l => {
    li = L.indexOf(l);
    store.set('lang', l);
    setseg($('#lang'), l);
    texts();
  },
);
setseg($('#lang'), L[li]);
$$('[data-w]').forEach(b => (b.onclick = () => send(b.dataset.w)));
// ---- oyun degisimi
function apply(g) {
  G = g;
  S = M && M.active === g && g ? M.game : null;
  const r = document.documentElement;
  r.dataset.g = g;
  HERO.draw = g ? GAMES[g].scene() : null;
  buildNav();
  const bg = getComputedStyle(r).getPropertyValue('--bg').trim();
  $('meta[name=theme-color]').content = bg;
  if (DESK) send('bg', parseInt(bg.slice(1), 16));
  go(g ? last[g] || GAMES[g].nav[0] : 'lib');
  if (g) GAMES[g].enter();
  render();
  requestAnimationFrame(() => {
    size();
    place();
  });
}
async function change(g, start) {
  if (!g || g === G || calm || (start && !DESK)) {
    if (busyCine !== null) cineStop();
    const from = G;
    if (!start && (g || calm)) sound('');
    apply(g);
    if (!g && from && !calm && !start)
      requestAnimationFrame(() => {
        if (!G && page === 'lib') eject(from);
      });
    return;
  }
  await cinema(g, start);
}
// ---- sinematik gecis: yeni oyunun sahnesi tam ekrani kaplar, adi yazilir, sonra arayuz acilir. Tikla ya da Esc: gec
let cineId = 0,
  cineSkip = () => {},
  cineRaf = 0;
const cine = $('#cine'),
  cc = $('#cc');
function cineStop() {
  cineId++;
  busyCine = null;
  insStop();
  cancelAnimationFrame(cineRaf);
  cine.className = '';
  cine.getAnimations().forEach(a => a.cancel());
  hush();
}
const CLIP = {
  tow2: {
    i: [{ clipPath: 'circle(0% at 50% 40%)' }, { clipPath: 'circle(120% at 50% 40%)' }],
    o: [
      { opacity: 1, transform: 'none' },
      { opacity: 0, transform: 'scale(1.7)' },
    ],
  },
  mec: {
    i: [{ clipPath: 'polygon(0 0,0 0,-30% 100%,-30% 100%)' }, { clipPath: 'polygon(0 0,130% 0,100% 100%,0 100%)' }],
    o: [
      { clipPath: 'polygon(0 0,130% 0,100% 100%,-30% 100%)' },
      { clipPath: 'polygon(130% 0,130% 0,100% 100%,100% 100%)' },
    ],
  },
};
async function cinema(g, start) {
  cineStop();
  const id = ++cineId,
    me = () => id === cineId;
  busyCine = g;
  let skipped = false,
    go1;
  const skip = new Promise(r => (go1 = r));
  cineSkip = () => {
    if (!skipped) {
      skipped = true;
      hush();
      go1();
    }
  };
  const nap = ms => Promise.race([new Promise(r => setTimeout(r, ms)), skip]);
  if (!start && !G && page === 'lib') {
    await insert(g, M.lib.find(x => x.id === g).title, me, nap);
    if (!me()) return;
  }
  const c = GAMES[g].clip || CLIP[g] || CLIP.tow2,
    title = M.lib.find(x => x.id === g).title,
    draw = GAMES[g].scene(),
    ct = $('#ct');
  ct.innerHTML = '';
  let n = 0;
  title.split(' ').forEach((w, j) => {
    if (j) ct.append(' ');
    const em = document.createElement('em');
    [...w].forEach(ch => {
      const s = document.createElement('span');
      s.textContent = ch;
      em.append(s);
      s.animate(
        GAMES[g].letter ||
          (g === 'mec'
            ? [
                { opacity: 0, transform: 'translateX(70px) skewX(-24deg)' },
                { opacity: 1, transform: 'none' },
              ]
            : [
                { opacity: 0, transform: 'translateY(60px) scale(1.5)' },
                { opacity: 1, transform: 'none' },
              ]),
        {
          duration: 620,
          delay: (GAMES[g].titleMs || 560) + n++ * 34,
          easing: 'cubic-bezier(.15,.9,.25,1)',
          fill: 'backwards',
        },
      );
    });
    ct.append(em);
  });
  cine.className = 's c-' + g;
  const d = Math.min(1.5, devicePixelRatio || 1),
    W = innerWidth,
    H = innerHeight;
  cc.width = W * d;
  cc.height = H * d;
  const x = cc.getContext('2d');
  x.setTransform(d, 0, 0, d, 0, 0);
  const t0 = performance.now();
  let lt = t0;
  const p = { mode: 'full', tx: 0, ty: 0, t: 0 };
  (function f(now) {
    if (!me()) return;
    const dt = Math.min(0.05, Math.max(0, (now - lt) / 1000));
    lt = now;
    p.t = Math.max(0, (now - t0) / 1000);
    draw(x, W, H, dt, null, p);
    cineRaf = requestAnimationFrame(f);
  })(t0);
  sound(g);
  const a = cine.animate(c.i, { duration: 700, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'both' });
  await nap(720);
  if (!me()) return;
  a.finish();
  insStop();
  apply(g);
  await nap(GAMES[g].introMs || 1950);
  if (!me()) return;
  a.cancel();
  const o = cine.animate(c.o, { duration: skipped ? 260 : 620, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'both' });
  await new Promise(r => setTimeout(r, skipped ? 250 : 600));
  if (!me()) return;
  go(page);
  busyCine = null;
  cineId++;
  cancelAnimationFrame(cineRaf);
  cine.className = '';
  o.cancel();
}
cine.onclick = () => cineSkip();
addEventListener('keydown', e => {
  if (e.key === 'Escape') cineSkip();
});
// ---- sesler: hepsi burada uretilir, kayit ya da oyun sesi yok
let AC = null,
  bus = null,
  sndOn = store.get('snd') !== '0';
function ac() {
  try {
    AC = AC || new AudioContext();
    if (AC.state === 'suspended') AC.resume();
  } catch {}
  return AC;
}
function hush() {
  if (bus && AC) {
    const b = bus;
    bus = null;
    b.gain.cancelScheduledValues(AC.currentTime);
    b.gain.setTargetAtTime(0, AC.currentTime, 0.06);
    setTimeout(() => b.disconnect(), 500);
  }
}
function sound(g) {
  if (!sndOn || !ac() || (AC.state !== 'running' && !DESK)) return;
  hush();
  const c = AC,
    t0 = c.currentTime + 0.03,
    out = (bus = c.createGain());
  out.gain.value = 0.32;
  const lim = c.createDynamicsCompressor();
  out.connect(lim).connect(c.destination);
  const env = (at, a, h, r, v) => {
    const e = c.createGain();
    e.gain.setValueAtTime(0, at);
    e.gain.linearRampToValueAtTime(v, at + a);
    e.gain.setValueAtTime(v, at + a + h);
    e.gain.exponentialRampToValueAtTime(0.0008, at + a + h + r);
    e.connect(out);
    return e;
  };
  const osc = (type, f, at, len, to, det = 0) => {
    const o = c.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(f, at);
    o.detune.value = det;
    o.connect(to);
    o.start(at);
    o.stop(at + len);
    return o;
  };
  const noise = (at, len, to, f0, f1, q = 1) => {
    const b = c.createBuffer(1, c.sampleRate * len, c.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(),
      f = c.createBiquadFilter();
    s.buffer = b;
    f.type = 'bandpass';
    f.Q.value = q;
    f.frequency.setValueAtTime(f0, at);
    f.frequency.exponentialRampToValueAtTime(f1, at + len);
    s.connect(f).connect(to);
    s.start(at);
  };
  if (!g) {
    [523.25, 392].forEach((f, i) => osc('sine', f, t0 + i * 0.07, 0.3, env(t0 + i * 0.07, 0.005, 0, 0.22, 0.35)));
    return;
  }
  if (g === '#boot') {
    osc('sine', 64, t0, 1, env(t0, 0.08, 0.1, 0.8, 0.5)).frequency.exponentialRampToValueAtTime(98, t0 + 0.5);
    noise(t0, 0.7, env(t0, 0.3, 0.05, 0.3, 0.12), 300, 1500, 0.8);
    CARDS.slice(0, 8).forEach((_, i) => {
      const a = t0 + 0.5 + i * 0.14,
        f = 392 * Math.pow(2, [0, 4, 7, 11, 14, 16, 19, 23][i] / 12);
      noise(a, 0.05, env(a, 0.001, 0.004, 0.04, 0.5), 2600, 1300, 1);
      osc('triangle', f, a, 0.9, env(a, 0.004, 0.03, 0.8, 0.2));
      osc('sine', f * 2, a, 0.5, env(a, 0.003, 0.01, 0.4, 0.07));
    });
    return;
  }
  if (g === '#in') {
    noise(t0, 0.35, env(t0, 0.12, 0.03, 0.2, 0.16), 900, 2600, 0.8);
    noise(t0 + 0.88, 0.4, env(t0 + 0.88, 0.06, 0.22, 0.1, 0.3), 1300, 600, 1.4);
    const k = t0 + 1.37;
    noise(k, 0.05, env(k, 0.001, 0.004, 0.04, 1.5), 3400, 1800, 1);
    noise(k + 0.028, 0.06, env(k + 0.028, 0.001, 0.006, 0.05, 1.1), 1500, 700, 1.2);
    osc('sine', 170, k, 0.2, env(k, 0.001, 0.01, 0.16, 1)).frequency.exponentialRampToValueAtTime(52, k + 0.15);
    [392, 587.33, 783.99].forEach((f, i) =>
      osc('triangle', f, k + 0.2 + i * 0.07, 0.6, env(k + 0.2 + i * 0.07, 0.006, 0.03, 0.45, 0.16)),
    );
    return;
  }
  if (g === '#out') {
    noise(t0, 0.05, env(t0, 0.001, 0.004, 0.04, 1.2), 2600, 1400, 1);
    osc('sine', 120, t0, 0.12, env(t0, 0.001, 0.01, 0.1, 0.7)).frequency.exponentialRampToValueAtTime(210, t0 + 0.09);
    noise(t0 + 0.07, 0.28, env(t0 + 0.07, 0.03, 0.08, 0.15, 0.22), 700, 1700, 1.2);
    noise(t0 + 0.74, 0.05, env(t0 + 0.74, 0.001, 0.004, 0.04, 0.4), 900, 500, 1);
    return;
  }
  if (GAMES[g].sound) {
    GAMES[g].sound({ c, t0, out, env, osc, noise });
    return;
  }
  if (g === 'mec') {
    [0, 0.17, 0.32, 0.45, 0.56, 0.66].forEach((s, i) => {
      noise(t0 + s, 0.07, env(t0 + s, 0.003, 0.01, 0.06, 0.5 + i * 0.07), 900, 260, 1.2);
      osc('sine', 120, t0 + s, 0.09, env(t0 + s, 0.003, 0, 0.08, 0.5)).frequency.exponentialRampToValueAtTime(
        55,
        t0 + s + 0.08,
      );
    });
    noise(t0 + 0.3, 0.8, env(t0 + 0.3, 0.5, 0.02, 0.28, 0.5), 400, 5200, 0.8);
    const h = t0 + 0.95;
    [164.81, 329.63, 493.88, 622.25, 830.61].forEach((f, i) => {
      osc('triangle', f, h, 2.3, env(h, 0.03, 0.25, 1.9, 0.15));
      osc('sine', f * 2, h + i * 0.09, 1.2, env(h + i * 0.09, 0.005, 0, 1, 0.09));
    });
    osc('sine', 82.4, h, 1.6, env(h, 0.01, 0.1, 1.4, 0.55));
    return;
  }
  // uzay yirtigi, motor, atmosfer gurultusu, inis motoru, konma; akor baslikla gelir
  noise(t0, 0.8, env(t0, 0.45, 0.05, 0.3, 0.4), 160, 2600, 0.9);
  const zp = env(t0 + 0.12, 0.05, 0.2, 0.5, 0.16);
  osc('sawtooth', 90, t0 + 0.12, 0.8, zp).frequency.exponentialRampToValueAtTime(1500, t0 + 0.5);
  osc('square', 1870, t0 + 0.16, 0.5, env(t0 + 0.16, 0.01, 0.06, 0.35, 0.05)).frequency.exponentialRampToValueAtTime(
    310,
    t0 + 0.55,
  );
  noise(t0 + 0.45, 1.8, env(t0 + 0.45, 0.1, 1.1, 0.55, 0.6), 1500, 200, 0.6);
  noise(t0 + 1.9, 1.9, env(t0 + 1.9, 0.45, 0.75, 0.65, 1.5), 140, 620, 0.5);
  noise(t0 + 2.1, 1.4, env(t0 + 2.1, 0.3, 0.5, 0.6, 0.35), 900, 4200, 0.7);
  osc('sine', 52, t0 + 2, 1.8, env(t0 + 2, 0.4, 0.7, 0.6, 0.6));
  noise(t0 + 3.5, 1.75, env(t0 + 3.5, 0.3, 1.1, 0.3, 1.1), 420, 130, 0.5);
  noise(t0 + 3.6, 1.5, env(t0 + 3.6, 0.5, 0.8, 0.2, 0.18), 2600, 900, 0.8);
  noise(t0 + 5.03, 0.7, env(t0 + 5.03, 0.01, 0.05, 0.6, 0.4), 900, 200, 0.7);
  const h = t0 + 5.02;
  osc('sine', 96, h, 1.3, env(h, 0.006, 0.05, 1.1, 0.9)).frequency.exponentialRampToValueAtTime(34, h + 0.9);
  const lp = c.createBiquadFilter();
  lp.type = 'lowpass';
  lp.Q.value = 3;
  lp.frequency.setValueAtTime(260, h);
  lp.frequency.exponentialRampToValueAtTime(2100, h + 0.7);
  lp.frequency.exponentialRampToValueAtTime(300, h + 2.2);
  lp.connect(env(h, 0.12, 0.5, 1.7, 0.3));
  [73.42, 146.83, 220, 293.66, 349.23].forEach(f => [-7, 6].forEach(d => osc('sawtooth', f, h, 2.4, lp, d)));
  const th = osc('sine', 440, h + 0.35, 1.8, env(h + 0.35, 0.2, 0.5, 1, 0.16)),
    vb = c.createOscillator(),
    vg = c.createGain();
  vb.frequency.value = 5.5;
  vg.gain.value = 7;
  vb.connect(vg).connect(th.frequency);
  vb.start(h + 0.35);
  vb.stop(h + 2.2);
  th.frequency.exponentialRampToValueAtTime(587.33, h + 0.8);
}
function sndIcon() {
  const b = $('#snd');
  b.innerHTML = ico(sndOn ? 'snd1' : 'snd0');
  b.title = t(sndOn ? 'sndon' : 'sndoff');
  b.setAttribute('aria-label', b.title);
}
$('#snd').onclick = () => {
  sndOn = !sndOn;
  store.set('snd', sndOn ? '1' : '0');
  sndIcon();
  if (sndOn) sound('');
  else hush();
};
addEventListener('pointerdown', () => {
  if (sndOn) ac();
});
// ---- sahneler: oyun ondeyken durur, ekran kartini oyuna birakir
const cv = $('#sky'),
  cx = cv.getContext('2d'),
  HERO = { draw: null, W: 0, H: 0, p: { mode: 'hero', tx: 0, ty: 0 } };
let raf = 0,
  lastT = 0;
function fit(c, x) {
  const r = { w: c.clientWidth, h: c.clientHeight },
    d = Math.min(2, devicePixelRatio || 1);
  if (!r.w) return null;
  if (c.width !== Math.round(r.w * d) || c.height !== Math.round(r.h * d)) {
    c.width = Math.round(r.w * d);
    c.height = Math.round(r.h * d);
  }
  x.setTransform(d, 0, 0, d, 0, 0);
  return r;
}
function size() {
  const r = fit(cv, cx);
  if (r) {
    HERO.W = r.w;
    HERO.H = r.h;
  }
  place();
  paint(0.001);
}
function paint(dt) {
  if (G) {
    if (HERO.draw && HERO.W) HERO.draw(cx, HERO.W, HERO.H, dt, S && S.on ? S : null, HERO.p);
  } else if (page === 'lib')
    CARDS.forEach(c => {
      const x = c.cv.getContext('2d'),
        r = fit(c.cv, x);
      if (r) c.draw(x, r.w, r.h, dt, null, c.p);
    });
}
const awake = () => !document.hidden && (focus || !DESK) && !calm;
function loop(n) {
  raf = 0;
  const dt = Math.min(0.06, (n - lastT) / 1000);
  if (dt >= 0.015 || !lastT) {
    lastT = n;
    if (insEl && !G);
    else if (!cine.classList.contains('s') || cine.getAnimations().length) paint(dt);
  }
  if (awake()) raf = requestAnimationFrame(loop);
}
function wake() {
  if (awake()) {
    if (!raf) {
      lastT = performance.now();
      raf = requestAnimationFrame(loop);
    }
  } else paint(0.15);
}
document.addEventListener('visibilitychange', wake);
$('#hero').onpointermove = e => {
  const r = cv.getBoundingClientRect();
  HERO.p.tx = (e.clientX - r.left) / r.width - 0.5;
  HERO.p.ty = (e.clientY - r.top) / r.height - 0.5;
};
$('#hero').onpointerleave = () => {
  HERO.p.tx = HERO.p.ty = 0;
};
new ResizeObserver(size).observe(cv);
new ResizeObserver(() => requestAnimationFrame(place)).observe($('#app'));
// ---- basla
texts();
if (DESK) {
  host.addEventListener('message', e => {
    const m = e.data;
    if (m.id) {
      const f = wait.get(m.id);
      wait.delete(m.id);
      f && f(m.res);
      return;
    }
    if (m.hotkey) {
      if (m.g === G) GAMES[G].hk[m.hotkey - 1]();
      return;
    }
    R = m.remote;
    focus = m.focus;
    $('#wpin').classList.toggle('on', m.pin);
    onHub(m.hub);
  });
  send('hello');
} else {
  $('#pf').onsubmit = e => {
    e.preventDefault();
    const c = $('#pc').value.replace(/\D/g, '');
    if (c.length === 6) pair(c);
  };
  $('#pc').oninput = e => {
    e.target.value = e.target.value.replace(/\D/g, '');
    if (e.target.value.length === 6) $('#pf').requestSubmit();
  };
  const take = () => {
    const h = location.hash.slice(1);
    if (!/^\d{6}$/.test(h)) return false;
    history.replaceState(null, '', '/');
    pair(h);
    return true;
  };
  addEventListener('hashchange', take);
  if (!take() && !token) pairUI(true);
  poll();
}
