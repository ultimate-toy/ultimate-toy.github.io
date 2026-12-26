// ============================================================
//  ULTIMATE TOY - La course en Picasso (chapitre 3) : Nadir conduit, Elsaho est sur le toit, et une camionnette de Toyran veut arriver avant
//  haut / bas : changer de voie ; saut : la voiture décolle ; spécial : le turbo de Yac6, quand la jauge est pleine
//  UT.Picasso.lance({ suite, retour }) : rejouer la course depuis la carte
// ============================================================
(function () {
  const TAU = Math.PI * 2, INK = '#120d1a', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pret = n => UT.Scenes.pret(n);
  const K = 1.15, BAS = 280, Y = p => BAS - (1024 - p) * K, BORD = Y(706); // l'image de la corniche : sa hauteur dans le jeu, le haut de la route
  const VOIES = [[Y(778), 0.94], [Y(884), 1], [Y(990), 1.06]], X0 = -540, LARG = 350; // les trois voies [sol, taille], la place de la voiture
  const LONG = 60000, V = 17, TURBO = 30, TUNNEL = [23000, 38000], BOSSES = [7600, 15400, 30500, 43500, 52000];
  // [image, largeur, on peut sauter par-dessus]
  const OBST = { trot: ['c-trottinettes', 150, 1], tapis: ['n-tapis', 145, 1], poub: ['c-poubelles', 128], beton: ['c-beton', 165], benne: ['b-poubelle', 120], palettes: ['3-palettes', 150], voiture: ['9-voiture', 330], cageots: ['n-cageots', 108], pneus: ['p-pneus', 92], colis: ['caisse', 104] };
  // des groupes d'obstacles : [avance, voie, quoi] ; « p » = une ligne de pièces
  const GROUPES = [
    [[0, 0, 'poub'], [0, 1, 'poub'], [-60, 2, 'p']], [[0, 1, 'beton'], [0, 2, 'cageots'], [-60, 0, 'p']], [[0, 0, 'voiture'], [520, 2, 'benne'], [200, 1, 'p']], [[0, 2, 'voiture'], [560, 0, 'palettes'], [220, 1, 'p']],
    [[0, 1, 'voiture'], [640, 1, 'trot']], [[0, 0, 'pneus'], [0, 2, 'pneus'], [420, 1, 'tapis']], [[0, 0, 'tapis'], [0, 1, 'trot'], [0, 2, 'tapis']], [[0, 0, 'beton'], [430, 1, 'beton'], [-40, 2, 'p']], [[0, 2, 'poub'], [430, 1, 'cageots'], [-40, 0, 'p']],
    [[0, 1, 'benne'], [420, 0, 'trot'], [420, 2, 'trot']]
  ];
  let R = null, tuile = null, auto = null, rejoue = false;

  // ---------------- Le décor : la corniche, un tunnel, puis la corniche au coucher du soleil ----------------
  function route() { // le bord droit fondu dans le bord gauche : elle défile sans trait
    if (tuile) return tuile; const i = pret('3f'); if (!i) return null; const L = 1405, d = 131, H = 1024, c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = L; b.width = d; c.height = b.height = H;
    const q = i.naturalWidth / 1536, x = b.getContext('2d'); x.drawImage(i, L * q, 0, d * q, i.naturalHeight, 0, 0, d, H); const g = x.createLinearGradient(0, 0, d, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, d, H);
    const y = c.getContext('2d'); y.drawImage(i, 0, 0, L * q, i.naturalHeight, 0, 0, L, H); y.drawImage(b, 0, 0); return (tuile = c);
  }
  const PX = p => X0 + p - R.d; // une place sur la route -> l'écran
  function decor() {
    const sol = { x: -800, y: 0, w: 1600, h: 400, solid: true, hidden: true }, base = UT.STAGES.cite;
    return { id: 'cite', name: 'La corniche', main: sol, style: base.style, platforms: [sol, { x: -1000, y: -2500, w: 200, h: 2500, solid: true, hidden: true }, { x: 800, y: -2500, w: 200, h: 2500, solid: true, hidden: true }], hazards: [], view: { l: -800, r: 800, t: -640, b: BAS }, spawns: [[0, 0]], respawn: [0, -300], camSpan: 0, blast: { l: -9000, r: 9000, t: -9000, b: 9000 }, preview: base.preview,
      bg(ctx, W, H, cam) {
        ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#2aa9a4'; ctx.fillRect(0, 0, W, H); if (!R) return; const im = route(); if (!im) return; const z = cam.z, w = 1405 * K; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = UT.Screen && UT.Screen.mobile ? 'medium' : 'high';
        ctx.setTransform(z, 0, 0, z, W / 2 - cam.x * z, H / 2 - cam.y * z);
        for (const [a, b, s] of [[0, 616, R.d * 0.05 + 300], [616, 1024, R.d]]) { let x = -800 - s % w - (a ? 0 : 0); for (; x < 800; x += w) ctx.drawImage(im, 0, a, 1405, b - a, x, Y(a), w + 1, (b - a) * K + 0.6); }
        ctx.fillStyle = 'rgba(243,236,216,.7)'; for (let x = -800 - R.d % 260; x < 800; x += 260) ctx.fillRect(x, Y(937), 130, 7); // la deuxième ligne, en pointillés
        const soir = clamp((R.d - TUNNEL[1]) / 9000, 0, 1); if (R.d > TUNNEL[1] - 1500) { const g = ctx.createLinearGradient(0, -640, 0, BAS); g.addColorStop(0, `rgba(120,40,110,${0.2 + 0.28 * soir})`); g.addColorStop(0.6, `rgba(255,120,50,${0.2 + 0.24 * soir})`); g.addColorStop(1, `rgba(60,20,70,${0.12 + 0.25 * soir})`); ctx.fillStyle = g; ctx.fillRect(-800, -640, 1600, 920); }
        tunnel(ctx); arrivee(ctx);
      } };
  }
  function tunnel(ctx) {
    const a = PX(TUNNEL[0]), b = PX(TUNNEL[1]); if (a > 860 || b < -860) return; const l = Math.max(a, -820), r = Math.min(b, 820), P = 420, n0 = Math.floor((l - a) / P);
    ctx.save(); ctx.fillStyle = '#2b2838'; ctx.fillRect(l, -660, r - l, 660 + BORD); ctx.fillStyle = '#373347'; ctx.fillRect(l, -300, r - l, 300 + BORD); ctx.fillStyle = '#c9b48a'; ctx.fillRect(l, BORD - 74, r - l, 20); ctx.fillStyle = INK; ctx.fillRect(l, -304, r - l, 6); ctx.fillRect(l, BORD - 78, r - l, 5); ctx.fillRect(l, BORD - 54, r - l, 5); ctx.fillRect(l, BORD - 4, r - l, 6);
    ctx.beginPath(); ctx.rect(l, -660, r - l, 940); ctx.clip();
    for (let n = n0; a + n * P < r + 200; n++) {
      const x = a + n * P + 210; ctx.fillStyle = 'rgba(18,13,26,.5)'; ctx.fillRect(x - 212, -300, 5, 300 + BORD); // joints du mur, lampes orange
      ctx.fillStyle = INK; ctx.fillRect(x - 74, -288, 148, 30); ctx.fillStyle = '#ffb340'; ctx.fillRect(x - 68, -282, 136, 18); ctx.fillStyle = 'rgba(255,170,60,.13)'; ctx.beginPath(); ctx.moveTo(x - 70, -258); ctx.lineTo(x + 70, -258); ctx.lineTo(x + 250, BAS); ctx.lineTo(x - 250, BAS); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    for (const [x, d] of [[a, 1], [b, -1]]) if (x > -900 && x < 900) { ctx.fillStyle = '#8f8574'; ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.beginPath(); ctx.rect(d > 0 ? x : x - 90, -700, 90, 700 + BORD + 6); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(18,13,26,.35)'; for (let y = -600; y < BORD; y += 92) ctx.fillRect(d > 0 ? x + 4 : x - 86, y, 82, 5); } // l'entrée et la sortie, en pierre
  }
  function arrivee(ctx) { // la ligne d'arrivée et son panneau
    const x = PX(LONG); if (x < -950 || x > 1100) return; const c = 26; for (let i = 0; i < 3; i++) for (let y = BORD + 8, j = 0; y < BAS; y += c, j++) { ctx.fillStyle = (i + j) % 2 ? '#f3ecd8' : INK; ctx.fillRect(x + i * c, y, c, c); }
    ctx.fillStyle = INK; ctx.fillRect(x - 172, -330, 14, 330 + BORD + 8); ctx.fillRect(x + 236, -330, 14, 330 + BORD + 8); ctx.fillStyle = '#1c4fa0'; ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.beginPath(); ctx.rect(x - 206, -400, 490, 124); ctx.fill(); ctx.stroke(); ctx.lineWidth = 4; ctx.strokeStyle = '#fff'; ctx.strokeRect(x - 194, -388, 466, 100);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 40px Nunito, "Arial Black", sans-serif'; ctx.fillText('Terrasses du Port', x + 39, -338);
  }

  // ---------------- La voiture, avec la bande derrière les vitres ----------------
  const VITRES = [['tyzus', [[150, 235], [185, 170], [240, 125], [348, 100], [285, 258], [160, 250]], 232, 96, 1], ['yac6', [[326, 258], [360, 165], [408, 95], [596, 95], [606, 264]], 430, 100, 1], ['yohan', [[326, 258], [360, 165], [408, 95], [596, 95], [606, 264]], 545, 92, 1], ['tkn', [[658, 98], [760, 100], [850, 135], [905, 190], [925, 272], [682, 268]], 772, 92, 1]];
  function voiture() {
    if (auto) return auto; const i = pret('3-picasso'), S = UT.Sprites; if (!i || !S.ready || VITRES.some(v => !S.chars[v[0]])) return null;
    const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1373; c.height = 672; x.drawImage(i, 0, 0, 1373, 672);
    for (const [id, P, px, py] of VITRES) { x.save(); x.beginPath(); P.forEach(([u, v]) => x.lineTo(u, v)); x.closePath(); x.clip(); x.translate(px, py); x.scale(2.05, 2.05); S.draw(x, id, S.get(id, 'idle', 0), { x: 0, y: 128, facing: 1, skin: id + '_base' }); x.restore(); }
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(140,210,240,.2)'; for (const [, P] of VITRES) { x.beginPath(); P.forEach(([u, v]) => x.lineTo(u, v)); x.closePath(); x.fill(); }
    return (auto = c);
  }
  const RAYON = 79, ROUES = [[227, 545], [1112, 543]];
  function picasso(ctx, c, t) {
    const im = voiture(), k0 = R.ech, k = LARG / 1373 * k0, x = R.x, y = R.y - R.h; const w = 1373 * k, h = 672 * k;
    ctx.fillStyle = `rgba(10,8,16,${0.42 - Math.min(0.25, R.h / 500)})`; ctx.beginPath(); ctx.ellipse(x, R.y - 2, w * 0.5, 13 * k0, 0, 0, TAU); ctx.fill(); if (!im) return;
    const tr = R.choc > 0 ? Math.sin(R.choc * 2.1) * R.choc * 0.5 : Math.sin(t * 0.9) * 0.9;
    ctx.save(); ctx.translate(x, y + tr); ctx.rotate(clamp(-R.vh * 0.008, -0.12, 0.12) + R.pen * 0.05 - (R.turbo > 0 ? 0.035 : 0)); ctx.translate(-w / 2, -h);
    // Elsaho, accroché au toit
    const S = UT.Sprites, vol = R.h > 14, fr = S.get('elsaho', vol ? 'jump' : 'crouch', vol ? 1 : 0); S.draw(ctx, 'elsaho', fr, { x: w * 0.42, y: 44 * k - (vol ? Math.min(34, R.h * 0.3) : 0), facing: 1, skin: c.me.skinId, scale: 0.7 * k0 });
    ctx.drawImage(im, 0, 0, w, h); for (const [rx, ry] of ROUES) { const r = RAYON * k; ctx.save(); ctx.translate(rx * k, ry * k); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.rotate(R.d / 24); ctx.drawImage(im, rx - RAYON, ry - RAYON, RAYON * 2, RAYON * 2, -r, -r, r * 2, r * 2); ctx.restore(); }
    ctx.restore();
  }
  function camion(ctx, t) {
    const i = pret('p-camionnette'), N = R.riv, x = PX(N.p), k = N.ech, w = 390 * k; if (!i || x < -1100 || x > 1200) return; const h = w * i.naturalHeight / i.naturalWidth, y = N.y;
    ctx.fillStyle = 'rgba(10,8,16,.42)'; ctx.beginPath(); ctx.ellipse(x, y - 2, w * 0.5, 13 * k, 0, 0, TAU); ctx.fill(); const T = UT.Soldats.TYPES, s = { k: 'g', T: T.g, st: N.arme > 0 ? 'arme' : 'garde', t: 5, dir: -1, age: t, id: 3 };
    ctx.save(); ctx.translate(x + (N.choc > 0 ? Math.sin(N.choc * 2) * 5 : 0), y + Math.sin(t * 0.8) * 1.2); UT.Soldats.pose(ctx, s, -w * 0.16, -h * 0.93, { sx: 0.8, sy: 0.8 }); if (N.arme > 0) { const c = pret('caisse'); if (c) ctx.drawImage(c, -w * 0.42, -h * 0.98 - 88 - (1 - N.arme / 34) * 26, 74, 74); }
    ctx.scale(-1, 1); ctx.drawImage(i, -w / 2, -h, w, h); ctx.restore();
  }

  // ---------------- La route : obstacles, pièces, dos d'âne ----------------
  function trace() { // une course différente à chaque essai
    const O = [], D = []; let p = 2600, der = -1;
    while (p < LONG - 2600) {
      if (BOSSES.some(b => p > b - 900 && p < b + 700)) { p += 200; continue; } if (Math.abs(p - TUNNEL[0]) < 500) { p += 300; continue; }
      let g; do g = Math.floor(Math.random() * GROUPES.length); while (g === der); der = g; const mir = Math.random() < 0.5; let fin = 0;
      for (const [a, v, q] of GROUPES[g]) { const l = mir ? 2 - v : v; if (q === 'p') for (let i = 0; i < 5; i++) D.push({ p: p + a + i * 92, v: l }); else O.push({ p: p + a, v: l, q, sens: Math.random() < 0.5 ? 1 : -1 }); fin = Math.max(fin, a); }
      p += fin + 1050 - 260 * (p / LONG) + Math.random() * 200;
    }
    for (const b of BOSSES) O.push({ p: b, q: 'bosse' }); R.obs = O; R.pieces = D;
  }
  function zero(c, essais) {
    R = { d: 0, v: 0, voie: 0, y: VOIES[0][0], x: X0, ech: VOIES[0][1], h: 0, vh: 0, pen: 0, choc: 0, turbo: 0, jauge: 0, nb: 0, t: 0, essais: essais || 0, prev: {}, tient: 0, change: 99, fois: 0, coups: 0, riv: { p: 420, v: 0, voie: 1, y: VOIES[1][0], ech: 1, chg: 120, arme: 0, att: 260, choc: 0 }, bulle: null }; trace(); c.pic = R;
  }
  function objet(ctx, o) {
    const x = PX(o.p); if (x < -1050 || x > 1050) return;
    if (o.q === 'bosse') { ctx.lineJoin = 'round'; ctx.fillStyle = '#e8b32a'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 60, BORD + 10); ctx.quadraticCurveTo(x - 26, BORD - 14, x + 8, BORD + 10); ctx.lineTo(x + 30, BAS + 10); ctx.lineTo(x - 66, BAS + 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = INK; for (let y = BORD + 26; y < BAS; y += 74) { const u = (y - BORD) / (BAS - BORD); ctx.beginPath(); ctx.moveTo(x - 58 - 4 * u, y); ctx.lineTo(x + 8 + 20 * u, y - 14); ctx.lineTo(x + 10 + 20 * u, y + 20); ctx.lineTo(x - 58 - 5 * u, y + 34); ctx.closePath(); ctx.fill(); } return; }
    const [n, w0] = OBST[o.q], i = pret(n), [y, k] = VOIES[o.v]; if (!i) return; const w = w0 * k, h = w * i.naturalHeight / i.naturalWidth;
    if (o.vol) { o.vol.t++; ctx.save(); ctx.translate(x + o.vol.t * 9, y - h / 2 - o.vol.t * 15 + o.vol.t * o.vol.t * 0.45); ctx.rotate(o.vol.t * 0.19); ctx.drawImage(i, -w / 2, -h / 2, w, h); ctx.restore(); return; }
    ctx.fillStyle = 'rgba(10,8,16,.4)'; ctx.beginPath(); ctx.ellipse(x, y - 1, w * 0.52, 9, 0, 0, TAU); ctx.fill(); ctx.save(); ctx.translate(x, y + 4 - (o.tombe || 0)); if (o.tombe) o.tombe = Math.max(0, o.tombe - 11); if (o.sens < 0) ctx.scale(-1, 1); ctx.drawImage(i, -w / 2, -h, w, h); ctx.restore();
  }
  const dit = (qui, t) => { R.bulle = { qui, t, n: 0, fin: 80 + t.length * 2.6 }; UT.Audio.play('hover'); };
  function bulle(ctx, c) {
    const b = R.bulle; if (!b || c.cine) return; const g = c.g, z = g.cam.z, f = Math.max(22, 14 * (UT.App.dpr || 1) / z), max = f * 12, C = UT.CHARS[b.qui]; ctx.save(); ctx.font = `900 ${f}px Nunito, "Arial Black", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    const L = ['']; for (const m of b.t.replace(/ ([?!:;»])/g, '\u00a0$1').split(' ')) { const e = L[L.length - 1], q = e ? e + ' ' + m : m; if (e && ctx.measureText(q).width > max) L.push(m); else L[L.length - 1] = q; }
    const lh = f * 1.22, w = Math.max(...L.map(l => ctx.measureText(l).width), ctx.measureText(C.name).width) + f * 1.6, h = L.length * lh + f, bx = Math.max(R.x + 40, g.cam.x - g.W / 2 / z + w / 2 + 14), y = Math.max(g.cam.y - g.H / 2 / z + f, R.y - R.h - 330 - h), k = Math.min(1, b.n / 7);
    ctx.translate(bx, y + h); ctx.scale(k, k); ctx.translate(-bx, -y - h); ctx.fillStyle = INK; ctx.fillRect(bx - w / 2 + 6, y + 6, w, h); ctx.fillStyle = '#f3ecd8'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.rect(bx - w / 2, y, w, h); ctx.stroke(); ctx.fill(); ctx.beginPath(); ctx.moveTo(bx - 14, y + h - 1); ctx.lineTo(bx - 8, y + h + 24); ctx.lineTo(bx + 12, y + h - 1); ctx.stroke(); ctx.fill(); ctx.fillRect(bx - 12, y + h - 5, 22, 6);
    ctx.fillStyle = INK; L.forEach((l, i) => ctx.fillText(l, bx, y + f * 0.55 + lh * (i + 0.5))); const nw = ctx.measureText(C.name).width + f * 0.8; ctx.fillStyle = C.pal.energy; ctx.beginPath(); ctx.rect(bx - w / 2 + 10, y - f * 0.8, nw, f * 1.25); ctx.stroke(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.lineWidth = 5; ctx.strokeText(C.name, bx - w / 2 + 10 + nw / 2, y - f * 0.16); ctx.fillText(C.name, bx - w / 2 + 10 + nw / 2, y - f * 0.16); ctx.restore();
  }

  // ---------------- La scène ----------------
  UT.Scenes.liste.picasso = {
    id: 'picasso', heros: 'elsaho', musique: 'poursuite', depart: 0, fixe: { x: 0, y: 999, larg: 1600, vite: 1 }, decor,
    images: ['3f', '3-picasso', 'p-camionnette', '9-voiture', 'c-trottinettes', 'n-tapis', 'c-poubelles', 'c-beton', 'b-poubelle', '3-palettes', 'n-cageots', 'p-pneus', 'caisse', 'piece'], soldats: [],
    debut(c) { c.me.cache = true; c.me.ctrl.get = () => ({}); // le vrai Elsaho attend, caché : c'est la voiture qui répond aux touches
      c.rejoue = rejoue; rejoue = false; UT.Soldats.charge(['g']); zero(c); R.obs = []; R.pieces = []; R.riv.p = -1500; c.noir(1, 0); c.joue(this.ouverture(c)); },
    *ouverture(c) {
      const roule = (v, w) => { this.avance(c, v); R.riv.p += w; }, dit = (q, t) => { const f = c.dit(q, t); return f && (() => { roule(V, Math.max(V - 6, Math.min(V + 6, V + (520 - (R.riv.p - R.d)) * 0.06))); return f(); }); };
      yield 10; c.noir(0, 0.6); for (let i = 0; i < 50; i++) { roule(V, V); yield 1; }
      if (!c.rejoue) {
        yield dit('tkn', 'Je regarde la route, Elsaho. Et sur la route, y a une camionnette qui nous colle.');
        c.son('klaxon'); for (let i = 0; i < 40; i++) { roule(V, V + 20); yield 1; }
        yield dit('', 'Une camionnette blanche les double. Sur le toit, un garde de Toyran leur fait coucou.');
        yield dit('yohan', 'IL NOUS A DOUBLÉS ! Nadir, il nous a DOUBLÉS ! On va être EN RETARD !');
        yield dit('tkn', 'En vrai, c\'est pas pour faire l\'avocat du diable, mais… c\'est limité à cinquante.');
        yield dit('elsaho', 'S\'ils arrivent au port avant nous, ils préviennent Unity. ACCÉLÈRE !');
        yield dit('yac6', 'Si ça manque de puissance, mon gars, moi j\'ai ce qu\'il faut.');
        yield dit('elsaho', 'NON, Yac. … Bon. Peut-être.');
      } else R.riv.p = R.d + 420;
      const p = R.riv.p - R.d; zero(c, 0); R.v = V * 0.8; R.riv.p = c.passe ? 420 : clamp(p, 300, 700);
    },
    avance(c, v) { // la route défile
      R.d += v; if (c.cine) { R.h = Math.max(0, R.h - 9); R.vh = R.pen = R.turbo = 0; R.y += (VOIES[R.voie][0] - R.y) * 0.2; R.riv.y += (VOIES[R.riv.voie][0] - R.riv.y) * 0.13; if (R.choc > 0) R.choc--; }
      if (c.g.frame % 5 === 0 && R.h < 4) c.g.fx.add({ type: 'dot', x: R.x - LARG * 0.42, y: R.y - 6, vx: -v * 32, vy: -30 - Math.random() * 60, life: 18, size: 4 + Math.random() * 5, color: '#8d8894', grav: 0, drag: 0.95 });
    },
    coup(c, o, f) { // il a tapé
      const g = c.g; R.v = Math.min(R.v, 17 * f); R.choc = 22; R.coups++; if (o) o.vol = { t: 0 }; c.son('hit', 0.7); c.son('crisse'); g.shake(14); g.fx.spark(R.x + LARG * 0.45, R.y - 60, '#ffd23f', 1);
      if (!R.bulle) dit(...[['elsaho', 'JE SUIS TOUJOURS LÀ-HAUT, NADIR !'], ['tkn', 'Ça, c\'est l\'assurance qui paye.'], ['tyzus', 'Dehka… Laissez-moi dormir.'], ['yohan', 'La ROUTE, Nadir ! LA ROUTE !'], ['tkn', 'Il était pas là hier, celui-là !']][R.coups % 5]);
    },
    marche(c) {
      const g = c.g, h = c.vrai.get(), t = UT.Story.touche, diff = UT.Story.data().diff, une = (k, f) => { if (!c.vu[k]) { c.vu[k] = 1; f(); } }, N = R.riv, p = R.prev, tel = UT.App.touchOn; R.t++; R.change++; if (R.bulle && ++R.bulle.n > R.bulle.fin) R.bulle = null;
      // la voiture : trois voies, un saut, un turbo
      const v = h.up ? -1 : h.down ? 1 : 0; if (v && (v !== p.v || ++R.tient > 15)) { const q = clamp(R.voie + v, 0, 2); if (q !== R.voie) { R.voie = q; R.change = 0; R.pen = v; c.son('dash'); } R.tient = 0; } if (!v) R.tient = 0;
      if (h.jump && !p.jump && R.h <= 0) { R.vh = 13; R.h = 0.1; c.son('jump'); } if (R.h > 0) { R.h += R.vh; R.vh -= 0.62; if (R.h <= 0) { R.h = R.vh = 0; c.son('land'); g.shake(5); g.fx.dust(R.x, R.y, 0, 1); } }
      if (h.special && !p.special && R.jauge >= 100) { R.jauge = 0; R.turbo = 165; R.fois++; c.son('fart'); c.son('special'); g.shake(16); g.fx.text('PROOOUT !', R.x - 60, R.y - 250, '#b8d63c'); dit(...[['yohan', 'C\'est ELSAHO !'], ['yac6', 'Quoi ?! C\'est le moteur, mon gars !'], ['tyzus', 'On roule au gaz, maintenant ?'], ['tkn', 'PAS DANS LA PICASSO ! … Mais continue.']][(R.fois - 1) % 4]); }
      R.prev = { v, jump: h.jump, special: h.special };
      const [y, e] = VOIES[R.voie]; R.y += (y - R.y) * 0.2; R.ech += (e - R.ech) * 0.2; R.pen *= 0.86; if (R.choc > 0) R.choc--;
      if (R.turbo > 0) { R.turbo--; R.v += (TURBO - R.v) * 0.12; for (let i = 0; i < 2; i++) g.fx.add({ type: 'dot', x: R.x - LARG * 0.5, y: R.y - R.h - 30 - Math.random() * 26, vx: -500 - Math.random() * 500, vy: -60 + Math.random() * 90, life: 30, size: 10 + Math.random() * 18, color: ['#a8c83c', '#cfe070', '#7f9c2c'][R.turbo % 3], grav: 0, drag: 0.95 }); }
      else R.v += clamp(V - R.v, -0.35, 0.24);
      this.avance(c, R.v);
      // ce qu'on croise
      for (const o of R.obs) {
        if (o.vu) continue; const x = o.p - R.d;
        if (o.q === 'bosse') {
          if (x < 1500 && !o.dit) { o.dit = 1; c.son('klaxon'); dit('tkn', 'DOS D\'ÂNE !'); } if (x < 1150 && x > 60) R.aide = 'saut'; else if (R.aide === 'saut') R.aide = '';
          if (x < 20) { o.vu = 1; R.aide = ''; if (R.h > 12) { R.jauge = Math.min(100, R.jauge + 14); g.fx.text('BIEN SAUTÉ !', R.x, R.y - 300, '#ffd23f'); c.son('coin'); } else { this.coup(c, null, 0.42); R.vh = 9; R.h = 0.1; c.son('ko'); } } continue;
        }
        const [, w, saut] = OBST[o.q], demi = (LARG + w * 0.8) / 2;
        if (x < demi && x > -demi && Math.abs(VOIES[o.v][0] - R.y) < 52 && !o.tombe) { if (saut && R.h > 26 || R.h > 95) continue; o.vu = 1; if (R.turbo > 0) { o.vol = { t: 0 }; c.son('hit', 0.6); g.shake(8); } else this.coup(c, o, 0.34); }
        else if (x < -demi) { o.vu = 1; if (Math.abs(o.v - R.voie) === 1 && R.change < 26) { R.jauge = Math.min(100, R.jauge + 12); g.fx.text('FRÔLÉ !', R.x + 60, R.y - 250, '#8ff3ea'); c.son('select'); } }
      }
      for (const q of R.pieces) if (!q.pris && Math.abs(q.p - R.d) < LARG * 0.5 && Math.abs(VOIES[q.v][0] - R.y) < 50 && R.h < 110) { q.pris = true; R.nb++; R.jauge = Math.min(100, R.jauge + 4); c.son('coin'); }
      if (R.jauge >= 100 && !R.plein) { R.plein = 1; une('turbo', () => dit('yac6', 'Je suis prêt, mon gars. Très prêt.')); } if (R.jauge < 100) R.plein = 0;
      // la camionnette : elle reste au contact, elle change de voie, son garde jette des caisses
      const rel = N.p - R.d, k = { calme: 0.99, normal: 1.06, tyran: 1.17 }[diff] || 1.06, bout = R.d > LONG * 0.8; let vr = V * (k - Math.min(0.12, R.essais * 0.03)) * (rel > 1000 ? 0.88 : rel > 620 ? 0.96 : rel < -1500 ? 1.42 : rel < -700 ? (bout ? 1.12 : 1.22) : rel < -300 ? 1.06 : 1); if (R.t < 60) vr = V;
      if (N.choc > 0) { N.choc--; vr *= 0.72; } N.v += (vr - N.v) * 0.08; N.p += N.v;
      const libre = l => !R.obs.some(o => !o.vol && o.q !== 'bosse' && o.v === l && o.p > N.p - 100 && o.p < N.p + 620); if (--N.chg <= 0 || !libre(N.voie)) { const L = [0, 1, 2].filter(l => Math.abs(l - N.voie) <= 1 && libre(l) && !(l === R.voie && Math.abs(rel) < 430)); if (L.length) N.voie = L[Math.floor(Math.random() * L.length)]; N.chg = 70 + Math.random() * 110; }
      for (const o of R.obs) if (!o.vol && o.q !== 'bosse' && o.v === N.voie && !o.tombe && o.p > N.p + 60 && o.p < N.p + 190) { o.vol = { t: 0 }; o.vu = 1; if (Math.abs(rel) < 1300) c.son('hit', 0.3); } // elle ne freine pas : tout vole
      N.y += (VOIES[N.voie][0] - N.y) * 0.13; N.ech += (VOIES[N.voie][1] - N.ech) * 0.13;
      if (N.arme > 0) { if (--N.arme === 0) { const o = { p: N.p - 230, v: N.voie, q: 'colis', sens: 1, tombe: 120 }; R.obs.push(o); c.son('whiff'); } } else if (rel > 560 && rel < 1150 && --N.att <= 0 && R.d < LONG - 3000 && !BOSSES.some(b => Math.abs(b - N.p) < 900)) { N.arme = 34; N.att = 190 + Math.random() * 140; }
      if (Math.abs(rel) < LARG * 0.98 && Math.abs(N.y - R.y) < 46 && R.h < 80 && !N.choc) { // tôle contre tôle
        N.choc = R.turbo > 0 ? 70 : 34; c.son('hit', 0.6); g.shake(12); g.fx.spark(R.x + Math.sign(rel) * LARG * 0.5, R.y - 70, '#ffd23f', 1.1); if (R.turbo > 0) { N.voie = N.voie === 1 ? (Math.random() < 0.5 ? 0 : 2) : 1; dit('yohan', 'DÉGAGE ! On est EN RETARD !'); } else if (rel > 0) { R.v = Math.min(R.v, 9); R.choc = 16; } N.chg = 0;
      }
      // les répliques de la route
      if (R.d > TUNNEL[0] - 900) une('tun', () => dit('tkn', 'Tunnel ! J\'allume les phares. Ou les essuie-glaces, je sais plus.')); if (R.d > TUNNEL[0] + 5200) une('tun2', () => dit('yac6', 'Fermez les fenêtres, ça sent bizarre, ici.')); if (R.d > TUNNEL[1] + 300) une('soir', () => dit('elsaho', 'Je vois le port ! Je vois TOUT, d\'ici !')); if (R.d > LONG * 0.86) une('bout', () => dit('yohan', rel > 0 ? 'ILS SONT DEVANT ! FAIS QUELQUE CHOSE !' : 'ON EST DEVANT ! RALENTIS PAS !'));
      const T = R.aide === 'saut' ? `<i>Nadir</i> DOS D'ÂNE ! Saute avec <b>${t('jump')}</b>` : R.jauge >= 100 ? `Turbo prêt : <b>${t('special')}</b>` : R.t < 330 ? `${tel ? '<b>Haut</b> et <b>bas</b>' : '<b>Haut</b> / <b>Bas</b>'} pour changer de voie` : R.t < 560 ? 'Les pièces et les frôlements remplissent le <b>turbo</b>' : ''; c.consigne(T);
      if (R.d >= LONG) { c.consigne(''); R.gagne = N.p <= R.d + 30; c.joue(R.gagne ? this.gagne(c) : this.perdu(c), R.gagne ? () => c.termine(false) : null); } else if (N.p > LONG + 500 && R.d < LONG - 250) { R.gagne = false; c.consigne(''); c.joue(this.perdu(c)); }
    },
    *gagne(c) {
      const D = UT.Story.data(), s = Math.round(R.t / 6) / 10, rec = !D.picasso || s < D.picasso, or = D.picasso ? 0 : Math.min(40, R.nb); D.picasso = rec ? s : D.picasso; if (or) UT.Save.data.gold += or; UT.Save.save(); R.bulle = null; c.son('cheer');
      const roule = v => { R.v += (v - R.v) * 0.03; this.avance(c, R.v); R.riv.p += Math.min(V * 0.9, R.v + 4); }; for (let i = 0; i < 70; i++) { roule(V); yield 1; } UT.Menu.toast(`Premiers au port en <b>${String(s).replace('.', ',')} s</b>${rec && c.rejoue ? ' : ton record !' : ''}${or ? ` <b>+${or} or</b>` : ''}`);
      const dit = (q, t) => { const f = c.dit(q, t); return f && (() => { roule(7); return f(); }); };
      if (!c.rejoue) {
        yield dit('yohan', 'PREMIERS ! J\'ai JAMAIS perdu une course !');
        yield dit('tkn', 'C\'est moi qui conduisais.');
        yield dit('yohan', 'Et c\'est moi qui criais. Travail d\'équipe.');
        yield dit('elsaho', 'Les gars… Y en a deux qui viennent de sauter de la camionnette. Vers MOI.');
      } else yield dit('tkn', 'Et j\'ai mis le clignotant. À chaque fois.');
      c.noir(1, 0.4); yield 28;
    },
    *perdu(c) {
      R.bulle = null; const n = R.essais + 1, dit = (q, t) => { const f = c.dit(q, t); return f && (() => { this.avance(c, 8); R.riv.p += 16; return f(); }); }; c.son('klaxon'); yield 20;
      yield dit('yohan', 'ILS SONT ARRIVÉS AVANT ! … J\'ai pas perdu. On a pris la route touristique.');
      yield dit('tkn', n > 1 ? 'Je fais appel. Encore. Tout le monde remonte.' : 'Je fais appel. La course est annulée. On la refait.');
      c.noir(1, 0.3); yield 22; zero(c, n); R.v = V * 0.8; c.passe = false; c.noir(0, 0.4); yield 10;
    },
    peint(ctx, c) {
      if (!R) return; const t = c.g.frame; ctx.imageSmoothingEnabled = true; const A = []; for (const o of R.obs) if (Math.abs(PX(o.p)) < 1050) A.push([o.q === 'bosse' ? -999 : VOIES[o.v][0] - (o.vol ? -300 : 1), () => objet(ctx, o)]);
      const i = pret('piece'); if (i) for (const q of R.pieces) { const x = PX(q.p); if (!q.pris && x > -900 && x < 900) A.push([VOIES[q.v][0] - 2, () => { const s = 50, k = Math.max(0.14, Math.abs(Math.cos(t * 0.06 + q.p))); ctx.drawImage(i, x - s * k / 2, VOIES[q.v][0] - 78 + Math.sin(t * 0.08 + q.p) * 4, s * k, s); }]); }
      A.push([R.y, () => picasso(ctx, c, t)], [R.riv.y + 0.5, () => camion(ctx, t)]); A.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
      const a = Math.max(-820, PX(TUNNEL[0])), b = Math.min(820, PX(TUNNEL[1])); if (a < 820 && b > -820) { // dans le tunnel : la nuit, et les phares
        ctx.fillStyle = 'rgba(8,8,28,.42)'; ctx.fillRect(a, -660, b - a, 960); ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const p0 = PX(TUNNEL[0]); for (let n = Math.max(0, Math.floor((-1100 - p0) / 420)); n * 420 < TUNNEL[1] - TUNNEL[0] - 300 && p0 + n * 420 < 1000; n++) { const x = p0 + n * 420 + 210, g = ctx.createRadialGradient(x, -272, 8, x, -272, 330); g.addColorStop(0, 'rgba(255,170,60,.55)'); g.addColorStop(0.3, 'rgba(255,150,50,.16)'); g.addColorStop(1, 'rgba(255,150,50,0)'); ctx.fillStyle = g; ctx.fillRect(x - 330, -602, 660, 660); }
        for (const [x, y] of [[R.x + LARG * 0.46, R.y - R.h - 78]].concat(Math.abs(PX(R.riv.p)) < 1100 ? [[PX(R.riv.p) + 180, R.riv.y - 70]] : [])) { const g = ctx.createLinearGradient(x, 0, x + 760, 0); g.addColorStop(0, 'rgba(255,240,180,.5)'); g.addColorStop(1, 'rgba(255,240,180,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y - 8); ctx.lineTo(x + 760, y - 80); ctx.lineTo(x + 760, y + 130); ctx.lineTo(x, y + 12); ctx.closePath(); ctx.fill(); } ctx.restore();
      }
      if (R.v > 20) { ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let n = 0; n < 12; n++) { const l = 140 + n * 53 % 190, x = 900 - (t * (44 + n % 3 * 8) + n * 391) % 1900; ctx.fillRect(x, -420 + n * 67 % 640, l, 3); } }
    },
    dessine(ctx, c) {
      if (!R || c.cine) return; const g = c.g, z = g.cam.z, haut = g.cam.y - g.H / 2 / z, x = g.cam.x, L = 560, X = p => x - L / 2 + L * clamp(p / LONG, 0, 1), y = haut + 58; ctx.save(); ctx.lineJoin = 'round'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = INK; ctx.fillRect(x - L / 2 - 6, y - 6, L + 12, 22); ctx.fillStyle = '#f3ecd8'; ctx.fillRect(x - L / 2, y, L, 10); ctx.fillStyle = '#2b2838'; ctx.fillRect(X(TUNNEL[0]), y, X(TUNNEL[1]) - X(TUNNEL[0]), 10); ctx.fillStyle = '#e85f00'; ctx.fillRect(x - L / 2, y, X(R.d) - x + L / 2, 10);
      for (let i = 0; i < 6; i++) { ctx.fillStyle = (i + (i >> 1)) % 2 ? '#fff' : INK; ctx.fillRect(x + L / 2 + 4 + i % 2 * 9, y - 9 + (i >> 1) * 9, 9, 9); }
      const v = pret('p-camionnette'), a = voiture(); if (v) { const q = X(R.riv.p); ctx.save(); ctx.translate(q, y - 4); ctx.scale(-1, 1); ctx.drawImage(v, -29, -30, 58, 30); ctx.restore(); } if (a) ctx.drawImage(a, X(R.d) - 31, y - 34, 62, 30);
      const w = 230, yy = y + 34, plein = R.jauge >= 100; ctx.fillStyle = INK; ctx.fillRect(x - w / 2 - 5, yy - 5, w + 10, 22); ctx.fillStyle = '#3a3446'; ctx.fillRect(x - w / 2, yy, w, 12); ctx.fillStyle = plein && g.frame % 16 < 8 ? '#fff' : '#a8c83c'; ctx.fillRect(x - w / 2, yy, w * (R.turbo > 0 ? R.turbo / 165 : R.jauge / 100), 12);
      ctx.font = '900 20px Nunito, "Arial Black", sans-serif'; ctx.lineWidth = 6; ctx.strokeStyle = INK; ctx.fillStyle = '#fff'; ctx.strokeText('Turbo', x - w / 2 - 44, yy + 7); ctx.fillText('Turbo', x - w / 2 - 44, yy + 7);
      const rel = R.riv.p - R.d, bord = PX(R.riv.p); if (bord > 960 || bord < -990) { const d = Math.sign(rel), bx = g.cam.x + d * (g.W / 2 / z - 92), by = haut + 150; ctx.fillStyle = INK; ctx.fillRect(bx - 66, by - 24, 142, 56); ctx.fillStyle = d > 0 ? '#ff5a3c' : '#2fc57b'; ctx.fillRect(bx - 72, by - 30, 142, 56); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.strokeRect(bx - 72, by - 30, 142, 56); ctx.fillStyle = '#fff'; ctx.font = '900 27px Nunito, "Arial Black", sans-serif'; ctx.lineWidth = 6; const s = d > 0 ? Math.round(rel / 60) + ' m ▶' : '◀ ' + Math.round(-rel / 60) + ' m'; ctx.strokeText(s, bx - 1, by); ctx.fillText(s, bx - 1, by); }
      ctx.restore(); bulle(ctx, c);
    }
  };
  UT.Picasso = { lance(o) { rejoue = true; UT.Scenes.lance('picasso', o); }, etat: () => R };
})();
