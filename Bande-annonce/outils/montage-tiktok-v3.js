// version TikTok 3 : lettres de plusieurs couleurs, nouvelle attaque de Unity (plans et titres « v3_ »)
const E = require('./montage-tiktok.js');
module.exports = { ...E, V: E.V.map(v => /^(r\d\d_|t_)/.test(v.nom) ? { ...v, nom: 'v3_' + v.nom } : v), T: E.T.map(t => ({ ...t, nom: 'v3_' + t.nom })) };
