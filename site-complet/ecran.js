// Page réservée à l'admin : diaporama plein écran des voitures pour un événement.
// Touches : ← → pour changer, Espace pour la pause, F plein écran, S ordre aléatoire.
(() => {
const SB = () => window.LC_SB;
const msg = document.getElementById('msg'), stage = document.getElementById('stage'), bar = document.getElementById('bar');
const base = location.href.replace(/[^/]*$/, '');
const DELAY = 10000;
let slides = [], i = 0, timer = null, paused = false, mouse = null;
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const photo = p => p.startsWith('img/') ? base + p : `${SB().supabaseUrl}/storage/v1/object/public/photos/${encodeURI(p)}`;

const qrReady = () => window.qrcode ? Promise.resolve() : new Promise(ok => {
  const s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
  s.onload = ok; s.onerror = ok;
  document.head.append(s);
});

async function load() {
  const sb = SB();
  if (!sb || document.body.classList.contains('playing')) return;
  stage.textContent = '';
  const session = (await sb.auth.getSession()).data.session;
  if (!session) return void (msg.textContent = 'Connecte-toi avec ton compte admin (bouton en haut à droite).');
  if ((await sb.rpc('mon_role')).data !== 'admin') return void (msg.textContent = 'Accès réservé.');
  msg.textContent = 'Chargement des voitures…';
  const [html, v, m] = await Promise.all([
    fetch('garage.html', { cache: 'no-store' }).then(r => r.text()),
    sb.from('vehicles').select('*').eq('status', 'approved').is('supprime_le', null),
    sb.from('modifs').select('*')]);
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const mods = new Map((m.data || []).map(x => [x.cle, x]));
  slides = [];
  doc.querySelectorAll('.lc-car').forEach(c => {
    const key = c.querySelector('[onclick]')?.getAttribute('onclick').match(/modal-[\w-]+/)?.[0];
    const o = mods.get(key);
    if (!key || o?.masque) return;
    const [couleur, owner = ''] = (c.querySelector('.lc-car-owner')?.textContent.trim() || '').split(/\s*[·—]\s*Propriétaire\s*:\s*/);
    const d = o?.data || {};
    const first = d.photos?.[0] || c.querySelector('.lc-car-photo img')?.getAttribute('src');
    if (!first) return;
    slides.push({ key, src: photo(first), nom: d.nom || c.querySelector('.lc-car-name')?.textContent.trim(), couleur: d.couleur ?? couleur,
      owner: d.owner ?? owner, badge: d.badge || c.querySelector('.lc-car-badge')?.textContent.trim(), stat: d.stat || c.querySelector('.lc-car-stat')?.textContent.trim() });
  });
  (v.data || []).forEach(x => slides.push({ key: x.id, src: photo(x.photos[0]), nom: x.data.nom, couleur: x.data.couleur, owner: x.data.owner, badge: x.data.badge, stat: x.data.stat }));
  await qrReady();
  msg.textContent = '';
  const btn = document.getElementById('start') || Object.assign(document.createElement('button'), { id: 'start' });
  btn.textContent = `Lancer le diaporama (${slides.length} voitures)`;
  btn.onclick = start;
  if (!btn.isConnected) document.querySelector('.lc-nav').after(btn);
}
document.addEventListener('cp-session', load);
if (SB()) load();

function show(n) {
  i = (n + slides.length) % slides.length;
  const s = slides[i];
  let qr = '';
  if (window.qrcode) { const q = qrcode(0, 'M'); q.addData(`${base}garage.html#v=${encodeURIComponent(s.key)}`); q.make(); qr = q.createDataURL(8, 2); }
  stage.innerHTML = `<div class="photo"><img src="${esc(s.src)}" alt="${esc(s.nom)}"></div>
    <div class="info"><div class="brand">LA <b>COLLEC'</b></div>
    <div><h1>${esc(s.nom)}</h1><div class="meta">${esc(s.couleur)}${s.owner ? `<br>Propriétaire : <b>${esc(s.owner)}</b>` : ''}</div>
    <span class="badge">${esc(s.badge)}</span><div class="stat">${esc(s.stat)}</div></div>
    <div class="qr">${qr ? `<img src="${qr}" alt="">` : ''}<span>Scanne pour voir<br>la fiche en ligne</span></div></div>`;
  bar.style.transition = 'none'; bar.style.width = '0';
  void bar.offsetWidth;
  if (!paused) { bar.style.transition = `width ${DELAY}ms linear`; bar.style.width = '100%'; }
  clearTimeout(timer);
  if (!paused) timer = setTimeout(() => show(i + 1), DELAY);
}

function start() {
  document.body.classList.add('playing');
  document.documentElement.requestFullscreen?.().catch(() => {});
  show(0);
  wake();
}
function wake() {
  document.body.classList.remove('quiet');
  clearTimeout(mouse);
  mouse = setTimeout(() => document.body.classList.add('quiet'), 3000);
}
addEventListener('mousemove', wake);
addEventListener('keydown', e => {
  if (!document.body.classList.contains('playing')) return;
  if (e.key === 'ArrowRight') show(i + 1);
  else if (e.key === 'ArrowLeft') show(i - 1);
  else if (e.key === ' ') { e.preventDefault(); paused = !paused; show(i); }
  else if (e.key.toLowerCase() === 'f') document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  else if (e.key.toLowerCase() === 's') { slides.sort(() => Math.random() - .5); show(0); }
  else if (e.key === 'Escape') { document.body.classList.remove('playing'); clearTimeout(timer); }
  wake();
});
})();
