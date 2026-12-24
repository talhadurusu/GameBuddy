// ---- ortak yardimcilar; oyun paketleri (40-*.js, 41-*.js) bunlari kullanir
const $ = s => document.querySelector(s),
  $$ = s => [...document.querySelectorAll(s)],
  host = window.chrome && chrome.webview,
  DESK = !!host,
  GAMES = {};
if (DESK) document.body.classList.add('desk');
Object.assign(T, {
  libh: ['Oyunların', 'Your games', 'Jouw spellen'],
  n_lib: ['Oyunlar', 'Games', 'Spellen'],
  skip: ['Geçmek için tıkla', 'Click to skip', 'Klik om over te slaan'],
  g_run: ['Açık', 'Running', 'Actief'],
  g_ok: ['Oynamaya hazır', 'Ready to play', 'Klaar om te spelen'],
  g_no: ['Bu bilgisayarda bulunamadı', 'Not found on this PC', 'Niet gevonden op deze pc'],
  g_pick: ['Yerini seç', 'Locate', 'Zoek'],
  g_start: ['Başlat', 'Start', 'Start'],
  sndon: ['Sesi kapat', 'Mute sound', 'Geluid uit'],
  sndoff: ['Sesi aç', 'Turn sound on', 'Geluid aan'],
  st_lib: ['{0} oyun', '{0} games', '{0} spellen'],
  r_unknown: ['Bir şey ters gitti', 'Something went wrong', 'Er ging iets mis'],
});
const store = {
  get: k => {
    try {
      return localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v);
    } catch {}
  },
};
let li = L.indexOf(store.get('lang') || '');
if (li < 0) li = Math.max(0, L.indexOf((navigator.language || '').slice(0, 2)));
if (li === 0 && !store.get('lang') && !(navigator.language || '').startsWith('tr')) li = 1;
const t = (k, ...a) => {
    let s = T[k] ? T[k][li] : k;
    a.forEach((v, i) => (s = s.split('{' + i + '}').join(v)));
    return s;
  },
  N = v => Number(v).toLocaleString(LOC[li]);
const I = {
  char: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',
  prog: '<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>',
  items: '<path d="M4 8l8-5 8 5v8l-8 5-8-5zM4 8l8 5 8-5M12 13v8"/>',
  craft: '<path d="M14 6a4 4 0 015-3l-2.500 2.500 2 2L21 5a4 4 0 01-5 5l-9 10-3-3 10-9z"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2.500"/><path d="M11 18.500h2"/>',
  god: '<path d="M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6z"/>',
  minhp: '<path d="M12 20S4 15 4 9a4 4 0 018-1.500A4 4 0 0120 9c0 6-8 11-8 11zM7 11h3l1.500-2.500L13.500 13l1-2H17"/>',
  ammo: '<path d="M8 21V9c0-3 1.500-5 2.500-6C11.500 4 13 6 13 9v12zM8 17h5M17 21v-9c0-2 .7-3.500 1.500-4.500"/>',
  inv: '<path d="M3 12s3-6 9-6c2 0 3.500.6 5 1.500M21 12s-3 6-9 6c-2 0-3.500-.6-5-1.500M4 20L20 4"/>',
  ttd: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
  stam: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  enc: '<path d="M6 9h12l2 12H4zM9 9a3 3 0 116 0"/>',
  dj: '<path d="M6 13l6-6 6 6M6 20l6-6 6 6"/>',
  Silah: '<path d="M3 8h17v4h-8l-1 3H8l-1 5H3l2-8H3zM20 8V6"/>',
  Zırh: '<path d="M8 3l4 2 4-2 5 4-3 4v10H6V11L3 7z"/>',
  Kask: '<path d="M4 14a8 8 0 0116 0v5h-5l-2-4H4zM13 15h7"/>',
  Mod: '<circle cx="12" cy="12" r="3.500"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  Sarf: '<path d="M9 3h6v4l3 4v10H6V11l3-4zM6 14h12"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  lib: '<rect x="3" y="4" width="8" height="16" rx="2"/><rect x="14" y="4" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="6" rx="2"/>',
  snd1: '<path d="M4 9v6h4l5 4V5L8 9zM16.5 9a4 4 0 010 6M19 6.500a8 8 0 010 11"/>',
  snd0: '<path d="M4 9v6h4l5 4V5L8 9zM17 9.500l5 5M22 9.500l-5 5"/>',
};
const ico = k => `<svg class="i" viewBox="0 0 24 24">${I[k]}</svg>`,
  calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---- baglanti: pencerede WebView2 mesaji, telefonda HTTPS. G = ekrandaki oyun ('' kutuphane), M = son durum
