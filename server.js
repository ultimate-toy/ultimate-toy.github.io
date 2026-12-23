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

const PORT = process.env.PORT || 8080;
const ROOT = __dirname;
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg'
};

const online = require('./online-server'); // jeu en ligne : salons + temps réel (adresse /ws)

const server = http.createServer((req, res) => {
  let p;
  try { p = decodeURIComponent(req.url.split('?')[0]); } catch (e) { res.writeHead(400); return res.end(); }
  // petit état du serveur (utile pour vérifier qu'il tourne en ligne)
  if (p === '/health') { res.writeHead(200, { 'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*' }); return res.end(JSON.stringify(Object.assign({ ok: true }, online.stats()))); }
  if (p === '/') p = '/index.html';
  const file = path.normalize(path.join(ROOT, p));
  if (!file.startsWith(ROOT)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Introuvable'); }
    // fichier inchangé depuis la dernière visite : « 304 », le navigateur réutilise sa copie
    const lm = st.mtime.toUTCString();
    const head = { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache', 'Last-Modified': lm };
    if (req.headers['if-modified-since'] === lm) { res.writeHead(304, head); return res.end(); }
    fs.readFile(file, (err2, data) => {
      if (err2) { res.writeHead(404); return res.end('Introuvable'); }
      res.writeHead(200, head);
      res.end(data);
    });
  });
});
server.on('upgrade', online.upgrade);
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
