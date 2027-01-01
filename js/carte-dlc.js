// ============================================================
//  ULTIMATE TOY - DLC « Les Origines Ancestrales » : sa carte (seulement sur l'ordinateur de développement pour l'instant)
//  Fermée tant que le mode Histoire n'est pas fini. Neuf lieux, à ouvrir dans l'ordre ; chaque lieu enchaîne ses scènes, ses jeux et ses combats.
//  Sauvegarde : Save.data.story.dlc = [morceaux finis]. Chaque morceau a sa clé ('c1-0', 'c1-balle'…).
//  UT.CarteDLC.ouvre() ; .ouverte() : l'histoire est-elle finie ? ; .actif : on est dans le DLC (la carte de l'histoire renvoie alors ici)
// ============================================================
(function () {
  'use strict';
  if (!UT.Origines || !UT.Story) return;
  const M = () => UT.Menu, el = (t, c, h) => UT.Menu.el(t, c, h), on = (e, f) => UT.Menu.on(e, f), st = () => UT.Story.data(), R = UT.Origines.RENCONTRES;
  const NOMS = { melange: ['Le mélange', 'Melange'], caddies: ['La course de caddies', 'Caddies'], barques: ['La course sur les barques', 'Barques'], glissade: ['La grande glissade', 'Glissade'], tronc: ['Le tronc', 'Tronc'], tapepets: ['Tape-pets', 'TapePets'] }, nomJeu = j => NOMS[j] ? NOMS[j][0] : UT.JeuxDLC.TITRES[j];
  // un morceau a sa clé de sauvegarde, pour toujours : en ajouter un autre ne décale pas les parties commencées
  const scene = (k, t) => { const i = R.findIndex(r => r[4] === k); return { k, scene: i, t, jeu: R[i][3] }; }, combat = (k, id, t) => ({ k, combat: id, t }), jeu = (k, j) => ({ k, jeu: j, t: nomJeu(j) });
  // [nom, lieu, image, place sur la carte, résumé, morceaux]
  const CH = [
    ['La Pomme', 'Le stade', '9a', [239,738], 'Un match entre potes. Yac6 pète, et le stade ne s\'en remet pas.', [jeu('c1-balle', 'balle'), jeu('c1-fuite', 'fuite'), combat('c1-0', 'dlcgolems', 'Les petits golems'), scene('c1-1', 'Docteur Flatulo')]],
    ['Maison ABH', 'Rue Paradis', 'dlc-facade', [441,726], 'Une boutique de parfums très chic. Retiens-toi.', [scene('c2-retenir', 'Retiens-toi'), scene('c2-0', 'Chez Hac3ne'), combat('c2-combat', 'dlchac', 'Hac3ne'), scene('c2-1', 'L\'atelier des parfums')]],
    ['Un sac de charbon', 'Lidl', 'dlc-rayons', [636,707], 'Du charbon au Lidl, et on sort. Deux minutes.', [scene('c3-0', 'Deux minutes, pas plus'), scene('c3-rayon', 'Allée quatre'), jeu('c3-caisse', 'caisse'), scene('c3-1', 'Une seule sucette')]],
    ['Le savon volé', 'Le Vieux-Port', 'vieux-port', [718,534], 'Un pigeon est parti avec le savon. À l\'envers.', [jeu('c4-nez', 'nez'), scene('c4-0', 'Le Capitaine'), scene('c4-1', 'La marque verte')]],
    ['La Joliette', 'La salle de sport', 'dlc-salle', [533,471], 'Vingt kilos. Tranquille. Enfin, c\'est juste la barre.', [jeu('c5-developpe', 'developpe'), jeu('c5-tapis', 'tapis'), scene('c5-kilo', 'Les deux coachs'), scene('c5-0', 'De l\'écorce')]],
    ['Les Calanques', 'Au-dessus de la mer', 'dlc-sommet', [580,356], 'Ça monte. Et après, il faut redescendre.', [scene('c6-montee', 'La montée'), scene('c6-0', 'Au sommet'), scene('c6-1', 'Tout en bas')]],
    ['L\'Huveaune', 'La rivière', 'dlc-riviere', [172,398], 'On remonte la rivière debout sur un tronc.', [scene('c7-0', 'Le Pêcheur'), scene('c7-1', 'La berge'), combat('c7-2', 'dlcpets', 'Les trois pets vivants'), scene('c7-3', 'La porte de la forêt')]],
    ['La forêt', 'Dans la brume', 'dlc-foret', [390,274], 'Yac6 ne connaît pas cet endroit. Ses pieds, si.', [scene('c8-foret', 'Le Vieux Hêtre'), scene('c8-cabane', 'Le premier souvenir'), scene('c8-main', 'Le Petit'), scene('c8-0', 'Ceux qui se souviennent')]],
    ['L\'Arbre Ancestral', 'Au cœur de la forêt', 'dlc-arbre', [501,193], 'Todd et Bob attendent au pied de l\'Arbre, avec un bocal.', [combat('c9-0', 'tob1', 'Todd, Bob, et la suite')]]
  ];
  const cle = (c, k) => CH[c][5][k].k, tous = c => CH[c][5].map((_, k) => cle(c, k)), faits = () => st().dlc || (st().dlc = []), libre = () => !!st().libre || UT.Save.admin();
  const fait = x => faits().includes(x), chFait = c => tous(c).every(fait), chOuvert = c => c === 0 || libre() || chFait(c - 1) || tous(c).some(fait), reste = c => CH[c][5].findIndex((_, k) => !fait(cle(c, k)));
  const ouverte = () => { const f = UT.HISTOIRE.find(s => s.debloque); return libre() || !!f && st().steps.includes(f.id); };
  let sel = -1, cours = null, marche = null;

  // ---------------- Jouer un chapitre, morceau après morceau ----------------
  function joue(c, k) {
    const m = CH[c][5][k]; cours = [c, k]; C.actif = true; if (!m) return ouvre();
    if (m.combat) return UT.Story.play(0, m.combat); // la fin du combat appelle gagne()
    const retour = () => { UT.Audio.music('menu'); ouvre(); }; if (m.scene === undefined) return UT.Origines.jeuDe(m.jeu).lance({ suite: gagne, retour });
    UT.Origines.une(m.scene, gagne, retour);
  }
  function gagne() {
    if (!cours) return ouvre(); const [c, k] = cours, id = cle(c, k), neuf = !chFait(c); if (!fait(id)) { faits().push(id); UT.Save.save(); } if (k + 1 < CH[c][5].length) return joue(c, k + 1);
    cours = null; UT.Audio.music('menu'); if (neuf && chFait(c) && c + 1 < CH.length) { sel = c + 1; ouvre(); return M().toast(`Nouveau lieu : <b>${CH[c + 1][0]}</b>`); } ouvre(); if (neuf && c + 1 === CH.length) M().toast('Tu as fini <b>Les Origines Ancestrales</b> !');
  }

  // ---------------- La carte ----------------
  // l'image (assets/histoire/dlc-carte.webp), et la route d'un lieu au suivant, en pixels de l'image
  const CARTE = { w: 1248, h: 832, gauche: 120, droite: 780, haut: 112, bas: 800 };
  const ROUTE = [[[270, 752], [310, 764], [350, 760], [400, 742]], [[490, 742], [540, 762], [590, 745], [615, 722]], [[641, 680], [610, 650], [577, 628], [567, 606], [585, 588], [620, 570], [670, 550]], [[680, 510], [640, 488], [590, 474]],
    [[470, 483], [430, 475], [385, 450], [372, 430], [390, 405], [450, 388], [520, 370]], [[520, 370], [450, 388], [390, 405], [372, 430], [385, 450], [430, 478], [380, 510], [260, 528], [170, 508], [130, 485], [105, 440], [130, 418]], [[210, 385], [245, 370], [280, 375], [296, 358], [265, 335], [250, 310], [275, 290], [320, 278]], [[450, 275], [520, 266], [560, 250], [564, 225], [540, 206]]];
  function trajet(a, b) { const A = Math.min(a, b), B = Math.max(a, b), p = [CH[A][3]]; for (let i = A; i < B; i++) p.push(...ROUTE[i], CH[i + 1][3]); return a > b ? p.reverse() : p; }
  const longueur = p => p.reduce((t, q, i) => i ? t + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
  function ou(p, d) { for (let i = 1; i < p.length; i++) { const [x, y] = p[i - 1], [u, v] = p[i], l = Math.hypot(u - x, v - y) || 1; if (d <= l) return [x + (u - x) * d / l, y + (v - y) * d / l, Math.abs(u - x) < 6 ? 0 : Math.sign(u - x)]; d -= l; } return null; }
  function yac(cv, vue) { // Yac6 marche d'un lieu à l'autre, sur la route
    const S = UT.Sprites, x = cv.getContext('2d'), G = document.documentElement.classList.contains('compact') ? 1.35 : 1; let avant = performance.now();
    if (!marche) marche = { but: sel, p: null, d: 0, dir: 1, pas: 0 }; else if (marche.but !== sel) { const p = trajet(marche.but, sel); marche = { but: sel, p, d: 0, v: Math.max(0.35, longueur(p) / 1500), dir: marche.dir, pas: 0 }; } const m = marche;
    const boucle = t => {
      if (!cv.isConnected) return; requestAnimationFrame(boucle); const dt = Math.max(0, Math.min(60, t - avant)); avant = t; const r = Math.min(2, window.devicePixelRatio || 1), W = Math.round(cv.offsetWidth * r), h = Math.round(cv.offsetHeight * r); if (!W || !S.ready || !S.chars.yac6) return; if (cv.width !== W || cv.height !== h) { cv.width = W; cv.height = h; }
      let q = null; if (m.p) { m.d += dt * m.v; m.pas += dt / 16.7; q = ou(m.p, m.d); if (!q) m.p = null; else if (q[2]) m.dir = q[2]; } const [X, Y] = q || CH[sel][3], s = vue.s * r, k = 0.52 * G, a = q ? 'run' : 'idle', nb = S.chars.yac6.anims[a].length;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, h); x.setTransform(s, 0, 0, s, 0, 0); x.imageSmoothingQuality = 'high'; x.save(); x.translate(X, Y + 8); x.scale(k, k); x.fillStyle = 'rgba(18,13,26,.4)'; x.beginPath(); x.ellipse(0, 2, 36, 9, 0, 0, 7); x.fill(); S.draw(x, 'yac6', S.get('yac6', a, Math.floor(q ? m.pas / 5 : t / 170) % nb), { x: 0, y: 0, facing: m.dir, skin: UT.Save.skinFor('yac6').id }); x.restore();
    }; requestAnimationFrame(boucle);
  }
  function ferme() { UT.Audio.play('back'); M().toast('Finis d\'abord le <b>mode Histoire</b> pour ouvrir Les Origines Ancestrales.'); }
  function ouvre() {
    if (!ouverte()) { C.actif = false; return ferme(); }
    C.actif = true; cours = null; UT.Audio.music('menu'); UT.App.menuBg.mode = 'dim'; let cur = CH.findIndex((_, c) => chOuvert(c) && !chFait(c)); if (cur < 0) cur = CH.length - 1; if (sel < 0 || !chOuvert(sel)) sel = cur;
    const sc = M().screen('Les Origines', () => { C.actif = false; sel = -1; marche = null; M().showMain(); }, 'story-map dlc-map'), c = CH[sel], monde = el('div', 'st-monde'), plan = el('div', 'st-plan'), wrap = el('div', 'st-map'), info = el('div', 'st-info');
    plan.innerHTML = '<img src="assets/histoire/dlc-carte.webp" alt=""><img class="suite" src="assets/histoire/dlc-carte.webp" alt="">';
    CH.forEach((q, i) => {
      const o = chOuvert(i), f = chFait(i), b = el('button', 'st-lieu dl-lieu' + (o ? '' : ' lock') + (f ? ' done' : '') + (i === sel ? ' sel' : ''), `<span>${f ? '✔' : i + 1}</span>${o ? `<b>${q[0]}</b>` : ''}`); b.dataset.key = 'dl' + i; b.setAttribute('aria-label', `Chapitre ${i + 1} : ${o ? q[0] : 'fermé'}`); b.style.cssText = `left:${q[3][0] / CARTE.w * 100}%;top:${q[3][1] / CARTE.h * 100}%;width:${72 / CARTE.w * 100}%`;
      on(b, () => { if (!o) { UT.Audio.play('back'); return M().toast('Finis d\'abord le lieu d\'avant.'); } UT.Audio.play('select'); sel = i; ouvre(); }); plan.appendChild(b);
    });
    const gens = el('canvas', 'st-gens'); plan.appendChild(gens); monde.appendChild(plan); sc.s.insertBefore(monde, sc.s.firstChild);
    const photo = el('div', 'dl-photo'); photo.style.backgroundImage = `url("assets/histoire/${c[2]}.webp")`; info.appendChild(photo); info.appendChild(el('div', 'st-kick', `Chapitre ${sel + 1} · ${c[1]}`)); info.appendChild(el('h2', '', c[0])); info.appendChild(el('p', '', c[4])); const list = el('div', 'st-fights'), nx = reste(sel);
    c[5].forEach((m, k) => {
      const ok = fait(cle(sel, k)), can = ok || k === nx || libre(), b = el('button', 'st-f' + (ok ? ' ok' : can ? ' now' : ' lock'), `<b>${ok ? '✔' : k + 1}</b><span>${can ? m.t : '???'}</span>`); b.dataset.key = 'dlm' + k; if (can) on(b, () => { UT.Audio.play('select'); joue(sel, k); }); else b.disabled = true; list.appendChild(b);
      if (m.jeu && ok) { const r = el('button', 'st-f ok', `<b>★</b><span>Rejouer : ${nomJeu(m.jeu)}</span>`); r.dataset.key = 'dlj' + k; on(r, () => { UT.Audio.play('select'); const f = () => { UT.Audio.music('menu'); ouvre(); }; UT.Origines.jeuDe(m.jeu).lance({ suite: f, retour: f }, true); }); list.appendChild(r); }
    });
    info.appendChild(list); const foot = el('div', 'st-foot'), D = [['calme', 'Tranquille'], ['normal', 'Normal'], ['tyran', 'Tyran']], df = el('button', 'btn ghost st-diff', '<span>Difficulté : </span>' + (D.find(x => x[0] === st().diff) || D[1])[1]); df.dataset.key = 'diff'; on(df, () => { st().diff = D[(D.findIndex(x => x[0] === st().diff) + 1) % 3][0]; UT.Save.save(); UT.Audio.play('hover'); ouvre(); });
    const go = el('button', 'btn huge', nx < 0 ? 'Rejouer' : nx ? 'Continuer' : 'Commencer'); go.dataset.launch = '1'; on(go, () => { UT.Audio.play('select'); joue(sel, Math.max(0, nx)); }); foot.appendChild(df); foot.appendChild(go); info.appendChild(foot); wrap.appendChild(info); sc.c.appendChild(wrap);
    const vue = { s: 1 }, cadre = () => { // tous les lieux restent visibles à gauche de la fiche
      if (!monde.isConnected) return removeEventListener('resize', cadre); let g = 0; for (let e = info; e && e !== sc.s; e = e.offsetParent) g += e.offsetLeft;
      const C = CARTE, W = g - 12, h0 = sc.top.offsetTop + sc.top.offsetHeight, hh = monde.offsetHeight, lw = C.droite - C.gauche, lh = C.bas - C.haut; let s = Math.min((W - 12) / lw, (hh - h0) / lh); if (C.h * s < hh) s = Math.min(hh / C.h, (W - 12) / lw); vue.s = s;
      const w = C.w * s, h = C.h * s, x = Math.min(0, 6 + (W - 6 - lw * s) / 2 - C.gauche * s), y = h >= hh ? Math.max(hh - h, Math.min(0, h0 + (hh - h0 - lh * s) / 2 - C.haut * s)) : hh - h; plan.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px;--k:${s}`;
    };
    cadre(); addEventListener('resize', cadre); yac(gens, vue);
  }
  const C = UT.CarteDLC = { ouvre, ouverte, ferme, gagne, actif: false, progres: () => [CH.filter((_, c) => chFait(c)).length, CH.length], CH };
})();
