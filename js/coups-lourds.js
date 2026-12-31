// ============================================================
//  ULTIMATE TOY - Le coup lourd
//  Une pression sur ATTAQUE = un coup rapide. Si on garde la touche appuyée au sol, le Toy arme un coup lourd :
//  plus il attend, plus ça fait mal. Esquiver annule la charge. Chaque Toy a le sien.
//  Images : la planche « heavy » de chaque Toy. me.petK compte la charge (déjà envoyé aux invités en ligne).
// ============================================================
(function () {
  const C = UT.CHARS, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const GO = 8, GARDE = 45; // GARDE : temps qu'on peut encore attendre une fois la charge pleine
  const B = (x, y, w, h, o) => Object.assign({ f: [GO + 3, GO + 8], x, y, w, h, dmg: 9, kb: 390, kg: 8, ang: 36, fx: 'none', charge: true }, o);
  const force = me => me.move ? clamp((me.petK - GO) / me.move.plein, 0, 1) : 0;

  // la force dépend du temps d'attente : dégâts de 1 à 1,9 et projection de 1 à 1,3
  UT.chargeCoup = function (me, h) {
    const k = force(me);
    const loin = (h.loin || 0) * k; // bras qui s'allonge : la portée grandit devant lui avec la charge
    return Object.assign({}, h, { x: h.x + loin / 2, dmg: h.dmg * (1 + 0.9 * k), kb: h.kb * (1 + 0.3 * k), kg: h.kg * (1 + 0.3 * k), w: h.w * (1 + (h.large || 0) * k) + loin, noGuard: h.noGuard || (h.perce && k >= 1) });
  };
  const jet = (me, g, type, dx, dy, o) => g.spawnProj(Object.assign({ owner: me, type, x: me.x + me.facing * dx, y: me.y + dy, vx: 0, vy: 0, r: 22, life: 60, color: me.pal.energy, color2: me.pal.energy2 }, o));
  const tir = (dmg, kb, kg, ang) => ({ f: [0, 0], x: 0, y: 0, w: 0, h: 0, dmg, kb, kg, ang });

  // nom · dit (réplique à pleine charge) · hits · lache(me, g, k) quand le coup part · touche(me, v, g, k) quand il porte
  const L = {
    elsaho: { nom: 'Coup de Jus', dit: 'C’EST TOUT !', hits: [B(62, -58, 82, 48)],
      touche(a, v, g, k) { g.fx.lightning(a.x + a.facing * 40, a.y - 60, v.x, v.y - 60, a.pal.energy); v.hitstop += Math.round(10 * k); a.hitstop += Math.round(4 * k); } }, // l'ennemi reste électrocuté un instant
    nasta: { nom: 'Poing au Sol', dit: 'LA PERF !', arme: 2, hits: [B(20, -26, 150, 64, { away: true, ang: 66, large: 0.8 })],
      lache(a, g, k) { g.fx.shock(a.x, a.y, a.pal.energy); g.shake(5 + 9 * k); } },
    banane: { nom: 'Grand Coup de Pied', dit: 'OH LE TOY !', hits: [B(56, -66, 96, 88, { ang: 74 })] },
    dadil: { nom: 'La Grosse Gifle', dit: 'ESPÈCE DE FION !', hits: [B(60, -62, 88, 50, { ang: 20, kb: 460 })],
      touche(a, v) { v.facing = -v.facing; UT.Audio.play('whip'); } },
    branlyx: { nom: 'Double Patte', dit: 'FUCKING DOG !', hits: [B(56, -48, 78, 46, { f: [GO + 3, GO + 5], dmg: 3, kb: 120, kg: 0, fixed: true, tag: 1 }), B(66, -52, 92, 54, { f: [GO + 7, GO + 11], dmg: 7, tag: 2 })] },
    mtn: { nom: 'Crochet Royal', dit: 'BELLINGHAM BOOST !', hits: [B(62, -58, 80, 48, { dmg: 8 })],
      lache(a, g, k) { if (k < 0.5) return; for (const [y, vy] of [[-84, -110], [-52, 40]]) jet(a, g, 'bird', 70, y, { vx: a.facing * 900, vy, r: 24, life: 34, h: tir(3, 240, 4, 34) }); } },
    yohan: { nom: 'Reprise de Volée', dit: 'JE VAIS TE FIMBU !', hits: [B(62, -64, 90, 64, { dmg: 7 })],
      lache(a, g, k) { jet(a, g, 'foot', 58, -52, { vx: a.facing * (820 + 620 * k), vy: -170, r: 20, pied: 22, life: 80, grav: 1300, rebond: 2, elan: 0.8, saut: 320, h: tir(2 + 3 * k, 280 + 120 * k, 5, 36) }); UT.Audio.play('proj'); } },
    bena: { nom: 'Prise de Lutte', dit: 'ET ÇA VA ?!', anim: 'throw', images: [0, 2, 1, 1, 0, 5], hits: [B(48, -58, 76, 70, { grab: true, prise: 'lourdPrise', dmg: 0 })] },
    tyzus: { nom: 'Combo Manette', dit: 'DEHKA !', hits: [B(62, -62, 88, 58, { dmg: 6.5 })], // son coup de pied fait partir les quatre touches de la manette
      lache(a, g, k) { jet(a, g, 'touches', 76, -62, { vx: a.facing * (640 + 460 * k), r: 24 + 12 * k, life: Math.round(16 + 22 * k), h: tir(2 + 2.5 * k, 240 + 100 * k, 4, 34) }); UT.Audio.play('proj'); } },
    toumi: { nom: 'Kick Collant', dit: 'PRENDS ÇA !', hits: [B(60, -60, 88, 58)],
      touche(a, v, g, k) { v.slowT = Math.max(v.slowT, Math.round(40 + 80 * k)); } },
    yac6: { nom: 'La Grande Paume', dit: 'OH LE TOB !', hits: [B(58, -60, 80, 84, { dmg: 7.5, kb: 540, ang: 26 })], renvoi: { f: [GO, GO + 12], r: 120 } },
    ngako: { nom: 'Fonceur', dit: 'LÂCHE ÇA !', elan: 1, hits: [B(48, -56, 80, 52, { f: [GO + 1, GO + 11] })] },
    tkn: { nom: 'Pied Sauté', dit: 'C’EST UNE DINGUERIE !', plein: 32, elan: 0.45, hits: [B(60, -68, 88, 60, { dmg: 8.2, ang: 42 })] },
    toyran: { nom: 'Coup de Clé', hits: [B(74, -44, 120, 96, { ang: 58 })], lache(a, g, k) { g.fx.spikes(a.x + a.facing * 88, a.y, a.pal.energy); g.shake(4 + 8 * k); } }
  };

  // Bena soulève l'ennemi attrapé, puis l'écrase par terre
  const PRISE = {
    total: 34, isThrow: true, kf: [[0, 'grabP'], [14, 'throwU'], [34, 'idle']], hits: [], plein: 45, pose: t => ['throw', t < 6 ? 1 : t < 17 ? 3 : t < 27 ? 4 : 5],
    onFrame(me, g, f) {
      const v = me.grabbed; if (!v) return;
      const u = Math.min(1, f / 12), d = f > 14 ? Math.min(1, (f - 14) / 4) : 0;
      v.x = me.x + me.facing * (42 - 34 * u + 62 * d); v.y = me.y - 104 * u * (1 - d); v.vx = v.vy = 0;
      if (f < 18) return;
      me.grabbed = null; v.grabbedBy = null; v.y = me.y;
      const k = force(me); g.shake(8 + 10 * k); g.fx.shock(v.x, me.y, me.pal.energy);
      g.hitFighter(me, v, UT.chargeCoup(me, { dmg: 8, kb: 380, kg: 7.5, ang: 62 }), me.facing, v.x, v.y - 40, false);
    }
  };

  UT.donneLourd = (c, o) => {
    const id = c.id;
    const lent = 1 / UT.hitSpeed(c.stats.vit), plein = Math.round((o.plein || 45) * lent), fin = GO + 12, total = Math.round(fin + 20 * lent);
    const A = o.anim || 'heavy', I = o.images || [0, o.arme || 1, 2, 3, 4, 5];
    c.lourd = o.nom;
    c.moves.lourd = {
      id: 'lourd', total, plein, go: GO, hits: o.hits, renvoi: o.renvoi, kf: [[0, 'heavyWind'], [GO + 2, 'heavy'], [fin, 'heavy'], [total, 'idle']],
      pose: (t, f) => [A, I[t < GO ? (f && f.petK < 4 ? 0 : 1) : t < GO + 2 ? 2 : t < fin ? 3 : t < fin + 9 ? 4 : 5]],
      onStart(me) { me.petK = 0; },
      dessous(ctx, f, g) { // l'énergie remonte du sol pendant qu'il arme son coup
        if (f.moveT >= GO || f.petK < GO) return;
        const k = force(f), n = 3 + Math.round(4 * k); ctx.lineCap = 'round';
        for (let i = 0; i < n; i++) {
          const u = (g.frame * (0.03 + 0.03 * k) + i / n) % 1, x = f.x + ((i * 47) % 84 - 42) * (1 + 0.3 * k), y = f.y - 12 - u * (90 + 50 * k), h = (10 + 18 * k) * (1 - u);
          for (const [w, col] of [[7 + 3 * k, '#17121f'], [3 + 2 * k, k >= 1 ? '#ffffff' : f.pal.energy]]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke(); }
        }
      },
      onFrame(me, g, f) {
        if (f < GO) { // il arme
          me.petK++; me.vx *= 0.8;
          if (me.buf.dodge > 0) { me.move = null; me.setState('idle'); return; } // il annule en esquivant
          if (me.petK === GO + plein) {
            g.fx.ring(me.x, me.y - 60, '#ffffff', 110); g.shake(4); UT.Audio.play('parry');
            if (o.dit) g.fx.dit(me, o.dit, '#e8283c', 1.05);
          }
          if (f >= GO - 2 && me.in.attack && me.petK < GO + plein + GARDE) me.moveT = GO - 4;
          return;
        }
        const k = force(me);
        if (f === GO) {
          me.vx = 0; UT.Audio.play('dash');
          if (o.elan) me.trail = 14;
        }
        if (o.elan && f <= GO + 8) me.vx = me.facing * (360 + 1150 * k) * o.elan * g.mods.speed;
        if (f === GO + 3) { if (o.lache) o.lache(me, g, k); g.fx.dust(me.x + me.facing * 20, me.y, me.facing, 0.6 + k); }
      }
    };
    if (o.touche) for (const h of o.hits) h.onHit = (a, v, g) => { if (a && v.setState) o.touche(a, v, g, force(a)); };
    if (id === 'bena') c.moves.lourdPrise = Object.assign({ id: 'lourdPrise' }, PRISE, { plein });
  };
  for (const id in L) if (C[id]) UT.donneLourd(C[id], L[id]);

  // La touche est restée appuyée pendant un coup rapide au sol : il se transforme en coup lourd
  const TENU = 12;
  UT.armeLourd = function (me, g) {
    if (me.tenu < TENU || !me.grounded || me.golemT > 0 || !me.moves.lourd || !me.move || !/^(jab1|jab2|ftilt)$/.test(me.move.id)) return false;
    // Nasta sans direction : il boit sa brique de lait (toymouv.js), sauf si sa jauge est déjà pleine
    if (me.charId === 'nasta' && me.move.id === 'jab1' && !me.isBot && !me.dirX() && !me.dirY() && UT.Mouv.has(me) && me.mouvG < UT.Mouv.MAX) return false;
    me.startMove('lourd', g); return true;
  };
})();
