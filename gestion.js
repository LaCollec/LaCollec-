// Les droits sont vérifiés par Supabase : sans compte admin, aucune donnée n'est renvoyée.
(() => {
const SB = () => window.LC_SB;
const app = document.getElementById('app'), msg = document.getElementById('msg');
const h = (tag, props, ...kids) => { const n = Object.assign(document.createElement(tag), props || {}); n.append(...kids); return n; };
const day = t => t ? new Date(t).toLocaleDateString('fr-FR') : '—';
const label = { pending: 'En attente', approved: 'Publié', rejected: 'Refusé' };
let comptes = [], vehicles = [], signals = [], tab = 'comptes', f = { q: '', status: '', user: '' };

async function load() {
  const sb = SB();
  if (!sb) return;
  const session = (await sb.auth.getSession()).data.session;
  app.textContent = '';
  if (!session) return void (msg.textContent = 'Connecte-toi avec ton compte admin (bouton en haut à droite).');
  if (!(await sb.rpc('is_admin')).data) return void (msg.textContent = 'Accès réservé.');
  msg.textContent = oldSave ? '⚠ Pense à faire une sauvegarde (panneau Admin → Sauvegarder les données).' : '';
  const [a, b, c] = await Promise.all([
    sb.rpc('admin_comptes'),
    sb.from('vehicles').select('*').order('created_at', { ascending: false }),
    sb.from('signalements').select('*').order('cree', { ascending: false })]);
  if (a.error || b.error) return void (msg.textContent = (a.error || b.error).message);
  [comptes, vehicles, signals] = [a.data || [], b.data || [], c.data || []];
  render();
}
const lastSave = (() => { try { return +localStorage.getItem('lc_sauvegarde') || 0; } catch (e) { return 0; } })();
const oldSave = !lastSave || Date.now() - lastSave > 30 * 864e5;
document.addEventListener('cp-session', load);
if (SB()) load();

const email = id => comptes.find(c => c.user_id === id)?.email || '?';
const photo = p => `${SB().supabaseUrl}/storage/v1/object/public/photos/${encodeURI(p)}`;
const run = async (job, ok) => { const { error } = await job; if (error) return alert(error.message); await load(); };

function render() {
  app.textContent = '';
  const open = signals.filter(s => !s.traite).length;
  app.append(h('div', { className: 'tabs' }, ...[['comptes', `Comptes (${comptes.length})`], ['vehicules', `Véhicules (${vehicles.length})`], ['signalements', `Signalements (${open})`]]
    .map(([k, t]) => h('button', { textContent: t, className: tab === k ? 'on' : '', onclick: () => { tab = k; render(); } }))));
  app.append(tab === 'comptes' ? accounts() : tab === 'vehicules' ? cars() : reports());
}

function table(head, rows) {
  const t = h('table', {}, h('thead', {}, h('tr', {}, ...head.map(x => h('th', { textContent: x })))), h('tbody', {}, ...rows));
  return h('div', { className: 'wrap' }, t);
}
const tag = (cls, text) => h('span', { className: `tag ${cls}`, textContent: text });

function accounts() {
  return table(['E-mail', 'Inscrit', 'Dernière visite', 'Véhicules', 'État', ''], comptes.map(c => {
    const mine = vehicles.filter(v => v.user_id === c.user_id);
    const pub = mine.filter(v => v.status === 'approved').length, wait = mine.filter(v => v.status === 'pending').length;
    return h('tr', {},
      h('td', { textContent: c.email }), h('td', { textContent: day(c.cree) }), h('td', { textContent: day(c.derniere) }),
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
  if (f.user) tools.append(h('button', { textContent: `Compte : ${email(f.user)} ✕`, onclick: () => { f.user = ''; render(); } }));
  const rows = list.map(v => h('tr', {},
    h('td', {}, h('img', { src: photo(v.photos[0]), alt: '' })),
    h('td', { textContent: v.data.nom }), h('td', { textContent: v.data.owner || '—' }), h('td', { textContent: email(v.user_id) }),
    h('td', { textContent: day(v.created_at) }),
    h('td', {}, tag(v.status, label[v.status] + (v.featured ? ' · accueil' : ''))),
    h('td', {},
      v.status !== 'approved' ? h('button', { textContent: 'Publier', onclick: () => run(SB().from('vehicles').update({ status: 'approved' }).eq('id', v.id)) }) : null,
      v.status === 'approved' ? h('button', { textContent: 'Dépublier', onclick: () => run(SB().from('vehicles').update({ status: 'rejected', featured: false }).eq('id', v.id)) }) : null,
      v.status === 'approved' ? h('button', { textContent: v.featured ? 'Retirer de l’accueil' : 'Sur l’accueil', onclick: () => run(SB().from('vehicles').update({ featured: !v.featured }).eq('id', v.id)) }) : null,
      h('button', { textContent: 'Supprimer', onclick: async e => {
        if (e.target.textContent !== 'Confirmer') return void (e.target.textContent = 'Confirmer');
        await SB().storage.from('photos').remove(v.photos);
        run(SB().from('vehicles').delete().eq('id', v.id));
      } }))));
  return h('div', {}, tools, table(['', 'Modèle', 'Pseudo', 'Compte', 'Date', 'État', ''], rows));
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
