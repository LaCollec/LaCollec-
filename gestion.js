// Les droits sont vérifiés par Supabase : sans compte admin, aucune donnée n'est renvoyée.
(() => {
const SB = () => window.LC_SB;
const app = document.getElementById('app'), msg = document.getElementById('msg');
const h = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props || {}); n.append(...kids); return n; };
const day = t => t ? new Date(t).toLocaleDateString('fr-FR') : '—';
const label = { pending: 'En attente', approved: 'Publié', rejected: 'Refusé' };
let sel = new Set(), journal = [];
let trash = [], backups = [], accepted = [], groupe = '', usage = null;
let ann = { texte: '', actif: false };
let comptes = [], vehicles = [], signals = [], tab = 'comptes', f = { q: '', status: '', user: '' };

async function load() {
  const sb = SB();
  if (!sb) return;
  const session = (await sb.auth.getSession()).data.session;
  app.textContent = '';
  if (!session) return void (msg.textContent = 'Connecte-toi avec ton compte admin (bouton en haut à droite).');
  if (!(await sb.rpc('is_admin')).data) return void (msg.textContent = 'Accès réservé.');
  msg.textContent = oldSave() ? '⚠ Pense à faire une sauvegarde (panneau Admin → Sauvegarder les données).' : '';
  journal = (await sb.from('journal').select('*').order('cree', { ascending: false }).limit(200)).data || [];
  accepted = (await sb.from('acceptations').select('user_id,accepte_le')).data || [];
  groupe = (await sb.from('groupe').select('url').eq('id', 1)).data?.[0]?.url || '';
  usage = (await sb.rpc('admin_stockage')).data?.[0] || null;
  backups = (await sb.from('sauvegardes').select('id,cree').order('cree', { ascending: false })).data || [];
  ann = (await sb.from('annonce').select('*').eq('id', 1)).data?.[0] || ann;
  const [a, b, c] = await Promise.all([
    sb.rpc('admin_comptes'),
    sb.from('vehicles').select('*').order('created_at', { ascending: false }),
    sb.from('signalements').select('*').order('cree', { ascending: false })]);
  if (a.error || b.error) return void (msg.textContent = (a.error || b.error).message);
  const everything = b.data || [];
  [comptes, vehicles, signals] = [a.data || [], everything.filter(v => !v.supprime_le), c.data || []];
  trash = everything.filter(v => v.supprime_le);
  // Purge des fiches restées plus de 30 jours dans la corbeille.
  const old = trash.filter(v => Date.now() - new Date(v.supprime_le) > 30 * 864e5);
  for (const v of old) {
    await sb.storage.from('photos').remove(v.photos);
    await sb.from('vehicles').delete().eq('id', v.id);
  }
  trash = trash.filter(v => !old.includes(v));
  msg.textContent = oldSave() ? '⚠ Pense à faire une sauvegarde (panneau Admin → Sauvegarder les données).' : '';
  render();
}
const lastSave = (() => { try { return +localStorage.getItem('lc_sauvegarde') || 0; } catch (e) { return 0; } })();
const oldSave = () => (!lastSave || Date.now() - lastSave > 30 * 864e5) && !(backups[0] && Date.now() - new Date(backups[0].cree) < 10 * 864e5);
document.addEventListener('cp-session', load);
if (SB()) load();

const email = id => comptes.find(c => c.user_id === id)?.email || '?';
const photo = p => `${SB().supabaseUrl}/storage/v1/object/public/photos/${encodeURI(p)}`;
const run = async (job, ok) => { const { error } = await job; if (error) return alert(error.message); await load(); };

function render() {
  app.textContent = '';
  const open = signals.filter(s => !s.traite).length;
  app.append(h('div', { className: 'tabs' }, ...[['comptes', `Comptes (${comptes.length})`], ['vehicules', `Véhicules (${vehicles.length})`], ['signalements', `Signalements (${open})`], ['annonce', 'Annonce'], ['corbeille', `Corbeille (${trash.length})`], ['sauvegardes', 'Sauvegardes'], ['journal', 'Journal']]
    .map(([k, t]) => h('button', { textContent: t, className: tab === k ? 'on' : '', onclick: () => { tab = k; render(); } }))));
  app.append(tab === 'comptes' ? accounts() : tab === 'vehicules' ? cars() : tab === 'annonce' ? announcement() : tab === 'corbeille' ? bin() : tab === 'sauvegardes' ? saves() : tab === 'journal' ? log() : reports());
}

