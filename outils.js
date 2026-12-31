// LA COLLEC' · Autocollant, impression, export et sauvegarde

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
const lastBackup = () => { try { return +localStorage.getItem('lc_sauvegarde') || 0; } catch (e) { return 0; } };
function backupNotice() {
  const t = Math.max(lastBackup(), lastAuto), days = Math.floor((Date.now() - t) / 864e5);
  if (t && days < 30) return '';
  return `<p style="color:#ff5a1f">⚠ ${t ? `Dernière sauvegarde il y a ${days} jours` : 'Aucune sauvegarde faite depuis cet appareil'}. Pense à cliquer sur « Sauvegarder les données ».</p>`;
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
