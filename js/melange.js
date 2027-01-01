// ============================================================
//  ULTIMATE TOY - DLC « Les Origines Ancestrales », chapitre 2 : Le mélange (à l'essai, seulement sur l'ordinateur de développement)
//  Hac3ne prépare des parfums pour des clients bizarres. Le tableau dit ce qu'ils veulent, à lui de trouver le bon flacon et la bonne dose.
//  gauche / droite : choisir ; attaque (garder appuyé) : verser ; spécial : un pet de Yac6 dans le mélange ; saut : ouvrir la fenêtre quand ça monte
//  Trop, ou le mauvais flacon : ça explose et l'atelier change de couleur. Trois clients fâchés : on recommence un peu avant.
//  UT.Melange.lance({ suite, retour })
// ============================================================
(function () {
  'use strict';
  if (!UT.CHARS.senju || !UT.CHARS.hac3ne || !UT.PNJ.choupachup || !UT.PNJ.cliente) return;
  const O = UT.MiniJeux.outils, { mot, jauge, dis, temps, bulle, haut, touches, toy, tour, diff, pioche, alea } = O, TAU = Math.PI * 2, INK = '#120d1a', pret = n => UT.Scenes.pret(n), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const E = 1.747, X0 = -1089, Y0 = -990, TABLE = -36, CUVE = 315, LARG = 138, HCUVE = 204, CLIENT = -610, YAC = 620, SOL = 190; // l'image de l'atelier, agrandie ; la table ; le grand bocal ; les places
  // les flacons : [nom, ce que ça donne, couleur]
  const F = [['Citron', 'FRAIS', '#cfe83a'], ['Piment', 'MÉCHANT', '#e8352c'], ['Vanille', 'DOUX', '#fff0c0'], ['Or', 'CHER', '#f0a81c'], ['Rose', 'AMOUREUX', '#ff8ab8'], ['Cuir', 'COSTAUD', '#8a5230']];
  const DOSES = { peu: [0.22, 0.43, 'un peu'], moyen: [0.46, 0.67, 'normal'], fort: [0.72, 0.93, 'beaucoup'] };
  // les clients, dans l'ordre : qui, sa phrase, sa recette [flacon, dose], le nombre de pets, content, fâché
  const CLIENTS = [
    { id: 'elsaho', t: 'Un truc frais. Comme si Yac était pas dans la pièce.', r: [[0, 'fort']], oui: 'Ah. Je respire.', non: 'Je vais rester en apnée, c\'est bon.' },
    { id: 'branlyx', t: 'Un truc frais, mais méchant.', r: [[0, 'fort'], [1, 'peu']], oui: 'Ça pique les yeux. J\'adore.', non: 'Même ton parfum, il a peur de moi.' },
    { id: 'flatulo', t: 'Je veux sentir le VRAI docteur. Cher, et un peu frais.', r: [[3, 'fort'], [0, 'peu']], oui: 'Avec ça, je passe à vingt euros !', non: 'Je vous soignerai pas, vous !' },
    { id: 'choupachup', t: '…', r: [[2, 'fort']], muet: true, oui: '… Oui.', non: '… Tant pis.' },
    { id: 'dadil', t: 'J\'ai un rendez-vous. Amoureux, costaud, et que ça fasse pas radin.', r: [[4, 'moyen'], [5, 'moyen'], [3, 'peu']], oui: 'Elle va tomber, mon frère.', non: 'Elle m\'a annulé, espèce de fion !' },
    { id: 'yohan', t: 'Un truc de bonhomme ! Mais doux. Mais de BONHOMME !', r: [[5, 'fort'], [2, 'peu']], oui: 'C\'EST MOI, ÇA ! C\'EST MOI EN BOUTEILLE !', non: 'JE SUIS PAS ÉNERVÉ ! JE PARLE FORT !' },
    { id: 'cliente', t: 'Surprenez-moi. Cher. Un peu méchant. Et avec un souvenir de monsieur.', r: [[3, 'moyen'], [1, 'peu']], pets: 1, oui: 'Oh. C\'est vulgaire. Continuez.', non: 'C\'est tiède. Je déteste le tiède.' },
    { id: 'cliente', t: 'Maintenant, le même que monsieur. Tout à l\'heure. Dans la boutique.', r: [[5, 'peu'], [3, 'fort']], pets: 3, oui: 'C\'EST UNE ŒUVRE D\'ART.', non: 'Vous aviez tout. Et vous avez eu peur.' }
  ];
  const TEINTES = ['#7fd08a', '#ff9ad0', '#8fb8ff', '#ffb45a', '#c79aff'];
  let R = null;
  const client = () => CLIENTS[R.n], nomDe = id => (UT.CHARS[id] || UT.PNJ[id]).name;
  function zero(n) { const a = R; R = { t: 0, n, sel: a ? a.sel : 0, etat: 'entre', ec: 0, pat: 1, v: [0, 0, 0, 0, 0, 0], pets: 0, couches: [], verse: 0, pret: 0, mal: 0, prout: 0, monte: 0, air: 0, faches: 0, contents: a && n ? Math.min(a.contents, n) : 0, casses: a ? a.casses : 0, chutes: a ? a.chutes : 0, teinte: null, ti: 0, debut: 0, prevu: 0, x: 0, qui: null }; }
  function vide() { R.v = [0, 0, 0, 0, 0, 0]; R.pets = 0; R.couches = []; R.pret = 0; }
  function suivant() { R.n++; R.etat = 'entre'; R.ec = 0; R.pat = 1; R.debut = 0; R.prevu = 0; R.monte = 0; R.ok = null; vide(); }
  const bon = l => { const z = DOSES[l[1]]; return R.v[l[0]] >= z[0] && R.v[l[0]] <= z[1]; };
  const complet = () => client().r.every(bon) && R.pets === (client().pets || 0);

  // ---------------- Les dessins ----------------
  function atelier(ctx) {
    const i = pret('dlc-atelier'); if (!i) return; const w = i.naturalWidth, k = 1248 / w; ctx.drawImage(i, X0, Y0, w * E * k, i.naturalHeight * E * k);
    if (R && R.teinte) { ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.72; ctx.fillStyle = R.teinte; ctx.fillRect(-1100, -1000, 2200, 1500); ctx.restore(); }
  }
  function comptoir(ctx) { // la table, redessinée devant Hac3ne
    const i = pret('dlc-atelier'); if (!i) return; const q = i.naturalWidth / 1248, P = [[365, 541], [384, 527], [866, 527], [883, 541], [883, 552], [872, 557], [876, 710], [371, 710], [376, 557], [365, 552]].map(p => [X0 + p[0] * E, Y0 + p[1] * E]); ctx.save(); ctx.beginPath(); P.forEach((p, n) => n ? ctx.lineTo(...p) : ctx.moveTo(...p)); ctx.closePath(); ctx.clip();
    ctx.drawImage(i, 360 * q, 522 * q, 530 * q, 192 * q, X0 + 360 * E, Y0 + 522 * E, 530 * E, 192 * E); if (R.teinte) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 0.72; ctx.fillStyle = R.teinte; ctx.fillRect(-470, -90, 940, 350); } ctx.restore();
  }
  const AXE = [84, 79, 50, 87, 93, 95]; // le milieu de chaque flacon dans son image, sans la poire
  const PLACE = n => -400 + n * 97;
  function flacon(ctx, n, x, y, rot, choisi) { // posé sur son pied (assets/histoire/dlc-flacon-0 à 5)
    const i = pret('dlc-flacon-' + n), h = 122; if (!i) return; ctx.save(); ctx.translate(x, y); if (rot) { ctx.translate(0, -50); ctx.rotate(rot); ctx.translate(0, 50); }
    if (choisi) { ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-17, -h - 42); ctx.lineTo(17, -h - 42); ctx.lineTo(0, -h - 18); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 2, 52, 12, 0, 0, TAU); ctx.fill(); ctx.stroke(); }
    const k = h / i.naturalHeight; ctx.drawImage(i, -AXE[n] * k, -h + 3, i.naturalWidth * k, h); ctx.restore();
  }
  function cuve(ctx, t) { // le grand bocal ouvert : les couches de parfum, puis le verre par-dessus
    const i = pret('dlc-bocal-vide'), tr = R.mal > 0 ? Math.sin(t * 1.4) * 5 : 0, w = LARG / 2, K = LARG / 154; let h = 0; if (!i) return h; ctx.save(); ctx.translate(CUVE + tr, TABLE + 8); const g = () => ctx.drawImage(i, -87 * K, -HCUVE, 174 * K, HCUVE); g();
    ctx.save(); ctx.beginPath(); ctx.roundRect(-w, -HCUVE + 24, LARG, HCUVE - 36, 24); ctx.clip(); ctx.translate(0, -12); for (const [coul, v] of R.couches) { const e = v * 52; ctx.fillStyle = coul; ctx.fillRect(-w, -h - e, LARG, e + 1); ctx.fillStyle = 'rgba(18,13,26,.25)'; ctx.fillRect(-w, -h - e, LARG, 3); h += e; }
    if (h > 4) { ctx.fillStyle = 'rgba(255,255,255,.6)'; for (let j = 0; j < 6; j++) { const u = (t * (0.5 + j * 0.13) + j * 37) % Math.max(8, h); ctx.beginPath(); ctx.arc(-50 + j * 20, -u, 3 + j % 3, 0, TAU); ctx.fill(); } } ctx.restore();
    if (h > 0) { ctx.globalAlpha = 0.24; g(); ctx.globalAlpha = 0.6; ctx.globalCompositeOperation = 'multiply'; g(); } ctx.restore(); return h;
  }
  function tableau(ctx, t) { // ce que le client veut, et où on en est
    const C = client(), L = C.r.length + (C.pets ? 1 : 0), pas = L > 3 ? 52 : 62; let y = -372 - (L - 1) * pas / 2 + 4; if (R.etat !== 'attend' && R.etat !== 'part') return;
    for (const l of C.r) {
      const z = DOSES[l[1]], v = R.v[l[0]], ok = bon(l), W = 320; mot(ctx, C.muet && !ok ? '… (' + z[2] + ')' : F[l[0]][1] + ' : ' + z[2], 0, y - 14, 25, ok ? '#8fe03a' : '#fffaf0'); const gx = -W / 2, gy = y + 4; ctx.fillStyle = INK; ctx.fillRect(gx - 4, gy - 4, W + 8, 22); ctx.fillStyle = '#4a4652'; ctx.fillRect(gx, gy, W, 14); ctx.fillStyle = '#3f8f3a'; ctx.fillRect(gx + W * z[0], gy, W * (z[1] - z[0]), 14);
      ctx.fillStyle = C.muet && !ok ? '#d9d2c4' : F[l[0]][2]; ctx.fillRect(gx, gy + 3, W * clamp(v, 0, 1), 8); ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = 3; ctx.strokeRect(gx + W * z[0], gy - 1, W * (z[1] - z[0]), 16); y += pas;
    }
    if (C.pets) mot(ctx, `SAUVAGE : ${R.pets} / ${C.pets} pet${C.pets > 1 ? 's' : ''}`, 0, y, 25, R.pets === C.pets ? '#8fe03a' : '#d4f08a');
  }
  function personne(ctx, t) {
    const C = client(), x = CLIENT - (R.etat === 'entre' ? 420 * Math.pow(1 - R.ec / 40, 2) : R.etat === 'part' && R.ec > 95 ? Math.pow((R.ec - 95) / 30, 2) * 420 : 0), P = UT.PNJ[C.id], f = R.etat === 'part'; R.x = x; ctx.fillStyle = 'rgba(20,12,16,.3)'; ctx.beginPath(); ctx.ellipse(x, SOL, 80, 13, 0, 0, TAU); ctx.fill();
    if (UT.CHARS[C.id]) { const a = f ? (R.ok ? 'taunt' : 'hurt') : 'idle'; toy(ctx, C.id, a, a === 'hurt' ? 0 : tour(C.id, a, t / 10), x, SOL, 1, 2.05); return; }
    const i = pret(P.pic), s = f ? (R.ok ? { cliente: 'ravie', flatulo: 'parle', choupachup: 'content' } : { cliente: 'parle', flatulo: 'panique', choupachup: 'hausse' })[C.id] : C.id === 'choupachup' ? 'leche' : R.pat < 0.35 && C.id === 'cliente' ? 'parle' : null; if (!i) return; const [a, b, w, h] = s ? P.poses[s] : P.corps, k = 310 / h; ctx.drawImage(i, a, b, w, h, x - w * k / 2, SOL - 310 + Math.abs(Math.sin(t * 0.05)) * 3, w * k, 310);
  }

  // ---------------- La partie ----------------
  function explose(c, t) {
    const g = c.g; for (let i = 0; i < 34; i++) g.fx.add({ type: 'dot', x: CUVE + alea(-60, 60), y: TABLE - 120, vx: alea(-620, 620), vy: -alea(80, 640), life: 46, size: alea(12, 34), color: pioche(TEINTES), grav: 8, drag: 0.95 }); c.son('hit'); c.son('flacon'); g.shake(20); R.casses++; R.mal = 0; R.suie = 110; R.pat -= 0.2; R.verse = 0; R.bloque = 34; R.teinte = pioche(TEINTES.filter(x => x !== R.teinte)); vide();
    dis(c, ...(t || pioche([['yac6', 'BOUM ! Et là, c\'était PAS moi !'], ['hac3ne', 'Trop. J\'ai dit : trop.'], ['hac3ne', 'On voit plus les murs. C\'est quelle couleur, ça ?'], ['yac6', 'J\'aimais bien mes sourcils, mon gars.']])));
  }
  function pet(c, voulu) {
    const g = c.g; R.prout = 34; c.son('fart', 1); R.nuage = [0, CUVE, TABLE - HCUVE + 20];
    R.pets++; R.couches.push(['#8fe03a', 0.3]); R.petFait = 20; if (R.pets > (client().pets || 0)) R.boum = 20; else if (!voulu) dis(c, 'hac3ne', 'Ah bah voilà. Pour une fois, ça tombe bien.');
  }
  function nuage(ctx) { // du derrière de Yac6 jusqu'au mélange, ou jusqu'à la fenêtre
    const q = R.nuage; if (!q) return; if (++q[0] > 46) { R.nuage = null; return; } const P = []; for (let i = 0; i < 7; i++) { const u = clamp((q[0] - i * 2.4) / 30, 0, 1); if (u > 0 && u < 1) P.push([YAC - 50 + (q[1] - YAC + 50) * u, 90 + (q[2] - 90) * u - Math.sin(u * Math.PI) * 130 + Math.sin(i * 2.3) * 16, (20 + i % 3 * 8) * (1 - u * 0.35)]); }
    for (const [e, coul] of [[6, INK], [0, '#9fdc4a']]) { ctx.fillStyle = coul; for (const p of P) { ctx.beginPath(); ctx.arc(p[0], p[1], p[2] + e, 0, TAU); ctx.fill(); } }
  }
  function part(c, ok) { R.etat = 'part'; R.ec = 0; R.ok = ok; R.verse = 0; R.monte = 0; R.mal = 0; if (ok) { R.contents++; c.son('coin'); c.g.fx.text('PARFAIT !', CUVE, TABLE - 230, '#8fe03a'); } else { R.faches++; c.son('back'); } dis(c, client().id, ok ? client().oui : client().non); }

  UT.Scenes.liste.melange = {
    id: 'melange', heros: 'yac6', depart: 0, fixe: O.FIXE, musique: 'menu', images: ['dlc-flacon-0', 'dlc-flacon-1', 'dlc-flacon-2', 'dlc-flacon-3', 'dlc-flacon-4', 'dlc-flacon-5', 'dlc-bocal-vide', 'dlc-atelier', 'dlc-flatulo', 'dlc-choupachup', 'dlc-cliente'],
    decor: () => O.decor('L\'atelier', '', 'port', 280, atelier),
    debut(c) { O.cache(c); R = null; zero(0); c.noir(1, 0); c.joue(this.ouverture(c)); },
    *ouverture(c) {
      yield 10; c.noir(0, 0.5); yield 30; if (c.rejoue) return; yield c.dit('hac3ne', 'En attendant, t\'as fait fuir tous mes clients. Et moi, j\'ai des parfums à vendre.'); yield c.dit('yac6', 'Bouge pas, mon gars. Des clients, j\'en ai plein. C\'est mes potes.'); yield c.dit('hac3ne', 'Tu touches à RIEN. Tu restes là-bas.'); yield c.dit('yac6', 'Je bouge pas. Par contre, je promets rien pour le reste.');
    },
    marche(c) {
      const g = c.g, { h, d } = touches(c), C = client(), une = (k, f) => { if (!c.vu[k]) { c.vu[k] = 1; f(); } }; temps(c); R.t++; R.ec++; for (const k of ['suie', 'prout', 'petFait', 'bloque', 'air']) if (R[k] > 0) R[k]--;
      if (R.etat === 'entre') { if (R.ec >= 40) { R.etat = 'attend'; R.ec = 0; R.prevu = R.n > 1 && (R.n === 2 || Math.random() < 0.7) ? alea(190, 380) : 0; dis(c, C.id, C.t); } }
      else if (R.etat === 'part') { R.verse = 0; if (R.ec === 70 && C.muet && R.ok) dis(c, 'yac6', 'Il a parlé ! Il a dit UN mot !'); if (R.ec > 125) { if (R.faches >= 3) return c.joue(this.perdu(c)); if (R.n >= CLIENTS.length - 1) return c.joue(this.gagne(c), () => O.finir(c)); suivant(); } return; }
      else {
        if (d.left || d.right) { R.sel = (R.sel + (d.right ? 1 : 5)) % 6; c.son('hover', 0.6); }
        if (R.n || R.debut) R.pat -= 1 / ((600 + 300 * C.r.length + 130 * (C.pets || 0)) * diff(1.35, 1, 0.85)); // le tout premier client attend qu'on commence
        // verser
        const veut = C.r.find(l => l[0] === R.sel), ver = !!h.attack && !(R.bloque > 0) && !(R.boum > 0); if (ver) {
          R.debut = 1; R.verse++; if (R.verse % 9 === 1) c.son('hover', 0.35); if (R.verse > 5) { const q = diff(0.0075, 0.009, 0.0108), n = R.sel; R.v[n] += q; const L = R.couches[R.couches.length - 1]; if (L && L[0] === F[n][2]) L[1] += q; else R.couches.push([F[n][2], q]); const max = veut ? DOSES[veut[1]][1] : 0.1; R.mal = R.v[n] > max ? 1 : 0; if (R.mal && !veut) une('pasca' + R.n, () => dis(c, 'yac6', 'Euh… T\'es sûr, là ? Ça bouillonne.')); if (R.v[n] > (veut ? max + 0.07 : 0.3)) { explose(c); if (R.casses === 1) c.vu.boum = 1; } }
        } else { R.verse = 0; R.mal = F.some((f, n) => { const l = C.r.find(l => l[0] === n); return R.v[n] > (l ? DOSES[l[1]][1] : 0.1); }) ? 1 : 0; }
        // le pet de Yac6, demandé ou pas
        if (d.special && !(R.petFait > 0) && !(R.bloque > 0)) { R.debut = 1; R.monte = 0; pet(c, true); }
        if (R.prevu && R.ec > R.prevu) { R.prevu = 0; R.monte = Math.round(130 * diff(1.3, 1, 0.85)); dis(c, 'yac6', pioche(['Hac… Ça monte.', 'Mon gars. J\'en ai un qui arrive.', 'Je dis ça, je dis rien, mais ça pousse.'])); }
        if (R.monte > 0) { if (d.jump) { R.monte = 0; R.air = 70; c.son('fart', 0.5); c.son('whip'); R.prout = 30; dis(c, ...pioche([['hac3ne', 'DEHORS ! Pas dedans !'], ['yac6', 'Désolé pour les voisins.']])); R.nuage = [0, 492, -500]; } else if (--R.monte === 0) pet(c, false); }
        if (R.boum > 0 && --R.boum === 0) explose(c, pioche([['hac3ne', 'YAC ! Pas dans MON mélange !'], ['yac6', 'Bah quoi ? J\'ai relevé le goût.']]));
        if (C.muet && R.ec === 130) dis(c, 'yac6', 'Il veut quoi, lui ?'); if (C.muet && R.ec === 300) dis(c, 'hac3ne', 'Regarde sa sucette. C\'est un doux, lui.');
        if (R.pat < 0.3) une('vite' + R.n, () => dis(c, 'hac3ne', 'Il va partir, là. Elle va partir. Ils partent tous.'));
        R.pret = complet() && !ver && !(R.boum > 0) && !R.mal ? R.pret + 1 : 0; if (R.pret > 16) part(c, true); else if (R.pat <= 0) part(c, false);
      }
    },
    *perdu(c) { c.bu = null; R.chutes++; c.noir(0.5, 0.2); yield 10; yield c.dit(...(R.chutes === 1 ? ['hac3ne', 'Trois clients fâchés. En dix minutes. T\'es un virus, Yac.'] : ['yac6', 'Dis-leur que c\'était Elsaho.'])); c.noir(1, 0.3); yield 22; zero(Math.max(0, R.n - 2)); c.passe = false; c.noir(0, 0.4); yield 12; },
    *gagne(c) { c.bu = null; c.son('cheer'); yield 16; yield c.dit('yac6', 'Attends. Elle a payé combien ?'); yield c.dit('hac3ne', 'Deux mille.'); yield c.dit('yac6', 'Pour TROIS de mes pets ?!'); yield c.dit('hac3ne', R.casses ? 'Et j\'ai tout à repeindre. Donc on est à zéro.' : 'J\'encadre le flacon. Bon. Maintenant, on s\'occupe de toi.'); yield c.dit('yac6', 'Va pour le charbon.'); c.noir(1, 0.4); yield 26; },
    peint(ctx, c) {
      if (!R) return; const t = c.g.frame, hx = -62 + R.sel * 32, ver = R.verse > 0; ctx.lineJoin = 'round'; tableau(ctx, t); const fume = (x, y) => { if (!(R.suie > 0)) return; ctx.globalAlpha = Math.min(0.75, R.suie / 60); ctx.fillStyle = '#3a3440'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + Math.sin(t * 0.05 + i * 2) * 26, y - i * 20 - (t * 0.8) % 20, 15 - i * 2.5, 0, TAU); ctx.fill(); } ctx.globalAlpha = 1; };
      const a = R.suie > 70 ? 'hurt' : 'idle'; toy(ctx, 'hac3ne', a, a === 'hurt' ? 0 : tour('hac3ne', a, t / 11), 182, 118, ver || R.sel > 2 ? 1 : -1, 2.3); fume(182, -200); comptoir(ctx);
      for (let n = 0; n < 6; n++) { if (n === R.sel && ver) continue; flacon(ctx, n, PLACE(n), TABLE - (n === R.sel && R.etat === 'attend' ? 14 : 0), 0, n === R.sel && !c.cine); }
      const hc = cuve(ctx, t); if (ver) { const y = TABLE - HCUVE - 66; ctx.strokeStyle = INK; ctx.lineWidth = 20; ctx.lineCap = 'butt'; if (R.verse > 5) for (const [l, col] of [[20, INK], [11, F[R.sel][2]]]) { ctx.strokeStyle = col; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(CUVE - 6, y + 2); ctx.lineTo(CUVE - 6, TABLE - hc + 2); ctx.stroke(); } flacon(ctx, R.sel, CUVE - 46, y + 16, 1.95); }
      for (let n = 0; n < 6; n++) mot(ctx, F[n][0], PLACE(n), TABLE + 27, n === R.sel ? 25 : 21, n === R.sel ? '#ffd23f' : '#fffaf0'); if (!c.cine) mot(ctx, F[R.sel][0] + ' = ' + F[R.sel][1].toLowerCase(), 0, TABLE + 82, 32, '#ffd23f');
      personne(ctx, t); const tr = R.monte > 0 ? Math.sin(t * 1.3) * (6 - R.monte / 30) : 0, ya = R.suie > 70 ? 'hurt' : R.prout > 0 ? 'crouch' : 'idle'; ctx.fillStyle = 'rgba(20,12,16,.3)'; ctx.beginPath(); ctx.ellipse(YAC, SOL, 80, 13, 0, 0, TAU); ctx.fill(); nuage(ctx); toy(ctx, 'yac6', ya, ya === 'hurt' ? 0 : ya === 'crouch' ? 1 : tour('yac6', 'idle', t / 11), YAC + tr, SOL, ya === 'crouch' ? 1 : -1, 2.05); fume(YAC, -90);
    },
    dessine(ctx, c) {
      if (!R || c.cine) return; const B = UT.Story.touche, x = c.g.cam.x, y = haut(c.g) + 40, q = c.bu && c.bu.qui, t = R.t; mot(ctx, `Client ${R.n + 1} / ${CLIENTS.length}`, x + 480, y + 6, 27); mot(ctx, 'Fâchés', x + 428, y + 46, 22); for (let i = 0; i < 3; i++) { ctx.fillStyle = i < R.faches ? '#ff5a3c' : '#4a4652'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x + 496 + i * 36, y + 45, 13, 0, TAU); ctx.stroke(); ctx.fill(); }
      if (R.etat === 'attend') { jauge(ctx, CLIENT, -172, 190, R.pat, R.pat < 0.3 && t % 14 < 7 ? '#ff5a3c' : '#8fe03a'); const aide = R.monte > 0 ? `${B('jump')} : LA FENÊTRE !` : client().pets && R.pets < client().pets && client().r.every(bon) ? `${B('special')} : un pet de Yac6` : R.n < 2 ? `gauche / droite : choisir  ·  ${B('attack')} (garde appuyé) : verser` : ''; if (aide) mot(ctx, aide, 0, TABLE + 136, R.monte > 0 ? 36 : 25, R.monte > 0 && t % 12 < 6 ? '#ff5a3c' : '#fffaf0'); }
      if (q) bulle(ctx, c, q === 'hac3ne' ? 182 : q === 'yac6' ? YAC : R.x, q === 'hac3ne' ? -178 : q === 'yac6' ? -80 : -196);
    }
  };
  UT.Melange = { lance(o, dejaVu) { O.rejoue(!!dejaVu); UT.Scenes.lance('melange', o); }, etat: () => R, CLIENTS, DOSES };
})();
