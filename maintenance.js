// Page « En maintenance » : activée depuis la page de gestion. L'admin garde l'accès au site.
(() => {
const URL_SB = 'https://nawranxtldryxqpdksxn.supabase.co';   // mêmes valeurs que dans compte.js (clé publique)
const CLE = 'sb_publishable_7JZ2H0WCifisu7r627yQaA_EC8mNEFr';
const root = document.documentElement;
const read = () => { try { return localStorage.getItem('lc_admin') === '1'; } catch (e) { return false; } };
let state = null, admin = read();

const style = document.createElement('style');
style.textContent = `.cp-attente body{visibility:hidden}
.cp-maint body > *:not(.cp-wall):not(dialog.cp){display:none!important}
.cp-wall{display:none}.cp-maint .cp-wall{position:fixed;inset:0;z-index:1000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;text-align:center;background:#0a0a0b;color:#f2f0ea;font:16px/1.6 Inter,Arial,sans-serif;overflow:auto}
.cp-wall .logo{font:24px Anton,Impact,sans-serif}.cp-wall b{color:#ff5a1f;font-weight:400}
.cp-wall h1{margin:0;font:400 clamp(44px,11vw,96px)/1.05 Anton,Impact,sans-serif;text-transform:uppercase}
.cp-wall p{margin:0;max-width:460px;color:#8b8b90;white-space:pre-line}.cp-wall a{color:#ff5a1f}
.cp-wall button{margin-top:28px;background:none;border:0;color:#8b8b90;font-size:12px;text-decoration:underline;cursor:pointer}
.cp-pill{position:fixed;left:12px;bottom:12px;z-index:90;background:#ff5a1f;color:#0a0a0b;font:700 12px 'JetBrains Mono',monospace;padding:8px 12px;border-radius:2px;text-decoration:none}`;
document.head.append(style);
root.classList.add('cp-attente');
const reveal = () => root.classList.remove('cp-attente');
setTimeout(reveal, 2500);   // si Supabase ne répond pas, le site reste visible
const ready = fn => document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn, { once: true }) : fn();

function apply() {
  if (!document.body) return;
  const on = !!state?.actif;
  root.classList.toggle('cp-maint', on && !admin);
  document.querySelector('.cp-pill')?.remove();
  if (!on) return;
  if (admin) {
    const pill = document.createElement('a');
    pill.className = 'cp-pill';
    pill.href = 'gestion.html';
    pill.textContent = 'Maintenance activée';
    document.body.append(pill);
    return;
  }
  let wall = document.querySelector('.cp-wall');
  if (!wall) {
    wall = document.createElement('div');
    wall.className = 'cp-wall';
    wall.innerHTML = `<div class="logo">LA <b>COLLEC'</b></div><h1>En maintenance</h1><p></p>
      <div><a href="https://www.instagram.com/lacollec.56/" target="_blank" rel="noopener">Instagram</a> · <a href="https://www.tiktok.com/@lacollec56" target="_blank" rel="noopener">TikTok</a></div>
      <button type="button">Accès admin</button>`;
    wall.querySelector('button').onclick = () => {
      const login = document.querySelector('.cp-open');
      if (login) login.click(); else location.href = 'index.html';
    };
    document.body.append(wall);
  }
  wall.querySelector('p').textContent = state.message || 'Le garage revient très vite.';
}

// Appelée par le reste du site une fois la connexion vérifiée.
window.LC_MAINTENANCE = isAdmin => {
  admin = !!isAdmin;
  try { admin ? localStorage.setItem('lc_admin', '1') : localStorage.removeItem('lc_admin'); } catch (e) {}
  ready(apply);
};

fetch(`${URL_SB}/rest/v1/maintenance?select=actif,message&id=eq.1`, { headers: { apikey: CLE }, cache: 'no-store' })
  .then(r => r.ok ? r.json() : [])
  .then(rows => { state = rows[0] || null; ready(() => { apply(); reveal(); }); })
  .catch(() => reveal());
})();
