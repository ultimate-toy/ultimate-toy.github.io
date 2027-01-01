// Ultimate Toy, version PC : une fenêtre qui joue la copie du jeu rangée dans l'appli (dossier « jeu »).
// Les fichiers sont servis à l'adresse du site officiel : le jeu en ligne marche ainsi sans rien changer au jeu ni au serveur.
const { app, BrowserWindow, protocol, net, session, shell, ipcMain, Menu, powerSaveBlocker } = require('electron');
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const SITE = 'ultimate-toy.github.io', ADRESSE = 'https://' + SITE + '/index.html';
const JEU = app.isPackaged ? path.join(process.resourcesPath, 'jeu') : path.join(__dirname, 'jeu');
let MAJ = null;
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', svg: 'image/svg+xml', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', m4a: 'audio/mp4', mp4: 'video/mp4', webm: 'video/webm', woff2: 'font/woff2' };

if (process.env.UT_ESSAI) app.setPath('userData', process.env.UT_ESSAI); // essais : une sauvegarde à part
if (!app.requestSingleInstanceLock()) app.quit();
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

// un fichier du jeu (avec les demandes partielles, pour la musique et les films)
async function fichier(req, chemin) {
  let nom; try { nom = path.posix.normalize(decodeURIComponent(chemin === '/' ? '/index.html' : chemin)).slice(1); } catch (e) { return new Response('', { status: 400 }); }
  if (!nom || nom.startsWith('..') || /[\\:\0]/.test(nom)) return new Response('', { status: 403 });
  const p = MAJ.chemin(nom); if (!p) return new Response('', { status: 404 });
  let b; try { b = await fs.promises.readFile(p); } catch (e) { return new Response('', { status: 404 }); }
  const h = { 'Content-Type': TYPES[path.extname(nom).slice(1).toLowerCase()] || 'application/octet-stream', 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-cache' };
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range') || '');
  if (!m || (!m[1] && !m[2])) return new Response(b, { headers: h });
  const a = m[1] ? +m[1] : Math.max(0, b.length - +m[2]), z = m[1] && m[2] ? Math.min(+m[2], b.length - 1) : b.length - 1;
  if (a > z) return new Response('', { status: 416, headers: { 'Content-Range': 'bytes */' + b.length } });
  return new Response(b.subarray(a, z + 1), { status: 206, headers: { ...h, 'Content-Range': `bytes ${a}-${z}/${b.length}` } });
}
// les polices de Google : gardées après la première fois, pour jouer sans Internet
async function police(req) {
  const d = path.join(app.getPath('userData'), 'polices'), f = path.join(d, crypto.createHash('sha1').update(req.url).digest('hex'));
  const type = req.url.includes('fonts.gstatic.com') ? 'font/woff2' : 'text/css; charset=utf-8', H = { 'Content-Type': type, 'Access-Control-Allow-Origin': '*' };
  try { return new Response(await fs.promises.readFile(f), { headers: H }); } catch (e) { /* pas encore gardée */ }
  try {
    const r = await net.fetch(req, { bypassCustomProtocolHandlers: true }); if (!r.ok) return r;
    const b = Buffer.from(await r.arrayBuffer()); await fs.promises.mkdir(d, { recursive: true }); await fs.promises.writeFile(f, b);
    return new Response(b, { headers: H });
  } catch (e) { return new Response('', { status: 504 }); }
}

// Une demande relayée par l'appli perd son origine, et le service de comptes la refuse (« Origin header missing ») : on la remet.
// Le jeu parle au nom du site ; le contrôle anti-robot de Cloudflare, dans son cadre, parle en son nom.
function relais(req, u) {
  const origine = u.host === 'challenges.cloudflare.com' ? 'https://' + u.host : 'https://' + SITE;
  if (req.headers.has('origin') || (req.method === 'GET' && !/\.clerk\.accounts\.dev$/.test(u.host))) return net.fetch(req, { bypassCustomProtocolHandlers: true });
  const h = new Headers(req.headers); h.set('Origin', origine);
  const o = { method: req.method, headers: h, bypassCustomProtocolHandlers: true, credentials: req.credentials, redirect: req.redirect, signal: req.signal };
  if (req.body) { o.body = req.body; o.duplex = 'half'; }
  return net.fetch(req.url, o);
}

let fen = null;
function ouvre() {
  fen = new BrowserWindow({
    width: 1280, height: 720, minWidth: 800, minHeight: 450, useContentSize: true, fullscreen: !process.env.UT_ESSAI, show: false, backgroundColor: '#0b1030', title: 'Ultimate Toy',
    icon: path.join(__dirname, 'icone', 'icon.png'),
    webPreferences: { preload: path.join(__dirname, 'pont.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, devTools: !app.isPackaged }
  });
  fen.once('ready-to-show', () => fen.show());
  const W = fen.webContents;
  W.on('before-input-event', (e, i) => { if (i.type === 'keyDown' && i.key === 'F11' && !i.isAutoRepeat) { fen.setFullScreen(!fen.isFullScreen()); e.preventDefault(); } });
  // la fenêtre ne va nulle part ailleurs ; un lien s'ouvre dans le navigateur
  const dehors = u => { if (/^https:\/\//.test(u)) shell.openExternal(u); };
  W.setWindowOpenHandler(({ url }) => { dehors(url); return { action: 'deny' }; });
  W.on('will-navigate', (e, url) => { let q; try { q = new URL(url); } catch (x) { /* adresse illisible */ } if (!q || q.host !== SITE) { e.preventDefault(); dehors(url); } });
  fen.on('closed', () => { fen = null; });
  fen.loadFile(path.join(__dirname, 'attente.html')).catch(() => { });
}
// La mise à jour se fait AVANT d'entrer dans le jeu : tout le monde joue à la dernière version.
// Sans Internet, ou si plus rien n'arrive, le jeu s'ouvre quand même et la suite se télécharge pendant la partie.
const SANS_REPONSE = 8000, BLOQUE = 20000;
async function metAJour(cree) {
  let vie = Date.now(), delai = SANS_REPONSE, dedans = false;
  const essai = MAJ.verifie((n, total) => {
    vie = Date.now(); delai = BLOQUE;
    if (!dedans && fen) fen.webContents.executeJavaScript('window.avance && avance(' + n + ',' + total + ')').catch(() => { });
  }).catch(e => ({ etat: 'plus tard', raison: String(e.message || e) }));
  const r = await Promise.race([essai, new Promise(z => { const h = setInterval(() => { if (Date.now() - vie > delai) { clearInterval(h); z(null); } }, 250); essai.then(() => clearInterval(h)); })]);
  dedans = true;
  if (r && r.etat === 'prete') MAJ = cree();
  if (!r) essai.then(q => { note(q); if (q.etat === 'prete' && fen) fen.webContents.executeJavaScript("window.UT && UT.Menu && UT.Menu.toast && UT.Menu.toast('Mise à jour prête : ferme le jeu et relance-le')").catch(() => { }); });
  note(r || { etat: 'trop long' });
}
const note = r => { if (process.env.UT_ESSAI) fs.appendFileSync(path.join(process.env.UT_ESSAI, 'maj.json'), JSON.stringify({ ...r, joue: MAJ.version }) + '\n'); };
app.on('second-instance', () => { if (fen) { if (fen.isMinimized()) fen.restore(); fen.focus(); } });
app.on('window-all-closed', () => app.quit());
ipcMain.on('quitter', () => app.quit());

app.whenReady().then(async () => {
  Menu.setApplicationMenu(null);
  const cherche = (u, o) => net.fetch(u, { ...o, bypassCustomProtocolHandlers: true });
  const cree = () => require('./maj.js')(JEU, path.join(app.getPath('userData'), 'maj'), cherche);
  MAJ = cree();
  protocol.handle('https', req => {
    const u = new URL(req.url);
    if (u.host === SITE) return fichier(req, u.pathname);
    if (u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com') return police(req);
    return relais(req, u);
  });
  // le jeu n'a besoin que du plein écran, de l'écran allumé et de copier un texte
  const permis = new Set(['fullscreen', 'clipboard-sanitized-write', 'screen-wake-lock', 'pointerLock']);
  session.defaultSession.setPermissionRequestHandler((w, p, ok) => ok(permis.has(p)));
  powerSaveBlocker.start('prevent-display-sleep');
  ouvre();
  await metAJour(cree);
  if (!fen) return;
  fen.loadURL(ADRESSE);
  if (process.env.UT_ESSAI && !app.isPackaged) require('./essai.js')(fen);
});
