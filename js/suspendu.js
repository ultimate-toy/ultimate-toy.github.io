// ============================================================
//  ULTIMATE TOY - La ville arrêtée (couloirs du mode Histoire)
//  Toyran a tout figé, même le vent : feuilles, plumes, papiers… restent suspendus en l'air.
//  Quand on passe dedans, ils se réveillent, tourbillonnent et retombent.
//  Dans une scène :  air: ['feuille #9ac84a', 'papier']   (deux ou trois sortes, propres au lieu)
//                    airVivant: true   (un souvenir d'avant : là, tout bouge normalement)
// ============================================================
(function () {
  const INK = '#120d1a', TAU = Math.PI * 2, cache = {};
  const trait = (x, fond, l) => { x.fillStyle = fond; x.fill(); x.lineWidth = l || 3.2; x.strokeStyle = INK; x.stroke(); };
  // chaque dessin tient dans un carré de 64, centré
  const FORMES = {
    feuille(x, c) { x.beginPath(); x.moveTo(-22, 6); x.quadraticCurveTo(-8, -17, 22, -9); x.quadraticCurveTo(10, 17, -22, 6); trait(x, c); x.lineWidth = 2; x.beginPath(); x.moveTo(-27, 9); x.quadraticCurveTo(-4, 1, 14, -5); x.stroke(); },
    platane(x, c) { x.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - 1.57, r = i % 2 ? 10 : 22 - (i === 0 ? 0 : 2); x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); trait(x, c); x.lineWidth = 2; x.beginPath(); x.moveTo(0, 28); x.lineTo(0, -8); x.moveTo(0, 6); x.lineTo(9, -2); x.moveTo(0, 6); x.lineTo(-9, -2); x.stroke(); },
    petale(x, c) { x.beginPath(); x.moveTo(-13, 4); x.bezierCurveTo(-10, -14, 12, -13, 14, 0); x.bezierCurveTo(8, 11, -6, 12, -13, 4); trait(x, c, 2.8); },
    plume(x, c) { x.beginPath(); x.moveTo(-24, 11); x.quadraticCurveTo(-12, -14, 25, -13); x.quadraticCurveTo(13, 9, -14, 11); x.closePath(); trait(x, c); x.lineWidth = 2; x.beginPath(); x.moveTo(-28, 14); x.quadraticCurveTo(-4, 2, 17, -8); x.stroke(); },
    papier(x, c) { x.beginPath(); x.moveTo(-17, -20); x.quadraticCurveTo(0, -15, 16, -21); x.lineTo(18, 19); x.quadraticCurveTo(2, 14, -15, 21); x.closePath(); trait(x, c); x.lineWidth = 2; x.globalAlpha = 0.45; x.beginPath(); for (const y of [-9, -1, 7]) { x.moveTo(-10, y); x.lineTo(y > 5 ? 4 : 10, y - 1); } x.stroke(); },
    ticket(x, c) { x.beginPath(); x.rect(-19, -10, 38, 20); trait(x, c); x.fillStyle = INK; x.globalAlpha = 0.55; x.fillRect(-13, -4, 15, 2.6); x.fillRect(-13, 2, 10, 2.6); x.fillRect(8, -10, 2, 20); },
    serviette(x, c) { x.beginPath(); x.moveTo(-18, -12); x.quadraticCurveTo(0, -19, 17, -13); x.lineTo(20, 9); x.quadraticCurveTo(6, 6, 0, 14); x.quadraticCurveTo(-8, 7, -20, 11); x.closePath(); trait(x, c); },
    confetti(x, c) { x.beginPath(); x.rect(-7, -10, 14, 20); trait(x, c, 2.8); },
    bulle(x, c) { x.beginPath(); x.arc(0, 0, 17, 0, TAU); x.globalAlpha = 0.35; x.fillStyle = c; x.fill(); x.globalAlpha = 1; x.lineWidth = 2.6; x.strokeStyle = '#f4fdff'; x.stroke(); x.beginPath(); x.arc(0, 0, 11, 3.5, 4.6); x.stroke(); },
    goutte(x, c) { x.beginPath(); x.moveTo(0, -19); x.bezierCurveTo(6, -6, 14, 0, 12, 8); x.bezierCurveTo(9, 20, -9, 20, -12, 8); x.bezierCurveTo(-14, 0, -6, -6, 0, -19); trait(x, c); },
    ballon(x) { x.beginPath(); x.arc(0, 0, 22, 0, TAU); trait(x, '#f6f3ea'); x.fillStyle = INK; const p = (u, v, r, d) => { x.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + d; x.lineTo(u + Math.cos(a) * r, v + Math.sin(a) * r); } x.closePath(); x.fill(); }; p(0, 0, 8, -1.57); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - 1.57; x.lineWidth = 2; x.beginPath(); x.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); x.lineTo(Math.cos(a) * 15, Math.sin(a) * 15); x.stroke(); p(Math.cos(a) * 18, Math.sin(a) * 18, 4.6, a); } },
    luciole(x, c) { const g = x.createRadialGradient(0, 0, 1, 0, 0, 24); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.2, c); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(-24, -24, 48, 48); },
    avion(x, c) { x.beginPath(); x.moveTo(27, -3); x.lineTo(-23, -15); x.lineTo(-13, 0); x.lineTo(-19, 13); x.closePath(); trait(x, c); x.lineWidth = 2; x.beginPath(); x.moveTo(27, -3); x.lineTo(-13, 0); x.stroke(); },
    cle(x, c) { x.beginPath(); x.arc(-13, -7, 6.5, 0, TAU); x.arc(-13, 7, 6.5, 0, TAU); x.lineWidth = 8; x.strokeStyle = INK; x.stroke(); x.beginPath(); x.moveTo(-8, 0); x.lineTo(22, 0); x.moveTo(17, 0); x.lineTo(17, 8); x.lineWidth = 9; x.stroke(); x.strokeStyle = c; x.lineWidth = 4; x.stroke(); x.beginPath(); x.arc(-13, -7, 6.5, 0, TAU); x.moveTo(-6.5, 7); x.arc(-13, 7, 6.5, 0, TAU); x.lineWidth = 3.6; x.stroke(); },
    rouage(x, c) { x.beginPath(); for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, r = i % 4 < 2 ? 21 : 15.5; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.moveTo(7, 0); x.arc(0, 0, 7, 0, TAU, true); trait(x, c); }
  };
  function dessin(nom) { // prêt une fois pour toutes : ensuite on ne fait que poser l'image
    if (cache[nom]) return cache[nom]; const [f, c] = nom.split(' '), q = document.createElement('canvas'); q.width = q.height = 96;
    const x = q.getContext('2d'); x.translate(48, 48); x.scale(1.5, 1.5); x.lineJoin = x.lineCap = 'round'; FORMES[f](x, c || '#f6f3ea'); return (cache[nom] = q);
  }

  // des rafales figées : à chaque fois quelques feuilles le long d'une courbe, puis du vide pour respirer
  function cree(sortes, L, graine, vivant) {
    let s = 7; for (const c of graine) s = (s * 31 + c.charCodeAt(0)) >>> 0; const al = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    const T = []; let r = 0;
    for (let x = 200 + al() * 160; x < L - 160; x += 430 + al() * 210, r++) {
      const n = 6 + Math.floor(al() * 3), y0 = -120 - al() * 150, pente = (al() - 0.5) * 130, onde = 34 + al() * 40, ph = al() * TAU;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), nom = sortes[al() < 0.68 ? 0 : 1 + Math.floor(al() * (sortes.length - 1))] || sortes[0], f = nom.split(' ')[0], devant = al() < 0.16;
        T.push({ nom, f, x: x + (u - 0.5) * 300 + (al() - 0.5) * 26, y: Math.min(-62, y0 + pente * (u - 0.5) + Math.sin(ph + u * 4.4) * onde), rot: f === 'avion' ? (al() - 0.5) * 0.5 : al() * TAU, k: (devant ? 0.62 : 0.4 + al() * 0.16) * (f === 'ballon' ? 1.25 : 1), devant, ph: al() * TAU, vx: 0, vy: 0, vr: 0, sol: 8 - al() * 60, etat: 0, a: 1 });
      }
    }
    return { T, vivant, L };
  }
  const leger = f => f !== 'ballon' && f !== 'goutte' && f !== 'cle' && f !== 'rouage';
  function pas(A, me) {
    const vite = Math.hypot(me.vx || 0, me.vy || 0), cy = me.y - 60;
    for (const p of A.T) {
      p.ph += 0.03;
      if (A.vivant) { p.x += (p.f === 'avion' ? 2.1 : 0.35) * (Math.cos(p.rot) < 0 ? -1 : 1); p.y += Math.sin(p.ph) * 0.35; if (p.x > A.L + 60) p.x = -60; else if (p.x < -60) p.x = A.L + 60; continue; }
      if (!p.etat) { // suspendu : seul quelqu'un qui bouge le réveille
        if (vite < 70 || Math.abs(p.x - me.x) > 96 || Math.abs(p.y - cy) > 104) continue;
        p.etat = 1; p.vx = (me.vx || 0) * (0.35 + Math.random() * 0.3) + (Math.random() - 0.5) * 160; p.vy = -90 - Math.random() * 190 + (me.vy || 0) * 0.18; p.vr = (Math.random() - 0.5) * 0.36; continue;
      }
      if (p.etat === 1) {
        if (p.f === 'bulle' || p.f === 'luciole') { p.vx *= 0.96; p.x += (p.vx + Math.sin(p.ph * 2) * 26) / 60; p.y -= 1.1; if ((p.a -= 0.008) <= 0) p.etat = 3; continue; }
        const l = leger(p.f); p.vy += l ? 5.5 : 20; if (l) { p.vx *= 0.965; if (p.vy > 74) p.vy = 74; }
        p.x += (p.vx + (l ? Math.sin(p.ph * 2.6) * 62 : 0)) / 60; p.y += p.vy / 60; p.rot += p.vr; if (l) p.vr *= 0.985;
        if (p.y >= p.sol && p.vy > 0) { p.y = p.sol; if (!l && p.vy > 130) { p.vy *= -0.55; p.vx *= 0.7; } else { p.etat = 2; p.t = 0; } }
      } else if (p.etat === 2 && ++p.t > 150 && (p.a -= 0.02) <= 0) p.etat = 3; // posé, puis il disparaît
    }
  }
  function peint(ctx, A, devant, g) {
    const w = g.W / 2 / g.cam.z + 50, x0 = g.cam.x - w, x1 = g.cam.x + w;
    for (const p of A.T) {
      if (p.etat === 3 || p.devant !== devant || p.x < x0 || p.x > x1) continue; const s = 64 * p.k, i = dessin(p.nom);
      ctx.save(); ctx.globalAlpha = Math.max(0, p.a); ctx.translate(p.x, p.y + (p.etat ? 0 : Math.sin(p.ph) * 1.6));
      if (p.f === 'avion' && Math.cos(p.rot) < 0) ctx.scale(-1, 1); ctx.rotate(p.rot); if (p.etat === 1 && leger(p.f) && p.f !== 'bulle') ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(p.ph * 3))); else if (p.etat === 2 && leger(p.f)) { ctx.rotate(-p.rot); ctx.scale(1, 0.42); ctx.rotate(p.rot); }
      ctx.drawImage(i, -s / 2 * 1, -s / 2, s, s); ctx.restore();
    }
  }
  UT.Suspendu = { cree, pas, peint };
})();
