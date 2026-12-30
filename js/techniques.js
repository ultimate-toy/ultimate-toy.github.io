// ============================================================
//  ULTIMATE TOY - Les techniques propres à chaque Toy
//  Rebond, ricochet, boomerang, poursuite, orbite, piège, téléportation, contre, renvoi de projectiles…
//  Ce fichier remplace certaines attaques spéciales de characters.js. Toyran garde les siennes.
//  Le mouvement des projectiles est dans world.js (Proj) : rebond, rico, retour, suit, orbite, sol.
// ============================================================
(function () {
  const H = UT.H, C = UT.CHARS;
  const coup = (dmg, kb, kg, ang, o) => H(0, 0, 0, 0, 0, 0, dmg, kb, kg, ang, o); // le coup d'un projectile
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------------- Outils ----------------
  // lance un projectile à dx, dy du Toy (dx compté vers l'avant)
  function lance(me, g, type, dx, dy, o) {
    g.spawnProj(Object.assign({ owner: me, type, x: me.x + me.facing * dx, y: me.y + dy, vx: 0, vy: 0, r: 22, life: 60,
      color: me.pal.energy, color2: me.pal.energy2 }, o));
    return g.projs[g.projs.length - 1];
  }
  const vivant = p => !!(p && !p.dead);
  const pose = me => { if (!me.grounded) me.vy = 0; };
  // la place est-elle libre pour ce Toy ?
  function libre(me, g, x, y) {
    const W = me.ch.w / 2, h = me.ch.h;
    return !g.stage.platforms.some(p => p.solid && x + W > p.x && x - W < p.x + p.w && y > p.y + 4 && y - h < p.y + p.h);
  }
  // téléportation de côté : ne traverse ni les murs ni les caisses, et ne finit jamais dans le vide
  function teleporte(me, g, x, y) {
    const m = g.stage.main, y0 = me.y;
    if (me.x > m.x && me.x < m.x + m.w) x = clamp(x, m.x + 26, m.x + m.w - 26);
    const d = Math.sign(x - me.x), n = Math.floor(Math.abs(x - me.x) / 12);
    let bon = me.x;
    for (let i = 1; i <= n; i++) { const q = me.x + d * i * 12; if (!libre(me, g, q, y0)) break; bon = q; }
    me.x = bon;
    if (y !== undefined && Math.abs(y - y0) > 30 && libre(me, g, bon, y)) { me.y = y; me.grounded = false; }
    me.px = me.x; me.py = me.y; me.vx = 0; me.vy = 0; me.trailPts = [];
  }
  // un projectile est-il renvoyé par l'attaque en cours ? renvoi : { f: [début, fin], r: portée, tour: tout autour }
  UT.enRenvoi = function (v, p) {
    const R = v.state === 'attack' && v.move && v.move.renvoi;
    if (!R || v.moveT < R.f[0] || v.moveT > R.f[1]) return false;
    const dx = p.x - v.x;
    if (!R.tour && dx * v.facing < -24) return false;
    return Math.abs(dx) < R.r + p.r && Math.abs(p.y - v.centerY) < 84 + p.r && dx * p.vx <= 0;
  };

  UT.Tech = { lance, coup, vivant, pose, libre, teleporte, clamp }; // pour js/nouveaux.js

  // ---------------- Les Toys ----------------
  const T = {
    // Elsaho, le développeur : le ballon rebondit partout, et son écran de code lui sert de porte
    elsaho(S) {
      S.sspec = { total: 34, keepOnLand: true, noGrav: [0, 16],
        kf: [[0, 'castWind'], [9, 'dashPunch'], [21, 'dashPunch'], [34, 'idle']],
        hits: [H(10, 15, 40, -44, 56, 56, 6, 340, 6, 40, { fx: 'arc' })],
        onStart(me) { if (!me.grounded) me.usedSideB = true; },
        onFrame(me, g, f) {
          if (f >= 4 && f <= 13) { me.vx = me.facing * (me.grounded ? 520 : 1450); if (!me.grounded) me.vy = 0; }
          if (f === 5) { UT.Audio.play('dash'); me.trail = 10; }
          if (f === 12) {
            lance(me, g, 'foot', 52, -34, { vx: me.facing * 1020, vy: -230, r: 20, pied: 22, life: 120, grav: 1500, rebond: 4, elan: 0.84, saut: 330, rico: true,
              hits: 3, every: 18, h: coup(7.5, 330, 5.5, 38) });
            UT.Audio.play('proj');
          }
        } };
      S.dspec = { total: 36, keepOnLand: true, noGrav: [0, 24],
        kf: [[0, 'crouch'], [8, 'slam'], [25, 'slam'], [36, 'idle']],
        hits: [H(12, 17, 0, -58, 190, 128, 11, 470, 8.5, 62, { away: true, fx: 'none' })],
        onFrame(me, g, f) {
          if (f === 1) pose(me);
          if (f !== 11) return;
          const E = me.ecran, eclat = () => { g.fx.vfx(me, 'portail', me.x, me.y + 2, 175, { bottom: true, life: 20 }); g.fx.burst(me.x, me.y - 58, me.pal.energy, 1.4); };
          if (vivant(E)) { // il ressort par le portail
            eclat();
            me.x = E.x; me.y = E.y + 60; me.px = me.x; me.py = me.y; me.vx = 0; me.vy = 0; me.grounded = false; me.trailPts = []; me.fastFall = false;
            me.intangible = Math.max(me.intangible, 8);
            E.dead = true; me.ecran = null;
            g.shake(6); UT.Audio.play('special'); eclat();
          } else {
            const m = g.stage.main;
            if (me.x > m.x + 10 && me.x < m.x + m.w - 10 && me.y <= m.y + 5) {
              me.ecran = lance(me, g, 'ecran', 0, -60, { r: 21, life: 600, inerte: true, noTrail: true, tick(g2, p) { if (p.owner.out || p.owner.respawnT > 0) p.pop(g2, 0.6); } });
              g.fx.text('PORTAIL OUVERT', me.x, me.y - 150, me.pal.energy2);
            }
            eclat(); UT.Audio.play('proj');
          }
        } };
    },

    // Nasta : sa brique rebondit et colle, et il surgit dans ton dos
    nasta(S) {
      const lent = (a, v, g) => { if (v.slowT !== undefined) { v.slowT = Math.max(v.slowT, 80); v.laitF = g.frame + 110; } }; // laitF : couvert de lait (js/pouvoirs.js)
      S.nspec.onFrame = function (me, g, f) {
        if (f === 6) pose(me);
        if (f !== 10) return;
        lance(me, g, 'carton', 50, -72, { vx: me.facing * 800, vy: -380, r: 22, life: 110, splash: 'splash', splashSize: 150, rebond: 2, elan: 0.72, saut: 480,
          auRebond(g2, p) { g2.fx.vfx({ ch: { id: 'nasta' } }, 'splash', p.x, p.y + 28, 125, { bottom: true, life: 20 }); },
          h: coup(9, 380, 7, 42, { onHit: lent }), color: '#f4f4f6' });
        UT.Audio.play('proj');
      };
      S.sspec = { total: 31, keepOnLand: true, noGrav: [0, 18], intang: [5, 12],
        kf: [[0, 'castWind'], [5, 'roll'], [14, 'punch'], [31, 'idle']],
        hits: [H(10, 15, 26, -60, 120, 86, 8.5, 390, 7.5, 40, { fx: 'arc' })],
        onStart(me) { if (!me.grounded) me.usedSideB = true; },
        onFrame(me, g, f) {
          if (f === 4) {
            const c = UT.cible(g, me, me.x, me.centerY, 470);
            me.derriere = c && (c.x - me.x) * me.facing > 20 && Math.abs(c.y - me.y) < 230 ? c.f : null;
            UT.Audio.play('dash');
            if (me.derriere) g.fx.vfx(me, 'manga', me.x, me.y - 62, 170, { life: 18 }); else me.trail = 14;
          }
          const c = me.derriere;
          if (!c) { if (f >= 5 && f <= 12) { me.vx = me.facing * 2300; if (!me.grounded) me.vy = 0; } return; }
          if (f >= 5 && f <= 8) me.vx = 0;
          if (f === 9) {
            teleporte(me, g, c.x + me.facing * 62, me.grounded && Math.abs(c.y - me.y) < 60 ? undefined : c.y);
            me.facing = Math.sign(c.x - me.x) || -me.facing;
            g.fx.vfx(me, 'manga', me.x, me.y - 62, 190, { life: 20 });
            g.fx.vfx(me, 'burst', me.x, me.y - 62, 120, { life: 14 });
          }
        } };
    },

    // Banane Avion : il surfe sur une éponge, et son contre sort de l'ombre
    banane(S) {
      const D = S.dspec;
      // L'Éponge : appui court, une petite glisse ; touche tenue, il part plus loin et plus vite (l'éponge garde sa taille) et laisse de la mousse où les ennemis dérapent
      const GO = 10, PLEIN = 46, FIN = 76, TOT = 94, force = me => clamp((me.petK - GO) / PLEIN, 0, 1), long = me => Math.round(16 + 38 * force(me));
      const tient = me => me.isBot ? me.petK < (me.petT || 0) : me.in.special;
      const large = f => { const t = f.moveT; return 112 * Math.min(1, 0.35 + Math.max(t, f.petK || 0) / 9) * (t > FIN ? Math.max(0, 1 - (t - FIN) / 12) : 1); }; // taille de l'éponge
      const derape = (a, v, g) => { v.glisseT = 80; g.fx.text('ÇA GLISSE !', v.x, v.y - 170, '#d9b3ff'); UT.Audio.play('splash'); };
      S.sspec = { total: TOT, repos: 30, keepOnLand: true, noGrav: [0, FIN], go: GO,
        kf: [[0, 'castWind'], [2, 'castWind'], [FIN, 'cast'], [TOT, 'idle']], hits: [],
        pose: (t, f) => { const k = f ? force(f) : 0; return ['charge', t < 4 && (!f || f.petK < 5) ? 0 : t < GO ? 1 : t < FIN ? (k < 0.5 ? 2 + Math.floor(t / 7) % 2 : t < GO + 14 ? 4 : 5) : t < FIN + 9 ? 6 : f && f.aTouche ? 8 : 7]; },
        hausse: f => large(f) * 0.36,
        dessous(ctx, f, g) {
          const S = UT.Sprites, t = f.moveT, k = force(f), L = large(f), glisse = t >= GO && t < FIN, mousse = k > 0.35 || glisse, fr = S.vfx('banane', mousse ? 'eponge-ecrasee' : 'eponge'), m = S.vfx('banane', 'mousse');
          if (glisse && m) S.drawVfx(ctx, m, f.x - f.facing * (L * 0.5 + 34 + 26 * k), f.y - 20 - 12 * k, (74 + 84 * k) * (0.88 + 0.12 * Math.sin(t * 1.3)), { flip: f.facing });
          if (fr && L > 6) S.drawVfx(ctx, fr, f.x + (t < GO && k > 0 ? (Math.random() - 0.5) * 3 * k : 0), f.y + 4, mousse ? L * 1.22 : L, { bottom: true, flip: f.facing, sy: (mousse ? 0.92 : 1) + (glisse ? 0.05 * Math.sin(t * 0.9) : 0) });
        },
        onStart(me) { me.petK = 0; me.aTouche = false; me.attC = 0; me.surfX = null; if (!me.grounded) { me.usedSideB = true; me.vy = 0; } },
        onFrame(me, g, f) {
          if (f < GO) {
            me.petK++; me.vx *= 0.8;
            const k = force(me), n = Math.floor(k * 3), av = Math.floor(clamp((me.petK - 1 - GO) / PLEIN, 0, 1) * 3);
            if (n > av) { g.fx.ring(me.x, me.y - 20, '#c58bff', 34 + 26 * n); UT.Audio.play(n === 3 ? 'parry' : 'glou'); if (n === 3) g.shake(4); }
            if (f >= GO - 2 && tient(me) && me.petK < GO + PLEIN + 45) me.moveT = GO - 6; // il charge encore
            return;
          }
          if (f > FIN) { me.vx *= 0.86; return; }
          const k = force(me);
          if (f === GO) {
            me.petT = 0; me.cd.sspec = Math.round(30 + 130 * k); me.sol = me.grounded ? me.plat : null; UT.Audio.play('dash'); UT.Audio.play('splash');
            g.fx.vfx(me, 'mousse', me.x - me.facing * 40, me.y - 24, 90 + 90 * k, { flip: me.facing, life: 18 }); if (k > 0.25) g.fx.dit(me, 'Ça c\'est du ZK Sponge !', '#7a2fd0', k >= 1 ? 1.15 : 1);
            const R = 48;
            g.spawnProj({ owner: me, type: 'zone', fixe: true, ghost: true, noTrail: true, x: me.x, y: me.y - 60, vx: 0, vy: 0, r: R, life: 90, hits: 99, every: 60, color: '#c58bff', color2: '#ecd0ff', dir0: me.facing,
              tick(q, p) { if (me.state !== 'attack' || me.move !== S.sspec || me.moveT > FIN) { p.dead = true; return; } p.x = me.x + me.facing * 30; p.y = me.y - 60; },
              h: coup(9 + 7 * k, 360 + 240 * k, 6 + 6 * k, 42, { onHit() { me.aTouche = true; } }) });
          }
          const v = 860 + 900 * k, enAir = !me.sol, duree = enAir ? Math.min(long(me), 26) : long(me);
          // il freine au bord de l'arène, contre un mur, ou quand l'élan est fini
          const P = me.sol, bord = P && (me.facing > 0 ? P.x + P.w - me.x : me.x - P.x) < v / 60 + 30, mur = me.surfX !== null && Math.abs(me.x - me.surfX) < 2;
          me.surfX = me.x;
          if (f >= GO + duree || bord || (mur && f > GO + 2)) { me.moveT = enAir ? TOT - 7 : FIN; me.vx = bord ? 0 : me.facing * 260; g.fx.dust(me.x + me.facing * 30, me.y, me.facing, 1.4); return; }
          me.vx = me.facing * v * g.mods.speed; if (enAir) me.vy = 0; me.trail = 4;
          if (k >= 0.45 && me.grounded && (f - GO) % 12 === 5) lance(me, g, 'flaque', -70, -22, { vx: 0, r: 30, life: 200, hits: 3, every: 70, fixe: true, ghost: true, noTrail: true, color: '#a34dff', h: coup(2, 230, 0, 62, { fixed: true, noGuard: true, onHit: derape }) });
        } };
      D.onCounter = function (me, att, g) {
        const dir = att.x >= me.x ? 1 : -1;
        g.fx.vfx(me, 'ring', me.x, me.y + 14, 190, { bottom: true, life: 22 });
        teleporte(me, g, att.x + dir * 58, att.y);
        me.facing = Math.sign(att.x - me.x) || -dir;
        g.fx.dit(me, 'Dans ton dos !', '#7a2fd0');
        g.fx.vfx(me, 'counter', att.x, att.y - 60, 170, { life: 22 });
        g.fx.vfx(me, 'pillar', me.x, me.y + 6, 180, { bottom: true, life: 22 });
        me.startMove('counterHit', g);
        me.intangible = 26;
        g.hitFighter(me, att, coup(16, 600, 11, 40, { spe: true, noGuard: true }), me.facing, att.x, att.y - 60, false);
        g.shake(12); UT.Audio.play('parry');
      };
    },

    // Dadil : il t'envoie sa chéchia sur les yeux ; touche tenue, elle part plus loin, plus vite, et cache plus longtemps
    dadil(S) {
      const GO = 11, PLEIN = 48, TOT = 50, force = me => clamp((me.petK - GO) / PLEIN, 0, 1), tient = me => me.isBot ? me.petK < (me.petT || 0) : me.in.special;
      const MAIN = { 2: [-53, -76], 3: [-59, -93] };
      S.nspec = { total: TOT, repos: 40, keepOnLand: true, noGrav: [0, GO + 6], go: GO,
        kf: [[0, 'castWind'], [2, 'castWind'], [30, 'cast'], [TOT, 'idle']], hits: [],
        pose: (t, f) => { const k = f ? force(f) : 0; return ['charge', t < GO ? (f && f.petK >= 9 ? (k < 0.5 ? 2 : 3) : t < 4 ? 0 : 1) : t < GO + 9 ? 4 : t < 47 ? (k >= 0.6 && t < 30 && !(f.attC > 12) ? 5 : 6) : 7]; },
        dessous(ctx, f) { // la chéchia qu'il tient, prête à partir
          const S = UT.Sprites, k = force(f), M = f.moveT < GO && f.petK >= 9 && MAIN[k < 0.5 ? 2 : 3], fr = S.vfx('dadil', 'chechia-main'); if (!M || !fr || !S.chars.dadil.anims.charge) return;
          const L = 41.4, h = L * fr.h / fr.w, tr = k * 3; ctx.save(); ctx.translate(f.x + f.facing * M[0] + (Math.random() - 0.5) * tr, f.y + M[1] + (Math.random() - 0.5) * tr); ctx.scale(f.facing, 1);
          ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(fr.c, -L * 0.8, -h * 0.58, L, h); ctx.restore();
        },
        onStart(me, g) { me.petK = 0; me.attC = 0; pose(me); if (me.isBot && !me.petT) { const c = UT.cible(g, me, me.x, me.centerY, 1100); if (c && Math.abs(c.x - me.x) > 330) me.petT = 70; } },
        onFrame(me, g, f) {
          const k = force(me);
          if (f < GO) {
            me.petK++; me.vx *= 0.8;
            const n = Math.floor(force(me) * 3), av = Math.floor(clamp((me.petK - 1 - GO) / PLEIN, 0, 1) * 3);
            if (n > av) { g.fx.ring(me.x - me.facing * 74, me.y - 96, '#ffffff', 30 + 20 * n); if (n === 3) { UT.Audio.play('parry'); g.shake(5); } }
            if (f >= GO - 2 && tient(me) && me.petK < GO + PLEIN + 45) me.moveT = GO - 6; // il prend encore son élan
            return;
          }
          if (f === GO) {
            me.petT = 0; me.cd.nspec = Math.round(80 + 130 * k); UT.Audio.play('proj');
            if (k > 0.25) g.fx.dit(me, 'ESPÈCE DE FION !', '#d8281c', k >= 1 ? 1.2 : 1);
            const cache = (a, v, q) => { v.blindT = v.chapT = v.chapM = Math.max(v.chapT, Math.round(40 + 130 * k)); q.fx.text('IL VOIT PLUS RIEN !', v.x, v.y - 200, '#ffffff'); if (me.chechia) me.chechia.dead = true; };
            me.chechia = lance(me, g, 'chechia', 50, -74, { vx: me.facing * (1000 + 900 * k), r: 22, life: 120, noTrail: true, hits: 1, color: '#4a4a54', color2: '#d8d8e0',
              h: coup(7 + 6 * k, 310 + 160 * k, 5 + 3 * k, 42, { onHit: cache }), retour: { t: 14 + 12 * k, f: 0.95 + 0.04 * k, v: 2100, k: 190, h: 112 },
              tick(q, p) { if (me.state !== 'attack' || !me.move || me.move.id !== 'nspec') p.pop(q, 0.4); } });
            return;
          }
          // il attend que sa chéchia revienne (si elle est restée sur la tête de l'ennemi, il en remet une)
          if (f === GO + 11) me.moveT = vivant(me.chechia) && me.attC++ < 70 ? GO + 10 : 47;
        } };
      const onde = S.dspec.onFrame;
      S.dspec.hits.forEach(h => { h.dmg = 9; });
      S.dspec.onFrame = function (me, g, f) {
        onde(me, g, f);
        if (f === 11) {
          g.fx.vfx(me, 'ring', me.x, me.y + 14, 230, { bottom: true, life: 26 });
          if (me.grounded) for (const d of [-1, 1]) lance(me, g, 'wave', 0, -20, { x: me.x + d * 90, vx: d * 620, r: 24, life: 34, h: coup(5, 360, 5, 65) });
        }
      };
    },

    // Branlyx : son chiot court après l'ennemi, saute dessus et rentre à la maison
    branlyx(S) {
      S.nspec.cd = 110;
      S.nspec.onFrame = function (me, g, f) {
        if (f === 6) pose(me);
        if (f !== 14 || vivant(me.chien)) return;
        me.chien = lance(me, g, 'chien', 52, -42, { vx: me.facing * 520, vy: -200, r: 27, pied: 41, life: 330, noTrail: true, sol: true, grav: 2600, hits: 3, every: 30,
          suit: { v: 600, k: 34, pause: 26 }, h: coup(4.5, 240, 2, 62), finalH: coup(7.5, 430, 7, 45),
          retour: { t: 190, v: 640, h: 41, k: 40, f: 1, prend(o, g2) { o.cd.nspec = 0; g2.fx.dit(o, 'Bon chien !', '#c4202f'); g2.fx.ring(o.x, o.y - 40, '#ffcf33', 50); } } });
        UT.Audio.play('proj');
      };
      // les pattes frappent le sol l'une après l'autre, devant lui
      const saut = S.dspec.onFrame;
      S.dspec.hits[1] = H(14, 18, 0, -30, 170, 64, 10, 480, 8.5, 65, { tag: 2, away: true, fx: 'burst' });
      S.dspec.onFrame = function (me, g, f) {
        if (f !== 14) saut(me, g, f);
        else { g.shake(9); UT.Audio.play('hit', 0.8); g.fx.shock(me.x, me.y, me.pal.energy); me.pattes = me.grounded ? { x: me.x, y: me.y, d: me.facing, p: me.plat } : null; }
        const P = me.pattes;
        if (P && f >= 16 && f <= 28 && (f - 16) % 4 === 0) {
          const x = P.x + P.d * (110 + (f - 16) / 4 * 92);
          if (!P.p || (x > P.p.x + 10 && x < P.p.x + P.p.w - 10)) {
            g.fx.vfx(me, 'shock', x, P.y + 10, 130, { bottom: true, life: 18 });
            lance(me, g, 'zone', 0, 0, { x, y: P.y - 34, vx: P.d, r: 38, life: 8, noTrail: true, fixe: true, ghost: true, h: coup(6, 400, 6, 78) });
          } else me.pattes = null;
        }
      };
    },

    // Unity Legendary : ses pigeons font demi-tour, et sa garde royale tourne autour de lui
    mtn(S) {
      const pigeon = (me, g, dx, dy, o) => lance(me, g, 'bird', dx, dy, Object.assign({ r: 26 }, o));
      S.nspec.cd = 90;
      S.nspec.onFrame = function (me, g, f) {
        if (f === 6) pose(me);
        if (f !== 11) return;
        pigeon(me, g, 56, -66, { vx: me.facing * 1080, life: 130, hits: 2, every: 40, h: coup(5.5, 310, 5, 32), retour: { t: 34, v: 860, k: 60 } });
        pigeon(me, g, 46, -88, { vx: me.facing * 920, vy: -330, life: 130, hits: 2, every: 40, h: coup(3.5, 250, 4, 38), retour: { t: 28, v: 760, k: 46 } });
        g.fx.ring(me.x + me.facing * 56, me.y - 66, me.pal.energy, 44);
        UT.Audio.play('proj');
      };
      S.dspec = { total: 38, repos: 270, keepOnLand: true, noGrav: [0, 20],
        kf: [[0, 'crouch'], [10, 'cast'], [26, 'cast'], [38, 'idle']],
        hits: [H(11, 16, 0, -58, 200, 116, 9, 430, 8, 62, { away: true, fx: 'none' })],
        onFrame(me, g, f) {
          if (f === 1) pose(me);
          if (f !== 11) return;
          for (let i = 0; i < 4; i++) pigeon(me, g, 0, -62, { r: 24, life: 165, noTrail: true, ghost: true, hits: 2, every: 36, orbite: { ph: i * Math.PI / 2, w: 0.115, R: 120 }, h: coup(3.5, 330, 4, 45) });
          g.fx.shock(me.x, me.y, me.pal.energy);
          g.fx.vfx(me, 'plumes', 0, 6, 210, { follow: me, bottom: true, life: 44, op: 0.6 });
          g.fx.ring(me.x, me.y - 50, me.pal.energy, 120);
          UT.Audio.play('special');
        } };
    },

    // Manoxlababy : les notes rebondissent en rythme, son coup de pied rebondit, et il ne perd jamais
    yohan(S) {
      // Power Shot : appui court, un tir normal ; touche tenue, il arme sa frappe et le ballon part de plus en plus fort (à fond, il peut éjecter)
      const GO = 12, PLEIN = 46, tient = me => me.isBot ? me.petK < (me.petT || 0) : me.in.special;
      S.nspec = { total: 40, repos: 40, keepOnLand: true, noGrav: [0, GO + 6], go: GO, plein: PLEIN,
        kf: [[0, 'castWind'], [2, 'castWind'], [26, 'cast'], [40, 'idle']], hits: [],
        pose: f => ['heavy', f < 3 ? 0 : f < GO - 1 ? 1 : f < GO + 1 ? 2 : f < 25 ? 3 : f < 32 ? 4 : 5],
        onStart(me) { me.petK = 0; pose(me); },
        onFrame(me, g, f) {
          if (f < GO) {
            me.petK++; me.vx *= 0.8;
            if (f === 1 && me.petK === 1) g.fx.vfx(me, 'ballon', 34, -21, 42, { follow: me, life: 160, mode: 'pied' });
            const k = (me.petK - GO) / PLEIN, n = Math.floor(k * 3);
            if (k > 0 && n > Math.floor((me.petK - 1 - GO) / PLEIN * 3) && n <= 3) { g.fx.ring(me.x + me.facing * 34, me.y - 21, '#ffd23f', 30 + 25 * n); if (n === 3) { UT.Audio.play('parry'); g.shake(5); } }
            if (f >= GO - 2 && tient(me) && me.petK < GO + PLEIN + 45) me.moveT = GO - 6; // il arme encore
            return;
          }
          if (f !== GO + 1) return;
          const k = clamp((me.petK - GO) / PLEIN, 0, 1), fort = k >= 1;
          me.petT = 0; me.cd.nspec = Math.round(40 + 150 * k); me.vx = -me.facing * 260 * k;
          lance(me, g, 'ballon', 56, -46, { vx: me.facing * (820 + 1180 * k), vy: -90 + 70 * k, r: 20 + 10 * k, pied: 20 + 10 * k, life: 95, grav: 620 * (1 - k), rebond: 2, elan: 0.72, saut: 260, noTrail: true,
            h: coup(7 + 11 * k, 300 + 420 * k, 4 + 9 * k, 38 - 4 * k), color: '#ffd23f', color2: '#3eacf6' });
          g.fx.dit(me, fort ? 'POWER SHOT !!!' : 'Power shot !', fort ? '#d8281c' : '#1b6fc4', fort ? 1.35 : k > 0.4 ? 1.15 : 1);
          g.fx.vfx(me, 'burst', me.x + me.facing * 58, me.y - 46, 80 + 130 * k, { life: 16 });
          g.shake(2 + 14 * k); if (fort) g.flash = 4;
          UT.Audio.play('hit', 0.2 + 0.8 * k); UT.Audio.play(k > 0.4 ? 'beam' : 'proj');
        } };
      S.sspec.hits = [H(5, 13, -30, -60, 150, 84, 10, 400, 8, 40, { fx: 'arc',
        onHit(me, v, g) { // il rebondit sur sa cible et peut repartir aussitôt
          if (me.moveT > 13) return;
          me.moveT = 21; me.vx = -me.facing * 330; me.vy = -620; me.grounded = false; me.y -= 2;
          me.usedSideB = false; me.jumpsLeft = me.ch.airJumps; me.intangible = 0;
          g.fx.ring(me.x, me.y - 40, me.pal.energy, 50);
        } })];
      S.dspec.onCounter = function (me, att, g) {
        const dir = att.x >= me.x ? 1 : -1;
        me.facing = dir; me.pal && g.fx.vfx(me, 'ring', me.x, me.y - 60, 170, { life: 18 });
        teleporte(me, g, att.x - dir * 52, att.y);
        g.fx.dit(me, 'Jamais perdu !', '#1b6fc4');
        g.fx.vfx(me, 'counter', att.x, att.y - 60, 160 + me.damage * 0.4, { life: 22 });
        me.startMove('counterHit', g);
        me.intangible = 26;
        // plus il a pris de dégâts, plus sa revanche fait mal
        g.hitFighter(me, att, coup(12 + me.damage * 0.06, 580, 10.5, 40, { spe: true, noGuard: true }), dir, att.x, att.y - 60, false);
        g.shake(12); UT.Audio.play('parry');
      };
    },

    // Bena, le lutteur : sa poussée renvoie tout, et son suplex attrape même derrière une garde
    bena(S) {
      S.nspec = Object.assign(S.nspec, { cd: 40, renvoi: { f: [5, 22], r: 96, texte: 'RETOURNE CHEZ TOI !' },
        onFrame(me, g, f) {
          if (f === 6) pose(me);
          if (f !== 10) return;
          g.fx.vfx(me, 'mains', 62, -62, 105, { follow: me, life: 14 });
          lance(me, g, 'ball', 60, -62, { vx: me.facing * 820, r: 32, life: 24, h: coup(9, 520, 8, 28) });
          g.fx.ring(me.x + me.facing * 56, me.y - 62, me.pal.energy, 46);
          UT.Audio.play('proj');
        } });
      S.dspec = { total: 36, keepOnLand: true, noGrav: [0, 12],
        kf: [[0, 'crouch'], [6, 'grabP'], [20, 'grabP'], [36, 'idle']],
        vel: [{ f: [4, 12], vx: 560 }],
        hits: [H(6, 13, 40, -58, 66, 84, 0, 0, 0, 0, { grab: true, prise: 'suplex', fx: 'none' })],
        onFrame(me, g, f) { if (f === 1) pose(me); if (f === 4) { UT.Audio.play('dash'); me.trail = 8; } } };
      S.suplex = { total: 46, isThrow: true, noGrav: [0, 23], intang: [0, 20],
        kf: [[0, 'grabP'], [8, 'throwU'], [20, 'slam'], [46, 'idle']], hits: [],
        onFrame(me, g, f) {
          const v = me.grabbed;
          me.vx = 0;
          if (!v || f > 21) return;
          // l'adversaire passe par-dessus sa tête et finit au sol, derrière lui
          const k = clamp((f - 3) / 17, 0, 1), a = k * k * Math.PI;
          v.x = me.x + me.facing * Math.cos(a) * 58; v.y = me.y - Math.sin(a) * 96; v.vx = 0; v.vy = 0;
          v.holdR = -me.facing * a * 50; // en degrés
          if (f < 21) return;
          me.grabbed = null; v.grabbedBy = null; v.holdR = 0;
          if (!libre(v, g, v.x, v.y)) v.x = me.x;
          g.hitFighter(me, v, coup(16, 540, 10, 66, { spe: true, noGuard: true }), -me.facing, v.x, v.y - 30, false);
          g.fx.shock(v.x, me.y, me.pal.energy);
          g.fx.vfx(me, 'shock', v.x, me.y + 10, 210, { bottom: true, life: 26 });
          g.fx.text('SUPLEX !', me.x, me.y - 160, me.pal.energy2);
          g.shake(13); UT.Audio.play('hit', 0.9);
        } };
    },

    // Tyzus : la manette revient dans ses mains, le jeton ricoche, et il lit pendant que les mangas tombent
    tyzus(S) {
      S.nspec.cd = 110;
      S.nspec.onFrame = function (me, g, f) {
        if (f === 6) pose(me);
        if (f !== 10) return;
        lance(me, g, 'pad', 54, -64, { vx: me.facing * 1250, r: 24, life: 140, hits: 3, every: 26, h: coup(6, 300, 5, 40),
          retour: { t: 26, v: 980, prend(o, g2) { o.cd.nspec = 0; g2.fx.ring(o.x, o.y - 62, o.pal.energy, 46); UT.Audio.play('coin'); } } }); // rattrapée : il peut relancer tout de suite
        UT.Audio.play('proj');
      };
      const jet = S.sspec.onFrame;
      S.sspec.onFrame = function (me, g, f) {
        if (f !== 12) return jet(me, g, f);
        lance(me, g, 'coin', 60, -58, { vx: me.facing * 1120, vy: -60, r: 23, life: 110, grav: 1000, rebond: 4, elan: 0.8, saut: 300, rico: true, hits: 3, every: 14,
          h: coup(6, 320, 5, 32), color: '#3f8cff' });
        UT.Audio.play('proj');
      };
      S.dspec = { total: 50, repos: 130, keepOnLand: true, noGrav: [0, 14],
        kf: [[0, 'crouch'], [10, 'crouch'], [36, 'crouch'], [50, 'idle']],
        hits: [H(12, 17, 0, -36, 150, 84, 7, 400, 7, 68, { away: true, fx: 'none' })],
        onFrame(me, g, f) {
          if (f === 1) pose(me);
          if (f === 12) { g.fx.vfx(me, 'shock', me.x, me.y + 8, 180, { bottom: true, life: 24 }); UT.Audio.play('special'); }
          const i = (f - 13) / 3;
          if (i >= 0 && i < 8 && i % 1 === 0) lance(me, g, 'page', [70, -70, 160, -160, 250, 20, 115, -115][i], -470, { vx: me.facing * [20, -20, 30, -30, 40, 0, -20, 20][i], vy: 260, r: 25, life: 60, h: coup(3.5, 330, 5, 72), color2: '#ffffff' });
        } };
    },

    // Toumi : sa toile t'attire vers lui, et il en laisse une par terre
    toumi(S) {
      const tire = (a, v, g) => {
        if (v.setState === undefined || !a) return;
        const dx = a.x - v.x;
        v.vx = clamp(dx * 3, -1250, 1250); v.vy = -230; v.hitstun = Math.max(v.hitstun, 24);
        g.fx.add({ type: 'bolt', x: 0, y: 0, pts: [[a.x + a.facing * 30, a.y - 66], [v.x, v.y - 56]], life: 14, color: 'rgba(255,255,255,0.7)' });
      };
      S.nspec.cd = 80;
      S.nspec.onFrame = function (me, g, f) {
        if (f === 6) pose(me);
        if (f !== 9) return;
        lance(me, g, 'web', 56, -66, { vx: me.facing * 1180, r: 28, life: 40, h: coup(7, 160, 0, 40, { fixed: true, onHit: tire }) });
        UT.Audio.play('proj');
      };
      const colle = (a, v, g) => {
        if (v.setState === undefined) return;
        v.vx = v.vy = 0; v.dizzyT = 46; v.toileT = 44; v.setState('dizzy');
        g.fx.text('PRIS AU PIÈGE !', v.x, v.y - 170, '#ffffff');
      };
      S.dspec = { total: 36, repos: 170, keepOnLand: true, noGrav: [0, 12],
        kf: [[0, 'crouch'], [9, 'slam'], [24, 'slam'], [36, 'idle']],
        hits: [H(11, 15, 44, -26, 84, 54, 7, 380, 7, 68, { fx: 'none' })],
        onFrame(me, g, f) {
          if (f === 1) pose(me);
          if (f !== 12) return;
          UT.Audio.play('special');
          if (!me.grounded) { lance(me, g, 'web', 30, -30, { vx: me.facing * 520, vy: 900, r: 26, life: 40, h: coup(7, 330, 6, 60) }); return; }
          if (vivant(me.piege)) me.piege.pop(g, 0.5); // un seul piège à la fois
          const p = me.plat, x = clamp(me.x + me.facing * 78, p.x + 34, p.x + p.w - 34);
          me.piege = lance(me, g, 'piege', 0, 0, { x, y: me.y - 8, r: 32, life: 480, noTrail: true, fixe: true, ghost: true, arme: 16, h: coup(4, 0, 0, 90, { fixed: true, onHit: colle }) });
          g.fx.dust(x, me.y, 0, 1, '#ffffff');
        } };
    },

    // Yac6, le gardien : son bouclier et son halo renvoient les projectiles.
    // Changé en golem (son Toy Mouv), il a d'autres attaques, le Mokuton : dragon qui poursuit, grande branche, arbre qui pousse, prison de racines
    yac6(S) {
      const G = C.yac6.golem = { uspec: Object.assign({}, S.uspec) }; // ses attaques de golem (js/fighter.js les choisit)
      const paume = S.sspec.onFrame, halo = S.uspec.onFrame; // (sa SPÉ neutre, le pet, est dans js/toymouv.js)
      S.sspec.renvoi = { f: [2, 18], r: 104, texte: 'RENVOYÉ !' };
      S.sspec.onFrame = function (me, g, f) {
        paume(me, g, f);
        if (f === 4) g.fx.vfx(me, 'bouclier', 58, -62, 118, { follow: me, life: 20 });
      };
      S.uspec.renvoi = { f: [1, 24], r: 110, tour: true, texte: 'RENVOYÉ !' };
      S.uspec.onFrame = function (me, g, f) {
        halo(me, g, f);
        if (f === 3 && !(me.cd.soin > 0) && me.damage > 0) { // le halo le soigne un peu, de temps en temps
          const n = Math.min(6, me.damage); me.damage -= n; me.cd.soin = 420; g.fx.text('+' + Math.ceil(n), me.x, me.y - 140, '#5dff8a');
        }
        if (f === 3) { g.fx.vfx(me, 'bulle', 0, -58, 195, { follow: me, life: 30, op: 0.6 }); g.fx.vfx(me, 'heal', 0, -60, 210, { follow: me, life: 24 }); }
      };

      // ----- en golem -----
      const VERT = '#9ad14a', SEVE = '#e8ffc0';
      // la sève : chaque morsure du dragon lui rend un peu de PV
      const seve = (a, v, g) => {
        const n = a && a.damage !== undefined ? Math.min(2, a.damage) : 0;
        if (n > 0) { a.damage -= n; g.fx.text('+' + Math.ceil(n), a.x, a.y - 140, '#5dff8a'); }
      };
      G.nspec = { total: 42, cd: 170, keepOnLand: true, noGrav: [4, 24],
        kf: [[0, 'castWind'], [12, 'cast'], [32, 'cast'], [42, 'idle']], hits: [],
        onFrame(me, g, f) {
          if (f === 4) pose(me);
          if (f !== 13) return;
          lance(me, g, 'dragon', 62, -72, { vx: me.facing * 540, vy: -40, r: 30, life: 125, ghost: true, noTrail: true, hits: 3, every: 24, suit: { v: 600, k: 24, pause: 14 },
            h: coup(4, 200, 2, 55, { onHit: seve }), finalH: coup(6, 380, 7, 42, { onHit: seve }), color: VERT, color2: SEVE });
          UT.Audio.play('special');
        } };
      G.sspec = { total: 54, keepOnLand: true, noGrav: [0, 22], renvoi: { f: [3, 21], r: 110, texte: 'RENVOYÉ !' },
        kf: [[0, 'castWind'], [8, 'punch'], [30, 'punch'], [54, 'idle']],
        // le bras s'allonge puis revient : il suit l'image du coup (js/world.js le dessine), donc le poing touche là où on le voit
        bras: f => f < 8 || f > 34 ? -1 : f < 15 ? Math.sin((f - 7) / 7 * Math.PI / 2) : f < 23 ? 1 : (35 - f) / 13,
        pose: f => f < 8 ? ['sside', 0] : f <= 34 ? ['bras', 0] : ['sside', 1],
        hits: [H(8, 9, 66, -71, 108, 52, 8.5, 420, 7, 34, { tag: 1, fx: 'none' }), H(10, 11, 104, -71, 186, 52, 8.5, 420, 7, 34, { tag: 1, fx: 'none' }),
          H(12, 22, 132, -71, 244, 52, 8.5, 420, 7, 34, { tag: 1, fx: 'none' })],
        onStart(me) { if (!me.grounded) me.usedSideB = true; },
        onFrame(me, g, f) {
          if (f === 1) pose(me);
          if (f >= 4 && f <= 10 && !me.grounded) { me.vx = me.facing * 640; me.vy = 0; }
          if (f === 8) { g.fx.vfx(me, 'branche', 22, -71, 232, { follow: me, life: 90, mode: 'tend' }); UT.Audio.play('proj'); }
          if (f === 14) g.shake(4);
        } };
      G.uspec.kf = [[0, 'crouch'], [3, 'rise'], [24, 'fall'], [42, 'fall']];
      G.uspec.pose = f => f < 3 ? ['sup', 0] : f < 26 ? ['sup', 1] : ['fall', 0];
      G.uspec.hits = S.uspec.hits.map(h => Object.assign({}, h, { fx: 'none' }));
      G.uspec.onFrame = function (me, g, f) {
        // l'arbre pousse sous ses pieds et le porte
        if (f === 3) { g.fx.vfx(me, 'arbre', me.x, me.y + 8, 270, { bottom: true, life: 56, mode: 'porte' }); for (const d of [-1, 1]) g.fx.dust(me.x, me.y, d, 1.3, '#8a5a30'); g.shake(4); }
        halo(me, g, f);
      };
      // les racines sortent sous l'ennemi : le sol bouge d'abord, il a le temps de partir
      const attrape = (a, v, g) => {
        if (v.setState === undefined) return;
        v.vx = v.vy = 0; v.dizzyT = 42; v.setState('dizzy');
        g.fx.text('ENRACINÉ !', v.x, v.y - 170, SEVE);
      };
      const sol = (g, x, y) => g.stage.platforms.filter(p => x > p.x && x < p.x + p.w && p.y >= y - 8).sort((a, b) => a.y - b.y)[0];
      G.dspec = { total: 40, repos: 200, keepOnLand: true, noGrav: [0, 18],
        kf: [[0, 'crouch'], [9, 'slam'], [28, 'slam'], [40, 'idle']], hits: [],
        onFrame(me, g, f) {
          if (f === 1) pose(me);
          if (f !== 10) return;
          const c = UT.cible(g, me, me.x, me.centerY, 460);
          const x = c ? c.x : me.x + me.facing * 150, p = sol(g, x, c ? c.y : me.y);
          UT.Audio.play('special'); g.fx.dust(me.x, me.y, me.facing, 1, '#8a5a30');
          if (!p) return;
          lance(me, g, 'racines', 0, 0, { x: clamp(x, p.x + 30, p.x + p.w - 30), y: p.y - 26, r: 38, life: 74, arme: 20, fixe: true, ghost: true, noTrail: true, hits: 4,
            tick(g2, q) { if (q.t === 20) { g2.shake(5); g2.fx.dust(q.x, q.y + 26, -1, 1.2, '#8a5a30'); g2.fx.dust(q.x, q.y + 26, 1, 1.2, '#8a5a30'); UT.Audio.play('land'); } if (q.t > 30) q.inerte = true; },
            h: coup(6, 0, 0, 90, { fixed: true, onHit: attrape }), color: VERT, color2: SEVE });
        } };
    },

    // Ngako : un sprint, puis demi-tour, puis encore un. Rappuyer sur SPÉ pendant la course.
    ngako(S) {
      const sprint = S.sspec.onFrame;
      S.sspec.hits = [H(8, 20, 42, -62, 66, 56, 8.5, 380, 7.5, 40, { fx: 'punch' })];
      S.sspec.onStart = function (me) { me.relais = 0; if (!me.grounded) me.usedSideB = true; };
      S.sspec.onFrame = function (me, g, f) {
        if (f >= 13 && f <= 32 && me.buf.special > 0 && me.relais < (me.grounded ? 2 : 1)) {
          const c = UT.cible(g, me, me.x, me.centerY, 900), dx = me.dirX();
          me.facing = dx || (c ? Math.sign(c.x - me.x) : 0) || -me.facing;
          me.relais++; me.buf.special = 0; me.hitSet = new Set(); me.moveT = 6;
          g.fx.vfx(me, 'burst', me.x, me.y - 50, 110, { life: 14 }); g.fx.dust(me.x, me.y, -me.facing, 1.2);
          g.fx.text(me.relais > 1 ? 'ENCORE !' : 'ET RETOUR !', me.x, me.y - 150, me.pal.energy2);
          return;
        }
        sprint(me, g, f);
      };
    },

    // Nadir, l'avocat : « Objection ! » renvoie les projectiles, et son balayage revient
    tkn(S) {
      S.nspec.renvoi = { f: [3, 28], r: 92, texte: 'OBJECTION !', fx: 'marteau' };
      const objection = S.nspec.onCounter;
      S.nspec.onCounter = function (me, att, g) {
        objection(me, att, g);
        g.fx.vfx(me, 'marteau', att.x, att.y + 8, 190, { bottom: true, life: 34, flip: me.facing }); // le marteau du juge tombe sur lui
      };
      S.dspec.hits = [H(7, 13, 34, -18, 110, 40, 8.5, 430, 8, 75, { fx: 'arc' })];
      const balai = S.dspec.onFrame;
      S.dspec.onFrame = function (me, g, f) {
        balai(me, g, f);
        if (f === 11 && !vivant(me.lame)) me.lame = lance(me, g, 'lame', 60, -24, { vx: me.facing * 1100, r: 25, life: 120, noTrail: true, hits: 2, every: 40, h: coup(5, 370, 5, 72), retour: { t: 22, v: 880, h: 24 } });
      };
    }
  };

  // ---------------- Ce que les joueurs lisent dans les menus ----------------
  const INFO = {
    elsaho: { sspec: 'le ballon rebondit partout', dspec: 'pose un portail, puis refais-la pour t\'y téléporter' },
    nasta: { nspec: 'rebondit et ralentit', sspec: 'surgit dans le dos de l\'ennemi' },
    banane: { nspec: 'attire l\'ennemi', sspec: 'garde la touche enfoncée : il file plus loin, plus vite, et sa mousse fait déraper', dspec: 'contre : surgit dans son dos' },
    dadil: { nspec: 'garde la touche enfoncée : sa chéchia part plus loin, plus vite, et cache les yeux plus longtemps', dspec: 'deux ondes partent au sol' },
    branlyx: { nspec: 'le chiot court après l\'ennemi, puis revient', dspec: 'les pattes avancent au sol' },
    mtn: { nspec: 'les pigeons font demi-tour', dspec: 'quatre pigeons tournent autour de lui' },
    yohan: { nspec: 'garde la touche enfoncée : le tir devient surpuissant', sspec: 'rebondit sur sa cible', dspec: 'contre : plus il perd, plus ça fait mal' },
    bena: { nspec: 'renvoie les projectiles', dspec: 'attrape, même derrière une garde' },
    tyzus: { nspec: 'boomerang : rattrape-la pour relancer', sspec: 'le jeton ricoche', dspec: 'les mangas tombent du ciel' },
    toumi: { nspec: 'attire l\'ennemi', dspec: 'laisse un piège au sol' },
    yac6: { nspec: 'garde la touche enfoncée : il devient énorme', sspec: 'renvoie les projectiles', uspec: 'renvoie les projectiles et soigne un peu', dspec: 'contre' },
    ngako: { sspec: 'rappuie sur SPÉ pour faire demi-tour' },
    tkn: { nspec: 'contre, et renvoie les projectiles', dspec: 'le balayage revient' }
  };

  for (const id in T) {
    const M = C[id].moves; // chaque Toy a sa propre copie de ses attaques
    T[id](M);
    for (const L of [M, C[id].golem || {}]) for (const k in L) { L[k].id = k; L[k].hits = L[k].hits || []; }
    C[id].techInfo = INFO[id] || {};
  }
  // « Tir de Foot : le ballon rebondit partout »
  UT.nomSpe = (c, k) => c.specials[k] + (c.techInfo && c.techInfo[k] ? ` <small class="tech">${c.techInfo[k]}</small>` : '');

  // ---------------- Les bots savent s'en servir ----------------
  // renvoie l'attaque à lancer ('nspec', 'sspec', 'dspec'), ou null. L : niveau du bot (1 à 5)
  const pret = (me, k) => !(me.cd[k] > 0);
  UT.techBot = function (me, t, g, dx, dy, L) {
    const ax = Math.abs(dx), ay = Math.abs(dy), r = Math.random(), k = 0.4 + L * 0.25;
    switch (me.charId) {
      case 'yohan': if (!pret(me, 'nspec') || ax < 130 || ay > 70 || r > 0.012 * k) return null; me.petT = ax > 260 ? 24 + Math.random() * 45 : Math.random() * 26; return 'nspec';
      case 'elsaho': if (!vivant(me.ecran)) return me.grounded && ax > 330 && r < 0.003 * k ? 'dspec' : null;
        return Math.hypot(me.ecran.x - t.x, me.ecran.y - t.centerY) < 95 && ax > 170 && r < 0.12 * k ? 'dspec' : null;
      case 'nasta': // loin de l'ennemi, il en profite pour boire
        if (me.grounded && ax > 380 && UT.Mouv.has(me) && me.mouvG < UT.Mouv.MAX && r < 0.012 * k) { me.petT = 60 + Math.random() * 80; me.startMove('boit', g); return null; }
        return ax > 150 && ax < 440 && ay < 150 && r < 0.02 * k ? 'sspec' : null;
      case 'mtn': return pret(me, 'dspec') && me.grounded && ax < 230 && ay < 110 && r < 0.03 * k ? 'dspec' : null;
      case 'bena': return me.grounded && ax < 92 && ay < 50 && r < (t.state === 'guard' ? 0.12 : 0.03) * k ? 'dspec' : null;
      case 'tyzus': return pret(me, 'dspec') && me.grounded && ax > 90 && ax < 260 && r < 0.012 * k ? 'dspec' : null;
      case 'toumi': if (t.toileT > 0 && ax < 110) return 'sspec';
        if (pret(me, 'nspec') && ax > 190 && ax < 520 && ay < 60 && r < 0.02 * k) return 'nspec';
        return me.grounded && pret(me, 'dspec') && !vivant(me.piege) && ax > 180 && r < 0.02 * k ? 'dspec' : null;
      case 'yac6': if (!(me.golemT > 0)) { if (!pret(me, 'nspec') || !me.grounded || ax > 300 || ay > 60 || Math.random() > 0.008 * k) return null; me.petT = ax < 110 ? 4 + Math.random() * 14 : 24 + Math.random() * 50; return 'nspec'; }
        if (t.state === 'dizzy' && ax > 90 && ax < 240 && ay < 60) return 'sspec';
        if (pret(me, 'dspec') && t.grounded && ax > 110 && ax < 430 && r < 0.02 * k) return 'dspec';
        return pret(me, 'nspec') && ax > 170 && r < 0.02 * k ? 'nspec' : null;
      case 'dadil': if (!pret(me, 'nspec') || ax < 150 || ay > 90 || r > 0.012 * k) return null; me.petT = ax > 300 && Math.random() < 0.75 ? 70 : Math.random() * 14; return 'nspec';
      case 'banane': if (!pret(me, 'sspec') || !me.grounded || ax < 150 || ay > 60 || r > 0.012 * k) return null; me.petT = ax > 280 ? 24 + Math.random() * 40 : Math.random() * 24; return 'sspec';
      case 'branlyx': return pret(me, 'nspec') && !vivant(me.chien) && ax > 150 && r < 0.03 * k ? 'nspec' : null;
      default: return me.ch.bot ? me.ch.bot(me, t, g, { ax, ay, dy, r, k, pret: q => pret(me, q) }) : null;
    }
    return null;
  };
  // face à un coup, le contre du Toy (ou null)
  UT.contreBot = me => me.golemT > 0 ? null : ({ banane: 'dspec', yohan: 'dspec', yac6: 'dspec', tkn: 'nspec' })[me.charId] || me.ch.contre || null;
  // face à un projectile, l'attaque qui le renvoie (ou null)
  UT.renvoiBot = me => me.charId === 'bena' && pret(me, 'nspec') || me.charId === 'tkn' && pret(me, 'nspec') ? 'nspec' : me.charId === 'yac6' ? 'sspec' : null;
})();
