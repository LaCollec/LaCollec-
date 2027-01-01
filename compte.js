// LA COLLEC' · Réglages du site. Le reste du code est rangé dans le dossier js/.
// Clé « publishable » et « Site key » uniquement : ne mets JAMAIS de clé secrète ici.
const LC_REGLAGES = {
  URL_SB: 'https://nawranxtldryxqpdksxn.supabase.co',
  CLE: 'sb_publishable_7JZ2H0WCifisu7r627yQaA_EC8mNEFr',
  TURNSTILE: '0x4AAAAAAG07qj2DXoRJI8jF'
};

// Chargement des fichiers dans l'ordre (augmente VERSION si un navigateur garde l'ancien code).
const VERSION = 2;
if (!LC_REGLAGES.URL_SB.includes('TON-PROJET')) {
  // Emplacement réservé aux styles, pour qu'ils restent dans le même ordre dans la page.
  document.head.appendChild(document.createElement('style')).id = 'lc-style';
  ['base', 'panneau', 'fiches', 'outils', 'accueil', 'demarrage', 'evenements'].forEach(nom => {
    const script = document.createElement('script');
    script.src = `js/${nom}.js?v=${VERSION}`;
    script.async = false;
    document.head.append(script);
  });
}
