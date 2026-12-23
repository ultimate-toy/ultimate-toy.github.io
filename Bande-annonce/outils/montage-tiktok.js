// montage de la version TikTok (1080x1920). Même principe que montage.js
const B = 60 / 145, M = 4 * B, f = t => Math.round(t * 60) / 60;
const V = [], T = [], X = [], A = []; let t = 0;
const va = (nom, fin, de = 0, vol = 0) => { V.push({ nom, a: f(t), b: f(fin), de, vol }); t = fin; };
const son = (nom, a, vol = 1, de = 0, dur = 0) => A.push({ nom, a: Math.max(0, a), vol, de, dur });
const titre = (nom, a, b, y = 0.5, ech = 1) => T.push({ nom, a: f(a), b: f(b), y, ech });
const texte = (txt, a, b, y = 0.52, px = 96, hexa = '#ffffff') => X.push({ txt, a: f(a), b: f(b), y, px, hexa, coul: [1, 3, 5].map(i => parseInt(hexa.slice(i, i + 2), 16) / 255) });

// ===== 1. L'ACCROCHE : 5 secondes =====
const D = 5.3; va('s_ville', 1.8); va('s_toys', 3.4); va('s_reveil', 4.85);
titre('mot_figee', 0, 1.75, 0.58); titre('mot_aussi', 1.85, 3.35, 0.6); titre('mot_sauf', 3.85, 4.85, -0.3); son('son_tambour', 1.85, 0.5); son('son_tambour', 3.85, 0.7);
son('son_impact', 0.5, 0.6); son('son_nappe', 0, 0.5, 4, 4.9); son('musique_1_piano', 0, 0.75, 0, 4.85); son('son_montee', 0, 0.55, 0.35, 4.85);
son('son_coeur', 1.85, 0.9); son('son_coeur', 2.65, 1); son('son_impact', 3.4, 0.45); son('son_clic', 5.0, 0.95);

// ===== 2. L'EXPLOSION =====
t = D; const d = n => D + n * M, G = 0.55, TM = 0.75;
son('musique_2_drop', D - 0.012, 0.8, 0, 12 * M); son('musique_2_drop', d(12) - 0.012, 0.8, 20 * M); son('son_impact', D, 0.9);
va('m01', d(1), 0, G); va('m02', d(1.5), 0, G); va('m04', d(2), 0, G); va('m05', d(2.5), 0, G); va('m08', d(3), 0, G); va('m14', d(4), 0, G); va('m15', d(4.75), 0, G);
titre('titre_13toys', d(1), d(2) - 0.05); titre('titre_arenes', d(2), d(3) - 0.05); titre('titre_pitie', d(3.25), d(4) - 0.03); titre('titre_tousla', d(4), d(4.75) - 0.02);
for (const n of [1, 2]) son('son_tambour', d(n), 0.8); son('son_impact', d(3.25), 0.5); son('son_impact', d(4), 0.6); for (const n of [1, 1.5, 2, 2.5, 3]) son('son_vent', d(n) - 0.16, 0.3);
['elsaho', 'nasta', 'banane', 'dadil', 'branlyx', 'mtn', 'yohan', 'bena', 'tyzus', 'toumi', 'yac6', 'ngako', 'tkn'].forEach((id, i) => { va('r' + String(i + 1).padStart(2, '0') + '_' + id, d(4.75 + (i + 1) / 4)); son('son_tambour', d(4.75 + i / 4), 0.5); });
va('t_elsaho', d(9.5), 0.2, TM); va('t_mtn', d(11.5), 0.3, TM); va('t_tyzus', d(13), 0.55, TM); son('son_impact', d(8), 0.5); for (const n of [9.5, 11.5]) son('son_vent', d(n) - 0.12, 0.3);

// ===== 3. LA BLAGUE =====
const g = d(13); va('t_yac6', g + 2.35, 0.1, 0.95); va('g_fioun', g + 4.2, 0.1, 0.95); t = g + 4.4;

// ===== 4. L'HISTOIRE, PUIS TOYRAN =====
const R = f(g + 4.4), r = n => R + n * M; t = R; son('musique_3_final', R - 0.012, 0.8, 5 * M); son('son_impact', R, 0.8);
va('h_carte', r(0.5)); va('h3', r(1)); va('h5', r(1.5)); va('h9', r(2)); titre('titre_histoire', r(0), r(1) - 0.03, 0.5); for (const n of [0.5, 1, 1.5]) son('son_vent', r(n) - 0.14, 0.28);
va('s_toyran', r(4)); son('son_bwaam', r(2), 0.6); son('son_aspire', r(2), 0.4); son('son_impact', r(3), 1); titre('titre_toyran', r(3) + 0.1, r(4) - 0.03, -0.42);
va('b03', r(4.5), 0, G); va('b04', r(5), 0, G); va('t_toyran', r(7), 0.35, TM); son('son_impact', r(5) + 1.8, 0.6);
[['x01', 0.02], ['x02', 0.02], ['m14', 0.5], ['x05', 0.02], ['t_nasta', 2.15], ['t_mtn', 3.02], ['x06', 0.02], ['t_elsaho', 2.5]].forEach(([n, de], i) => { va(n, r(7 + (i + 1) / 8), de, G); son('son_tambour', r(7 + i / 8), 0.6); }); son('son_montee', r(8) - 5.2, 0.3);

// ===== 5. LE LOGO =====
const E = r(8), Lo = f(E + 0.55); son('son_impact', E, 0.9); t = Lo; va('e_logo', Lo + 4.1); son('son_impact', Lo + 0.15, 1); son('son_bwaam', Lo + 0.15, 0.75); son('son_nappe', Lo + 0.8, 0.5, 4, 3.3);
titre('titre_sortie', Lo + 0.95, Lo + 4.1, -0.12); son('son_impact', Lo + 0.95, 0.8); son('son_tambour', Lo + 1.7, 0.5); T.push({ nom: 'mot_ou', a: f(Lo + 1.7), b: f(Lo + 4.1), y: -0.46, ech: 1 });
for (const x of [...V, ...A]) x.vol = +(x.vol * 0.6).toFixed(3);
const RAC = 'C:\\Users\\elyes\\Desktop\\Ultimate Toy\\Bande-annonce\\';
module.exports = { V, T, X, A, fin: f(Lo + 4.1), W: 1080, H: 1920, TH: 620, TXH: 300, MED: RAC + 'medias-tiktok\\', TXT: RAC + 'medias-tiktok\\', repere: { D, g, R, E, Lo } };
if (require.main === module) { const fs = require('fs'); console.log(module.exports.repere, 'fin', module.exports.fin); const m = new Set([...V.map(x => x.nom + '.mp4'), ...T.map(x => x.nom + '.png')].filter(n => !fs.existsSync(module.exports.MED + n)).concat(A.map(x => x.nom + '.wav').filter(n => !fs.existsSync(RAC + 'medias\\' + n)))); console.log('manquent', m.size, [...m].join(' ')); console.log('TEXTES', JSON.stringify(X.map(x => [x.txt, x.px, x.hexa]))); }
