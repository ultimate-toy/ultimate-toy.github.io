// ============================================================
//  ULTIMATE TOY - Les arènes vivantes
//  De temps en temps, il se passe quelque chose dans l'arène : les gabians attaquent,
//  une vague monte sur le quai, la lumière saute à l'Urban… Un panneau prévient toujours avant : on peut sauter, esquiver ou se protéger.
//  g.arn = { k: événement, t: images depuis l'annonce, s: sens (1 = il vient de la gauche), x: endroit visé }.
//  Tout le dessin se déduit de ces 4 valeurs : en ligne, l'hôte n'envoie qu'elles.
// ============================================================
(function () {
  const INK = '#17121f', TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const la = f => !f.out && !(f.respawnT > 0) && !f.cache;
  const ombre = (ctx, x, y, w, k) => { ctx.fillStyle = `rgba(20,14,30,${k})`; ctx.beginPath(); ctx.ellipse(x, y + 4, w, w * 0.15, 0, 0, TAU); ctx.fill(); };
  // un choc : la garde et l'esquive protègent. Le décor fait mal, mais ne donne jamais le K.O. à lui seul (doux) ;
  // celui qui a poussé l'autre dedans garde le mérite s'il tombe à l'eau.
  function choc(g, f, dmg, kb, dir) {
    if (!f.canBeHit() || f.sdT > g.frame) return false;
    const q = f.lastHitBy, t = f.lastHitT; f.sdT = g.frame + 46;
    const r = g.hitFighter(null, f, { dmg, kb, kg: 0, ang: 38, fixed: true, doux: true }, dir, f.x - dir * 20, f.centerY, true);
    if (r === 'hit' && q && g.frame - t < 240) { f.lastHitBy = q; f.lastHitT = t; }
    return r;
  }

  // ---------------- Des ballons qui rebondissent ----------------
  const BAL = { r: 34, v: 780, n: 3, ecart: 34 };
  const balle = (g, a, t, i) => {
    const m = g.stage.main, u = t - i * BAL.ecart, d = BAL.v * u / 60;
    return u < 0 ? null : { x: a.s > 0 ? m.x - 40 + d : m.x + m.w + 40 - d, y: m.y - BAL.r - Math.abs(Math.sin(u * 0.075 + i)) * (120 + 60 * (i % 2)) };
  };
  const ballons = texte => ({
    prep: 85, texte, cote: true, duree: g => (g.stage.main.w + 120) / BAL.v * 60 + BAL.n * BAL.ecart, annonce() { UT.Audio.play('whistle'); },
    step(g, a, t) {
      for (let i = 0; i < BAL.n; i++) {
        const b = balle(g, a, t, i); if (!b) continue;
        for (const f of g.fighters) {
          const c = i * 10 + f.id; if (!la(f) || f.grabbedBy || a.vus.includes(c) || Math.abs(f.x - b.x) > BAL.r + 24 || Math.abs(f.centerY - b.y) > BAL.r + 52) continue;
          if (choc(g, f, 5, 640, a.s)) a.vus.push(c);
        }
      }
    },
    dessine(ctx, g, a, t) {
      const fr = UT.Sprites.vfx('elsaho', 3);
      for (let i = 0; i < BAL.n; i++) { const b = balle(g, a, t, i); if (!b) continue; ombre(ctx, b.x, g.stage.main.y, 24, 0.3); if (fr) UT.Sprites.drawVfx(ctx, fr, b.x, b.y, BAL.r * 2.3, { rot: t * 0.16 * a.s }); }
    },
    conseil(f, g, a, t) { for (let i = 0; i < BAL.n; i++) { const b = balle(g, a, t, i), d = b && (f.x - b.x) * a.s; if (b && d > 0 && d < 190) return 'garde'; } return null; }
  });

  // ---------------- La vague du port : elle pousse vers le mur, puis elle tire vers la mer ----------------
  const V = { monte: 34, reste: 22, descend: 64, haut: 170 };
  const vague = (g, t) => { // avancée de 0 à 1
    if (t < V.monte) return Math.sin(clamp(t / V.monte, 0, 1) * Math.PI / 2);
    return t < V.monte + V.reste ? 1 : 1 - Math.pow(clamp((t - V.monte - V.reste) / V.descend, 0, 1), 1.4);
  };
  const front = (g, t) => { const m = g.stage.main; return m.x - 160 + (m.w * 0.56 + 160) * vague(g, t); };

  // ---------------- Les gabians ----------------
  const GAB = [[0, 0], [250, 13], [-250, 26]];
  const gabian = (g, a, t, i) => { // où est le i-ème gabian ?
    const [dx, d] = GAB[i], m = g.stage.main, cx = clamp(a.x + dx, m.x + 70, m.x + m.w - 70), u = t - d, haut = -330;
    if (u < 0) { const k = clamp(1 + u / 85, 0, 1); return { cx, x: cx - a.s * (270 + 900 * (1 - k)), y: m.y + haut - 160 * (1 - k) + Math.sin((t + i * 30) * 0.12) * 10, st: 'arme', u }; }
    if (u < 15) { const k = u / 15; return { cx, x: cx - a.s * 270 * (1 - k), y: m.y + haut * (1 - k * k), st: 'frappe', u }; }
    if (u < 55) return { cx, x: cx, y: m.y, st: 'plante', u: u - 15 };
    const k = (u - 55) / 50; return { cx, x: cx + a.s * 700 * k * k, y: m.y - 620 * k, st: 'repos', u };
  };

  const EVTS = {
    quartier: ballons('LES PETITS JOUENT AU FOOT !'),
    frappes: ballons('ÇA TIRE AU BUT !'),
    vague: {
      prep: 95, texte: 'UNE VAGUE !', cote: true, sens: 1, duree: () => V.monte + V.reste + V.descend, annonce() { UT.Audio.play('beam'); },
      step(g, a, t) {
        const m = g.stage.main, x = front(g, t); if (t === 2) { UT.Audio.play('splash'); g.shake(7); }
        if (t < V.monte && t % 4 === 0) g.fx.splash(x - 30, m.y - 60);
        for (const f of g.fighters) {
          if (!la(f) || f.grabbedBy || f.x > x || f.x < m.x || f.y < m.y - 120) continue;
          if (t < V.monte + 4) { if (!a.vus.includes(f.id) && choc(g, f, 6, 620, 1)) a.vus.push(f.id); }
          else if (t > V.monte + V.reste && f.grounded && f.state !== 'guard') { f.x -= 4.4; f.px = f.x; } // le reflux entraîne vers la mer
        }
      },
      devant(ctx, g, a, t) {
        const m = g.stage.main, k = vague(g, t); if (t < 0 || k <= 0.02) return;
        const x = front(g, t), g0 = (g.stage.view ? g.stage.view.l : m.x - 300) - 80, H = V.haut * (t < V.monte ? 0.55 + 0.45 * k : k), bas = m.y + 130, r = t >= V.monte + V.reste, y = m.y;
        const corps = () => {
          ctx.beginPath(); ctx.moveTo(g0, bas); ctx.lineTo(g0, y - H * 0.55);
          for (let i = 1; i <= 6; i++) { const q = g0 + (x - 150 - g0) * i / 6; ctx.quadraticCurveTo(q - (x - 150 - g0) / 12, y - H * 0.55 - 26 - Math.sin(t * 0.2 + i) * 9, q, y - H * (0.55 + 0.03 * i)); }
          if (r) ctx.quadraticCurveTo(x - 50, y - H * 0.5, x + 26, y + 8); // elle s'en va, toute plate
          else { ctx.quadraticCurveTo(x - 90, y - H * 1.12, x + 6, y - H * 0.98); ctx.quadraticCurveTo(x + 54, y - H * 0.9, x + 46, y - H * 0.62); ctx.quadraticCurveTo(x + 12, y - H * 0.84, x - 22, y - H * 0.56); ctx.quadraticCurveTo(x - 46, y - H * 0.2, x + 30, y + 8); }
          ctx.quadraticCurveTo(x + 6, y + 46, x - 70, y + 62); ctx.quadraticCurveTo(x - 130, y + 74, x - 210, bas); ctx.closePath(); // elle s'étale sur le quai
        };
        ctx.save(); ctx.lineJoin = 'round'; corps(); ctx.fillStyle = 'rgba(38,140,190,.86)'; ctx.fill(); ctx.save(); ctx.clip();
        for (const [d, c] of [[34, 'rgba(110,205,232,.75)'], [78, 'rgba(24,104,160,.55)']]) { ctx.strokeStyle = c; ctx.lineWidth = 16; ctx.beginPath(); for (let q = g0; q < x + 60; q += 22) { const yy = y - H * 0.55 + d + Math.sin(q * 0.022 + t * 0.16) * 9; q === g0 ? ctx.moveTo(q, yy) : ctx.lineTo(q, yy); } ctx.stroke(); }
        ctx.restore(); corps(); ctx.lineWidth = 7; ctx.strokeStyle = INK; ctx.stroke();
        const mousse = []; for (let i = 0; i < 7; i++) mousse.push([x + 34 - i * 21, y - H * (r ? 0.06 + i * 0.05 : 0.92 + Math.sin(i + t * 0.3) * 0.04), 15 + (i * 7) % 9]); for (const [a1, b1, c1] of [[34, 4, 17], [20, 26, 15], [-2, 42, 18], [-34, 52, 14], [-64, 60, 18], [-98, 68, 14], [-130, 80, 17], [-160, 96, 14]]) mousse.push([x + a1, y + b1, c1 + Math.sin(t * 0.2 + a1) * 2]);
        ctx.fillStyle = INK; for (const [a1, b1, c1] of mousse) { ctx.beginPath(); ctx.arc(a1, b1, c1 + 4, 0, TAU); ctx.fill(); } ctx.fillStyle = '#f4fbff'; for (const [a1, b1, c1] of mousse) { ctx.beginPath(); ctx.arc(a1, b1, c1, 0, TAU); ctx.fill(); }
        ctx.restore();
      },
      conseil(f, g, a, t) { const m = g.stage.main; if (f.x > m.x + m.w * 0.6) return null; if (t < 0) return 'droite'; if (t < V.monte) return f.x - front(g, t) < 200 && f.x > front(g, t) - 60 ? 'garde' : null; return f.x < front(g, t) ? 'droite' : null; }
    },
    gabians: {
      prep: 100, texte: 'LES GABIANS ATTAQUENT !', duree: () => 135, vise: true, annonce() { UT.Audio.play('hover'); UT.Soldats.charge(['v']); },
      step(g, a, t) {
        const m = g.stage.main;
        for (let i = 0; i < 3; i++) {
          const b = gabian(g, a, t, i); if (b.st === 'frappe' && b.u === 0) UT.Audio.play('dash');
          if (b.st === 'plante' && b.u === 0) { UT.Audio.play('guard'); g.shake(5); g.fx.dust(b.x, m.y, a.s, 1); }
          if (b.st !== 'frappe') continue;
          for (const f of g.fighters) { const c = i * 10 + f.id; if (la(f) && !f.grabbedBy && !a.vus.includes(c) && Math.abs(f.x - b.x) < 62 && Math.abs(f.centerY - (b.y - 45)) < 80 && choc(g, f, 7, 760, a.s)) a.vus.push(c); }
        }
      },
      dessine(ctx, g, a, t) {
        for (let i = 0; i < 3; i++) { const b = gabian(g, a, t, i); if (b.st === 'arme' || b.st === 'frappe') cible(ctx, b.cx, g.stage.main.y, 56, clamp(1 + b.u / 100, 0.15, 1), '#ff3d5a', t); }
        for (let i = 0; i < 3; i++) { const b = gabian(g, a, t, i); UT.Soldats.pose(ctx, UT.Soldats.figurant('v', { dir: a.s, st: b.st === 'arme' && b.u < -34 ? 'repos' : b.st, vy: -100, t: Math.max(0, b.u), age: t + i * 25 + 200 }), b.x, b.y, {}); }
      },
      conseil(f, g, a, t) { for (let i = 0; i < 3; i++) { const b = gabian(g, a, t, i); if (b.u > -70 && b.u < 15 && Math.abs(f.x - b.cx) < 95) return b.u > -9 ? 'garde' : f.x > b.cx ? 'droite' : 'gauche'; } return null; }
    },
    noir: { // la lumière saute : on ne voit plus qu'autour des Toys
      prep: 70, texte: 'LA LUMIÈRE VA SAUTER !', duree: () => 400, annonce() { UT.Audio.play('guard'); },
      step(g, a, t) { if (t === 1) UT.Audio.play('back'); if (t === 385) UT.Audio.play('select'); },
      voile(ctx, g, a, t, W, H) {
        const k = t < 0 ? (t > -40 && Math.sin(t * 1.7) > 0.45 ? 0.5 : 0) : t < 10 ? t / 10 : t > 385 ? Math.max(0, (400 - t) / 15) : 1; if (k <= 0) return;
        const c = this.toile = this.toile || document.createElement('canvas'), w = 240, h = Math.max(1, Math.round(w * H / W)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
        const x = c.getContext('2d'), z = g.cam.z * w / W, trou = (X, Y, R) => { const px = w / 2 + (X - g.cam.x) * z, py = h / 2 + (Y - g.cam.y) * z, r = R * z, G = x.createRadialGradient(px, py, r * 0.35, px, py, r); G.addColorStop(0, 'rgba(0,0,0,1)'); G.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = G; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); };
        x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, w, h); x.fillStyle = `rgba(6,5,18,${0.93 * k})`; x.fillRect(0, 0, w, h); x.globalCompositeOperation = 'destination-out';
        for (const f of g.fighters) if (la(f)) trou(f.x, f.y - 56, 185); for (const p of g.projs) trou(p.x, p.y, 90);
        ctx.imageSmoothingEnabled = true; ctx.drawImage(c, 0, 0, W, H);
      }
    },
    fumigenes: {
      prep: 70, texte: 'LES FUMIGÈNES !', duree: () => 420, annonce() { UT.Audio.play('cheer'); }, step() { },
      devant(ctx, g, a, t) {
        const m = g.stage.main, k = clamp(t / 60, 0, 1) * clamp((420 - t) / 90, 0, 1), c = g.cam.x; if (k <= 0) return; ctx.save();
        for (let i = 0; i < 26; i++) {
          const x = c - 1000 + ((i * 347 + t * (0.8 + (i % 4) * 0.3) * a.s) % 2000 + 2000) % 2000, y = m.y - 20 - (i * 67) % 210 + Math.sin(t * 0.03 + i) * 10, r = (130 + (i * 37) % 90) * (0.6 + 0.4 * k);
          ctx.globalAlpha = k * 0.5 * clamp((1000 - Math.abs(x - c)) / 250, 0, 1); ctx.drawImage(bouffee(i % 3 ? '96,184,236' : '244,250,255'), x - r, y - r * 0.8, r * 2, r * 1.6);
        }
        ctx.restore();
      }
    }
  };
  // une bouffée de fumée, dessinée une seule fois par couleur
  const BOUF = {};
  function bouffee(col) {
    if (BOUF[col]) return BOUF[col]; const c = BOUF[col] = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
    for (const [X, Y, R] of [[64, 66, 58], [38, 52, 34], [90, 48, 36], [58, 34, 30], [84, 86, 34], [36, 86, 30]]) { const G = x.createRadialGradient(X, Y, 0, X, Y, R); G.addColorStop(0, `rgba(${col},.6)`); G.addColorStop(0.55, `rgba(${col},.38)`); G.addColorStop(1, `rgba(${col},0)`); x.fillStyle = G; x.fillRect(0, 0, 128, 128); }
    return c;
  }
  // un rond au sol montre où ça va tomber ; il se remplit jusqu'à l'impact
  function cible(ctx, x, y, r, k, col, t) {
    ctx.save(); ctx.translate(x, y + 4); ctx.scale(1, 0.2); ctx.fillStyle = 'rgba(20,14,30,.4)'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
    ctx.globalAlpha = 0.65 + 0.35 * Math.sin(t * 0.4); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, r * k, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = col; ctx.stroke(); ctx.restore();
  }

  // ce qui peut arriver dans chaque arène (les autres restent calmes : ni tram, ni voiture, ni chariots, ni pics de jade, demande du 25/12)
  const LIEUX = {
    cite: ['quartier'], port: ['vague', 'gabians'], velodrome: ['fumigenes', 'frappes'],
    stade: ['frappes', 'gabians'], urban: ['noir', 'frappes']
  };
  const NOMS = Object.keys(EVTS);
  const actif = g => !g.training && !g.cfg.scene && !g.cfg.calme && UT.STAGE_ORDER.includes(g.stage.id) && LIEUX[g.stage.id] && UT.Save.data.settings.arenes !== false;
  const temps = a => a.t - EVTS[a.k].prep;

  function lance(g, k) {
    const E = EVTS[k], V0 = g.fighters.filter(la), v = V0[Math.floor(Math.random() * V0.length)], m = g.stage.main;
    g.arn = { k, t: 0, s: E.sens || (Math.random() < 0.5 ? 1 : -1), x: Math.round(v ? v.x : m.x + m.w / 2), vus: [], n: (g.arnN = (g.arnN || 0) + 1) };
    E.annonce(g);
  }
  function step(g) {
    if (g.countdown > 0 || g.cine) return;
    const a = g.arn;
    if (!a) {
      if (!actif(g) || g.ending > 0) return;
      if (g.arnT === undefined) g.arnT = 540 + Math.random() * 300; // le premier après 9 à 14 secondes
      if (--g.arnT <= 0) { const L = LIEUX[g.stage.id], i = g.arnN || 0; lance(g, L[(i + (g.arnD = g.arnD === undefined ? Math.floor(Math.random() * L.length) : g.arnD)) % L.length]); }
      return;
    }
    a.t++; const E = EVTS[a.k], t = temps(a);
    if (t >= 0 && !(g.ending > 0)) E.step(g, a, t);
    if (t >= E.duree(g)) { g.arn = null; g.arnT = 840 + Math.random() * 480; } // puis toutes les 14 à 22 secondes
  }

  // le panneau : « ! », le texte, et une flèche du côté d'où ça vient
  function panneau(ctx, g, W, H) {
    const a = g.arn; if (!a) return; const E = EVTS[a.k], t = temps(a); if (t > 12) return;
    const T = clamp(W * 0.027, 17, 34), e = clamp(a.t / 7, 0, 1), k = e < 1 ? 0.5 + 0.62 * e : 1 + 0.03 * Math.sin(a.t * 0.35), y = H * 0.27;
    ctx.save(); ctx.globalAlpha = t > 0 ? 1 - t / 12 : 1; ctx.font = `900 ${T}px "Lilita One", "Arial Black", sans-serif`; ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    const w = ctx.measureText(E.texte).width / 2 + T * 1.7, h = T * 0.92;
    ctx.translate(W / 2, y); ctx.scale(k, k); ctx.rotate(-0.018);
    const forme = () => { ctx.beginPath(); ctx.moveTo(-w + 12, -h); ctx.lineTo(w, -h * 0.94); ctx.lineTo(w - 12, h); ctx.lineTo(-w, h * 0.94); ctx.closePath(); };
    ctx.translate(5, 6); forme(); ctx.fillStyle = INK; ctx.fill(); ctx.translate(-5, -6); forme(); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = T * 0.17; ctx.strokeStyle = INK; ctx.stroke();
    ctx.fillStyle = '#e8283c'; ctx.beginPath(); ctx.moveTo(-w + T * 0.55, h * 0.62); ctx.lineTo(-w + T * 1.3, -h * 0.68); ctx.lineTo(-w + T * 2.05, h * 0.62); ctx.closePath(); ctx.fill(); ctx.lineWidth = T * 0.12; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `900 ${T * 0.8}px "Lilita One", "Arial Black", sans-serif`; ctx.fillText('!', -w + T * 1.3, T * 0.1);
    ctx.fillStyle = INK; ctx.font = `900 ${T}px "Lilita One", "Arial Black", sans-serif`; ctx.fillText(E.texte, T * 0.75, T * 0.05); ctx.restore();
    if (E.cote && Math.floor(a.t / 9) % 2 === 0) { // flèche clignotante au bord de l'écran
      const z = g.cam.z * W / g.W, yy = clamp(H / 2 + (g.stage.main.y - 70 - g.cam.y) * z, H * 0.35, H * 0.8), q = clamp(W * 0.032, 22, 42); ctx.save(); ctx.translate(a.s > 0 ? q * 1.3 : W - q * 1.3, yy); ctx.scale(a.s * q, q); ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(-0.9, -0.4); ctx.lineTo(0, -0.4); ctx.lineTo(0, -0.95); ctx.lineTo(1, 0); ctx.lineTo(0, 0.95); ctx.lineTo(0, 0.4); ctx.lineTo(-0.9, 0.4); ctx.closePath(); ctx.lineWidth = 0.34; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = '#e8283c'; ctx.fill(); ctx.restore();
    }
  }
  const joue = (g, f, ...r) => { const a = g.arn, E = a && EVTS[a.k]; if (E && E[f]) E[f](...r); };

  UT.Arenes = {
    EVTS, LIEUX, step, lance, panneau,
    charge(g) { for (const k of LIEUX[g.stage.id] || []) if (k === 'gabians') UT.Soldats.charge(['v']); },
    dessine(ctx, g) { if (g.arn) joue(g, 'dessine', ctx, g, g.arn, temps(g.arn)); },
    devant(ctx, g) { if (g.arn) joue(g, 'devant', ctx, g, g.arn, temps(g.arn)); },
    voile(ctx, g, W, H) { if (g.arn) joue(g, 'voile', ctx, g, g.arn, temps(g.arn), W, H); },
    // pour les bots : 'garde', 'gauche' ou 'droite' s'il y a un danger
    conseil(f, g) { const a = g.arn, E = a && EVTS[a.k]; return E && E.conseil ? E.conseil(f, g, a, temps(a)) : null; },
    // en ligne
    pack: g => g.arn ? [NOMS.indexOf(g.arn.k), g.arn.t, g.arn.s, g.arn.x] : undefined,
    unpack(g, v) { const k = Array.isArray(v) && NOMS[v[0]]; g.arn = k && v.slice(1, 4).every(Number.isFinite) ? { k, t: v[1], s: v[2] < 0 ? -1 : 1, x: v[3], vus: [] } : null; }
  };
})();
