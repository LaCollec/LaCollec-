// LA COLLEC' · Panneau « Connexion / Mon compte / Admin »

// Suivi des nouveautés d'un membre (publié, refusé, modification traitée) depuis sa dernière visite du panneau.
const seenKey = () => `lc_vu_${user.id}`;
const readSeen = () => { try { return JSON.parse(localStorage.getItem(seenKey())); } catch (e) { return null; } };
const saveSeen = s => { try { localStorage.setItem(seenKey(), JSON.stringify(s)); } catch (e) {} };
const sigs = list => Object.fromEntries(list.map(v => [v.id, `${v.status}|${JSON.stringify([v.data, v.photos]).length}|${props.some(p => p.vehicle_id === v.id) ? 1 : 0}`]));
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
const needCaptcha = () => { if (TURNSTILE && !captchaToken) throw new Error('Coche la case de vérification.'); };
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
    if (!admin) { saveSeen(sigs(list)); news = new Set(); openBtn.classList.remove('cp-dot'); openBtn.title = ''; }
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