let G = '',
  M = null,
  S = null,
  R = null,
  focus = true,
  lost = false,
  seq = 0,
  token = store.get('token');
const wait = new Map(),
  cache = {};
function send(op, a = 0, g = G) {
  if (DESK)
    return new Promise(r => {
      const id = ++seq;
      wait.set(id, r);
      host.postMessage({ id, op, a, g });
    });
  return api('/api/cmd', { g, op, a }).then(r => r || { Ok: false, Code: 'noreply' });
}
async function getItems(g) {
  if (!cache[g]) {
    const r = DESK ? await send('items', 0, g) : await api('/api/items/' + g);
    if (r && r.length) cache[g] = r;
  }
  return cache[g] || [];
}
async function api(p, b) {
  try {
    const c = new AbortController(),
      tm = setTimeout(() => c.abort(), b ? 20000 : 4000);
    const r = await fetch(p, {
      method: b ? 'POST' : 'GET',
      body: b ? JSON.stringify(b) : undefined,
      headers: token ? { Authorization: 'Bearer ' + token } : {},
      signal: c.signal,
    });
    const j = await r.json();
    clearTimeout(tm);
    if (r.status === 401) {
      token = null;
      store.set('token', null);
      pairUI(true);
      return null;
    }
    if (p === '/api/pair' || p === '/api/wait') return { st: r.status, ...j };
    return r.ok ? j : null;
  } catch {
    return undefined;
  }
}
function pairUI(on) {
  $('#pair').classList.toggle('s', on);
  if (on) {
    S = M = null;
    render();
    setTimeout(() => $('#pc').focus(), 100);
  }
}
async function pair(c) {
  const r = await api('/api/pair', { code: c });
  const e = $('#perr');
  e.textContent = '';
  if (r && r.ticket) {
    const bt = $('#pf .btn'),
      pc = $('#pc');
    pc.value = '';
    pc.blur();
    pc.disabled = bt.disabled = true;
    $('#pair').classList.add('w');
    let x;
    do {
      await new Promise(z => setTimeout(z, 900));
      x = await api('/api/wait', { ticket: r.ticket });
    } while (x === undefined || (x && x.state === 'wait'));
    pc.disabled = bt.disabled = false;
    $('#pair').classList.remove('w');
    if (x && x.state === 'ok') {
      token = x.token;
      store.set('token', token);
      pairUI(false);
      return;
    }
    e.textContent = t(x && x.state === 'denied' ? 'pdeny' : 'pexp');
    return;
  }
  e.textContent = !r
    ? t('st_lost')
    : r.error === 'many'
      ? t('pmany')
      : r.error === 'wait'
        ? t('pwait', r.sec)
        : t('pcode');
  $('#pc').value = '';
  $('#pair').classList.remove('no');
  void $('#pair').offsetWidth;
  $('#pair').classList.add('no');
}
async function poll() {
  if (token && !document.hidden) {
    const r = await api('/api/state');
    if (r) {
      lost = false;
      onHub(r);
    } else if (r === undefined) {
      lost = true;
      S = null;
      render();
    }
  }
  setTimeout(poll, lost ? 1500 : 350);
}
// ---- bildirim ve efektler
let tt;
function toast(s, ok = true) {
  const e = $('#toast');
  e.textContent = s;
  e.className = ok ? 's' : 's bad';
  clearTimeout(tt);
  tt = setTimeout(() => (e.className = ok ? '' : 'bad'), ok ? 2600 : 4600);
}
function burst(el) {
  if (calm || !el) return;
  const r = el.getBoundingClientRect();
  for (let i = 0; i < 14; i++) {
    const p = document.createElement('i');
    p.className = 'sparkp';
    p.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;background:${['var(--hot)', 'var(--ink)', 'var(--rust)'][i % 3]}`;
    document.body.append(p);
    const a = Math.random() * 6.28,
      d = 40 + Math.random() * 60;
    p.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d + 24}px) scale(.2)`, opacity: 0 },
      ],
      { duration: 600 + Math.random() * 300, easing: 'cubic-bezier(.1,.8,.3,1)' },
    ).onfinish = () => p.remove();
  }
}
function fly(el, s, to) {
  if (calm || !el) return;
  const a = el.getBoundingClientRect(),
    b = $(to).getBoundingClientRect(),
    p = document.createElement('div');
  p.className = 'fly';
  p.textContent = s;
  p.style.left = a.left + 'px';
  p.style.top = a.top + 'px';
  document.body.append(p);
  p.animate(
    [
      { transform: 'none', opacity: 0 },
      { transform: 'translateY(-26px) scale(1.2)', opacity: 1, offset: 0.25 },
      { transform: `translate(${b.left - a.left}px,${b.top - a.top}px) scale(.8)`, opacity: 0 },
    ],
    { duration: 900, easing: 'cubic-bezier(.5,0,.2,1)' },
  ).onfinish = () => p.remove();
}
async function run(op, a, name, el, quiet) {
  if (!S || !S.on) {
    toast(t('r_notready'), false);
    return null;
  }
  el && el.classList.add('busy');
  navigator.vibrate && !DESK && navigator.vibrate(12);
  const r = (await send(op, a)) || { Ok: false, Code: 'error' };
  el && el.classList.remove('busy');
  const c = r.Code;
  if (!quiet || !r.Ok) toast(t(T['r_' + c] ? 'r_' + c : 'r_unknown', name, N(r.Before), N(r.After)), r.Ok);
  if (r.Ok && !quiet && c !== 'full') burst(el);
  return r;
}
// ---- sayfa iskeleti
let page = 'lib';
const last = {};
function buildNav() {
  $$('#nav button').forEach(b => b.remove());
  const ks = [...(M && M.single ? [] : ['lib']), ...(G ? GAMES[G].nav : []), ...(DESK ? ['phone'] : [])];
  ks.forEach(k => {
    const b = document.createElement('button');
    b.dataset.p = k;
    b.innerHTML = ico((GAMES[G] && GAMES[G].icon && GAMES[G].icon[k]) || k) + '<span></span>';
    b.lastChild.textContent = t('n_' + k);
    b.onclick = () => (k === 'lib' && G ? openGame('') : go(k));
    $('#nav').append(b);
  });
  if (DESK && G) {
    const b = document.createElement('button');
    b.id = 'start';
    b.innerHTML = ico('play') + '<span></span>';
    b.lastChild.textContent = t('start');
    b.title = t('startt');
    b.onclick = () => launch(G);
    b.oncontextmenu = e => {
      e.preventDefault();
      send('pick');
    };
    $('#nav').append(b);
  }
  $('#navi').style.setProperty('--k', ks.length);
}
function go(k) {
  page = k;
  last[G] = k;
  $$('nav [data-p]').forEach(b => b.classList.toggle('on', b.dataset.p === k));
  $$('section').forEach(s => s.classList.toggle('on', s.id === 's-' + k));
  $('#view').scrollTop = 0;
  place();
}
function place() {
  const b = $(`nav [data-p=${page}]`),
    n = $('#navi');
  if (!b) return;
  const row = innerWidth < 760;
  n.style.display = '';
  n.style.width = row ? b.offsetWidth + 'px' : '';
  n.style.transform = row ? `translateX(${b.offsetLeft}px)` : `translateY(${b.offsetTop}px)`;
  $$('.seg').forEach(seg);
}
function seg(e) {
  const o = e.querySelector('button.on'),
    i = e.querySelector('i');
  if (!i) return;
  i.style.width = o ? o.offsetWidth + 'px' : 0;
  if (o) i.style.transform = `translate(${o.offsetLeft}px, ${o.offsetTop + o.offsetHeight - 3}px)`;
}
function mkseg(e, arr, cb) {
  e.innerHTML = '<i></i>';
  arr.forEach(([v, s]) => {
    const b = document.createElement('button');
    b.textContent = s;
    b.dataset.v = v;
    b.onclick = () => cb(v, b);
    e.append(b);
  });
}
function setseg(e, v) {
  let ch = false;
  e.querySelectorAll('button').forEach(b => {
    const on = b.dataset.v === String(v);
    if (on !== b.classList.contains('on')) {
      b.classList.toggle('on', on);
      ch = true;
    }
  });
  if (ch) seg(e);
}
// acma-kapama karolari: [komut, kisayol yazisi]
const hold = {};
function tiles(box, list) {
  const n0 = $(box).children.length;
  list.forEach(([k, key], n) => {
    const b = document.createElement('button');
    b.className = 'tile in';
    b.id = 't-' + k;
    b.dataset.op = k;
    b.style.setProperty('--n', n0 + n + 2);
    b.setAttribute('role', 'switch');
    b.innerHTML =
      ico(k) +
      `<span class="t"><b data-t="${k}"></b><small data-t="${k}d"></small></span>${key ? `<span class="key pc-only">${key}</span>` : ''}<span class="sw"></span>`;
    b.onclick = () => flip(k);
    $(box).append(b);
  });
}
async function flip(k) {
  const b = $('#t-' + k);
  if (!S || !S.on || !S.can[k]) {
    toast(t(S && S.on ? 'r_unsupported' : 'r_notready', t(k)), false);
    return;
  }
  const on = !b.classList.contains('on');
  hold[k] = Date.now() + 20000;
  b.classList.toggle('on', on);
  const r = await run(k, on ? 1 : 0, t(k), null, true);
  if (!r || !r.Ok) b.classList.toggle('on', !on);
  else toast(t(on ? 'r_on' : 'r_off', t(k)));
  hold[k] = Date.now() + 700;
}
const val = e => Math.min(+e.dataset.max, Math.max(1, parseInt(e.value.replace(/\D/g, '') || '1', 10))),
  put = (e, v) => {
    e.value = N(Math.min(+e.dataset.max, Math.max(1, v)));
  };
