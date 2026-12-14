// ---- kutuphane kategorileri: her oyun kendi paketinde tur:['rpg','nis'] gibi bir ya da daha cok tur yazar
const KAT = {
  aks: ['Aksiyon ve macera', 'Action & adventure', 'Actie & avontuur'],
  rpg: ['Rol yapma', 'Role-playing', 'Rollenspel'],
  nis: ['Nişancı', 'Shooter', 'Shooter'],
  kor: ['Korku', 'Horror', 'Horror'],
  sim: ['Simülasyon', 'Simulation', 'Simulatie'],
};
Object.assign(T, {
  katsec: ['Kategori seç', 'Choose a category', 'Kies een categorie'],
  kat_hepsi: ['Tümü', 'All', 'Alles'],
  kat_yuklu: ['Yüklü', 'Installed', 'Geïnstalleerd'],
});
for (const k in KAT) T['kat_' + k] = KAT[k];

$('#s-lib h1').insertAdjacentHTML('afterend', '<div id="kat" role="group"></div>');
let kat = 'hepsi';
const katUyar = (c, k) =>
  k === 'hepsi' || (k === 'yuklu' ? M.lib[c.i].found || M.lib[c.i].run : (GAMES[c.id].tur || []).includes(k));

// kalan kartlar yeni yerine kayar, yeni gelenler belirir
function katSec(k, oynat = true) {
  if (k === kat) return;
  const eski = new Map(CARDS.filter(c => !c.el.hidden).map(c => [c, c.el.getBoundingClientRect()]));
  kat = k;
  katCiz();
  if (!oynat || calm) return;
  $('#lib').classList.add('q');
  CARDS.filter(c => !c.el.hidden).forEach(c => {
    const a = eski.get(c),
      b = c.el.getBoundingClientRect();
    c.el.animate(
      a
        ? [{ transform: `translate(${a.left - b.left}px,${a.top - b.top}px)` }, { transform: 'none' }]
        : [
            { opacity: 0, transform: 'scale(.94)' },
            { opacity: 1, transform: 'none' },
          ],
      { duration: 320, easing: 'cubic-bezier(.2,.8,.2,1)' },
    );
  });
  paint(0.001);
}
// dugmeleri, sayilari ve kartlarin gorunurlugunu gunceller
function katCiz() {
  const E = $('#kat');
  if (!E.children.length)
    ['hepsi', 'yuklu', ...Object.keys(KAT)].forEach(k => {
      const b = document.createElement('button');
      b.dataset.k = k;
      b.innerHTML = '<span></span><i></i>';
      b.onclick = () => {
        katSec(k);
        E.scrollTo({ left: b.offsetLeft - (E.clientWidth - b.offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
      };
      E.append(b);
    });
  E.setAttribute('aria-label', t('katsec'));
  const say = k => CARDS.filter(c => katUyar(c, k)).length;
  if (!say(kat)) kat = 'hepsi';
  [...E.children].forEach(b => {
    const k = b.dataset.k,
      n = say(k);
    b.hidden = !n || (k === 'yuklu' && n === CARDS.length);
    b.classList.toggle('on', k === kat);
    b.setAttribute('aria-pressed', k === kat);
    b.children[0].textContent = t('kat_' + k);
    b.children[1].textContent = n;
  });
  CARDS.forEach(c => (c.el.hidden = !katUyar(c, kat)));
}
