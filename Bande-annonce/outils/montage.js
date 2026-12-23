// la liste de montage. Temps en secondes, arrondis à l'image (60 i/s).
const B = 60 / 145, M = 4 * B, f = t => Math.round(t * 60) / 60;
const V = [], T = [], X = [], A = []; // vidéo, titres (images), textes, sons
let t = 0;
const v = (nom, dur, de = 0, vol = 0) => { const a = f(t); t += dur; V.push({ nom, a, b: f(t), de, vol }); return a; };
const va = (nom, fin, de = 0, vol = 0) => { const a = f(t); t = fin; V.push({ nom, a, b: f(fin), de, vol }); return a; };
const son = (nom, a, vol = 1, de = 0, dur = 0) => A.push({ nom, a: Math.max(0, a), vol, de, dur });
const titre = (nom, a, b, y = 0, ech = 1) => T.push({ nom, a: f(a), b: f(b), y, ech });
const texte = (txt, a, b, y = -0.878, taille = 9, coul = [1, 1, 1]) => X.push({ txt, a: f(a), b: f(b), y, taille, coul });

// ===== 1. LE CALME =====
va('s_cle', 3.9); va('s_ville', 8.7); va('s_figes', 13.5); va('s_toys', 18.7); va('s_reveil', 22.6);
const D = 23.4;
for (const [i, q] of [0.6, 1.333, 2.067, 2.8].entries()) son('son_clic', q, [0.5, 0.6, 0.75, 1][i]);
son('son_nappe', 0.4, 0.55); son('musique_1_piano', 3.7, 0.85);
son('son_impact', 6.4, 0.28); son('son_impact', 7.83, 0.4);
son('son_coeur', 14.1, 0.8); son('son_coeur', 15.5, 0.85); son('son_coeur', 16.8, 0.95); son('son_coeur', 17.8, 1);
son('son_impact', 18.6, 0.55); son('son_montee', 17.4, 0.5);
son('son_clic', 22.85, 0.95);
texte('Un tour de clé…', 4.7, 7.7); texte('… et Marseille retient son souffle.', 9.3, 12.9); texte('Tous les Toys sont figés.', 14.2, 17.9); texte('Tous… sauf un.', 19.6, 22.4, -0.878, 11, [1, 0.82, 0.25]);

// ===== 2. L'EXPLOSION =====
t = D; const d = n => D + n * M, G = 0.55; // G : volume des bruitages du jeu
son('musique_2_drop', D - 0.012, 0.8); son('son_impact', D, 0.9);
va('m01', d(1), 0, G); va('m02', d(1.5), 0, G); va('m03', d(2), 0, G); va('m04', d(2.5), 0, G); va('m05', d(3), 0, G); va('m06', d(3.5), 0, G); va('m07', d(4), 0, G); va('m08', d(4.5), 0, G); va('m09', d(5), 0, G);
va('m10', d(5.25), 0, G); va('m11', d(5.5), 0, G); va('m12', d(5.75), 0, G); va('m13', d(6), 0, G); va('m14', d(7), 0, G); va('m15', d(7.5), 0, G); t = d(8);
titre('titre_13toys', d(2), d(3) - 0.05); titre('titre_arenes', d(3), d(4) - 0.05); titre('titre_pitie', d(6.25), d(7) - 0.03, -0.45); titre('titre_tousla', d(7.5), d(8), 0);
for (const n of [2, 3]) son('son_tambour', d(n), 0.8); son('son_impact', d(6.25), 0.5); son('son_impact', d(7.5), 0.6); son('son_aspire', d(6.99), 0.25);
for (const n of [1, 1.5, 2.5, 3.5, 4, 4.5, 5]) son('son_vent', d(n) - 0.16, 0.3);
// les 13 Toys
['elsaho', 'nasta', 'banane', 'dadil', 'branlyx', 'mtn', 'yohan', 'bena', 'tyzus', 'toumi', 'yac6', 'ngako', 'tkn'].forEach((id, i) => { va('r' + String(i + 1).padStart(2, '0') + '_' + id, d(8 + (i + 1) / 4)); son('son_tambour', d(8 + i / 4), 0.5); });
// les Toy Mouv
va('t_ngako', d(12), 2.22, G); titre('titre_mouv', d(11.25), d(12)); son('son_impact', d(11.25), 0.55); son('son_aspire', d(11), 0.3);
const TM = 0.75; va('t_elsaho', d(14), 0, TM); va('t_mtn', d(16), 0.3, TM); va('t_tyzus', d(17.5), 0.55, TM); va('t_branlyx', d(19), 0.55, TM); va('t_tkn', d(20.5), 0.5, TM);
for (const n of [12, 14, 16, 17.5, 19]) son('son_vent', d(n) - 0.12, 0.3); son('son_impact', d(12) + 1.95, 0.4); son('son_impact', d(17.5) - 0.3, 0.35);

