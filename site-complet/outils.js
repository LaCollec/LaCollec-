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
.lc-grid .lc-car-photo{cursor:zoom-in}
.ot-full{margin:auto;width:100vw;height:100dvh;max-width:100vw;max-height:100dvh;border:0;padding:12px;background:#000;color:#f2f0ea;text-align:center}
.ot-zone{height:calc(100dvh - 130px);overflow:auto;margin-top:8px}
.ot-zone img{width:100%;height:100%;object-fit:contain;cursor:zoom-in}
.ot-zone img.zoom{width:220%;height:auto;cursor:zoom-out}
.sh{margin:auto;width:min(92vw,380px);max-height:94dvh;padding:0;overflow:auto;background:#16161a;color:#f2f0ea;border:1px solid rgba(242,240,234,.12);border-top:4px solid #ff5a1f;border-radius:4px;text-align:center}
.sh::backdrop,.ot-dlg::backdrop{background:rgba(4,4,5,.86);backdrop-filter:blur(4px)}
.sh form{display:flex;justify-content:space-between;align-items:center;padding:12px 18px;border-bottom:1px solid rgba(242,240,234,.12)}
.sh-logo{font:20px Anton,sans-serif}.sh-logo b{color:#ff5a1f;font-weight:400}
.sh-close{background:none;border:0;color:#f2f0ea;font-size:26px;cursor:pointer}
.sh-body{padding:20px 22px 24px}
.sh-eyebrow{font:11px 'JetBrains Mono',monospace;letter-spacing:.3em;color:#ff5a1f}
.sh h3{font:400 26px/1.2 Anton,sans-serif;text-transform:uppercase;margin:8px 0 18px}
.sh-qr{background:#fff;padding:8px;width:min(100%,240px);margin:auto;border-radius:2px}.sh-qr img{display:block;width:100%}
.sh-hint{font:11px 'JetBrains Mono',monospace;color:#8b8b90;margin:10px 0 18px}
.sh-main,.sh-second{display:block;width:100%;box-sizing:border-box;padding:14px;margin-top:10px;border-radius:2px;font:700 13px 'JetBrains Mono',monospace;text-transform:uppercase;text-decoration:none;cursor:pointer}
.sh-main{background:#ff5a1f;color:#0a0a0b;border:1px solid #ff5a1f}
.sh-second{color:#f2f0ea;border:1px solid #f2f0ea}
.ot-top{position:fixed;right:16px;bottom:16px;z-index:60;background:#ff5a1f;border-color:#ff5a1f;color:#0a0a0b;font-weight:700;padding:14px 20px}
.ot-nav{display:flex;gap:6px}.ot-nav button{background:none;border:1px solid rgba(242,240,234,.3);color:#f2f0ea;width:30px;height:26px;cursor:pointer;font-size:16px;line-height:1}.ot-nav button:hover{background:#ff5a1f;border-color:#ff5a1f;color:#0a0a0b}
.ot-cmp{color:#8b8b90;font-size:12px;cursor:pointer}
.ot-dlg{margin:auto;width:min(96vw,680px);max-height:90dvh;padding:0 20px 20px;overflow:auto;background:#16161a;color:#f2f0ea;border:1px solid rgba(242,240,234,.12);border-top:4px solid #ff5a1f;border-radius:4px;font:13px 'JetBrains Mono',monospace}
.ot-dlg form{display:flex;justify-content:space-between;align-items:center;padding:12px 0;border-bottom:1px solid rgba(242,240,234,.12)}
.ot-dlg table{width:100%;border-collapse:collapse;table-layout:fixed}
.ot-dlg td,.ot-dlg th{padding:10px 6px;border-bottom:1px solid rgba(242,240,234,.12);text-align:left;vertical-align:top;overflow-wrap:anywhere}
.ot-dlg th{font:400 19px/1.2 Anton,sans-serif;text-transform:uppercase;color:#ff5a1f;padding-top:18px}
.ot-dlg td:first-child{color:#8b8b90}</style>`);

const bar = document.createElement('div');
bar.className = 'ot';
bar.innerHTML = `<input type="search" placeholder="Marque, modèle, propriétaire…" aria-label="Rechercher">
<select aria-label="Trier"><option value="">Pertinence</option><option value="pd">Puissance décroissante</option>
<option value="pc">Puissance croissante</option><option value="s">0-100 le plus rapide</option><option value="n">Nom (A à Z)</option><option value="l">Les plus aimées</option><option value="new">Nouveautés</option></select>
<button class="lc-car-btn" disabled>Comparer (0/2)</button>`;
grid.before(bar);
const [search, sort, compare] = bar.children;
let picked = [], rank = 0;

// Les valeurs inconnues vont à la fin.
const by = (f, dir) => (a, b) => (isNaN(f(a)) - isNaN(f(b))) || dir * (f(a) - f(b)) || 0;
const orders = { new: (a, b) => (new Date(b.dataset.created || 0) - new Date(a.dataset.created || 0)) || a.rank - b.rank, l: (a, b) => (b.dataset.likes || 0) - (a.dataset.likes || 0), pd: by(power, -1), pc: by(power, 1), s: by(sprint, 1), n: (a, b) => name(a).localeCompare(name(b)), '': (a, b) => a.rank - b.rank };

const keyOf = c => c.dataset.id || fiche(c)?.id;
const owner = c => c.querySelector('.lc-car-owner b')?.textContent.trim() || '';
const head = document.createElement('div');
head.className = 'ot';
bar.before(head);
let opened = false;
const hash = () => new URLSearchParams(location.hash.slice(1));

const qr = document.createElement('script');
qr.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
document.head.append(qr);

function popup(html, cls) {
  const d = document.createElement('dialog');
  d.className = cls;
  d.innerHTML = '<form method="dialog"><button class="lc-car-btn" style="color:inherit;border-color:currentColor">Fermer</button></form>' + html;
  d.onclose = () => d.remove();
  document.body.append(d);
  d.showModal();
  return d;
}

function share(card) {
  const url = `${location.origin}${location.pathname}#v=${encodeURIComponent(keyOf(card))}`;
  let code = '';
  if (window.qrcode) { const q = qrcode(0, 'M'); q.addData(url); q.make(); code = q.createDataURL(8, 32); }
  const d = popup(`<div class="sh-body">
    <div class="sh-eyebrow">PARTAGER LA FICHE</div>
    <h3></h3>
    ${code ? `<div class="sh-qr"><img src="${code}" alt="QR code de la fiche"></div><p class="sh-hint">Scanne pour voir la fiche</p>` : ''}
    <button class="sh-main ot-send">Envoyer le lien</button>
    ${code ? `<a class="sh-second ot-dl" href="${code}">Télécharger le QR code</a>` : ''}</div>`, 'sh');
  d.querySelector('form').insertAdjacentHTML('afterbegin', `<span class="sh-logo">LA <b>COLLEC'</b></span>`);
  const close = d.querySelector('form button');
  close.className = 'sh-close';
  close.removeAttribute('style');
  close.textContent = '×';
  close.setAttribute('aria-label', 'Fermer');
  d.querySelector('h3').textContent = name(card);
  const dl = d.querySelector('.ot-dl');
  if (dl) dl.download = `qr-${plain(name(card)).replace(/[^a-z0-9]+/g, '-')}.gif`;
  d.querySelector('.ot-send').onclick = e => send(card, url, e.target);
}

// Photo en plein écran, avec zoom au clic.
function viewer(card) {
  const box = card.querySelector('.lc-car-photo');
  let list = [...(fiche(card)?.querySelectorAll('.lc-gallery img, .cp-gal img, .cp-solo img') || [])].map(i => i.getAttribute('src'));
  list = box.photos || [...new Set([box.querySelector('img')?.getAttribute('src'), ...list])].filter(Boolean);
  if (!list.length) return;
  let i = +box.dataset.i || 0;
  const d = popup(`<div class="ot-zone"><img alt=""></div>
    <p><button class="lc-car-btn" data-d="-1">‹ Précédente</button> <button class="lc-car-btn" data-d="1">Suivante ›</button></p>`, 'ot-full');
  const img = d.querySelector('img');
  const show = () => { img.src = list[i]; img.className = ''; };
  img.onclick = () => img.classList.toggle('zoom');
  d.querySelectorAll('[data-d]').forEach(b => {
    b.hidden = list.length < 2;
    b.onclick = () => { i = (i + +b.dataset.d + list.length) % list.length; show(); };
  });
  show();
}

async function send(card, url, button) {
  try {
    if (navigator.share) return await navigator.share({ title: name(card), url });
    await navigator.clipboard.writeText(url);
    button.textContent = 'Lien copié';
  } catch (e) {}
}

// Affichage par paquets de 20 voitures ; tout s'affiche pour la vue d'un propriétaire ou une fiche partagée.
const PAGE = 20;
let shown = PAGE;
const more = Object.assign(document.createElement('button'), { className: 'lc-car-btn' });
const moreBox = document.createElement('div');
moreBox.className = 'ot';
moreBox.style.paddingBottom = '60px';
moreBox.append(more);
grid.after(moreBox);
more.onclick = () => { shown += PAGE; update(); };

// Passer d'une fiche à la suivante ou à la précédente sans la fermer (boutons ‹ › ou flèches du clavier).
function go(current, dir) {
  const cards = [...grid.querySelectorAll(':scope > .lc-car')].filter(c => (!c.classList.contains('cp-hors') || c.dataset.pg === '1') && c.style.display !== 'none');
  const i = cards.findIndex(c => fiche(c) === current);
  if (i < 0) return;
  const target = fiche(cards[(i + dir + cards.length) % cards.length]);
  if (target && target !== current) { current.close(); target.showModal(); }
}
function addNav(card) {
  const f = fiche(card), band = f?.querySelector('.lc-modal-band');
  if (!band || band.querySelector('.ot-nav')) return;
  const nav = document.createElement('span');
  nav.className = 'ot-nav';
  [['‹', -1, 'Voiture précédente'], ['›', 1, 'Voiture suivante']].forEach(([t, dir, label]) => {
    const b = Object.assign(document.createElement('button'), { type: 'button', textContent: t, title: label });
    b.setAttribute('aria-label', label);
    b.onclick = () => go(f, dir);
    nav.append(b);
  });
  band.children[0].after(nav);
}
document.addEventListener('keydown', e => {
  if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  const open = document.querySelector('dialog.lc-modal[open]');
  if (open) go(open, e.key === 'ArrowLeft' ? -1 : 1);
});

function update() {
  observer.disconnect();
  const q = plain(search.value.trim());
  const cards = [...grid.querySelectorAll(':scope > .lc-car')];
  cards.forEach(c => {
    c.rank ??= rank++;
    c.dataset.pg = '';
    addNav(c);
    if (!c.querySelector('.ot-cmp')) c.querySelector('.lc-car-body').insertAdjacentHTML('beforeend', '<label class="ot-cmp"><input type="checkbox"> Comparer</label>');
    const text = plain(name(c) + ' ' + c.querySelector('.lc-car-owner').textContent);
    const who = hash().get('p');
    const uid = hash().get('m');
    c.classList.toggle('cp-hors', !text.includes(q) || (!!who && owner(c) !== who) || (!!uid && c.dataset.uid !== uid));
    if (!c.querySelector('.ot-share')) {
      const b = Object.assign(document.createElement('button'), { className: 'lc-car-btn ot-share', textContent: 'Partager' });
      b.onclick = () => share(c);
      c.querySelector('.lc-car-body').append(b);
    }
    const o = c.querySelector('.lc-car-owner b');
    if (o) { o.style.cssText = 'cursor:pointer;text-decoration:underline'; o.title = 'Voir son garage'; o.tabIndex = 0; }
  });
  cards.sort(orders[sort.value]).forEach(c => grid.append(c));
  if (hash().get('v') && !opened) shown = Infinity;
  const all = !!(hash().get('p') || hash().get('m')) || shown === Infinity;
  let seen = 0, left = 0;
  cards.forEach(c => {
    if (c.classList.contains('cp-hors')) return;
    if (!all && ++seen > shown) { c.classList.add('cp-hors'); c.dataset.pg = '1'; left++; }
  });
  moreBox.hidden = !left;
  more.textContent = `Afficher plus (${left} restantes)`;
  picked = picked.filter(c => c.isConnected);
  compare.textContent = `Comparer (${picked.length}/2)`;
  compare.disabled = picked.length !== 2;
  const uid = hash().get('m');
  const who = hash().get('p') || (uid && owner(cards.find(c => c.dataset.uid === uid) || cards[0]));
  head.textContent = '';
  if (who) {
    const theirs = cards.filter(c => (uid ? c.dataset.uid === uid : owner(c) === who) && c.style.display !== 'none');
    const total = theirs.reduce((s, c) => s + (power(c) || 0), 0);
    head.innerHTML = '<h3></h3><a class="lc-back-link" href="#">Voir tout le garage</a>';
    head.firstChild.textContent = `Le garage de ${who} · ${theirs.length} voiture(s) · ${total} ch cumulés`;
    const dates = theirs.map(c => c.dataset.created).filter(Boolean).sort();
    const extra = [theirs.map(c => c.dataset.badge).find(Boolean), dates.length ? `membre depuis ${new Date(dates[0]).getFullYear()}` : ''].filter(Boolean);
    if (extra.length) head.firstChild.textContent += ` · ${extra.join(' · ')}`;
    const link = theirs.map(c => fiche(c)?.querySelector('.lc-modal-owner a')?.href).find(Boolean);
    if (link) head.append(Object.assign(document.createElement('a'), { className: 'lc-back-link', href: link, target: '_blank', rel: 'noopener noreferrer', textContent: 'Son Instagram' }));
  }
  const wanted = !opened && cards.find(c => keyOf(c) === hash().get('v'));
  if (wanted) { opened = true; wanted.scrollIntoView({ block: 'center' }); fiche(wanted)?.showModal(); }
  observer.observe(grid, { childList: true });
}
const observer = new MutationObserver(update);
search.oninput = sort.onchange = () => { shown = PAGE; update(); };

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
  if (o) location.hash = new URLSearchParams(o.closest('.lc-car').dataset.uid ? { m: o.closest('.lc-car').dataset.uid } : { p: o.textContent.trim() });
};
grid.addEventListener('click', visit);
grid.addEventListener('click', e => {
  if (e.target.closest('.lc-car-photo') && !e.target.closest('.cp-arrow')) viewer(e.target.closest('.lc-car'));
});
grid.addEventListener('keydown', e => { if (e.key === 'Enter') visit(e); });
addEventListener('hashchange', () => { opened = false; update(); });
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
  d.innerHTML = '<form method="dialog"><span class="sh-logo">LA <b>COLLEC\'</b></span><button class="sh-close" aria-label="Fermer">×</button></form>';
  d.append(table);
  d.onclose = () => d.remove();
  document.body.append(d);
  d.showModal();
};
update();

// Bouton « Retour en haut » (apparaît après un peu de défilement).
const top = Object.assign(document.createElement('button'), { className: 'lc-car-btn ot-top', textContent: '↑ Haut', hidden: true });
top.setAttribute('aria-label', 'Retour en haut de la page');
top.onclick = () => scrollTo({ top: 0, behavior: 'smooth' });
document.body.append(top);
// Le bouton s'arrête au-dessus du pied de page au lieu de passer dessus.
const foot = document.querySelector('.lc-footer');
const place = () => {
  top.hidden = scrollY < 900;
  const visible = foot ? Math.max(0, innerHeight - foot.getBoundingClientRect().top) : 0;
  top.style.bottom = `${16 + visible}px`;
};
addEventListener('scroll', place, { passive: true });
addEventListener('resize', place);
place();
})();
