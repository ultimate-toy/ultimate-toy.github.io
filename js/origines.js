// ============================================================
//  ULTIMATE TOY - DLC « Les Origines Ancestrales » (à l'essai) : Todd, Bob et leur fusion, Todd Bob Tobb
//  Seulement sur l'ordinateur de développement tant que UT.DLC_PRET vaut false (js/nouveaux.js).
//  Images fabriquées par Bande-annonce/outils/coupe-todd-bob ; scénario complet dans DLC-ORIGINES.md (chapitre 9 ici).
//  Le combat final en quatre parties : tob1 (à deux contre deux), tob2 (perdu d'avance), le jeu « Tous ensemble » (js/jeux-dlc-2.js), tob3 (Yac6 Senju contre la fusion).
// ============================================================
(function () {
  'use strict';
  const C = UT.CHARS; if (!C.senju || !C.hac3ne) return; // les Toys du DLC n'existent pas ici : le DLC non plus
  const NOM = { todd: 'Todd', bob: 'Bob', tob: 'Todd Bob Tobb', petsournois: 'Petit Sournois', pettonnerre: 'Gros Tonnerre', pettrainard: 'Traînard', petitgolem: 'Petit golem' };
  const { lance, coup, pose } = UT.Tech, H = UT.H, VERT = '#8fe03a', VERT2 = '#d4ff8a', INK = '#120d1a';
  const son = (n, v) => UT.Audio.play(n, v), dehors = f => f.out || f.respawnT > 0;

  // ---------------- Dessins : aplats et contour noir, comme leurs planches ----------------
  const D = UT.DESSIN = UT.DESSIN || {};
  function nuage(ctx, x, y, r, t, a) { // un nuage vert
    const B = [[0, 0, 0.62], [-0.6, 0.12, 0.44], [0.6, 0.1, 0.46], [-0.28, -0.42, 0.42], [0.32, -0.4, 0.4], [0.05, 0.4, 0.42]];
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
    const rond = (b, i, m) => { ctx.beginPath(); ctx.arc(b[0] * r, b[1] * r + Math.sin(t * 0.12 + i * 1.7) * r * 0.05, b[2] * r + m, 0, 7); ctx.fill(); };
    ctx.fillStyle = INK; B.forEach((b, i) => rond(b, i, 3.5)); ctx.fillStyle = VERT; B.forEach((b, i) => rond(b, i, 0));
    ctx.fillStyle = '#b6f06a'; B.slice(3, 5).forEach((b, i) => rond([b[0], b[1] - 0.05, b[2] * 0.55], i + 3, 0)); ctx.restore();
  }
  D.tbnuage = { devant(ctx, p) { nuage(ctx, p.x, p.y, p.r * 1.15 * Math.min(1, 0.4 + p.t / 10), p.t, Math.min(1, (p.life - p.t) / 14)); } };
  D.tbflacon = { devant(ctx, p) {
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.t * 0.28 * p.dir); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.lineJoin = 'round';
    ctx.fillStyle = VERT; ctx.beginPath(); ctx.arc(0, 5, 13, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e9f6ef'; ctx.fillRect(-5, -15, 10, 9); ctx.strokeRect(-5, -15, 10, 9);
    ctx.fillStyle = '#8a5a2c'; ctx.fillRect(-6, -21, 12, 7); ctx.strokeRect(-6, -21, 12, 7); ctx.restore();
  } };
  D.tbonde = { devant(ctx, p) { // les ondes de la radio
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.dir, 1); ctx.lineCap = 'round'; ctx.globalAlpha *= Math.min(1, (p.life - p.t) / 8);
    for (const [l, c] of [[13, INK], [6.5, '#ffd21f']]) { ctx.lineWidth = l; ctx.strokeStyle = c; ctx.beginPath(); ctx.arc(-p.r, 0, p.r * 1.35, -0.85, 0.85); ctx.stroke(); } ctx.restore();
  } };
  D.petclair = { devant(ctx, p) { // l'éclair du Gros Tonnerre
    ctx.save(); ctx.translate(p.x, p.y); ctx.globalAlpha *= Math.min(1, (p.life - p.t) / 5); ctx.lineJoin = 'round'; ctx.beginPath(); [[-16, -260], [26, -260], [6, -150], [34, -150], [-6, 60], [0, -90], [-30, -90]].forEach(q => ctx.lineTo(q[0], q[1])); ctx.closePath();
    ctx.lineWidth = 8; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#ffe27a'; ctx.fill(); ctx.restore();
  } };
  D.dlcracine = { devant(ctx, p) { // une racine pointue sort de terre, puis redescend
    const i = UT.Scenes.pret('dlc-racine'); if (!i) return; const k = Math.min(1, p.t / 5, (p.life - p.t) / 10), h = 150, w = h * i.naturalWidth / i.naturalHeight, y = p.sol + 6;
    ctx.save(); ctx.beginPath(); ctx.rect(p.x - w, y - h * 1.2, w * 2, h * 1.2); ctx.clip(); ctx.drawImage(i, p.x - w * 0.5, y - h * k, w, h); ctx.restore();
  } };
  // un nuage qui pique un peu, sans faire voler
  const gaz = (me, g, x, y, o) => g.spawnProj(Object.assign({ owner: me, type: 'tbnuage', x, y, vx: 0, vy: 0, r: 46, life: 100, hits: 3, every: 30, fixe: true, ghost: true, noTrail: true, color: VERT, color2: VERT2, h: coup(2.5, 190, 1, 65) }, o));

  // ---------------- Leurs attaques ----------------
  const monte = { total: 42, landLag: 10, kf: [[0, 'crouch'], [3, 'rise'], [24, 'fall'], [42, 'fall']], hits: [H(4, 16, 14, -80, 80, 100, 8, 430, 6, 80, { fx: 'none' })],
    onStart(me) { me.usedUpB = true; }, onFrame(me, g, f) { if (f !== 3) return; me.vy = -1500; me.grounded = false; me.y -= 2; me.vx = me.dirX() * 350; son('special'); gaz(me, g, me.x, me.y - 26, { life: 34, r: 40, hits: 1 }); } };
  const charge = (hits, v, a, b) => ({ total: 36, keepOnLand: true, noGrav: [0, b], kf: [[0, 'castWind'], [a, 'dashPunch'], [b, 'dashPunch'], [36, 'idle']], hits,
    onStart(me) { if (!me.grounded) me.usedSideB = true; }, onFrame(me, g, f) { if (f === a) { son('dash'); me.trail = 12; } if (f >= a && f <= b) { me.vx = me.facing * v; if (!me.grounded) me.vy = 0; } } });
  const SPE = {
    todd: () => ({
      nspec: { total: 36, cd: 110, keepOnLand: true, noGrav: [4, 16], kf: [[0, 'castWind'], [9, 'cast'], [24, 'cast'], [36, 'idle']], hits: [], // le flacon : il casse et laisse un nuage
        onFrame(me, g, f) {
          if (f === 5) pose(me); if (f !== 10) return; son('proj');
          lance(me, g, 'tbflacon', 54, -78, { vx: me.facing * 720, vy: -330, grav: 1500, r: 17, life: 90, noTrail: true, color: VERT, color2: VERT2, h: coup(7, 300, 5, 45),
            pop(g2) { if (this.dead) return; this.dead = true; son('splash'); g2.fx.burst(this.x, this.y, VERT, 1); if (this.t < 90) gaz(me, g2, this.x, this.y - 22); } });
        } },
      sspec: charge([H(8, 18, 58, -66, 74, 54, 11, 420, 8, 38, { fx: 'punch' })], 1150, 8, 18),
      uspec: Object.assign({}, monte),
      dspec: { total: 44, cd: 150, keepOnLand: true, kf: [[0, 'crouch'], [4, 'cast'], [30, 'cast'], [44, 'idle']], hits: [], // il s'excuse… et le gaz sort autour de lui
        onFrame(me, g, f) { if (f === 3) g.fx.dit(me, 'Je suis désolé.', '#2f4378'); if (f === 20) { son('fart'); for (const d of [-1, 1]) gaz(me, g, me.x + d * 74, me.y - 42, { h: coup(6, 380, 6, 60), hits: 2 }); } } }
    }),
    bob: () => ({
      nspec: { total: 44, cd: 100, keepOnLand: true, noGrav: [4, 26], kf: [[0, 'castWind'], [8, 'cast'], [32, 'cast'], [44, 'idle']], hits: [], // la radio : trois ondes
        onFrame(me, g, f) { if (f === 5) pose(me); if (f !== 10 && f !== 18 && f !== 26) return; son('proj'); lance(me, g, 'tbonde', 74, -76, { vx: me.facing * 760, r: 22, life: 44, noTrail: true, color: '#ffd21f', color2: '#fff3b0', h: coup(3.5, 210, 3, 35), tick(q, p) { p.r = 20 + p.t * 0.5; } }); } },
      sspec: charge([H(8, 20, 40, -60, 78, 74, 12, 470, 8.5, 42, { fx: 'punch' })], 1050, 8, 20),
      uspec: Object.assign({}, monte),
      dspec: { total: 40, keepOnLand: true, kf: [[0, 'castWind'], [6, 'cast'], [28, 'cast'], [40, 'idle']], hits: [H(8, 26, 0, -62, 220, 70, 4, 280, 4, 50, { away: true, every: 8, fx: 'arc' })], // la radio tourne au bout de sa sangle
        onFrame(me, g, f) { if (f === 2) g.fx.dit(me, 'Devinette !', '#7a4a1e'); if (f >= 8 && f <= 26 && f % 6 === 2) { me.facing = -me.facing; son('dash'); } } }
    }),
    tob: () => ({
      nspec: { total: 62, cd: 170, keepOnLand: true, noGrav: [4, 40], kf: [[0, 'castWind'], [16, 'cast'], [46, 'cast'], [62, 'idle']], hits: [], // les deux têtes soufflent
        onFrame(me, g, f) { if (f === 5) pose(me); if (f < 18 || f > 42 || f % 6) return; son(f === 18 ? 'fart' : 'proj', 0.6); gaz(me, g, me.x + me.facing * 110, me.y - 118, { vx: me.facing * 620, vy: (f - 30) * 5, r: 30, life: 46, hits: 1, h: coup(4.5, 260, 4, 38), tick(q, p) { p.vx *= 0.975; p.r = 28 + p.t * 0.7; } }); } },
      sspec: charge([H(14, 24, 92, -92, 120, 110, 14, 520, 9, 42, { fx: 'punch' })], 900, 14, 24),
      uspec: Object.assign({}, monte, { hits: [H(4, 16, 20, -110, 170, 170, 10, 470, 7, 80, { fx: 'none' })] }),
      dspec: { total: 58, cd: 120, keepOnLand: true, kf: [[0, 'castWind'], [18, 'slam'], [42, 'slam'], [58, 'idle']], hits: [H(18, 23, 60, -44, 230, 100, 15, 560, 9, 68, { away: true, fx: 'none' })], // les deux poings au sol
        onFrame(me, g, f) {
          if (f === 1) pose(me); if (f !== 18) return; g.shake(14); son('hit', 1); g.fx.shock(me.x + me.facing * 60, me.y, VERT); if (!me.grounded) return;
          for (const d of [-1, 1]) lance(me, g, 'wave', 0, -20, { x: me.x + d * 120, vx: d * 700, r: 26, life: 40, color: VERT, color2: VERT2, h: coup(7, 400, 6, 65) });
        } }
    })
  };

  // Les trois pets vivants (chapitre 7) et les petits golems (chapitre 1)
  const vise = (me, g, max) => { const c = UT.cible(g, me, me.x, me.centerY, max); return c ? c.f : null; };
  // un coup qui tombe à l'endroit visé : la poussière prévient d'abord, puis « quoi » arrive au même endroit
  const annonce = (f0, f1, max, quoi) => (me, g, f) => {
    if (f === 1) pose(me); if (f === f0) { const c = vise(me, g, max); me.viseX = c ? c.x : me.x + me.facing * 160; son('drum', 0.5); }
    if (f > f0 && f < f1 && f % 4 === 0) g.fx.dust(me.viseX, g.stage.main.y, f % 8 ? 1 : -1, 1); if (f === f1) quoi(me, g, me.viseX);
  };
  Object.assign(SPE, {
    petsournois: () => ({
      nspec: { total: 34, cd: 80, keepOnLand: true, noGrav: [4, 16], kf: [[0, 'castWind'], [9, 'cast'], [22, 'cast'], [34, 'idle']], hits: [], // un tout petit pet, rapide
        onFrame(me, g, f) { if (f === 5) pose(me); if (f !== 10) return; son('fart', 0.5); lance(me, g, 'tbnuage', 46, -50, { vx: me.facing * 640, r: 20, life: 46, noTrail: true, color: VERT, color2: VERT2, h: coup(5, 260, 4, 40) }); } },
      sspec: charge([H(8, 18, 40, -46, 66, 50, 8, 360, 7, 40, { fx: 'punch' })], 1250, 8, 18),
      uspec: Object.assign({}, monte),
      dspec: { total: 46, cd: 200, keepOnLand: true, kf: [[0, 'crouch'], [10, 'crouch'], [24, 'dashPunch'], [46, 'idle']], hits: [H(24, 30, 36, -46, 70, 56, 9, 380, 7, 45, { fx: 'punch' })], // il passe dans ton dos
        onFrame(me, g, f) { if (f !== 14) return; const c = vise(me, g, 620); g.fx.burst(me.x, me.y - 40, VERT, 0.8); if (!c) return; UT.Tech.teleporte(me, g, c.x - c.facing * 74); me.facing = c.x > me.x ? 1 : -1; son('dash'); } }
    }),
    pettonnerre: () => ({
      nspec: { total: 66, cd: 190, keepOnLand: true, kf: [[0, 'castWind'], [16, 'cast'], [48, 'cast'], [66, 'idle']], hits: [], // l'éclair
        onFrame: annonce(8, 34, 900, (me, g, x) => { son('hit', 1); g.shake(8); g.spawnProj({ owner: me, type: 'petclair', x, y: g.stage.main.y - 60, vx: 0, vy: 0, r: 58, life: 14, fixe: true, ghost: true, noTrail: true, color: '#ffe27a', color2: '#fff3c0', h: coup(11, 420, 7, 75) }); }) },
      sspec: charge([H(16, 28, 80, -74, 110, 110, 13, 500, 9, 42, { fx: 'punch' })], 620, 16, 28),
      uspec: Object.assign({}, monte, { hits: [H(4, 16, 0, -90, 190, 160, 9, 440, 6, 80, { fx: 'none' })] }),
      dspec: { total: 60, cd: 140, keepOnLand: true, kf: [[0, 'crouch'], [20, 'slam'], [42, 'slam'], [60, 'idle']], hits: [H(20, 25, 0, -40, 250, 90, 13, 520, 8, 68, { away: true, fx: 'none' })], // il s'assoit : tout tremble
        onFrame(me, g, f) { if (f === 1) pose(me); if (f !== 20) return; g.shake(13); son('fart'); g.fx.shock(me.x, me.y, VERT); if (me.grounded) for (const d of [-1, 1]) lance(me, g, 'wave', 0, -20, { x: me.x + d * 110, vx: d * 560, r: 24, life: 34, color: VERT, color2: VERT2, h: coup(6, 360, 5, 65) }); } }
    }),
    pettrainard: () => {
      const flaque = { total: 48, cd: 130, keepOnLand: true, kf: [[0, 'crouch'], [12, 'crouch'], [48, 'idle']], hits: [], onFrame(me, g, f) { if (f !== 14) return; son('fart', 0.8); for (const d of [-80, 0, 80]) gaz(me, g, me.x + d, me.y - 26, { r: 38, life: 150, hits: 4 }); } };
      return {
        nspec: { total: 50, cd: 60, keepOnLand: true, kf: [[0, 'castWind'], [16, 'cast'], [32, 'cast'], [50, 'idle']], hits: [H(16, 24, 96, -46, 140, 44, 8, 300, 5, 150, { fx: 'punch' })] }, // son bras s'étire et ramène vers lui
        sspec: charge([H(12, 26, 40, -36, 110, 50, 8, 340, 6, 60, { fx: 'punch' })], 520, 12, 26),
        uspec: flaque, dspec: flaque // il ne quitte jamais le sol : il laisse une flaque de gaz
      };
    },
    petitgolem: () => ({
      nspec: { total: 56, cd: 170, keepOnLand: true, kf: [[0, 'castWind'], [12, 'cast'], [40, 'cast'], [56, 'idle']], hits: [], // une racine sort sous tes pieds
        onFrame: annonce(8, 32, 620, (me, g, x) => { son('hit', 0.8); g.shake(4); g.spawnProj({ owner: me, type: 'dlcracine', x, y: g.stage.main.y - 62, sol: g.stage.main.y, vx: 0, vy: 0, r: 50, life: 34, fixe: true, ghost: true, noTrail: true, color: '#8a5a2c', color2: '#c98f52', h: coup(7, 340, 5, 78) }); }) },
      sspec: charge([H(8, 18, 46, -54, 70, 50, 8, 360, 7, 40, { fx: 'punch' })], 1000, 8, 18),
      uspec: Object.assign({}, monte, { onFrame(me, g, f) { if (f !== 3) return; me.vy = -1350; me.grounded = false; me.y -= 2; me.vx = me.dirX() * 320; son('special'); } }),
      dspec: { total: 40, cd: 60, keepOnLand: true, kf: [[0, 'crouch'], [12, 'slam'], [28, 'slam'], [40, 'idle']], hits: [H(12, 17, 0, -36, 130, 64, 8, 380, 6, 70, { away: true, fx: 'punch' })], onFrame(me, g, f) { if (f === 1) pose(me); } }
    })
  });

  // ---------------- Leurs fiches ----------------
  function invite(id, st, o) {
    const c = Object.assign({ id, name: NOM[id], style: 'boxer', noHD: true, invite: true, speciaux: true, splash: null, weight: 100, jumpV: 1100, airJumpV: 1000, gravity: 2720, maxFall: 1080, fastFall: 1760, airJumps: 1, dmgMul: 1, kbMul: 1, w: 46, h: 116, special: SPE[id], title: '', desc: '',
      specials: {}, bars: { force: 3, vitesse: 3, defense: 3, saut: 3 }, face: { img: `assets/Toy/todd-bob/${id}-buste.webp`, rect: [0, 0, 512] } }, o);
    c.pal = Object.assign({}, C.ngako.pal, { energy: VERT, energy2: VERT2 }, o.pal);
    UT.monteToy(c, st); for (const k in c.moves) if (/^lourd|^mouv|^duo/.test(k)) delete c.moves[k];
    Object.defineProperty(C, id, { value: c, enumerable: false }); // aucune liste de Toys ne les montre
    return c;
  }
  invite('todd', { pv: 78, vit: 88, atk: 80, def: 78, atkSpe: 85, defSpe: 78 }, {});
  invite('bob', { pv: 90, vit: 74, atk: 86, def: 86, atkSpe: 78, defSpe: 82 }, { weight: 108 });
  const tob = invite('tob', { pv: 135, vit: 52, atk: 100, def: 100, atkSpe: 95, defSpe: 95 }, { weight: 150, w: 92, h: 176, jumpV: 1000 });
  invite('petsournois', { pv: 62, vit: 108, atk: 72, def: 60, atkSpe: 75, defSpe: 60 }, { weight: 74, h: 88, w: 44 });
  const gt = invite('pettonnerre', { pv: 135, vit: 38, atk: 92, def: 95, atkSpe: 88, defSpe: 90 }, { weight: 150, h: 160, w: 90, jumpV: 900, airJumps: 0 });
  const tr = invite('pettrainard', { pv: 95, vit: 34, atk: 74, def: 80, atkSpe: 72, defSpe: 80 }, { weight: 120, h: 78, w: 70, jumpV: 240, airJumps: 0 });
  invite('petitgolem', { pv: 34, vit: 78, atk: 66, def: 55, atkSpe: 66, defSpe: 55 }, { weight: 80, h: 92, pal: { energy: '#8a5a2c', energy2: '#c98f52' } });
  for (const [c, x, y] of [[gt, 1.6, 1.3], [tr, 1.4, 0.7]]) for (const k in c.moves) if (!/spec$|^throw/.test(k)) for (const h of c.moves[k].hits) { h.x *= x; h.y *= y; h.w *= x; }
  for (const k in tob.moves) if (!/spec$|^throw/.test(k)) for (const h of tob.moves[k].hits) { h.x *= 1.7; h.y *= 1.4; h.w *= 1.45; h.h *= 1.3; } // il est grand : ses coups aussi

  // Dans les dialogues, Todd et Bob sont toujours dessinés ensemble : ils ne se lâchent jamais.
  Object.assign(UT.PNJ, {
    toddbob: { name: NOM.todd, pic: 'todd-bob', corps: [8, 8, 775, 620], pal: { energy: '#7cc443' }, poses: { magasin: [795, 8, 275, 415], banc: [1082, 8, 340, 401], sport: [1434, 8, 300, 415] } },
    tobtoad: { name: NOM.tob, pic: 'tob-toad-bob', corps: [8, 8, 450, 442], pal: { energy: '#7cc443' }, poses: { furieux: [470, 8, 509, 470], dispute: [991, 8, 477, 462], vaincu: [1480, 8, 518, 396] } },
    // les dix personnages qui parlent (découpés par Bande-annonce/outils/coupe-pnj-dlc)
    capitaine: { name: 'Le Capitaine', pic: 'dlc-capitaine', corps: [8, 8, 225, 259], pal: { energy: '#e8c25a' }, poses: { parle: [245, 8, 210, 259], emu: [467, 8, 138, 259] } },
    pecheur: { name: 'Le Pêcheur', pic: 'dlc-pecheur', corps: [8, 8, 277, 263], pal: { energy: '#b9b27a' }, poses: { parle: [297, 8, 187, 263], caddie: [496, 8, 204, 263] } },
    randonneur: { name: 'Le Randonneur', pic: 'dlc-randonneur', corps: [8, 8, 165, 261], pal: { energy: '#ff8a4a' }, poses: { parle: [185, 8, 171, 261], assis: [368, 8, 218, 261] } },
    flatulo: { name: 'Docteur Flatulo', pic: 'dlc-flatulo', corps: [8, 8, 226, 262], pal: { energy: '#9ccf5a' }, poses: { parle: [246, 8, 209, 262], panique: [467, 8, 198, 262] } },
    cliente: { name: 'La Cliente snob', pic: 'dlc-cliente', corps: [8, 8, 129, 258], pal: { energy: '#f0d58a' }, poses: { parle: [149, 8, 172, 258], ravie: [333, 8, 131, 258] } },
    petit: { name: 'Le Petit', pic: 'dlc-petit', corps: [8, 8, 167, 265], pal: { energy: '#7fb06a' }, poses: { parle: [187, 8, 196, 265], emu: [395, 8, 137, 265] } },
    sardine: { name: 'La Sardine', pic: 'dlc-sardine', corps: [8, 8, 268, 323], pal: { energy: '#8fb8d8' }, poses: { parle: [288, 8, 365, 323], flattee: [665, 8, 297, 323] } },
    mistral: { name: 'Monsieur Mistral', pic: 'dlc-mistral', corps: [8, 8, 333, 374], pal: { energy: '#a9d4ee' }, poses: { parle: [353, 8, 368, 374], souffle: [733, 8, 381, 374] } },
    hetre: { /* case plus haute que le dessin : sa bouche reste au-dessus du texte */ name: 'Le Vieux Hêtre', pic: 'dlc-hetre', corps: [8, 8, 418, 770], pal: { energy: '#a8b850' }, poses: { parle: [438, 8, 418, 770], ragot: [868, 8, 418, 770] } },
    choupachup: { name: 'Monsieur Choupachup', pic: 'dlc-choupachup', corps: [8, 8, 174, 399], pal: { energy: '#ff7ac0' }, poses: { montre: [194, 8, 219, 399], leche: [425, 8, 195, 399], hausse: [632, 8, 262, 399], content: [906, 8, 211, 399], coucou: [1129, 8, 212, 399] } }
  });
  const T = (t, o) => ['toddbob', t, Object.assign({ nom: NOM.todd, pose: null }, o)], B = (t, o) => ['toddbob', t, Object.assign({ nom: NOM.bob, pose: null }, o)], X = (t, p) => ['tobtoad', t, { pose: p || null }], F = { img: 'dlc-fusion' };

  // ---------------- L'arène « l'Arbre Ancestral » (image L1 du créateur) ----------------
  const terre = { x: -790, y: 0, w: 1580, h: 260, solid: true, hidden: true }, ARBRE = { k: 1830 / 1248, sol: 0.845, h: 832 };
  UT.STAGES._arbre = Object.assign({}, UT.STAGES.garde, {
    id: '_arbre', name: 'L\'Arbre Ancestral', hazards: [], fg: null, main: terre, preview: ['#12243a', '#e8b64a'],
    platforms: [terre, { x: -990, y: -1500, w: 200, h: 1500, solid: true, hidden: true }, { x: 790, y: -1500, w: 200, h: 1500, solid: true, hidden: true }],
    view: { l: -915, r: 915, t: Math.round(-ARBRE.h * ARBRE.k * ARBRE.sol), b: Math.round(ARBRE.h * ARBRE.k * (1 - ARBRE.sol)) },
    bg(ctx, W, H, cam, t) {
      const z = cam.z, v = this.view, i = UT.Scenes.pret('dlc-arbre'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#12243a'; ctx.fillRect(0, 0, W, H); if (!i) return;
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = UT.Screen && UT.Screen.mobile ? 'medium' : 'high';
      const X = x => W / 2 + (x - cam.x) * z, Y = y => H / 2 + (y - cam.y) * z; ctx.drawImage(i, X(v.l), Y(v.t), 1830 * z, ARBRE.h * ARBRE.k * z);
      t = performance.now() / 16.7; ctx.lineWidth = Math.max(1, 1.5 * z); ctx.strokeStyle = '#5a3a10'; ctx.fillStyle = '#f2b632'; // les feuilles dorées tombent doucement
      for (let n = 0; n < 14; n++) { const c = (t * (0.7 + n % 4 * 0.16) + n * 157) % 1000, x = -820 + (n * 367) % 1640 + Math.sin(t * 0.02 + n) * 34; ctx.save(); ctx.translate(X(x), Y(-960 + c)); ctx.rotate(Math.sin(t * 0.025 + n * 2) * 1.1); ctx.globalAlpha = Math.min(1, c / 120, (1000 - c) / 120); ctx.beginPath(); ctx.moveTo(-9 * z, 0); ctx.quadraticCurveTo(0, -7 * z, 9 * z, 0); ctx.quadraticCurveTo(0, 7 * z, -9 * z, 0); ctx.fill(); ctx.stroke(); ctx.restore(); }
    }
  });
  // l'arrivée devant la forêt (image L14) : mêmes murs, pas de feuilles
  UT.STAGES._entree = Object.assign({}, UT.STAGES._arbre, { id: '_entree', name: 'L\'Entrée de la forêt', preview: ['#a9cfd0', '#5f8f45'], bg(ctx, W, H, cam) {
    const z = cam.z, v = this.view, i = UT.Scenes.pret('dlc-entree'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#5f8f45'; ctx.fillRect(0, 0, W, H); if (!i) return;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = UT.Screen && UT.Screen.mobile ? 'medium' : 'high'; ctx.drawImage(i, W / 2 + (v.l - cam.x) * z, H / 2 + (v.t - cam.y) * z, 1830 * z, ARBRE.h * ARBRE.k * z);
  } });
  const LIEU = { lieu: '_arbre', images: ['dlc-arbre'], fond: 'dlc-arbre' };

  // ---------------- Le combat final ----------------
  const K = UT.HISTOIRE[0].combats; // rangés à part, comme la fin secrète : ils ne comptent pas dans les combats du chapitre
  K.tob1 = {
    ...LIEU,
    id: 'tob1', essai: true, suite: 'tob2', titre: 'Les deux inséparables', but: 'Ensemble, ils se soignent : garde-les loin l\'un de l\'autre !', equipes: true, joue: ['yac6'], allies: ['hac3ne'], vies: 2,
    contre: [{ c: 'todd', niv: 2 }, { c: 'bob', niv: 2 }],
    avant: [
      ['', 'Au pied de l\'Arbre, deux hommes font coucou, exactement en même temps.'],
      T('Bonsoir, monsieur. Merci d\'être venu jusqu\'ici avec le reste.'), ['yac6', 'Pourquoi moi ?'],
      B('T\'avais trop de pouvoir pour un seul !'), T('Et nous, on est deux.'),
      ['yac6', 'J\'étais un GOSSE !', 'choc'], T('Oui. On s\'est excusés.'), ['hac3ne', 'C\'est leur odeur. Celle dans ton dos. Yac, on les finit.']
    ],
    apres: [['', 'Ils sont assis par terre, dos à dos.'], B(NOM.todd + '. On n\'y arrivera pas à deux.'), T('Alors on arrête d\'être deux.')],
    idee(g, S, band) { // côte à côte, ils reprennent des forces
      const [, , a, b] = g.fighters; if (g.ending || dehors(a) || dehors(b)) return;
      const pres = Math.hypot(a.x - b.x, a.y - b.y) < 170; S.lien = pres ? (S.lien || 0) + 1 : 0; if (S.lien < 40) return;
      for (const f of [a, b]) { f.damage = Math.max(0, f.damage - 0.035); if (S.lien % 22 === 0) g.fx.ring(f.x, f.y - 60, VERT, 46); }
      if (S.lien === 40 && !(S.dit > 3)) { S.dit = (S.dit || 0) + 1; g.fx.text('ILS SE SOIGNENT !', (a.x + b.x) / 2, Math.min(a.y, b.y) - 175, VERT2); }
    }
  };
  const MOQUE = ['NOUS, ON EST DEUX. TOI, T\'ES TOUT SEUL.', 'MERCI POUR LE POUVOIR, MONSIEUR.', 'DEVINETTE ! QUI VA PERDRE ?'];
  K.tob2 = {
    ...LIEU,
    id: 'tob2', essai: true, suite: 'tob3', pont: o => UT.JeuxDLC.lance('ensemble', o), perdu: true, titre: 'Todd Bob Tobb', but: 'Tiens le plus longtemps possible !', joue: ['yac6'], vies: 1, contre: [{ c: 'tob', niv: 3 }],
    avant: [
      ['', 'Ils boivent le bocal. La lumière verte les avale.', F], ['', 'Dans la fumée, une seule ombre. Avec deux têtes.', F],
      ['tobtoad', 'ON S\'APPELLE TODD BOB TOBB.', { img: null, pose: null }], ['yac6', '… Le Tob. C\'était VOUS, le Tob ?!', 'choc']
    ],
    apres: [
      X('NOUS, ON EST DEUX. TOI, T\'ES TOUT SEUL.'), ['', 'Un ballon traverse le nuage.', 'choc'],
      ['yohan', 'ON EST PAS EN RETARD ! C\'est la forêt qui est trop loin !'],
      ['mistral', 'Et lui, là, il a dit bonjour ?!', { pose: 'souffle' }], ['choupachup', '…', { pose: 'coucou' }], ['yohan', 'C\'est lui qui nous a montré le chemin. Il a pas dit un mot.'], ['elsaho', 'Yac ! Ça va ?'],
      ['yac6', '… Non. Ça va pas, mon gars. J\'ai besoin d\'aide.'], ['elsaho', 'Bah voilà. Fallait le dire.'],
      ['yac6', 'Et c\'était pas toi. Les pets. C\'était jamais toi.'], ['elsaho', 'Je SAIS que c\'était pas moi !', 'choc']
    ],
    idee(g, S, band, unband) {
      const [me, t] = g.fighters, n = S.per = (S.per || 0) + 1; if (g.ending) return;
      if (t.damage > 70 && !S.fin) { t.damage = 0; S.off = 1; S.moqT = 190; band(g, `<i>${NOM.tob}</i> ${MOQUE[(S.moq = (S.moq || 0) + 1) % MOQUE.length]}`); son('fart'); g.fx.burst(t.x, t.y - 90, VERT, 1.6); }
      if (S.moqT > 0 && --S.moqT === 0 && !S.fin) unband();
      if (!S.fin && (me.out || n > 2100)) { S.fin = 1; S.off = 1; band(g, `<i>${NOM.tob}</i> ÇA SUFFIT, MONSIEUR.`); son('drum'); g.shake(10); }
      else if (S.fin && ++S.fin === 80) { son('fart'); son('special'); g.flash = 10; g.shake(26); unband(); if (!me.out) { me.stocks = 1; me.intangible = 0; me.damage = UT.MAX_HP; g.fx.burst(me.x, me.y - 60, VERT, 1.4); } }
      else if (S.fin > 200) { if (!me.out) { me.out = true; g.elim.push(me); } g.ending = 60; }
    }
  };
  const DISPUTES = [['C\'est MA main !', 'Non, c\'est la MIENNE !'], ['On va à gauche.', 'À DROITE !'], ['Laisse-moi parler, ' + NOM.bob + '.', 'J\'ai une devinette !']];
  K.tob3 = {
    ...LIEU,
    id: 'tob3', essai: true, titre: 'Yac6 Senju', but: 'Quand ses deux têtes se disputent, il ne se défend plus : frappe !', joue: ['senju'], vies: 2, contre: [{ c: 'tob', niv: 3 }],
    avant: [['', 'L\'Arbre s\'illumine. La marque verte se fend dans son dos.', { vide: true }], ['senju', 'Hac3ne. Ça sent quoi, là ?'], ['hac3ne', 'Le bois. Que le bois.'], X('T\'AS CHANGÉ DE TENUE ?', 'furieux'), ['senju', 'Non, mon gars. J\'ai retrouvé la mienne.']],
    apres: [
      X('ARRÊTE DE TIRER ! C\'EST TOI QUI TIRES !', 'dispute'), ['', 'La fusion casse. Ils retombent chacun d\'un côté, se cherchent, et se rattrapent par la manche.', { vide: true }],
      ['senju', 'C\'est fini. Rendez-moi mes souvenirs.'], T('On les a plus, monsieur. On a tout bu.'), ['senju', 'Et ça vous fait rien ?'], B('Si ! C\'était délicieux !'),
      T('Merci pour tout, monsieur. On repassera.'), ['', 'Un flacon casse par terre. Un nuage vert, et plus personne.', { vide: true }], ['hac3ne', 'Laisse. Leur odeur, je l\'ai, maintenant. Je les retrouverai.'],
      ['dadil', 'Donc c\'est fini ? Plus jamais ?', { vide: true }], ['senju', 'Plus jamais, mon gars.'], ['', 'prout.', 'prout'], ['', 'Tout le monde regarde Yac6.'], ['senju', 'Je te jure que c\'est pas moi.'], ['yohan', 'ALORS C\'EST QUI ?!', 'choc'], ['', 'Tout le monde se tourne vers Elsaho.'], ['elsaho', '… QUOI ?!', 'choc'],
      ['', 'Tout le monde est parti. Il reste lui.', { vide: true }], ['senju', 'Bon. T\'as fait tout ça pour moi. Tu veux venir manger avec nous ?', { pose: null }], ['choupachup', '… Non merci.', { pose: null }], ['senju', 'Comme tu veux. Salut, alors.', { pose: null }],
      ['', 'Yac6 marche. Dix mètres derrière, quelqu\'un marche aussi.', { vide: true }], ['senju', 'JE T\'ENTENDS !', 'choc'],
      ['', 'Loin de là, quelqu\'un d\'autre tient un deuxième bocal. La lumière verte s\'éteint.', { img: 'dlc-bocal-fin', haut: true }], ['', '« Il s\'est souvenu. »', { img: 'dlc-bocal-fin', haut: true }] // on ne dit jamais qui c'est
    ],
    idee(g, S) { // son point faible : les deux têtes se disputent
      const t = g.fighters[1]; if (g.ending) { t.poseForce = null; return; }
      if (S.disp > 0) {
        S.disp--; if (S.disp === 90) g.fx.dit(t, S.mots[1], '#7a4a1e', 1.1);
        if (t.state !== 'dizzy' || !S.disp || dehors(t)) { S.disp = 0; S.att = 0; t.poseForce = null; if (t.state === 'dizzy') { t.dizzyT = 0; t.setState('idle'); } }
        return;
      }
      S.att = (S.att || 0) + 1; if (S.att < 620 || dehors(t) || !t.grounded || t.grabbedBy || t.grabbed || !['idle', 'run', 'crouch', 'land', 'guard'].includes(t.state)) return;
      S.disp = 150; S.mots = DISPUTES[S.nd = ((S.nd === undefined ? -1 : S.nd) + 1) % DISPUTES.length]; t.move = null; t.vx = 0; t.dizzyT = 155; t.setState('dizzy'); t.poseForce = ['dispute', 0]; g.fx.dit(t, S.mots[0], '#2f4378', 1.1); son('parry');
    }
  };
  // ---------------- Chapitre 1 : les petits golems ----------------
  K.dlcgolems = {
    lieu: 'stade', images: ['dlc-racine'], fond: '9a', id: 'dlcgolems', essai: true, titre: 'Les petits golems', but: 'Quand la terre bouge sous tes pieds, écarte-toi !', equipes: true, joue: ['yac6'], vies: 2,
    contre: [{ c: 'petitgolem', niv: 1, vies: 1 }, { c: 'petitgolem', niv: 1, vies: 1 }, { c: 'petitgolem', niv: 2, vies: 1 }],
    avant: [
      ['yac6', 'Vas-y, mon gars, centre ! Je suis tout seul !'], ['yohan', 'T\'es tout seul parce que PERSONNE veut être à côté de toi !', 'choc'], ['', 'PROOOOUT.', 'prout'], ['yac6', 'Elsaho…'], ['elsaho', 'Non. Pas aujourd\'hui. T\'as avoué devant tout le monde.'], ['yac6', 'J\'avais dit que je nierais.'],
      ['', 'Le sol tremble. Une racine sort du terrain et soulève le but.', 'choc'], ['tkn', 'Euh… C\'est normal, ça ?'], ['yac6', 'C\'est Elsaho.'], ['elsaho', 'MAIS COMMENT TU VEUX QUE JE FASSE ÇA ?!', 'choc']
    ],
    apres: [['dadil', 'Mon frère, t\'as cassé un stade en pétant.'], ['yac6', 'J\'ai rien senti venir. D\'habitude je sens venir.'], ['elsaho', 'Yac. Ça fait combien de temps que t\'as ça ?'], ['yac6', 'Bah… depuis toujours.'], ['elsaho', 'Toujours, c\'est quand ?'], ['yac6', '… Je sais pas. J\'essaie de me rappeler avant, et y a rien, mon gars.']]
  };
  // ---------------- Chapitre 2 : Hac3ne contre Yac6, dans la boutique ----------------
  // « Ça monte » : toutes les neuf secondes, un pet part tout seul. Collé à Hac3ne, il le sonne. La Cliente snob est restée : à chaque fois, elle propose plus cher.
  UT.STAGES._boutique = Object.assign({}, UT.STAGES._arbre, { id: '_boutique', name: 'La Maison ABH', preview: ['#f0e2c4', '#8f1f28'], bg(ctx, W, H, cam) {
    const z = cam.z, v = this.view, i = UT.Scenes.pret('dlc-boutique'), q = UT.Scenes.pret('dlc-cliente'), X = x => W / 2 + (x - cam.x) * z, Y = y => H / 2 + (y - cam.y) * z; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#f0e2c4'; ctx.fillRect(0, 0, W, H); if (!i) return;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = UT.Screen && UT.Screen.mobile ? 'medium' : 'high'; ctx.drawImage(i, X(v.l), Y(v.t), 1830 * z, ARBRE.h * ARBRE.k * z); if (!q) return;
    const P = UT.PNJ.cliente, [a, b, w, h] = P.poses[this.ravie] || P.corps, k = 150 / h; ctx.fillStyle = 'rgba(40,24,10,.25)'; ctx.beginPath(); ctx.ellipse(X(330), Y(-22), 44 * z, 8 * z, 0, 0, 7); ctx.fill(); ctx.drawImage(q, a, b, w, h, X(330 - w * k / 2), Y(-172), w * k * z, 150 * z);
  } });
  const OFFRES = ['Cinq cents euros.', 'Huit cents. Le flacon.', 'Mille deux cents !', 'Mille cinq cents, et je prends le tee-shirt.'], TENTE = ['C\'est PAS à vendre !', '… Huit cents ?', '… Mille deux cents ?!', 'Yac, pète encore. Pour voir.'];
  K.dlchac = {
    lieu: '_boutique', images: ['dlc-boutique', 'dlc-cliente'], fond: 'dlc-boutique', id: 'dlchac', essai: true, titre: 'Hac3ne', but: 'Quand « Ça monte », colle-toi à Hac3ne : le pet le sonne !', joue: ['yac6'], vies: 2, contre: [{ c: 'hac3ne', niv: 3 }],
    avant: [
      ['', 'Tout le monde a fui, sauf une dame.', { vide: true }], ['cliente', 'Excusez-moi. Ce que monsieur vient de porter… c\'est quelle collection ?', { pose: 'ravie' }], ['yac6', 'Euh… l\'hiver ?'], ['cliente', 'C\'est brut. C\'est sale. J\'en veux trois.', { pose: 'parle' }],
      ['hac3ne', 'Madame, c\'est pas à vendre. Et toi, tu sors de ma boutique.'], ['yac6', 'Je t\'ai dit que c\'était pour un ami !'], ['hac3ne', 'Trois flacons. Six cents euros. Tu payes, ou je te parfume.', 'choc']
    ],
    apres: [['hac3ne', 'Stop. STOP. Je vois des couleurs.'], ['cliente', 'Deux mille le flacon.', { pose: 'parle' }], ['hac3ne', '… Deux mille ?'], ['yac6', 'HAC3NE.', 'choc'], ['hac3ne', 'Viens derrière. Y a un truc bizarre dans ton odeur.']],
    idee(g, S) {
      const [me, t] = g.fighters, n = S.n = (S.n || 0) + 1, r = n % 540, st = g.stage, dame = { x: 330, y: -30, dead: false }; if (g.ending || dehors(me)) return; if (S.ravie > 0 && --S.ravie === 0) st.ravie = null;
      if (r === 400) { g.fx.dit(me, 'Ça monte…'); son('hover'); }
      if (r > 400 && r % 14 === 0) { g.fx.burst(me.x, me.y - 50, VERT, 0.35); g.shake(1 + (r - 400) / 30); }
      if (r === 0) {
        const pres = !dehors(t) && Math.hypot(t.x - me.x, t.y - me.y) < 200 && !t.grabbed && !t.grabbedBy; son('fart', 1.3); g.shake(18); g.fx.burst(me.x, me.y - 50, VERT, 1.8); g.fx.ring(me.x, me.y - 50, VERT, 200);
        if (pres) { t.move = null; UT.Pouvoirs.sonne(t, 95); t.damage = Math.min(UT.MAX_HP - 1, t.damage + 6); g.fx.text('EN PLEIN DANS LE NEZ !', t.x, t.y - 175, VERT2); } else g.fx.text('PROOOUT !', me.x, me.y - 175, VERT2);
        S.of = Math.min(OFFRES.length, (S.of || 0) + 1); S.att = 75;
      }
      if (S.att > 0 && --S.att === 0) { st.ravie = 'parle'; S.ravie = 130; g.fx.dit(dame, OFFRES[S.of - 1], '#8a6a1e', 1.1); S.rep = 110; }
      if (S.rep > 0 && --S.rep === 0 && !dehors(t)) g.fx.dit(t, TENTE[S.of - 1]);
    }
  };
  // ---------------- Chapitre 7 : les trois pets vivants ----------------
  UT.PNJ.lespets = { name: NOM.pettonnerre, pic: 'dlc-pets', corps: [8, 8, 530, 420], pal: { energy: '#5f9a6c' }, poses: { sournois: [550, 8, 431, 367], trainard: [993, 8, 550, 264] } };
  K.dlcpets = {
    lieu: '_entree', images: ['dlc-entree'], fond: 'dlc-entree', id: 'dlcpets', essai: true, titre: 'Les trois pets vivants', but: 'Le Petit Sournois devient invisible : guette-le quand il attaque !', equipes: true, joue: ['yac6'], allies: ['hac3ne'], vies: 2,
    contre: [{ c: 'petsournois', niv: 3, vies: 1 }, { c: 'pettonnerre', niv: 3, vies: 1 }, { c: 'pettrainard', niv: 2, vies: 1 }],
    avant: [['', 'PROOOOUT. Mais cette fois, le nuage ne s\'en va pas. Il ouvre les yeux.', 'prout'], ['lespets', '…', { pose: null }], ['hac3ne', 'Yac. Tes pets nous regardent.'], ['yac6', 'JE LES AI PAS INVITÉS !', 'choc']],
    apres: [['yac6', 'Je viens de me battre contre mes propres pets.'], ['hac3ne', 'T\'as gagné.'], ['yac6', 'Le petit, là, le silencieux. Il m\'a fait mal.'], ['hac3ne', 'C\'est toujours eux les pires.']],
    idee(g, S) { // le Petit Sournois s'efface, sauf quand il attaque ou qu'on le touche
      const s = g.fighters.find(f => f.charId === 'petsournois'); S.n = (S.n || 0) + 1;
      const cache = !g.ending && !dehors(s) && S.n % 440 > 160 && ['idle', 'run', 'air', 'land', 'crouch', 'dodge', 'airdodge'].includes(s.state), n = S.n % 440;
      if (n === 161 && S.n < 1000 && cache) { son('fart', 0.6); g.fx.burst(s.x, s.y - 40, '#cfeecb', 1); g.fx.text('IL DISPARAÎT !', s.x, s.y - 130, '#cfeecb'); }
      s.fumee = s.fumee === undefined ? 1 : s.fumee + ((cache ? 0.07 : 1) - s.fumee) * (cache ? 0.08 : 0.4); if (cache && s.trailPts) s.trailPts.length = 0;
    }
  };

  // ---------------- Les rencontres : les dialogues des chapitres 1 à 8, à la suite (les jeux sans scène avant eux sont rangés dans js/carte-dlc.js) ----------------
  // [décor, nuit, phrases]
  const p = (qui, t, pose) => [qui, t, { pose: pose || null }], y = t => p('yac6', t), h = t => p('hac3ne', t), n = t => ['', t], ch = (t, pose) => p('choupachup', t, pose), CRI = 'choc';
  const RENCONTRES = [
    ['9a', 0, [n('Yac6 vient de casser un stade en pétant.'), p('flatulo', 'J\'ai entendu. J\'ai couru. Docteur Flatulo, spécialiste.'), p('elsaho', 'Spécialiste de quoi ?'), p('flatulo', 'De ça. Avalez, c\'est dix euros.', 'parle'), ['', 'Yac6 avale. PROOOOUT. Deux fois plus fort.', 'prout'], p('flatulo', 'Ça agit déjà !'),
      ['', 'Derrière le but cassé, un gars les regarde, une sucette à la main.', { vide: true }], ch('…', 'coucou'), y('C\'est qui, lui ?'), p('dadil', 'Je croyais que c\'était ton pote.'), y('Je l\'ai jamais vu de ma vie, mon gars.')], null, 'c1-1'],
    ['dlc-facade', 0, [n('Chapitre 2. La Maison ABH, rue Paradis.'), p('elsaho', 'C\'est l\'adresse sur l\'étiquette.'), y('Ça a l\'air cher. Même la porte, elle a l\'air chère.'), p('elsaho', 'Entre. Et surtout, retiens-toi.')
    ], 'retenir', 'c2-retenir'],
    ['dlc-boutique', 0, [h('Bonjour. On touche avec les yeux, s\'il vous plaît.'), y('Je cherche un truc contre… C\'est pour un ami.'), h('Il s\'appelle comment, votre ami ?'), y('Elsaho.'), ['', 'PROOOOUT. Les clients sortent en courant. Trois flacons éclatent.', 'prout'], ['hac3ne', 'MES FLACONS !', CRI]], null, 'c2-0'],
    ['dlc-atelier', 0, [n('Derrière la boutique, l\'atelier des parfums. Hac3ne s\'arrête, et il renifle.'), h('Attends. Bouge pas.'), y('Fais pas ça, mon gars. Des gens sont tombés pour moins que ça.'), h('Tais-toi deux secondes… Au début, c\'est horrible. Vraiment. Mais derrière, y a de la sève. Du bois mouillé.'), y('T\'es en train de sentir mon pet, là ?'), h('Je travaille. Refais-en un.'), y('C\'est la première fois qu\'on me demande ça.'), ['', 'PROOOOUT.', 'prout'],
      n('Hac3ne pose une goutte dans un pot. Une pousse sort, puis elle fane.'), h('T\'as vu ? Ça essaie de pousser, et y a quelque chose qui l\'étouffe.'), y('Donc je suis pas malade du ventre ?'), h('T\'as un truc énorme enfermé là-dedans. Et ça sort par où ça peut.'),
      h('Je peux faire un parfum qui calme ça. Mais il me manque du charbon, du savon, de la menthe et de la résine.'), y('Le charbon, y en a au Lidl. Deux minutes, mon gars, et c\'est réglé.')], 'melange', 'c2-1'],
    ['dlc-rayons', 0, [n('Chapitre 3. Un sac de charbon. Ils sont au Lidl. Hac3ne a refusé d\'entrer : il a une réputation.'), y('On prend le charbon et on sort. Deux minutes.'), p('dadil', 'Mon frère, y a une plancha à dix-neuf euros.'), y('T\'as pas de jardin.'), ['dadil', 'J\'ai un balcon, espèce de fion !', CRI], p('branlyx', 'Et ça, ça fait quoi si j\'appuie ?'), ['dadil', 'TOUCHE PAS !', CRI], p('branlyx', 'J\'ai appuyé.')], 'caddies', 'c3-0'],
    ['dlc-rayons', 0, [['', 'Au bout du rayon, deux employés portent le même carton, à deux. Il est tout petit.', { vide: true }], T('Bonjour, messieurs. Je peux vous aider ?', { pose: 'magasin' }), B('Attends, laisse-les deviner ! Je suis noir, je brûle, et on m\'oublie toujours sous l\'évier !', { pose: 'magasin' }), y('… Le charbon ?'), B('IL EST FORT !', { pose: 'magasin' }), T('Allée quatre, monsieur. Prenez votre temps. Surtout, ne vous retenez pas.', { pose: 'magasin' }), y('Pardon ?'), T('Pour les promotions.', { pose: 'magasin' })], 'rayon', 'c3-rayon'],
    ['dlc-caisse', 0, [['', 'Juste derrière eux, quelqu\'un fait la queue. Il achète une seule sucette.', { vide: true }], y('Encore toi ? Tu me suis ?'), ch('… Non.', 'leche'), y('Alors tu vas où ?'), ch('… Tu vas où, toi ?', 'montre')], null, 'c3-1'],
    ['vieux-port', 0, [n('Au bord de l\'eau, un vieux marin les regarde arriver.'), p('capitaine', 'Tu veux traverser, petit ? Réfléchis bien. Y en a qui sont pas revenus pareils.'), y('On voit l\'autre côté, mon gars. Y a une dame qui nous fait coucou.'), p('capitaine', 'C\'est ce qu\'ils disent tous.', 'emu'),
      ['', 'Un pigeon passe au-dessus d\'eux. À l\'envers. Avec un savon.', { vide: true }]], 'barques', 'c4-0'],
    ['vieux-port', 0, [n('Sur le quai, Hac3ne s\'arrête. Par terre, il y a une marque verte.'), h('Cette odeur-là, elle est pas à toi.'), y('Elle est à qui ?'), h('Je sais pas. Mais elle est sur toi aussi. Dans ton dos. Comme une main.'), y('… J\'ai plus trop envie de rigoler, là.'), h('Quelqu\'un t\'a fait ça, Yac.'),
      ['', 'Derrière eux, sur un banc, deux hommes mangent la même glace. Ils font coucou en même temps.', { vide: true }], y('C\'est pas les gars du Lidl ?')], null, 'c4-1'],
    ['dlc-salle', 0, [['', 'Deux coachs arrivent, avec le même tee-shirt et une seule gourde.', { vide: true }], B('Salut, champion ! Nous, c\'est les coachs !', { pose: 'sport' }), y('Vous travaillez pas au Lidl ?'), T('Le matin, monsieur.', { pose: 'sport' }), B('Et le soir, on…', { pose: 'sport' }), T('… s\'occupe des gens.', { pose: 'sport' }), h('Vous faites tout ensemble ?'), ['toddbob', 'Oui.', { nom: NOM.todd + ' et ' + NOM.bob, pose: 'sport' }]], 'kilo', 'c5-kilo'],
    ['dlc-salle', 0, [n('Les deux coachs s\'arrêtent de sourire.'), B('Il a dit quoi, là ?', { pose: 'sport' }), T('Rien, ' + NOM.bob + '. Il a rien dit. Bravo, monsieur. Reposez-vous.', { pose: 'sport' }),
      ['', 'Yac6 pète. L\'écorce tombe. Derrière une machine, un bocal se remplit de lumière verte.', 'prout'], y('C\'est bizarre. J\'étais plus fort avant de venir.')], null, 'c5-0'],
    ['dlc-montee', 0, [n('Chapitre 6. Les Calanques.'), p('mistral', 'Et ça monte chez les gens, et ça dit même pas bonjour !'), y('Bonjour, monsieur.'), p('mistral', 'Trop tard ! C\'est quoi, cette odeur ?', 'parle'), y('C\'est Elsaho.'), p('mistral', 'Il est pas là, Elsaho ! J\'ai fait le tour, je vois tout !', 'souffle'),
      ['', 'Un peu plus haut, un gars est assis par terre, en claquettes.', { vide: true }], p('randonneur', 'Les gars, un conseil. La montagne, ça se prépare.', 'parle'), h('T\'es là depuis quand ?'), p('randonneur', 'Mardi.', 'assis'), y('T\'as de l\'eau ?'), p('randonneur', 'J\'ai de la musique.')], 'montee', 'c6-montee'],
    ['dlc-sommet', 0, [['', 'À deux mètres du sommet, Yac6 se retourne.', { vide: true }], ch('…', 'coucou'), ['yac6', 'C\'EST BON, J\'EN PEUX PLUS ! POURQUOI TU ME SUIS ?!', CRI], ch('…'), ['yac6', 'Le stade, le Lidl, le port, la salle ! Tu veux QUOI ?!', CRI], n('Il devient tout rouge. Il regarde ses chaussures.'), ch('… Je sais pas.', 'hausse'), ['yac6', 'TU SAIS PAS ?!', CRI], h('Crie pas, il est timide.'), ['yac6', 'IL EST PAS TIMIDE, IL EST DERRIÈRE MOI !', CRI],
      ['', 'PROOOOUT. La roche tombe. Hac3ne pousse Yac6, et prend tout.', { vide: true }], h('Ça va. J\'ai juste mal partout.'), y('Pourquoi t\'as fait ça ? On se connaît depuis hier.'), h('T\'étais dans le passage.'), y('Rentre chez toi. Je continue tout seul.'), h('T\'as pas de nez, tu vas te perdre.'),
      ['yac6', 'Je rigole pas ! Je fais que ça, rigoler. Je dis que c\'est Elsaho, tout le monde crie, et personne me demande si ça va.', CRI], n('Silence. On entend le vent.'), h('Et ça va ?'), y('Non.'), ['hac3ne', 'Bon. On y va à deux, alors. Aide-moi à me lever.', { img: 'dlc-a-deux', haut: true }],
      ['', 'Sur un pin, une goutte de résine brille. Yac6 la prend avec le doigt, et il goûte.', { vide: true, fond: 'dlc-sommet' }], h('La résine, ça se respire. Ça se mange pas.'), y('J\'en ai pris une goutte, mon gars.'),
      ['', 'Ses bras gonflent. Son tee-shirt craque.', 'choc'], ['yac6', 'OH LE TOB ! J\'suis un PLACARD !', CRI], h('C\'est le bois. Il revient d\'un coup, et beaucoup trop. Ça va durer cinq minutes.'), y('Cinq minutes ?!'), h('Alors porte-moi, tant que t\'es une armoire.'),
      ['', 'Yac6 porte Hac3ne sur son dos et descend la Calanque sur une écorce.', { vide: true, fond: 'dlc-descente' }], ['yac6', 'Accroche-toi, mon gars.', { img: 'dlc-glissade-glisse', haut: true }], ['hac3ne', 'FREINE !', { img: 'dlc-glissade-vite', haut: true }], ['yac6', 'AVEC QUOI ?!', { img: 'dlc-glissade-panique', haut: true }], ['', 'PROOOOUT. L\'écorce part deux fois plus vite.', { img: 'dlc-glissade-panique', haut: true, prout: true }], ['hac3ne', 'PAS AVEC ÇA !', { img: 'dlc-glissade-saut', haut: true }]], 'glissade', 'c6-0'],
    ['dlc-descente', 0, [['', 'Tout en bas. Pfffffffffffffff. Le pet dure vingt secondes, et les bras de Yac6 redeviennent comme avant.', { vide: true, fond: 'dlc-descente', prout: true }], y('… Rends-moi mes bras.'), h('Ils sont là. C\'est le reste qui est parti.')], null, 'c6-1'],
    ['dlc-riviere', 0, [n('Chapitre 7. L\'Huveaune.'), p('pecheur', 'CHUT. Ça mord. Il est gros, celui-là.'), n('Il tire. C\'est un caddie.'), p('pecheur', 'Regardez-moi ce morceau. Je vais l\'appeler Bernard.', 'caddie'), y('T\'en as combien, des comme ça ?'), p('pecheur', 'Quarante-huit, avec Bernard. Des poissons ? Jamais vu.', 'parle'),
      ['', 'Plus loin, Docteur Flatulo essaie de vendre un bouchon.', { vide: true }], h('Montre ta main.'), p('flatulo', 'C\'est ma crème ! Elle déteint ! Elle marche pas non plus !', 'panique'), y('Même coupable, il est nul.'),
      ['', 'Ils montent sur un tronc pour remonter la rivière.', { vide: true }]], 'tronc', 'c7-0'],
    ['dlc-riviere', 0, [n('Ils posent le pied sur la berge. Elle est pleine de trous.')], 'tapepets', 'c7-1'],
    ['dlc-entree', 0, [n('La rivière s\'arrête là. Devant eux, deux arbres immenses font comme une porte.'), h('La rivière vient de là-haut. Et l\'odeur aussi.'), y('Je connais cet endroit.'), h('T\'es déjà venu ?'), y('Non. Enfin… mes pieds, ils savent où aller.')], null, 'c7-3'],
    ['dlc-foret', 0, [n('Chapitre 8. La forêt.'), p('hetre', 'Ah ben tiens. Regardez qui revient.'), y('On se connaît ?'), p('hetre', 'Tu m\'as fait pousser une branche dans l\'œil quand t\'avais six ans. T\'étais déjà insupportable.', 'parle'), h('Il était comment, petit ?'), p('hetre', 'Pareil. Mais il sentait bon.', 'ragot')], 'labyrinthe', 'c8-foret'],
    ['dlc-cabane', 0, [['', 'Un souvenir s\'allume sur le tronc : un enfant pose la main sur une branche. Elle fleurit.', { img: 'dlc-fleurs', haut: true }], ['yac6', 'C\'est moi, ça ?', { img: 'dlc-fleurs', haut: true }], ['hac3ne', 'Il a ta tête.', { img: 'dlc-fleurs', haut: true }], ['yac6', 'J\'étais magnifique.', { img: 'dlc-fleurs', haut: true }]], 'cabane', 'c8-cabane'],
    ['dlc-cabane', 0, [['', 'Devant la vieille cabane, un géant les attend.', { vide: true }], p('petit', 'T\'as mis le temps.'), y('Pardon, on se…'), p('petit', 'J\'étais tombé de la branche. Tu m\'as rattrapé. Après, t\'as construit tout ça pour qu\'on tombe plus.', 'parle'), y('Tu l\'as gardée ?'), p('petit', 'Bah, t\'avais dit que tu revenais.', 'emu'), y('Je me souviens pas de toi, mon gars. Je suis désolé.'), p('petit', 'C\'est pas grave. Moi, je me souviens.'),
      ['', 'La brume tombe. Yac6 ne voit plus personne.', { vide: true, fond: 'dlc-foret' }], y('Hac3ne ? … Y a quelqu\'un ?'), ch('… Moi.'), y('J\'aurais jamais cru dire ça un jour, mais je suis content de te voir.'), ch('…', 'content'), n('Il tend sa deuxième sucette.'), y('Merci, mon gars.'), n('Un dernier souvenir s\'ouvre.')], 'main', 'c8-main'],
    ['dlc-foret', 1, [['', 'La paume brille en vert. Puis une deuxième main, à côté.', { img: 'dlc-malediction', haut: true }], T('Excuse-nous, petit. Ça va être désagréable.', { img: 'dlc-malediction', haut: true }), B('Devinette ! Qu\'est-ce qui part et qui revient jamais ?', { img: 'dlc-malediction', haut: true }),
      y('… Le Lidl. Le port. La salle.'), h('Ils étaient là tout le temps.'), ['yac6', 'Ils m\'ont aidé à trouver le CHARBON !', CRI], y('Ils m\'ont tout pris. Et moi, pendant tout ce temps, je faisais des blagues.')], null, 'c8-0']
  ];
  // [décor, nuit, phrases, jeu, clé] : le mini-jeu se joue juste après les phrases ; la clé est celle de la sauvegarde (js/carte-dlc.js)
  const jeuDe = n => ({ caddies: UT.Caddies, melange: UT.Melange, glissade: UT.Glissade, barques: UT.Barques, tronc: UT.Tronc, tapepets: UT.TapePets })[n] || (n && UT.JeuxDLC.TITRES[n] ? { lance: (o, v) => UT.JeuxDLC.lance(n, o, v) } : null);
  const une = (i, suite, retour) => UT.Story.dialogue({ lieu: UT.HISTOIRE[0].lieu, nuit: !!RENCONTRES[i][1] }, RENCONTRES[i][2], () => { const J = jeuDe(RENCONTRES[i][3]); J ? J.lance({ suite, retour }) : suite(); }, RENCONTRES[i][0]);
  const rencontres = (fin, i = 0) => {
    if (i >= RENCONTRES.length) return fin(); une(i, () => rencontres(fin, i + 1), () => { UT.Audio.music('menu'); fin(); });
  };
  UT.Origines = { lance: n => UT.Story.play(0, 'tob' + (n || 1)), rencontres, une, jeuDe, RENCONTRES };
})();
