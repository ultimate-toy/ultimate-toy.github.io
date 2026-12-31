// Planches modèles pour les skins : 12 poses par image, à la taille exacte du jeu.
// Lancer depuis « Appli PC » : npx electron ../Bande-annonce/outils/skins-modeles   -> assets/Toy/<dossier>/skins/modele-NN.webp et promt/_reperes/<toy>.json
const { app, BrowserWindow } = require('electron'), fs = require('fs'), path = require('path'), http = require('http');
const R = path.join(__dirname, '..', '..', '..'), OUT = path.join(R, 'promt');
app.setPath('userData', path.join(app.getPath('temp'), 'ut-modeles'));
const T = { js: 'text/javascript', css: 'text/css', html: 'text/html', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg' };
const srv = http.createServer((q, r) => { const f = path.join(R, decodeURIComponent(q.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(R)) return r.end(); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream' }); r.end(b || ''); }); });
const CODE = `(async () => {
  const S = UT.Sprites, att = ms => new Promise(r => setTimeout(r, ms)), ids = Object.keys(UT.CHARS).filter(i => !UT.CHARS[i].hidden && S.GRIDS[i] && !['doumbe', 'amir', 'toyran'].includes(i));
  for (let n = 0; n < 100 && !S.ready; n++) await att(200);
  const M = UT.ToyMouv || UT.Mouv, F = ids.map(charId => ({ charId, team: 1 }));
  for (const i of ids) { M.load(i); } UT.Duo.load({ teams: true, fighters: F });
  for (let n = 0; n < 150 && ids.some(i => !S.chars[i].anims.mouv || !S.chars[i].anims.duo || S.PLUS[i] && !S.chars[i].anims.charge); n++) await att(200);
  const X = [];
  for (const id of ids) {
    const C = S.chars[id], A = C.anims, vus = new Set(), L = [];
    const met = (a, k) => { const fr = A[a] && A[a][k]; if (fr && !vus.has(fr)) { vus.add(fr); L.push([a, k, fr]); } };
    const tout = (a, d = 0, f = 99) => (A[a] || []).forEach((_, k) => k >= d && k < f && met(a, k));
    tout('run'); tout('light', 0, 4); tout('light', 4);
    for (const a of ['heavy', 'air', 'idle', 'walk', 'dash', 'turn', 'jump', 'fall', 'land', 'crouch', 'guard', 'hurt', 'sneutral', 'sside', 'sup', 'sdown', 'throw', 'ko', 'taunt', 'mouv', 'duo', 'charge']) tout(a);
    const P = [], img = []; let petit = 0;
    for (let s = 0; s * 12 < L.length; s++) {
      const c = document.createElement('canvas'); c.width = 1536; c.height = 1024; const x = c.getContext('2d'); x.fillStyle = '#ff00ff'; x.fillRect(0, 0, 1536, 1024); x.imageSmoothingQuality = 'high';
      L.slice(s * 12, s * 12 + 12).forEach(([a, k, fr], n) => {
        let q = C.scale * (fr.ds || 1) * 2; const src = fr.c, z = Math.min(1, 368 / (fr.w * q), 326 / (fr.h * q)); if (z < 1) petit++; q *= z;
        const w = fr.w * q, h = fr.h * q, X0 = (n % 4) * 384 + (384 - w) / 2, bas = [341, 682, 1024][n / 4 | 0] - 8, Y0 = bas - h;
        x.drawImage(src, X0, Y0, w, h); P.push([a, k, s + 1, n, +X0.toFixed(1), +Y0.toFixed(1), +w.toFixed(1), +h.toFixed(1), +(X0 + fr.ax * q).toFixed(1), +(Y0 + fr.ay * q).toFixed(1), +z.toFixed(3)]);
      });
      img.push(c.toDataURL('image/webp', 0.96));
    }
    X.push({ id, nom: UT.CHARS[id].name, n: L.length, petit, manque: ['mouv', 'duo'].filter(a => !A[a]), P, img });
  }
  return X; })()`;
app.whenReady().then(() => srv.listen(0, '127.0.0.1', async () => {
  const w = new BrowserWindow({ show: false, width: 1280, height: 720, webPreferences: { backgroundThrottling: false } }); w.webContents.setAudioMuted(true); let r;
  try { await w.loadURL('http://127.0.0.1:' + srv.address().port + '/'); r = await w.webContents.executeJavaScript(CODE); } catch (e) { fs.writeFileSync(path.join(OUT, 'erreur.txt'), '' + (e.stack || e)); return app.exit(1); }
  fs.mkdirSync(path.join(OUT, '_reperes'), { recursive: true });
  const bilan = [];
  for (const t of r) { const d = path.join(R, 'assets', 'Toy', require('./dossiers.js')[t.id], 'skins'); fs.mkdirSync(d, { recursive: true }); t.img.forEach((u, i) => fs.writeFileSync(path.join(d, 'modele-' + String(i + 1).padStart(2, '0') + '.webp'), Buffer.from(u.split(',')[1], 'base64'))); fs.writeFileSync(path.join(OUT, '_reperes', t.id + '.json'), JSON.stringify({ colonnes: ['anim', 'image', 'planche', 'case', 'x', 'y', 'w', 'h', 'ax', 'ay', 'reduction'], poses: t.P })); bilan.push([t.id, t.nom, t.n, t.img.length, t.petit, t.manque]); }
  fs.writeFileSync(path.join(OUT, '_reperes', 'bilan.json'), JSON.stringify(bilan)); app.exit(0);
}));