function table(head, rows) {
  const t = h('table', {}, h('thead', {}, h('tr', {}, ...head.map(x => h('th', { textContent: x })))), h('tbody', {}, ...rows));
  return h('div', { className: 'wrap' }, t);
}
const tag = (cls, text) => h('span', { className: `tag ${cls}`, textContent: text });

function accounts() {
  return table(['E-mail', 'Inscrit', 'Dernière visite', 'Charte', 'Véhicules', 'État', ''], comptes.map(c => {
    const mine = vehicles.filter(v => v.user_id === c.user_id);
    const pub = mine.filter(v => v.status === 'approved').length, wait = mine.filter(v => v.status === 'pending').length;
    return h('tr', {},
      h('td', { textContent: c.email }), h('td', { textContent: day(c.cree) }), h('td', { textContent: day(c.derniere) }),
      h('td', { textContent: day(accepted.find(a => a.user_id === c.user_id)?.accepte_le) }),
      h('td', { textContent: `${pub} publié(s)${wait ? ` · ${wait} en attente` : ''}` }),
      h('td', {}, c.bloque ? tag('blocked', 'Bloqué') : tag('approved', 'Actif')),
      h('td', {},
        h('button', { textContent: 'Ses véhicules', onclick: () => { tab = 'vehicules'; f = { q: '', status: '', user: c.user_id }; render(); } }),
        c.bloque
          ? h('button', { textContent: 'Débloquer', onclick: () => run(SB().rpc('admin_debloquer', { cible: c.user_id })) })
          : h('button', { textContent: 'Bloquer', onclick: () => {
              const why = prompt(`Bloquer ${c.email} ? Raison (facultatif) :`);
              if (why !== null) run(SB().rpc('admin_bloquer', { cible: c.user_id, motif: why }));
            } })));
  }));
}

function cars() {
  const q = f.q.toLowerCase();
  const list = vehicles.filter(v => (!f.status || v.status === f.status) && (!f.user || v.user_id === f.user)
    && (!q || `${v.data.nom} ${v.data.owner} ${email(v.user_id)}`.toLowerCase().includes(q)));
  const tools = h('div', { className: 'tools' },
    h('input', { type: 'search', placeholder: 'Rechercher (modèle, pseudo, e-mail)', value: f.q, oninput: e => { f.q = e.target.value; const pos = e.target.selectionStart; render(); const i = app.querySelector('input'); i.focus(); i.setSelectionRange(pos, pos); } }),
    h('select', { onchange: e => { f.status = e.target.value; render(); } }, ...[['', 'Tous les statuts'], ...Object.entries(label)].map(([v, t]) => h('option', { value: v, textContent: t, selected: f.status === v }))));
  tools.append(h('button', { textContent: 'Exporter en tableur', onclick: () => window.LC_CSV?.() }));
  const bulk = (label, job) => h('button', { textContent: label, onclick: async e => {
    if (!sel.size) return alert('Coche d’abord des lignes.');
    if (e.target.textContent !== 'Confirmer') return void (e.target.textContent = 'Confirmer');
    const ids = [...sel];
    sel = new Set();
    try { await job(ids); } catch (err) { alert(err.message); }
    await load();
  } });
  const check = (done) => async ids => { const { error } = await done(ids); if (error) throw new Error(error.message); };
  tools.append(h('span', { textContent: `${sel.size} cochée(s)` }),
    h('button', { textContent: 'Tout cocher', onclick: () => { list.forEach(v => sel.add(v.id)); render(); } }),
    h('button', { textContent: 'Tout décocher', onclick: () => { sel = new Set(); render(); } }),
    bulk('Publier la sélection', check(ids => SB().from('vehicles').update({ status: 'approved' }).in('id', ids))),
    bulk('Refuser la sélection', check(ids => SB().from('vehicles').update({ status: 'rejected', featured: false }).in('id', ids))),
    bulk('Corbeille', async ids => { for (const id of ids) { const { error } = await SB().rpc('supprimer_vehicule', { vid: id }); if (error) throw new Error(error.message); } }));
  if (f.user) tools.append(h('button', { textContent: `Compte : ${email(f.user)} ✕`, onclick: () => { f.user = ''; render(); } }));
  const rows = list.map(v => h('tr', {},
    h('td', {}, h('input', { type: 'checkbox', checked: sel.has(v.id), onchange: e => { e.target.checked ? sel.add(v.id) : sel.delete(v.id); } })),
    h('td', {}, h('img', { src: photo(v.photos[0]), alt: '' })),
    h('td', { textContent: v.data.nom }), h('td', { textContent: v.data.owner || '—' }), h('td', { textContent: email(v.user_id) }),
    h('td', { textContent: day(v.created_at) }),
    h('td', {}, tag(v.status, label[v.status] + (v.featured ? ' · accueil' : ''))),
    h('td', {},
      v.status !== 'approved' ? h('button', { textContent: 'Publier', onclick: () => run(SB().from('vehicles').update({ status: 'approved' }).eq('id', v.id)) }) : null,
      v.status === 'approved' ? h('button', { textContent: 'Dépublier', onclick: () => run(SB().from('vehicles').update({ status: 'rejected', featured: false }).eq('id', v.id)) }) : null,
      v.status === 'approved' ? h('button', { textContent: v.featured ? 'Retirer de l’accueil' : 'Sur l’accueil', onclick: () => run(SB().from('vehicles').update({ featured: !v.featured }).eq('id', v.id)) }) : null,
      h('button', { textContent: 'Autocollant', onclick: () => window.LC_STICKER?.(v.id, v.data.nom) }),
      h('button', { textContent: 'Corbeille', onclick: e => {
        if (e.target.textContent !== 'Confirmer') return void (e.target.textContent = 'Confirmer');
        run(SB().rpc('supprimer_vehicule', { vid: v.id }));
      } }))));
  return h('div', {}, tools, table(['', '', 'Modèle', 'Pseudo', 'Compte', 'Date', 'État', ''], rows));
}

