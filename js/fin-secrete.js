// ============================================================
//  ULTIMATE TOY - La fin secrète : « Le masque n'a pas fini »
//  Elle s'ouvre quand tous les combats de la Finale ont été gagnés en difficulté Tyran.
//  On y joue Amir, sans son masque : un combattant de l'histoire seulement, absent des menus (comme Doumbé, js/invites.js).
//  Images fabriquées par Bande-annonce/outils/coupe-amir.js
// ============================================================
(function () {
  'use strict';
  const C = UT.CHARS, H = UT.H;
  const coup = (dmg, kb, kg, ang, o) => H(0, 0, 0, 0, 0, 0, dmg, kb, kg, ang, o);

  // ---------------- Amir : tout son jeu vient des foots à La Pomme ----------------
  const ballon = (me, g, dx, dy, o) => {
    g.spawnProj(Object.assign({ owner: me, type: 'foot', x: me.x + me.facing * dx, y: me.y + dy, vx: 0, vy: 0, r: 20, pied: 22, life: 110, color: '#ffffff', color2: '#ffd23f' }, o));
    const p = g.projs[g.projs.length - 1]; if (p) p.vfxId = 'elsaho'; // le même ballon qu'Elsaho
  };
  const devant = (me, g, d) => { let b = null, m = d; for (const f of g.fighters) { if (f === me || f.out || f.respawnT > 0 || (g.teams && f.team === me.team)) continue; const x = Math.abs(f.x - me.x); if (x < m && Math.abs(f.y - me.y) < 110) { m = x; b = f; } } return b; };
  const spe = {
    nspec: { total: 34, cd: 45, keepOnLand: true, noGrav: [5, 14], kf: [[0, 'castWind'], [34, 'idle']], hits: [],
      pose: t => t < 9 ? ['sneutral', 0] : t < 26 ? ['sneutral', 1] : ['idle', 0],
      onFrame(me, g, f) {
        if (f === 5 && !me.grounded) me.vy = 0;
        if (f === 10) { ballon(me, g, 54, -34, { vx: me.facing * 1080, vy: -170, grav: 1100, rebond: 3, elan: 0.84, saut: 320, rico: true, hits: 2, every: 18, h: coup(8.5, 360, 6, 34) }); UT.Audio.play('proj'); UT.Audio.play('hit', 0.3); }
      } },
    sspec: { total: 36, keepOnLand: true, noGrav: [0, 16], kf: [[0, 'crouch'], [36, 'idle']], pose: t => t < 4 ? ['crouch', 0] : t < 29 ? ['sside', 0] : ['crouch', 0],
      hits: [H(5, 21, 40, -26, 92, 50, 10, 400, 7.5, 68, { fx: 'arc' })],
      onStart(me) { if (!me.grounded) me.usedSideB = true; },
      onFrame(me, g, f) {
        if (f >= 5 && f <= 20) { me.vx = me.facing * 1180; if (!me.grounded) me.vy = 0; if (me.grounded && f % 3 === 0) g.fx.dust(me.x, me.y, -me.facing, 1); }
        if (f === 5) { UT.Audio.play('dash'); me.trail = 12; } if (f > 20) me.vx *= 0.86;
      } },
    uspec: { total: 42, landLag: 10, kf: [[0, 'crouch'], [3, 'rise'], [42, 'fall']], pose: t => t < 3 ? ['crouch', 0] : t < 11 ? ['jump', 0] : t < 26 ? ['sup', 0] : ['fall', 0],
      hits: [H(3, 11, 10, -70, 72, 92, 2.5, 260, 0, 88, { fixed: true, every: 4, tag: 1, fx: 'none' }), H(12, 19, 24, -104, 96, 84, 7, 480, 7, 76, { tag: 2, fx: 'arc' })],
      onStart(me) { me.usedUpB = true; },
      onFrame(me, g, f) {
        if (f === 3) { me.vy = -1500; me.grounded = false; me.y -= 2; me.vx = me.dirX() * 350; UT.Audio.play('special'); me.trail = 14; g.fx.ring(me.x, me.y, '#ffffff', 50); }
        if (f === 13) { ballon(me, g, 56, -96, { vx: me.facing * 980, vy: 420, grav: 900, rebond: 2, elan: 0.84, saut: 340, life: 80, h: coup(5, 320, 5, 40) }); UT.Audio.play('proj'); }
      } },
    // le petit pont : il passe derrière celui qui est devant lui
    dspec: { total: 32, cd: 80, keepOnLand: true, noGrav: [0, 14], intang: [4, 13], kf: [[0, 'crouch'], [32, 'idle']], pose: t => t < 5 ? ['crouch', 0] : t < 11 ? ['run', 0] : t < 24 ? ['sneutral', 1] : ['idle', 0],
      hits: [H(12, 17, 44, -46, 92, 74, 11, 430, 7.5, 44, { fx: 'arc' })],
      onFrame(me, g, f) {
        if (!me.grounded) me.vy = 0; if (f === 4) { UT.Audio.play('dash'); me.trail = 10; me.pontA = devant(me, g, 270); }
        if (f >= 5 && f < 9 && !me.pontA) me.vx = me.facing * 900; else me.vx *= 0.7;
        if (f !== 9 || !me.pontA) return;
        const v = me.pontA, m = g.stage.main, x = Math.max(m.x + 26, Math.min(m.x + m.w - 26, v.x + me.facing * 62)); me.pontA = null;
        if ((x - v.x) * me.facing < 20) return; // au bord de l'arène : pas la place de passer
        me.x = me.px = x; me.facing = -me.facing; me.vx = 0; me.trailPts = []; g.fx.dit(me, 'Petit pont !', '#1c2a55'); g.fx.dust(me.x, me.y, me.facing, 1);
      } }
  };
  const de = C.yohan, st = { pv: 80, vit: 95, atk: 90, def: 75, atkSpe: 80, defSpe: 60 }, moves = {};
  for (const k in de.moves) if (!/spec$|^lourd|^mouv|^duo|^counter/.test(k)) moves[k] = de.moves[k];
  for (const k in spe) moves[k] = Object.assign(spe[k], { id: k });
  const V = 400 + 2.2 * st.vit;
  const amir = Object.assign(Object.create(de), {
    id: 'amir', name: 'Amir', title: 'Le Zoo', invite: true, noHD: true, splash: 'assets/histoire/amir-garde.webp', special: null, moves, golem: null, pouvoir: null, onTick: null, techInfo: {},
    specials: { nspec: 'Frappe de La Pomme', sspec: 'Tacle Glissé', uspec: 'Retourné', dspec: 'Petit Pont' },
    pal: Object.assign({}, de.pal, { skin: '#e8a878', hair: '#5a3322', energy: '#ffd23f', energy2: '#ffffff' }),
    stats: st, maxHp: UT.hpFromStat(st.pv), runSpeed: Math.round(V), airSpeed: Math.round(V * 0.84), dmgMul: 1, face: { img: 'assets/Toy/amir/amir-buste.webp', rect: [0, 0, 512] }
  });
  Object.defineProperty(C, 'amir', { value: amir, enumerable: false }); // aucune liste de Toys ne le montre
  UT.donneLourd(amir, { nom: 'Pleine Lucarne', dit: 'PLEINE LUCARNE !', hits: [H(11, 16, 58, -44, 92, 60, 8, 390, 8, 38, { fx: 'none', charge: true })],
    lache(a, g, k) { ballon(a, g, 58, -40, { vx: a.facing * (880 + 640 * k), vy: -190, grav: 1200, rebond: 2, elan: 0.8, saut: 320, life: 80, h: coup(2 + 3 * k, 280 + 120 * k, 5, 36) }); UT.Audio.play('proj'); } });

  // ---------------- Son Toy Mouv : toute la bande tire avec lui ----------------
  const ZO = { tir: 34, der: 112, arme: 104, total: 150 };
  const fort = (dmg, kb, kg, o) => coup(dmg, kb, kg, 36, Object.assign({ spe: true, mouv: true }, o));
  UT.Mouv.DEF.amir = {
    name: 'Le Zoo est de retour', desc: 'Toute la bande tire en même temps que lui.', leger: true, col: ['#ffffff', '#ffd23f', '#1c2a55', '#1c2a55', '#2f4a9a'],
    ai: (me, dx, dy) => Math.abs(dx) > 80 && Math.abs(dy) < 160,
    move: { id: 'mouv', total: ZO.total, keepOnLand: true, noGrav: [1, 126], intang: [1, 122], kf: [[0, 'castWind'], [ZO.total, 'idle']], hits: [],
      pose: t => t < ZO.tir - 6 ? ['rire', 0] : t < 100 ? ['sneutral', Math.floor((t - ZO.tir + 6) / 8) % 2] : t < ZO.der ? ['sneutral', 0] : t < 134 ? ['sneutral', 1] : ['idle', 0],
      onFrame(me, g, f) {
        me.vx = 0; if (f < 126) me.vy = 0;
        if (f === 4) g.fx.dit(me, 'LE ZOO EST DE RETOUR !', '#1c2a55', 1.3);
        if (f >= ZO.tir && f < 100 && (f - ZO.tir) % 8 === 0) { // les ballons de la bande arrivent de derrière lui, à toutes les hauteurs
          const i = (f - ZO.tir) / 8;
          ballon(me, g, -460, [-46, -150, -84, -210, -40, -120, -180, -60, -100][i % 9], { vx: me.facing * 1500, vy: 0, life: 85, h: fort(2.8, 170, 0, { fixed: true }) });
          UT.Audio.play('proj'); g.shake(3);
        }
        if (f === ZO.der) {
          ballon(me, g, 70, -66, { vx: me.facing * 1350, vy: 0, r: 58, pied: 58, life: 90, h: fort(15, 560, 8, {}) });
          UT.Audio.play('beam'); UT.Audio.play('hit', 1); g.shake(20); g.flash = 5; g.fx.ring(me.x + me.facing * 60, me.y - 60, '#ffd23f', 150);
        }
      } }
  };
  moves.mouv = UT.Mouv.DEF.amir.move;

  // ---------------- L'histoire ----------------
  UT.PNJ.masque = { name: 'Le Masque', pic: 'masque-ivoire', pal: { energy: '#2fd8cc' } };
  UT.PNJ.inconnu = { name: '???', pic: '11c', pal: { energy: '#8d8478' } }; // on ne dit pas qui c'est
  const RIRE = { pose: 'amir-rire' }, CALME = { pose: 'amir-debout' }, PRET = { pose: 'amir-garde' };
  const COMBAT = {
    id: 'c10s', titre: 'Le masque n\'a pas fini', secret: true, but: 'Tu es Amir. Quand le masque fige Elsaho, cours le chercher !', transfo: true, boss: 4, equipes: true, allies: ['elsaho'], nivAllie: 4, joue: ['amir'], vies: 3, jauge: true,
    lieu: 'stade', images: ['11a', '11b', '11c', 'amir-debout', 'amir-rire', 'amir-garde', 'masque-ivoire'], fond: '5f', contre: [{ c: 'toyran', niv: 5, nom: 'Le Masque' }],
    avant: [
      ['', 'Le lendemain soir. Stade de la Pomme.'],
      ['yohan', 'Je suis pas en retard ! C\'est vous qui avez commencé sans moi !'],
      ['tkn', 'Rappel du règlement : ceux qui perdent passent au tribunal. Et je suis l\'avocat des deux équipes.'],
      ['ngako', 'Attention à mes chaussures. Elles sont NEUVES.'],
      ['bena', 'T\'es venu jouer au foot avec des chaussures de défilé ?! Et ça va ?!'],
      ['toyran', 'Haha !', { pose: 'amir-rire', nom: 'Amir' }],
      ['nasta', 'Attends. Il a rigolé, là ?'],
      ['toyran', '… Ça fait bizarre. J\'avais oublié le bruit que ça fait.', CALME],
      ['elsaho', 'Allez, dernier but. Celui qui marque gagne.'],
      ['toyran', 'Pousse-toi de là, je la mets au fond.', PRET],
      ['', 'Clic.', { noir: true }],
      ['elsaho', 'Qui a éteint ?', { img: '11a' }],
      ['', 'Personne ne répond. Personne ne bouge. Même le ballon s\'est arrêté en l\'air.', { img: '11a' }],
      ['elsaho', 'Nasta ? … Yac ? … Les gars, c\'est pas drôle.', { img: '11a' }],
      ['toyran', 'Elsaho. Regarde au milieu.', { img: '11a' }],
      ['toyran', 'Je l\'avais laissé par terre, au bord de la mer. Je te jure que je l\'avais laissé.', { img: '11a' }],
      ['masque', 'Oui. Tu m\'as laissé. Comme eux t\'avaient laissé.', { img: '11a' }],
      ['elsaho', 'WOW ! Il PARLE ?!', { img: '11a' }],
      ['toyran', 'Il a toujours parlé. Je croyais que c\'était ma voix.', { img: '11a' }],
      ['masque', 'Tu étais tout seul, à l\'autre bout du monde, avec ton téléphone dans la main. Les gens entourés ne m\'entendent pas. Toi, tu m\'as entendu tout de suite.', { img: '11a' }],
      ['toyran', 'Je croyais que c\'était moi qui t\'avais trouvé.', { img: '11a' }],
      ['masque', 'C\'est moi qui t\'ai choisi. Tu étais triste. J\'en ai fait un Tyran.', { img: '11a' }],
      ['elsaho', 'Donc les clés, les copies, tout ça… c\'était LUI ?', { img: '11a' }],
      ['toyran', 'Non. Les clés, c\'est moi qui les ai tournées. Lui, il me répétait juste que j\'avais raison.', { img: '11a' }],
      ['masque', 'Et regarde-les. Ils ne partiront plus jamais. C\'est ce que tu voulais. Remets-moi.', { img: '11a' }],
      ['toyran', '… Non.', { img: '11a' }],
      ['masque', 'Ils t\'oublieront encore. Dans un an. Dans deux ans.', { img: '11a' }],
      ['toyran', 'Peut-être. Mais ce soir, Bena a sorti une vanne nulle sur des chaussures, et j\'étais bien.', { img: '11a' }],
      ['elsaho', 'Et si on t\'oublie, tu m\'écris. Cette fois, j\'enlève le casque.', { img: '11a' }],
      ['masque', 'Alors je me passerai de toi. J\'ai gardé TOUTE ta colère.', { img: '11a' }],
      ['', 'Sous le masque, une cape se déplie. Des cornes poussent. Et dedans, il n\'y a personne.', 'choc'],
      ['toyran', 'C\'est… moi.', { img: null, pose: 'amir-debout' }],
      ['elsaho', 'Non. Toi, t\'es là, à côté de moi. Viens, on le finit à deux.'],
      ['toyran', 'S\'il te fige, je viens te chercher.', PRET],
      ['elsaho', 'Je sais.']
    ],
    apres: [
      ['', 'Les cornes tombent. La cape se vide. Il ne reste que le masque, posé au milieu du terrain.', { img: '11a' }],
      ['masque', 'Sans moi, tu n\'es… personne.', { img: '11a' }],
      ['toyran', 'Si. Je suis Amir. Et je joue à La Pomme le soir.', { img: '11a' }],
      ['toyran', 'Elsaho. Fais-moi la passe.', { img: '11a' }],
      ['', 'CRAC.', { noir: true }],
      ['', 'Les projecteurs se rallument. Tout le monde bouge, comme si de rien n\'était.', { img: null, vide: true }],
      ['branlyx', 'BUUUT ! … Attends. Il est où, le ballon ?'],
      ['mtn', 'Vous étiez pas à l\'autre bout du terrain, vous deux ?'],
      ['elsaho', 'Vous avez RIEN vu ?!'],
      ['tyzus', 'Vu quoi ? Ça a duré deux secondes, frère.'],
      ['', 'PROOOOUT.', 'prout'],
      ['yac6', 'Ça, par contre, je l\'ai vu. C\'est Elsaho.'],
      ['elsaho', 'Je viens de sauver le MONDE, Yac !'],
      ['tkn', 'En vrai, c\'est pas pour faire l\'avocat du diable, mais c\'est exactement ce que dirait un coupable. Tribunal !'],
      ['toyran', 'Je prends sa défense.', { pose: 'amir-debout', nom: 'Amir' }],
      ['elsaho', 'Merci, Amir.'],
      ['toyran', '… Il est coupable.', RIRE],
      ['elsaho', 'Et voilà, c\'était sûr.'],
      ['toumi', 'Ah ouais, là, il m\'a hypé, lui !'],
      ['elsaho', 'Eh. Quand j\'étais figé… t\'es venu à chaque fois.'],
      ['toyran', 'Normal. T\'avais bien fini par me répondre.', CALME],
      ['', '', { img: '11b', seul: true }],
      ['', 'Au petit matin, le stade est vide. Dans l\'herbe, le masque est cassé.', { img: '11b' }],
      ['', 'À côté, il y a des traces de pas. Personne de la bande n\'est passé par là.', { img: '11b' }],
      ['', '', { img: '11c', seul: true }],
      ['', 'Un homme est à genoux dans l\'herbe. Il ramasse les morceaux un par un, sans se presser.', { img: '11c' }],
      ['inconnu', '… Te voilà enfin.', { img: '11c' }],
      ['', 'Clic.', { noir: true }]
    ]
  };
  const ch = UT.HISTOIRE.find(s => s.debloque);
  ch.combats.secret = COMBAT; // rangé à part : il ne compte pas dans les combats du chapitre

  // ---------------- Le combat ----------------
  const DELAI = 760, AIDE = 48, MERCIS = ['Je suis là !', 'Lève-toi, on y retourne !', 'Je te laisse pas là !', 'Allez, viens !'];
  const DIRES = [ // à chaque vie perdue par le masque : [le masque, Amir]
    ['Ils repartiront. Ils repartent TOUJOURS.', 'Alors je les rappellerai !'],
    ['Sans moi, personne ne te verra !', 'Y en a un juste là, il me voit très bien.'],
    ['NE ME LAISSE PAS TOUT SEUL !', '… Je sais ce que ça fait.']
  ];
  // le masque frappe plus fort et encaisse mieux qu'un Tyran normal, surtout pendant qu'Elsaho est figé ; Elsaho aide, mais c'est à Amir de gagner
  const plus = (s, o) => { const r = Object.assign({}, s, { secret: true }); for (const k in o) r[k] = s[k] + o[k]; return r; };
  const dehors = f => f.out || f.respawnT > 0;
  UT.FinSecrete = {
    // l'ouverture : tous les combats de la Finale gagnés en Tyran
    compte(d) { const t = d.tyran || []; return [ch.combats.filter(c => t.includes(c.id)).length, ch.combats.length]; },
    ouverte(d) { const [n, t] = this.compte(d); return n === t; },
    charge: () => Promise.all([UT.Invites.charge('amir'), UT.Scenes.toyran('toyran_t'), UT.Scenes.attend(COMBAT.images)]),
    debut(g, S) { g.fighters[1].infinite = true; S.fc = 0; S.aide = 0; S.nb = 0; S.vies = g.fighters[2].stocks; const E = g.fighters[1]; E.formStats = plus(E.ch.stats, { atk: -60, atkSpe: -45 }); },
    tick(g, S, band, unband) {
      const [me, E, T] = g.fighters, m = g.stage.main; if (g.ending > 0) return;
      if (me.out) { E.infinite = false; E.stocks = 0; E.out = true; g.elim.push(E); unband(); g.ending = 120; return; } // Elsaho ne finit pas le combat tout seul
      if (T.formStats && !T.formStats.secret) { const k = { calme: 0.35, tyran: 1.3 }[UT.Story.data().diff] || 1; S.fort = plus(T.formStats, { atk: 30 * k, atkSpe: 30 * k, def: 45 * k, defSpe: 45 * k }); S.rage = plus(S.fort, { atk: 35 * k, atkSpe: 35 * k }); }
      if (S.fort && T.formStats) T.formStats = S.fige ? S.rage : S.fort;
      // ils se répondent quand le masque perd une vie
      if (T.stocks < S.vies && !dehors(T)) { S.vies = T.stocks; S.dire = DIRES[Math.min(DIRES.length - 1, S.nd = (S.nd === undefined ? 0 : S.nd + 1))]; S.direT = 130; }
      if (S.direT > 0) { S.direT--; if (S.direT === 100) g.fx.dit(T, S.dire[0], '#12857a', 1.1); if (S.direT === 0) g.fx.dit(me, S.dire[1], '#1c2a55', 1.1); }
      if (!S.fige) {
        S.fc++;
        if (S.fc === DELAI - 90) { S.off = 1; band(g, '<i>Le Masque</i> Clic… Clic…'); UT.Audio.play('drum'); }
        if (S.fc === DELAI - 40) UT.Audio.play('drum', 1);
        if (S.fc < DELAI) return;
        if (dehors(E) || dehors(T) || !E.grounded || E.x < m.x || E.x > m.x + m.w || E.grabbed || E.grabbedBy || !['idle', 'run', 'crouch', 'land', 'guard', 'taunt'].includes(E.state) || T.transfoT > 0 || g.fighters.some(f => f.move && f.move.id === 'mouv')) return;
        S.fige = 1; S.aide = 0; g.flash = 6; g.shake(12); UT.Audio.play('special'); g.fx.ring(E.x, E.y - 60, '#22e6dc', 130); g.fx.text('FIGÉ !', E.x, E.y - 190, '#22e6dc');
      }
      // figé : il ne risque rien, mais le masque reprend des forces tant qu'il reste comme ça
      E.statueT = E.dizzyT = 20; if (E.state !== 'dizzy') { E.move = null; E.setState('dizzy'); } E.vx = 0; E.intangible = Math.max(E.intangible, 3); E.damage = Math.max(0, E.damage);
      if (!dehors(T)) T.damage = Math.max(0, T.damage - 0.12);
      const pres = !dehors(me) && Math.abs(me.x - E.x) < 105 && Math.abs(me.y - E.y) < 120 && !/^(hitstun|tumble|down|dizzy)$/.test(me.state);
      S.aide = Math.max(0, S.aide + (pres ? 1 : -0.5)); if (pres && S.aide % 12 === 1) UT.Audio.play('hover');
      band(g, `<i>Elsaho est figé</i><u><s style="width:${Math.round(Math.min(1, S.aide / AIDE) * 100)}%"></s></u><em>${pres ? 'Reste à côté de lui !' : 'Va le chercher !'}</em>`, 'jauge');
      if (S.aide < AIDE) return;
      S.fige = 0; S.fc = 0; unband(); E.statueT = E.dizzyT = 0; E.setState('idle'); E.intangible = 45;
      UT.Audio.play('coin'); g.flash = 5; g.fx.burst(E.x, E.y - 60, '#ffd23f', 1.5); g.fx.ring(E.x, E.y - 60, '#ffd23f', 150); g.fx.dit(me, MERCIS[S.nb++ % MERCIS.length], '#1c2a55', 1.1);
      for (const f of [me, E]) { f.damage = Math.max(0, f.damage - 16); f.mouvG = Math.min(UT.Mouv.MAX, (f.mouvG || 0) + UT.Mouv.MAX * 0.25); }
      if (!dehors(T) && T.grounded && !(T.transfoT > 0) && !(T.move && T.move.id === 'mouv')) { T.move = null; T.vx = 0; T.dizzyT = 80; T.setState('dizzy'); } // le masque ne comprend pas : il reste sonné
    }
  };
})();
