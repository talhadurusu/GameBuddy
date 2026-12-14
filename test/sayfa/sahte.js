// Sayfayı uygulama olmadan çalıştıran sahte ev sahibi. sahte.py, OYUN ve ESYA verilerini önüne ekler.
localStorage.setItem('lang', localStorage.getItem('lang') || 'tr');
window.chrome = window.chrome || {};
window.ops = []; // sayfanın gönderdiği komutlar, denetim bunlara bakar
const fk = { active: '', run: {} };
for (const id in OYUN) fk[id] = OYUN[id].durum;

const gonder = d => setTimeout(() => chrome.webview.l.forEach(f => f({ data: JSON.parse(JSON.stringify(d)) })), 15);
const cevapla = m => {
  const g = fk[m.g];
  if (m.op === 'open') fk.active = m.a < 0 ? '' : Object.keys(OYUN)[m.a];
  if (m.op === 'items')
    return (
      ESYA[m.g] || [
        [0, 'Silah', 'Tabanca', 'Biggest Fan', 1],
        [1, 'Silah', 'Pompalı', 'Last Whisper', 1],
      ]
    );
  if (m.op === 'start') return { ok: true };
  if (m.op === 'money') return { Ok: true, Code: 'changed', Before: g.money, After: (g.money += m.a) };
  if (m.op === 'mxp') return { Ok: true, Code: 'm_xp', Before: g.xp, After: (g.xp += m.a) };
  if (g && m.op in g.tog) g.tog[m.op] = !!m.a;
  return { Ok: true, Code: 'done' };
};
const push = () =>
  gonder({
    hub: {
      active: fk.active,
      single: false,
      lib: Object.keys(OYUN).map(id => ({ id, title: OYUN[id].ad, run: !!fk.run[id], found: OYUN[id].yok !== true })),
      game: fk.active ? fk[fk.active] : null,
    },
    remote: { on: false, error: '' },
    focus: true,
    pin: false,
  });
chrome.webview = {
  l: [],
  addEventListener(_, f) {
    this.l.push(f);
  },
  postMessage(m) {
    ops.push(m.op);
    gonder({ id: m.id, res: cevapla(m) });
    push();
  },
};