function log() {
  if (!journal.length) return h('p', { textContent: 'Rien à afficher pour le moment (le journal se remplit après l’exécution de suite5.sql).' });
  return h('div', {}, h('p', { textContent: 'Les 200 dernières actions.' }),
    table(['Date', 'Qui', 'Action', 'Cible', 'Détail'], journal.map(j => h('tr', {},
      h('td', { textContent: new Date(j.cree).toLocaleString('fr-FR') }), h('td', { textContent: j.acteur ? email(j.acteur) : 'système' }),
      h('td', { textContent: j.action }), h('td', { textContent: j.cible || '' }), h('td', { textContent: j.detail || '' })))));
}

function bin() {
  if (!trash.length) return h('p', { textContent: 'La corbeille est vide. Les fiches y restent 30 jours avant d’être effacées pour de bon.' });
  return table(['', 'Modèle', 'Compte', 'Supprimée le', 'Reste', ''], trash.map(v => h('tr', {},
    h('td', {}, h('img', { src: photo(v.photos[0]), alt: '' })),
    h('td', { textContent: v.data.nom }), h('td', { textContent: email(v.user_id) }), h('td', { textContent: day(v.supprime_le) }),
    h('td', { textContent: `${Math.max(0, 30 - Math.floor((Date.now() - new Date(v.supprime_le)) / 864e5))} j` }),
    h('td', {},
      h('button', { textContent: 'Restaurer', onclick: () => run(SB().from('vehicles').update({ supprime_le: null }).eq('id', v.id)) }),
      h('button', { textContent: 'Effacer pour de bon', onclick: async e => {
        if (e.target.textContent !== 'Confirmer') return void (e.target.textContent = 'Confirmer');
        await SB().storage.from('photos').remove(v.photos);
        run(SB().from('vehicles').delete().eq('id', v.id));
      } })))));
}

const loadScript = src => new Promise((ok, ko) => { const s = h('script', { src, onload: ok, onerror: () => ko(new Error('Chargement impossible.')) }); document.head.append(s); });
async function zipPhotos(btn) {
  try {
    await loadScript('https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js');
    const zip = new JSZip(), paths = [...vehicles, ...trash].flatMap(v => v.photos);
    let i = 0;
    for (const p of paths) {
      btn.textContent = `Photos ${++i}/${paths.length}…`;
      const r = await fetch(photo(p));
      if (r.ok) zip.file(p, await r.blob());
    }
    const a = h('a', { href: URL.createObjectURL(await zip.generateAsync({ type: 'blob' })), download: `lacollec-photos-${new Date().toISOString().slice(0, 10)}.zip` });
    a.click();
    URL.revokeObjectURL(a.href);
    btn.textContent = 'Télécharger toutes les photos (ZIP)';
  } catch (e) { btn.textContent = 'Réessayer'; alert(e.message); }
}

