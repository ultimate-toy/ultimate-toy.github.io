// ============================================================
//  ULTIMATE TOY - DLC « Les Origines Ancestrales » : les petits jeux des chapitres 5 à 9 (la fabrique est dans js/jeux-dlc.js)
//  developpe, tapis, kilo (ch. 5) : la salle de sport       montee (ch. 6) : grimper de pin en pin contre le mistral
//  labyrinthe, cabane, main (ch. 8) : les souvenirs         ensemble (ch. 9) : les potes appellent « À MOI ! »
// ============================================================
(function () {
  'use strict';
  if (!UT.JeuxDLC) return;
  const { O, jeu, obj, gens, ombre, fond, corps, pouf, sens, vies, une, stick, son, bt, tel, pret, clamp, VERTS, INK, TAU } = UT.JeuxDLC.outils, { mot, jauge, dis, toy, tour, diff, pioche, alea } = O, TITRES = UT.JeuxDLC.TITRES;
  const GREEN = '#7cff8a', duo = (ctx, x, y, H) => gens(ctx, 'toddbob', x, y, H, 'sport'), F = { left: '◀', right: '▶', up: '▲', down: '▼' };

  // ============================================================
  //  Chapitre 5 : Le développé couché. On garde appuyé, on lâche dans le vert ; l'effort fait monter le pet, le repos le calme
  // ============================================================
  TITRES.developpe = 'Le développé couché';
  const REPS = 10;
  jeu('developpe', {
    nom: 'La Joliette', musique: 'poursuite', images: ['dlc-salle', 'dlc-salle-banc', 'dlc-salle-barre', 'dlc-salle-barre-enorme', 'dlc-choupachup', 'todd-bob'],
    zero: a => ({ n: a ? Math.min(6, Math.floor(a.n / 3) * 3) : 0, f: 0, gaz: 10, b: 0, vb: 0, z: 0.66, ok: 0, rate: 0 }),
    intro: [['yac6', 'Vingt kilos. Tranquille.'], ['hac3ne', 'C\'est la barre. Y a rien dessus.'], ['yac6', 'Je m\'échauffe, mon gars.'], ['hac3ne', 'Doucement. Plus tu forces, plus ça monte.']],
    rate: [['hac3ne', 'On a évacué la salle. ENCORE.'], ['yac6', 'La barre est plus légère, maintenant. C\'est technique.'], ['hac3ne', 'Respire entre deux. Toi. Pas moi.']],
    fin: () => [['yac6', 'Dix. DIX ! T\'as compté ?'], ['hac3ne', 'J\'ai compté en apnée.']],
    aide: R => R.n < 2 ? `Garde <b>${bt('attack')}</b> appuyé, et lâche dans le <b>vert</b> · attends un peu pour que ça redescende` : '',
    pas(c, R, { h }) {
      const g = c.g, tient = h.attack || h.special || h.jump, l = 0.15 - 0.007 * R.n; if (R.ok > 0) R.ok--; if (R.rate > 0) R.rate--;
      if (tient && R.ok <= 0 && !R.stop) { R.f += 0.0155 + 0.0011 * R.n; R.gaz += (0.3 + 0.022 * R.n) * diff(0.85, 1, 1.15); if (R.t % 9 === 0) son('hover', 0.3); if (R.f > 1.04) { R.stop = 1; R.gaz += 20; R.f = 0; R.rate = 30; son('hit'); g.shake(10); g.fx.text('TROP FORT !', 0, -250, '#ff5a3c'); } }
      else if (!tient) {
        R.stop = 0; if (R.f > 0.05) {
          if (Math.abs(R.f - R.z) < l) { R.n++; R.ok = 26; son('coin'); son('special', 0.4); g.fx.text(String(R.n), -40, -260, '#ffd23f'); if (Math.abs(R.f - R.z) < 0.035) { R.gaz = Math.max(0, R.gaz - 10); g.fx.text('PARFAIT !', 180, -210, GREEN); } R.z = alea(0.45, 0.86); if (R.n >= REPS) return 'gagne'; }
          else { R.gaz += 11; R.rate = 30; son('hit', 0.7); g.shake(6); g.fx.text(R.f < R.z ? 'TROP MOU !' : 'TROP FORT !', 0, -250, '#ff9a5a'); }
        } R.f = 0; R.gaz = Math.max(0, R.gaz - 0.16);
      }
      const but = R.ok > 0 ? 1 : R.f * 0.75; R.b += (but - R.b) * 0.25; if (R.gaz > 62 && R.t % 26 === 0) { son('fart', 0.18); g.fx.burst(90, 130, VERTS[0], 0.3); }
      if (R.gaz > 78) une(c, 'd1', 'yac6', 'Ça monte. Et c\'est pas la barre.'); if (R.n === 4) une(c, 'd2', 'yac6', 'Vas-y, regarde ailleurs, toi !'); if (R.n === 7) une(c, 'd3', 'yac6', 'JE TE VOIS DANS LE MIROIR !');
      if (R.gaz >= 100) { son('fart', 1.4); pouf(g, 60, 120, 28); g.shake(24); return 'perdu'; } return '';
    },
    fond: ctx => fond(ctx, 'dlc-salle'),
    peint(ctx, c, R) {
      const t = c.g.frame, by = 225, hy = by - 196 - R.b * 96 + (R.gaz > 70 ? Math.sin(t * 1.5) * 3 : 0); gens(ctx, 'choupachup', 520, 110, 150, R.n >= 7 ? 'hausse' : 'leche'); ombre(ctx, 0, by, 190); obj(ctx, 'dlc-salle-banc', 0, by + 4, 330);
      ctx.save(); ctx.translate(-70, by - 116); ctx.rotate(-Math.PI / 2); toy(ctx, 'yac6', R.gaz > 75 ? 'hurt' : 'guard', 0, 0, 110, 1, 1.15); ctx.restore(); obj(ctx, R.n >= 6 ? 'dlc-salle-barre-enorme' : 'dlc-salle-barre', -20, hy + 50, R.n >= 6 ? 110 : 84);
      ombre(ctx, -430, 190, 44); toy(ctx, 'hac3ne', R.gaz > 75 ? 'guard' : 'idle', R.gaz > 75 ? 0 : tour('hac3ne', 'idle', t / 11), -430, 190, 1, 1.1); if (c.cine) return; const x = 330, y = 210, H = 330, l = 0.15 - 0.007 * R.n, Y = k => y - H * clamp(k, 0, 1);
      ctx.fillStyle = INK; ctx.fillRect(x - 27, y - H - 7, 54, H + 14); ctx.fillStyle = '#3a3446'; ctx.fillRect(x - 20, y - H, 40, H); ctx.fillStyle = '#58c46a'; ctx.fillRect(x - 20, Y(R.z + l), 40, Y(R.z - l) - Y(R.z + l)); ctx.fillStyle = '#ffd23f'; ctx.fillRect(x - 20, Y(R.z + 0.035), 40, 23); ctx.fillStyle = INK; ctx.fillRect(x - 38, Y(R.f) - 8, 76, 16); ctx.fillStyle = '#fff'; ctx.fillRect(x - 33, Y(R.f) - 4, 66, 8);
    },
    dessine(ctx, c, R, x, y) { jauge(ctx, x, y, 460, R.n / REPS, '#58c4d8'); jauge(ctx, x + 50, y + 38, 260, R.gaz / 100, R.gaz > 70 && R.t % 14 < 7 ? '#ff5a3c' : '#b8d63c'); mot(ctx, 'Ça monte', x - 150, y + 47, 21); },
    ou: q => q === 'hac3ne' ? [-430, 0] : q === 'choupachup' ? [520, -60] : [-120, 20]
  });

  // ============================================================
  //  Chapitre 5 : Le tapis roulant. Branlyx lance des objets : en bas on saute, en haut on se baisse
  // ============================================================
  TITRES.tapis = 'Le tapis roulant';
  const TEMPS = 2300, SOLT = 176;
  jeu('tapis', {
    nom: 'La Joliette', images: ['dlc-salle', 'dlc-salle-tapis', 'dlc-salle-ballon', 'dlc-course-pasteque', 'dlc-course-pain', 'dlc-course-kayak', 'dlc-course-conserve', 'dlc-choupachup'],
    zero: a => ({ n: a ? Math.floor(a.n / 770) * 770 : 0, x: 0, Y: { h: 0, vh: 0, sol: 1 }, o: [], prog: 90, inv: 0, bas: 0, jet: 0, buf: 0 }),
    intro: [['branlyx', 'Yac ! Y a un bouton « plus ». J\'appuie ?'], ['yac6', 'NON.'], ['branlyx', 'J\'ai appuyé.'], ['yac6', 'BRANLYX !'], ['branlyx', 'Attends, je t\'envoie un ballon, ça va t\'aider !']],
    rate: [['yac6', 'J\'ai visité le mur.'], ['branlyx', 'T\'es descendu un peu vite, non ?'], ['yac6', 'Arrête de LANCER des trucs !']],
    fin: () => [['branlyx', 'Ah, y avait un bouton « stop », en fait.'], ['yac6', 'Je vais te mettre sur le tapis, toi. Tu vas voir.']],
    aide: R => R.n < 600 ? `<b>${bt('jump')}</b> : sauter ce qui roule · garde ${stick('le bas', 'bas')} : te baisser sous ce qui vole` : '',
    pas(c, R, { h, d }) {
      const g = c.g, n = R.n++ / TEMPS, Y = R.Y; if (d.jump || d.up) R.buf = 7; else if (R.buf > 0) R.buf--; const s = R.buf > 0 && Y.sol && !h.down; if (s) R.buf = 0; if (h.down && !Y.sol) Y.vh -= 1.2; corps(Y, s, h.jump || h.up, 17); R.bas = h.down && Y.sol ? 1 : 0; if (R.inv > 0) R.inv--; if (R.jet > 0) R.jet--;
      if (--R.prog <= 0 && R.n < TEMPS - 110) { const haut = Math.random() < 0.45, v = (8.4 + 5 * n) * diff(0.85, 1, 1.12); R.o.push({ haut, v, x: 660, r: 0, im: haut ? pioche(['course-pain', 'course-kayak', 'course-conserve']) : pioche(['salle-ballon', 'course-pasteque', 'salle-ballon']) }); if (n > 0.55 && Math.random() < 0.35) R.o.push({ haut: !haut, v, x: 660 + v * 34, r: 0, im: haut ? 'salle-ballon' : 'course-pain' }); R.jet = 16; son('whip', 0.5); R.prog = (104 - 42 * n + alea(0, 26)) * diff(1.15, 1, 0.9); }
      for (const o of R.o) { o.x -= o.v; o.r -= o.v * 0.018; if (!o.pris && R.inv <= 0 && Math.abs(o.x - R.x) < 50 && (o.haut ? !R.bas && Y.h < 150 : Y.h < 54)) { o.pris = 1; R.inv = 62; R.x -= diff(110, 130, 160); son('hit'); g.shake(12); dis(c, ...pioche([['yac6', 'MA TÊTE !'], ['branlyx', 'Attrape ! … Ah.'], ['yac6', 'C\'est une salle de SPORT, pas un marché !'], ['branlyx', 'Celui-là, il t\'a aidé ?']])); } }
      R.o = R.o.filter(o => o.x > -900 && !o.pris); R.x = Math.min(0, R.x + 0.16); if (R.n % 770 === 0) { son('special', 0.5); g.fx.text('PLUS VITE !', 0, -230, '#ffd23f'); g.shake(6); } if (n > 0.45) une(c, 't1', 'choupachup', '… Moi, je suis sur « un ».'); if (n > 0.8) une(c, 't2', 'yac6', 'Je sens plus mes jambes. Je sens que le reste.');
      return R.x < -330 ? 'perdu' : R.n >= TEMPS ? 'gagne' : '';
    },
    fond: ctx => fond(ctx, 'dlc-salle'),
    peint(ctx, c, R) {
      const t = c.g.frame, v = R.fini ? 0 : 6 + 8 * R.n / TEMPS; obj(ctx, 'dlc-salle-tapis', -620, 60, 210, 0, -1); gens(ctx, 'choupachup', -640, 32, 140, 'leche'); // le voisin, sur son tapis
      ombre(ctx, 690, 230, 44); toy(ctx, 'branlyx', R.jet ? 'light' : 'idle', R.jet ? 2 : tour('branlyx', 'idle', t / 11), 690, 230, -1, 1.1); const k = 2.3, i = pret('dlc-salle-tapis'); // le tapis, vu de côté : la console est à droite
      if (i) { ctx.save(); ctx.scale(-1, 1); ctx.drawImage(i, -450, 262 - 277 * 1.55, 341 * k, 277 * 1.55); ctx.restore(); } ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = '#8a8794'; for (let j = 0; j < 7; j++) { const x = 250 - ((t * v + j * 94) % 620); ctx.fillRect(x, SOLT + 4, 34, 5); } ctx.restore();
      if (!(R.inv > 0 && Math.floor(R.inv / 5) % 2)) { ombre(ctx, R.x, SOLT, 40); toy(ctx, 'yac6', ...(R.fini ? ['idle', 0] : !R.Y.sol ? ['jump', R.Y.vh > 0 ? 1 : 2] : R.bas ? ['crouch', 1] : ['run', tour('yac6', 'run', t / (5 - 2 * R.n / TEMPS))]), R.x, SOLT - R.Y.h, 1, 1.1); }
      for (const o of R.o) obj(ctx, 'dlc-' + o.im, o.x, o.haut ? SOLT - 92 : SOLT, o.haut ? 74 : 82, o.r);
    },
    dessine(ctx, c, R, x, y) { jauge(ctx, x, y, 460, R.n / TEMPS, '#58c4d8'); jauge(ctx, x + 40, y + 38, 230, (R.x + 330) / 330, R.x < -190 && R.t % 16 < 8 ? '#ff5a3c' : '#58c46a'); mot(ctx, 'Tiens bon', x - 150, y + 47, 21); },
    ou: (q, R) => q === 'branlyx' ? [660, 30] : q === 'choupachup' ? [-620, -130] : [R.x, -10]
  });

  // ============================================================
  //  Chapitre 5 : Le dernier kilo. On appuie vite ; l'écorce pousse sur ses bras
  // ============================================================
  TITRES.kilo = 'Le dernier kilo';
  jeu('kilo', {
    nom: 'La Joliette', images: ['dlc-salle', 'dlc-salle-barre-enorme', 'dlc-racine', 'dlc-plante-branche-pont', 'dlc-salle-bocal', 'todd-bob'],
    zero: a => ({ p: a ? a.p : 0, f: 0.34, j: 0 }),
    intro: [['bob', 'Allez, champion ! Le dernier !'], ['yac6', 'C\'est combien, ça ?'], ['todd', 'On a arrêté de compter, monsieur.'], ['hac3ne', 'Yac. Fais pas le malin.'], ['yac6', 'Trop tard, mon gars. Je suis en train.']].map(l => l[0] === 'todd' || l[0] === 'bob' ? ['toddbob', l[1]] : l),
    rate: [['yac6', 'Elle a bougé. Je vous jure qu\'elle a bougé.'], ['toddbob', 'Encore, champion ! On a tout notre temps !'], ['hac3ne', 'T\'as porté l\'air autour. C\'est déjà bien.']],
    fin: () => [['yac6', 'OH LE TOB ! T\'as vu mes bras ?! Y a de l\'écorce !'], ['toddbob', '…']],
    aide: R => R.p < 1 && R.t < 260 ? `Appuie sur <b>${bt('attack')}</b> le plus vite possible !` : '',
    pas(c, R, { d }) {
      const g = c.g; if (d.attack || d.special || d.jump) { R.f += 0.066 * diff(1.15, 1, 0.92); R.j = 6; son('hover', 0.4); if (R.f > 0.6) g.shake(3); } if (R.j > 0) R.j--; if (R.t > 40) R.f -= (0.0052 + 0.0009 * R.p) * diff(0.9, 1, 1.1);
      if (R.f >= 1) { R.p++; son('special'); son('ko', 0.4); g.shake(16); g.fx.burst(0, 60, '#8a5a2c', 1.4); g.fx.text(['', 'ÇA MONTE !', 'LE BOIS !', 'OOOOH !'][R.p], 0, -270, '#ffd23f'); R.f = 0.42; if (R.p >= 3) return 'gagne'; dis(c, ...[['hac3ne', 'Yac… Tes bras.'], ['toddbob', 'Continue, champion. Continue.']][R.p - 1]); } return R.f <= 0 ? 'perdu' : '';
    },
    fond: ctx => fond(ctx, 'dlc-salle'),
    peint(ctx, c, R) {
      const t = c.g.frame, y = 232, f = R.fini ? 1 : R.f, tr = R.fini ? 0 : Math.sin(t * 1.7) * (2 + 5 * f), bh = 190 + R.p * 14, by = y - 92 - 118 * f + bh / 2; duo(ctx, -520, 190, 260); ombre(ctx, 440, 210, 44); toy(ctx, 'hac3ne', 'idle', tour('hac3ne', 'idle', t / 11), 440, 210, -1, 1.1); obj(ctx, 'dlc-salle-bocal', 660, 60, 110);
      ombre(ctx, 0, y, 70); for (let i = 0; i < R.p; i++) for (const s of [-1, 1]) obj(ctx, 'dlc-racine', s * (52 + i * 20), y - 66 - i * 18, 62 + i * 18, s * (0.5 + i * 0.25), s); toy(ctx, 'yac6', R.fini ? 'taunt' : 'guard', 0, tr, y, 1, 1.5); for (let i = 0; i < R.p; i++) for (const s of [-1, 1]) obj(ctx, 'dlc-plante-branche-pont', s * 60 + tr, y - 82 - i * 24, 34, s * -0.5, s); obj(ctx, 'dlc-salle-barre-enorme', tr, by, bh);
    },
    dessine(ctx, c, R, x, y) { jauge(ctx, x, y, 520, R.f, R.f < 0.2 && R.t % 14 < 7 ? '#ff5a3c' : '#e8b64a'); mot(ctx, `${R.p} / 3`, x, y + 52, 30); },
    ou: q => q === 'toddbob' ? [-520, -90] : q === 'hac3ne' ? [440, 10] : [0, -70]
  });

  // ============================================================
  //  Chapitre 6 : La montée. De pin en pin ; quand le mistral souffle, on s'accroche ; un pet fait sauter plus haut, mais casse la branche
  // ============================================================
  TITRES.montee = 'La montée';
  const PAL = 1077, HAUT = PAL * 3, PRISE = [['Bonjour monsieur !', 'Pousse-toi, le vieux !', 'Et ça monte chez les gens sans dire bonjour ?!'], ['C\'est Elsaho.', 'C\'est moi, pardon.', 'C\'est quoi, cette odeur ?'], ['On passe en silence.', 'J\'ai une enceinte !', 'Et là-haut, vous allez faire quoi ?']], BON = [0, 1, 0];
  function paroi() { const L = []; for (let e = 0; e < 3; e++) { let y = e * PAL + 150, x = 0, n = 0; while (y < (e + 1) * PAL - 120) { x = clamp(x + pioche([-1, 1]) * alea(150, 300), -520, 520); if (Math.abs(x - (L.length ? L[L.length - 1].x : 0)) < 120) x = x > 0 ? x - 260 : x + 260; L.push({ x, y, l: 92, s: pioche([-1, 1]) }); n++; y += n % 4 === 3 ? 262 : alea(138, 158); } } for (let e = 0; e < 4; e++) L.push({ x: 0, y: e * PAL, l: 760, roc: 1 }); return L; }
  jeu('montee', {
    nom: 'Les Calanques', images: ['dlc-montee', 'dlc-ecorce-pin', 'dlc-mistral', 'dlc-randonneur', 'dlc-choupachup'],
    zero: a => { const e = a ? a.e : 0, L = paroi(); return { e, q: a ? -1 : 0, x: 0, y: e * PAL, vx: 0, vy: 0, sur: L.find(p => p.roc && p.y === e * PAL), cam: e * PAL, L, pet: 1, vent: 260, dv: 0, sv: 1, fort: a ? a.fort : 1, dir: 1, sel: 0, buf: 0 }; },
    intro: [['mistral', 'Tiens ! Encore des touristes !'], ['yac6', 'On vient pour la résine, monsieur.'], ['mistral', 'Alors tu vas me répondre poliment. Sinon, je souffle.']],
    rate: [['mistral', 'Et ça descend, aussi ? Faut savoir !'], ['yac6', 'J\'ai vu ma vie. Elle sentait mauvais.'], ['randonneur', 'La montagne, ça se prépare.']],
    fin: () => [['yac6', 'J\'y suis ! Je suis… en haut… Je vais vomir.'], ['mistral', 'Au revoir, c\'est en option ?!']],
    aide: R => R.q >= 0 ? `${tel() ? 'Le stick' : 'Les flèches'} gauche et droite pour choisir · <b>${bt('attack')}</b> pour répondre` : R.y < 700 ? `<b>${bt('jump')}</b> sauter · <b>${bt('attack')}</b> péter pour sauter <b>très haut</b> (la branche casse) · garde ${stick('le bas', 'bas')} pour <b>t'accrocher</b> quand ça souffle` : '',
    pas(c, R, { h, d }) {
      const g = c.g; if (R.q >= 0) { if (d.left) R.sel = 0; if (d.right) R.sel = 1; if (d.attack || d.jump || d.special) { const ok = R.sel === BON[R.q]; son(ok ? 'coin' : 'hit'); if (!ok) { R.fort += 0.28; g.shake(12); } dis(c, 'mistral', ok ? pioche(['Ah ! Un jeune poli. Passe, passe.', 'Bon. Je souffle doucement.']) : pioche(['QUOI ?! Je vais te décoiffer, moi !', 'Tu l\'auras voulu !'])); R.q = -1; c.pr.jump = true; } return ''; }
      const P = R.sur, acc = R.sur && h.down; if (d.jump || d.up) R.buf = 7; else if (R.buf > 0) R.buf--; if (--R.vent <= 0) { if (R.dv) { R.dv = 0; R.vent = 250 / R.fort; } else { R.dv = pioche([-1, 1]); R.vent = 92; son('whip', 0.8); } } const pre = !R.dv && R.vent < 62, V = R.dv * 0.34 * R.fort * diff(0.8, 1, 1.15); R.pre = pre; if (pre && !R.sv) { R.sv = pioche([-1, 1]); } if (pre) R.ann = R.ann || R.sv; if (R.dv) { if (R.ann) { R.dv = R.ann; R.ann = 0; R.sv = 0; } }
      const a = (h.right ? 1 : 0) - (h.left ? 1 : 0); if (a) R.dir = a; if (P) { if (acc) R.vx = 0; else { R.vx = a * 4.6 + V * 11; } } else R.vx = clamp(R.vx + a * 0.62 + V * 0.55, -8.6, 8.6) * (a ? 1 : 0.965); R.x = clamp(R.x + R.vx, -700, 700);
      if (P && Math.abs(R.x - P.x) > P.l) { R.sur = null; R.vy = 0; } const saute = (v, pet) => { R.vy = v; if (pet) { son('fart', 1.1); pouf(g, R.x, this.Y(R, R.y) - 20, 14); g.shake(8); R.pet = 0; if (R.sur && !R.sur.roc) { R.sur.casse = 1; son('ko', 0.4); } } else son('jump'); R.sur = null; R.buf = 0; };
      if (P && R.sur) { R.pet = 1; if ((d.attack || d.special)) saute(21.6, true); else if (R.buf > 0 && !acc) saute(16.9); } else { if ((d.attack || d.special) && R.pet) saute(16.6, true); R.vy -= 0.82; if (!(h.jump || h.up) && R.vy > 8 && R.pet) R.vy -= 0.5; const y0 = R.y; R.y += R.vy; if (R.vy < 0) for (const p of R.L) if (!p.casse && y0 >= p.y && R.y <= p.y && Math.abs(R.x - p.x) < p.l + 14) { R.y = p.y; R.vy = 0; R.sur = p; son('land', 0.5); if (!p.roc) p.t = 12; break; } }
      for (const p of R.L) { if (p.t > 0) p.t--; if (p.casse && ++p.casse > 170 && R.sur !== p) p.casse = 0; } // une branche cassée repousse : on n'est jamais coincé
      R.cam += (Math.max(R.cam - 60, R.y) - R.cam) * 0.09; const e = Math.floor((R.y + 2) / PAL);
      if (R.sur && R.sur.roc && e > R.e) { R.e = e; if (e >= 3) return 'gagne'; R.q = e; R.sel = 0; son('special', 0.6); R.dv = 0; R.vent = 240; if (e === 1) une(c, 'm1', 'randonneur', 'Les gars, un conseil : avancez pas, c\'est pareil en haut.'); }
      if (R.y > PAL * 1.5) une(c, 'm2', 'yac6', 'ENCORE LUI ?!'); if (R.y < R.e * PAL - 40 || R.y < R.cam - 430) return 'perdu'; return '';
    },
    Y: (R, y) => 190 - (y - R.cam),
    fond(ctx, R) { const i = pret('dlc-montee'); if (!i) return; const d = 190 + R.cam, H = 1203; for (let n = -1; n < 5; n++) { const y = d - 1118 - n * PAL; if (y > 300 || y + H < -900) continue; /* le rebord du haut est aussi celui du bas : les images se recouvrent, et le rebord sert de palier */ ctx.drawImage(i, -801, y, 802, H + 1); ctx.save(); ctx.scale(-1, 1); ctx.drawImage(i, -801, y, 802, H + 1); ctx.restore(); } },
    peint(ctx, c, R) {
      const t = c.g.frame, Y = y => this.Y(R, y); for (const p of R.L) { const y = Y(p.y) + (p.casse ? p.casse * p.casse * 0.5 : 0); if (y > 420 || y < -900) continue; if (p.roc) continue; obj(ctx, 'dlc-ecorce-pin', p.x, y + 62 + (p.t || 0) * 0.5, 112, p.casse ? p.casse * 0.04 : 0, p.s); }
      const r = Y(PAL); if (r > -800 && r < 400) gens(ctx, 'randonneur', 520, r, 150, 'assis'); const s = Y(PAL * 2); if (s > -800 && s < 400) gens(ctx, 'choupachup', -540, s, 150, 'coucou'); gens(ctx, 'mistral', 560 * (R.dv > 0 ? -1 : 1), -300 + Math.sin(t * 0.05) * 14, 170, R.dv ? 'souffle' : R.q >= 0 ? 'parle' : null, R.dv > 0 ? 1 : -1);
      const acc = R.sur && c.pr && c.pr.down; toy(ctx, 'yac6', ...(acc ? ['crouch', 1] : R.sur ? Math.abs(R.vx) > 2 ? ['run', tour('yac6', 'run', t / 5)] : ['idle', tour('yac6', 'idle', t / 11)] : ['jump', R.vy > 0 ? 1 : 2]), R.x, Y(R.y), R.dir, 1);
      if (R.dv) { ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = 0; i < 12; i++) { const q = (t * 34 + i * 190) % 1900 - 950, x = q * R.dv, y = -560 + i * 68; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 80 * R.dv, y - 14, x - 170 * R.dv, y); ctx.stroke(); } }
      if (R.q >= 0 && !c.cine) { mot(ctx, PRISE[R.q][2], 0, -165, 40, '#a9d4ee'); [0, 1].forEach(i => { const x = i ? 260 : -260; ctx.fillStyle = INK; ctx.fillRect(x - 232, -117, 464, 84); ctx.fillStyle = R.sel === i ? '#ffd23f' : '#3a3446'; ctx.fillRect(x - 225, -110, 450, 70); ctx.fillStyle = R.sel === i ? INK : '#fff'; ctx.font = '900 30px "Lilita One","Arial Black",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(PRISE[R.q][i], x, -74, 430); }); }
    },
    dessine(ctx, c, R, x, y) { jauge(ctx, x, y, 460, R.y / HAUT, '#58c4d8'); if (R.pre && R.t % 14 < 9) mot(ctx, 'ACCROCHE-TOI !', x, y + 60, 38, '#dff6ff'); else if (R.dv) mot(ctx, 'LE MISTRAL !', x, y + 60, 38, '#a9d4ee'); },
    ou(q, R) { return q === 'mistral' ? [560 * (R.dv > 0 ? -1 : 1), -330] : q === 'randonneur' ? [500, this.Y(R, PAL) - 160] : [R.x, this.Y(R, R.y) - 170]; }
  });

  // ============================================================
  //  Chapitre 8 : Le labyrinthe. Un faux souvenir n'a pas la marque verte : on plante une graine devant lui, et les ronces s'ouvrent
  // ============================================================
  TITRES.labyrinthe = 'Le labyrinthe';
  const SALLES = 6, POSES = ['debout', 'court1', 'saute', 'plante', 'pousse', 'triste', 'inquiet'];
  const INDICE = ['Une marque verte, sur les vrais. C\'est ce que je dirais, si on m\'écoutait.', 'Les ronces ? C\'est une histoire de famille. Je préfère pas en parler.', 'Le chêne d\'à côté ment. Toujours. Regarde bien la main verte.', 'Je me souviens de tout. Sauf d\'hier.', 'Elle s\'efface, la marque. Sois patient. Moi, j\'ai attendu trois cents ans.', 'Le dernier. Après, tu vas pas aimer.'];
  const marque = (ctx, x, y, k, a) => { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(k, k); for (const [e, col] of [[4, INK], [0, '#4fe07a']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 8, 13 + e, 14 + e, 0, 0, TAU); ctx.fill(); [[-13, -8, -0.35], [-4.5, -15, -0.1], [5, -15, 0.1], [14, -7, 0.35], [-19, 7, -1]].forEach(([u, v, r]) => { ctx.beginPath(); ctx.ellipse(u, v, 4.2 + e, 9.5 + e, r, 0, TAU); ctx.fill(); }); } ctx.restore(); };
  function salleL(R) { const n = R.s < 2 ? 3 : 4, faux = Math.floor(alea(0, n)); R.tr = Array.from({ length: n }, (_, i) => ({ x: (i - (n - 1) / 2) * (n > 3 ? 330 : 400), p: pioche(POSES), faux: i === faux, ph: alea(0, 300) })); R.x = -700; R.sel = 0; R.pl = null; R.ouvre = 0; R.brume = 0; }
  jeu('labyrinthe', {
    nom: 'La forêt', musique: 'menu', images: ['dlc-foret', 'dlc-hetre', 'dlc-plante-souche', 'dlc-plante-graine', 'dlc-plante-pousse', 'dlc-plante-arbre', 'dlc-plante-ronces', 'dlc-plante-ronces-ouvertes'].concat(POSES.map(p => 'dlc-yac-enfant-' + p)),
    zero: a => { const R = { s: a ? Math.max(0, a.s - 1) : 0, err: 0, dir: 1 }; salleL(R); return R; },
    intro: [['hetre', 'La forêt garde tout. Les vrais souvenirs, et les menteurs.'], ['yac6', 'Et comment on les reconnaît ?'], ['hetre', 'Sur les vrais, y a la marque. Une petite main verte. Sur le faux, rien.'], ['yac6', 'Et je fais quoi, du faux ?'], ['hetre', 'Plante une graine devant. Il déteste ça.']],
    rate: [['hetre', 'Perdu. Comme ton grand-oncle. Ah non, c\'était un écureuil.'], ['yac6', 'J\'ai planté ma propre tête, là.'], ['hac3ne', 'On est déjà passés ici. Je reconnais ton odeur.']],
    fin: () => [['yac6', 'C\'est bon. Je vois une cabane.'], ['hetre', 'Va. Y en a un qui t\'attend depuis longtemps.']],
    aide: R => R.s < 2 ? `Trouve le souvenir <b>sans la main verte</b> (elle s'efface, puis revient) · ${tel() ? 'le stick' : 'les flèches'} pour marcher · <b>${bt('attack')}</b> pour planter devant lui` : '',
    pas(c, R, { h, d }) {
      const g = c.g; if (R.pl) { const p = R.pl; p.t++; if (p.t === 18) son('hover'); if (p.t === 34) { son(p.ok ? 'special' : 'hit'); if (!p.ok) { R.err++; g.shake(12); g.fx.text('C\'ÉTAIT UN VRAI !', p.x, -60, '#ff5a3c'); dis(c, ...pioche([['hetre', 'Ah non. Celui-là, j\'y étais.'], ['yac6', 'Pardon, petit moi.'], ['hetre', 'Il avait la marque. Mets des lunettes.']])); R.brume = Math.max(0, R.brume - 0.1); } else g.fx.burst(p.x, 120, VERTS[0], 1); } if (!p.ok && p.t > 60) { R.pl = null; if (R.err >= 3) return 'perdu'; } if (p.ok && p.t > 40) R.ouvre++; }
      const v = ((h.right ? 1 : 0) - (h.left ? 1 : 0)) * 6.4; if (v && !(R.pl && R.pl.t < 30)) { R.x = clamp(R.x + v, -740, R.ouvre ? 900 : 600); R.dir = Math.sign(v); R.pas = 1; } else R.pas = 0; if (R.ouvre > 50) { R.x += 7; R.pas = 1; R.dir = 1; }
      const pres = R.tr.find(q => Math.abs(q.x - R.x) < 90); R.vise = pres; if (pres && !R.pl && (d.attack || d.special)) { R.pl = { x: pres.x + 70, t: 0, ok: pres.faux }; son('whip', 0.5); } if (!R.ouvre) R.brume += 0.00062 * diff(0.7, 1, 1.35); if (R.brume >= 1) { R.brume = 0.5; R.err++; son('hit'); dis(c, 'yac6', 'Je vois plus mes PIEDS !'); if (R.err >= 3) return 'perdu'; }
      if (R.t % 1e9 === 90 || R.neuf === 60) dis(c, 'hetre', INDICE[R.s]); if (R.neuf) R.neuf++; if (R.x > 840) { R.s++; son('coin'); if (R.s >= SALLES) return 'gagne'; salleL(R); R.neuf = 1; } return '';
    },
    fond: (ctx, R) => fond(ctx, 'dlc-foret', (R.s % 2) * 1600),
    peint(ctx, c, R) {
      const t = c.g.frame, k = R.ouvre > 0; gens(ctx, 'hetre', -690, 60, 430, c.bu && c.bu.qui === 'hetre' ? 'parle' : null); obj(ctx, k ? 'dlc-plante-ronces-ouvertes' : 'dlc-plante-ronces', 740, 200, 380);
      for (const q of R.tr) {
        obj(ctx, 'dlc-plante-souche', q.x, 120, 350); const x = q.x, y = -62, r = 74; ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(x, y, r + 7, r * 1.15 + 7, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#e6dcb4'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 1.15, 0, 0, TAU); ctx.fill(); obj(ctx, 'dlc-yac-enfant-' + q.p, x, y + 62 + Math.sin(t * 0.08 + q.ph) * 4, 124); if (q.faux) continue;
        const cy = 260 + R.s * 26, u = (t + q.ph) % cy, on = 110 - R.s * 9, a = clamp(Math.min(u / 14, (on - u) / 14), 0, 1); if (a > 0) marque(ctx, x + 42, y + 48, 1.25, a); }
      if (R.pl) { const p = R.pl; if (p.t < 18) obj(ctx, 'dlc-plante-graine', p.x, 216 - Math.sin(p.t / 18 * Math.PI) * 60, 44, p.t * 0.2); else if (p.t < 34) obj(ctx, 'dlc-plante-pousse', p.x, 220, 70); else if (p.ok) obj(ctx, 'dlc-plante-arbre', p.x, 222, Math.min(260, 70 + (p.t - 34) * 16)); else obj(ctx, 'dlc-plante-pousse', p.x, 220, 70, 1.2); }
      ombre(ctx, R.x, 222, 42); toy(ctx, 'yac6', ...(R.pl && R.pl.t < 20 ? ['crouch', 1] : R.pas ? ['run', tour('yac6', 'run', t / 5)] : ['idle', tour('yac6', 'idle', t / 11)]), R.x, 222, R.dir, 1.1); if (R.vise && !R.pl && t % 26 < 18) mot(ctx, '▼', R.vise.x, -190, 44, '#ffd23f');
      const b = R.brume; if (b > 0.15) { ctx.fillStyle = `rgba(222,232,222,${(b - 0.15) * 0.75})`; ctx.fillRect(-900, -900, 1800, 1300); } // la brume
    },
    dessine(ctx, c, R, x, y) { jauge(ctx, x, y, 460, (R.s + (R.ouvre ? 0.7 : 0)) / SALLES, '#58c4d8'); vies(ctx, x, y + 26, 3 - R.err, 3, 'dlc-plante-graine'); },
    ou: (q, R) => q === 'hetre' ? [-600, -310] : [R.x, 30]
  });

  // ============================================================
  //  Chapitre 8 : La cabane. Yac6 enfant fait pousser une branche sous celui qui tombe
  // ============================================================
  TITRES.cabane = 'La cabane';
  const COL = [[-640, 'left'], [84, 'down'], [640, 'right']], TOTAL = 26, SOLC = 212;
  jeu('cabane', {
    nom: 'Le souvenir', musique: 'menu', images: ['dlc-cabane', 'dlc-plante-branche-pont'].concat(['debout', 'plante', 'pousse', 'saute', 'inquiet'].map(p => 'dlc-yac-enfant-' + p), ['fille', 'petit', 'roux'].flatMap(e => ['debout', 'grimpe', 'rit', 'tombe'].map(p => `dlc-enfant-${e}-${p}`))),
    zero: a => ({ n: a ? Math.floor(a.n / 9) * 9 : 0, k: [], b: [0, 0, 0], att: [0, 0, 0], prog: 30, vies: 4, pose: 0, dern: 1 }),
    intro: [['', 'Un souvenir s\'ouvre. Il fait jour. Il a six ans.'], ['yac6', 'C\'est qui, tous ces gosses ?'], ['', '« Yac ! Regarde, je monte TOUT EN HAUT ! »']],
    rate: [['', '« C\'est pas grave, Yac ! On recommence ! »'], ['', 'Ils sont tombés dans les feuilles. Ils rigolent.']],
    fin: () => [['', 'Plus personne ne tombe. La cabane est finie.'], ['yac6', 'C\'est moi qui ai fait ça ?']],
    aide: R => R.n < 6 ? `Un enfant <b>tombe</b> ? ${tel() ? 'Le stick' : 'Les flèches'} <b>gauche, bas ou droite</b> : fais pousser une branche dessous` : '',
    pas(c, R, { d }) {
      const g = c.g, n = R.n / TOTAL, i = COL.findIndex(q => q[1] === sens(d)); if (R.pose > 0) R.pose--; R.b = R.b.map(v => Math.max(0, v - 1)); R.att = R.att.map(v => Math.max(0, v - 1)); if (i >= 0 && !R.att[i]) { R.b[i] = 40; R.att[i] = 58; R.pose = 20; R.dern = i; son('whip', 0.5); }
      if (--R.prog <= 0) { const col = pioche([0, 1, 2].filter(j => R.k.filter(k => k.c === j && k.e !== 'rit').length < 1)); if (col !== undefined) R.k.push({ c: col, id: pioche(['fille', 'petit', 'roux']), y: SOLC, e: 'grimpe', vy: 0, lache: alea(-190, -40), v: alea(2.2, 3) * (1 + 0.6 * n) }); R.prog = (96 - 50 * n) * diff(1.2, 1, 0.86); }
      for (const k of R.k) {
        const X = COL[k.c][0]; if (k.e === 'grimpe') { k.y -= k.v; if (k.y < k.lache && !k.sauve) { k.e = 'glisse'; k.t = Math.round((26 - 10 * n) * diff(1.2, 1, 0.85)); son('hover'); } else if (k.y < -300) { k.e = 'rit'; k.t = 50; } }
        else if (k.e === 'glisse') { if (--k.t <= 0) { k.e = 'tombe'; k.vy = 1; } } else if (k.e === 'tombe') { k.vy += 0.34; k.y += k.vy; if (R.b[k.c] > 0 && k.y > 46 && k.y < 130) { k.y = 60; k.e = 'grimpe'; k.sauve = 1; k.v += 2; R.b[k.c] = 46; R.n++; son('coin', 0.7); g.fx.text('OUAIS !', X, -40, '#ffd23f'); if (R.n >= TOTAL) return 'gagne'; } else if (k.y > SOLC) { k.y = SOLC; k.e = 'parti'; k.t = 40; R.vies--; son('hit', 0.6); g.fx.dust(X - 30, SOLC, -1, 1.3); g.fx.dust(X + 30, SOLC, 1, 1.3); if (R.vies <= 0) return 'perdu'; } } else k.t--;
      }
      R.k = R.k.filter(k => !((k.e === 'rit' || k.e === 'parti') && k.t <= 0)); if (R.n > 11) une(c, 'c1', '', '« Encore ! ENCORE ! »'); return '';
    },
    fond: ctx => fond(ctx, 'dlc-cabane'),
    peint(ctx, c, R) {
      const t = c.g.frame; COL.forEach(([x, f], i) => { if (R.b[i]) { const k = Math.min(1, (40 - Math.min(40, R.b[i])) / 6 + 0.35, R.b[i] / 8); obj(ctx, 'dlc-plante-branche-pont', x, 168, 150 * k); } else if (!c.cine) mot(ctx, F[f], x, 170, 44, R.att[i] ? '#777' : '#fff'); });
      for (const k of R.k) { const x = COL[k.c][0], p = { grimpe: 'grimpe', glisse: 'tombe', tombe: 'tombe', rit: 'rit', parti: 'rit' }[k.e]; obj(ctx, `dlc-enfant-${k.id}-${p}`, x + (k.e === 'glisse' ? Math.sin(t) * 5 : 0), k.y, 124, k.e === 'grimpe' ? Math.sin(k.y * 0.07) * 0.08 : 0); if (k.e === 'glisse' || k.e === 'tombe') mot(ctx, '!', x + 72, k.y - 110, 58, '#ff5a3c'); }
      const y = [-360, -260, 380][R.dern]; ombre(ctx, -290, 262, 40); obj(ctx, 'dlc-yac-enfant-' + (R.fini ? 'saute' : R.pose > 10 ? 'plante' : R.pose ? 'pousse' : R.k.some(k => k.e === 'tombe') ? 'inquiet' : 'debout'), -290, 262, 160, 0, y > 0 || R.dern === 1 ? 1 : -1);
    },
    dessine(ctx, c, R, x, y) { jauge(ctx, x, y, 460, R.n / TOTAL, '#58c4d8'); vies(ctx, x, y + 26, R.vies, 4, 'dlc-plante-branche-pont'); },
    ou: () => [-290, 60]
  });

  // ============================================================
  //  Chapitre 8 : La main. On ne peut pas gagner : la lumière verte finit toujours par arriver
  // ============================================================
  TITRES.main = 'La main';
  let noir = null; const silhouette = () => { if (noir) return noir; const i = pret('todd-bob'); if (!i) return null; const [x, y, w, h] = UT.PNJ.toddbob.poses.magasin, c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'); k.drawImage(i, x, y, w, h, 0, 0, w, h); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#07060f'; k.fillRect(0, 0, w, h); return noir = c; }; // une seule ombre, quatre pieds
  const SOLM = 196;
  jeu('main', {
    nom: 'Le souvenir', images: ['dlc-foret', 'dlc-racine', 'todd-bob', 'dlc-yac-enfant-court1', 'dlc-yac-enfant-court2', 'dlc-yac-enfant-saute', 'dlc-yac-enfant-inquiet'],
    zero: () => ({ d: 0, v: 8, gap: 640, Y: { h: 0, vh: 0, sol: 1 }, o: [1200], inv: 0, buf: 0 }),
    intro: [['', 'Le souvenir change. C\'est la nuit. Les autres sont rentrés.'], ['', '« Bonsoir, petit. »'], ['yac6', 'Cours. COURS !']],
    rate: [['', '…']], fin: R => [['', `${Math.round(R.d / 60)} mètres. Il n'aurait pas pu aller plus loin.`], ['', 'Une main se pose dans son dos.']],
    aide: R => R.t < 420 ? `<b>${bt('jump')}</b> sauter les racines. <b>Cours.</b>` : '',
    pas(c, R, { h, d }) {
      const g = c.g, Y = R.Y; if (d.jump || d.up) R.buf = 7; else if (R.buf > 0) R.buf--; const s = R.buf > 0 && Y.sol; if (s) R.buf = 0; corps(Y, s, h.jump || h.up, 16.8); if (R.inv > 0) R.inv--; R.v += ((8.4 + Math.min(3, R.t / 700)) * (R.inv > 30 ? 0.45 : 1) - R.v) * 0.08; R.d += R.v; R.gap -= 0.1 + R.t / 5200; // de plus en plus vite
      const der = R.o[R.o.length - 1]; if (der - R.d < 1100) R.o.push(der + alea(520, 820)); for (const o of R.o) if (R.inv <= 0 && Math.abs(o - R.d) < 40 && Y.h < 62) { R.inv = 60; R.gap -= 62; son('hit'); g.shake(12); } R.o = R.o.filter(o => o - R.d > -1200);
      if (R.t > 260) une(c, 'g1', '', '« N\'aie pas peur. »'); if (R.t > 620) une(c, 'g2', '', '« On est juste derrière toi. »'); if (R.t > 1000) une(c, 'g3', '', '« Tous les deux. »'); if (R.gap < 300 && R.t % 30 < 2) { g.shake(3); son('hover', 0.3); } return R.gap <= 70 ? 'gagne' : '';
    },
    fond: (ctx, R) => fond(ctx, 'dlc-foret', R.d * 0.9),
    peint(ctx, c, R) {
      const t = c.g.frame, x0 = 120, lx = x0 - R.gap; ctx.fillStyle = 'rgba(6,8,26,.72)'; ctx.fillRect(-900, -900, 1800, 1300); [[520, 0.07], [390, 0.1], [270, 0.14], [160, 0.2]].forEach(([r, a]) => { ctx.fillStyle = `rgba(90,230,130,${a})`; ctx.beginPath(); ctx.arc(lx, 40, r + Math.sin(t * 0.09) * 10, 0, TAU); ctx.fill(); });
      const o2 = silhouette(); if (o2) ctx.drawImage(o2, lx - 270, SOLM - 292 + Math.sin(t * 0.2) * 5, 300 * o2.width / o2.height, 300); marque(ctx, lx + 20, 50 + Math.sin(t * 0.13) * 12, 2.6, 1); if (R.gap < 420) marque(ctx, lx + 46, 130 + Math.cos(t * 0.13) * 12, 2.4, 1);
      for (const o of R.o) { const x = o - R.d + x0; if (Math.abs(x) > 950) continue; ctx.save(); ctx.beginPath(); ctx.rect(x - 100, -300, 200, SOLM + 304); ctx.clip(); obj(ctx, 'dlc-racine', x, SOLM + 10, 106); ctx.restore(); }
      if (!(R.inv > 0 && Math.floor(R.inv / 5) % 2)) { ombre(ctx, x0, SOLM, 34); obj(ctx, 'dlc-yac-enfant-' + (R.fini ? 'inquiet' : !R.Y.sol ? 'saute' : Math.floor(t / 7) % 2 ? 'court1' : 'court2'), x0, SOLM - R.Y.h, 130); }
    },
    dessine(ctx, c, R, x, y) { mot(ctx, `${Math.round(R.d / 60)} m`, x, y + 14, 42, '#dfffe6'); },
    ou: (q, R) => q ? [120, 30] : [clamp(120 - R.gap, -560, 200), -120]
  });

  // ============================================================
  //  Chapitre 9 : Tous ensemble. Chacun appelle à son tour ; on l'aide avec la bonne touche, vite
  // ============================================================
  TITRES.ensemble = 'Tous ensemble';
  const QUI = [['yohan', -560, 70, 'left'], ['hac3ne', -250, -40, 'up'], ['elsaho', 560, 70, 'right'], ['dadil', 250, -40, 'down']], APPELS = 26;
  jeu('ensemble', {
    nom: 'L\'Arbre Ancestral', images: ['dlc-arbre', 'dlc-nuage-vert', 'tob-toad-bob', 'dlc-petit', 'dlc-capitaine', 'dlc-pecheur', 'dlc-mistral', 'dlc-choupachup', 'dlc-sucette'],
    zero: a => ({ n: a ? Math.floor(a.n / 9) * 9 : 0, a: null, nu: a ? 0.42 : 0.5, prog: 50, der: -1, aide: [0, 0, 0, 0], rate: 0 }),
    intro: [['yac6', 'J\'ai besoin d\'aide.'], ['elsaho', 'On est là. Dis-nous juste où !'], ['hac3ne', 'Le nuage pousse de partout. Quand l\'un de nous appelle, tu viens !']],
    rate: [['tobtoad', 'VOUS ÊTES BEAUCOUP. NOUS, ON EST UN.'], ['elsaho', 'On lâche pas ! Encore !'], ['yohan', 'FIMBU, les gars ! On se relève !']],
    fin: () => [['yac6', 'TOUS ENSEMBLE !'], ['tobtoad', 'NON. NON ! IL EST À NOUS !']],
    aide: R => R.n < 5 ? `« À MOI ! » : ${tel() ? 'pousse le stick' : 'appuie sur la flèche'} <b>vers celui qui appelle</b>` : '',
    pas(c, R, { d }) {
      const g = c.g, n = R.n / APPELS, s = QUI.findIndex(q => q[3] === sens(d)); R.aide = R.aide.map(v => Math.max(0, v - 1)); if (R.rate > 0) R.rate--; R.nu += 0.00042;
      if (!R.a) { if (--R.prog <= 0) { let i; do i = Math.floor(alea(0, 4)); while (i === R.der && Math.random() < 0.8); R.der = i; const m = Math.round((84 - 42 * n) * diff(1.25, 1, 0.84)); R.a = { i, t: m, m }; son('hover'); } else if (s >= 0) R.prog += 6; return ''; }
      const faute = () => { R.nu += 0.15; R.rate = 24; son('hit'); g.shake(15); R.a = null; R.prog = 34; dis(c, ...pioche([['dadil', 'À MOI, j\'ai dit ! Espèce de fion !'], ['elsaho', 'YAC ! Ici !'], ['yohan', 'L\'autre côté, mon gars !'], ['tobtoad', 'IL EST PERDU.']])); };
      if (s >= 0) { if (s === R.a.i) { const q = QUI[s]; R.n++; R.nu -= 0.055; R.aide[s] = 24; son('special', 0.5); son('hit', 0.5); g.shake(5); g.fx.burst(q[1] * 0.6, q[2] - 130, VERTS[0], 1); g.fx.text(pioche(['OUAIS !', 'TIENS !', 'ENSEMBLE !', 'ALLEZ !']), q[1] * 0.8, q[2] - 230, '#ffd23f'); R.a = null; R.prog = 26 - 16 * n; if (R.n >= APPELS) { g.shake(26); son('ko'); return 'gagne'; } } else faute(); } else if (--R.a.t <= 0) faute();
      R.nu = clamp(R.nu, 0.12, 1); if (n > 0.3) une(c, 'e1', 'petit', 'Cette fois, c\'est moi qui te rattrape !'); if (n > 0.55) une(c, 'e2', 'mistral', 'Et lui, là, il a dit bonjour ?!'); if (n > 0.8) une(c, 'e3', 'choupachup', '… Allez.'); return R.nu >= 1 ? 'perdu' : '';
    },
    fond: ctx => fond(ctx, 'dlc-arbre'),
    peint(ctx, c, R) {
      const t = c.g.frame, k = 0.7 + R.nu * 0.9; const nuee = bas => { for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + t * 0.006; if (Math.sin(a) > 0.15 === bas) obj(ctx, 'dlc-nuage-vert', Math.cos(a) * 330 * k, -150 + Math.sin(a) * 190 * k + 100 * k + Math.sin(t * 0.05 + i) * 9, 210 * k); } }; nuee(false); gens(ctx, 'tobtoad', 0, 10, 330, R.rate ? 'furieux' : R.fini ? 'dispute' : null); nuee(true); // le nuage passe derrière lui, puis devant
      [['petit', -700, 200], ['capitaine', 690, 0], ['pecheur', 690, 210], ['choupachup', -700, -20]].forEach(([q, x, y]) => gens(ctx, q, x, y, 160, null, x > 0 ? -1 : 1)); gens(ctx, 'mistral', -560, -300 + Math.sin(t * 0.05) * 12, 150, 'souffle', 1);
      QUI.forEach(([id, x, y, f], i) => { const on = R.a && R.a.i === i, e = R.aide[i]; ombre(ctx, x, y, 44); toy(ctx, id, e ? 'heavy' : on ? 'guard' : 'idle', e ? 2 : on ? 0 : tour(id, 'idle', t / 11 + i), x + (on ? Math.sin(t * 1.4) * 4 : 0), y, x > 0 ? -1 : 1, 1.12); if (on && !c.cine) { mot(ctx, 'À MOI !', x, y - 240, 46, '#ffd23f'); mot(ctx, F[f], x, y - 185, 52); jauge(ctx, x, y + 14, 120, R.a.t / R.a.m, R.a.t / R.a.m < 0.35 ? '#ff5a3c' : '#58c46a'); } });
      const e = R.aide.findIndex(Boolean), X = e >= 0 ? QUI[e][1] * 0.45 : 0, Y = e >= 0 ? 150 + QUI[e][2] * 0.3 : 236; ombre(ctx, X, Y, 46); toy(ctx, 'yac6', e >= 0 ? 'light' : 'idle', e >= 0 ? 2 : tour('yac6', 'idle', t / 11), X, Y, e === 2 || e === 3 ? 1 : e >= 0 ? -1 : 1, 1.15);
    },
    dessine(ctx, c, R, x, y) { jauge(ctx, x, y, 460, R.n / APPELS, '#58c4d8'); jauge(ctx, x + 40, y + 38, 260, R.nu, R.nu > 0.72 && R.t % 14 < 7 ? '#ff5a3c' : '#b8d63c'); mot(ctx, 'Le nuage', x - 158, y + 47, 21); },
    ou(q) { const p = QUI.find(p => p[0] === q); return p ? [p[1], p[2] - 190] : q === 'tobtoad' ? [0, -330] : q === 'petit' ? [-620, 20] : q === 'mistral' ? [-500, -330] : q === 'choupachup' ? [-620, -200] : [0, 40]; }
  });
})();
