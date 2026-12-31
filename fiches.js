// LA COLLEC' · Cartes et fiches des voitures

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
      if (!user) return openBtn.click();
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
