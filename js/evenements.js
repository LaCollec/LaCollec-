// LA COLLEC' · Réactions aux clics et formulaires du panneau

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
