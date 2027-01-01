// ============================================================
//  ULTIMATE TOY - Duo Yac6 + Hac3ne : Mélange Interdit
//  Yac6 lâche un énorme pet qui attrape les ennemis et les soulève, Hac3ne vaporise son parfum dedans :
//  le nuage devient doré, gonfle, et explose quand il claque des doigts.
//  Yac6 a déjà un duo avec Tyzus : ici le coup s'appelle « duo2 ». Hac3ne est le chef (un seul duo par chef).
//  Pas de planche de poses : ils gardent leurs animations habituelles, à leur vraie taille.
//  MT : place et pet = temps dans le coup ; le reste est compté sur le nuage (p.t).
// ============================================================
(function () {
  const D = UT.Duo, C = UT.CHARS; if (!D || !C.hac3ne) return; // Hac3ne n'est pas encore dans le jeu en ligne
  const { ATT, rejoint, ennemis, coup, attrape, tient, souffle, IMG, clamp } = D.outils;
  D.COMBOS.melange = { t: ['yac6', 'hac3ne'], nom: 'Mélange Interdit', d: 'le pet de Yac6 attrape les ennemis et les soulève, Hac3ne y vaporise son parfum : le nuage devient doré, gonfle et explose' };
  const MT = { place: 14, pet: 38, prend: 24, monte: 46, spray: 52, or: 66, dore: 84, claque: 118, boum: 126, total: 212, prise: 235, souffle: 360, haut: 265 };
  const doux = q => q * q * (3 - 2 * q);
  // largeur du nuage : il sort tout petit, puis le parfum le fait gonfler
  const large = t => 90 + 250 * doux(clamp(t / MT.prend, 0, 1)) + 210 * doux(clamp((t - MT.or) / (MT.boum - MT.or), 0, 1));

  ATT.melange = {
    chef: 'hac3ne', coup: 'duo2', ecart: 104, avant: 480, nuit: 182, carte: 3,
    proj(ctx, p) {
      const t = p.t, v = IMG('melange-0'), o = IMG('melange-1'), j = IMG('melange-2'), a = p.owner; if (!v || !o) return true;
      const k = large(t) / v.w, or = clamp((t - MT.or) / (MT.dore - MT.or), 0, 1), f = t > MT.dore ? (t - MT.dore) / (MT.boum - MT.dore) : 0;
      const bat = Math.sin(t * (0.2 + f * 0.5)) * (0.03 + f * 0.05);
      if (j && a && t > MT.spray && t < MT.dore + 8) { // le jet part du flacon et va jusqu'au nuage
        const d = Math.sign(p.x - a.x) || 1, x0 = a.x + d * 60, y0 = a.y - 82, L = Math.hypot(p.x - x0, p.y - y0) * 1.05 * clamp((t - MT.spray) / 9, 0, 1), s = L / j.w;
        ctx.save(); ctx.translate(x0, y0); ctx.scale(d, 1); ctx.rotate(Math.atan2(p.y - y0, Math.abs(p.x - x0))); ctx.globalAlpha *= clamp((MT.dore + 8 - t) / 8, 0, 1);
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium'; ctx.drawImage(j.c, 0, -j.h * 0.55 * s * (1 + Math.sin(t) * 0.05), L, j.h * s * (1 + Math.sin(t) * 0.05)); ctx.restore();
      }
      ctx.save(); ctx.translate(p.x + Math.sin(t * 1.9) * f * 7, p.y + Math.cos(t * 2.3) * f * 5); ctx.scale(k * (1 + bat), k * (1 - bat)); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
      if (or < 1) ctx.drawImage(v.c, -v.w / 2, -v.h / 2);
      if (or > 0) { ctx.globalAlpha *= or; ctx.drawImage(o.c, -350 / 698 * o.w, -v.h / 2); } // même nuage, mais l'image dorée a des étoiles autour
      ctx.restore(); return true;
    }
  };

  const repos = t => ['idle', (t / 7 | 0) % 8];
  const duo = (id, pose, fait) => { C[id].moves.duo2 = { id: 'duo2', duo: 'melange', total: MT.total, keepOnLand: true, noGrav: [0, MT.pet + MT.boum + 10], intang: [0, MT.pet + MT.boum + 24], hits: [], kf: [[0, 'castWind'], [MT.pet, 'cast'], [MT.total, 'idle']], pose,
    onFrame(me, g, f) { if (f <= MT.place) rejoint(me, g, f, MT.place); else if (f < MT.pet + MT.boum) me.vx = me.vy = 0; fait(me, g, f); } }; };
  duo('yac6', t => t < 10 ? repos(t) : t < 24 ? ['mouv', 1] : t < MT.pet - 2 ? ['mouv', 2] : t < MT.pet + 36 ? ['mouv', 3 + (t / 5 | 0) % 2] : t < MT.pet + MT.claque ? repos(t) : ['taunt', Math.min(5, 1 + ((t - MT.pet - MT.claque) / 6 | 0))], (me, g, f) => {
    if (f >= MT.pet && f <= MT.pet + 36) { me.y = g.stage.main.y - Math.sin((f - MT.pet) / 36 * Math.PI) * 46; me.grounded = f === MT.pet + 36; } // le pet le soulève
    if (f === 16) g.fx.dit(me, 'Ça vient…');
    if (f > 14 && f < MT.pet && f % 6 === 0) g.shake(3 + f / 8);
  });
  duo('hac3ne', t => t < MT.pet + 12 ? repos(t) : t < MT.pet + MT.spray - 8 ? ['guard', 1] : t < MT.pet + MT.spray ? ['sneutral', 1 + (t > MT.pet + MT.spray - 4)] : t < MT.pet + MT.dore + 6 ? ['sneutral', 3 + (t / 4 | 0) % 2] : t < MT.pet + MT.claque - 4 ? repos(t) : t < MT.pet + MT.boum + 30 ? ['taunt', 6] : repos(t), (me, g, f) => {
    if (f === MT.pet + 26) g.fx.dit(me, 'T\'as mangé quoi ?!');
    if (f !== MT.pet) return;
    const m = g.stage.main, d = me.facing, E = ennemis(me, g).filter(v => (v.x - me.x) * d > 0).sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x));
    let x = E.length ? E[0].x : me.x + d * 420; if (E[1] && Math.abs(E[1].x - x) < MT.prise * 1.8) x = (x + E[1].x) / 2; // entre les deux s'ils sont proches
    x = clamp(d > 0 ? Math.max(x, me.x + 300) : Math.min(x, me.x - 300), m.x + 150, m.x + m.w - 150);
    const y = me.duoP || me, x0 = y.x + d * 44;
    g.spawnProj({ owner: me, type: 'mouv', mouv: true, noTrail: true, ghost: true, wave: 9, x: x0, y: m.y - 66, vx: d * 0.001, vy: 0, r: 0, life: 400, hits: 99, color: '#8fd42a', color2: '#ffd23f', pris: [], x0, x1: x, tick: nuage, h: coup(0, 0, 0, 0, {}) });
    UT.Audio.play('fart', 1.4); UT.Audio.play('ko', 0.5); g.shake(18);
  });

  function nuage(g, p) {
    const o = p.owner, m = g.stage.main, t = p.t;
    const a = doux(clamp(t / MT.prend, 0, 1)), h = doux(clamp((t - MT.prend) / (MT.monte - MT.prend), 0, 1));
    p.x = p.x0 + (p.x1 - p.x0) * a; p.y = m.y - 66 - 70 * a - (MT.haut - 136) * h;
    if (t === MT.prend) { // il arrive sur les ennemis et les avale
      UT.Audio.play('beam', 0.6); g.shake(14); g.fx.ring(p.x, p.y, '#8fd42a', MT.prise); g.fx.dust(p.x - 90, m.y, 0, 1.5); g.fx.dust(p.x + 90, m.y, 0, 1.5);
      for (const v of ennemis(o, g)) if (Math.abs(v.x - p.x) < MT.prise && v.y > m.y - 380 && v.canBeHit()) g.hitFighter(o, v, coup(10, 0, 0, 0, { fixed: true, onHit: (a, v, g) => attrape(a, v, g, '', '#b8f060') }), p.dir, v.x, v.centerY, true);
    }
    if (t === MT.prend && p.pris.length) g.fx.text('ÇA PIQUE !', p.x, p.y - 180, '#b8f060', 40);
    if (t > MT.prend) tient(g, p, i => [(i % 2 ? 58 : -58) * (p.pris.length > 1 ? 1 : 0) + Math.sin(t * 0.16 + i * 2) * 14, 62 + Math.cos(t * 0.13 + i) * 10], 14);
    if (t > MT.spray && t < MT.dore && t % 11 === 0) UT.Audio.play('spray');
    if (t === MT.dore) { UT.Audio.play('special'); g.flash = 3; g.shake(10); g.fx.ring(p.x, p.y, '#ffd23f', 330); g.fx.text('MAISON ABH !', p.x, p.y - 190, '#ffd23f', 42); }
    if (t > MT.dore && t % 8 === 0) g.shake(3 + 9 * (t - MT.dore) / (MT.boum - MT.dore)); // il va craquer
    if (t === MT.claque) UT.Audio.play('whip');
    if (t < MT.boum) return;
    p.dead = true;
    g.fx.vfx(o, 'melange-boum', p.x, p.y, 900, { life: 40, flip: p.dir }); g.fx.ring(p.x, p.y, '#ffd23f', MT.souffle); g.fx.shock(p.x - 100, m.y, '#8fd42a'); g.fx.shock(p.x + 100, m.y, '#ffd23f');
    g.fx.text('ÇA SENT LE LUXE !', p.x, p.y - 210, '#ffd23f', 50); UT.Audio.play('ko'); UT.Audio.play('verre'); g.shake(38); g.flash = 6;
    souffle(g, p, MT.souffle, { pris: 23, loin: 21, kb: 600, kg: 7.5, ang: 52 });
  }
  Object.assign(UT.VFX.hac3ne, { 'melange-boum': 'melange-3' });
})();
