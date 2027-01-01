// ============================================================
//  ULTIMATE TOY - DLC « Les Origines Ancestrales », chapitre 7 : Tape-pets (à l'essai, seulement sur l'ordinateur de développement)
//  Des petits pets sortent des trous de la berge. Yac6 tape les verts, jamais les blancs : ce sont les parfums de Hac3ne.
//  Clavier : les flèches choisissent le trou, attaque tape. Souris ou doigt : on touche directement le trou.
//  Un pet qui s'échappe fait monter l'odeur ; à 100, on repart du dernier tiers. UT.TapePets.lance({ suite, retour })
// ============================================================
(function () {
  'use strict';
  if (!UT.CHARS.senju || !UT.CHARS.hac3ne || !UT.CHARS.petsournois || !UT.PNJ.choupachup) return;
  const O = UT.MiniJeux.outils, { mot, jauge, dis, temps, bulle, haut, touches, toy, tour, diff, pioche, alea } = O, TAU = Math.PI * 2, INK = '#120d1a', pret = n => UT.Scenes.pret(n), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const DUREE = 3600, HERBE = -128, TROUS = [[-430, -8], [0, -22], [430, -8], [-430, 178], [0, 192], [430, 178]], RX = 122, RY = 34, SORT = 11; // six trous ; SORT : le temps pour sortir la tête
  // les pets : [teinte, taille, coups à donner, odeur quand il s'échappe, temps dehors]
  const PETS = { vert: ['#a6e87c', 1.65, 1, 9, 1], vif: ['#f0e860', 1.35, 1, 7, 0.62], costaud: ['#5fae62', 2.1, 3, 15, 1.75], blanc: [null, 1, 1, 0, 1.15] };
  let R = null;

  // ---------------- Les dessins : le pet du créateur, teinté, gardé une fois prêt ----------------
  const teints = {};
  function dessin(k, anim, i) {
    const n = k + anim + i, S = UT.Sprites; if (teints[n]) return teints[n]; if (!S.chars.petsournois) return null;
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 420; c.height = 360; S.draw(x, 'petsournois', S.get('petsournois', anim, i), { x: 210, y: 330, facing: 1, skin: 'petsournois_base', scale: 2 });
    x.setTransform(1, 0, 0, 1, 0, 0); const m = document.createElement('canvas'), y = m.getContext('2d'); m.width = 420; m.height = 360; y.drawImage(c, 0, 0); y.globalCompositeOperation = 'source-in'; y.fillStyle = PETS[k][0]; y.fillRect(0, 0, 420, 360); x.globalCompositeOperation = 'multiply'; x.drawImage(m, 0, 0); return (teints[n] = c);
  }
  function parfum(ctx, t) { // un petit nuage blanc et son flacon
    for (const [e, col] of [[7, INK], [0, '#fffdf6']]) { ctx.fillStyle = col; for (const [a, b, r] of [[-46, -34, 32], [46, -34, 32], [-24, -66, 36], [26, -68, 36], [0, -38, 44]]) { ctx.beginPath(); ctx.arc(a, b + Math.sin(t * 0.08 + a) * 2, r + e, 0, TAU); ctx.fill(); } }
    const i = pret('objet-parfum'); if (i) { const h = 96, w = h * i.naturalWidth / i.naturalHeight; ctx.drawImage(i, -w / 2 + 6, -104, w, h); }
  }
  function berge(ctx) { // notre rive, au premier plan
    const i = pret('dlc-riviere'); if (i) ctx.drawImage(i, -800, HERBE - 760, 1600, 1600 * 832 / 1248);
    ctx.lineJoin = 'round'; ctx.fillStyle = '#a8764a'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-820, HERBE); ctx.lineTo(820, HERBE); ctx.lineTo(820, 320); ctx.lineTo(-820, 320); ctx.fill();
    ctx.fillStyle = '#93633c'; for (let n = 0; n < 34; n++) { const x = -780 + n * 379 % 1560, y = HERBE + 60 + n * 97 % 330; ctx.beginPath(); ctx.ellipse(x, y, 34 + n * 13 % 40, 7, 0, 0, TAU); ctx.fill(); }
    ctx.lineWidth = 4; for (let n = 0; n < 13; n++) { const x = -760 + n * 523 % 1530, y = HERBE + 84 + n * 151 % 290, r = 9 + n * 7 % 12; ctx.fillStyle = '#c9bfa8'; ctx.beginPath(); ctx.ellipse(x, y, r * 1.4, r, 0.2, 0, TAU); ctx.fill(); ctx.stroke(); }
    ctx.lineWidth = 6; ctx.fillStyle = '#86b544'; ctx.beginPath(); ctx.moveTo(-820, HERBE - 16); ctx.lineTo(820, HERBE - 16); ctx.lineTo(820, HERBE + 24); for (let x = 820, n = 0; x > -820; x -= 41, n++) ctx.quadraticCurveTo(x - 20, HERBE + 40 + n * 17 % 22, x - 41, HERBE + 20); ctx.closePath(); ctx.fill(); ctx.stroke();
    const h = pret('dlc-touffe'); if (h) for (let n = 0; n < 15; n++) { const w = 62 + n * 29 % 34; ctx.drawImage(h, -800 + n * 112 + n * 47 % 40, HERBE + 2 - w * 0.8, w, w * 0.8); }
  }
  function trou(ctx, n, avant) { // avant : le bord de devant, par-dessus ce qui sort
    const [x, y] = TROUS[n], i = pret('dlc-trou'), k = RX / 103, q = RY / 41; if (!i) return; ctx.save(); if (avant) { ctx.beginPath(); ctx.moveTo(x - 200, y); ctx.lineTo(x - RX, y); ctx.ellipse(x, y, RX, RY, 0, Math.PI, 0, true); ctx.lineTo(x + 200, y); ctx.lineTo(x + 200, y + 160); ctx.lineTo(x - 200, y + 160); ctx.closePath(); ctx.clip(); }
    ctx.drawImage(i, x - 137 * k, y - 73 * q, 271 * k, 141 * q); ctx.restore();
  }

  // ---------------- Ce qui sort des trous ----------------
  const libre = () => R.T.map((o, n) => o ? -1 : n).filter(n => n >= 0), duree = k => Math.round((92 - 32 * R.t / DUREE) * diff(1.25, 1, 0.82) * PETS[k][4]);
  function sort(k, n, dur) { if (n === undefined) { const L = libre().filter(x => x !== R.der); if (!L.length) return; n = pioche(L); } if (R.T[n]) return; R.der = n; R.T[n] = { k, t: 0, dur: dur || duree(k), pv: PETS[k][2], ko: 0, mal: 0 }; UT.Audio.play('hover'); }
  const leve = o => o.ko ? 1 : clamp(Math.min(o.t / SORT, (o.dur + SORT * 2 - o.t) / SORT), 0, 1); // 0 caché, 1 dehors
  function vague() { // de plus en plus vite ; le parfum attire les pets : après lui, il en vient deux
    const n = R.t / DUREE, r = Math.random(), blancs = R.T.filter(o => o && o.k === 'blanc').length, k = r < 0.2 && blancs < (n > 0.6 ? 2 : 1) && R.t > 260 ? 'blanc' : n > 0.18 && r < 0.36 ? 'vif' : n > 0.3 && r < 0.5 && !R.T.some(o => o && o.k === 'costaud') ? 'costaud' : 'vert';
    sort(k); if (k === 'blanc' || n > 0.55 && Math.random() < 0.35) sort('vert'); R.prog = R.t + (56 - 28 * n) * diff(1.25, 1, 0.86) + alea(0, 14);
  }
  function zero(t) { const a = R; R = { t, T: [null, null, null, null, null, null], sel: 1, odeur: 0, prog: t + 50, coup: 0, repos: 0, der: -1, suite: 0, nb: a ? a.nb : 0, casses: a ? a.casses : 0, chutes: a ? a.chutes : 0, prout: t < DUREE * 0.5 ? DUREE * 0.5 : 0, h: 0, x: TROUS[1][0], y: TROUS[1][1] }; }
  function fuite(c, x, y, k) { for (let i = 0; i < 12; i++) c.g.fx.add({ type: 'dot', x: x + alea(-40, 40), y: y - 40, vx: alea(-160, 160), vy: -alea(120, 420), life: 40, size: alea(12, 28), color: pioche(['#8fe03a', '#b8d63c', '#6fb52e']), grav: -4, drag: 0.94 }); c.son('fart', k === 'costaud' ? 0.9 : 0.5); }

  const zoneDoigt = e => { // un doigt ou la souris : le trou le plus proche
    const c = UT.Scenes.enCours(); if (!R || !c || c.def && c.def.id !== 'tapepets' || c.cine || c.g.paused || e.target.closest && e.target.closest('button')) return;
    const r = document.getElementById('game').getBoundingClientRect(), g = c.g, z = g.cam.z, x = ((e.clientX - r.left) / r.width * g.W - g.W / 2) / z + g.cam.x, y = ((e.clientY - r.top) / r.height * g.H - g.H / 2) / z + g.cam.y;
    let b = -1, m = 230; TROUS.forEach(([a, q], n) => { const d = Math.hypot(a - x, (q - 55 - y) * 1.15); if (d < m) { m = d; b = n; } }); if (b >= 0) R.doigt = b;
  };
  const cacheBoutons = oui => { for (const s of ['.stick-zone', '.tbtns']) { const e = document.querySelector('#touch ' + s); if (e) e.style.display = oui ? 'none' : ''; } }; // au téléphone, on touche les trous : les boutons gêneraient

  UT.Scenes.liste.tapepets = {
    id: 'tapepets', heros: 'yac6', depart: 0, fixe: O.FIXE, musique: 'poursuite', images: ['dlc-trou', 'dlc-touffe', 'dlc-riviere', 'objet-parfum', 'dlc-choupachup'],
    decor: () => O.decor('La berge', '', 'cite', 280, berge),
    debut(c) { O.cache(c); R = null; zero(0); c.noir(1, 0); c.joue(this.ouverture(c)); },
    *ouverture(c) {
      yield 10; c.noir(0, 0.6); yield 40; if (c.rejoue) return;
      yield c.dit('yac6', 'Pourquoi y a des trous partout ?'); R.T[1] = { k: 'vert', t: 0, dur: 9999, pv: 1, ko: 0, mal: 0 }; c.son('fart', 0.5); for (let i = 0; i < 40; i++) { if (R.T[1].t < SORT) R.T[1].t++; yield 1; }
      yield c.dit('hac3ne', 'Yac. Y a un pet qui te regarde.'); yield c.dit('yac6', 'Je le connais pas, lui.');
      yield c.dit('hac3ne', 'Je pose mes parfums, ça les attire. Toi, tu tapes. Les VERTS. Pas les flacons.'); yield c.dit('yac6', 'Taper des pets. Tranquille, mon gars. J\'ai fait ça toute ma vie.'); R.T[1] = null;
    },
    frappe(c, n) {
      const g = c.g, [x, y] = TROUS[n], o = R.T[n]; R.sel = n; R.x = x; R.y = y; R.coup = 16; R.repos = 9; c.son('whip', 0.5);
      if (!o || o.ko || leve(o) < 0.35) { R.suite = 0; return; } o.mal = 9; g.fx.spark(x, y - 60, '#ffd23f', 1); g.shake(o.k === 'costaud' ? 8 : 4);
      if (o.k === 'blanc') {
        R.T[n] = null; R.suite = 0; R.casses++; R.odeur += diff(8, 12, 16); c.son('flacon', 1); c.son('hit', 0.6); g.shake(14); for (let i = 0; i < 16; i++) g.fx.add({ type: 'dot', x, y: y - 60, vx: alea(-420, 420), vy: -alea(100, 520), life: 34, size: alea(5, 13), color: pioche(['#ffffff', '#ffd98a', '#f0a840']), grav: 24, drag: 0.97 });
        dis(c, ...pioche([['hac3ne', 'MON PARFUM ! Deux cents euros, celui-là !'], ['hac3ne', 'Le VERT, Yac ! LE VERT !'], ['yac6', 'Il m\'a regardé bizarre, le flacon.'], ['hac3ne', 'Touche encore un flacon, et je te vaporise.']])); for (let i = 0; i < 2; i++) sort('vif'); return; // le parfum renversé en attire d'autres
      }
      c.son('hit', 0.8); if (--o.pv > 0) { o.t = Math.min(o.t, SORT + 4); return; }
      o.ko = 1; o.sens = Math.random() < 0.5 ? -1 : 1; R.nb++; R.suite++; R.odeur = Math.max(0, R.odeur - (o.k === 'costaud' ? 6 : 3)); g.fx.burst(x, y - 60, PETS[o.k][0], 1); if (R.suite > 2) g.fx.text(R.suite + ' à la suite', x, y - 170, '#ffd23f'); if (R.suite === 10) dis(c, 'yac6', 'Dix ! J\'ai jamais été aussi propre !'); if (R.suite === 20) dis(c, 'hac3ne', 'Ok. Là, je suis impressionné.');
    },
    marche(c) {
      const g = c.g, { h, d } = touches(c), une = (k, f) => { if (!c.vu[k]) { c.vu[k] = 1; f(); } }; temps(c); R.t++; if (R.coup > 0) R.coup--; if (R.repos > 0) R.repos--;
      // le trou choisi
      let cx = R.sel % 3, cy = R.sel / 3 | 0; if (d.left) cx--; if (d.right) cx++; if (d.up) cy = 0; if (d.down) cy = 1; const n = clamp(cx, 0, 2) + cy * 3; if (n !== R.sel) { R.sel = n; [R.x, R.y] = TROUS[n]; }
      if (d.attack || d.special || d.jump) R.veut = 6; else if (R.veut > 0) R.veut--; if (R.repos <= 0) { if (R.doigt !== undefined) { const q = R.doigt; R.doigt = undefined; this.frappe(c, q); } else if (R.veut > 0) { R.veut = 0; this.frappe(c, R.sel); } }
      // les pets
      R.T.forEach((o, i) => {
        if (!o) return; const [x, y] = TROUS[i]; if (o.mal > 0) o.mal--; if (o.ko) { if (++o.ko > 34) R.T[i] = null; return; }
        if (++o.t === o.dur + SORT && o.k !== 'blanc') { R.odeur += PETS[o.k][3] * diff(0.75, 1, 1.2); R.suite = 0; fuite(c, x, y, o.k); g.fx.text('PROUT !', x, y - 130, '#b8d63c'); if (R.odeur > 55) une('pue', () => dis(c, 'hac3ne', 'Ça commence à piquer, là !')); } if (o.t > o.dur + SORT * 2) R.T[i] = null;
      });
      if (R.t >= R.prog && R.t < DUREE - 60) vague();
      if (R.prout && R.t >= R.prout) { R.prout = 0; fuite(c, R.x - 130, R.y, 'costaud'); g.shake(16); g.fx.text('PROOOUT !', R.x - 110, R.y - 210, '#b8d63c'); dis(c, 'hac3ne', 'YAC ! TU EN RAJOUTES ?!'); for (let i = 0; i < 6; i++) if (!R.T[i]) sort('vert', i, 150); R.prog = R.t + 130; } // celui-là, il est de lui
      if (R.t > DUREE * 0.3) une('gros', () => dis(c, 'yac6', 'Y en a des costauds ! Ils ont mangé QUOI ?')); if (R.t > DUREE * 0.56) une('elsaho', () => dis(c, 'yac6', 'C\'était Elsaho.')); if (R.t > DUREE * 0.61) une('elsaho2', () => dis(c, 'hac3ne', 'Il est même pas là, Elsaho.')); if (R.t > DUREE * 0.8) une('choupa', () => dis(c, 'choupachup', '… Derrière toi.'));
      c.consigne(R.t < 420 ? `${UT.App.touchOn ? 'Touche les pets <b>verts</b>' : `Les flèches pour choisir, <b>${UT.Story.touche('attack')}</b> pour taper (ou la souris)`}, jamais les flacons` : R.T.some(o => o && o.k === 'costaud') && !c.vu.c3 ? 'Les costauds : <b>trois coups</b> !' : ''); if (R.nb && R.t > DUREE * 0.55) c.vu.c3 = 1;
      if (R.odeur >= 100) { c.consigne(''); return c.joue(this.perdu(c)); }
      if (R.t >= DUREE && !R.T.some(Boolean)) { c.consigne(''); c.joue(this.gagne(c), () => O.finir(c)); }
    },
    *perdu(c) {
      c.bu = null; R.odeur = 100; R.chutes++; for (const [x, y] of TROUS) fuite(c, x, y, 'costaud'); c.g.shake(22); yield 40; yield c.dit(...(R.chutes === 1 ? ['hac3ne', 'Stop. STOP. Je vois flou.'] : ['yac6', 'Y a les poissons qui sortent de l\'eau, mon gars.'])); c.noir(1, 0.3); yield 22;
      zero(R.t > DUREE * 0.66 ? Math.floor(DUREE * 0.66) : R.t > DUREE * 0.33 ? Math.floor(DUREE * 0.33) : 0); c.passe = false; c.noir(0, 0.4); yield 12;
    },
    *gagne(c) {
      c.bu = null; c.son('cheer'); yield 20; yield c.dit('yac6', c.passe ? 'C\'est propre.' : `${R.nb} pets. À mains nues.`); yield c.dit('hac3ne', R.casses ? `Et ${R.casses} flacon${R.casses > 1 ? 's' : ''}. Je te ferai la facture.` : 'Et pas un flacon cassé. Tu te lavais les mains, avant ?');
      yield c.dit('hac3ne', 'C\'est bizarre. C\'était que des petits.'); yield c.dit('yac6', 'Et alors ?'); yield c.dit('hac3ne', 'Alors ils sont où, les gros ?'); c.noir(1, 0.4); yield 26;
    },
    peint(ctx, c) {
      if (!R) return; const t = c.g.frame; ctx.lineJoin = 'round';
      toy(ctx, 'hac3ne', 'idle', tour('hac3ne', 'idle', t / 11), 640, HERBE - 10, -1, 1.05); const P = UT.PNJ.choupachup, ci = pret(P.pic); if (ci) { const [a, b, w, h] = P.corps, k = 148 / h; ctx.drawImage(ci, a, b, w, h, -660 - w * k / 2, HERBE - 156, w * k, 148); }
      const yac = () => { // il se met à gauche du trou et tape
        const x = R.x - 158, y = R.y + 26, k = R.coup; ctx.fillStyle = 'rgba(10,8,16,.32)'; ctx.beginPath(); ctx.ellipse(x, y, 46, 9, 0, 0, TAU); ctx.fill(); toy(ctx, 'yac6', k > 0 ? 'light' : 'idle', k > 0 ? tour('yac6', 'light', (16 - k) / 4) : tour('yac6', 'idle', t / 11), x + (k > 7 ? 34 : 0), y, 1, 1.12);
      };
      for (let n = 0; n < 6; n++) {
        const [x, y] = TROUS[n], o = R.T[n]; if (n === 3 && R.sel < 3) yac(); trou(ctx, n);
        if (n === R.sel && !c.cine && !UT.App.touchOn) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(x, y, RX + 50, RY + 28, 0, 0, TAU); ctx.stroke(); }
        if (o) {
          const u = leve(o), e = PETS[o.k][1], tr = o.mal ? Math.sin(o.mal * 2.4) * 8 : 0; ctx.save(); if (!o.ko) { ctx.beginPath(); ctx.rect(x - 220, y - 420, 440, 420); ctx.ellipse(x, y, RX - 2, RY - 2, 0, 0, Math.PI); ctx.clip(); }
          if (o.k === 'blanc') { ctx.translate(x + tr, y + 22 + (1 - u) * 160); parfum(ctx, t); }
          else {
            const prets = !o.ko && o.t > o.dur - 14, i = o.ko ? dessin(o.k, 'ko', 1) : o.mal ? dessin(o.k, 'hurt', 0) : prets ? dessin(o.k, 'light', 1) : dessin(o.k, 'idle', o.t / 14 & 1), q = o.ko;
            ctx.translate(x + tr + (q ? o.sens * q * 13 : 0), y + 26 + 20 * e + (1 - u) * 230 - (q ? q * 17 - q * q * 0.42 : 0)); if (q) { ctx.translate(0, -60); ctx.rotate(o.sens * q * 0.2); ctx.translate(0, 60); } ctx.scale(e / 2, e / 2 * (1 + Math.sin(t * 0.18) * 0.03)); if (i) ctx.drawImage(i, -210, -330);
          }
          ctx.restore(); if (!o.ko && o.pv < PETS[o.k][2]) mot(ctx, '×' + o.pv, x + 105, y - 120, 34, '#ffd23f');
        }
        if (!o || !o.ko) trou(ctx, n, true);
      }
      if (R.sel >= 3) yac();
    },
    dessine(ctx, c) {
      if (!R || c.cine) return; const x = c.g.cam.x, y = haut(c.g) + 40, q = c.bu && c.bu.qui; jauge(ctx, x, y, 460, R.t / DUREE, '#58c4d8'); mot(ctx, `${R.nb} pet${R.nb > 1 ? 's' : ''}`, x + 300, y + 9, 24); jauge(ctx, x + 40, y + 38, 230, R.odeur / 100, R.odeur > 70 && R.t % 16 < 8 ? '#ff5a3c' : '#b8d63c'); mot(ctx, 'Odeur', x - 122, y + 47, 21);
      if (q) bulle(ctx, c, q === 'hac3ne' ? 640 : q === 'choupachup' ? -660 : R.x - 158, q === 'yac6' ? R.y - 130 : HERBE - 170);
    }
  };
  UT.TapePets = {
    lance(o, dejaVu) {
      const fin = f => v => { cacheBoutons(false); removeEventListener('pointerdown', zoneDoigt); f(v); };
      UT.Sprites.chargeForme('petsournois', 'yohan', 'petsournois').catch(() => { }).then(() => { O.rejoue(!!dejaVu); cacheBoutons(true); addEventListener('pointerdown', zoneDoigt); return UT.Scenes.lance('tapepets', { suite: fin(o.suite), retour: fin(o.retour) }); });
    }, etat: () => R, TROUS
  };
})();
