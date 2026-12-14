// ---- kartus ve konsol: secilen oyun konsola takilir, kutuphaneye donunce cikar
Object.assign(T, {
  d_idle: ['Bir kartuş seç', 'Pick a cartridge', 'Kies een cartridge'],
  d_read: ['Okunuyor…', 'Reading…', 'Lezen…'],
});
const CART = { tow2: ['#24525A', '#F6EBD3'], mec: ['#DCE2E6', '#2B3238'], wit3: ['#2E3035', '#DDD6C8'] }; // govde, yazi; yeni oyun kendi paketinde cart:[..] verebilir
const DOCK =
  '<div class="dk k"><div class="tp"><div class="pl"></div><div class="cl"></div></div><div class="sl"></div></div><div class="dk f"><div class="tp"><div class="pl"></div><div class="cl"></div></div><div class="fr"><div class="ds"><em>GameBuddy</em><span></span><i></i></div></div></div>';
const INNER = `<div class="cb"><div class="sh"><div class="gr"><i></i><em>GameBuddy</em><i></i></div><div class="lb"><canvas></canvas><b></b></div><div class="fo"><small><i></i><span></span></small>${DESK ? '<button class="btn"></button>' : ''}</div></div><div class="pn"></div></div>`;
$('#s-lib').insertAdjacentHTML('beforeend', `<div id="dock" aria-hidden="true">${DOCK}</div>`);
const dockText = () => {
  $('#dock .ds span').textContent = t('d_idle');
};
// q kalkinca giris animasyonu bastan oynamasin
function unq() {
  const L = $('#lib');
  L.classList.remove('q');
  L.getAnimations({ subtree: true }).forEach(a => {
    const e = a.effect;
    if (a.animationName && !e.pseudoElement && e.target.classList.contains('in')) a.finish();
  });
}
let insEl = null;
function insStop() {
  if (!insEl) return;
  insEl.remove();
  insEl = null;
  $('#dock').style.visibility = '';
  CARDS.forEach(c => (c.el.style.visibility = ''));
}
// konsolun ve kartusun kopyasi ust katmanda oynar; kartus, konsolun arka ve on yuzu arasindan gecer
function insStage(g, out) {
  insStop();
  const c = CARDS.find(x => x.id === g),
    D = $('#dock');
  if (c && c.el.hidden) katSec('hepsi', false);
  if (!c || !D.offsetWidth) return null;
  const dr = D.getBoundingClientRect(),
    cr = c.el.getBoundingClientRect(),
    w = c.el.offsetWidth,
    h = c.el.offsetHeight,
    el = document.createElement('div');
  el.id = 'ins';
  if (out) el.className = 'out';
  el.innerHTML = `<div class="ve"></div><div class="st"><div class="dkw"></div><div class="lt"></div><div class="wr"></div><div class="dkw"></div></div>`;
  const [ve, st] = el.children,
    [kb, lt, wr, kf] = st.children;
  for (const k of [kb, kf]) {
    k.style.cssText = `left:${dr.left}px;top:${dr.top}px;width:${dr.width}px;height:${dr.height}px`;
    k.innerHTML = DOCK;
  }
  kb.querySelector('.f').remove();
  kf.querySelector('.k').remove();
  const k = c.el.cloneNode(true),
    cv2 = k.querySelector('canvas');
  cv2.width = c.cv.width;
  cv2.height = c.cv.height;
  if (c.cv.width && c.cv.height) cv2.getContext('2d').drawImage(c.cv, 0, 0);
  k.classList.remove('in');
  k.removeAttribute('tabindex');
  const sx = dr.left + dr.width / 2,
    sy = dr.top + 15;
  k.style.cssText += `;left:${sx - w / 2}px;top:${sy - h}px;width:${w}px;visibility:visible`;
  wr.append(k);
  wr.style.clipPath = `inset(-200px -200px ${innerHeight - dr.top - 21}px -200px)`;
  wr.style.perspectiveOrigin = `${sx}px ${sy - h / 2}px`;
  el.style.setProperty('--gc', c.el.style.getPropertyValue('--gc'));
  lt.style.cssText = `left:${sx - 260}px;top:${sy - 170}px;width:520px;height:340px`;
  st.style.transformOrigin = `${sx}px ${sy - h * 0.45}px`;
  document.body.append(el);
  insEl = el;
  D.style.visibility = c.el.style.visibility = 'hidden';
  const s = (innerWidth < 760 ? 166 : 192) / w;
  return {
    el,
    ve,
    st,
    k,
    kb,
    kf,
    lt,
    s,
    say: x => (kf.querySelector('.ds span').textContent = x),
    lit: (on, col) => {
      el.style.setProperty('--dl', on ? 1 : 0);
      el.style.setProperty('--dc', on ? c.el.style.getPropertyValue('--gc') : '');
      if (on) el.style.setProperty('--dt', '#fff');
      else ['--dc', '--dt'].forEach(v => el.style.removeProperty(v));
    },
    home: `translate(${cr.left + cr.width / 2 - sx}px,${cr.top + cr.height / 2 - (sy - h / 2)}px)`,
    at: (y, r = '') => `translate(0px,${y}px) ${r} scale(${s})`,
    deep: Math.min(
      innerWidth < 760 ? 80 : 90,
      (h - c.el.querySelector('.lb').offsetTop - c.el.querySelector('.lb').offsetHeight) * s,
    ),
  };
}
async function insert(g, title, me, nap) {
  const q = insStage(g);
  if (!q) return;
  const E = 'cubic-bezier(.3,.05,.2,1)',
    { k } = q;
  q.el.onclick = () => cineSkip();
  q.say(t('d_idle'));
  sound('#in');
  q.ve.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, fill: 'both' });
  // kalk, don, yuvanin ustunde hizalan
  k.animate(
    [
      { transform: q.home + ' rotateY(0deg) rotateZ(0deg) scale(1)', easing: 'cubic-bezier(.3,0,.5,1)' },
      {
        transform: q.home + ' translateY(-26px) rotateY(0deg) rotateZ(-3deg) scale(1.06)',
        offset: 0.22,
        easing: 'cubic-bezier(.5,0,.15,1)',
      },
      { transform: q.at(-74, 'rotateY(-24deg) rotateZ(2deg)'), offset: 0.8, easing: 'ease-out' },
      { transform: q.at(-66, 'rotateY(0deg) rotateZ(0deg)') },
    ],
    { duration: 860, fill: 'both' },
  );
  await nap(880);
  if (!me()) return;
  // yuvaya gir, diren, sonra otur
  k.animate(
    [
      { transform: q.at(-66), easing: 'cubic-bezier(.5,0,.6,1)' },
      { transform: q.at(q.deep * 0.5), offset: 0.52, easing: 'ease-out' },
      { transform: q.at(q.deep * 0.56), offset: 0.74, easing: 'cubic-bezier(.7,0,.9,.4)' },
      { transform: q.at(q.deep + 4), offset: 0.9, easing: 'ease-out' },
      { transform: q.at(q.deep) },
    ],
    { duration: 560, fill: 'both' },
  );
  await nap(495);
  if (!me()) return;
  q.lit(true);
  q.say(t('d_read'));
  navigator.vibrate && !DESK && navigator.vibrate(18);
  for (const d of [q.kb, q.kf])
    d.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(5px)', offset: 0.25 },
        { transform: 'translateY(-1.5px)', offset: 0.6 },
        { transform: 'none' },
      ],
      { duration: 280, easing: 'ease-out' },
    );
  q.lt.animate(
    [
      { opacity: 0, transform: 'scale(.4)' },
      { opacity: 0.75, transform: 'scale(1)', offset: 0.35 },
      { opacity: 0.4, transform: 'scale(1.15)' },
    ],
    { duration: 760, fill: 'both', easing: 'ease-out' },
  );
  await nap(330);
  if (!me()) return;
  q.say(title);
  q.st.animate([{ transform: 'none' }, { transform: 'scale(1.22)' }], {
    duration: 1300,
    easing: 'cubic-bezier(.5,0,.4,1)',
    fill: 'both',
  });
  await nap(430);
}
async function eject(g) {
  const L = $('#lib');
  L.classList.add('q');
  const q = insStage(g, true);
  if (!q) {
    unq();
    return;
  }
  const el = q.el;
  sound('#out');
  q.lit(true);
  q.say(t('d_idle'));
  setTimeout(() => q.lit(false), 160);
  q.ve.animate([{ opacity: 0.8 }, { opacity: 0 }], { duration: 760, fill: 'both', easing: 'ease-in' });
  await q.k
    .animate(
      [
        { transform: q.at(q.deep), easing: 'ease-out' },
        { transform: q.at(q.deep + 4), offset: 0.1, easing: 'cubic-bezier(.2,.8,.3,1)' },
        { transform: q.at(-40), offset: 0.42, easing: 'cubic-bezier(.5,0,.2,1)' },
        { transform: q.home + ' rotateZ(0deg) scale(1)' },
      ],
      { duration: 820, fill: 'both' },
    )
    .finished.catch(() => {});
  if (insEl === el) insStop();
  setTimeout(() => unq(), 600);
}
