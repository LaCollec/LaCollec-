(() => {
// À REMPLIR (Supabase → Settings → API). Clé "anon" / "publishable" uniquement, JAMAIS "secret".
const URL_SB = 'https://nawranxtldryxqpdksxn.supabase.co';
const CLE = 'sb_publishable_7JZ2H0WCifisu7r627yQaA_EC8mNEFr';
if (URL_SB.includes('TON-PROJET')) return;

const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const el = (tag, html, cls) => Object.assign(document.createElement(tag), { innerHTML: html, className: cls || '' });
// Instagram des propriétaires (pseudo en minuscules → profil).
const INSTA = {
  'bryan_4rs_trophy': 'https://www.instagram.com/bryan_4rs_trophy/',
  'jerome_4rs': 'https://www.instagram.com/jerome_4rs/',
  'john_dark_srt': 'https://www.instagram.com/john_dark_srt/',
  'willlaxx': 'https://www.instagram.com/willlaxx/',
  'enzoo_e60': 'https://www.instagram.com/enzoo_e60/',
  'mat_c4rst': 'https://www.instagram.com/mat_c4rst/',
  'enz0.sz56': 'https://www.instagram.com/enz0.sz56/'
};
const insta = t => String(t || '').trim().match(/^(?:https?:\/\/)?(?:www\.)?(?:instagram\.com\/)?@?([A-Za-z0-9._]{1,30})\/?(?:\?.*)?$/)?.[1] || '';
// Suivi des nouveautés d'un membre (publié, refusé, modification traitée) depuis sa dernière visite du panneau.
const seenKey = () => `lc_vu_${user.id}`;
const readSeen = () => { try { return JSON.parse(localStorage.getItem(seenKey())); } catch (e) { return null; } };
const saveSeen = s => { try { localStorage.setItem(seenKey(), JSON.stringify(s)); } catch (e) {} };
const sigs = list => Object.fromEntries(list.map(v => [v.id, `${v.status}|${JSON.stringify([v.data, v.photos]).length}|${props.some(p => p.vehicle_id === v.id) ? 1 : 0}`]));
let news = new Set();
// Anti-robots (Cloudflare Turnstile) : laisse vide tant que tu ne l'as pas configuré.
const TURNSTILE = '0x4AAAAAAG07qj2DXoRJI8jF';
let captchaToken = '', profile = null;
const STATUTS = { pending: 'En attente', approved: 'Publié', rejected: 'Refusé' };
function renderCaptcha() {
  const box = dlg.querySelector('.cp-captcha');
  if (!TURNSTILE || !box) return;
  let tries = 0;
  const go = () => window.turnstile ? window.turnstile.render(box, { sitekey: TURNSTILE, theme: 'dark',
    callback: t => captchaToken = t, 'expired-callback': () => captchaToken = '' }) : ++tries < 50 && setTimeout(go, 200);
  if (!document.getElementById('cf-turnstile')) {
    const s = document.createElement('script');
    s.id = 'cf-turnstile';
    s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    document.head.append(s);
  }
  captchaToken = '';
  go();
}
const CHARTE_VERSION = '2026-12';
let groupUrl = '';
const groupLink = () => /^https:\/\//.test(groupUrl) ? `<p><a class="lc-car-btn" href="${esc(groupUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:inline-block">Rejoindre le groupe des membres</a></p>` : '';

// Autocollant QR d'une fiche (image à télécharger), réservé à son propriétaire et à l'admin.
const qrReady = () => window.qrcode ? Promise.resolve() : new Promise((ok, ko) => {
  const s = document.createElement('script');
  s.src = 'https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js';
  s.onload = ok; s.onerror = () => ko(new Error('QR code indisponible.'));
  document.head.append(s);
});
async function stickerFor(key, name) {
  try { await qrReady(); await document.fonts?.load('90px Anton'); } catch (e) { return alert(e.message); }
  const url = `${new URL('garage.html', location.href).href}#v=${encodeURIComponent(key)}`;
  const q = qrcode(0, 'M'); q.addData(url); q.make();
  const c = Object.assign(document.createElement('canvas'), { width: 1000, height: 1100 }), g = c.getContext('2d');
  g.fillStyle = '#ff5a1f'; g.fillRect(0, 0, 1000, 1100);
  g.fillStyle = '#0a0a0b'; g.fillRect(16, 16, 968, 1068);
  g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = '100px Anton, sans-serif';
  const a = 'LA ', b = "COLLEC'", w = g.measureText(a + b).width, x0 = 500 - w / 2;
  g.textAlign = 'left'; g.fillStyle = '#f2f0ea'; g.fillText(a, x0, 150);
  g.fillStyle = '#ff5a1f'; g.fillText(b, x0 + g.measureText(a).width, 150);
  const n = q.getModuleCount(), cell = Math.floor(600 / n), size = cell * n, ox = 500 - size / 2;
  g.fillStyle = '#f2f0ea'; g.fillRect(ox - 40, 200, size + 80, size + 80);
  g.fillStyle = '#0a0a0b';
  for (let r = 0; r < n; r++) for (let col = 0; col < n; col++) if (q.isDark(r, col)) g.fillRect(ox + col * cell, 240 + r * cell, cell, cell);
  let px = 70; g.fillStyle = '#f2f0ea';
  do { g.font = `${px--}px Anton, sans-serif`; } while (g.measureText(name.toUpperCase()).width > 880 && px > 28);
  g.textAlign = 'center'; g.fillText(name.toUpperCase(), 500, 240 + size + 150);
  g.font = "34px 'JetBrains Mono', monospace"; g.fillStyle = '#ff5a1f';
  g.fillText('SCANNE POUR VOIR LA FICHE', 500, 1030);
  c.toBlob(blob => {
    const l = document.createElement('a');
    l.href = URL.createObjectURL(blob);
    l.download = `autocollant-${name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-')}.png`;
    l.click();
    URL.revokeObjectURL(l.href);
  });
}
window.LC_STICKER = stickerFor;

const needCaptcha = () => { if (TURNSTILE && !captchaToken) throw new Error('Coche la case de vérification.'); };

async function exportCsv() {
  const rows = check(await sb.from('vehicles').select('*').is('supprime_le', null).order('created_at', { ascending: false }));
  const comptes = (await sb.rpc('admin_comptes')).data || [];
  const mail = id => comptes.find(c => c.user_id === id)?.email || '';
  const cell = t => { let s = String(t ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; };
  const table = [['Statut', 'Accueil', 'Modèle', 'Couleur / année', 'Propriétaire', 'Instagram', 'Badge', 'Chiffre clé', 'Description', 'Compte', 'Ajoutée le', 'Photos']]
    .concat(rows.map(v => [STATUTS[v.status], v.featured ? 'oui' : '', v.data.nom, v.data.couleur, v.data.owner, v.data.insta, v.data.badge, v.data.stat, v.data.desc, mail(v.user_id), new Date(v.created_at).toLocaleDateString('fr-FR'), v.photos.length]));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + table.map(r => r.map(cell).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  a.download = `lacollec-voitures-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}
window.LC_CSV = () => exportCsv().catch(e => alert(e.message));

// Bandeau d'annonce : n'existe dans la page que s'il y a un texte actif.
function contactForm() {
  const anchor = document.getElementById('join');
  if (!anchor || document.getElementById('contactForm')) return;
  const sec = el('section', `<h2 class="display">Une question ?</h2><p>Écris-nous : ton message nous arrive par e-mail et on te répond.</p>
    <form id="contactForm" class="cp-contact"><input name="nom" placeholder="Ton prénom ou pseudo" maxlength="80" required>
    <input name="email" type="email" placeholder="Ton e-mail" maxlength="120" required>
    <textarea name="message" rows="4" placeholder="Ton message" minlength="5" maxlength="1000" required></textarea>
    <input name="site" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px"><button class="lc-cta-btn">Envoyer</button></form>
    <p class="cp-contact-msg" style="color:#ff5a1f;min-height:20px"></p>`, 'lc-join');
  anchor.after(sec);
  const opened = Date.now();
  sec.querySelector('form').addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target, f = Object.fromEntries(new FormData(form)), out = sec.querySelector('.cp-contact-msg');
    if (f.site) { form.reset(); out.textContent = 'Merci, message envoyé !'; return; }
    if (Date.now() - opened < 3000) { out.textContent = 'Un instant, relis ton message puis renvoie-le.'; return; }
    const { error } = await sb.from('contacts').insert({ nom: f.nom.trim(), email: f.email.trim(), message: f.message.trim() });
    out.textContent = error ? (/Trop de messages/.test(error.message) ? error.message : 'Envoi impossible pour le moment, réessaie plus tard.') : 'Merci, message envoyé !';
    if (!error) form.reset();
  });
}

async function banner() {
  const a = (await sb.from('annonce').select('*').eq('id', 1)).data?.[0];
  document.querySelector('.cp-annonce')?.remove();
  if (!a?.actif || !a.texte?.trim()) return;
  try { if (sessionStorage.getItem('lc_annonce') === a.texte) return; } catch (e) {}
  const b = el('div', '', 'cp-annonce');
  b.append(a.texte.trim());
  const x = el('button', '×');
  x.setAttribute('aria-label', 'Fermer l’annonce');
  x.onclick = () => { try { sessionStorage.setItem('lc_annonce', a.texte); } catch (e) {} b.remove(); };
  b.append(x);
  document.body.prepend(b);
}

let allVeh = [], lastAuto = 0, role = null, badges = [];
const creditHtml = d => /^[A-Za-z0-9._]{1,30}$/.test(d.credit || '') ? `<br><span class="cp-credit">Photo : <a href="https://www.instagram.com/${d.credit}/" target="_blank" rel="noopener noreferrer">@${d.credit}</a></span>` : '';
const modLink = () => role === 'moderateur' ? '<p><a class="lc-car-btn" href="gestion.html" style="text-decoration:none;display:inline-block">Page de modération</a></p>' : '';
const likesOf = id => Number(totals.find(t => t.cle === id)?.n || 0);
const lastBackup = () => { try { return +localStorage.getItem('lc_sauvegarde') || 0; } catch (e) { return 0; } };
function backupNotice() {
  const t = Math.max(lastBackup(), lastAuto), days = Math.floor((Date.now() - t) / 864e5);
  if (t && days < 30) return '';
  return `<p style="color:#ff5a1f">⚠ ${t ? `Dernière sauvegarde il y a ${days} jours` : 'Aucune sauvegarde faite depuis cet appareil'}. Pense à cliquer sur « Sauvegarder les données ».</p>`;
}
const guide = `<div class="cp-row"><b>Comment ça marche</b><ol style="padding-left:18px;margin:8px 0 0">
  <li>Remplis la fiche de ta voiture plus bas, avec tes photos (floute ta plaque si tu le souhaites).</li>
  <li>Elle est vérifiée avant d'être publiée : tu la vois « En attente » ici.</li>
  <li>Dès qu'elle est validée, elle apparaît dans le garage. Tu peux ensuite la modifier : les changements sont validés aussi.</li></ol></div>`;
function favorites() {
  if (!mine.length) return '';
  const staticName = key => [...document.querySelectorAll('.lc-car:not(.cp-added)')]
    .find(c => c.querySelector('[onclick]')?.getAttribute('onclick').match(/modal-[\w-]+/)?.[0] === key)?.querySelector('.lc-car-name')?.textContent.trim();
  const name = key => allVeh.find(v => v.id === key)?.data.nom || staticName(key) || key.replace(/^modal-/, '').replace(/-/g, ' ');
  return `<h3>Mes favoris</h3>${mine.map(k => `<div class="cp-row"><a href="garage.html#v=${encodeURIComponent(k)}" style="color:#ff5a1f">♥ ${esc(name(k))}</a></div>`).join('')}`;
}
let sb, user, admin = false, props = [], mine = [], totals = [];

const lib = document.createElement('script');
lib.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
lib.onload = start;
lib.onerror = () => down();
document.head.append(lib);

document.head.append(el('style', `
.cp-open{display:inline-block;border:0;cursor:pointer;background:#ff5a1f;color:#0a0a0b;font:800 12px 'JetBrains Mono',monospace;letter-spacing:.04em;text-transform:uppercase;padding:11px 18px;border-radius:2px;white-space:nowrap;transition:transform .15s}
.cp-open.cp-fixed{position:fixed;right:16px;bottom:16px;z-index:60;font-size:14px;padding:16px 28px}
.cp-open:hover{transform:translateY(-2px)}
.lc-footer-links{flex-wrap:wrap}
.cp-burger{display:none;background:none;border:1px solid rgba(242,240,234,.3);color:#f2f0ea;font-size:20px;line-height:1;padding:8px 12px;border-radius:2px;cursor:pointer}
@media (max-width:680px){
.cp-burger{display:block}
.lc-nav .cp-open:not(.cp-fixed){margin-left:auto;margin-right:10px}
.lc-nav.cp-nav.cp-menu-open .lc-links{display:flex;flex-direction:column;gap:0;position:absolute;top:100%;left:0;right:0;margin:0;padding:6px 32px 14px;background:#0a0a0b;border-bottom:1px solid rgba(242,240,234,.12)}
.lc-nav.cp-nav.cp-menu-open .lc-links a{display:block;padding:14px 0}}
.cp-credit{color:#8b8b90;font-size:11px}.cp-credit a{color:#ff5a1f}
.cp-sold{position:absolute;left:12px;bottom:12px;background:#0a0a0b;color:#ff5a1f;border:1px solid #ff5a1f;font:700 11px 'JetBrains Mono',monospace;padding:4px 9px;text-transform:uppercase}
.lc-car:has(.cp-sold) .lc-car-photo img{filter:grayscale(.55)}
.cp-contact{max-width:460px;margin:0 auto;display:grid;gap:10px;text-align:left}
.cp-contact input,.cp-contact textarea{background:#16161a;color:#f2f0ea;border:1px solid rgba(242,240,234,.12);padding:12px;font:14px Inter,sans-serif}
.cp-recent{display:flex;flex-wrap:wrap;justify-content:center;gap:24px;padding:20px 20px 50px}.cp-recent .lc-car{flex:0 1 min(88vw,400px);margin:0}
.cp-sim{margin:0 22px 16px;color:#8b8b90;font:11px 'JetBrains Mono',monospace}.cp-sim b{display:block;margin-bottom:8px}
.cp-sim-btn{display:flex;align-items:center;gap:10px;width:100%;margin:4px 0;background:none;border:1px solid rgba(242,240,234,.12);color:#f2f0ea;padding:6px;cursor:pointer;text-align:left;font:12px Inter,sans-serif}
.cp-sim-btn img{height:34px;width:48px;object-fit:cover}.cp-strength{font:11px 'JetBrains Mono',monospace;min-height:16px}
.cp-annonce{position:relative;background:#ff5a1f;color:#0a0a0b;text-align:center;padding:10px 44px;font:700 13px 'JetBrains Mono',monospace}
.cp-annonce button{position:absolute;right:10px;top:50%;transform:translateY(-50%);background:none;border:0;color:#0a0a0b;font-size:20px;cursor:pointer}
.cp-open{position:relative}.cp-open.cp-fixed{position:fixed}
.cp-open.cp-dot::after{content:'';position:absolute;top:-5px;right:-5px;width:12px;height:12px;border-radius:50%;background:#fff;border:2px solid #0a0a0b}
.cp-pick{display:inline-block;margin:6px 8px 6px 0;vertical-align:top}.cp-pick img{display:block;height:70px}.cp-pick b{display:block;color:#ff5a1f;font-size:11px}.cp-pick .lc-car-btn{padding:4px 8px;margin:4px 2px 0 0}
.cp-report{display:block;margin:0 22px 20px;background:none;border:0;color:#8b8b90;font:11px 'JetBrains Mono',monospace;text-decoration:underline;cursor:pointer}
.lc-nav.cp-nav .lc-links{margin-left:auto;margin-right:28px}
.cp-solo{position:relative;width:100%;aspect-ratio:4/3;background:#0a0a0b;overflow:hidden}.cp-solo img{display:block;width:100%;height:100%;object-fit:cover}
dialog.lc-modal .lc-modal-owner a{color:#ff5a1f;text-decoration:underline}
dialog.lc-modal .lc-modal-owner a b{color:inherit}
dialog.lc-modal .lc-gallery .lc-gallery-track{cursor:default}
dialog.lc-modal{background:#16161a;color:#f2f0ea;border:1px solid rgba(242,240,234,.12);border-top:4px solid #ff5a1f}
dialog.lc-modal::backdrop{background:rgba(4,4,5,.86);backdrop-filter:blur(4px)}
dialog.lc-modal .lc-modal-band{background:#16161a;color:#ff5a1f;border-bottom:1px solid rgba(242,240,234,.12);letter-spacing:.2em}
dialog.lc-modal .lc-modal-head{border-bottom:1px solid rgba(242,240,234,.12);padding-right:56px}
dialog.lc-modal .lc-modal-close{color:#f2f0ea;font-size:28px}
dialog.lc-modal .lc-modal-close:hover{color:#ff5a1f}
dialog.lc-modal .lc-modal-owner,dialog.lc-modal .lc-spec-row span:first-child,dialog.lc-modal .lc-modal-stamp,dialog.lc-modal .lc-modal-section-label{color:#8b8b90}
dialog.lc-modal .lc-modal-owner b,dialog.lc-modal .lc-spec-row span:last-child{color:#f2f0ea}
dialog.lc-modal .lc-spec-row{border-bottom-color:rgba(242,240,234,.12)}
.cp-new{position:absolute;top:12px;left:12px;background:#f2f0ea;color:#0a0a0b;font:700 11px 'JetBrains Mono',monospace;padding:4px 9px;text-transform:uppercase}
.cp-arrow{position:absolute;top:50%;transform:translateY(-50%);width:36px;height:36px;border:0;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;font-size:20px;cursor:pointer;z-index:2}
.cp-count{position:absolute;right:10px;bottom:10px;background:rgba(0,0,0,.6);color:#fff;font-size:11px;padding:3px 7px}
.cp{margin:auto;width:min(94vw,520px);max-height:90vh;padding:22px;background:#16161a;color:#f2f0ea;border:1px solid #444;font:14px Inter,sans-serif}
.cp::backdrop{background:rgba(4,4,5,.86)}
.cp input,.cp textarea{display:block;width:100%;margin:6px 0;padding:10px;background:#0a0a0b;color:#f2f0ea;border:1px solid #444;font:inherit}
.cp input[type=checkbox]{display:inline;width:auto}
.cp h3{font:400 24px/1.2 Anton,sans-serif;text-transform:uppercase;margin:20px 0 12px}.cp button{margin:6px 6px 0 0}
.cp{border:1px solid rgba(242,240,234,.12);border-top:4px solid #ff5a1f;border-radius:4px}
.cp::before{content:"LA COLLEC'";display:block;font:20px Anton,sans-serif;padding-bottom:10px;border-bottom:1px solid rgba(242,240,234,.12)}
.cp::backdrop{backdrop-filter:blur(4px)}
.cp input:focus,.cp textarea:focus{outline:1px solid #ff5a1f}
.cp input[type=file]{font-size:12px}.cp input[type=checkbox]{accent-color:#ff5a1f}
.cp form .lc-car-btn:not([type=button]):not([value=up]){display:block;width:100%;margin-top:12px;background:#ff5a1f;border-color:#ff5a1f;color:#0a0a0b;font-weight:700}
.cp-row{border-top:1px solid #444;padding:10px 0}.cp-row img{height:60px;margin:6px 4px 0 0}
.cp-gal{display:flex;overflow-x:auto;scroll-snap-type:x mandatory}.cp-gal img{flex:0 0 100%;width:100%;aspect-ratio:4/3;object-fit:cover;scroll-snap-align:center}`));

const dlg = el('dialog', '', 'cp');
const open = el('button', 'Connexion', 'cp-open');
document.body.append(dlg);
// Le bouton se place dans la barre du haut ; à défaut, il reste en bas à droite.
const nav = document.querySelector('.lc-nav');
if (nav) { nav.classList.add('cp-nav'); nav.append(open); }
// Menu ☰, affiché seulement sur téléphone.
const links = nav?.querySelector('.lc-links');
if (links) {
  const burger = el('button', '☰', 'cp-burger');
  const toggle = show => {
    nav.classList.toggle('cp-menu-open', show);
    burger.setAttribute('aria-expanded', show);
    burger.textContent = show ? '✕' : '☰';
  };
  burger.type = 'button';
  burger.setAttribute('aria-label', 'Menu');
  burger.setAttribute('aria-expanded', 'false');
  burger.onclick = () => toggle(!nav.classList.contains('cp-menu-open'));
  links.addEventListener('click', e => { if (e.target.closest('a')) toggle(false); });
  nav.append(burger);
} else { open.classList.add('cp-fixed'); document.body.append(open); }
const msg = err => /row-level security|violates/i.test(err.message) ? 'Action impossible avec ce compte.' : err.message;
const say = t => { const m = dlg.querySelector('.cp-msg'); if (m) m.textContent = t; };
const photo = p => p.startsWith('img/') ? p : `${URL_SB}/storage/v1/object/public/photos/${encodeURI(p)}`;
const check = ({ data, error }) => { if (error) throw error; return data; };

// Si le service ne répond pas (projet en pause, hors ligne…), on prévient au lieu de ne rien afficher.
function down() {
  open.textContent = 'Connexion indisponible';
  open.onclick = () => {
    dlg.innerHTML = '<h3>Connexion indisponible</h3><p>Les comptes ne répondent pas pour le moment. La visite du site reste possible : réessaie un peu plus tard.</p><button class="lc-car-btn" data-close>Fermer</button>';
    dlg.showModal();
  };
}

async function start() {
  sb = supabase.createClient(URL_SB, CLE);
  window.LC_SB = sb;
  sb.auth.onAuthStateChange(event => {
    if (event !== 'PASSWORD_RECOVERY') return;
    dlg.innerHTML = `<h3>Nouveau mot de passe</h3><form class="cp-pass"><input name="password" type="password" minlength="8" required><div class="cp-strength"></div>
      <button class="lc-car-btn">Enregistrer</button></form><p class="cp-msg"></p><button class="lc-car-btn" data-close>Fermer</button>`;
    if (!dlg.open) dlg.showModal();
  });
  open.onclick = () => { panel(); dlg.showModal(); };
  document.getElementById('joinAccount')?.addEventListener('click', e => { e.preventDefault(); open.click(); });
  try { await refresh(); banner(); contactForm(); } catch (err) { down(); }
}

async function refresh() {
  user = (await sb.auth.getSession()).data.session?.user;
  admin = user ? !!(await sb.rpc('is_admin')).data : false;
  const all = check(await sb.from('vehicles').select('*').is('supprime_le', null).order('created_at'));
  props = user ? (await sb.from('propositions').select('*')).data || [] : [];
  mine = user ? ((await sb.from('likes').select('cle')).data || []).map(x => x.cle) : [];
  totals = (await sb.rpc('total_likes')).data || [];
  const waiting = admin ? all.filter(v => v.status === 'pending').length + props.length : 0;
  open.textContent = !user ? 'Connexion' : admin ? `Admin (${waiting})` : 'Mon compte';
  news = new Set();
  if (user && !admin) {
    const current = sigs(all.filter(v => v.user_id === user.id)), seen = readSeen();
    if (seen) Object.keys(current).forEach(id => { if (seen[id] !== current[id]) news.add(id); });
    else saveSeen(current);
  }
  open.classList.toggle('cp-dot', news.size > 0);
  open.title = news.size ? 'Du nouveau sur tes véhicules' : '';
  allVeh = all;
  badges = (await sb.from('badges').select('*')).data || [];
  role = user ? (await sb.rpc('mon_role')).data : null;
  groupUrl = user ? (await sb.from('groupe').select('url').eq('id', 1)).data?.[0]?.url || '' : '';
  lastAuto = 0;
  if (admin) try { lastAuto = new Date((await sb.from('sauvegardes').select('cree').order('cree', { ascending: false }).limit(1)).data?.[0]?.cree || 0).getTime(); } catch (e) {}
  profile = user ? (await sb.from('profils').select('*').eq('user_id', user.id)).data?.[0] || null : null;
  const approved = all.filter(v => v.status === 'approved');
  const modifs = (await sb.from('modifs').select('*')).data || [];
  show(approved);
  modifs.forEach(apply);
  count(approved.length - modifs.filter(m => m.masque).length);
  editButtons(approved);
  fichePhotos();
  socials();
  similars();
  likeButtons();
  signalButtons();
  arrows();
  document.dispatchEvent(new Event('cp-session'));
  return all;
}

// Ajoute les véhicules validés à la suite des fiches existantes, avec le même design.
function show(list) {
  document.querySelectorAll('.cp-added').forEach(n => n.remove());
  const grid = document.querySelector('.lc-grid');
  const box = grid || document.querySelector('.lc-garage');
  if (!box) return;
  const make = v => {
    const d = v.data, name = esc(d.nom);
    const owner = d.owner ? ` · Propriétaire : <b>${esc(d.owner)}</b>` : '';
    const ig = /^[A-Za-z0-9._]{1,30}$/.test(d.insta || '') ? `href="https://www.instagram.com/${d.insta}/" target="_blank" rel="noopener noreferrer" title="Voir son Instagram"` : '';
    const ownerFiche = !ig ? owner : d.owner ? ` — Propriétaire : <a ${ig}><b>${esc(d.owner)}</b></a>` : ` — <a ${ig}><b>Instagram</b></a>`;
    const card = el('div', `
      <div class="lc-car-photo" style="--tint:#2a2a2e"><img src="${esc(photo(v.photos[0]))}" alt="${name}">
        <div class="lc-car-badge">${esc(d.badge)}</div>${d.vendue ? '<span class="cp-sold">Vendue</span>' : ''}${Date.now() - new Date(v.created_at) < 21 * 864e5 ? '<span class="cp-new">Nouveau</span>' : ''}</div>
      <div class="lc-car-body">
        <div class="lc-car-name display">${name}</div>
        <div class="lc-car-owner mono">${esc(d.couleur)}${owner}</div>
        <div class="lc-car-desc">${esc(d.desc)}</div>
        <div class="lc-car-stat">${esc(d.stat)}</div>
        <button class="lc-car-btn">Fiche technique</button>
      </div>`, 'lc-car cp-added');
    const fiche = el('dialog', `
      <div class="lc-modal-band"><span>LA COLLEC' · FICHE</span><span>${esc(d.badge)}</span></div>
      <div class="cp-gal">${v.photos.map(p => `<img src="${esc(photo(p))}" alt="${name}" loading="lazy">`).join('')}</div>
      <div class="lc-modal-head">
        <form method="dialog" class="lc-modal-close-form"><button class="lc-modal-close">&times;</button></form>
        <div class="lc-modal-name">${name}</div><div class="lc-modal-owner">${esc(d.couleur)}${ownerFiche}${d.vendue ? ' · <span style="color:#ff5a1f">Vendue</span>' : ''}${creditHtml(d)}</div></div>
      <div class="lc-modal-specs">${String(d.specs || '').split('\n').map(l => l.split(':'))
        .filter(s => s[1]?.trim()).map(([k, ...r]) => `<div class="lc-spec-row"><span>${esc(k)}</span><span>${esc(r.join(':'))}</span></div>`).join('')}</div>`,
      'lc-modal cp-added');
    card.dataset.id = v.id;
    card.querySelector('.lc-car-btn').onclick = () => fiche.showModal();
    fiche.dataset.key = v.id;
    card.dataset.badge = badges.find(b => b.user_id === v.user_id)?.titre || '';
    card.dataset.uid = v.user_id;
    card.dataset.created = v.created_at;
    card.fiche = fiche;
    document.body.append(fiche);
    return card;
  };
  list.filter(v => grid || v.featured).forEach(v => box.append(make(v)));
  // Rangée « Dernières arrivées » : seulement si une voiture a été ajoutée ces 14 derniers jours.
  const fresh = grid ? [] : list.filter(v => Date.now() - new Date(v.created_at) < 14 * 864e5).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 3);
  const anchor = document.getElementById('garage');
  if (fresh.length && anchor) {
    const sec = el('section', '<div class="lc-garage-head"><h2 class="display">Dernières arrivées</h2><p>Ajoutées ces deux dernières semaines.</p></div>', 'cp-added');
    const row = el('div', '', 'cp-recent');
    fresh.forEach(v => row.append(make(v)));
    sec.append(row);
    anchor.before(sec);
  }
}

const text = (root, sel) => root?.querySelector(sel)?.textContent.trim() || '';
const staticCards = () => [...document.querySelectorAll('.lc-car:not(.cp-added)')].map(card => {
  const id = card.querySelector('[onclick]')?.getAttribute('onclick').match(/modal-[\w-]+/)?.[0];
  return { card, id, fiche: id && document.getElementById(id) };
}).filter(c => c.fiche);

// Applique à une fiche d'origine les modifications enregistrées.
function apply({ cle, data: d, masque }) {
  staticCards().filter(c => c.id === cle).forEach(({ card, fiche }) => {
    card.style.display = masque ? 'none' : '';
    card.dataset.masque = masque ? '1' : '';
    const set = (root, sel, v) => { const n = root.querySelector(sel); if (n) n.textContent = v; };
    set(card, '.lc-car-name', d.nom); set(fiche, '.lc-modal-name', d.nom);
    set(card, '.lc-car-badge', d.badge); set(fiche, '.lc-modal-band span:last-child', d.badge);
    set(card, '.lc-car-desc', d.desc); set(card, '.lc-car-stat', d.stat);
    for (const [root, sel, sep] of [[card, '.lc-car-owner', ' · '], [fiche, '.lc-modal-owner', ' — ']]) {
      const n = root.querySelector(sel);
      if (n) n.innerHTML = esc(d.couleur) + (d.owner ? `${sep}Propriétaire : <b>${esc(d.owner)}</b>` : '') + (d.vendue && sel.includes('modal') ? ' · <span style="color:#ff5a1f">Vendue</span>' : '') + (sel.includes('modal') ? creditHtml(d) : '');
    }
    if (d.photos?.length) {
      card.dataset.ph = '1';
      card.querySelector('.lc-car-photo img')?.setAttribute('src', photo(d.photos[0]));
      delete card.querySelector('.lc-car-photo').dataset.cover;
      fiche.querySelector('.lc-gallery')?.remove();
      fiche.querySelector('.cp-solo')?.remove();
      fiche.querySelector('.cp-gal')?.remove();
      fiche.querySelector('.lc-modal-band').after(el('div', d.photos.map(p => `<img src="${esc(photo(p))}" alt="" loading="lazy">`).join(''), 'cp-gal'));
    }
    card.querySelector('.cp-sold')?.remove();
    if (d.vendue) card.querySelector('.lc-car-photo')?.append(el('span', 'Vendue', 'cp-sold'));
    const ig = fiche.querySelector('.lc-modal-owner');
    if (ig) ig.dataset.insta = /^[A-Za-z0-9._]{1,30}$/.test(d.insta || '') ? d.insta : '';
    const specs = fiche.querySelector('.lc-modal-specs');
    if (specs) specs.innerHTML = String(d.specs || '').split('\n').map(l => l.split(':')).filter(s => s[1]?.trim())
      .map(([k, ...r]) => `<div class="lc-spec-row"><span>${esc(k.trim())}</span><span>${esc(r.join(':').trim())}</span></div>`).join('');
  });
}

// Met à jour le nombre de voitures affiché, à partir du nombre écrit dans la page.
const counters = [];
function count(delta) {
  if (!counters.length) document.querySelectorAll('.lc-page-head p, .lc-garage-head p, .lc-cta-btn, .lc-stat-num').forEach(n => {
    const isStat = n.matches('.lc-stat-num') && /^Voitures$/i.test(n.nextElementSibling?.textContent.trim());
    if (isStat || /\d+ voitures/.test(n.textContent)) counters.push([n, n.textContent]);
  });
  counters.forEach(([n, base]) => n.textContent = base.replace(/\d+/, x => +x + delta));
}

function editButtons(approved) {
  document.querySelectorAll('.cp-edit').forEach(b => b.remove());
  if (!admin) return;
  const add = (card, run) => {
    const b = el('button', 'Modifier', 'lc-car-btn cp-edit');
    b.onclick = run;
    card.querySelector('.lc-car-body').append(b);
  };
  document.querySelectorAll('.lc-car.cp-added').forEach(card => {
    const v = approved.find(x => x.id === card.dataset.id);
    add(card, () => edit({ ...v.data, photos: v.photos }, ({ photos, ...data }) => sb.from('vehicles').update(photos ? { data, photos } : { data }).eq('id', v.id), undefined, 8));
  });
  staticCards().forEach(({ card, id, fiche }) => add(card, () => {
    const [couleur, owner = ''] = text(card, '.lc-car-owner').split(/\s*[·—]\s*Propriétaire\s*:\s*/);
    const imgs = fiche.querySelectorAll('.lc-gallery img, .cp-gal img');
    const pseudo = (card.fiche?.querySelector('.lc-modal-owner')?.dataset.insta) || (INSTA[owner.trim().toLowerCase()] || '').split('/')[3] || '';
    const d = { credit: (card.fiche?.querySelector('.cp-credit a') || document.getElementById(id)?.querySelector('.cp-credit a'))?.textContent.replace('@', '') || '', vendue: !!card.querySelector('.cp-sold'), insta: pseudo, keep: card.dataset.ph, photos: (card.querySelector('.lc-car-photo').photos || [...(imgs.length ? imgs : card.querySelectorAll('.lc-car-photo img'))].map(i => i.getAttribute('src')))
        .map(x => x.startsWith(URL_SB) ? decodeURI(x.split('/public/photos/')[1]) : x), nom: text(card, '.lc-car-name'), couleur, owner, badge: text(card, '.lc-car-badge'),
      stat: text(card, '.lc-car-stat'), desc: text(card, '.lc-car-desc'),
      specs: [...fiche.querySelectorAll('.lc-spec-row')].map(r => [...r.children].map(x => x.textContent.trim()).join(' : ')).join('\n') };
    edit(d, (data, masque) => sb.from('modifs').upsert({ cle: id, data, masque }), card.dataset.masque === '1');
  }));
  document.querySelectorAll('.lc-car').forEach(card => {
    const key = card.dataset.id || card.querySelector('[onclick]')?.getAttribute('onclick').match(/modal-[\w-]+/)?.[0];
    if (!key) return;
    const b = el('button', 'Autocollant QR', 'lc-car-btn cp-edit');
    b.onclick = () => stickerFor(key, card.querySelector('.lc-car-name').textContent.trim());
    card.querySelector('.lc-car-body').append(b);
  });
  // Les fiches masquées restent visibles (estompées) pour l'admin, afin de pouvoir les réafficher.
  staticCards().forEach(({ card }) => {
    const hidden = card.dataset.masque === '1';
    if (hidden) { card.style.display = ''; card.style.opacity = '.35'; } else card.style.opacity = '';
  });
}

function likeButtons() {
  document.querySelectorAll('.lc-car').forEach(card => {
    const id = card.dataset.id || card.querySelector('[onclick]')?.getAttribute('onclick').match(/modal-[\w-]+/)?.[0];
    if (!id) return;
    card.querySelector('.cp-like')?.remove();
    const n = Number(totals.find(t => t.cle === id)?.n || 0), on = mine.includes(id);
    const b = el('button', `${on ? '♥' : '♡'} J’aime (${n})`, 'lc-car-btn cp-like');
    b.setAttribute('aria-pressed', on);
    card.dataset.likes = n;
    b.onclick = async () => {
      if (!user) return open.click();
      b.disabled = true;
      await (on ? sb.from('likes').delete().eq('cle', id).eq('user_id', user.id) : sb.from('likes').insert({ cle: id }));
      await refresh();
    };
    card.querySelector('.lc-car-body').append(b);
  });
  document.dispatchEvent(new Event('cp-likes'));
}

// Les fiches sans galerie reçoivent la photo de la carte, au même endroit et dans le même style.
function fichePhotos() {
  document.querySelectorAll('.lc-car:not(.cp-added)').forEach(card => {
    const fiche = card.querySelector('[onclick]') && document.getElementById(card.querySelector('[onclick]').getAttribute('onclick').match(/modal-[\w-]+/)?.[0]);
    const img = card.querySelector('.lc-car-photo img');
    if (!fiche || !img || fiche.querySelector('.lc-gallery, .cp-gal, .cp-solo')) return;
    const box = card.querySelector('.lc-car-photo');
    const alt = esc(img.getAttribute('alt') || '');
    fiche.querySelector('.lc-modal-band').after(el('div',
      `<img loading="lazy" src="${esc(box.dataset.cover || img.getAttribute('src'))}" alt="${alt}">`, 'cp-solo'));
  });
}

// Signalement d'une fiche (photo problématique, retrait demandé…).
function signalButtons() {
  document.querySelectorAll('dialog.lc-modal').forEach(f => {
    const key = f.dataset.key || f.id;
    if (!key || f.querySelector('.cp-report')) return;
    const b = el('button', 'Signaler cette fiche', 'cp-report');
    b.type = 'button';
    b.onclick = () => user ? reportForm(key) : (dlg.innerHTML = '<h3>Signaler</h3><p>Connecte-toi pour signaler une fiche.</p><button class="lc-car-btn" data-close>Fermer</button>', dlg.showModal());
    const p = el('button', 'Imprimer la fiche', 'cp-report');
    p.type = 'button';
    p.onclick = () => printSheet(f);
    f.append(p, b);
  });
}

function reportForm(key) {
  dlg.innerHTML = `<h3>Signaler cette fiche</h3><form class="cp-signal" data-key="${esc(key)}">
    <select name="motif" style="width:100%;padding:10px;background:#0a0a0b;color:#f2f0ea;border:1px solid #444">
      <option>Photo problématique</option><option>Informations fausses</option><option>Retrait de ma voiture</option><option>Autre</option></select>
    <textarea name="detail" rows="3" maxlength="400" placeholder="Précise si besoin"></textarea>
    <button class="lc-car-btn">Envoyer</button></form><p class="cp-msg"></p><button class="lc-car-btn" data-close>Fermer</button>`;
  dlg.showModal();
}

async function printSheet(fiche) {
  try { await qrReady(); } catch (e) {}
  const t = s => fiche.querySelector(s)?.textContent.trim() || '';
  const key = fiche.dataset.key || fiche.id;
  const src = fiche.querySelector('.lc-gallery img, .cp-gal img, .cp-solo img')?.getAttribute('src');
  let qr = '';
  if (window.qrcode && key) { const q = qrcode(0, 'M'); q.addData(`${new URL('garage.html', location.href).href}#v=${encodeURIComponent(key)}`); q.make(); qr = q.createDataURL(6, 4); }
  const rows = [...fiche.querySelectorAll('.lc-spec-row')].map(r => `<tr><td>${esc(r.children[0].textContent)}</td><th>${esc(r.children[1].textContent)}</th></tr>`).join('');
  const w = window.open('', '_blank');
  if (!w) return alert('Autorise les fenêtres pop-up pour imprimer la fiche.');
  w.document.write(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${esc(t('.lc-modal-name'))} · LA COLLEC'</title><style>
    @page{size:A4;margin:12mm}*{box-sizing:border-box}body{margin:0;font:14px/1.5 Arial,sans-serif;color:#0a0a0b;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .top{background:#0a0a0b;color:#f2f0ea;padding:14px 18px;display:flex;justify-content:space-between;font:700 18px Impact,'Arial Narrow',sans-serif;letter-spacing:.05em;border-bottom:6px solid #ff5a1f}.top b{color:#ff5a1f}
    img.photo{display:block;width:100%;height:105mm;object-fit:cover}h1{font:400 34px Impact,'Arial Narrow',sans-serif;text-transform:uppercase;margin:14px 0 2px}
    .own{color:#555;margin:0 0 10px}table{width:100%;border-collapse:collapse}td,th{padding:7px 4px;border-bottom:1px solid #ccc;text-align:left}td{color:#555}
    .foot{display:flex;align-items:center;gap:14px;margin-top:16px;font-size:12px;color:#555}.foot img{width:90px}</style></head><body>
    <div class="top"><span>LA <b>COLLEC'</b></span><span>${esc(t('.lc-modal-band span:last-child'))}</span></div>
    ${src ? `<img class="photo" src="${esc(new URL(src, location.href).href)}" alt="">` : ''}
    <h1>${esc(t('.lc-modal-name'))}</h1><p class="own">${esc(t('.lc-modal-owner'))}</p><table>${rows}</table>
    <div class="foot">${qr ? `<img src="${qr}" alt="">` : ''}<span>Scanne pour voir la fiche en ligne<br>lacollec.github.io/LaCollec-</span></div>
    </body></html>`);
  w.document.close();
  const go = () => w.print();
  const pic = w.document.querySelector('img.photo');
  if (pic && !pic.complete) { pic.onload = pic.onerror = () => setTimeout(go, 200); } else setTimeout(go, 300);
}

function similars() {
  const cards = [...document.querySelectorAll('.lc-car')].map(card => {
    const id = card.querySelector('[onclick]')?.getAttribute('onclick').match(/modal-[\w-]+/)?.[0];
    const name = card.querySelector('.lc-car-name')?.textContent.trim() || '';
    return { card, name, fiche: card.fiche || (id && document.getElementById(id)), words: name.toLowerCase().split(/\s+/) };
  }).filter(c => c.fiche);
  cards.forEach(c => {
    c.fiche.querySelector('.cp-sim')?.remove();
    const score = o => (o.words[0] === c.words[0] ? 1 : 0) + (o.words[1] && o.words[1] === c.words[1] ? 1 : 0);
    const seen = new Set([c.fiche]);
    const list = cards.filter(o => o.fiche !== c.fiche && score(o)).sort((a, b) => score(b) - score(a))
      .filter(o => !seen.has(o.fiche) && seen.add(o.fiche)).slice(0, 3);
    if (!list.length || !c.fiche.querySelector('.lc-modal-specs')) return;
    const box = el('div', '<b>Voitures similaires</b>', 'cp-sim');
    list.forEach(o => {
      const b = el('button', `<img src="${esc(o.card.querySelector('.lc-car-photo img')?.getAttribute('src') || '')}" alt=""><span>${esc(o.name)}</span>`, 'cp-sim-btn');
      b.type = 'button';
      b.onclick = () => { c.fiche.close(); o.fiche.showModal(); };
      box.append(b);
    });
    c.fiche.querySelector('.lc-modal-specs').after(box);
  });
}

function socials() {
  document.querySelectorAll('.lc-modal-owner b').forEach(b => {
    const own = b.parentElement.dataset.insta;
    const url = own ? `https://www.instagram.com/${own}/` : INSTA[b.textContent.trim().toLowerCase()];
    if (!url || b.parentElement.tagName === 'A') return;
    const a = el('a', '');
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.title = 'Voir son Instagram';
    b.replaceWith(a);
    a.append(b);
  });
}

const photosOf = card => {
  const id = card.querySelector('[onclick]')?.getAttribute('onclick').match(/modal-[\w-]+/)?.[0];
  const imgs = (card.fiche || document.getElementById(id))?.querySelectorAll('.lc-gallery img, .cp-gal img, .cp-solo img') || [];
  return [...imgs].map(i => i.getAttribute('src'));
};

// Flèches pour faire défiler les photos directement sur la carte.
function arrows() {
  document.querySelectorAll('.lc-car').forEach(card => {
    const box = card.querySelector('.lc-car-photo'), img = box.querySelector('img');
    if (!img) return;
    // La photo de la carte reste la première, suivie de celles de la fiche.
    box.dataset.cover ||= img.getAttribute('src');
    const list = [...new Set([box.dataset.cover, ...photosOf(card)])];
    box.photos = list;
    box.querySelectorAll('.cp-arrow, .cp-count').forEach(n => n.remove());
    img.src = list[0];
    if (list.length < 2) return;
    let i = 0;
    const count = el('span', `1/${list.length}`, 'cp-count');
    const step = (label, side, dir, aria) => {
      const b = el('button', label, 'cp-arrow');
      b.type = 'button';
      b.style[side] = '8px';
      b.setAttribute('aria-label', aria);
      b.onclick = e => {
        e.stopPropagation();
        i = (i + dir + list.length) % list.length;
        box.querySelector('img').src = list[i];
        box.dataset.i = i;
        count.textContent = `${i + 1}/${list.length}`;
      };
      return b;
    };
    box.dataset.i = 0;
    box.append(step('‹', 'left', -1, 'Photo précédente'), step('›', 'right', 1, 'Photo suivante'), count);
  });
}

// Copie des données de Supabase dans un fichier (les photos y figurent sous forme de chemins).
async function backup() {
  const data = {};
  for (const table of ['vehicles', 'modifs', 'propositions']) data[table] = check(await sb.from(table).select('*'));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
  a.download = `lacollec-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
  try { localStorage.setItem('lc_sauvegarde', Date.now()); } catch (e) {}
}

let save, shots, changed, limit;
const thumbs = () => shots.map((p, i) => `<span><img src="${esc(photo(p))}" alt="" style="height:60px">
  <button type="button" class="lc-car-btn" data-cover="${i}">${i ? 'Couverture' : '★'}</button><button type="button" class="lc-car-btn" data-rm="${i}">✕</button></span>`).join(' ');
function edit(d, onSave, hidden, max = 15) {
  save = onSave;
  shots = [...d.photos]; changed = !!d.keep; limit = max;
  const input = (name, label) => `${label}<input name="${name}" value="${esc(d[name])}">`;
  dlg.innerHTML = `<h3>Modifier la fiche</h3><form class="cp-edit-form">
    ${input('nom', 'Modèle')}${input('couleur', 'Couleur · année')}${input('owner', 'Propriétaire')}
    ${input('badge', 'Badge')}${input('stat', 'Chiffre clé')}
    ${input('insta', 'Instagram (pseudo ou lien, vide = aucun)')}${input('credit', 'Crédit photo : Instagram du photographe (facultatif)')}
    <label><input type="checkbox" name="vendue" ${d.vendue ? 'checked' : ''}> Voiture vendue (la fiche reste en ligne avec un badge)</label>
    Description<textarea name="desc" rows="3">${esc(d.desc)}</textarea>
    Fiche technique<textarea name="specs" rows="9">${esc(d.specs)}</textarea>
    <div class="cp-thumbs">${thumbs()}</div>Ajouter des photos <input type="file" name="more" accept="image/*" multiple>
    ${hidden === undefined ? '' : `<label><input type="checkbox" name="masque" ${hidden ? 'checked' : ''}> Masquer cette voiture aux visiteurs</label><br>`}
    <button class="lc-car-btn">Enregistrer</button></form>
    <p class="cp-msg"></p><button class="lc-car-btn" data-close>Annuler</button>`;
  dlg.showModal();
}

function proposal(v) {
  const p = props.find(x => x.vehicle_id === v.id);
  if (!p) return '';
  if (!admin) return '<p>Modification en attente de validation.</p>';
  const d = p.data;
  return `<p><b>Modification proposée :</b><br>${esc(d.nom)} · ${esc(d.couleur)} · ${esc(d.owner)} · ${esc(d.badge)} · ${esc(d.stat)}<br>${esc(d.desc)}<br>
    <span style="white-space:pre-line">${esc(d.specs)}</span><br>${p.photos.map(x => `<img src="${esc(photo(x))}" alt="">`).join('')}<br>
    <button class="lc-car-btn" data-prop="${v.id}" data-ok="1">Accepter</button><button class="lc-car-btn" data-prop="${v.id}">Refuser la modification</button></p>`;
}

async function panel() {
  picks = [];
  notes.clear();
  if (!user) {
    dlg.innerHTML = `<h3>Mon compte</h3><form><input name="email" type="email" placeholder="E-mail" required>
      <input name="password" type="password" placeholder="Mot de passe (8 caractères min.)" minlength="8" required><div class="cp-strength"></div>
      <label style="display:block;margin:8px 0;font-size:12px"><input type="checkbox" name="charte" style="display:inline;width:auto"> J'accepte la <a href="charte.html" target="_blank" rel="noopener" style="color:#ff5a1f">charte</a> (pour créer un compte)</label><div class="cp-captcha"></div><button class="lc-car-btn" value="in">Se connecter</button><button class="lc-car-btn" value="up">Créer un compte</button></form>
      <p class="cp-msg"></p><button class="lc-car-btn" data-forgot>Mot de passe oublié</button><button class="lc-car-btn" data-close>Fermer</button>
      <p><a href="confidentialite.html" style="color:#ff5a1f">Comment mes données sont utilisées</a></p>`;
    renderCaptcha();
  } else {
    const all = await refresh();
    const list = all.filter(v => admin || v.user_id === user.id);
    const fresh = new Set(news);
    if (!admin) { saveSeen(sigs(list)); news = new Set(); open.classList.remove('cp-dot'); open.title = ''; }
    const label = STATUTS;
    dlg.innerHTML = `${admin ? backupNotice() : ''}<h3>${admin ? 'Demandes et véhicules' : 'Mes véhicules'}</h3>
      ${list.map(v => `<div class="cp-row"><b>${esc(v.data.nom)}</b> · ${label[v.status]}${admin ? '' : ` · ♥ ${likesOf(v.id)}`}${fresh.has(v.id) ? ' <span style="color:#ff5a1f">● mis à jour</span>' : ''} · ${esc(v.data.owner)}<br>
        ${admin ? v.photos.map(p => `<img src="${esc(photo(p))}" alt="">`).join('') + `<br>${esc(v.data.couleur)} · ${esc(v.data.badge)} · ${esc(v.data.stat)}<br>${esc(v.data.desc)}<br><span style="white-space:pre-line">${esc(v.data.specs)}</span><br>
          <button class="lc-car-btn" data-id="${v.id}" data-do="approved">Publier</button>
          <button class="lc-car-btn" data-id="${v.id}" data-do="home">Publier + accueil</button>
          <button class="lc-car-btn" data-id="${v.id}" data-do="rejected">Refuser</button>` : ''}
        ${!admin ? `<button class="lc-car-btn" data-mine="${v.id}">Modifier</button>` : ''}
        ${proposal(v)}${v.status === 'approved' ? `<button class="lc-car-btn" data-sticker="${v.id}">Autocollant QR</button>` : ''}<button class="lc-car-btn" data-id="${v.id}" data-do="delete">Supprimer</button></div>`).join('') || (admin ? '<p>Rien pour le moment.</p>' : guide)}
      ${admin ? '' : favorites()}
      ${groupLink()}${modLink()}
      <h3>Mon profil</h3><form class="cp-profile"><input name="pseudo" placeholder="Mon pseudo" maxlength="40" value="${esc(profile?.pseudo)}"><input name="insta" placeholder="Mon Instagram (pseudo ou lien)" maxlength="120" value="${esc(profile?.insta)}"><button class="lc-car-btn">Enregistrer mon profil</button></form><p class="cp-profile-msg"></p>
      <h3>${admin ? 'Ajouter une voiture' : 'Proposer mon véhicule'}</h3>
      <form class="cp-add"><input name="nom" placeholder="Modèle" maxlength="60" required><input name="couleur" placeholder="Couleur · année" maxlength="60" required>
        <input name="owner" placeholder="Pseudo du propriétaire" maxlength="40" value="${esc(profile?.pseudo)}">
        <label><input type="checkbox" name="insta_on" ${profile?.insta ? 'checked' : ''}> Afficher mon Instagram sur la fiche</label>
        <input name="insta" placeholder="Ton pseudo ou le lien de ton profil" maxlength="120" value="${esc(profile?.insta)}" ${profile?.insta ? 'required' : 'hidden'}>
        <input name="credit" placeholder="Crédit photo : Instagram du photographe (facultatif)" maxlength="120"><input name="badge" placeholder="Badge (ex. 400 CH)" maxlength="12" required>
        <input name="stat" placeholder="Chiffre clé (ex. 0-100 en 4s)" maxlength="40"><textarea name="desc" placeholder="Description" maxlength="300" required></textarea>
        <textarea name="specs" rows="6" maxlength="1000">Moteur : \nPuissance : \nCouple : \n0-100 km/h : \nVitesse max : \nPoids : </textarea>
        <p>Si tu ne veux pas que ta plaque soit visible, floute-la avant d’envoyer tes photos.</p>
        Photos (8 max, la première sert de couverture) <input name="photos" type="file" accept="image/*" multiple>
        <div class="cp-picks"></div><p class="cp-picks-msg" style="color:#ff6b6b"></p>
        <button class="lc-car-btn">${admin ? 'Publier' : 'Envoyer la demande'}</button></form>
      <p class="cp-msg"></p><button class="lc-car-btn" data-out>Se déconnecter</button><button class="lc-car-btn" data-pass>Changer mon mot de passe</button>${admin ? '<button class="lc-car-btn" data-backup>Sauvegarder les données</button><button class="lc-car-btn" data-csv>Exporter en tableur</button><a class="lc-car-btn" href="gestion.html" style="text-decoration:none;display:inline-block">Page de gestion</a><a class="lc-car-btn" href="ecran.html" style="text-decoration:none;display:inline-block">Écran de rassemblement</a>' : ''}${admin ? '' : '<button class="lc-car-btn" data-erase>Supprimer mon compte</button>'}<button class="lc-car-btn" data-close>Fermer</button>`;
  }
  restoreDraft();
}

// Réduit la photo et retire ses métadonnées (dont la position GPS).
async function jpeg(file) {
  const b = await createImageBitmap(file);
  const k = Math.min(1, 1600 / Math.max(b.width, b.height));
  const c = Object.assign(document.createElement('canvas'), { width: b.width * k, height: b.height * k });
  c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/jpeg', .85));
}

// Brouillon du formulaire d'ajout, gardé dans ce navigateur.
const FIELDS = ['nom', 'couleur', 'owner', 'badge', 'stat', 'desc', 'specs', 'insta', 'credit'];
const draftKey = () => `lc_brouillon_${user?.id}`;
function restoreDraft() {
  const form = dlg.querySelector('form.cp-add');
  if (!form || !user) return;
  let d = null;
  try { d = JSON.parse(localStorage.getItem(draftKey())); } catch (e) {}
  if (!d) return;
  FIELDS.forEach(k => { if (d[k] !== undefined && form.elements[k]) form.elements[k].value = d[k]; });
  if (d.insta_on !== undefined) {
    form.elements.insta_on.checked = d.insta_on;
    form.elements.insta.hidden = !d.insta_on;
    form.elements.insta.required = d.insta_on;
  }
  form.insertAdjacentHTML('afterbegin', '<p style="color:#ff5a1f">Brouillon récupéré : rechoisis tes photos.</p>');
}

// Solidité du mot de passe.
const COMMON = /^(password|motdepasse|mot2passe|azerty|qwerty|123456|0000|1111|abcdef|iloveyou|admin|lacollec|bonjour|soleil|marseille)/i;
function strength(p) {
  let s = (p.length >= 8) + (p.length >= 12) + (/[a-z]/.test(p) && /[A-Z]/.test(p)) + /\d/.test(p) + /[^A-Za-z0-9]/.test(p);
  const weak = COMMON.test(p) || /^(.)\1+$/.test(p) || (/^\d+$/.test(p) && p.length < 12);
  if (weak) s = 0;
  return { weak, label: s <= 2 ? 'Faible' : s === 3 ? 'Moyen' : 'Fort', color: s <= 2 ? '#ff6b6b' : s === 3 ? '#ffb020' : '#7fd18b' };
}
const tooWeak = p => { if (strength(p).weak) throw new Error('Mot de passe trop courant : choisis-en un plus original.'); };

// Photos choisies pour une nouvelle fiche : aperçu, ordre et retrait avant l'envoi.
let picks = [];
const notes = new Map();
function showPicks() {
  const box = dlg.querySelector('.cp-picks');
  if (!box) return;
  box.innerHTML = picks.map((f, i) => `<span class="cp-pick"><img src="${esc(URL.createObjectURL(f))}" alt="">
    <button type="button" class="lc-car-btn" data-pk="${i}" data-dir="-1" aria-label="Avancer">◀</button>
    <button type="button" class="lc-car-btn" data-pk="${i}" data-dir="1" aria-label="Reculer">▶</button>
    <button type="button" class="lc-car-btn" data-pk="${i}" data-dir="0" aria-label="Retirer">✕</button>${i ? '' : '<b>★ couverture</b>'}${notes.has(f) ? `<i style="display:block;color:#ffb020;font-size:11px;max-width:150px">⚠ ${esc(notes.get(f))}</i>` : ''}</span>`).join('');
}

async function upload(files, progress) {
  const paths = [];
  for (const file of files) {
    progress?.(paths.length + 1, files.length);
    const path = `${user.id}/${crypto.randomUUID()}.jpg`;
    check(await sb.storage.from('photos').upload(path, await jpeg(file), { contentType: 'image/jpeg' }));
    paths.push(path);
  }
  return paths;
}

dlg.addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target, f = Object.fromEntries(new FormData(form)), button = e.submitter;
  button.disabled = true;
  if (form.classList.contains('cp-edit-form')) {
    try {
      const { masque, more, ...data } = f;
      data.insta = insta(f.insta);
      if (f.vendue) data.vendue = true; else delete data.vendue;
      data.credit = insta(f.credit);
      if (f.credit.trim() && !data.credit) throw new Error('Crédit photo : pseudo ou lien Instagram invalide.');
      if (!data.credit) delete data.credit;
      if (f.insta.trim() && !data.insta) throw new Error('Pseudo ou lien Instagram invalide.');
      const files = [...form.elements.more.files];
      if (shots.length + files.length > limit) throw new Error(`${limit} photos maximum.`);
      say('Enregistrement…');
      const added = await upload(files);
      if (changed || added.length) data.photos = [...shots, ...added];
      check(await save(data, !!masque));
      return location.reload();
    } catch (err) { say(msg(err)); button.disabled = false; return; }
  }
  try {
    if (form.classList.contains('cp-profile')) {
      const ig = insta(f.insta);
      if (f.insta.trim() && !ig) throw new Error('Pseudo ou lien Instagram invalide.');
      check(await sb.from('profils').upsert({ user_id: user.id, pseudo: f.pseudo.trim(), insta: ig }));
      await refresh();
      await panel();
      dlg.querySelector('.cp-profile-msg').textContent = 'Profil enregistré : il pré-remplira tes prochaines fiches.';
      return;
    }
    if (form.classList.contains('cp-signal')) {
      check(await sb.from('signalements').insert({ cle: form.dataset.key, motif: f.motif, detail: String(f.detail || '').slice(0, 400) }));
      form.remove();
      return say('Merci, ton signalement a été envoyé.');
    }
    if (form.classList.contains('cp-pass')) {
      tooWeak(f.password);
      check(await sb.auth.updateUser({ password: f.password }));
      say('Mot de passe modifié.');
    } else if (!user) {
      const auth = button.value === 'up' ? 'signUp' : 'signInWithPassword';
      if (button.value === 'up') { tooWeak(f.password); if (!f.charte) throw new Error('Accepte la charte pour créer un compte.'); }
      needCaptcha();
      check(await sb.auth[auth]({ email: f.email, password: f.password, options: TURNSTILE ? { captchaToken } : undefined }));
      if (button.value === 'up') await sb.from('acceptations').insert({ version: CHARTE_VERSION });
      await refresh();
    } else {
      const files = picks;
      if (!files.length) throw new Error('Ajoute au moins une photo.');
      if (files.length > 8) throw new Error('8 photos maximum.');
      say('Envoi…');
      if (!admin) {
        const { count } = await sb.from('vehicles').select('*', { count: 'exact', head: true }).eq('user_id', user.id).eq('status', 'pending');
        if (count >= 3) throw new Error('Tu as déjà 3 demandes en attente : attends leur validation.');
      }
      const photos = await upload(files, (i, n) => say(`Envoi de la photo ${i}/${n}…`));
      delete f.photos;
      if (f.insta_on) {
        f.insta = insta(f.insta);
        if (!f.insta) throw new Error('Pseudo ou lien Instagram invalide.');
      } else delete f.insta;
      delete f.insta_on;
      if (String(f.credit || '').trim() && !insta(f.credit)) throw new Error('Crédit photo : pseudo ou lien Instagram invalide.');
      f.credit = insta(f.credit);
      if (!f.credit) delete f.credit;
      check(await sb.from('vehicles').insert({ data: f, photos, status: admin ? 'approved' : 'pending' }));
      try { localStorage.removeItem(draftKey()); } catch (err) {}
    }
    if (!form.classList.contains('cp-pass')) await panel();
    if (user && !admin && !form.classList.contains('cp-pass')) say('Ta demande est suivie dans « Mes véhicules ».');
  } catch (err) { say(msg(err)); }
  if (TURNSTILE && !user) { captchaToken = ''; window.turnstile?.reset(); }
  button.disabled = false;
});

dlg.addEventListener('input', e => {
  const form = e.target.closest?.('form.cp-add');
  if (form && user) {
    const d = {};
    FIELDS.forEach(k => d[k] = form.elements[k]?.value ?? '');
    d.insta_on = form.elements.insta_on.checked;
    try { localStorage.setItem(draftKey(), JSON.stringify(d)); } catch (err) {}
  }
  if (e.target.name === 'password') {
    const box = e.target.parentElement.querySelector('.cp-strength');
    if (!box) return;
    const r = strength(e.target.value);
    box.textContent = e.target.value ? `Solidité : ${r.label}` : '';
    box.style.color = r.color;
  }
});

dlg.addEventListener('change', async e => {
  if (e.target.name === 'photos') {
    const incoming = [...e.target.files], bad = [];
    e.target.value = '';
    for (const f of incoming) {
      const b = await createImageBitmap(f).catch(() => null);
      if (!b) { bad.push(`${f.name} : format illisible (utilise un JPG ou un PNG)`); continue; }
      if (Math.max(b.width, b.height) < 1000) notes.set(f, `${b.width}×${b.height} px : risque d’être pixelisée`);
      picks.push(f);
    }
    picks = picks.slice(0, 8);
    showPicks();
    const msgBox = dlg.querySelector('.cp-picks-msg');
    if (msgBox) msgBox.textContent = bad.join(' · ');
  }
  if (e.target.name === 'insta_on') {
    const field = e.target.form.elements.insta;
    field.hidden = !e.target.checked;
    field.required = e.target.checked;
  }
});

dlg.addEventListener('click', async e => {
  if (e.target.closest('a')?.getAttribute('href')?.includes('#v=')) dlg.close();
  const b = e.target.closest('button');
  if (!b) return;
  if ('close' in b.dataset) return dlg.close();
  try {
    if (b.dataset.pk !== undefined) {
      const i = +b.dataset.pk, dir = +b.dataset.dir;
      if (!dir) picks.splice(i, 1);
      else if (picks[i + dir]) [picks[i], picks[i + dir]] = [picks[i + dir], picks[i]];
      return showPicks();
    }
    if ('report' in b.dataset) return reportForm(b.dataset.key);
    const { cover, rm } = b.dataset;
    if (cover !== undefined || rm !== undefined) {
      if (cover !== undefined) shots.unshift(...shots.splice(+cover, 1));
      else if (shots.length > 1) shots.splice(+rm, 1);
      changed = true;
      return void (dlg.querySelector('.cp-thumbs').innerHTML = thumbs());
    }
    if ('forgot' in b.dataset) {
      const email = dlg.querySelector('[name=email]').value;
      if (!email) return say('Saisis d’abord ton e-mail.');
      needCaptcha();
      check(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname, captchaToken: TURNSTILE ? captchaToken : undefined }));
      return say('Si un compte existe, un e-mail a été envoyé.');
    }
    if ('erase' in b.dataset) {
      if (b.textContent !== 'Confirmer la suppression') return void (b.textContent = 'Confirmer la suppression');
      const files = check(await sb.storage.from('photos').list(user.id, { limit: 1000 }));
      if (files.length) check(await sb.storage.from('photos').remove(files.map(x => `${user.id}/${x.name}`)));
      check(await sb.rpc('delete_me'));
      await sb.auth.signOut({ scope: 'local' });
      return location.reload();
    }
    if ('backup' in b.dataset) { await backup(); return panel(); }
    if (b.dataset.sticker) { const v = allVeh.find(x => x.id === b.dataset.sticker); return await stickerFor(v.id, v.data.nom); }
    if ('csv' in b.dataset) return await exportCsv();
    if ('back' in b.dataset) return panel();
    if ('pass' in b.dataset) {
      dlg.innerHTML = '<h3>Changer mon mot de passe</h3><form class="cp-pass"><input name="password" type="password" minlength="8" autocomplete="new-password" placeholder="Nouveau mot de passe (8 caractères min.)" required><div class="cp-strength"></div><button class="lc-car-btn">Enregistrer</button></form><p class="cp-msg"></p><button class="lc-car-btn" data-back>Retour</button>';
      return;
    }
    if ('out' in b.dataset) { await sb.auth.signOut(); await refresh(); return panel(); }
    if (b.dataset.mine) {
      const v = check(await sb.from('vehicles').select('*').eq('id', b.dataset.mine))[0];
      const p = props.find(x => x.vehicle_id === v.id) || v;
      return edit({ ...p.data, photos: p.photos }, ({ photos, ...data }) =>
        sb.from('propositions').upsert({ vehicle_id: v.id, data, photos: photos || p.photos }), undefined, 8);
    }
    if (b.dataset.prop) {
      const p = props.find(x => x.vehicle_id === b.dataset.prop);
      if (b.dataset.ok) check(await sb.from('vehicles').update({ data: p.data, photos: p.photos }).eq('id', p.vehicle_id));
      check(await sb.from('propositions').delete().eq('vehicle_id', p.vehicle_id));
      await refresh();
      return panel();
    }
    const { id, do: action } = b.dataset;
    if (!action) return;
    if (action === 'delete') {
      if (b.textContent !== 'Confirmer') return void (b.textContent = 'Confirmer');
      check(await sb.rpc('supprimer_vehicule', { vid: id }));
    } else {
      check(await sb.from('vehicles').update({ status: action === 'home' ? 'approved' : action, featured: action === 'home' }).eq('id', id));
    }
    await panel();
  } catch (err) { say(msg(err)); }
});
})();
