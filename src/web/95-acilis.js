// ---- acilis: ad ortada bekler, sahneler hazir olunca konsol yukselir, kartuslar yuvadan cikip yerlerine ucar. Tikla ya da Esc: gec
let bootOn = true;
const bootEl = $('#boot'),
  bootAt = performance.now();
function bootEnd(fade) {
  if (!bootOn) return;
  bootOn = false;
  document.body.classList.remove('bt');
  $('#dock').style.cssText = '';
  dockText();
  const x = () => {
    bootEl.remove();
    unq();
  };
  if (fade && !calm)
    bootEl.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 280, fill: 'both' }).finished.then(x, x);
  else x();
}
async function bootGo(want) {
  if (!bootOn || bootGo.on) return;
  bootGo.on = true;
  const nap = ms => new Promise(r => setTimeout(r, ms)),
    frame = () =>
      new Promise(r => {
        requestAnimationFrame(() => requestAnimationFrame(r));
        setTimeout(r, 200);
      });
  if (want) {
    await nap(G === want && busyCine === null ? 0 : 760);
    bootEnd(true);
    return;
  }
  await frame();
  size();
  paint(0.016);
  await nap(Math.max(60, 900 - (performance.now() - bootAt)));
  await frame();
  if (!bootOn) return;
  if (G || !CARDS.length) {
    bootEnd(true);
    return;
  }
  const A = [],
    L = [],
    an = (e, k, o) => {
      const a = e.animate(k, { easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both', ...o });
      a.pause();
      A.push(a);
      return a;
    },
    D = $('#dock'),
    dr = D.getBoundingClientRect(),
    wm = bootEl.querySelector('b'),
    br = $('#brand b').getBoundingClientRect(),
    wr = wm.getBoundingClientRect();
  const stop = () => {
      A.forEach(a => a.cancel());
      hush();
      bootEnd(false);
      removeEventListener('keydown', key);
    },
    key = e => {
      if (e.key === 'Escape') stop();
    };
  bootEl.onclick = stop;
  addEventListener('keydown', key);
  ac();
  bootEl.style.background = 'none';
  document.body.classList.remove('bt');
  an(bootEl.querySelector('small'), [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
  an(bootEl.querySelector('i'), [{ opacity: 1 }, { opacity: 0 }], { duration: 200 });
  an(
    wm,
    [
      { transform: 'none' },
      { transform: `translate(${br.left - wr.left}px,${br.top - wr.top}px) scale(${br.height / wr.height})` },
    ],
    { duration: 720, easing: 'cubic-bezier(.6,0,.15,1)' },
  );
  an($('#brand'), [{ opacity: 0.002 }, { opacity: 1 }], { delay: 660, duration: 120 });
  an(wm.parentNode, [{ opacity: 1 }, { opacity: 0 }], { delay: 720, duration: 120 });
  [...$('#bar').children]
    .filter(e => e.id !== 'brand')
    .forEach(e => an(e, [{ opacity: 0.002 }, { opacity: 1 }], { delay: 700, duration: 400 }));
  const row = innerWidth < 760;
  an(
    $('#nav'),
    [
      { opacity: 0.002, transform: row ? 'translateY(40px)' : 'translateX(-24px)' },
      { opacity: 1, transform: 'none' },
    ],
    { delay: 560, duration: 560 },
  );
  for (const e of ['#s-lib h1', '#kat']) an($(e), [{ opacity: 0.002 }, { opacity: 1 }], { delay: 500, duration: 450 });
  D.querySelector('.ds span').textContent = '';
  an(D, [{ transform: 'translateY(180px)' }, { transform: 'none' }], { duration: 640 });
  CARDS.forEach((c, i) => {
    const r = c.el.getBoundingClientRect(),
      x = dr.left + dr.width / 2 - r.left - r.width / 2,
      s = 0.62,
      y = dr.top - r.top - r.height / 2,
      h = r.height * s,
      at = 480 + Math.min(i, 7) * 140;
    L.push([at, c.el.style.getPropertyValue('--gc')]);
    an(
      c.el,
      [
        { transform: `translate(${x}px,${y + h * 0.5 + 15}px) scale(${s})`, easing: 'cubic-bezier(.2,.7,.4,1)' },
        {
          transform: `translate(${x}px,${y - h * 0.28}px) scale(${s})`,
          offset: 0.36,
          easing: 'cubic-bezier(.45,0,.15,1)',
        },
        { transform: `translate(${-x * 0.015}px,-7px) scale(1.015)`, offset: 0.86, easing: 'ease-in-out' },
        { transform: 'none' },
      ],
      { delay: at, duration: 780 },
    );
    an(c.el, [{ opacity: 0.002 }, { opacity: 0.002 }], { duration: at, fill: 'backwards' });
  });
  // ilk cizim agir: kareler akici olana kadar bekle, sonra hepsini birden oynat
  for (let k = 0, ok = 0, p = performance.now(); k < 90 && ok < 4 && performance.now() - p < 1500; k++) {
    const q = performance.now();
    await new Promise(r => {
      requestAnimationFrame(r);
      setTimeout(r, 250);
    });
    ok = performance.now() - q < 30 ? ok + 1 : 0;
  }
  if (!bootOn) return;
  A.forEach(a => a.play());
  sound('#boot');
  L.forEach(([at, c]) =>
    setTimeout(() => {
      if (bootOn) {
        D.style.setProperty('--dc', c);
        D.style.setProperty('--dl', 1);
      }
    }, at),
  );
  await Promise.all(A.map(a => a.finished)).then(
    () => {
      removeEventListener('keydown', key);
      bootEnd(false);
      A.forEach(a => a.cancel());
    },
    () => {},
  );
}
if (calm || (!DESK && !token)) {
  bootOn = false;
  bootEl.remove();
} else {
  document.body.classList.add('bt');
  $('#lib').classList.add('q');
  if (!DESK)
    setTimeout(() => {
      if (!bootGo.on) bootEnd(true);
    }, 4000);
}
// pencere: ilk kare cizilince yerel acilis ekrani yerini sayfaya birakir
if (DESK) {
  let d = false;
  const go1 = () => {
    if (!d) {
      d = true;
      send('shown');
    }
  };
  requestAnimationFrame(() => requestAnimationFrame(go1));
  setTimeout(go1, 700);
}
