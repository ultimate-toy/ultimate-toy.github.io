// ============================================================
//  ULTIMATE TOY - La mêlée générale : 8 Toys, chacun pour soi,
//  dans la plus grande arène du jeu (la Terrasse du Port).
// ============================================================
(function () {
  const TAU = Math.PI * 2, IW = 1536, IH = 1024, K = 1.45, SOL = 0.86;
  const PLACES = 8;
  const L = Math.round(IW * K), H = Math.round(IH * K), haut = -Math.round(H * SOL);

  const ims = {};
  const im = n => { if (!ims[n]) { ims[n] = new Image(); ims[n].decoding = 'async'; ims[n].src = 'assets/histoire/' + n + '.webp'; } return ims[n]; };
  const pret = n => { const i = im(n); return i.complete && i.naturalWidth ? i : null; };

  // [image, milieu, dessus, largeur, début et fin du plancher, hauteur du plancher dans l'image]
  const PONT = [0.06, 0.94, 0.3], CONT = [0.02, 0.98, 0.06];
  const OBJETS = [
    ['4-conteneur', -1560, -160, 440, CONT], ['4-conteneur', 1560, -160, 440, CONT],
    ['passerelle', -820, -225, 450, PONT], ['passerelle', 820, -225, 450, PONT], ['passerelle', 0, -225, 450, PONT],
    ['passerelle', -420, -450, 400, PONT], ['passerelle', 420, -450, 400, PONT]
  ];
  const sol = { x: -L, y: 0, w: L * 2, h: 260, solid: true, hidden: true };
  const base = UT.STAGES.port;
  UT.STAGES.grande = {
    id: 'grande', name: 'La Grande Terrasse', grande: true, style: base.style, preview: base.preview, main: sol, hazards: [],
    platforms: [sol,
      { x: -L - 200, y: -1500, w: 200, h: 1500, solid: true, hidden: true, pass: true }, { x: L, y: -1500, w: 200, h: 1500, solid: true, hidden: true, pass: true },
      ...OBJETS.map(([, x, y, w, [a, b]]) => ({ x: Math.round(x - w / 2 + w * a), y, w: Math.round(w * (b - a)), h: 14, solid: false, hidden: true, prop: true }))],
    view: { l: -L, r: L, t: haut, b: haut + H }, camSpan: 1500,
    spawns: [[-1900, 0], [-1240, 0], [-820, -225], [-330, 0], [330, 0], [820, -225], [1240, 0], [1900, 0]], respawn: [0, -620],
    blast: { l: -L - 70, r: L + 70, t: haut - 220, b: 520 },
    get img() { return im('4a'); },
    bg(ctx, W, Hc, cam) {
      const z = cam.z, X = x => W / 2 + (x - cam.x) * z, Y = y => Hc / 2 + (y - cam.y) * z;
      ctx.fillStyle = base.preview[0]; ctx.fillRect(0, 0, W, Hc);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = UT.Screen && UT.Screen.mobile ? 'medium' : 'high';
      const w = L * z, h = H * z, y = Y(haut), g = pret('4a'), d = pret('4a-suite');
      if (g && X(0) > 0) ctx.drawImage(g, X(-L), y, w + 0.8, h);
      if (d && X(0) < W) { ctx.save(); ctx.translate(X(L), 0); ctx.scale(-1, 1); ctx.drawImage(d, 0, y, w, h); ctx.restore(); } // la suite, retournée : les deux piliers se rejoignent
      ctx.fillStyle = 'rgba(6,14,12,.1)'; ctx.fillRect(0, 0, W, Hc);
      for (const [n, x, top, larg, [, , ky]] of OBJETS) {
        const i = pret(n); if (!i) continue;
        const ih = larg * i.naturalHeight / i.naturalWidth, x0 = X(x - larg / 2); if (x0 > W || x0 + larg * z < 0) continue;
        if (top > -200) { ctx.fillStyle = 'rgba(20,10,10,.35)'; ctx.beginPath(); ctx.ellipse(X(x), Y(4), larg * 0.52 * z, 13 * z, 0, 0, TAU); ctx.fill(); }
        ctx.drawImage(i, x0, Y(top - ih * ky), larg * z, ih * z);
      }
    }
  };

  // noms et Toys pour les places libres (jamais deux fois le même nom ; des Toys tous différents tant que c'est possible)
  function bots(n, pris) {
    const mel = a => { a = a.slice(); for (let i = a.length; i-- > 1;) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const noms = mel(UT.Menu.BOT_NAMES.concat(['Bobby', 'Tito', 'Marius', 'Fanny', 'Dédé', 'Lola', 'Gigi', 'Sami', 'Nino', 'Zizou', 'Mimi', 'Titi', 'Riri', 'Kiki', 'Loulou', 'Jojo', 'Nana', 'Polo', 'Toto', 'Coco'])).filter((x, i, a) => a.indexOf(x) === i && !(pris || []).some(p => p.name === x));
    const libres = mel(UT.CHAR_ORDER.filter(c => !(pris || []).some(p => p.char === c))), tous = mel(UT.CHAR_ORDER);
    return Array.from({ length: n }, (_, i) => { const char = libres[i] || tous[i % tous.length]; return { netId: 0, bot: true, name: noms[i % noms.length], char, skin: char + '_base' }; });
  }

  function solo(retour) {
    const M = UT.Menu;
    M.charSelect({
      title: 'Mêlée générale — Choisis ton Toy', onBack: retour, btnLabel: 'Combattre !',
      onPick(ch, sk) {
        const moi = M.humanPlayer(ch, sk);
        M.launch({
          mode: 'melee', stocks: 3, time: 0, stage: 'grande', kind: 'custom', rewardMul: 1, back: () => solo(retour),
          players: [moi].concat(bots(PLACES - 1, [moi]).map((b, i) => M.botPlayer(2 + i % 2, { char: b.char, skin: b.skin, name: b.name, team: i + 1 })))
        });
      }
    });
  }
  // Plus il y a de bots, moins la partie rapporte : 100 % entre vrais joueurs, 30 % si tous les autres sont des bots.
  const part = (nbBots, total) => 1 - 0.7 * Math.min(1, nbBots / Math.max(1, total - 1));
  const gains = cfg => cfg.net || cfg.stage === 'grande' ? part(cfg.players.filter(p => p.kind === 'bot').length, cfg.players.length) : 1;
  UT.Melee = { PLACES, part, gains, bots, solo, charge() { im('4a'); im('4a-suite'); for (const o of OBJETS) im(o[0]); } };
})();
