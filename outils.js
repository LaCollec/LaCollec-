(() => {
const grid = document.querySelector('.lc-grid');
if (!grid) return;
const num = t => parseFloat(String(t).match(/[\d.,]+/)?.[0].replace(',', '.'));
const fiche = c => c.fiche || document.getElementById(c.querySelector('[onclick]')?.getAttribute('onclick').match(/modal-[\w-]+/)?.[0]);
const specs = c => [...(fiche(c)?.querySelectorAll('.lc-spec-row') || [])].map(r => [...r.children].map(x => x.textContent.trim()));
const name = c => c.querySelector('.lc-car-name').textContent.trim();
const power = c => num(c.querySelector('.lc-car-badge')?.textContent);
const sprint = c => num(specs(c).find(s => /^0.?-?.?100/.test(s[0]))?.[1].replace('≈', ''));
const plain = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

document.head.insertAdjacentHTML('beforeend', `<style>.cp-hors{display:none!important}
.ot{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;padding:20px 32px 0}
.ot input,.ot select{background:#16161a;color:#f2f0ea;border:1px solid #444;padding:11px;font:14px Inter,sans-serif;min-width:220px}
.ot-cmp{color:#8b8b90;font-size:12px;cursor:pointer}
.ot-dlg{margin:auto;width:min(96vw,640px);max-height:90vh;padding:20px;background:#f2f0ea;color:#0a0a0b;font:13px 'JetBrains Mono',monospace}
.ot-dlg table{width:100%;border-collapse:collapse;table-layout:fixed}.ot-dlg td,.ot-dlg th{padding:8px 4px;border-bottom:1px solid #ccc;text-align:left;vertical-align:top}</style>`);

const bar = document.createElement('div');
bar.className = 'ot';
bar.innerHTML = `<input type="search" placeholder="Marque, modèle, propriétaire…" aria-label="Rechercher">
<select aria-label="Trier"><option value="">Pertinence</option><option value="pd">Puissance décroissante</option>
<option value="pc">Puissance croissante</option><option value="s">0-100 le plus rapide</option><option value="n">Nom (A à Z)</option><option value="l">Les plus aimées</option></select>
<button class="lc-car-btn" disabled>Comparer (0/2)</button>`;
grid.before(bar);
const [search, sort, compare] = bar.children;
let picked = [], rank = 0;

// Les valeurs inconnues vont à la fin.
const by = (f, dir) => (a, b) => (isNaN(f(a)) - isNaN(f(b))) || dir * (f(a) - f(b)) || 0;
const orders = { l: (a, b) => (b.dataset.likes || 0) - (a.dataset.likes || 0), pd: by(power, -1), pc: by(power, 1), s: by(sprint, 1), n: (a, b) => name(a).localeCompare(name(b)), '': (a, b) => a.rank - b.rank };

const keyOf = c => c.dataset.id || fiche(c)?.id;
const owner = c => c.querySelector('.lc-car-owner b')?.textContent.trim() || '';
const head = document.createElement('div');
head.className = 'ot';
bar.before(head);
let opened = false;
const hash = () => new URLSearchParams(location.hash.slice(1));

async function share(card) {
  const url = `${location.origin}${location.pathname}#v=${encodeURIComponent(keyOf(card))}`;
  try {
    if (navigator.share) return await navigator.share({ title: name(card), url });
    await navigator.clipboard.writeText(url);
    card.querySelector('.ot-share').textContent = 'Lien copié';
  } catch (e) {}
}

function update() {
  observer.disconnect();
  const q = plain(search.value.trim());
  const cards = [...grid.querySelectorAll(':scope > .lc-car')];
  cards.forEach(c => {
    c.rank ??= rank++;
    if (!c.querySelector('.ot-cmp')) c.querySelector('.lc-car-body').insertAdjacentHTML('beforeend', '<label class="ot-cmp"><input type="checkbox"> Comparer</label>');
    const text = plain(name(c) + ' ' + c.querySelector('.lc-car-owner').textContent);
    const who = hash().get('p');
    c.classList.toggle('cp-hors', !text.includes(q) || (!!who && owner(c) !== who));
    if (!c.querySelector('.ot-share')) {
      const b = Object.assign(document.createElement('button'), { className: 'lc-car-btn ot-share', textContent: 'Partager' });
      b.onclick = () => share(c);
      c.querySelector('.lc-car-body').append(b);
    }
    const o = c.querySelector('.lc-car-owner b');
    if (o) { o.style.cssText = 'cursor:pointer;text-decoration:underline'; o.title = 'Voir son garage'; o.tabIndex = 0; }
  });
  cards.sort(orders[sort.value]).forEach(c => grid.append(c));
  picked = picked.filter(c => c.isConnected);
  compare.textContent = `Comparer (${picked.length}/2)`;
  compare.disabled = picked.length !== 2;
  const who = hash().get('p');
  head.textContent = '';
  if (who) {
    const theirs = cards.filter(c => owner(c) === who && c.style.display !== 'none');
    const total = theirs.reduce((s, c) => s + (power(c) || 0), 0);
    head.innerHTML = '<h3></h3><a class="lc-back-link" href="#">Voir tout le garage</a>';
    head.firstChild.textContent = `Le garage de ${who} · ${theirs.length} voiture(s) · ${total} ch cumulés`;
  }
  const wanted = !opened && cards.find(c => keyOf(c) === hash().get('v'));
  if (wanted) { opened = true; wanted.scrollIntoView({ block: 'center' }); fiche(wanted)?.showModal(); }
  observer.observe(grid, { childList: true });
}
const observer = new MutationObserver(update);
search.oninput = sort.onchange = update;

grid.addEventListener('change', e => {
  if (!e.target.closest('.ot-cmp')) return;
  const card = e.target.closest('.lc-car');
  picked = picked.filter(c => c !== card);
  if (e.target.checked) picked.push(card);
  if (picked.length > 2) picked.shift().querySelector('.ot-cmp input').checked = false;
  update();
});

const visit = e => {
  const o = e.target.closest('.lc-car-owner b');
  if (o) location.hash = new URLSearchParams({ p: o.textContent.trim() });
};
grid.addEventListener('click', visit);
grid.addEventListener('keydown', e => { if (e.key === 'Enter') visit(e); });
addEventListener('hashchange', update);
document.addEventListener('cp-likes', update);

compare.onclick = () => {
  const data = picked.map(c => Object.fromEntries(specs(c)));
  const keys = [...new Set(data.flatMap(Object.keys))];
  const d = document.createElement('dialog');
  d.className = 'ot-dlg';
  const table = document.createElement('table');
  [['', ...picked.map(name)], ...keys.map(k => [k, ...data.map(x => x[k] || '—')])].forEach((row, i) => {
    const tr = table.insertRow();
    row.forEach(v => tr.appendChild(document.createElement(i ? 'td' : 'th')).textContent = v);
  });
  d.innerHTML = '<form method="dialog"><button class="lc-car-btn" style="color:#0a0a0b;border-color:#0a0a0b">Fermer</button></form>';
  d.append(table);
  d.onclose = () => d.remove();
  document.body.append(d);
  d.showModal();
};
update();
})();
