// LA COLLEC' · Bandeau d’annonce et formulaire de contact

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
