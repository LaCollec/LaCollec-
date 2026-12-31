// LA COLLEC' · Variables et petites fonctions partagées

const URL_SB = LC_REGLAGES.URL_SB;
const CLE = LC_REGLAGES.CLE;
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const el = (tag, html, cls) => Object.assign(document.createElement(tag), { innerHTML: html, className: cls || '' });
// Instagram des propriétaires (pseudo en minuscules → profil).
const INSTA = {
  'bryan_4rs_trophy': 'https://www.instagram.com/bryan_4rs_trophy/',
  'jerome_4rs': 'https://www.instagram.com/jerome_4rs/',
  'john_dark_srt': 'https://www.instagram.com/john_dark_srt/',
  'willlaxx': 'https://www.instagram.com/willlaxx/',
  'enzoo_e60': 'https://www.instagram.com/enzoo_e60/',
  'mat_c4rst': 'https://www.instagram.com/mat_c4rst/',
  'enz0.sz56': 'https://www.instagram.com/enz0.sz56/'
};
const insta = t => String(t || '').trim().match(/^(?:https?:\/\/)?(?:www\.)?(?:instagram\.com\/)?@?([A-Za-z0-9._]{1,30})\/?(?:\?.*)?$/)?.[1] || '';
let news = new Set();
// Anti-robots (Cloudflare Turnstile) : laisse vide tant que tu ne l'as pas configuré.
const TURNSTILE = LC_REGLAGES.TURNSTILE;
let captchaToken = '', profile = null;
const STATUTS = { pending: 'En attente', approved: 'Publié', rejected: 'Refusé' };
const CHARTE_VERSION = '2026-12';
let groupUrl = '';
const groupLink = () => /^https:\/\//.test(groupUrl) ? `<p><a class="lc-car-btn" href="${esc(groupUrl)}" target="_blank" rel="noopener noreferrer" style="text-decoration:none;display:inline-block">Rejoindre le groupe des membres</a></p>` : '';
let allVeh = [], lastAuto = 0, role = null, badges = [];
const creditHtml = d => /^[A-Za-z0-9._]{1,30}$/.test(d.credit || '') ? `<br><span class="cp-credit">Photo : <a href="https://www.instagram.com/${d.credit}/" target="_blank" rel="noopener noreferrer">@${d.credit}</a></span>` : '';
const modLink = () => role === 'moderateur' ? '<p><a class="lc-car-btn" href="gestion.html" style="text-decoration:none;display:inline-block">Page de modération</a></p>' : '';
const likesOf = id => Number(totals.find(t => t.cle === id)?.n || 0);
let sb, user, admin = false, props = [], mine = [], totals = [];
const msg = err => /row-level security|violates/i.test(err.message) ? 'Action impossible avec ce compte.' : err.message;
const say = t => { const m = dlg.querySelector('.cp-msg'); if (m) m.textContent = t; };
const photo = p => p.startsWith('img/') ? p : `${URL_SB}/storage/v1/object/public/photos/${encodeURI(p)}`;
const check = ({ data, error }) => { if (error) throw error; return data; };