// ===== 3. LA BLAGUE =====
const g = d(21); va('t_yac6', g + 2.35, 0.1, 0.95); va('g_fioun', g + 4.55, 0.05, 0.95); t = g + 4.8;

// ===== 4. L'HISTOIRE, PUIS TOYRAN =====
const R = f(g + 4.8), r = n => R + n * M; t = R; son('musique_3_final', R - 0.012, 0.8); son('son_impact', R, 0.8);
va('h_carte', r(1)); titre('titre_histoire', r(0), r(1) - 0.03);
va('h1', r(1.5)); va('h2', r(2)); va('h3', r(2.5)); va('h4', r(3)); va('h5', r(3.5)); va('h6', r(4)); va('h9', r(4.5)); va('h7', r(5));
titre('titre_libere', r(3), r(4) - 0.03, -0.62, 0.72); son('son_tambour', r(3), 0.8);
for (let n = 1; n <= 4.5; n += 0.5) son('son_vent', r(n) - 0.14, 0.28);
son('son_aspire', r(4), 0.35); va('s_toyran', r(7)); son('son_bwaam', r(5), 0.6); son('son_aspire', r(5), 0.4); son('son_impact', r(6), 1); titre('titre_toyran', r(6) + 0.1, r(7) - 0.03, -0.6);
va('b01', r(7.5), 0, G); va('b02', r(8), 0, G); va('b03', r(8.5), 0, G); va('b04', r(9), 0, G); va('t_toyran', r(11), 0.4, TM); son('son_impact', r(9) + 1.8, 0.6);
for (let i = 0; i < 8; i++) { va('x0' + (i + 1), r(11 + (i + 1) / 8), 0.02, G); if (i % 2 === 0) son('son_tambour', r(11 + i / 8), 0.55); }
const Z = [['m14', 0.5], ['m02', 0.75], ['t_nasta', 2.15], ['m08', 0.3], ['t_branlyx', 2.6], ['t_mtn', 3.02], ['t_tyzus', 2.75], ['m01', 0.5]];
Z.forEach(([n, de], i) => { va(n, r(12 + (i + 1) / 8), de, G); son('son_tambour', r(12 + i / 8), 0.65); }); son('son_montee', r(13) - 5.2, 0.3);

// ===== 5. LE LOGO =====
const E = r(13); son('son_impact', E, 1); son('son_clic', E + 0.95, 0.9);
const Lo = f(E + 1.55); t = Lo; va('e_logo', Lo + 6.8); son('son_aspire', Lo + 0.15 - 1.655, 0.45); son('son_impact', Lo + 0.15, 1); son('son_bwaam', Lo + 0.15, 0.75);
texte('PC  •  MOBILE  •  MANETTE', Lo + 1.5, Lo + 6.2, -0.66, 9); texte('Seul, à deux ou en ligne', Lo + 2.1, Lo + 6.2, -0.82, 7, [1, 0.82, 0.25]);
const Q = f(Lo + 7.1); t = Q; va('e_fin', Q + 3.9); son('son_nappe', Lo + 1.2, 0.6, 4, 9.35); son('son_coeur', Q + 0.5, 0.9); son('son_coeur', Q + 1.6, 1); son('son_clic', Q + 3.4, 1);
texte('« Ne bouge pas. Je descends. »', Q + 1.0, Q + 3.4, -0.8, 9);
const VOL = 0.7; for (const x of [...V, ...A]) x.vol = +(x.vol * VOL).toFixed(3); // CapCut n'a pas de limiteur : le melange ne doit pas saturer
module.exports = { V, T, X, A, fin: f(Q + 4.9), repere: { D, G: g, R, E, Lo, Q } };
if (require.main === module) { console.log(module.exports.repere, 'fin', module.exports.fin); const fs = require('fs'), O = 'C:\\Users\\elyes\\Desktop\\Ultimate Toy\\Bande-annonce\\medias\\'; const m = new Set([...V.map(x => x.nom + '.mp4'), ...T.map(x => x.nom + '.png'), ...A.map(x => x.nom + '.wav')].filter(n => !fs.existsSync(O + n))); console.log('manquent', m.size, [...m].join(' ')); }
