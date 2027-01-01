// ============================================================
//  ULTIMATE TOY - Les Toys : poses d'animation, stats, attaques
// ============================================================
(function () {
  // Pose = angles en degrés.
  // Bras : 0 = pendant, 90 = tendu devant, 180 = levé (relatif au buste).
  // Jambes : 0 = vers le bas, + vers l'avant. Genou négatif = plié vers l'arrière.
  // P(penché, baisse hanches, tête, brasAvant[épaule,coude], brasArrière[épaule,coude], jambeAvant[hanche,genou], jambeArrière[hanche,genou], rotation, décalageY)
  function P(lean, hy, head, afS, afE, abS, abE, lfH, lfK, lbH, lbK, rot, oy) {
    return { lean, hy, head, afS, afE, abS, abE, lfH, lfK, lbH, lbK, rot: rot || 0, oy: oy || 0 };
  }

  const POSES = {
    idle: P(6, 2, 0, 35, 95, 25, 100, 14, -12, -12, -6),
    crouch: P(22, 18, 5, 40, 90, 30, 95, 62, -115, -8, -95),
    jumpUp: P(8, -4, -5, 130, 30, -40, 50, 70, -105, -15, -35),
    flip: P(10, -4, 0, 120, 60, 110, 60, 90, -130, 60, -120),
    fall: P(0, -2, 5, 150, 25, 135, 30, 25, -50, -15, -25),
    land: P(20, 14, 8, 30, 80, 20, 80, 45, -90, -20, -70),
    guard: P(8, 6, 4, 75, 125, 65, 125, 22, -20, -22, -8),
    spotdodge: P(-14, 4, -10, 20, 110, 10, 110, 10, -10, -22, -10),
    roll: P(38, 8, 10, -55, 30, -75, 25, 72, -70, -55, -45),
    airdodge: P(20, 0, 0, 40, 120, 30, 120, 50, -100, -10, -90),
    hurt: P(-28, 0, -18, -35, 20, -60, 15, 18, -25, -25, -10),
    tumble: P(0, 0, 0, 160, 10, -150, 10, 60, -30, -60, -30),
    down: P(0, 0, 0, 160, 20, 170, 10, 10, -10, -10, -20, -90, 40),
    dizzy: P(4, 2, 14, 10, 30, -10, 30, 15, -10, -15, -10),
    wall: P(-10, 0, -10, 160, 20, 120, 40, 40, -60, 10, -80),
    // attaques
    punchWind: P(-8, 4, 0, 30, 130, 50, 110, 28, -18, -22, -6),
    punch: P(16, 4, -4, 92, 4, -25, 95, 34, -12, -34, -4),
    punch2: P(18, 4, -4, 10, 120, 92, 4, 34, -12, -34, -4),
    hook: P(24, 6, -4, 100, -5, -40, 60, 40, -15, -38, -4),
    upper: P(-12, -6, -12, 170, 10, -20, 70, 18, -35, -30, -10),
    kickWind: P(-18, 2, 0, 40, 70, 10, 90, 85, -120, -10, -8),
    kick: P(-28, 0, 4, 20, 60, -40, 60, 98, 0, -14, -6),
    sweep: P(28, 24, 6, 70, 40, -60, 40, 92, -2, -70, -95),
    heavyWind: P(-22, 6, -6, -70, 100, -85, 80, 28, -25, -30, -8),
    heavy: P(32, 8, -6, 100, -4, 70, 20, 48, -30, -44, -6),
    slideP: P(-38, 28, -10, 30, 70, -120, 30, 88, 0, 25, -130),
    nairA: P(10, 0, 0, 60, 120, 50, 120, 80, -130, 40, -120),
    nairB: P(0, -2, 0, 100, 0, -95, 0, 70, -15, -70, -15, 0),
    fairWind: P(-10, 0, 0, 60, 60, -40, 60, 80, -120, -10, -60),
    fairP: P(-22, 0, 4, 40, 50, -50, 40, 100, 0, -20, -70),
    uairP: P(-35, 0, -20, 160, 20, -60, 50, 165, 0, -10, -60),
    dairWind: P(0, 0, 5, 130, 40, 140, 40, 70, -110, 20, -90),
    dairP: P(12, 0, 15, 150, 25, 160, 25, 0, 0, 12, -20),
    grabP: P(18, 4, 0, 90, 0, 85, 8, 30, -12, -30, -4),
    throwU: P(-10, 0, -12, 170, 10, 165, 10, 15, -20, -15, -10),
    throwF: P(28, 6, 0, 110, 0, 80, 20, 40, -15, -40, -5),
    throwB: P(-30, 6, -10, -100, 0, -110, 20, 20, -15, -30, -5),
    throwD: P(35, 14, 15, 20, 0, 30, 0, 45, -50, -30, -30),
    castWind: P(-12, 4, 0, -45, 100, -55, 100, 25, -15, -25, -5),
    cast: P(14, 4, 0, 92, 0, 85, 10, 34, -14, -34, -4),
    slam: P(40, 24, 20, 15, 0, 25, 0, 70, -115, -35, -80),
    slamAir: P(10, 0, 20, 170, 30, 170, 30, 20, -60, -10, -50),
    rise: P(-10, -4, -15, 175, 0, 60, 60, 40, -90, -10, -10),
    riseKick: P(-30, 0, -15, 160, 10, -40, 50, 170, 0, -10, -40),
    counterP: P(-6, 8, 0, 70, 130, 80, 130, 25, -25, -25, -10),
    dashPunch: P(40, 6, -4, 95, 0, -60, 40, 60, -40, -50, -30),
    // emotes / victoire
    wave: P(4, 2, 8, 170, 30, 20, 90, 14, -12, -12, -6),
    wave2: P(4, 2, 8, 150, 60, 20, 90, 14, -12, -12, -6),
    cross: P(-4, 2, -6, 70, 140, 75, 135, 16, -10, -16, -4),
    dance1: P(10, 6, 10, 150, 40, 30, 90, 40, -60, -10, -5),
    dance2: P(-10, 6, -10, 30, 90, 150, 40, 10, -5, -40, -60),
    victory: P(-4, 0, -6, 145, 45, 20, 120, 16, -12, -14, -6)
  };

  const POSE_KEYS = ['lean', 'hy', 'head', 'afS', 'afE', 'abS', 'abE', 'lfH', 'lfK', 'lbH', 'lbK', 'rot', 'oy'];

  function H(f0, f1, x, y, w, h, dmg, kb, kg, ang, extra) {
    return Object.assign({ f: [f0, f1], x, y, w, h, dmg, kb, kg, ang }, extra || {});
  }

  // ---------- Attaques classiques (communes, adaptées au style) ----------
  function normals(c) {
    const st = c.style;
    const ft = st === 'kicker'
      ? { kf: [[0, 'kickWind'], [6, 'kick'], [16, 'kick'], [26, 'idle']], fx: 'arc' }
      : st === 'dark'
        ? { kf: [[0, 'heavyWind'], [7, 'heavy'], [16, 'heavy'], [26, 'idle']], fx: 'arc' }
        : { kf: [[0, 'punchWind'], [6, 'hook'], [16, 'hook'], [26, 'idle']], fx: 'punch' };
    const j3 = st === 'kicker'
      ? [[0, 'kickWind'], [6, 'kick'], [16, 'kick'], [28, 'idle']]
      : [[0, 'punchWind'], [6, 'hook'], [16, 'hook'], [28, 'idle']];
    return {
      jab1: { total: 16, kf: [[0, 'punchWind'], [3, 'punch'], [9, 'punch'], [16, 'idle']],
        hits: [H(3, 6, 42, -66, 48, 28, 3, 150, 0.5, 30, { fx: 'punch' })], chain: 'jab2', chainWin: [6, 16] },
      jab2: { total: 16, kf: [[0, 'punch'], [3, 'punch2'], [9, 'punch2'], [16, 'idle']],
        hits: [H(3, 6, 42, -66, 48, 28, 3, 150, 0.5, 30, { fx: 'punch' })], chain: 'jab3', chainWin: [6, 16] },
      jab3: { total: 28, kf: j3,
        hits: [H(6, 9, 52, -62, 58, 38, 6, 360, 6, 38, { fx: 'arc' })] },
      ftilt: { total: 26, kf: ft.kf, vel: [{ f: [2, 8], vx: 280 }],
        hits: [H(7, 10, 58, -58, 64, 36, 8, 330, 7.5, 35, { fx: ft.fx })] },
      utilt: { total: 26, kf: [[0, 'crouch'], [5, 'upper'], [14, 'upper'], [26, 'idle']],
        hits: [H(5, 11, 18, -112, 66, 52, 7, 330, 6.5, 88, { fx: 'arc' })] },
      dtilt: { total: 22, kf: [[0, 'crouch'], [4, 'sweep'], [12, 'sweep'], [22, 'crouch']],
        hits: [H(4, 8, 52, -12, 66, 26, 6, 250, 4, 22, { fx: 'arc' })] },
      slide: { total: 32, kf: [[0, 'slideP'], [24, 'slideP'], [32, 'crouch']], dust: true,
        vel: [{ f: [1, 6], vx: 950 }, { f: [7, 22], mul: 0.95 }],
        hits: [H(3, 16, 36, -16, 76, 30, 9, 360, 6, 72, { fx: 'none' })] },
      nair: { total: 30, air: true, landLag: 6, kf: [[0, 'nairA'], [6, 'nairB'], [18, 'nairB', 360], [30, 'fall', 360]],
        hits: [H(6, 18, 0, -56, 106, 98, 7, 290, 5, 50, { fx: 'arc' })] },
      fair: { total: 30, air: true, landLag: 8, kf: [[0, 'fairWind'], [7, 'fairP'], [14, 'fairP'], [30, 'fall']],
        hits: [H(7, 11, 54, -56, 62, 44, 9, 370, 8, 40, { fx: 'arc' })] },
      uair: { total: 28, air: true, landLag: 6, kf: [[0, 'fall'], [5, 'uairP'], [13, 'uairP'], [28, 'fall']],
        hits: [H(5, 12, 10, -120, 82, 50, 7, 350, 7, 86, { fx: 'arc' })] },
      dair: { total: 34, air: true, landLag: 12, kf: [[0, 'dairWind'], [9, 'dairP'], [18, 'dairP'], [34, 'fall']],
        hits: [H(9, 14, 6, -6, 56, 48, 10, 300, 7.5, -78, { fx: 'burst' })] },
      grab: { total: 28, kf: [[0, 'idle'], [5, 'grabP'], [12, 'grabP'], [28, 'idle']],
        hits: [H(5, 8, 42, -60, 54, 54, 0, 0, 0, 0, { grab: true, fx: 'none' })] }
    };
  }

  // ---------- Projections (après une saisie) ----------
  function throwMove(dir) {
    const data = {
      F: { pose: 'throwF', h: H(0, 0, 0, 0, 0, 0, 8, 430, 8, 35), hold: [48, 0] },
      B: { pose: 'throwB', h: H(0, 0, 0, 0, 0, 0, 9, 470, 8.5, 145), hold: [-40, -10] },
      U: { pose: 'throwU', h: H(0, 0, 0, 0, 0, 0, 7, 480, 7.5, 88), hold: [10, -70] },
      D: { pose: 'throwD', h: H(0, 0, 0, 0, 0, 0, 6, 330, 3.5, 82), hold: [36, 8] }
    }[dir];
    return {
      total: 26, isThrow: true, kf: [[0, 'grabP'], [8, data.pose], [18, data.pose], [26, 'idle']], hits: [],
      onFrame(me, g, f) {
        const v = me.grabbed;
        if (!v) return;
        const k = Math.min(1, f / 8);
        v.x = me.x + me.facing * (40 + (data.hold[0] - 40) * k);
        v.y = me.y + data.hold[1] * k;
        v.vx = 0; v.vy = 0;
        if (f === 10) {
          me.grabbed = null;
          v.grabbedBy = null;
          g.hitFighter(me, v, data.h, me.facing, v.x, v.y - 60, false);
        }
      }
    };
  }

  // ---------- Attaques spé propres à chaque Toy ----------
  function specialsElsaho() {
    return {
      nspec: { total: 34, cd: 50, keepOnLand: true, noGrav: [6, 18],
        kf: [[0, 'castWind'], [10, 'cast'], [26, 'cast'], [34, 'idle']], hits: [],
        onFrame(me, g, f) {
          if (f === 6 && !me.grounded) me.vy = 0;
          if (f === 10) {
            g.spawnProj({ owner: me, type: 'ball', x: me.x + me.facing * 52, y: me.y - 64, vx: me.facing * 980, vy: 0,
              r: 22, life: 62, h: H(0, 0, 0, 0, 0, 0, 8, 340, 6, 30), color: me.pal.energy, color2: me.pal.energy2 });
            UT.Audio.play('proj');
          }
        } },
      sspec: { total: 36, keepOnLand: true, noGrav: [0, 22],
        kf: [[0, 'castWind'], [7, 'dashPunch'], [22, 'dashPunch'], [36, 'idle']],
        vel: [{ f: [7, 19], vx: 1350, vy: 0 }, { f: [20, 30], mul: 0.85 }],
        hits: [H(8, 20, 42, -62, 66, 50, 11, 420, 8.5, 35, { fx: 'punch' })],
        onStart(me) { if (!me.grounded) me.usedSideB = true; },
        onFrame(me, g, f) { if (f === 7) { UT.Audio.play('dash'); me.trail = 16; } } },
      uspec: { total: 42, landLag: 10,
        kf: [[0, 'crouch'], [3, 'rise'], [13, 'riseKick', 360], [24, 'fall', 360], [42, 'fall', 360]],
        hits: [H(3, 12, 10, -70, 72, 92, 2.5, 260, 0, 88, { fixed: true, every: 4, tag: 1, fx: 'none' }),
          H(13, 18, 22, -112, 82, 62, 6, 480, 7, 78, { tag: 2, fx: 'arc' })],
        onStart(me) { me.usedUpB = true; },
        onFrame(me, g, f) {
          if (f === 3) {
            me.vy = -1500; me.grounded = false; me.y -= 2;
            me.vx = me.dirX() * 350;
            UT.Audio.play('special'); me.trail = 14;
            g.fx.ring(me.x, me.y, me.pal.energy, 50);
            g.fx.vfx(me, 'rise', 0, -40, 190, { follow: me, rot: -Math.PI / 2, life: 18 });
          }
        } },
      dspec: { total: 40, keepOnLand: true,
        kf: [[0, 'crouch'], [3, 'slamAir'], [13, 'slamAir'], [14, 'slam'], [30, 'slam'], [40, 'idle']],
        hits: [H(7, 13, 0, -22, 62, 52, 8, 300, 5, -70, { tag: 1, fx: 'none' }),
          H(14, 18, 0, -30, 190, 64, 13, 520, 9, 65, { tag: 2, away: true, fx: 'burst' })],
        onFrame(me, g, f) {
          if (f === 2 && me.grounded) { me.vy = -650; me.grounded = false; me.y -= 2; }
          if (f >= 4 && f < 14) {
            if (me.grounded) { me.moveT = 13; return; }
            if (f >= 6) { me.vy = 2000; me.vx *= 0.9; }
            if (f === 12) me.moveT = 8;
          }
          if (f === 14) {
            g.shake(9);
            UT.Audio.play('hit', 0.8);
            g.fx.shock(me.x, me.y, me.pal.energy);
            g.fx.vfx(me, 'shock', me.x, me.y + 8, 170, { bottom: true, life: 24 });
            for (const d of [-1, 1]) {
              g.spawnProj({ owner: me, type: 'wave', x: me.x + d * 40, y: me.y - 20, vx: d * 820, vy: 0,
                r: 22, life: 26, h: H(0, 0, 0, 0, 0, 0, 7, 380, 7, 55), color: me.pal.energy, color2: me.pal.energy2 });
            }
          }
        } }
    };
  }

  // Elsaho (planches V2) : à la fin du Rush Bleu, il frappe le ballon de foot qui part droit devant
  function specialsElsahoFoot() {
    const E = specialsElsaho(), rush = E.sspec.onFrame;
    E.sspec.onFrame = function (me, g, f) {
      rush(me, g, f);
      if (f === 21) {
        g.spawnProj({ owner: me, type: 'foot', x: me.x + me.facing * 50, y: me.y - 30, vx: me.facing * 1250, vy: 0,
          r: 18, life: 36, h: H(0, 0, 0, 0, 0, 0, 5, 300, 5, 30), color: me.pal.energy, color2: me.pal.energy2 });
        UT.Audio.play('proj');
      }
    };
    return E;
  }

  function specialsNasta() {
    return {
      nspec: { total: 36, cd: 70, keepOnLand: true, noGrav: [6, 20],
        kf: [[0, 'castWind'], [12, 'cast'], [28, 'cast'], [36, 'idle']], hits: [],
        onFrame(me, g, f) {
          if (f === 6 && !me.grounded) me.vy = 0;
          if (f === 12) {
            g.spawnProj({ owner: me, type: 'orb', x: me.x + me.facing * 54, y: me.y - 64, vx: me.facing * 620, vy: 0,
              r: 25, life: 80, hits: 4, every: 8,
              h: H(0, 0, 0, 0, 0, 0, 3, 170, 0, 50, { fixed: true }),
              finalH: H(0, 0, 0, 0, 0, 0, 6, 420, 7, 42),
              color: me.pal.energy, color2: me.pal.energy2 });
            UT.Audio.play('proj');
          }
        } },
      sspec: { total: 30, keepOnLand: true, noGrav: [0, 18], intang: [5, 12],
        kf: [[0, 'castWind'], [5, 'roll'], [13, 'punch'], [30, 'idle']],
        vel: [{ f: [5, 12], vx: 2300, vy: 0 }, { f: [13, 20], mul: 0.6 }],
        hits: [H(5, 13, -30, -60, 150, 84, 10, 400, 8, 40, { fx: 'burst' })],
        onStart(me) { if (!me.grounded) me.usedSideB = true; },
        onFrame(me, g, f) { if (f === 5) { UT.Audio.play('dash'); me.trail = 14; } } },
      uspec: { total: 40, landLag: 10,
        kf: [[0, 'crouch'], [4, 'upper'], [18, 'fall'], [40, 'fall']],
        hits: [H(4, 14, 16, -90, 62, 104, 10, 480, 8, 85, { fx: 'arc' })],
        onStart(me) { me.usedUpB = true; },
        onFrame(me, g, f) {
          if (f === 4) {
            me.vy = -1650; me.grounded = false; me.y -= 2;
            me.vx = me.dirX() * 250;
            g.fx.lightning(me.x, me.y + 10, me.x, me.y - 260, me.pal.energy);
            UT.Audio.play('special'); me.trail = 12;
          }
        } },
      dspec: { total: 42, noGrav: [0, 22],
        kf: [[0, 'slamAir'], [10, 'slam'], [30, 'slam'], [42, 'idle']],
        hits: [H(11, 18, 78, -36, 92, 74, 12, 470, 8.5, 70, { away: true, tag: 1, fx: 'none' }),
          H(11, 18, -78, -36, 92, 74, 12, 470, 8.5, 70, { away: true, tag: 2, fx: 'none' })],
        onFrame(me, g, f) {
          if (f === 1 && !me.grounded) me.vy = 0;
          if (f === 11) {
            g.fx.spikes(me.x + 78, me.y, me.pal.energy);
            g.fx.spikes(me.x - 78, me.y, me.pal.energy);
            g.shake(6);
            UT.Audio.play('special');
          }
        } }
    };
  }

  // Nasta (planches V2) : lait et mangas — brique lancée, poing violet, geyser de lait, mode manga
  // (specialsNasta reste la base empruntée par d'autres Toys)
  function specialsNastaLait() {
    const N = specialsNasta(), punch = N.sspec.onFrame;
    N.nspec = { total: 34, cd: 60, keepOnLand: true, noGrav: [6, 18],
      kf: [[0, 'castWind'], [10, 'cast'], [26, 'cast'], [34, 'idle']], hits: [],
      onFrame(me, g, f) {
        if (f === 6 && !me.grounded) me.vy = 0;
        if (f === 10) {
          // la brique part en cloche et éclabousse de lait là où elle tombe
          g.spawnProj({ owner: me, type: 'carton', x: me.x + me.facing * 50, y: me.y - 72, vx: me.facing * 880, vy: -420,
            r: 22, life: 70, splash: 'splash', splashSize: 150,
            h: H(0, 0, 0, 0, 0, 0, 9, 380, 7, 40), color: '#f4f4f6', color2: me.pal.energy2 });
          UT.Audio.play('proj');
        }
      } };
    N.sspec.hits = [H(5, 13, -30, -60, 150, 84, 10, 400, 8, 40, { fx: 'arc' })];
    N.sspec.onFrame = function (me, g, f) {
      punch(me, g, f);
      if (f === 13) g.fx.vfx(me, 'arc', 62, -62, 140, { follow: me, life: 14 });
    };
    N.uspec.onFrame = function (me, g, f) {
      if (f === 4) {
        me.vy = -1650; me.grounded = false; me.y -= 2;
        me.vx = me.dirX() * 250;
        // il s'envole sur un jet de lait
        const s = g.fx.vfx(me, 'splash', me.x, me.y + 8, 170, { bottom: true, life: 24 });
        g.fx.vfx(me, 'rise', 0, 30, 150, { follow: me, rot: -Math.PI / 2, life: 16 });
        if (!s) g.fx.lightning(me.x, me.y + 10, me.x, me.y - 260, me.pal.energy);
        UT.Audio.play('special'); me.trail = 12;
      }
    };
    N.dspec = { total: 42, noGrav: [0, 22],
      kf: [[0, 'slamAir'], [10, 'slam'], [30, 'slam'], [42, 'idle']],
      hits: [H(11, 18, 0, -60, 210, 120, 12, 470, 8.5, 70, { away: true, fx: 'none' })],
      onFrame(me, g, f) {
        if (f === 1 && !me.grounded) me.vy = 0;
        if (f === 11) {
          // il ouvre son manga : explosion violette tout autour de lui
          const s = g.fx.vfx(me, 'burst', 0, -64, 210, { follow: me, life: 18 });
          g.fx.vfx(me, 'manga', 0, -70, 250, { follow: me, life: 28 });
          if (!s) { g.fx.spikes(me.x + 78, me.y, me.pal.energy); g.fx.spikes(me.x - 78, me.y, me.pal.energy); }
          g.shake(6);
          UT.Audio.play('special');
        }
      } };
    return N;
  }

  function specialsBanane() {
    return {
      nspec: { total: 40, cd: 100, keepOnLand: true, noGrav: [6, 22],
        kf: [[0, 'castWind'], [14, 'cast'], [30, 'cast'], [40, 'idle']], hits: [],
        onFrame(me, g, f) {
          if (f === 6 && !me.grounded) me.vy = 0;
          if (f === 14) {
            g.spawnProj({ owner: me, type: 'hole', x: me.x + me.facing * 60, y: me.y - 64, vx: me.facing * 380, vy: 0,
              r: 28, life: 120, pull: 1600, pullR: 300,
              h: H(0, 0, 0, 0, 0, 0, 12, 460, 8, 50), color: me.pal.energy, color2: me.pal.energy2 });
            UT.Audio.play('proj');
          }
        } },
      sspec: { total: 42, keepOnLand: true, noGrav: [0, 22],
        kf: [[0, 'heavyWind'], [9, 'heavy'], [24, 'heavy'], [42, 'idle']],
        vel: [{ f: [8, 18], vx: 1050, vy: 0 }, { f: [19, 30], mul: 0.85 }],
        hits: [H(10, 19, 52, -58, 92, 72, 14, 520, 10, 32, { fx: 'arc' })],
        onStart(me) { if (!me.grounded) me.usedSideB = true; },
        onFrame(me, g, f) { if (f === 8) { UT.Audio.play('dash'); me.trail = 16; } } },
      uspec: { total: 46, landLag: 12,
        kf: [[0, 'crouch'], [5, 'rise'], [27, 'riseKick', 720], [46, 'fall', 720]],
        hits: [H(5, 26, 0, -60, 82, 124, 2.5, 220, 0, 90, { fixed: true, every: 5, tag: 1, fx: 'none' }),
          H(27, 31, 12, -112, 92, 72, 7, 520, 7.5, 80, { tag: 2, fx: 'arc' })],
        onStart(me) { me.usedUpB = true; },
        onFrame(me, g, f) {
          if (f === 5) {
            me.vy = -1350; me.grounded = false; me.y -= 2;
            me.vx = me.dirX() * 280;
            if (!g.fx.vfx(me, 'pillar', me.x, me.y + 6, 210, { bottom: true, life: 26 })) g.fx.pillar(me.x, me.y, me.pal.energy);
            UT.Audio.play('special'); me.trail = 20;
          }
        } },
      dspec: { total: 40, counter: [3, 28], noGrav: [0, 28],
        kf: [[0, 'counterP'], [34, 'counterP'], [40, 'idle']], hits: [],
        onFrame(me, g, f) {
          if (f === 1 && !me.grounded) me.vy = 0;
          if (f === 3 && !g.fx.vfx(me, 'ring', me.x, me.y + 14, 180, { bottom: true, life: 30 })) g.fx.ring(me.x, me.y - 60, me.pal.energy, 70);
        },
        onCounter(me, att, g) {
          const dir = att.x >= me.x ? 1 : -1;
          me.facing = dir;
          me.x = att.x - dir * 50;
          g.fx.text('CONTRE !', me.x, me.y - 150, me.pal.energy2);
          g.fx.burst(att.x, att.y - 60, me.pal.energy, 2);
          g.fx.vfx(me, 'counter', att.x, att.y - 60, 160, { life: 22 });
          me.startMove('counterHit', g);
          me.intangible = 26;
          g.hitFighter(me, att, H(0, 0, 0, 0, 0, 0, 16, 600, 11, 40), dir, att.x, att.y - 60, false);
          g.shake(12);
          UT.Audio.play('parry');
        } },
      counterHit: { total: 26, kf: [[0, 'heavy'], [16, 'heavy'], [26, 'idle']], hits: [] }
    };
  }

  // Dadil : rapide et à distance — rayon d'énergie, glissade éclair
  function specialsDadil() {
    const E = specialsElsaho(), N = specialsNasta();
    return {
      nspec: { total: 34, cd: 55, keepOnLand: true, noGrav: [6, 20],
        kf: [[0, 'castWind'], [11, 'cast'], [26, 'cast'], [34, 'idle']], hits: [],
        onFrame(me, g, f) {
          if (f === 6 && !me.grounded) me.vy = 0;
          if (f === 11) {
            g.spawnProj({ owner: me, type: 'ball', x: me.x + me.facing * 58, y: me.y - 62, vx: me.facing * 1500, vy: 0,
              r: 30, life: 40, h: H(0, 0, 0, 0, 0, 0, 9, 380, 7, 25), color: me.pal.energy, color2: me.pal.energy2 });
            g.fx.ring(me.x + me.facing * 58, me.y - 62, me.pal.energy, 40);
            UT.Audio.play('proj');
          }
        } },
      sspec: Object.assign(N.sspec, { intang: [5, 9] }),
      uspec: E.uspec,
      dspec: N.dspec
    };
  }

  // Branlyx : cogneur lourd — canon d'énergie, charge cyclone, tornade montante
  function specialsBranlyx() {
    const E = specialsElsaho(), N = specialsNasta(), B = specialsBanane();
    const ns = N.nspec;
    ns.total = 40; ns.cd = 85;
    ns.kf = [[0, 'castWind'], [14, 'cast'], [30, 'cast'], [40, 'idle']];
    ns.onFrame = function (me, g, f) {
      if (f === 6 && !me.grounded) me.vy = 0;
      if (f === 14) {
        g.spawnProj({ owner: me, type: 'orb', x: me.x + me.facing * 56, y: me.y - 64, vx: me.facing * 470, vy: 0,
          r: 32, life: 90, hits: 5, every: 8,
          h: H(0, 0, 0, 0, 0, 0, 3, 170, 0, 50, { fixed: true }),
          finalH: H(0, 0, 0, 0, 0, 0, 8, 460, 8, 40),
          color: me.pal.energy, color2: me.pal.energy2 });
        g.shake(4);
        UT.Audio.play('proj');
      }
    };
    return { nspec: ns, sspec: B.sspec, uspec: B.uspec, dspec: E.dspec };
  }

  // MTN Unity : le Roi des Pigeons — lance ses pigeons, charge royale, envol et nuée au sol
  function specialsMtn() {
    const E = specialsElsaho();
    const bird = (me, x, y, vx, vy, life, dmg, kb) => ({ owner: me, type: 'bird', x, y, vx, vy, r: 26, life,
      h: H(0, 0, 0, 0, 0, 0, dmg, kb, 6, 30), color: me.pal.energy, color2: me.pal.energy2 });
    return {
      nspec: { total: 36, cd: 60, keepOnLand: true, noGrav: [6, 20],
        kf: [[0, 'castWind'], [11, 'cast'], [28, 'cast'], [36, 'idle']], hits: [],
        onFrame(me, g, f) {
          if (f === 6 && !me.grounded) me.vy = 0;
          if (f === 11) {
            // deux pigeons : un droit devant, un qui monte légèrement
            g.spawnProj(bird(me, me.x + me.facing * 56, me.y - 66, me.facing * 820, 0, 58, 8, 330));
            g.spawnProj(bird(me, me.x + me.facing * 46, me.y - 86, me.facing * 700, -160, 52, 5, 250));
            g.fx.ring(me.x + me.facing * 56, me.y - 66, me.pal.energy, 44);
            UT.Audio.play('proj');
          }
        } },
      sspec: E.sspec,
      uspec: E.uspec,
      dspec: Object.assign(E.dspec, {
        onFrame(me, g, f) {
          if (f === 2 && me.grounded) { me.vy = -650; me.grounded = false; me.y -= 2; }
          if (f >= 4 && f < 14) {
            if (me.grounded) { me.moveT = 13; return; }
            if (f >= 6) { me.vy = 2000; me.vx *= 0.9; }
            if (f === 12) me.moveT = 8;
          }
          if (f === 14) {
            g.shake(9);
            UT.Audio.play('hit', 0.8);
            g.fx.shock(me.x, me.y, me.pal.energy);
            // la nuée : des pigeons s'envolent des deux côtés
            for (const d of [-1, 1]) {
              g.spawnProj(bird(me, me.x + d * 40, me.y - 30, d * 760, -120, 34, 6, 360));
              g.spawnProj(bird(me, me.x + d * 24, me.y - 60, d * 520, -420, 30, 4, 300));
            }
          }
        } })
    };
  }

  // Manoxlababy (Yohan) : danseur — notes de musique, pas de danse, tornade groove, et la rage du mauvais perdant
  function specialsYohan() {
    const N = specialsNasta(), B = specialsBanane(), X = specialsBranlyx();
    return {
      nspec: { total: 34, cd: 55, keepOnLand: true, noGrav: [6, 20],
        kf: [[0, 'castWind'], [10, 'cast'], [26, 'cast'], [34, 'idle']], hits: [],
        onFrame(me, g, f) {
          if (f === 6 && !me.grounded) me.vy = 0;
          if (f === 10) {
            // trois notes qui ondulent
            [[0, 0], [-26, 6], [26, 12]].forEach(([dy, delay], i) => {
              g.spawnProj({ owner: me, type: 'note', x: me.x + me.facing * (50 - delay * 2), y: me.y - 70 + dy, vx: me.facing * (760 - i * 60), vy: 0,
                r: 20, life: 52, wave: i * 2.1, h: H(0, 0, 0, 0, 0, 0, 4, 260, 4, 30), color: i === 1 ? '#ffd23f' : me.pal.energy, color2: me.pal.energy2 });
            });
            g.fx.ring(me.x + me.facing * 50, me.y - 70, me.pal.energy, 40);
            UT.Audio.play('proj');
          }
        } },
      sspec: Object.assign(N.sspec, { intang: [5, 9] }),
      uspec: X.uspec,
      dspec: B.dspec,
      counterHit: B.counterHit
    };
  }

  // Bena : le lutteur — boule sacrée dorée, charge, lutte divine, et suplex qui fait trembler le sol
  function specialsBena() {
    const E = specialsElsaho();
    E.nspec.onFrame = function (me, g, f) {
      if (f === 6 && !me.grounded) me.vy = 0;
      if (f === 10) {
        g.spawnProj({ owner: me, type: 'ball', x: me.x + me.facing * 56, y: me.y - 62, vx: me.facing * 900, vy: 0,
          r: 27, life: 60, h: H(0, 0, 0, 0, 0, 0, 10, 380, 7, 30), color: me.pal.energy, color2: me.pal.energy2 });
        g.fx.ring(me.x + me.facing * 56, me.y - 62, me.pal.energy, 46);
        UT.Audio.play('proj');
      }
    };
    E.dspec.hits[1] = H(14, 18, 0, -30, 170, 70, 15, 560, 10, 80, { tag: 2, away: true, fx: 'burst' });
    return E;
  }

  // Tyzus : le gamer — manette boomerang, jeton lancé, ascension, et pluie de mangas
  function specialsTyzus() {
    const E = specialsElsaho();
    return {
      nspec: { total: 34, cd: 64, keepOnLand: true, noGrav: [6, 18],
        kf: [[0, 'castWind'], [10, 'cast'], [26, 'cast'], [34, 'idle']], hits: [],
        onFrame(me, g, f) {
          if (f === 6 && !me.grounded) me.vy = 0;
          if (f === 10) {
            // la manette part puis revient (2 touches possibles)
            g.spawnProj({ owner: me, type: 'pad', x: me.x + me.facing * 54, y: me.y - 64, vx: me.facing * 1150, vy: 0,
              r: 24, life: 76, hits: 2, every: 26, h: H(0, 0, 0, 0, 0, 0, 6, 300, 5, 40), color: me.pal.energy, color2: me.pal.energy2 });
            UT.Audio.play('proj');
          }
        } },
      sspec: { total: 34, cd: 50, keepOnLand: true, noGrav: [0, 20],
        kf: [[0, 'castWind'], [8, 'dashPunch'], [20, 'dashPunch'], [34, 'idle']],
        vel: [{ f: [6, 14], vx: 900, vy: 0 }, { f: [15, 26], mul: 0.8 }],
        hits: [H(8, 14, 36, -60, 60, 50, 6, 300, 6, 30, { fx: 'punch' })],
        onStart(me) { if (!me.grounded) me.usedSideB = true; },
        onFrame(me, g, f) {
          if (f === 6) { UT.Audio.play('dash'); me.trail = 12; }
          if (f === 12) {
            g.spawnProj({ owner: me, type: 'coin', x: me.x + me.facing * 60, y: me.y - 60, vx: me.facing * 1150, vy: 0,
              r: 24, life: 44, h: H(0, 0, 0, 0, 0, 0, 9, 400, 7, 25), color: '#3f8cff', color2: me.pal.energy2 });
            UT.Audio.play('proj');
          }
        } },
      uspec: E.uspec,
      dspec: Object.assign(E.dspec, {
        onFrame(me, g, f) {
          if (f === 2 && me.grounded) { me.vy = -650; me.grounded = false; me.y -= 2; }
          if (f >= 4 && f < 14) {
            if (me.grounded) { me.moveT = 13; return; }
            if (f >= 6) { me.vy = 2000; me.vx *= 0.9; }
            if (f === 12) me.moveT = 8;
          }
          if (f === 14) {
            g.shake(8);
            UT.Audio.play('hit', 0.8);
            g.fx.shock(me.x, me.y, me.pal.energy);
            g.fx.vfx(me, 'shock', me.x, me.y + 8, 170, { bottom: true, life: 24 });
            // les pages de manga s'envolent des deux côtés
            for (const d of [-1, 1]) for (const k of [0, 1]) {
              g.spawnProj({ owner: me, type: 'page', x: me.x + d * (30 + k * 20), y: me.y - 40 - k * 30, vx: d * (720 - k * 220), vy: -260 - k * 300,
                r: 20, life: 30, h: H(0, 0, 0, 0, 0, 0, 5, 330, 5, 50), color: me.pal.energy, color2: '#ffffff' });
            }
          }
        } })
    };
  }

  // Toumi : le tisseur masqué — toile lancée, balancement, fil tendu, et atterrissage qui fait trembler le sol
  function specialsToumi() {
    const E = specialsElsaho();
    const web = (me, x, y, vx, vy, r, life, dmg, kb) => ({ owner: me, type: 'web', x, y, vx, vy, r, life,
      h: H(0, 0, 0, 0, 0, 0, dmg, kb, 5, 35), color: me.pal.energy, color2: me.pal.energy2 });
    E.nspec = { total: 32, cd: 52, keepOnLand: true, noGrav: [6, 18],
      kf: [[0, 'castWind'], [9, 'cast'], [24, 'cast'], [32, 'idle']], hits: [],
      onFrame(me, g, f) {
        if (f === 6 && !me.grounded) me.vy = 0;
        if (f === 9) {
          g.spawnProj(web(me, me.x + me.facing * 56, me.y - 66, me.facing * 1080, 0, 30, 44, 7, 280));
          UT.Audio.play('proj');
        }
      } };
    // balancement : il file vers l'avant accroché à sa toile
    E.sspec.vel = [{ f: [7, 19], vx: 1450, vy: -120 }, { f: [20, 30], mul: 0.85 }];
    E.sspec.hits = [H(8, 20, 40, -66, 70, 56, 10, 400, 8, 40, { fx: 'punch' })];
    // atterrissage : deux petites toiles partent au ras du sol
    const slam = E.dspec.onFrame;
    E.dspec.onFrame = function (me, g, f) {
      slam.call(this, me, g, f);
      if (f === 14) for (const d of [-1, 1]) g.spawnProj(web(me, me.x + d * 50, me.y - 26, d * 760, 0, 22, 26, 3, 280));
    };
    return E;
  }

  // Yac6 : le gardien silencieux — soutien qui soigne, intervention, bouclier protecteur et riposte calme
  function specialsYac6() {
    const E = specialsElsaho(), N = specialsNasta(), B = specialsBanane();
    return {
      nspec: { total: 44, cd: 330, keepOnLand: true, noGrav: [4, 30],
        kf: [[0, 'castWind'], [12, 'cast'], [34, 'cast'], [44, 'idle']],
        hits: [H(12, 16, 0, -60, 150, 120, 4, 320, 4, 60, { away: true, fx: 'burst' })],
        onFrame(me, g, f) {
          if (f === 4 && !me.grounded) me.vy = 0;
          if (f === 12) {
            // se soigne un peu (et soigne les alliés proches en équipe)
            const heal = (v, n) => { const k = Math.min(v.damage, n); if (k > 0) { v.damage -= k; g.fx.text('+' + Math.round(k), v.x, v.y - 140, '#5dff8a'); } };
            heal(me, 8);
            if (g.teams) for (const v of g.fighters) if (v !== me && !v.out && v.team === me.team && Math.hypot(v.x - me.x, v.y - me.y) < 260) heal(v, 8);
            g.fx.ring(me.x, me.y - 60, '#5dff8a', 80);
            if (!g.fx.vfx(me, 'heal', 0, -70, 240, { follow: me, life: 26 })) g.fx.burst(me.x, me.y - 60, '#5dff8a', 1.1);
            UT.Audio.play('special');
          }
        } },
      sspec: Object.assign(N.sspec, { intang: [5, 10], hits: [H(5, 13, -30, -60, 150, 84, 8, 400, 8, 40, { fx: 'burst' })] }), // 8 dégâts (10 chez Nasta)
      uspec: Object.assign(E.uspec, { intang: [0, 8] }),
      dspec: B.dspec,
      counterHit: B.counterHit
    };
  }

  // Ngako : vitesse de course, force et style — traînée de vitesse, sprint, uppercut, impact au sol
  function specialsNgako() {
    const E = specialsElsaho(), sprint = E.sspec.onFrame;
    E.nspec.onFrame = function (me, g, f) {
      if (f === 6 && !me.grounded) me.vy = 0;
      if (f === 10) {
        g.spawnProj({ owner: me, type: 'streak', x: me.x + me.facing * 60, y: me.y - 62, vx: me.facing * 1350, vy: 0,
          r: 26, life: 38, h: H(0, 0, 0, 0, 0, 0, 8, 360, 6, 30), color: me.pal.energy, color2: me.pal.energy2 });
        UT.Audio.play('proj');
      }
    };
    // sprint : la traînée de couleurs de sa planche fx le suit
    E.sspec.onFrame = function (me, g, f) {
      sprint(me, g, f);
      if (f === 7) g.fx.vfx(me, 'dash', -70, -55, 170, { follow: me, life: 16 });
    };
    return E;
  }

  // Nadir TKN : l'avocat de l'arène — agilité, technique, corps à corps et contres
  function specialsTkn() {
    const E = specialsElsaho(), B = specialsBanane(), rush = E.sspec.onFrame, rise = E.uspec.onFrame;
    return {
      // Objection ! : garde de la paume (bouclier doré) ; s'il est frappé pendant la garde, il contre
      nspec: Object.assign({}, B.dspec, { cd: 30,
        onFrame(me, g, f) {
          if (f === 1 && !me.grounded) me.vy = 0;
          if (f === 3 && !g.fx.vfx(me, 'shield', 52, -64, 150, { follow: me, life: 26 })) g.fx.ring(me.x, me.y - 60, me.pal.energy, 70);
        },
        onCounter(me, att, g) {
          const dir = att.x >= me.x ? 1 : -1;
          me.facing = dir;
          me.x = att.x - dir * 50;
          g.fx.dit(me, 'Objection !', '#c4202f');
          g.fx.burst(att.x, att.y - 60, me.pal.energy, 2);
          g.fx.vfx(me, 'counter', att.x, att.y - 60, 160, { life: 22 });
          me.startMove('counterHit', g);
          me.intangible = 26;
          g.hitFighter(me, att, H(0, 0, 0, 0, 0, 0, 15, 580, 10.5, 40), dir, att.x, att.y - 60, false);
          g.shake(12);
          UT.Audio.play('parry');
        } }),
      // Plaidoirie : ruée et coup de poing, la traînée de vitesse derrière lui
      sspec: Object.assign(E.sspec, {
        onFrame(me, g, f) {
          rush(me, g, f);
          if (f === 7) g.fx.vfx(me, 'dash', -70, -55, 170, { follow: me, life: 16 });
        } }),
      // Appel : coup de pied montant
      uspec: E.uspec,
      // Verdict : balayage au ras du sol qui soulève l'adversaire
      dspec: { total: 34, keepOnLand: true,
        kf: [[0, 'crouch'], [7, 'slam'], [22, 'slam'], [34, 'idle']],
        hits: [H(7, 13, 34, -18, 110, 40, 11, 450, 8.5, 75, { fx: 'arc' })],
        onFrame(me, g, f) {
          if (f === 7) { UT.Audio.play('dash'); g.fx.vfx(me, 'sweep', 60, -14, 160, { follow: me, life: 14 }); }
        } },
      counterHit: B.counterHit
    };
  }

  // Toyran (personnage caché, le méchant) : contrôleur de terrain — talismans, anneau runique, lévitation, cercle de clé
  function specialsToyran() {
    const N = specialsNasta();
    return {
      // Talismans : trois talismans lancés en éventail
      nspec: { total: 36, cd: 60, keepOnLand: true, noGrav: [6, 22],
        kf: [[0, 'castWind'], [11, 'cast'], [28, 'cast'], [36, 'idle']], hits: [],
        onFrame(me, g, f) {
          if (f === 6 && !me.grounded) me.vy = 0;
          if (f === 11) {
            for (const vy of [-170, 0, 170]) {
              g.spawnProj({ owner: me, type: 'ball', x: me.x + me.facing * 50, y: me.y - 66, vx: me.facing * 900, vy,
                r: 15, life: 48, h: H(0, 0, 0, 0, 0, 0, 4, 260, 3.5, 30), color: me.pal.energy, color2: me.pal.energy2 });
            }
            UT.Audio.play('proj');
          }
        } },
      // Anneau runique : un anneau lent qui touche plusieurs fois et verrouille le terrain
      sspec: { total: 40, cd: 90, keepOnLand: true, noGrav: [0, 24],
        kf: [[0, 'castWind'], [12, 'cast'], [30, 'cast'], [40, 'idle']], hits: [],
        onStart(me) { if (!me.grounded) me.usedSideB = true; },
        onFrame(me, g, f) {
          if (f === 1 && !me.grounded) me.vy = 0;
          if (f === 12) {
            g.spawnProj({ owner: me, type: 'orb', x: me.x + me.facing * 56, y: me.y - 56, vx: me.facing * 430, vy: 0,
              r: 30, life: 96, hits: 4, every: 9,
              h: H(0, 0, 0, 0, 0, 0, 2.5, 150, 0, 50, { fixed: true }),
              finalH: H(0, 0, 0, 0, 0, 0, 7, 430, 7, 40),
              color: me.pal.energy, color2: me.pal.energy2 });
            g.fx.ring(me.x + me.facing * 56, me.y - 56, me.pal.energy, 46);
            UT.Audio.play('proj');
          }
        } },
      // Lévitation : un cercle magique le soulève
      uspec: { total: 44, landLag: 10,
        kf: [[0, 'crouch'], [4, 'rise'], [20, 'fall'], [44, 'fall']],
        hits: [H(4, 16, 0, -60, 96, 110, 3, 240, 0, 88, { fixed: true, every: 4, tag: 1, fx: 'none' }),
          H(16, 20, 0, -100, 110, 70, 6, 450, 6.5, 85, { tag: 2, fx: 'burst' })],
        onStart(me) { me.usedUpB = true; },
        onFrame(me, g, f) {
          if (f === 4) {
            me.vy = -1450; me.grounded = false; me.y -= 2;
            me.vx = me.dirX() * 300;
            if (!g.fx.vfx(me, 'ring', me.x, me.y + 10, 150, { bottom: true, life: 22 })) g.fx.ring(me.x, me.y, me.pal.energy, 70);
            UT.Audio.play('special'); me.trail = 14;
          }
        } },
      // Cercle de clé : il tourne la clé, un cercle runique éclate autour de lui
      dspec: Object.assign(N.dspec, {
        onFrame(me, g, f) {
          if (f === 1 && !me.grounded) me.vy = 0;
          if (f === 6 && !g.fx.vfx(me, 'ring', me.x, me.y + 14, 230, { bottom: true, life: 30 })) g.fx.ring(me.x, me.y - 10, me.pal.energy, 60);
          if (f === 11) {
            g.fx.spikes(me.x + 78, me.y, me.pal.energy);
            g.fx.spikes(me.x - 78, me.y, me.pal.energy);
            g.fx.shock(me.x, me.y, me.pal.energy);
            g.shake(7);
            UT.Audio.play('special');
          }
        } })
    };
  }

  // Applique la vitesse et la force du Toy aux attaques classiques.
  // La stat Vitesse règle la vitesse des coups : un Toy rapide enchaîne mieux, un Toy lent laisse plus de temps pour répondre.
  function scaleMove(m, c) {
    const sm = 1 / UT.vitCoups(c.stats.vit), S = n => Math.max(1, Math.round(n * sm));
    m.total = S(m.total);
    m.kf = m.kf.map(([f, p, r]) => [f === 0 ? 0 : S(f), p, r || 0]);
    m.hits = m.hits.map(h => Object.assign({}, h, { f: [S(h.f[0]), S(h.f[1])], dmg: h.dmg * c.dmgMul, kb: h.kb * c.kbMul }));
    if (m.vel) m.vel = m.vel.map(v => Object.assign({}, v, { f: [S(v.f[0]), S(v.f[1])] }));
    if (m.chainWin) m.chainWin = [S(m.chainWin[0]), S(m.chainWin[1])];
    if (m.landLag) m.landLag = S(m.landLag);
    if (/^jab[12]$/.test(m.id)) { m.total = Math.max(14, m.total); m.kf[m.kf.length - 1][0] = m.total; } // assez long pour que la touche maintenue ait le temps de compter
    return m;
  }

  const CHARS = {
    elsaho: {
      id: 'elsaho', name: 'Elsaho', title: 'El...', style: 'boxer',
      img: 'assets/Toy/elsaho/elsaho.webp',
      desc: 'On raconte qu\'Elsaho fut le tout premier homme à entrer dans le Toyverse. Avant, il était développeur… Et s\'il était à l\'origine de tout, depuis le début ?',
      specials: { nspec: 'Boule d\'Énergie', sspec: 'Tir de Foot', uspec: 'Uppercut Éclair', dspec: 'Écrans de Code' },
      bars: { force: 3, vitesse: 3, defense: 3, saut: 3 },
      weight: 100, runSpeed: 560, airSpeed: 470, jumpV: 1080, airJumpV: 980, gravity: 2700, maxFall: 1050, fastFall: 1750,
      airJumps: 1, dmgMul: 1, kbMul: 1, w: 46, h: 112,
      pal: {
        skin: '#a8714a', hair: '#17110e', hairTip: '#2c211b', hairStyle: 'afro', beard: 'beard',
        shirt: '#f4f4f6', shirtDark: '#c4c6d0', sleeves: 'short', collar: true,
        pants: '#1a1a21', shoe: '#f2f2f2', energy: '#3fa9ff', energy2: '#d4f0ff'
      },
      special: specialsElsahoFoot
    },
    nasta: {
      id: 'nasta', name: 'Nasta', title: 'Sunday Requiem', style: 'kicker',
      img: 'assets/Toy/nasta/nasta-planche-2.webp',
      desc: 'Tout le Toyverse l\'appelle « le détraqué ». Dans le vrai monde, ce jeune homme a fait beaucoup d\'erreurs, et personne n\'a cherché à le comprendre, pas même ses amis. Il s\'est réfugié ici pour exprimer son art. Et son art, c\'est le lait.',
      specials: { nspec: 'Jet de Lait', sspec: 'Ruée Violette', uspec: 'Geyser de Lait', dspec: 'Manga Maudit' },
      bars: { force: 2, vitesse: 5, defense: 2, saut: 4 },
      weight: 88, runSpeed: 620, airSpeed: 510, jumpV: 1120, airJumpV: 1030, gravity: 2750, maxFall: 1100, fastFall: 1800,
      airJumps: 1, dmgMul: 0.92, kbMul: 1, w: 44, h: 114,
      pal: {
        skin: '#8a5634', hair: '#0f0c0b', hairTip: '#1d1714', hairStyle: 'afroBig', beard: 'none',
        shirt: '#f4f4f6', shirtDark: '#c4c6d0', sleeves: 'short', collar: true,
        pants: '#121218', shoe: '#ececec', energy: '#7b5cff', energy2: '#ddd2ff'
      },
      special: specialsNastaLait
    },
    banane: {
      id: 'banane', name: 'Banane Avion', title: 'ZKN', style: 'dark',
      img: 'assets/Toy/banane-avion/banane.webp',
      desc: 'Sous ses airs d\'homme mûr se cache le plus grand gamin de tous les Toys. En public, il adore jouer les mystérieux… mais une fois les regards détournés, il finit toujours par révéler son vrai visage.',
      specials: { nspec: 'Orbe Sombre', sspec: 'L\'Éponge', uspec: 'Croissant Sombre', dspec: 'Flammes Abyssales' },
      bars: { force: 5, vitesse: 2, defense: 4, saut: 2 },
      weight: 116, runSpeed: 520, airSpeed: 440, jumpV: 1050, airJumpV: 950, gravity: 2650, maxFall: 1050, fastFall: 1650,
      airJumps: 1, dmgMul: 1.15, kbMul: 1.05, w: 48, h: 114,
      pal: {
        skin: '#b07a52', hair: '#3a2414', hairTip: '#d0a062', hairStyle: 'long', beard: 'goatee',
        shirt: '#151519', shirtDark: '#0a0a0d', sleeves: 'short', logo: true,
        pants: '#141418', shoe: '#f0f0f0', energy: '#9b30ff', energy2: '#ecd0ff'
      },
      special: specialsBanane
    },
    dadil: {
      id: 'dadil', name: 'Dadil', title: 'Bug Dadil', style: 'kicker',
      img: 'assets/Toy/dadil/dadil-planche-complete.webp',
      desc: 'Le Toy le plus insupportable de tout le Toyverse. On raconte qu\'aucun Toy n\'a jamais réussi à le supporter : mieux vaut tout perdre que de passer une journée à ses côtés.',
      specials: { nspec: 'La Chéchia', sspec: 'Paume Dorée', uspec: 'Arc Montant', dspec: 'Onde au Sol' },
      bars: { force: 3, vitesse: 4, defense: 2, saut: 4 },
      weight: 94, runSpeed: 600, airSpeed: 495, jumpV: 1100, airJumpV: 1010, gravity: 2720, maxFall: 1080, fastFall: 1780,
      airJumps: 1, dmgMul: 0.97, kbMul: 1, w: 44, h: 114,
      pal: {
        skin: '#b5774a', hair: '#121010', hairTip: '#221c1a', hairStyle: 'short', beard: 'none',
        shirt: '#f2f2f6', shirtDark: '#c8c8d4', sleeves: 'long',
        pants: '#18181e', shoe: '#efefef', energy: '#9b5cff', energy2: '#ecdfff'
      },
      special: specialsDadil
    },
    branlyx: {
      id: 'branlyx', name: 'Branlyx', title: 'Kipa Kipa', style: 'boxer',
      img: 'assets/Toy/branlyx/branlyx.png',
      desc: 'Ce Toy n\'est pas qu\'un simple Toy : c\'est le plus grand dog de l\'histoire. C\'est lui qui a inventé le Dog Mouv, un art ancestral entièrement dédié à charmer les femmes.',
      specials: { nspec: 'Lâcher de Chiot', sspec: 'Plongeon', uspec: 'Uppercut Éclatant', dspec: 'Frappe au Sol' },
      bars: { force: 4, vitesse: 3, defense: 4, saut: 2 },
      weight: 110, runSpeed: 540, airSpeed: 455, jumpV: 1060, airJumpV: 960, gravity: 2700, maxFall: 1060, fastFall: 1700,
      airJumps: 1, dmgMul: 1.08, kbMul: 1.03, w: 48, h: 114,
      pal: {
        skin: '#9c6a46', hair: '#121010', hairTip: '#221c1a', hairStyle: 'afro', beard: 'beard',
        jacket: '#f3dce6', jacketDark: '#d4b4c3', shirt: '#f3dce6', sleeves: 'long',
        pants: '#16161c', shoe: '#efe6ea', energy: '#3d8bff', energy2: '#d6e8ff'
      },
      special: specialsBranlyx
    },
    mtn: {
      id: 'mtn', name: 'Unity Legendary', title: 'King of Pigeons', style: 'boxer',
      img: 'assets/Toy/unity-legendary/mtn-planche-assemblee.webp',
      desc: 'Unity Legendary, qu\'on appelle aussi le King of Pigeons ou l\'Homme du Barça. La rumeur dit qu\'il aurait pactisé avec les hautes instances pour obtenir tous ses privilèges… Mais malgré tout ça, il n\'aura peut-être jamais ce qu\'il veut vraiment : sa bien-aimée Fatima Boost.',
      specials: { nspec: 'Lancer de Pigeon', sspec: 'Charge Royale', uspec: 'Envol du Pigeon', dspec: 'Cercle Doré' },
      bars: { force: 4, vitesse: 3, defense: 3, saut: 3 },
      weight: 106, runSpeed: 560, airSpeed: 465, jumpV: 1080, airJumpV: 980, gravity: 2700, maxFall: 1060, fastFall: 1720,
      airJumps: 1, dmgMul: 1.04, kbMul: 1.02, w: 48, h: 114,
      pal: {
        skin: '#c08a62', hair: '#1a120e', hairTip: '#2c211b', hairStyle: 'long', beard: 'beard',
        jacket: '#9b1b24', jacketDark: '#6a0f17', shirt: '#17151a', sleeves: 'long',
        pants: '#141217', shoe: '#2a1a12', energy: '#ffc23a', energy2: '#fff2c0'
      },
      special: specialsMtn
    },
    yohan: {
      id: 'yohan', name: 'Manoxlababy', title: 'Choucha', style: 'kicker',
      img: 'assets/Toy/manoxlababy/yohan.webp',
      desc: 'Le Congolais le plus fier de tout le Toyverse. Il ne supporte pas la défaite, et avoir le malheur de débattre avec lui est une véritable souffrance.',
      specials: { nspec: 'Power Shot', sspec: 'Coup Tourbillon', uspec: 'Uppercut de Feu', dspec: 'Balayage Bleu' },
      bars: { force: 3, vitesse: 3, defense: 2, saut: 4 },
      weight: 98, runSpeed: 590, airSpeed: 490, jumpV: 1110, airJumpV: 1010, gravity: 2720, maxFall: 1080, fastFall: 1770,
      airJumps: 1, dmgMul: 1, kbMul: 1, w: 46, h: 116,
      pal: {
        skin: '#7a4a2c', hair: '#120c09', hairTip: '#241a14', hairStyle: 'afroBig', beard: 'none',
        jacket: '#141418', jacketDark: '#0a0a0e', shirt: '#141418', sleeves: 'long',
        pants: '#121216', shoe: '#efefef', energy: '#6aa8ff', energy2: '#e6dcff'
      },
      special: specialsYohan
    },
    bena: {
      id: 'bena', name: 'Bena', title: 'Benamama', style: 'boxer',
      img: 'assets/Toy/bena/bena.webp',
      desc: 'Le Toy Aky, le plus imprévisible de tout le Toyverse. Personne ne sait ce qu\'il pense réellement… et certains l\'accusent même d\'être un Aky frotteur.',
      specials: { nspec: 'Poussée Dorée', sspec: 'Charge d\'Épaule', uspec: 'Uppercut Montant', dspec: 'Suplex' },
      bars: { force: 5, vitesse: 2, defense: 4, saut: 2 },
      weight: 114, runSpeed: 540, airSpeed: 450, jumpV: 1050, airJumpV: 950, gravity: 2750, maxFall: 1080, fastFall: 1750,
      airJumps: 1, dmgMul: 1.08, kbMul: 1.05, w: 50, h: 116,
      pal: {
        skin: '#b97f58', hair: '#1a120e', hairTip: '#2c211b', hairStyle: 'long', beard: 'beard',
        jacket: '#f1ece6', jacketDark: '#c9bfb4', shirt: '#9b1b24', sleeves: 'long',
        pants: '#16131a', shoe: '#2a1a12', energy: '#ffc23a', energy2: '#fff1b8'
      },
      special: specialsBena
    },
    tyzus: {
      id: 'tyzus', name: 'Tyzus', title: 'L\'Homme du Jeton', style: 'kicker',
      img: 'assets/Toy/tyzus/tyzus.webp',
      desc: 'Le Toy à la persévérance légendaire. Pour décrocher le jeton Fortnite, il a joué deux semaines d\'affilée, sans jamais s\'arrêter, sans la moindre pause… même quand elle s\'imposait.',
      specials: { nspec: 'Lancer de Manette', sspec: 'Lancer de Jeton', uspec: 'Envol des Pages', dspec: 'Pluie de Mangas' },
      bars: { force: 2, vitesse: 4, defense: 2, saut: 4 },
      weight: 92, runSpeed: 610, airSpeed: 500, jumpV: 1120, airJumpV: 1030, gravity: 2700, maxFall: 1080, fastFall: 1780,
      airJumps: 1, dmgMul: 0.97, kbMul: 1, w: 46, h: 114,
      pal: {
        skin: '#d9a77e', hair: '#0e0e14', hairTip: '#1d1d28', hairStyle: 'long', beard: 'none',
        jacket: '#15151b', jacketDark: '#0b0b10', shirt: '#15151b', sleeves: 'short',
        pants: '#121218', shoe: '#f2f2f2', energy: '#a86bff', energy2: '#ece2ff'
      },
      special: specialsTyzus
    },
    toumi: {
      id: 'toumi', name: 'Toumi', title: 'My Toumi', style: 'kicker',
      img: 'assets/Toy/toumi/toumi.webp',
      desc: 'Le Toy masqué. On raconte que Toumi change de visage selon ceux qu\'il fréquente : un vrai caméléon… depuis qu\'il n\'est plus le Toy de poche de La Tige. Lui, il veut juste s\'amuser.',
      specials: { nspec: 'Tir de Toile', sspec: 'Roulade Éclair', uspec: 'Coup de Pied Aérien', dspec: 'Piège de Toile' },
      bars: { force: 3, vitesse: 4, defense: 2, saut: 5 },
      weight: 92, runSpeed: 615, airSpeed: 510, jumpV: 1150, airJumpV: 1050, gravity: 2700, maxFall: 1080, fastFall: 1780,
      airJumps: 1, dmgMul: 0.97, kbMul: 1, w: 46, h: 112,
      pal: {
        skin: '#c98d62', hair: '#c4161c', hairTip: '#e23a3a', hairStyle: 'long', beard: 'none',
        jacket: '#efe3c6', jacketDark: '#cdbf9e', shirt: '#efe3c6', sleeves: 'long',
        pants: '#141418', shoe: '#f2f2f2', energy: '#e8364a', energy2: '#ffffff'
      },
      special: specialsToumi
    },
    yac6: {
      id: 'yac6', name: 'Yac6', title: 'Todd Bob Tobb', style: 'boxer',
      img: 'assets/Toy/yac6/yac6.webp',
      desc: 'Il prend tout très au sérieux, surtout lui-même. Mais tout le monde sait qu\'il est aussi immature que les autres… il pète en vocal, sérieusement.',
      specials: { nspec: 'Pet Chargé', sspec: 'Paume Bleue', uspec: 'Halo Protecteur', dspec: 'Riposte Bleue' },
      bars: { force: 3, vitesse: 2, defense: 5, saut: 2 },
      weight: 110, runSpeed: 535, airSpeed: 450, jumpV: 1050, airJumpV: 950, gravity: 2720, maxFall: 1070, fastFall: 1720,
      airJumps: 1, dmgMul: 1.02, kbMul: 1.02, w: 50, h: 116,
      pal: {
        skin: '#b07850', hair: '#14100e', hairTip: '#2a211c', hairStyle: 'afro', beard: 'goatee',
        shirt: '#f47a1f', shirtDark: '#c45a10', sleeves: 'short',
        pants: '#141418', shoe: '#f2f2f2', energy: '#ff9a2e', energy2: '#fff0c8'
      },
      special: specialsYac6
    },
    ngako: {
      id: 'ngako', name: 'Ngako', title: 'Hiroshima', style: 'kicker', noHD: true,
      img: 'assets/Toy/ngako/planches/ngako-idle.webp',
      desc: 'Le Toy qui accorde plus d\'importance à son outfit qu\'à son niveau en Clubs Pro. Quand il se met à courir, plus rien ne l\'arrête, quitte à te rentrer dedans… sauf quand il croise une fille.',
      specials: { nspec: 'Poing Tricolore', sspec: 'Sprint Tricolore', uspec: 'Uppercut Arc-en-Ciel', dspec: 'Impact Coloré' },
      bars: { force: 4, vitesse: 5, defense: 2, saut: 3 },
      weight: 96, runSpeed: 620, airSpeed: 505, jumpV: 1120, airJumpV: 1020, gravity: 2720, maxFall: 1090, fastFall: 1800,
      airJumps: 1, dmgMul: 1, kbMul: 1, w: 46, h: 114,
      pal: {
        skin: '#8a5636', hair: '#2a1a12', hairTip: '#3a2618', hairStyle: 'long', beard: 'none',
        jacket: '#d42a2a', jacketDark: '#9e1818', shirt: '#f2f0ec', sleeves: 'long',
        pants: '#18161e', shoe: '#f2f2f2', energy: '#3fd46a', energy2: '#eaffd8'
      },
      special: specialsNgako
    },
    tkn: {
      id: 'tkn', name: 'Nadir TKN', title: 'Naandis', style: 'boxer', noHD: true,
      img: 'assets/Toy/nadir-tkn/planches/tkn-idle.webp',
      desc: 'Le Toy aimé de tous. On raconte aussi qu\'il est l\'avocat de tout le Toyverse : il se bat pour le pouvoir de l\'amitié… à bord de sa Picasso.',
      specials: { nspec: 'Paume Bouclier', sspec: 'Ruée Dorée', uspec: 'Coup de Pied Montant', dspec: 'Balayage Doré' },
      bars: { force: 3, vitesse: 4, defense: 4, saut: 3 },
      weight: 100, runSpeed: 580, airSpeed: 490, jumpV: 1100, airJumpV: 1000, gravity: 2720, maxFall: 1080, fastFall: 1760,
      airJumps: 1, dmgMul: 1, kbMul: 1, w: 46, h: 116,
      pal: {
        skin: '#b0703e', hair: '#3a2214', hairTip: '#5a3820', hairStyle: 'afro', beard: 'goatee',
        shirt: '#ff7a1a', shirtDark: '#c85a0c', sleeves: 'short',
        pants: '#eeeef2', shoe: '#f2f2f2', energy: '#ff9a1f', energy2: '#fff0c8'
      },
      special: specialsTkn
    },
    // ---- personnage caché : n'apparaît dans la liste des Toys qu'une fois battu (voir js/toyran.js) ----
    toyran: {
      id: 'toyran', name: 'Toyran', title: 'Le Tyran des Jouets', style: 'dark', hidden: true, noHD: true,
      img: 'assets/Toy/toyran/planches/toyran-solo.webp',
      desc: '« Vous m\'avez brisé dans vos rues ; maintenant, vous obéirez sur mon plateau. » Le maître de la magie toyesque : il contrôle le terrain de loin avec ses talismans, ses anneaux runiques et ses cercles de clé. À mi-vie, il se transforme.',
      // transformation : une fois par combat, quand il a perdu la moitié de ses PV (ou une vie)
      // séquence (planche « transformation », 8 images) : il se fige, intouchable, puis repart transformé.
      // Renvoie false pendant la séquence : le reste de sa mise à jour est sauté (ni gravité, ni commandes).
      onTick(me, g) {
        const T = UT.TOYRAN_TRANSFO_T;
        if (me.transfoT > 0) {
          const k = T - me.transfoT;
          me.transfoT--;
          me.vx = 0; me.vy = 0; me.intangible = Math.max(me.intangible || 0, 2);
          if (k === 28) this.transfoBlast(me, g); // les cornes poussent (image 5)
          if (me.transfoT === 0) {
            this.becomeT(me);
            me.intangible = 30;
            me.setState(me.grounded ? 'idle' : 'air');
          }
          return false;
        }
        if (me.sprId || me.out || me.respawnT > 0) return;
        if (me._stocks0 === undefined) me._stocks0 = me.stocks;
        if (me.damage < UT.MAX_HP * 0.5 && !(me.stocks < me._stocks0)) return;
        if (!UT.Sprites.chars.toyran_t) return;
        const C = UT.Sprites.chars.toyran;
        g.fx.text('TRANSFORMATION !', me.x, me.y - 175, me.pal.energy2);
        UT.Audio.play('special');
        if (C && C.anims.transfo) {
          me.transfoT = T; me.hitstop = 0; me.move = null; me.trail = 0; me.flashT = 0;
          me.setState(me.grounded ? 'idle' : 'air');
          g.fx.ring(me.x, me.y - 60, me.pal.energy, 70);
          return false;
        }
        // sans la planche : transformation immédiate
        this.becomeT(me);
        me.intangible = Math.max(me.intangible || 0, 40);
        this.transfoBlast(me, g);
      },
      // passe en forme transformée : sprites, portrait et stats plus fortes (UT.FORM_STATS)
      becomeT(me) {
        me.sprId = 'toyran_t';
        if (UT.Assets.hd.toyran_t) me.portraitId = 'toyran_t';
        const st = UT.FORM_STATS && UT.FORM_STATS.toyran_t;
        if (st) {
          me.formStats = st;
          me.spdMul = (400 + 2.2 * st.vit) / (400 + 2.2 * me.ch.stats.vit);
        }
      },
      transfoBlast(me, g) {
        g.flash = 10; g.shake(14);
        g.fx.ring(me.x, me.y - 60, me.pal.energy, 120);
        g.fx.shock(me.x, me.y, me.pal.energy);
        UT.Audio.play('special');
        // l'onde de choc repousse ceux qui sont trop près
        for (const o of g.fighters) {
          if (o === me || o.out || o.respawnT > 0 || Math.abs(o.x - me.x) > 260 || Math.abs(o.y - me.y) > 220) continue;
          o.vx = (o.x >= me.x ? 1 : -1) * 720; o.vy = -420; o.grounded = false;
        }
      },
      specials: { nspec: 'Talismans', sspec: 'Anneau Runique', uspec: 'Lévitation', dspec: 'Cercle de Clé' },
      bars: { force: 3, vitesse: 2, defense: 3, saut: 3 },
      weight: 104, runSpeed: 540, airSpeed: 460, jumpV: 1070, airJumpV: 980, gravity: 2600, maxFall: 1000, fastFall: 1680,
      airJumps: 1, dmgMul: 1, kbMul: 1, w: 48, h: 116,
      pal: {
        skin: '#1f5a5c', hair: '#123a3c', hairTip: '#1d4d50', hairStyle: 'short', beard: 'none',
        jacket: '#1f5f5e', jacketDark: '#123b3b', shirt: '#1f5f5e', sleeves: 'long',
        pants: '#161722', shoe: '#1a1b26', energy: '#3fe6d2', energy2: '#e6fff9'
      },
      special: specialsToyran
    }
  };

  // ============================================================
  //  STATS DES TOYS — 80 = moyen, total de 480 par Toy pour garder l'équilibre
  //   pv     : points de vie en combat (80 → 150 PV)
  //   vit    : vitesse de course et en l'air, ET vitesse des coups (voir UT.hitSpeed)
  //   atk    : force des attaques classiques (coups, aériens, chopes)
  //   def    : résistance aux attaques classiques
  //   atkSpe : force des 4 attaques spéciales et de leurs projectiles
  //   defSpe : résistance aux attaques spéciales
  // ============================================================
  // (21/12) points forts / faibles choisis par l'auteur du jeu, chiffres équilibrés à 480 par Toy :
  // fort ≈ 95-110, faible ≈ 55-65, le reste autour de 80. Toyran (le boss) est au-dessus.
  const STATS = {
    elsaho:  { pv: 80,  vit: 100, atk: 65,  def: 80,  atkSpe: 80,  defSpe: 75 },  // rapide · tape moins fort
    nasta:   { pv: 60,  vit: 100, atk: 85,  def: 75,  atkSpe: 85,  defSpe: 75 },  // rapide · peu de PV
    banane:  { pv: 85,  vit: 70,  atk: 65,  def: 100, atkSpe: 70,  defSpe: 90 },  // encaisse · tape moins fort
    dadil:   { pv: 60,  vit: 85,  atk: 75,  def: 70,  atkSpe: 105, defSpe: 85 },  // spéciaux · peu de PV
    branlyx: { pv: 60,  vit: 65,  atk: 85,  def: 105, atkSpe: 70,  defSpe: 95 },  // encaisse · peu de PV
    mtn:     { pv: 80,  vit: 80,  atk: 95,  def: 55,  atkSpe: 95,  defSpe: 75 },  // attaque + spé · défense
    yohan:   { pv: 80,  vit: 90,  atk: 90,  def: 90,  atkSpe: 75,  defSpe: 55 },  // vitesse, attaque, défense · déf. spé
    bena:    { pv: 90,  vit: 60,  atk: 105, def: 85,  atkSpe: 70,  defSpe: 70 },  // attaque · vitesse
    tyzus:   { pv: 90,  vit: 65,  atk: 65,  def: 65,  atkSpe: 110, defSpe: 85 },  // spéciaux · attaque, défense, vitesse
    toumi:   { pv: 75,  vit: 85,  atk: 60,  def: 70,  atkSpe: 95,  defSpe: 95 },  // spé + déf. spé · attaque
    yac6:    { pv: 95,  vit: 60,  atk: 60,  def: 95,  atkSpe: 75,  defSpe: 95 },  // PV, défense, déf. spé · attaque, vitesse
    ngako:   { pv: 80,  vit: 110, atk: 90,  def: 80,  atkSpe: 60,  defSpe: 60 },  // vitesse · spé + déf. spé
    tkn:     { pv: 60,  vit: 90,  atk: 90,  def: 90,  atkSpe: 70,  defSpe: 80 },  // vitesse, attaque, défense · PV
    // le boss : fort partout (575)
    toyran:  { pv: 95,  vit: 85,  atk: 95,  def: 95,  atkSpe: 110, defSpe: 95 }
  };
  // Toyran transformé : encore plus fort, surtout en spécial (mêmes PV, pour ne pas changer sa vie en plein combat)
  UT.FORM_STATS = { toyran_t: { pv: 95, vit: 95, atk: 105, def: 105, atkSpe: 130, defSpe: 105 },
    yac6_golem: { pv: 95, vit: 30, atk: 110, def: 115, atkSpe: 110, defSpe: 115 } }; // Yac6 en golem de bois (son Toy Mouv, 20 s) : costaud mais très lent
  // Équilibrage fin, mesuré sur des matchs de bots (25/12, avec la série de quatre coups) : dégâts donnés × eq, dégâts reçus ÷ eq. 1 = neutre. [donnés, reçus] pour régler les deux à part.
  // À refaire si on change les stats ou la vitesse des coups.
  UT.EQ = { banane: 1.015, yac6: [1.23, 1.04], elsaho: 1.045, ngako: 1, mtn: 0.83, tyzus: [1.22, 1.03], branlyx: 1.05, toumi: 1.07, nasta: 1.03, dadil: 1.14, yohan: 1, bena: 1.11, tkn: 0.96 };
  UT.eq = (id, i) => { const e = UT.EQ[id] || 1; return e.length ? e[i] : e; };
  const HP_BASE = 150;
  UT.STAT_KEYS = [['pv', 'PV'], ['vit', 'Vitesse'], ['atk', 'Attaque'], ['def', 'Défense'], ['atkSpe', 'Attaque Spé'], ['defSpe', 'Défense Spé']];
  UT.vitCoups = s => Math.max(0.72, Math.min(1.4, s / 80)); // coups classiques : 80 → ×1 ; 110 → 38 % plus rapides ; 60 → 25 % plus lents
  UT.hitSpeed = s => 0.5 + 0.5 * s / 80;      // attaques spéciales et coup lourd : 80 → ×1 ; 110 → coups 19 % plus rapides ; 60 → 12 % plus lents
  UT.atkMul = s => 0.6 + 0.4 * s / 80;        // 80 → ×1 ; 110 → ×1.15 ; 60 → ×0.9
  UT.defMul = s => 1 / (0.6 + 0.4 * s / 80);  // 80 → ×1 ; 100 → ×0.91 dégâts reçus ; 60 → ×1.11
  UT.hpFromStat = s => Math.round(HP_BASE * (0.4 + 0.6 * s / 80)); // 65 → 133 PV ; 100 → 173 PV
  const chiffre = (c, S) => {
    const st = S || { pv: 80, vit: 80, atk: 80, def: 80, atkSpe: 80, defSpe: 80 };
    c.stats = st;
    c.maxHp = UT.hpFromStat(st.pv);
    c.runSpeed = Math.round(400 + 2.2 * st.vit);
    c.airSpeed = Math.round(c.runSpeed * 0.84);
    c.dmgMul = 1; // la force vient maintenant des stats Attaque / Attaque Spé (appliquées à l'impact)
  };
  for (const id in CHARS) chiffre(CHARS[id], STATS[id]);

  // Construit la liste complète des attaques de chaque Toy
  const attaques = c => {
    const moves = normals(c);
    for (const k in moves) { moves[k].id = k; scaleMove(moves[k], c); }
    const sp = c.special();
    for (const k in sp) { sp[k].id = k; sp[k].hits = sp[k].hits || []; moves[k] = sp[k]; }
    for (const d of ['F', 'B', 'U', 'D']) { const m = throwMove(d); m.id = 'throw' + d; moves['throw' + d] = m; }
    c.moves = moves;
  };
  for (const id in CHARS) attaques(CHARS[id]);
  UT.monteToy = (c, st) => { chiffre(c, st); attaques(c); return c; }; // un Toy ajouté par un autre fichier (js/nouveaux.js)

  UT.POSES = POSES;
  UT.POSE_KEYS = POSE_KEYS;
  // illustrations des menus (même dossier que la planche) :
  //  <id>-buste.webp (512×512) = portrait des cartes, <id>-splash.webp (1024×1536) = Toy en pied
  for (const id in CHARS) {
    const dir = CHARS[id].img.slice(0, CHARS[id].img.lastIndexOf('/') + 1);
    CHARS[id].face = { img: dir + id + '-buste.webp', rect: [0, 0, 512] };
    CHARS[id].splash = dir + id + '-splash.webp';
  }
  // Toyran : sa planche est dans planches/, ses illustrations à la racine de son dossier
  CHARS.toyran.face = { img: 'assets/Toy/toyran/toyran-buste.webp', rect: [0, 0, 512] };
  CHARS.toyran.splash = 'assets/Toy/toyran/toyran-splash.webp';
  // Ngako : pas d'ancienne planche, seulement ses planches V2 ; illustrations à la racine de son dossier
  // Bena : buste carré en 1024×1024
  CHARS.bena.face = { img: 'assets/Toy/bena/bena-buste.webp', rect: [0, 0, 1024] };
  CHARS.ngako.face = { img: 'assets/Toy/ngako/ngako-buste.webp', rect: [0, 0, 512] };
  CHARS.ngako.splash = 'assets/Toy/ngako/ngako-splash.webp';
  CHARS.tkn.face = { img: 'assets/Toy/nadir-tkn/tkn-buste.webp', rect: [0, 0, 512] };
  CHARS.tkn.splash = 'assets/Toy/nadir-tkn/tkn-splash.webp';
  // autres formes d'un Toy (sprites et portrait à part, mêmes attaques) : Toyran transformé (version à cornes)
  UT.TOYRAN_TRANSFO_T = 56; // durée de la séquence de transformation (8 images x 7)
  UT.FORMS = {
    toyran_t: { of: 'toyran', name: 'Toyran transformé', pal: CHARS.toyran.pal,
      face: { img: 'assets/Toy/toyran/toyran-transfo-buste.webp', rect: [0, 0, 512] },
      splash: 'assets/Toy/toyran/toyran-transfo-splash.webp' },
    // Yac6 en golem de bois (son Toy Mouv) : images chargées au combat (UT.Sprites.chargeForme)
    yac6_golem: { of: 'yac6', name: 'Yac6 en golem', pal: CHARS.yac6.pal, face: { img: 'assets/Toy/yac6/yac6-golem-buste.webp', rect: [0, 0, 512] } }
  };
  UT.CHARS = CHARS;
  UT.CHAR_ORDER = ['elsaho', 'nasta', 'banane', 'dadil', 'branlyx', 'mtn', 'yohan', 'bena', 'tyzus', 'toumi', 'yac6', 'ngako', 'tkn'];
  UT.H = H;
})();
