// Silhouettes des planches modèles -> promt/_reperes/masques.json (après main.js) : node masques.js <chemin de ffmpeg>, depuis la racine du projet
const fs = require('fs'), cp = require('child_process'), D = require('./dossiers.js'), { masque } = require('../../../promt/verifie.js'), M = {};
for (const id in D) M[id] = fs.readdirSync('assets/Toy/' + D[id] + '/skins').filter(f => /^modele-\d+\.webp$/.test(f)).sort().map(f => {
  const b = cp.execFileSync(process.argv[2], ['-v', 'error', '-i', 'assets/Toy/' + D[id] + '/skins/' + f, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], { maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
  if (b.length !== 1536 * 1024 * 3) throw Error(f); return masque({ w: 1536, h: 1024, n: 3, d: b }).toString('base64');
});
fs.writeFileSync('promt/_reperes/masques.json', JSON.stringify(M));
