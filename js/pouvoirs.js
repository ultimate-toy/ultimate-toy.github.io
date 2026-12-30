// ============================================================
//  ULTIMATE TOY - Enchaînement, petits pouvoirs, mélanges et marque
//  1. Enchaînement : un coup rapide qui touche, puis SPÉ tout de suite : l'attaque spéciale part sans attendre la fin du coup.
//  2. Petits pouvoirs : chaque Toy (sauf Toyran) a un avantage discret, toujours actif. f.pouv : son compteur, envoyé aux invités en ligne.
//  3. Mélanges : ballon + portail, éclair + lait, chiot + pigeons, projectile + mousse, projectile + piège de toile.
//  4. Marque : trois coups de suite, et le quatrième déclenche un effet.
//  5. Série : les trois premiers coups gardent l'ennemi tout près, le quatrième l'envoie. Le rythme suit la vitesse du Toy.
//  En ligne, tout se calcule chez l'hôte : les invités ne reçoivent que les effets et f.pouv.
// ============================================================
(function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), C = UT.CHARS;
  const ennemi = (g, a, b) => a !== b && !(g.teams && a.team === b.team);
  const la = f => !f.out && !(f.respawnT > 0);

  // ---------------- 1. Enchaînement ----------------
  const RAPIDE = /^(jab[123]|ftilt|utilt|dtilt|slide|nair|fair|uair|dair)$/, FENETRE = 16, REPOS = 70;
  // un coup vient de porter : on retient quand, et sur qui
  function porte(a, v) {
    if (a.state !== 'attack' || !a.move || !RAPIDE.test(a.move.id)) return;
    a.touF = a.moveT; a.touV = v; a.touN = (a.touN || 0) + 1; a.touOK = true;
  }

  // ---------------- 5. La série ----------------
  // v.serN : coups reçus de suite, v.serA : numéro du Toy qui frappe, v.serF : image du dernier coup
  const lent = a => (1 / UT.vitCoups(a.ch.stats.vit)) * (a.golemT > 0 && !a.ch.mue ? 1.3 : 1);
  UT.Serie = {
    recul: 800, suite: 0.7, // recul minimal du 4e coup ; force des 2e et 3e coups
    compte(a, v, g, proj) {
      if (a && a !== v && a.serA === v.id) a.serN = 0; // celui qui subissait la série vient de rendre un coup
      const m = g.stage.main, bord = v.x < m.x - 10 || v.x > m.x + m.w + 10 || v.y > m.y + 30; // hors du terrain : le recul normal, pour pouvoir l'expulser
      if (!a || a === v || proj || bord || a.state !== 'attack' || !a.move || !RAPIDE.test(a.move.id) || (a.move.id === 'dair' && !v.grounded)) { v.serN = 0; return 0; }
      v.serN = v.serA === a.id && v.serN > 0 && v.serN < 4 && g.frame - v.serF <= 60 ? v.serN + 1 : 1;
      v.serA = a.id; v.serF = g.frame;
      return v.serN;
    },
    retient(a, v, dir) { // à peine poussé : il reste à portée du coup suivant
      const pres = clamp((62 - (v.x - a.x) * dir) * 11, 0, 480); // trop collés : il est écarté juste assez pour que le coup suivant porte
      if (v.grounded) { v.vx = dir * (70 + pres); v.vy = 0; return; }
      if (a.grounded) { v.vx = dir * (60 + pres * 0.5); v.vy = -140; return; }
      a.vy = Math.min(a.vy, -190); v.vy = a.vy; v.vx = a.vx * 0.9 + dir * pres * 0.4; // en l'air, ils restent ensemble
    },
    encours: f => !!(f.touOK && f.touV && f.touV.serA === f.id && f.touV.serN > 0 && f.touV.serN < 4),
    etourdi: a => Math.round(11 * lent(a)) + (a.grounded ? 10 : 16), // juste assez long pour que le coup suivant du même Toy arrive
    // ATTAQUE pendant un coup qui vient de porter : le suivant part sans attendre la fin
    continue(f, g) {
      const v = f.touV;
      if (!(f.buf.attack > 0) || !UT.Serie.encours(f) || f.moveT < f.touF + Math.max(2, Math.round(3 * lent(f)))) return false;
      if (!f.grounded) { if (!f.move.air) return false; f.startAirAttack(g); return true; }
      const dx = f.dirX(), dy = f.dirY(), id = f.move.id;
      if (dx) f.facing = dx;
      const ecart = (v.x - f.x) * f.facing;
      if (dy < 0) f.startMove('utilt', g);
      else if (dy > 0) f.startMove('dtilt', g);
      else if (v.serN === 3) f.startMove(dx ? 'ftilt' : 'jab3', g);
      else f.startMove(id === 'jab1' ? 'jab2' : 'jab1', g);
      if (ecart > 58) f.vx = f.facing * Math.min(460, (ecart - 58) * 11); // un petit pas pour rester au contact
      return true;
    }
  };
  UT.peutEnchainer = f => !!(f.touV && f.state === 'attack' && f.move && RAPIDE.test(f.move.id) && f.moveT - f.touF <= FENETRE && !(f.cd.ench > 0));
  // appelé à chaque image d'une attaque ; true = la spéciale est partie
  UT.enchaine = function (f, g) {
    if (!(f.buf.special > 0) || !UT.peutEnchainer(f) || (f.isBot && !f.botEnch)) return false;
    const V = f.vise || [0, 0], dx = f.dirX() || V[0], dy = f.dirY() || V[1];
    const id = dy < 0 ? 'uspec' : dy > 0 ? 'dspec' : dx ? 'sspec' : 'nspec';
    if (id === 'uspec' ? f.usedUpB : id === 'sspec' ? !f.grounded && f.usedSideB : f.cd[id] > 0) return false;
    const v = f.touV; f.touV = null; f.botEnch = false; f.cd.ench = REPOS;
    if (id === 'sspec') f.facing = dx;
    if (v.state === 'hitstun' || v.state === 'tumble') v.hitstun = Math.max(v.hitstun, 20); // l'ennemi reste sonné juste assez pour que la suite l'atteigne
    g.fx.ring(f.x, f.y - 60, '#ffffff', 74); g.fx.text('ENCHAÎNÉ !', f.x, f.y - 150, '#ffd23f', 26);
    UT.Audio.play('dash'); f.trail = Math.max(f.trail, 12); f.stats.ench = (f.stats.ench || 0) + 1;
    f.startMove(id, g); return true;
  };

  // ---------------- 2. Petits pouvoirs ----------------
  const NOMS = {
    elsaho: ['Débogage', 'les mauvais effets passent deux fois plus vite'],
    nasta: ['Calcium', 'plus sa jauge est pleine, plus il tape fort'],
    banane: ['Décollage', 'ses coups en l\'air font plus mal'],
    dadil: ['Insupportable', 'chaque coup vide un peu la jauge de l\'ennemi'],
    branlyx: ['Ragebait', 'une emote jouée en entier remplit un peu sa jauge'],
    mtn: ['Volière', 'un pigeon par coup réussi : ils attaquent avec sa prochaine spé'],
    yohan: ['Jamais perdu', 'il tape plus fort quand il est en train de perdre'],
    bena: ['Bras de Lutteur', 'il attrape de plus loin'],
    tyzus: ['Try-hard', 'plus son combo est long, plus il tape fort'],
    toumi: ['Sens d\'Araignée', 'ses esquives durent plus longtemps'],
    yac6: ['Gardien', 'sa garde tient presque deux fois plus longtemps'],
    ngako: ['Lancé', 'plus il court longtemps, plus son prochain coup est fort'],
    tkn: ['Légitime Défense', 'il tape plus fort juste après avoir été touché']
  };
  for (const id in NOMS) if (C[id]) C[id].pouvoir = { nom: NOMS[id][0], info: NOMS[id][1] };
  UT.nomPouvoir = c => c.pouvoir ? `<b>Pouvoir :</b> ${c.pouvoir.nom} <small class="tech">${c.pouvoir.info}</small><br>` : '';

  const PIG = { max: 5, repos: 26 }, COURSE = 55;
  // est-il derrière le meilleur de ses ennemis ? (vies d'abord, puis dégâts)
  function perd(f, g) {
    let pire = false;
    for (const e of g.fighters) if (ennemi(g, f, e) && !e.out && (e.stocks > f.stocks || (e.stocks === f.stocks && f.damage > e.damage + 15))) pire = true;
    return pire;
  }
  const P = UT.Pouvoirs = {
    // multiplie les dégâts de celui qui frappe
    force(a, v, h, g, proj) {
      if (!a || a === v) return 1;
      switch (a.charId) {
        case 'nasta': return 1 + 0.06 * clamp(a.mouvG / 100, 0, 1);
        case 'banane': return !proj && !a.grounded && a.state === 'attack' ? 1.25 : 1;
        case 'yohan': return perd(a, g) ? 1.12 : 1;
        case 'tyzus': return a.comboVictim === v && a.comboT > 0 && a.combo > 0 ? 1 + 0.03 * Math.min(4, a.combo) : 1;
        case 'ngako': return proj ? 1 : 1 + 0.3 * clamp((a.elanP || 0) / COURSE, 0, 1);
        case 'tkn': return a.lastHitBy === v && g.frame - a.lastHitT < 150 ? 1.15 : 1;
        default: if (a.ch.aide && a.ch.aide.force) return a.ch.aide.force(a, v, h, g, proj);
      }
      return 1;
    },
    // un coup vient de porter
    touche(a, v, h, g, proj, x, y, k) {
      if (!a || a === v) return;
      if (!proj) porte(a, v);
      marque(a, v, h, g);
      if (k >= 1.08) g.fx.ring(x, y, a.pal.energy, 48); // on voit que son pouvoir a servi
      switch (a.charId) {
        case 'dadil': if (v.mouvG > 0 && v.mouvG < UT.Mouv.MAX) v.mouvG = Math.max(0, v.mouvG - 5); break; // une jauge déjà pleine ne redescend pas
        case 'mtn': if (!h.volee && !h.mouv && !(a.cd.volee > 0) && (a.pouv || 0) < PIG.max) { a.pouv = (a.pouv || 0) + 1; a.cd.volee = PIG.repos; } break;
        case 'ngako': if (!proj) a.elanP = 0; break;
        default: if (a.ch.aide && a.ch.aide.touche) a.ch.aide.touche(a, v, h, g, proj);
      }
      if (v.ch.aide && v.ch.aide.subit) v.ch.aide.subit(a, v, h, g, proj);
      // le lait conduit le courant
      if (a.charId === 'elsaho' && v.laitF > g.frame && (proj ? g.projs.some(p => p.type === 'ball' && p.vfxId === 'elsaho' && p.owner === a && Math.abs(p.x - x) < 4) : a.move && /^(lourd|uspec)$/.test(a.move.id))) {
        v.laitF = 0; v.damage = Math.min(Math.max(v.damage, UT.MAX_HP - 1), v.damage + 6); v.hitstop += 10;
        g.fx.lightning(v.x - 40, v.y - 150, v.x + 10, v.y, '#8fe3ff'); g.fx.lightning(v.x + 50, v.y - 130, v.x - 10, v.y - 10, '#ffffff');
        g.fx.text('LAIT ÉLECTRIQUE !', v.x, v.y - 200, '#8ff3ff'); UT.Audio.play('beam');
      }
    },
    // à chaque image
    pas(f, g) {
      if (f.marqN && g.frame - f.marqF > MQ.oubli) f.marqN = 0;
      switch (f.charId) {
        case 'elsaho': for (const k of ['bugT', 'slowT', 'paraT', 'charmT', 'chapT', 'glisseT', 'poisonT']) if (f[k] > 1) f[k]--; if (f.blindT > 1) f.blindT--; break;
        case 'branlyx': {
          if (f.state !== 'taunt') break;
          if (f.stateT === UT.Cosmo.dur(f.emote.id) - 1 && UT.Mouv.has(f) && f.mouvG < UT.Mouv.MAX && !(f.cd.rage > 0) && g.fighters.some(e => ennemi(g, f, e) && la(e))) {
            f.cd.rage = 240; UT.Mouv.add(f, 10); g.fx.text('RAGEBAIT !', f.x, f.y - 165, '#ff7ab8', 28);
          }
          break;
        }
        case 'ngako': {
          const n = f.elanP || 0;
          f.elanP = f.state === 'run' ? Math.min(COURSE, n + 1) : f.state === 'attack' ? n : Math.max(0, n - 2);
          if (f.elanP >= COURSE) { if (n < COURSE) { g.fx.ring(f.x, f.y - 40, f.pal.energy, 60); UT.Audio.play('dash'); } f.trail = Math.max(f.trail, 3); }
          break;
        }
        case 'toumi': // il reste intouchable un peu plus longtemps et se relève plus vite
          if (f.state === 'dodge') { if (f.stateT > 14 && f.stateT <= 19) f.intangible = Math.max(f.intangible, 1); if (f.stateT === 20) f.setState('idle'); }
          else if (f.state === 'airdodge' && f.stateT > 16 && f.stateT <= 20) f.intangible = Math.max(f.intangible, 1);
          break;
        case 'yac6': if (f.state === 'guard') f.guardMeter = Math.min(100, f.guardMeter + 0.07); break;
        default: if (f.ch.aide && f.ch.aide.pas) f.ch.aide.pas(f, g);
      }
    },
    garde: v => v.charId === 'yac6' ? 0.55 : 1, // ce que la garde perd sur un coup
    // une attaque commence : la volière de Unity part avec ses spéciales
    lance(f, id, g) {
      f.touV = null;
      if (f.charId !== 'mtn' || !(f.pouv > 0) || !/spec$/.test(id)) return;
      const n = f.pouv; f.pouv = 0;
      volee(f, g, n);
      g.fx.text(n > 1 ? n + ' PIGEONS !' : 'PIGEON !', f.x, f.y - 175, f.pal.energy2, 26); UT.Audio.play('proj');
    },
    // les pigeons qui attendent derrière Unity
    dessous(ctx, f, g) {
      if (f.ch.aide && f.ch.aide.dessous) f.ch.aide.dessous(ctx, f, g);
      if (f.charId !== 'mtn' || !(f.pouv > 0)) return;
      for (let i = 0; i < Math.min(PIG.max, f.pouv); i++) {
        const [x, y] = perchoir(f, i, g.frame), fr = UT.Sprites.vfx('mtn', Math.floor((g.frame + i * 7) / 6) % 2 ? 0 : 1);
        if (fr) UT.Sprites.drawVfx(ctx, fr, x, y, 44, { flip: f.facing });
      }
    }
  };
  function volee(f, g, n) {
    for (let i = 0; i < n; i++) {
      const [x, y] = perchoir(f, i, g.frame);
      g.spawnProj({ owner: f, type: 'bird', x, y, vx: f.facing * (380 + 60 * i), vy: -260 + 70 * i, r: 17, life: 95, ghost: true, noTrail: true, suit: { v: 760, k: 42 }, color: f.pal.energy, color2: f.pal.energy2,
        h: { f: [0, 0], x: 0, y: 0, w: 0, h: 0, dmg: 0.9, kb: 150, kg: 1.5, ang: 50, volee: true } });
    }
  }
  const perchoir = (f, i, t) => [f.x - f.facing * (52 + 24 * (i % 3) + (i > 2 ? 12 : 0)), f.y - (i > 2 ? 118 : 74) - 8 * (i % 2) + Math.sin(t * 0.08 + i * 1.7) * 6];

  // ---------------- 3. Les attaques qui se mélangent ----------------
  const RONDS = new Set(['foot', 'ballon', 'coin', 'pad', 'ball', 'carton', 'web', 'chechia', 'orb', 'streak', 'touches']);
  const pres = (a, b, r) => Math.abs(a.x - b.x) < r && Math.abs(a.y - b.y) < r;
  const ok = p => !p.dead && !p.mouv && !p.aura;
  UT.melange = function (g) {
    const L = g.projs; if (L.length < 2 && !L.some(p => p.type === 'chien')) return;
    for (const a of L.slice()) {
      if (!ok(a)) continue;
      // le chiot de Branlyx oublie le combat dès qu'il voit un pigeon
      if (a.type === 'chien' && a.vfxId === 'branlyx') { chasse(a, g); continue; }
      if (a.type !== 'ecran' && a.type !== 'flaque' && a.type !== 'piege' && !(a.type === 'ball' && a.vfxId === 'elsaho')) continue;
      for (const b of L) {
        if (b === a || !ok(b) || a.dead) continue;
        // un projectile entre dans le portail d'Elsaho : il ressort de son côté, et il est à lui
        if (a.type === 'ecran') {
          const o = a.owner; if (b.owner === o || b.passe || !RONDS.has(b.type) || a.t < 12 || !la(o) || !pres(a, b, 62 + b.r)) continue;
          const c = UT.cible(g, o, o.x, o.centerY, 1600), d = c ? Math.sign(c.x - o.x) || o.facing : o.facing;
          g.fx.ring(b.x, b.y, a.color, 70); g.fx.vfx(o, 'portail', a.x, a.y + 60, 150, { bottom: true, life: 14 });
          b.x = o.x + d * 58; b.y = o.y - 64; b.vx = d * Math.max(620, Math.abs(b.vx)); b.vy = Math.min(0, b.vy) * 0.3; b.dir = d;
          b.owner = o; b.team = o.team; b.t = 0; b.passe = true; b.retour = null; b.suit = null; b.hitCD.clear(); b.px = b.x; b.py = b.y;
          g.fx.ring(b.x, b.y, a.color, 70); g.fx.text('PAR LE PORTAIL !', o.x, o.y - 165, o.pal.energy2, 28); UT.Audio.play('special');
        }
        // la boule d'énergie d'Elsaho touche une brique de lait : tout saute
        else if (a.type === 'ball') {
          if (b.type !== 'carton' || !pres(a, b, 26 + a.r + b.r)) continue;
          const o = a.owner, x = b.x, y = b.y; a.dead = b.dead = true;
          for (let i = 0; i < 4; i++) { const u = i * Math.PI / 2 + 0.6; g.fx.lightning(x, y, x + Math.cos(u) * 125, y + Math.sin(u) * 95, i % 2 ? '#ffffff' : '#8fe3ff'); }
          g.fx.vfx({ ch: { id: 'nasta' } }, 'splash', x, y, 230, { life: 24 }); g.fx.burst(x, y, '#ffffff', 1.4);
          g.fx.text('LAIT ÉLECTRIQUE !', x, y - 110, '#8ff3ff'); g.shake(8); UT.Audio.play('beam'); UT.Audio.play('splash');
          g.spawnProj({ owner: o, type: 'zone', x, y, vx: o.facing, vy: 0, r: 125, life: 7, hits: 4, fixe: true, ghost: true, noTrail: true, color: '#8fe3ff', color2: '#ffffff',
            h: { f: [0, 0], x: 0, y: 0, w: 0, h: 0, dmg: 9, kb: 420, kg: 6, ang: 60 } });
        }
        // sur la mousse de Banane Avion, ce qui roule part plus vite
        else if (a.type === 'flaque') {
          if (b.glisse || !(b.type === 'foot' || b.type === 'ballon' || b.type === 'coin') || !pres(a, b, 40 + b.r)) continue;
          b.glisse = true; b.vx = clamp(b.vx * 1.5, -2200, 2200); b.dir = Math.sign(b.vx) || b.dir; b.vy = Math.min(b.vy, -120); b.hitsLeft++;
          g.fx.vfx({ ch: { id: 'banane' } }, 'mousse', b.x, b.y, 90, { flip: b.dir, life: 16 }); g.fx.text('ÇA GLISSE !', b.x, b.y - 70, '#d9b3ff', 28); UT.Audio.play('splash');
        }
        // la toile posée par Toumi attrape les projectiles des autres
        else if (a.type === 'piege') {
          if (b.owner === a.owner || (g.teams && b.team === a.team) || a.t < (a.arme || 0) || !RONDS.has(b.type) || !pres(a, b, 34 + b.r)) continue;
          b.pop(g, 0.6); a.pop(g, 0.6); g.fx.text('ATTRAPÉ !', a.x, a.y - 80, '#ffffff', 28); UT.Audio.play('guard');
        }
      }
    }
  };
  function chasse(d, g) {
    d.leurre = null; if (d.retour && d.t >= d.retour.t) return; // il rentre à la maison
    let bd = 620, B = null;
    const vois = (x, y, prend) => { const q = Math.abs(x - d.x) + Math.abs(y - d.y) * 0.6; if (q < bd) { bd = q; B = { x, y, cy: y, prend }; } };
    for (const p of g.projs) if (p.type === 'bird' && ok(p) && p.owner !== d.owner && !(g.teams && p.team === d.team)) vois(p.x, p.y, () => { p.dead = true; });
    for (const f of g.fighters) if (f.pouv > 0 && f.charId === 'mtn' && la(f) && ennemi(g, d.owner, f)) { const [x, y] = perchoir(f, 0, g.frame); vois(x, y, () => { f.pouv--; }); }
    if (!B) return;
    d.leurre = B;
    if (!d.ditP) { d.ditP = true; g.fx.text('OH ! UN PIGEON !', d.x, d.y - 80, '#ffd23f', 28); }
    if (Math.abs(B.x - d.x) < 62 && Math.abs(B.y - d.y) < 96 && !(d.pause > 0)) {
      B.prend(); d.pause = 12; g.fx.burst(B.x, B.y, '#c9ced8', 0.8); g.fx.vfx({ ch: { id: 'mtn' } }, 'plumes', B.x, B.y, 110, { life: 26 }); UT.Audio.play('whiff');
    }
  }

  // ---------------- 4. La marque ----------------
  // trois coups de suite du même Toy marquent l'ennemi ; le quatrième déclenche un effet propre au Toy.
  // La série est perdue après un moment sans toucher, ou si l'ennemi rend un coup. v.marqN : coups comptés, v.marqA : numéro du Toy qui frappe
  const MQ = { max: 3, oubli: 210, ecart: 12, repos: 240 };
  const plus = (v, n) => { v.damage = Math.max(v.damage, Math.min(UT.MAX_HP - 1, v.damage + n)); }; // dégâts en plus, sans jamais donner le K.O.
  const sonne = (v, n) => { v.vx = v.vy = 0; v.hitstun = 0; v.dizzyT = n; v.setState('dizzy'); v.stateT = 0; };
  const EFFET = {
    elsaho: ['ÉLECTROCUTÉ !', (a, v, g) => { plus(v, 4); v.hitstop += 16; for (const d of [-1, 1]) g.fx.lightning(v.x + d * 60, v.y - 190, v.x, v.y - 20, d > 0 ? '#8fe3ff' : '#ffffff'); UT.Audio.play('beam'); }],
    nasta: ['ÉCLABOUSSÉ !', (a, v, g) => { plus(v, 3); v.slowT = Math.max(v.slowT, 120); v.laitF = g.frame + 140; g.fx.vfx(a, 'splash', v.x, v.y + 6, 210, { bottom: true, life: 26 }); UT.Audio.play('splash'); }],
    banane: ['DÉCOLLAGE !', (a, v, g) => { plus(v, 3); v.vx *= 0.3; v.vy = -1050; v.grounded = false; v.hitstun = Math.max(v.hitstun, 28); g.fx.vfx(a, 'pillar', v.x, v.y + 6, 210, { bottom: true, life: 24 }); }],
    dadil: ['IL VOIT PLUS RIEN !', (a, v) => { plus(v, 2); v.blindT = v.chapT = v.chapM = Math.max(v.chapT, 100); UT.Audio.play('whip'); }],
    branlyx: ['CROQUÉ !', (a, v, g) => { plus(v, 4); v.slowT = Math.max(v.slowT, 70); for (let i = 0; i < 3; i++) g.fx.vfx(a, 'punch', v.x - 34 + 34 * i, v.y - 40 - 26 * (i % 2), 74, { life: 16 + 5 * i }); }],
    mtn: ['VOLÉE ROYALE !', (a, v, g) => { volee(a, g, 3); }],
    yohan: ['FIMBU !', (a, v, g) => { plus(v, 2); sonne(v, 40); v.fimbuT = 40; g.fx.vfx(a, 'ring', v.x, v.y - 60, 170, { life: 18 }); }],
    bena: ['AU TAPIS !', (a, v, g) => { plus(v, 4); v.vx = 0; if (v.grounded || v.y > g.stage.main.y - 12) { v.y = Math.min(v.y, g.stage.main.y); v.vy = 0; v.setState('down'); } else { v.vy = 1000; v.setState('tumble'); } v.stateT = 0; g.fx.shock(v.x, v.y, a.pal.energy); g.shake(9); }],
    tyzus: ['LAG !', (a, v, g) => { plus(v, 2); v.hitstop += 30; g.fx.vfx(a, 'punch', v.x, v.y - 60, 120, { life: 34 }); }],
    toumi: ['LIGOTÉ !', (a, v) => { plus(v, 2); sonne(v, 44); v.toileT = 42; }],
    yac6: ['ÇA PUE !', (a, v, g) => { plus(v, 2); v.poisonT = 200; v.poisonBy = a; v.poisonC = 0; g.fx.burst(v.x, v.y - 50, '#93e01c', 1.2); g.fx.dit(a, 'C’est Elsaho !', '#d97700'); }],
    ngako: ['TURBO !', (a, v, g) => { plus(v, 3); a.hasteT = Math.max(a.hasteT, 180); a.elanP = COURSE; g.fx.ring(a.x, a.y - 50, a.pal.energy, 80); }],
    tkn: ['COUPABLE !', (a, v, g) => { plus(v, 4); sonne(v, 30); g.fx.vfx(a, 'marteau', v.x, v.y + 8, 180, { bottom: true, life: 32, flip: a.facing }); g.shake(6); }]
  };
  Object.assign(P, { EFFET, plus, sonne });
  function marque(a, v, h, g) {
    if (a.marqA === v.id) a.marqN = 0; // celui qui se faisait marquer a rendu un coup
    if (!EFFET[a.charId] || h.volee || h.doux || h.mouv || v.damage >= UT.MAX_HP || v.cd.marq > 0) return;
    if (v.marqA !== a.id) { v.marqA = a.id; v.marqN = 0; }
    if (g.frame - (v.marqF || -999) < MQ.ecart && v.marqN && !(v.serN && v.serF === g.frame)) return; // une attaque à plusieurs touches ne compte pas dix fois
    v.marqF = g.frame;
    if (v.marqN < MQ.max) {
      if (++v.marqN === MQ.max) { g.fx.ring(v.x, v.y - 60, a.pal.energy, 84); UT.Audio.play('count', 1); }
      return;
    }
    v.marqN = 0; v.cd.marq = MQ.repos; a.stats.marq = (a.stats.marq || 0) + 1;
    const [nom, f] = EFFET[a.charId];
    f(a, v, g);
    if (v.serN === 4 && v.serF === g.frame && /^(dizzy|down)$/.test(v.state)) { v.vx = a.facing * (v.toileT > 0 ? 1350 : 900); v.pousT = 24; } // sonné, mais il recule quand même
    g.fx.text(nom, v.x, v.y - 195, a.pal.energy2, 38); g.fx.ring(v.x, v.y - 60, a.pal.energy, 96); g.shake(6);
  }
})();
