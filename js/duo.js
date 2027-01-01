// ============================================================
//  ULTIMATE TOY - Toy Mouv en duo (combats en équipe)
//  Un Toy lance son Toy Mouv : pendant l'arrêt sur image, son coéquipier peut lancer le sien si sa jauge est pleine.
//  Les deux Toy Mouv ne se superposent jamais : ils font ensemble une attaque à part (coup « duo »), seulement pour les duos de COMBOS.
//  Sur chaque Toy : duoP (partenaire), duoC (duo), duoT (durée). Sur le combat : cutD (numéro du partenaire, -1 sinon).
// ============================================================
(function () {
  const INK = '#120d1a', GOLD = '#ffd23f', C = UT.CHARS, M = UT.Mouv;
  const CUT = 92, DUREE = 300;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const COMBOS = {
    lait: { t: ['nasta', 'elsaho'], nom: 'Milky Survolté', d: 'un Milky Bang électrique lancé à deux : il emporte les ennemis, puis explose' },
    meute: { t: ['mtn', 'branlyx'], nom: 'La Meute Royale', d: 'Bellingham traverse l’arène sur un chien géant, croque les ennemis, bondit et les écrase' },
    fimbu: { t: ['yohan', 'bena'], nom: 'Fimbu au Tapis', d: 'lasso, tornade, puis Bena les attrape au vol et les plaque sur un tapis géant' },
    arbre: { t: ['tyzus', 'yac6'], nom: 'L\'Arbre à Jetons', d: 'un arbre géant coince les ennemis, il pleut des jetons, puis un jeton géant écrase tout' },
    crous: { t: ['banane', 'dadil'], nom: 'Le Crous Parasite', d: 'des parasites tombent du ciel et avalent les ennemis, puis Banane les écrase avec un plateau géant du Crous : ils sont ralentis' },
    phares: { t: ['ngako', 'tkn'], nom: 'Pleins Phares', d: 'la Picasso éblouit les ennemis, les percute, puis Nadir pile : Ngako part du toit en coup de pied volant' }
  };
  const combo = (a, b) => { for (const k in COMBOS) { const t = COMBOS[k].t; if (t.includes(a) && t.includes(b) && a !== b) return k; } return ''; };
  const LIBRE = new Set(['idle', 'run', 'crouch', 'land', 'air', 'guard', 'taunt', 'wall']);

  const D = UT.Duo = {
    CUT, COMBOS, combo,
    // ce Toy peut-il rejoindre celui qui vient de lancer son Toy Mouv ?
    peut(f, g) {
      const a = g.fighters[g.cutF];
      return !!(g.teams && g.cutT > 0 && !(g.cutD >= 0) && a && f !== a && f.team === a.team && combo(a.charId, f.charId) && !f.out && !(f.respawnT > 0) && !f.locked && M.ready(f)
        && (LIBRE.has(f.state) || (f.state === 'attack' && f.move && f.move.id !== 'mouv' && !/^duo/.test(f.move.id) && !f.grabbed)));
    },
    // un bot à la jauge pleine attend un peu son duo, si la jauge de celui-ci est déjà bien remplie
    patiente(f, g) {
      if (!g.teams || f.damage > UT.MAX_HP * 0.75) return false;
      const o = g.fighters.find(q => q !== f && q.team === f.team && !q.out && combo(f.charId, q.charId));
      if (!o || M.ready(o) || o.mouvG < M.MAX * 0.4) return false;
      if (!f.duoAtt) f.duoAtt = g.frame;
      return g.frame - f.duoAtt < 540;
    },
    // à chaque image de l'arrêt : le coéquipier appuie-t-il ?
    attend(g) {
      if (!g.teams || g.cutD >= 0) return;
      const a = g.fighters[g.cutF], t = M.CUT_T - g.cutT;
      for (const f of g.fighters) {
        if (!D.peut(f, g)) continue;
        if (f.isBot) {
          if (t !== 24) continue;
          const v = proche(f, g), dx = v ? v.x - f.x : 0, niv = f.ctrl && f.ctrl.level || 3;
          if (!v || Math.random() > (a.isBot ? 0.16 * niv : 0.35 + 0.12 * niv)) continue;
          f.facing = Math.sign(dx) || f.facing;
        } else {
          const r = f.ctrl && f.ctrl.get ? f.ctrl.get() : {};
          if (!r.mouv && !(f.buf.mouv > 0)) continue;
          if (r.left !== r.right && (r.left || r.right)) f.facing = r.right ? 1 : -1;
        }
        return D.lance(a, f, g);
      }
    },
    lance(a, b, g) {
      M.pars(b, g);
      const c = combo(a.charId, b.charId);
      for (const [f, o] of [[a, b], [b, a]]) { f.duoP = o; f.duoC = c; f.duoT = DUREE; f.duoX = 0; f.stats.duo = (f.stats.duo || 0) + 1; }
      g.cutD = b.id; g.cutT = CUT;
      enPlace(a, b, c, g);
      UT.Audio.play('mouv'); UT.Audio.play('voix_' + b.charId); UT.Audio.play('drum', true);
    },
    step(g) { if (g.teams) for (const f of g.fighters) if (f.duoT > 0 && --f.duoT === 0) { f.duoP = null; f.duoC = ''; } },
    // ---------------- Dessin ----------------
    // pendant l'arrêt normal : le coéquipier de cet écran est prévenu
    invite(g) { return g.fighters.find(f => f.human && f.ctrl && f.ctrl.type !== 'net' && D.peut(f, g)); },
    drawInvite(ctx, g, W, H) {
      const f = D.invite(g); if (!f) return;
      const h = Math.min(H * 0.062, W * 0.036), z = 1 + Math.sin(g.cutT * 0.35) * 0.03;
      let txt = 'EN DUO : APPUIE SUR ' + touche(f) + ' !';
      if (g.fighters.filter(q => q.human && q.ctrl && q.ctrl.type !== 'net').length > 1) txt = f.name.toUpperCase() + ', ' + txt;
      ctx.save(); ctx.translate(W / 2, H * 0.9); ctx.scale(z, z);
      ctx.font = `900 ${h}px "Lilita One", "Arial Black", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const w = ctx.measureText(txt).width / 2 + h * 0.8, s = h * 0.4;
      ctx.beginPath(); ctx.moveTo(-w + s, -h); ctx.lineTo(w + s, -h); ctx.lineTo(w - s, h); ctx.lineTo(-w - s, h); ctx.closePath();
      ctx.lineJoin = 'round'; ctx.lineWidth = h * 0.24; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = GOLD; ctx.fill();
      ctx.fillStyle = INK; ctx.fillText(txt, 0, h * 0.06); ctx.restore();
    },
    // les deux bandes, puis le nom de la combinaison qui claque au milieu
    drawCut(ctx, g, W, H) {
      const a = g.fighters[g.cutF], b = g.fighters[g.cutD], t = CUT - g.cutT, out = clamp(g.cutT / 6, 0, 1); if (!a || !b) return;
      const e = 1 - Math.pow(1 - clamp(t / 9, 0, 1), 3), bh = H * 0.33 * out, sk = H * 0.05, c = COMBOS[combo(a.charId, b.charId)];
      ctx.save(); ctx.fillStyle = 'rgba(10,8,24,' + (0.66 * out).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H);
      [[a, H * 0.27, 1], [b, H * 0.75, -1]].forEach(([f, cy, d]) => {
        const Q = M.DEF[f.charId], x0 = d > 0 ? -10 : W + 10, x1 = d > 0 ? W * e + 10 : W * (1 - e) - 10;
        const y = x => sk * (1 - 2 * clamp(x / W, 0, 1));
        const bande = (k, col) => { ctx.beginPath(); ctx.moveTo(x0, cy - bh / 2 + y(x0) - k); ctx.lineTo(x1, cy - bh / 2 + y(x1) - k); ctx.lineTo(x1, cy + bh / 2 + y(x1) + k); ctx.lineTo(x0, cy + bh / 2 + y(x0) + k); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
        bande(11, INK); bande(6, GOLD); bande(0, Q.col[3]);
        ctx.save(); ctx.clip(); ctx.fillStyle = Q.col[4];
        const st = W / 8;
        for (let i = -2; i < 11; i++) { const x = i * st + (d * t * 8 % st + st) % st; ctx.beginPath(); ctx.moveTo(x + sk * 2, 0); ctx.lineTo(x + sk * 2 + st * 0.4, 0); ctx.lineTo(x + st * 0.4 - sk, H); ctx.lineTo(x - sk, H); ctx.closePath(); ctx.fill(); }
        const pic = UT.Assets.toyPic(f.charId, f.skinId), pw = Math.min(W * 0.32, H * 0.5), px = (d > 0 ? W * 0.17 : W * 0.83) + d * (t * 0.5 - (1 - e) * W * 0.25);
        if (pic) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(pic, px - pw / 2, cy - bh * 0.5 - H * 0.005, pw, pw * pic.height / pic.width); }
        else UT.Assets.portrait(ctx, f.charId, px, cy, H * 0.14);
        ctx.restore();
      });
      const T = t - 30;
      if (T > 12) { // l'effet du duo, derrière les noms
        const q = Math.min(1, (T - 12) / 6), k = combo(a.charId, b.charId), im = IMG(k + '-' + ATT[k].carte);
        if (im) UT.Sprites.drawVfx(ctx, im, W / 2, H * 0.51, Math.min(W * 0.62, H * 0.95) * q, { alpha: 0.95 * out });
      }
      [[a, H * 0.27, 1], [b, H * 0.75, -1]].forEach(([f, cy, d]) => {
        // le nom de chaque Toy
        ctx.save(); ctx.globalAlpha = out; ctx.translate(d > 0 ? W * 0.64 : W * 0.36, cy + d * -H * 0.035); ctx.rotate(-Math.atan2(sk * 2, W));
        M.mot(ctx, C[f.charId].name, M.lettres(f.charId), W * 0.5, H * 0.1, t - 6, 0.8); ctx.restore();
      });
      if (T > 0) {
        ctx.globalAlpha = out; ctx.translate(W / 2, H * 0.51);
        const L = M.lettres(a.charId), N = M.lettres(b.charId), jit = clamp(1 - (T - 16) / 12, 0, 1) * (T > 16 ? 1 : 0) * H * 0.01;
        ctx.translate(Math.sin(t * 2.3) * jit, Math.cos(t * 2.9) * jit); ctx.rotate(-0.05);
        M.mot(ctx, c.nom, [L[0], N[0], L[1], N[1]], W * 0.8, H * 0.18, T, 1);
      }
      ctx.restore();
    }
  };

  // ================ Attaques à deux ================
  // Les deux Toys se mettent côte à côte au sol et jouent chacun leur rôle dans le coup « duo ». Le chef porte l'attaque (coups, dessin).
  // Images : assets/duo/<duo>-poses (3 poses par Toy) et <duo>-fx (4 effets, appelés « <duo>-0 » à « <duo>-3 »).
  // Un Toy qui a deux duos : le deuxième met coup: 'duo2' (voir js/duo-melange.js). Un chef n'a qu'un seul duo.
  const ATT = D.ATT = {}, charge = {};
  const actif = f => !f.out && !(f.respawnT > 0) && f.state === 'attack' && f.move && /^duo/.test(f.move.id) && f.move.duo;
  function enPlace(a, b, c, g) {
    const A = ATT[c], m = g.stage.main, chef = a.charId === A.chef ? a : b, autre = chef === a ? b : a, E = ennemis(a, g);
    let d = a.facing; const place = s => s > 0 ? m.x + m.w - a.x : a.x - m.x;
    if (E.length && !E.some(v => (v.x - a.x) * d > 0) || place(d) < 330) d = -d; // vers les ennemis, avec de la place devant
    const av = Math.min(A.avant || 0, m.w / 2 - 70); // place qu'il faut devant eux
    const x = clamp(a.x, m.x + 70 + (d > 0 ? A.ecart : av), m.x + m.w - 70 - (d < 0 ? A.ecart : av));
    chef.duoX = x; autre.duoX = x - d * A.ecart;
    for (const f of [chef, autre]) { f.facing = d; f.startMove(A.coup || 'duo', g); f.intangible = Math.max(f.intangible, 2); }
  }
  // les premières images : chacun rejoint sa place au sol
  function rejoint(me, g, f, n) {
    const m = g.stage.main; me.vx = me.vy = 0; if (!(me.duoX || me.duoX === 0)) return;
    const k = f >= n ? 1 : 0.28; me.x += (me.duoX - me.x) * k; me.y += (m.y - me.y) * k;
  }
  const ennemis = (f, g) => g.fighters.filter(v => v !== f && v.team !== f.team && !v.out && !(v.respawnT > 0));
  const coup = (dmg, kb, kg, ang, o) => Object.assign({ f: [0, 0], x: 0, y: 0, w: 0, h: 0, dmg, kb, kg, ang, spe: true, mouv: true, fx: 'none' }, o);
  // petits dégâts d'un ennemi qui ne peut pas bouger (il ne s'envole pas)
  function grignote(a, v, d, g) {
    d *= g.mods.dmg; v.damage = Math.min(UT.MAX_HP - 1, v.damage + d * UT.MAX_HP / UT.maxHpOf(v)); v.flashT = 4; v.stats.dmgTaken += d;
    if (a) { a.stats.dmgDealt += d; v.lastHitBy = a; v.lastHitT = g.frame; }
  }
  // l'ennemi touché reste accroché au projectile
  function attrape(a, v, g, mot, col) {
    const p = g.projs.find(q => q.owner === a && q.pris && !q.dead); if (!p || p.pris.includes(v)) return;
    p.pris.push(v); v.hitstop = 0; g.fx.text(mot, v.x, v.y - 200, col);
  }
  // les ennemis accrochés suivent le projectile (ou : place de chacun) et perdent un peu de vie
  function tient(g, p, ou, tous = 9) {
    p.pris = p.pris.filter(v => !v.out && !(v.respawnT > 0));
    p.pris.forEach((v, i) => {
      const [x, y] = ou(i); v.setState('dizzy'); v.dizzyT = 6; v.vx = v.vy = 0; v.hitstop = 0; v.move = null; v.grounded = false;
      v.x += (p.x + x - v.x) * 0.5; v.y += (p.y + y - v.y) * 0.5;
      if (p.t % tous === 0) { grignote(p.owner, v, 1.5, g); UT.Audio.play('hit', 0.2); }
    });
  }
  // coup final : les ennemis accrochés et ceux qui sont autour ; chacun part un peu différemment
  function souffle(g, p, R, o) {
    let n = 0;
    for (const v of ennemis(p.owner, g)) {
      const pris = p.pris.includes(v); if (!pris && (Math.hypot(v.x - p.x, v.centerY - p.y) > R || !v.canBeHit())) continue;
      if (pris) v.setState('air');
      g.hitFighter(p.owner, v, coup(pris ? o.pris : o.loin, o.kb + n * 110, o.kg, o.ang + n * 16, { onHit: o.onHit }), pris ? p.dir : Math.sign(v.x - p.x) || p.dir, v.x, v.centerY, true); n++;
    }
    return n;
  }
  const IMG = n => UT.Sprites.vfx('', n);
  Object.assign(D, {
    load(g) {
      if (!g.teams) return;
      for (const c in ATT) {
        const [p, q] = COMBOS[c].t, F = g.fighters; if (charge[c] || !F.some(f => f.charId === p && F.some(o => o.charId === q && o.team === f.team))) continue;
        charge[c] = 1; const A = ATT[c], S = UT.Sprites;
        S.planche('assets/duo/' + c + '-fx', 'toymouv-fx', 2, 2).then(fr => fr.forEach((z, i) => z && S.ajouteEffet(c + '-' + i, z.c))).catch(e => console.warn('Duo ' + c + ' : effets introuvables', e));
        for (const n of A.plus || []) { const im = new Image(); im.onload = () => S.ajouteEffet(c + '-' + n, im); im.src = 'assets/duo/' + c + '-' + n + '.webp'; }
        if (A.poses) S.planche('assets/duo/' + c + '-poses', 'toymouv', 3, 2).then(fr => A.poses.forEach((id, l) => {
          const put = () => {
            const Q = S.ready && S.chars[id]; if (!Q) return setTimeout(put, 200);
            Q.anims.duo = [0, 1, 2].map(i => { const z = fr[l * 3 + i]; z.ds = 140 / A.px / Q.scale; z.ax = A.pieds[l][i]; z.ay = z.h - 3; return z; });
            const m = UT.App.match; for (const f of m ? m.fighters : []) if (f.charId === id) S.prepareMouv(id, f.skinId);
          };
          put();
        })).catch(e => console.warn('Duo ' + c + ' : poses introuvables', e));
      }
    },
    dessine(ctx, g, ou) { for (const f of g.fighters) { const c = actif(f); if (c && ATT[c].chef === f.charId && ATT[c][ou]) ATT[c][ou](ctx, f, g); } },
    drawScene(ctx, g, W, H) {
      for (const f of g.fighters) { const c = actif(f); if (!c || ATT[c].chef !== f.charId) continue; const t = f.moveT, k = clamp(t / 14, 0, 1) * clamp(((ATT[c].nuit || f.move.total) - t) / 20, 0, 1); ctx.fillStyle = 'rgba(8,8,34,' + (0.5 * k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H); }
    },
    dessine2: p => Object.keys(ATT).some(c => ATT[c].chef === p.vfxId), // projectile d'un duo (wave 9 : dessiné derrière les Toys, 8 : devant)
    dessineProj(ctx, p) { for (const c in ATT) if (ATT[c].chef === p.vfxId) return ATT[c].proj(ctx, p); return false; }
  });

  D.outils = { ATT, rejoint, ennemis, coup, attrape, tient, souffle, IMG, clamp }; // pour les duos rangés dans un autre fichier

  // ---------------- Nasta + Elsaho : Milky Survolté ----------------
  // Nasta forme un énorme Milky Bang, Elsaho y met le courant, ils le poussent à deux :
  // la boule emporte les ennemis, puis explose au bout de l'arène. Électrocutés, ils jouent à l'envers pendant 3 s.
  const LT = { place: 14, boule: 10, tient: 34, courant: 46, plein: 96, pousse: 108, total: 150, R: 122, v: 860, vie: 74, souffle: 330 };
  // rayon et place de la boule devant Nasta, image par image
  const rayon = t => t < LT.courant ? 78 * clamp((t - LT.boule) / 26, 0, 1) : 78 + (LT.R - 78) * clamp((t - LT.courant) / (LT.plein - LT.courant), 0, 1);
  const boule = f => { const r = rayon(f.moveT), k = clamp((f.moveT - LT.boule) / 24, 0, 1); return { r, x: f.x + f.facing * (44 + r * 0.92), y: f.y - 58 + (58 - Math.max(58, r + 6)) * k }; };
  ATT.lait = {
    chef: 'nasta', poses: ['nasta', 'elsaho'], ecart: 96, px: 330, carte: 2, plus: ['pale'],
    pieds: [[97, 148, 103], [103, 113, 103]], // milieu des pieds dans chaque pose
    devant(ctx, f, g) {
      const t = f.moveT; if (t < LT.boule || t >= LT.pousse) return;
      const b = boule(f), e = clamp((t - LT.courant) / 12, 0, 1), P = IMG('lait-pale'), E = IMG('lait-0'), tr = t > LT.plein ? 3 : 0, x = b.x + Math.sin(t * 2.7) * tr, y = b.y + Math.cos(t * 3.1) * tr, w = 1 + Math.sin(t * 0.5) * 0.03;
      if (b.r < 3) return;
      if (P && e < 1) UT.Sprites.drawVfx(ctx, P, x, y, b.r * 2, { rot: t * 0.07 * f.facing, sx: w, sy: 1 / w });
      if (E && e > 0) UT.Sprites.drawVfx(ctx, E, x, y, b.r * 2 * 1.24, { alpha: e, rot: Math.sin(t * 0.12) * 0.1, sx: w, sy: 1 / w });
    },
    proj(ctx, p) {
      const fr = IMG('lait-1'); if (!fr) return false;
      const k = p.r * 2 / (fr.h * 0.8) * Math.min(1, 0.75 + p.t / 24), w = 1 + Math.sin(p.t * 0.8) * 0.025;
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.dir * k * w, k / w); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
      ctx.drawImage(fr.c, -fr.w * 0.795, -fr.h * 0.53, fr.w, fr.h); ctx.restore(); return true;
    }
  };
  const base = (id, pose, onFrame) => { C[id].moves.duo = { id: 'duo', duo: 'lait', total: LT.total, keepOnLand: true, noGrav: [0, LT.pousse + 12], intang: [0, LT.pousse + 14], hits: [], kf: [[0, 'castWind'], [LT.pousse, 'cast'], [LT.total, 'idle']], pose: t => ['duo', pose(t)], onFrame }; };
  base('nasta', t => t < LT.tient ? 0 : t < LT.pousse ? 1 : 2, (me, g, f) => {
    if (f <= LT.place) rejoint(me, g, f, LT.place); else if (f < LT.pousse) me.vx = me.vy = 0;
    if (f === LT.boule) UT.Audio.play('special');
    if (f === LT.courant) { UT.Audio.play('proj'); g.shake(8); }
    if (f > LT.courant && f < LT.pousse && f % 14 === 0) { UT.Audio.play('hit', 0.3); g.shake(4 + 6 * (f - LT.courant) / 60); }
    if (f !== LT.pousse) return;
    const b = boule(me);
    g.spawnProj({ owner: me, type: 'mouv', mouv: true, noTrail: true, ghost: true, wave: 9, x: b.x, y: g.stage.main.y - LT.R - 4, vx: me.facing * LT.v, vy: 0, r: LT.R, life: 400, hits: 99, color: '#ffffff', color2: '#12d2ff', pris: [], tick: roule, h: coup(12, 0, 0, 0, { fixed: true, onHit: emporte }) });
    UT.Audio.play('beam'); UT.Audio.play('splash'); g.shake(20); g.flash = 4;
    g.fx.shock(me.x + me.facing * 60, me.y, '#8fe3ff');
  });
  base('elsaho', t => t < LT.courant - 4 ? 0 : t < LT.pousse ? 1 : 2, (me, g, f) => {
    if (f <= LT.place) rejoint(me, g, f, LT.place); else if (f < LT.pousse) me.vx = me.vy = 0;
    const n = me.duoP; if (!n || !actif(n) || f < LT.courant || f >= LT.pousse || f % 3) return;
    const b = boule(n), z = f * 1.9, x = me.x + me.facing * 62, y = me.y - 82; // le courant part de sa main et court sur la boule
    g.fx.lightning(x, y, b.x + Math.cos(z) * b.r * 0.7, b.y + Math.sin(z) * b.r * 0.7, f % 2 ? '#ffffff' : '#12d2ff');
  });
  function emporte(a, v, g) { attrape(a, v, g, 'EMPORTÉ !', '#8ff3ff'); }
  function roule(g, p) {
    const m = g.stage.main; tient(g, p, i => [[34, -44, 84, -4][i % 4] * p.dir, 62 + Math.sin(p.t * 0.5 + i * 2) * 16]);
    if (p.t % 4 === 0) { const z = p.t * 1.7, c = Math.cos(z), s = Math.sin(z); g.fx.lightning(p.x + c * p.r * 0.5, p.y + s * p.r * 0.5, p.x + c * p.r * 1.6, p.y + s * p.r * 1.4, p.t % 8 ? '#12d2ff' : '#ffffff'); g.shake(4); }
    if (p.t % 3 === 0) g.fx.dust(p.x - p.dir * 70, m.y, -p.dir, 1);
    if (p.t > LT.vie || (p.dir > 0 ? p.x > m.x + m.w - 150 : p.x < m.x + 150)) explose(g, p);
  }
  function explose(g, p) {
    p.dead = true; const a = p.owner;
    g.fx.vfx(a, 'lait-boum', p.x, p.y, 760, { life: 36, flip: p.dir }); g.fx.ring(p.x, p.y, '#8fe3ff', LT.souffle);
    for (let i = 0; i < 6; i++) { const z = i * Math.PI / 3 + 0.3; g.fx.lightning(p.x + Math.cos(z) * 90, p.y + Math.sin(z) * 90, p.x + Math.cos(z) * 340, p.y + Math.sin(z) * 300, i % 2 ? '#ffffff' : '#12d2ff'); }
    const tx = p.x - p.dir * 130; g.fx.text('SURVOLTÉ !', tx, p.y - 230, '#8ff3ff', 50); UT.Audio.play('ko'); UT.Audio.play('splash'); g.shake(32); g.flash = 6;
    if (souffle(g, p, LT.souffle, { pris: 26, loin: 24, kb: 560, kg: 7, ang: 48, onHit: electrocute })) g.fx.text('COMMANDES INVERSÉES !', tx, p.y - 175, '#8ff3ff', 34);
  }
  function electrocute(a, v, g) {
    v.bugT = 180;
    g.fx.vfx(a, 'lait-cage', 0, -62, 230, { life: 80, follow: v });
  }
  Object.assign(UT.VFX.nasta, { 'lait-boum': 'lait-2', 'lait-cage': 'lait-3' });

  // ---------------- Unity Legendary + Branlyx : La Meute Royale ----------------
  // Ils sifflent à deux : Bellingham arrive sur le dos du chien doré géant, qui traverse l'arène, croque les ennemis,
  // bondit très haut avec eux et retombe de tout son poids.
  const MT = { place: 14, siffle: 18, montre: 48, entre: 56, fier: 96, total: 150, R: 130, v: 1150, y: -165, k: 0.95, souffle: 340 };
  const pente = p => clamp(p.vy / 1500, -1, 1) * 0.5; // le chien se cabre en montant et plonge en retombant
  ATT.meute = {
    chef: 'mtn', poses: ['branlyx', 'mtn'], ecart: 104, px: 330, carte: 3,
    pieds: [[91, 94, 89], [127, 141, 125]],
    proj(ctx, p) {
      const air = Math.abs(p.vy) > 60, fr = IMG('meute-' + (air ? p.vy < 0 ? 1 : 2 : Math.floor(p.t / 7) % 2)); if (!fr) return false;
      const saut = air ? 0 : Math.abs(Math.sin(p.t * 0.224)) * 16;
      ctx.save(); ctx.translate(p.x, p.y - saut); ctx.scale(p.dir * MT.k, MT.k); ctx.rotate(air ? pente(p) : Math.sin(p.t * 0.448) * 0.05); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
      ctx.drawImage(fr.c, -fr.w / 2, -fr.h / 2); ctx.restore(); return true;
    }
  };
  const meneur = (id, chef) => { C[id].moves.duo = { id: 'duo', duo: 'meute', total: MT.total, keepOnLand: true, noGrav: [0, MT.fier], intang: [0, MT.fier + 10], hits: [], kf: [[0, 'castWind'], [MT.montre, 'cast'], [MT.total, 'idle']],
    pose: t => ['duo', t < MT.montre ? 0 : t < MT.fier ? 1 : 2],
    onFrame(me, g, f) {
      if (f <= MT.place) rejoint(me, g, f, MT.place); else if (f < MT.fier) me.vx = me.vy = 0;
      if (f === MT.siffle || f === MT.siffle + 14) { if (chef) UT.Audio.play('whistle'); g.fx.ring(me.x + me.facing * 26, me.y - 92, chef ? '#ffd23f' : '#ffb3d9', 60); }
      if (!chef) return;
      if (f === MT.montre) { UT.Audio.play('bark', true); g.shake(8); }
      if (f !== MT.entre) return;
      const m = g.stage.main, d = me.facing;
      g.spawnProj({ owner: me, type: 'mouv', mouv: true, noTrail: true, ghost: true, wave: 9, x: d > 0 ? m.x - 320 : m.x + m.w + 320, y: m.y + MT.y, vx: d * MT.v, vy: 0, r: MT.R, life: 400, hits: 99, color: '#ffe066', color2: '#ffc400', pris: [], tick: galope, h: coup(12, 0, 0, 0, { fixed: true, onHit: croque }) });
      UT.Audio.play('beam'); g.shake(14);
    } }; };
  meneur('mtn', true); meneur('branlyx', false);
  function croque(a, v, g) { attrape(a, v, g, 'CROQUÉ !', '#ffe066'); UT.Audio.play('bark'); }
  function galope(g, p) {
    const m = g.stage.main, sol = m.y + MT.y;
    if (!p.bond) {
      if (p.t % 3 === 0) g.fx.dust(p.x - p.dir * 120, m.y, -p.dir, 1.2);
      if (p.t % 12 === 0) { g.shake(6); UT.Audio.play('hit', 0.2); }
      if (p.dir > 0 ? p.x > m.x + m.w - 330 : p.x < m.x + 330) { // au bout : il bondit (vers un ennemi, s'il n'a attrapé personne)
        p.bond = 1; const E = !p.pris.length && ennemis(p.owner, g).sort((x, y) => Math.abs(x.x - p.x) - Math.abs(y.x - p.x))[0];
        p.vx = E ? clamp((E.x - p.x) / 0.62, -900, 900) : p.dir * 90; if (E && Math.abs(E.x - p.x) > 40) p.dir = Math.sign(E.x - p.x);
        p.vy = -1650; UT.Audio.play('bark', true); UT.Audio.play('special'); g.shake(12); g.fx.shock(p.x, m.y, '#ffe066');
      }
    } else {
      p.vy += p.vy < 0 ? 72 : 150; p.x = clamp(p.x, m.x + 150, m.x + m.w - 150);
      if (p.vy > 0 && p.y >= sol) return ecrase(g, p);
    }
    const a = pente(p), c = Math.cos(a), s = Math.sin(a);
    tient(g, p, i => { const X = 150 - (i % 2) * 46, Y = 34 + (i % 2) * 12; return [p.dir * (X * c - Y * s), X * s + Y * c + 52]; });
  }
  function ecrase(g, p) {
    p.dead = true; const a = p.owner, y = g.stage.main.y;
    g.fx.vfx(a, 'meute-boum', p.x, y - 130, 780, { life: 40 }); g.fx.shock(p.x - 90, y, '#ffe066'); g.fx.shock(p.x + 90, y, '#ffe066'); g.fx.ring(p.x, y - 60, '#ffd23f', MT.souffle);
    g.fx.text('AU PIED !', p.x - p.dir * 60, y - 330, '#ffe066', 50); UT.Audio.play('ko'); UT.Audio.play('bark', true); g.shake(36); g.flash = 6;
    souffle(g, p, MT.souffle, { pris: 30, loin: 24, kb: 600, kg: 7.5, ang: 58 });
  }
  Object.assign(UT.VFX.mtn, { 'meute-boum': 'meute-3' });

  // ---------------- Manoxlababy + Bena : Fimbu au Tapis ----------------
  // Un tapis de lutte géant sort du sol. Manoxlababy attrape les ennemis au lasso, les fait tourner dans une tornade
  // et les lance en l'air ; Bena saute, les attrape au vol et les plaque sur le tapis. Puis ils dansent.
  const FT = { place: 14, lance: 40, aller: 18, lasso: 38, tour: 78, monte: 44, saut: 46, prise: 62, chute: 70, sol: 82, fini: 160, danse: 168, total: 224, X: 300, R: 100, haut: 440, souffle: 350 };
  // avec le skin Gentleman, la corde est dorée : le lasso aussi
  let lassoOr = null;
  const enOr = fr => {
    if (lassoOr) return lassoOr;
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = fr.c.width; c.height = fr.c.height; x.drawImage(fr.c, 0, 0);
    const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
    for (let o = 0; o < d.length; o += 4) if (d[o + 3] && d[o + 2] > d[o] + 12) {
      const l = (d[o] + d[o + 1] + d[o + 2]) / 765, k = l < 0.5 ? l * 2 : l * 2 - 1, [A, B] = l < 0.5 ? [[40, 22, 6], [226, 160, 52]] : [[226, 160, 52], [255, 246, 214]];
      for (const i of [0, 1, 2]) d[o + i] = A[i] + (B[i] - A[i]) * k;
    }
    x.putImageData(im, 0, 0); return (lassoOr = c);
  };
  ATT.fimbu = {
    chef: 'yohan', poses: ['yohan', 'bena'], ecart: 100, avant: 520, nuit: 180, px: 330, carte: 3,
    pieds: [[176, 176, 146], [142, 81, 133]],
    // le tapis, posé au sol sous tout le monde
    derriere(ctx, f, g) {
      const t = f.moveT, fr = IMG('fimbu-0'); if (!fr || t < FT.place || t >= FT.fini || f.duoRate) return;
      const k = clamp((t - FT.place) / 12, 0, 1), e = k < 1 ? 1.12 * Math.sin(k * Math.PI / 2) : 1, w = 700 * e, h = w * fr.h / fr.w * 0.56;
      ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
      ctx.drawImage(fr.c, f.x + f.facing * FT.X - w / 2, g.stage.main.y + 4 - h * 0.53, w, h); ctx.restore();
    },
    proj(ctx, p) {
      if (p.wave === 8) { // le lasso : la corde part de ses mains
        const fr = IMG('fimbu-1'), o = p.owner, d = p.dir, k = 0.66; if (!fr) return false;
        const or = o.skinId === 'yohan_gentleman';
        const x0 = o.x + d * 66, y0 = o.y - 160, x1 = p.x - d * fr.w * 0.70 * k, y1 = p.y + fr.h * 0.12 * k;
        ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if ((x1 - x0) * d > 0) for (const [c, w] of or ? [['#2a1706', 13], ['#e2a034', 8], ['#fff0c8', 2.5]] : [['#17325f', 13], ['#4fb3ee', 8], ['#c9efff', 2.5]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + (x1 - x0) * 0.45, y0 - 70 + Math.sin(p.t * 0.9) * 18, x1, y1); ctx.stroke(); }
        ctx.translate(p.x, p.y); ctx.scale(d * k, k); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
        ctx.drawImage(or ? enOr(fr) : fr.c, -fr.w * 0.715, -fr.h * 0.53, fr.w, fr.h); ctx.restore(); return true;
      }
      const fr = IMG('fimbu-2'), k = clamp(p.t / 10, 0, 1) * clamp((FT.prise - p.t) / 12, 0, 1); if (!fr || k <= 0) return true; // la tornade
      UT.Sprites.drawVfx(ctx, fr, p.x + Math.sin(p.t * 0.35) * 10, p.y + 118, 400 * (0.7 + 0.3 * k), { bottom: true, flip: Math.floor(p.t / 5) % 2 ? -1 : 1, sx: 0.92 + 0.1 * Math.sin(p.t * 0.6), sy: k });
      return true;
    }
  };
  const repos = t => ['idle', Math.floor(t / 7) % UT.Sprites.chars.bena.anims.idle.length];
  C.yohan.moves.duo = { id: 'duo', duo: 'fimbu', total: FT.total, keepOnLand: true, noGrav: [0, FT.danse], intang: [0, FT.danse + 26], hits: [], kf: [[0, 'castWind'], [FT.lance, 'cast'], [FT.total, 'idle']],
    pose: t => ['duo', t < FT.lance ? 0 : t < FT.tour ? 1 : t < FT.tour + FT.monte - 4 ? 0 : t < FT.danse ? 1 : 2],
    onFrame(me, g, f) {
      if (f === 1) me.duoRate = 0;
      if (f <= FT.place) rejoint(me, g, f, FT.place); else if (f < FT.danse) me.vx = me.vy = 0;
      if (f === FT.place) { UT.Audio.play('special'); g.fx.shock(me.x + me.facing * FT.X, g.stage.main.y, '#ffd23f'); g.shake(10); }
      if (f === FT.lance) {
        g.spawnProj({ owner: me, type: 'mouv', mouv: true, noTrail: true, ghost: true, wave: 8, x: me.x + me.facing * 120, y: me.y - 80, vx: me.facing * 2700, vy: 0, r: FT.R, life: 400, hits: 99, color: '#8fe3ff', color2: '#ffd23f', pris: [], tick: lasso, h: coup(10, 0, 0, 0, { fixed: true, onHit: (a, v, g) => attrape(a, v, g, 'ATTRAPÉ !', '#8fe3ff') }) });
        UT.Audio.play('whip'); UT.Audio.play('proj');
      }
      danse(me, g, f);
    } };
  C.bena.moves.duo = { id: 'duo', duo: 'fimbu', total: FT.total, keepOnLand: true, noGrav: [0, FT.fini], intang: [0, FT.danse + 26], hits: [], kf: [[0, 'castWind'], [FT.fini, 'cast'], [FT.total, 'idle']],
    pose: t => t < FT.tour + FT.saut ? repos(t) : ['duo', t < FT.tour + FT.prise ? 0 : t < FT.danse ? 1 : 2],
    onFrame(me, g, f) { if (f <= FT.place) rejoint(me, g, f, FT.place); else if (f < FT.fini) me.vx = me.vy = 0; danse(me, g, f); } };
  // petite danse congolaise : ils changent de côté en rythme
  function danse(me, g, f) {
    if (f < FT.danse || f >= FT.total - 6) return;
    me.vx = 0; const n = f - FT.danse; if (n === 0 && me.charId === 'yohan') UT.Audio.play('cheer');
    if (n % 13 === 0 && n) { me.facing = -me.facing; if (me.charId === 'yohan') UT.Audio.play('drum', n % 26 === 0); g.fx.dust(me.x, me.y, 0, 0.6); }
  }
  // le lasso part devant lui, attrape tous ceux qu'il touche, puis les ramène au milieu du tapis
  function lasso(g, p) {
    const o = p.owner, X = o.x + p.dir * FT.X, m = g.stage.main;
    if (p.t < FT.aller) { const E = ennemis(o, g).filter(v => (v.x - p.x) * p.dir > -40 && !p.pris.includes(v)).sort((x, y) => Math.abs(x.x - p.x) - Math.abs(y.x - p.x))[0]; p.vy = E ? clamp((E.centerY - p.y) * 9, -900, 900) : 0; if (p.y > m.y - 70) p.vy = Math.min(0, p.vy); }
    else { p.vx = (X - p.x) * 60 * 0.17; p.vy = (m.y - 80 - p.y) * 60 * 0.17; if (p.t === FT.aller) UT.Audio.play('whip'); }
    tient(g, p, i => [(i % 2 ? 26 : -26) * p.dir, 56]);
    if (p.t < FT.lasso) return;
    p.dead = true;
    if (!p.pris.length) { // personne : ça s'arrête là
      g.fx.text('RATÉ !', X, m.y - 190, '#ffffff'); for (const f of [o, o.duoP]) if (f && actif(f)) { f.duoRate = 1; f.moveT = FT.total - 12; } return;
    }
    g.spawnProj({ owner: o, type: 'mouv', mouv: true, noTrail: true, ghost: true, wave: 9, x: X, y: m.y - 110, vx: p.dir * 0.001, vy: 0, r: 0, life: 400, hits: 99, color: '#ff8a1f', color2: '#ffd23f', pris: p.pris, tick: tornade, h: coup(0, 0, 0, 0, {}) });
    UT.Audio.play('beam'); g.shake(14);
  }
  function tornade(g, p) {
    const o = p.owner, m = g.stage.main, t = p.t, b = o.duoP && actif(o.duoP) ? o.duoP : null, d = o.facing;
    const k = clamp((t - FT.monte) / (FT.prise - FT.monte), 0, 1), q = clamp((t - FT.chute) / (FT.sol - FT.chute), 0, 1), haut = (30 + t * 0.9) * (1 - k) + FT.haut * (1 - (1 - k) * (1 - k)) * (1 - q * q); // hauteur des ennemis
    tient(g, p, i => { if (t < FT.monte) p.pris[i].facing = Math.floor(t / 5 + i) % 2 ? 1 : -1; const s = t < FT.monte ? Math.cos(t * 0.42 + i * Math.PI) * 78 : (i % 2 ? 34 : -4) * d; return [s, m.y - haut - p.y + (i % 2) * 10]; });
    if (t < FT.monte && t % 8 === 0) { UT.Audio.play('whip', 0.3); g.shake(5); g.fx.dust(p.x, m.y, t % 16 ? 1 : -1, 1.2); }
    if (t === FT.monte) { UT.Audio.play('proj'); g.shake(12); g.fx.shock(p.x, m.y, '#ffae00'); }
    if (b) {
      if (t === FT.saut) { b.duoX = b.x; UT.Audio.play('jump'); g.fx.dust(b.x, m.y, 0, 1.5); }
      if (t > FT.saut) { const z = clamp((t - FT.saut) / (FT.prise - FT.saut), 0, 1); b.vx = b.vy = 0; b.grounded = false; b.facing = d; b.x = b.duoX + (p.x - d * 40 - b.duoX) * z; b.y = t < FT.prise ? m.y - (FT.haut + 20) * Math.sin(z * Math.PI / 2) : m.y - haut - 20 * (1 - q); }
      if (t === FT.prise) { UT.Audio.play('hit'); g.shake(10); g.fx.ring(b.x, b.y - 60, '#ffd23f', 110); }
    }
    if (t === FT.chute) UT.Audio.play('dash');
    if (t > FT.chute && t < FT.sol) g.fx.dust(p.x, m.y - haut, 0, 1);
    if (t < FT.sol) return;
    p.dead = true; if (b) { b.y = m.y; b.grounded = true; }
    p.y = m.y - 60; p.dir = d;
    g.fx.vfx(o, 'fimbu-boum', p.x, m.y + 74, 820, { life: 40, bottom: true }); g.fx.shock(p.x - 100, m.y, '#ffae00'); g.fx.shock(p.x + 100, m.y, '#ffae00'); g.fx.ring(p.x, m.y - 60, '#ffd23f', FT.souffle);
    g.fx.text('FIMBU !', p.x, m.y - 340, '#ffd23f', 54); UT.Audio.play('ko'); UT.Audio.play('beam'); g.shake(38); g.flash = 6;
    souffle(g, p, FT.souffle, { pris: 22, loin: 22, kb: 610, kg: 7.5, ang: 62 });
  }
  Object.assign(UT.VFX.yohan, { 'fimbu-boum': 'fimbu-3' });

  // ---------------- Tyzus + Yac6 : L'Arbre à Jetons ----------------
  // Yac6 fait pousser un arbre géant qui coince les ennemis dans ses branches, Tyzus y lance son jeton : l'arbre se couvre
  // de jetons, Yac6 le secoue et il en pleut partout. Un jeton géant tombe en dernier et écrase tout le monde.
  // Images en dessous : AT = temps dans le coup ; après « graine », le reste est compté sur l'arbre (p.t).
  const AT = { place: 14, graine: 18, pousse: 14, jet: 44, or: 62, secoue: 74, calme: 134, geant: 142, sol: 162, total: 214, k: 1.5, prise: 240, souffle: 360 };
  // un jeton : le vrai, découpé dans la planche
  function jeton(ctx, x, y, r, rot, plat) {
    const fr = IMG('arbre-2'); if (!fr) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(Math.max(0.15, Math.abs(plat)), 1);
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fillStyle = INK; ctx.fill(); ctx.beginPath(); ctx.arc(0, 0, r * 0.9, 0, 7); ctx.clip();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium'; const q = r / 104; ctx.drawImage(fr.c, -236 * q, -223 * q, fr.w * q, fr.h * q); ctx.restore();
  }
  ATT.arbre = {
    chef: 'yac6', poses: ['tyzus', 'yac6'], ecart: 100, avant: 460, nuit: 196, px: 322, carte: 3,
    pieds: [[81, 97, 102], [120, 96, 119]],
    proj(ctx, p) {
      if (p.wave === 8) {
        if (p.r > 0) { jeton(ctx, p.x, p.y, 30, p.t * 0.12, Math.cos(p.t * 0.3 + p.x)); return true; }
        const fr = IMG('arbre-2'); if (!fr) return true; // le jeton géant tombe en biais, sa traînée derrière lui
        ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.dir * 1.5, 1.5); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium'; ctx.drawImage(fr.c, -236, -223); ctx.restore(); return true;
      }
      const t = p.t, fr = IMG(t < AT.or ? 'arbre-0' : 'arbre-1'), y = p.y; if (!fr) return true;
      if (t < AT.pousse) { // la terre se soulève : c'est ici que ça va sortir
        const q = t / AT.pousse; ctx.save(); ctx.fillStyle = 'rgba(122,78,42,0.75)'; ctx.strokeStyle = INK; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(p.x + Math.sin(t * 2.4) * 4, y + 4, 60 + 170 * q, 8 + 16 * q, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); return true;
      }
      const q = clamp((t - AT.pousse) / 12, 0, 1), h = q < 1 ? 1.15 * Math.sin(q * Math.PI / 2) : 1 + 0.15 * clamp(1 - (t - AT.pousse - 12) / 8, 0, 1);
      const pop = t >= AT.or ? 1 + 0.12 * clamp(1 - (t - AT.or) / 10, 0, 1) : 1, w = AT.k * pop, s = t > AT.secoue && t < AT.calme ? Math.sin(t * 0.95) * 0.05 : 0;
      ctx.save(); ctx.translate(p.x, y + 16); ctx.transform(1, 0, s * 1.6, 1, 0, 0); ctx.scale(w * (0.65 + 0.35 * Math.min(1, h)), w * h); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
      ctx.drawImage(fr.c, -fr.w / 2, -fr.h); ctx.restore();
      if (t > AT.jet && t < AT.or) { // le jeton de Tyzus vole jusque dans les branches
        const o = p.owner, z = (t - AT.jet) / (AT.or - AT.jet), d = Math.sign(p.x - o.x) || 1, x0 = o.x - d * 45, y0 = o.y - 120;
        jeton(ctx, x0 + (p.x - x0) * z, y0 + (y - 400 - y0) * z - Math.sin(z * Math.PI) * 170, 24, z * 6, Math.cos(t * 0.8));
      }
      return true;
    }
  };
  const duoArbre = (id, chef, pose, fait) => { C[id].moves.duo = { id: 'duo', duo: 'arbre', total: AT.total, keepOnLand: true, noGrav: [0, 190], intang: [0, 194], hits: [], kf: [[0, 'castWind'], [AT.graine, 'cast'], [AT.total, 'idle']], pose: t => ['duo', pose(t)],
    onFrame(me, g, f) { if (f <= AT.place) rejoint(me, g, f, AT.place); else if (f < 190) me.vx = me.vy = 0; fait(me, g, f); } }; };
  duoArbre('yac6', true, t => t < AT.graine + 30 ? 0 : t < AT.graine + AT.secoue ? 1 : 2, (me, g, f) => {
    if (f === 6) UT.Audio.play('special');
    if (f !== AT.graine) return;
    const m = g.stage.main, d = me.facing, E = ennemis(me, g).filter(v => (v.x - me.x) * d > 0).sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x));
    let x = E.length ? E[0].x : me.x + d * 420; if (E[1] && Math.abs(E[1].x - x) < AT.prise * 1.8) x = (x + E[1].x) / 2; // entre les deux s'ils sont proches
    x = clamp(d > 0 ? Math.max(x, me.x + 270) : Math.min(x, me.x - 270), m.x + 150, m.x + m.w - 150);
    g.spawnProj({ owner: me, type: 'mouv', mouv: true, noTrail: true, ghost: true, wave: 9, x, y: m.y, vx: d * 0.001, vy: 0, r: 0, life: 400, hits: 99, color: '#8fd42a', color2: '#ffd23f', pris: [], tick: arbre, h: coup(0, 0, 0, 0, {}) });
    g.shake(8);
  });
  duoArbre('tyzus', false, t => t < AT.graine + AT.jet - 4 ? 0 : t < AT.graine + 88 ? 1 : 2, (me, g, f) => { if (f === AT.graine + AT.jet - 4) { g.fx.dit(me, 'Dehka !'); UT.Audio.play('whip'); } });
  function arbre(g, p) {
    const o = p.owner, m = g.stage.main, t = p.t, X = p.x;
    if (t < AT.pousse) { if (t % 3 === 0) { g.fx.dust(X + (Math.random() - 0.5) * 260, m.y, 0, 1); g.shake(5); } return; }
    if (t === AT.pousse) { // il sort du sol et attrape ceux qui sont dessus
      UT.Audio.play('ko'); UT.Audio.play('beam'); g.shake(24); g.fx.shock(X - 80, m.y, '#8fd42a'); g.fx.shock(X + 80, m.y, '#8fd42a');
      for (const v of ennemis(o, g)) if (Math.abs(v.x - X) < AT.prise && v.y > m.y - 380 && v.canBeHit()) g.hitFighter(o, v, coup(10, 0, 0, 0, { fixed: true, onHit: (a, v, g) => attrape(a, v, g, 'COINCÉ !', '#b8f060') }), p.dir, v.x, v.centerY, true);
    }
    const s = t > AT.secoue && t < AT.calme ? Math.sin(t * 0.95) * 24 : 0, haut = 262 * clamp((t - AT.pousse) / 10, 0.1, 1);
    tient(g, p, i => [(i % 2 ? 44 : -44) * (p.pris.length > 1 ? 1 : 0) + s, -haut], 14);
    if (t === AT.or) { UT.Audio.play('special'); g.flash = 3; g.shake(12); g.fx.ring(X, m.y - 330, '#ffd23f', 330); g.fx.text('JACKPOT !', X, m.y - 500, '#ffd23f', 44); }
    if (t > AT.secoue && t < AT.calme) {
      if (t % 10 === 0) { UT.Audio.play('hit', 0.2); g.shake(7); }
      if (t % 4 === 0) { // la pluie : au hasard, partout dans l'arène
        const x = m.x + 40 + Math.random() * (m.w - 80), c = { owner: o, type: 'mouv', mouv: true, noTrail: true, ghost: true, wave: 8, x, y: m.y - 720, vx: p.dir * 60, vy: 900, r: 34, life: 90, hits: 99, color: '#ffd23f', color2: '#ffffff', tick: tombe, h: coup(5, 260, 0, 70, { fixed: true }) };
        g.spawnProj(c); const q = g.projs[g.projs.length - 1]; for (const v of p.pris) q.hitCD.set(v.id, 1e9);
      }
    }
    if (t === AT.geant) { const n = AT.sol - AT.geant, vx = p.dir * 1500, vy = 1500; g.spawnProj({ owner: o, type: 'mouv', mouv: true, noTrail: true, ghost: true, wave: 8, x: X - vx * n / 60, y: m.y - 150 - vy * n / 60, vx, vy, r: 0, life: n + 1, hits: 99, color: '#ffd23f', color2: '#ffffff', tick: (g, q) => { if (q.t >= n) q.dead = true; }, h: coup(0, 0, 0, 0, {}) }); UT.Audio.play('beam'); }
    if (t < AT.sol) return;
    p.dead = true; p.y = m.y - 110;
    g.fx.vfx(o, 'arbre-boum', X, m.y + 70, 880, { life: 40, bottom: true }); g.fx.shock(X - 100, m.y, '#ffd23f'); g.fx.shock(X + 100, m.y, '#ffd23f'); g.fx.ring(X, m.y - 80, '#ffd23f', AT.souffle);
    g.fx.text('LE JETON EXISTE !', X, m.y - 370, '#ffd23f', 48); UT.Audio.play('ko'); g.shake(38); g.flash = 6;
    souffle(g, p, AT.souffle, { pris: 23, loin: 21, kb: 600, kg: 7.5, ang: 56 });
  }
  function tombe(g, p) { const m = g.stage.main; if (p.y < m.y - 24) return; p.dead = true; g.fx.spark(p.x, m.y - 14, '#ffd23f', 0.3); g.fx.dust(p.x, m.y, 0, 0.5); }
  Object.assign(UT.VFX.yac6, { 'arbre-boum': 'arbre-3' });

  // ---------------- Banane Avion + Dadil : Le Crous Parasite ----------------
  // Dadil ouvre un trou d'ombre dans le ciel, Banane saute dedans. Des parasites en tombent et font un tourbillon qui avale
  // les ennemis ; puis Banane ressort debout sur un plateau du Crous géant et écrase tout. Pleins de yaourt, ils sont ralentis.
  // CT : place et trou = temps dans le coup ; le reste est compté sur le trou (p.t).
  const CT = { place: 14, trou: 18, ouvre: 14, saut: 24, entre: 42, avale: 46, lache: 88, plateau: 104, sol: 126, total: 200, haut: 540, k: 0.92, prise: 235, souffle: 360, lent: 240 };
  const dansTrou = f => f.moveT >= CT.trou + CT.entre && f.moveT < CT.trou + CT.plateau;
  const chute = t => { const q = clamp((t - CT.plateau) / (CT.sol - CT.plateau), 0, 1); return CT.haut - (CT.haut - 150) * q * q; }; // hauteur du plateau
  ATT.crous = {
    chef: 'dadil', poses: ['dadil', 'banane'], ecart: 100, avant: 460, nuit: 176, px: 322, carte: 1,
    pieds: [[85, 92, 76], [113, 153, 86]],
    proj(ctx, p) {
      const t = p.t, sol = p.y, S = UT.Sprites, trou = IMG('crous-0'), tour = IMG('crous-1'), plat = IMG('crous-2'), boum = IMG('crous-3');
      const o = clamp(t / CT.ouvre, 0, 1) * clamp((CT.sol - t) / 9, 0, 1), e = o < 1 ? 1.1 * Math.sin(o * Math.PI / 2) : 1;
      if (trou && e > 0) S.drawVfx(ctx, trou, p.x, sol - CT.haut, 540 * e, { sx: 1 + Math.sin(t * 0.3) * 0.02, sy: 1 + Math.cos(t * 0.3) * 0.03 });
      if (boum && t > CT.ouvre && t < CT.lache) for (let i = 0; i < 14; i++) { // les parasites qui tombent, découpés dans la planche
        const a = t - CT.ouvre - i * 4.6, q = a / 22; if (q <= 0 || q >= 1) continue;
        const x = p.x + Math.sin(i * 2.4) * 150 * (1 - q * 0.4), y = sol - CT.haut + 60 + (CT.haut - 210) * q * q, w = 70 + (i % 3) * 14;
        ctx.save(); ctx.translate(x, y); ctx.scale(i % 2 ? -1 : 1, 1); ctx.rotate(Math.sin(t * 0.3 + i) * 0.4); ctx.drawImage(boum.c, boum.w - 140, 1, 78, 90, -w / 2, -w * 0.58, w, w * 1.15); ctx.restore();
      }
      const v = clamp((t - CT.avale + 6) / 12, 0, 1) * clamp((CT.sol + 4 - t) / 14, 0, 1);
      if (tour && v > 0) { const s = v * (1 + Math.sin(t * 0.5) * 0.03); ctx.save(); ctx.translate(p.x, sol - 150 * v); ctx.scale(p.dir * s, s * 0.76); ctx.rotate(t * 0.17); ctx.scale(0.86, 1.14); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium'; ctx.drawImage(tour.c, -tour.w * 0.49 * 0.95, -tour.h * 0.52 * 0.95, tour.w * 0.95, tour.h * 0.95); ctx.restore(); }
      if (plat && t >= CT.plateau) { const k = CT.k * clamp(0.45 + (t - CT.plateau) / 10, 0, 1); ctx.save(); ctx.translate(p.x, sol - chute(t)); ctx.rotate(Math.sin(t * 0.7) * 0.05); ctx.scale(p.dir * k, k); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium'; ctx.drawImage(plat.c, -245, -180); ctx.restore(); }
      return true;
    }
  };
  const duoCrous = (id, pose, fait) => { C[id].moves.duo = { id: 'duo', duo: 'crous', total: CT.total, keepOnLand: true, noGrav: [0, CT.trou + CT.sol + 6], intang: [0, CT.total - 20], hits: [], kf: [[0, 'castWind'], [CT.trou, 'cast'], [CT.total, 'idle']], pose,
    onFrame(me, g, f) { if (f <= CT.place) rejoint(me, g, f, CT.place); else if (f < CT.trou + CT.sol) me.vx = me.vy = 0; fait(me, g, f); } }; };
  duoCrous('dadil', t => ['duo', t < CT.trou + CT.entre ? 0 : t < CT.trou + CT.sol + 8 ? 1 : 2], (me, g, f) => {
    if (f === 6) UT.Audio.play('special');
    if (f === CT.trou + CT.sol + 14) g.fx.dit(me, 'Espèce de fion...');
    if (f !== CT.trou) return;
    const m = g.stage.main, d = me.facing, E = ennemis(me, g).filter(v => (v.x - me.x) * d > 0).sort((a, b) => Math.abs(a.x - me.x) - Math.abs(b.x - me.x));
    let x = E.length ? E[0].x : me.x + d * 420; if (E[1] && Math.abs(E[1].x - x) < CT.prise * 1.8) x = (x + E[1].x) / 2;
    x = clamp(d > 0 ? Math.max(x, me.x + 290) : Math.min(x, me.x - 290), m.x + 160, m.x + m.w - 160);
    g.spawnProj({ owner: me, type: 'mouv', mouv: true, noTrail: true, ghost: true, wave: 9, x, y: m.y, vx: d * 0.001, vy: 0, r: 0, life: 400, hits: 99, color: '#b04cff', color2: '#ffc400', pris: [], tick: crous, h: coup(0, 0, 0, 0, {}) });
    UT.Audio.play('beam'); g.shake(10); g.fx.ring(x, m.y - CT.haut, '#b04cff', 260);
  });
  const calme = t => ['idle', Math.floor(t / 7) % UT.Sprites.chars.banane.anims.idle.length];
  duoCrous('banane', t => t < CT.trou + CT.saut ? calme(t) : ['duo', t < CT.trou + CT.entre ? 0 : t < CT.trou + CT.sol ? 1 : 2], (me, g, f) => { if (f === CT.trou + CT.saut - 6) g.fx.dit(me, 'O le toy !'); });
  function crous(g, p) {
    const o = p.owner, m = g.stage.main, t = p.t, X = p.x, b = o.duoP && actif(o.duoP) ? o.duoP : null;
    if (b) { // Banane saute dans le trou, y reste, puis ressort sur le plateau
      if (t === CT.saut) { b.duoX = b.x; UT.Audio.play('jump'); g.fx.dust(b.x, m.y, 0, 1.5); }
      if (t > CT.saut && t < CT.sol) {
        const z = clamp((t - CT.saut) / (CT.entre - CT.saut), 0, 1); b.vx = b.vy = 0; b.grounded = false; b.facing = p.dir;
        b.x = b.duoX + (X - b.duoX) * z; b.y = t < CT.plateau ? m.y - (CT.haut - 40) * Math.sin(z * Math.PI / 2) : m.y - chute(t);
      }
      if (t === CT.entre) { UT.Audio.play('special'); g.fx.ring(X, m.y - CT.haut, '#ffc400', 200); g.shake(8); }
      if (t === CT.plateau) g.fx.dit(b, 'À table !');
    }
    if (t >= CT.avale && t < CT.lache) for (const v of ennemis(o, g)) { // le tourbillon attire, puis avale
      if (p.pris.includes(v) || !v.canBeHit() || v.y < m.y - 420) continue; const dx = X - v.x;
      if (Math.abs(dx) < CT.prise) g.hitFighter(o, v, coup(8, 0, 0, 0, { fixed: true, onHit: (a, v, g) => attrape(a, v, g, 'PARASITÉ !', '#ffd23f') }), p.dir, v.x, v.centerY, true);
      else if (Math.abs(dx) < 460) v.x += Math.sign(dx) * 2.6;
    }
    if (t >= CT.avale && t < CT.plateau && t % 9 === 0) { UT.Audio.play('whip', 0.3); g.shake(5); g.fx.dust(X, m.y, t % 18 ? 1 : -1, 1.2); }
    tient(g, p, i => { const a = t * 0.2 + i * Math.PI, r = clamp(1 - (t - CT.plateau) / 14, 0.35, 1); p.pris[i].facing = Math.cos(a) > 0 ? 1 : -1; return [Math.cos(a) * 118 * r, -Math.min(96 + Math.sin(a) * 58, Math.max(0, chute(t) - 230))]; }, 6);
    if (t === CT.plateau) { UT.Audio.play('dash'); UT.Audio.play('special'); g.shake(12); }
    if (t < CT.sol) return;
    p.dead = true; p.y = m.y - 60; if (b) { b.y = m.y; b.grounded = true; b.vy = 0; }
    g.fx.vfx(o, 'crous-boum', X, m.y + 60, 860, { life: 42, bottom: true, flip: p.dir }); g.fx.shock(X - 100, m.y, '#fff3c4'); g.fx.shock(X + 100, m.y, '#b04cff'); g.fx.ring(X, m.y - 60, '#fff3c4', CT.souffle);
    g.fx.text('BON APPÉTIT !', X, m.y - 430, '#ffd23f', 52); UT.Audio.play('ko'); UT.Audio.play('splash'); g.shake(38); g.flash = 6;
    let n = 0; // « RALENTI ! » d'un côté puis de l'autre
    souffle(g, p, CT.souffle, { pris: 19, loin: 18, kb: 590, kg: 7.5, ang: 60, onHit: (a, v, g) => { v.slowT = CT.lent; g.fx.text('RALENTI !', X + (n++ % 2 ? -270 : 270) * p.dir, m.y - 250, '#fff3c4'); } });
  }
  Object.assign(UT.VFX.dadil, { 'crous-boum': 'crous-3' });

  // ---------------- Ngako + Nadir TKN : Pleins Phares ----------------
  // La Picasso arrive, Nadir plonge dedans, Ngako monte sur le toit. Les pleins phares éblouissent les ennemis, la voiture
  // fonce et les emporte, Nadir pile net : Ngako est catapulté et finit en coup de pied volant.
  // NT : place = temps dans le coup ; le reste est compté sur la voiture (p.t).
  const NT = { place: 14, gare: 20, plonge: 26, monte: 24, dedans: 36, toit: 38, phares: 46, fonce: 72, pile: 108, choc: 128, sort: 138, tombe: 148, part: 178, total: 200, k: 0.95, toitH: 180, R: 340 };
  const auVolant = f => f.moveT >= NT.place + NT.dedans && f.moveT < NT.place + NT.sort;
  D.dedans = f => { const c = actif(f); return c === 'crous' && f.charId === 'banane' && dansTrou(f) || c === 'phares' && f.charId === 'tkn' && auVolant(f); }; // ce Toy est caché (dans le trou, dans la voiture)
  let faisceau = null; // le faisceau, effacé en douceur au bout
  function rayon2(fr) {
    if (faisceau) return faisceau;
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = fr.w; c.height = fr.h; x.drawImage(fr.c, 0, 0);
    const G = x.createLinearGradient(fr.w * 0.45, 0, fr.w, 0); G.addColorStop(0, '#000'); G.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = G; x.fillRect(0, 0, fr.w, fr.h); return faisceau = c;
  }
  ATT.phares = {
    chef: 'tkn', poses: ['ngako', 'tkn'], ecart: 100, avant: 760, nuit: 184, px: 322, carte: 3, plus: ['voiture'],
    pieds: [[146, 95, 101], [95, 155, 139]],
    proj(ctx, p) {
      const t = p.t, d = p.dir, k = NT.k, pile = t >= NT.pile && t < NT.choc + 10, feu = t >= NT.fonce && t < NT.pile, fr = IMG(pile ? 'phares-1' : feu ? 'phares-0' : 'phares-voiture'), ray = IMG('phares-2'); if (!fr) return true;
      const y = p.y - (feu ? Math.abs(Math.sin(t * 0.7)) * 5 : t > NT.dedans && t < NT.fonce ? Math.abs(Math.sin(t * 1.3)) * 2 : 0);
      ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
      if (ray && t >= NT.phares && t < NT.fonce + 6) { // les pleins phares, devant la voiture
        const e = clamp((t - NT.phares) / 7, 0, 1), a = clamp((NT.fonce + 6 - t) / 8, 0, 1) * (0.86 + Math.sin(t * 1.9) * 0.08), w = 1050 * (0.4 + 0.6 * e), h = 330 * e;
        ctx.save(); ctx.globalAlpha *= a; ctx.translate(p.x + d * 150 * k, y - 90 * k); ctx.scale(d, 1); ctx.drawImage(rayon2(ray), -14, -h / 2, w, h); ctx.restore();
      }
      if (t >= NT.part) ctx.globalAlpha *= clamp(1 - (t - NT.part) / 16, 0, 1);
      ctx.translate(p.x, y + 4); ctx.scale(d * k, k);
      if (pile) ctx.drawImage(fr.c, -284, -262); else ctx.drawImage(fr.c, -352, -228);
      ctx.restore(); return true;
    }
  };
  const duoPhares = (id, pose, fait) => { C[id].moves.duo = { id: 'duo', duo: 'phares', total: NT.total, keepOnLand: true, noGrav: [0, NT.place + NT.tombe], intang: [0, NT.total - 14], hits: [], kf: [[0, 'castWind'], [NT.place, 'cast'], [NT.total, 'idle']], pose,
    onFrame(me, g, f) { if (f <= NT.place) rejoint(me, g, f, NT.place); else if (f < NT.total - 4) me.vx = me.vy = 0; if (fait) fait(me, g, f); } }; };
  duoPhares('tkn', t => ['duo', t < NT.place + NT.plonge ? 0 : t < NT.place + NT.sort ? 1 : 2], (me, g, f) => {
    if (f === 4) g.fx.dit(me, 'Wesh, monte !');
    if (f !== NT.place) return;
    const m = g.stage.main, d = me.facing;
    g.spawnProj({ owner: me, type: 'mouv', mouv: true, noTrail: true, ghost: true, wave: 9, x: me.x - d * 760, y: m.y, vx: d * 0.001, vy: 0, r: 0, life: 400, hits: 99, color: '#ffc400', color2: '#ffffff', pris: [], tick: picasso, h: coup(0, 0, 0, 0, {}) });
    const p = g.projs[g.projs.length - 1]; for (const v of g.fighters) p.hitCD.set(v.id, 1e9); // elle touche à la main, plus bas
    p.x0 = me.x + d * 110; p.x1 = clamp(d > 0 ? m.x + m.w - 570 : m.x + 570, m.x + 200, m.x + m.w - 200); if ((p.x1 - p.x0) * d < 120) p.x1 = p.x0 + d * 120;
    UT.Audio.play('roar');
  });
  const debout = t => ['idle', Math.floor(t / 7) % UT.Sprites.chars.ngako.anims.idle.length];
  duoPhares('ngako', t => t < NT.place + NT.monte ? debout(t) : ['duo', t < NT.place + NT.pile ? 0 : t < NT.place + NT.choc + 8 ? 1 : 2]);
  function picasso(g, p) {
    const o = p.owner, m = g.stage.main, t = p.t, d = p.dir, vivant = actif(o), b = o.duoP && actif(o.duoP) ? o.duoP : null;
    // la voiture : elle se gare, fonce, puis pile
    if (t <= NT.gare) { const q = 1 - t / NT.gare; p.x = p.x0 - d * 760 * q * q; if (t % 3 === 0) g.fx.dust(p.x - d * 170, m.y, -d, 1); if (t === NT.gare) { UT.Audio.play('crisse'); g.shake(6); } }
    else if (t >= NT.fonce && t <= NT.pile) { const q = (t - NT.fonce) / (NT.pile - NT.fonce); p.x = p.x0 + (p.x1 - p.x0) * Math.pow(q, 1.35); if (t % 3 === 0) g.fx.dust(p.x - d * 180, m.y, -d, 1.3); if (t % 6 === 0) g.shake(6); }
    else if (t > NT.pile && t <= NT.pile + 8) p.x += d * (NT.pile + 9 - t) * 1.2;
    // Nadir plonge dedans ; il en ressort après le choc, appuyé sur sa portière
    if (vivant) {
      if (t === NT.plonge) { o.duoX = o.x; UT.Audio.play('jump'); }
      if (t > NT.plonge && t < NT.dedans) { const q = (t - NT.plonge) / (NT.dedans - NT.plonge); o.x = o.duoX + (p.x - o.duoX) * q; o.y = m.y - Math.sin(q * Math.PI) * 70; }
      else if (t >= NT.dedans && t < NT.sort) { o.x = p.x; o.y = m.y; }
      if (t === NT.sort) { o.x = p.x + d * 40; o.y = m.y; o.grounded = true; g.fx.dust(o.x, m.y, 0, 1); }
      if (t === NT.sort + 16) g.fx.dit(o, 'Une dinguerie !');
    }
    // les ennemis pris au phare, puis sur le capot, puis projetés en avant quand il pile
    if (t === NT.phares) {
      UT.Audio.play('klaxon'); UT.Audio.play('beam'); g.flash = 5; g.shake(10); g.fx.text('PLEINS PHARES !', p.x + d * 60, m.y - 380, '#ffe066', 50);
      for (const v of ennemis(o, g)) { const x = (v.x - p.x) * d; if (x < 60 || x > 980 || v.y < m.y - 330 || !v.canBeHit()) continue; g.hitFighter(o, v, coup(6, 0, 0, 0, { fixed: true, onHit: (a, v, g) => { v.setState('dizzy'); v.dizzyT = 70; v.vx = 0; g.fx.text('ÉBLOUI !', v.x, v.y - 200, '#ffe066'); } }), d, v.x, v.centerY, true); }
    }
    if (t === NT.fonce) { UT.Audio.play('roar'); UT.Audio.play('dash'); g.shake(16); g.fx.shock(p.x - d * 160, m.y, '#ffae00'); }
    if (t >= NT.fonce && t < NT.pile) for (const v of ennemis(o, g)) { const x = (v.x - p.x) * d; if (p.pris.includes(v) || x < -150 || x > 235 || v.y < m.y - 330 || !v.canBeHit()) continue; g.hitFighter(o, v, coup(6, 0, 0, 0, { fixed: true, onHit: (a, v, g) => { attrape(a, v, g, 'BAM !', '#ffae00'); UT.Audio.play('ko'); } }), d, v.x, v.centerY, true); }
    const q = clamp((t - NT.pile) / (NT.choc - NT.pile), 0, 1);
    if (t < NT.choc) tient(g, p, i => { const x = p.x + d * (214 + (i % 2) * 44 + q * 90); return [clamp(x, m.x + 60, m.x + m.w - 60) - p.x, -(26 + (i % 2) * 46 + 150 * Math.sin(q * Math.PI / 2))]; }, 7);
    if (t === NT.pile) { // il pile : où va finir Ngako ?
      UT.Audio.play('crisse'); g.shake(18); g.fx.shock(p.x + d * 150, m.y, '#ffae00'); if (b) g.fx.dit(b, 'Lâche ça !');
      const L = p.x + d * 310, E = p.pris.length ? null : ennemis(o, g).filter(v => (v.x - p.x) * d > 60 && Math.abs(v.x - L) < 420).sort((x, y) => Math.abs(x.x - L) - Math.abs(y.x - L))[0];
      p.cx = clamp(E ? E.x : L, m.x + 80, m.x + m.w - 80); p.cy = E ? clamp(E.centerY, m.y - 420, m.y - 90) : m.y - 220;
    }
    // Ngako : sur le toit, puis catapulté
    if (b && t < NT.tombe) {
      if (t === NT.monte) { b.duoX = b.x; UT.Audio.play('jump'); g.fx.dust(b.x, m.y, 0, 1.2); }
      if (t > NT.monte) { b.vx = b.vy = 0; b.grounded = false; b.facing = d; }
      if (t > NT.monte && t < NT.toit) { const z = (t - NT.monte) / (NT.toit - NT.monte), X = p.x - d * 20; b.x = b.duoX + (X - b.duoX) * z; b.y = m.y - NT.toitH * z - Math.sin(z * Math.PI) * 110; }
      else if (t >= NT.toit && t < NT.pile) { b.x = p.x - d * 20; b.y = m.y - NT.toitH; }
      else if (t >= NT.pile && t < NT.choc) { b.x = p.x - d * 20 + (p.cx - d * 80 - p.x + d * 20) * q; b.y = m.y - NT.toitH - Math.sin(q * Math.PI) * 60 + (p.cy + 50 - m.y + NT.toitH) * q; }
      else if (t >= NT.choc) { const z = (t - NT.choc) / (NT.tombe - NT.choc); b.y = m.y + (p.cy + 50 - m.y) * (1 - z * z); if (t === NT.tombe - 1) { b.y = m.y; b.grounded = true; UT.Audio.play('land'); g.fx.dust(b.x, m.y, 0, 1.5); } }
    }
    if (t > NT.pile && t < NT.choc && t % 2 === 0 && b) g.fx.spark(b.x - d * 40, b.y - 40, t % 4 ? '#ffd23f' : '#18a558', 0.2);
    if (t === NT.choc) {
      g.fx.vfx(o, 'phares-boum', p.cx, p.cy, 860, { life: 38, flip: d }); g.fx.ring(p.cx, p.cy, '#ffd23f', NT.R); g.fx.shock(p.cx, m.y, '#e3182d');
      g.fx.text('TRICOLORE !', p.cx - d * 90, p.cy - 230, '#ffd23f', 54); UT.Audio.play('ko'); UT.Audio.play('beam'); g.shake(38); g.flash = 6;
      souffle(g, { owner: o, pris: p.pris, dir: d, x: p.cx, y: p.cy + 40 }, NT.R, { pris: 27, loin: 23, kb: 610, kg: 7.5, ang: 44 }); p.pris = [];
    }
    if (t === NT.part) g.fx.dust(p.x, m.y, 0, 2);
    if (t > NT.part + 16) p.dead = true;
  }
  Object.assign(UT.VFX.tkn, { 'phares-boum': 'phares-3' });






  const proche = (f, g) => g.fighters.filter(v => v.team !== f.team && !v.out && !(v.respawnT > 0)).sort((p, q) => Math.abs(p.x - f.x) - Math.abs(q.x - f.x))[0];
  function touche(f) {
    const I = UT.Input, m = UT.App.inputMode;
    if (f.ctrl.type !== 'p1' || (UT.App.touchOn && m !== 'pad' && m !== 'kb')) return 'TOY MOUV';
    const v = I.getMap(m === 'pad' ? 'pad' : 'kb1').mouv, x = Array.isArray(v) ? v[0] : v;
    return x === undefined ? 'TOY MOUV' : String(m === 'pad' ? I.padLabel(x) : I.keyLabel(x)).toUpperCase();
  }

})();
