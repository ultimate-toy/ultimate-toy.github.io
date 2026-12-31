// ============================================================
//  ULTIMATE TOY - Les Toys de la prochaine mise à jour
//  La Tige, Rayan Toumi (et sa forme de dragon), Hac3ne et Yac6 Senju : fiche, attaques, pouvoir, Toy Mouv, bot.
//  Ils restent verrouillés : ils n'existent que sur l'ordinateur de développement, tant que UT.DLC_PRET vaut false.
//  À la sortie : UT.DLC_PRET = true, retirer « bientot » et mettre le prix de Rayan et de Senju (Toy Coins).
// ============================================================
(function () {
  'use strict';
  UT.DLC_PRET = false;
  const ESSAI = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if (!UT.DLC_PRET && !ESSAI) return;

  const C = UT.CHARS, S = UT.Sprites, M = UT.Mouv, P = UT.Pouvoirs, H = UT.H;
  const { lance, coup, vivant, pose, libre, teleporte, clamp } = UT.Tech;
  const { H: HM, foes, solDe, rnd, INK, pop, GAIN_HURT } = M.outils;
  const NOUVEAUX = ['tige', 'rayan', 'hac3ne', 'senju'];
  const la = f => !f.out && !(f.respawnT > 0);
  const son = (n, p) => UT.Audio.play(n, p);
  // suite d'images : [[début, n° d'image], …]
  const suite = (anim, L) => t => { let i = L[0][1]; for (const [d, n] of L) if (t >= d) i = n; return [anim, i]; };
  // le sol sous un point (jamais le tronc de Yac6 Senju)
  const sol = (g, x, y, max) => g.stage.platforms.filter(p => !p.tronc && !p.pass && x > p.x && x < p.x + p.w && p.y >= y - 8 && p.y < y + (max || 1e5)).sort((a, b) => a.y - b.y)[0];
  const stop = (v, n) => { v.vx = v.vy = 0; v.hitstun = 0; v.dizzyT = n; v.setState('dizzy'); v.stateT = 0; };
  // dégâts continus d'un Toy Mouv : sans recul
  const ronge = (me, v, g, n) => {
    const d = n * g.mods.dmg; v.damage = Math.min(UT.MAX_HP, v.damage + d * UT.MAX_HP / UT.maxHpOf(v)); v.flashT = 6; v.stats.dmgTaken += d; me.stats.dmgDealt += d; v.lastHitBy = me; v.lastHitT = g.frame; M.add(v, d * GAIN_HURT);
  };
  const soigne = (f, n, g) => { n = Math.min(n, f.damage); if (n <= 0) return 0; f.damage -= n; return n; };
  // charge d'un coup qu'on garde appuyé
  const tient = me => me.isBot ? me.petK < (me.petT || 0) : me.in.special;
  // frappe lourde (js/coups-lourds.js)
  const B = (x, y, w, h, o) => Object.assign({ f: [11, 16], x, y, w, h, dmg: 9, kb: 390, kg: 8, ang: 36, fx: 'none', charge: true }, o);
  // montée commune : le même saut que les autres Toys
  const monte = (me, v) => { me.vy = v; me.grounded = false; me.y -= 2; me.vx = me.dirX() * 350; };

  const base = { style: 'boxer', noHD: true, weight: 100, jumpV: 1100, airJumpV: 1000, gravity: 2720, maxFall: 1080, fastFall: 1760, airJumps: 1, dmgMul: 1, kbMul: 1, w: 46, h: 116, special: () => ({}) };
  function ajoute(o, st, dir, pre) {
    const c = Object.assign({}, base, o, { img: dir + 'planches/' + pre + '-idle.webp', face: { img: dir + pre + '-buste.webp', rect: [0, 0, 512] }, splash: dir + pre + '-splash.webp' });
    UT.monteToy(c, st); C[c.id] = c;
    S.GRIDS[c.id] = { dir: dir + 'planches/', pre, has: S.GRIDS.tkn.has, v: 1 };
    return c;
  }
  const attaques = (c, L, info) => { for (const k in L) { L[k].id = k; L[k].hits = L[k].hits || []; c.moves[k] = L[k]; } c.techInfo = info; };
  const allonge = (c, ids, n) => { for (const k of ids) for (const h of c.moves[k].hits) { h.x += n / 2; h.w += n; } };
  UT.DESSIN = UT.DESSIN || {};
  const D = UT.DESSIN, dv = S.drawVfx, eff = (id, i) => S.vfx(id, i);

  // ============================================================
  //  LA TIGE, alias Brams
  // ============================================================
  const tige = ajoute({
    id: 'tige', name: 'La Tige', title: 'Alias Brams',
    desc: 'Tout le monde le connaît pour son rire : KRkrkrrkrrr. On l\'entend avant de le voir. Ses bras et ses jambes s\'allongent quand il se bat, et sa musique du Mali fait danser même ceux qui n\'en ont pas envie.',
    specials: { nspec: 'KRkrkrrkrrr', sspec: 'Coup de Tige', uspec: 'Grandes Jambes', dspec: 'Tige Plantée' },
    bars: { force: 3, vitesse: 4, defense: 3, saut: 4 },
    pal: { skin: '#7a4a2c', hair: '#1c1410', hairTip: '#2c201a', hairStyle: 'cap', beard: 'none', shirt: '#26242a', shirtDark: '#17161a', sleeves: 'long', pants: '#201f24', shoe: '#efe6d2', energy: '#ffd21f', energy2: '#fff3b0' }
  }, { pv: 80, vit: 85, atk: 75, def: 75, atkSpe: 90, defSpe: 75 }, 'assets/Toy/la tige/', 'brams');
  allonge(tige, ['jab1', 'jab2', 'jab3', 'ftilt'], 18);
  UT.VOIX.tige = '#2b8a1e';
  UT.VFX.tige = { punch: 3, burst: 3, terre: 4, plante: 2, proj: { rire: [1, 3.2], tige: [0, 4.4, 'spin'] } };
  // la plante : une pousse prévient, puis la grande tige jaillit
  D.plante = { devant(ctx, p) {
    const t = p.t, p1 = eff('tige', 5), p2 = eff('tige', 2), y = p.y + 40; if (!p1 || !p2) return;
    if (t < 20) { dv(ctx, p1, p.x + Math.sin(t * 1.9) * 2, y, 26 + t * 1.6, { bottom: true }); return; }
    const k = clamp((t - 20) / 5, 0, 1), f = clamp((p.life0 || 58) - t, 0, 10) / 10;
    ctx.save(); ctx.beginPath(); ctx.rect(p.x - 200, y - 400, 400, 402); ctx.clip();
    dv(ctx, p2, p.x, y + 2, 176, { bottom: true, sy: Math.max(0.03, (k < 1 ? k * 1.15 : 1 + 0.03 * Math.sin(t * 0.5)) * f), sx: 0.7 + 0.3 * k }); ctx.restore();
  } };
  // son rire chargé (il garde la touche appuyée) : une onde ronde qui part de lui et touche tout le monde autour.
  // Plus il a chargé, plus elle va loin et vite. wave : le rayon à la fin (envoyé aussi aux autres joueurs en ligne)
  const ECLAT = { arme: 8, mini: 16, charge: 40, vie: 19, plein: 18, r0: 40, r1: 260, r2: 500 };
  const rayon = p => { const u = clamp(p.t / ECLAT.plein, 0, 1); return ECLAT.r0 + ((p.wave || ECLAT.r1) - ECLAT.r0) * (1 - (1 - u) * (1 - u)); };
  function ondeRire(g, p) {
    const o = p.owner; if (!o || o.out || o.respawnT > 0 || p.t >= ECLAT.vie) { p.dead = true; return; }
    p.x = o.x; p.y = o.y - 70; p.r = rayon(p);
    if (p.t > ECLAT.plein) return;
    for (const v of g.fighters) {
      if (!foes(g, o, v) || !la(v)) continue;
      p.hitCD.set(v.id, 1e9); // l'onde touche ici, pas comme un projectile
      if (p.vus.includes(v.id) || !v.canBeHit()) continue;
      const b = v.hurtbox(); if (Math.hypot(clamp(p.x, b.x, b.x + b.w) - p.x, clamp(p.y, b.y, b.y + b.h) - p.y) > p.r) continue;
      p.vus.push(v.id); g.hitFighter(o, v, p.h, Math.sign(v.x - o.x) || o.facing, v.x, v.centerY, true);
    }
  }
  D.eclat = { devant(ctx, p) {
    const fr = eff('tige', 1); if (!fr) return;
    const R = rayon(p), s = 46 + R * 0.27, a = clamp((ECLAT.vie - p.t) / 5, 0, 1);
    for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4; dv(ctx, fr, p.x + Math.cos(w) * (R - s / 2), p.y + Math.sin(w) * (R - s / 2), s, { rot: w, alpha: a }); }
  } };
  attaques(tige, {
    nspec: { total: 50, repos: 90, keepOnLand: true, noGrav: [0, 14], kf: [[0, 'castWind'], [12, 'cast'], [36, 'cast'], [50, 'idle']],
      pose: suite('sneutral', [[0, 0], [3, 1], [12, 2], [17, 3], [22, 2], [27, 3], [32, 2], [38, 4], [45, 5]]),
      plein: ECLAT.charge, onStart(me) { me.petK = 0; },
      dessous(ctx, f, g) { tige.moves.lourd.dessous(ctx, f, g); }, // l'énergie remonte du sol pendant qu'il charge
      onFrame(me, g, f) {
        if (f === 1) pose(me);
        if (f < ECLAT.arme) { // il retient son rire
          me.petK++; if (me.petK > 8) me.vx *= 0.8;
          if (me.petK === ECLAT.arme + ECLAT.charge) { g.fx.ring(me.x, me.y - 60, '#ffffff', 110); g.shake(4); son('parry'); }
          if (f === ECLAT.arme - 1 && tient(me) && me.petK < ECLAT.arme + ECLAT.charge + 45) me.moveT = 4;
          return;
        }
        const k = clamp((me.petK - ECLAT.arme) / ECLAT.charge, 0, 1), rond = me.petK >= ECLAT.mini;
        if (f === ECLAT.arme) { me.petT = 0; me.cd.nspec = Math.round(80 + 50 * k); }
        if (f === 9) { son('rire_tige', rond ? 1 : 0.85); g.fx.dit(me, 'KRkrkrrkrrr !', '#2b8a1e'); }
        if (f !== 13 && f !== 21 && f !== 29) return;
        const h = coup(f === 29 ? 4 : 2.6, f === 29 ? 560 : 360, f === 29 ? 3 : 0, 24, { fixed: f !== 29 });
        if (rond) lance(me, g, 'eclat', 0, -70, { r: ECLAT.r0, wave: Math.round(ECLAT.r1 + (ECLAT.r2 - ECLAT.r1) * k), life: 60, fixe: true, ghost: true, noTrail: true, vus: [], tick: ondeRire, h });
        else lance(me, g, 'rire', 46, -92, { vx: me.facing * 640, r: 36, life: 27, ghost: true, noTrail: true, h });
      } },
    sspec: { total: 40, repos: 30, keepOnLand: true, noGrav: [0, 14], kf: [[0, 'castWind'], [13, 'cast'], [26, 'cast'], [40, 'idle']],
      pose: suite('sside', [[0, 0], [5, 1], [10, 2], [15, 4], [33, 5]]),
      hits: [H(13, 17, 54, -62, 84, 52, 5, 300, 5, 38)],
      onStart(me) { if (!me.grounded) me.usedSideB = true; },
      onFrame(me, g, f) {
        if (f === 1) pose(me);
        if (f !== 15) return;
        son('whip'); son('feuilles');
        if (vivant(me.baton)) return; // la tige n'est pas encore revenue
        me.baton = lance(me, g, 'tige', 62, -64, { vx: me.facing * 1080, r: 26, life: 140, ghost: true, noTrail: true, hits: 3, every: 24, h: coup(6.5, 330, 5.5, 40), retour: { t: 24, v: 960, prend: (o, g2) => { o.cd.sspec = 0; g2.fx.ring(o.x, o.y - 60, '#9cf02c', 46); } } });
      } },
    // ses jambes s'allongent et le montent très haut, il frappe, puis il replie les jambes : il finit en l'air
    uspec: { total: 46, haut: f => f.moveT < 7 ? 0 : f.moveT < 10 ? 50 : f.moveT < 28 ? 112 : 0, landLag: 10, noGrav: [1, 27], kf: [[0, 'crouch'], [5, 'rise'], [26, 'fall'], [46, 'fall']],
      pose: t => t < 4 ? ['sup', 0] : t < 7 ? ['sup', 1] : t < 10 ? ['sup', 2] : t < 16 ? ['sup', 3] : t < 23 ? ['sup', 4] : t < 28 ? ['sup', 5] : ['jump', t < 34 ? 1 : 2],
      hits: [H(6, 14, 6, -150, 76, 130, 6, 380, 5, 84, { tag: 1 }), H(17, 23, 46, -142, 100, 110, 8, 430, 8, 58, { tag: 2 })],
      onStart(me) { me.usedUpB = true; },
      onFrame(me, g, f) {
        if (f < 28) { me.vx = me.dirX() * 160; me.vy = 0; }
        if (f === 5) { son('elastique'); g.fx.dust(me.x, me.y, 0, 1); }
        if (f === 17) son('whip');
        if (f !== 28) return;
        let n = 0; while (n < 118 && libre(me, g, me.x, me.y - n - 12)) n += 12; // les pieds rejoignent la tête
        me.y -= n; me.py = me.y; me.grounded = false; me.vy = -1230; me.vx = me.dirX() * 320; me.trailPts = []; son('jump');
      } },
    dspec: { total: 42, repos: 120, keepOnLand: true, noGrav: [0, 16], kf: [[0, 'crouch'], [12, 'slam'], [30, 'slam'], [42, 'idle']],
      pose: suite('sdown', [[0, 0], [5, 1], [11, 2], [16, 3], [27, 4], [37, 5]]),
      onFrame(me, g, f) {
        if (f === 1) pose(me);
        if (f !== 13) return;
        const c = UT.cible(g, me, me.x, me.centerY, 420), x = c ? c.x : me.x + me.facing * 150, p = sol(g, x, c ? c.y : me.y);
        g.fx.vfx(me, 'terre', me.x + me.facing * 34, me.y + 6, 90, { bottom: true, life: 18 }); son('land'); son('feuilles');
        if (!p) return;
        lance(me, g, 'plante', 0, 0, { x: clamp(x, p.x + 24, p.x + p.w - 24), y: p.y - 40, r: 42, life: 58, arme: 20, fixe: true, ghost: true, noTrail: true, hits: 4,
          tick(g2, q) { if (q.t === 20) { g2.fx.vfx(q.owner, 'terre', q.x, q.y + 46, 130, { bottom: true, life: 22 }); son('boiscasse', 0.6); son('feuilles'); g2.shake(4); } if (q.t > 30) q.inerte = true; },
          h: coup(10, 560, 6.5, 86) });
      } }
  }, { nspec: 'trois vagues de rire qui repoussent ; reste appuyé : le rire part loin et vite tout autour de lui', sspec: 'la tige revient : rattrape-la pour la relancer tout de suite', uspec: 'ses jambes s\'allongent, il frappe d\'en haut', dspec: 'une tige pousse sous l\'ennemi et le lance en l\'air' });
  UT.donneLourd(tige, { nom: 'Bras Élastique', dit: 'KRkrkrrkrrr !', hits: [B(86, -72, 132, 50, { loin: 170 })], lache() { son('elastique'); son('whip'); },
    touche(a, v, g, k) { g.fx.vfx(a, 'punch', v.x, v.centerY, 120 + 60 * k, { life: 14 }); } });
  // Son bras s'allonge pour de vrai : on garde son dessin (bras tendu) et on étire seulement la manche, entre l'épaule et le bracelet.
  // Plus il a chargé, plus le bras va loin. PAS : longueur ajoutée par image, en points du dessin (deux points = un point du jeu).
  const PAS = 40, bras = [];
  function etire(n) {
    const f = S.get('tige', 'light', 1), T = S.chars.tige; if (!f || !T.anims.light) return false;
    if (bras.src !== f) {
      bras.length = 0; bras.src = f; bras.h = [112, 148];
      try { // les lignes du dessin où passe le bras (la casquette, l'épi et la chaussure ne bougent pas)
        const c = document.createElement('canvas'), q = c.getContext('2d'); c.width = 1; c.height = f.h; q.drawImage(f.c, 170, 0, 1, f.h, 0, 0, 1, f.h);
        const d = q.getImageData(0, 0, 1, f.h).data; let y0 = -1, y1 = 0; for (let y = 0; y < f.h; y++) if (d[y * 4 + 3] > 20) { if (y0 < 0) y0 = y; y1 = y + 1; }
        if (y0 > 60 && y1 - y0 < 60) bras.h = [y0, y1];
      } catch (e) { /* image protégée : valeurs par défaut */ }
    }
    for (let i = bras.length; i <= n; i++) {
      const c = document.createElement('canvas'), x = c.getContext('2d'), L = i * PAS, a = 118, b = 188, [y0, y1] = bras.h; // a : début de la manche tendue, b : juste avant le bracelet
      c.width = f.w + L; c.height = f.h; x.imageSmoothingQuality = 'high';
      x.drawImage(f.c, 0, 0, b, f.h, 0, 0, b, f.h); x.clearRect(a, y0, b - a, y1 - y0);
      x.drawImage(f.c, a, y0, b - a, y1 - y0, a, y0, b - a + L, y1 - y0); x.drawImage(f.c, b, 0, f.w - b, f.h, b + L, 0, f.w - b, f.h);
      c._big = c._huge = c; c._hdLock = true; bras.push(Object.assign({}, f, { c, hd: c, w: c.width }));
    }
    T.anims.bras = bras; return true;
  }
  const LO = tige.moves.lourd, posePoing = LO.pose, GOL = LO.go;
  LO.pose = (t, f) => {
    if (t < GOL + 2 || t >= GOL + 17) return posePoing(t, f);
    const k = f && f.petK ? clamp((f.petK - GOL) / LO.plein, 0, 1) : 0, u = t < GOL + 5 ? (t - GOL - 1) / 4 : t < GOL + 10 ? 1 : 1 - (t - GOL - 9) / 8;
    const n = Math.max(0, Math.round((100 + 340 * k) * u / PAS));
    return etire(n) ? ['bras', n] : posePoing(t, f);
  };
  tige.pouvoir = { nom: 'Élastique', info: 'ses coups de poing et de pied portent plus loin' };
  P.EFFET.tige = ['MORT DE RIRE !', (a, v) => { P.plus(v, 3); P.sonne(v, 40); v.rireT = 38; son('rire_tige', 0.7); }];
  tige.bot = (me, t, g, b) => {
    if (b.pret('dspec') && t.grounded && b.ax > 120 && b.ax < 400 && b.r < 0.014 * b.k) return 'dspec';
    if (b.pret('sspec') && !vivant(me.baton) && b.ax > 150 && b.ax < 480 && b.ay < 70 && b.r < 0.02 * b.k) return 'sspec';
    if (!b.pret('nspec') || b.r > 0.012 * b.k) return null;
    if (b.ax > 180 && b.ax < 420 && b.ay < 200) { me.petT = 14 + Math.random() * 40; return 'nspec'; } // il charge son rire
    return b.ax < 230 && b.ay < 60 ? 'nspec' : null;
  };

  // Toy Mouv : La Danse du Mali
  const DM = { danse: 34, inspire: 256, rire: 270, total: 302, pas: 12 }; // la danse dure autant que l'extrait de la chanson (5,6 s, lancé pendant l'annonce du nom)
  const dansants = (me, g) => (me.figs || []).filter(v => la(v) && v.state === 'dizzy' && v.danseT > 0);
  const mTige = {
    name: 'J\'aime ma pays', // le nom voulu par le créateur, écrit exactement comme ça
    desc: 'Il joue du djembé : les ennemis autour de lui sont forcés de danser et ne peuvent plus rien faire. Puis il éclate de rire, un énorme KRkrkrrkrrr qui les envoie très loin.',
    dir: 'assets/Toy/la tige/planches/', pre: 'brams', px: 405,
    col: ['#fff7b0', '#ffd21f', '#0d2a12', '#137a34', '#0e5f28'],
    deco(ctx, L, t, fs) { // confettis vert, jaune, rouge
      const r = rnd(61), K = ['#1fb14a', '#ffd21f', '#e3203c'];
      for (let i = 0; i < 16; i++) { const l = L[Math.floor(r() * L.length)], ph = (r() + t / 50) % 1, u = fs * 0.12; ctx.save(); ctx.translate(l.x + (r() - 0.5) * fs * 1.2, -fs * 0.9 + ph * fs * 1.9); ctx.rotate(ph * 9 + i); ctx.fillStyle = INK; ctx.fillRect(-u * 0.75, -u * 0.5, u * 1.5, u); ctx.fillStyle = K[i % 3]; ctx.fillRect(-u * 0.55, -u * 0.32, u * 1.1, u * 0.64); ctx.restore(); }
    },
    ai: (me, dx, dy) => Math.abs(dx) < 380 && Math.abs(dy) < 170,
    move: {
      total: DM.total, keepOnLand: true, noGrav: [1, DM.rire + 8], intang: [1, DM.rire + 10],
      kf: [[0, 'castWind'], [DM.danse, 'cast'], [DM.rire, 'cast'], [DM.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -120 }, { f: [11, DM.rire + 8], vx: 0, vy: 0 }],
      frame: f => f < 16 ? 0 : f < DM.inspire ? 1 + (Math.floor(f / 6) % 2) : f < DM.rire ? 4 : f < DM.total - 8 ? 5 : 3,
      hits: [HM(DM.danse, DM.danse + 5, 0, -70, 900, 480, 4, 0, 0, 0, { fixed: true, away: true, tag: 1, onHit(a, v, g) {
        if (!v.setState || !a) return; stop(v, DM.rire - DM.danse + 10); v.danseT = v.dizzyT; (a.figs = a.figs || []).push(v); g.fx.text('DANSE !', v.x, v.y - 180, '#ffd21f');
      } })],
      onFrame(me, g, f) {
        if (f === 1) me.figs = [];
        const vite = f >= 158, pas = vite ? 8 : DM.pas; // le rythme accélère sur la fin
        if (f >= 14 && f < DM.inspire && f % pas === (vite ? 6 : 2)) { // le djembé : grave, aigu, aigu
          const n = Math.floor(f / pas); son(n % 3 ? 'djembeton' : 'djembe', 0.6); g.shake(n % 3 ? 2 : 5);
          if (n % 3 === 0) { const y = solDe(me, g); for (const d of [-1, 1]) g.fx.add({ type: 'mouv', id: 'tige', i: 0, x: me.x + d * (150 + (n % 2) * 120), y: y - 26, size: 210, life: 20, flip: d }); }
        }
        const L = dansants(me, g);
        if (f === DM.danse + 8 && !L.length) { son('voix_'); g.fx.text('PERSONNE NE DANSE…', me.x, me.y - 190, '#ffffff'); me.moveT = DM.rire + 9; return; }
        if (f > DM.danse && f < DM.inspire && f % (vite ? 12 : 18) === 0) for (const v of L) { v.facing = -v.facing; ronge(me, v, g, 0.47); }
        if (f === DM.inspire) son('voix_'); // la chanson s'arrête juste avant le rire
        if (f !== DM.rire) return;
        son('rire_tige_long', 1); son('beam'); g.shake(22); g.flash = 4; g.fx.dit(me, 'KRkrkrrkrrr !!!', '#2b8a1e', 1.5);
        for (const d of [-1, 1]) g.fx.add({ type: 'mouv', id: 'tige', i: 1, x: me.x + d * 270, y: me.y - 80, size: 460, life: 30, flip: d });
        for (const v of L) { v.danseT = 0; v.dizzyT = 0; g.hitFighter(me, v, HM(0, 0, 0, 0, 0, 0, 15, 580, 7.5, 38), Math.sign(v.x - me.x) || me.facing, v.x, v.centerY, true); g.fx.add({ type: 'mouv', id: 'tige', i: 2, x: v.x, y: v.y - 60, size: 280, life: 26 }); }
      }
    },
    scene(ctx, f, g, W, H2) { // projecteurs aux trois couleurs
      const k = clamp(f.moveT / 16, 0, 1) * clamp((DM.total - f.moveT) / 14, 0, 1); if (k <= 0) return;
      ctx.fillStyle = 'rgba(14,16,20,' + (0.5 * k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H2);
      ['#1fb14a', '#ffd21f', '#e3203c'].forEach((c, i) => { const x = W * (0.2 + 0.3 * i), u = Math.sin(g.frame * 0.05 + i * 2) * W * 0.16; ctx.globalAlpha = 0.2 * k; ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - 8, 0); ctx.lineTo(x + 8, 0); ctx.lineTo(x + u + W * 0.13, H2); ctx.lineTo(x + u - W * 0.13, H2); ctx.closePath(); ctx.fill(); });
      ctx.globalAlpha = 1;
    },
    front(ctx, f, g) {
      const fr = M.fx('tige', 3), t = f.moveT; if (!fr || t < DM.danse || t > DM.rire) return;
      for (const v of g.fighters) if (v.danseT > 0 && la(v)) dv(ctx, fr, v.x, v.y - 62 + Math.sin(t * 0.26) * 5, 190 + 12 * Math.sin(t * 0.52), { rot: Math.sin(t * 0.13) * 0.18 });
    }
  };

  // ============================================================
  //  RAYAN TOUMI
  // ============================================================
  const rayan = ajoute({
    id: 'rayan', name: 'Rayan Toumi', title: 'Le Dragon de Glace',
    desc: 'Le vrai Toumi, sans son masque. Il a laissé ses anciens pouvoirs et retrouvé ceux qu\'il avait au départ : la glace et le dragon qui dort en lui.',
    specials: { nspec: 'Souffle Glacial', sspec: 'Griffe Draconique', uspec: 'Envol', dspec: 'Chute Glaciale' },
    bars: { force: 4, vitesse: 4, defense: 3, saut: 4 },
    pal: { skin: '#d79a68', hair: '#2a1a12', hairTip: '#3d281c', hairStyle: 'curly', beard: 'goatee', shirt: '#1f2f66', shirtDark: '#131d42', sleeves: 'long', pants: '#1d2747', shoe: '#eef2fa', energy: '#5fc8ff', energy2: '#e6f8ff' }
  }, { pv: 75, vit: 85, atk: 80, def: 75, atkSpe: 95, defSpe: 70 }, 'assets/Toy/rayan/', 'rayan');
  UT.VOIX.rayan = '#1b4fb0';
  UT.VFX.rayan = { punch: 3, burst: 3, griffes: 1, pic: 2, neige: 5, etoile: 3, proj: {} };
  UT.FORM_STATS.rayan_dragon = { pv: 75, vit: 95, atk: 100, def: 90, atkSpe: 115, defSpe: 85 };
  UT.FORMS.rayan_dragon = { of: 'rayan', name: 'Rayan en dragon', pal: rayan.pal, face: { img: 'assets/Toy/rayan/rayan-dragon-buste.webp', rect: [0, 0, 512] } };
  // le froid : trois coups de glace de suite gèlent l'ennemi un instant. v.givre : le froid accumulé
  function gele(v, g, n) {
    if (!v.setState || v.cd.gel > 0 || v.damage >= UT.MAX_HP || v.state === 'grabbed') return;
    v.givre = 0; v.cd.gel = 300; stop(v, n); v.gelT = n; v.froidT = n + 60;
    g.fx.text('GELÉ !', v.x, v.y - 175, '#bff0ff'); g.fx.ring(v.x, v.y - 60, '#8fdcff', 80); son('gel');
  }
  const froid = n => (a, v, g) => {
    if (!v.setState) return;
    if (g.frame - (v.givreF || -999) > 180) v.givre = 0;
    v.givreF = g.frame; v.givre = (v.givre || 0) + n; v.froidT = Math.max(v.froidT, 90); v.lourdT = Math.max(v.lourdT || 0, 45);
    if (v.givre >= 2.99) gele(v, g, 44);
  };
  // les quatre attaques ; D : version dragon (plus large, plus forte)
  function glace(dr) {
    const k = dr ? 1.3 : 1, L = (a, seq) => { const F = suite(a, seq); return (t, f) => { const q = F(t); return f && f.sprId === 'rayan_dragon' ? [a, q[1] < 2 ? 0 : 1] : q; }; };
    const GO = 12, MAXI = dr ? 96 : 74;
    return {
      nspec: { total: 38, repos: dr ? 40 : 60, keepOnLand: true, noGrav: [0, 26], kf: [[0, 'castWind'], [GO, 'cast'], [26, 'cast'], [38, 'idle']],
        pose: L('sneutral', [[0, 0], [6, 1], [10, 2], [13, 3], [17, 4], [21, 3], [28, 5]]),
        hits: [H(GO, 24, 40 + 68 * k, -82, 136 * k, 64 * k, 2 * k, 110, 0, 18, { fixed: true, every: 6, tag: 1, fx: 'none', onHit: froid(0.34) })],
        onStart(me) { me.petK = 0; },
        onFrame(me, g, f) {
          if (f === 1) pose(me);
          if (f >= GO) { me.petK++; me.vy = 0; if (me.dirX() && me.grounded) me.vx = me.dirX() * 90; }
          if (f >= GO && f <= 24 && f % 6 === 0) { if (me.petK % 24 < 13) son('froid'); g.fx.vfx(me, 'neige', 60 + 100 * k * Math.random(), -76 - 24 * Math.random(), 54, { follow: me, life: 14 }); }
          if (f === 24 && tient(me) && me.petK < MAXI) { me.moveT = GO - 1; me.hitSet = new Set(); }
        },
        dessous(ctx, f, g) { // le souffle sort de sa bouche
          const t = f.moveT; if (t < GO || t > 27) return;
          const fr = eff('rayan', 0), q = Math.min(1, f.petK / 8) * (t > 24 ? (28 - t) / 4 : 1); if (!fr) return;
          const w = 165 * k * q * (1 + 0.06 * Math.sin(g.frame * 0.9)); dv(ctx, fr, f.x + f.facing * (34 + w / 2), f.y - 84, w, { flip: f.facing, sy: 0.8 + 0.1 * Math.sin(g.frame * 1.3) });
        } },
      sspec: { total: 40, keepOnLand: true, noGrav: [0, 24], kf: [[0, 'castWind'], [8, 'dashPunch'], [26, 'dashPunch'], [40, 'idle']],
        pose: L('sside', [[0, 0], [7, 1], [11, 2], [16, 3], [21, 4], [33, 5]]),
        hits: [H(10, 13, 46, -58, 92 * k, 74 * k, 3.6 * k, 150, 0, 25, { tag: 1, fixed: true, fx: 'none', onHit: froid(0.5) }), H(15, 18, 50, -58, 96 * k, 74 * k, 3.6 * k, 150, 0, 25, { tag: 2, fixed: true, fx: 'none', onHit: froid(0.5) }), H(21, 24, 56, -58, 104 * k, 84 * k, 6 * k, 400, 7, 38, { tag: 3, fx: 'none', onHit: froid(0.7) })],
        onStart(me) { if (!me.grounded) me.usedSideB = true; },
        onFrame(me, g, f) {
          if (f === 1) pose(me);
          if (f >= 7 && f <= 21) { me.vx = me.facing * (dr ? 760 : 640); if (!me.grounded) me.vy = 0; }
          if (f === 7) { me.trail = 14; son('dash'); }
          if (f === 10 || f === 15 || f === 21) { g.fx.vfx(me, 'griffes', 62, f === 15 ? -44 : -66, (f === 21 ? 150 : 112) * k, { follow: me, life: 11 }); son('griffe'); }
        } },
      uspec: { total: 44, landLag: 10, kf: [[0, 'crouch'], [4, 'rise'], [26, 'fall'], [44, 'fall']],
        pose: L('sup', [[0, 0], [3, 1], [6, 2], [14, 3], [28, 4], [37, 5]]),
        hits: [H(4, 16, 0, -78, 110 * k, 120, 8 * k, 400, 6.5, 80, { fx: 'none', onHit: froid(1) })],
        onStart(me) { me.usedUpB = true; me.petK = 0; },
        onFrame(me, g, f) {
          if (f === 3) { monte(me, -1470); son('jump'); son('froid'); g.fx.vfx(me, 'neige', me.x, me.y - 6, 120, { life: 18 }); }
          if (f < 28 || me.grounded) return;
          // il plane tant que la touche reste appuyée
          if (me.vy > 130 && (me.in.up || me.in.jump || me.in.special) && ++me.petK < 80) { me.vy = 130; me.vx += (me.dirX() * 430 - me.vx) * 0.12; if (f >= 42) me.moveT = 28; }
        } },
      dspec: { total: 66, repos: 45, keepOnLand: true, kf: [[0, 'crouch'], [9, 'slamAir'], [46, 'slam'], [66, 'idle']],
        pose: L('sdown', [[0, 0], [5, 1], [10, 2], [46, 3], [54, 4], [61, 5]]),
        hits: [H(11, 45, 14, -24, 76 * k, 84, 6 * k, 340, 5, 40, { tag: 1, fx: 'none', onHit: froid(0.6) }), H(47, 52, 0, -34, 230 * k, 96, 8.5 * k, 430, 7.5, 74, { tag: 2, away: true, fx: 'none', onHit: froid(1) })],
        onFrame(me, g, f) {
          if (f === 1) { me.vx *= 0.3; me.vy = me.grounded ? -980 : -330; me.grounded = false; me.y -= 2; }
          if (f >= 10 && f < 45) {
            me.vy = 1450; me.vx = me.facing * 150;
            if (f === 10) { son('dash'); me.trail = 20; }
          }
          if (f > 11 && f < 46 && me.grounded) me.moveT = f = 46;
          if (f !== 46) return;
          if (!me.grounded) { me.move = null; me.setState('air'); return; } // rien touché : il reprend la main
          me.vx = 0; g.shake(9); son('land'); son('glacecasse');
          for (const [dx, s] of [[-54, 118], [54, 118], [-112, 84], [112, 84]]) { const p = sol(g, me.x + dx * k, me.y - 10, 30); if (p) g.fx.vfx(me, 'pic', me.x + dx * k, me.y + 8, s * k, { bottom: true, life: 26, mode: 'pousse' }); }
        } }
    };
  }
  attaques(rayan, glace(false), { nspec: 'garde la touche enfoncée : le souffle continue et gèle petit à petit', sspec: 'il fonce, trois coups de griffes', uspec: 'garde la touche enfoncée pour planer', dspec: 'il plonge, des pics de glace sortent du sol' });
  rayan.golem = glace(true); for (const k in rayan.golem) { rayan.golem[k].id = k; }
  UT.donneLourd(rayan, { nom: 'Poing de Glace', dit: 'RESTE FROID !', hits: [B(62, -58, 90, 56)], touche(a, v, g, k) { froid(1 + k)(a, v, g); } });
  rayan.pouvoir = { nom: 'Sang-froid', info: 'trois coups de glace de suite gèlent l\'ennemi un instant' };
  P.EFFET.rayan = ['COUP DE FROID !', (a, v, g) => { P.plus(v, 3); v.cd.gel = 0; gele(v, g, 40); }];
  const DR = { monte: 20, forme: 80, total: 104, dure: 720 };
  rayan.mue = { nom: 'DRAGON', col: '#5fc8ff', dure: DR.dure, fin(f, g) {
    f.cd.nspec = f.cd.dspec = 0; f.formStats = f.spdMul = f.sprId = f.portraitId = undefined;
    if (!g) return; g.fx.vfx(f, 'etoile', f.x, f.y - 60, 170, { life: 20 }); g.fx.burst(f.x, f.y - 60, '#bff0ff', 1.3); son('glacecasse');
  } };
  rayan.aide = { touche(a, v, h) { son('glace', h.spe || h.charge ? 0.9 : 0.5); }, pas(f) { // en dragon, il plane quand il garde le saut appuyé
    if (f.golemT > 0 && f.state === 'air' && f.vy > 190 && !f.fastFall && f.in && (f.in.jump || f.in.up)) f.vy = 190;
  } };
  rayan.bot = (me, t, g, b) => {
    if (b.pret('nspec') && b.ax > 60 && b.ax < 165 && b.ay < 45 && b.r < 0.02 * b.k) { me.petT = 12 + Math.random() * 26; return 'nspec'; }
    if (b.ax > 120 && b.ax < 260 && b.ay < 60 && b.r < 0.016 * b.k) return 'sspec';
    const m = g.stage.main;
    return b.pret('dspec') && b.ax < 80 && b.dy > 60 && !me.grounded && me.x > m.x + 40 && me.x < m.x + m.w - 40 && b.r < 0.05 * b.k ? 'dspec' : null;
  };
  const mRayan = {
    name: 'L\'Éveil du Dragon',
    desc: 'Le dragon qui dort en lui se réveille : pendant 12 secondes, il a des ailes, des griffes et une queue. Il tape plus fort, encaisse mieux, et il plane quand il garde le saut appuyé.',
    dir: 'assets/Toy/rayan/planches/', pre: 'rayan', px: 405, sansPoses: true, forme: ['rayan_dragon', 'rayan', 'rayan-dragon'],
    col: ['#f2fcff', '#5fc8ff', '#0a1a46', '#12306e', '#1d4a9c'],
    deco(ctx, L, t, fs) { // éclats de glace autour des lettres
      const r = rnd(83);
      for (let i = 0; i < 12; i++) { const l = L[Math.floor(r() * L.length)], ph = (r() + t / 44) % 1, s = fs * (0.1 + r() * 0.1) * Math.sin(ph * Math.PI); ctx.save(); ctx.translate(l.x + (r() - 0.5) * fs * 1.3, (r() - 0.5) * fs * 1.9 - ph * fs * 0.3); ctx.rotate(i + ph * 2); ctx.beginPath(); ctx.moveTo(0, -s * 1.4); ctx.lineTo(s * 0.55, 0); ctx.lineTo(0, s * 1.4); ctx.lineTo(-s * 0.55, 0); ctx.closePath(); ctx.lineWidth = s * 0.4; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = i % 2 ? '#ffffff' : '#7fd8ff'; ctx.fill(); ctx.restore(); }
    },
    ai: (me, dx, dy) => Math.abs(dx) < 520 && Math.abs(dy) < 260,
    move: {
      total: DR.total, keepOnLand: true, noGrav: [1, DR.forme], intang: [1, DR.total], kf: [[0, 'castWind'], [DR.monte, 'cast'], [DR.forme, 'cast'], [DR.total, 'idle']],
      vel: [{ f: [1, 12], vx: 0, vy: -110 }, { f: [13, DR.forme], vx: 0, vy: 0 }],
      frame: () => 0, pose: f => ['transfo', clamp(Math.floor((f - 10) / 10), 0, 7)],
      hits: [HM(DR.forme, DR.forme + 5, 0, -70, 740, 300, 13, 570, 5, 55, { tag: 1, away: true, onHit: froid(2) })],
      onFrame(me, g, f) {
        const y = solDe(me, g);
        if (f === 8) { son('dragon', 0.7); g.shake(8); }
        if (f > 18 && f < DR.forme && f % 10 === 0) { son(f % 20 ? 'glace' : 'froid', 0.8); g.fx.vfx(me, 'neige', me.x + (Math.random() - 0.5) * 150, me.y - 30 - Math.random() * 90, 90, { life: 22 }); }
        if (f === 44) son('gel');
        if (f !== DR.forme) return;
        me.golemT = DR.dure; me.formStats = UT.FORM_STATS.rayan_dragon; me.spdMul = 1.1; me.cd.nspec = me.cd.dspec = 0;
        if (S.chars.rayan_dragon) me.sprId = 'rayan_dragon';
        if (UT.Assets.hd.rayan_dragon) me.portraitId = 'rayan_dragon';
        g.flash = 6; g.shake(22); son('dragon'); son('glacecasse'); g.fx.shock(me.x, y, '#8fdcff'); g.fx.add({ type: 'mouv', id: 'rayan', i: 1, x: me.x, y: me.y - 60, size: 380, life: 30 });
        for (const d of [-1, 1]) g.fx.add({ type: 'mouv', id: 'rayan', i: 2, x: me.x + d * 235, y: y - 46, size: 280, life: 28, flip: -d });
      }
    },
    scene(ctx, f, g, W, H2) {
      const k = clamp(f.moveT / 18, 0, 1) * clamp((DR.total - f.moveT) / 14, 0, 1); if (k <= 0) return;
      ctx.fillStyle = 'rgba(8,18,52,' + (0.55 * k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H2);
      const r = rnd(17), u = H2 / 130; ctx.fillStyle = '#e6f8ff'; ctx.globalAlpha = 0.8 * k; // la neige tombe
      for (let i = 0; i < 40; i++) { const x = r() * W, v = 1 + r(), y = (r() * H2 + g.frame * v * u) % H2; ctx.beginPath(); ctx.arc(x + Math.sin(g.frame * 0.04 + i) * u * 4, y, u * (0.4 + r() * 0.5), 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    },
    back(ctx, f) { // la tête du dragon apparaît derrière lui
      const t = f.moveT - 24, fr = M.fx('rayan', 0); if (!fr || t < 0 || t > DR.forme - 22) return;
      const n = DR.forme - 22; dv(ctx, fr, f.x + f.facing * 26, f.y - 268 - t * 0.5, 400 * pop(t, n), { flip: f.facing, rot: Math.sin(t * 0.7) * 0.02, alpha: 0.95 });
    }
  };

  // ============================================================
  //  HAC3NE
  // ============================================================
  const hac3ne = ajoute({
    id: 'hac3ne', name: 'Hac3ne', title: 'Maison ABH',
    desc: 'Le patron de la Maison ABH, sa maison de parfums. Il a toujours ses flacons à la ceinture : un pour soigner ses potes, un pour ralentir les autres, et un rouge que personne ne devrait toucher.',
    specials: { nspec: 'Vanilla Powdery Elixir', sspec: 'LM Imagique', uspec: 'Vaporisateur', dspec: 'Bakkarat Rouge 540' },
    bars: { force: 3, vitesse: 4, defense: 3, saut: 3 },
    pal: { skin: '#d8965e', hair: '#1f1612', hairTip: '#33251d', hairStyle: 'curly', beard: 'goatee', shirt: '#232126', shirtDark: '#141317', sleeves: 'short', pants: '#4a4a50', shoe: '#f0f0f4', energy: '#ff5a6e', energy2: '#ffe3dc' }
  }, { pv: 80, vit: 90, atk: 70, def: 75, atkSpe: 90, defSpe: 75 }, 'assets/Toy/hac3ne/', 'hac3ne');
  UT.VOIX.hac3ne = '#b3122c';
  UT.VFX.hac3ne = { punch: 2, burst: 2, soin: 1, bleu: 3, eclat: 2, jet: 5, proj: { flacon: [0, 4, 'tumble'], spray: [5, 3] } };
  D.nappe = { fond(ctx, p) { // le nuage bleu au sol
    const fr = eff('hac3ne', 3); if (!fr) return; const k = clamp(p.t / 8, 0.2, 1), a = clamp((200 - p.t) / 24, 0, 1);
    dv(ctx, fr, p.x, p.y + 30, 180 * k, { bottom: true, sy: 0.72 + 0.05 * Math.sin(p.t * 0.12), sx: 1 + 0.04 * Math.sin(p.t * 0.09), alpha: 0.9 * a });
  } };
  const ralentit = (a, v) => { if (!v.setState) return; v.lourdT = Math.max(v.lourdT || 0, 90); v.froidT = Math.max(v.froidT, 90); };
  function empoisonne(a, v, g, muet) {
    if (!v.setState || !la(v)) return;
    if (!(v.poisonT > 0) && !muet) { g.fx.text('INTOXIQUÉ !', v.x, v.y - 180, '#ff5a6e'); son('bulles'); }
    v.poisonT = 200; v.poisonBy = a; v.poisonC = 1;
  }
  const nappe = (me, g, x, y) => { const p = sol(g, x, y - 30, 90); if (p) lance(me, g, 'nappe', 0, 0, { x, y: p.y - 26, r: 66, life: 200, fixe: true, ghost: true, noTrail: true, aura: ralentit, h: coup(0, 0, 0, 0) }); };
  attaques(hac3ne, {
    // un appui : un coup de spray ; touche gardée : il continue. Le nuage soigne ses alliés, et lui un petit peu
    nspec: { total: 36, repos: 50, keepOnLand: true, noGrav: [0, 20], kf: [[0, 'castWind'], [12, 'cast'], [26, 'cast'], [36, 'idle']],
      pose: suite('sneutral', [[0, 0], [5, 1], [10, 2], [14, 3], [19, 4], [26, 5]]),
      onStart(me) { me.petK = 0; },
      onFrame(me, g, f) {
        if (f === 1) pose(me);
        if (f >= 12) me.petK++;
        if (f === 14) {
          son('spray'); lance(me, g, 'spray', 76, -72, { vx: me.facing * 320, r: 38, life: 22, ghost: true, noTrail: true, h: coup(2.4, 190, 0, 24, { fixed: true }), color: '#fff3d8', color2: '#ffffff' });
          const soin = (v, n) => { const q = soigne(v, n, g); if (q > 0) { g.fx.text('+' + Math.ceil(q), v.x, v.y - 140, '#5dff8a'); g.fx.vfx(me, 'soin', v.x, v.y - 62, v === me ? 92 : 130, { life: 20 }); } };
          for (const v of g.fighters) if (v !== me && la(v) && g.teams && v.team === me.team && Math.abs(v.x - me.x) < 260 && Math.abs(v.y - me.y) < 150) soin(v, 5);
          if (me.damage > 0 && !(me.cd.vanille > 0)) { soin(me, 1.5); me.cd.vanille = 20; }
        }
        if (f === 25 && (me.isBot ? me.petK < (me.petT || 0) : me.in.special) && me.petK < 84) me.moveT = 11;
        if (f === 26 && me.petK > 30) me.cd.nspec = 130; // plus il en met, plus le flacon met de temps à se remplir
      } },
    sspec: { total: 38, repos: 70, keepOnLand: true, noGrav: [0, 14], kf: [[0, 'castWind'], [14, 'cast'], [26, 'cast'], [38, 'idle']],
      pose: suite('sside', [[0, 0], [4, 1], [9, 2], [14, 3], [21, 4], [32, 5]]),
      onStart(me) { if (!me.grounded) me.usedSideB = true; },
      onFrame(me, g, f) {
        if (f === 1) pose(me);
        if (f !== 14) return;
        const casse = (g2, p) => { g2.fx.vfx(me, 'eclat', p.x, p.y, 130, { life: 18 }); son('verre'); nappe(me, g2, p.x, p.y); };
        lance(me, g, 'flacon', 52, -78, { vx: me.facing * 820, vy: -300, grav: 1250, r: 21, pied: 18, life: 100, rebond: 1, auRebond(g2, p) { casse(g2, p); p.dead = true; },
          h: coup(7.5, 330, 5.5, 42, { onHit(a, v, g2) { ralentit(a, v); casse(g2, { x: v.x, y: v.y - 40 }); } }), color: '#5fc8ff', color2: '#e0f6ff' }); son('whip', 0.5); son('flacon', 0.6);
      } },
    uspec: { total: 42, landLag: 10, kf: [[0, 'crouch'], [3, 'rise'], [26, 'fall'], [42, 'fall']],
      pose: suite('sup', [[0, 0], [2, 1], [4, 2], [12, 3], [24, 4], [32, 5]]),
      hits: [H(3, 9, 0, -14, 120, 74, 6, 360, 6, 80, { tag: 1, fx: 'none' }), H(6, 18, 0, -84, 78, 96, 4, 330, 5, 82, { tag: 1, fx: 'none' })],
      onStart(me) { me.usedUpB = true; },
      onFrame(me, g, f) {
        if (f === 3) { monte(me, -1500); son('jump'); son('jet'); g.fx.vfx(me, 'eclat', me.x, me.y - 10, 150, { life: 18 }); }
        if (f > 3 && f < 18 && f % 4 === 0) g.fx.vfx(me, f % 8 ? 'bleu' : 'soin', me.x, me.y + 16, 74, { life: 16 });
      } },
    dspec: { total: 38, repos: 420, keepOnLand: true, noGrav: [0, 20], kf: [[0, 'crouch'], [12, 'counterP'], [28, 'counterP'], [38, 'idle']],
      pose: suite('sdown', [[0, 0], [5, 1], [10, 2], [16, 3], [21, 4], [32, 5]]),
      hits: [H(21, 26, 0, -60, 150, 130, 5, 320, 5, 55, { away: true, fx: 'none' })],
      onFrame(me, g, f) {
        if (f === 1) pose(me);
        if (f === 10 || f === 16) son('spray');
        if (f === 21) { me.parfT = 300; g.fx.burst(me.x, me.y - 60, '#ff3b50', 1.4); g.fx.ring(me.x, me.y - 60, '#ff5a6e', 90); son('jet', 0.6); g.fx.dit(me, 'Ça sent la Maison ABH.', '#b3122c'); }
      } }
  }, { nspec: 'soigne ses alliés, et lui un peu ; garde la touche enfoncée pour continuer', sspec: 'le flacon se casse et laisse un nuage qui ralentit', uspec: 'le jet du flacon le pousse en l\'air', dspec: 'pendant 5 s, qui le touche ou se fait toucher est empoisonné' });
  UT.donneLourd(hac3ne, { nom: 'Le Grand Flacon', dit: 'CADEAU DE LA MAISON !', hits: [B(66, -60, 92, 60)] });
  hac3ne.pouvoir = { nom: 'Sillage', info: 'il tape un peu plus fort les ennemis ralentis ou empoisonnés' };
  hac3ne.aide = {
    force: (a, v) => v.poisonT > 0 || v.froidT > 0 ? 1.08 : 1,
    touche(a, v, h, g, proj) { if (h.charge) son('flacon', 1); if (a.parfT > 0 && !proj && foes(g, a, v)) empoisonne(a, v, g); },
    subit(a, v, h, g, proj) { if (v.parfT > 0 && !proj && a !== v && foes(g, v, a)) empoisonne(v, a, g); },
    pas(f, g) { if (f.parfT > 0 && la(f) && g.frame % 6 === 0) for (const v of g.fighters) if (v !== f && la(v) && foes(g, f, v) && v.canBeHit() && Math.abs(v.x - f.x) < 58 && Math.abs(v.y - f.y) < 90 && !(v.poisonT > 60)) empoisonne(f, v, g); },
    dessous(ctx, f, g) { if (!(f.parfT > 0)) return; const fr = eff('hac3ne', 4); if (fr) dv(ctx, fr, f.x, f.y - 60, 172 + 8 * Math.sin(g.frame * 0.14), { rot: g.frame * 0.045, alpha: 0.85 * Math.min(1, f.parfT / 40) }); }
  };
  P.EFFET.hac3ne = ['ENTÊTANT !', (a, v, g) => { P.plus(v, 2); P.sonne(v, 34); empoisonne(a, v, g, true); }];
  hac3ne.bot = (me, t, g, b) => {
    if (b.pret('dspec') && !(me.parfT > 0) && b.ax > 110 && b.ax < 320 && b.r < 0.02 * b.k) return 'dspec';
    if (b.pret('sspec') && b.ax > 170 && b.ax < 460 && b.ay < 90 && b.r < 0.018 * b.k) return 'sspec';
    const ami = g.teams && g.fighters.some(v => v !== me && la(v) && v.team === me.team && v.damage > 20 && Math.abs(v.x - me.x) < 230 && Math.abs(v.y - me.y) < 120);
    if (b.pret('nspec') && (ami || (me.damage > 25 && b.ax > 300)) && b.r < 0.02 * b.k) { me.petT = 30 + Math.random() * 50; return 'nspec'; }
    return null;
  };
  const TO = { lance: 48, casse: 64, saute: 312, total: 340 }; // l'explosion tombe à la fin de sa phrase chantée (6,4 s, lancée pendant l'annonce du nom)
  const mHac = {
    name: 'Tourment Olfactif',
    desc: 'Il jette ses trois parfums d\'un coup. Le mélange est atroce : un nuage attire les ennemis, les ralentit et les empoisonne, puis il explose.',
    dir: 'assets/Toy/hac3ne/planches/', pre: 'hac3ne', px: 405,
    col: ['#fff4ea', '#ff8a94', '#3a0713', '#a3102c', '#7a0a20'],
    deco(ctx, L, t, fs) { // gouttes blanches, bleues et rouges
      const r = rnd(37), K = ['#ffffff', '#5fc8ff', '#ff3b50'];
      for (let i = 0; i < 13; i++) { const l = L[Math.floor(r() * L.length)], ph = (r() + t / 48) % 1, s = fs * (0.07 + r() * 0.05) * Math.min(1, ph * 6, (1 - ph) * 4); ctx.beginPath(); ctx.arc(l.x + (r() - 0.5) * fs * 1.2 + Math.sin(ph * 6 + i) * fs * 0.14, fs * 0.9 - ph * fs * 1.9, s, 0, 7); ctx.lineWidth = s * 0.7; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = K[i % 3]; ctx.fill(); }
    },
    ai: (me, dx, dy) => Math.abs(dx) > 60 && Math.abs(dx) < 620 && Math.abs(dy) < 200,
    move: {
      total: TO.total, keepOnLand: true, noGrav: [1, TO.saute + 4], intang: [1, TO.saute + 6], kf: [[0, 'castWind'], [TO.lance, 'cast'], [TO.saute, 'cast'], [TO.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -150 }, { f: [11, TO.saute + 4], vx: 0, vy: 0 }], hits: [],
      frame: f => f < 14 ? 0 : f < 36 ? 1 : f < TO.lance - 4 ? 2 : f < TO.casse + 4 ? 3 : f < TO.saute - 6 ? 4 : 5,
      onFrame(me, g, f) {
        if (f === 16 || f === 22 || f === 28) son('flacon');
        if (f === TO.lance) {
          const c = UT.cible(g, me, me.x, me.centerY, 700), m = g.stage.main; let x = c ? c.x : me.x + me.facing * 300;
          if (c) me.facing = Math.sign(c.x - me.x) || me.facing; x = clamp(x, m.x + 60, m.x + m.w - 60);
          const y = c ? clamp(c.y, m.y - 420, m.y) : Math.min(me.y, m.y); son('whip');
          lance(me, g, 'cocktail', 0, 0, { x, y: y - 70, r: 10, life: TO.saute - TO.lance + 34, inerte: true, fixe: true, ghost: true, noTrail: true, tick(g2, p) {
            const T = p.t + TO.lance, o = p.owner; if (T >= TO.saute) { if (T === TO.saute) finir(o, g2, p); return; }
            if (T === TO.casse) { son('verre'); son('jet'); g2.shake(12); }
            if (T < TO.casse) return;
            if (T === TO.casse + 40 && !p.pris) { p.t = TO.saute - 14 - TO.lance; if (o && o.move && o.move.id === 'mouv') o.moveT = TO.saute - 15; son('voix_'); return; } // personne dans le nuage : on n'attend pas la fin
            for (const v of g2.fighters) {
              if (!la(v) || v === o || !foes(g2, o, v) || !v.canBeHit() || v.setState === undefined) continue; const dx = p.x - v.x, dy = p.y + 40 - v.y;
              if (Math.abs(dx) > 270 || Math.abs(dy) > 220) continue;
              p.pris = true; ralentit(o, v); if (!(v.poisonT > 100)) empoisonne(o, v, g2);
              v.vx += clamp(dx, -120, 120) * 0.55; v.vy += clamp(dy, -120, 120) * 0.45; // aspiré vers le milieu
              if ((T - TO.casse) % 13 === 4) { if (v.state !== 'dizzy') { v.hitstun = 16; v.move = null; v.setState('hitstun'); } ronge(o, v, g2, 0.18); if ((T - TO.casse) % 26 === 4) son('bulles'); }
            }
          } });
        }
        if (f === TO.saute - 6) g.fx.dit(me, 'Maison ABH.', '#b3122c', 1.2);
      }
    },
    scene(ctx, f, g, W, H2) { const k = clamp(f.moveT / 16, 0, 1) * clamp((TO.total - f.moveT) / 14, 0, 1); if (k > 0) { ctx.fillStyle = 'rgba(44,8,24,' + (0.5 * k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H2); } }
  };
  function finir(o, g, p) {
    son('ko'); son('verre'); g.shake(22); g.flash = 4; g.fx.add({ type: 'mouv', id: 'hac3ne', i: 2, x: p.x, y: p.y - 20, size: 520, life: 32 });
    for (const v of g.fighters) if (la(v) && v !== o && foes(g, o, v) && v.canBeHit() && Math.abs(v.x - p.x) < 270 && Math.abs(v.y - 50 - p.y) < 230) g.hitFighter(o, v, HM(0, 0, 0, 0, 0, 0, 16, 560, 7.5, 56), Math.sign(v.x - p.x) || o.facing, v.x, v.centerY, true);
  }
  D.cocktail = { devant(ctx, p) {
    const T = p.t + TO.lance, o = p.owner; if (T >= TO.saute) return;
    if (T < TO.casse) { const k = clamp(p.t / (TO.casse - TO.lance), 0, 1), fr = eff('hac3ne', 0); if (fr && o) for (let i = 0; i < 3; i++) dv(ctx, fr, o.x + (p.x - o.x) * k + (i - 1) * 46 * k, o.y - 90 + (p.y - o.y + 90) * k - Math.sin(k * Math.PI) * (130 + 50 * i), 76, { rot: (k * 9 + i) * o.facing, flip: o.facing }); return; }
    const t = T - TO.casse, k = Math.min(1, t / 10), a = M.fx('hac3ne', 3), b = M.fx('hac3ne', 1), c = M.fx('hac3ne', 0);
    if (a) dv(ctx, a, p.x, p.y, 460 * k, { sx: Math.cos(t * 0.24) > 0 ? 1 : -1, sy: 1 + 0.06 * Math.sin(t * 0.4), alpha: 0.85 });
    if (b) dv(ctx, b, p.x, p.y - 10 + 6 * Math.sin(t * 0.2), 330 * k * (1 + 0.05 * Math.sin(t * 0.5)), { rot: Math.sin(t * 0.16) * 0.12 });
    if (c && t < 16) dv(ctx, c, p.x, p.y + 10, 300 * Math.min(1, 0.5 + t / 6), { alpha: 1 - t / 16 });
  } };

  // ============================================================
  //  YAC6 SENJU
  // ============================================================
  const senju = ajoute({
    id: 'senju', name: 'Yac6 Senju', title: 'Le Maître du Bois',
    desc: 'Yac6 a vaincu sa maladie du pet. Débarrassé d\'elle, il a retrouvé son vrai pouvoir, celui d\'avant : le Mokuton. Le bois lui obéit, et les arbres poussent là où il frappe.',
    specials: { nspec: 'Clone de Bois', sspec: 'Racines Traçantes', uspec: 'Pilier', dspec: 'Substitution' },
    bars: { force: 3, vitesse: 3, defense: 4, saut: 3 },
    pal: { skin: '#e0a066', hair: '#1c1a1c', hairTip: '#2e2a2c', hairStyle: 'afro', beard: 'goatee', shirt: '#c81e1e', shirtDark: '#8c1212', sleeves: 'long', pants: '#232124', shoe: '#2a2a2c', energy: '#8fd42a', energy2: '#eaffc0' }
  }, { pv: 85, vit: 75, atk: 70, def: 85, atkSpe: 90, defSpe: 75 }, 'assets/Toy/yac6 senju/', 'senju');
  UT.VOIX.senju = '#8a4a14';
  UT.VFX.senju = { punch: 4, burst: 4, feuilles: 5, cage: 2, buche: 0, eclat: 4, ronde: 'ronde-feuilles', casse: 'arbre-casse', proj: {} };
  S.PLUS.senju = 1;
  for (const n of ['graine', 'pousse', 'arbuste', 'petit-arbre', 'arbre-casse', 'ronde-feuilles']) { const im = new Image(); im.onload = () => S.ajouteEffet(n, im); im.src = 'assets/effets/' + n + '.webp'; }

  // ----- Les Graines : ses coups en plantent, elles poussent toutes seules, ses autres attaques s'en servent -----
  const AGE = [150, 330, 560]; // graine, pousse, arbuste, petit arbre
  const age = p => { let i = 0; while (i < 3 && p.t >= AGE[i]) i++; return i; };
  const graines = (me, g) => g.projs.filter(p => p.type === 'graine' && p.owner === me && !p.dead);
  D.graine = { fond(ctx, p) {
    const i = age(p), fr = S.vfx('senju', ['graine', 'pousse', 'arbuste', 'petit-arbre'][i]); if (!fr) return;
    const s = [34, 50, 88, 142][i], d = p.t - (i ? AGE[i - 1] : 0), k = d < 10 ? 0.75 + 0.45 * Math.sin(Math.min(1, d / 10) * Math.PI * 0.75) : 1;
    dv(ctx, fr, p.x, p.y + 12, s * k, { bottom: true, sx: 1 + 0.02 * Math.sin(p.t * 0.07), alpha: clamp((1500 - p.t) / 40, 0, 1) });
  } };
  function plante(me, g, x, y) {
    const p = sol(g, x, y - 20, 60); if (!p || p.y > g.stage.main.y + 5) return;
    const L = graines(me, g); if (L.some(q => Math.abs(q.x - x) < 90)) return;
    if (L.length >= 3) L.sort((a, b) => b.t - a.t)[2].dead = true;
    lance(me, g, 'graine', 0, 0, { x: clamp(x, p.x + 20, p.x + p.w - 20), y: p.y - 10, r: 12, life: 1500, inerte: true, fixe: true, ghost: true, noTrail: true, tick(g2, q) { if (q.owner.out) q.dead = true; else if (AGE.includes(q.t)) g2.fx.dust(q.x, q.y + 10, 0, 0.5, '#8a5a30'); } });
  }
  // l'arbre éclate : plus il a poussé, plus ça fait mal
  function eclate(me, g, q, mouv) {
    const i = age(q); q.dead = true; if (!i) return;
    g.fx.vfx(me, 'casse', q.x, q.y + 16, 90 + 42 * i, { bottom: true, life: 24 }); son('boiscasse', 0.6 + 0.15 * i); g.shake(3 + 2 * i);
    lance(me, g, 'zone', 0, 0, { x: q.x, y: q.y - 24 - 12 * i, r: 34 + 16 * i, life: 6, hits: 4, fixe: true, ghost: true, noTrail: true, h: coup(2 + 2 * i, 300 + 60 * i, 5, 78, { spe: true, mouv }) });
  }
  const enracine = (a, v, g) => {
    if (!v.setState) return; stop(v, 40); g.fx.vfx(a, 'cage', v.x, v.y - 44, 118, { life: 40, op: 0.95 }); g.fx.text('ENRACINÉ !', v.x, v.y - 170, '#d9ff9a');
  };

  // ----- Le clone : il marche, il frappe une fois, il redevient une bûche -----
  // p.wave : 0 il marche, 1 il arme, 2 il frappe, 3 il se fend, 4 la bûche
  D.clone = { devant(ctx, p) {
    const C0 = S.chars.senju, A = C0 && C0.anims.clone; if (!A) return;
    const i = p.t < 14 ? 0 : p.wave === 1 ? 5 : p.wave === 2 ? 6 : p.wave === 3 ? 7 : p.wave === 4 ? 8 : 2 + Math.floor(p.t / 9) % 2;
    // 8 images : sort du sol, attend, marche 1, marche 2, arme, frappe, se fend, bûche
    const n = p.t < 14 ? 0 : p.wave ? p.wave + 3 : i; S.draw(ctx, 'senju', A[n] || A[1], { x: p.x, y: p.y + 20, facing: p.dir, scale: 1 });
  } };
  function clone(me, g, x, y) {
    lance(me, g, 'clone', 0, 0, { x, y: y - 20, dir: me.facing, r: 40, pied: 20, life: 420, sol: true, grav: 2400, inerte: true, fixe: true, ghost: true, noTrail: true, wave: 0, h: coup(9, 420, 6.5, 40, { spe: true }),
      tick(g2, p) {
        const o = p.owner, fin = n => { p.wave = n; p.k = 0; }; p.k = (p.k || 0) + 1;
        if (o.out || p.y > g2.stage.main.y + 500) { p.dead = true; return; }
        if (p.wave === 4) { p.vx = 0; if (p.k > 34) p.pop(g2, 0.6); return; }
        if (p.wave === 3) { p.vx = 0; if (p.k > 12) { fin(4); son('buche'); } return; }
        if (p.t < 14) { p.vx = 0; return; }
        // un ennemi peut le casser
        for (const v of g2.fighters) { if (v === o || !la(v) || !foes(g2, o, v)) continue; const L = v.activeHits && v.activeHits(); if (L && L.some(q => p.x + 24 > q.x && p.x - 24 < q.x + q.w && p.y + 20 > q.y && p.y - 96 < q.y + q.h2)) { fin(3); g2.fx.burst(p.x, p.y - 40, '#b07038', 1); son('boiscasse', 0.8); return; } }
        if (p.wave === 2) { p.vx = 0; if (p.k > 14) fin(3); return; }
        if (p.wave === 1) {
          p.vx = 0; if (p.k < 11) return; fin(2); son('bois');
          lance(o, g2, 'zone', 0, 0, { x: p.x + p.dir * 50, y: p.y - 44, vx: 0, dir0: p.dir, r: 40, life: 5, fixe: true, ghost: true, noTrail: true, h: p.h }).dir = p.dir; return;
        }
        const c = UT.cible(g2, o, p.x, p.y - 40, 900); if (p.t > 330 || !c) { if (p.t > 330) fin(3); else p.vx = p.dir * 120; return; }
        const dx = c.x - p.x; if (Math.abs(dx) > 12) p.dir = Math.sign(dx); p.vx = Math.abs(dx) > 40 ? p.dir * 235 : 0;
        if (Math.abs(dx) < 66 && Math.abs(c.cy - p.y + 40) < 80) fin(1);
        const P0 = p.surP; if (p.auSol && P0 && (p.x + p.dir * 26 < P0.x || p.x + p.dir * 26 > P0.x + P0.w)) p.vx = 0; // il ne tombe pas dans le vide
      } });
  }

  // ----- Les racines qui courent sous terre -----
  D.racsol = { fond(ctx, p) { const fr = eff('senju', 1); if (fr) dv(ctx, fr, p.x, p.y + 20, 118 * Math.min(1, 0.4 + p.t / 10), { bottom: true, flip: p.dir, sy: 0.85 + 0.2 * Math.abs(Math.sin(p.t * 0.5)) }); } };
  // ----- Le tronc : une plateforme de quelques secondes -----
  const TR = { h: 150, w: 104, dure: 270 };
  D.tronc = { fond(ctx, p) {
    const fr = eff('senju', 3); if (!fr) return; const k = clamp(p.t / 7, 0.05, 1) * clamp((TR.dure - p.t) / 12, 0.02, 1);
    ctx.save(); ctx.beginPath(); ctx.rect(p.x - 150, p.y - 400, 300, 402); ctx.clip();
    dv(ctx, fr, p.x, p.y + 2, 150, { bottom: true, sy: 1.06 * k, sx: 0.9 }); ctx.restore();
  } };
  D.buche = { devant(ctx, p) { const A = S.chars.senju && S.chars.senju.anims.clone; if (A) S.draw(ctx, 'senju', A[7], { x: p.x, y: p.y, facing: p.dir, scale: 1, rot: p.dir * Math.max(0, p.t - 8) * 1.6, alpha: clamp((46 - p.t) / 12, 0, 1) }); } };

  attaques(senju, {
    nspec: { total: 38, repos: 270, keepOnLand: true, noGrav: [0, 18], kf: [[0, 'castWind'], [14, 'cast'], [28, 'cast'], [38, 'idle']],
      pose: suite('sneutral', [[0, 0], [7, 1], [15, 2], [20, 3], [25, 4], [33, 5]]),
      onFrame(me, g, f) {
        if (f === 1) pose(me);
        if (f === 7) g.fx.vfx(me, 'ronde', 0, -56, 150, { follow: me, life: 22, mode: 'tourne' });
        if (f !== 18) return;
        // un arbuste déjà poussé près de l'ennemi ? Le clone sort de là
        const c = UT.cible(g, me, me.x, me.centerY, 900), Q = graines(me, g).filter(q => age(q) >= 1).sort((a, b) => c ? Math.abs(a.x - c.x) - Math.abs(b.x - c.x) : 0)[0];
        son('racines', 0.8); son('feuilles');
        if (Q) { const x = Q.x, y = Q.y + 10; Q.dead = true; g.fx.vfx(me, 'feuilles', x, y - 50, 150, { life: 22 }); clone(me, g, x, y); } else clone(me, g, me.x + me.facing * 54, me.y);
      } },
    sspec: { total: 42, repos: 120, keepOnLand: true, noGrav: [0, 16], kf: [[0, 'castWind'], [14, 'slam'], [32, 'slam'], [42, 'idle']],
      pose: suite('sside', [[0, 0], [5, 1], [10, 2], [14, 3], [19, 4], [35, 5]]),
      onStart(me) { if (!me.grounded) me.usedSideB = true; },
      onFrame(me, g, f) {
        if (f === 1) pose(me);
        if (f !== 18) return;
        const x = me.x + me.facing * 58, p = sol(g, x, me.y - 10, 700); son('land'); son('racines'); if (!p) return;
        lance(me, g, 'racsol', 0, 0, { x, y: p.y - 20, vx: me.facing * 640, r: 30, life: 62, ghost: true, noTrail: true, h: coup(6, 0, 0, 90, { fixed: true, onHit: enracine }),
          tick(g2, q) {
            if (q.t % 5 === 0) g2.fx.dust(q.x, q.y + 18, -q.dir, 0.7, '#8a5a30');
            if (q.x < p.x + 14 || q.x > p.x + p.w - 14) { q.dead = true; return; }
            for (const s of graines(me, g2)) if (Math.abs(s.x - q.x) < 26 && Math.abs(s.y - q.y) < 60) eclate(me, g2, s); // les racines réveillent les graines
          } });
      } },
    uspec: { total: 42, landLag: 10, kf: [[0, 'crouch'], [3, 'rise'], [24, 'fall'], [42, 'fall']],
      pose: suite('sup', [[0, 0], [3, 1], [6, 2], [14, 3], [24, 4], [34, 5]]),
      hits: [H(3, 12, 0, -60, 118, 130, 8, 400, 7, 82, { fx: 'none' })],
      onStart(me) { me.usedUpB = true; },
      onFrame(me, g, f) {
        if (f !== 3) return;
        const p = sol(g, me.x, me.y - 4, 190), plats = g.stage.platforms; monte(me, -1500); son('jump'); son('racines'); son('feuilles'); g.shake(4);
        for (const q of g.projs) if (q.type === 'tronc' && q.owner === me) q.finit(); // un seul tronc à la fois
        g.fx.vfx(me, 'feuilles', me.x, me.y - 40, 150, { life: 20 });
        if (!p) return;
        const T = { x: clamp(me.x, p.x + 40, p.x + p.w - 40) - TR.w / 2, y: p.y - TR.h + 14, w: TR.w, h: 12, solid: false, hidden: true, prop: true, tronc: true };
        lance(me, g, 'tronc', 0, 0, { x: T.x + TR.w / 2, y: p.y, r: 10, life: TR.dure, inerte: true, fixe: true, ghost: true, noTrail: true,
          finit() { this.dead = true; const i = plats.indexOf(T); if (i >= 0) plats.splice(i, 1); for (const v of g.fighters) if (v.plat === T) { v.plat = null; v.grounded = false; } },
          tick(g2, q) { if (q.t === 8 && !q.dead) plats.push(T); if (q.t >= TR.dure - 10 || q.owner.out) { g2.fx.dust(q.x, q.y, 1, 1, '#8a5a30'); q.finit(); } } });
      } },
    dspec: { total: 42, repos: 80, keepOnLand: true, noGrav: [0, 26], counter: [4, 26], kf: [[0, 'crouch'], [4, 'counterP'], [28, 'counterP'], [42, 'idle']],
      pose: suite('sdown', [[0, 0], [5, 1], [30, 0], [37, 5]]),
      onFrame(me, g, f) { if (f === 1) pose(me); if (f === 4) { g.fx.vfx(me, 'ronde', 0, -56, 170, { follow: me, life: 24, mode: 'tourne' }); son('feuilles'); } },
      onCounter(me, att, g) {
        const x = me.x, y = me.y, dir = att.x >= x ? 1 : -1;
        const b = lance(me, g, 'buche', 0, 0, { x, y, vx: -dir * 120, vy: 0, r: 10, life: 46, inerte: true, fixe: true, ghost: true, noTrail: true }); b.dir = -dir;
        plante(me, g, x, y);
        teleporte(me, g, att.x + dir * 58, att.y); me.facing = Math.sign(att.x - me.x) || -dir;
        g.fx.vfx(me, 'feuilles', x, y - 50, 160, { life: 20 }); g.fx.vfx(me, 'feuilles', me.x, me.y - 50, 160, { life: 20 }); g.fx.dit(me, 'Raté.', '#8a4a14');
        me.startMove('counterHit', g); me.intangible = 26;
        g.hitFighter(me, att, coup(14, 560, 10, 40, { spe: true, noGuard: true }), me.facing, att.x, att.y - 60, false); g.shake(10); son('buche'); son('feuilles');
      } },
    counterHit: { total: 26, kf: [[0, 'heavy'], [16, 'heavy'], [26, 'idle']], pose: suite('sdown', [[0, 4], [18, 5]]) }
  }, { nspec: 'un double marche vers l\'ennemi et le frappe une fois', sspec: 'elles courent sous terre et attrapent l\'ennemi ; elles font éclater ses arbres', uspec: 'le tronc reste quelques secondes : on peut monter dessus', dspec: 'contre : il laisse une bûche à sa place et surgit derrière' });

  // ----- Coup chargé : la Méditation (il ne frappe pas, il se soigne, puis il tape plus fort) -----
  const ME = { go: 8, plein: 84, total: 34, force: 300 };
  senju.lourd = 'Méditation';
  senju.moves.lourd = { id: 'lourd', total: ME.total, plein: ME.plein, go: ME.go, hits: [], medite: true, kf: [[0, 'crouch'], [ME.go + 2, 'counterP'], [ME.total - 8, 'counterP'], [ME.total, 'idle']],
    pose: (t, f) => ['charge', t >= ME.go ? 5 : !f || f.petK < 8 ? 0 : f.petK < 30 ? 1 : f.petK < 48 ? 2 : f.petK < 70 ? 3 : 4],
    onStart(me) { me.petK = 0; },
    dessous(ctx, f, g) { if (f.moveT >= ME.go || f.petK < 24) return; const fr = S.vfx('senju', 'ronde-feuilles'); if (fr) { const c = Math.cos(g.frame * 0.12); dv(ctx, fr, f.x, f.y - 50, 150 + 50 * clamp(f.petK / ME.plein, 0, 1), { flip: c < 0 ? -1 : 1, sx: 0.55 + 0.45 * Math.abs(c), alpha: 0.9 }); } },
    onFrame(me, g, f) {
      if (f >= ME.go) { if (f === ME.go) me.vx = 0; return; }
      me.petK++; me.vx *= 0.7;
      if (me.buf.dodge > 0) { me.move = null; me.setState('idle'); return; }
      if (me.petK > 14 && me.petK % 14 === 0) { const n = soigne(me, 1.6, g); if (n > 0) g.fx.text('+' + Math.ceil(n), me.x, me.y - 130, '#5dff8a'); }
      if (me.petK === ME.plein) { me.forceT = ME.force; g.fx.ring(me.x, me.y - 60, '#d9ff9a', 120); g.fx.dit(me, 'LE BOIS M’ÉCOUTE.', '#8a4a14', 1.05); son('feuilles', 1); son('bois', 0.8); g.shake(5); }
      if (f >= ME.go - 2 && (me.isBot ? me.petK < ME.plein + 2 && me.in.attack : me.in.attack) && me.petK < ME.plein + 30) me.moveT = ME.go - 4;
    } };
  senju.pouvoir = { nom: 'Les Graines', info: 'ses coups plantent des graines : elles deviennent des arbres, que ses autres attaques réveillent' };
  senju.contre = 'dspec';
  senju.aide = {
    force: a => a.forceT > 0 ? 1.2 : 1,
    touche(a, v, h, g, proj) { if (!h.mouv && !proj) son('bois', h.spe ? 0.9 : 0.5); if (!proj && !h.mouv && a.grounded && v.grounded && !(a.cd.graine > 0)) { a.cd.graine = 60; plante(a, g, v.x, v.y); } },
    dessous(ctx, f, g) { if (!(f.forceT > 0)) return; const fr = eff('senju', 5); if (fr) dv(ctx, fr, f.x, f.y - 58, 168, { rot: g.frame * 0.06, alpha: 0.75 * Math.min(1, f.forceT / 30) }); }
  };
  P.EFFET.senju = ['ENRACINÉ !', (a, v, g) => { P.plus(v, 3); P.sonne(v, 40); g.fx.vfx(a, 'cage', v.x, v.y - 44, 118, { life: 40 }); }];
  senju.bot = (me, t, g, b) => {
    if (t.state === 'dizzy' && b.ax < 100) return null;
    if (b.pret('nspec') && b.ax > 130 && b.r < 0.025 * b.k) return 'nspec';
    return b.pret('sspec') && t.grounded && me.grounded && b.ax > 120 && b.ax < 430 && b.ay < 40 && b.r < 0.022 * b.k ? 'sspec' : null;
  };
  const GA = { monte: 18, go: 54, fin: 120, coup: 128, total: 156, x: 250, y: -110 };
  const mSenju = {
    name: 'Le Gardien aux Mille Bras',
    desc: 'Une immense statue de bois sort du sol derrière lui et fait pleuvoir des coups de poing devant elle. Le dernier écrase tout, et ses arbres éclatent en même temps.',
    dir: 'assets/Toy/yac6 senju/planches/', pre: 'senju', px: 405,
    col: ['#f4ffb0', '#8fd42a', '#2a1206', '#8a1a14', '#6a100c'],
    deco: M.DEF.yac6.deco,
    ai: (me, dx, dy) => Math.abs(dx) > 40 && Math.abs(dx) < 430 && Math.abs(dy) < 150,
    move: {
      total: GA.total, keepOnLand: true, noGrav: [1, GA.coup + 6], intang: [1, GA.coup + 6], kf: [[0, 'castWind'], [GA.go, 'cast'], [GA.coup, 'cast'], [GA.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -140 }, { f: [11, GA.coup + 6], vx: 0, vy: 0 }],
      frame: f => f < 16 ? 0 : f < 30 ? 1 : f < 46 ? 2 : f < GA.go ? 3 : f < GA.coup + 8 ? 4 : 5,
      hits: [HM(GA.go, GA.fin - 6, GA.x, GA.y, 470, 330, 2.1, 70, 0, 30, { fixed: true, every: 7, tag: 1 }), HM(GA.coup, GA.coup + 6, GA.x, GA.y, 500, 350, 13, 600, 7.5, 36, { tag: 2 })],
      onFrame(me, g, f) {
        const y = solDe(me, g);
        if (f === 6) { son('racines'); g.shake(9); }
        if (f === GA.monte) { son('gardien'); for (const d of [-160, 0, 160]) g.fx.dust(me.x + d, y, Math.sign(d) || 1, 1.5, '#8a5a30'); }
        if (f >= GA.go && f < GA.fin && f % 7 === 0) { son('bois', 0.8); g.shake(5); }
        if (f !== GA.coup) return;
        son('ko'); son('boiscasse', 1); g.shake(24); g.flash = 5; g.fx.add({ type: 'mouv', id: 'senju', i: 2, x: me.x + me.facing * 290, y: y - 110, size: 440, life: 32 });
        for (const q of graines(me, g)) eclate(me, g, q, true);
      }
    },
    scene(ctx, f, g, W, H2) { const k = clamp(f.moveT / 18, 0, 1) * clamp((GA.total - f.moveT) / 14, 0, 1); if (k > 0) { ctx.fillStyle = 'rgba(24,18,8,' + (0.5 * k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H2); } },
    back(ctx, f, g) {
      const t = f.moveT, fr = M.fx('senju', 0); if (!fr || t < GA.monte || t > GA.total - 4) return;
      const y = solDe(f, g) + 10, e = Math.sin(clamp((t - GA.monte) / 26, 0, 1) * Math.PI / 2) * clamp((GA.total - 4 - t) / 14, 0, 1), s = 620, h = s * fr.h / Math.max(fr.w, fr.h);
      ctx.save(); ctx.beginPath(); ctx.rect(f.x - 900, y - 1000, 1800, 1000); ctx.clip();
      dv(ctx, fr, f.x - f.facing * 90 + (t < 46 ? Math.sin(t * 1.7) * 3 : 0), y + h * (1 - e), s, { bottom: true, flip: f.facing }); ctx.restore();
    },
    front(ctx, f) { // les poings partent de la statue
      const t = f.moveT; if (t < GA.go - 4 || t > GA.coup + 8) return;
      if (t >= GA.fin) { const fr = M.fx('senju', 1), k = clamp((t - GA.fin) / 8, 0, 1); if (fr) dv(ctx, fr, f.x + f.facing * (-60 + 350 * k * k), f.y - 330 + 220 * k * k, 330, { flip: f.facing }); return; }
      const fr = M.fx('senju', 3), r = rnd(5 + f.id * 7); if (!fr) return;
      for (let i = 0; i < 7; i++) { const a = r(), b = r(), n = Math.floor((t + i * 2) / 14), v = ((t + i * 2) % 14) / 14, yy = -40 - 200 * ((a + n * 0.37) % 1); dv(ctx, fr, f.x + f.facing * (-30 + 470 * v), f.y + yy * (0.5 + 0.5 * v) - 90 * (1 - v), 150 + 50 * b, { flip: f.facing, rot: f.facing * 0.12 * (1 - v), alpha: Math.min(1, v * 5, (1 - v) * 5) }); }
    }
  };

  // ============================================================
  //  Déclaration : Toy Mouv, boutique, listes
  // ============================================================
  Object.assign(M.DEF, { tige: mTige, rayan: mRayan, hac3ne: mHac, senju: mSenju });
  const J = ['#ffd21f', '#ff861a'], V = ['#9cf02c', '#35b531'], R = ['#ff6a5c', '#e3203c'], N = ['#ffffff', '#a9dcff'], CY = ['#1fdcff', '#1f86ff'];
  Object.assign(M.LETTRES, { tige: [V, J, R], rayan: [N, CY, ['#74bcff', '#3568f5']], hac3ne: [['#ffffff', '#ffd6c8'], CY, R], senju: [V, ['#ffb067', '#b0561e'], J] });
  for (const id of NOUVEAUX) C[id].moves.mouv = Object.assign(M.DEF[id].move, { id: 'mouv' });
  // Rayan et Senju sont voulus un peu plus forts que Toumi et Yac6 : ce sont leurs versions évoluées
  // son vrai rire : la fin de l'enregistrement pour ses attaques, un passage plus long pour son Toy Mouv
  UT.Audio.ajouteBruits({ rire_tige: ['assets/sons/rire-tige.m4a?v=2', 'laugh'], rire_tige_long: ['assets/sons/rire-tige-long.m4a?v=2', 'laugh'] });
  UT.Audio.VOIX.push('tige', 'hac3ne'); // l'extrait de la chanson pendant son Toy Mouv
  Object.assign(UT.EQ, { tige: 1.03, rayan: 1.26, hac3ne: 1.09, senju: 1.12 });
  // les deux « deuxièmes versions » coûteront des Toy Coins ; prix pas encore choisi
  Object.assign(UT.Catalog.legends, { tige: { cur: 'gold', bientot: true }, rayan: { cur: 'coins', bientot: true }, hac3ne: { cur: 'gold', bientot: true }, senju: { cur: 'coins', bientot: true } });
  for (const id of NOUVEAUX) { UT.Catalog.skins.push({ id: id + '_base', char: id, name: 'Classique', price: 0, cur: 'gold', pal: {} }); UT.CHAR_ORDER.push(id); }
  // sur l'ordinateur de développement : tous les Toys et les skins à l'essai sont utilisables, sans toucher à la sauvegarde
  if (ESSAI) UT.ESSAI_TOYS = UT.CHAR_ORDER.concat('yohan_gentleman');

  // Skin dessiné à l'essai : Manoxlababy en costume, avec ses locks (prix choisi par le créateur : 350 Toy Coins)
  if (ESSAI) { UT.Catalog.skins.push({ id: 'yohan_gentleman', char: 'yohan', name: 'Gentleman Edition', price: 350, cur: 'coins', splash: 'assets/sprites/skin-yohan_gentleman-menu.webp', pal: { shirt: '#23234a', shirtDark: '#15152e', energy: '#e8b04a', energy2: '#fff0c8' } }); S.DESSINES.yohan_gentleman = 'yohan'; }

  UT.Nouveaux = {
    ids: NOUVEAUX,
    // par-dessus les Toys : le bloc de glace autour d'un ennemi gelé
    devant(ctx, g) {
      const fr = eff('rayan', 4); if (!fr) return;
      for (const f of g.fighters) if (f.gelT > 0 && la(f)) dv(ctx, fr, f.x, f.y - 60, 150, { sx: 0.8, sy: 1, alpha: Math.min(1, f.gelT / 6) });
    }
  };
})();
