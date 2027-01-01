// ============================================================
//  ULTIMATE TOY - DLC « Les Origines Ancestrales » : les petits jeux des chapitres 1 à 4 (seulement sur l'ordinateur de développement)
//  balle (ch. 1) : garder la balle entre les racines        fuite (ch. 1) : courir devant le nuage
//  retenir (ch. 2) : traverser la boutique sans péter       rayon (ch. 3) : trouver le charbon dans les bacs
//  caisse (ch. 3) : ranger les sacs                         nez (ch. 4) : suivre la bonne odeur
//  La suite est dans js/jeux-dlc-2.js. UT.JeuxDLC.lance(id, { suite, retour }, dejaVu)
//
//  Fabrique : jeu(id, J). J.zero(avant) rend l'état R (avant = l'état perdu, pour repartir d'un point de reprise ; 0 au début) ;
//  J.pas(c, R, touches) avance d'une image et rend 'gagne' ou 'perdu' ; J.peint et J.dessine dessinent ; J.ou(qui, R) : place de sa bulle.
// ============================================================
(function () {
  'use strict';
  if (!UT.CHARS.senju || !UT.CHARS.hac3ne || !UT.PNJ.choupachup) return;
  const O = UT.MiniJeux.outils, { mot, jauge, dis, temps, bulle, haut, touches, toy, tour, diff, pioche, alea } = O, TAU = Math.PI * 2, INK = '#120d1a';
  const pret = n => UT.Scenes.pret(n), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), son = (n, v) => UT.Audio.play(n, v), bt = n => UT.Story.touche(n), tel = () => UT.App.touchOn;
  const stick = (m, f) => tel() ? `le stick vers ${m}` : `la flèche <b>${f}</b>`, VERTS = ['#8fe03a', '#b8d63c', '#6fb52e'];

  // ---------------- Outils ----------------
  function obj(ctx, n, x, y, h, rot, sx) { // une image posée en (x, y), haute de h
    const i = pret(n); if (!i) return; const w = h * i.naturalWidth / i.naturalHeight; ctx.save(); ctx.translate(x, y - h / 2); if (rot) ctx.rotate(rot); if (sx) ctx.scale(sx, 1); ctx.drawImage(i, -w / 2, -h / 2, w, h); ctx.restore();
  }
  function gens(ctx, id, x, y, H, pose, dir) { // un personnage qui parle
    const P = UT.PNJ[id], i = pret(P.pic); if (!i) return; const [a, b, w, h] = pose && P.poses[pose] || P.corps, k = H / h; ombre(ctx, x, y, w * k * 0.36); ctx.save(); ctx.translate(x, y); if (dir < 0) ctx.scale(-1, 1); ctx.drawImage(i, a, b, w, h, -w * k / 2, -H, w * k, H); ctx.restore();
  }
  const ombre = (ctx, x, y, l) => { ctx.fillStyle = 'rgba(10,8,16,.32)'; ctx.beginPath(); ctx.ellipse(x, y, l, l * 0.2, 0, 0, TAU); ctx.fill(); };
  function fond(ctx, n, d = 0, bas = 280, L = 1600) { // un décor qui défile : à l'endroit, puis en miroir, sans coupure
    const i = pret(n); if (!i) return; const h = L * i.naturalHeight / i.naturalWidth, n0 = Math.floor(d / L);
    for (let k = n0; k < n0 + 2; k++) { const x = -800 + k * L - d; if (x > 800) continue; ctx.save(); if (k % 2) { ctx.translate(x + L, 0); ctx.scale(-1, 1); } else ctx.translate(x, 0); ctx.drawImage(i, -1, bas - h, L + 2, h); ctx.restore(); }
  }
  function corps(P, saut, tenu, v = 16.4) { // un saut ; rend vrai quand il retombe
    if (saut && P.sol) { P.vh = v; P.sol = 0; son('jump'); } if (P.sol) return false; P.vh -= 0.82; if (!tenu && P.vh > 7) P.vh = 7; P.h += P.vh; if (P.h > 0) return false; P.h = 0; P.vh = 0; P.sol = 1; son('land', 0.5); return true;
  }
  function pouf(g, x, y, n = 12, cols = VERTS, f = 1) { for (let i = 0; i < n; i++) g.fx.add({ type: 'dot', x: x + alea(-30, 30), y: y + alea(-20, 20), vx: alea(-260, 260) * f, vy: -alea(40, 380) * f, life: 34, size: alea(8, 22), color: pioche(cols), grav: 4, drag: 0.94 }); }
  const sens = d => d.left ? 'left' : d.right ? 'right' : d.up ? 'up' : d.down ? 'down' : '';
  function vies(ctx, x, y, n, max, im) { for (let i = 0; i < max; i++) { ctx.globalAlpha = i < n ? 1 : 0.28; obj(ctx, im || 'dlc-sucette', x + (i - (max - 1) / 2) * 46, y + 48, 48); } ctx.globalAlpha = 1; }

  function jeu(id, J) {
    let R = null;
    const S = UT.Scenes.liste[id] = {
      id, heros: 'yac6', depart: 0, fixe: O.FIXE, musique: J.musique || 'poursuite', images: J.images, decor: () => O.decor(J.nom, '', 'cite', 280, ctx => { if (R) J.fond(ctx, R); }),
      debut(c) { O.cache(c); R = J.zero(0); R.t = R.chutes = 0; c.noir(1, 0); c.joue(this.ouverture(c)); },
      *ouverture(c) { yield 10; c.noir(0, 0.6); yield 40; if (!c.rejoue) for (const l of J.intro) { if (l[2]) l[2](c.g, R); yield c.dit(l[0], l[1]); } },
      marche(c) {
        R.t++; temps(c); const r = J.pas(c, R, touches(c)); c.consigne(r ? '' : J.aide(R) || ''); if (r === 'perdu') c.joue(this.perdu(c)); else if (r === 'gagne') c.joue(this.gagne(c), () => O.finir(c));
      },
      *perdu(c) {
        c.bu = null; const k = R.chutes + 1; son('ko', 0.7); c.g.shake(16); yield 36; const l = J.rate[(k - 1) % J.rate.length]; yield c.dit(l[0], l[1]); c.noir(1, 0.3); yield 22; R = J.zero(R); R.t = 0; R.chutes = k; c.passe = false; c.noir(0, 0.4); yield 12;
      },
      *gagne(c) { c.bu = null; son('cheer'); R.fini = 1; yield 30; for (const l of J.fin(R)) yield c.dit(l[0], l[1]); c.noir(1, 0.4); yield 26; },
      peint(ctx, c) { if (!R) return; ctx.lineJoin = 'round'; J.peint(ctx, c, R); },
      dessine(ctx, c) { if (!R || c.cine) return; const x = c.g.cam.x, y = haut(c.g) + 40; J.dessine(ctx, c, R, x, y); if (c.bu && !c.bu.qui) mot(ctx, c.bu.t, x, y + 118, 32); else if (c.bu) { const p = J.ou(c.bu.qui, R); bulle(ctx, c, p[0], p[1]); } }
    };
    S.etat = () => R; return S;
  }
  const une = (c, k, q, t) => { if (!c.vu[k]) { c.vu[k] = 1; dis(c, q, t); } };
  UT.JeuxDLC = {
    TITRES: {}, lance(id, o, dejaVu) { O.rejoue(!!dejaVu); return UT.Scenes.lance(id, o); }, etat: id => UT.Scenes.liste[id].etat(),
    outils: { O, jeu, obj, gens, ombre, fond, corps, pouf, sens, vies, une, stick, son, bt, tel, pret, clamp, VERTS, INK, TAU }
  };
  const TITRES = UT.JeuxDLC.TITRES;

  // ============================================================
  //  Chapitre 1 : Garde la balle. Quatre joueurs en losange ; une racine sort sous celui qui a la balle : il faut passer avant
  // ============================================================
  TITRES.balle = 'Garde la balle';
  const PL = [['yohan', -470, 110, 'left'], ['tkn', 0, -6, 'up'], ['elsaho', 470, 110, 'right'], ['yac6', 0, 232, 'down']], DUREE = 2700;
  jeu('balle', {
    nom: 'La Pomme', images: ['9a', 'dlc-racine', 'dlc-sucette'],
    zero: a => { const t = a ? Math.floor(a.n / 900) * 900 : 0; return { n: t, qui: 3, vol: null, rac: [], vies: 3, prog: 120, rot: 0, mal: [0, 0, 0, 0], passes: a ? a.passes : 0 }; },
    intro: [['yac6', 'Vas-y, mon gars, centre ! Je suis tout seul !'], ['yohan', 'T\'es tout seul parce que PERSONNE veut être à côté de toi !'], ['', 'PROOOOUT.', g => { son('fart', 1.3); g.shake(14); pouf(g, 0, 200, 18); }], ['yac6', 'Elsaho…'], ['elsaho', 'Non. Pas aujourd\'hui. T\'as avoué devant tout le monde.'], ['yac6', 'J\'avais dit que je nierais.'], ['tkn', 'Euh… Les gars ? Ça bouge, sous mes pieds.'], ['elsaho', 'Gardez la balle, et restez pas au même endroit !']],
    rate: [['yohan', 'On se fait dribbler par un ARBRE !'], ['elsaho', 'La balle, Yac. Pas la racine.'], ['tkn', 'Pardon. J\'ai regardé la racine.']],
    fin: () => [['yac6', 'Trois-zéro contre les racines, mon gars.'], ['elsaho', 'Yac. Regarde derrière toi.']],
    aide: R => R.n < 520 ? `${tel() ? 'Le stick' : 'Les flèches'} : passe la balle dans cette direction, <b>avant que la racine sorte</b>` : '',
    pas(c, R, { d }) {
      const g = c.g, n = R.n++ / DUREE; R.mal = R.mal.map(m => Math.max(0, m - 1)); const sous = i => R.rac.find(r => r.i === i);
      if (R.vol) { R.vol.k += 1 / 17; R.rot += 0.5; if (R.vol.k >= 1) { R.qui = R.vol.a; R.vol = null; son('hit', 0.35); } }
      else { const s = sens(d), a = PL.findIndex(p => p[3] === s); if (a >= 0 && a !== R.qui) { R.vol = { de: R.qui, a, k: 0 }; R.passes++; son('whip', 0.6); } }
      if (--R.prog <= 0 && R.n < DUREE - 60) { // jamais plus de deux racines : il reste toujours quelqu'un de libre
        const pose = i => { if (!sous(i) && R.rac.length < 2) R.rac.push({ i, t: 0, av: Math.round((96 - 42 * n) * diff(1.25, 1, 0.85)) }); }, tenu = R.vol ? R.vol.a : R.qui; pose(Math.random() < 0.75 ? tenu : Math.floor(alea(0, 4))); if (n > 0.3 && Math.random() < 0.5) pose(Math.floor(alea(0, 4))); R.prog = (150 - 62 * n) * diff(1.2, 1, 0.9);
      }
      for (const r of R.rac) {
        const [, x, y] = PL[r.i]; r.t++; if (r.t < r.av) { if (r.t % 5 === 0) g.fx.dust(x + alea(-40, 40), y, 0, 0.8); if (r.t > r.av - 24) g.shake(2); continue; }
        if (r.t === r.av) { son('ko', 0.5); g.shake(10); g.fx.dust(x - 30, y, -1, 1.4); g.fx.dust(x + 30, y, 1, 1.4); }
        if (r.t < r.av + 62 && !r.pris && !R.vol && R.qui === r.i) { // la racine prend la balle
          r.pris = 1; R.vies--; R.mal[r.i] = 46; son('hit'); g.shake(14); dis(c, ...pioche([['yohan', 'MA JAMBE ! Ah non. C\'est bon.'], ['elsaho', 'PASSE, on a dit !'], ['tkn', 'Elle a fait faute, la racine !'], ['dadil', 'Arbitre !'], ['yac6', 'Elle joue bien, en vrai.']].filter(l => l[0] !== 'dadil'))); const L = [0, 1, 2, 3].filter(i => !sous(i)); R.vol = { de: r.i, a: pioche(L), k: 0 };
        }
      }
      R.rac = R.rac.filter(r => r.t < r.av + 78); if (n > 0.35) une(c, 'b1', 'yac6', 'C\'est Elsaho qui fait ça.'); if (n > 0.39) une(c, 'b2', 'elsaho', 'MAIS COMMENT TU VEUX QUE JE FASSE ÇA ?!'); if (n > 0.72) une(c, 'b3', 'tkn', 'Elles ont faim ou quoi ?');
      return R.vies <= 0 ? 'perdu' : R.n >= DUREE && !R.rac.length ? 'gagne' : '';
    },
    fond: ctx => fond(ctx, '9a'),
    peint(ctx, c, R) {
      const t = c.g.frame; for (const i of [1, 0, 2, 3]) {
        const [id, x, y] = PL[i], r = R.rac.find(q => q.i === i), dehors = r && r.t >= r.av, u = dehors ? clamp(Math.min((r.t - r.av) / 6, (r.av + 78 - r.t) / 12), 0, 1) : 0, k = 1 + y / 1400, px = x + (dehors ? -74 : 0), saute = dehors && r.t < r.av + 16 ? Math.sin((r.t - r.av) / 16 * Math.PI) * 50 : 0;
        if (r && !dehors && r.t % 14 < 9) mot(ctx, '!', x, y - 205 * k, 64, '#ff5a3c'); ombre(ctx, px, y, 46); const A = R.mal[i] ? ['hurt', 0] : saute ? ['jump', 1] : R.vol && R.vol.de === i && R.vol.k < 0.6 ? ['light', 2] : ['idle', tour(id, 'idle', t / 11 + i * 2)]; toy(ctx, id, A[0], A[1], px, y - saute, x > 0 ? -1 : 1, k * 1.05);
        if (u > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x - 160, y - 400, 320, 412); ctx.clip(); obj(ctx, 'dlc-racine', x, y + 12 + (1 - u) * 230, 220 * k); ctx.restore(); }
      }
      let bx, by; if (R.vol) { const [, a, b] = PL[R.vol.de], [, u, v] = PL[R.vol.a], k = R.vol.k; bx = a + (u - a) * k; by = b + (v - b) * k - 20 - Math.sin(k * Math.PI) * 90; } else { const [, x, y] = PL[R.qui]; bx = x + (x > 0 ? -52 : 52); by = y - 16; }
      O.balle(ctx, bx, by, 17, R.rot);
    },
    dessine(ctx, c, R, x, y) { jauge(ctx, x, y, 460, R.n / DUREE, '#58c4d8'); vies(ctx, x, y + 26, R.vies, 3); },
    ou(q) { const p = PL.find(p => p[0] === q) || PL[3]; return [p[1], p[2] - 190]; }
  });

  // ============================================================
  //  Chapitre 1 : La fuite. Le nuage est derrière ; on saute les racines et on pousse les copains lents
  // ============================================================
  TITRES.fuite = 'La fuite';
  const FUITE = 15500, YX = -130, SOLF = 190;
  function pisteF(d0) { const o = []; let p = d0 + 1200, der = ''; while (p < FUITE - 700) { const n = p / FUITE, q = pioche(['racine', 'racine', 'copain', n > 0.3 ? 'deux' : 'racine'].filter(x => x !== der || x === 'racine')); der = q; if (q === 'copain') o.push({ q, p: p + 260, id: pioche(['dadil', 'tkn', 'elsaho', 'yohan']), h: 0, vh: 0 }); else { o.push({ q: 'racine', p, h: alea(92, 118) }); if (q === 'deux') o.push({ q: 'racine', p: p + 420, h: 96 }); } p += (q === 'deux' ? 1150 : 760) * diff(1.15, 1, 0.9) - 130 * n + alea(0, 220); } return o; }
  jeu('fuite', {
    nom: 'La Pomme', images: ['9a', 'dlc-racine', 'dlc-nuage-vert'],
    zero: a => { const d = a ? Math.floor(a.d / (FUITE / 3)) * FUITE / 3 : 0; return { d, v: 0, gap: 470, Y: { h: 0, vh: 0, sol: 1 }, o: pisteF(d), inv: 0, pousse: 0, buf: 0, nb: a ? a.nb : 0 }; },
    intro: [['tkn', 'Les gars. Le nuage. Il nous SUIT.'], ['yac6', 'Il est pas à moi.'], ['yohan', 'COUREZ !']],
    rate: [['yac6', 'Je l\'ai senti passer. De l\'intérieur.'], ['dadil', 'Je vois ma grand-mère. Elle me dit de prendre une douche.'], ['elsaho', 'Mes yeux. J\'ai plus d\'yeux.']],
    fin: R => [['yohan', 'C\'est bon. Il s\'est arrêté.'], ['dadil', R.nb ? 'Il m\'a POUSSÉ, cet espèce de fion !' : 'J\'ai couru, moi ! J\'ai plus de poumons !'], ['yac6', 'Attends. Ça bouge encore, par terre.']],
    aide: R => R.d < 5200 ? `<b>${bt('jump')}</b> sauter les racines · <b>${bt('attack')}</b> pousser les copains devant toi` : '',
    pas(c, R, { h, d }) {
      const g = c.g, n = R.d / FUITE, Y = R.Y; if (d.jump || d.up) R.buf = 7; else if (R.buf > 0) R.buf--; const s = R.buf > 0 && Y.sol; if (s) R.buf = 0; if (corps(Y, s, h.jump || h.up)) g.fx.dust(YX, SOLF, 0, 0.7);
      if (d.attack || d.special) R.pousse = 14; else if (R.pousse > 0) R.pousse--; if (R.inv > 0) R.inv--; let colle = null;
      for (const o of R.o) {
        const x = o.p - R.d + YX; if (o.q === 'racine') { if (R.inv <= 0 && Math.abs(x - YX) < 42 && Y.h < o.h - 34) { R.inv = 80; R.gap -= diff(105, 135, 165); R.v *= 0.4; son('hit'); g.shake(13); dis(c, ...pioche([['yac6', 'Mon PIED !'], ['yohan', 'SAUTE, Yac !'], ['yac6', 'Elle m\'a fait un croche-patte !']])); } continue; }
        if (o.parti) { o.p += R.v + 15; o.vh -= 0.8; o.h = Math.max(0, o.h + o.vh); if (!o.h) o.vh = 0; continue; } if (x < 760) o.p += R.v * 0.62;
        if (x - YX < 92 && x > YX - 30) { if (R.pousse > 0 && Y.h < 70) { o.parti = 1; o.vh = 11; R.pousse = 0; R.nb++; R.gap += 34; son('hit', 0.8); son('whip', 0.5); g.shake(7); g.fx.text('ALLEZ !', x + 30, SOLF - 190, '#ffd23f'); dis(c, o.id, pioche({ dadil: ['POUSSE PAS, espèce de fion !', 'Mon DOS !'], tkn: ['Merci ! Enfin… merci !', 'Je cours, je cours !'], elsaho: ['J\'étais en train de RÉFLÉCHIR !', 'Ok, ok, j\'accélère !'], yohan: ['FIMBUUU !', 'Je gérais mon souffle !'] }[o.id])); } else if (Y.h < 90) colle = o; }
      }
      R.v += (((9.4 + 2.4 * n) * diff(0.92, 1, 1.07)) - R.v) * 0.06; if (colle) { R.v = Math.min(R.v, 5.4); colle.p = Math.max(colle.p, R.d + 74); R.gap -= 1.7; une(c, 'f1', 'yac6', 'Avance, mon gars, AVANCE !'); } R.d += R.v; R.gap = Math.min(500, R.gap + (colle || R.inv > 40 ? 0 : 0.34)); R.o = R.o.filter(o => { const x = o.p - R.d; return x > -1100 && x < 9e9 && !(o.parti && x > 1500); });
      if (R.gap < 190) { if (R.t % 24 < 2) g.shake(3); une(c, 'f2', 'yac6', 'Il me touche le DOS !'); } if (n > 0.5) une(c, 'f3', 'elsaho', 'Yac, arrête de péter en courant !'); if (n > 0.54) une(c, 'f4', 'yac6', 'C\'est le MOTEUR !');
      return R.gap < 60 ? 'perdu' : R.d >= FUITE ? 'gagne' : '';
    },
    fond: (ctx, R) => fond(ctx, '9a', R.d),
    peint(ctx, c, R) {
      const t = c.g.frame; for (const o of R.o) { const x = o.p - R.d + YX; if (x > 950 || x < -950) continue; if (o.q === 'racine') { ctx.save(); ctx.beginPath(); ctx.rect(x - 90, SOLF - 300, 180, 306); ctx.clip(); obj(ctx, 'dlc-racine', x, SOLF + 10, o.h + 10); ctx.restore(); } else { ombre(ctx, x, SOLF, 42); toy(ctx, o.id, o.parti && o.h ? 'hurt' : 'run', o.parti && o.h ? 0 : tour(o.id, 'run', t / (o.parti ? 3 : 7)), x, SOLF - o.h, 1, 1.1); if (!o.parti && x - YX < 330 && t % 20 < 13) mot(ctx, '»', x, SOLF - 196, 52, '#ffd23f'); } }
      ombre(ctx, YX, SOLF, 42 - R.Y.h * 0.08); if (!(R.inv > 0 && Math.floor(R.inv / 5) % 2)) toy(ctx, 'yac6', ...(R.Y.sol ? R.pousse > 4 ? ['light', 2] : R.fini ? ['idle', tour('yac6', 'idle', t / 11)] : ['run', tour('yac6', 'run', t / 4)] : ['jump', R.Y.vh > 0 ? 1 : 2]), YX, SOLF - R.Y.h, 1, 1.1);
      const nx = YX - R.gap - (R.fini ? 300 : 0); for (let i = 0; i < 5; i++) obj(ctx, 'dlc-nuage-vert', nx - 170 - (i % 2) * 130 + Math.sin(t * 0.06 + i * 2) * 20, 300 - (i > 2 ? 0 : i * 210) + Math.cos(t * 0.05 + i) * 14, 380); // le nuage, haut comme un immeuble
    },
    dessine(ctx, c, R, x, y) { jauge(ctx, x, y, 460, R.d / FUITE, '#58c4d8'); jauge(ctx, x + 40, y + 38, 230, 1 - (R.gap - 60) / 440, R.gap < 190 && R.t % 16 < 8 ? '#ff5a3c' : '#b8d63c'); mot(ctx, 'Nuage', x - 126, y + 47, 21); },
    ou(q, R) { const o = R.o.filter(o => o.id === q).sort((a, b) => a.p - b.p)[0]; return q === 'yac6' || !o ? [q === 'yac6' ? YX : 420, SOLF - 190] : [clamp(o.p - R.d + YX, -600, 600), SOLF - 190]; }
  });

  // ============================================================
  //  Chapitre 2 : Se retenir. On traverse la boutique ; un client qui se retourne fait monter la jauge ; derrière un rideau, on se calme
  // ============================================================
  TITRES.retenir = 'Se retenir';
  const SALLE = 1600, LONGR = 5650, RX = -260, SOLR = 150, rideaux = [188, 1412, 1788, 3012, 3388, 4612, 4988]; // mêmes places dans la salle à l'endroit et en miroir
  jeu('retenir', {
    nom: 'La Maison ABH', musique: 'menu', images: ['dlc-boutique', 'dlc-cliente', 'dlc-capitaine', 'dlc-pecheur', 'dlc-flatulo', 'dlc-choupachup'],
    zero: a => { const u = a ? [500, 1788, 3388].filter(x => x <= Math.max(500, a.u)).pop() : 500; return { u, gaz: 12, cache: 0, chou: a ? a.chou : 0, pas: 0, cl: [['cliente', 950], ['capitaine', 2350], ['flatulo', 2760], ['pecheur', 3900], ['cliente', 4280], ['capitaine', 5150]].map(([id, x], i) => ({ id, x, n: i * 70, dos: 130 + i * 9 })) }; },
    intro: [['elsaho', 'Le comptoir est tout au fond. Tu marches, tu souris, tu pètes pas.'], ['yac6', 'Et si ça monte ?'], ['elsaho', 'Y a des rideaux.']],
    rate: [['', 'PROOOOUT. Un flacon tombe. Tout le monde regarde Elsaho.'], ['elsaho', 'POURQUOI ILS ME REGARDENT, MOI ?!'], ['yac6', 'J\'étais à deux doigts, mon gars.']],
    fin: () => [['yac6', 'J\'y suis. J\'ai rien lâché. Je transpire des yeux, mais j\'ai rien lâché.']],
    aide: R => R.u < 1500 ? `${stick('la droite', 'droite')} pour marcher · <b>arrête-toi</b> quand un client se retourne · ${stick('le haut', 'haut')} devant un <b>rideau</b> pour te calmer` : R.gaz > 65 ? `Un rideau, vite : ${stick('le haut', 'haut')} !` : '',
    pas(c, R, { h }) {
      const g = c.g, pres = rideaux.find(x => Math.abs(x - R.u) < 85), veut = h.up || h.down, pris = pres === 1412 && R.chou < 2; if (!R.pr && pres && veut && pris) { R.chou = 1; R.tc = R.tc || 1; } R.cache = pres && veut && !pris ? 1 : 0; if (R.cache) R.u += (pres - R.u) * 0.3; /* bien derrière le tissu */
      if (R.chou === 1) { R.tc++; if (R.tc === 3) dis(c, 'yac6', 'Oh ! Qu\'est-ce que tu fais là, toi ?'); if (R.tc === 120) dis(c, 'choupachup', '… Rien.'); if (R.tc === 220) dis(c, 'yac6', 'C\'est MON rideau !'); if (R.tc === 320) { dis(c, 'choupachup', '… Pardon.'); R.chou = 2; } }
      const v = R.cache ? 0 : (h.right ? 4.3 : 0) - (h.left ? 4.3 : 0); R.u = clamp(R.u + v, 420, LONGR); R.pas = v ? R.pas + 1 : 0; R.dir = v < 0 ? -1 : v > 0 ? 1 : R.dir || 1; let vu = 0;
      for (const k of R.cl) { k.n++; const q = k.n % (k.dos + 125); k.st = q < k.dos ? 0 : q < k.dos + 42 ? 1 : 2; if (q === k.dos && Math.abs(k.x - R.u) < 800) son('hover'); if (k.st === 2 && Math.abs(k.x - R.u) < 520 && !R.cache) vu = Math.max(vu, v ? 2 : 1); }
      R.vu = vu; R.gaz += R.cache ? -0.75 : (0.07 + (v ? 0.05 : 0) + (vu === 2 ? 0.95 : vu ? 0.12 : 0)) * diff(0.8, 1, 1.2); R.gaz = Math.max(0, R.gaz); if (vu === 2 && R.t % 10 === 0) g.shake(3); if (R.gaz > 60 && R.t % Math.round(40 - R.gaz * 0.28) === 0) { son('fart', 0.16); g.fx.burst(RX - 30, SOLR - 50, VERTS[0], 0.25); }
      if (R.gaz > 75) une(c, 'r1', 'yac6', 'Ça monte. Ça monte. ÇA MONTE.'); if (R.u > 2500) une(c, 'r2', 'flatulo', 'Je connais cette démarche. C\'est dix euros.'); if (R.u > 3800) une(c, 'r3', 'pecheur', 'Ça sent la marée, ici. J\'aime bien.');
      if (R.gaz >= 100) { son('fart', 1.4); pouf(g, RX, SOLR - 60, 26); g.shake(24); return 'perdu'; } return R.u >= LONGR ? 'gagne' : '';
    },
    fond: (ctx, R) => fond(ctx, 'dlc-boutique', R.u - 540),
    peint(ctx, c, R) {
      const t = c.g.frame, X = u => u - R.u + RX; for (const k of R.cl) { const x = X(k.x); if (Math.abs(x) > 1000) continue; gens(ctx, k.id, x, SOLR - 62, 156, k.st === 2 ? 'parle' : null, k.st === 2 ? (x > RX ? -1 : 1) : x > RX ? 1 : -1); if (k.st) mot(ctx, k.st === 1 ? '?' : '!', x, SOLR - 250, 66, k.st === 1 ? '#ffd23f' : '#ff5a3c'); }
      const yac = () => toy(ctx, 'yac6', ...(R.cache ? ['crouch', 1] : R.pas ? ['walk', tour('yac6', 'walk', t / 6)] : R.gaz > 70 ? ['hurt', 1] : ['idle', tour('yac6', 'idle', t / 11)]), RX + (R.gaz > 70 ? Math.sin(t * 1.3) * 3 : 0), SOLR - (R.cache ? 40 : 0), R.dir || 1, 1.12), E = SALLE / 1248;
      const devant = () => { const i = pret('dlc-boutique'); if (!i) return; for (const r of rideaux) { const n = Math.floor(r / SALLE), u = (r - n * SALLE) / E, src = n % 2 ? 1248 - u : u, x = X(r); if (Math.abs(x) > 900) continue; const w = 112 * E, hh = 655 * E, y = 280 - 832 * E + 46 * E; ctx.save(); ctx.translate(x, 0); if (n % 2) ctx.scale(-1, 1); ctx.drawImage(i, src - 56, 46, 112, 655, -w / 2, y, w, hh); ctx.restore(); } }; // le même rideau, redessiné devant celui qui s'y cache
      if (R.cache) { yac(); devant(); } else { if (R.chou < 2) { const x = X(1412); gens(ctx, 'choupachup', x, SOLR - 44, 150); devant(); if (Math.abs(x) < 800) gens(ctx, 'choupachup', x, SOLR - 44, R.chou ? 150 : 0.1); } else gens(ctx, 'choupachup', X(1590), SOLR - 60, 150, 'hausse'); ombre(ctx, RX, SOLR, 44); yac(); }
      for (const r of rideaux) if (Math.abs(r - R.u) < 85 && !R.cache && t % 24 < 16) mot(ctx, '▲', X(r), SOLR - 260, 48, '#ffd23f');
    },
    dessine(ctx, c, R, x, y) { jauge(ctx, x, y, 460, (R.u - 500) / (LONGR - 500), '#58c4d8'); jauge(ctx, x + 50, y + 38, 260, R.gaz / 100, R.gaz > 70 && R.t % 14 < 7 ? '#ff5a3c' : '#b8d63c'); mot(ctx, 'Ça monte', x - 150, y + 47, 21); },
    ou(q, R) { const k = R.cl.filter(k => k.id === q).sort((a, b) => Math.abs(a.x - R.u) - Math.abs(b.x - R.u))[0]; return q === 'choupachup' ? [1412 - R.u + RX, SOLR - 200] : k ? [k.x - R.u + RX, SOLR - 225] : [RX, SOLR - 190]; }
  });

  // ============================================================
  //  Chapitre 3 : Le rayon du milieu. Le charbon est caché dans un bac : la poussière noire montre lequel
  // ============================================================
  TITRES.rayon = 'Le rayon du milieu';
  const BACS = [-600, -300, 0, 300, 600], TRUCS = ['armure', 'chips', 'conserve', 'kayak', 'lait', 'pain', 'pasteque', 'perceuse', 'plancha', 'panneau', 'bouteille'], PROMO = { kayak: 'UN KAYAK ! En promo !', plancha: 'Celle-là, elle est pour le balcon !', armure: 'Une armure, mon frère. Une ARMURE.', perceuse: 'J\'ai rien à percer. Je la prends !' }, SOLB = 120;
  const bacs = (R, prof) => { R.b = BACS.map(() => Array.from({ length: 5 }, () => pioche(TRUCS))); R.ou = pioche(BACS.map((_, i) => i).filter(i => i !== R.ou)); R.b[R.ou].splice(Math.max(0, 5 - prof), 0, 'charbon'); };
  jeu('rayon', {
    nom: 'Lidl', images: ['dlc-rayons', 'dlc-course-charbon', 'dlc-course-caddie-neuf'].concat(TRUCS.map(t => 'dlc-course-' + t)), musique: 'poursuite',
    zero: a => { const R = { m: a ? Math.min(a.m, 2) : 0, sel: 2, x: 0, bud: 0, vol: [], rep: 0, pou: 60, ou: -1, jet: 0 }; bacs(R, 3 + R.m); return R; },
    intro: [['yac6', 'Allée quatre. Il est où, le charbon ?'], ['branlyx', 'Y a un kayak.'], ['dadil', 'Combien, le kayak ?'], ['yac6', 'Dadil. TOUCHE À RIEN. Je cherche, et on s\'en va.']],
    rate: [['dadil', 'J\'ai plus un euro. Mais j\'ai un kayak.'], ['yac6', 'T\'as acheté TOUT LE RAYON ?!'], ['dadil', 'C\'est un investissement, mon frère.']],
    fin: () => [['yac6', 'JE L\'AI ! Personne bouge. PERSONNE.'], ['branlyx', 'Tu l\'as trouvé trois fois, en fait. T\'es fort.']],
    aide: R => R.m === 0 ? `Regarde d'où sort la <b>poussière noire</b> · ${tel() ? 'le stick' : 'les flèches'} pour choisir un bac · <b>${bt('attack')}</b> pour fouiller` : '',
    pas(c, R, { d }) {
      const g = c.g; if (d.left) R.sel = Math.max(0, R.sel - 1); if (d.right) R.sel = Math.min(4, R.sel + 1); R.x += (BACS[R.sel] - R.x) * 0.3; if (R.rep > 0) R.rep--; if (R.jet > 0) R.jet--; R.bud += 0.042 * diff(0.75, 1, 1.25);
      if (--R.pou <= 0) { R.pou = R.m > 1 ? 120 : 85; const x = BACS[R.ou]; for (let i = 0; i < 9; i++) g.fx.add({ type: 'dot', x: x + alea(-50, 50), y: SOLB - 160, vx: alea(-60, 60), vy: -alea(60, 240), life: 46, size: alea(6, 15), color: pioche(['#1d1a22', '#3a3540']), grav: -2, drag: 0.95 }); }
      for (const v of R.vol) { v.t++; v.x += v.vx; v.y += v.vy; v.vy += 0.9; } R.vol = R.vol.filter(v => v.t < 60);
      if ((d.attack || d.special || d.jump) && R.rep <= 0) {
        const p = R.b[R.sel], q = p.pop(); R.rep = 13; R.jet = 12; if (!q) { son('back'); return ''; } son('whip', 0.6); const x = BACS[R.sel];
        if (q === 'charbon') {
          son('coin'); son('special', 0.6); g.shake(8); R.m++; g.fx.text('LE CHARBON !', x, SOLB - 320, '#ffd23f'); if (R.m >= 3) { R.tenu = 1; return 'gagne'; } dis(c, ...[['branlyx', 'Oh, c\'est quoi ? … Oups. Je l\'ai lancé.'], ['branlyx', 'Il rebondit pas. J\'ai vérifié.']][R.m - 1]); R.vol.push({ q, x, y: SOLB - 200, vx: alea(-12, 12), vy: -18, t: 0 }); bacs(R, 3 + R.m); R.pou = 110; return '';
        }
        R.vol.push({ q, x, y: SOLB - 200, vx: PROMO[q] ? 14 : alea(-14, 14), vy: -17, t: 0 }); R.bud += PROMO[q] ? 7 : 2; if (PROMO[q] && Math.random() < 0.7) dis(c, 'dadil', PROMO[q]);
      }
      if (R.bud > 55) une(c, 'y1', 'branlyx', 'Il transpire, Dadil. C\'est la joie ou c\'est le prix ?'); return R.bud >= 100 ? 'perdu' : '';
    },
    fond: ctx => fond(ctx, 'dlc-rayons'),
    peint(ctx, c, R) {
      const t = c.g.frame; toy(ctx, 'branlyx', 'idle', tour('branlyx', 'idle', t / 11), -735, 40, 1, 1); BACS.forEach((x, i) => { const p = R.b[i]; p.slice(-4).forEach((q, k, L) => obj(ctx, 'dlc-course-' + (q === 'charbon' && k < L.length - 1 ? 'conserve' : q), x + ((k * 37 + i * 17) % 60) - 30, SOLB - 78 - k * 34, 96, ((k * 53 + i * 31) % 50 - 25) / 60)); obj(ctx, 'dlc-course-caddie-neuf', x, SOLB, 190); if (i === R.sel && !c.cine && t % 30 < 22) mot(ctx, '▼', x, SOLB - 320, 46, '#ffd23f'); });
      toy(ctx, 'dadil', 'idle', tour('dadil', 'idle', t / 9), 700, 190, -1, 1.1); const n = Math.floor(R.bud / 12); for (let i = 0; i < n; i++) obj(ctx, 'dlc-course-' + ['kayak', 'plancha', 'armure', 'perceuse'][i % 4], 590 - i % 4 * 44, 262 - Math.floor(i / 4) * 54, 78, (i * 37 % 40 - 20) / 50); ombre(ctx, R.x, 236, 46); toy(ctx, 'yac6', ...(R.jet ? ['light', 2] : ['idle', tour('yac6', 'idle', t / 11)]), R.x - 20, 236, 1, 1.12); if (R.tenu) obj(ctx, 'dlc-course-charbon', R.x + 50, 200, 96);
      for (const v of R.vol) obj(ctx, 'dlc-course-' + v.q, v.x, v.y, 96, v.t * 0.14);
    },
    dessine(ctx, c, R, x, y) { jauge(ctx, x + 60, y, 360, R.bud / 100, R.bud > 72 && R.t % 16 < 8 ? '#ff5a3c' : '#e8b64a'); mot(ctx, 'Dadil achète', x - 220, y + 9, 24); mot(ctx, `Charbon : ${Math.min(R.m, 3)} / 3`, x, y + 50, 24); },
    ou: (q, R) => q === 'dadil' ? [690, 20] : q === 'branlyx' ? [-720, -130] : [R.x, 50]
  });

  // ============================================================
  //  Chapitre 3 : La caisse. Le lourd en bas, le fragile en haut (il ferme le sac)
  // ============================================================
  TITRES.caisse = 'La caisse';
  const POIDS = { pasteque: 3, perceuse: 3, plancha: 3, charbon: 3, conserve: 2, lait: 2, bouteille: 2, oeufs: 1, chips: 1, pain: 1 }, SACS = [[-430, 'left'], [0, 'down'], [430, 'right']], de = p => pioche(Object.keys(POIDS).filter(k => POIDS[k] === p)), NB = 27;
  const listeC = () => { const P = [[3, 3, 2, 1], [3, 2, 1], [2, 2, 1], [3, 2, 2, 1]], L = []; let A = [], B = []; while (L.length < NB) { if (!A.length) A = pioche(P).slice(); if (!B.length) B = pioche(P).slice(); L.push(de((Math.random() < 0.5 ? A : B).shift())); } return L; }; // deux sacs rangés en même temps : avec trois, on s'en sort toujours
  jeu('caisse', {
    nom: 'Lidl', images: ['dlc-caisse', 'dlc-course-sac', 'dlc-choupachup', 'dlc-sucette'].concat(Object.keys(POIDS).map(t => 'dlc-course-' + t)),
    zero: a => ({ L: listeC(), i: a ? Math.floor(a.i / 9) * 9 : 0, x: -700, sac: [[], [], []], ferme: [0, 0, 0], vies: 5, vol: [], sacs: a ? a.sacs : 0 }),
    intro: [['dadil', 'Attends, attends. ELLE VA TROP VITE, LA DAME !'], ['yac6', 'Le lourd en bas, le fragile en haut. Et on finit par les œufs.'], ['branlyx', 'Et moi, je fais quoi ?'], ['yac6', 'Rien. Surtout, rien.']],
    rate: [['dadil', 'MES ŒUFS ! C\'est une omelette, mon frère !'], ['branlyx', 'Techniquement, c\'est plus facile à ranger.'], ['yac6', 'On recommence. Et personne respire.']],
    fin: R => [['dadil', `${R.sacs} sacs. Pour UN charbon.`], ['yac6', 'Pourquoi y a un kayak sur le tapis d\'à côté ?'], ['dadil', 'Il était en promo.']],
    aide: R => R.i < 5 ? `${tel() ? 'Le stick' : 'Les flèches'} <b>gauche, bas, droite</b> : choisis le sac. Jamais du lourd sur du léger ; le <b>fragile</b> ferme le sac` : R.i < 9 ? `Aucun sac ne va ? <b>${bt('attack')}</b> : Branlyx le prend (ça coûte une vie)` : '',
    pas(c, R, { d }) {
      const g = c.g, n = R.i / NB, q = R.L[R.i]; R.ferme = R.ferme.map((f, i) => { if (f > 0 && --f === 0) R.sac[i] = []; return f; }); for (const v of R.vol) { v.t++; v.x += v.vx; v.y += v.vy; v.vy += 0.9; } R.vol = R.vol.filter(v => v.t < 60); if (!q) return R.ferme.some(Boolean) ? '' : 'gagne';
      R.x += (4.4 + 4.6 * n) * diff(0.8, 1, 1.2); const part = (raison, l) => { R.vies--; son('hit'); g.shake(11); R.vol.push({ q, x: R.x, y: -150, vx: alea(-6, 10), vy: -15, t: 0 }); g.fx.text(raison, R.x, -330, '#ff5a3c'); if (l) dis(c, ...l); suite(); }, suite = () => { R.i++; R.x = -700; }; const s = SACS.findIndex(z => z[1] === sens(d));
      if (d.attack || d.special) part('POUR BRANLYX', ['branlyx', pioche(['Merci. C\'est quoi ?', 'Je le mange maintenant ?', 'J\'appuie où ?'])]);
      else if (s >= 0 && R.x > -640) {
        const b = R.sac[s], p = POIDS[q], der = b.length ? POIDS[b[b.length - 1]] : 0; if (R.ferme[s]) { son('back'); return ''; }
        if (p === 1 && !b.length) part('AU FOND DU SAC ?!', ['dadil', 'Le fragile au FOND ?! T\'es malade ?!']); else if (der && p > der) part('CRAC !', ['dadil', q === 'pasteque' ? 'La pastèque SUR le lait ?!' : 'C\'est du lourd, ça ! En BAS !']);
        else { b.push(q); son('coin', 0.6); if (p === 1) { R.ferme[s] = 46; R.sacs++; son('special', 0.5); g.fx.text('PARFAIT !', SACS[s][0], 20, '#ffd23f'); } suite(); }
      } else if (R.x > 640) part('IL EST TOMBÉ !', ['dadil', pioche(['ELLE VA TROP VITE !', 'Attrape, ATTRAPE !'])]);
      if (n > 0.4) une(c, 'k1', 'branlyx', 'T\'es stressé, là ? Tu transpires. Regardez, il transpire.'); if (n > 0.7) une(c, 'k2', 'choupachup', '… Je peux passer devant ?'); return R.vies <= 0 ? 'perdu' : '';
    },
    fond: ctx => fond(ctx, 'dlc-caisse'),
    peint(ctx, c, R) {
      const t = c.g.frame; gens(ctx, 'choupachup', -720, 150, 150, 'leche'); ombre(ctx, 575, 130, 40); toy(ctx, 'branlyx', 'idle', tour('branlyx', 'idle', t / 11), 575, 130, -1, 1); ombre(ctx, 695, 170, 42); toy(ctx, 'dadil', 'idle', tour('dadil', 'idle', t / 8), 695, 170, -1, 1.1);
      const suiv = [1, 2].map(k => R.L[R.i + k]); suiv.forEach((q, k) => { if (q) obj(ctx, 'dlc-course-' + q, R.x - 250 * (k + 1), -140, 110); }); const q = R.L[R.i]; if (q && !R.fini) { obj(ctx, 'dlc-course-' + q, R.x, -140, 140, Math.sin(t * 0.2) * 0.03); mot(ctx, ['', 'FRAGILE', 'MOYEN', 'LOURD'][POIDS[q]], R.x, -310, 30, ['', '#ff9ad0', '#ffd23f', '#9fd0ff'][POIDS[q]]); }
      SACS.forEach(([x, f], i) => { const up = R.ferme[i] ? (46 - R.ferme[i]) * 7 : 0; ombre(ctx, x, 250, 90); R.sac[i].forEach((q, k) => obj(ctx, 'dlc-course-' + q, x + (k % 2 ? 24 : -24), 92 - k * 44 - up, 96, (k % 2 ? 1 : -1) * 0.12)); obj(ctx, 'dlc-course-sac', x, 255 - up, 220); if (!R.fini) mot(ctx, { left: '◀', down: '▼', right: '▶' }[f], x, 190 - up, 50, '#fff'); });
      toy(ctx, 'yac6', 'idle', tour('yac6', 'idle', t / 11), -215, 262, 1, 1.15); for (const v of R.vol) obj(ctx, 'dlc-course-' + v.q, v.x, v.y, 110, v.t * 0.16);
    },
    dessine(ctx, c, R, x, y) { jauge(ctx, x, y, 460, R.i / NB, '#58c4d8'); vies(ctx, x, y + 26, R.vies, 5, 'dlc-course-oeufs'); },
    ou: q => q === 'dadil' ? [690, -10] : q === 'branlyx' ? [560, -40] : q === 'choupachup' ? [-700, -20] : [-215, 80]
  });

  // ============================================================
  //  Chapitre 4 : Le nez. Hac3ne voit les odeurs : il reste sur la bonne, même quand le vent tourne
  // ============================================================
  TITRES.nez = 'Le nez';
  const COUL = { savon: ['#7fc8ff', 'bleue', 'le savon'], menthe: ['#f4f0e0', 'blanche', 'la menthe'], marque: ['#54d06a', 'verte', 'l\'odeur inconnue'] }, FAUX = ['#ff9a5a', '#c79bff'], LIGNES = [40, 130, 220], LONGN = 4200;
  jeu('nez', {
    nom: 'Le Vieux-Port', musique: 'poursuite', images: ['vieux-port', 'dlc-capitaine', 'dlc-pecheur', 'dlc-savon', 'dlc-choupachup'],
    zero: a => ({ n: a ? Math.floor(a.n / 1400) * 1400 : 0, y: 130, piste: 62, P: [], ordre: [1, 0, 2], vent: 420, dv: 0, prog: 10, d: a ? a.d : 0, bons: 0 }),
    intro: [['hac3ne', 'Du savon, de la menthe… Tout est là. Laisse-moi faire.'], ['yac6', 'Tu fermes les yeux ?'], ['hac3ne', 'Je VOIS les odeurs, Yac. Chacune a sa couleur.'], ['yac6', 'Et la mienne ?'], ['hac3ne', 'Toi, c\'est tout l\'écran.']],
    rate: [['hac3ne', 'J\'ai perdu la trace. Recule. Plus loin. Encore.'], ['yac6', 'On est devant une poubelle, là.'], ['hac3ne', 'C\'est ton odeur qui couvre tout !']],
    fin: () => [['hac3ne', 'Le savon est par là. La menthe, c\'est bon, je l\'ai. Et la troisième…'], ['yac6', 'Quoi, la troisième ?'], ['hac3ne', 'Rien. Je la connais pas. Et ça, ça arrive jamais.']],
    aide(R) { const k = COUL[this.cible(R)]; return R.n % 1400 < 420 ? `Suis l'odeur <b style="color:${k[0]}">${k[1]}</b> : ${k[2]} · ${tel() ? 'le stick' : 'les flèches'} <b>haut</b> et <b>bas</b>` : ''; },
    cible: R => ['savon', 'menthe', 'marque'][Math.min(2, Math.floor(R.n / 1400))],
    pas(c, R, { h }) {
      const g = c.g, v = (h.down ? 6.4 : 0) - (h.up ? 6.4 : 0), cible = this.cible(R); R.n++; R.d += 6; R.y = clamp(R.y + v, 20, 240); R.piste -= 0.085 * diff(0.8, 1, 1.25); const k = R.n / LONGN;
      if (R.n % 1400 === 0) { R.P = []; R.piste = Math.max(R.piste, 55); son('special', 0.6); g.fx.text('NOUVELLE ODEUR', 0, -60, COUL[this.cible(R)] ? COUL[this.cible(R)][0] : '#fff'); }
      if (--R.vent <= 0) { R.vent = Math.round((300 - 110 * k) * diff(1.2, 1, 0.85)); R.dv = 60; const a = R.ordre.slice(); do R.ordre.sort(() => Math.random() - 0.5); while (R.ordre[0] === a[0]); son('whip', 0.7); g.fx.text('LE VENT TOURNE !', 200, -90, '#dff6ff'); if (Math.random() < 0.4) dis(c, ...pioche([['hac3ne', 'Ça tourne !'], ['yac6', 'C\'était pas moi, là. C\'était le vent.'], ['hac3ne', 'Bouge, bouge, bouge.']])); } if (R.dv > 0) R.dv--;
      if (--R.prog <= 0) { R.prog = 15; [COUL[cible][0], ...FAUX].forEach((col, i) => R.P.push({ x: 900, y: LIGNES[R.ordre[i]] + Math.sin(R.n * 0.02 + i * 2) * 20, col, bon: !i, s: alea(0.85, 1.15) })); }
      for (const p of R.P) { p.x -= 7.4 + 2 * k; if (!p.pris && Math.abs(p.x + 330) < 34 && Math.abs(p.y - R.y) < 42) { p.pris = 1; if (p.bon) { R.piste = Math.min(100, R.piste + 2.6); R.bons++; son('coin', 0.28); } else { R.piste -= diff(3, 4, 5); son('hit', 0.3); if (Math.random() < 0.12) dis(c, ...pioche([['hac3ne', 'Ça, c\'est une merguez.'], ['hac3ne', 'Ça, c\'est le maillot de quelqu\'un.'], ['yac6', 'Moi j\'aimais bien, celle-là.']])); } } } R.P = R.P.filter(p => p.x > -900 && !p.pris);
      if (R.n > 900) une(c, 'n1', 'capitaine', 'Cherche pas la menthe trop loin, petit. Y en a qui sont pas revenus.'); if (R.n > 2900) une(c, 'n2', 'hac3ne', 'Cette odeur-là… C\'est qui, ça ?'); return R.piste <= 0 ? 'perdu' : R.n >= LONGN ? 'gagne' : '';
    },
    fond: (ctx, R) => fond(ctx, 'vieux-port', R.d),
    peint(ctx, c, R) {
      const t = c.g.frame, cx = ((900 * 6 - R.d) % 7600 + 7600) % 7600 - 1400; if (Math.abs(cx) < 900) gens(ctx, 'capitaine', cx, 10, 160); const px = ((900 * 6 + 3600 - R.d) % 7600 + 7600) % 7600 - 1400; if (Math.abs(px) < 900) gens(ctx, 'choupachup', px, 6, 150, 'coucou');
      const L = R.P.map(p => [p.y, () => { const y = p.y - 26 + Math.sin(t * 0.07 + p.x * 0.01) * 5, r = 25 * p.s; for (const [e, col] of [[5, INK], [0, p.col]]) { ctx.fillStyle = col; for (const [a, b, q] of [[-0.7, 0.1, 0.62], [0.7, 0.1, 0.62], [0, -0.35, 0.78], [0, 0.25, 0.7]]) { ctx.beginPath(); ctx.arc(p.x + a * r, y + b * r, q * r + e, 0, TAU); ctx.fill(); } } }]);
      L.push([R.y, () => { ombre(ctx, -350, R.y, 42); toy(ctx, 'hac3ne', R.fini ? 'idle' : 'run', tour('hac3ne', R.fini ? 'idle' : 'run', t / 5), -350, R.y, 1, 1.08); }], [R.y * 0.7 + 50, () => { const y = R.y * 0.7 + 50; ombre(ctx, -560, y, 42); toy(ctx, 'yac6', R.fini ? 'idle' : 'run', tour('yac6', R.fini ? 'idle' : 'run', t / 5), -560, y, 1, 1.06); }]); L.sort((a, b) => a[0] - b[0]).forEach(l => l[1]());
      if (R.dv) { ctx.strokeStyle = `rgba(255,255,255,${R.dv / 90})`; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = 900 - (t * 30 + i * 260) % 1900, y = -200 + i * 47; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 90, y - 16, x + 190, y); ctx.stroke(); } }
    },
    dessine(ctx, c, R, x, y) { const k = COUL[this.cible(R)]; jauge(ctx, x, y, 460, R.n / LONGN, '#58c4d8'); jauge(ctx, x + 40, y + 38, 260, R.piste / 100, R.piste < 28 && R.t % 16 < 8 ? '#ff5a3c' : k[0]); mot(ctx, 'La trace', x - 156, y + 47, 21, k[0]); },
    ou: (q, R) => q === 'hac3ne' ? [-350, R.y - 180] : q === 'yac6' ? [-560, R.y * 0.7 - 130] : [250, -160]
  });
})();
