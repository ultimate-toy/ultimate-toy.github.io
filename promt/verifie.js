// Compare une planche de skin aux vraies poses, sans rien installer.
// node promt/verifie.js <id du Toy> <numéro de planche> <planche.png>     ex. : node promt/verifie.js bena 1 "assets/Toy/bena/skins/essai-1/01.png"
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const W = 192, H = 128; // silhouette : un point pour 8 x 8 pixels
function png(f) {
  const b = fs.readFileSync(f); if (b.readUInt32BE(0) !== 0x89504e47) throw Error('ce n\'est pas un PNG');
  let o = 8, w, h, t, L = [];
  while (o < b.length) { const n = b.readUInt32BE(o), k = b.toString('latin1', o + 4, o + 8), d = b.subarray(o + 8, o + 8 + n); o += 12 + n; if (k === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); t = d[9]; if (d[8] !== 8 || d[12] || ![2, 6].includes(t)) throw Error('PNG à enregistrer en couleurs 8 bits, non entrelacé'); } else if (k === 'IDAT') L.push(d); }
  const n = t === 6 ? 4 : 3, r = zlib.inflateSync(Buffer.concat(L)), l = w * n, d = Buffer.alloc(l * h);
  for (let y = 0, p = 0; y < h; y++) {
    const f = r[p++];
    for (let x = 0; x < l; x++, p++) {
      const a = x < n ? 0 : d[y * l + x - n], u = y ? d[(y - 1) * l + x] : 0, c = x < n || !y ? 0 : d[(y - 1) * l + x - n];
      let v = 0; if (f === 1) v = a; else if (f === 2) v = u; else if (f === 3) v = (a + u) >> 1; else if (f === 4) { const q = a + u - c, i = Math.abs(q - a), j = Math.abs(q - u), k = Math.abs(q - c); v = i <= j && i <= k ? a : j <= k ? u : c; }
      d[y * l + x] = r[p] + v;
    }
  }
  return { w, h, n, d };
}
const vide = (i, p) => i.n === 4 && i.d[p + 3] < 128 || i.d[p] > 170 && i.d[p + 2] > 170 && i.d[p + 1] < 110 && Math.abs(i.d[p] - i.d[p + 2]) < 70;
function masque(i) { // 1 = dessin, 0 = fond
  const m = Buffer.alloc(W * H / 8);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let n = 0; for (let a = 0; a < 16; a++) { const X = Math.floor((x + (a % 4 + .5) / 4) * i.w / W), Y = Math.floor((y + ((a >> 2) + .5) / 4) * i.h / H); if (!vide(i, (Y * i.w + X) * i.n)) n++; } if (n > 7) m[(y * W + x) >> 3] |= 1 << (x & 7); }
  return m;
}
const bit = (m, x, y) => m[(y * W + x) >> 3] >> (x & 7) & 1;
function compare(a, b) { // a = modèle, b = skin ; renvoie les cases à revoir
  const R = [];
  for (let c = 0; c < 12; c++) {
    const x0 = c % 4 * 48, x1 = x0 + 48, y0 = Math.round((c >> 2) * H / 3), y1 = Math.round(((c >> 2) + 1) * H / 3); let et = 0, ou = 0; const A = [0, 99999, -1], B = [0, 99999, -1];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const p = bit(a, x, y), q = bit(b, x, y); et += p & q; ou += p | q; if (p) { A[0]++; A[1] = Math.min(A[1], y); A[2] = y; } if (q) { B[0]++; B[1] = Math.min(B[1], y); B[2] = y; } }
    if (!A[0]) { if (B[0] > 20) R.push([c + 1, 'cette case doit rester vide']); continue; }
    if (B[0] < 20) { R.push([c + 1, 'pose absente']); continue; }
    const p = Math.round(et / ou * 100), dh = (B[2] - B[1] - A[2] + A[1]) * 8, pied = (B[2] - A[2]) * 8, S = [];
    if (p < 78) S.push('pose différente (' + p + ' % pareil)'); if (Math.abs(dh) > 24) S.push('taille ' + (dh > 0 ? '+' : '') + dh + ' px'); if (Math.abs(pied) > 16) S.push('bas décalé de ' + (pied > 0 ? '+' : '') + pied + ' px');
    if (S.length) R.push([c + 1, S.join(', ')]);
  }
  return R;
}
module.exports = { png, masque, compare };
if (require.main === module) {
  const [id, n, f] = process.argv.slice(2), M = JSON.parse(fs.readFileSync(path.join(__dirname, '_reperes', 'masques.json')));
  if (!M[id] || !M[id][n - 1] || !f) { console.log('Usage : node promt/verifie.js <' + Object.keys(M).join('|') + '> <numéro> <planche.png>'); process.exit(2); }
  const i = png(f), R = compare(Buffer.from(M[id][n - 1], 'base64'), masque(i));
  if (i.w !== 1536 || i.h !== 1024) console.log('taille de l\'image : ' + i.w + ' x ' + i.h + ' au lieu de 1536 x 1024');
  console.log(R.length ? 'À revoir :\n' + R.map(r => 'case ' + r[0] + ' : ' + r[1]).join('\n') : 'Toutes les poses sont bonnes.');
  process.exit(R.length ? 1 : 0);
}
