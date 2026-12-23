// grande bande-annonce, version 2 : même montage, tous les textes en lettrage « logo »
const E = require('./montage.js');
const P = { 'Un tour': 'mot_cle', '… et Ma': 'mot_souffle', 'Tous le': 'mot_figes', 'Tous… s': 'mot_sauf', 'PC  •  ': 'mot_pc', 'Seul, à': 'mot_seul', '« Ne bo': 'mot_descends' };
const V = E.V.map(v => /^r\d\d_/.test(v.nom) ? { ...v, nom: 'v2_' + v.nom } : v);
const mots = E.X.map(x => { const nom = P[x.txt.slice(0, 7)]; if (!nom) throw new Error('phrase inconnue : ' + x.txt); return { nom: 'v2_' + nom, a: x.a, b: x.b, y: nom === 'mot_pc' ? -0.64 : nom === 'mot_seul' ? -0.84 : x.y, ech: 1, doux: 1 }; });
module.exports = { ...E, V, X: [], T: [...E.T.map(t => ({ ...t, nom: 'v2_' + t.nom })), ...mots].sort((a, b) => a.a - b.a) };
if (require.main === module) { const T = module.exports.T; for (let i = 1; i < T.length; i++) if (T[i].a < T[i - 1].b) console.log('chevauche', T[i - 1].nom, T[i].nom); console.log(T.map(t => t.nom).join(' ')); }
