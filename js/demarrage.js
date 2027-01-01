// LA COLLEC' · Lancement : bouton, menu, chargement des données

window.LC_STICKER = stickerFor;
window.LC_CSV = () => exportCsv().catch(e => alert(e.message));
const lib = document.createElement('script');
lib.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
lib.onload = start;
lib.onerror = () => down();
document.head.append(lib);
document.getElementById('lc-style').textContent = `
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
.cp-gal{display:flex;overflow-x:auto;scroll-snap-type:x mandatory}.cp-gal img{flex:0 0 100%;width:100%;aspect-ratio:4/3;object-fit:cover;scroll-snap-align:center}`;
const dlg = el('dialog', '', 'cp');
const openBtn = el('button', 'Connexion', 'cp-open');
document.body.append(dlg);
// Le bouton se place dans la barre du haut ; à défaut, il reste en bas à droite.
const nav = document.querySelector('.lc-nav');
if (nav) { nav.classList.add('cp-nav'); nav.append(openBtn); }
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
} else { openBtn.classList.add('cp-fixed'); document.body.append(openBtn); }
// Si le service ne répond pas (projet en pause, hors ligne…), on prévient au lieu de ne rien afficher.
function down() {
  openBtn.textContent = 'Connexion indisponible';
  openBtn.onclick = () => {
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
  openBtn.onclick = () => { panel(); dlg.showModal(); };
  document.getElementById('joinAccount')?.addEventListener('click', e => { e.preventDefault(); openBtn.click(); });
  try { await refresh(); banner(); contactForm(); } catch (err) { down(); }
}
async function refresh() {
  user = (await sb.auth.getSession()).data.session?.user;
  admin = user ? !!(await sb.rpc('is_admin')).data : false;
  window.LC_MAINTENANCE?.(admin);
  const all = check(await sb.from('vehicles').select('*').is('supprime_le', null).order('created_at'));
  props = user ? (await sb.from('propositions').select('*')).data || [] : [];
  mine = user ? ((await sb.from('likes').select('cle')).data || []).map(x => x.cle) : [];
  totals = (await sb.rpc('total_likes')).data || [];
  const waiting = admin ? all.filter(v => v.status === 'pending').length + props.length : 0;
  openBtn.textContent = !user ? 'Connexion' : admin ? `Admin (${waiting})` : 'Mon compte';
  news = new Set();
  if (user && !admin) {
    const current = sigs(all.filter(v => v.user_id === user.id)), seen = readSeen();
    if (seen) Object.keys(current).forEach(id => { if (seen[id] !== current[id]) news.add(id); });
    else saveSeen(current);
  }
  openBtn.classList.toggle('cp-dot', news.size > 0);
  openBtn.title = news.size ? 'Du nouveau sur tes véhicules' : '';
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
