// ============================================================
//  ULTIMATE TOY - DLC « Les Origines Ancestrales », chapitre 6 : la grande glissade (à l'essai, seulement sur l'ordinateur de développement)
//  Yac6, gonflé par la résine, descend la Calanque sur une écorce avec Hac3ne sur le dos. Un énorme rocher les suit.
//  saut : sauter ; en l'air, gauche / droite : tourner (bien retomber donne de l'élan, un tour complet remplit le pet) ; au sol, gauche : freiner
//  attaque : Hac3ne lance un flacon devant (il casse un rocher, il en a trois) ; spécial : le pet turbo
//  UT.Glissade.lance({ suite, retour })
// ============================================================
(function () {
  'use strict';
  if (!UT.CHARS.senju || !UT.CHARS.hac3ne || !UT.PNJ.choupachup || !UT.PNJ.randonneur) return;
  const O = UT.MiniJeux.outils, { mot, jauge, dis, temps, bulle, haut, touches, diff, pioche, alea } = O, TAU = Math.PI * 2, INK = '#120d1a', pret = n => UT.Scenes.pret(n), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const LONG = 38000, ICI = -310, BASE = 110, G = 0.62, TREMPLIN = 300, AVANCE = 820; // AVANCE : la plus grande avance possible sur le rocher
  const POSES = { glisse: [0, 0.9], vite: [0, 0.9], saut: [0.25, 0.86], panique: [0.28, 0.87] }; // [redresser le dessin, où est l'écorce dans l'image]
  let R = null;
  const X = p => p - R.d, Y = y => y - R.cy + BASE;
  // ---------------- La pente : une formule, des tremplins, des trous ----------------
  function T(p) { // plus grand = plus bas
    const q = Math.min(p, LONG) , k = clamp((q - 300) / 900, 0, 1) * clamp((LONG - q) / 900, 0, 1); let y = 0.16 * q + k * (62 * Math.sin(q / 430) + 26 * Math.sin(q / 205 + 1)); if (R) for (const a of R.tremp) if (p >= a && p < a + TREMPLIN) y -= 82 * Math.pow((p - a) / TREMPLIN, 2); return y;
  }
  const pente = p => { let a = p + 5; if (R) for (const t of R.tremp) if (p < t + TREMPLIN && a >= t + TREMPLIN) a = t + TREMPLIN - 0.01; return a - p < 1 ? (T(p) - T(p - 5)) / 5 : (T(a) - T(p)) / (a - p); };
  const trou = p => R.trous.find(t => p > t[0] && p < t[1]);
  function trace(p0) {
    R.tremp = []; R.trous = []; R.obs = []; R.res = []; let p = p0 + 1500, der = ''; const arc = (a, n, pas, h) => { for (let i = 0; i < n; i++) R.res.push({ p: a + i * pas, h: h(n > 1 ? i / (n - 1) : 0) }); };
    while (p < LONG - 1800) {
      const n = p / LONG, L = n < 0.14 ? ['rocher', 'tremplin', 'pin'] : n < 0.35 ? ['rocher', 'tremplin', 'pin', 'trou', 'chute'] : ['rocher', 'tremplin', 'pin', 'trou', 'chute', 'grand', 'deux'], q = der = pioche(L.filter(x => x !== der)); let l = 0;
      if (q === 'rocher' || q === 'chute') { R.obs.push({ q, p, h: alea(74, 94) }); arc(p - 130, 3, 130, u => 120 + 60 * Math.sin(u * Math.PI)); }
      else if (q === 'pin') { R.obs.push({ q, p, h: 104 }); arc(p - 130, 3, 130, u => 130 + 60 * Math.sin(u * Math.PI)); }
      else if (q === 'deux') { R.obs.push({ q: 'rocher', p, h: 78 }, { q: 'pin', p: p + 900, h: 104 }); arc(p + 380, 3, 80, () => 40); l = 900; }
      else if (q === 'tremplin') { R.tremp.push(p); arc(p + TREMPLIN + 90, 4, 110, u => 150 + 80 * Math.sin(u * Math.PI)); l = TREMPLIN + 400; }
      else if (q === 'trou') { const w = alea(250, 330) * diff(0.85, 1, 1.1); R.trous.push([p, p + w]); arc(p - 20, 4, w / 3, u => 110 + 70 * Math.sin(u * Math.PI)); l = w; }
      else { const w = alea(430, 540) * diff(0.85, 1, 1.08); R.tremp.push(p); R.trous.push([p + TREMPLIN, p + TREMPLIN + w]); arc(p + TREMPLIN + 60, 5, w / 5, u => 190 + 90 * Math.sin(u * Math.PI)); l = TREMPLIN + w; } // un tremplin juste avant un grand trou
      p += l + alea(780, 1120) * diff(1.15, 1, 0.9);
    }
    R.gens = [{ id: 'randonneur', pose: 'assis', p: LONG * 0.34, t: 'Vous descendez vite, les gars.' }, { id: 'choupachup', pose: 'coucou', p: LONG * 0.68, t: '…', r: 'MÊME ICI ?!' }].filter(g => g.p > p0); for (const g of R.gens) { R.obs = R.obs.filter(o => Math.abs(o.p - g.p) > 330); while (trou(g.p) || R.tremp.some(a => g.p > a - 60 && g.p < a + TREMPLIN + 60)) g.p += 60; }
  }
  function zero(c, p) {
    R = { t: 0, chutes: R ? R.chutes : 0, coups: R ? R.coups : 0, tours: R ? R.tours : 0, p, y: 0, u: p ? 9 : 0, vy: 0, sol: 1, ang: 0.16, tour: 0, mal: 0, inv: 0, turbo: 0, gaz: 0.4, fl: 3, tfl: 0, gap: 760, tombe: 0, elan: 0, d: p - ICI, cy: 0, tremp: [], trous: [], obs: [], res: [], tir: [], mots: [], gens: [] }; trace(p); R.y = T(p); R.cy = vise(); R.rx = p - R.gap; if (c) c.bar = R;
  }
  const vise = () => 0.45 * Math.min(R.y, T(R.p)) + 0.2 * T(R.p) + 0.35 * T(R.p + 620);

  // ---------------- Les dessins ----------------
  function calanque(ctx) {
    const i = pret('dlc-descente'); if (!i || !R) return; const W = 1780, H = W * i.naturalHeight / i.naturalWidth, d = R.d * 0.045 + 890; for (let n = Math.floor((d - 800) / W); n * W - d < 800; n++) { ctx.save(); ctx.translate(n * W - d, 0); if (n & 1) { ctx.translate(W, 0); ctx.scale(-1, 1); } ctx.drawImage(i, -1, -650 - 10 * Math.sin(R.d / 2600), W + 2, H); ctx.restore(); }
  }
  function sol(ctx) {
    const bouts = []; let a = R.d - 840; const fin = R.d + 840; for (const [g, e] of R.trous) { if (e < a || g > fin) continue; if (g > a) bouts.push([a, g, 1]); a = e; } if (a < fin) bouts.push([a, fin]);
    for (const [g, e] of bouts) {
      const P = []; for (let p = g; p < e; p = Math.min(e, p + 20)) { P.push([X(p), Y(T(p))]); for (const t of R.tremp) if (p < t + TREMPLIN && p + 20 >= t + TREMPLIN && t + TREMPLIN < e) P.push([X(t + TREMPLIN) - 0.5, Y(T(t + TREMPLIN - 0.1))], [X(t + TREMPLIN), Y(T(t + TREMPLIN))]); } P.push([X(e), Y(T(e - 0.1))]);
      const bord = (dy) => { ctx.beginPath(); P.forEach((q, i) => i ? ctx.lineTo(q[0], q[1] + dy) : ctx.moveTo(q[0], q[1] + dy)); }, ferme = () => { ctx.lineTo(P[P.length - 1][0], 700); ctx.lineTo(P[0][0], 700); ctx.closePath(); };
      bord(0); ferme(); ctx.fillStyle = '#fbf6ea'; ctx.fill(); ctx.save(); ctx.clip(); bord(26); ferme(); ctx.fillStyle = '#e2dacb'; ctx.fill(); bord(92); ferme(); ctx.fillStyle = '#c9bfb4'; ctx.fill();
      ctx.strokeStyle = 'rgba(70,58,60,.55)'; ctx.lineWidth = 4; for (let n = Math.floor(g / 170); n * 170 < e; n++) { const p = n * 170 + n * 61 % 70, y = Y(T(p)) + 34 + (n * 37 % 5) * 9, x = X(p); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 16, y + 34); ctx.lineTo(x + 4, y + 66); ctx.stroke(); } ctx.restore();
      ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(P[0][0], 700); P.forEach(q => ctx.lineTo(q[0], q[1])); ctx.lineTo(P[P.length - 1][0], 700); ctx.stroke();
      for (let n = Math.ceil(g / 390); n * 390 < e - 40; n++) { const p = n * 390 + n * 83 % 120; if (p < g + 40 || p > e - 50) continue; n % 3 ? img(ctx, 'dlc-buisson', X(p), Y(T(p)) + 10, 74 + n * 37 % 24, 0, 1) : img(ctx, 'dlc-touffe', X(p), Y(T(p)) + 8, 62, 0, 1); }
    }
  }
  function img(ctx, n, x, y, h, rot, k) { const i = pret(n); if (!i) return; const w = h * i.naturalWidth / i.naturalHeight; ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.drawImage(i, -w / 2, -h * (k === undefined ? 0.5 : k), w, h); ctx.restore(); }
  function goutte(ctx, x, y, k) { img(ctx, 'dlc-goutte', x, y, 52 * k); }
  function flacon(ctx, x, y, n, rot) { img(ctx, 'dlc-flacon-' + n, x, y, 52, rot); } // les vrais flacons : vanille, citron, piment
  function duo(ctx) {
    if (R.tombe > 0 || R.inv > 0 && R.mal <= 0 && Math.floor(R.inv / 5) % 2) return; const n = R.mal > 0 ? 'panique' : !R.sol ? 'saut' : R.u > 15 ? 'vite' : 'glisse', [r, k] = POSES[n], x = X(R.p), y = Y(R.y);
    if (!R.sol) { const s = trou(R.p) ? null : Y(T(R.p)); if (s !== null) { ctx.fillStyle = 'rgba(40,30,40,.25)'; ctx.beginPath(); ctx.ellipse(x, s, 70, 11, Math.atan(pente(R.p)), 0, TAU); ctx.fill(); } }
    img(ctx, 'dlc-ecorce-' + n, x, y - 3, 196, R.ang + r + (R.mal > 0 ? Math.sin(R.t * 0.5) * 0.1 : 0), k);
  }

  // ---------------- La partie ----------------
  const FL = [2, 0, 1]; const dire = (t, coul) => R.mots.push({ t, coul, n: 0 }), poudre = (c, n, x, y, coul) => { for (let i = 0; i < n; i++) c.g.fx.add({ type: 'dot', x: x + alea(-34, 34), y: y + alea(-8, 4), vx: alea(-420, 40), vy: -alea(20, 300), life: 26, size: alea(6, 17), color: coul || pioche(['#fbf6ea', '#d8cfc0']), grav: 12, drag: 0.94 }); };
  function rate(c, t) { R.coups++; R.mal = 38; R.inv = 100; R.u *= 0.6; c.son('hit'); c.g.shake(15); dis(c, ...(t || pioche([['hac3ne', 'MES FLACONS !'], ['yac6', 'Mes GENOUX !'], ['hac3ne', 'T\'as des bras, mais t\'as pas d\'yeux !'], ['yac6', 'C\'est le rocher qui m\'est rentré dedans !']]))); }
  function bouge(c, h, d, libre) { // un pas de glisse ; libre : pendant les scènes, personne ne joue
    const g = c.g; R.t++; for (const k of ['mal', 'inv', 'turbo', 'elan']) if (R[k] > 0) R[k]--; if (d.jump || d.up) R.elan = 8;
    if (R.tombe > 0) { R.y += 9; if (--R.tombe === 0) { const t = R.dt; R.p = t[1] + 110; R.y = T(R.p); R.u = 7; R.vy = 0; R.sol = 1; R.ang = 0.1; R.tour = 0; R.inv = 90; R.mal = 0; } }
    else {
      const s = pente(R.p), but = R.turbo > 0 ? 22 : R.mal > 0 ? 8.5 : clamp(13.2 + (s - 0.16) * 15, 9, 19) * (R.sol && h.left ? 0.62 : 1); if (R.sol || R.turbo > 0) R.u += (but - R.u) * (R.turbo > 0 ? 0.09 : 0.032);
      if (R.sol) {
        const a = R.p; R.p += R.u; const saut = R.elan > 0 && R.mal <= 24, lev = R.tremp.some(t => a < t + TREMPLIN && R.p >= t + TREMPLIN), vs = R.u * s; if (saut || lev || trou(R.p)) { R.sol = 0; R.vy = Math.min(vs, 6) - (saut ? 12.6 : lev ? 2.5 : 0); R.y += R.vy; R.elan = 0; R.tour = 0; R.a0 = R.ang; if (saut) c.son('jump'); else if (lev) c.son('whip', 0.7); } else { R.y = T(R.p); let e = Math.atan(pente(R.p)) - R.ang; e = Math.atan2(Math.sin(e), Math.cos(e)); R.ang += e * 0.35; if (R.t % 4 === 0 && R.u > 9) poudre(c, 1 + (R.u > 15), X(R.p) - 70, Y(R.y)); }
      } else {
        R.p += R.u; if (R.elan > 0 && R.vy > 0 && R.y > T(R.p) - 30) R.elan = 8; R.vy = Math.min(19, R.vy + G * (R.vy < 0 && !(h.jump || h.up) && !libre ? 1.25 : 1)); R.y += R.vy; const v = (h.right ? 1 : 0) - (h.left ? 1 : 0), av = R.ang; if (v) R.ang += v * 0.128; else { let e = Math.atan2(R.vy, R.u) * 0.55 - R.ang; e = Math.atan2(Math.sin(e), Math.cos(e)); R.ang += clamp(e * 0.1, -0.075, 0.075); } R.tour += R.ang - av;
        const q = trou(R.p); if (!q && R.y >= T(R.p)) {
          if (R.y - T(R.p) > 64 + Math.max(0, R.vy)) { const t = R.trous.find(z => R.p >= z[1] && R.p < z[1] + 60); if (t) { tombe(c, t); return; } } // il a tapé le mur de l'autre côté
          const s2 = pente(R.p); let e = Math.atan(s2) - R.ang; e = Math.abs(Math.atan2(Math.sin(e), Math.cos(e))); const dur = R.vy - R.u * s2, n = Math.round(Math.abs(R.tour) / TAU); R.sol = 1; R.y = T(R.p); R.vy = 0; c.son('land', 0.8); poudre(c, 8, X(R.p), Y(R.y));
          if (!libre) { if (e > 1.05) rate(c, ['hac3ne', pioche(['T\'as atterri sur MOI !', 'On glisse sur l\'ÉCORCE, pas sur la tête !'])]); else if (n > 0) { R.tours += n; R.gaz = Math.min(1, R.gaz + 0.5 * n); R.u += 4; c.son('coin'); c.son('cheer', 0.6); dire(n > 1 ? 'DOUBLE TOUR !' : 'TOUR COMPLET !', '#ffd23f'); if (!c.vu.tour) { c.vu.tour = 1; dis(c, 'hac3ne', 'Refais JAMAIS ça !'); } } else if (e < 0.34 && dur > 6) { R.gaz = Math.min(1, R.gaz + 0.14); R.u += 2.2; dire('PROPRE !', '#8fe03a'); } } R.ang = Math.atan2(Math.sin(R.ang), Math.cos(R.ang)); R.tour = 0;
        } else if (q && R.y > T(R.p) + 170) { tombe(c, q); return; }
      }
    }
    R.d += (R.p - ICI - R.d) * 0.3; const v = vise(); R.cy += (v - R.cy) * 0.11; R.cy = Math.min(R.cy, v + 110); R.mots = R.mots.filter(m => ++m.n < 55);
  }
  function tombe(c, t) { R.coups++; R.tombe = 46; R.dt = t; R.sol = 1; R.u = 0; c.son('ko', 0.6); c.g.shake(12); dis(c, ...pioche([['hac3ne', 'Y avait un TROU, Yac !'], ['yac6', 'Je l\'ai vu ! Trop tard, mais je l\'ai vu !']])); }
  function rocher(c, v) { R.rx += v; R.gap = R.p - R.rx; if (R.gap > AVANCE) { R.gap = AVANCE; R.rx = R.p - AVANCE; } }

  UT.Scenes.liste.glissade = {
    id: 'glissade', heros: 'yac6', depart: 0, fixe: O.FIXE, musique: 'poursuite', images: ['dlc-flacon-2', 'dlc-flacon-0', 'dlc-flacon-1', 'dlc-goutte', 'dlc-buisson', 'dlc-touffe', 'dlc-descente', 'dlc-ecorce-glisse', 'dlc-ecorce-vite', 'dlc-ecorce-saut', 'dlc-ecorce-panique', 'dlc-ecorce-rocher', 'dlc-ecorce-pin', 'dlc-choupachup', 'dlc-randonneur'],
    decor: () => O.decor('La descente', '', 'port', 280, calanque),
    debut(c) { O.cache(c); R = null; zero(c, 0); c.noir(1, 0); c.joue(this.ouverture(c)); },
    *ouverture(c) { // pendant l'intro, le rocher arrive derrière eux
      yield 10; c.noir(0, 0.5); yield 30; const dit = (q, t) => { const f = c.dit(q, t); return f && (() => { R.t++; return f(); }); }; if (!c.rejoue) { yield dit('hac3ne', 'Yac. Derrière toi.'); yield dit('yac6', 'Quoi, derrière ? C\'est encore Choupachup ?'); let i = 0; yield () => { R.t++; if (i % 10 === 0) { c.g.shake(6); c.son('hit', 0.4); } rocher(c, i < 60 ? 5.2 : 0); return ++i > 62; }; yield dit('hac3ne', 'Pas vraiment, non.'); yield dit('yac6', 'GLISSE ! GLISSE ! GLISSE !'); } R.rx = R.p - 760; R.gap = 760; R.u = 12; c.son('dash');
    },
    marche(c) {
      const g = c.g, { h, d } = touches(c), une = (k, f) => { if (!c.vu[k]) { c.vu[k] = 1; f(); } }, avant = R.p; temps(c);
      if (d.special && R.gaz >= 1 && R.turbo <= 0 && R.tombe <= 0) { R.gaz = 0; R.turbo = 85; R.mal = 0; c.son('fart', 1.2); g.shake(10); dis(c, ...pioche([['hac3ne', 'PAS AVEC ÇA !'], ['yac6', 'TURBO, MON GARS !'], ['hac3ne', 'Je suis DERRIÈRE, moi !']])); }
      bouge(c, h, d); if (R.turbo > 0 && R.t % 2 === 0) g.fx.add({ type: 'dot', x: X(R.p) - 90, y: Y(R.y) - alea(20, 70), vx: -alea(200, 520), vy: alea(-80, 60), life: 30, size: alea(14, 30), color: pioche(['#8fe03a', '#b8d63c', '#6fbf3a']), grav: -2, drag: 0.94 });
      // les flacons de Hac3ne
      if (R.fl < 3 && ++R.tfl > 540) { R.tfl = 0; R.fl++; c.son('hover'); } if (d.attack && R.fl > 0 && R.tombe <= 0) { R.fl--; R.tir.push({ p: R.p + 20, y: R.y - 150, vy: -4, t: 0, fl: FL[R.fl], coul: ['#f2d98a', '#a5d83c', '#e8483c'][R.fl] }); c.son('whip'); }
      for (const f of R.tir) { f.t++; f.p += R.u + 15; f.vy += 0.42; f.y += f.vy; const o = R.obs.find(o => !o.ko && Math.abs(o.p - f.p) < 62 && !(o.q === 'chute' && o.z > 90)); if (o) { casse(c, o); f.ko = 1; c.son('flacon'); } else if (f.y > T(f.p) + 6) { f.ko = 1; c.son('flacon', 0.6); g.fx.burst(X(f.p), Y(T(f.p)), f.coul, 0.8); } } R.tir = R.tir.filter(f => !f.ko && f.t < 90);
      // les rochers et les pins
      for (const o of R.obs) { if (o.ko) continue; const u = o.p - R.p; if (o.q === 'chute') { o.z = Math.max(0, (u - 430) * 1.5); if (o.z > 0 && u < 900) o.vu = 1; if (o.z === 0 && !o.pose) { o.pose = 1; if (Math.abs(u) < 900) { c.son('land'); g.shake(8); poudre(c, 10, X(o.p), Y(T(o.p))); } } } if (Math.abs(u) < (o.q === 'pin' ? 105 : 66) + R.u * 0.3 && R.y > T(o.p) - o.h * 0.66 && !(o.z > 120)) { if (R.turbo > 0) casse(c, o); else if (R.inv <= 0 && R.tombe <= 0) { o.ko = 1; casse(c, o); rate(c); } } }
      for (const r of R.res) if (!r.ko && Math.abs(r.p - R.p) < 74 && Math.abs(T(r.p) - r.h - (R.y - 80)) < 105) { r.ko = 1; R.gaz = Math.min(1, R.gaz + 0.045); c.son('coin', 0.5); }
      for (const q of R.gens) if (!q.vu && q.p - R.p < 520) { q.vu = 1; dis(c, q.id, q.t); q.n = R.t; } else if (q.r && q.n && R.t - q.n > 75) { dis(c, 'yac6', q.r); q.r = null; }
      // le gros rocher : il roule toujours, et il accélère un peu
      rocher(c, (12.5 + 0.9 * R.p / LONG) * diff(0.93, 1, 1.06) - clamp((520 - R.gap) / 130, 0, 2.4)); // quand il est tout près, il laisse une petite chance if (R.gap < 420 && R.t % 12 === 0) g.shake(5); if (R.gap < 430) une('pres', () => dis(c, 'hac3ne', 'Il est JUSTE LÀ ! Pousse !'));
      if (R.obs.some(o => o.q === 'chute' && o.vu)) une('chute', () => dis(c, 'yac6', 'Il PLEUT des cailloux !'));
      const B = UT.Story.touche, tr = R.trous.find(t => t[0] > R.p && t[0] - R.p < 900); c.consigne(R.p < 2300 ? `<b>${B('jump')}</b> sauter · en l'air, <b>gauche / droite</b> pour tourner` : R.gaz >= 1 ? `<b>${B('special')}</b> LE PET TURBO !` : tr && !c.vu.trou2 ? '<i>UN TROU ! SAUTE AU BORD !</i>' : R.p < 5200 ? `<b>${B('attack')}</b> Hac3ne lance un flacon : il casse les rochers` : ''); if (R.trous.some(t => t[1] < R.p && t[1] > avant - 400)) c.vu.trou2 = 1;
      if (R.gap < 175) { c.consigne(''); return c.joue(this.perdu(c)); } if (R.p > LONG) { c.consigne(''); c.joue(this.arrive(c), () => O.finir(c)); }
    },
    *perdu(c) { c.bu = null; R.chutes++; c.son('ko'); c.g.shake(24); R.mal = 60; let i = 0; yield () => { R.t++; R.mal = 20; R.ang += 0.16; R.y -= 7; R.p += 9; rocher(c, 7); return ++i > 26; }; c.noir(1, 0.15); yield 24; const p = R.p; yield c.dit(...(R.chutes === 1 ? ['yac6', 'Il m\'a roulé DESSUS. Je suis plat.'] : ['hac3ne', 'Encore ? On est à l\'épaisseur d\'une feuille, là.'])); zero(c, p > LONG * 0.67 ? LONG * 0.66 : p > LONG * 0.35 ? LONG * 0.33 : 0); R.u = 11; c.passe = false; c.noir(0, 0.4); yield 12; },
    *arrive(c) { // en bas, c'est plat : tout le monde s'arrête, même le rocher
      const vide = {}; c.bu = null; R.obs = R.obs.filter(o => o.p < R.p); R.turbo = 0; R.rx = Math.max(R.rx, R.p - 900); let i = 0; yield () => { bouge(c, vide, vide, true); if (R.sol) R.u = Math.max(0, R.u * 0.966 - 0.02); const v = Math.max(0, R.p - 265 - R.rx) * 0.035; rocher(c, Math.min(13, v)); return ++i > 150; };
      R.u = 0; c.son('land'); c.g.shake(8); const dit = (q, t) => { const f = c.dit(q, t); return f && (() => { R.t++; return f(); }); }; yield dit('hac3ne', '… Il s\'est arrêté.'); yield dit('yac6', 'Il a eu peur de mes bras.'); yield dit('hac3ne', 'Profites-en. Les cinq minutes, c\'est maintenant.'); c.noir(1, 0.4); yield 26;
    },
    peint(ctx, c) {
      if (!R) return; ctx.lineJoin = 'round'; const t = R.t; sol(ctx);
      for (const q of R.gens) { const x = X(q.p), P = UT.PNJ[q.id], i = pret(P.pic); if (Math.abs(x) > 950 || !i) continue; const [a, b, w, h] = P.poses[q.pose], k = (q.id === 'randonneur' ? 128 : 148) / h; ctx.drawImage(i, a, b, w, h, x - w * k / 2, Y(T(q.p)) - h * k + 4, w * k, h * k); }
      for (const r of R.res) if (!r.ko) { const x = X(r.p); if (Math.abs(x) < 850) goutte(ctx, x, Y(T(r.p)) - r.h + Math.sin(t * 0.1 + r.p) * 5, 1); }
      for (const o of R.obs) { const x = X(o.p); if (o.ko || Math.abs(x) > 1100) continue; const y = Y(T(o.p)), a = Math.atan(pente(o.p)); if (o.q === 'chute') { if (o.z > 0) { ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x, y, 58, 13, a, 0, TAU); ctx.stroke(); } img(ctx, 'dlc-ecorce-rocher', x, y - o.z - o.h * 0.42, o.h * 1.05, o.z * 0.012); } else if (o.q === 'pin') img(ctx, 'dlc-ecorce-pin', x, y + 8, 122, a, 0.94); else img(ctx, 'dlc-ecorce-rocher', x, y - o.h * 0.42, o.h * 1.05, o.p % 6); }
      for (const f of R.tir) flacon(ctx, X(f.p), Y(f.y), f.fl, f.t * 0.35);
      const rx = X(R.rx); if (rx > -1150) { const y = Y(T(R.rx)) - 178; img(ctx, 'dlc-ecorce-rocher', rx, y, 400, R.rx / 190); if (!c.cine && R.t % 5 === 0) poudre(c, 2, rx - 40, y + 176); }
      duo(ctx); for (const m of R.mots) mot(ctx, m.t, X(R.p) + 30, Y(R.y) - 240 - m.n * 1.1, 34, m.coul);
      if (R.u > 15 && !c.cine) { ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const x = 900 - (t * (26 + i % 3 * 7) + i * 431) % 1900, y = -430 + i * 71; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 130 + i * 31 % 90, y + 16); ctx.stroke(); } }
    },
    dessine(ctx, c) {
      if (!R || c.cine) return; const x = c.g.cam.x, y = haut(c.g) + 40, k = (R.gap - 175) / (AVANCE - 175), q = c.bu && c.bu.qui, P = R.gens.find(g => g.id === q); jauge(ctx, x, y, 420, R.p / LONG, '#58c4d8'); mot(ctx, 'La plage', x + 290, y + 9, 22); jauge(ctx, x - 90, y + 38, 240, k, k < 0.3 && R.t % 14 < 7 ? '#ff5a3c' : '#e2dacb'); mot(ctx, 'Rocher', x - 270, y + 47, 21); jauge(ctx, x + 150, y + 38, 120, R.gaz, R.gaz >= 1 && R.t % 12 < 6 ? '#ffd23f' : '#8fe03a'); mot(ctx, 'Pet', x + 240, y + 47, 21);
      for (let i = 0; i < 3; i++) { ctx.globalAlpha = i < R.fl ? 1 : 0.25; flacon(ctx, x + 300 + i * 38, y + 48, FL[i]); } ctx.globalAlpha = 1;
      if (q) bulle(ctx, c, P ? clamp(X(P.p), -700, 700) : X(R.p) + (q === 'yac6' ? 30 : -45), P ? Y(T(P.p)) - 150 : Y(R.y) - (q === 'yac6' ? 165 : 205));
    }
  };
  function casse(c, o) { o.ko = 1; c.son('hit', 0.7); c.g.shake(7); c.g.fx.burst(X(o.p), Y(T(o.p)) - 40, o.q === 'pin' ? '#9c6a3a' : '#e2dacb', 1.3); poudre(c, 8, X(o.p), Y(T(o.p)) - 30, o.q === 'pin' ? '#9c6a3a' : '#e2dacb'); }
  UT.Glissade = { lance(o, dejaVu) { O.rejoue(!!dejaVu); UT.Scenes.lance('glissade', o); }, etat: () => R, T, pente };
})();
