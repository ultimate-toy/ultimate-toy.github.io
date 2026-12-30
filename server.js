// ============================================================
//  ULTIMATE TOY - Serveur du jeu (aucune dépendance)
//  Lance : node server.js   puis ouvre l'adresse affichée.
//  Le téléphone doit être sur le même Wi-Fi que le PC.
//  Il sert aussi le jeu en ligne (voir online-server.js) : en local comme sur Render.
// ============================================================
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');

const PORT = process.env.PORT || 8080;
const ROOT = __dirname;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg', '.mp4': 'video/mp4'
};

// ce que le navigateur a le droit de demander (« Images histoire » sert au tournage des bandes-annonces)
// (les pages web enregistrées par erreur, « …_files », restent privées : elles contiennent des infos de connexion)
const PUBLIC = /^(index\.html|manifest\.json|(css|js|assets|Images histoire)\/(?!.*(^|\/)\.)(?!.*_files\/).+)$/;
const SITE = 'https://ultimate-toy.github.io/'; // l'adresse du jeu pour les joueurs
const empreintes = new Map(); // fichier -> empreinte de son contenu

const online = require('./online-server'); // jeu en ligne : salons + temps réel (adresse /ws)

const server = http.createServer((req, res) => {
  let p;
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end(); }
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
  if (p.includes('\0')) { res.writeHead(400); return res.end(); }
  // petit état du serveur (utile pour vérifier qu'il tourne en ligne)
  if (p === '/health') { res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); return res.end(JSON.stringify(Object.assign({ ok: true, version: (process.env.RENDER_GIT_COMMIT || 'pc').slice(0, 7) }, online.stats()))); }
  // sur Render, ce serveur ne gère que les combats en ligne : le jeu (40 Mo par joueur) est distribué par GitHub Pages
  if (process.env.RENDER) { res.writeHead(p === '/' ? 302 : 404, p === '/' ? { Location: SITE } : {}); return res.end(); }
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(ROOT, p)), rel = path.relative(ROOT, file).split(path.sep).join('/'), type = TYPES[path.extname(file).toLowerCase()];
  // seuls les fichiers du jeu sont visibles : ni les notes, ni les pages enregistrées, ni le reste du dossier
  if (!type || !PUBLIC.test(rel) || (type.startsWith('text/html') && rel !== 'index.html')) { res.writeHead(404); return res.end('Introuvable'); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Introuvable'); }
    const envoie = (tag, data) => {
      // fichier inchangé depuis la dernière visite : « 304 », le navigateur réutilise sa copie, même après une mise à jour du serveur
      const head = { 'Content-Type': type, 'Cache-Control': 'no-cache', 'ETag': tag };
      if ((req.headers['if-none-match'] || '').replace(/^W\//, '') === tag) { res.writeHead(304, head); return res.end(); }
      if (type === 'video/mp4') { // une vidéo se demande par morceaux (obligatoire pour l'iPhone)
        head['Accept-Ranges'] = 'bytes'; const r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
        if (r) {
          const a = +r[1], b = Math.min(r[2] ? +r[2] : st.size - 1, st.size - 1); if (a > b) { res.writeHead(416, { 'Content-Range': 'bytes */' + st.size }); return res.end(); }
          head['Content-Range'] = `bytes ${a}-${b}/${st.size}`; head['Content-Length'] = b - a + 1; res.writeHead(206, head); if (req.method === 'HEAD') return res.end();
          return fs.createReadStream(file, { start: a, end: b }).on('error', () => res.destroy()).pipe(res);
        }
      }
      if (data) { res.writeHead(200, head); return res.end(data); }
      fs.readFile(file, (e, d) => { if (e) { res.writeHead(404); return res.end('Introuvable'); } res.writeHead(200, head); res.end(d); });
    };
    const vu = empreintes.get(rel);
    if (vu && vu.m === st.mtimeMs && vu.s === st.size) return envoie(vu.tag);
    fs.readFile(file, (err2, data) => {
      if (err2) { res.writeHead(404); return res.end('Introuvable'); }
      const tag = '"' + crypto.createHash('sha1').update(data).digest('base64').slice(0, 20) + '"';
      empreintes.set(rel, { m: st.mtimeMs, s: st.size, tag }); envoie(tag, data);
    });
  });
});
server.on('upgrade', online.upgrade);
// une demande tordue ou une connexion très lente ne bloque pas le serveur
server.headersTimeout = 10000; server.requestTimeout = 15000; server.maxConnections = 600;
server.on('clientError', (e, sock) => sock.destroy());
server.listen(PORT, '0.0.0.0', () => {
  console.log('\n  ULTIMATE TOY est lancé !\n');
  console.log('  Sur ce PC :        http://localhost:' + PORT);
  for (const list of Object.values(os.networkInterfaces())) {
    for (const a of list) {
      if (a.family === 'IPv4' && !a.internal) console.log('  Sur ton téléphone : http://' + a.address + ':' + PORT + '   (même Wi-Fi)');
    }
  }
  console.log('\n  Ctrl+C pour arrêter.\n');
});
