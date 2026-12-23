// grande bande-annonce, version 3 : lettres de plusieurs couleurs, nouvelle attaque de Unity (plans et titres « v3_ »)
const E = require('./montage-v2.js'), N = n => /^(v2_|t_)/.test(n) ? 'v3_' + n.replace(/^v2_/, '') : n;
module.exports = { ...E, V: E.V.map(v => ({ ...v, nom: N(v.nom) })), T: E.T.map(t => ({ ...t, nom: N(t.nom) })) };