function meter(label, used, limit) {
  const pct = Math.min(100, Math.round(used / limit * 100));
  const bar = h('div', {}); bar.style.cssText = `height:10px;width:${pct}%;background:${pct >= 80 ? '#ff6b6b' : 'var(--orange)'}`;
  const box = h('div', {}, bar); box.style.cssText = 'height:10px;background:var(--surface);max-width:420px;margin:6px 0 14px';
  return h('div', {}, h('div', { textContent: `${label} : ${(used / 1048576).toFixed(1)} Mo sur ${(limit / 1048576).toFixed(0)} Mo (${pct} %)` }), box);
}

function saves() {
  const extra = h('div', {},
    usage ? h('div', {}, meter('Photos', Number(usage.photos), 1024 * 1048576), meter('Base de données', Number(usage.base), 500 * 1048576),
      h('p', { textContent: 'Limites de l’offre gratuite, à vérifier dans Supabase (Settings → Usage). Au-dessus de 80 %, pense à faire de la place.' })) : null,
    h('p', {}, h('button', { textContent: 'Télécharger toutes les photos (ZIP)', onclick: e => zipPhotos(e.target) })));
  const list = savesList();
  return h('div', {}, extra, list);
}

function savesList() {
  if (!backups.length) return h('p', { textContent: 'Aucune sauvegarde automatique pour le moment. Elles se font chaque lundi (voir suite3.sql). Les photos ne sont pas incluses.' });
  return h('div', {}, h('p', { textContent: 'Une copie des fiches est faite chaque lundi (8 conservées). Les photos et les comptes n’y sont pas.' }),
    table(['Date', ''], backups.map(s => h('tr', {}, h('td', { textContent: new Date(s.cree).toLocaleString('fr-FR') }),
      h('td', {}, h('button', { textContent: 'Télécharger', onclick: async () => {
        const { data, error } = await SB().from('sauvegardes').select('contenu').eq('id', s.id);
        if (error) return alert(error.message);
        const a = h('a', { href: URL.createObjectURL(new Blob([JSON.stringify(data[0].contenu, null, 2)], { type: 'application/json' })), download: `lacollec-auto-${s.cree.slice(0, 10)}.json` });
        a.click();
        URL.revokeObjectURL(a.href);
      } }))))));
}

function announcement() {
  const group = h('input', { type: 'url', value: groupe, placeholder: 'https://chat.whatsapp.com/…' });
  group.style.maxWidth = '560px';
  const text = h('textarea', { rows: 3, maxLength: 200, value: ann.texte, placeholder: 'Ex. : Rassemblement samedi à Vannes' });
  text.style.cssText = 'width:100%;max-width:560px;background:var(--surface);color:var(--ivory);border:1px solid var(--line);padding:10px;font:inherit';
  const on = h('input', { type: 'checkbox', checked: ann.actif });
  on.style.minWidth = '0';
  return h('div', {}, h('p', { textContent: 'Le bandeau s’affiche en haut du site. S’il est désactivé ou vide, il n’y a rien du tout.' }), text,
    h('p', {}, h('label', {}, on, ' Afficher le bandeau')),
    h('button', { textContent: 'Enregistrer', onclick: () => run(SB().from('annonce').update({ texte: text.value.trim(), actif: on.checked && !!text.value.trim() }).eq('id', 1)) }),
    h('button', { textContent: 'Retirer le bandeau', onclick: () => run(SB().from('annonce').update({ texte: '', actif: false }).eq('id', 1)) }),
    h('h3', { textContent: 'Groupe des membres' }), h('p', { textContent: 'Le lien n’est visible que par les membres connectés (dans « Mon compte »). Vide = aucun lien.' }), group,
    h('p', {}, h('button', { textContent: 'Enregistrer le lien', onclick: () => { if (group.value && !/^https:\/\//.test(group.value)) return alert('Le lien doit commencer par https://'); run(SB().from('groupe').update({ url: group.value.trim() }).eq('id', 1)); } })));
}

function reports() {
  return table(['Date', 'Fiche', 'Motif', 'Détail', 'Par', ''], signals.map(s => h('tr', {},
    h('td', { textContent: day(s.cree) }),
    h('td', {}, h('a', { className: 'lien', href: `garage.html#v=${encodeURIComponent(s.cle)}`, target: '_blank', textContent: 'Voir' })),
    h('td', { textContent: s.motif }), h('td', { textContent: s.detail || '' }), h('td', { textContent: email(s.user_id) }),
    h('td', {}, s.traite ? tag('approved', 'Traité') : h('button', { textContent: 'Traité', onclick: () => run(SB().from('signalements').update({ traite: true }).eq('id', s.id)) }),
      h('button', { textContent: 'Supprimer', onclick: () => run(SB().from('signalements').delete().eq('id', s.id)) })))));
}
})();
