// Aucun secret ici : sans un token GitHub valide, cette page ne peut rien modifier.
const form = document.getElementById('form');
const statusEl = document.getElementById('status');
const say = t => { statusEl.textContent = t; };

const slug = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Réduit la photo (1600 px max) et retire les métadonnées, dont la position GPS.
async function toJpeg(file){
  const bmp = await createImageBitmap(file, { imageOrientation:'from-image' })
    .catch(() => { throw new Error(`Photo illisible : ${file.name} (utilise un JPG ou un PNG).`); });
  const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.85).split(',')[1];
}

function addCar(source, entry){
  const end = /\n\];\s*\n\s*const faqs/.exec(source);
  if(!end) throw new Error("Impossible de trouver la fin de la liste des voitures dans data.js.");
  let head = source.slice(0, end.index).trimEnd();
  // Ajoute la virgule manquante après la dernière fiche, si besoin.
  if(!head.endsWith(',')) head += ',';
  return head + '\n' + entry + source.slice(end.index);
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  const button = form.querySelector('button');
  const v = Object.fromEntries(new FormData(form));
  const repo = v.repo.trim(), branch = v.branch.trim();
  const dir = v.dir.trim().replace(/^\/|\/$/g, '');
  const path = f => dir ? `${dir}/${f}` : f;

  async function api(url, body, method, raw){
    const res = await fetch(`https://api.github.com/repos/${repo}/${url}`, {
      method: method || (body ? 'POST' : 'GET'),
      cache: 'no-store',
      headers: {
        Authorization: `Bearer ${v.token.trim()}`,
        Accept: raw ? 'application/vnd.github.raw+json' : 'application/vnd.github+json'
      },
      body: body && JSON.stringify(body)
    });
    if(!res.ok) throw new Error(`GitHub a refusé (${res.status}). Vérifie le token, ses droits, le dépôt, la branche et le dossier.`);
    return raw ? res.text() : res.json();
  }

  button.disabled = true;
  try{
    const specs = v.specs.split('\n').map(l => {
      const i = l.indexOf(':');
      return i < 0 ? null : [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }).filter(s => s && s[0] && s[1]);
    if(!specs.length) throw new Error('Remplis au moins une ligne de la fiche technique.');

    say('Lecture du site…');
    const head = (await api(`git/ref/heads/${branch}`)).object.sha;
    const baseTree = (await api(`git/commits/${head}`)).tree.sha;
    const source = await api(`contents/${path('data.js')}?ref=${head}`, null, 'GET', true);

    const base = slug(`${v.nom} ${v.couleur}`);
    let id = base, n = 2;
    while(source.includes(`C("${id}"`)) id = `${base}-${n++}`;

    const tree = [], photos = [];
    const files = form.elements.photos.files;
    for(let i = 0; i < files.length; i++){
      say(`Envoi de la photo ${i + 1}/${files.length}…`);
      const name = i ? `${id}_${i + 1}.jpg` : `${id}.jpg`;
      const blob = await api('git/blobs', { content: await toJpeg(files[i]), encoding:'base64' });
      tree.push({ path: path(`photos/${name}`), mode:'100644', type:'blob', sha: blob.sha });
      photos.push(name);
    }

    const owner = v.owner.trim() || null;
    const label = owner ? v.couleur.trim() : `${v.couleur.trim()} · Croisée en rassemblement`;
    const args = [id, v.nom.trim(), label, owner, v.tint, v.badge.trim(), v.desc.trim(), v.stat.trim(), !!v.featured, specs];
    const entry = `  Object.assign(C(${args.map(a => JSON.stringify(a)).join(',')}), {photos:${JSON.stringify(photos)}}),`;
    tree.push({ path: path('data.js'), mode:'100644', type:'blob', content: addCar(source, entry) });

    say('Publication…');
    const newTree = await api('git/trees', { base_tree: baseTree, tree });
    const commit = await api('git/commits', { message:`Ajout : ${v.nom.trim()}`, tree: newTree.sha, parents:[head] });
    await api(`git/refs/heads/${branch}`, { sha: commit.sha }, 'PATCH');

    say('Voiture publiée. Elle apparaîtra sur le site d’ici quelques minutes.');
  }catch(err){
    say(err.message);
  }finally{
    button.disabled = false;
  }
});
