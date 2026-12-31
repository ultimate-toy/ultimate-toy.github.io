// ============================================================
//  ULTIMATE TOY - Toy Mouv : la grande attaque de chaque Toy
//  - une jauge se remplit en donnant des coups (et un peu en en recevant) ;
//  - pleine, elle reste prête jusqu'à ce qu'on s'en serve, au sol ou en l'air ;
//  - au lancement, le combat se fige un instant : portrait du Toy + nom de l'attaque.
//  Pour ajouter un Toy : ses 2 planches dans planches/ (<pre>-toymouv, <pre>-toymouv-fx),
//  puis une entrée dans DEF. Un Toy sans entrée n'a simplement pas de jauge.
// ============================================================
(function () {
  const INK = '#120d1a', GOLD = '#ffd23f';
  const MAX = 100;
  const GAIN_HIT = 0.6, GAIN_HURT = 0.3; // points de jauge par point de dégât donné / reçu
  const CUT_T = 66;                      // durée de l'arrêt sur image au lancement
  const BUG_T = 180;                     // commandes inversées : 3 s
  const SLOW_T = 240;                    // ralenti par le lait : 4 s
  const FROM = new Set(['idle', 'run', 'crouch', 'land', 'air', 'guard', 'taunt', 'wall']);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const H = (f0, f1, x, y, w, h, dmg, kb, kg, ang, extra) => Object.assign({ f: [f0, f1], x, y, w, h, dmg, kb, kg, ang, spe: true, mouv: true, fx: 'none' }, extra);

  // hasard stable (même résultat pour la même graine) : les carrés du décor ne dansent pas à chaque image
  const rnd = seed => () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };

  // ---------------- Elsaho : Erreur de Dev ----------------
  // rayon de code géant ; les ennemis touchés ont leurs commandes inversées ; le décor « bugue »
  const EF = { beam: 34, full: 42, end: 142, total: 162, len: 1150, hx: 96, hy: -96 };
  const elsaho = {
    name: 'Erreur de Dev',
    desc: 'Rayon de code géant. Les ennemis touchés ont leurs commandes inversées pendant 3 secondes.',
    dir: 'assets/Toy/Elsaho/planches/', pre: 'elsaho',
    // couleurs du nom au lancement : haut et bas des lettres, contour, bande, rayures
    col: ['#e6fbff', '#12d2ff', '#0a3cff', '#101c6b', '#0a5cff'],
    deco(ctx, L, t, fs) { // pixels qui sautent autour des lettres
      const r = rnd(7 + Math.floor(t / 5) * 131), u = fs * 0.11;
      for (let i = 0; i < 12; i++) { const l = L[Math.floor(r() * L.length)]; ctx.fillStyle = r() < 0.5 ? '#12e6ff' : '#ffffff'; ctx.fillRect(l.x + (r() - 0.5) * fs * 1.2, (r() - 0.5) * fs * 1.7, u, u); }
    },
    px: 403, // hauteur du Toy au repos dans ses planches (px) : garde la même taille qu'en combat
    ai: (me, dx, dy) => Math.abs(dx) > 90 && Math.abs(dx) < 950 && Math.abs(dy) < 110,
    move: {
      total: EF.total, keepOnLand: true, noGrav: [1, EF.end + 4], intang: [1, EF.end],
      kf: [[0, 'castWind'], [EF.beam, 'cast'], [EF.end, 'cast'], [EF.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -230 }, { f: [11, EF.end + 4], vx: 0, vy: 0 }],
      frame: f => f < 10 ? 0 : f < 20 ? 1 : f < EF.beam ? 2 : f < EF.end + 5 ? 3 + (Math.floor(f / 5) % 2) : 5,
      hits: [
        H(EF.full, EF.end - 8, 580, EF.hy, 1010, 170, 4, 180, 0, 38, { fixed: true, every: 14, tag: 1, onHit: bug }),
        H(EF.end - 7, EF.end - 1, 580, EF.hy, 1010, 180, 12, 560, 7.5, 32, { tag: 2, onHit(a, v, g) { bug(a, v, g); boom(g, a, v); } })
      ],
      onFrame(me, g, f) {
        if (f === EF.beam) UT.Audio.play('proj');
        if (f === EF.full) { UT.Audio.play('beam'); g.shake(16); g.flash = 3; }
        if (f > EF.full && f < EF.end && f % 6 === 0) g.shake(5);
      }
    },
    // derrière les Toys : décor qui bugue, puis le rayon
    back(ctx, f, g) {
      const t = f.moveT;
      if (t < EF.beam || t > EF.end + 6) return;
      const full = t >= EF.full, i = full ? 1 : 0, fr = M.fx('elsaho', i);
      if (!fr) return;
      const a = full ? [0.14, 0.505] : [0.14, 0.59]; // cœur du rayon dans l'image
      const grow = full ? 1 : clamp((t - EF.beam + 2) / 7, 0.2, 1);
      const out = t > EF.end ? 1 - (t - EF.end) / 7 : 1;
      const k = EF.len / fr.w, th = (1 + Math.sin(g.frame * 0.9) * 0.05) * out * (full ? clamp(0.6 + (t - EF.full) / 8, 0.6, 1) : 1);
      ctx.save();
      ctx.translate(f.x + f.facing * EF.hx, f.y + EF.hy);
      ctx.scale(f.facing * k * grow, k * th);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
      ctx.drawImage(fr.c, -fr.w * a[0], -fr.h * a[1], fr.w, fr.h);
      ctx.restore();
    },
    // décor : la scène s'assombrit, des morceaux de l'image glissent, des pixels apparaissent
    scene(ctx, f, g, W, H2) {
      const t = f.moveT;
      if (t > EF.end + 6) return;
      const k = clamp(t / 14, 0, 1) * (t > EF.end ? 1 - (t - EF.end) / 7 : 1);
      ctx.fillStyle = 'rgba(8,10,40,' + (0.5 * k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H2);
      if (t < EF.beam) return;
      const r = rnd(1 + Math.floor(g.frame / 6) * 977 + f.id * 31), u = Math.max(6, Math.round(H2 / 70));
      if (!UT.Screen.mobile) {
        for (let i = 0; i < 6; i++) {
          const w = Math.round(W * (0.08 + r() * 0.2)), h = u * (1 + Math.floor(r() * 4)), x = Math.round(r() * (W - w)), y = Math.round(r() * (H2 - h));
          ctx.drawImage(ctx.canvas, x, y, w, h, x + Math.round((r() - 0.5) * u * 10), y, w, h);
        }
      }
      const cols = ['#12e6ff', '#0a5cff', '#d4f7ff', INK];
      for (let i = 0; i < 26; i++) {
        const s = u * (1 + Math.floor(r() * 3)), x = Math.floor(r() * W / u) * u, y = Math.floor(r() * H2 / u) * u;
        ctx.globalAlpha = 0.75 * k; ctx.fillStyle = cols[Math.floor(r() * 4)]; ctx.fillRect(x, y, s, s);
      }
      ctx.globalAlpha = 1;
    }
  };
  function bug(a, v, g) {
    if (!(v.bugT > 0)) g.fx.text('COMMANDES INVERSÉES !', v.x, v.y - 190, '#8ff3ff');
    v.bugT = BUG_T;
  }
  function boom(g, a, v) {
    g.fx.add({ type: 'mouv', id: a.charId, i: 2, x: v.x, y: v.centerY, size: 380, life: 26, flip: a.facing });
    g.flash = 4; g.shake(20); UT.Audio.play('ko');
  }

  // ---------------- Nasta : Milky Bang ----------------
  // boule de lait géante lancée comme une boule de feu : elle traverse tout, frappe fort et ralentit
  const MB = { go: 78, fin: 112, total: 128, r: 105, y: -78 };
  const nasta = {
    name: 'Milky Bang',
    desc: 'Énorme boule de lait qui traverse l\'arène. Les ennemis touchés sont ralentis pendant 4 secondes.',
    dir: 'assets/Toy/sunday requiem/planches/', pre: 'nasta',
    col: ['#ffffff', '#cfa3ff', '#6a11cb', '#3b0a7a', '#8a2be2'],
    deco(ctx, L, t, fs) { // le lait coule sous les lettres
      L.forEach((l, i) => {
        if (i % 2) return;
        const h = fs * (0.12 + ((i * 7) % 5) * 0.05) * clamp((t - 24) / 22, 0, 1), w = fs * 0.06, y = fs * 0.34;
        if (h < 1) return;
        ctx.beginPath(); ctx.moveTo(l.x - w, y); ctx.lineTo(l.x - w, y + h); ctx.arc(l.x, y + h, w, Math.PI, 0, true); ctx.lineTo(l.x + w, y); ctx.closePath();
        ctx.lineWidth = fs * 0.05; ctx.strokeStyle = '#6a11cb'; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fill();
      });
    },
    px: 402,
    ai: (me, dx, dy) => Math.abs(dx) > 80 && Math.abs(dx) < 900 && Math.abs(dy) < 110,
    move: {
      total: MB.total, keepOnLand: true, noGrav: [1, MB.go + 22], intang: [1, MB.go + 22], hits: [],
      kf: [[0, 'castWind'], [MB.go, 'cast'], [MB.fin - 4, 'cast'], [MB.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -230 }, { f: [11, MB.go + 22], vx: 0, vy: 0 }],
      frame: f => f < 14 ? 0 : f < 26 ? 1 : f < MB.go ? 2 : f < MB.fin ? 3 + (Math.floor(f / 5) % 2) : 5,
      onFrame(me, g, f) {
        if (f === 27) UT.Audio.play('special');
        if (f > 34 && f < MB.go && f % 10 === 0) g.shake(2 + (f - 34) / 9);
        if (f !== MB.go) return;
        g.spawnProj({ owner: me, type: 'mouv', mouv: true, x: me.x + me.facing * 95, y: me.y + MB.y, vx: me.facing * 920, vy: 0,
          r: MB.r, life: 110, hits: 99, color: '#ffffff', color2: me.pal.energy,
          h: H(0, 0, 0, 0, 0, 0, 30, 620, 8, 36, { onHit: milk }) });
        UT.Audio.play('beam'); g.shake(14); g.flash = 3;
      }
    },
    front(ctx, f) { // la boule qui grossit
      const t = f.moveT - 26, fr = M.fx('nasta', 0); if (t < 0 || f.moveT >= MB.go || !fr) return;
      const e = clamp(t / (MB.go - 26), 0, 1), k = MB.r * 5.6 / fr.w * (0.16 + 0.44 * e), w = 1 + Math.sin(t * 0.55) * 0.05, r = fr.w * 0.17;
      ctx.save(); ctx.translate(f.x + f.facing * (52 + r * k), f.y + MB.y); ctx.scale(f.facing * k * w, k / w);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); // sans la traînée : elle n'apparaît qu'au lancer
      for (const [c, l] of [[INK, 11], ['#8a2be2', 6]]) { ctx.lineWidth = l / k; ctx.strokeStyle = c; ctx.stroke(); }
      ctx.clip();
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
      ctx.drawImage(fr.c, -fr.w * 0.81, -fr.h * 0.47, fr.w, fr.h); ctx.restore();
    },
    proj(ctx, p) {
      const i = p.t > 12 ? 1 : 0, fr = M.fx('nasta', i);
      if (!fr) return false;
      const a = i ? [0.77, 0.5] : [0.81, 0.47], k = p.r * 5.6 / fr.w * Math.min(1, 0.6 + p.t / 14), w = 1 + Math.sin(p.t * 0.7) * 0.03;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.scale(p.dir * k * w, k / w);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
      ctx.drawImage(fr.c, -fr.w * a[0], -fr.h * a[1], fr.w, fr.h);
      ctx.restore();
      return true;
    }
  };
  function milk(a, v, g) {
    if (!(v.slowT > 0)) g.fx.text('RALENTI !', v.x, v.y - 190, '#ffffff');
    v.slowT = SLOW_T;
    g.fx.add({ type: 'mouv', id: 'nasta', i: 2, x: v.x, y: v.centerY, size: 360, life: 26, flip: a ? a.facing : 1 });
    g.flash = 4; g.shake(20); UT.Audio.play('splash');
  }

  // ---------------- Banane Avion : La Sully Squad ----------------
  // un portail d'ombre s'ouvre au sol : 6 anciens étudiants en sortent et se battent pour lui pendant 10 s.
  // Ils ont très peu de vie : un vrai coup suffit à en renvoyer un.
  const SQ = { open: 30, total: 86, n: 6, life: 600, hp: 6, h: 116, run: 430, dmg: 3, gap: 55, portal: 128 };
  const banane = {
    name: 'La Sully Squad',
    desc: 'Un portail d\'ombre appelle 6 anciens étudiants de Sully. Ils attaquent les ennemis pendant 10 secondes, mais ont très peu de vie.',
    dir: 'assets/Toy/banane avion/planches/', pre: 'banane-avion', squad: true,
    col: ['#f6dcff', '#b43cff', '#3d0a80', '#1c0b38', '#5316a8'],
    deco(ctx, L, t, fs) { // éclats d'ombre qui montent derrière les lettres
      const r = rnd(91);
      for (let i = 0; i < 14; i++) {
        const l = L[Math.floor(r() * L.length)], ph = (r() + t / 40) % 1, x = l.x + (r() - 0.5) * fs, y = fs * 0.8 - ph * fs * 1.9, h = fs * (0.1 + r() * 0.12) * (1 - ph * 0.5);
        ctx.beginPath(); ctx.moveTo(x, y - h * 1.6); ctx.lineTo(x + h * 0.5, y); ctx.lineTo(x, y + h); ctx.lineTo(x - h * 0.5, y); ctx.closePath();
        ctx.lineWidth = fs * 0.04; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = i % 3 ? '#8a22e6' : '#ff5fd2'; ctx.fill();
      }
    },
    px: 402,
    ai: (me, dx, dy) => Math.abs(dx) < 1000,
    move: {
      total: SQ.total, keepOnLand: true, noGrav: [1, 72], intang: [1, SQ.open + 14],
      kf: [[0, 'castWind'], [SQ.open, 'cast'], [72, 'cast'], [SQ.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -230 }, { f: [11, 72], vx: 0, vy: 0 }],
      frame: f => f < 12 ? 0 : f < 24 ? 1 : f < 46 ? 2 : f < 76 ? 3 + (Math.floor(f / 7) % 2) : 5,
      hits: [H(SQ.open + 4, SQ.open + 10, 0, -70, 300, 200, 8, 420, 3, 55, { away: true, onHit: burst })],
      onFrame(me, g, f) {
        if (f !== SQ.open) return;
        for (const m of g.minions) if (m.owner === me) leave(m, g); // pas deux équipes à la fois
        const mn = g.stage.main;
        addMinion(g, { owner: me, k: -1, x: clamp(me.x, mn.x + 130, mn.x + mn.w - 130), y: mn.y, face: me.facing });
        UT.Audio.play('beam'); g.shake(14); g.flash = 3;
      }
    }
  };
  function burst(a, v, g) { g.fx.add({ type: 'mouv', id: 'banane', i: 2, x: v.x, y: v.centerY, size: 260, life: 20, flip: a ? a.facing : 1 }); }

  // --- les étudiants. k : ligne de la planche (0 à 2), -1 = le portail. st : 0 course, 1 coup, 2 touché
  const HITBOX = H(0, 0, 0, 0, 0, 0, SQ.dmg, 190, 0, 40, { fixed: true, squad: true });
  function addMinion(g, o) {
    g.minions.push(Object.assign({ id: g.minionSeq = (g.minionSeq || 0) + 1, vx: 0, vy: 0, st: 0, t: 0, age: 0, hp: SQ.hp, cd: 20, seen: new Set(), dead: false }, o));
  }
  function leave(m, g) {
    if (m.dead) return;
    m.dead = true;
    if (m.k >= 0) g.fx.add({ type: 'mouv', id: 'banane', i: 3, x: m.x, y: m.y - 50, size: 130, life: 26 });
  }
  function hurt(m, g, dmg, dir) {
    m.hp -= dmg; m.st = 2; m.t = 0; m.vx = dir * 420; m.vy = -430; m.face = -dir;
    g.fx.spark(m.x, m.y - 55, '#c77dff', 0.3); UT.Audio.play('hit', 0.2);
  }
  const foes = (g, o, f) => f !== o && !(g.teams && f.team === o.team);
  function stepMinions(g) {
    if (!g.minions.length) return;
    const mn = g.stage.main, L = mn.x + 24, R = mn.x + mn.w - 24;
    for (const m of g.minions.slice()) {
      const o = m.owner;
      m.age++; m.t++;
      if (m.k < 0) { // portail : un étudiant sort toutes les 13 images
        const q = (m.age - 14) / 13;
        if (q >= 0 && q < SQ.n && Number.isInteger(q)) {
          const side = q % 2 ? -m.face : m.face;
          addMinion(g, { owner: o, k: q % 3, x: m.x + side * 20, y: m.y, face: side, vx: side * SQ.run, vy: -260 - (q % 3) * 90 });
          UT.Audio.play('jump');
        }
        if (m.age >= SQ.portal || o.out) m.dead = true;
        continue;
      }
      if (m.age > SQ.life || o.out) { leave(m, g); continue; }
      const onG = m.y >= mn.y && m.vy >= 0;
      if (m.cd > 0) m.cd--;
      if (m.st === 2) {
        if (m.t > 24) { if (m.hp <= 0) { leave(m, g); continue; } m.st = 0; m.t = 0; }
      } else {
        // cible : l'ennemi le plus proche (chacun garde un petit écart pour ne pas tous se superposer)
        let v = null, bd = 1e9;
        for (const f of g.fighters) {
          if (!foes(g, o, f) || f.out || f.respawnT > 0) continue;
          const d = Math.hypot(f.x - m.x, f.y - m.y);
          if (d < bd) { bd = d; v = f; }
        }
        const off = (m.id % 3) * 16, dx = v ? v.x - m.x : 0, dy = v ? v.y - m.y : 0, ax = Math.abs(dx);
        if (m.st === 1) {
          if (onG) m.vx *= 0.8;
          if (m.t === 9 && v && ax < 105 && Math.abs(dy) < 90 && (dx * m.face > -20) && v.canBeHit() && !(v.squadT > g.frame)) {
            v.squadT = g.frame + SQ.gap; // les coups de l'équipe ne peuvent pas bloquer quelqu'un sur place
            const cnt = v.state === 'attack' && v.move && v.move.counter && v.moveT >= v.move.counter[0] && v.moveT <= v.move.counter[1];
            if (cnt) hurt(m, g, SQ.hp, -m.face); else g.hitFighter(o, v, HITBOX, m.face, v.x - m.face * 20, v.centerY, true);
          }
          if (m.t > 24) { m.st = 0; m.t = 0; m.cd = 45 + (m.id * 17) % 30; }
        } else {
          if (v && ax > 12) m.face = Math.sign(dx);
          const want = !v || ax < 50 + off ? 0 : m.face * SQ.run * (0.9 + (m.id % 4) * 0.06);
          m.vx += clamp(want - m.vx, -60, 60);
          if (v && onG && dy < -100 && ax < 200 && (g.frame + m.id * 11) % 40 === 0) m.vy = -900;
          if (v && m.cd <= 0 && ax < 95 && Math.abs(dy) < 80) { m.st = 1; m.t = 0; }
        }
      }
      // ils s'écartent les uns des autres au lieu de se superposer
      if (m.st !== 2) for (const q of g.minions) {
        if (q === m || q.k < 0 || q.owner !== o || q.dead) continue;
        const d = m.x - q.x;
        if (Math.abs(d) < 44) m.x += (d ? Math.sign(d) : m.id > q.id ? 1 : -1) * 1.3;
      }
      if (!onG || m.vy < 0) m.vy += 2600 / 60;
      m.x = clamp(m.x + m.vx / 60, L, R); m.y += m.vy / 60;
      if (m.y >= mn.y && m.vy >= 0) { m.y = mn.y; m.vy = 0; if (m.st === 2) m.vx *= 0.85; }
      // coups et projectiles adverses
      if (m.st === 2 || m.age < 12) continue;
      const bx = m.x - 26, by = m.y - 100;
      for (const f of g.fighters) {
        if (!foes(g, o, f)) continue;
        const hs = f.activeHits();
        if (hs) for (const hb of hs) {
          const key = 'mn' + m.id + ':' + hb.key;
          if (hb.h.grab || f.hitSet.has(key) || !(hb.x < bx + 52 && hb.x + hb.w > bx && hb.y < by + 100 && hb.y + hb.h2 > by)) continue;
          f.hitSet.add(key); hurt(m, g, hb.h.dmg, Math.sign(m.x - f.x) || f.facing); break;
        }
        if (m.st === 2) break;
      }
      if (m.st !== 2) for (const p of g.projs) {
        if (p.dead || p.inerte || p.t < (p.arme || 0) || p.owner === o || (g.teams && p.team === o.team) || m.seen.has(p)) continue;
        const cx = clamp(p.x, bx, bx + 52), cy = clamp(p.y, by, by + 100);
        if ((cx - p.x) ** 2 + (cy - p.y) ** 2 >= p.r * p.r) continue;
        m.seen.add(p); hurt(m, g, (p.h && p.h.dmg) || SQ.hp, p.dir);
        if (!p.mouv) { if (--p.hitsLeft <= 0) p.pop(g, 1); else p.touche(m, g); }
        break;
      }
    }
    g.minions = g.minions.filter(m => !m.dead);
  }
  function drawMinions(ctx, g) {
    if (!g.minions.length) return;
    const S = sheets.banane;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
    for (const m of g.minions) {
      if (m.k >= 0) continue;
      // portail : une fente, puis grand ouvert, puis il se referme
      const a = m.age, end = SQ.portal - a, open = a >= 9 && end > 9, fr = M.fx('banane', open ? 1 : 0);
      if (!fr) continue;
      const h = open ? 235 : 235 * clamp(Math.min(a, end) / 8, 0.1, 1), k = h / fr.h, w = open ? clamp(Math.min(a - 8, end - 8) / 6, 0.35, 1) * (1 + Math.sin(g.frame * 0.3) * 0.02) : 1;
      ctx.drawImage(fr.c, m.x - fr.w * k * w / 2, m.y + 8 - h, fr.w * k * w, h);
    }
    for (const m of g.minions) {
      if (m.k < 0) continue;
      const i = m.st === 2 ? 3 : m.st === 1 && m.t > 5 ? 2 : m.vy || Math.abs(m.vx) > 60 ? Math.floor((m.age + m.id * 3) / 6) % 2 : 0, fr = S && S.squad && S.squad[m.k * 4 + i];
      if (!fr) continue;
      const left = SQ.life - m.age, k = SQ.h / S.squadH;
      ctx.save();
      if (left < 90 && Math.floor(left / 5) % 2) ctx.globalAlpha = 0.45; // bientôt parti
      ctx.translate(m.x, m.y); ctx.scale(m.face * k * clamp(m.age / 8, 0.3, 1), k * clamp(m.age / 8, 0.3, 1));
      ctx.drawImage(fr.c, -fr.ax, -fr.ay, fr.w, fr.h);
      ctx.restore();
      // petite flèche à la couleur de son chef
      const y = m.y - SQ.h - 8;
      ctx.beginPath(); ctx.moveTo(m.x - 7, y - 9); ctx.lineTo(m.x + 7, y - 9); ctx.lineTo(m.x, y); ctx.closePath();
      ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = m.owner.pcolor; ctx.fill();
    }
  }

  // ---------------- Dadil : Parasite Mouv ----------------
  // une onde infecte toute l'arène : le terrain délire 6 s. Les ennemis touchés sont sonnés 1 s, jouent à l'envers 3 s,
  // puis ralentis et grignotés par un parasite. Dadil, lui, n'est pas gêné.
  const PM = { go: 42, total: 94, life: 360, daze: 60, inverse: 180, tick: 72, dmg: 2.4 };
  const dadil = {
    name: 'Parasite Mouv',
    desc: 'Le terrain devient fou pendant 6 secondes. Les ennemis touchés sont sonnés 1 seconde, puis ralentis et grignotés par un parasite, avec les commandes inversées pendant 3 secondes.',
    dir: 'assets/Toy/dadil/planches/', pre: 'dadil', cutFx: 1,
    col: ['#fff27a', '#ffb800', '#5b12b8', '#2c0a5e', '#7a1fd6'],
    deco(ctx, L, t, fs) { // des parasites sautillent sur les lettres
      const fr = M.fx('dadil', 2);
      if (!fr) return;
      [0.12, 0.5, 0.86].forEach((q, i) => {
        const l = L[Math.floor(q * L.length)], h = Math.abs(Math.sin(t * 0.17 + i * 1.3));
        UT.Sprites.drawVfx(ctx, fr, l.x, -fs * (0.62 + h * 0.3), fs * 0.55, { rot: Math.sin(t * 0.2 + i) * 0.25, flip: i % 2 ? -1 : 1 });
      });
    },
    px: 400,
    ai: (me, dx, dy) => Math.abs(dx) < 1100,
    move: {
      total: PM.total, keepOnLand: true, noGrav: [1, 78], intang: [1, PM.go],
      kf: [[0, 'castWind'], [PM.go, 'cast'], [78, 'cast'], [PM.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -230 }, { f: [11, 78], vx: 0, vy: 0 }],
      frame: f => f < 12 ? 0 : f < 26 ? 1 : f < PM.go ? 2 : f < 82 ? 3 + (Math.floor(f / 8) % 2) : 5,
      hits: [H(PM.go, PM.go + 6, 0, -300, 6000, 3000, 6, 0, 0, 0, { fixed: true, away: true, tag: 1, onHit: infect })],
      onFrame(me, g, f) {
        if (f === 26) UT.Audio.play('special');
        if (f !== PM.go) return;
        g.crazyT = PM.life; UT.Audio.play('beam'); g.shake(16); g.flash = 3;
      }
    },
    // onde en spirale qui part de Dadil
    back(ctx, f, g) {
      const k = (f.moveT - PM.go + 4) / 30, fr = M.fx('dadil', 1);
      if (k > 0 && k < 1 && fr) UT.Sprites.drawVfx(ctx, fr, f.x, f.y - 75, 240 + k * 1500, { rot: k * 2.2, alpha: 1 - k * k });
    }
  };
  function infect(a, v, g) {
    v.paraT = PM.life; v.paraBy = a; v.dizzyT = PM.daze; v.vx = 0;
    v.bugT = PM.daze + PM.inverse; // il a d'abord la seconde où il est sonné, puis 3 s de commandes à l'envers
    v.setState('dizzy');
    g.fx.text('PARASITÉ !', v.x, v.y - 232, '#ffd23f'); g.fx.text('COMMANDES INVERSÉES !', v.x, v.y - 190, '#e2a6ff');
  }
  // à chaque image : le parasite grignote ses victimes
  function stepCrazy(g) {
    stepPoison(g);
    if (g.crazyT > 0) g.crazyT--;
    for (const v of g.fighters) {
      if (!(v.paraT > 0) || v.out || v.respawnT > 0) continue;
      if (v.paraT % PM.tick || v.paraT === PM.life) continue;
      const d = PM.dmg * g.mods.dmg, a = v.paraBy;
      v.damage = Math.min(UT.MAX_HP, v.damage + d * UT.MAX_HP / UT.maxHpOf(v)); v.flashT = 5; v.stats.dmgTaken += d;
      if (a) { a.stats.dmgDealt += d; v.lastHitBy = a; v.lastHitT = g.frame; }
      M.add(v, d * GAIN_HURT);
      g.fx.spark(v.x, v.y - 110, '#c94dff', 0.15); UT.Audio.play('hit', 0.05);
    }
  }
  const crazyK = g => clamp(Math.min((PM.life - g.crazyT) / 16, g.crazyT / 24), 0, 1);
  // le décor ondule et change doucement de couleur (pas de clignotement)
  function crazyScene(ctx, g, W, H2) {
    if (!(g.crazyT > 0)) return;
    const k = crazyK(g), t = g.frame;
    if (!UT.Screen.mobile) {
      const n = 26, h = Math.ceil(H2 / n);
      for (let i = 0; i < n; i++) {
        const dx = Math.round(Math.sin(i * 0.6 + t * 0.09) * W * 0.016 * k);
        if (dx) ctx.drawImage(ctx.canvas, 0, i * h, W, h, dx, i * h, W, h);
      }
    }
    const m = 0.5 + 0.5 * Math.sin(t * 0.045), c = (a, b) => Math.round(a + (b - a) * m);
    ctx.fillStyle = 'rgba(' + c(96, 200) + ',' + c(10, 120) + ',' + c(190, 10) + ',' + (0.3 * k).toFixed(3) + ')';
    ctx.fillRect(0, 0, W, H2);
  }
  function crazyWorld(ctx, g) {
    if (!(g.crazyT > 0)) return;
    const k = crazyK(g), t = g.frame, mn = g.stage.main, sp = M.fx('dadil', 0), pa = M.fx('dadil', 2), D = UT.Sprites.drawVfx;
    if (sp) D(ctx, sp, mn.x + mn.w / 2, mn.y - 330, 620 * (0.4 + 0.6 * k), { rot: t * 0.02, alpha: 0.5 * k });
    if (pa) for (let i = 0; i < 6; i++) {
      const w = t * 0.075 + i * 1.7, hop = Math.abs(Math.sin(w)), way = i % 2 ? -1 : 1;
      const x = mn.x + mn.w * ((((i + 0.5) / 6 + way * t * 0.0006) % 1 + 1) % 1);
      D(ctx, pa, x, mn.y - 34 - hop * (70 + (i % 3) * 45), 84 * k, { flip: way, rot: Math.sin(w * 2) * 0.2, sy: 0.88 + hop * 0.2, alpha: 0.9 });
    }
  }
  // commandes inversées par Dadil : une spirale qui tourne à l'envers, et trois parasites qui courent autour de l'ennemi
  function envers(ctx, f, g) {
    const t = g.frame, a = Math.min(1, f.bugT / 20), sp = M.fx('dadil', 1), pa = M.fx('dadil', 2), D = UT.Sprites.drawVfx;
    if (sp) D(ctx, sp, f.x, f.centerY, 190 + Math.sin(t * 0.12) * 10, { rot: -t * 0.07, alpha: 0.85 * a });
    if (pa) for (let i = 0; i < 3; i++) { const w = -t * 0.06 + i * Math.PI * 2 / 3; D(ctx, pa, f.x + Math.cos(w) * 88, f.centerY + Math.sin(w) * 62, 40, { flip: Math.sin(w) > 0 ? 1 : -1, rot: Math.sin(t * 0.2 + i) * 0.25, alpha: a }); }
  }
  // par-dessus les Toys : étoiles au-dessus d'un ennemi sonné, puis le parasite accroché à lui
  function drawFront(ctx, g) {
    drawBlind(ctx, g);
    for (const f of g.fighters) { const D = M.active(f); if (D && D.front) D.front(ctx, f, g); }
    for (const f of g.fighters) {
      // mort de rire : des « HA ! » partout ; ligoté : le cocon de toile, qui se resserre par à-coups
      if (f.rireT > 0) for (let i = 0; i < 3; i++) {
        const ph = (g.frame / 30 + i * 0.34) % 1, sd = i % 2 ? 1 : -1;
        ha(ctx, f.x + sd * (34 + ph * 34) + (i === 2 ? -10 : 0), f.y - 105 - ph * 55, 27 * Math.min(1, ph * 6, (1 - ph) * 4), sd * 0.2);
      }
      if (f.toileT > 0) {
        const fr = M.fx('toumi', 3), sq = f.flashT > 0 ? 0.86 : 1 + Math.sin(g.frame * 0.5) * 0.02;
        if (fr) UT.Sprites.drawVfx(ctx, fr, f.x, f.y - 40, 92, { sx: 1.12 * sq, sy: 2 - sq });
      }
      // bulles de poison qui montent
      if (f.poisonT > 0 && !f.out && !(f.respawnT > 0)) for (let i = 0; i < 4; i++) {
        const ph = (g.frame / 46 + i * 0.27) % 1;
        puff(ctx, f.x + Math.sin(ph * 5 + i * 2) * 26, f.y - 50 - ph * 95, 9 * Math.min(1, ph * 5, (1 - ph) * 3) * Math.min(1, f.poisonT / 30), f.poisonC ? i % 2 ? '#ff7a6a' : '#d8152f' : i % 2 ? '#c8f500' : '#5ecb12');
      }
      if (f.fimbuT > 0 && f.state === 'dizzy' && !f.out && !(f.respawnT > 0)) stars(ctx, f, g);
      if (!(f.paraT > 0) || f.out || f.respawnT > 0) continue;
      const t = g.frame + f.id * 20, a = Math.min(1, f.paraT / 20);
      if (f.state === 'dizzy') { const fr = M.fx('dadil', 3); if (fr) UT.Sprites.drawVfx(ctx, fr, f.x, f.y - 138, 116, { sx: 1 + Math.sin(t * 0.16) * 0.12, rot: Math.sin(t * 0.1) * 0.12 }); }
      else { const fr = M.fx('dadil', 2); if (fr) UT.Sprites.drawVfx(ctx, fr, f.x - f.facing * 27, f.y - 112 + Math.sin(t * 0.25) * 3, 50, { flip: f.facing, rot: Math.sin(t * 0.18) * 0.2, alpha: a }); }
    }
  }

  // ---------------- Branlyx : Dog Mouv Ultime ----------------
  // il siffle, crie « Gabriella, j'arrive ! » : une meute de chiots déboule, puis un chien doré géant croque tout.
  // Les ennemis touchés sont charmés : ils marchent vers lui pendant 2 s sans pouvoir attaquer.
  const DM = { cry: 28, pups: 50, dog: 104, fin: 138, total: 152, charm: 120, y: -72 };
  const branlyx = {
    name: 'Dog Mouv Ultime',
    desc: 'Une meute de chiots, puis un chien doré géant. Les ennemis touchés sont charmés : ils marchent vers lui pendant 2 secondes.',
    dir: 'assets/Toy/branlyx/planches/', pre: 'branlyx',
    col: ['#fff8c9', '#ffc400', '#6b3200', '#8a1c50', '#c7336f'],
    deco(ctx, L, t, fs) { // petits cœurs qui montent
      const r = rnd(57);
      for (let i = 0; i < 10; i++) {
        const l = L[Math.floor(r() * L.length)], ph = (r() + t / 46) % 1, s = fs * (0.09 + r() * 0.07) * Math.min(1, ph * 5, (1 - ph) * 4);
        heart(ctx, l.x + (r() - 0.5) * fs + Math.sin(ph * 7 + i) * fs * 0.1, fs * 0.7 - ph * fs * 1.7, s);
      }
    },
    px: 400,
    ai: (me, dx, dy) => Math.abs(dx) > 70 && Math.abs(dx) < 900 && Math.abs(dy) < 110,
    move: {
      total: DM.total, keepOnLand: true, noGrav: [1, DM.fin], intang: [1, DM.dog - 26], hits: [],
      kf: [[0, 'castWind'], [DM.pups, 'cast'], [DM.fin, 'cast'], [DM.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -230 }, { f: [11, DM.fin], vx: 0, vy: 0 }],
      frame: f => f < 12 ? 0 : f < DM.cry ? 1 : f < DM.pups ? 2 : f < DM.fin + 2 ? 3 + (Math.floor(f / 6) % 2) : 5,
      onFrame(me, g, f) {
        if (f === 14) UT.Audio.play('whistle');
        if (f === DM.cry) UT.Audio.play('special');
        const dog = f === DM.dog;
        if (f !== DM.pups && !dog) return;
        g.spawnProj({ owner: me, type: 'mouv', mouv: true, noTrail: true, wave: dog ? 1 : 0, x: me.x + me.facing * (dog ? 60 : 90), y: me.y + DM.y, vx: me.facing * (dog ? 980 : 760), vy: 0,
          r: dog ? 130 : 90, life: 120, hits: 99, color: dog ? '#ffe066' : '#ffffff', color2: '#ffc400',
          h: dog ? H(0, 0, 0, 0, 0, 0, 20, 580, 7.5, 34, { onHit: bite }) : H(0, 0, 0, 0, 0, 0, 8, 150, 0, 40, { fixed: true, onHit: charm }) });
        UT.Audio.play('bark', dog); if (dog) UT.Audio.play('beam');
        g.shake(dog ? 18 : 8); if (dog) g.flash = 3;
      }
    },
    proj(ctx, p) {
      const dog = p.wave === 1, fr = M.fx('branlyx', dog ? 1 : 0);
      if (!fr) return false;
      const k = (dog ? 520 : 330) / fr.w * Math.min(1, 0.5 + p.t / 12), hop = dog ? Math.sin(p.t * 0.35) * 6 : -Math.abs(Math.sin(p.t * 0.33)) * 16;
      ctx.save();
      ctx.translate(p.x, p.y + hop); ctx.rotate(p.dir * Math.sin(p.t * 0.33) * (dog ? 0.03 : 0.05)); ctx.scale(p.dir * k, k);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
      ctx.drawImage(fr.c, -fr.w * (dog ? 0.62 : 0.55), -fr.h / 2, fr.w, fr.h);
      ctx.restore();
      return true;
    },
    // empreintes dorées qui apparaissent au sol devant lui
    back(ctx, f, g) {
      const n = Math.floor((f.moveT - DM.pups) / 3), mn = g.stage.main, a = clamp((DM.total - f.moveT) / 14, 0, 1);
      for (let i = 0; i < Math.min(n, 18); i++) {
        const x = f.x + f.facing * (90 + i * 58);
        if (x > mn.x + 20 && x < mn.x + mn.w - 20) paw(ctx, x, mn.y + 14 + (i % 2) * 20, 13, f.facing, a);
      }
    },
    // le cri, dans une bulle de BD
    front(ctx, f) {
      const t = f.moveT - DM.cry;
      if (t < 0 || t > 84) return;
      bubble(ctx, f.x + f.facing * 105, f.y - 212 + Math.sin(t * 0.9) * (t < 24 ? 2 : 0), 'Gabriella, j\'arrive !', pop(t, 84), '#e0266f', -f.facing);
    }
  };
  // taille d'une bulle à l'image t : elle jaillit, puis se referme à la fin
  const pop = (t, end) => Math.max(0.01, t < 7 ? 0.4 + 0.7 * t / 7 : t < 10 ? 1.1 - (t - 7) * 0.033 : t > end - 6 ? (end - t) / 6 : 1);
  // bulle de BD ; s = côté de la pointe (1 à droite, -1 à gauche)
  function bubble(ctx, x, y, txt, k, color, s) {
    ctx.save();
    ctx.translate(x, y); ctx.scale(k, k); ctx.rotate(-0.04);
    ctx.font = '900 27px "Lilita One", "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const w = ctx.measureText(txt).width / 2 + 22, h = 27;
    const shape = () => {
      ctx.beginPath(); ctx.moveTo(-w + 14, -h); ctx.lineTo(w - 14, -h); ctx.quadraticCurveTo(w, -h, w, 0); ctx.quadraticCurveTo(w, h, w - 14, h);
      if (s > 0) { ctx.lineTo(74, h); ctx.lineTo(86, h + 30); ctx.lineTo(46, h); }
      else { ctx.lineTo(-46, h); ctx.lineTo(-86, h + 30); ctx.lineTo(-74, h); }
      ctx.lineTo(-w + 14, h); ctx.quadraticCurveTo(-w, h, -w, 0); ctx.quadraticCurveTo(-w, -h, -w + 14, -h); ctx.closePath();
    };
    ctx.lineJoin = 'round';
    ctx.translate(4, 5); shape(); ctx.fillStyle = INK; ctx.fill(); ctx.translate(-4, -5);
    shape(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = color; ctx.fillText(txt, 0, 1);
    ctx.restore();
  }
  function heart(ctx, x, y, s) {
    if (s <= 0) return;
    ctx.beginPath(); ctx.moveTo(x, y + s); ctx.bezierCurveTo(x - s * 2, y - s * 0.3, x - s * 0.9, y - s * 1.5, x, y - s * 0.5); ctx.bezierCurveTo(x + s * 0.9, y - s * 1.5, x + s * 2, y - s * 0.3, x, y + s); ctx.closePath();
    ctx.lineWidth = s * 0.45; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#ff3d94'; ctx.fill();
  }
  function paw(ctx, x, y, s, dir, a) {
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(dir, 0.6);
    const dots = [[0, 0, 1], [0.55, -1.25, 0.42], [1.25, -0.5, 0.42], [1.25, 0.5, 0.42], [0.55, 1.25, 0.42]];
    for (const [c, e] of [['#5a2c00', 3], ['#ffc400', 0]]) { ctx.fillStyle = c; for (const [u, v, r] of dots) { ctx.beginPath(); ctx.arc(u * s, v * s, r * s * 0.85 + e, 0, 7); ctx.fill(); } }
    ctx.restore();
  }
  function charm(a, v, g) {
    if (!(v.charmT > 0)) g.fx.text('CHARMÉ !', v.x, v.y - 190, '#ff7ab8');
    v.charmT = DM.charm; v.charmBy = a;
  }
  function bite(a, v, g) {
    charm(a, v, g);
    g.fx.add({ type: 'mouv', id: 'branlyx', i: 2, x: v.x, y: v.centerY, size: 330, life: 26 });
    g.flash = 4; g.shake(20); UT.Audio.play('ko');
  }

  // ---------------- Unity Legendary (MTN) : L'Art du King of Pigeons ----------------
  // il crie « Je suis le King of Pigeons ! » : une pluie de pigeons s'abat sur toute l'arène,
  // puis Bellingham, le pigeon royal, plonge sur l'ennemi le plus proche et éjecte tout le monde autour de lui.
  const KP = { cry: 14, rain: 40, hit: 52, gap: 12, waves: 7, dive: 122, end: 158, total: 172, fall: 24, zone: 560 };
  const mtn = {
    name: 'L\'Art du King of Pigeons',
    desc: 'Une pluie de pigeons s\'abat sur toute l\'arène, puis Bellingham, le pigeon royal, plonge sur l\'ennemi le plus proche et éjecte tous ceux qui sont autour.',
    dir: 'assets/Toy/unity legendaire/planches/', pre: 'mtn-unity', fxKind: 'pigeons-fx', // 0 Bellingham plonge, 1 il a atterri, 2 impact, 3 pigeon de la pluie
    col: ['#fff3b0', '#ffc21f', '#8f0f33', '#0b2a8f', '#8f1238'],
    deco(ctx, L, t, fs) { // plumes qui tombent
      const r = rnd(33);
      for (let i = 0; i < 12; i++) {
        const l = L[Math.floor(r() * L.length)], ph = (r() + t / 60) % 1;
        feather(ctx, l.x + (r() - 0.5) * fs * 1.6 + Math.sin(ph * 8 + i) * fs * 0.16, -fs * 1.2 + ph * fs * 2.6, fs * (0.13 + r() * 0.07) * Math.min(1, ph * 6, (1 - ph) * 5), Math.sin(ph * 8 + i) * 0.8 + 0.5, i);
      }
    },
    px: 400,
    ai: (me, dx, dy) => Math.abs(dx) < 1200,
    move: {
      total: KP.total, keepOnLand: true, noGrav: [1, KP.end], intang: [1, KP.end], hits: [],
      kf: [[0, 'castWind'], [KP.cry, 'cast'], [KP.end, 'cast'], [KP.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -230 }, { f: [11, KP.end], vx: 0, vy: 0 }],
      frame: f => f < KP.cry - 2 ? 0 : f < KP.dive + 6 ? 1 : 5,
      onFrame(me, g, f) {
        if (f === KP.cry) { UT.Audio.play('special'); g.shake(8); }
        if (f === KP.rain - 6) UT.Audio.play('whistle');
        const n = (f - KP.hit) / KP.gap;
        if (n >= 0 && n < KP.waves && n % 1 === 0) { // un pigeon par ennemi à chaque vague
          UT.Audio.play('proj'); g.shake(4);
          for (const v of prey(me, g)) if (v.canBeHit()) g.hitFighter(me, v, H(0, 0, 0, 0, 0, 0, 1.5, 90, 0, 80, { fixed: true }), me.facing, v.x, v.centerY - 20, true);
        }
        if (f === KP.dive) {
          const m = g.stage.main, T = prey(me, g).sort((p, q) => Math.abs(p.x - me.x) - Math.abs(q.x - me.x))[0];
          g.spawnProj({ owner: me, type: 'mouv', mouv: true, ghost: true, noTrail: true, wave: 1, x: clamp(T ? T.x : me.x + me.facing * 260, m.x + 90, m.x + m.w - 90), y: m.y - 130 - 40 * KP.fall, vx: 0, vy: 2400, r: 0, life: 90, hits: 99, color: '#ffd23f', color2: '#ffffff', tick: dive });
          UT.Audio.play('beam');
        }
      }
    },
    // le ciel s'assombrit : la nuée passe devant le décor
    scene(ctx, f, g, W, H2) {
      const t = f.moveT, k = clamp((t - 8) / 20, 0, 1) * clamp((KP.total - t) / 14, 0, 1), fr = UT.Sprites.vfx('mtn', 1);
      if (k <= 0) return;
      ctx.fillStyle = 'rgba(16,12,40,' + (0.45 * k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H2);
      if (!fr) return;
      const r = rnd(41);
      for (let i = 0; i < 34; i++) {
        const y = H2 * (0.03 + r() * 0.4), s = H2 * (0.05 + r() * 0.05), v = 0.013 + r() * 0.008, q = (t - KP.cry - r() * 78) * v;
        if (q > 0 && q < 1) UT.Sprites.drawVfx(ctx, fr, (f.facing > 0 ? q * 1.2 - 0.1 : 1.1 - q * 1.2) * W, y + Math.sin(t * 0.12 + i) * s * 0.3, s, { flip: f.facing, sy: 0.6 + 0.4 * Math.abs(Math.sin(t * 0.4 + i)), alpha: 0.9 * k });
      }
    },
    back(ctx, f, g) { rain(ctx, f, g, 0); },
    front(ctx, f, g) {
      rain(ctx, f, g, 1);
      // celui qui vise chaque ennemi : il arrive pile au moment du coup
      const t = f.moveT;
      for (const v of prey(f, g)) for (let n = 0; n < KP.waves; n++) {
        const q = t - (KP.hit + n * KP.gap), x = v.x, y = v.centerY - 20;
        if (q > -20 && q <= 0) pigeon(ctx, x + q * 14 * f.facing, y + q * 36, 100, f.facing, t + n);
        else if (q > 0 && q < 14) feathers(ctx, x, y, q / 14, n + v.id * 9, 46, 5);
      }
      const c = t - KP.cry;
      if (c >= 0 && c < 74) bubble(ctx, f.x + f.facing * 60, f.y - 216 + Math.sin(c * 0.9) * (c < 24 ? 2 : 0), 'Je suis le King of Pigeons !', pop(c, 74), '#8f0f33', -f.facing);
    },
    // Bellingham : 1 il plonge, 2 il a atterri
    proj(ctx, p) {
      if (p.wave !== 2) {
        spikes(ctx, p.x, p.y - 130, 1);
        bellingham(ctx, p.x, p.y, 460, p.dir, false, p.t);
      } else {
        const k = clamp(p.t / 6, 0, 1), out = clamp((p.life - p.t) / 10, 0, 1);
        const ex = M.fx('mtn', 2); // l'explosion derrière lui, pour qu'on le voie bien
        ctx.save(); ctx.globalAlpha = out;
        if (ex) UT.Sprites.drawVfx(ctx, ex, p.x, p.y - 40, 960 * (0.55 + 0.45 * k));
        bellingham(ctx, p.x, p.y + 142 - (1 - out) * 90, 500 * (1.16 - 0.16 * k), p.dir, true);
        ctx.restore();
        feathers(ctx, p.x, p.y, p.t / 40, 5, 330, 22);
      }
      return true;
    }
  };
  // ennemis encore en jeu
  const prey = (f, g) => g.fighters.filter(v => v !== f && !v.out && !(v.respawnT > 0) && !(g.teams && v.team === f.team));
  // Bellingham touche le sol : tout le monde autour est éjecté
  function dive(g, p) {
    const m = g.stage.main;
    if (p.wave !== 1 || p.y < m.y - 170) return;
    p.wave = 2; p.vy = 0; p.y = m.y - 130; p.t = 0; p.life = 40;
    UT.Audio.play('ko'); g.shake(26); g.flash = 4;
    let touche = false;
    for (const v of prey(p.owner, g)) {
      const dx = v.x - p.x;
      if (Math.abs(dx) > KP.zone || v.centerY < m.y - 460 || v.centerY > m.y + 60 || !v.canBeHit()) continue;
      const res = g.hitFighter(p.owner, v, H(0, 0, 0, 0, 0, 0, 15, 640, 8.5, 48), Math.sign(dx) || p.dir, v.x, v.centerY, true);
      if (res === 'hit') touche = true;
    }
    if (touche) g.fx.text('BELLINGHAM !', p.x, m.y - 430, '#ffd23f'); // une seule fois, au-dessus de sa couronne
  }
  // la pluie : chaque pigeon tombe une fois, en biais ; couche 0 derrière les Toys, 1 devant
  function rain(ctx, f, g, layer) {
    const t = f.moveT - KP.rain, m = g.stage.main, D = 26, N = 140, d = f.facing;
    if (t < 0) return;
    const r = rnd(97 + f.id * 13);
    for (let i = 0; i < N; i++) {
      const at = i / N * (KP.dive - KP.rain) + r() * 4, x = m.x - 130 + r() * (m.w + 260), s = 74 + r() * 34, q = t - at;
      if (i % 2 !== layer || q < 0) continue;
      const on = x > m.x + 8 && x < m.x + m.w - 8, y = m.y - 26 + (layer ? 10 : -8);
      if (q < D || (!on && q < D + 12)) pigeon(ctx, x - d * (D - q) * 14, y - (D - q) * 36, s, d, t + i * 3);
      else if (on && q < D + 15) feathers(ctx, x, y, (q - D) / 15, i, 40, 4);
    }
  }
  // un pigeon qui pique vers le sol
  function pigeon(ctx, x, y, s, d, t) {
    const fr = M.fx('mtn', 3);
    if (fr) UT.Sprites.drawVfx(ctx, fr, x, y, s, { flip: d, rot: d * 0.85, sy: 0.74 + 0.26 * Math.abs(Math.sin(t * 0.5)) });
  }
  // (x, y) : son centre quand il plonge, ses pattes quand il a atterri
  function bellingham(ctx, x, y, s, d, landed, t) {
    const fr = M.fx('mtn', landed ? 1 : 0);
    if (fr) UT.Sprites.drawVfx(ctx, fr, x, y, s, landed ? { flip: d, bottom: true } : { flip: d, rot: d * 0.8, sy: 1 + Math.sin(t * 0.9) * 0.05 });
  }
  // traits de vitesse dorés au-dessus de lui
  function spikes(ctx, x, y) {
    ctx.save(); ctx.lineJoin = 'round';
    for (const [dx, w, h] of [[-120, 20, 300], [-50, 34, 470], [40, 30, 420], [112, 18, 280]]) {
      ctx.beginPath(); ctx.moveTo(x + dx - w, y); ctx.lineTo(x + dx, y - h); ctx.lineTo(x + dx + w, y); ctx.closePath();
      ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = w > 25 ? '#ffd23f' : '#ff8a1f'; ctx.fill();
    }
    ctx.restore();
  }
  function feather(ctx, x, y, s, rot, i) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(-s * 0.2, -s * 0.75, s, -s * 0.1); ctx.quadraticCurveTo(0, s * 0.6, -s, 0); ctx.closePath();
    ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.32; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = ['#a9a4b8', '#6d6a80', '#ffffff'][i % 3]; ctx.fill();
    ctx.restore();
  }
  // plumes qui s'envolent à l'impact ; k de 0 à 1
  function feathers(ctx, x, y, k, seed, size, n) {
    if (k >= 1) return;
    const r = rnd(seed * 31 + 7), e = 1 - (1 - k) * (1 - k);
    for (let i = 0; i < n; i++) {
      const b = -Math.PI * (0.05 + 0.9 * r()), v = size * (0.6 + r() * 0.8);
      feather(ctx, x + Math.cos(b) * v * e, y + Math.sin(b) * v * e + k * k * size * 0.5, (9 + r() * 7) * Math.min(1, (1 - k) * 2.5), r() * 6 + k * 4, i);
    }
  }

  // ---------------- Manoxlababy : Fimbu ----------------
  // coup de fouet d'énergie : l'ennemi est assommé 2 s. Si le coup touche, petite danse et tout le terrain crie.
  // Si le coup rate (ou s'il est bloqué), pas de danse : il se remet tout de suite en garde.
  const FB = { wind: 30, hit: 42, out: 58, end: 154, total: 164, stun: 120 };
  const DANCE = []; // petits sauts en rythme
  for (let f = FB.out; f < FB.end; f += 12) DANCE.push({ f: [f, f + 5], vx: 0, vy: -170 }, { f: [f + 6, f + 11], vx: 0, vy: 170 });
  const yohan = {
    name: 'Fimbu',
    desc: 'Un énorme coup de fouet d\'énergie qui assomme pendant 2 secondes. S\'il touche, petite danse congolaise et tout le terrain crie « Allez, Fimbu ! ».',
    dir: 'assets/Toy/manoxlababy/planches/', pre: 'manoxlababy',
    col: ['#ffffff', '#19c8ff', '#0a1030', '#b81226', '#f0b400'],
    deco(ctx, L, t, fs) { // notes de musique qui sautent en rythme
      [0.05, 0.3, 0.55, 0.8, 1].forEach((q, i) => {
        const l = L[Math.min(L.length - 1, Math.floor(q * L.length))], h = Math.abs(Math.sin(t * 0.2 + i * 1.1));
        note(ctx, l.x + fs * 0.1, -fs * (0.72 + h * 0.3), fs * 0.2, i % 2 ? '#ffd000' : '#19c8ff', Math.sin(t * 0.2 + i) * 0.3);
      });
    },
    px: 400,
    ai: (me, dx, dy) => Math.abs(dx) > 40 && Math.abs(dx) < 540 && Math.abs(dy) < 85,
    move: {
      total: FB.total, keepOnLand: true, noGrav: [1, FB.end], intang: [1, FB.hit + 8],
      kf: [[0, 'castWind'], [FB.hit, 'cast'], [FB.end, 'cast'], [FB.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -170 }, { f: [11, FB.out - 1], vx: 0, vy: 0 }].concat(DANCE),
      frame: f => f < 14 ? 0 : f < FB.hit - 3 ? 1 : f < FB.out ? 2 : f < FB.end ? 3 + (Math.floor((f - FB.out) / 12) % 2) : 5,
      hits: [H(FB.hit, FB.hit + 8, 315, -72, 570, 170, 25, 200, 0, 55, { fixed: true, tag: 1, onHit: stun })],
      onFrame(me, g, f) {
        if (f === 1) me.fimbuOk = false;
        if (f === 14) UT.Audio.play('special');
        if (f === FB.hit) { UT.Audio.play('whip'); g.shake(14); g.flash = 3; }
        if (f === FB.out) { if (me.fimbuOk) UT.Audio.play('cheer'); else me.moveT = FB.end - 1; }
        if (f >= FB.out && f < FB.end && me.fimbuOk && (f - FB.out) % 6 === 0) UT.Audio.play('drum', (f - FB.out) % 12 === 0);
      }
    },
    // le public debout derrière les Toys, avec ses drapeaux
    back(ctx, f, g) {
      if (f.moveT >= FB.wind && f.moveT < FB.hit) whip(ctx, f, 0, clamp((f.moveT - FB.wind) / 8, 0, 1), 330, -20, -66, 0.1, 0.77, -0.9 + 0.9 * clamp((f.moveT - FB.wind) / 12, 0, 1), 1); // le fouet s'arme derrière lui
      const t = f.moveT - FB.out, fr = M.fx('yohan', 3);
      if (t < 0 || f.moveT >= FB.end || !fr || g.fighters.some(o => o !== f && o.id < f.id && o.charId === 'yohan' && M.active(o) && o.moveT >= FB.out)) return;
      const k = Math.min(1, t / 8, (FB.end - f.moveT) / 8), mn = g.stage.main, n = Math.max(2, Math.round(mn.w / 285)), w = mn.w / n * 1.06, s = w / fr.w;
      ctx.save();
      ctx.beginPath(); ctx.rect(mn.x - 30, mn.y - 700, mn.w + 60, 702); ctx.clip(); // la foule sort de derrière le sol
      for (let i = 0; i < n; i++) {
        const hop = Math.abs(Math.sin(t * 0.26 + i * 0.9)) * 16;
        ctx.save();
        ctx.translate(mn.x + (i + 0.5) * mn.w / n, mn.y + 18 - hop + (1 - k) * fr.h * s); ctx.scale(i % 2 ? -s : s, s);
        ctx.drawImage(fr.c, -fr.w / 2, -fr.h, fr.w, fr.h);
        ctx.restore();
      }
      ctx.restore();
    },
    front(ctx, f, g) {
      const t = f.moveT;
      // le fouet
      if (t >= FB.hit && t < FB.out) whip(ctx, f, 1, Math.min(1, 0.55 + (t - FB.hit) * 0.2), 590, 40, -52, 0.07, 0.56, Math.sin((t - FB.hit) * 0.9) * 0.02, clamp((FB.out - t) / 6, 0, 1));
      // le cri du public
      if (t >= FB.out + 4 && t < FB.end) {
        const mn = g.stage.main;
        [[-300, -250, 0], [300, -262, 7], [0, -345, 14]].forEach(([dx, dy, d]) => {
          const q = t - FB.out - 4 - d;
          if (q > 0) bubble(ctx, clamp(f.x + dx, mn.x + 130, mn.x + mn.w - 130), mn.y + dy + Math.sin(t * 0.52 + d) * 4, 'Allez, Fimbu !', pop(q, FB.end - FB.out - 4 - d), dx > 0 ? '#0a74d8' : dx < 0 ? '#d4142a' : '#120d1a', dx > 0 ? -1 : 1);
        });
      }
    }
  };
  function whip(ctx, f, i, grow, w, ox, oy, ax, ay, rot, a, id) {
    const fr = M.fx(id || 'yohan', i);
    if (!fr) return;
    const k = w / fr.w;
    ctx.save();
    ctx.globalAlpha = a; ctx.translate(f.x + f.facing * ox, f.y + oy); ctx.scale(f.facing * k * grow, k * (0.6 + 0.4 * grow)); ctx.rotate(rot);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
    ctx.drawImage(fr.c, -fr.w * ax, -fr.h * ay, fr.w, fr.h);
    ctx.restore();
  }
  function stun(a, v, g) {
    if (a) a.fimbuOk = true;
    const m = g.stage.main;
    g.fx.add({ type: 'mouv', id: 'yohan', i: 2, x: v.x, y: v.centerY, size: 300, life: 26 });
    g.flash = 4; g.shake(20); UT.Audio.play('ko');
    // hors du terrain, on ne l'assomme pas : il perdrait une vie sans rien pouvoir faire
    if (v.x < m.x || v.x > m.x + m.w || v.y > m.y + 5) return;
    v.dizzyT = v.fimbuT = FB.stun; v.setState('dizzy');
    g.fx.text('ASSOMMÉ !', v.x, v.y - 190, '#19c8ff');
  }
  function note(ctx, x, y, s, c, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.ellipse(-s * 0.25, s * 0.7, s * 0.42, s * 0.32, -0.3, 0, 7);
    ctx.rect(s * 0.02, -s, s * 0.17, s * 1.65);
    ctx.moveTo(s * 0.02, -s); ctx.lineTo(s * 0.8, -s * 0.62); ctx.lineTo(s * 0.8, -s * 0.15); ctx.lineTo(s * 0.02, -s * 0.5); ctx.closePath();
    ctx.lineWidth = s * 0.34; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = c; ctx.fill(); ctx.restore();
  }
  // étoiles de BD qui tournent au-dessus d'un ennemi assommé
  function stars(ctx, f, g) {
    for (let i = 0; i < 4; i++) {
      const w = g.frame * 0.09 + i * Math.PI / 2, s = 10 + Math.sin(w) * 3, x = f.x + Math.cos(w) * 42, y = f.y - 142 + Math.sin(w) * 11;
      ctx.beginPath();
      for (let j = 0; j < 10; j++) { const r = j % 2 ? s * 0.45 : s, b = j * Math.PI / 5 - Math.PI / 2 + w; ctx.lineTo(x + Math.cos(b) * r, y + Math.sin(b) * r); }
      ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = i % 2 ? '#19c8ff' : '#ffd000'; ctx.fill();
    }
  }

  // ---------------- Bena : Aky Lutteur ----------------
  // il plonge et attrape un ennemi (la garde ne sert à rien), puis lui donne trois leçons de lutte :
  // projection, souplex, écrasement du ciel. La dernière fait une onde de choc qui repousse les autres.
  const AK = { go: 22, miss: 50, grab: 52, s1: 73, s2: 102, up: 114, dive: 127, land: 144, end: 150, total: 170 };
  // chemin de l'ennemi tenu : [image, x devant Bena, y, rotation]
  const HOLD = [[52, 46, 0, 0], [58, 44, -14, 0], [66, 8, -118, 90], [69, 8, -124, 90], [73, 74, 30, 90], [80, 72, 30, 90], [88, 40, -14, 0], [92, 34, -60, -60], [97, -6, -128, -120], [102, -76, 24, -180], [108, -74, 24, -180], [116, 4, -112, -270], [140, 8, -112, -270], [144, 40, 30, -270]];
  function holdAt(f) {
    let i = 0;
    while (i < HOLD.length - 2 && HOLD[i + 1][0] <= f) i++;
    const a = HOLD[i], b = HOLD[i + 1], k = clamp((f - a[0]) / (b[0] - a[0]), 0, 1);
    return [1, 2, 3].map(j => a[j] + (b[j] - a[j]) * k);
  }
  const bena = {
    name: 'Aky Lutteur',
    desc: 'Il attrape un ennemi, même en garde, et enchaîne trois prises de lutte. La dernière fait une onde de choc qui repousse les autres.',
    dir: 'assets/Toy/bena/planches/', pre: 'bena',
    col: ['#fff6cf', '#ffae00', '#2b0d04', '#241a20', '#ff6a00'],
    deco(ctx, L, t, fs) { // éclairs qui claquent autour des lettres
      const r = rnd(91);
      for (let i = 0; i < 7; i++) {
        const l = L[Math.floor(r() * L.length)], ph = (r() + t / 40) % 1, up = i % 2 ? -1 : 1;
        if (ph < 0.5) bolt(ctx, l.x + (r() - 0.5) * fs, up * fs * 0.72, fs * 0.2 * Math.min(1, ph * 8, (0.5 - ph) * 8), i % 3 ? '#ffd000' : '#ff7a00', up * 0.5 + r());
      }
    },
    px: 400,
    ai: (me, dx, dy) => Math.abs(dx) > 30 && Math.abs(dx) < 430 && Math.abs(dy) < 80,
    move: {
      total: AK.total, keepOnLand: true, noGrav: [1, AK.land - 1], intang: [1, AK.end],
      kf: [[0, 'castWind'], [AK.go, 'cast'], [AK.end, 'cast'], [AK.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -60 }, { f: [11, AK.go - 1], vx: 0, vy: 0 }, { f: [AK.go, AK.miss], vx: 900, vy: 0 }, { f: [AK.miss + 1, AK.up - 1], vx: 0, vy: 0 },
        { f: [AK.up, AK.dive - 1], vx: 0, vy: -950 }, { f: [AK.dive, AK.land - 1], vx: 0, vy: 1900 }],
      frame: f => f < 18 ? 0 : f < 58 ? 1 : f < 70 ? 2 : f < 82 ? 4 : f < 89 ? 1 : f < 107 ? 3 : f < AK.up ? 1 : f < 128 ? 2 : f < AK.end + 2 ? 4 : 5,
      hits: [H(AK.go, AK.miss, 45, -58, 100, 120, 3, 0, 0, 0, { fixed: true, noGuard: true, tag: 1, onHit: clinch })],
      onFrame(me, g, f) {
        const m = g.stage.main, v = me.grabbed;
        if (f === AK.go) UT.Audio.play('dash');
        if (f < AK.grab) {
          if (f === 1 && v) me.grabbed = null;
          // raté : il s'arrête au bord du terrain, ou au bout de son élan
          if (f >= AK.go && !v && (f >= AK.miss || (me.facing > 0 ? me.x > m.x + m.w - 60 : me.x < m.x + 60))) { me.moveT = AK.end; me.vx = 0; }
          return;
        }
        if (f >= AK.end) return;
        if (!v || v.grabbedBy !== me) { if (f < AK.land) { me.grabbed = null; me.moveT = AK.end; } return; }
        const [hx, hy, r] = holdAt(f);
        v.x = me.x + me.facing * hx; v.y = me.y + hy; v.holdR = r * me.facing; v.facing = -me.facing; v.vx = v.vy = 0; v.grounded = false;
        if (f === AK.s1) slam(me, v, g, 1, 8);
        else if (f === AK.s2) slam(me, v, g, 2, 9);
        else if (f === AK.up) UT.Audio.play('jump');
        else if (f >= AK.dive && f < AK.land) {
          // il descend jusqu'à toucher le sol (jamais dans le vide)
          if (f === AK.dive) me.akyT = 0;
          if (me.grounded || me.x < m.x || me.x > m.x + m.w || me.akyT++ > 60) me.moveT = AK.land - 1;
          else if (f > AK.dive + 6) me.moveT = AK.dive + 6;
        } else if (f === AK.land) {
          me.grabbed = null; v.grabbedBy = null; v.y = Math.min(me.y, v.y); v.setState('air');
          g.hitFighter(me, v, H(0, 0, 0, 0, 0, 0, 13, 560, 7.5, 58), me.facing, v.x, v.y - 30, false);
          g.fx.add({ type: 'mouv', id: 'bena', i: 1, x: me.x + me.facing * 30, y: me.y - 128, size: 560, life: 34 });
          g.fx.text('LEÇON 3 !', v.x, me.y - 240, '#ff7a00');
          UT.Audio.play('ko'); UT.Audio.play('beam'); g.shake(28); g.flash = 4;
          for (const o of g.fighters) {
            if (o === me || o === v || !o.canBeHit() || (g.teams && o.team === me.team)) continue;
            const dx = o.x - me.x;
            if (Math.abs(dx) < 340 && Math.abs(o.y - me.y) < 190) g.hitFighter(me, o, H(0, 0, 0, 0, 0, 0, 8, 620, 4, 40), Math.sign(dx) || 1, o.x, o.centerY, false);
          }
        }
      }
    },
    back(ctx, f, g) {
      const t = f.moveT, D = UT.Sprites.drawVfx, ring = M.fx('bena', 0), cr = M.fx('bena', 3);
      // tourbillon pendant les prises
      const a = t < AK.grab ? 0 : t < AK.s1 ? clamp((t - AK.grab) / 6, 0, 1) : t >= 88 && t < AK.s2 ? clamp((t - 88) / 5, 0, 1) : t >= AK.up && t < AK.land ? clamp((t - AK.up) / 5, 0, 1) : 0;
      if (ring && a) D(ctx, ring, f.x, f.y - 76, 300 * (0.6 + 0.4 * a), { rot: t * 0.22 * f.facing, flip: f.facing, alpha: a });
      // le sol se fend sous l'impact
      if (cr && t >= AK.land) { const k = Math.min(1, (t - AK.land) / 6); D(ctx, cr, f.x, f.y + 6, 640 * (0.4 + 0.6 * k), { alpha: clamp((AK.total - t) / 12, 0, 1) }); }
    }
  };
  function clinch(a, v, g) {
    if (!a || a.grabbed) return;
    if (v.grabbedBy) v.grabbedBy.grabbed = null;
    a.grabbed = v; v.grabbedBy = a; v.move = null; v.vx = v.vy = 0; v.setState('grabbed');
    a.moveT = AK.grab; a.vx = 0;
    g.fx.text('ATTRAPÉ !', v.x, v.y - 190, '#ffd000');
  }
  function slam(a, v, g, n, dmg) {
    g.hitFighter(a, v, H(0, 0, 0, 0, 0, 0, dmg, 0, 0, 0, { fixed: true }), a.facing, v.x, v.y - 40, false);
    v.vx = v.vy = 0; v.setState('grabbed'); v.grabbedBy = a; a.grabbed = v; // il ne le lâche pas
    g.fx.add({ type: 'mouv', id: 'bena', i: 2, x: v.x, y: v.y - 60, size: 280, life: 20 });
    g.fx.text('LEÇON ' + n, v.x, v.y - 190, n > 1 ? '#ffae00' : '#ffd000');
    g.fx.dust(v.x, a.y, 0); g.shake(12 + n * 3); UT.Audio.play('drum', true);
  }
  function bolt(ctx, x, y, s, c, rot) {
    if (s <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.beginPath(); [[-0.1, -1.4], [0.75, -1.4], [0.25, -0.35], [0.8, -0.35], [-0.5, 1.5], [-0.1, 0.2], [-0.65, 0.2]].forEach(p => ctx.lineTo(p[0] * s, p[1] * s)); ctx.closePath();
    ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.5; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = c; ctx.fill(); ctx.restore();
  }

  // ---------------- Tyzus : LE JETON EXISTE ----------------
  // le jeton géant se lève dans le ciel : toute l'arène est aveuglée 3 s, puis un rayon tombe sur chaque ennemi
  const TZ = { sky: 22, flash: 50, ray: 88, gap: 9, end: 126, total: 138, blind: 180 };
  const tyzus = {
    name: 'LE JETON EXISTE',
    desc: 'Le jeton géant aveugle tous les ennemis pendant 3 secondes, puis un rayon de lumière tombe sur chacun.',
    dir: 'assets/Toy/tyzus/planches/', pre: 'tyzus', cutFx: 1,
    col: ['#fffbe0', '#ffc21f', '#1d0b38', '#4b1a94', '#7332cf'],
    deco(ctx, L, t, fs) { // étincelles à 4 branches
      const r = rnd(19);
      for (let i = 0; i < 12; i++) {
        const l = L[Math.floor(r() * L.length)], ph = (r() + t / 50) % 1, s = fs * (0.13 + r() * 0.1) * Math.sin(ph * Math.PI);
        spark4(ctx, l.x + (r() - 0.5) * fs, (r() - 0.5) * fs * 1.9, s, i % 3 ? '#ffffff' : '#b98bff');
      }
    },
    px: 400,
    ai: (me, dx, dy) => Math.abs(dx) < 1200,
    move: {
      total: TZ.total, keepOnLand: true, noGrav: [1, TZ.end], intang: [1, TZ.ray],
      kf: [[0, 'castWind'], [TZ.flash, 'cast'], [TZ.end, 'cast'], [TZ.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -230 }, { f: [11, TZ.end], vx: 0, vy: 0 }], hits: [],
      frame: f => f < 14 ? 0 : f < 30 ? 1 : f < TZ.flash - 4 ? 2 : f < TZ.end ? 3 + (Math.floor(f / 9) % 2) : 5,
      onFrame(me, g, f) {
        if (f === 14) UT.Audio.play('coin');
        if (f === TZ.sky) UT.Audio.play('special');
        if (f === TZ.flash) {
          UT.Audio.play('beam'); UT.Audio.play('coin'); g.shake(10);
          me.rays = g.fighters.filter(v => v !== me && !v.out && !(v.respawnT > 0) && !(g.teams && v.team === me.team));
          for (const v of me.rays) if (v.canBeHit()) { v.blindT = TZ.blind; g.fx.text('AVEUGLÉ !', v.x, v.y - 200, '#ffd23f'); }
        }
        const n = (f - TZ.ray) / TZ.gap, v = f >= TZ.ray && f < TZ.end && n % 1 === 0 && me.rays && me.rays[n];
        if (!v || v.out || v.respawnT > 0) return;
        g.fx.add({ type: 'mouv', id: 'tyzus', i: 2, x: v.x, y: v.y - 175, size: 400, life: 28 });
        UT.Audio.play('ko'); g.shake(14);
        if (v.canBeHit()) g.hitFighter(me, v, H(0, 0, 0, 0, 0, 0, 16, 420, 5.5, 74), Math.sign(v.x - me.x) || me.facing, v.x, v.centerY, true);
      }
    },
    // le jeton géant dans le ciel
    scene(ctx, f, g, W, H2) {
      const t = f.moveT - TZ.sky;
      if (t < 0) return;
      const k = clamp(t / 20, 0, 1), out = clamp((TZ.total - f.moveT) / 12, 0, 1), on = f.moveT >= TZ.flash, fr = M.fx('tyzus', on ? 1 : 0);
      ctx.fillStyle = 'rgba(46,14,92,' + (0.42 * k * out).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H2);
      if (fr) UT.Sprites.drawVfx(ctx, fr, W / 2, H2 * (0.36 + 0.3 * (1 - k) * (1 - k)), H2 * (on ? 0.66 : 0.46) * (0.5 + 0.5 * k) * (1 + Math.sin(t * 0.12) * 0.025), { rot: t * 0.012, alpha: out });
    },
    // un seul grand éclat de lumière qui s'éteint doucement (pas de clignotement)
    front(ctx, f, g) {
      const t = f.moveT - TZ.flash;
      if (t < 0 || t > 30) return;
      const q = 1 - t / 30; ctx.fillStyle = 'rgba(255,248,220,' + (0.85 * q * q).toFixed(3) + ')'; ctx.fillRect(g.cam.x - 4000, g.cam.y - 4000, 8000, 8000);
    }
  };
  function spark4(ctx, x, y, s, c) {
    if (s <= 0) return;
    ctx.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? s * 0.3 : s, b = j * Math.PI / 4; ctx.lineTo(x + Math.sin(b) * r, y - Math.cos(b) * r); } ctx.closePath();
    ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.4; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = c; ctx.fill();
  }
  // Aveuglement. Si tous les joueurs de CET écran sont aveuglés : tout devient blanc, sauf un petit rond autour d'eux.
  // Si l'écran est partagé avec quelqu'un qui voit encore : la lumière cache seulement les Toys aveuglés.
  // la chéchia : noir complet tout de suite, et jusqu'au bout
  const blindK = f => f.chapT > 0 ? Math.min(1, ((f.chapM || 110) - f.blindT + 1) / 3, f.blindT / 4) : Math.min(1, (TZ.blind - f.blindT + 1) / 8, f.blindT / 24);
  // dernier : appel fait après les étincelles et l'arène. Le noir de la chéchia attend ce moment-là, pour que rien ne passe devant.
  function drawBlind(ctx, g, dernier) {
    const bl = g.fighters.filter(f => f.blindT > 0 && !f.out && !(f.respawnT > 0));
    if (!bl.length) return;
    const here = g.fighters.filter(f => f.human && !f.out && f.ctrl && f.ctrl.type !== 'net'), all = here.length > 0 && here.every(f => f.blindT > 0), noir = all && here.every(f => f.chapT > 0);
    if (noir !== !!dernier) return;
    // la chéchia de Dadil, enfoncée jusqu'aux yeux
    const chechia = f => {
      const S = UT.Sprites, sid = f.sprId || f.charId, fr = S.vfx('dadil', 'chechia-tete'), p = S.chars[sid] && S.pick(f), q = p && S.get(sid, p[0], p[1]); if (!fr) return;
      const h = q ? Math.min(165, q.ay * S.chars[sid].scale * (q.ds || 1)) : 140, e = Math.min(1, 0.6 + ((f.chapM || 110) - f.blindT) / 14);
      ctx.save(); ctx.globalAlpha *= Math.min(1, f.blindT / 8); S.drawVfx(ctx, fr, f.x + f.facing * 4 + Math.sin(g.frame * 0.25) * 2, f.y - h * 0.5, 94 * (1.25 - e * 0.25), { bottom: true, rot: Math.sin(g.frame * 0.13) * 0.05 }); ctx.restore();
    };
    const eyes = f => { if (f.chapT > 0) return chechia(f); const fr = M.fx('tyzus', 3); if (fr) UT.Sprites.drawVfx(ctx, fr, f.x, f.y - 100 + Math.sin(g.frame * 0.12 + f.id) * 3, 132, { rot: Math.sin(g.frame * 0.08 + f.id) * 0.12, alpha: Math.min(1, f.blindT / 16) }); };
    if (!all) {
      for (const f of bl) {
        if (f.chapT > 0) { chechia(f); continue; }
        const a = blindK(f), q = ctx.createRadialGradient(f.x, f.centerY, 30, f.x, f.centerY, 135);
        q.addColorStop(0, 'rgba(255,247,214,' + 0.8 * a + ')'); q.addColorStop(0.6, 'rgba(255,240,180,' + 0.6 * a + ')'); q.addColorStop(1, 'rgba(255,232,150,0)');
        ctx.fillStyle = q; ctx.fillRect(f.x - 140, f.centerY - 140, 280, 280); eyes(f);
      }
      return;
    }
    const X = g.cam.x - 4000, Y = g.cam.y - 4000, R = 128;
    ctx.save();
    for (const f of here) { ctx.beginPath(); ctx.rect(X, Y, 8000, 8000); ctx.arc(f.x, f.centerY, R, 0, Math.PI * 2, true); ctx.clip('evenodd'); }
    ctx.globalAlpha = (noir ? 1 : 0.95) * Math.min(...here.map(blindK)); ctx.fillStyle = noir ? '#000' : '#fff7dc'; ctx.fillRect(X, Y, 8000, 8000);
    ctx.lineWidth = 16; for (const f of here) { ctx.beginPath(); ctx.arc(f.x, f.centerY, R, 0, 7); ctx.strokeStyle = noir ? '#3c3c44' : '#ffc21f'; ctx.stroke(); }
    ctx.restore();
    here.forEach(eyes);
  }

  // ---------------- Yac6 : Le Golem de Bois (Mokuton) ----------------
  // il joint les mains : un colosse de bois sort du sol derrière lui, puis entre en lui. Il devient un petit golem, plus fort mais très lent, pendant 20 s, avec ses attaques de bois (js/techniques.js).
  const GB = { monte: 32, entre: 40, forme: 60, total: 78, dure: 1200, pas: 0.6 };
  const bois = n => UT.Sprites.vfx('yac6', n);
  const solDe = (f, g) => { const m = g.stage.main; return f.x > m.x - 40 && f.x < m.x + m.w + 40 && f.y < m.y + 20 ? m.y : f.y + 90; };
  function devientGolem(me) {
    const st = UT.FORM_STATS.yac6_golem;
    me.golemT = GB.dure; me.formStats = st; me.spdMul = GB.pas; me.cd.nspec = me.cd.dspec = 0;
    if (UT.Sprites.chars.yac6_golem) me.sprId = 'yac6_golem'; // ses planches ; si elles ne sont pas encore chargées, il est teinté couleur bois (js/game.js)
    if (UT.Assets.hd.yac6_golem) me.portraitId = 'yac6_golem';
  }
  // fin de l'effet, ou vie perdue : il redevient Yac6 (appelé par js/fighter.js et js/game.js)
  UT.finGolem = (f, g) => {
    if (f.ch.mue) { f.golemT = 0; return f.ch.mue.fin(f, g); } // le dragon de Rayan Toumi (js/nouveaux.js)
    f.golemT = 0; f.cd.nspec = f.cd.dspec = 0; f.formStats = undefined; f.spdMul = undefined; f.sprId = undefined; f.portraitId = undefined;
    if (!g) return;
    g.fx.vfx(f, 'tourbillon', 0, -56, 200, { follow: f, life: 26, mode: 'tourne' }); g.fx.dust(f.x, f.y, 1, 1.4, '#8a5a30'); g.fx.dust(f.x, f.y, -1, 1.4, '#8a5a30'); UT.Audio.play('land');
  };
  const yac6 = {
    name: 'Le Golem de Bois',
    desc: 'Un colosse de bois entre en lui : il devient un golem pendant 20 secondes. Il est très lent, mais il tape plus fort et encaisse mieux. Ses attaques spéciales changent : Dragon de Bois, Poing de Bois, Arbre Géant et Prison de Racines.',
    dir: 'assets/Toy/yac6/planches/', pre: 'yac6', cutImg: 'colosse', forme: ['yac6_golem', 'yac6', 'yac6-golem'],
    col: ['#f4ffb0', '#8fd42a', '#1d2a0a', '#5e3618', '#8f5a2c'],
    deco(ctx, L, t, fs) { // des feuilles volent autour des lettres
      const r = rnd(71);
      for (let i = 0; i < 12; i++) {
        const l = L[Math.floor(r() * L.length)], ph = (r() + t / 60) % 1, s = fs * (0.1 + r() * 0.08) * Math.min(1, ph * 6, (1 - ph) * 4);
        ctx.save(); ctx.translate(l.x + (r() - 0.5) * fs + Math.sin(ph * 6 + i) * fs * 0.2, -fs * 0.8 + ph * fs * 1.7); ctx.rotate(ph * 5 + i);
        ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, -s * 0.9, s, 0); ctx.quadraticCurveTo(0, s * 0.9, -s, 0); ctx.closePath();
        ctx.lineWidth = s * 0.35; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = i % 2 ? '#8fd42a' : '#4c9a24'; ctx.fill(); ctx.restore();
      }
    },
    px: 400,
    ai: (me, dx, dy) => Math.abs(dx) < 520 && Math.abs(dy) < 260,
    move: {
      total: GB.total, keepOnLand: true, noGrav: [1, GB.entre], intang: [1, GB.total],
      kf: [[0, 'castWind'], [GB.monte, 'cast'], [GB.forme, 'cast'], [GB.total, 'idle']],
      vel: [{ f: [1, 12], vx: 0, vy: -200 }, { f: [13, GB.entre], vx: 0, vy: 0 }],
      frame: f => f < 20 ? 0 : 5, // assis, les mains jointes (si les poses de transformation ne sont pas encore là)
      // mains jointes, les racines montent, l'écorce le couvre, puis le golem se redresse
      pose: f => f < GB.monte ? ['transfo', 0] : f < GB.entre + 4 ? ['transfo', 1] : f < 52 ? ['transfo', 2] : f < GB.forme ? ['transfo', 3] : f < GB.forme + 5 ? ['crouch', 1] : f < GB.total - 5 ? ['sup', 1] : ['idle', 0],
      hits: [H(GB.forme, GB.forme + 4, 0, -70, 740, 280, 12, 560, 5, 55, { tag: 1 })],
      onFrame(me, g, f) {
        const y = solDe(me, g);
        if (f === 6) { UT.Audio.play('drum', true); g.shake(10); }
        if (f === 10 || f === 20) for (const d of [-190, 0, 190]) g.fx.dust(me.x + d, y, Math.sign(d) || 1, 1.4, '#8a5a30');
        if (f === GB.entre) { UT.Audio.play('special'); g.shake(8); g.fx.vfx(me, 'tourbillon', 0, -56, 260, { follow: me, life: 30, mode: 'tourne' }); }
        if (f !== GB.forme) return;
        devientGolem(me);
        g.flash = 6; g.shake(22); UT.Audio.play('ko'); g.fx.shock(me.x, y, '#8fd42a');
        g.fx.vfx(me, 'impact', me.x, y + 14, 400, { bottom: true, life: 32, mode: 'pousse', flip: me.facing });
        for (const d of [-1, 1]) g.fx.vfx(me, 'pics', me.x + d * 260, y + 8, 270, { bottom: true, life: 26, mode: 'pousse', flip: d });
      }
    },
    scene(ctx, f, g, W, H2) {
      const k = clamp(f.moveT / 18, 0, 1) * clamp((GB.total - f.moveT) / 14, 0, 1);
      if (k > 0) { ctx.fillStyle = 'rgba(18,30,10,' + (0.5 * k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H2); }
    },
    // derrière lui : le colosse sort du sol, puis rétrécit et entre en lui
    back(ctx, f, g) {
      const t = f.moveT, fr = bois('colosse'); if (!fr || t < 5 || t >= GB.forme) return;
      const e = Math.sin(clamp((t - 5) / (GB.monte - 5), 0, 1) * Math.PI / 2), a = clamp((t - GB.entre) / (GB.forme - GB.entre), 0, 1), r = a * a;
      const y = solDe(f, g) + 14, size = 540 - 390 * r, h = size * fr.h / Math.max(fr.w, fr.h);
      ctx.save(); ctx.beginPath(); ctx.rect(f.x - 900, y - 1000, 1800, 1000); ctx.clip();
      ctx.translate(f.x - f.facing * 70 * (1 - r), y + h * (1 - e) + (f.y - y + 14) * r); ctx.rotate(Math.sin(t * 0.9) * 0.008);
      UT.Sprites.drawVfx(ctx, fr, 0, 0, size, { bottom: true, flip: f.facing }); ctx.restore();
    }
  };

  // ---------------- Nasta : la brique de lait (attaque maintenue) ----------------
  // un appui court : ses coups habituels. Touche tenue : il sort une brique et la boit, sa jauge de Toy Mouv monte. Il ne peut pas se défendre pendant ce temps.
  const LT = { sort: 12, vide: 84, total: 104, gain: 0.3 };
  const NA = UT.CHARS.nasta.moves, soif = (me, g) => me.isBot ? me.stateT < (me.petT || 0) && !UT.cible(g, me, me.x, me.centerY, 190) : me.in.attack;
  NA.jab1 = Object.assign({}, NA.jab1, { onFrame(me, g, f) {
    if (f === Math.min(13, me.move.total - 1) && !me.isBot && me.in.attack && !me.dirX() && !me.dirY() && me.grounded && M.has(me) && me.mouvG < MAX) me.startMove('boit', g);
  } });
  NA.boit = { id: 'boit', total: LT.total, kf: [[0, 'castWind'], [LT.sort, 'cast'], [LT.vide, 'cast'], [LT.total, 'idle']], hits: [],
    pose: f => ['taunt', f < LT.sort ? 2 : f < LT.vide ? ((f - LT.sort) % 28 < 21 ? 3 : 4) : f < LT.total - 8 ? 5 : 6],
    onFrame(me, g, f) {
      if (f < LT.sort || f > LT.vide) return;
      if (f < LT.vide) {
        if (!soif(me, g)) { me.moveT = LT.vide; return; } // il relâche : il s'arrête de boire
        M.add(me, LT.gain);
        if ((f - LT.sort) % 14 === 0) { UT.Audio.play('glou'); g.fx.add({ type: 'dot', x: me.x + me.facing * 26, y: me.y - 92, vx: me.facing * 60, vy: -40, life: 22, size: 7, color: '#ffffff' }); }
        if (me.mouvG >= MAX) { me.moveT = LT.vide; g.fx.text('JAUGE PLEINE !', me.x, me.y - 165, '#e6d2ff'); }
        return;
      }
      if (me.mouvG < MAX) g.fx.text('JAUGE +', me.x, me.y - 150, '#e6d2ff', 28);
      g.fx.vfx(me, 'splash', me.x + me.facing * 40, me.y, 90, { bottom: true, life: 20 });
      if (soif(me, g) && me.mouvG < MAX) me.moveT = 0; // encore une brique
    } };

  // ---------------- Yac6 : le Pet Chargé (SPÉ neutre) ----------------
  // un appui court : un petit pet. Tant que la touche est tenue, il se retient et le gaz gonfle : plus il attend, plus c'est grand et puissant. À fond : un nuage reste.
  const PETC = { max: 62, go: 12, end: 34, total: 48, cloud: 130, poison: 150, tick: 50, dmg: 1 };
  const retient = me => me.isBot ? me.petK < (me.petT || 0) : me.in.special;
  const petForce = me => clamp((me.petK - PETC.go) / (PETC.max - PETC.go), 0, 1);
  UT.CHARS.yac6.moves.nspec = { id: 'nspec', total: PETC.total, repos: 40, keepOnLand: true, poses: true, noGrav: [0, PETC.go + 6],
    kf: [[0, 'castWind'], [2, 'castWind'], [PETC.end, 'cast'], [PETC.total, 'idle']], hits: [],
    frame: f => f < 3 ? 1 : f < PETC.go ? 2 : f < PETC.end ? 3 + (Math.floor(f / 6) % 2) : 5,
    onStart(me) { me.petK = 0; if (!me.grounded) me.vy = 0; },
    onFrame(me, g, f) {
      if (f < PETC.go) {
        me.vx *= 0.8; me.petK++;
        const k = petForce(me), pal = Math.floor(k * 3), av = Math.floor(clamp((me.petK - 1 - PETC.go) / (PETC.max - PETC.go), 0, 1) * 3);
        // le gaz gonfle autour de lui
        if (me.petK > 6 && me.petK % 5 === 0) g.fx.add({ type: 'mouv', id: 'yac6', i: 3, x: me.x + (Math.random() - 0.5) * 24, y: me.y - 40, size: 50 + 170 * k, life: 14, flip: Math.random() < 0.5 ? 1 : -1 });
        if (pal > av) { g.fx.ring(me.x, me.y - 50, '#c8f500', 40 + 25 * pal); if (pal === 3) { UT.Audio.play('parry'); g.shake(4); } }
        if (f >= PETC.go - 2 && retient(me) && me.petK < PETC.max + 50) me.moveT = PETC.go - 6; // il se retient encore
        return;
      }
      if (f === PETC.go + 10 && me.petK < 30) me.moveT += 8; // un petit pet : il repart vite
      if (f !== PETC.go) return;
      const k = petForce(me), r = 40 + 85 * k, x = me.x + me.facing * (38 + r * 0.75);
      me.petT = 0; me.cd.nspec = Math.round(45 + 285 * k);
      me.vx = -me.facing * (60 + 380 * k); if (!me.grounded) me.vy = -80 - 120 * k;
      UT.Audio.play('fart', k); g.shake(1 + 13 * k);
      g.fx.text(k >= 1 ? 'PROUUUUT !' : k > 0.4 ? 'PROUT !' : 'pfft…', me.x - me.facing * 50, me.y - 165, '#c8f500');
      g.fx.add({ type: 'mouv', id: 'yac6', i: k >= 1 ? 2 : 3, x, y: me.y - (k >= 1 ? 145 : 34 + 28 * k), size: 95 + 255 * k, life: 22 + 8 * k, flip: me.facing });
      g.spawnProj({ owner: me, type: 'zone', fixe: true, ghost: true, noTrail: true, x, y: me.y - 34 - 28 * k, vx: 0, vy: 0, r, life: 9, hits: 4, color: '#93e01c', color2: '#c8f500', dir0: me.facing,
        h: H(0, 0, 0, 0, 0, 0, 3.5 + 10 * k, 190 + 230 * k, 2 + 5 * k, 38, { mouv: false, fx: 'none', onHit: k > 0.4 ? gazCourt : undefined }) });
      if (k >= 1) g.spawnProj({ owner: me, type: 'mouv', mouv: true, noTrail: true, x: x + me.facing * 30, y: me.y - 50, vx: 0, vy: 0, r: 88, life: PETC.cloud, hits: 99, color: '#93e01c', color2: '#c8f500', aura: gazCourt, h: H(0, 0, 0, 0, 0, 0, 0, 0, 0, 0) });
    } };
  // le nuage : il gonfle, ondule, puis se dissipe
  yac6.proj = (ctx, p) => {
    const fr = M.fx('yac6', 3);
    if (!fr) return false;
    const k = clamp(p.t / 14, 0, 1), a = clamp((PETC.cloud - p.t) / 30, 0, 1);
    UT.Sprites.drawVfx(ctx, fr, p.x, p.y - 4 + Math.sin(p.t * 0.06) * 4, p.r * 2.8 * (0.5 + 0.5 * k), { sx: 1 + Math.sin(p.t * 0.05) * 0.04, sy: 1 + Math.cos(p.t * 0.05) * 0.05, alpha: 0.85 * a });
    return true;
  };
  function gazCourt(a, v, g) {
    if (v.poisonT === undefined) return;
    if (!(v.poisonT > 0)) g.fx.text('EMPOISONNÉ !', v.x, v.y - 190, '#c8f500');
    v.poisonT = PETC.poison; v.poisonBy = a; v.poisonC = 0;
  }
  // à chaque image : le poison grignote ses victimes
  function stepPoison(g) {
    for (const v of g.fighters) {
      if (!(v.poisonT > 0) || v.out || v.respawnT > 0 || (g.frame + v.id * 13) % PETC.tick) continue;
      const d = PETC.dmg * g.mods.dmg, a = v.poisonBy;
      v.damage = Math.min(UT.MAX_HP, v.damage + d * UT.MAX_HP / UT.maxHpOf(v)); v.flashT = 5; v.stats.dmgTaken += d;
      if (a) { a.stats.dmgDealt += d; v.lastHitBy = a; v.lastHitT = g.frame; }
      M.add(v, d * GAIN_HURT);
      g.fx.spark(v.x, v.y - 100, '#93e01c', 0.12); UT.Audio.play('hit', 0.05);
    }
  }
  function puff(ctx, x, y, s, c) {
    if (s <= 0) return;
    ctx.beginPath(); for (const [u, w, r] of [[0, 0, 1], [-0.9, 0.25, 0.7], [0.9, 0.2, 0.75], [0.2, -0.6, 0.75]]) { ctx.moveTo(x + u * s + r * s, y + w * s); ctx.arc(x + u * s, y + w * s, r * s, 0, 7); }
    ctx.lineWidth = s * 0.7; ctx.strokeStyle = '#0c3208'; ctx.stroke(); ctx.fillStyle = c; ctx.fill();
  }

  // ---------------- Ngako : Sprint Final ----------------
  // il traverse l'arène trois fois : deux passages qui font décoller les ennemis, puis le dernier qui éjecte.
  // Ensuite une piste tricolore reste au sol : il court plus vite pendant 5 s.
  const SF = { go: 34, loop: [46, 60], last: 64, loop2: [76, 92], stop: 100, total: 122, vx: 2050, haste: 300 };
  const ngako = {
    name: 'Sprint Final',
    desc: 'Il traverse l\'arène trois fois à toute vitesse, et le dernier passage éjecte très fort. Ensuite, il court plus vite pendant 5 secondes.',
    dir: 'assets/Toy/ngako/planches/', pre: 'ngako',
    col: ['#fff7c0', '#ffc40f', '#2a0c06', '#cf1717', '#0f8f38'],
    deco(ctx, L, t, fs) { // traits de vitesse tricolores
      const r = rnd(23), w = L.length ? L[L.length - 1].x - L[0].x + fs * 2 : 0;
      for (let i = 0; i < 12; i++) {
        const ph = (r() + t / 26) % 1, x = -w / 2 + w * ph, y = (r() - 0.5) * fs * 1.9, l = fs * (0.35 + r() * 0.4) * Math.sin(ph * Math.PI);
        ctx.beginPath(); ctx.moveTo(x + l, y); ctx.lineTo(x - l, y - fs * 0.05); ctx.lineTo(x - l * 0.7, y); ctx.lineTo(x - l, y + fs * 0.05); ctx.closePath();
        ctx.lineJoin = 'round'; ctx.lineWidth = fs * 0.05; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = ['#ff2a1a', '#ffc40f', '#18b34c'][i % 3]; ctx.fill();
      }
    },
    px: 400,
    ai: (me, dx, dy) => Math.abs(dx) < 1100 && Math.abs(dy) < 110,
    move: {
      total: SF.total, keepOnLand: true, noGrav: [1, SF.stop], intang: [1, SF.stop + 6],
      kf: [[0, 'castWind'], [SF.go, 'cast'], [SF.stop, 'cast'], [SF.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -90 }, { f: [11, SF.go - 1], vx: 0, vy: 0 }, { f: [SF.go, SF.stop - 1], vx: SF.vx, vy: 0 }, { f: [SF.stop, SF.stop + 6], vx: 0, vy: 0 }],
      frame: f => f < 14 ? 0 : f < 27 ? 1 : f < SF.go + 5 ? 2 : f < SF.stop ? 3 + (Math.floor(f / 4) % 2) : 5,
      hits: [H(SF.go, SF.loop[1], 20, -85, 150, 210, 7, 330, 0, 74, { fixed: true, tag: 1, onHit: bump }), H(SF.last, SF.stop - 1, 20, -85, 150, 210, 16, 650, 8.5, 36, { tag: 2, onHit: bump })],
      onFrame(me, g, f) {
        const m = g.stage.main, L0 = m.x + 60, R0 = m.x + m.w - 60;
        if (f === 1) { me.sfN = 0; me.sfT = 0; }
        if (f === 14) UT.Audio.play('special');
        // parti hors du terrain : il remonte et repart vers l'arène
        if (f < SF.go) { if (f > 10 && me.y > m.y - 8) me.vy = -900; if (f === SF.go - 1 && (me.x < L0 || me.x > R0)) me.facing = me.x < L0 ? 1 : -1; }
        if (f === SF.go) { UT.Audio.play('beam'); g.shake(12); me.hasteT = SF.haste; }
        if (f < SF.go || f >= SF.stop) {
          if (f === SF.stop) { me.vx = 0; me.hasteT = SF.haste; UT.Audio.play('ko'); g.shake(18); g.fx.add({ type: 'mouv', id: 'ngako', i: 2, x: me.x - me.facing * 60, y: me.y - 70, size: 330, life: 24 }); }
          return;
        }
        me.vy = me.y < m.y - 14 && !me.grounded ? 900 : 0; // il court au ras du sol
        if (me.sfT++ % 7 === 0) UT.Audio.play('gallop');
        if (me.facing > 0 ? me.x >= R0 : me.x <= L0) { // bout du terrain : demi-tour
          me.x = clamp(me.x, L0, R0); me.facing = -me.facing; me.sfN++; me.hitSet.clear();
          g.fx.dust(me.x, me.y, me.facing); g.shake(9); UT.Audio.play('dash');
          me.moveT = me.sfN === 1 ? SF.loop[0] : me.sfN === 2 ? SF.last - 1 : SF.stop - 1;
          if (me.sfN > 2) me.vx = 0;
        } else if (me.sfT > 420) me.moveT = SF.stop - 1;
        else if (f === SF.loop[1] - 1) me.moveT = SF.loop[0];
        else if (f === SF.loop2[1]) me.moveT = SF.loop2[0];
      }
    },
    // la comète tricolore dont il est la tête
    back(ctx, f) {
      const t = f.moveT;
      if (t < SF.go || t >= SF.stop) return;
      const last = t >= SF.last, fr = M.fx('ngako', last ? 1 : 0);
      if (fr) UT.Sprites.drawVfx(ctx, fr, f.x - f.facing * (last ? 150 : 130), f.y - 68, last ? 480 : 430, { flip: f.facing, sy: 1 + Math.sin(t * 1.3) * 0.06 });
    }
  };
  function bump(a, v, g) {
    g.fx.add({ type: 'mouv', id: 'ngako', i: 2, x: v.x, y: v.centerY, size: a && a.moveT >= SF.last ? 330 : 230, life: 20 });
    UT.Audio.play(a && a.moveT >= SF.last ? 'ko' : 'hit', 0.8);
  }
  // piste tricolore au sol tant que la vitesse dure
  function track(ctx, f, g) {
    const fr = M.fx('ngako', 3), m = g.stage.main;
    if (!fr) return;
    const n = Math.ceil(m.w / 250), w = m.w / n, a = Math.min(1, f.hasteT / 40, (SF.haste - f.hasteT + 4) / 12) * 0.9;
    for (let i = 0; i < n; i++) UT.Sprites.drawVfx(ctx, fr, m.x + (i + 0.5) * w, m.y + 4 + Math.sin(g.frame * 0.12 + i * 1.4) * 3, w * 1.12, { alpha: a, sy: 0.75 + Math.sin(g.frame * 0.15 + i) * 0.12 });
  }

  // ---------------- Toyran : Un Tour de Clé ----------------
  // une clé géante sort du sol. Un tour : tous les ennemis deviennent des figurines pendant 2 s. Un deuxième : tout explose.
  const TC = { rise: 24, turn: 58, hit: 176, end: 190, total: 204, freeze: 120 };
  const toyran = {
    name: 'Un Tour de Clé',
    desc: 'Une clé géante transforme tous les ennemis en figurines pendant 2 secondes, puis les fait éclater.',
    dir: 'assets/Toy/Toyran/planches/', pre: 'toyran',
    form: { id: 'toyran_t', pre: 'toyran-transfo', px: 435 }, // poses de sa forme transformée
    col: ['#e9fffb', '#22e6dc', '#081022', '#161f45', '#b57f1c'],
    deco(ctx, L, t, fs) { // engrenages qui tournent
      [0.04, 0.35, 0.68, 0.98].forEach((q, i) => {
        const l = L[Math.min(L.length - 1, Math.floor(q * L.length))], up = i % 2 ? 1 : -1;
        gear(ctx, l.x, up * fs * 0.82, fs * (i % 2 ? 0.2 : 0.26), t * 0.06 * up, i % 2 ? '#e6a92c' : '#ffc94a');
      });
    },
    px: 428,
    ai: (me, dx, dy) => Math.abs(dx) < 1500,
    move: {
      total: TC.total, keepOnLand: true, noGrav: [1, TC.end], intang: [1, TC.hit + 6],
      kf: [[0, 'castWind'], [TC.turn, 'cast'], [TC.end, 'cast'], [TC.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -230 }, { f: [11, TC.end], vx: 0, vy: 0 }],
      frame: f => f < 14 ? 0 : f < 34 ? 1 : f < TC.turn ? 2 : f < TC.end ? 3 + (Math.floor(f / 12) % 2) : 5,
      hits: [H(TC.turn, TC.turn + 3, 0, -300, 6000, 3000, 3, 0, 0, 0, { fixed: true, away: true, tag: 1, onHit: freeze })],
      onFrame(me, g, f) {
        if (f === 1) me.figs = [];
        if (f === TC.rise) { UT.Audio.play('roar'); g.shake(14); }
        if (f === TC.turn) { UT.Audio.play('beam'); UT.Audio.play('coin'); g.shake(18); g.flash = 4; }
        if (f > TC.turn && f < TC.hit && (f - TC.turn) % 20 === 0) UT.Audio.play('drum', (f - TC.turn) % 40 === 0); // tic, tac
        if (f !== TC.hit) return;
        UT.Audio.play('ko'); UT.Audio.play('beam'); g.shake(26); g.flash = 5;
        for (const v of me.figs || []) {
          if (v.out || v.respawnT > 0 || v.state !== 'dizzy' || !(v.statueT > 0)) continue;
          v.statueT = 0;
          g.hitFighter(me, v, H(0, 0, 0, 0, 0, 0, 22, 470, 6, 56), Math.sign(v.x - me.x) || me.facing, v.x, v.centerY, true);
          g.fx.add({ type: 'mouv', id: 'toyran', i: 2, x: v.x, y: v.y - 60, size: 340, life: 28 });
        }
      }
    },
    scene(ctx, f, g, W, H2) {
      const t = f.moveT, k = clamp(t / 16, 0, 1) * clamp((TC.total - t) / 14, 0, 1);
      ctx.fillStyle = 'rgba(8,14,44,' + (0.5 * k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H2);
    },
    // la clé géante au milieu du terrain, avec son cercle de runes
    back(ctx, f, g) {
      const t = f.moveT, m = g.stage.main;
      if (t < TC.rise) return;
      const k = clamp((t - TC.rise) / 20, 0, 1), up = 1 - Math.pow(1 - k, 3), out = clamp((TC.total - t) / 12, 0, 1), turning = (t >= TC.turn - 8 && t < TC.turn + 12) || (t >= TC.hit - 10 && t < TC.hit + 14);
      const fr = M.fx('toyran', turning ? 1 : 0), size = 700;
      if (!fr) return;
      const h = fr.h * size / Math.max(fr.w, fr.h), spin = turning && Math.floor(t / 4) % 2 ? -1 : 1;
      ctx.save();
      ctx.beginPath(); ctx.rect(m.x - 200, m.y - 1200, m.w + 400, 1200 + 120); ctx.clip();
      UT.Sprites.drawVfx(ctx, fr, m.x + m.w / 2, m.y + 95 - h / 2 + (1 - up) * h, size, { flip: spin, alpha: out });
      ctx.restore();
    }
  };
  function freeze(a, v, g) {
    const m = g.stage.main;
    if (v.x < m.x || v.x > m.x + m.w || v.y > m.y + 5) return; // hors du terrain : il doit pouvoir revenir
    v.statueT = v.dizzyT = TC.freeze + 12; v.vx = v.vy = 0; v.setState('dizzy');
    if (a && a.figs) a.figs.push(v);
    g.fx.text('FIGURINE !', v.x, v.y - 190, '#22e6dc');
  }
  function gear(ctx, x, y, s, rot, c) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
    for (let i = 0; i < 32; i++) { const r = i % 4 < 2 ? s : s * 0.74, b = i * Math.PI / 16; ctx.lineTo(Math.cos(b) * r, Math.sin(b) * r); }
    ctx.closePath(); ctx.moveTo(s * 0.3, 0); ctx.arc(0, 0, s * 0.3, 0, Math.PI * 2, true);
    ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.28; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = c; ctx.fill(); ctx.restore();
  }

  // ---------------- Nadir TKN : La Picasso ----------------
  // le pouvoir de l'amitié lui rend quelques PV, puis sa Picasso déboule : un passage au sol qui fait décoller tout
  // le monde, puis elle revient dans l'autre sens, en flammes, et va chercher les ennemis même en plein ciel.
  const PC = { heal: 28, go: 46, back: 98, cross: 48, end: 134, total: 148, pv: 12 };
  const tkn = {
    name: 'La Picasso',
    desc: 'Sa Picasso traverse l\'arène deux fois et percute tout le monde, même en l\'air. Le pouvoir de l\'amitié lui rend aussi quelques PV.',
    dir: 'assets/Toy/tkn/planches/', pre: 'tkn',
    col: ['#fff6c2', '#ffae00', '#3a1400', '#2b2f3a', '#e85f00'],
    deco(ctx, L, t, fs) { // écrous qui tournent
      [0.02, 0.3, 0.62, 0.97].forEach((q, i) => {
        const l = L[Math.min(L.length - 1, Math.floor(q * L.length))], up = i % 2 ? 1 : -1;
        nut(ctx, l.x, up * fs * (0.82 + Math.sin(t * 0.15 + i) * 0.06), fs * (i % 2 ? 0.17 : 0.21), t * 0.07 * up);
      });
    },
    px: 410,
    ai: (me, dx, dy) => Math.abs(dx) < 1500,
    move: {
      total: PC.total, keepOnLand: true, noGrav: [1, PC.end], intang: [1, PC.back], hits: [],
      kf: [[0, 'castWind'], [PC.go, 'cast'], [PC.end, 'cast'], [PC.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -230 }, { f: [11, PC.end], vx: 0, vy: 0 }],
      frame: f => f < 12 ? 0 : f < PC.heal ? 1 : f < PC.go ? 2 : f < PC.end ? 3 + (Math.floor(f / 8) % 2) : 5,
      onFrame(me, g, f) {
        if (f === 13) UT.Audio.play('coin');
        if (f === PC.heal) {
          const k = Math.min(me.damage, PC.pv);
          if (k > 0) { me.damage -= k; g.fx.text('+' + Math.round(k) + ' PV', me.x, me.y - 185, '#5dff8a'); }
          g.fx.ring(me.x, me.y - 60, '#ffc400', 90); UT.Audio.play('special');
        }
        if (f === PC.go - 12 || f === PC.back - 10) UT.Audio.play('klaxon');
        const two = f === PC.back;
        if (f !== PC.go && !two) return;
        const m = g.stage.main, d = two ? -me.facing : me.facing, len = m.w + 560;
        g.spawnProj({ owner: me, type: 'mouv', mouv: true, noTrail: true, ghost: true, tick: drive, wave: two ? 1 : 0,
          x: d > 0 ? m.x - 280 : m.x + m.w + 280, y: m.y - (two ? 100 : 78), vx: d * len / PC.cross * 60, vy: 0,
          r: two ? 150 : 112, life: PC.cross, hits: 99, color: '#ffae00', color2: '#fff6c2',
          h: two ? H(0, 0, 0, 0, 0, 0, 15, 610, 7.5, 36, { onHit: crash }) : H(0, 0, 0, 0, 0, 0, 9, 430, 0, 80, { fixed: true, onHit: crash }) });
        UT.Audio.play('roar'); UT.Audio.play('beam'); g.shake(two ? 22 : 14); if (two) g.flash = 3;
      }
    },
    proj(ctx, p) {
      const two = p.wave === 1, fr = M.fx('tkn', two ? 1 : 0);
      if (!fr) return false;
      // la voiture en flammes est déjà cabrée sur le dessin
      UT.Sprites.drawVfx(ctx, fr, p.x, p.y + (two ? 0 : 4) - Math.abs(Math.sin(p.t * 0.7)) * 5, two ? 520 : 390, { flip: p.dir, rot: Math.atan2(p.vy, Math.abs(p.vx)) * p.dir * 0.7 + (two ? 0 : Math.sin(p.t * 0.6) * 0.02) });
      return true;
    },
    scene(ctx, f, g, W, H2) {
      const t = f.moveT, k = clamp((t - 10) / 16, 0, 1) * clamp((PC.total - t) / 14, 0, 1);
      if (k > 0) { ctx.fillStyle = 'rgba(50,18,0,' + (0.4 * k).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H2); }
    },
    front(ctx, f) {
      const t = f.moveT - PC.go;
      if (t >= 0 && t < 46) bubble(ctx, f.x + f.facing * 105, f.y - 212 + Math.sin(t * 0.9) * (t < 20 ? 2 : 0), 'La Picasso !', pop(t, 46), '#e85f00', -f.facing);
    }
  };
  // la voiture à chaque image : traces de pneus au sol, et au retour elle vise les ennemis pas encore touchés
  function drive(g, p) {
    const m = g.stage.main;
    if (p.wave !== 1) {
      if (p.t % 6 === 0 && p.x > m.x + 130 && p.x < m.x + m.w - 130) g.fx.add({ type: 'mouv', id: 'tkn', i: 3, x: p.x - p.dir * 60, y: m.y - 6, size: 270, life: 70, flip: -p.dir });
      return;
    }
    let best = null, bd = 1e9;
    for (const v of g.fighters) {
      if (v.out || v.respawnT > 0 || !p.owner || !foes(g, p.owner, v) || p.hitCD.has(v.id)) continue;
      const d = (v.x - p.x) * p.dir;
      if (d > 0 && d < bd) { bd = d; best = v; }
    }
    const goal = best ? Math.min(best.centerY, m.y - 95) : m.y - 100, n = best ? Math.max(4, bd / Math.abs(p.vx) * 60) : 14;
    p.vy = clamp((goal - p.y) / n * 60, -1500, 1500);
  }
  function crash(a, v, g) {
    g.fx.add({ type: 'mouv', id: 'tkn', i: 2, x: v.x, y: v.centerY, size: 300, life: 26 });
    g.fx.text('BAM !', v.x, v.y - 185, '#ffae00');
    g.flash = 3; g.shake(20); UT.Audio.play('ko');
  }
  function nut(ctx, x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath();
    for (let i = 0; i < 6; i++) ctx.lineTo(Math.cos(i * Math.PI / 3) * s, Math.sin(i * Math.PI / 3) * s);
    ctx.closePath(); ctx.moveTo(s * 0.45, 0); ctx.arc(0, 0, s * 0.45, 0, Math.PI * 2, true);
    ctx.lineJoin = 'round'; ctx.lineWidth = s * 0.3; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#c9ccd6'; ctx.fill(); ctx.restore();
  }

  // ---------------- Toumi : Le Masque Touminesque ----------------
  // sa blague plie de rire tous les ennemis proches (1 s), puis il les ligote avec ses toiles (2 s).
  // La toile se resserre trois fois, puis éclate. Personne n'a ri : il se remet tout de suite en garde.
  const TM = { joke: 40, throw: 98, tie: 110, pull: [140, 170, 200], hit: 230, end: 242, total: 254, dmg: 4 };
  const toumi = {
    name: 'Le Masque Touminesque',
    desc: 'Sa blague plie de rire les ennemis proches pendant 1 seconde, puis ses toiles les ligotent 2 secondes et se resserrent.',
    dir: 'assets/Toy/toumi/planches/', pre: 'spider-toumi',
    col: ['#ffffff', '#ff5a52', '#16040a', '#c4121b', '#1b1420'],
    deco(ctx, L, t, fs) { // « HA ! » qui sautent autour du nom
      const r = rnd(91);
      for (let i = 0; i < 7; i++) {
        const l = L[Math.floor(r() * L.length)], ph = (r() + t / 40) % 1;
        ha(ctx, l.x + (r() - 0.5) * fs, fs * (0.75 + r() * 0.35 + ph * 0.2), fs * 0.36 * Math.min(1, ph * 6, (1 - ph) * 4), Math.sin(t * 0.3 + i * 2) * 0.2);
      }
    },
    px: 405,
    ai: (me, dx, dy) => Math.abs(dx) < 330 && Math.abs(dy) < 150,
    move: {
      total: TM.total, keepOnLand: true, noGrav: [1, TM.end], intang: [1, TM.hit + 6],
      kf: [[0, 'castWind'], [TM.joke, 'cast'], [TM.end, 'cast'], [TM.total, 'idle']],
      vel: [{ f: [1, 10], vx: 0, vy: -170 }, { f: [11, TM.end], vx: 0, vy: 0 }],
      frame: f => f < 14 ? 0 : f < 30 ? 1 : f < TM.throw - 6 ? (Math.floor((f - 30) / 14) % 2 ? 1 : 2) : f < TM.tie ? 3 : f < TM.end ? 4 : 5,
      hits: [H(TM.joke, TM.joke + 4, 0, -70, 860, 460, 4, 0, 0, 0, { fixed: true, away: true, tag: 1, onHit: laugh })],
      onFrame(me, g, f) {
        const alive = () => (me.figs || []).filter(v => !v.out && !(v.respawnT > 0) && v.state === 'dizzy' && (v.rireT > 0 || v.toileT > 0));
        if (f === 1) me.figs = [];
        if (f === 16) UT.Audio.play('whistle');
        if (f === TM.joke) { UT.Audio.play('laugh'); g.shake(8); }
        if (f === TM.joke + 28) UT.Audio.play('laugh');
        if (f === TM.joke + 8 && !alive().length) { g.fx.text('PERSONNE NE RIT…', me.x, me.y - 190, '#ffffff'); me.moveT = TM.end - 1; }
        if (f === TM.throw) { UT.Audio.play('proj'); UT.Audio.play('whip'); }
        if (f === TM.tie) {
          for (const v of alive()) { v.rireT = 0; v.toileT = v.dizzyT = TM.hit - TM.tie + 12; g.fx.text('LIGOTÉ !', v.x, v.y - 190, '#ffffff'); }
          if (!alive().length) me.moveT = TM.end - 1; else { UT.Audio.play('hit'); g.shake(10); }
        }
        if (TM.pull.includes(f)) {
          const L = alive(), d = TM.dmg * g.mods.dmg;
          for (const v of L) { v.damage = Math.min(UT.MAX_HP, v.damage + d * UT.MAX_HP / UT.maxHpOf(v)); v.flashT = 6; v.stats.dmgTaken += d; me.stats.dmgDealt += d; v.lastHitBy = me; v.lastHitT = g.frame; M.add(v, d * GAIN_HURT); g.fx.spark(v.x, v.y - 55, '#ff3b30', 0.3); }
          if (L.length) { UT.Audio.play('hit', 0.7); UT.Audio.play('whip'); g.shake(9); }
        }
        if (f !== TM.hit) return;
        const L = alive();
        for (const v of L) {
          v.toileT = 0;
          g.hitFighter(me, v, H(0, 0, 0, 0, 0, 0, 14, 480, 6.5, 40), Math.sign(v.x - me.x) || me.facing, v.x, v.centerY, true);
          g.fx.add({ type: 'mouv', id: 'toumi', i: 2, x: v.x, y: v.y - 60, size: 320, life: 28 });
        }
        if (L.length) { UT.Audio.play('ko'); g.shake(22); g.flash = 4; }
      }
    },
    // le grand masque qui rit derrière lui
    back(ctx, f) {
      const t = f.moveT - 26, fr = M.fx('toumi', 0);
      if (!fr || t < 0 || t > 74) return;
      UT.Sprites.drawVfx(ctx, fr, f.x, f.y - 280 - Math.abs(Math.sin(t * 0.32)) * 14, 320 * pop(t, 74), { rot: Math.sin(t * 0.32) * 0.09 });
    },
    // les toiles partent vers chaque ennemi, puis restent tendues jusqu'à lui
    front(ctx, f, g) {
      const t = f.moveT;
      if (t < TM.throw || t > TM.hit) return;
      for (const v of g.fighters) {
        if (!foes(g, f, v) || v.out || v.respawnT > 0 || !(v.rireT > 0 || v.toileT > 0)) continue;
        const k = clamp((t - TM.throw) / (TM.tie - TM.throw), 0, 1), d = Math.sign(v.x - f.x) || f.facing, x0 = f.x + f.facing * 38, y0 = f.y - 62, x = x0 + (v.x - x0) * k, y = y0 + (v.y - 55 - y0) * k, sag = TM.pull.some(p => t >= p - 4 && t < p + 8) ? 0 : 10;
        for (const [c, w] of [[INK, 8], ['#f4f4fb', 4]]) {
          ctx.strokeStyle = c; ctx.lineWidth = w; ctx.lineCap = 'round';
          for (const o of [-7, 7]) { ctx.beginPath(); ctx.moveTo(x0, y0 + o); ctx.quadraticCurveTo((x0 + x) / 2, (y0 + y) / 2 + o + sag, x, y + o * 1.6); ctx.stroke(); }
        }
        const fr = M.fx('toumi', 1);
        if (fr && k < 1) UT.Sprites.drawVfx(ctx, fr, x, y, 130 + 110 * k, { flip: d });
      }
    }
  };
  function laugh(a, v, g) {
    const m = g.stage.main;
    if (v.x < m.x || v.x > m.x + m.w || v.y > m.y + 5) return; // hors du terrain : il doit pouvoir revenir
    v.rireT = TM.tie - TM.joke + 6; v.dizzyT = v.rireT + 6; v.vx = v.vy = 0; v.setState('dizzy');
    if (a && a.figs) a.figs.push(v);
    g.fx.text('MORT DE RIRE !', v.x, v.y - 190, '#ffd21f');
  }
  function ha(ctx, x, y, s, rot) {
    if (s < 1) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.font = `900 ${s}px "Lilita One", "Arial Black", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = s * 0.28; ctx.strokeStyle = INK; ctx.strokeText('HA !', 0, 0); ctx.fillStyle = '#ffd21f'; ctx.fillText('HA !', 0, 0); ctx.restore();
  }

  // illustration de la forme transformée (Toyran)
  const formPic = f => { const s = f.sprId && sheets[f.charId], im = s && s.pic; return im && im.complete && im.naturalWidth ? UT.Sprites.splashCanvas(im, null) : null; };

  const DEF = { elsaho, nasta, banane, dadil, branlyx, mtn, yohan, bena, tyzus, yac6, ngako, toyran, tkn, toumi };


  // ---------------- Chargement des planches ----------------
  // à part des sprites pré-découpés : seulement les Toys du combat en cours, effets en pleine résolution
  const sheets = {}; // id -> { fx: [images], state }
  // couleurs des lettres du nom : trois teintes par attaque, une par lettre. [claire, ombre] : l'ombre change de teinte, comme dans le logo
  const JAUNE = ['#ffd21f', '#ff861a'], CYAN = ['#1fdcff', '#1f86ff'], VIOLET = ['#d08aff', '#8e3dff'], ROUGE = ['#ff6a5c', '#e3203c'], VERT = ['#9cf02c', '#35b531'], ROSE = ['#ff9ccb', '#f2458f'],
    BLEU = ['#74bcff', '#3568f5'], ORANGE = ['#ff962e', '#ef480f'], TURQ = ['#2ff2e4', '#0aa6cc'], NEIGE = ['#ffffff', '#a9dcff'], LAIT = ['#ffffff', '#d5b2ff'], CREME = ['#fff8d6', '#ffcf4a'];
  const LETTRES = {
    elsaho: [CYAN, NEIGE, BLEU], nasta: [LAIT, VIOLET, CYAN], banane: [VIOLET, LAIT, ROSE], dadil: [JAUNE, VIOLET, VERT], branlyx: [JAUNE, ROSE, ['#ffffff', '#ffb3d6']], mtn: [JAUNE, ROUGE, BLEU],
    yohan: [CYAN, JAUNE, NEIGE], bena: [JAUNE, CREME, ORANGE], tyzus: [JAUNE, VIOLET, CREME], toumi: [ROUGE, ['#ffffff', '#ffb0ab'], BLEU], yac6: [VERT, JAUNE, ['#f8ffcf', '#b5ec48']], ngako: [JAUNE, ROUGE, VERT],
    tkn: [JAUNE, CREME, ORANGE], toyran: [TURQ, JAUNE, ['#f0fffc', '#7fe9e6']]
  };
  const coulLettres = (id, D) => D._let || (D._let = (LETTRES[id] || [JAUNE, CYAN, VIOLET]).map(x => UT.Lettres.palette(x[0], x[1])));
  // un nom long se coupe en deux lignes, au plus près du milieu
  function lignesNom(D) {
    if (D._lig) return D._lig; const LT = UT.Lettres, seul = LT.mesure(D.name); if (seul.w < 1150) return (D._lig = [seul]);
    const mots = D.name.split(' '); let best = null; for (let i = 1; i < mots.length; i++) { const q = [LT.mesure(mots.slice(0, i).join(' ')), LT.mesure(mots.slice(i).join(' '))], w = Math.max(q[0].w, q[1].w); if (!best || w < best.w) best = { q, w }; }
    if (best) for (const g of best.q[1].S) g.n += best.q[0].S.length; return (D._lig = best ? best.q : [seul]);
  }
  const M = UT.Mouv = {
    MAX, DEF, CUT_T, LETTRES, outils: { H, rnd, clamp, INK, foes, solDe, pop, GAIN_HURT }, lettres: id => coulLettres(id, DEF[id]),
    // un nom en lettres du logo, centré : les lettres tombent une à une (t : images écoulées)
    mot(ctx, txt, pal, W, H, t, pas) {
      const LT = UT.Lettres, T = LT.mesure(txt), u = Math.min(H, W / T.w * 100) / 100, L = [];
      for (const q of T.S) { const k = clamp((t - q.n * pas) / 6, 0, 1); if (k > 0) L.push({ im: LT.lettre(q.c, pal[q.n % pal.length], Math.max(60, Math.round(u * 100 / 20) * 20)), x: (q.x + q.g.w / 2 - T.w / 2) * u, z: (1 + (1 - k) * (1 - k) * 1.8) * u }); }
      ctx.imageSmoothingQuality = 'high';
      for (const quoi of ['dos', 'face']) for (const l of L) { ctx.save(); ctx.translate(l.x, 0); ctx.scale(l.z, l.z); ctx.drawImage(l.im[quoi], l.im.x, l.im.y, l.im.L, l.im.H); ctx.restore(); }
    },
    stepMinions, stepCrazy, drawFront, drawNoir: (ctx, g) => drawBlind(ctx, g, true),
    // un étudiant ennemi est-il à portée ? (pour que les bots se défendent)
    minionNear(f, g) { return g.minions.find(m => m.k >= 0 && m.st !== 2 && foes(g, m.owner, f) && Math.abs(m.x - f.x) < 110 && Math.abs(m.y - f.y) < 90); },
    // en ligne : état compact des étudiants
    packMinions: g => g.minions.map(m => [m.id, m.k, Math.round(m.x), Math.round(m.y), Math.round(m.vx), Math.round(m.vy), m.face, m.st, m.t, m.age, m.owner.id]),
    unpackMinions(g, L) {
      const old = new Map(g.minions.map(m => [m.id, m]));
      g.minions = (L || []).map(a => {
        const m = old.get(a[0]) || {};
        [m.id, m.k, m.x, m.y, m.vx, m.vy, m.face, m.st, m.t, m.age] = a;
        m.owner = g.fighters[a[10]] || g.fighters[0];
        return m;
      });
    },
    has(f) { return !!DEF[f.charId]; },
    ready(f) { return M.has(f) && f.mouvG >= MAX; },
    fx(id, i) { const s = sheets[id]; return s && s.fx && s.fx[i] || null; },
    load(id, skin) {
      const D = DEF[id];
      if (!D) return;
      UT.Assets.toyPic(id, skin); if (D.leger) return; // Amir : pas de planche à part
      // illustration du lancement : préparée d'avance
      if (sheets[id]) return;
      const s = sheets[id] = {};
      // préparées dans un fil à part (js/decoupe.js) : aucune saccade au début du combat
      const img = (kind, sorte, cols, rows, pre = D.pre) => UT.Sprites.planche(D.dir + pre + '-' + kind, sorte, cols, rows);
      img(D.fxKind || 'toymouv-fx', 'toymouv-fx', 2, 2).then(fr => { s.fx = fr; }).catch(e => console.warn('Toy Mouv de ' + id + ' : effets introuvables', e));
      if (D.squad) img('toymouv-squad', 'toymouv-squad', 4, 3).then(fr => {
        s.squad = fr;
        s.squadH = Math.max(...s.squad.filter(Boolean).map(f => f.h));
      }).catch(e => console.warn('Toy Mouv de ' + id + ' : équipe introuvable', e));
      const poses = (sid, pre, px) => img('toymouv', 'toymouv', 3, 2, pre).then(fr => {
        const put = () => {
          const C = UT.Sprites.ready && UT.Sprites.chars[sid];
          if (!C) return setTimeout(put, 200);
          for (const x of fr) if (x) x.ds = 140 / px / C.scale;
          C.anims.mouv = fr;
          const m = UT.App.match, f = m && m.fighters.find(q => q.charId === id); if (f || sid === id) UT.Sprites.prepareMouv(sid, f ? f.skinId : skin);
        };
        put();
      }).catch(e => console.warn('Toy Mouv de ' + sid + ' : poses introuvables', e));
      if (D.forme) UT.Sprites.chargeForme(...D.forme); // le golem de Yac6
      if (UT.Sprites.PLUS[id]) UT.Sprites.chargePlus(id); // poses de son coup chargé
      if (!D.sansPoses) poses(id, D.pre, D.px);
      if (D.form) { poses(D.form.id, D.form.pre, D.form.px); s.pic = new Image(); s.pic.src = UT.FORMS[D.form.id].splash; }
    },

    // ---------------- Règles ----------------
    gain(a, v, dmg, h) {
      if (a && a !== v && !h.mouv && M.has(a) && !(a.golemT > 0)) M.add(a, dmg * GAIN_HIT);
      if (M.has(v) && !(v.golemT > 0)) M.add(v, dmg * GAIN_HURT); // un golem ne recharge pas sa jauge
    },
    add(f, n) {
      const was = f.mouvG;
      f.mouvG = Math.min(MAX, f.mouvG + n);
      if (was < MAX && f.mouvG >= MAX) UT.Audio.play('parry');
    },
    // appelé à chaque image par le Toy ; true = le Toy Mouv part
    tryLaunch(f, g) {
      if (!(f.buf.mouv > 0) || !M.ready(f) || !FROM.has(f.state) || g.cutT > 0 || g.ending > 0) return false;
      const dx = f.dirX();
      if (dx) f.facing = dx;
      M.pars(f, g);
      g.cutT = g.fighters.length > 4 ? Math.round(CUT_T * 0.55) : CUT_T; /* mêlée : annonce plus courte */ g.cutF = f.id; g.cutD = -1;
      UT.Audio.play('mouv'); UT.Audio.play('voix_' + f.charId); // sa voix, s'il en a une
      return true;
    },
    pars(f, g) {
      f.buf.mouv = 0; f.mouvG = 0; f.duoP = null; f.duoC = ''; f.duoT = 0; f.duoAtt = 0;
      f.vx = 0; f.vy = 0; f.fastFall = false; f.flipT = 0; f.floatT = 0; f.wallDir = 0;
      f.startMove('mouv', g);
      f.intangible = Math.max(f.intangible, 2);
    },
    // commandes inversées. Un bot les garde à l'endroit près du vide : sinon il sauterait tout seul
    twist(f, raw, g) {
      // charmé : il marche vers celui qui l'a charmé, sans rien pouvoir faire d'autre (sauf s'il est tombé de l'arène)
      if (f.charmT > 0 && f.charmBy && !f.charmBy.out && g) {
        const m = g.stage.main, d = f.charmBy.x - f.x;
        if (f.x > m.x && f.x < m.x + m.w && f.y <= m.y + 5) return Math.abs(d) < 70 ? {} : d > 0 ? { right: true } : { left: true };
      }
      // aveuglé : un joueur ne voit plus rien (dessin) ; un bot, lui, marche et frappe au hasard, sauf près du vide
      if (f.blindT > 0 && f.isBot && g) {
        const m = g.stage.main, z = Math.floor(g.frame / 24) * 7 + f.id * 13, r = Math.abs(Math.sin(z * 12.9898) * 43758.5) % 1;
        if (f.x > m.x + 150 && f.x < m.x + m.w - 150 && f.y <= m.y + 5) return { left: r < 0.38, right: r > 0.62, attack: g.frame % 24 === 5 && r * 10 % 1 < 0.4 };
      }
      if (!(f.bugT > 0)) return raw;
      if (f.isBot && g) { const m = g.stage.main; if (f.x < m.x + 90 || f.x > m.x + m.w - 90) return raw; }
      return Object.assign({}, raw, { left: raw.right, right: raw.left, up: raw.down, down: raw.up });
    },

    // ---------------- Dessin ----------------
    active(f) { return !f.out && !(f.respawnT > 0) && f.state === 'attack' && f.move && f.move.id === 'mouv' && DEF[f.charId]; },
    drawScene(ctx, g, W, H2) { crazyScene(ctx, g, W, H2); for (const f of g.fighters) { const D = M.active(f); if (D && D.scene) D.scene(ctx, f, g, W, H2); } },
    drawBack(ctx, g) {
      crazyWorld(ctx, g);
      for (const f of g.fighters) {
        const D = M.active(f);
        if (D && D.back) D.back(ctx, f, g);
        if (f.out || f.respawnT > 0) continue;
        // flaque de lait autour des pieds : ennemi ralenti
        if (f.slowT > 0) {
          const fr = M.fx('nasta', 3);
          if (fr) UT.Sprites.drawVfx(ctx, fr, f.x, f.y - 8, 170, { sy: 0.5, alpha: Math.min(1, f.slowT / 20) });
        }
        if (f.glisseT > 0 && f.grounded) { const fr = UT.Sprites.vfx('banane', 'flaque'); if (fr) UT.Sprites.drawVfx(ctx, fr, f.x, f.y + 8, 120, { bottom: true, sy: 0.7, alpha: Math.min(1, f.glisseT / 16) }); } // il patine dans la mousse
        if (f.hasteT > 0) track(ctx, f, g);
        // figurine : elle est posée sur son socle
        if (f.statueT > 0) { const fr = M.fx('toyran', 3); if (fr) UT.Sprites.drawVfx(ctx, fr, f.x, f.y + 9, 150); }
        // cœurs et empreintes autour d'un ennemi charmé
        if (f.charmT > 0) {
          const fr = M.fx('branlyx', 3);
          if (fr) UT.Sprites.drawVfx(ctx, fr, f.x, f.centerY, 205 + Math.sin(g.frame * 0.15) * 8, { rot: g.frame * 0.025, alpha: Math.min(1, f.charmT / 20) });
        }
        // marque sur les ennemis touchés : elle tourne tant que l'effet dure
        if (f.bugT > 0 && f.paraT > 0) envers(ctx, f, g); // touches inversées par Dadil : sa spirale et ses parasites, pas la marque d'Elsaho
        else if (f.bugT > 0) {
          const fr = M.fx('elsaho', 3);
          if (fr) UT.Sprites.drawVfx(ctx, fr, f.x, f.centerY, 200, { rot: g.frame * 0.05, alpha: Math.min(1, f.bugT / 20) });
        }
      }
    },
    drawMinions,
    drawProj(ctx, p) { if (p.wave >= 8 && UT.Duo.dessine2(p)) return p.wave === 9 || UT.Duo.dessineProj(ctx, p); const D = DEF[p.vfxId]; return !!(D && D.proj && D.proj(ctx, p)); },
    // effet posé dans le décor (explosion à l'impact)
    drawFx(ctx, p, k) {
      const fr = M.fx(p.id, p.i);
      if (fr) UT.Sprites.drawVfx(ctx, fr, p.x, p.y, p.size * (k < 0.2 ? 0.5 + k * 2.5 : 1 + (k - 0.2) * 0.15), { flip: p.flip || 1, alpha: k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45 });
    },
    // jauge sous le panneau du joueur
    drawGauge(ctx, f, x, y, w, s, t) {
      const go = f.golemT > 0, k = go ? f.golemT / (f.ch.mue ? f.ch.mue.dure : GB.dure) : f.mouvG / MAX, full = !go && k >= 1, h = 13 * s, // golem : le temps qu'il lui reste
         sl = 5 * s;
      const shape = q => { ctx.beginPath(); ctx.moveTo(x + sl, y); ctx.lineTo(x + sl + (w - sl) * q, y); ctx.lineTo(x + (w - sl) * q, y + h); ctx.lineTo(x, y + h); ctx.closePath(); };
      shape(1); ctx.fillStyle = '#1b2266'; ctx.fill();
      if (k > 0) { shape(k); ctx.fillStyle = full ? (Math.floor(t / 14) % 2 ? '#fff3b0' : GOLD) : go ? f.ch.mue ? f.ch.mue.col : '#8fd42a' : '#ff8a1f'; ctx.fill(); }
      shape(1); ctx.lineWidth = 3 * s; ctx.strokeStyle = INK; ctx.stroke();
      if (full || go) {
        ctx.textAlign = 'center'; ctx.fillStyle = INK;
        ctx.font = `900 ${11 * s}px "Lilita One", "Arial Black", sans-serif`;
        ctx.fillText(go ? f.ch.mue ? f.ch.mue.nom : 'GOLEM' : 'TOY MOUV PRÊT', x + w / 2, y + h / 2 + 0.5 * s);
      }
    },
    // arrêt sur image au lancement : bande de BD, illustration du Toy et nom de l'attaque
    drawCut(ctx, g, W, H2) {
      if (!(g.cutT > 0)) return;
      if (g.cutD >= 0) return UT.Duo.drawCut(ctx, g, W, H2);
      const f = g.fighters[g.cutF], D = f && DEF[f.charId];
      if (!D) return;
      const t = CUT_T - g.cutT, e = 1 - Math.pow(1 - clamp(t / 9, 0, 1), 3), out = clamp(g.cutT / 6, 0, 1);
      const bh = H2 * 0.44 * out, cy = H2 * 0.52, sk = H2 * 0.07, x1 = W * e;
      ctx.save();
      ctx.fillStyle = 'rgba(10,8,24,' + (0.6 * out).toFixed(3) + ')'; ctx.fillRect(0, 0, W, H2);
      const band = (g2, c) => { ctx.beginPath(); ctx.moveTo(-10, cy - bh / 2 + sk - g2); ctx.lineTo(x1 + 10, cy - bh / 2 - sk - g2); ctx.lineTo(x1 + 10, cy + bh / 2 - sk + g2); ctx.lineTo(-10, cy + bh / 2 + sk + g2); ctx.closePath(); if (c) { ctx.fillStyle = c; ctx.fill(); } };
      band(14, INK); band(8, GOLD); band(0, D.col[3]);
      ctx.save(); ctx.clip();
      // rayures plates qui défilent
      ctx.fillStyle = D.col[4];
      const st = W / 9;
      for (let i = -2; i < 11; i++) { const x = i * st + (t * 9) % st; ctx.beginPath(); ctx.moveTo(x + sk * 3, 0); ctx.lineTo(x + sk * 3 + st * 0.4, 0); ctx.lineTo(x + st * 0.4 - sk, H2); ctx.lineTo(x - sk, H2); ctx.closePath(); ctx.fill(); }
      const pic = formPic(f) || UT.Assets.toyPic(f.charId, f.skinId), px = W * 0.24 - (1 - e) * W * 0.3 + t * 0.5;
      if (pic) {
        const pw = Math.min(W * 0.42, H2 * 0.62), ph = pw * pic.height / pic.width;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(pic, px - pw / 2, cy - H2 * 0.25, pw, ph);
      } else UT.Assets.portrait(ctx, f.charId, px, cy, H2 * 0.18);
      ctx.restore();
      // nom de l'attaque, aux couleurs de l'attaque : les lettres tombent une à une et claquent
      const n = D.name.length, T0 = 7, GAP = 1.6, HIT = T0 + n * GAP + 5;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      ctx.globalAlpha = out;
      const slam = clamp(1 - (t - HIT) / 12, 0, 1) * (t >= HIT ? 1 : 0), jit = slam * H2 * 0.012;
      ctx.translate(W * 0.69 + Math.sin(t * 2.3) * jit, cy - sk * 0.1 + Math.cos(t * 2.9) * jit); ctx.rotate(-Math.atan2(sk * 2, W));
      // lettrage du logo, une couleur par lettre (couleurs de l'attaque)
      const LT = UT.Lettres, LIG = lignesNom(D), deux = LIG.length > 1, pal = coulLettres(f.charId, D), h = Math.min(H2 * (deux ? 0.125 : 0.155), W * 0.54 / Math.max(...LIG.map(q => q.w)) * 100), fs = h / 0.74, u = h / 100, res = Math.min(260, Math.ceil(h * 1.6 / 20) * 20);
      // explosion dessinée du Toy, derrière le nom, au moment où la dernière lettre claque
      const ex = t >= HIT && (D.cutImg && UT.Sprites.vfx(f.charId, D.cutImg) || M.fx(f.charId, D.cutFx || 2));
      if (ex) UT.Sprites.drawVfx(ctx, ex, 0, 0, Math.min(W * 0.62, H2 * 0.95) * (1 - 0.45 * slam * slam), { alpha: 0.85 });
      const L = [];
      LIG.forEach((T, li) => { for (const q of T.S) {
        const k = clamp((t - T0 - q.n * GAP) / 6, 0, 1), im = LT.lettre(q.c, pal[q.n % pal.length], res);
        if (k > 0) L.push({ c: q.c, im, x: (q.x + q.g.w / 2 - T.w / 2) * u, z: (1 + (1 - k) * (1 - k) * 1.8) * (1 + 0.12 * slam), y: (deux ? (li - 0.42) * h * 1.2 : 0) + (t > HIT ? Math.sin(t * 0.25 - q.n * 0.6) * h * 0.04 : 0), w: q.g.w * u });
      } });
      // les contours d'abord, pour que les lettres ne se mangent pas entre elles
      const each = (quoi) => { for (const l of L) { ctx.save(); ctx.translate(l.x, l.y); ctx.scale(l.z * u, l.z * u); ctx.drawImage(l.im[quoi], l.im.x, l.im.y, l.im.L, l.im.H); ctx.restore(); } };
      ctx.imageSmoothingQuality = 'high';
      each('dos');
      if (D.deco && t >= HIT) { ctx.save(); D.deco(ctx, L, t, fs); ctx.restore(); }
      each('face');
      // petit « TOY MOUV » au-dessus
      const TM = LT.mesure('TOY MOUV'), kz = H2 * 0.052 / 100, kx = (1 - e) * W * 0.4;
      for (const quoi of ['dos', 'face']) for (const q of TM.S) { const im = LT.lettre(q.c, 'or', 80); ctx.save(); ctx.translate(kx + (q.x + q.g.w / 2 - TM.w / 2) * kz, (deux ? -h * 1.06 : -h * 0.5) - H2 * 0.058); ctx.scale(kz, kz); ctx.drawImage(im[quoi], im.x, im.y, im.L, im.H); ctx.restore(); }
      ctx.restore();
    },
    // bouton tactile : sa jauge se remplit autour, il s'allume quand elle est pleine (caché dans les couloirs du mode Histoire)
    syncButton(g) {
      const b = M._btn || (M._btn = document.querySelector('#touch .tb-mouv'));
      if (!b) return;
      const me = g.fighters.find(f => f.ctrl && f.ctrl.type === 'p1'), on = !!(me && !me.out && M.ready(me));
      const cut = g.cutT > 0 && !(me && UT.Duo.peut(me, g)); // boutons effacés pendant l'animation du nom
      if (cut !== M._cut) { M._cut = cut; document.getElementById('touch').classList.toggle('mouv-cut', cut); }
      if (on !== M._on) { M._on = on; b.classList.toggle('ready', on); }
      const vu = !!(me && M.has(me) && !g.cfg.scene), k = vu ? Math.round(me.mouvG / MAX * 50) / 50 : 0;
      if (vu !== M._vu) { M._vu = vu; b.classList.toggle('vu', vu); }
      if (k !== M._g) { M._g = k; b.style.setProperty('--g', k); }
    }
  };

  for (const id in DEF) UT.CHARS[id].moves.mouv = Object.assign(DEF[id].move, { id: 'mouv' });
})();