function wire(e) {
  e.oninput = () => {
    const d = e.value.replace(/\D/g, '').slice(0, 9);
    e.value = d ? N(+d) : '';
  };
  e.onblur = () => put(e, val(e));
  e.onkeydown = k => {
    if (k.key === 'Enter') e.blur();
  };
}
function armed(id, op, k) {
  const b = $(id);
  let tm;
  const off = () => {
    clearTimeout(tm);
    b.classList.remove('arm');
    b.textContent = t(k);
  };
  b.onclick = () => {
    if (b.classList.contains('arm')) {
      off();
      run(op, 0, t(k), b);
    } else {
      b.classList.add('arm');
      b.textContent = t('sure');
      tm = setTimeout(off, 4000);
    }
  };
}
// ---- sayi gecisi
const shown = {};
function num(id, v, ok) {
  const e = $(id);
  if (!ok || v < 0) {
    e.textContent = '–';
    delete shown[id];
    return;
  }
  const c = shown[id];
  if (c && c.to === v) return;
  const from = c ? c.now : v,
    o = (shown[id] = { to: v, now: from });
  if (from === v || calm) {
    o.now = v;
    e.textContent = N(v);
    return;
  }
  const t0 = performance.now();
  (function f(n) {
    if (shown[id] !== o) return;
    const k = Math.min(1, (n - t0) / 700),
      z = 1 - Math.pow(1 - k, 4);
    o.now = from + (v - from) * z;
    e.textContent = N(Math.round(o.now));
    if (k < 1) requestAnimationFrame(f);
    else o.now = v;
  })(t0);
  e.animate([{ color: 'var(--hot)' }, { color: 'var(--ink)' }], { duration: 1100 });
}
const can = k => !!(S && S.on && S.can && S.can[k]);
