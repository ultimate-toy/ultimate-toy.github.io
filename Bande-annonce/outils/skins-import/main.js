// Ajoute au jeu un skin dessiné sur les planches modèles (assets/Toy/<dossier>/skins/<tenue>/NN.png).
// Depuis « Appli PC » : npx electron ../Bande-annonce/outils/skins-import <id du Toy> <tenue>
//   -> assets/sprites/skin-<id>_<tenue>.json et skin-<id>_<tenue>-N.webp. On peut le relancer à chaque nouvelle planche.
const { app, BrowserWindow } = require('electron'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..', '..', '..'), [id, tenue] = process.argv.slice(-2);
app.setPath('userData', path.join(app.getPath('temp'), 'ut-import'));
const dit = t => { fs.writeFileSync(path.join(app.getPath('temp'), 'ut-import.txt'), t); console.log(t); }; // sous Windows la console d'Electron reste muette : le bilan est aussi dans le dossier temporaire, ut-import.txt
const PAGE = async (planches, poses) => {
  const W = 1536, H = 1024, BAS = [0, 341, 682, 1024], lis = async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, W, H); return x.getImageData(0, 0, W, H); };
  // fond magenta -> transparent : on part du fond et on avance jusqu'au contour noir ; les trous entre bras et corps aussi
  const detoure = (I) => {
    const d = I.data, n = W * H, mag = i => Math.min(d[i * 4], d[i * 4 + 2]) - d[i * 4 + 1], fond = new Uint8Array(n), P = [];
    for (let i = 0; i < n; i++) if (mag(i) > 150) { fond[i] = 1; P.push(i); }
    for (let k = 0; k < 3; k++) { const L = P.splice(0); for (const i of L) { const x = i % W; for (const j of [x && i - 1, x < W - 1 && i + 1, i - W, i + W]) if (j > 0 && j < n && !fond[j] && mag(j) > 6) { fond[j] = 2; P.push(j); } } }
    for (let i = 0; i < n; i++) if (fond[i]) {
      let a = 1 - mag(i) / 255; if (a < 0.12 || fond[i] === 1 && a < 0.3) { d[i * 4 + 3] = 0; continue; }
      for (const c of [0, 1, 2]) d[i * 4 + c] = Math.max(0, Math.min(255, (d[i * 4 + c] - (1 - a) * (c === 1 ? 0 : 255)) / a)); d[i * 4 + 3] = a * 255;
    }
    // restes de rose enfermés dans le dessin (entre deux mèches) : ils prennent la couleur sombre du dessin
    for (let i = 0; i < n; i++) if (d[i * 4 + 3]) { const m = mag(i), g = d[i * 4 + 1]; if (m > 14 && Math.abs(d[i * 4] - d[i * 4 + 2]) < 45 && Math.max(d[i * 4], d[i * 4 + 2]) < 170) { // jamais les effets violets
      d[i * 4] = Math.min(d[i * 4], g + 10); d[i * 4 + 2] = Math.min(d[i * 4 + 2], g + 10); } }
    // taches isolées du fond (moins de 40 points)
    const vu = new Uint8Array(n);
    for (let s = 0; s < n; s++) if (!vu[s] && d[s * 4 + 3]) { const L = [s]; vu[s] = 1; for (let k = 0; k < L.length; k++) { const i = L[k], x = i % W; for (const j of [x && i - 1, x < W - 1 && i + 1, i - W, i + W]) if (j > 0 && j < n && !vu[j] && d[j * 4 + 3]) { vu[j] = 1; L.push(j); } } if (L.length < 40) for (const i of L) d[i * 4 + 3] = 0; }
    return I;
  };
  const F = [], bilan = [];
  for (const [num, skin, modele] of planches) {
    const A = detoure(await lis(skin)), B = detoure(await lis(modele)), al = (I, x, y) => x >= 0 && x < W && y >= 0 && y < H && I.data[(y * W + x) * 4 + 3] > 127;
    for (const [anim, k, , c, x, y, w, h, ax, ay] of poses.filter(p => p[2] === num)) {
      const X0 = c % 4 * 384, Y0 = BAS[c >> 2], Y1 = BAS[(c >> 2) + 1];
      // petit décalage de l'image créée par rapport au modèle, mesuré sur le bas du corps (les cheveux et la veste changent)
      let best = -1, dx = 0, dy = 0; const y2 = Math.round(y + h * 0.45);
      for (let v = -8; v <= 8; v++) for (let u = -8; u <= 8; u++) { let e = 0, o = 0; for (let q = y2; q < Y1; q += 3) for (let p = X0; p < X0 + 384; p += 3) { const a = al(B, p, q), b = al(A, p + u, q + v); e += a & b; o += a | b; } const s = o ? e / o - 0.0004 * (Math.abs(u) + Math.abs(v)) : 0; if (s > best) { best = s; dx = u; dy = v; } }
      let x0 = 1e4, x1 = 0, y0 = 1e4, y1 = 0; for (let q = Y0; q < Y1; q++) for (let p = X0; p < X0 + 384; p++) if (A.data[(q * W + p) * 4 + 3] > 20) { x0 = Math.min(x0, p); x1 = Math.max(x1, p); y0 = Math.min(y0, q); y1 = Math.max(y1, q); }
      if (x1 < x0) { bilan.push([num, c + 1, 'vide']); continue; }
      const cw = x1 - x0 + 1, ch = y1 - y0 + 1, cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; cv.getContext('2d').putImageData(A, -x0, -y0, x0, y0, cw, ch);
      F.push({ anim, k, cv, w: cw, h: ch, ax: +(ax + dx - x0).toFixed(1), ay: +(ay + dy - y0).toFixed(1), ref: h }); bilan.push([num, c + 1, dx, dy, Math.round(best * 100)]);
    }
  }
  // rangement en planches de 2048 de large
  const T = 2048, out = []; let cx = 2, cy = 2, rang = 0, f = 0; F.sort((a, b) => b.h - a.h);
  for (const q of F) { if (cx + q.w + 2 > T) { cx = 2; cy += rang + 2; rang = 0; } if (cy + q.h + 2 > T) { f++; cx = cy = 2; rang = 0; } q.f = f; q.x = cx; q.y = cy; cx += q.w + 2; rang = Math.max(rang, q.h); }
  for (let n = 0; n <= f; n++) { const L = F.filter(q => q.f === n), c = document.createElement('canvas'); c.width = T; c.height = Math.max(...L.map(q => q.y + q.h)) + 2; const x = c.getContext('2d'); for (const q of L) x.drawImage(q.cv, q.x, q.y); out.push(c.toDataURL('image/webp', 0.93)); }
  // image provisoire pour les menus, tirée de la pose de repos (à remplacer par une vraie grande illustration)
  let menu = null; const I = F.find(q => q.anim === 'idle' && !q.k);
  if (I) { const c = document.createElement('canvas'); c.width = I.w * 3; c.height = I.h * 3; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(I.cv, 0, 0, c.width, c.height); menu = c.toDataURL('image/webp', 0.92); }
  return { menu, img: out, frames: F.map(q => [q.anim, q.k, q.f, q.x, q.y, q.w, q.h, q.ax, q.ay, q.ref]), bilan };
};
app.whenReady().then(async () => {
  try {
    const d = path.join(R, 'assets', 'Toy', require('../skins-modeles/dossiers.js')[id], 'skins'), u = f => 'data:image/' + (f.endsWith('png') ? 'png' : 'webp') + ';base64,' + fs.readFileSync(f).toString('base64');
    const N = fs.readdirSync(path.join(d, tenue)).filter(f => /^\d\d\.png$/.test(f)).sort(), P = N.map(f => [+f.slice(0, 2), u(path.join(d, tenue, f)), u(path.join(d, 'modele-' + f.slice(0, 2) + '.webp'))]);
    const poses = JSON.parse(fs.readFileSync(path.join(R, 'promt', '_reperes', id + '.json'))).poses;
    const w = new BrowserWindow({ show: false }); await w.loadURL('about:blank');
    const r = await w.webContents.executeJavaScript('(' + PAGE + ')(' + JSON.stringify(P) + ',' + JSON.stringify(poses) + ')'), nom = 'skin-' + id + '_' + tenue.match(/^[a-z0-9]+/)[0], /* identifiant sans tiret : règle du serveur en ligne */ S = path.join(R, 'assets', 'sprites');
    r.img.forEach((b, i) => fs.writeFileSync(path.join(S, nom + '-' + i + '.webp'), Buffer.from(b.split(',')[1], 'base64')));
    if (r.menu) fs.writeFileSync(path.join(S, nom + '-menu.webp'), Buffer.from(r.menu.split(',')[1], 'base64'));
    fs.writeFileSync(path.join(S, nom + '.json'), JSON.stringify({ v: Date.now().toString(36), files: r.img.map((_, i) => nom + '-' + i + '.webp'), frames: r.frames }));
    dit(r.frames.length + ' poses sur ' + poses.length + ' ; décalages corrigés [planche, case, x, y, % pareil] :\n' + r.bilan.map(b => b.join(' ')).join(' | ')); app.exit(0);
  } catch (e) { dit('' + (e.stack || e)); app.exit(1); }
});
