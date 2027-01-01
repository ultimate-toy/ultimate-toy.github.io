// ============================================================
//  ULTIMATE TOY - Mode Histoire : couloirs à traverser et cinématiques
//  Une scène = un combat sans adversaire (même moteur, mêmes touches) dans un décor très long.
//  - le décor et les objets sont les images du dossier assets/histoire, mises bout à bout
//  - une cinématique est un scénario (function*) :
//      yield 60            attendre 60 images (1 seconde)
//      yield c.dit(...)    une réplique, on attend que le joueur appuie
//      yield () => test    attendre que ce soit vrai
// ============================================================
(function () {
  const INK = '#120d1a', TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const el = (t, c, h) => UT.Menu.el(t, c, h);
  const COPY = /^copie:/;
  let cur = null; // scène en cours
  // images du mode Histoire : chargées seulement quand on lance une scène
  const IMGS = {};
  // où est une image de l'histoire : celles du DLC (« dlc-… ») ont leur dossier
  UT.imgHistoire = n => 'assets/histoire/' + (n.startsWith('dlc-') ? 'dlc/' + n.slice(4) : n) + '.webp';
  const img = n => { if (!IMGS[n]) { IMGS[n] = new Image(); IMGS[n].src = UT.imgHistoire(n); } return IMGS[n]; };
  const pret = n => { const i = img(n); return i.complete && i.naturalWidth ? i : null; };
  const attend = noms => Promise.all(noms.map(n => new Promise(ok => { const i = img(n); if (i.complete) return ok(); i.addEventListener('load', ok); i.addEventListener('error', ok); setTimeout(ok, 8000); })));
  // les images de combat de Toyran sont les dernières à se charger
  const toyran = async forme => { for (let i = 0; i < 100 && !UT.Sprites.chars[forme || 'toyran']; i++) await new Promise(ok => setTimeout(ok, 100)); };
  const COMMUNS = ['cle', 'cle-tranche', 'piece', 'coffre', 'caisse', 'caisses', 'barricade', 'debris', 'passerelle', 'socle'];
  // image posée au sol : x = milieu, y = bas
  function pose(ctx, n, x, y, w, rot) {
    const i = pret(n); if (!i) return; const h = w * i.naturalHeight / i.naturalWidth;
    if (!rot) { ctx.drawImage(i, x - w / 2, y - h, w, h); return; }
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.drawImage(i, -w / 2, -h, w, h); ctx.restore();
  }

  // quelqu'un qui n'est pas un Toy (Aubin) : une seule image, qui sautille quand il marche
  function pnj(ctx, id, x, y, dir, pas) {
    const i = pret(UT.PNJ[id].pic); if (!i) return; const w = 64, h = w * i.naturalHeight / i.naturalWidth, s = pas ? Math.abs(Math.sin(pas * 0.22)) * 9 : 0;
    ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(x, y + 2, 34, 8, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(x, y - s); ctx.scale(dir < 0 ? -1 : 1, 1); if (pas) ctx.rotate(Math.sin(pas * 0.22) * 0.05); ctx.drawImage(i, -w / 2, -h, w, h); ctx.restore();
  }
  function tete(id) { // son portrait dans la bulle
    const c = document.createElement('canvas'), i = img(UT.PNJ[id].pic), [x, y, w] = UT.PNJ[id].cadre || [10, 0, 570], f = () => c.getContext('2d').drawImage(i, x, y, w, w, 6, 8, 180, 180);
    c.width = c.height = 192; if (i.complete) f(); else i.addEventListener('load', f); return c;
  }

  // ---------------- Décor : bouts d'image mis bout à bout ----------------
  // bouts : [image, début, fin] en pixels de l'image
  // entre deux images, le sol de la première se fond dans celui de la suivante (plus de coupure dans les dalles)
  const FONDU = 80;
  function fondu(o, i) {
    const c = o._f || (o._f = {}); if (c[i] !== undefined) return c[i];
    const [n, , fin] = o.bouts[i], im = pret(n), larg = Math.min(FONDU, o.iw - fin);
    if (!im) return null;
    if (larg < 20) return (c[i] = null);
    const k = im.naturalWidth / o.iw, y0 = o.ih * (o.fondu || 0.772), cv = document.createElement('canvas'); cv.width = Math.round(larg * k); cv.height = Math.round((o.ih - y0) * k);
    const x = cv.getContext('2d'); x.drawImage(im, fin * k, y0 * k, larg * k, (o.ih - y0) * k, 0, 0, cv.width, cv.height);
    const g = x.createLinearGradient(0, 0, cv.width, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent');
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, cv.width, cv.height);
    return (c[i] = { cv, larg, y0 });
  }
  function decor(o) {
    const base = UT.STAGES[o.lieu], sc = o.echelle, H = o.ih * sc, t = -Math.round(H * o.sol);
    const L = o.long || o.bouts.reduce((a, b) => a + b[2] - b[1], 0) * sc;
    const ground = { x: 0, y: 0, w: L, h: 260, solid: true, hidden: true };
    return {
      id: o.lieu, name: o.nom || base.name, main: ground, style: base.style, long: L,
      platforms: [ground, { x: -200, y: -2500, w: 200, h: 2500, solid: true, hidden: true }, { x: L, y: -2500, w: 200, h: 2500, solid: true, hidden: true }],
      hazards: [], view: { l: 0, r: L, t, b: t + H }, spawns: [[o.depart, 0]], respawn: [o.depart, -400], camSpan: 0,
      blast: { l: -900, r: L + 900, t: -3500, b: 900 },
      bg(ctx, W, Hc, cam) {
        const z = cam.z;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.fillStyle = base.preview[0]; ctx.fillRect(0, 0, W, Hc);
        const y = Hc / 2 + (t - cam.y) * z, dh = H * z;
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = UT.Screen && UT.Screen.mobile ? 'medium' : 'high';
        if (o.fond) o.fond(ctx, W, y, dh, sc * z, cam); // ce qu'on voit par les vitres
        let px = 0, i = -1;
        for (const [n, a, b, miroir] of o.bouts) {
          i++;
          const w = (b - a) * sc, x = W / 2 + (px - cam.x) * z, dw = w * z, im = pret(n);
          px += w;
          if (!im || x > W || x + dw < 0) continue;
          const k = im.naturalWidth / o.iw;
          if (miroir) { ctx.save(); ctx.translate(x + dw + 0.8, 0); ctx.scale(-1, 1); ctx.drawImage(im, a * k, 0, (b - a) * k, im.naturalHeight, 0, y, dw + 0.8, dh); ctx.restore(); continue; }
          ctx.drawImage(im, a * k, 0, (b - a) * k, im.naturalHeight, x, y, dw + 0.8, dh);
          const f = i > 0 && fondu(o, i - 1);
          if (f) ctx.drawImage(f.cv, x, y + f.y0 * sc * z, f.larg * sc * z, (o.ih - f.y0) * sc * z);
        }
      }
    };
  }

  // ---------------- L'arène « Picasso » : on se bat sur le toit, la route défile ----------------
  // le toit est à y = 0 ; en tombant sur la route, on perd une vie
  const AUTO = { k: 0.95, cx: 560, toit: 42, roues: [[227, 545], [1112, 543]], r: 79 }, ROUTE = { k: 1.6, sol: 930, larg: 1405, coupe: 616 };
  let tuile = null;
  function route() { // le bord droit de l'image fondu dans le bord gauche : elle défile sans trait
    if (tuile) return tuile;
    const i = pret('3f'); if (!i) return null;
    const q = i.naturalWidth / 1536, L = Math.round(ROUTE.larg * q), W = i.naturalWidth, H = i.naturalHeight, d = W - L;
    const c = document.createElement('canvas'), b = document.createElement('canvas'); c.width = L; b.width = d; c.height = b.height = H;
    const x = b.getContext('2d'); x.drawImage(i, L, 0, d, H, 0, 0, d, H);
    const g = x.createLinearGradient(0, 0, d, 0); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent');
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = g; x.fillRect(0, 0, d, H);
    const y = c.getContext('2d'); y.drawImage(i, 0, 0); y.drawImage(b, 0, 0);
    return (tuile = c);
  }
  const sol = { x: (245 - AUTO.cx) * AUTO.k, y: 0, w: 645 * AUTO.k, h: 90, solid: true, hidden: true };
  // le pare-brise, le capot et la vitre arrière : des petites marches pour suivre la pente
  const marches = (pts, fin) => pts
    .map(([x, y], i, t) => ({ x: (x - AUTO.cx) * AUTO.k, y: (y - AUTO.toit) * AUTO.k, w: ((t[i + 1] || [fin])[0] - x) * AUTO.k, h: 12, solid: false, hidden: true }));
  const pente = marches([[890, 74], [935, 100], [980, 126], [1025, 154], [1070, 182], [1115, 214], [1150, 246], [1200, 266], [1245, 296], [1290, 338]], 1325)
    .concat(marches([[45, 232], [75, 195], [105, 153], [140, 118], [180, 88], [215, 62]], 245));
  const basRoue = (672 - AUTO.toit) * AUTO.k, hautRoute = basRoue - ROUTE.sol * ROUTE.k;
  UT.STAGES._picasso = {
    id: '_picasso', name: 'La Picasso', style: UT.STAGES.cite.style, preview: UT.STAGES.cite.preview, img: UT.STAGES.cite.img, main: sol, platforms: [sol].concat(pente), hazards: [],
    view: { l: -1500, r: 1700, t: Math.round(hautRoute), b: Math.round(hautRoute + 1024 * ROUTE.k) }, camSpan: 560, camBas: 435, camMarge: 345,
    spawns: [[-215, 0], [215, 0], [-95, 0], [95, 0]], respawn: [0, -330], blast: { l: -1000, r: 1200, t: -1100, b: basRoue - 20 }, bond: 0,
    bg(ctx, W, H, cam, t) {
      const z = cam.z, X = x => W / 2 + (x - cam.x) * z, Y = y => H / 2 + (y - cam.y) * z, im = route();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#2aa9a4'; ctx.fillRect(0, 0, W, H);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = UT.Screen && UT.Screen.mobile ? 'medium' : 'high';
      if (im) { // loin (ciel, mer, ville) : ça défile doucement ; près (barrière, route) : très vite
        const q = im.height / 1024, w = ROUTE.larg * ROUTE.k;
        for (const [y0, y1, v] of [[0, ROUTE.coupe, 1.6], [ROUTE.coupe, 1024, 25]]) {
          let x = -((t * v) % w) - w; while (x + w < cam.x - W / 2 / z) x += w;
          for (; x < cam.x + W / 2 / z; x += w) ctx.drawImage(im, 0, y0 * q, im.width, (y1 - y0) * q, X(x), Y(hautRoute + y0 * ROUTE.k), w * z + 1, (y1 - y0) * ROUTE.k * z + 0.6);
        }
      }
      const c = pret('3-picasso'); if (!c) return;
      const k = AUTO.k, cx = x => (x - AUTO.cx) * k, cy = y => (y - AUTO.toit) * k;
      if (this.bond > 0) this.bond--;
      const saut = this.bond > 0 ? -Math.sin(this.bond / 24 * Math.PI) * 26 : 0;
      ctx.fillStyle = 'rgba(10,8,16,.42)'; ctx.beginPath(); ctx.ellipse(X(cx(686)), Y(basRoue - 4), 700 * k * z, 26 * z, 0, 0, TAU); ctx.fill();
      ctx.drawImage(c, X(cx(0)), Y(cy(0) + saut), 1373 * k * z, 672 * k * z);
      for (const [rx, ry] of AUTO.roues) { // les roues tournent (le morceau de l'image, tourné)
        const r = AUTO.r * k * z; ctx.save(); ctx.translate(X(cx(rx)), Y(cy(ry) + saut)); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.rotate(t * 0.21);
        ctx.drawImage(c, rx - AUTO.r, ry - AUTO.r, AUTO.r * 2, AUTO.r * 2, -r, -r, r * 2, r * 2); ctx.restore();
      }
      ctx.fillStyle = 'rgba(255,255,255,.55)'; // traits de vitesse
      for (let i = 0; i < 9; i++) { const l = 130 + (i * 53) % 170, x = 1500 - ((t * (34 + i % 3 * 6) + i * 391) % 3100); ctx.fillRect(X(x), Y(basRoue - 210 + (i * 67) % 260), l * z, Math.max(1, 3 * z)); }
    }
  };

  // ---------------- L'arène « école Sully » : le souvenir de Banane ----------------
  const ECOLE = { k: 1830 / 1536, sol: 0.84 }, rue = UT.STAGES.canebiere;
  UT.STAGES._sully = Object.assign({}, rue, {
    id: '_sully', name: 'L\'école Sully', preview: ['#d9b98a', '#a8835a'], hazards: [], fg: null,
    view: { l: -915, r: 915, t: Math.round(-1024 * ECOLE.k * ECOLE.sol), b: Math.round(1024 * ECOLE.k * (1 - ECOLE.sol)) },
    bg(ctx, W, H, cam) {
      const z = cam.z, v = this.view, i = pret('8f'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#d9b98a'; ctx.fillRect(0, 0, W, H); if (!i) return;
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = UT.Screen && UT.Screen.mobile ? 'medium' : 'high';
      ctx.drawImage(i, W / 2 + (v.l - cam.x) * z, H / 2 + (v.t - cam.y) * z, 1830 * z, 1024 * ECOLE.k * z);
    }
  });

  // ---------------- L'arène « parvis » : devant la basilique, pour la finale ----------------
  const dalles = { x: -790, y: 0, w: 1580, h: 260, solid: true, hidden: true }, PARVIS = { k: 1830 / 1536, sol: 0.88 };
  UT.STAGES._parvis = Object.assign({}, UT.STAGES.garde, {
    id: '_parvis', name: 'Le parvis de la basilique', hazards: [], fg: null, main: dalles, preview: ['#0f4a55', '#c9b28a'],
    platforms: [dalles, { x: -990, y: -1500, w: 200, h: 1500, solid: true, hidden: true }, { x: 790, y: -1500, w: 200, h: 1500, solid: true, hidden: true }],
    view: { l: -915, r: 915, t: Math.round(-1024 * PARVIS.k * PARVIS.sol), b: Math.round(1024 * PARVIS.k * (1 - PARVIS.sol)) },
    bg(ctx, W, H, cam) {
      const z = cam.z, v = this.view, i = pret('10a'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0f4a55'; ctx.fillRect(0, 0, W, H); if (!i) return;
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = UT.Screen && UT.Screen.mobile ? 'medium' : 'high';
      ctx.drawImage(i, W / 2 + (v.l - cam.x) * z, H / 2 + (v.t - cam.y) * z, 1830 * z, 1024 * PARVIS.k * z);
    }
  });

  // ---------------- L'arène « Fitness Park » : le ring de Doumbé. Le centre du combat est au point 782 de l'image ; les cordes passent devant les Toys ----------------
  const tapis = { x: -690, y: 0, w: 1480, h: 260, solid: true, hidden: true }, RING = { k: 1.5, cx: 782, sol: 662, w: 1344, h: 756 };
  UT.STAGES._ring = Object.assign({}, UT.STAGES.garde, {
    id: '_ring', name: 'Fitness Park', hazards: [], main: tapis, preview: ['#1b2024', '#ffd400'], camSpan: 0,
    platforms: [tapis, { x: -890, y: -1500, w: 200, h: 1500, solid: true, hidden: true }, { x: 790, y: -1500, w: 200, h: 1500, solid: true, hidden: true }],
    view: { l: -RING.cx * RING.k, r: (RING.w - RING.cx) * RING.k, t: -RING.sol * RING.k, b: (RING.h - RING.sol) * RING.k },
    spawns: [[-430, 0], [430, 0], [-160, 0], [160, 0]], respawn: [0, -600], blast: { l: -760, r: 860, t: -1340, b: 520 },
    bg(ctx, W, H, cam) {
      const z = cam.z, v = this.view, i = pret('fitness'); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#1b2024'; ctx.fillRect(0, 0, W, H); if (!i) return;
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = UT.Screen && UT.Screen.mobile ? 'medium' : 'high';
      ctx.drawImage(i, W / 2 + (v.l - cam.x) * z, H / 2 + (v.t - cam.y) * z, (v.r - v.l) * z, (v.b - v.t) * z);
    },
    fg(ctx) { const i = pret('fitness-cordes'), v = this.view; if (i) ctx.drawImage(i, v.l, v.t, v.r - v.l, v.b - v.t); }
  });

  // ---------------- Petits dessins du décor ----------------
  // clé de remontoir (tour : 0 à 1, elle tourne sur elle-même)
  function cle(ctx, x, y, s, rot, tour) {
    const c = tour === undefined ? 1 : Math.abs(Math.cos(tour * Math.PI)), i = pret(c < 0.3 ? 'cle-tranche' : 'cle'); if (!i) return;
    const w = 66 * s, h = w * i.naturalHeight / i.naturalWidth * (c < 0.3 ? 1 : c);
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.drawImage(i, -w * 0.5, -h / 2, w, h); ctx.restore();
  }
  // le fond du trottoir : ce qui n'est pas sur le chemin est dessiné plus haut, plus petit et un peu plus sombre
  const RECUL = 58, LOIN = 0.84, sombres = {};
  function auFond(ctx, x, dessine) { ctx.save(); ctx.translate(x, -RECUL); ctx.scale(LOIN, LOIN); ctx.translate(-x, 0); dessine(); ctx.restore(); }
  function sombre(n) {
    if (sombres[n]) return sombres[n]; const i = pret(n); if (!i) return null; const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = i.naturalWidth; c.height = i.naturalHeight;
    x.drawImage(i, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(22,24,52,.2)'; x.fillRect(0, 0, c.width, c.height); return (sombres[n] = c);
  }
  function objetFond(ctx, n, x, w) { // [image, milieu, largeur]
    const i = sombre(n); if (!i) return; const h = w * i.height / i.width;
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, 5, w * 0.52, 8, 0, 0, TAU); ctx.fill(); ctx.drawImage(i, x - w / 2, 7 - h, w, h);
  }

  function figurine(ctx, f, t) {
    const S = UT.Sprites; if (!S.ready || !S.chars[f.id]) return;
    const fr = S.get(f.id, 'idle', 0), o = { x: f.x + (f.trem || 0) * Math.sin(t * 1.7) * 3, y: f.y === undefined ? -39 : f.y, facing: f.dir, skin: 'copie_' + f.id };
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(f.x0 || f.x, 4, 66, 9, 0, 0, TAU); ctx.fill();
    if (f.x0 && !f.parti) { ctx.beginPath(); ctx.ellipse(f.x, 2, 36, 8, 0, 0, TAU); ctx.fill(); }
    pose(ctx, 'socle', f.x0 || f.x, 8, 122);
    if (f.parti) return;
    cle(ctx, o.x - f.dir * 50, o.y - 62, 0.9, f.dir > 0 ? 0 : Math.PI, f.tour);
    S.draw(ctx, f.id, fr, o);
    if (!f.vif) S.draw(ctx, f.id, fr, Object.assign({}, o, { tint: '#0a1420', alpha: 0.5 })); // éteinte
  }

  // un habitant de Marseille changé en figurine (1 dame, 2 livreur, 3 papi, 4 enfant, 5 téléphone, 6 serveuse, 7 touriste, 8 pêcheur)
  function habitant(ctx, n, x, dir) {
    const i = sombre('habitant-' + n); if (!i) return; const h = 176, w = h * i.width / i.height;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(x, 5, 52, 9, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(x, 9); if (dir < 0) ctx.scale(-1, 1); ctx.drawImage(i, -w / 2, -h, w, h); ctx.restore();
  }

  // ---------------- Les habitants qui se sont cachés : ils parlent quand on s'approche ----------------
  // pic : l'image dans assets/histoire ; chaque pose : [x, y, largeur, hauteur, pied x, pied y] ; k : sa taille
  const GENS = {
    ibtissem: { pic: 'ibtissem', k: 0.45, garde: [8, 8, 194, 323, 93, 318], parle: [218, 8, 225, 325, 94, 320], lunettes: [459, 8, 192, 324, 96, 319], sac: [667, 8, 266, 313, 94, 308], peur: [949, 8, 162, 320, 82, 315], paix: [1127, 8, 201, 325, 91, 320] },
    hassan: { pic: 'hassan', k: 0.46, garde: [8, 8, 194, 313, 93, 308], parle: [218, 8, 215, 320, 85, 315], clin: [449, 8, 204, 322, 88, 317], poing: [669, 8, 244, 300, 95, 295], peur: [929, 8, 190, 312, 91, 307], bras: [1135, 8, 143, 319, 76, 314] },
    soprano: { pic: 'soprano', k: 0.43, garde: [8, 8, 204, 342, 98, 337], parle: [228, 8, 232, 347, 106, 342], chapeau: [476, 8, 205, 341, 102, 336], garde2: [697, 8, 216, 327, 92, 322], peur: [929, 8, 213, 343, 106, 338], bras: [1158, 8, 198, 348, 105, 343] },
    // metro : sans la clé, c'est un souvenir d'avant Toyran
    aicha: { pic: 'aicha', k: 0.43, singe: [8, 8, 220, 314, 119, 309], parle: [244, 8, 215, 319, 85, 314], salut: [475, 8, 226, 319, 88, 314], lance: [717, 8, 302, 301, 94, 296], peur: [1035, 8, 172, 315, 91, 310], bras: [1223, 8, 247, 317, 114, 312], metro: [1478, 8, 215, 319, 85, 314] },
    iduna: { pic: 'iduna', k: 0.43, suite: ['mega', 'parle', 'poing', 'parle', 'crie', 'micro'], bras: [251, 8, 231, 319, 90, 314], parle: [8, 8, 227, 316, 93, 311], mega: [251, 8, 231, 319, 90, 314], crie: [498, 8, 185, 320, 88, 315], poing: [699, 8, 232, 305, 95, 300], peur: [947, 8, 164, 314, 88, 309], micro: [1127, 8, 204, 320, 86, 315] },
    // suite : une pose par réplique
    tk: { pic: 'tk', k: 0.46, suite: ['parle', 'bras', 'chapeau', 'parle', 'bras', 'chapeau'], garde: [8, 8, 194, 318, 93, 313], parle: [218, 8, 216, 325, 85, 320], chapeau: [450, 8, 186, 328, 88, 323], glisse: [652, 8, 233, 300, 95, 295], peur: [901, 8, 190, 316, 91, 311], bras: [1107, 8, 165, 326, 87, 321] },
    tiktokeur: { pic: 'tiktokeur', k: 0.45, suite: ['parle', 'bras', 'doigt'], doigt: [8, 8, 233, 338, 106, 333], garde: [257, 8, 206, 323, 100, 318], parle: [479, 8, 243, 335, 106, 330], garde2: [738, 8, 210, 312, 98, 307], peur: [964, 8, 238, 329, 135, 324], bras: [1218, 8, 198, 333, 109, 328] },
    // Sey le Crampo, un autre Unity perdu dans le Toyverse : il guide au foot en salle
    sey: { pic: 'sey', k: 0.4, ombre: 58, suite: ['joie', 'parle', 'garde', 'parle', 'colere'], garde: [8, 8, 306, 374, 166, 370], bras: [8, 8, 306, 374, 166, 370], parle: [330, 8, 324, 375, 166, 371], colere: [670, 8, 300, 366, 153, 362], poing: [986, 8, 326, 363, 154, 359], peur: [1328, 8, 309, 367, 173, 363], joie: [1653, 8, 309, 376, 172, 372] },
    // deux bandits de terrasse : cachés tant qu'il y a des soldats, ils ne parlent qu'après
    carbos: { pic: 'carbos', k: 0.45, cache: true, ombre: 86, suite: ['bras', 'garde', 'combat', 'parle', 'garde', 'parle', 'accroupi', 'garde', 'bras'], combat: [8, 8, 362, 324, 189, 320], garde: [386, 8, 364, 343, 184, 339], parle: [766, 8, 377, 339, 189, 335], accroupi: [1159, 8, 363, 290, 192, 286], peur: [1538, 8, 389, 332, 208, 328], bras: [1943, 8, 364, 337, 188, 333] },
    // Bass & Go, toujours ensemble
    bassgo: { pic: 'bassgo', k: 0.45, ombre: 100, combat: [8, 8, 362, 323, 189, 319], garde: [386, 8, 330, 340, 178, 336], parle: [732, 8, 370, 338, 186, 334], poing: [1118, 8, 390, 288, 193, 284], peur: [1524, 8, 384, 324, 203, 320], joie: [1924, 8, 379, 333, 193, 329] },
    // les gens de Marseille : bras = tranquille
    marchande: { pic: 'marchande', k: 0.54, suite: ['parle'], bras: [8, 8, 198, 271, 98, 267], garde: [8, 8, 198, 271, 98, 267], parle: [222, 8, 204, 272, 97, 268], peur: [442, 8, 204, 264, 99, 260] },
    wattman: { pic: 'wattman', k: 0.56, suite: ['parle'], bras: [8, 8, 187, 268, 99, 264], garde: [8, 8, 187, 268, 99, 264], parle: [211, 8, 208, 268, 101, 264], peur: [435, 8, 189, 259, 100, 255] },
    skateuse: { pic: 'skateuse', k: 0.47, suite: ['parle'], bras: [8, 8, 185, 260, 95, 256], garde: [8, 8, 185, 260, 95, 256], parle: [209, 8, 199, 262, 96, 258], peur: [424, 8, 184, 254, 100, 250] },
    supporter: { pic: 'supporter', k: 0.54, suite: ['parle'], bras: [8, 8, 203, 256, 110, 252], garde: [8, 8, 203, 256, 110, 252], parle: [227, 8, 212, 255, 110, 251], peur: [455, 8, 201, 248, 108, 244] },
    voisine: { pic: 'voisine', k: 0.54, suite: ['parle'], bras: [8, 8, 197, 255, 109, 251], garde: [8, 8, 197, 255, 109, 251], parle: [221, 8, 208, 255, 107, 251], peur: [445, 8, 182, 248, 104, 244] },
    // sans clé : un souvenir d'avant Toyran
    pion: { pic: 'pion', k: 0.6, suite: ['parle'], bras: [8, 8, 109, 255, 58, 251], garde: [8, 8, 109, 255, 58, 251], parle: [133, 8, 161, 255, 61, 251], peur: [310, 8, 141, 247, 62, 243] }
  };
  const BORD = 34; // les gens qui parlent se tiennent au bord du chemin, pas dessus
  function gens(ctx, p, t) {
    const G = GENS[p.id], i = pret(G.pic); if (!i) return; const b = p.i >= 0, c = b ? G[G.suite ? G.suite[p.i % G.suite.length] : 'parle'] : p.danger || !G.suite ? G.peur : G.bras, d = p.danger && !b ? Math.sin(t * 1.5) * 1.6 : 0, s = b ? 1 + Math.sin(t * 0.22) * 0.014 : 1;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(p.x, 4 - BORD, G.ombre || 48, 9, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(p.x + d, 6 - BORD); ctx.scale(p.dir * G.k, G.k * s); ctx.drawImage(i, c[0], c[1], c[2], c[3], -c[4], -c[5], c[2], c[3]); ctx.restore();
  }
  // Ibtissam, Hassan ou Soprano (o.id) dans une cinématique : o = { x, dir, pose, t } ; un petit rebond à chaque pose ; o.fige : il ne respire plus
  function star(ctx, o, f) {
    const G = GENS[o.id || 'ibtissem'], i = pret(G.pic); if (!i) return; const c = G[o.pose], n = o.t++, r = n < 10 ? Math.sin(n / 10 * Math.PI) * 0.05 : 0, d = o.pose === 'peur' && !o.fige ? Math.sin(f * 1.5) * 1.4 : 0;
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(o.x, 4, G.ombre || 46, 9, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(o.x + d, 6 + (o.y || 0)); ctx.scale(o.dir * G.k * (1 - r * 0.6), G.k * (1 + (o.fige ? 0 : r + Math.sin(f * 0.07) * 0.006))); ctx.drawImage(i, c[0], c[1], c[2], c[3], -c[4], -c[5], c[2], c[3]); ctx.restore();
  }
  // Sey le Crampo avance par petits bonds jusqu'au prochain arrêt, dès que le joueur le rejoint
  function guide(c, but) {
    const o = c.sey, d = but - o.x, peur = (c.g.soldats || []).some(s => s.st !== 'ko' && Math.abs(s.x - o.x) < 700), va = p => { if (o.pose !== p) { o.pose = p; o.t = 0; } };
    if (Math.abs(d) > 9) { o.va = true; o.x += Math.sign(d) * 8.5; o.dir = Math.sign(d); o.saut = (o.saut || 0) + 0.21; o.y = -Math.abs(Math.sin(o.saut)) * 30; va('garde'); return; }
    if (o.va) { o.va = false; o.y = 0; o.saut = 0; }
    o.dir = peur || c.me.x > o.x ? 1 : -1; va(peur ? 'peur' : o.parleT > 0 ? 'parle' : 'garde'); if (o.parleT > 0) o.parleT--;
  }
  // un discours de la Femme d'Iduna (def.iduna : [place, sens]) : lignes = [qui, phrase, sa pose]
  function* discours(c, lignes) {
    const o = c.idu;
    for (const [qui, t, pose] of lignes) {
      if (pose && o) { o.pose = pose; o.t = 0; if (/mega|crie|poing|micro/.test(pose)) { c.son(pose === 'crie' ? 'drum' : 'hover'); c.secoue(pose === 'crie' ? 9 : 3); } }
      yield c.dit(qui, t);
    }
    if (o) { o.pose = 'mega'; o.t = 0; }
  }
  // un cri dans le micro : des arcs de BD qui partent vers la gauche et grandissent. o = { x, y, t }
  function cri(ctx, o) {
    const n = o.t++; ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const k = (n - i * 7) / 38; if (k <= 0 || k >= 1) continue; const r = 40 + k * 760, a = 0.34 + k * 0.16; ctx.globalAlpha = Math.min(1, (1 - k) * 2.4);
      for (const [e, col] of [[22, INK], [12, i % 2 ? '#ffd23f' : '#fff']]) { ctx.lineWidth = e * (1 - k * 0.45); ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(o.x, o.y, r, Math.PI - a, Math.PI + a); ctx.stroke(); }
    }
    ctx.restore();
  }
  // le matelas de Doumbé, posé par terre (k : 0 = pas encore là, 1 = déroulé)
  function matelas(ctx, x, k) {
    if (!(k > 0)) return; const w = 270 * k, g = -w / 2; ctx.save(); ctx.translate(x, 8); ctx.lineJoin = 'round'; ctx.lineWidth = 5; ctx.strokeStyle = INK;
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(0, 24, w / 2 + 14, 10, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#d3c6a4'; ctx.beginPath(); ctx.roundRect(g, 0, w, 24, 8); ctx.fill(); ctx.stroke(); // l'épaisseur
    const d = new Path2D(); d.moveTo(g + 16, -24); d.lineTo(w / 2 - 16, -24); d.quadraticCurveTo(w / 2 - 8, -24, w / 2 - 4, -16); d.lineTo(w / 2, 4); d.lineTo(g, 4); d.lineTo(g + 4, -16); d.quadraticCurveTo(g + 8, -24, g + 16, -24); d.closePath(); // le dessus
    ctx.fillStyle = '#f1e9d3'; ctx.fill(d); ctx.save(); ctx.clip(d); ctx.lineWidth = 2; ctx.strokeStyle = '#c3b48c'; ctx.beginPath(); for (let i = -9; i < 10; i++) { ctx.moveTo(i * 32 - 16, 6); ctx.lineTo(i * 32 + 24, -26); ctx.moveTo(i * 32 + 24, 6); ctx.lineTo(i * 32 - 16, -26); } ctx.stroke(); ctx.restore(); ctx.stroke(d);
    if (k > 0.95) { ctx.lineWidth = 4; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.roundRect(w / 2 - 82, -36, 62, 26, 12); ctx.fill(); ctx.stroke(); } // l'oreiller
    else { ctx.fillStyle = '#e6dabb'; ctx.beginPath(); ctx.arc(w / 2, -6, 30 - 16 * k, 0, TAU); ctx.fill(); ctx.stroke(); } // le rouleau
    ctx.restore();
  }
  // un nuage de bagarre, comme dans les vieilles BD
  function nuage(ctx, x, t) {
    const B = []; for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, r = 34 + 9 * Math.sin(t * 0.31 + i * 2.1); B.push([x + Math.cos(a) * 82, -66 + Math.sin(a) * 44, r]); }
    ctx.save(); ctx.lineJoin = ctx.lineCap = 'round'; ctx.fillStyle = INK; for (const [u, v, r] of B) { ctx.beginPath(); ctx.arc(u, v, r + 5, 0, TAU); ctx.fill(); }
    ctx.fillStyle = '#efe3c8'; for (const [u, v, r] of B) { ctx.beginPath(); ctx.arc(u, v, r, 0, TAU); ctx.fill(); } ctx.beginPath(); ctx.ellipse(x, -66, 88, 50, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#b79f78'; ctx.lineWidth = 5; for (let i = 0; i < 4; i++) { const a = t * 0.12 + i * 1.7, u = x + Math.cos(i * 1.9 + 0.6) * 58, v = -66 + Math.sin(i * 2.3) * 28; ctx.beginPath(); ctx.arc(u, v, 17, a, a + 4); ctx.stroke(); }
    for (let i = 0; i < 5; i++) { // les étoiles
      const a = t * 0.07 + i / 5 * TAU, u = x + Math.cos(a) * 142, v = -78 + Math.sin(a) * 82, R = 13 + 3 * Math.sin(t * 0.3 + i); ctx.beginPath();
      for (let j = 0; j < 10; j++) { const q = j / 10 * TAU - 1.57 + a, r = j % 2 ? R * 0.45 : R; ctx.lineTo(u + Math.cos(q) * r, v + Math.sin(q) * r); }
      ctx.closePath(); ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); ctx.fill();
    }
    ctx.restore();
  }
  // sa bulle, juste au-dessus de sa tête
  function bulle(ctx, p, g) {
    if (p.lignes[p.i][0] === '>') { const h = g.fighters[0]; p = { x: h.x, dir: h.facing, t: p.t, i: 0, lignes: [p.lignes[p.i].slice(1)], haut: 150 - h.y }; }
    const z = g.cam.z, f = Math.max(23, 14 * (UT.App.dpr || 1) / z), lh = f * 1.22, max = f * 14, txt = p.lignes[p.i].replace(/ ([?!:;»])/g, '\u00a0$1').replace(/« /g, '«\u00a0'), G = GENS[p.id];
    ctx.font = `900 ${f}px Nunito, "Arial Black", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const L = ['']; for (const m of txt.split(' ')) { const e = L[L.length - 1], q = e ? e + ' ' + m : m; if (e && ctx.measureText(q).width > max) L.push(m); else L[L.length - 1] = q; }
    const w = Math.max(...L.map(l => ctx.measureText(l).width)) + f * 1.5, h = L.length * lh + f * 0.95, vue = g.W / 2 / z - w / 2 - 14;
    const x = clamp(p.x, g.cam.x - vue, g.cam.x + vue), y = -(p.haut || G.parle[3] * G.k + BORD) - 26 - h, k = Math.min(1, p.t / 7);
    ctx.save(); ctx.translate(p.x, y + h + 18); ctx.scale(k, k); ctx.translate(-p.x, -(y + h + 18)); ctx.lineJoin = 'round';
    ctx.fillStyle = INK; ctx.fillRect(x - w / 2 + 6, y + 6, w, h);
    ctx.fillStyle = '#f3ecd8'; ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.beginPath(); ctx.rect(x - w / 2, y, w, h); ctx.stroke(); ctx.fill();
    const q = clamp(p.x + p.dir * 14, x - w / 2 + 26, x + w / 2 - 26); ctx.beginPath(); ctx.moveTo(q - 13, y + h - 1); ctx.lineTo(q + p.dir * 6, y + h + 20); ctx.lineTo(q + 13, y + h - 1); ctx.stroke(); ctx.fill();
    ctx.fillRect(q - 11, y + h - 5, 22, 6); ctx.fillStyle = INK; L.forEach((l, i) => ctx.fillText(l, x, y + f * 0.52 + lh * (i + 0.5))); ctx.restore();
  }

  // ---------------- Le chef d'orchestre d'une scène ----------------
  class Scene {
    constructor(def, g, suite) {
      const arene = !!def.arene; // cinématique jouée dans l'arène du combat (et pas dans un couloir)
      this.def = def; this.g = g; this.suite = suite; this.passeurs = []; this.me = g.fighters[0];
      this.cine = false; this.gen = null; this.att = null; this.passe = false; this.auto = {}; this.prev = {};
      this.cam = { x: def.depart || 0, y: -200, larg: 1500, vite: 1 }; this.camOk = false;
      this.vu = {}; this.figs = (def.figurines || []).map(f => Object.assign({}, f)); this.objets = [];
      this.fig = 0; this.debris = [];
      const D = UT.Story.data(); D.or = D.or || [];
      this.air = def.air && !arene && UT.Suspendu ? UT.Suspendu.cree(def.air, g.stage.long, def.id, def.airVivant) : null; // feuilles, plumes… restées en l'air
      this.gens = (def.gens || []).map(([id, x, dir, ...lignes]) => ({ id, x, dir, lignes, i: -1, t: 0 }));
      this.idu = def.iduna ? { id: 'iduna', x: def.iduna[0], dir: def.iduna[1], pose: 'mega', t: 10 } : null; // la Femme d'Iduna
      this.pieces = (def.pieces || []).map((p, i) => ({ id: def.id + i, x: p[0], y: p[1], coffre: p[2] })).filter(p => !D.or.includes(p.id));
      // plateformes et caisses
      const P = arene ? [] : g.stage.platforms; if (!arene) P.length = 3; // le sol et les deux murs : « Recommencer » repart d'un couloir propre
      for (const [x, y, w] of def.planches || []) P.push({ x, y, w, h: 16, solid: false, hidden: true });
      // [image, x, largeur, hauteur, coups pour la casser, largeur de l'image si elle dépasse, décalage de l'image]
      this.caisses = (def.caisses || []).map(([n, x, w, h, pv, iw, dx]) => { const p = { n, x, y: -h, w, h, solid: true, hidden: true, pv: pv || 0, pv0: pv || 0, iw: iw || w * 1.03, dx: dx || 0 }; P.push(p); return p; });
      // touches : celles du joueur pendant la marche, celles du scénario pendant une cinématique
      const vrai = this.vrai = this.me.ctrl; this.me.ctrl = Object.create(vrai);
      this.me.ctrl.get = () => this.cine ? this.auto : vrai.get();
      if (!arene) this.me.infinite = true;
      for (const [n, x, a, b] of def.soldats || []) UT.Soldats.ajoute(g, n, x, { a, b }); // [soldat, place, zone à garder]
      this.me.locked = false; g.countdown = 0;
      const moi = this;
      g.updateCamera = function () { moi.camera(this); };
      this.ecran();
    }
    // ----- affichage par-dessus le jeu -----
    ecran() {
      const r = this.root = el('div', 'sc-root'); r.id = 'story-scene';
      r.innerHTML = '<div class="sc-img"></div><div class="sc-noir"></div><i class="sc-bar h"></i><i class="sc-bar b"></i>';
      this.imgEl = r.firstChild; this.noirEl = this.imgEl.nextSibling; this.boite = el('div', 'sc-boite'); r.appendChild(this.boite);
      const p = el('button', 'btn ghost sc-passer', 'Passer'); p.dataset.nolaunch = '1';
      p.addEventListener('pointerdown', e => e.stopPropagation());
      p.addEventListener('click', e => { e.stopPropagation(); UT.Audio.play('back'); this.passer(); });
      r.appendChild(p);
      r.addEventListener('pointerdown', () => { if (this.cine) this.appui = true; });
      r.addEventListener('click', () => { if (this.filmEl && this.bloque) this.filmPlay(); }); // le téléphone veut un vrai appui pour lancer une vidéo avec du son
      document.getElementById('ui').appendChild(r);
    }
    noir(k, sec) { this.noirEl.style.transition = this.passe ? 'none' : `opacity ${sec || 0.6}s`; this.noirEl.style.opacity = k; this.sombre = k > 0.5; }
    // grande image de cinématique, avec un zoom très lent (null : on revient au jeu)
    image(n) {
      const e = this.imgEl; this.root.classList.toggle('avec-img', !!n); e.innerHTML = '';
      if (n && !this.passe) { const i = img(n).cloneNode(); i.alt = ''; e.appendChild(i); }
    }
    // ----- film : une vraie vidéo plein écran (yield* c.film()) ; rend false si elle n'a pas pu être lue -----
    *film() {
      const v = this.video; if (!v || this.passe) return false;
      let vu = false, attente = 0, dernier = -1; this.filmEl = v; this.bloque = false; this.essais = 0;
      try { v.currentTime = 0; } catch (e) { /* pas encore chargée */ }
      v.muted = false; UT.Audio.stopMusic(); this.root.insertBefore(v, this.boite); this.root.classList.add('avec-film'); this.filmPlay();
      yield () => {
        if (!this.filmEl) return vu = true; // « Passer »
        if (v.ended || v.error) return true;
        const s = UT.Save.data.settings, r = this.root.clientWidth / (this.root.clientHeight || 1);
        v.volume = Math.min(1, s.master / 0.8) * 0.8; if (!s.master) v.muted = true;
        v.style.objectFit = r > 1.77 && r < 2.3 ? 'cover' : 'contain'; // écran allongé : on coupe les bandes noires du film, jamais les sous-titres
        if (this.bloque) { if (!this.full) this.ecrit('', 'Appuie pour lancer la cinématique'); if (this.appui) { this.appui = false; this.filmPlay(); } return false; }
        if (v.currentTime > 0.05) { vu = true; if (this.full) this.efface(); }
        if (v.currentTime !== dernier) { dernier = v.currentTime; attente = 0; } else if (++attente > 600) return true; // 10 s sans avancer : on continue sans elle
        else if (v.paused && attente % 60 === 59) this.filmPlay();
        return false;
      };
      this.finFilm(); return vu;
    }
    filmPlay() {
      const v = this.filmEl, p = v && v.play(); if (!p) return;
      p.then(() => { this.bloque = false; }, e => { if (this.filmEl !== v || e.name !== 'NotAllowedError') return; if (++this.essais > 2) { v.muted = true; this.bloque = false; } else this.bloque = true; });
    }
    finFilm() { const v = this.filmEl; if (!v) return; this.filmEl = null; this.bloque = false; v.pause(); v.remove(); this.root.classList.remove('avec-film'); this.efface(); }
    tremble() { const e = this.imgEl.firstChild; if (e && !this.passe) { e.classList.remove('choc'); void e.offsetWidth; e.classList.add('choc'); } }
    // ----- outils pour les scénarios -----
    son(n, p) { if (!this.passe) UT.Audio.play(n, p); }
    musique(n) { if (!this.passe) UT.Audio.music(n); }
    secoue(n) { if (!this.passe) this.g.shake(n); }
    pose(p) { this.me.poseForce = p; }
    vue(x, y, larg, vite) { Object.assign(this.cam, { x, y, larg, vite: vite || 1 }); }
    ecrit(qui, texte, libre) {
      const b = this.boite; b.innerHTML = ''; b.className = 'sc-boite on' + (qui ? '' : this.sombre ? ' narr' : ' narr bas') + (libre ? ' libre' : '');
      if (qui) {
        const id = qui.replace(COPY, ''), t = UT.PNJ[id] ? tete(id) : UT.Assets.portraitCanvas(id, 96); t.className = 'sc-tete' + (COPY.test(qui) ? ' copie' : ''); t.style.cssText = '';
        b.appendChild(t);
        const n = el('b', 'sc-nom', COPY.test(qui) ? 'Copie' : (UT.PNJ[id] || UT.CHARS[id]).name); n.style.background = COPY.test(qui) ? '#3fe6d2' : (UT.PNJ[id] || UT.CHARS[id]).pal.energy; b.appendChild(n);
      }
      this.txt = el('p'); b.appendChild(this.txt); this.full = texte; this.nb = 0;
    }
    efface() { this.boite.className = 'sc-boite'; this.full = null; }
    // réplique : on attend l'appui du joueur (le premier affiche tout le texte)
    dit(qui, texte) {
      if (this.passe) return 0;
      this.ecrit(qui, texte); this.appui = false; UT.Audio.play('hover');
      return () => {
        if (!this.appui) return false;
        this.appui = false;
        if (this.nb < this.full.length) { this.nb = this.full.length; return false; }
        this.efface(); return true;
      };
    }
    // réplique pendant la marche : elle s'en va toute seule
    pense(qui, texte) { this.ecrit(qui, texte, true); this.noteT = 100 + texte.length * 3.2; }
    vers(x) { // le Toy marche tout seul jusqu'à x
      const m = this.me; if (this.passe) { m.x = x; m.vx = 0; return 0; }
      let n = 0;
      return () => { const d = x - m.x; if (Math.abs(d) < 26 || ++n > 420) { this.auto = {}; return true; } this.auto = d > 0 ? { right: true } : { left: true }; return false; };
    }
    // (p.anim = [pose, image] : il reste sur place ; p.cle : une clé dans le dos)
    // un Toy qui passe une porte au fond du décor : il s'éloigne, rapetisse et disparaît
    passeur(id, skin, x, dir) { const p = { id, skin, x, dir, k: 0, pas: 0 }; this.passeurs.push(p); return p; }
    *court(p, x, n) { const x0 = p.x; p.dir = x < x0 ? -1 : 1; p.anim = null; for (let i = 1; i <= n; i++) { p.x = x0 + (x - x0) * i / n; p.pas++; if (i % 12 === 1) this.son('land'); yield 1; } }
    *porte(p) { for (let i = 1; i <= 46; i++) { p.k = i / 46; p.pas += 0.8; yield 1; } this.passeurs.splice(this.passeurs.indexOf(p), 1); }
    // ----- cinématiques -----
    joue(gen, fin) {
      this.cine = true; this.passe = false; this.finCine = fin; this.auto = {}; this.efface(); this.noteT = 0; UT.Story.unband();
      this.me.vx = 0; document.body.classList.add('cine'); this.root.classList.add('cine');
      if (UT.Input.touch && UT.Input.touch.release) UT.Input.touch.release();
      this.gen = gen; this.att = 0; this.appui = false; this.g.cine = true;
    }
    avance() {
      for (let i = 0; i < 999 && this.gen; i++) {
        const a = this.att;
        if (!this.passe && (typeof a === 'function' ? !a() : a > 0 && (this.att = a - 1) >= 0)) return;
        const r = this.gen.next();
        if (r.done) { this.stop(); return; }
        this.att = r.value || 0;
      }
    }
    stop() {
      this.gen = null; this.cine = this.g.cine = false; this.passe = false; this.auto = {}; this.pose(null); this.efface(); this.image(null);
      document.body.classList.remove('cine'); this.root.classList.remove('cine');
      const f = this.finCine; this.finCine = null; if (f) f();
    }
    passer() { if (this.filmEl) return this.finFilm(); if (this.gen) { this.passe = true; this.efface(); } } // pendant un film : on passe seulement le film
    // ----- à chaque image -----
    tick() {
      const g = this.g, me = this.me, def = this.def; if (this.air) UT.Suspendu.pas(this.air, me);
      if (g.frame === 1 && !def.arene && (!this.video || def.filmTard)) UT.Audio.music('rues');
      if (def.musique && !this.lancee && !this.cine && g.frame > 1) { this.lancee = true; UT.Audio.music(def.musique); } // dès qu'on joue, après l'arrivée
      // appuis (clavier, manette, doigts) : on ne garde que le moment où on appuie
      const h = this.vrai.get();
      if (this.cine) for (const k of ['jump', 'attack', 'special']) if (h[k] && !this.prev[k]) this.appui = true;
      this.prev = { jump: h.jump, attack: h.attack, special: h.special };
      if (this.full && this.txt) { this.nb = Math.min(this.full.length, this.nb + 0.9); const s = this.full.slice(0, Math.floor(this.nb)); if (this.txt.textContent !== s) this.txt.textContent = s; this.boite.classList.toggle('fini', this.nb >= this.full.length); }
      for (const o of this.objets) if (o.vy !== undefined) { o.x += o.vx; o.y += o.vy; o.vy += 0.7; o.rot += o.vr; if (o.y > -10) { o.y = -10; if (o.vy > 3) { o.vy *= -0.4; o.vx *= 0.6; o.vr *= 0.5; this.son('guard'); } else { delete o.vy; o.rot = 0.12; } } }
      if (this.gen) return this.avance();
      if (this.fini) return;
      if (this.noteT > 0 && --this.noteT <= 0) this.efface();
      // pièces d'or
      for (const p of this.pieces) if (Math.abs(p.x - me.x) < 52 && Math.abs(p.y - me.centerY) < 78) {
        p.pris = true; const D = UT.Story.data(); D.or.push(p.id); const or = p.coffre ? 15 : 5; UT.Save.data.gold += or; UT.Save.save();
        UT.Audio.play('coin'); g.fx.text('+' + or, p.x, p.y - 20, '#ffd23f'); g.fx.burst(p.x, p.y, '#ffd23f', 0.6);
      }
      this.pieces = this.pieces.filter(p => !p.pris);
      this.casse(); this.parlent();
      const A = def.aides, L = g.soldats || []; if (A) for (const k in A) if (!this.vu['aide' + k] && (k === 'k' ? me.ticketT > 0 : L.some(s => s.k === k && s.st === (k === 'r' ? 'mord' : 'plante')))) { this.vu['aide' + k] = 1; this.pense(...A[k]); }
      if (def.marche) def.marche(this);
    }
    // les habitants cachés : une phrase après l'autre tant qu'on reste à côté (la première fois, ils donnent quelques pièces)
    parlent() {
      const me = this.me, g = this.g;
      for (const p of this.gens) {
        const d = Math.abs(me.x - p.x); p.danger = !!g.soldats && g.soldats.some(s => s.st !== 'ko' && Math.abs(s.x - p.x) < (GENS[p.id].cache ? 420 : 900));
        if (p.i < 0) {
          if (d > 210 || p.loin && d < 420) { if (d > 420) p.loin = false; continue; }
          if (p.loin || p.danger && GENS[p.id].cache) continue;
          for (const q of this.gens) if (q !== p && q.i >= 0) { q.i = -1; q.loin = true; } // une seule bulle à la fois
          p.i = p.fini ? p.lignes.length - 1 : 0; p.t = 0; UT.Audio.play('hover');
          const D = UT.Story.data(), cle = 'gens-' + this.def.id + p.id;
          if (!D.or.includes(cle)) { D.or.push(cle); UT.Save.data.gold += 10; UT.Save.save(); UT.Audio.play('coin'); g.fx.text('+10', p.x + p.dir * 60, -90, '#ffd23f'); }
        }
        p.t++; if (Math.abs(me.x - p.x) > 24) p.dir = me.x < p.x ? -1 : 1;
        if (d > 640) { p.i = -1; continue; }
        if (p.t > 90 + p.lignes[p.i].length * 2.4) { p.t = 0; if (++p.i >= p.lignes.length) { p.i = -1; p.fini = p.loin = true; } else UT.Audio.play('hover'); }
      }
    }
    // caisses à casser : chaque coup compte une fois
    casse() {
      const me = this.me, g = this.g, hits = me.activeHits() || [];
      for (const c of this.caisses) {
        if (!c.pv) continue;
        const touche = r => r.x < c.x + c.w + 45 && r.x + r.w > c.x - 45 && r.y < c.y + c.h && r.y + r.h > c.y;
        let n = 0;
        for (const hb of hits) { const k = 'caisse' + c.x + hb.key; if (!me.hitSet.has(k) && touche({ x: hb.x, y: hb.y, w: hb.w, h: hb.h2 })) { me.hitSet.add(k); n++; } }
        for (const p of g.projs) if (!p.dead && !p.inerte && p.owner === me && touche({ x: p.x - p.r, y: p.y - p.r, w: p.r * 2, h: p.r * 2 })) { p.pop(g, 0.6); n++; }
        if (!n) continue;
        c.pv--; c.choc = 12; g.shake(9); UT.Audio.play('hit', 0.5);
        const y = clamp(me.centerY, c.y + 30, -30);
        g.fx.spark(me.x < c.x ? c.x : c.x + c.w, y, '#ffd9a0', 0.4);
        if (c.pv > 0) continue;
        g.stage.platforms.splice(g.stage.platforms.indexOf(c), 1);
        UT.Audio.play('ko'); g.shake(16); this.debris.push({ x: c.x + c.w / 2, w: c.w * 1.1 });
        for (let i = 0; i < 26; i++) g.fx.add({ type: 'dot', x: c.x + Math.random() * c.w, y: c.y + Math.random() * c.h, vx: (me.facing * 260) + (Math.random() - 0.5) * 700, vy: -Math.random() * 700, life: 40, size: 5 + Math.random() * 10, color: i % 2 ? '#8a5630' : '#b3763f', grav: 30, drag: 0.98 });
        g.fx.dust(c.x + c.w / 2, 0, 1, 2);
      }
      this.caisses = this.caisses.filter(c => !c.pv0 || c.pv > 0);
    }
    camera(g) {
      const v = g.stage.view, c = this.cam, me = this.me;
      if (!this.cine) { c.x = me.x + me.facing * 110; c.y = Math.min(-215, me.y - 130); c.larg = this.def.larg || 1420; c.vite = 1; }
      if (this.def.fixe) Object.assign(c, this.def.fixe); // la caméra ne bouge pas (la course en Picasso)
      if (this.camW && this.camW !== g.W) g.cam.z *= g.W / this.camW; this.camW = g.W; // la netteté de l'image vient de changer : le cadrage, lui, ne bouge pas
      const z = Math.max(g.W / c.larg, g.H / (v.b - v.t)), hw = g.W / 2 / z, hh = g.H / 2 / z;
      const x = clamp(c.x, v.l + hw, v.r - hw), y = clamp(this.cine && !c.haut ? Math.max(c.y, -0.5 * hh) : c.y, v.t + hh, v.b - hh); // en cinématique, les pieds restent au-dessus de la bulle
      const s = this.camOk ? (g.camStep || 1) : 999, k = 1 - Math.pow(1 - 0.075 * c.vite, s);
      g.cam.z += (z - g.cam.z) * k; g.cam.x += (x - g.cam.x) * k; g.cam.y += (y - g.cam.y) * k;
      this.camOk = true;
      // pendant un zoom lent, l'image ne doit jamais sortir du décor
      const w2 = g.W / 2 / g.cam.z, h2 = g.H / 2 / g.cam.z;
      g.cam.x = clamp(g.cam.x, v.l + w2, v.r - w2); g.cam.y = clamp(g.cam.y, v.t + h2, v.b - h2);
    }
    // derrière les Toys
    dessous(ctx) {
      const t = this.g.frame;
      if (this.def.peint) this.def.peint(ctx, this);
      for (const [n, x, w] of this.def.fonds || []) auFond(ctx, x, () => objetFond(ctx, n, x, w));
      for (const [n, x, y, w, rot] of this.def.details || []) auFond(ctx, x, () => { const i = sombre(n); if (!i) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.drawImage(i, -w / 2, -w * i.height / i.width, w, w * i.height / i.width); ctx.restore(); }); // petit objet posé sur le décor (y = bas)
      for (const [n, x, dir] of this.def.habitants || []) auFond(ctx, x, () => habitant(ctx, n, x, dir));
      for (const f of this.figs) if (f.fond) auFond(ctx, f.x0 || f.x, () => figurine(ctx, f, t)); else figurine(ctx, f, t);
      if (this.air) UT.Suspendu.peint(ctx, this.air, false, this.g);
      if (this.idu) star(ctx, this.idu, t);
      for (const p of this.gens) gens(ctx, p, t);
      for (const [x, y, w, n, haut] of this.def.planches || []) { // passerelle suspendue : on marche à 30 % de sa hauteur
        if (n) { // posée au sol (étal, échafaudage…) ; haut : part de l'image au-dessus du plancher
          const j = pret(n); if (!j) continue; const W = (7 - y) / (1 - (haut || 0)) * j.naturalWidth / j.naturalHeight;
          ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x + w / 2, 4, W * 0.46, 8, 0, 0, TAU); ctx.fill(); pose(ctx, n, x + w / 2, 7, W); continue;
        }
        const S = this.def.passerelle || ['passerelle', 0.047, 0.953], i = pret(S[0]); if (!i) continue; // [image, place des deux cordes, hauteur du plancher, couleur des cordes]
        const W = w * 1.06, h = W * i.naturalHeight / i.naturalWidth, top = y - h * (S[3] || 0.3);
        if (S[1] !== null) for (const q of [x + w / 2 + (S[1] - 0.5) * W, x + w / 2 + (S[2] - 0.5) * W]) { ctx.fillStyle = INK; ctx.fillRect(q - 3, -900, 6, 900 + top + 8); ctx.fillStyle = S[4] || '#8a6a3c'; ctx.fillRect(q - 1.2, -900, 2.4, 900 + top + 6); }
        ctx.drawImage(i, x + w / 2 - W / 2, top, W, h);
      }
      for (const p of this.pieces) {
        if (p.coffre) { pose(ctx, 'coffre', p.x, 6, 88); continue; }
        const i = pret('piece'), s = 58, k = Math.max(0.12, Math.abs(Math.cos(t * 0.045 + p.x))), y = p.y + Math.sin(t * 0.06 + p.x) * 5;
        if (i) ctx.drawImage(i, p.x - s * k / 2, y - s / 2, s * k, s);
      }
      for (const d of this.debris) pose(ctx, this.def.debris || 'debris', d.x, 14, d.w);
      for (const c of this.caisses) {
        const q = c.choc > 0 ? (c.choc--, Math.sin(c.choc * 2.2) * c.choc * 0.7) : 0;
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(c.x + c.w / 2, 5, c.w * 0.54, 9, 0, 0, TAU); ctx.fill();
        pose(ctx, c.n, c.x + c.w / 2 + c.dx + q, 7, c.iw, (c.pv0 - c.pv) * 0.018);
      }
      for (const p of this.passeurs) {
        if (p.toile) { // la toile de Toumi, de sa main jusqu'au plafond
          const mx = p.x + p.dir * 24, my = (p.dy || 0) - 104;
          for (const [col, l] of [[INK, 7], ['#f4f1ea', 3]]) { ctx.strokeStyle = col; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(p.toile, -940); ctx.stroke(); }
        }
        if (UT.PNJ[p.id]) { pnj(ctx, p.id, p.x, p.dy || 0, p.dir, p.anim ? 0 : p.pas); continue; }
        const A = UT.Sprites.chars[p.id], n = (A && A.anims && A.anims.run && A.anims.run.length) || 5, e = 1 - 0.3 * p.k, ys = -118 * p.k, y = ys + (p.dy || 0), a = Math.min(1, (1 - p.k) * 4);
        ctx.fillStyle = `rgba(0,0,0,${0.32 * a})`; ctx.beginPath(); ctx.ellipse(p.x, (p.haut ? y : ys) + 2, 36 * e, 8 * e, 0, 0, TAU); ctx.fill();
        if (p.cle) cle(ctx, p.x - p.dir * 50, y - (p.anim && p.anim[0] === 'crouch' ? 44 : 62) + Math.sin(t * 0.1), 0.95, p.dir > 0 ? 0 : Math.PI, p.tour);
        UT.Sprites.draw(ctx, p.id, p.anim ? UT.Sprites.get(p.id, p.anim[0], p.anim[1]) : UT.Sprites.get(p.id, 'run', Math.floor(p.pas / 5) % n), { x: p.x, y, facing: p.dir, skin: p.skin, scale: e, alpha: a });
      }
      for (const o of this.objets) cle(ctx, o.x, o.y, o.s || 1, o.rot, o.tour);
      if (this.fig > 0) { // clé dans le dos du héros
        const m = this.me; cle(ctx, m.x - m.facing * 54 + Math.sin(t * 1.9) * (this.trem || 0), m.y - 62, 1, m.facing > 0 ? 0 : Math.PI, this.tour || 0);
      }
    }
    // devant les Toys
    dessus(ctx) {
      const m = this.me; if (this.air) UT.Suspendu.peint(ctx, this.air, true, this.g); if (this.def.dessine) this.def.dessine(ctx, this); if (this.def.devant && !this.cine) this.def.devant(ctx, this);
      if (!this.cine) for (const p of this.gens) if (p.i >= 0) bulle(ctx, p, this.g);
      if (this.fig > 0) { // le héros est encore une figurine dorée
        const S = UT.Sprites, p = m.poseForce || ['idle', 0];
        S.draw(ctx, m.charId, S.get(m.charId, p[0], p[1]), { x: m.x, y: m.y, facing: m.facing, tint: '#d9a233', alpha: 0.62 * this.fig });
      }
    }
    // quitter la scène, puis lancer la suite
    termine(passee) {
      if (this.fini) return; this.fini = true; UT.Audio.play('voix_'); this.noir(1, 0.3); UT.Story.unband();
      const g = this.g, suite = this.suite;
      setTimeout(() => {
        if (UT.App.match !== g) return;
        g.over = true; g.cfg.back = () => suite(passee); UT.App.quitMatch();
      }, 340);
    }
  }

  function nettoie() {
    document.body.classList.remove('cine'); UT.Audio.tamise(1, 0.1); if (cur) { cur.finFilm(); UT.Audio.play('voix_'); } // on quitte en plein milieu : la chanson s'arrête aussi
    const r = document.getElementById('story-scene'); if (r) r.remove();
    cur = null;
  }
  // la vidéo est créée tout de suite, dans l'appui du joueur : sans ça, un iPhone refuse de la lancer avec le son
  function videoFilm(n) {
    const v = document.createElement('video'); v.className = 'sc-film'; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.disableRemotePlayback = true; v.src = `assets/histoire/films/${n}.mp4`; if (UT.Audio.sortieId && v.setSinkId) v.setSinkId(UT.Audio.sortieId).catch(() => { }); return v;
  }
  function prepareFilm(n) {
    const v = videoFilm(n), p = v.play(); if (p) p.catch(() => { }); v.pause(); return v;
  }
  // ----- un film en dehors d'une scène (avant la carte, pendant un dialogue) : fin(vu) est appelée une seule fois -----
  // vid : la vidéo déjà préparée, si on a pu la charger en avance
  function filmSeul(nom, fin, vid) {
    const M = UT.Menu, v = vid || videoFilm(nom), r = el('div', 'story-film'), p = el('button', 'btn ghost sc-passer', 'Passer'), mot = el('p', 'sf-mot'), nav = M.nav, retour = M.back;
    let fini = false, bloque = false, essais = 0, attente = 0, dernier = -1, vu = false;
    const joue = () => { const q = v.play(); if (q) q.then(() => { bloque = false; }, e => { if (fini || e.name !== 'NotAllowedError') return; if (++essais > 2) { v.muted = true; bloque = false; joue(); } else bloque = true; }); };
    const range = () => { fini = true; document.removeEventListener('visibilitychange', cache); v.pause(); v.remove(); r.remove(); };
    const clos = ok => { if (fini) return; const la = r.isConnected; range(); if (!la) return; M.nav = nav; M.back = retour; fin(ok); };
    const cache = () => { if (document.hidden) v.pause(); else if (!bloque) joue(); };
    const passe = () => { UT.Audio.play('back'); clos(true); };
    const tour = () => {
      if (fini) return; if (!r.isConnected) return range(); // un autre écran a pris la place
      requestAnimationFrame(tour); if (v.ended) return clos(true); if (v.error) return clos(vu);
      const s = UT.Save.data.settings, k = r.clientWidth / (r.clientHeight || 1); v.volume = Math.min(1, s.master / 0.8) * 0.8; if (!s.master) v.muted = true;
      v.style.objectFit = k > 1.77 && k < 2.3 ? 'cover' : 'contain'; if (v.currentTime > 0.05) vu = true;
      if (v.currentTime !== dernier) { dernier = v.currentTime; attente = 0; } else if (!bloque && ++attente > 600) return clos(vu); else if (!bloque && v.paused && attente % 60 === 59) joue();
      const t = bloque ? 'Appuie pour lancer la cinématique' : attente > 45 ? 'La cinématique arrive…' : ''; if (mot.textContent !== t) mot.textContent = t;
    };
    try { v.currentTime = 0; } catch (e) { /* pas encore chargée */ }
    v.muted = false; UT.Audio.stopMusic(); joue(); r.append(v, mot, p); document.getElementById('ui').appendChild(r); document.addEventListener('visibilitychange', cache);
    p.dataset.launch = '1'; p.addEventListener('click', e => { e.stopPropagation(); passe(); }); // Start à la manette
    r.addEventListener('click', () => { if (bloque) joue(); });
    M.nav = code => { if (bloque && (code === 'Enter' || code === 'Space' || code === 'KeyJ')) joue(); }; M.nav.full = true; M.nav.focus = () => { }; M.back = () => clos(true);
    requestAnimationFrame(tour);
  }
  // jeu en arrière-plan ou en pause : le film s'arrête aussi
  function pauseFilm(oui) { const v = cur && cur.filmEl; if (!v) return; if (oui) v.pause(); else if (!cur.g.paused && !document.hidden) cur.filmPlay(); }
  document.addEventListener('visibilitychange', () => pauseFilm(document.hidden));
  let demande = 0;
  async function lance(id, o) {
    const def = SCENES[id]; if (!def) return o.suite(true);
    const moi = ++demande, film = def.film ? prepareFilm(def.film) : null; UT.Menu.clear(); // écran vide le temps de charger les images
    if (film && !def.filmTard) UT.Audio.stopMusic(); // filmTard : le film arrive au milieu de la scène
    await attend(COMMUNS.concat(def.images, (def.gens || []).map(q => GENS[q[0]].pic), (def.habitants || []).map(h => 'habitant-' + h[0]), def.iduna ? ['iduna'] : [])); if (def.soldats) await UT.Soldats.charge(def.soldats.map(s => s[0]).concat((def.vagues || []).map(v => v[1]))); if (def.toyran) await toyran();
    if (moi !== demande || UT.App.match) return;
    nettoie();
    UT.STAGES._scene = typeof def.decor === 'function' ? def.decor() : decor(def.decor); // décor provisoire (jamais dans la liste des arènes)
    UT.App.startMatch({
      mode: 'ffa', stocks: 1, time: 0, stage: '_scene', kind: 'story', scene: true, back: o.retour, night: !!def.nuit,
      players: [UT.Menu.humanPlayer(def.heros, UT.Save.skinFor(def.heros).id, { team: 0 })],
      onStart: g => { if (cur) cur.finFilm(); cur = new Scene(def, g, o.suite); cur.video = film; def.debut(cur); },
      tick: () => cur && cur.tick(), dessous: ctx => cur && cur.dessous(ctx), dessus: ctx => cur && cur.dessus(ctx)
    });
  }
  UT.Input.onKey(code => { if (cur && cur.cine && code === 'Enter') cur.appui = true; });

  // ============================================================
  //  LES SCÈNES
  // ============================================================
  // le héros arrive en courant dans l'arène, par la gauche
  function* arrivee(c, dep) {
    const me = c.me, x = me.x; me.cache = true; const h = c.passeur('elsaho', me.skinId, dep || c.g.stage.view.l - 90, 1);
    yield 12; c.noir(0, 0.5);
    yield* c.court(h, x, 58); c.passeurs.splice(c.passeurs.indexOf(h), 1); me.cache = false;
    yield 14;
  }
  // Toumi se balance au bout de sa toile, d'un point à un autre (u : 0 à 1)
  function balance(t, a, b, u) {
    const e = u * u * (3 - 2 * u); t.x = a[0] + (b[0] - a[0]) * e; t.dy = a[1] + (b[1] - a[1]) * e - Math.sin(u * Math.PI) * 80;
    t.dir = b[0] < a[0] ? -1 : 1; t.toile = (a[0] + b[0]) / 2; t.anim = ['jump', 2];
    if (u >= 1) { t.x = b[0]; t.dy = b[1]; t.toile = 0; t.anim = ['idle', 0]; }
  }
  // briques de lait qui tombent : t = 0 à 50, seulement l'ombre ; ensuite la brique tombe
  const LAIT = {
    y: o => o.t < 50 ? null : -1150 + (o.t - 50) * 33,
    tick(g, L) {
      for (const o of L) {
        o.t++; const y = this.y(o); if (y === null || y < 0) continue;
        o.fini = true; UT.Audio.play('hit', 0.5); g.shake(8); g.fx.dust(o.x, 0, 1, 1.4);
        for (let i = 0; i < 22; i++) g.fx.add({ type: 'dot', x: o.x + (Math.random() - 0.5) * 60, y: -20 - Math.random() * 60, vx: (Math.random() - 0.5) * 760, vy: -200 - Math.random() * 520, life: 34, size: 5 + Math.random() * 9, color: i % 3 ? '#ffffff' : '#dfeaf2', grav: 30, drag: 0.98 });
        for (const f of g.fighters) {
          if (f.out || f.respawnT > 0 || f.grabbedBy || Math.abs(f.x - o.x) > 78 || f.y < -170 || ['dodge', 'airdodge', 'guard', 'ko'].includes(f.state)) continue;
          f.damage = Math.min(UT.MAX_HP - 1, f.damage + 6); f.vy = -640; f.vx = f.x < o.x ? -420 : 420; f.y -= 2; f.grounded = false;
          if (!f.grabbed) { f.move = null; f.setState('air'); }
          g.fx.spark(f.x, f.y - 90, '#ffffff', 0.7);
        }
      }
      for (let i = L.length; i--;) if (L[i].fini) L.splice(i, 1);
    },
    dessine(ctx, L) {
      for (const o of L) {
        const k = Math.min(1, o.t / 50), y = this.y(o);
        ctx.fillStyle = `rgba(20,14,30,${0.2 + 0.35 * k})`; ctx.beginPath(); ctx.ellipse(o.x, 5, 30 + 46 * k, 7 + 7 * k, 0, 0, TAU); ctx.fill();
        if (y !== null) pose(ctx, '7-lait', o.x, y, 92, Math.sin(o.t * 0.2) * 0.12);
      }
    }
  };
  // chariots de cantine qui roulent tout seuls : il faut sauter par-dessus
  const CHARIOT = {
    tick(g, L, a, b) {
      for (const o of L) {
        o.x += o.v; if (o.x < a || o.x > b) o.fini = true; if (g.frame % 9 === 0) g.fx.dust(o.x - Math.sign(o.v) * 90, 0, 1, 0.5);
        for (const f of g.fighters) {
          if (f.out || f.respawnT > 0 || f.grabbedBy || o.vus.includes(f.id) || Math.abs(f.x - o.x) > 104 || f.y < -58 || ['dodge', 'airdodge', 'guard', 'ko'].includes(f.state)) continue;
          o.vus.push(f.id); f.damage = Math.min(UT.MAX_HP - 1, f.damage + 8); f.vy = -720; f.vx = Math.sign(o.v) * 520; f.y -= 2; f.grounded = false;
          if (!f.grabbed) { f.move = null; f.setState('air'); }
          UT.Audio.play('hit', 0.6); g.shake(10); g.fx.spark(f.x, f.y - 50, '#ffd9a0', 0.8);
        }
      }
      for (let i = L.length; i--;) if (L[i].fini) L.splice(i, 1);
    },
    dessine(ctx, L) {
      for (const o of L) {
        const s = Math.abs(Math.sin(o.x * 0.05)) * 3; ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(o.x, 5, 112, 9, 0, 0, TAU); ctx.fill();
        pose(ctx, '8-chariot', o.x, 7 - s, 220); pose(ctx, '8-plateaux', o.x + 6, -62 - s * 1.6, 92, Math.sin(o.x * 0.03) * 0.05);
      }
    }
  };
  // un pote qui traverse l'arène en courant et fonce dans les copies (la finale)
  // Parrot, le perroquet géant, et Branlyx pendu à sa patte (planches du joueur) ; y = hauteur des pieds de Branlyx
  // Parrot : 0 ailes en haut, 1 au milieu, 2 en bas, 3 elles remontent, 4 il crie, 5 il a mal, 6 fier, 7 il parle. Branlyx : 0 à la renverse, 1 et 2 il se débat, 3 le poing levé, 4 il pend, 5 il regarde en bas
  function parrot(ctx, x, y, dir, pas, e, pose, br) {
    const A = pret('parrot-chibi'), b = pret('branlyx-vol'); if (!A || !b) return;
    const n = pose === undefined ? Math.floor(pas / 6) % 4 : pose, m = br === undefined ? 3 : br, k = 1.35, bas = n > 3 ? 44 : 0; // debout, ses pattes sont plus basses
    ctx.save(); ctx.translate(x, y - 288 * e + Math.cos(pas / 24 * TAU) * 9); ctx.scale(dir * e, e); ctx.rotate(-0.05);
    ctx.drawImage(A, n % 4 * 356, (n >> 2) * 376, 356, 376, 95 - 209 * k, -81 - 136 * k, 356 * k, 376 * k);
    ctx.translate(n === 5 ? 16 : -34, 134 + bas); ctx.rotate(0.05 + Math.sin(pas * 0.12) * 0.07); ctx.drawImage(b, m % 3 * 290, (m / 3 | 0) * 250, 290, 250, -110, -64, 290, 250); ctx.restore(); // devant l'aile, pour qu'on le voie toujours
  }
  const COURSE = {
    tick(g, L, a, b) {
      for (const o of L) {
        const loin = o.id === 'branlyx' ? 420 : 0; // Parrot est immense : il sort bien de l'écran
        o.x += o.d * 15; o.pas++; if (o.d > 0 ? o.x > b + loin : o.x < a - loin) o.fini = true; if (o.pas % 8 === 0) g.fx.dust(o.x - o.d * 40, 0, 1, 0.6);
        for (const f of g.fighters) {
          if (f.team !== 1 || f.out || f.respawnT > 0 || f.grabbedBy || o.vus.includes(f.id) || Math.abs(f.x - o.x) > 92 || f.y < -190 || f.state === 'ko') continue;
          o.vus.push(f.id); f.damage = Math.min(UT.MAX_HP - 1, f.damage + 12); f.vy = -760; f.vx = o.d * 460; f.y -= 2; f.grounded = false;
          if (!f.grabbed) { f.move = null; f.setState('air'); }
          UT.Audio.play('hit', 0.6); g.shake(10); g.fx.spark(f.x, f.y - 60, UT.CHARS[o.id].pal.energy, 0.9);
        }
      }
      for (let i = L.length; i--;) if (L[i].fini) L.splice(i, 1);
    },
    dessine(ctx, L) {
      for (const o of L) {
        if (o.id === 'branlyx' && pret('parrot-chibi')) { ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(o.x, 2, 90, 11, 0, 0, TAU); ctx.fill(); parrot(ctx, o.x + o.d * 120, -26, o.d, o.pas, 0.85); continue; }
        const A = UT.Sprites.chars[o.id], n = (A && A.anims && A.anims.run && A.anims.run.length) || 5;
        ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(o.x, 2, 36, 8, 0, 0, TAU); ctx.fill();
        UT.Sprites.draw(ctx, o.id, UT.Sprites.get(o.id, 'run', Math.floor(o.pas / 4) % n), { x: o.x, y: 0, facing: o.d, skin: o.id + '_base' });
      }
    }
  };
  const PLAT = ['10-plat', null, null, 0.3], GARDE = { lieu: 'garde', nom: 'Notre-Dame de la Garde', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.88 }; // PLAT : des engrenages qui flottent, sans cordes
  const BALCON = ['8-balcon', 0.03, 0.97, 0.6, '#3b3a40'], CANEBIERE = { lieu: 'canebiere', nom: 'La Canebière', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.88 };
  const STORE = ['9-store', 0.065, 0.935, 0.12, '#6a6664'], PLACE = { lieu: 'pomme', nom: 'La Pomme', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.88 };
  // les écrans géants de l'image 9B : quatre coins (haut gauche, haut droit, bas gauche) en pixels de l'image, puis la même chose en miroir
  const ECRANS = [[[757, 346], [922, 369], [736, 440], [904, 458]], [[1228, 392], [1355, 364], [1208, 485], [1336, 466]]].map(q => q.map(p => [p[0] * 1.15, (p[1] - 1024 * 0.88) * 1.15]));
  for (const i of [1, 0]) { const m = ECRANS[i].map(p => [2 * 1536 * 1.15 - p[0], p[1]]); ECRANS.push([m[1], m[0], m[3], m[2]]); }
  function ecran(ctx, q, quoi, k, t) { // k : allumé de 0 à 1
    const [a, b, c, d] = q; ctx.save(); ctx.globalAlpha = k * (t % 47 < 2 ? 0.7 : 1);
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(d[0], d[1]); ctx.lineTo(c[0], c[1]); ctx.closePath(); ctx.clip();
    ctx.transform((b[0] - a[0]) / 300, (b[1] - a[1]) / 300, (c[0] - a[0]) / 170, (c[1] - a[1]) / 170, a[0], a[1]); // écran droit de 300 sur 170
    ctx.fillStyle = '#0f5a5c'; ctx.fillRect(-30, -30, 360, 240);
    if (quoi === 'toyran') { const p = UT.Assets.portraitCanvas('toyran', 192); ctx.drawImage(ecran.p || (ecran.p = p), -2, -36, 304, 304); }
    else {
      ctx.fillStyle = '#d8fff6'; ctx.textAlign = quoi === 'code' ? 'left' : 'center'; ctx.textBaseline = 'middle';
      if (quoi === 'code') { ctx.font = '700 22px monospace'; ['monde = refuge', 'pour = mes potes', 'clés = aucune', 'par : Elsaho'].forEach((l, i) => { if (t % 260 > i * 26 || k < 1) ctx.fillText(l, 26, 36 + i * 34); }); }
      else { ctx.fillStyle = '#f4f1ea'; ctx.fillRect(24, 34, 252, 102); ctx.fillStyle = '#120d1a'; ctx.font = '800 25px Nunito, sans-serif'; quoi.split('|').forEach((l, i, L) => ctx.fillText(l, 150, 86 + (i - (L.length - 1) / 2) * 36)); }
    }
    ctx.fillStyle = 'rgba(8,30,34,.28)'; for (let y = (t * 0.6) % 12; y < 175; y += 12) ctx.fillRect(-30, y, 360, 4);
    ctx.restore();
  }
  const BANDEROLE = ['7-banderole', 0.05, 0.948, 0.12, '#8b8f96'], STADE = { lieu: 'velodrome', nom: 'Stade Vélodrome', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.87 };
  const AUVENT = ['6-auvent', 0.047, 0.948, 0.35, '#6a6664'], CENTRE = { lieu: 'valentine', nom: 'La Valentine', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.87 };
  // ---------------- Le métro : la rame ne bouge pas, c'est le tunnel qui défile ----------------
  const RAME = { v: 0, d: 0, gare: false, vues: {} }, PX = 1536 / 1248 * 0.8, MONTANT = 69 * 0.8; // PX : un pixel de l'image du métro dans le jeu
  const dansRame = (n, x) => MONTANT + n * 1536 * 0.8 + x * PX; // n : numéro du wagon
  let flou = null;
  function tunnelFlou() { // le même mur, étiré par la vitesse
    const im = pret('metro-tunnel'); if (flou || !im) return flou; const w = im.naturalWidth >> 1, h = im.naturalHeight >> 1;
    flou = document.createElement('canvas'); flou.width = w; flou.height = h; const x = flou.getContext('2d');
    for (let i = 0; i < 24; i++) { x.globalAlpha = 1 / (i + 1); for (const q of [0, -w]) x.drawImage(im, q + i * 4, 0, w, h); }
    return flou;
  }
  function tunnel(ctx, W, y, dh, k, cam) {
    const im = pret('metro-tunnel'), f = tunnelFlou(); if (!im || !f) return; const w = 1536 * k, deb = W / 2 - (cam.x + RAME.d) * cam.z;
    for (let i = Math.floor(-deb / w); deb + i * w < W; i++) {
      const x = deb + i * w, q = RAME.gare && pret('metro-station'); if (RAME.vues[i] === undefined) RAME.vues[i] = !!q; // la station arrive par la droite
      if (RAME.vues[i]) { ctx.drawImage(pret('metro-station'), x, y, w + 1, dh); continue; }
      ctx.drawImage(im, x, y, w + 1, dh); const a = clamp(RAME.v * 1.5 - 0.35, 0, 0.92);
      if (a > 0) { ctx.globalAlpha = a; ctx.drawImage(f, x, y, w + 1, dh); ctx.globalAlpha = 1; }
    }
  }
  // ---------------- Le tram : on se bat sur son toit, la ville défile derrière ----------------
  const RUE = { v: 0, d: 0, lieu: 'tram-reformes', vues: {} }, TRAM = { long: 1212 * 2, toit: 46, h: 412, bas: 354 };
  function facades(ctx, W, y, dh, k, cam) {
    const w = 1536 * k, deb = W / 2 - (cam.x + RUE.d) * cam.z, i0 = Math.floor(-deb / w);
    for (let i = i0; deb + i * w < W; i++) { // une image sur deux est en miroir ; les nouvelles images prennent le quartier où on arrive
      if (!RUE.vues[i]) RUE.vues[i] = RUE.lieu;
      const im = pret(RUE.vues[i]), x = deb + i * w; if (!im) continue;
      if (i & 1) { ctx.save(); ctx.translate(x + w, 0); ctx.scale(-1, 1); ctx.drawImage(im, 0, y, w + 1, dh); ctx.restore(); } else ctx.drawImage(im, x, y, w + 1, dh);
    }
  }
  function ville(ctx, W, y, dh, k, cam) {
    const z = cam.z, toit = y + 592 * z, X = x => W / 2 + (x - cam.x) * z; facades(ctx, W, y, dh, k, cam);
    const r = toit + TRAM.bas * z; ctx.fillStyle = 'rgba(18,13,26,.4)'; ctx.fillRect(X(0), r - 16 * z, TRAM.long * z, 26 * z);
    ctx.fillStyle = INK; ctx.fillRect(0, r - 2 * z, W, 11 * z); ctx.fillStyle = '#8b8f96'; ctx.fillRect(0, r, W, 5 * z);
    const t = pret('tram'); if (t) ctx.drawImage(t, X(0), toit - TRAM.toit * z + Math.sin(RUE.d * 0.012) * 1.6 * RUE.v * z, TRAM.long * z, TRAM.h * z);
  }
  // une poutre suspendue au-dessus des rails : basse, on saute ; haute, on se baisse
  const POUTRE = {
    boite: p => p.haut ? { y: -142, h: 52 } : { y: -56, h: 52 },
    dessine(ctx, p) {
      const i = pret('5-poutre'); if (!i) return; const W = 226, h = W * i.naturalHeight / i.naturalWidth, y = this.boite(p).y + 54 - h, r = Math.sin(p.t * 0.12) * 2;
      for (const q of [-0.333, 0.333]) { ctx.fillStyle = INK; ctx.fillRect(p.x + q * W - 3.5, -900, 7, 900 + y + 8); ctx.fillStyle = '#75787c'; ctx.fillRect(p.x + q * W - 1.5, -900, 3, 900 + y + 6); }
      ctx.drawImage(i, p.x - W / 2, y + r, W, h);
    }
  };
  // la chanson que Dadil chante toute la journée dans le souvenir : voix-chanson.mp3, avec ses vraies paroles et ses vrais prénoms. Elle tourne en boucle jusqu'à l'arrivée d'Aubin
  const CHANSON = ['♪ REDA CONTRE SEYLAAAN, LE CHOC DES TITAAANS ! DANS LA POCHE DE REDA DEPUIS TROP DE TEEEMPS ! ♪', '♪ IMPOSSIBLE DE PASSER, LE CADENAS EST FERMÉÉÉ ! ♪ Allez, avec moi, Banane !', '♪ DANS LA POCHE DE REDA DEPUIS TROP DE TEEEMPS ! ♪', '♪ … le cadenas est fermé… sur chaque foulée… ♪'];
  const BOUCLE = { boucle: [0.1, 15.584] };
  const QUAI = x => x * 1536 / 1248 * 1.15; // un pixel de l'image de la station dans le jeu
  const SCENES = {
    // ---------------- Chapitre 8 : le quai du Rond-Point du Prado ----------------
    quai: {
      id: 'quai', air: ['ticket #f3d98a', 'papier'], gens: [['wattman', 1290, 1, 'Vingt ans de métier, zéro minute de retard. Et là, ma montre s\'arrête.', '>C\'est pas que la vôtre. C\'est toute la ville.', 'Ah. … Donc techniquement, je suis toujours à l\'heure.']], heros: 'elsaho', depart: 1590, images: ['metro-station'], soldats: [['h', 860, 640, 1080]], habitants: [[4, 1010, 1]], larg: 1340,
      decor: { lieu: 'velodrome', nom: 'Rond-Point du Prado', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.8, depart: 1590, bouts: [['metro-station', 0, 1536]] },
      pieces: [[1150, -70], [QUAI(640), -190], [QUAI(720), -190]],
      debut(c) {
        c.me.facing = -1; c.noir(1, 0); c.vue(1200, -230, 1240);
        c.nasta = c.passeur('nasta', 'nasta_base', 1480, -1); c.yac = c.passeur('yac6', 'yac6_base', 1700, -1); c.nasta.anim = c.yac.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'Station Rond-Point du Prado. Et le métro est là. Portes ouvertes.');
        yield c.dit('yac6', 'Oh le tob ! Un métro à l\'heure ? À Marseille ? C\'est un PIÈGE.');
        yield c.dit('elsaho', 'La Canebière, c\'est quatre stations. On le prend.');
      },
      marche(c) {
        c.consigne('Monte dans le métro'); const x = c.me.x;
        if (x < QUAI(470)) { c.consigne(''); c.joue(this.montee(c), () => c.termine(false)); }
      },
      *montee(c) {
        const n = c.nasta, y = c.yac, me = c.me; c.vue(QUAI(480), -200, 1100, 0.6); yield c.vers(QUAI(440)); me.facing = 1;
        n.x = Math.min(n.x, 1250); y.x = Math.min(y.x, 1380); yield* c.court(n, QUAI(585), 34); n.anim = ['idle', 0]; n.dir = -1; yield* c.court(y, QUAI(510), 30); y.anim = ['idle', 0]; y.dir = -1;
        yield c.dit('elsaho', 'Y a pas de conducteur. Qui sait conduire ça ?');
        yield c.dit('nasta', 'Moi !');
        yield c.dit('elsaho', '… Tu sais conduire un métro, Nasta ?');
        yield c.dit('nasta', 'J\'ai dit que oui, donc oui.');
        yield c.dit('yac6', 'Je monte en premier. Pour choisir ma place.');
        c.son('land'); y.anim = null; yield* c.court(y, QUAI(410), 22); yield* c.porte(y); n.anim = null; yield* c.court(n, QUAI(410), 30); yield* c.porte(n);
        yield c.dit('elsaho', 'Et voilà, c\'était sûr. On va mourir.'); c.noir(1, 0.4); yield 28;
      }
    },
    // ---------------- Chapitre 9 : le toit du tram, de Longchamp à Air Bel ----------------
    tram: {
      id: 'tram', musique: 'poursuite', bandeau: 'bas', heros: 'elsaho', depart: 1100, larg: 1340, images: ['tram', 'tram-longchamp', 'tram-airbel', '5-poutre'], soldats: [],
      decor: { lieu: 'canebiere', nom: 'Le toit du tram', iw: 1536, ih: 1024, echelle: 1.15, sol: 592 / 1177.6, depart: 1100, long: TRAM.long, fond: ville, bouts: [] },
      freins: [300, 760, 1210, 1660, 2110].map(x => ({ x, y: -50 })), stations: ['Cinq Avenues', 'La Blancarde', 'Air Bel'],
      pieces: [[560, -230], [980, -230], [1430, -230], [1880, -230]],
      vagues: [[0.08, 'v', 3, 2300], [0.2, 'v', 1, 100], [0.31, 'h', -1, 1500], [0.33, 'v', 4, 2300], [0.45, 'v', 2, 2200], [0.46, 'v', 0, 60], [0.57, 'c', -1, 1900], [0.59, 'v', 3, 2350], [0.7, 'g', -1, 1000], [0.71, 'V', 1, 80], [0.82, 'v', 4, 2350], [0.83, 'v', 0, 60], [0.85, 'v', 2, 1300]],
      poutres: [[0.03, 0], [0.13, 0], [0.16, 1], [0.255, 1], [0.275, 0], [0.38, 0], [0.4, 1], [0.52, 1], [0.54, 0], [0.64, 0], [0.66, 0], [0.76, 1], [0.78, 0], [0.9, 0], [0.92, 1], [0.94, 0]], // [avancée, 1 : haute]
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(1212, -60, 2060); c.aide = 1; this.zero(c); RUE.v = 0.9;
        c.yac = c.passeur('yac6', 'yac6_base', 960, 1); c.yac.anim = ['idle', 0];
        c.joue(this.ouverture(c), () => { c.part = true; });
      },
      zero(c) { c.av = 0; c.vit = 0; c.iv = 0; c.ip = 0; c.st = 0; c.part = false; c.dit1 = {}; c.pt = []; RUE.lieu = 'tram-longchamp'; RUE.vues = {}; RUE.d = 0; if (c.g.soldats) { c.g.soldats = []; c.g.boulets = []; } },
      roule(c, v) { RUE.v += clamp(v - RUE.v, -0.03, 0.012); RUE.d += RUE.v * 15; RUE.lieu = c.av > 0.6 ? 'tram-airbel' : 'tram-longchamp'; c.cahot = (c.cahot || 0) + RUE.v; if (c.cahot > 46) { c.cahot = 0; c.son('rail'); } },
      *ouverture(c) {
        const file = n => { let i = 0; return () => { this.roule(c, 0.9); return ++i > n; }; }, dit = (q, x) => { const f = c.dit(q, x); return f && (() => { this.roule(c, 0.9); return f(); }); }; // le tram roule pendant qu'on parle
        yield file(16); c.noir(0, 0.7); yield file(110);
        c.vue(1120, -190, 1240, 0.8); yield file(40);
        yield dit('elsaho', 'Ils sont partout. S\'ils plantent leur bec dans le toit, le tram s\'arrête.');
        yield dit('yac6', 'J\'ai le vertige. Mais je le dirai à personne.');
        yield dit('elsaho', 'Tu viens de le dire. Et baisse la tête, y a des poutres !');
      },
      marche(c) {
        const g = c.g, me = c.me, T = UT.Story.touche, L = g.soldats || []; if (!c.part) return;
        const dur = { calme: 0.55, normal: 1, tyran: 1.3 }[UT.Story.data().diff] || 1, tirent = L.filter(s => s.tient).length, une = (k, f) => { if (!c.dit1[k]) { c.dit1[k] = 1; f(); } };
        c.vit = clamp(c.vit + (tirent ? -0.0014 * dur * c.aide * (1 + (tirent - 1) * 0.4) : 0.006), 0, 1); this.roule(c, 0.12 + c.vit * 0.88);
        c.av += c.vit / 3200;
        const V = this.vagues[c.iv];
        if (V && c.av >= V[0] && UT.Soldats.vivants(g) < 4) {
          c.iv++; const s = UT.Soldats.ajoute(g, V[1], V[3], { ciel: true, dir: V[3] < me.x ? 1 : -1 }); s.vu = true; s.y = V[1].toLowerCase() === 'v' ? -520 : -700; if (V[2] >= 0) s.frein = this.freins[V[2]];
          c.son(s.k === 'v' ? 'whip' : 'drum');
        }
        // poutres : elles arrivent à la vitesse du tram ; un panneau prévient avant
        const P = this.poutres[c.ip]; if (P && c.av >= P[0]) { c.ip++; c.pt.push({ x: g.cam.x + g.W / 2 / g.cam.z + 960, haut: !!P[1], t: 0 }); }
        for (const p of c.pt) {
          p.t++; p.x -= 3 + RUE.v * 12; const b = POUTRE.boite(p);
          const r = me.hurtbox(); if (!p.fait && Math.abs(me.x - p.x) < 112 + r.w / 2 && r.y < b.y + b.h && r.y + r.h > b.y && me.canBeHit() && UT.Soldats.heurte(g, me, 5, 520, -1)) {
            p.fait = true; c.vit = Math.max(Math.min(c.vit, 0.2), c.vit - 0.14); g.shake(12); une('aie', () => c.pense('yac6', p.haut ? 'Baisse la tête, mon gars !' : 'Saute ! Fais comme moi, saute !'));
          }
          for (const s of L) if (s.k !== 'v' && s.st !== 'ko' && s.st !== 'tombe' && Math.abs(s.x - p.x) < 100) UT.Soldats.assomme(s, g, -1); // les soldats aussi se la prennent
        }
        c.pt = c.pt.filter(p => p.x > g.cam.x - g.W / 2 / g.cam.z - 200);
        const yac = c.yac, pr = c.pt.find(p => p.x > yac.x - 130 && p.x - yac.x < 190); // Yac6 évite les poutres, tranquillement
        if (pr && !pr.haut && !yac.saut) yac.saut = 40; if (yac.saut > 0) { yac.saut--; yac.dy = -190 * Math.sin(yac.saut / 40 * Math.PI); yac.haut = true; } else yac.dy = 0;
        yac.anim = yac.saut > 0 ? ['jump', 2] : pr && pr.haut ? ['crouch', 0] : ['idle', 0];
        if (tirent) une('aide1', () => c.pense('yac6', 'Il a planté son bec dans le toit ! Tape-le !'));
        if (c.vit < 0.35 && tirent) une('lent', () => c.pense('nasta', 'Pourquoi ça ralentit ? J\'ai touché à RIEN !'));
        const st = Math.min(2, Math.floor(c.av * 3)); if (st > c.st) { c.st = st; c.son('coin'); c.pense('nasta', st < 2 ? 'Cinq Avenues ! J\'en ai compté que quatre !' : 'La Blancarde ! Prochain arrêt, chez Nadir !'); }
        c.consigne(tirent ? `<i>ILS FREINENT !</i><u class="vite"><s style="width:${Math.round(c.vit * 50) * 2}%"></s></u>${c.dit1.appris ? '' : `<em>Décroche les gabians avec <b>${T('attack')}</b></em>`}`
          : `<i>${this.stations[c.st]}</i><u><s style="width:${Math.floor((c.av * 3 - c.st) * 50) * 2}%"></s></u>`);
        if (tirent) c.dit1.vu1 = 1; else if (c.dit1.vu1) c.dit1.appris = 1;
        if (c.vit <= 0 && tirent) { c.part = false; c.consigne(''); return c.joue(this.panne(c), () => { c.part = true; }); }
        if (c.av >= 1) { c.part = false; c.consigne(''); c.joue(this.arrivee(c), () => c.termine(false)); }
      },
      devant(ctx, c) {
        const g = c.g, w = g.W / 2 / g.cam.z, h = g.H / 2 / g.cam.z; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 3; // le vent
        for (let i = 0; i < 7; i++) { const q = (RUE.d * 1.5 + i * 431) % (w * 2 + 500), x = g.cam.x + w + 200 - q, y = g.cam.y - h + (i * 197 % 100) / 100 * h * 1.35; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 40 + 110 * RUE.v, y); ctx.stroke(); }
        SCENES.metro.devant(ctx, c);
        for (const p of c.pt) POUTRE.dessine(ctx, p);
        for (const p of c.pt) { // panneau : flèche vers le haut (saute) ou vers le bas (baisse-toi)
          if (p.x < g.cam.x + w - 60) continue; const x = g.cam.x + w - 78, y = p.haut ? -150 : -66, k = 1 + 0.08 * Math.sin(p.t * 0.5);
          ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineJoin = 'round'; ctx.save(); ctx.rotate(Math.PI / 4); ctx.fillStyle = INK; ctx.fillRect(-39, -39, 78, 78); ctx.fillStyle = '#ffd23f'; ctx.fillRect(-32, -32, 64, 64); ctx.restore();
          ctx.scale(1, p.haut ? -1 : 1); ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(23, -3); ctx.lineTo(9, -3); ctx.lineTo(9, 25); ctx.lineTo(-9, 25); ctx.lineTo(-9, -3); ctx.lineTo(-23, -3); ctx.closePath(); ctx.fill(); ctx.restore();
        }
      },
      *panne(c) {
        c.son('crisse'); c.secoue(14); RUE.v = 0; c.pt = []; c.yac.dy = 0; c.yac.saut = 0; c.yac.anim = ['idle', 0]; c.vue(c.me.x, -200, 1240); yield 40;
        yield c.dit('', 'Le tram s\'arrête en pleine rue. Les gabians rigolent.');
        yield c.dit('nasta', 'C\'est bon, j\'ai trouvé comment on recule !');
        c.noir(1, 0.4); yield 30;
        this.zero(c); c.aide = Math.max(0.55, c.aide - 0.15); Object.assign(c.dit1, { aide1: 1, appris: 1 }); const m = c.me; m.x = 1100; m.y = 0; m.vx = m.vy = 0; m.facing = 1; c.vue(1120, -190, 1240, 9); yield 14;
        c.noir(0, 0.4); for (let i = 0; i < 50; i++) { this.roule(c, 0.8); yield 1; }
      },
      *arrivee(c) {
        c.pt = []; c.yac.dy = 0; c.yac.saut = 0; c.yac.anim = ['idle', 0]; c.vue(1120, -190, 1240, 0.6); c.son('crisse'); c.secoue(12); for (let i = 0; i < 80 && !c.passe; i++) { this.roule(c, 0); yield 1; } RUE.v = 0;
        const n = c.passeur('nasta', 'nasta_base', 2250, -1); c.me.x = clamp(c.me.x, 500, 1700); yield c.vers(1100); c.me.facing = 1; yield* c.court(n, 1260, 44); n.anim = ['idle', 0]; yield 8;
        yield c.dit('nasta', 'Air Bel ! Terminus ! Deux véhicules, zéro accident ! La perf !');
        yield c.dit('yac6', 'Et l\'abribus ?');
        yield c.dit('nasta', 'Il était déjà comme ça.');
        yield c.dit('elsaho', 'Air Bel… C\'est ici qu\'on a réveillé Nadir. La Pomme, c\'est juste après.');
        c.son('land'); c.noir(1, 0.4); yield 28;
      }
    },
    // ---------------- Chapitre 8 : le métro, du Vélodrome à la Canebière ----------------
    // des soldats tirent le frein d'urgence : si la rame s'arrête, on recommence
    metro: {
      id: 'metro', musique: 'poursuite', bandeau: 'bas', heros: 'elsaho', depart: 1900, larg: 1300, images: ['metro', 'metro-tunnel', 'metro-station'], soldats: [],
      decor: { lieu: 'velodrome', nom: 'Le métro', iw: 1536, ih: 1024, echelle: 0.8, sol: 0.817, depart: 1900, fond: tunnel, bouts: [['metro', 150, 219], ['metro', 0, 1536], ['metro', 0, 1536], ['metro', 0, 1536], ['metro', 150, 219]] },
      freins: [[0, 143], [0, 1105], [1, 143], [1, 1105], [2, 143], [2, 1105]].map(q => ({ x: dansRame(...q), y: (300 - 680) * PX })),
      pieces: [[dansRame(0, 495), -215], [dansRame(1, 495), -215], [dansRame(1, 750), -215], [dansRame(2, 750), -215]],
      stations: ['Périer', 'Castellane', 'Notre-Dame du Mont', 'Noailles'], trajet: 3600, pet: 0.63, sieges: [[425, 130], [690, 130]],
      annonces: [0, ['nasta', 'Périer ! On s\'arrête pas, je sais pas où est le frein !'], ['nasta', 'Castellane ! Tenez-vous, ça tourne !'], ['nasta', 'Notre-Dame du Mont ! La prochaine, c\'est la bonne !']],
      aides: { k: ['yac6', 'Une amende ? Pour moi ? Je ne paie JAMAIS mon ticket !'], r: ['yac6', 'Un RAT ! Il est accroché à toi ! Tape-le, tape-le !'] },
      pannes: [['', 'Le métro s\'arrête au milieu du tunnel. Les lumières s\'éteignent.'], ['yac6', 'Bravo. On va finir à pied.'], ['nasta', 'Attendez ! J\'ai trouvé la marche arrière !']],
      // [avancée du trajet, soldat, poignée visée (-1 : il se bat), d'où il tombe]
      vagues: [[0.04, 'g', 3, 2050], [0.17, 'k', 2, 900], [0.29, 'g', 4, 2000], [0.3, 'r', -1, 1500], [0.42, 'h', 1, 1750], [0.44, 'g', 3, 2950], [0.58, 'k', 2, 1000], [0.59, 'g', 4, 3100], [0.6, 'h', 3, 1900], [0.72, 'G', 1, 1700], [0.73, 'r', -1, 2300], [0.85, 'h', 4, 2050], [0.88, 'g', 2, 1750]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(1950, -210, 1200); RAME.v = 0; RAME.d = 0; c.aide = 1; this.zero(c);
        for (let i = 0; i < 3; i++) for (const [x, w] of this.sieges) c.g.stage.platforms.push({ x: dansRame(i, x), y: -148, w: w * PX, h: 14, solid: false, hidden: true }); // on peut monter sur les sièges
        c.yac = c.passeur('yac6', 'yac6_base', 1760, 1); c.nasta = c.passeur('nasta', 'nasta_base', 2040, -1); c.yac.anim = c.nasta.anim = ['idle', 0];
        c.joue(this.ouverture(c), () => { c.part = true; });
      },
      zero(c) { RAME.gare = false; RAME.vues = {}; c.av = 0; c.vit = 0; c.iv = 0; c.st = 0; c.part = false; c.dit1 = {}; if (c.g.soldats) { c.g.soldats = []; c.g.boulets = []; } },
      roule(c, v) { RAME.v += clamp(v - RAME.v, -0.03, 0.012); RAME.d += RAME.v * 34; RAME.gare = c.av > 0.965; c.cahot = (c.cahot || 0) + RAME.v; if (c.cahot > 34) { c.cahot = 0; c.son('rail'); } },
      *ouverture(c) {
        const n = c.nasta;
        yield 16; c.noir(0, 0.9); yield 40;
        yield c.dit('elsaho', 'Nasta. Redis-moi que tu sais conduire un métro.');
        yield c.dit('nasta', 'Non.');
        yield c.dit('elsaho', '… Non, tu redis pas, ou non, tu sais pas ?');
        yield c.dit('nasta', 'Fermeture des portes !');
        yield* c.court(n, 2800, 46); c.passeurs.splice(c.passeurs.indexOf(n), 1); c.son('drum'); yield 14;
        c.secoue(12); c.son('crisse'); for (let i = 0; i < 80; i++) { this.roule(c, 0.8); yield 1; }
        yield c.dit('', 'BONG. BONG. Des bottes en métal marchent sur le toit.');
        yield c.dit('elsaho', 'Yac. On n\'est pas tout seuls.');
        yield c.dit('yac6', 'S\'ils tirent les freins, on reste coincés dans le tunnel ! Défends les poignées ! Moi, je garde ma place assise.');
      },
      marche(c) {
        const g = c.g, T = UT.Story.touche, L = g.soldats || []; if (!c.part) return;
        const dur = { calme: 0.55, normal: 1, tyran: 1.3 }[UT.Story.data().diff] || 1, tirent = L.filter(s => s.tient).length, une = (k, f) => { if (!c.dit1[k]) { c.dit1[k] = 1; f(); } };
        // vitesse de la rame : chaque poignée tirée la freine un peu plus
        c.vit = clamp(c.vit + (tirent ? -0.0016 * dur * c.aide * (1 + (tirent - 1) * 0.6) : 0.006), 0, 1); this.roule(c, 0.12 + c.vit * 0.88);
        c.av += c.vit / this.trajet;
        if (tirent && g.frame % 5 === 0) for (const s of L) if (s.tient) g.fx.spark(s.frein.x, s.frein.y, '#ffb13d', 0.05);
        // les soldats passent par le plafond
        const V = this.vagues[c.iv];
        if (V && c.av >= V[0] && UT.Soldats.vivants(g) < 4) {
          c.iv++; const s = UT.Soldats.ajoute(g, V[1], V[3], { ciel: true, dir: V[3] < c.me.x ? 1 : -1 }); s.y = -430; s.vu = true; if (V[2] >= 0) s.frein = this.freins[V[2]];
          g.fx.dust(V[3], -480, 0, 1.6); c.son('drum', 1); g.shake(6);
        }
        if (tirent) une('aide1', () => c.pense('yac6', 'Il est pendu au frein ! SAUTE et tape-le !'));
        if (c.vit < 0.35 && tirent) une('lent', () => c.pense('nasta', 'Hé ! Qui freine ? C\'est MOI, le conducteur !'));
        // Yac6 fait le ménage, une seule fois
        if (this.pet && c.av > this.pet) une('pet', () => {
          c.son('fart'); g.shake(14); for (let i = 0; i < 4; i++) g.fx.dust(c.yac.x + (i - 1.5) * 90, -60, i < 2 ? -1 : 1, 3, 'rgba(178,205,74,0.75)');
          g.fx.text('PROUT !', c.yac.x, -190, '#d8f56b'); for (const s of L) if (s.st !== 'ko' && Math.abs(s.x - c.yac.x) < 1500) UT.Soldats.assomme(s, g);
          c.pense('yac6', 'Dans une rame fermée… Franchement, Elsaho.');
        });
        // stations
        const N = this.stations.length, st = Math.min(N - 1, Math.floor(c.av * N)); if (st > c.st) { c.st = st; c.son('coin'); c.pense(...this.annonces[st]); }
        c.consigne(tirent ? `<i>ILS FREINENT !</i><u class="vite"><s style="width:${Math.round(c.vit * 50) * 2}%"></s></u>${c.dit1.appris ? '' : `<em>Saute avec <b>${T('jump')}</b> et frappe avec <b>${T('attack')}</b></em>`}`
          : `<i>${this.stations[c.st]}</i><u><s style="width:${Math.floor((c.av * N - c.st) * 50) * 2}%"></s></u>`);
        if (tirent) c.dit1.vu1 = 1; else if (c.dit1.vu1) c.dit1.appris = 1;
        if (c.vit <= 0 && tirent) { c.part = false; c.consigne(''); return c.joue(this.panne(c), () => { c.part = true; }); }
        if (c.av >= 1) { c.part = false; c.consigne(''); c.joue(this.arrivee(c), () => c.termine(false)); }
      },
      // flèche vers une poignée tirée qu'on ne voit pas à l'écran
      devant(ctx, c) {
        const g = c.g, w = g.W / 2 / g.cam.z; for (const s of g.soldats || []) {
          if (!s.frein || s.st === 'ko' || Math.abs(s.frein.x - g.cam.x) < w - 30) continue;
          const d = Math.sign(s.frein.x - g.cam.x), x = g.cam.x + d * (w - 62 - Math.sin(g.frame * 0.2) * 9), y = Math.min(s.frein.y + 90, -110);
          ctx.save(); ctx.translate(x, y); ctx.scale(d, 1); ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-34, -17); ctx.lineTo(2, -17); ctx.lineTo(2, -38); ctx.lineTo(42, 0); ctx.lineTo(2, 38); ctx.lineTo(2, 17); ctx.lineTo(-34, 17); ctx.closePath();
          ctx.lineWidth = 11; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = s.tient ? '#ff3d5a' : '#ffd23f'; ctx.fill(); ctx.restore();
        }
      },
      *panne(c) {
        c.son('crisse'); c.secoue(14); RAME.v = RUE.v = 0; c.vue(c.me.x, -210, 1200); yield 40;
        for (const [q, x] of this.pannes) yield c.dit(q, x);
        c.noir(1, 0.4); yield 30;
        this.zero(c); c.aide = Math.max(0.55, c.aide - 0.15); Object.assign(c.dit1, { aide1: 1, appris: 1 }); const m = c.me; m.x = 1900; m.y = 0; m.vx = m.vy = 0; m.facing = 1; c.vue(1950, -210, 1200, 9); yield 14;
        c.noir(0, 0.4); for (let i = 0; i < 50; i++) { this.roule(c, 0.8); yield 1; }
      },
      *arrivee(c) {
        c.vue(1950, -210, 1200, 0.6); c.son('crisse'); c.secoue(12); for (let i = 0; i < 70 && !c.passe; i++) { this.roule(c, 0); yield 1; } RAME.v = 0;
        const n = c.passeur('nasta', 'nasta_base', 2800, -1); c.me.x = clamp(c.me.x, 1400, 2500); yield c.vers(1900); c.me.facing = 1; yield* c.court(n, 2060, 40); n.anim = ['idle', 0]; yield 8;
        yield c.dit('nasta', 'Noailles ! Tout le monde descend ! J\'ai rien cassé !');
        yield c.dit('yac6', 'T\'as grillé quatre stations.');
        yield c.dit('nasta', 'Personne attendait.');
        yield c.dit('elsaho', 'On sort par le marché. La Canebière est juste au bout.');
        c.son('land'); c.noir(1, 0.4); yield 28;
      }
    },
    // ---------------- Prologue : le réveil d'Elsaho, puis le couloir ----------------
    reveil: {
      id: 'reveil', air: ['cle #f0b43a', 'luciole #ffd98a', 'feuille #3fae7c'], heros: 'elsaho', depart: 860, images: ['0a', '0b', '0d'], film: 'ouverture',
      // la galerie, puis les étagères de clés (même toit : on passe d'une image à l'autre sans trait), puis la porte ronde
      decor: { lieu: 'jade', nom: 'Sanctuaire de Jade', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.86, depart: 860, bouts: [['0a', 0, 1536], ['0b', 0, 845], ['0a', 845, 1536], ['0b', 0, 1536]] },
      figurines: [
        { id: 'tyzus', x: 1480, dir: 1 }, { id: 'tkn', x: 1640, dir: 1 },
        { id: 'bena', x: 2980, dir: -1 },
        { id: 'yohan', x: 3860, dir: 1 }, { id: 'banane', x: 4030, dir: 1 },
        { id: 'mtn', x: 5130, dir: 1 }
      ],
      caisses: [['caisse', 1990, 98, 98], ['caisses', 2094, 112, 186], ['barricade', 3240, 290, 312, 3]],
      planches: [[2370, -170, 220], [2650, -330, 220]],
      pieces: [[2425, -225], [2535, -225], [2705, -385], [2815, -385], [2150, -256], [3590, -50, 1]],
      debut(c) {
        c.fig = 1; c.me.facing = 1; c.pose(['idle', 0]); c.noir(1, 0);
        c.vue(880, -230, 1500); c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        const me = c.me, g = c.g;
        yield 2;
        const film = yield* c.film(); UT.Audio.music('rues'); // « Le jour où Marseille s'est arrêtée »
        if (!film) { // vidéo illisible : la même histoire en trois phrases
          yield 30;
          yield c.dit('', 'Marseille. Plus un bruit. Plus une voiture. Même les pigeons sont immobiles.');
          yield c.dit('', 'Quelqu\'un a tourné une clé… et toute la ville s\'est arrêtée.');
        }
        c.noir(0, film ? 0.9 : 1.6); c.vue(850, -130, 640, film ? 0.4 : 0.16);
        yield film ? 75 : 190;
        if (!film) yield c.dit('', 'Au Sanctuaire de Jade, l\'une de ces clés se met à trembler.');
        for (let i = 0; i < 9; i++) { // tic… tac… de plus en plus vite
          c.trem = 1 + i * 0.7; c.tour = i * 0.25; c.son('drum', i % 2); c.secoue(2 + i);
          yield Math.max(6, 34 - i * 4);
        }
        c.son('parry'); c.son('ko'); c.secoue(22); if (!c.passe) g.flash = 9;
        c.trem = 0; c.fig = 0;
        c.objets.push(c.passe ? { x: me.x - 130, y: -10, rot: 0.12 } : { x: me.x - 40, y: -70, vx: -3.2, vy: -11, vr: -0.33, rot: 0 });
        if (!c.passe) g.fx.burst(me.x, -65, '#ffd23f', 1.6);
        c.pose(['hurt', 0]); yield 22;
        c.pose(['ko', 3]); c.son('land'); yield 10;
        c.pose(['ko', 5]); yield 40;
        c.noir(1, 0.5); yield 45;
        c.image('0d'); c.noir(0, 1.2); yield 80;
        yield c.dit('elsaho', '… Ma tête. Combien de temps j\'ai dormi ?');
        yield c.dit('elsaho', 'Attends. C\'est quoi, cette clé ?');
        c.tremble(); c.son('parry');
        yield c.dit('elsaho', 'Elle était dans MON dos ?! … Elle s\'est cassée quand j\'ai atterri.');
        c.noir(1, 0.4); yield 30;
        c.image(null); c.pose(null); c.vue(900, -200, 1300, 9); yield 12; c.noir(0, 0.6);
        me.facing = 1; yield 20; c.vue(1560, -230, 1300, 0.35); yield 110;
        yield c.dit('elsaho', 'Il y a quelqu\'un ? Hé !');
        c.vue(900, -200, 1300, 0.6); yield 60;
        yield c.dit('elsaho', 'Personne. Je connais ce couloir… La sortie est par là.');
      },
      // pendant la marche : consignes et réflexions, une seule fois chacune
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (!vu.bouge) { c.consigne(UT.App.touchOn ? 'Avance avec le joystick' : `Avance avec <b>${T('right')}</b>`); if (x > 1050) { vu.bouge = 1; c.consigne(''); } }
        if (x > 1370) une('figs', () => c.pense('elsaho', 'Des figurines… grandeur nature. Avec une clé dans le dos, comme moi.'));
        if (x > 1780 && !vu.saut) { c.consigne(`Saute avec <b>${T('jump')}</b>. Appuie deux fois pour aller plus haut !`); if (x > 2215) { vu.saut = 1; c.consigne(''); } }
        if (x > 2330 && c.pieces.length > 1) une('or', () => c.pense('elsaho', 'Des centaines de clés… Une par habitant ?'));
        if (x > 2960 && !vu.casse) { c.consigne(`Casse les caisses avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0) || x > 3560) { vu.casse = 1; c.consigne(''); une('fort', () => c.pense('elsaho', 'Ok. Mes poings marchent encore.')); } }
        // une figurine se retourne dans notre dos
        const y = c.figs.find(f => f.id === 'yohan');
        if (x > 4160) une('tourne', () => { y.trem = 1; UT.Audio.play('drum'); });
        if (x > 4200 && y.trem) { y.trem = 0; c.figs.find(f => f.id === 'banane').dir = -1; UT.Audio.play('drum', 1); }
        if (x > 4290) une('peur', () => c.pense('elsaho', 'Celle-là… elle regardait pas de l\'autre côté, tout à l\'heure ?'));
        if (x > 4480) une('fin', () => { c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *rencontre(c) {
        const me = c.me, u = c.figs.find(f => f.id === 'mtn');
        c.vue(4830, -150, 1000, 0.5);
        yield c.vers(4640);
        me.facing = 1; yield 20;
        yield c.dit('elsaho', 'Hé ! Toi, là-bas !');
        c.vue(5060, -90, 600, 0.5); yield 60;
        yield c.dit('elsaho', 'Cette couronne… Unity ? C\'est toi ?');
        for (let i = 0; i < 6; i++) { u.tour = i * 0.25; u.trem = 1; c.son('drum', i % 2); c.secoue(3 + i); yield 16 - i; }
        u.trem = 0; u.vif = true; c.son('beam'); if (!c.passe) { c.g.flash = 5; c.g.fx.burst(u.x, -65, '#3fe6d2', 1.4); }
        yield 30;
        u.dir = -1; c.son('guard'); c.secoue(10); yield 34;
        u.x0 = u.x; for (let i = 1; i <= 16; i++) { u.x = u.x0 - i * 5; u.y = -39 - Math.sin(i / 16 * Math.PI) * 46 + i / 16 * 39; yield 1; } // il saute de son socle
        c.son('land'); c.secoue(8); yield 24;
        yield c.dit('copie:mtn', '…');
        c.vue(4830, -170, 960, 1.2); yield 20;
        // la copie s'enfuit par la porte ronde, Elsaho la suit
        const p = c.passeur('mtn', 'copie_mtn', u.x, -1); u.parti = true; c.son('jump');
        yield* c.court(p, 4818, 26); yield* c.porte(p);
        yield c.dit('elsaho', 'Hé ! Reviens ici !');
        const h = c.passeur('elsaho', me.skinId, me.x, 1); me.cache = true;
        yield* c.court(h, 4818, 26); c.noir(1, 0.7); yield* c.porte(h);
      }
    },
    // ---------------- Chapitre 1 : les jardins, la nuit ----------------
    jardins: {
      id: 'jardins', air: ['feuille #46b98a', 'luciole #ffd98a', 'petale #f3b7c6'], fonds: [['1-lanterne', 1090, 95], ['1-lanterne', 1960, 95]], gens: [['voisine', 640, -1, 'Clic, clic, clic ! Y a quelqu\'un qui remonte un truc, là-haut ! Moi, je dors quand ?', '>Vous l\'avez vu ?', 'Non. J\'ai crié « Oh ! ». Ça a cliqué plus fort.']], soldats: [['h', 1640, 1400, 1920], ['g', 1860, 1400, 1930]], heros: 'elsaho', depart: 200, images: ['1a', '1-lanterne', '1-carton', '1-passerelle'], passerelle: ['1-passerelle', 0.112, 0.886],
      decor: { lieu: 'jade', nom: 'Sanctuaire de Jade', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.86, depart: 200, bouts: [['1a', 0, 1447], ['1a', 0, 945]] },
      figurines: [{ id: 'banane', x: 800, dir: 1, fond: 1 }, { id: 'toumi', x: 960, dir: -1, fond: 1 }],
      caisses: [['caisse', 1240, 112, 112]],
      planches: [[1420, -190, 210], [1690, -320, 210]],
      pieces: [[1296, -175], [1525, -245], [1795, -375], [2006, -190]],
      debut(c) { c.me.facing = 1; c.noir(1, 0); c.vue(300, -230, 1300); c.garde = c.passeur('dadil', 'copie_dadil', 2560, 1); c.garde.anim = ['idle', 0]; c.garde.cle = true; c.joue(this.ouverture(c)); },
      *ouverture(c) {
        yield 20;
        yield c.dit('', 'La nuit tombe d\'un coup, comme si quelqu\'un avait appuyé sur un bouton.');
        c.noir(0, 1.4); c.vue(1150, -330, 1300, 0.12); yield 150;
        yield c.dit('elsaho', 'Toutes les portes sont fermées. Bon. Si je peux pas sortir, je vais au bruit.');
        c.vue(300, -220, 1200, 0.5); yield 50;
        yield c.dit('', 'Clic. Clic. Clic.');
        yield c.dit('elsaho', 'Une manette ? Ici ?');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (x > 560) une('figs', () => c.pense('elsaho', 'Banane… Toumi… Même la nuit, ils bougent pas.'));
        if (x > 1330 && !vu.sold) { c.consigne(`Des soldats ! Frappe-les avec <b>${T('attack')}</b>. Bouclier : passe derrière, ou attaque spéciale avec <b>${T('special')}</b>`); if (!UT.Soldats.vivants(c.g) || x > 2060) { vu.sold = 1; c.consigne(''); } }
        if (x > 1160) une('carton', () => c.pense('elsaho', 'Des cartons de livraison. Il y a quelqu\'un qui commande à manger, ici ?'));
        if (x > 2130) une('fin', () => c.joue(this.rencontre(c), () => c.termine(false)));
      },
      *rencontre(c) {
        const me = c.me, d = c.garde;
        c.vue(2380, -150, 1000, 0.5); yield c.vers(2240); me.facing = 1; yield 20;
        d.dir = -1; c.son('guard'); c.secoue(6); yield 24;
        yield c.dit('copie:dadil', 'COUVRE-FEU. RENTRE CHEZ TOI. ESPÈCE DE FION.');
        yield c.dit('elsaho', '« Espèce de fion »… Ok, c\'est une copie de Dadil. Même vide, il a gardé son expression préférée.');
        c.vue(2520, -90, 620, 0.6); yield 40;
        yield c.dit('copie:dadil', 'TU M\'ÉCOUTES ? ESPÈCE DE FION. ESPÈCE DE FION. ESPÈCE DE FION.');
        yield c.dit('copie:dadil', 'ALERTE. J\'APPELLE. LA PATROUILLE.');
        c.vue(2380, -170, 1000, 1.2); yield 14;
        yield* c.court(d, 2860, 34);
        yield c.dit('elsaho', 'Ok, là je le frappe avec plaisir.');
        yield* this.suit(c, 2860);
      },
      // le héros sort du décor en courant
      *suit(c, x) { const h = c.passeur('elsaho', c.me.skinId, c.me.x, 1); c.me.cache = true; c.noir(1, 0.9); yield* c.court(h, x, 50); }
    },
    ronde: {
      id: 'ronde', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-330, -190, 1000); c.joue(this.entree(c)); },
      *entree(c) {
        yield* arrivee(c);
        yield c.dit('elsaho', 'Fini de courir. Alors, elle est où, ta patrouille ?');
        c.vue(415, -100, 640, 0.7); yield 46;
        yield c.dit('copie:dadil', 'LA PATROUILLE. C\'EST MOI. ESPÈCE DE FION.');
        c.vue(0, -190, 1300, 0.8); yield 36;
      }
    },
    // ---------------- Chapitre 1 : la chambre de Tyzus, dans le temple ----------------
    chambre: {
      id: 'chambre', air: ['feuille #46b98a', 'luciole #ffd98a'], heros: 'elsaho', depart: 170, images: ['1a', '1b', '1d', '1d2', '1-barriere', '1-debris', '1-assiettes', '1-carton'], debris: '1-debris',
      // le bout des jardins, puis la chambre (même toit, même pilier)
      decor: { lieu: 'jade', nom: 'Sanctuaire de Jade', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.86, depart: 170, bouts: [['1a', 905, 1447], ['1b', 0, 1536]] },
      caisses: [['1-barriere', 600, 270, 316, 3], ['1-carton', 990, 132, 116], ['1-assiettes', 1126, 124, 168]],
      pieces: [[1056, -175], [1188, -230], [2290, -50, 1]],
      debut(c) { c.me.facing = 1; c.noir(1, 0); c.vue(400, -220, 1300); const t = c.ty = c.passeur('tyzus', 'tyzus_base', 1960, 1); t.anim = ['crouch', 1]; t.cle = true; c.joue(this.ouverture(c)); },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('', 'Clic. Clic. Clic. Clic.');
        yield c.dit('elsaho', 'Le bruit vient de là-dedans. Et c\'est barricadé… de l\'extérieur.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (!vu.casse) { c.consigne(`Casse la barrière avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0)) { vu.casse = 1; c.consigne(''); c.pense('elsaho', 'Une chambre fermée de l\'extérieur… C\'est une prison, ça.'); } }
        if (x > 1110) une('pile', () => c.pense('elsaho', 'Des assiettes jusqu\'au plafond. Il est là depuis combien de temps ?'));
        if (x > 1400) une('fin', () => { c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *rencontre(c) {
        const me = c.me, t = c.ty;
        c.vue(1760, -150, 1000, 0.5); yield c.vers(1640); me.facing = 1; yield 20;
        yield c.dit('tyzus', 'Ferme la porte. Y a de la lumière qui rentre.');
        c.vue(1940, -90, 640, 0.5); yield 50;
        yield c.dit('elsaho', 'Tyzus ! C\'est toi, le vrai ! T\'es réveillé ?');
        c.noir(1, 0.4); yield 30; c.image('1d'); c.noir(0, 0.8); yield 50;
        yield c.dit('tyzus', 'Réveillé ? J\'ai pas dormi depuis quatorze jours.');
        yield c.dit('elsaho', 'Quatorze… T\'as mangé, au moins ?');
        yield c.dit('tyzus', 'Ils me passent des assiettes. Je mange d\'une main. L\'autre, elle lâche pas mon jeton Fortnite.');
        yield c.dit('elsaho', 'Qui t\'a enfermé ici ?');
        c.noir(1, 0.25); yield 18; c.image('1d2'); c.noir(0, 0.5); yield 26;
        yield c.dit('tyzus', 'Un type avec un masque. Il m\'a dit : « Donne-moi le jeton, et tu sors. »');
        yield c.dit('elsaho', 'Et t\'as pas craqué ?');
        c.noir(1, 0.25); yield 18; c.image('1d'); c.noir(0, 0.5); yield 20;
        yield c.dit('tyzus', 'J\'ai joué deux semaines pour l\'avoir, ce truc ! Je vais pas lui donner juste parce qu\'il a fermé une porte. Je dors plus, je fais plus de pause, rien.');
        yield c.dit('elsaho', 'Même quand t\'as vraiment, vraiment besoin d\'une pause ?');
        yield c.dit('tyzus', '… On va pas parler de ça.');
        yield c.dit('elsaho', 'Il est beau, ton jeton. Je peux le voir ?');
        c.tremble(); c.son('parry');
        yield c.dit('tyzus', 'TOUCHE PAS À MON JETON !');
        c.noir(1, 0.3); yield 22; c.image(null); c.vue(1800, -170, 1000, 9); yield 10; c.noir(0, 0.4);
        t.anim = ['idle', 0]; t.dir = -1; c.son('land'); yield 30;
        yield* c.court(t, 2500, 40);
        yield c.dit('elsaho', 'Mais… reviens ! T\'as une clé dans le dos !');
        yield* SCENES.jardins.suit(c, 2500);
      }
    },
    duel: {
      id: 'duel', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-330, -190, 1000); c.joue(this.entree(c)); },
      *entree(c) {
        yield* arrivee(c);
        yield c.dit('elsaho', 'Ty, je veux pas ton jeton. Je veux juste t\'enlever cette clé.');
        c.vue(415, -100, 640, 0.7); yield 46;
        yield c.dit('tyzus', 'C\'est exactement ce que dirait quelqu\'un qui veut mon jeton.');
        c.secoue(12); c.son('parry');
        yield c.dit('tyzus', 'TOUT LE MONDE VEUT MON JETON !');
        c.vue(0, -190, 1300, 0.8); yield 36;
      }
    },
    // ---------------- Chapitre 2 : l'Urban, on nous attend pour le foot en salle ----------------
    urban: {
      id: 'urban', air: ['confetti #ff8a3d', 'ballon', 'confetti #f6f3ea'], fonds: [['2-sac', 806, 122]], soldats: [['g', 1800, 1580, 2170], ['h', 2050, 1580, 2170]], habitants: [[4, 1250, -1]], gens: [['iduna', 455, 1, 'MES SŒURS ! IDUNA VOUS ATTEND !', 'C\'est la terre promise de toutes les femmes !', 'Une sœur, elle laisse JAMAIS tomber une autre sœur !', '… Y a quelqu\'un ?', 'AL\'AYR ROY\'LAN !', '>… Elle est folle, cette femme.'], ['skateuse', 690, -1, 'Psst ! Y a des soldats, un peu plus loin. Je leur ai montré mon kickflip.', '>Et alors ?', 'Ils ont pas applaudi.']], heros: 'elsaho', depart: 260, images: ['2a', '2-sac', '2-cage', '2-mur', '2-debris', '2-passerelle', '2d1', 'sey'], debris: '2-debris', passerelle: ['2-passerelle', 0.102, 0.9, 0.36, '#9a9da2'],
      decor: { lieu: 'urban', nom: 'Urban Soccer', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.88, fondu: 0.803, depart: 260, bouts: [['2a', 0, 1436], ['2a', 0, 1536]] },
      figurines: [{ id: 'bena', x: 950, dir: 1, fond: 1 }, { id: 'nasta', x: 1130, dir: -1, fond: 1 }],
      peint(ctx, c) { if (c.sey) star(ctx, c.sey, c.g.frame); },
      caisses: [['2-cage', 1330, 214, 146], ['2-mur', 2210, 270, 300, 3]],
      planches: [[1620, -210, 220], [1890, -340, 220]],
      pieces: [[1437, -205], [1680, -265], [1780, -265], [2000, -395], [2590, -50, 1]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(320, -220, 1200); c.sey = { id: 'sey', x: 1040, dir: 1, pose: 'garde', t: 10, fige: true }; // il fait la figurine
        c.ty = c.passeur('tyzus', 'tyzus_base', 110, 1); c.ty.anim = ['idle', 0];
        c.yac = c.passeur('yac6', 'yac6_base', 2980, -1); c.yac.anim = ['idle', 0]; c.yac.cle = true;
        c.manox = c.passeur('yohan', 'yohan_base', 3130, -1); c.manox.anim = ['idle', 0]; c.manox.cle = true;
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'L\'Urban. Combien de fois on a joué ici…');
        yield c.dit('tyzus', 'Vas-y devant. Moi, je ferme juste les yeux deux secondes.');
        c.ty.anim = ['ko', 5]; c.son('land'); c.secoue(5); yield 30;
        yield c.dit('', 'Zzzzzz.');
        yield c.dit('elsaho', 'Quatorze jours. Bon. Il l\'a mérité.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        const calme = !(c.g.soldats || []).some(s => s.st !== 'ko'), S = c.sey, conseil = t => { c.pense('sey', t); S.parleT = 150; UT.Audio.play('hover'); };
        if (x > 790) une('sey', () => c.joue(this.crampo(c)));
        if (vu.guide) guide(c, vu.casse ? 2470 : calme && (x > 1500 || vu.mur) ? 2030 : 1455);
        if (vu.guide && x > 1290 && !calme) une('conseil', () => conseil('Deux soldats ! Celui au bouclier bloque tout de face. Passe derrière !'));
        if (vu.cri && calme && x > 1800 && c.noteT <= 0 && !vu.casse) une('mur', () => conseil('Ce mur, tape dedans ! Moi, j\'ai essayé avec la tête. Déconseillé.'));
        if (vu.casse && x > 2330) une('adieu', () => c.joue(this.adieu(c)));
        if (x > 1960 || calme && x > 1500) une('cri', () => { c.pense('yohan', 'MAIS ILS SONT OÙ ?! ÇA FAIT DES HEURES !'); UT.Audio.play('parry'); });
        if (x > 1960 && !vu.casse) { c.consigne(`Casse le mur avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0) || x > 2490) { vu.casse = 1; c.consigne(''); } }
        if (x > 2650) une('fin', () => { c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *crampo(c) {
        const S = c.sey, me = c.me, mets = p => { S.pose = p; S.t = 0; };
        c.vue(960, -160, 900, 0.7); yield c.vers(830); me.facing = 1; yield 12;
        yield c.dit('elsaho', 'Des copies de Bena et Nasta, pas encore remontées. Toyran les prépare d\'avance.');
        yield c.dit('elsaho', 'Et… une chaussure ?');
        S.fige = false; S.dir = -1; mets('peur'); c.son('parry'); c.secoue(5);
        yield c.dit('sey', 'AAAH ! … Ah. C\'est toi. Je faisais la figurine.');
        yield c.dit('elsaho', 'WOW. UNITY ?! Mais t\'es dans une CHAUSSURE !');
        mets('joie');
        yield c.dit('sey', 'Salut ! Moi, c\'est Sey le Crampo. Unity, c\'est l\'autre. Celui de ton monde.');
        yield c.dit('elsaho', 'Celui de… Y en a plusieurs ?!');
        mets('parle');
        yield c.dit('sey', 'Dans mon monde, un jour, j\'ai dit : « Le foot, c\'est toute ma vie. » Fais attention à ce que tu dis.');
        yield c.dit('elsaho', 'Et t\'as atterri ici comment ?');
        mets('garde');
        yield c.dit('sey', 'J\'ai couru après un ballon. Il est passé dans un portail, moi aussi. Depuis, je suis perdu.');
        yield c.dit('sey', 'Le ballon aussi.');
        yield c.dit('elsaho', 'Attends. T\'as une clé dans le dos, et tu bouges quand même ?');
        mets('parle');
        yield c.dit('sey', 'Elle vient de chez moi, celle-là. Toyran a voulu me la changer. Il avait pas ma pointure.');
        mets('joie');
        yield c.dit('sey', 'Bon ! Ce foot en salle, je le connais par cœur. Suis-moi, je te guide !');
        yield c.dit('elsaho', 'Je vais suivre une chaussure. … Allez.');
        c.vu.guide = 1; mets('garde');
      },
      *adieu(c) {
        const S = c.sey, mets = p => { S.pose = p; S.t = 0; }; S.x = 2470; S.y = 0; S.dir = -1;
        c.vue(2450, -160, 900, 0.7); yield c.vers(2345); c.me.facing = 1; mets('parle');
        yield c.dit('sey', 'Voilà ! Tes copains sont juste au bout. Y en a un qui crie, et l\'autre… tu sentiras.');
        yield c.dit('elsaho', 'Tu viens pas avec nous ?');
        mets('garde');
        yield c.dit('sey', 'Je reste ici. Si mon ballon revient, faut bien quelqu\'un pour le récupérer.');
        mets('joie');
        yield c.dit('sey', 'Et si tu croises Unity, dis-lui que c\'est moi, le plus beau des deux !');
        mets('garde');
      },
      *rencontre(c) {
        const me = c.me;
        c.vue(2930, -150, 1000, 0.5); yield c.vers(2790); me.facing = 1; yield 16;
        yield c.dit('yohan', 'AH ! Enfin ! T\'as vu l\'heure ?!');
        yield c.dit('elsaho', 'Manox ! Yac ! Vous êtes vivants !');
        yield c.dit('yohan', 'Vivants, et EN RETARD ! On vous attend depuis tout à l\'heure pour le foot en salle !');
        yield c.dit('yac6', 'Du calme, Manox. J\'ai déjà attendu bien plus longtemps que ça. Un jour, en plein hiver…');
        c.son('fart'); c.secoue(12);
        yield c.dit('', 'PROOOOUT.');
        c.noir(1, 0.25); yield 18; c.image('2d1'); c.noir(0, 0.35); yield 20;
        yield c.dit('yac6', 'Oh là là. Elsaho. Sérieusement ?');
        yield c.dit('elsaho', 'Hein ? Mais c\'est pas moi !');
        c.tremble();
        yield c.dit('yohan', 'T\'ARRIVES EN RETARD, ET EN PLUS TU PÈTES ?!');
        yield c.dit('elsaho', 'Le nuage est derrière LUI ! Il est vert ! On le voit !');
        yield c.dit('yac6', 'QUOI ?! … Moi, je ne mens jamais.');
        c.noir(1, 0.3); yield 22; c.image(null); c.vue(2960, -170, 1000, 9); yield 10; c.noir(0, 0.4); yield 20;
        yield c.dit('elsaho', 'Écoutez-moi. Toute la ville est figée. Et vous avez une clé dans le dos !');
        yield c.dit('yohan', 'C\'est l\'excuse la plus nulle que j\'aie jamais entendue.');
        yield c.dit('yohan', 'Sur le terrain ! Tu joues contre Yac. MAINTENANT !');
        const y = c.yac, m = c.manox; m.dir = y.dir = 1; c.son('jump');
        for (let i = 0; i < 44; i++) { m.anim = y.anim = null; m.x += 12; y.x += 12; m.pas++; y.pas++; yield 1; }
        yield* SCENES.jardins.suit(c, 3560);
      }
    },
    terrain: {
      id: 'terrain', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-330, -190, 1000); c.manox = c.passeur('yohan', 'yohan_base', 640, -1); c.manox.anim = ['idle', 0]; c.manox.cle = true; c.joue(this.entree(c)); },
      *entree(c) {
        yield* arrivee(c);
        c.vue(520, -120, 760, 0.7); yield 46;
        yield c.dit('yohan', 'Je compte les points. Le premier qui pète est éliminé.');
        c.son('fart'); c.secoue(12);
        yield c.dit('', 'PROOOOUT.');
        yield c.dit('yac6', 'Elsaho, franchement…');
        yield c.dit('elsaho', 'MAIS C\'EST LUI !');
        yield c.dit('yac6', 'QUOI ?! En garde, mon gars. Je vais te donner une leçon.');
        yield* c.court(c.manox, 1200, 40);
        c.vue(0, -190, 1300, 0.9); yield 30;
      }
    },
    // ---------------- Chapitre 2 : le plateau de débat ----------------
    debat: {
      id: 'debat', air: ['papier', 'confetti #ff8a3d', 'ballon'], fonds: [['2-sac', 1018, 122]], gens: [['skateuse', 370, -1, 'Ça fait une heure qu\'ils s\'engueulent pour un prout. UNE HEURE.', '>Et c\'était qui ?', 'J\'ai rien dit. Mais regarde celui qui accuse le plus fort.'], ['sey', 1500, -1, 'Encore toi ! T\'as pas vu passer un ballon ?', '>Pas depuis tout à l\'heure.', 'Un conseil, alors. Enchaîne tes coups : c\'est le QUATRIÈME qui envoie valser.', '>Comment tu sais ça ?', 'J\'ai passé ma vie à taper dans des trucs.']], heros: 'elsaho', depart: 170, images: ['2a', '2b', '2d3', '2-sac', '2-pupitre', '2-mur', '2-debris', '2-passerelle'], debris: '2-debris', passerelle: ['2-passerelle', 0.102, 0.9, 0.36, '#9a9da2'],
      decor: { lieu: 'urban', nom: 'Urban Soccer', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.88, fondu: 0.803, depart: 170, bouts: [['2a', 880, 1436], ['2b', 0, 1536]] },
      caisses: [['2-mur', 520, 270, 300, 3], ['2-pupitre', 1860, 104, 118]],
      planches: [[1130, -250, 220]],
      pieces: [[1018, -195], [1190, -305], [1290, -305]],
      debut(c) { c.me.facing = 1; c.noir(1, 0); c.vue(380, -220, 1250); const m = c.manox = c.passeur('yohan', 'yohan_base', 2040, -1); m.anim = ['idle', 0]; m.cle = true; const y = c.yac = c.passeur('yac6', 'yac6_base', 2230, -1); y.anim = ['idle', 0]; c.joue(this.ouverture(c)); },
      // le ballon de la frappe : c.ballon = { x, y, r, feu }
      peint(ctx, c) {
        const b = c.ballon, S = UT.Sprites, v = b && S.vfx('elsaho', 3); if (!v) return;
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(b.x, 5, 26, 6, 0, 0, TAU); ctx.fill();
        if (b.feu > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, 90 * b.feu); g.addColorStop(0, '#ff9a2e'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(b.x, b.y, 90 * b.feu, 0, TAU); ctx.fill(); ctx.restore(); }
        S.drawVfx(ctx, v, b.x, b.y, b.r, { flip: -1 });
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('yohan', 'Un, deux. Un, deux. Test micro. J\'AI JAMAIS PERDU. Ok, le micro marche.');
        yield c.dit('elsaho', 'Il s\'est vraiment installé un plateau télé…');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (!vu.casse) { c.consigne(`Casse le mur avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0)) { vu.casse = 1; c.consigne(''); } }
        if (x > 930) une('gradins', () => c.pense('elsaho', 'Des projecteurs, des gradins… et personne dedans.'));
        if (x > 1440) une('fin', () => { c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *rencontre(c) {
        const me = c.me, m = c.manox;
        c.vue(1700, -190, 1260, 0.5); yield c.vers(1690); me.facing = 1; yield 16;
        yield c.dit('yohan', 'Mesdames et messieurs, bienvenue au grand débat ! Question du jour : est-ce que j\'ai déjà perdu ?');
        yield c.dit('elsaho', 'Y a personne, Manox.');
        yield c.dit('yac6', 'Si, moi. J\'étais venu pour le buffet.');
        yield c.dit('yohan', 'Réponse : NON. Débat terminé. J\'ai gagné.');
        c.vue(1960, -90, 680, 0.6); yield 36;
        yield c.dit('elsaho', 'T\'as une clé dans le dos. Quelqu\'un te contrôle.');
        yield c.dit('yohan', 'Personne me contrôle. C\'est MOI qui contrôle la clé.');
        yield c.dit('elsaho', 'Ça veut rien dire.');
        yield c.dit('yohan', 'Tu vois ? T\'as déjà plus d\'arguments.');
        c.son('fart'); c.secoue(12); c.vue(2060, -130, 860, 1);
        yield c.dit('', 'PROOOOUT.');
        yield c.dit('yac6', 'Elsaho… En plein débat. Quel manque de respect.');
        yield c.dit('elsaho', 'Il est JUSTE À CÔTÉ de toi, Manox ! C\'est LUI !');
        yield c.dit('yac6', 'QUOI ?!');
        c.secoue(10); c.son('parry');
        yield c.dit('yohan', 'Ça fait QUATRE fois. Quatre fois que tu me pètes au nez. Là, je vais te FIMBU !');
        yield* this.frappe(c);
        yield c.dit('yac6', 'Oh le tob… Belle frappe. Un peu violente. Mais belle.');
        yield c.dit('elsaho', 'Et voilà, c\'était sûr. Ça part en bagarre.');
        c.pose(null); c.son('jump'); c.vue(1760, -170, 1100, 0.8); yield 14;
        yield c.dit('yohan', 'Viens ! Moi, je perds JAMAIS !');
        yield* c.court(m, 2500, 34);
        yield* SCENES.jardins.suit(c, 2500);
      },
      // la frappe surpuissante : le ballon traverse le pupitre et emporte Elsaho
      *frappe(c) {
        const me = c.me, m = c.manox, g = c.g, b = c.ballon = { x: 1998, y: -26, r: 74, feu: 0 };
        c.son('land'); c.vue(2030, -110, 760, 0.8); yield 30;
        yield c.dit('yohan', 'FRAPPE…');
        yield* c.court(m, 2150, 14); m.dir = -1; m.anim = ['light', 4]; // il prend son élan
        for (let i = 1; i <= 30; i++) { b.feu = i / 30; c.secoue(1 + i / 8); if (i % 10 === 1) c.son('drum'); yield 1; }
        c.vue(1700, -170, 1250, 2.4); yield* c.court(m, 2056, 9);
        m.anim = ['heavy', 3]; c.son('hit', 1); c.son('ko'); c.secoue(18); if (!c.passe) g.flash = 6;
        c.image('2d3'); c.tremble(); yield 16; yield c.dit('yohan', '… SURPUISSANTE !'); c.image(null); // le coup de pied, en grand
        const P = c.caisses.find(k => k.n === '2-pupitre');
        for (let i = 0; i < 40 && b.x > me.x + 40; i++) {
          b.x -= 30; b.y += (-70 - b.y) * 0.2;
          if (!c.passe) g.fx.add({ type: 'dot', x: b.x + 30, y: b.y, vx: 160, vy: (Math.random() - 0.5) * 120, life: 22, size: 16, color: i % 2 ? '#ff9a2e' : '#ffd23f' });
          if (P && !P.vole && b.x < P.x + P.w) { // son propre pupitre n'y survit pas
            P.vole = 1; c.caisses = c.caisses.filter(k => k !== P); g.stage.platforms.splice(g.stage.platforms.indexOf(P), 1); c.debris.push({ x: P.x + P.w / 2, w: P.w * 1.2 });
            c.son('hit', 1); c.secoue(14); if (!c.passe) g.fx.burst(P.x + P.w / 2, -60, '#d9b98a', 1.4);
          }
          yield 1;
        }
        c.ballon = null; c.pose(['hurt', 0]); c.son('hit', 1); c.son('ko'); c.secoue(26);
        if (!c.passe) { g.flash = 9; g.fx.burst(me.x + 20, -70, '#ff9a2e', 2); }
        me.vy = -560;
        for (let i = 0; i < 30; i++) { me.x -= 13; if (i === 18) c.pose(['ko', 3]); yield 1; }
        c.pose(['ko', 5]); c.son('land'); c.secoue(10); g.fx.dust(me.x, 0, -1, 2);
        m.anim = ['idle', 0]; yield 46;
      }
    },
    plateau: {
      id: 'plateau', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-330, -190, 1000); c.joue(this.entree(c)); },
      *entree(c) {
        yield* arrivee(c);
        c.vue(440, -100, 640, 0.7); yield 46;
        yield c.dit('yohan', 'La frappe, c\'était l\'échauffement. Et je te préviens : j\'ai jamais perdu. Demande à n\'importe qui.');
        yield c.dit('elsaho', 'Ils sont tous figés, Manox.');
        yield c.dit('yohan', 'Donc personne dit le contraire !');
        c.vue(0, -190, 1300, 0.8); yield 36;
      }
    },
    // Cédric Doumbé s'entraîne dans la cage d'à côté : personne ne le teste. Sauf Manoxlababy
    cage: {
      id: 'cage', arene: true,
      debut(c) {
        const x = c.me.x, T = c.T = c.g.fighters[1]; T.poseForce = ['light', 0]; c.noir(1, 0); c.vue(60, -330, 1720);
        c.elsaho = c.passeur('elsaho', UT.Save.skinFor('elsaho').id, x - 125, 1); c.yac = c.passeur('yac6', 'yac6_base', x - 240, 1); c.elsaho.anim = c.yac.anim = ['idle', 0];
        c.joue(this.entree(c));
      },
      *entree(c) {
        const T = c.T, S = c.g._st, X = UT.Story.combat(c.g).matelas, P = (a, i) => { T.poseForce = [a, i || 0]; }, nous = () => c.vue(c.me.x + 40, -185, 1160, 0.8), lui = () => c.vue(T.x - 120, -185, 1120, 0.8);
        yield 16; c.noir(0, 0.6); yield 30;
        for (const [a, i, t] of [['light', 1, 9], ['light', 0, 8], ['light', 3, 9], ['light', 0, 16], ['heavy', 2, 12], ['light', 0, 10], ['air', 1, 16], ['light', 0, 20]]) { P(a, i); if (a !== 'light' || i) { c.son('hit', 0.5); c.secoue(4); } yield t; }
        yield c.dit('', 'Sur la route d\'Air Bel. Le Fitness Park de Saint-Loup.');
        yield c.dit('yac6', 'Tout le monde est figé en pleine série. Y en a un, ça fait trois jours qu\'il fait son gainage.');
        yield c.dit('yohan', 'On a pas le TEMPS ! On va être en retard au procès !');
        yield c.dit('elsaho', 'Attends. Y a quelqu\'un qui bouge, sur le ring. C\'est qui ?');
        nous(); yield 34;
        yield c.dit('yac6', 'OH LE TOB ! C\'est Cédric DOUMBÉ, mon gars !');
        lui(); P('parle'); T.facing = -1; yield 26;
        yield c.dit('doumbe', 'Je m\'entraîne, tranquille. Et depuis le parking, j\'en entends un qui crie qu\'il a jamais perdu. C\'est qui ?');
        nous(); yield 24;
        yield c.dit('yac6', 'C\'est lui.');
        yield c.dit('elsaho', 'C\'est lui.');
        yield c.dit('yohan', 'C\'est MOI. Jamais perdu. Demande à n\'importe qui.');
        yield c.dit('elsaho', 'T\'as perdu tout à l\'heure. À l\'Urban.');
        yield c.dit('yohan', 'J\'ai PAS GAGNÉ ! C\'est pas pareil !');
        lui(); yield 22;
        yield c.dit('doumbe', 'Y a personne qui peut me tester, poto. Toi, lui, et l\'autre qui sent bizarre : je vous mets tous K.O.');
        nous(); yield 20;
        yield c.dit('yac6', 'QUOI ?! L\'odeur, c\'est ELSAHO !');
        yield c.dit('elsaho', 'Manox, laisse tomber. Il vient de mettre Jake Paul K.O.');
        lui(); P('idle'); yield 18;
        yield c.dit('doumbe', 'Au sixième round. J\'avais pris mon temps.');
        P('parle');
        yield c.dit('doumbe', 'Toi, ça sera K.O. premier round. On en parle plus.');
        nous(); yield 20;
        yield c.dit('yohan', 'Personne me parle comme ça. PERSONNE ! Viens, je vais te FIMBU !');
        yield c.dit('yac6', 'Et le procès ? On est pas en retard ?');
        yield c.dit('yohan', 'IL ATTENDRA !');
        yield c.dit('elsaho', 'Et voilà, c\'était sûr.');
        lui(); P('matelas'); T.facing = 1; yield 24;
        yield c.dit('doumbe', 'Attends deux secondes. Je pose ça là.');
        c.vue(X, -185, 1120, 0.8); P('crouch'); c.son('land'); for (let i = 1; i <= 26; i++) { S.mat = i / 26; yield 1; } c.secoue(4); yield 18;
        nous(); T.facing = -1; P('bras'); yield 20;
        yield c.dit('yohan', 'C\'est quoi, ça ?');
        lui(); P('parle'); yield 20;
        yield c.dit('doumbe', 'Un matelas. C\'est pour après.');
        nous(); yield 16;
        yield c.dit('yac6', 'Il est prévenant, hein.');
        T.poseForce = null; S.mat = 1; c.vue(0, -190, 1500, 0.9); yield 34;
      }
    },
    // ---------------- Chapitre 3 : la cité Air Bel, le tribunal de Nadir ----------------
    airbel: {
      id: 'airbel', air: ['feuille #e8b23c', 'papier', 'feuille #d98a35'], fonds: [['3-dossiers', 1345, 118]], iduna: [650, -1], soldats: [['c', 1540, 1440, 1580]], habitants: [[2, 500, 1], [1, 1240, -1], [4, 2140, -1]], gens: [['voisine', 1945, -1, 'Enfin quelqu\'un de debout ! Dis à l\'avocat, là-haut, de plaider moins fort !', '>Il plaide quoi ?', 'Que c\'est pas lui. Personne lui a rien demandé.'], ['tiktokeur', 850, -1, 'Salut la team ! On est en LIVE à Air-Bel ! … Zéro vue. Encore.', '>Normal. Ils sont tous figés, tes abonnés.', 'Non non. C\'est l\'algorithme.']], heros: 'elsaho', depart: 330, images: ['3a', '3b', '3-banc', '3-palettes', '3-dossiers', '3-barrage', '3-debris', '3-plateau', '3d1'], debris: '3-debris', passerelle: ['3-plateau', 0.19, 0.807, 0.785, '#c9992f'],
      decor: { lieu: 'cite', nom: 'La Cité Air Bel', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.86, depart: 330, bouts: [['3a', 0, 1455], ['3b', 0, 1536]] },
      caisses: [['3-palettes', 1000, 150, 102], ['3-barrage', 1610, 250, 244, 3]],
      planches: [[1130, -215, 170], [1380, -350, 170]],
      pieces: [[798, -125], [1075, -160], [1215, -275], [1430, -410], [1500, -410], [1990, -50, 1]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(420, -240, 1300);
        c.yac = c.passeur('yac6', 'yac6_base', 200, 1); c.manox = c.passeur('yohan', 'yohan_base', 90, 1); c.yac.anim = c.manox.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'Air Bel. J\'ai jamais vu la cité aussi calme.');
        yield c.dit('', '« SILENCE DANS LA SALLE ! AFFAIRE SUIVANTE ! »');
        yield c.dit('elsaho', 'Ça, c\'est la voix de Nadir.');
        yield c.dit('yac6', 'Un procès ? J\'ai déjà été témoin, une fois. J\'avais rien vu. C\'était très bien.');
        yield c.dit('yohan', 'On a rendez-vous à quelle heure ? Il est quelle heure ? ON EST EN RETARD ?!');
        c.vue(560, -200, 1000, 0.7); yield 40;
        yield* discours(c, [
          ['iduna', 'MES SŒURS D\'AIR BEL ! LEVEZ-VOUS !', 'mega'],
          ['elsaho', 'Oh non. Pas encore elle.'],
          ['yac6', 'Elle est folle, cette femme. Elle fait un discours à un livreur.'],
          ['iduna', 'IDUNA, C\'EST LA TERRE PROMISE DE TOUTES LES FEMMES !', 'poing'],
          ['yohan', 'La regardez pas, la regardez pas ! On va être en retard !'],
          ['iduna', 'AL\'AYR ROY\'LAN !', 'crie']
        ]);
        c.vue(420, -240, 1300, 0.8);
        yield c.dit('elsaho', 'Je passe devant. Suivez-moi.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (x > 400) une('livreur', () => c.pense('elsaho', 'Un livreur. Figé avec sa commande. Elle doit être froide.'));
        if (x > 640) une('bancs', () => c.pense('elsaho', 'Des bancs, des palettes… Il a construit son tribunal avec ce qu\'il a trouvé.'));
        if (x > 1190) une('dossiers', () => c.pense('elsaho', '« Affaire Ngako ». « Affaire Bena ». Il y a un dossier pour chaque Toy.'));
        if (x > 1420 && !vu.casse) { c.consigne(`Casse le barrage avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0) || x > 1880) { vu.casse = 1; c.consigne(''); } }
        if (x > 2110) une('fin', () => { c.consigne(''); c.joue(this.proces(c), () => c.termine(false)); });
      },
      *proces(c) {
        const me = c.me, n = c.passeur('tkn', 'tkn_base', 2760, -1); n.anim = ['idle', 0]; n.cle = true;
        c.vue(2610, -230, 1240, 0.5); yield c.vers(2360); me.facing = 1; yield 20;
        yield c.dit('tkn', 'Silence dans la salle !');
        yield c.dit('elsaho', 'Nadir, y a que des mannequins, dans ta salle.');
        yield c.dit('tkn', 'Et ils se tiennent très bien, EUX.');
        c.yac.x = 1860; c.manox.x = 1960; yield* c.court(c.manox, 2250, 26); c.manox.anim = ['idle', 0]; yield* c.court(c.yac, 2140, 22); c.yac.anim = ['idle', 0];
        yield c.dit('yohan', 'ON EST À L\'HEURE ! NOTEZ-LE !');
        yield c.dit('tkn', 'C\'est noté. Accusés, à la barre !');
        c.noir(1, 0.3); yield 22; c.image('3d1'); c.noir(0, 0.4); yield 24;
        yield c.dit('tkn', 'Monsieur Elsaho ! Sortie de vitrine sans autorisation ! Quatre clés cassées ! Et un pet en salle fermée !');
        c.tremble(); c.son('parry');
        yield c.dit('elsaho', 'HEIN ?! Mais le pet, c\'est LUI !');
        yield c.dit('yac6', 'Je confirme tout, monsieur l\'avocat. J\'étais là. C\'était terrible.');
        yield c.dit('elsaho', 'T\'es accusé AVEC MOI, Yac !');
        yield c.dit('yac6', 'QUOI ?!');
        c.tremble();
        yield c.dit('tkn', 'Assez ! Faites entrer les témoins !');
        c.noir(1, 0.4); yield 30;
      }
    },
    audience: {
      id: 'audience', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-330, -190, 1000); c.nadir = c.passeur('tkn', 'tkn_base', -40, 1); c.nadir.anim = ['idle', 0]; c.nadir.cle = true; c.joue(this.entree(c)); },
      *entree(c) {
        yield* arrivee(c);
        c.vue(330, -120, 860, 0.7); yield 46;
        yield c.dit('copie:toumi', 'J\'AI TOUT VU. J\'ÉTAIS PAS LÀ.');
        yield c.dit('copie:bena', 'IL EST COUPABLE. DE QUOI ? JE SAIS PAS.');
        yield c.dit('elsaho', 'Super, les témoins.');
        c.nadir.dir = -1;
        yield c.dit('tkn', 'La défense n\'a rien à dire ? Alors la parole est aux poings !');
        yield* c.court(c.nadir, 1150, 44);
        c.vue(0, -190, 1300, 0.9); yield 30;
      }
    },
    // ---------------- Chapitre 3 : sur le toit de la Picasso ----------------
    toit: {
      id: 'toit', arene: true,
      debut(c) { c.noir(1, 0); c.vue(115, 40, 1650); c.g.fighters[1].cache = true; c.joue(this.entree(c)); },
      *entree(c) {
        const b = c.g.fighters[1];
        yield 14; c.son('klaxon'); c.noir(0, 0.7); yield 70;
        yield c.dit('elsaho', 'NADIR ! POURQUOI JE SUIS SUR LE TOIT ?!');
        yield c.dit('tkn', 'Y a que cinq places ! Mon dossier est devant. Et lui, il a mis sa ceinture !');
        c.noir(1, 0.25); yield 18; c.image('3d2'); c.noir(0, 0.35); yield 24;
        yield c.dit('yohan', 'PLUS VITE ! ON VA ÊTRE EN RETARD !');
        yield c.dit('tyzus', 'Je dormais, moi ! Je dormais SI BIEN !');
        c.son('fart'); c.secoue(12); c.tremble();
        yield c.dit('', 'PROOOOUT.');
        yield c.dit('yac6', 'Elsaho, enfin ! On est dans une voiture !');
        yield c.dit('elsaho', 'JE SUIS DEHORS !');
        yield c.dit('yohan', '… Attends. Il est dehors. Donc c\'est pas lui. Donc c\'est…');
        yield c.dit('yac6', 'Le vent, mon gars. Le vent ramène tout.');
        yield c.dit('yohan', 'Ah oui. Logique.');
        c.noir(1, 0.25); yield 18; c.image(null); c.vue(60, -60, 1150, 9); yield 10; c.noir(0, 0.35); yield 24;
        const p = c.passeur('banane', 'copie_banane', b.x, -1); p.anim = ['idle', 0];
        for (let i = 0; i <= 30; i++) { p.dy = -900 * (1 - i / 30) ** 1.4; yield 1; }
        p.dy = 0; c.son('land'); c.secoue(16); yield 24;
        yield c.dit('copie:banane', 'LIVRAISON. PAR AVION.');
        yield c.dit('elsaho', 'Nadir, on a un passager !');
        yield c.dit('tkn', 'Wesh, c\'est une dinguerie ! Il a même pas de ticket ! Vire-le ! Et attention aux DOS D\'ÂNE !');
        c.passeurs.length = 0; c.vue(20, 60, 1560, 0.9); yield 40;
      }
    },
    // ---------------- Chapitre 4 : la promenade du port, les pigeons figés ----------------
    port: {
      id: 'port', air: ['plume', 'petale #b58be0', 'petale #f6e27a'], fonds: [['4-transat', 745, 136], ['4-transat', 1690, 136], ['4-statue', 1955, 155]], details: [['objet-diamant', 1903, -46, 25, 0.5]], soldats: [['v', 1090, 840, 1250], ['g', 1520, 1270, 1850], ['c', 1800, 1270, 1850], ['v', 2150, 2040, 2280]], gens: [['tiktokeur', 595, -1, 'Quand il crie, tu bouges. Quand il a le bec planté, tu tapes !', 'J\'ai fait un tuto là-dessus.', '>Et il a marché, ton tuto ?', 'Un gabian m\'a mis un pouce. Enfin, une patte.'],
        ['carbos', 1560, -1, 'On les avait, hein. On te laissait juste commencer.', '>Vous étiez cachés derrière un transat.', 'C\'était TACTIQUE.', 'Nous, on bouge pas d\'ici. C\'est les Terrasses, l\'Alabasta, les Terrasses.', '>Alabasta ? Comme dans Zgeg Piece ?', 'Zgeg Piece, c\'est plus pour nous. Trop cardio !', 'Et puis à Alabasta, on y a perdu le bouclier CP Company.', '>Le QUOI ?', 'Notre ancien bouclier. On se battait, on l\'avait… et après, on l\'avait plus.', '>… Je dois comprendre quelque chose ?', 'Non. Ici, on peut faire les bandits. Assis.', '>Et Unity, vous le connaissez ?', 'Unity ? Le plus gros carbo des Terrasses. Respect.'],
        ['tk', 2205, -1, 'TK. Ici, c\'est le 2e. C\'est chez moi. Roi ou pas roi.', '>Un masque… T\'es avec Toyran ?', 'Frère, moi, je l\'avais AVANT lui.', 'Ton roi, au bout du quai, il veut que je lui apprenne à piloter.', '>Piloter quoi ?', 'Des pigeons. J\'ai pas posé de questions.']], habitants: [[8, 850, -1], [7, 1330, -1], [5, 2110, 1]], heros: 'elsaho', depart: 360, images: ['4a-suite', '4a', '4g', '4-conteneur', '4-statue', '4-transat', '4-grille', '4-debris', '4-palette', 'objet-diamant'], debris: '4-debris', passerelle: ['4-palette', 0.4986, 0.4986, 0.8, '#8d8a86'],
      decor: { lieu: 'port', nom: 'Terrasse du Port', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.86, depart: 360, bouts: [['4a', 0, 1536], ['4a-suite', 0, 1536, true]] },
      caisses: [['4-conteneur', 930, 300, 118], ['4-grille', 2290, 320, 288, 3]],
      planches: [[1310, -230, 200], [1580, -360, 200]],
      pieces: [[1020, -175], [1140, -175], [1370, -285], [1450, -285], [1640, -415], [1720, -415], [1955, -245], [2662, -50, 1]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(430, -240, 1300);
        c.nadir = c.passeur('tkn', 'tkn_base', 230, 1); c.manox = c.passeur('yohan', 'yohan_base', 120, 1); c.nadir.anim = c.manox.anim = ['idle', 0];
        c.g1 = c.passeur('branlyx', 'copie_branlyx', 3020, -1); c.g2 = c.passeur('nasta', 'copie_nasta', 3160, -1);
        for (const p of [c.g1, c.g2]) { p.anim = ['idle', 0]; p.cle = true; }
        c.gens[0].loin = true; // il attend sa cinématique avant de parler
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'WOW. La mer, elle bouge plus. On dirait du verre.');
        yield c.dit('yohan', 'ON EST ARRIVÉS À L\'HEURE ! C\'est le plus beau jour de ma vie.');
        yield c.dit('tkn', 'Unity est au bout du quai. Dans mon dossier, il a coché « Roi » dans la case « Métier ».');
        yield c.dit('elsaho', 'Restez derrière moi.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (x > 450 && !vu.gab) {
          vu.gab = 1; for (const s of c.g.soldats || []) s.vu = false;
          c.joue(this.gabians(c), () => { const p = c.gens[0]; p.loin = false; p.i = -1; });
          return;
        }
        if (x > 600) une('transat', () => c.pense('elsaho', 'Un transat face à la mer. Lui, au moins, il prend des pauses.'));
        if (x > 820) une('pecheur', () => c.pense('elsaho', 'Un pêcheur figé. Bon, lui, ça change pas grand-chose.'));
        if (x > 1260) une('palette', () => c.pense('elsaho', 'Les grues se sont arrêtées net. Ça fait un bon escalier.'));
        if (x > 1800) une('statue', () => c.pense('elsaho', 'Une statue de pigeon. Avec une couronne. Ok, c\'est bien chez Unity.'));
        if (x > 2060 && !vu.casse) { c.consigne(`Casse la grille avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0) || x > 2620) { vu.casse = 1; c.consigne(''); } }
        if (x > 2730) une('fin', () => { c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      // le TikTokeur raconte le soir où les gabians mécaniques sont arrivés
      *gabians(c) {
        const me = c.me, p = c.gens[0];
        c.vue(560, -170, 1000, 0.6); yield c.vers(478); me.facing = 1; p.dir = -1; p.i = 0; p.t = 0; yield 16;
        yield c.dit('tiktokeur', 'Hé ! Baisse la tête ! BAISSE LA TÊTE !');
        yield c.dit('elsaho', 'Pourquoi ?');
        yield c.dit('tiktokeur', 'À cause d\'EUX. Ils sont venus de la mer, le soir où tout s\'est arrêté. J\'étais en live.');
        c.noir(1, 0.35); yield 24; c.image('4g'); c.noir(0, 0.35); c.son('roar'); yield 22; c.tremble(); c.son('gallop'); yield 60;
        yield c.dit('', 'KRAAAAAAA !');
        yield c.dit('tiktokeur', 'Des gabians en métal. Des centaines. Avec une clé dans le dos.');
        c.tremble(); c.son('whip');
        yield c.dit('tiktokeur', 'Tout le monde a couru. Moi, j\'ai filmé. … Zéro vue. Même la fin du monde, elle perce pas.');
        c.noir(1, 0.35); yield 24; c.image(null); c.noir(0, 0.5); yield 26;
        yield c.dit('elsaho', 'Même les oiseaux… Toyran a remonté toute la ville.');
        yield c.dit('tiktokeur', 'Et il en reste. Regarde en l\'air, et écoute-moi bien.');
      },
      *rencontre(c) {
        const me = c.me;
        c.vue(2950, -170, 1040, 0.5); yield c.vers(2840); me.facing = 1; yield 16;
        yield c.dit('copie:nasta', 'HALTE. AUDIENCE ROYALE. SUR RENDEZ-VOUS.');
        yield c.dit('copie:branlyx', 'T\'ES OÙ. T\'ES OÙ. RÉPONDS. T\'ES OÙ.');
        yield c.dit('elsaho', 'Juste devant toi.');
        yield c.dit('copie:branlyx', 'T\'ES OÙ.');
        c.nadir.x = 2380; yield* c.court(c.nadir, 2738, 26); c.nadir.anim = ['idle', 0];
        yield c.dit('tkn', 'Mon client a rendez-vous. Je viens de l\'écrire dans mon agenda.');
        c.secoue(8); c.son('parry');
        yield c.dit('copie:nasta', 'RENDEZ-VOUS REFUSÉ.');
        c.g1.anim = c.g2.anim = null; c.g1.dir = c.g2.dir = 1; c.son('jump');
        for (let i = 0; i < 40; i++) { c.g1.x += 12; c.g2.x += 12; c.g1.pas++; c.g2.pas++; yield 1; }
        yield c.dit('elsaho', 'Tu viens te battre, Nadir ?');
        yield c.dit('tkn', 'Pour le pouvoir de l\'amitié. Et parce que c\'est facturé à l\'heure.');
        yield* SCENES.jardins.suit(c, 3440);
      }
    },
    // l'arène du port a la mer à gauche : on y arrive en sautant d'un bateau, pas en courant sur l'eau
    gardes: {
      id: 'gardes', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-300, -230, 1100); c.joue(this.entree(c)); },
      *entree(c) {
        yield* this.saute(c);
        c.vue(400, -120, 860, 0.7); yield 46;
        yield c.dit('copie:branlyx', 'ELLE EST MOCHE. TA VOITURE. MOCHE. MOCHE. MOCHE.');
        c.vue(80, -170, 1200, 0.8); yield 30;
        yield c.dit('elsaho', 'Même en copie, il fait exprès de nous énerver.');
        c.vue(100, -190, 1300, 0.9); yield 34;
      },
      *saute(c) {
        const me = c.me, x = me.x; me.cache = true; const h = c.passeur('elsaho', me.skinId, x - 330, 1); h.anim = ['jump', 2]; h.dy = -620;
        yield 12; c.noir(0, 0.5); c.son('jump');
        for (let i = 1; i <= 36; i++) { h.x = x - 330 + 330 * i / 36; h.dy = -620 * (1 - (i / 36) ** 2) - Math.sin(i / 36 * Math.PI) * 60; if (i === 20) h.anim = ['fall', 0]; yield 1; }
        h.dy = 0; c.son('land'); c.secoue(7); h.anim = ['land', 0]; yield 12; c.passeurs.splice(c.passeurs.indexOf(h), 1); me.cache = false; yield 14;
      }
    },
    // ---------------- Chapitre 4 : la salle du trône ----------------
    trone: {
      id: 'trone', air: ['plume', 'petale #b58be0', 'petale #f6e27a'], gens: [['supporter', 360, -1, 'J\'essaie d\'écouter le match. Et l\'autre, là-bas, il fait un discours à ses pigeons.', '>Il dit quoi ?', 'Qu\'il est le roi. À Marseille, des rois, on en a un par terrasse.']], heros: 'elsaho', depart: 170, images: ['4a', '4b', '4d1', '4-grille', '4-debris', '4-statue', '4-transat'], debris: '4-debris',
      decor: { lieu: 'port', nom: 'Terrasse du Port', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.86, depart: 170, bouts: [['4a', 800, 1461], ['4b', 0, 1536]] },
      caisses: [['4-grille', 560, 320, 288, 3], ['4-statue', 1010, 150, 186]],
      pieces: [[1085, -250], [940, -60], [1260, -60]],
      debut(c) { c.me.facing = 1; c.noir(1, 0); c.vue(420, -230, 1300); const u = c.roi = c.passeur('mtn', 'mtn_base', 2010, 1); u.anim = ['idle', 0]; c.joue(this.ouverture(c)); },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'Encore une grille. Il veut vraiment voir personne.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (!vu.casse) { c.consigne(`Casse la grille avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0) || x > 890) { vu.casse = 1; c.consigne(''); } }
        if (x > 1200) une('trones', () => c.pense('elsaho', 'Deux trônes. Un en or… et un plein de poussière.'));
        if (x > 1520) une('fin', () => { c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *rencontre(c) {
        const me = c.me, u = c.roi;
        c.vue(1850, -190, 1160, 0.5); yield c.vers(1730); me.facing = 1; yield 16;
        yield c.dit('elsaho', 'Unity !');
        c.noir(1, 0.35); yield 26; c.image('4d1'); c.noir(0, 0.8); yield 60;
        yield c.dit('mtn', 'Tu vois ce trône ? Il est pour elle. Pour Fatima Boost.');
        yield c.dit('mtn', 'Je garde la place au chaud. Enfin, au froid. Elle est jamais venue.');
        yield c.dit('elsaho', 'Et tu penses que Toyran va la faire venir ?');
        yield c.dit('mtn', 'Il a promis. J\'ai donné ma signature, il a donné sa parole.');
        c.noir(1, 0.35); yield 26; c.image(null); c.vue(1880, -150, 900, 9); yield 10; c.noir(0, 0.5); u.dir = -1; yield 26;
        yield c.dit('elsaho', 'Attends… T\'as pas de clé dans le dos.');
        yield c.dit('mtn', 'Non. Un roi, on le remonte pas. Il se trompe tout seul.');
        yield c.dit('elsaho', 'Il a figé toute la ville, Unity ! Même tes pigeons !');
        c.secoue(10); c.son('parry');
        yield c.dit('mtn', 'Encore un combat, et il me la rend. Alors ce combat… ce sera toi.');
        yield* c.court(u, 2420, 38);
        yield* SCENES.jardins.suit(c, 2420);
      }
    },
    roi: {
      id: 'roi', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-300, -230, 1100); c.joue(this.entree(c)); },
      *entree(c) {
        yield* SCENES.gardes.saute(c);
        c.vue(502, -110, 680, 0.7); yield 46;
        yield c.dit('mtn', 'Au Sanctuaire, t\'as battu ma copie. Ok. Mais est-ce que t\'as Bellingham Boost ?');
        c.vue(120, -170, 1200, 0.8); yield 30;
        yield c.dit('elsaho', 'Je sais même pas ce que c\'est. Je veux pas te battre, Unity. Je veux te ramener.');
        yield c.dit('mtn', 'Alors gagne.');
        c.vue(100, -190, 1300, 0.8); yield 36;
      }
    },
    // ---------------- Chapitre 5 : l'arrêt William Booth, puis Les Caillols (deux lieux, deux images) ----------------
    booth: {
      id: 'booth', air: ['platane #a9c14a', 'platane #d9a83c', 'ticket #f3d98a'], fonds: [['c-poubelles', 144, 152], ['c-trottinettes', 760, 200]], gens: [['skateuse', 515, -1, 'T\'as vu la descente ? Je l\'ai faite EN ENTIER !', '>Sans tomber ?', 'J\'ai dit en entier. J\'ai pas dit debout.'], ['wattman', 1270, -1, 'Tiens, le petit du métro ! Mon tram, il est planté là, à William Booth.', '>C\'est loin, Les Caillols ?', 'C\'est juste après, le terminus. À pied, t\'y es avant moi. Ça me fait mal de le dire.']], soldats: [['h', 1400, 1330, 1560]], habitants: [[3, 660, 1]], heros: 'elsaho', depart: 400, images: ['tram-booth', 'c-trottinettes', 'c-bobine', 'c-poubelles'],
      decor: { lieu: 'caillols', nom: 'William Booth', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.915, depart: 400, bouts: [['tram-booth', 0, 1536]] },
      caisses: [['c-bobine', 1000, 142, 126, 0, 150]],
      pieces: [[795, -130], [1071, -190], [1246, -165], [1480, -130]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(450, -240, 1300);
        c.unity = c.passeur('mtn', 'mtn_base', 270, 1); c.yac = c.passeur('yac6', 'yac6_base', 150, 1); c.unity.anim = c.yac.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'Arrêt William Booth. Un de plus, et c\'est Les Caillols. Même le tram est figé.');
        yield c.dit('yac6', 'Il a toujours été comme ça, mon gars. C\'est pas Toyran, c\'est la ligne.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } };
        if (x > 560) une('papi', () => c.pense('elsaho', 'Tenez bon, monsieur. Je reviens vous réveiller.'));
        if (x > 940) une('abri', () => c.pense('elsaho', 'Prochain tram : jamais. Bon. Je passe par-dessus.'));
        if (x > 1610) une('fin', () => c.joue(this.part(c), () => c.termine(false)));
      },
      *part(c) {
        yield c.dit('elsaho', 'Allez. La dernière station, on la fait à pied.');
        yield* SCENES.jardins.suit(c, 1900);
      }
    },
    caillols: {
      id: 'caillols', air: ['platane #a9c14a', 'platane #d9a83c', 'ticket #f3d98a'], fonds: [['c-rails', 395, 190]], soldats: [['g', 660, 520, 800], ['v', 780, 640, 850]], habitants: [[1, 818, -1]], heros: 'elsaho', depart: 300, images: ['caillols-tram', 'c-rails', 'c-echafaudage', '5-barriere', '5-debris'], debris: '5-debris',
      decor: { lieu: 'caillols', nom: 'Les Caillols', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.915, depart: 300, bouts: [['caillols-tram', 0, 1536]] },
      caisses: [['5-barriere', 880, 340, 212, 3]],
      planches: [[490, -210, 270, 'c-echafaudage', 0.35]],
      pieces: [[430, -140], [560, -275], [640, -275], [720, -275], [1310, -50, 1]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(400, -240, 1300);
        c.unity = c.passeur('mtn', 'mtn_base', 180, 1); c.yac = c.passeur('yac6', 'yac6_base', 80, 1); c.unity.anim = c.yac.anim = ['idle', 0];
        c.toumi = c.passeur('toumi', 'toumi_base', 1630, -1); c.toumi.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'Les Caillols. Le terminus. Celui-là aussi, il est figé.');
        yield c.dit('mtn', 'L\'espion est ici, dans la bande à Ngako. Méfie-toi de tout le monde.');
        yield c.dit('elsaho', 'Même de vous ?');
        yield c.dit('yac6', 'Surtout de toi. Après ce que t\'as fait dans la Picasso…');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        // Nasta traverse la rue en riant et disparaît
        if (x > 520) une('nasta', () => { c.nasta = c.passeur('nasta', 'nasta_base', x - 900, 1); c.nasta.cle = true; c.pense('nasta', 'HAHAHAHA ! Moi, j\'échange TOUT contre du lait ! HAHAHAHA !'); });
        if (c.nasta) { c.nasta.x += 14; c.nasta.pas++; if (c.nasta.x > x + 1100) { c.passeurs.splice(c.passeurs.indexOf(c.nasta), 1); c.nasta = null; vu.parti = 1; } }
        if (vu.parti) une('apresNasta', () => c.pense('elsaho', '… C\'était Nasta, ça ?'));
        if (x > 700 && !vu.casse) { c.consigne(`Casse la barrière avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0) || x > 1240) { vu.casse = 1; c.consigne(''); } }
        if (x > 1340) une('fin', () => { c.consigne(''); if (c.nasta) { c.passeurs.splice(c.passeurs.indexOf(c.nasta), 1); c.nasta = null; } c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *rencontre(c) {
        const me = c.me, t = c.toumi;
        c.vue(1480, -170, 1040, 0.5); yield c.vers(1380); me.facing = 1; yield 16;
        yield c.dit('toumi', 'Elsaho ! Mon frère ! Ah ouais, là, je suis hypé !');
        yield c.dit('elsaho', 'Toumi ! T\'es pas figé, toi ?');
        yield c.dit('toumi', 'Moi ? Non. Aucune clé. Rien du tout. Regarde pas derrière moi, j\'ai mal au dos.');
        c.vue(1580, -90, 640, 0.6); yield 40;
        yield c.dit('elsaho', 'T\'as mal au dos ?');
        yield c.dit('toumi', 'Très mal. C\'est… l\'âge.');
        c.vue(1480, -170, 1040, 0.9); c.unity.x = 980; yield* c.court(c.unity, 1250, 26); c.unity.anim = ['idle', 0];
        yield c.dit('mtn', 'T\'as vingt ans, Toumi.');
        c.son('parry'); c.secoue(10); t.dir = 1; yield 20;
        yield c.dit('toumi', 'Attention ! Des copies ! Je vous laisse, je… je surveille l\'arbre !');
        t.anim = null; for (let i = 0; i < 26; i++) { t.x += 13; t.pas++; yield 1; }
        yield* SCENES.jardins.suit(c, 1900);
      }
    },
    place: {
      id: 'place', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-330, -190, 1000); c.joue(this.entree(c)); },
      *entree(c) {
        yield* arrivee(c);
        c.vue(320, -120, 860, 0.7); yield 46;
        yield c.dit('copie:ngako', 'MA TENUE. EST MIEUX. QUE LA TIENNE.');
        yield c.dit('copie:bena', 'RAPPEL. RAPPEL. RAPPEL.');
        c.vue(0, -190, 1300, 0.8); yield 36;
        yield c.dit('elsaho', 'Même en copie, Bena, il fait des rappels.');
      }
    },
    // ---------------- Chapitre 5 : la course contre Ngako, au Stade de la Pomme ----------------
    // une image sur deux est en miroir : le ciel et la piste se suivent sans coupure
    course: {
      id: 'course', musique: 'poursuite', heros: 'elsaho', depart: 420, images: ['5f', '5-haie', '5d1'], fin: 9800, arret: 5650, saut: 950, recharge: 210, // saut : distance d'un portail ; recharge : images d'attente entre deux portails
     
      decor: { lieu: 'pomme', nom: 'Stade de la Pomme', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.86, depart: 420, bouts: [['5f', 0, 1536], ['5f', 0, 1536, true], ['5f', 0, 1536], ['5f', 0, 1536, true], ['5f', 0, 1536], ['5f', 0, 1536, true]] },
      caisses: [1350, 2100, 2850, 3600, 4300, 5000, 6500, 7200, 7900, 8700].map(x => ['5-haie', x, 104, 72]),
      peint(ctx, c) { // lignes de départ et d'arrivée, peintes sur la piste
        if (c.r && c.r.place) c.ngako.pas += 0.7; // sa clé l'empêche de s'arrêter : il court sur place
        ctx.fillStyle = '#f3ecd8'; ctx.fillRect(484, -165, 9, 330);
        for (let i = 0; i < 4; i++) for (let j = 0; j < 14; j++) { ctx.fillStyle = (i + j) % 2 ? INK : '#f3ecd8'; ctx.fillRect(this.fin + i * 24, -168 + j * 24, 24, 24); }
      },
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(620, -230, 1300);
        c.ngako = c.passeur('ngako', 'ngako_base', 560, 1); c.ngako.cle = true;
        c.r = { parti: false, aide: 1, place: true, rech: 0 };
        c.joue(this.ouverture(c), () => { c.r.parti = true; c.r.place = false; });
      },
      *ouverture(c) {
        const n = c.ngako;
        yield 16; c.noir(0, 0.9); yield 40;
        yield c.dit('elsaho', 'Ngako ! Arrête-toi deux secondes !');
        n.dir = -1;
        yield c.dit('ngako', 'Je PEUX pas ! C\'est la clé, elle me fait courir ! Trois jours que je m\'arrête pas !');
        yield c.dit('elsaho', 'Et elle te donne pas d\'ordres ?');
        yield c.dit('ngako', 'Elle essaie. Mais je vais trop vite pour elle.');
        c.noir(1, 0.3); yield 22; c.image('5d1'); c.noir(0, 0.35); yield 40;
        yield c.dit('elsaho', 'C\'est Toyran… Il a mis des clés… à tout le monde… Attends… j\'ai un point de côté…');
        yield c.dit('ngako', 'Et il est comment, ce Toyran ?');
        yield c.dit('elsaho', 'Surpuissant. Et rapide. Très, TRÈS rapide.');
        yield c.dit('ngako', 'Ok, je viens avec vous. Mais avant ça, faut vous entraîner. Là, je trottine, et toi, t\'es déjà mort.');
        c.noir(1, 0.3); yield 22; c.image(null); n.dir = 1; c.vue(620, -210, 1300, 9); yield 10; c.noir(0, 0.35); yield 20;
        yield c.dit('ngako', 'On fait la course. Si tu me bats, t\'as une chance contre lui.');
        yield c.dit('ngako', 'Et cours pas bêtement tout droit ! T\'as des portails, non ? SERS-T\'EN !');
        yield* this.depart(c);
      },
      *depart(c) {
        const dire = t => { if (!c.passe) c.ecrit('', t); };
        dire('À vos marques…'); c.son('count'); yield 55;
        dire('Prêts…'); c.son('count'); yield 50;
        dire('PARTEZ !'); c.son('go'); yield 12;
      },
      marche(c) {
        const r = c.r, n = c.ngako, me = c.me, T = UT.Story.touche; if (!r.parti) return;
        const g = c.g, avance = n.x - me.x, dur = { calme: 0.94, normal: 1, tyran: 1.05 }[UT.Story.data().diff] || 1;
        if (r.rech > 0) r.rech--; if (r.immu > 0) r.immu--;
        // le portail d'Elsaho : pendant la course, il ressort loin devant
        const E = me.ecran;
        if (E && !E.dead) {
          E.dead = true; me.ecran = null;
          if (r.rech > 0) g.fx.text('PAS ENCORE PRÊT', me.x, me.y - 190, '#f3ecd8');
          else {
            const eclat = () => { g.fx.vfx(me, 'portail', me.x, me.y + 2, 175, { bottom: true, life: 26 }); g.fx.burst(me.x, me.y - 58, me.pal.energy, 1.4); };
            eclat(); let x = Math.min(me.x + this.saut, this.fin - 260); for (const h of c.caisses) if (x > h.x - 70 && x < h.x + h.w + 50) x = h.x + h.w + 60; // jamais dans une haie
            me.x = me.px = x; me.y = me.py = 0; me.vx = 620; me.vy = 0; me.trailPts = []; me.move = null; me.setState('idle'); me.grounded = true;
            eclat(); g.shake(7); c.son('special'); r.rech = this.recharge; r.vus = (r.vus || 0) + 1;
          }
        }
        // son ballon : s'il touche Ngako, il le ralentit
        for (const p of g.projs) if (!p.dead && p.type === 'foot' && p.owner === me && !r.immu && !(r.stop > 0) && Math.abs(p.x - n.x) < 62 && p.y > -150 + (n.dy || 0)) {
          p.pop(g, 0.7); r.stop = 95; r.immu = 260; r.saut = 0; n.dy = 0; n.anim = ['hurt', 0]; c.son('hit'); g.shake(6); g.fx.spark(n.x, -80, '#ffd9a0', 0.8); c.pense('ngako', 'MA VESTE !'); break;
        }
        if (r.stop > 0) { if (--r.stop === 0) { n.anim = null; n.dir = 1; if (r.vu && !r.immu) c.pense('ngako', 'MA COURSE !'); } }
        else if (!r.vu && n.x > this.arret) { // le seul moment où il s'arrête
          r.vu = true; r.stop = 70; n.anim = ['idle', 0]; n.dir = -1; n.dy = 0; r.saut = 0;
          c.pense('ngako', 'Attends. Y a une fille dans les gradins, non ? Je suis bien coiffé ?');
        } else {
          n.x += (avance > 1500 ? 11.2 : avance < -500 ? 13 : 12.4) * dur * r.aide; n.pas += 1.5;
          if (g.frame % 7 === 0) g.fx.dust(n.x - 40, 0, 1, 0.7);
          if (!r.saut && c.caisses.some(h => h.x > n.x && h.x - n.x < 170)) r.saut = 30;
          if (r.saut > 0) { r.saut--; n.dy = -150 * Math.sin(r.saut / 30 * Math.PI); n.anim = r.saut ? ['jump', 2] : null; }
        }
        const m = Math.max(0, Math.ceil((this.fin - me.x) / 400) * 10);
        const dep = T('down') || 'Bas';
        c.consigne(me.x < 950 ? `Saute les haies avec <b>${T('jump')}</b>` : !r.vus ? `Prends un portail ! <b>${dep}</b> + <b>${T('special')}</b>` : `<i>${avance > 0 ? '2e' : '1er'}</i> ${m} m · Portail ${r.rech > 0 ? 'dans ' + Math.ceil(r.rech / 60) + ' s' : '<b>PRÊT</b>'}`);
        if (me.x >= this.fin || n.x >= this.fin) {
          const gagne = me.x >= this.fin; r.parti = false; c.consigne('');
          if (gagne) c.joue(this.victoire(c), () => c.termine(false)); else c.joue(this.defaite(c), () => { r.parti = true; });
        }
      },
      *victoire(c) {
        const me = c.me, n = c.ngako; n.dy = 0; c.son('victory');
        c.vue(10060, -190, 1100, 0.6); yield c.vers(10150); me.facing = -1;
        n.x = Math.max(n.x, 9300); n.dir = 1; yield* c.court(n, 9960, 40); n.anim = ['idle', 0]; yield 14;
        yield c.dit('ngako', 'T\'as… gagné ? CONTRE MOI ?!');
        yield c.dit('elsaho', 'WOW ! Avec les portails, ça change tout !');
        yield c.dit('ngako', 'Petit tricheur de développeur, va…');
        yield c.dit('ngako', 'Mais force est de constater que ça marche, ta technique. On peut y aller !');
        c.secoue(10); c.son('parry');
        yield c.dit('', 'La clé dans son dos se met à tourner à toute vitesse.');
        yield c.dit('ngako', 'Ah. Elle, elle a pas aimé que je perde. Vas-y, ENLÈVE-MOI ÇA !');
        c.noir(1, 0.4); yield 28;
      },
      *defaite(c) {
        const me = c.me, n = c.ngako; n.dy = 0; n.anim = null; c.son('ko');
        c.vue(9900, -190, 1100, 1.4); yield* c.court(n, this.fin + 260, 24); n.dir = -1; n.anim = ['idle', 0];
        me.x = Math.max(me.x, 9240); yield c.vers(9760); me.facing = 1; yield 10;
        yield c.dit('ngako', 'Premier. Et regarde : pas une goutte de sueur.');
        yield c.dit('ngako', 'Tes PORTAILS, frère ! Tes portails !');
        yield c.dit('elsaho', '… On la refait.');
        c.noir(1, 0.4); yield 30;
        me.x = 420; me.y = 0; me.vx = me.vy = 0; me.facing = 1; n.x = 560; n.dir = 1; n.dy = 0;
        Object.assign(c.r, { vu: false, stop: 0, saut: 0, rech: 0, immu: 0, vus: 0, aide: Math.max(0.85, c.r.aide - 0.04) });
        c.vue(620, -210, 1300, 9); yield 12; c.noir(0, 0.4); yield 30;
        yield* this.depart(c); n.anim = null;
      }
    },
    // ---------------- Chapitre 5 : le repaire de la bande ----------------
    repaire: {
      id: 'repaire', air: ['platane #a9c14a', 'platane #d9a83c', 'petale #f4efe0'], fonds: [['5-banc', 1210, 185]], gens: [['voisine', 400, -1, 'C\'est ton copain qui siffle depuis ce matin ? Il me rend folle !', '>Moi aussi, madame. Moi aussi.', 'Alors va le chercher. Et toi, parle moins fort.', '>JE PARLE PAS FORT !']], iduna: [1040, -1], soldats: [['H', 1560, 1320, 1720]], heros: 'bena', depart: 200, images: ['5a', '5b', '5d4', '5-banc', '5-barriere', '5-debris', 'c-echafaudage'], debris: '5-debris',
      decor: { lieu: 'caillols', nom: 'Les Caillols', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.88, depart: 200, bouts: [['5a', 780, 1536], ['5b', 0, 1536]] },
      caisses: [['5-barriere', 600, 340, 212, 3]],
      planches: [[1350, -210, 300, 'c-echafaudage', 0.35]],
      pieces: [[1200, -110], [1390, -245], [1480, -245]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(400, -230, 1300);
        c.nga = c.passeur('ngako', 'ngako_base', 80, 1); c.nga.anim = ['idle', 0];
        const b = c.kipa = c.passeur('branlyx', 'branlyx_base', 2240, 1); b.anim = ['idle', 0]; b.cle = true;
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('', 'Au loin, quelqu\'un siffle. Très fort. Et très faux.');
        yield c.dit('ngako', 'C\'est Branlyx, ça ?');
        yield c.dit('bena', 'Il fait ça depuis mardi. Il SAIT que ça m\'énerve.');
        yield c.dit('ngako', 'Elsaho et les autres arrivent. On récupère Branlyx, et tu restes CALME.');
        yield c.dit('bena', 'Mais je suis calme !');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (!vu.casse) { c.consigne(`Casse la barrière avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0) || x > 960) { vu.casse = 1; c.consigne(''); } }
        if (vu.casse && x > 860) une('folle', () => { c.consigne(''); c.joue(this.folle(c)); });
        if (x > 1110) une('m1', () => { UT.Audio.play('hover'); c.pense('branlyx', 'Eh, Bena ! … BENA ! … Non, rien.'); });
        if (x > 1290) une('m2', () => { UT.Audio.play('hover'); c.pense('branlyx', 'Bena ! Y a une fille, elle m\'a demandé c\'est qui, le monsieur énervé derrière moi !'); });
        if (x > 1580) une('m3', () => { UT.Audio.play('hover'); c.pense('branlyx', 'Ça y est, il devient tout rouge ! Hahaha !'); });
        if (x > 1800) une('fin', () => { c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      // la Femme d'Iduna : tout le monde l'ignore, sauf Bena
      *folle(c) {
        const me = c.me, n = c.nga;
        const k = c.caisses.find(k => k.pv0); // il a sauté par-dessus la barrière : elle tombe
        if (k) { c.g.stage.platforms.splice(c.g.stage.platforms.indexOf(k), 1); c.caisses.splice(c.caisses.indexOf(k), 1); c.debris.push({ x: k.x + k.w / 2, w: k.w * 1.1 }); c.son('ko'); c.secoue(12); }
        c.vue(940, -190, 900, 0.6); yield c.vers(880); me.facing = 1; yield 12;
        yield* discours(c, [
          ['iduna', 'MES SŒURS DES CAILLOLS ! IDUNA VOUS ATTEND !', 'mega'],
          ['bena', 'Elle parle à qui, elle ?']
        ]);
        n.x = 540; yield* c.court(n, 780, 22); n.anim = ['idle', 0];
        yield* discours(c, [
          ['ngako', 'À personne. Tout le monde l\'ignore. Fais pareil.'],
          ['iduna', 'UNE SŒUR, ELLE LAISSE JAMAIS TOMBER UNE AUTRE SŒUR !', 'poing'],
          ['bena', 'Elle crie dans une rue VIDE, frère ! Elle est complètement folle !'],
          ['ngako', 'Bena. On avance.'],
          ['iduna', 'AL\'AYR ROY\'LAN !', 'crie'],
          ['bena', 'ALAY-QUOI ?! « ALAYWARAN » ?! Oh, madame ! Vous savez ce que vous êtes ? Vous êtes une GRANDE…']
        ]);
        c.son('parry'); c.secoue(10); yield* c.court(n, 958, 12); n.dir = -1; n.anim = ['idle', 0]; // il se met entre les deux
        yield* discours(c, [
          ['ngako', 'OH ! Non ! Tu l\'insultes pas !'],
          ['bena', 'J\'allais dire : une grande dame.'],
          ['ngako', 'T\'allais PAS dire une grande dame.'],
          ['iduna', 'MES SŒURS ! VOUS M\'ENTENDEZ ?', 'mega'],
          ['bena', 'Laisse-moi lui dire UN truc, frère ! UN SEUL !'],
          ['ngako', 'T\'avais dit que t\'étais calme.'],
          ['bena', 'MAIS JE SUIS CALME !']
        ]);
      },
      *rencontre(c) {
        const me = c.me, b = c.kipa;
        c.vue(2090, -180, 1080, 0.5); yield c.vers(1980); me.facing = 1; yield 16;
        yield c.dit('bena', 'Branlyx. Depuis mardi, frère. Depuis MARDI.');
        b.dir = -1; c.son('guard'); yield 26;
        yield c.dit('branlyx', 'AH ! T\'es énervé, là, fucking dog ! Bon, écoute, y a une fille…');
        yield c.dit('bena', 'Non.');
        yield c.dit('branlyx', 'Attends, tu sais même pas ! Y en a DEUX !');
        yield c.dit('bena', 'Baisse un peu le regard, frère. C\'est un rappel.');
        yield c.dit('branlyx', 'Je l\'ai baissé ! Et j\'ai vu ses chaussures ! MAGNIFIQUES !');
        yield c.dit('bena', 'Du matin au soir, les filles, les filles, les filles. T\'es pas fatigué ?');
        c.nga.x = 1560; yield* c.court(c.nga, 1850, 28); c.nga.anim = ['idle', 0]; me.facing = -1;
        yield c.dit('ngako', 'Oh, oh, doucement, les gars ! On se calme !');
        yield c.dit('bena', 'Toi, ça va ! Au foot salle, tu fais que des tout droit !');
        yield c.dit('ngako', 'Mais… je viens vous CALMER, moi !');
        c.image('5d4'); c.tremble(); c.son('parry'); yield 14;
        yield c.dit('bena', 'Tu veux quoi ? T\'as pas changé ton ensemble depuis trois jours ! Tu mets le bonnet, il fait 40 degrés ! GROS CHAMEAU !');
        yield c.dit('branlyx', 'HAHAHA ! Gros chameau !');
        yield c.dit('ngako', 'C\'est un STYLE ! Et toi, tu fais des rappels à tout le monde, et tu clashes tout le monde !');
        yield c.dit('bena', 'C\'est pas des clashs. C\'est des rappels.');
        c.image(null);
        c.secoue(12); c.son('parry');
        yield c.dit('ngako', 'Il veut pas lâcher, ça ! Ok. J\'ai essayé d\'être gentil. Branlyx, on le prend à deux.');
        yield c.dit('branlyx', 'Avec plaisir ! J\'attends ça depuis mardi, fucking dog !');
        c.noir(1, 0.4); yield 30;
      }
    },
    // ---------------- Chapitre 6 : l'entrée du centre commercial ----------------
    galerie: {
      id: 'galerie', air: ['petale #b58be0', 'bulle #bff4ff', 'ticket #f6f3ea'], fonds: [['v-banc', 872, 194], ['v-cartons', 2090, 184]], details: [['objet-parfum', 930, -50, 30]], soldats: [['H', 1680, 1440, 2030], ['c', 1980, 1440, 2030]], habitants: [[5, 700, 1], [1, 1010, -1], [6, 1430, -1]], gens: [['voisine', 530, -1, 'Quoi ? J\'étais juste descendue chercher le pain.', '>En peignoir ? À La Valentine ?', 'J\'ai suivi une dame. Je crois qu\'elle était perdue aussi.'], ['tiktokeur', 2130, -1, 'POV : t\'es au centre commercial et t\'es le SEUL qui bouge !', '>Il est où, ton téléphone ?', 'Plus de batterie depuis mardi. Mais je garde le rythme.']], heros: 'elsaho', depart: 400, images: ['iduna', '6a', 'objet-parfum', 'v-banc', 'v-chariots', 'v-cartons', 'v-nacelle', 'v-barricade', 'v-debris'], debris: 'v-debris',
      decor: Object.assign({ depart: 400, bouts: [['6a', 0, 1536], ['6a', 0, 1536]] }, CENTRE),
      caisses: [['v-chariots', 1110, 214, 112, 0, 230], ['v-barricade', 2350, 316, 220, 3, 340]],
      planches: [[1560, -230, 270, 'v-nacelle', 0.32]],
      pieces: [[872, -115], [1170, -180], [1270, -180], [1620, -295], [1695, -295], [1770, -295], [2130, -165], [2760, -50, 1]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(450, -240, 1300);
        c.ngako = c.passeur('ngako', 'ngako_base', 270, 1); c.tyzus = c.passeur('tyzus', 'tyzus_base', 140, 1); c.ngako.anim = c.tyzus.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'La Valentine. J\'ai jamais vu un centre commercial aussi vide.');
        yield c.dit('ngako', 'Tout est fermé. TOUT. C\'est ça, la vraie catastrophe.');
        yield c.dit('tyzus', 'Mon jeton est ici. Je le sens. Il a froid.');
        yield c.dit('elsaho', 'Tyzus… c\'est un jeton.');
        yield c.dit('tyzus', 'Justement.');
        c.son('hover'); yield c.dit('iduna', '« AL\'AYR ROY\'LAN ! … Roy\'lan ! … Roy\'lan… »');
        yield c.dit('ngako', 'Oh non ! Pas encore elle ! Elle est folle, cette femme !');
        yield c.dit('elsaho', 'On a rien entendu. On avance.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        // Toumi passe au-dessus, au bout de sa toile
        if (x > 960) une('toumi', () => { c.toumi = c.passeur('toumi', 'toumi_base', x - 700, 1); c.toumi.cle = true; c.vol = { u: 0, n: 0, a: [x - 700, -225] }; c.pense('toumi', 'Vous m\'avez pas vu ! … Vous m\'avez vu, là ?'); });
        if (c.toumi) {
          const v = c.vol, b = [v.a[0] + 620, -225]; v.u = Math.min(1, v.u + 1 / 46); balance(c.toumi, v.a, b, v.u);
          if (v.u >= 1) { v.a = b; v.u = 0; if (++v.n > 3) { c.passeurs.splice(c.passeurs.indexOf(c.toumi), 1); c.toumi = null; vu.parti = 1; } }
        }
        if (vu.parti) une('apres', () => c.pense('elsaho', 'TOUMI ! Reviens !'));
        if (x > 2150 && !vu.casse) { c.consigne(`Casse la barricade avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0) || x > 2670) { vu.casse = 1; c.consigne(''); } }
        if (x > 2830) une('fin', () => { c.consigne(''); if (c.toumi) { c.passeurs.splice(c.passeurs.indexOf(c.toumi), 1); c.toumi = null; } c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *rencontre(c) {
        const me = c.me;
        c.vue(3060, -170, 1040, 0.5); yield c.vers(2960); me.facing = 1; c.ngako.x = 2560; yield* c.court(c.ngako, 2830, 26); c.ngako.anim = ['idle', 0];
        yield c.dit('elsaho', 'Il est passé par là. Tu l\'as vu, sa clé ?');
        yield c.dit('ngako', 'J\'ai surtout vu sa veste. Trois jours sans repassage. Il va vraiment mal.');
        c.secoue(10); c.son('parry');
        yield c.dit('copie:toumi', 'LE MAGASIN. EST FERMÉ.');
        yield c.dit('ngako', 'Ça, c\'est la phrase la plus méchante de la journée.');
        yield* SCENES.jardins.suit(c, 3500);
      }
    },
    verriere: {
      id: 'verriere', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-330, -190, 1000); c.joue(this.entree(c)); },
      *entree(c) {
        yield* arrivee(c);
        c.vue(320, -120, 860, 0.7); yield 46;
        yield c.dit('copie:branlyx', 'T\'ES LÀ ? T\'ES LÀ ? T\'ES LÀ ?');
        c.vue(0, -190, 1300, 0.8); yield 36;
        yield c.dit('ngako', 'Même sans âme… il veut pas lâcher, ça !');
      }
    },
    // ---------------- Chapitre 6 : Bass & Go, devant la fontaine (leurs mini-jeux suivent : js/jeux-bassgo.js) ----------------
    plateau: {
      id: 'plateau', air: ['petale #b58be0', 'bulle #bff4ff', 'confetti #f06a9c'], gens: [['tiktokeur', 560, -1, 'Eux, ils font des MILLIONS de vues. Moi, j\'ai ma mère.', '>Et elle aime ?', 'Elle regarde en accéléré.']], heros: 'elsaho', depart: 330, images: ['6a', 'bassgo'],
      decor: Object.assign({ depart: 330, bouts: [['6a', 0, 1536]] }, CENTRE),
      pieces: [[700, -130], [780, -170], [860, -130]],
      peint(ctx, c) { star(ctx, c.bg, c.g.frame); },
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(420, -240, 1300); c.bg = { id: 'bassgo', x: 1330, dir: -1, pose: 'combat', t: 10 };
        c.ngako = c.passeur('ngako', 'ngako_base', 200, 1); c.tyzus = c.passeur('tyzus', 'tyzus_base', 90, 1); c.ngako.anim = c.tyzus.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('tyzus', 'Trois couloirs. TROIS. Et mon jeton est au bout d\'un seul.');
        yield c.dit('elsaho', 'Attends. Tu les entends, eux ?');
      },
      marche(c) { if (c.me.x > 940 && !c.vu.fin) { c.vu.fin = 1; c.joue(this.rencontre(c), () => c.termine(false)); } },
      *rencontre(c) {
        const b = c.bg, va = p => { b.pose = p; b.t = 0; };
        c.vue(1130, -180, 1060, 0.5); yield c.vers(1000); c.me.facing = 1; c.ngako.x = 620; c.tyzus.x = 520; yield* c.court(c.ngako, 870, 24); c.ngako.anim = ['idle', 0]; yield* c.court(c.tyzus, 735, 20); c.tyzus.anim = ['idle', 0];
        yield c.dit('go', 'T\'as TRICHÉ !');
        va('poing'); yield c.dit('bass', 'J\'ai pas triché. J\'ai gagné. C\'est pas pareil.');
        yield c.dit('elsaho', 'Euh… excusez-moi. Vous auriez pas vu passer un gars avec un masque rouge ?');
        va('parle'); yield c.dit('go', 'Oh, un arbitre ! Tu tombes bien, toi. On est à égalité.');
        yield c.dit('bass', 'Il nous manque juste un vote. Vote Bass !');
        va('combat'); yield c.dit('go', 'Non, vote Go !');
        va('poing'); yield c.dit('bass', 'Vote BASS !');
        yield c.dit('tyzus', 'Y a un jeton PERDU dans ce magasin, et eux, ils JOUENT ?!');
        va('parle'); yield c.dit('go', 'Ton gars en rouge, on l\'a vu. On te dit par où il est parti… si tu joues.');
        va('garde'); yield c.dit('bass', 'Trois petits jeux. Deux minutes.');
        yield c.dit('ngako', 'Moi, je vote pour le pull rose. C\'est pas facile à porter, le rose.');
        va('joie'); yield c.dit('elsaho', 'Et voilà, c\'était sûr.'); c.noir(1, 0.4); yield 28;
      }
    },
    // ---------------- Chapitre 6 : la galerie des masques ----------------
    masques: {
      id: 'masques', air: ['confetti #d84a5a', 'plume #f0dfae', 'confetti #f0b43a'], fonds: [['v-banc', 1862, 194], ['6-presentoir', 2525, 175]], musique: 'infiltration', gens: [['skateuse', 470, -1, 'Les masques, ils tournent la tête quand je passe.', '>Tous ?', 'Non, un seul. Il m\'a dit « là, je suis hype ».']], heros: 'elsaho', depart: 300, images: ['6b', '6-presentoir', 'v-banc', 'v-nacelle', 'v-barricade', 'v-debris'], debris: 'v-debris',
      decor: Object.assign({ depart: 300, bouts: [['6b', 0, 1536], ['6b', 0, 1536]] }, CENTRE),
      caisses: [['6-presentoir', 760, 170, 185], ['v-barricade', 1240, 316, 220, 3, 340]],
      planches: [[2040, -230, 270, 'v-nacelle', 0.32]],
      pieces: [[845, -240], [1080, -70], [1862, -115], [2120, -310], [2220, -310], [2525, -240]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(420, -230, 1300);
        c.tyzus = c.passeur('tyzus', 'tyzus_base', 170, 1); c.tyzus.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'Que des masques. Et ils nous regardent tous.');
        yield c.dit('tyzus', 'Qu\'ils regardent. Un jeton comme le mien, ça se regarde.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (x > 980) une('m1', () => c.pense('toumi', 'Ils me cherchent PARTOUT ! C\'est le meilleur cache-cache de ma vie !'));
        if (x > 1050 && !vu.casse) { c.consigne(`Casse la barricade avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0) || x > 1560) { vu.casse = 1; c.consigne(''); } }
        if (x > 1720) une('m2', () => c.pense('toumi', 'Par ici ! … Non, par là ! Haha !'));
        if (x > 2280) une('m3', () => c.pense('elsaho', 'Il s\'amuse, lui. Nous, on transpire.'));
        if (x > 2760) une('fin', () => { c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *rencontre(c) {
        const me = c.me, y = c.tyzus;
        c.vue(3010, -180, 1060, 0.5); yield c.vers(2880); me.facing = 1; yield 14;
        const a = c.passeur('toumi', 'copie_toumi', 3080, -1), b = c.passeur('toumi', 'copie_toumi', 3270, -1); a.k = b.k = 0.95; // ils sortent de la vitrine
        c.son('parry'); for (let i = 0; i < 44; i++) { a.k = b.k = 0.95 * (1 - (i + 1) / 44); a.pas++; b.pas++; yield 1; } a.anim = b.anim = ['idle', 0];
        yield c.dit('copie:toumi', 'JE SUIS TOUMI.');
        yield c.dit('copie:toumi', 'NON. JE SUIS TOUMI.');
        y.x = 2520; yield* c.court(y, 2750, 26); y.anim = ['idle', 0];
        yield c.dit('tyzus', 'Pousse-toi, Elsaho. Ils ont volé un jeton à TYZUS.');
        yield c.dit('elsaho', 'Eux, ils ont rien volé, c\'est des…');
        c.secoue(10); c.son('guard');
        yield c.dit('tyzus', 'POUSSE-TOI.');
        c.noir(1, 0.4); yield 30;
      }
    },
    // ---------------- Chapitre 6 : la poursuite ; il faut toucher Toumi trois fois ----------------
    toiles: {
      id: 'toiles', air: ['confetti #d84a5a', 'plume #f0dfae', 'confetti #f0b43a'], fonds: [['v-banc', 700, 194]], musique: 'poursuite', gens: [['marchande', 480, -1, 'Ton copain m\'a pris ma bâche pour se faire une balançoire !', '>Pardon, madame. Je vous la ramène.', 'Oh, laisse. Ça faisait longtemps que j\'avais pas rigolé.']], heros: 'elsaho', depart: 300, images: ['6a', '6b', '6d1', '6-presentoir', 'v-banc', 'v-chariots', 'v-nacelle', 'n-etal'],
      decor: Object.assign({ depart: 300, bouts: [['6b', 0, 1536], ['6a', 0, 1536], ['6b', 0, 1536]] }, CENTRE),
      caisses: [['6-presentoir', 1800, 170, 185], ['v-chariots', 2520, 214, 112, 0, 230], ['6-presentoir', 3370, 170, 185]],
      planches: [[950, -250, 250, 'v-nacelle', 0.32], [2240, -250, 230, 'n-etal'], [2785, -250, 270, 'v-nacelle', 0.32], [3740, -250, 230, 'n-etal'], [4300, -250, 270, 'v-nacelle', 0.32]],
      pieces: [[782, -115], [1885, -240], [2580, -180], [2680, -180], [3455, -240], [4435, -310]],
      perches: [[[1075, -250], [1500, 0]], [[2355, -250], [2920, -250]], [[3855, -250], [4435, -250]]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(420, -230, 1300);
        c.ngako = c.passeur('ngako', 'ngako_base', 170, 1); c.ngako.anim = ['idle', 0];
        const t = c.toumi = c.passeur('toumi', 'toumi_base', 1075, -1); t.dy = -250; t.anim = ['idle', 0]; t.cle = true;
        c.r = { zone: 0, place: 0, pose: 0, repos: 0, esquive: this.souffle(0), vol: null };
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        c.image('6d1'); yield 16; c.noir(0, 0.6); yield 40;
        yield c.dit('elsaho', 'Toumi ! Arrête de fuir ! On veut juste parler !');
        yield c.dit('toumi', 'C\'est ce qu\'on dit toujours AVANT de taper !');
        yield c.dit('ngako', 'Il a pas tort.');
        c.noir(1, 0.3); yield 22; c.image(null); c.vue(780, -260, 1420, 9); yield 10; c.noir(0, 0.35); yield 24;
        yield c.dit('toumi', 'Si tu m\'attrapes trois fois, je m\'arrête. Promis. … Ah ouais, là, je me suis hypé tout seul.');
      },
      // le nombre d'esquives avant qu'il soit essoufflé : de plus en plus
      souffle: zone => Math.max(1, zone + 1 + ({ calme: -1, normal: 0, tyran: 1 }[UT.Story.data().diff] || 0)),
      marche(c) {
        const r = c.r, t = c.toumi, me = c.me, P = this.perches; if (r.zone > 2) return;
        const part = (b, n, fuite) => { r.vol = { a: [t.x, t.dy], b, u: 0, n, fuite }; c.son('jump'); };
        c.consigne(`<i>${r.zone}/3</i> Attrape Toumi !`);
        if (r.vol) { const v = r.vol; v.u = Math.min(1, v.u + 1 / v.n); balance(t, v.a, v.b, v.u); if (v.u >= 1) { r.vol = null; r.pose = 0; } } else t.dir = me.x < t.x ? -1 : 1;
        if (!(r.vol && (r.vol.fuite || r.vol.u < 0.75)) && Math.abs(me.x - t.x) < 88 && Math.abs(me.y - t.dy) < 125) { // touché !
          r.zone++; r.place = 0; r.repos = 0; r.esquive = this.souffle(r.zone); c.son('hit'); c.secoue(8); c.g.fx.spark(t.x, t.dy - 60, '#ffd9a0', 0.7);
          if (r.zone > 2) { c.consigne(''); return c.joue(this.attrape(c), () => c.termine(false)); }
          part(P[r.zone][0], 84, true); c.pense('toumi', r.zone === 1 ? 'Ça compte pas, j\'étais pas prêt !' : 'Eh ! Doucement avec la veste !'); return;
        }
        if (r.vol) return;
        if (r.repos > 0) { // essoufflé : c'est le moment de l'attraper
          t.anim = ['crouch', 0]; if (--r.repos === 0) { r.esquive = 1; t.anim = ['idle', 0]; } return;
        }
        // il file dès qu'on s'approche, vers son autre perchoir
        if (++r.pose < 14 || Math.abs(me.x - t.x) > 300) return;
        if (r.esquive-- > 0) { r.place = 1 - r.place; part(P[r.zone][r.place], 50); return; }
        r.repos = 210; c.pense('toumi', 'Attends… deux secondes… je reprends mon souffle…');
      },
      *attrape(c) {
        const me = c.me, t = c.toumi, X = clamp(t.x + 260, 4300, 4850), a = [t.x, t.dy]; c.r.vol = null; t.toile = 0; t.anim = ['jump', 2];
        c.vue(X - 40, -180, 1100, 0.7);
        for (let i = 1; i <= 26; i++) { const u = i / 26; t.x = a[0] + (X - a[0]) * u; t.dy = a[1] * (1 - u * u); yield 1; }
        t.dy = 0; t.dir = -1; t.anim = ['idle', 0]; c.son('land'); c.secoue(8); yield c.vers(X - 260); me.facing = 1; yield 16;
        yield c.dit('elsaho', 'Trois fois. C\'est fini, Toumi. Rends le jeton.');
        yield c.dit('toumi', 'Ah non ! Si je le rends, le jeu est fini ! Et Toyran, il m\'a promis plein d\'amis pour jouer !');
        yield c.dit('elsaho', 'Un jeu ? Toumi… Toyran, il joue pas, lui.');
        t.trem = 1; c.secoue(12); c.son('parry');
        yield c.dit('', 'Sa clé se met à tourner. Dans les vitrines, ses reflets lèvent la tête.');
        const g = c.passeur('toumi', 'toumi_base', X - 130, -1), d = c.passeur('toumi', 'toumi_base', X + 150, -1); g.k = d.k = 0.95;
        for (let i = 0; i < 44; i++) { g.k = d.k = 0.95 * (1 - (i + 1) / 44); g.pas++; d.pas++; yield 1; } g.anim = d.anim = ['idle', 0];
        yield c.dit('toumi', 'Je suis Toumi. Lui aussi. Et lui aussi.');
        yield c.dit('elsaho', 'Un seul a une clé dans le dos. C\'est lui, le vrai.');
        c.noir(1, 0.4); yield 30;
      }
    },
    // ---------------- Chapitre 7 : le tunnel des joueurs ----------------
    tunnel: {
      id: 'tunnel', air: ['confetti #59b7ea', 'confetti #f6f3ea', 'ballon'], fonds: [['7-caisses', 1255, 134], ['7-casier', 2080, 247]], gens: [['supporter', 620, -1, 'Quarante ans que je viens au Vélodrome. Je l\'ai jamais entendu aussi vide.', '>Y a personne ?', 'Si. Un grand, qui rit tout seul. J\'ai monté la radio pour pas l\'entendre.', '… Il rit pas vraiment, tu sais.']], soldats: [['G', 1600, 1350, 1930], ['H', 1860, 1350, 1930]], heros: 'elsaho', depart: 400, images: ['7a', '7-casier', '7-caisses', '7-barricade', '7-debris', '7-banderole', 'soprano'], debris: '7-debris', passerelle: BANDEROLE,
      decor: Object.assign({ depart: 400, bouts: [['7a', 0, 1536], ['7a', 0, 1536]] }, STADE),
      caisses: [['7-casier', 800, 240, 109], ['7-barricade', 2370, 300, 270, 3]],
      planches: [[1420, -250, 230], [1700, -300, 230]],
      pieces: [[870, -165], [970, -165], [1255, -240], [1490, -310], [1580, -310], [1815, -360], [2080, -165], [3070, -50, 1]],
      peint(ctx, c) { star(ctx, c.so, c.g.frame); },
      dessine(ctx, c) { if (c.cri) cri(ctx, c.cri); },
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(450, -240, 1300); c.so = { id: 'soprano', x: 2960, dir: -1, pose: 'garde', t: 10 };
        c.toumi = c.passeur('toumi', 'toumi_base', 270, 1); c.tyzus = c.passeur('tyzus', 'tyzus_base', 140, 1); c.toumi.anim = c.tyzus.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'Le Vélodrome. 67 000 places, et pas un bruit.');
        yield c.dit('toumi', 'Si. Écoute.');
        yield c.dit('', 'HAHAHAHAHA !');
        yield c.dit('elsaho', 'C\'est le rire de Nasta.');
        yield c.dit('toumi', 'Non. Lui, quand il rigole, il arrive plus à s\'arrêter. Là, il fait semblant.');
        yield c.dit('elsaho', 'C\'est le détraqué, tu sais. Avec lui, on comprend jamais rien.');
        yield c.dit('toumi', 'Vous l\'appelez tous comme ça. Quelqu\'un lui a demandé si ça lui plaisait ?');
        yield c.dit('elsaho', '… Non.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (x > 1050) une('m1', () => c.pense('copie:tyzus', 'GRAND TOURNOI. DERNIER PARTICIPANT. EN APPROCHE.'));
        if (x > 1880) une('m2', () => c.pense('elsaho', 'Dernier participant ? Et ils sont où, les autres ?'));
        if (x > 2140 && !vu.casse) { c.consigne(`Casse le mur avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0) || x > 2690) { vu.casse = 1; c.consigne(''); } }
        if (x > 2700) une('sopra', () => { vu.casse = 1; c.consigne(''); c.joue(this.soprano(c)); });
        else if (!vu.sopra) c.so.dir = -1;
        if (vu.sopra && x > 3110) une('fin', () => { c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      // Soprano répétait pour son concert quand la ville s'est figée ; trois soldats arrivent : il les couche d'un cri dans le micro
      *soprano(c) {
        const me = c.me, so = c.so, g = c.g, mets = p => { so.pose = p; so.t = 0; };
        c.vue(2820, -180, 1000, 0.6); yield c.vers(2815); me.facing = 1; c.toumi.x = 2380; yield* c.court(c.toumi, 2690, 30); c.toumi.anim = ['idle', 0]; c.toumi.dir = 1;
        yield c.dit('soprano', 'Stop ! Encore un tournoi ? Moi, je suis là pour mes BALANCES !');
        yield c.dit('elsaho', 'Non, non ! Nous, on est des vrais ! … Attends. WOW. SOPRANO ?!');
        yield c.dit('toumi', 'Elsaho. Pince-moi. Y a SOPRANO dans un couloir.');
        mets('chapeau');
        yield c.dit('soprano', 'Ça va, les minots ?');
        yield c.dit('elsaho', 'Mais qu\'est-ce que tu fais là ?');
        mets('parle');
        yield c.dit('soprano', 'Je répétais pour mon concert. Je prends le micro, je dis « Marseille, faites du bruit ! »… et là, plus un bruit. Dans TOUTE la ville.');
        yield c.dit('toumi', 'Ah ouais. Dur.');
        mets('bras');
        yield c.dit('soprano', 'J\'ai cru que c\'était moi, le problème.');
        mets('parle');
        yield c.dit('soprano', 'Après, y a un masqué qui m\'a débloqué. Il m\'a dit : « Un chanteur, c\'est utile. Et ça se rebelle pas. »');
        // trois soldats arrivent dans leur dos
        const S = [['H', 2530], ['G', 2435], ['H', 2340]].map(([k, but]) => { const s = UT.Soldats.ajoute(g, k, but - 330, { a: 1900, b: 2700, dir: 1 }); s.vu = false; s.but = but; return s; });
        c.vue(2690, -180, 1080, 0.8); mets('peur');
        for (let i = 1; i <= 44; i++) { for (const s of S) { s.x = s.but - 330 + 330 * i / 44; s.pas += 0.16; s.marche = true; s.dir = 1; } if (i % 11 === 1) c.son('land'); yield 1; }
        for (const s of S) s.marche = false;
        c.toumi.dir = -1; me.facing = -1; yield 10;
        yield c.dit('toumi', 'Euh… derrière. Y en a trois. Trois GROS.');
        yield c.dit('elsaho', 'Soprano, reste derrière nous !');
        mets('garde2');
        yield c.dit('soprano', 'Non, non. Vous, baissez-vous.');
        c.pose(['crouch', 1]); c.toumi.anim = ['crouch', 1]; yield 18;
        mets('parle'); yield 8;
        yield c.dit('soprano', 'MARSEILLE ! FAITES DU BRUUUIT !');
        so.t = 0; c.cri = { x: so.x - 40, y: -88, t: 0 }; c.son('beam'); c.secoue(16);
        yield 14; if (!c.passe) g.fx.text('FAITES DU BRUIT !', 2690, -290, '#ffd23f', 54);
        for (const s of S) { UT.Soldats.assomme(s, g, -1); c.secoue(14); yield 9; }
        yield 44; c.cri = null; c.pose(null); c.toumi.anim = ['idle', 0]; yield 12;
        me.facing = 1; c.toumi.dir = 1; c.vue(2820, -180, 1000, 0.7); yield 20;
        yield c.dit('toumi', 'MES OREILLES ! … ENCORE !');
        yield c.dit('elsaho', '« Ça se rebelle pas », il a dit.');
        mets('chapeau');
        yield c.dit('soprano', 'Il m\'avait jamais vu en concert.');
        mets('bras');
        yield c.dit('soprano', 'Vous cherchez le petit avec le lait, non ? Il est venu me voir. Il m\'a demandé combien de places y a, ici.');
        yield c.dit('elsaho', 'Et t\'as dit quoi ?');
        yield c.dit('soprano', 'Soixante-sept mille. Il a souri. Il m\'a dit : « Ça en fait, du monde pour m\'écouter. »');
        yield c.dit('elsaho', '…');
        mets('parle');
        yield c.dit('soprano', 'Il a ouvert toutes les portes. Personne est venu. Moi, ça m\'est arrivé, au début. Ça fait mal.');
        yield c.dit('soprano', 'Alors allez-y, vous. Et écoutez-le. Le couloir, je m\'en occupe.');
        yield c.dit('toumi', 'On peut faire une photo ? … Après. Après, hein.');
        mets('chapeau');
        yield c.dit('soprano', 'Après.');
        yield c.dit('elsaho', 'On y va.');
        mets('bras');
      },
      *rencontre(c) {
        const me = c.me;
        c.vue(3180, -170, 1040, 0.5); yield c.vers(3200); me.facing = 1; c.so.dir = 1; c.toumi.x = 2800; yield* c.court(c.toumi, 3085, 28); c.toumi.anim = ['idle', 0];
        yield c.dit('copie:tyzus', 'BIENVENUE. AU GRAND TOURNOI. DE TOYRAN.');
        yield c.dit('elsaho', 'Y a que des copies, dans ton tournoi.');
        yield c.dit('copie:tyzus', 'CORRECT. VOUS ÊTES. LE SEUL VRAI JOUET.');
        yield* SCENES.jardins.suit(c, 3500);
      }
    },
    pelouse: {
      id: 'pelouse', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-300, -200, 1150); c.joue(this.entree(c)); },
      *entree(c) {
        yield* arrivee(c, -1150);
        c.vue(250, -170, 1200, 0.7); yield 46;
        yield c.dit('copie:banane', 'TROIS CONTRE UN. C\'EST LE RÈGLEMENT.');
        yield c.dit('copie:bena', 'NON. TOUS CONTRE TOUS. OU PAS.');
        c.vue(60, -220, 1700, 0.8); yield 36;
        yield c.dit('elsaho', 'Battez-vous entre vous, alors. J\'attends.');
      }
    },
    // ---------------- Chapitre 7 : les vestiaires de Nasta ; il pleut des briques de lait ----------------
    vestiaire: {
      id: 'vestiaire', air: ['goutte #ffffff', 'confetti #59b7ea'], heros: 'elsaho', depart: 300, images: ['7b', '7d1', '7-lait', '7-casier', '7-caisses', '7-banderole'], passerelle: BANDEROLE,
      decor: Object.assign({ depart: 300, bouts: [['7b', 0, 1536], ['7b', 0, 1536]] }, STADE),
      caisses: [['7-caisses', 1230, 130, 180], ['7-casier', 1700, 240, 109], ['7-lait', 2350, 120, 238]],
      planches: [[2030, -250, 230]],
      pieces: [[900, -70], [1295, -240], [1770, -165], [1870, -165], [2100, -310], [2190, -310], [2410, -300]],
      peint(ctx, c) { if (c.lait) LAIT.dessine(ctx, c.lait); },
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(420, -230, 1300); c.lait = []; c.tl = 0;
        c.tyzus = c.passeur('tyzus', 'tyzus_base', 170, 1); c.tyzus.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'Il a collé les bancs au plafond.');
        yield c.dit('tyzus', 'Et ça, au fond ? C\'est une piscine ?');
        yield c.dit('elsaho', 'De lait.');
        yield c.dit('tyzus', '… Je respecte.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } };
        if (x > 700) une('m1', () => { c.pense('nasta', 'HAHAHA ! Qui veut du lait ? Une brique pour toi ! Et une autre !'); c.consigne('Regarde les ombres au sol : ça tombe !'); });
        if (x > 1500) une('c', () => c.consigne(''));
        if (vu.m1 && x < 2560 && ++c.tl % 62 === 0) c.lait.push({ x: x + c.me.vx * 0.9 + (Math.random() - 0.4) * 260, t: 0 });
        LAIT.tick(c.g, c.lait); c.me.damage = 0;
        if (x > 1650) une('m2', () => c.pense('nasta', 'Vous regardez même pas ! J\'y ai passé la NUIT ! … Pourquoi personne regarde jamais ?'));
        if (x > 2240) une('m3', () => c.pense('nasta', 'Haha. … Ha. … Y a quelqu\'un ?'));
        if (x > 2800) une('fin', () => { c.consigne(''); c.lait.length = 0; c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *rencontre(c) {
        c.vue(3010, -180, 1060, 0.5); yield c.vers(2960); c.me.facing = 1; yield 14;
        yield c.dit('elsaho', 'Nasta ? C\'est moi. J\'entre.');
        c.noir(1, 0.4); yield 28; c.image('7d1'); c.musique('emotion'); c.noir(0, 0.5); yield 44;
        yield c.dit('nasta', 'ELSAHO ! T\'as vu ? J\'ai gagné le tournoi ! Contre PERSONNE ! LA PERF ! HAHAHA !');
        yield c.dit('elsaho', 'Nasta… t\'as pas de clé dans le dos. Personne te contrôle.');
        yield c.dit('nasta', 'Non ! C\'est moi qui ai choisi ! C\'est encore PLUS drôle, non ?');
        yield c.dit('elsaho', 'Choisi quoi ?');
        yield c.dit('nasta', '… Attrape la brique ! HAHAHA !');
        c.noir(1, 0.4); yield 30; c.image(null);
      }
    },
    // ---------------- Chapitre 8 : le marché de Noailles, entre le métro et la Canebière ----------------
    noailles: {
      id: 'noailles', air: ['feuille #5fbf5a', 'petale #e8892f', 'petale #d8452f'], fonds: [['n-sacs', 2060, 154], ['n-tapis', 2700, 196], ['n-tonneau', 770, 101]], gens: [['marchande', 600, -1, 'La menthe, un euro ! Sauf pour les rats en métal. Eux, ils me doivent déjà douze bottes.', '>Et le contrôleur, il est passé ?', 'Il m\'a mis une amende. Parce que je vends DEBOUT.']], iduna: [3130, -1], soldats: [['r', 1200, 1080, 1320], ['k', 1740, 1600, 1930], ['r', 1860, 1600, 1930], ['K', 2330, 2150, 2560], ['r', 2480, 2150, 2560]], habitants: [[4, 1150, 1], [1, 2560, -1]], heros: 'elsaho', depart: 400, images: ['noailles', 'n-tonneau', 'n-cageots', 'n-sacs', 'n-charrette', 'n-tapis', 'n-etal'],
      aides: { k: ['yac6', 'Une amende, à pied ? Il exagère. Renvoie-lui son papier !'], r: ['nasta', 'Il t\'aime bien, ce rat. Tape-le quand même !'] },
      decor: { lieu: 'canebiere', nom: 'Marché de Noailles', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.9, depart: 400, bouts: [['noailles', 0, 1536], ['noailles', 0, 1536, true]] },
      caisses: [['n-cageots', 914, 124, 112], ['n-charrette', 1290, 206, 122, 0, 250, -22]],
      planches: [[1610, -290, 270, 'n-etal'], [2230, -250, 235, 'n-etal']],
      pieces: [[975, -180], [1120, -200], [1200, -200], [1400, -200], [1700, -350], [1790, -350], [2055, -160], [2300, -310], [2390, -310], [2900, -50]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(450, -240, 1300);
        c.nasta = c.passeur('nasta', 'nasta_base', 270, 1); c.yac = c.passeur('yac6', 'yac6_base', 140, 1); c.nasta.anim = c.yac.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'Le marché de Noailles. D\'habitude, on peut même pas marcher, ici.');
        yield c.dit('yac6', 'Ça sent les épices. Enfin autre chose qu\'Elsaho.');
        yield c.dit('nasta', 'Y a des rats avec une clé dans le dos. C\'est normal, ou c\'est moi ?');
        yield c.dit('elsaho', 'Pour une fois, c\'est pas toi.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } };
        if (x > 1960) une('m1', () => c.pense('nasta', 'Des olives gratuites ! … Quoi ? Y a personne à la caisse.'));
        if (x > 2860) une('fin', () => c.joue(this.sortie(c), () => c.termine(false)));
      },
      *sortie(c) {
        c.vue(3060, -170, 1040, 0.5); yield c.vers(2990); c.me.facing = 1; c.nasta.x = 2600; yield* c.court(c.nasta, 2860, 26); c.nasta.anim = ['idle', 0];
        yield c.dit('nasta', 'J\'ai pris des olives. Elles sont figées, ça croque. La perf.');
        yield* discours(c, [
          ['iduna', 'MES SŒURS DE NOAILLES ! IDUNA VOUS OUVRE LES BRAS !', 'mega'],
          ['elsaho', 'Oh non… Pas encore elle !'],
          ['nasta', 'Elle est folle, cette femme. Et pour une fois, c\'est pas moi ! … T\'en veux une ?'],
          ['iduna', 'AL\'AYR ROY\'LAN !', 'micro']
        ]);
        yield c.dit('elsaho', 'Avance, Nasta. Le Crous est au bout de la rue.');
        c.idu.dir = 1; yield* SCENES.jardins.suit(c, 3500);
      }
    },
    // ---------------- Chapitre 7 : le long de l'Huveaune, de La Valentine au Vélodrome ----------------
    huveaune: {
      id: 'huveaune', air: ['platane #a9c14a', 'platane #d9a83c', 'goutte #9fe3f2'], fonds: [['h-barque', 155, 236], ['h-rocher', 1316, 196], ['h-buches', 2880, 182]], gens: [['supporter', 640, -1, 'Un sanglier en métal m\'a mangé mon sandwich. Avec le papier.', '>Il est parti par où ?', 'Tout droit. Il connaît que ça, tout droit. S\'il gratte, saute, et laisse-le se manger le mur !']], film: 'parrot', filmTard: true, soldats: [['r', 1130, 1030, 1215], ['s', 1880, 1430, 2030], ['v', 2380, 2300, 2540], ['S', 2660, 2300, 2770]], heros: 'elsaho', depart: 400, images: ['huveaune', 'huveaune-2', 'h-tronc', 'h-rocher', 'h-barque', 'h-muret', 'h-buches', 'h-ponton'],
      aides: { s: ['tyzus', 'Il est sonné ! Maintenant ! FRAPPE !'], r: ['toumi', 'T\'as un truc accroché. Un truc avec des dents.'] },
      decor: { lieu: 'velodrome', nom: 'Les bords de l\'Huveaune', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.9, depart: 400, bouts: [['huveaune', 0, 1536], ['huveaune-2', 0, 1536]] },
      caisses: [['h-tronc', 820, 196, 76, 0, 212], ['h-muret', 2060, 200, 104, 0, 244, 12]],
      planches: [[1580, -140, 300, 'h-ponton', 0.27]],
      pieces: [[915, -140], [1315, -160], [1630, -200], [1730, -230], [1830, -200], [2150, -170], [2380, -200], [2500, -230], [2880, -145]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(450, -240, 1300);
        c.toumi = c.passeur('toumi', 'toumi_base', 270, 1); c.tyzus = c.passeur('tyzus', 'tyzus_base', 140, 1); c.toumi.anim = c.tyzus.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'On suit l\'Huveaune, et on arrive au Vélodrome.');
        yield c.dit('tyzus', 'Une rivière ? À Marseille ?');
        yield c.dit('toumi', 'Personne la remarque. Elle passe derrière, sans faire de bruit.');
        yield c.dit('elsaho', '… On parle toujours de la rivière, là ?');
        yield c.dit('toumi', 'Avance.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } };
        if (x > 1300) une('m1', () => c.pense('toumi', 'Un sanglier. En métal. Quand il gratte, SAUTE !'));
        if (x > 3000) une('fin', () => c.joue(this.sortie(c), () => c.termine(false)));
      },
      *sortie(c) {
        c.vue(3060, -170, 1040, 0.5); yield c.vers(3110); c.me.facing = 1; c.tyzus.x = 2600; yield* c.court(c.tyzus, 2990, 34); c.tyzus.anim = ['idle', 0];
        yield c.dit('tyzus', 'Les projecteurs du stade. Ils sont allumés.');
        yield c.dit('elsaho', 'Alors quelqu\'un nous attend.');
        yield c.dit('elsaho', 'Mon téléphone vibre. C\'est Branlyx.');
        yield c.dit('toumi', 'Laisse. Il est juste derrière nous.');
        yield* c.film(); c.musique('rues'); // Parrot attrape Branlyx
        yield c.dit('elsaho', '« Les gars, je suis déjà arrivé. Un perroquet géant m\'a déposé. C\'est mon pote, maintenant. »');
        yield c.dit('toumi', 'Un perroquet GÉANT ?! Ah ouais, là, il m\'a hypé !');
        yield c.dit('tyzus', 'Cherche pas. C\'est Branlyx.');
        yield* SCENES.jardins.suit(c, 3500);
      }
    },
    // ---------------- Finale : la gare Saint-Charles, tout seul ----------------
    stcharles: {
      id: 'stcharles', air: ['ticket #f3d98a', 'papier'], gens: [['wattman', 1400, 1, 'Un train. Tu sais ce que j\'en pense, moi, des trains ?', '>Qu\'ils sont en retard ?', 'Toujours. … Et tes copains à toi, ils arrivent quand ?', '>… Je sais pas.']], soldats: [['k', 1010, 780, 1200], ['r', 640, 380, 760], ['G', 480, 330, 760]], heros: 'elsaho', depart: 1560, images: ['saint-charles'], larg: 1340,
      aides: { k: ['elsaho', 'J\'avais un ticket, en plus. Pour une fois.'], r: ['elsaho', 'Lâche ! LÂCHE !'] },
      decor: { lieu: 'garde', nom: 'Gare Saint-Charles', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.88, depart: 1560, bouts: [['saint-charles', 0, 1536]] },
      pieces: [[1240, -190], [840, -190], [740, -190], [200, -60]],
      debut(c) { c.me.facing = -1; c.noir(1, 0); c.vue(1300, -230, 1240); c.joue(this.ouverture(c)); },
      *ouverture(c) {
        yield 16; c.noir(0, 1.1); yield 60;
        yield c.dit('elsaho', 'Gare Saint-Charles. J\'étais le seul dans le train.');
        c.cam.haut = 1; c.vue(520, -560, 1000, 0.4); yield 110;
        yield c.dit('elsaho', 'Notre-Dame de la Garde. Juste en face. Elle m\'a jamais paru aussi loin.');
        c.cam.haut = 0; c.vue(1300, -230, 1240, 0.8); yield 40;
      },
      marche(c) { c.consigne('Descends vers le Vieux-Port'); if (c.me.x < 190) { c.consigne(''); c.joue(this.sortie(c), () => c.termine(false)); } },
      *sortie(c) {
        c.vue(400, -200, 1100, 0.6); yield c.vers(170); c.me.facing = -1; yield 12;
        yield c.dit('elsaho', 'Cent quatre marches. D\'habitude, je les monte en courant. Avec du retard.');
        c.son('land'); c.noir(1, 0.5); yield 34;
      }
    },
    // ---------------- Chapitre 9 : le tournage d'Ibtissam, au Vieux-Port ----------------
    // le temps est arrêté : le soleil ne finit jamais de se coucher
    tournage: {
      id: 'tournage', air: ['plume', 'papier'], soldats: [['h', 760, 640, 930], ['g', 1230, 1100, 1450], ['c', 1410, 1290, 1470]], heros: 'elsaho', depart: 360, images: ['vieux-port', 'ibtissem', 'hassan', 'aicha'], larg: 1340,
      decor: { lieu: 'canebiere', nom: 'Le Vieux-Port', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.88, depart: 360, bouts: [['vieux-port', 0, 1536]] },
      pieces: [[560, -190], [1010, -250], [1380, -190]],
      peint(ctx, c) {
        star(ctx, c.ha, c.g.frame); star(ctx, c.ib, c.g.frame); if (c.ai) star(ctx, c.ai, c.g.frame); const n = c.nuage; if (!n) return; n.t++;
        n.qui.forEach((p, i) => { // on voit dépasser l'un, puis l'autre
          const a = Math.floor(n.t / 11) + i * 2, q = a * 2.4; p.x = n.x + Math.cos(q) * 92; p.dy = -Math.abs(Math.sin(q)) * 58 - 4; p.dir = Math.cos(q) < 0 ? 1 : -1; p.anim = [['heavy', 0], ['hurt', 0], ['light', 1], ['air', 0]][a % 4];
        });
      },
      dessine(ctx, c) { if (c.nuage) nuage(ctx, c.nuage.x, c.nuage.t); },
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(480, -230, 1240);
        c.ib = { x: 1010, dir: -1, pose: 'peur', t: 0 }; c.ha = { id: 'hassan', x: 1580, dir: -1, pose: 'parle', t: 10, fige: true };
        c.nasta = c.passeur('nasta', 'nasta_base', 240, 1); c.yac = c.passeur('yac6', 'yac6_base', 130, 1); c.nasta.anim = c.yac.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('nasta', 'Le tram, c\'est de l\'autre côté. Pourquoi on descend au port ?');
        yield c.dit('elsaho', 'Branlyx m\'a écrit. « URGENCE VIEUX-PORT. VENEZ PAS. »');
        yield c.dit('nasta', 'Venez… PAS ?');
        yield c.dit('elsaho', 'C\'est ça qui m\'inquiète.');
        c.vue(1010, -190, 980, 0.6); c.son('jump'); yield 40;
        yield c.dit('ibtissem', 'Eh oh ! Y a quelqu\'un ?! Eux, là, ils sont PAS dans le scénario !');
        c.vue(480, -230, 1240, 0.8); yield 24;
      },
      marche(c) {
        const n = UT.Soldats.vivants(c.g), ib = c.ib; ib.dir = c.me.x < ib.x ? -1 : 1;
        if (n) { c.consigne('Dégage le plateau : <b>' + n + '</b> soldat' + (n > 1 ? 's' : '')); c.calme = 0; return; }
        if (++c.calme > 40 && c.me.grounded && !c.vu.fin) { c.vu.fin = 1; c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); }
      },
      *rencontre(c) {
        const me = c.me, ib = c.ib, ha = c.ha, g = c.g, mets = (p, d) => { ib.pose = p; ib.t = 0; if (d) ib.dir = d; };
        c.vue(940, -180, 1000, 0.6); mets('peur', -1); yield c.vers(900); me.facing = 1; yield 14;
        yield c.dit('elsaho', 'C\'est bon, y en a plus. Ça va ?');
        yield c.dit('ibtissem', 'DERRIÈRE TOI !');
        // un dernier soldat arrive dans son dos : elle passe devant et lui met un coup de sac
        const s = UT.Soldats.ajoute(g, 'h', 420, { a: 200, b: 1500, dir: 1 }); s.vu = false; me.facing = -1;
        for (let i = 1; i <= 34; i++) { s.x = 420 + 270 * i / 34; s.pas += 0.16; s.marche = true; s.dir = 1; yield 1; }
        s.marche = false; mets('garde', -1); for (let i = 1; i <= 8; i++) { ib.x = 1010 - 205 * i / 8; yield 1; }
        c.pose(['crouch', 1]); mets('sac', -1); if (!c.passe) g.fx.text('BIM !', 700, -190, '#ffd23f'); c.secoue(12); UT.Soldats.assomme(s, g, -1); yield 46;
        c.pose(null); mets('garde', -1); yield 16;
        for (let i = 1; i <= 20; i++) { ib.x = 805 + 235 * i / 20; ib.dir = 1; yield 1; } mets('parle', -1); me.facing = 1;
        yield* c.court(c.nasta, 770, 30); c.nasta.anim = ['idle', 0]; yield* c.court(c.yac, 660, 26); c.yac.anim = ['idle', 0];
        yield c.dit('elsaho', 'WOW ! Avec un SAC ?!');
        yield c.dit('nasta', 'Un coup de sac. La perf.');
        yield c.dit('ibtissem', 'Il pèse quatre kilos. J\'ai toute ma vie dedans.');
        yield c.dit('ibtissem', 'Moi, c\'est Ibtissam. Je suis pas d\'ici, je suis venue tourner une série avec Hassan. On dit « moteur »… et toute la ville se fige.');
        yield c.dit('elsaho', 'Et Hassan, il est où ?');
        mets('parle', 1);
        c.vue(1470, -180, 960, 0.6); yield 34;
        yield c.dit('ibtissem', 'Là. Il a crié « MOTEUR », et depuis, plus rien.');
        yield c.dit('nasta', 'Il joue bien, franchement.');
        c.vue(940, -180, 1000, 0.7); yield 24;
        mets('parle', -1);
        yield c.dit('nasta', 'T\'as une clé dans le dos, au fait.');
        yield c.dit('ibtissem', 'Ah, ça ? Je croyais que c\'était le costume.');
        yield c.dit('elsaho', 'C\'est Toyran. Il a figé toute la ville, et il a débloqué que ceux qu\'il trouvait utiles et pas rebelles.');
        mets('garde', -1); c.secoue(6);
        yield c.dit('ibtissem', 'PAS REBELLE ? MOI ?!');
        yield c.dit('nasta', 'Il a pas vu le sac.');
        mets('parle', 1);
        yield c.dit('ibtissem', 'Attends… Hassan, il l\'a laissé figé. Donc Hassan, il est plus rebelle que MOI ?!');
        mets('parle', -1);
        // les trois arrivent en courant
        const b = c.passeur('branlyx', 'branlyx_base', 1800, -1), u = c.passeur('mtn', 'mtn_base', 1900, -1), m = c.passeur('yohan', 'yohan_base', 2000, -1);
        c.vue(1080, -180, 1180, 0.6); mets('garde', 1); for (let i = 1; i <= 54; i++) { b.x = 1800 - 640 * i / 54; u.x = 1900 - 625 * i / 54; m.x = 2000 - 610 * i / 54; for (const p of [b, u, m]) p.pas++; if (i % 10 === 1) c.son('land'); yield 1; }
        b.anim = u.anim = m.anim = ['idle', 0]; mets('parle', 1);
        const place = [1160, 1275, 1390], stop = poses => { c.nuage = null; [b, u, m].forEach((p, i) => { p.x = place[i]; p.dy = 0; p.dir = i ? -1 : 1; p.anim = [poses[i][1], 0]; }); };
        const bagarre = function* (n) { c.nuage = { x: 1275, t: 0, qui: [b, u, m] }; for (let i = 0; i < n; i++) { if (i % 17 === 4 && !c.passe) { c.son('hit'); c.secoue(6); if (i % 34 === 4) g.fx.text(['PAF !', 'AÏE !', 'BIM !', 'OUILLE !'][(i / 34 | 0) % 4], 1275 + Math.sin(i) * 90, -200, '#ffd23f'); } yield 1; } };
        yield c.dit('branlyx', 'STOP ! Je l\'ai vue le premier ! J\'ai même écrit à Elsaho !');
        yield c.dit('elsaho', 'T\'as écrit « Venez PAS ».');
        yield c.dit('branlyx', 'ET VOUS ÊTES VENUS !');
        yield c.dit('mtn', 'Écartez-vous. Le King of Pigeons, pour vous servir. TK me l\'a appris, au port : dans la vie, il faut savoir piloter.');
        yield c.dit('nasta', 'Tu pilotes QUOI, toi ?');
        yield c.dit('mtn', 'Des pigeons. Trois cents.');
        yield c.dit('yohan', 'Salut. Moi, je peux mettre une lucarne d\'ici.');
        yield c.dit('nasta', 'Attends… Manox est À L\'HEURE ?!');
        yield c.dit('yohan', 'J\'ai couru. On n\'en parle pas.');
        // le malentendu du Milky
        yield c.dit('ibtissem', 'Ça donne soif, de vous écouter.');
        mets('parle', -1); yield 16; yield c.vers(835); me.facing = 1; yield* c.court(c.nasta, 945, 22); c.nasta.anim = ['idle', 0]; yield 10;
        yield c.dit('nasta', 'Je peux goûter ton Milky ?');
        mets('garde', -1); c.secoue(6); yield 22;
        yield c.dit('ibtissem', 'ÇA VA PAS ?!');
        mets('sac', -1); c.son('hit'); c.son('ko'); c.secoue(16); if (!c.passe) { g.fx.spark(970, -80, '#ffd23f', 0.7); g.fx.text('BAM !', 945, -200, '#ffd23f'); }
        c.nasta.dir = 1; c.nasta.anim = ['hurt', 0]; for (let i = 1; i <= 26; i++) { c.nasta.x = 945 - 175 * i / 26; c.nasta.dy = -Math.sin(i / 26 * Math.PI) * 130; yield 1; }
        c.nasta.dy = 0; c.nasta.anim = ['ko', 5]; c.son('land'); c.secoue(8); if (!c.passe) g.fx.dust(770, 0, -1, 1.4); yield 12; yield c.vers(900); me.facing = 1; yield 14; mets('garde', -1);
        yield c.dit('ibtissem', 'Grand malade !');
        yield c.dit('branlyx', 'T\'es malade, toi ! … Excusez-le, madame. Il sait pas ce qu\'il dit. C\'est juste un fucking toy.');
        yield c.dit('nasta', 'Mais… je parlais du LAIT…');
        yield c.dit('elsaho', 'Et voilà, c\'était sûr.');
        c.nasta.anim = ['idle', 0]; mets('parle', 1); yield 14;
        yield c.dit('branlyx', 'C\'est la plus belle du Toyverse. C\'est scientifique. Et moi, j\'ai une voiture.');
        yield c.dit('nasta', 'Au mécano.');
        yield c.dit('branlyx', 'MERCI, fucking dog.');
        yield c.dit('mtn', 'De toute façon, elle regardait ma couronne.');
        yield c.dit('yohan', 'Elle regardait l\'heure. Parce que MOI, j\'y étais.');
        yield c.dit('branlyx', 'T\'es à l\'heure UNE fois dans ta vie, et tu te vantes ?!');
        yield c.dit('yohan', 'Répète un peu ? JE VAIS TE FIMBU !');
        // Manox arme son coup, Branlyx se baisse… et c'est Unity qui prend
        for (let i = 1; i <= 12; i++) { m.x = 1390 - 45 * i / 12; m.anim = ['heavy', 0]; yield 1; }
        b.anim = ['crouch', 0]; m.anim = ['heavy', 1]; u.anim = ['hurt', 0]; c.son('hit'); c.secoue(14); if (!c.passe) { g.fx.spark(u.x + 20, -80, '#ffd23f', 0.6); g.fx.text('PAF !', u.x, -190, '#ffd23f'); } yield 34;
        yield c.dit('mtn', 'MA COURONNE !');
        yield* bagarre(120);
        yield c.dit('elsaho', 'On devrait pas les séparer ?');
        yield c.dit('nasta', 'Attends, attends. Je mets dix pièces sur Manox.');
        yield c.dit('yac6', 'Moi, sur les pigeons.');
        mets('peur', 1); yield 14;
        yield c.dit('ibtissem', 'Ne vous disputez pas pour moi, les garçons, s\'il vous plaît !');
        stop([['branlyx', 'hurt'], ['mtn', 'crouch'], ['yohan', 'heavy']]); mets('lunettes', 1); yield 24;
        yield c.dit('ibtissem', 'Vous êtes adorables. Mais non merci.');
        b.anim = u.anim = m.anim = ['hurt', 0]; if (!c.passe) UT.Audio.play('victory', 1); yield 20;
        yield c.dit('', 'Trois cœurs cassés. D\'un seul coup.');
        b.anim = u.anim = m.anim = ['idle', 0]; mets('parle', 1);
        yield c.dit('branlyx', '… Elle a dit « adorables ». Et elle ME regardait.');
        yield c.dit('yohan', 'ELLE ME REGARDAIT MOI !');
        yield* bagarre(80);
        c.son('fart'); c.secoue(12); if (!c.passe) for (let i = 0; i < 4; i++) g.fx.dust(660 + (i - 1.5) * 18, 0, 0, 1);
        yield c.dit('', 'PROOOOUT.');
        ha.fige = false; ha.pose = 'peur'; ha.t = 0; c.son('parry'); c.vue(1330, -180, 1240, 0.9); yield 26;
        yield c.dit('hassan', 'C\'EST QUI ?! C\'EST QUI QUI A FAIT ÇA ?!');
        yield c.dit('', 'Dans son dos, la clé est repartie toute seule. À cause de l\'odeur.');
        yield c.dit('yac6', 'C\'est Elsaho.');
        yield c.dit('elsaho', 'PAS DEVANT ELLE, YAC !');
        yield c.dit('hassan', 'Et eux, là… ils font QUOI ?');
        yield c.dit('ibtissem', 'Ils se battent pour moi. J\'ai déjà dit non.');
        // Hassan remet de l'ordre
        ha.pose = 'garde'; ha.t = 0; for (let i = 1; i <= 26; i++) { ha.x = 1580 - 50 * i / 26; yield 1; } c.vue(1180, -180, 1240, 0.9); c.secoue(10); c.son('parry');
        stop([['branlyx', 'crouch'], ['mtn', 'hurt'], ['yohan', 'light']]); yield 16;
        yield c.dit('hassan', 'OH, LES GARS ! Vous croyez que je rigole avec vous ?!');
        for (const p of [b, u, m]) { p.anim = ['idle', 0]; p.dir = 1; } ha.pose = 'clin'; ha.t = 0; yield 10;
        yield c.dit('hassan', 'Le prochain qui fait le fou, je lui ramène les mecs du Bloc. Et là, ça va pas rigoler. OK ?');
        yield c.dit('branlyx', 'OK.');
        yield c.dit('yohan', 'OK.');
        yield c.dit('mtn', 'Un roi ne reçoit d\'ordres de per… OK.');
        c.nasta.anim = c.yac.anim = ['taunt', 0]; mets('paix', 1); ha.pose = 'bras'; ha.t = 0; c.son('laugh'); if (!c.passe) g.fx.text('HAHAHA !', 715, -190, '#ffd23f');
        for (let i = 1; i <= 54; i++) { c.nasta.dy = -Math.abs(Math.sin(i / 54 * Math.PI * 4)) * 16; c.yac.dy = -Math.abs(Math.sin(i / 54 * Math.PI * 3)) * 16; yield 1; } c.nasta.dy = c.yac.dy = 0;
        yield c.dit('nasta', 'Trois cents pigeons. Et il dit OK.');
        c.nasta.anim = c.yac.anim = ['idle', 0]; mets('parle', 1); for (const p of [b, u, m]) p.dir = -1;
        yield c.dit('ibtissem', 'Bon. Il me manque trois poteaux, pour le décor. On bouge pas, on parle pas.');
        yield c.dit('elsaho', 'Branlyx, ne PAS parler ? Bon courage.');
        yield 60;
        yield c.dit('branlyx', '… On a le droit de respirer ?');
        ha.pose = 'garde'; ha.t = 0;
        yield c.dit('hassan', 'NON.');
        ha.pose = 'clin'; ha.t = 0; mets('parle', -1);
        yield c.dit('hassan', 'Hassan le Bloc. D\'habitude, je tourne en bas des tours. Et celui qui m\'a réveillé… merci. Ça pue, mais merci.');
        yield c.dit('nasta', 'Yac, faut que tu pètes sur toute la ville.');
        yield c.dit('yac6', 'QUOI ?! Mais c\'est PAS MOI, mon gars !');
        mets('paix', -1);
        yield c.dit('ibtissem', 'Celle-là, on la garde au montage.');
        ha.pose = 'bras'; ha.t = 0;
        yield c.dit('hassan', 'L\'image, oui. L\'odeur, on coupe.');
        yield* this.aicha(c, mets, [b, u, m]);
        yield c.dit('elsaho', 'Bon. Nous, on a un tram. Les poteaux, vous nous rejoignez ?');
        yield c.dit('mtn', 'Un roi ne quitte pas un plateau avant la fin. … On arrive.');
        mets('parle', -1);
        yield c.dit('ibtissem', 'Elsaho, c\'est ça ? Répare-moi ce monde. Je te garde un rôle.');
        yield c.dit('elsaho', 'Lequel ?');
        mets('paix', -1);
        yield c.dit('ibtissem', 'Le gentil. J\'en trouvais pas.');
        yield 20; c.noir(1, 0.6); yield 40;
      },
      // Aïcha revient sur le plateau : sa grande réplique, puis Dadil la reconnaît
      *aicha(c, mets, poteaux) {
        const ha = c.ha, g = c.g, ai = c.ai = { id: 'aicha', x: 1980, dir: -1, pose: 'singe', t: 0 }, A = (p, d) => { ai.pose = p; ai.t = 0; if (d) ai.dir = d; }, H = (p, d) => { ha.pose = p; ha.t = 0; if (d) ha.dir = d; };
        yield c.dit('aicha', 'HASSAAAN !');
        H('peur', 1); mets('parle', 1); c.vue(1500, -180, 1000, 0.6); for (let i = 1; i <= 40; i++) { ai.x = 1980 - 300 * i / 40; if (i % 9 === 1) c.son('land'); yield 1; }
        A('parle'); H('parle', 1); yield 10;
        yield c.dit('hassan', 'Aïcha ! T\'étais OÙ ?');
        yield c.dit('aicha', 'Partie chercher de l\'aide ! T\'étais bloqué en plein « MOTEUR », la bouche ouverte !');
        yield c.dit('elsaho', 'Mais… et toi, t\'étais pas figée ?');
        A('salut'); if (!c.passe) c.son('laugh');
        yield c.dit('aicha', 'Si ! C\'est lui qui m\'a réveillée. Il a tourné ma clé à l\'envers, pour jouer.');
        yield c.dit('yac6', 'OH LE TOB ! Le SINGE a trouvé tout seul ?!');
        yield c.dit('nasta', 'Nous, on a dû tomber sur la tête, pour comprendre le truc.');
        H('garde', 1);
        yield c.dit('hassan', 'Bon. Puisque t\'es là, on la tourne, la grande scène. Les poteaux, reculez, vous êtes dans le champ !');
        for (let i = 1; i <= 24; i++) { poteaux.forEach((p, j) => { const x = [1160, 1275, 1390][j]; p.x = x + ([1128, 1206, 1284][j] - x) * i / 24; }); yield 1; }
        yield c.dit('hassan', 'Silence… et… MOTEUR !');
        // la scène de la série
        c.vue(1590, -150, 720, 1.1); A('peur'); yield 50;
        yield c.dit('hassan', 'Cette fois, j\'y vais tout seul. Je veux que personne tombe à cause de moi.');
        A('singe'); yield 26;
        yield c.dit('aicha', 'Hassan. Si tu tombes, on tombe TOUS.');
        yield 66;
        yield c.dit('nasta', '… Ça, c\'est du jeu. LA PERF.');
        yield c.dit('yac6', 'J\'ai un truc dans l\'œil, mon gars. C\'est la mer.');
        H('parle', 1); yield c.dit('hassan', 'C\'était pas dans le texte, ça.');
        A('parle'); yield c.dit('aicha', 'Non. Ça, c\'était pour toi.');
        yield 24;
        // Dadil arrive de l'autre bout du port
        c.secoue(14); c.son('parry'); A('peur'); H('peur', -1);
        yield c.dit('dadil', 'MA OUKHTY, J\'ARRIIIIVE !');
        const d = c.passeur('dadil', 'dadil_base', 300, 1), ba = c.passeur('banane', 'banane_base', 90, 1); c.vue(1180, -200, 1240, 0.5);
        for (let i = 1; i <= 62; i++) { d.x = 300 + 1258 * i / 62; ba.x = 90 + 1276 * Math.max(0, i - 6) / 56; ha.x = 1530 - 70 * Math.max(0, i - 40) / 22; ai.x = 1680 + 14 * i / 62; d.pas++; ba.pas++; if (i % 8 === 1) c.son('land'); yield 1; }
        d.anim = ba.anim = ['idle', 0]; if (!c.passe) g.fx.dust(1558, 0, 1, 1.4); c.vue(1500, -180, 1000, 0.6); yield 16;
        yield c.dit('banane', 'DADIL ! Tu vas pas RECOMMENCER ?!');
        yield c.dit('dadil', 'C\'EST ELLE ! C\'EST LA MEUF DU MÉTRO ! JE TE JURE !');
        yield c.dit('banane', '… Oh le toy. C\'est le singe. C\'est VRAIMENT elle.');
        A('parle');
        yield c.dit('aicha', 'Attends… C\'est toi qui as crié « MA OUKHTY, J\'ARRIVE » ?! Toute la rame s\'est retournée !');
        yield c.dit('dadil', 'OUI ! ET J\'AI FINI AU TERMINUS ! ET LA MUSIQUE, DANS TON CASQUE, ELLE ÉTAIT TROP BIEN !');
        yield c.dit('aicha', 'Mais… j\'avais pas de casque.');
        A('salut'); c.son('voix_chanson', { vite: 1.6 }); // le même air, avec une voix de singe
        yield c.dit('aicha', 'C\'est LUI qui chantait.');
        c.secoue(8); ba.anim = ['hurt', 0]; yield 20;
        yield c.dit('banane', 'Tu m\'as rendu fou une journée ENTIÈRE… avec la chanson d\'un SINGE ?!');
        ba.anim = ['idle', 0];
        yield c.dit('dadil', '… ELLE EST BIEN QUAND MÊME ! ET TOI, MA OUKHTY, T\'ES LIBRE CE SOIR ?');
        A('bras');
        yield c.dit('aicha', 'Oukhty, ça veut dire « ma sœur ». Donc t\'es mon frère. C\'est réglé !');
        d.anim = ['hurt', 0]; if (!c.passe) UT.Audio.play('victory', 1); yield 24;
        yield c.dit('branlyx', 'HAHAHA ! Il s\'est recalé TOUT SEUL !');
        H('poing', -1); yield c.dit('hassan', 'LE POTEAU, IL PARLE PAS !');
        yield c.dit('branlyx', '… Pardon.');
        d.anim = ['idle', 0]; H('garde', 1);
        yield c.dit('dadil', 'MAIS JE CRIE PAS SUR ELLE ! C\'EST MA VOIX, ESPÈCE DE FION !');
        A('lance', -1); yield 8; c.son('hit'); c.secoue(10); if (!c.passe) { g.fx.spark(d.x + 10, -90, '#ffd23f', 0.6); g.fx.text('OUH OUH AH AH !', d.x, -215, '#ffd23f'); } d.dir = 1; d.anim = ['hurt', 0]; yield 46;
        yield c.dit('aicha', 'Il aime pas quand on crie.');
        d.anim = ['crouch', 0]; A('salut'); yield 12;
        yield c.dit('dadil', '… ok. j\'ai compris. désolé, monsieur le singe.');
        yield c.dit('banane', 'Attends. Il a CHUCHOTÉ ? En dix ans, j\'y suis JAMAIS arrivé !');
        yield c.dit('banane', 'Madame, votre singe… vous le prêtez ?');
        H('clin', -1);
        yield c.dit('hassan', 'Toi, le petit bruyant : quatrième poteau.');
        d.anim = ['idle', 0]; H('garde', -1); mets('parle', -1); c.vue(1180, -180, 1240, 0.7); yield 26;
      }
    },
    // ---------------- Finale : le Vieux-Port, au coucher du soleil ----------------
    vieuxport: {
      id: 'vieuxport', air: ['plume', 'petale #f6e27a'], iduna: [1675, -1], soldats: [['v', 900, 760, 1040], ['H', 1240, 1000, 1480]], habitants: [[8, 330, 1]], heros: 'elsaho', depart: 200, images: ['vieux-port', 'aicha'], larg: 1340,
      gens: [['marchande', 600, -1, 'Tiens, prends. De la menthe. C\'est cadeau.', '>J\'ai pas d\'argent sur moi.', 'J\'ai dit cadeau. T\'as la tête de quelqu\'un qui a rien mangé.'], ['ibtissem', 1095, -1, 'Tiens, le gentil ! T\'es tout seul ? Et mes trois poteaux ?', '>On s\'est disputés.', 'Dans ma série, à ce moment-là, ils reviennent. Toujours.'],
        ['aicha', 1530, -1, 'Tu montes là-haut tout seul ? Même le singe trouve que c\'est une mauvaise idée.', '>Je veux que personne tombe à cause de moi.', 'Hassan aussi, il disait ça. Tu te rappelles ce que je lui ai répondu ?', '>… « Si tu tombes, on tombe tous. »', 'Voilà. Alors tombe pas.']],
      decor: { lieu: 'garde', nom: 'Le Vieux-Port', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.88, depart: 200, bouts: [['vieux-port', 0, 1536]] },
      pieces: [[780, -190], [900, -230], [1020, -190], [1600, -60]],
      debut(c) { c.me.facing = 1; c.noir(1, 0); c.vue(420, -230, 1240); c.joue(this.ouverture(c)); },
      *ouverture(c) {
        yield 16; c.noir(0, 1); yield 60;
        yield c.dit('elsaho', 'Le Vieux-Port. Les bateaux bougent même plus.');
        yield c.dit('elsaho', 'D\'habitude, y a toujours un pote qui m\'attend ici.');
      },
      marche(c) { c.consigne('Traverse le Vieux-Port'); if (c.me.x > 1570) { c.consigne(''); c.joue(this.sortie(c), () => c.termine(false)); } },
      *sortie(c) {
        c.vue(1480, -230, 1100, 0.6); yield c.vers(1545); c.me.facing = 1; yield 40;
        yield* discours(c, [
          ['iduna', 'MES SŒURS DU VIEUX-PORT ! IDUNA VOUS ATTEND !', 'mega'],
          ['elsaho', 'Oh non. Même ici.'],
          ['iduna', '… Personne ? Toujours personne ?', 'parle'],
          ['elsaho', 'Elle est folle, cette femme.']
        ]);
        yield c.dit('elsaho', 'Allez. Maintenant, ça monte.');
        c.son('land'); c.noir(1, 0.5); yield 34;
      }
    },
    // ---------------- Chapitre 8 : la grande avenue, vide ----------------
    avenue: {
      id: 'avenue', air: ['platane #a9c14a', 'platane #d9a83c', 'serviette'], fonds: [['b-jardiniere', 1284, 172], ['b-chaises', 2011, 90]], soldats: [['H', 1580, 1410, 1910], ['C', 1870, 1410, 1910], ['v', 2270, 2180, 2370]], habitants: [[6, 760, 1], [7, 1420, -1], [5, 2180, -1]], gens: [['voisine', 545, -1, 'Encore toi ? Regarde mon café. Il est toujours chaud. Depuis MARDI.', '>C\'est pratique, non ?', 'J\'ai jamais eu aussi peur d\'un café.'], ['tiktokeur', 1138, -1, 'TOI ! On fait une collab ? J\'ai douze abonnés ! … Onze. Ma mère est partie.', '>Je suis un peu pressé, là.', 'C\'est exactement ce qu\'elle a dit.']], heros: 'elsaho', depart: 400, images: ['8a-suite', '8a', '8-table', 'b-jardiniere', 'b-chaises', 'b-pergola', '8-barricade', '8-debris'], debris: '8-debris',
      decor: Object.assign({ depart: 400, bouts: [['8a', 0, 1536], ['8a-suite', 0, 1536, true]] }, CANEBIERE),
      caisses: [['8-table', 820, 250, 88], ['8-barricade', 2380, 320, 250, 3]],
      planches: [[1490, -240, 290, 'b-pergola', 0.04]],
      pieces: [[890, -145], [1000, -145], [1284, -195], [1560, -305], [1635, -305], [1710, -305], [2011, -205], [2770, -50, 1]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(450, -240, 1300);
        c.nasta = c.passeur('nasta', 'nasta_base', 270, 1); c.yac = c.passeur('yac6', 'yac6_base', 140, 1); c.nasta.anim = c.yac.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'La Canebière. La plus grande rue de Marseille. Et on entendrait une mouche voler.');
        yield c.dit('nasta', 'Même les mouches sont figées. J\'ai vérifié.');
        yield c.dit('elsaho', 'Ça va, toi ?');
        yield c.dit('nasta', 'Ça dépend des minutes. Là, ça va.');
        yield c.dit('yac6', 'J\'ai faim. On avance.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (x > 660) une('serveur', () => c.pense('nasta', 'Elle a même pas renversé le café. Respect.'));
        if (x > 1060) une('m1', () => c.pense('nasta', 'Des terrasses vides, un samedi. Ça, c\'est vraiment la fin du monde.'));
        if (x > 1850) une('m2', () => c.pense('yac6', 'Vous sentez ça ? … C\'est Elsaho.'));
        if (x > 2140 && !vu.casse) { c.consigne(`Casse la barricade avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0) || x > 2720) { vu.casse = 1; c.consigne(''); } }
        if (x > 2860) une('fin', () => { c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *rencontre(c) {
        const me = c.me;
        c.vue(3060, -170, 1040, 0.5); yield c.vers(2990); me.facing = 1; c.nasta.x = 2600; yield* c.court(c.nasta, 2860, 26); c.nasta.anim = ['idle', 0];
        yield c.dit('copie:yohan', 'CROUS. FERMÉ. VOUS ÊTES. EN RETARD.');
        yield c.dit('elsaho', 'Même en copie, il parle de retard.');
        yield c.dit('nasta', 'C\'est presque rassurant.');
        yield* SCENES.jardins.suit(c, 3500);
      }
    },
    terrasse: {
      id: 'terrasse', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-300, -200, 1150); c.joue(this.entree(c)); },
      *entree(c) {
        yield* arrivee(c);
        c.vue(300, -150, 1000, 0.7); yield 46;
        yield c.dit('copie:yac6', 'ACCÈS REFUSÉ. MON GARS.');
        c.vue(0, -190, 1300, 0.8); yield 36;
        yield c.dit('elsaho', 'Le vrai aurait déjà pété. Nasta, avec moi !');
      }
    },
    // ---------------- Chapitre 8 : le Crous ; Dadil lance des chariots ----------------
    crous: {
      id: 'crous', air: ['serviette', 'papier'], fonds: [['b-poubelle', 88, 128]], gens: [['marchande', 470, -1, 'Celui qui crie, il a mis tous mes légumes dans la friteuse.', '>Même la menthe ?', 'SURTOUT la menthe.']], heros: 'elsaho', depart: 260, images: ['8b-suite', '8b', '8d1', 'aubin', 'b-table', 'b-poubelle', 'b-rayonnage', '8-chariot', '8-plateaux'],
      decor: Object.assign({ depart: 260, bouts: [['8b', 0, 1536], ['8b-suite', 0, 1536, true]] }, CANEBIERE),
      caisses: [['b-table', 640, 240, 94, 0, 256]], planches: [[1280, -240, 235, 'b-rayonnage', 0.03], [1980, -240, 235, 'b-rayonnage', 0.03]],
      pieces: [[710, -145], [820, -145], [1350, -300], [1440, -300], [1720, -170], [2050, -300], [2140, -300]],
      peint(ctx, c) { // Aubin est là depuis le début, figé
        cle(ctx, 2480, -92, 0.8, Math.PI, 0); pose(ctx, 'socle', 2530, 2, 104); pnj(ctx, 'aubin', 2530, -34, 1, 0); if (c.ch) CHARIOT.dessine(ctx, c.ch);
      },
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(400, -230, 1300); c.ch = []; c.tc = 60;
        c.nasta = c.passeur('nasta', 'nasta_base', 130, 1); c.nasta.anim = ['idle', 0]; c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'WOW ! Pourquoi il y a des frites… dans les AIRS ?');
        yield c.dit('nasta', 'Le temps s\'est arrêté en plein service. Elles sont fraîches, tu crois ?');
        yield c.dit('elsaho', 'N\'y pense même pas.');
        yield c.dit('dadil', 'QUI EST LÀ ?! C\'est MA cantine, espèces de fions !');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (x > 940) une('m1', () => { c.pense('dadil', 'Attention au chariot ! … Ah non, en fait, fais PAS attention !'); c.consigne(`Saute par-dessus les chariots avec <b>${T('jump')}</b>`); });
        if (vu.m1 && x < 2620 && ++c.tc % 105 === 0) { c.ch.push({ x: Math.min(c.me.x + 1050, 3620), v: -11, vus: [] }); UT.Audio.play('klaxon'); }
        CHARIOT.tick(c.g, c.ch, Math.max(1010, x - 1300), 4000); c.me.damage = 0;
        if (x > 1600) une('m2', () => { c.consigne(''); c.pense('banane', 'Dadil, lâche ces chariots ! Tu me fous la HONTE !'); });
        if (x > 2360) une('m3', () => c.pense('elsaho', 'C\'est qui, lui ? Il a l\'air calme, au moins.'));
        if (x > 2820) une('fin', () => { c.consigne(''); c.ch.length = 0; c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *rencontre(c) {
        c.vue(3010, -180, 1060, 0.5); yield c.vers(2960); c.me.facing = 1; yield 14;
        c.noir(1, 0.4); yield 28; c.image('8d1'); c.noir(0, 0.5); yield 44;
        yield c.dit('banane', 'T\'en as pas marre de manger de la merde ? C\'est quoi, ce bloc de earth, encore ?');
        yield c.dit('dadil', 'Franchement, t\'abuses. Faut manger un peu de légumes, des trucs comme ça.');
        yield c.dit('banane', 'Des LÉGUMES ? Où ça, des légumes ?!');
        yield c.dit('dadil', 'BAH LÀ ! La frite, c\'est une PATATE ! Vas-y, goûte ! Goûte ! GOÛTE, espèce de fion !');
        yield c.dit('banane', 'Oh le toy… Ça BOUGE, Dadil.');
        yield c.dit('elsaho', 'Tout est figé, et vous, vous arrivez ENCORE à vous embrouiller ?');
        yield c.dit('banane', 'C\'est LUI ! Déjà à l\'école, il me rendait fou. Demande-lui, pour le métro. Vas-y, demande-lui.');
        yield c.dit('dadil', 'OH ÇA VA, LE MÉTRO ! C\'ÉTAIT UNE FOIS !');
        yield c.dit('banane', 'Mais arrête de CRIER !');
        yield c.dit('dadil', 'JE CRIE PAS ! C\'EST MA VOIX !');
        yield c.dit('banane', 'Tu vois ? C\'est ça, TOUTE LA JOURNÉE.');
        c.tremble(); c.secoue(12); c.son('parry');
        yield c.dit('', 'Derrière leurs chaises, deux clés se mettent à tourner.');
        yield c.dit('dadil', 'PERSONNE QUITTE LA TABLE AVANT D\'AVOIR FINI !');
        yield c.dit('elsaho', 'Dehors, tous les deux. Vous allez tout casser.');
        c.noir(1, 0.4); yield 30; c.image(null);
      }
    },
    // ---------------- Chapitre 8 : le souvenir commence dans le métro (Dadil change de métro pour une meuf) ----------------
    correspondance: {
      id: 'correspondance', heros: 'banane', depart: 700, images: ['metro-station', 'aicha', '8d5'], larg: 1240,
      decor: { lieu: 'velodrome', nom: 'Saint-Charles', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.8, depart: 700, bouts: [['metro-station', 0, 1536]] },
      peint(ctx, c) { // la fille du métro, c'est Aïcha : elle parle à son singe et ne voit personne
        const f = c.fille, i = f && pret('aicha'); if (!i) return;
        const p = GENS.aicha.metro, k = GENS.aicha.k * 0.96 * (1 - 0.3 * f.k), y = -118 * f.k, s = f.pas ? Math.abs(Math.sin(f.pas * 0.2)) * 7 : 0;
        ctx.save(); ctx.globalAlpha = Math.min(1, (1 - f.k) * 4); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(f.x, y + 3, 40 * (1 - 0.3 * f.k), 7, 0, 0, TAU); ctx.fill();
        ctx.translate(f.x, y + 6 - s); ctx.scale(f.dir * k, k); ctx.drawImage(i, p[0], p[1], p[2], p[3], -p[4], -p[5], p[2], p[3]); ctx.restore();
      },
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(800, -220, 1180);
        c.dadil = c.passeur('dadil', 'dadil_base', 880, -1); c.dadil.anim = ['idle', 0]; c.fille = null; c.joue(this.raconte(c), () => c.termine(false));
      },
      *raconte(c) {
        const d = c.dadil, porte = QUAI(410);
        yield 16; yield c.dit('banane', 'Tu veux savoir ? Je te raconte. C\'était un matin, avant les cours.');
        c.noir(0, 1); yield 56;
        yield c.dit('dadil', 'ET LÀ, LE PROF IL ME DIT… IL ME DIT…');
        const f = c.fille = { x: 1500, dir: -1, k: 0, pas: 1 }, va = (x, n) => { const x0 = f.x; let i = 0; return () => { i++; f.x = x0 + (x - x0) * i / n; f.pas++; return i >= n; }; };
        yield va(1060, 62); d.dir = 1; yield va(porte, 74); f.pas = 0; d.dir = -1; yield 10;
        { let i = 0; yield () => { f.k = ++i / 40; f.pas += 0.8; return i >= 40; }; } c.fille = null;
        yield c.dit('banane', 'Il te dit quoi ?');
        yield c.dit('dadil', '… T\'AS VU LA MEUF ?!');
        yield c.dit('banane', 'J\'ai surtout vu le SINGE.');
        yield c.dit('dadil', 'QUEL SINGE ?!');
        yield c.dit('banane', '… Laisse tomber. Et ça, c\'est pas notre métro, Dadil. Le nôtre, il est en face.');
        yield c.dit('dadil', 'BAH MAINTENANT, SI !');
        c.vue(QUAI(480), -200, 1100, 0.6); d.anim = null; yield* c.court(d, porte, 32); c.noir(1, 0.2); yield 14; c.passeurs.splice(c.passeurs.indexOf(d), 1); c.me.facing = -1; c.image('8d5'); c.noir(0, 0.3); c.son('jump'); yield 40;
        yield c.dit('dadil', 'MA OUKHTY, J\'ARRIIIIVE !');
        yield c.dit('banane', 'Dadil ? … DADIL ! ON A COURS DANS DIX MINUTES !');
        c.noir(1, 0.3); yield 20; c.image(null); c.noir(0, 0.4); c.son('klaxon'); yield 30;
        yield c.dit('', 'Les portes se ferment.');
        yield c.dit('banane', 'Oh le toy… Il a changé de métro. Pour une meuf. Mais c\'est une DINGUERIE.');
        c.noir(1, 0.5); yield 34;
      }
    },
    // ---------------- Chapitre 8 : un souvenir, on joue Banane à l'école Sully ----------------
    sully: {
      id: 'sully', air: ['avion #f6f3ea', 'avion #cfe6f5'], airVivant: true, fonds: [['s-livres', 96, 124], ['s-chaises', 215, 84]], gens: [['pion', 720, -1, 'Vous deux ! On court pas dans les couloirs !', '>Monsieur, c\'est lui. Il chante depuis huit heures.', 'Je sais. Je l\'ai dans la tête aussi.']], heros: 'banane', depart: 320, images: ['8f', '8d2', '8d6', 'aubin', 's-livres', 's-chaises', 's-tables', 's-cartables', 's-casier', 's-plinth'],
      decor: Object.assign({ depart: 320, bouts: [['8f', 0, 1536], ['8f', 0, 1536, true]] }, CANEBIERE, { nom: 'L\'école Sully', sol: 0.84, fondu: 0.72 }),
      caisses: [['s-tables', 900, 200, 102, 0, 210], ['s-cartables', 1415, 140, 84, 0, 176], ['s-casier', 1900, 236, 78, 0, 246], ['s-plinth', 2380, 156, 98, 0, 170]],
      pieces: [[1000, -165], [1485, -185], [1970, -150], [2070, -150], [2458, -170]], arrets: [760, 1300, 1780, 2280, 2900],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(460, -230, 1300);
        const d = c.dadil = c.passeur('dadil', 'dadil_base', 520, 1); d.anim = ['idle', 0]; c.et = -1; c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; yield c.dit('', 'L\'école Sully. Dadil arrive avec deux heures de retard.');
        c.noir(0, 1.2); yield 60;
        yield c.dit('banane', 'Alors ? Tu lui as parlé, au moins ?');
        yield c.dit('dadil', 'NON ! ELLE EST DESCENDUE À LA STATION D\'APRÈS !');
        yield c.dit('banane', 'Et toi ?');
        yield c.dit('dadil', 'MOI, J\'AI FINI À GÈZE.');
        yield c.dit('banane', 'Au TERMINUS ? T\'es un grand malade.');
        yield c.dit('dadil', 'MAIS Y AVAIT UNE MUSIQUE DANS SON CASQUE ! ELLE EST TROP BIEN ! J\'AI MIS MES PAROLES DESSUS ! ÉCOUTE, ÉCOUTE !');
        this.chante(c); yield c.dit('dadil', CHANSON[0]);
      },
      chante(c) { if (!c.chant && !c.passe) { c.chant = true; c.son('voix_chanson', BOUCLE); } }, // une seule fois : jamais coupée ni relancée par un appui
      *maths(c) { // Dadil chante debout sur la table
        c.noir(1, 0.3); yield 20; c.image('8d6'); c.noir(0, 0.4); yield 34;
        yield c.dit('', '10 h. En maths.');
        yield c.dit('dadil', CHANSON[1]);
        yield c.dit('banane', 'Descends de la table. Et c\'est quoi, ces paroles ?');
        yield c.dit('dadil', 'T\'ABUSES ! C\'EST LA FOIS OÙ J\'AI POCKET UNITY, CE FION, AU FOOT EN SALLE !');
        yield c.dit('banane', 'Il t\'a mis quatre buts, Dadil.');
        yield c.dit('dadil', 'ATTENDS, C\'EST LE REFRAIN !');
        const p = yield* UT.MiniJeux.chante(c); if (p !== null) { c.chant = true; yield c.dit('banane', p >= 60 ? 'ARRÊTE ! … Le pire, c\'est que maintenant, je l\'ai dans la tête.' : 'En plus, tu chantes à côté du rythme !'); } // js/mini-jeux.js
        c.noir(1, 0.3); yield 20; c.image(null); c.noir(0, 0.4); yield 14;
      },
      marche(c) { // Dadil court devant et s'arrête pour parler
        const x = c.me.x, vu = c.vu, d = c.dadil, A = this.arrets, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } };
        if (c.et < 0) c.et = 0; this.chante(c); // même si on a passé l'ouverture
        if (d.x < A[c.et]) {
          d.x += Math.min(10.5, A[c.et] - d.x); d.dir = 1; d.pas++; d.anim = null;
          if (!d.saut && c.caisses.some(k => k.x + k.w > d.x && k.x - d.x < 130)) d.saut = 40;
          if (d.saut > 0) { d.saut--; d.dy = -210 * Math.sin(d.saut / 40 * Math.PI); d.anim = d.saut ? ['jump', 2] : null; }
        } else { d.dy = 0; d.saut = 0; d.anim = ['idle', 0]; d.dir = x < d.x ? -1 : 1; if (x > d.x - 250 && c.et < A.length - 1) c.et++; }
        if (x > 1130) une('m2', () => c.joue(this.maths(c)));
        if (x > 1620) une('m3', () => { c.consigne('<b>Midi</b> À la cantine'); c.pense('dadil', CHANSON[2]); });
        if (x > 2200) une('m4', () => { c.consigne('<b>16 h</b> Toujours pas fini'); c.pense('banane', 'Il a pas arrêté. En maths. À la cantine. AUX TOILETTES, frère.'); });
        if (x > 2640) une('fin', () => { c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *rencontre(c) {
        const d = c.dadil; d.x = Math.max(d.x, 2700); d.dy = 0; c.vue(2850, -180, 1080, 0.5); yield* c.court(d, 2960, 20); d.dir = -1; d.anim = ['idle', 0]; yield c.vers(2740); c.me.facing = 1; yield 14;
        yield c.dit('dadil', CHANSON[0]);
        yield c.dit('banane', 'TU ME RENDS FOU, FRÈRE ! TU VEUX PAS T\'ARRÊTER ?!');
        yield c.dit('dadil', '… Ok. C\'est bon. J\'arrête.');
        UT.Audio.volVoix(0.3); yield 46;
        UT.Audio.volVoix(1); yield c.dit('dadil', CHANSON[3]);
        c.secoue(8); yield c.dit('banane', 'DADIIIIIL !');
        UT.Audio.play('voix_'); // Aubin arrive : la chanson s'arrête net
        const a = c.passeur('aubin', '', 3420, -1); c.vue(2960, -180, 1160, 0.5); yield* c.court(a, 3110, 40); a.anim = ['idle', 0];
        yield c.dit('aubin', 'Qu\'est-ce qu\'il se passe, ENCORE ?');
        c.noir(1, 0.4); yield 28; c.image('8d2'); c.noir(0, 0.5); yield 44;
        yield c.dit('dadil', 'C\'EST LUI ! IL AIME PAS LA MUSIQUE !');
        yield c.dit('banane', 'C\'est LUI ! Il chante la MÊME CHANSON depuis ce matin ! Pour une meuf qu\'il a vue TROIS MINUTES !');
        yield c.dit('aubin', 'Stop, stop, stop. Réglez ça ici. Et si ça part trop loin, je vous sépare.');
        c.noir(1, 0.4); yield 30; c.image(null);
      }
    },
    // ---------------- Chapitre 9 : la rue du Lombard Café, un écran noir, puis la petite place trop normale ----------------
    lombard: {
      id: 'lombard', air: ['petale #f08aa8', 'feuille #e8b23c', 'feuille #9ac04a'], fonds: [['p-canape', 167, 232]], gens: [['wattman', 540, -1, 'J\'ai fini à pied. Un quart d\'heure de retard. Le premier de ma vie.', '>Et ça fait quoi ?', 'Franchement ? C\'est agréable.']], soldats: [['G', 1330, 1130, 1500], ['V', 1420, 1130, 1500]], habitants: [[3, 690, 1], [2, 1600, -1]], heros: 'elsaho', depart: 400, images: ['pomme-rue', '9-voiture', 'p-canape', 'c-echafaudage'],
      decor: Object.assign({ depart: 400, bouts: [['pomme-rue', 0, 1536]] }, PLACE),
      caisses: [['9-voiture', 820, 290, 138]],
      planches: [[1190, -210, 300, 'c-echafaudage', 0.35]],
      pieces: [[900, -195], [1020, -195], [1290, -275], [1390, -275], [1570, -170]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(450, -240, 1300);
        c.nasta = c.passeur('nasta', 'nasta_base', 270, 1); c.yac = c.passeur('yac6', 'yac6_base', 140, 1); c.nasta.anim = c.yac.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('nasta', 'C\'est ça, l\'adresse du jeton ? Une rue avec un café ?');
        yield c.dit('yac6', 'C\'est trop calme. Même moi, j\'ose pas.');
        yield c.dit('nasta', 'T\'oses pas quoi ?');
        yield c.dit('yac6', '… Rien, mon gars.');
        yield c.dit('elsaho', 'Venez. C\'est au bout, après la camionnette blanche.');
        yield c.dit('nasta', 'Quelle camionnette ?');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } };
        if (x > 760) une('m1', () => c.pense('tkn', 'Doucement avec la grise ! C\'est la même que la mienne.'));
        if (x > 1630) une('fin', () => c.joue(this.part(c), () => c.termine(false)));
      },
      *part(c) { yield* SCENES.jardins.suit(c, 1900); }
    },
    pomme: {
      id: 'pomme', air: ['petale #f08aa8', 'feuille #e8b23c', 'feuille #9ac04a'], fonds: [['p-verre', 420, 118]], soldats: [['H', 600, 500, 730], ['C', 690, 500, 730]], heros: 'elsaho', depart: 300, images: ['9a', 'p-verre', '9-mur', '9-debris'], debris: '9-debris',
      decor: Object.assign({ depart: 300, bouts: [['9a', 0, 1536]] }, PLACE),
      caisses: [['9-mur', 780, 320, 292, 3]],
      pieces: [[420, -190], [560, -170], [660, -170], [1190, -50, 1]],
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(400, -240, 1300);
        c.nasta = c.passeur('nasta', 'nasta_base', 180, 1); c.yac = c.passeur('yac6', 'yac6_base', 80, 1); c.nasta.anim = c.yac.anim = ['idle', 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('nasta', '… Ah. CETTE camionnette.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (x > 420) une('m2', () => c.pense('elsaho', 'La camionnette… Comment je savais qu\'elle était là ?'));
        if (x > 600 && !vu.casse) { c.consigne(`Casse le mur de voitures avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0) || x > 1110) { vu.casse = 1; c.consigne(''); } }
        if (x > 1260) une('fin', () => { c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *rencontre(c) {
        const me = c.me;
        c.vue(1440, -170, 1040, 0.5); yield c.vers(1370); me.facing = 1; c.yac.x = 980; yield* c.court(c.yac, 1240, 26); c.yac.anim = ['idle', 0];
        yield c.dit('copie:ngako', 'ZONE D\'ORIGINE. LE MONDE. A COMMENCÉ. ICI.');
        yield c.dit('yac6', 'Le monde a commencé à LA POMME ?');
        yield c.dit('copie:tkn', 'CRÉATEUR. IDENTIFIÉ. À TROIS MÈTRES.');
        yield c.dit('elsaho', 'Créateur de quoi ?');
        yield* SCENES.jardins.suit(c, 1900);
      }
    },
    parking: {
      id: 'parking', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-300, -200, 1150); c.joue(this.entree(c)); },
      *entree(c) {
        yield* arrivee(c);
        c.vue(300, -150, 1000, 0.7); yield 46;
        yield c.dit('copie:tkn', 'LE CRÉATEUR. DOIT ÊTRE. LIVRÉ.');
        c.vue(0, -190, 1300, 0.8); yield 36;
        yield c.dit('yac6', 'Personne livre personne. Je suis là.');
      }
    },
    // ---------------- Chapitre 9 : Toyran descend de sa colline ----------------
    apparition: {
      id: 'apparition', arene: true,
      debut(c) { const L = c.g.fighters; c.toy = L[L.length - 1]; c.toy.cache = true; c.noir(1, 0); c.vue(-260, -190, 1250); c.joue(this.entree(c)); },
      *entree(c) {
        const g = c.g, T = c.toy, x = T.x;
        yield 14; c.noir(0, 0.6); yield 50;
        yield c.dit('nasta', 'Pourquoi il fait froid, d\'un coup ?');
        c.vue(x - 160, -180, 1000, 0.6);
        for (let i = 0; i < 6; i++) { c.son('drum', i % 2); c.secoue(3 + i * 2); if (!c.passe) g.fx.ring(x, -60, '#3fe6d2', 60 + i * 14); yield 22 - i * 2; }
        T.cache = false; c.son('special'); c.secoue(24); if (!c.passe) { g.flash = 10; g.fx.burst(x, -65, '#3fe6d2', 2); g.fx.dust(x, 0, 0, 2); }
        c.vue(x - 40, -120, 640, 0.35); yield 70;
        yield c.dit('toyran', 'Vous m\'avez brisé dans vos rues. Maintenant, vous obéirez sur mon plateau.');
        c.vue(0, -200, 1650, 0.8); yield 40;
        yield c.dit('yac6', 'On est trois. Il est tout seul.');
        yield c.dit('toyran', 'J\'ai l\'habitude.');
      }
    },
    // ---------------- Chapitre 9 : la place abîmée ; les écrans géants montrent les souvenirs d'Elsaho ----------------
    ecrans: {
      id: 'ecrans', air: ['rouage #c8963e', 'papier', 'feuille #e8b23c'], film: 'elsaho', filmTard: true, heros: 'elsaho', depart: 300, images: ['9b-suite', '9b', '9-engrenage', 'p-scooter', 'p-remorque', 'p-pneus', 'p-camionnette'], toyran: true,
      decor: Object.assign({ depart: 300, bouts: [['9b', 0, 1536], ['9b-suite', 0, 1536, true]] }, PLACE),
      caisses: [['p-scooter', 560, 150, 66, 0, 190], ['9-engrenage', 1120, 200, 178], ['p-remorque', 1690, 210, 104, 0, 290, -32], ['p-pneus', 2230, 92, 112, 0, 98], ['p-camionnette', 3100, 318, 172, 0, 360, -4]],
      pieces: [[1220, -240], [1740, -170], [1850, -170], [2276, -180]],
      quoi: ['toyran', 'code', 'T\'es là ?', '1 message|non lu'],
      peint(ctx, c) { c.ec.forEach((k, i) => { if (k > 0) ecran(ctx, ECRANS[i], this.quoi[i], k, c.g.frame); }); },
      debut(c) {
        c.me.facing = 1; c.noir(1, 0); c.vue(420, -240, 1400); c.ec = [0, 0, 0, 0];
        c.joue(this.ouverture(c));
      },
      *ouverture(c) {
        yield 16; c.noir(0, 1.2); yield 70;
        yield c.dit('nasta', 'On te suit de loin. Vas-y.');
        yield c.dit('elsaho', 'Suis les écrans, il a dit…');
      },
      // un écran s'allume : la caméra monte, on écoute, puis on repart
      *souvenir(c, i, lignes) {
        const q = ECRANS[i]; c.cam.haut = 1; c.vue((q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2 + 60, 820, 0.7);
        c.son('beam'); for (let k = 1; k <= 24; k++) { c.ec[i] = k / 24; yield 1; } yield 26;
        for (const [w, t] of lignes) yield c.dit(w, t);
        c.cam.haut = 0;
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, sol = c.me.grounded;
        if (x > 800 && sol) une('e0', () => c.joue(this.souvenir(c, 0, [
          ['toyran', 'Il était une fois un développeur. Ses potes étaient éparpillés, et ça le rendait triste.'],
          ['toyran', 'Alors il leur a construit un monde. Un endroit où tout le monde pourrait se retrouver.']
        ])));
        if (x > 1350 && sol) une('e1', () => c.joue(this.souvenir(c, 1, [
          ['elsaho', 'C\'est… c\'est ma façon d\'écrire.'],
          ['toyran', 'Le Toyverse. Un refuge, avec le nom de chaque pote dedans. J\'ai cherché le mien. Longtemps.']
        ])));
        if (x > 1990 && sol) une('e2', () => c.joue(this.souvenir(c, 2, [
          ['toyran', 'Un soir, ça n\'allait pas du tout. Je venais de perdre le seul endroit où j\'étais bien. Alors j\'ai écrit à quelqu\'un.'],
          ['elsaho', 'Non…']
        ])));
        if (x > 2500 && sol) une('e3', () => c.joue(this.souvenir(c, 3, [
          ['toyran', 'Regarde bien. Il est toujours là. Même pas ouvert.'],
          ['elsaho', '…']
        ])));
        if (x > 2760 && vu.e3) une('fin', () => c.joue(this.verite(c), () => c.termine(false)));
      },
      *verite(c) {
        const me = c.me, g = c.g, T = c.passeur('toyran', 'toyran_base', 3260, -1); T.anim = ['idle', 0]; T.haut = 1; T.dy = -172; T.k = 1;
        c.vue(3000, -215, 1066, 0.5); yield c.vers(2900); me.facing = 1; yield 10;
        T.k = 0; c.son('special'); c.secoue(16); if (!c.passe) { g.flash = 7; g.fx.burst(3260, -300, '#3fe6d2', 1.6); } yield 40;
        const A = [['mtn', 2590], ['nasta', 2510], ['dadil', 2430]].map(([id, x], i) => { const p = c.passeur(id, id + '_base', 2200 - i * 90, 1); p.but = x; return p; });
        c.vue(2830, -230, 1300, 0.5);
        for (let i = 1; i <= 34; i++) { for (const p of A) { p.x += (p.but - p.x) / (35 - i); p.pas++; } if (i % 12 === 1) c.son('land'); yield 1; }
        for (const p of A) p.anim = ['idle', 0];
        yield c.dit('mtn', 'Elsaho ! Recule ! C\'est un piège !');
        yield c.dit('toyran', 'Pas de piège. Juste une question. Dis-leur qui a créé ce monde.');
        me.facing = -1; yield 40;
        yield c.dit('elsaho', '… C\'est moi.');
        c.secoue(8); c.son('parry');
        yield c.dit('', 'Personne ne bouge. Même le vent s\'est arrêté.');
        yield c.dit('nasta', 'Le Toyverse… c\'est TOI ?');
        yield c.dit('toyran', 'Tu as dit à Nasta : « Demain, on sera là aussi. » J\'écoutais. C\'était très beau.');
        yield c.dit('toyran', 'Moi, ce demain, je l\'ai attendu longtemps.');
        yield* c.film(); c.musique('emotion'); // « Les chroniques d'Elsaho »
        me.facing = 1; yield 20;
        yield c.dit('elsaho', 'Je l\'ai vu, ton message. Je me suis dit : je répondrai demain. Et j\'ai oublié.');
        yield c.dit('elsaho', 'Après, j\'ai eu honte. Alors j\'ai plus rien dit du tout.');
        yield c.dit('toyran', '… Toute cette magie que je t\'ai volée. Toutes ces clés. Et la vérité est aussi petite que ça.');
        yield c.dit('toyran', 'Je rentre là-haut. Venez, s\'il reste quelqu\'un pour venir.');
        c.son('special'); c.secoue(14); if (!c.passe) { g.flash = 7; g.fx.burst(3260, -300, '#3fe6d2', 1.6); } T.k = 1; yield 46;
        const u = A[0]; me.facing = -1; c.vue(2760, -190, 1000, 0.6); yield* c.court(u, 2720, 14); u.anim = ['idle', 0];
        yield c.dit('mtn', 'J\'ai perdu ma couronne et mon premier pigeon dans TON monde. Et tu le SAVAIS ?');
        yield c.dit('elsaho', 'Non ! Les clés, c\'est lui. Mais la porte par où il est entré… c\'est moi qui l\'ai laissée ouverte.');
        yield c.dit('mtn', 'Un roi qui cache la vérité à son peuple. Je connais. J\'ai fait pareil. En garde.');
      }
    },
    // ---------------- Finale : la montée vers Notre-Dame de la Garde ----------------
    montee: {
      id: 'montee', air: ['petale #f08aa8', 'rouage #d9a83c'], fonds: [['10-engrenage', 1425, 195]], soldats: [['H', 1200, 1020, 1300], ['G', 1760, 1550, 2060], ['C', 2010, 1550, 2060], ['V', 2330, 2240, 2430]], heros: 'elsaho', depart: 400, images: ['10a-suite', '10a', '10d1', '10-engrenage', '10-coffre', '10-porte', '10-debris', '10-plat'], debris: '10-debris', passerelle: PLAT, toyran: true,
      decor: Object.assign({ depart: 400, bouts: [['10a-suite', 0, 1536], ['10a', 0, 1536]] }, GARDE),
      caisses: [['10-coffre', 820, 170, 130], ['10-porte', 2440, 230, 314, 3]],
      planches: [[1020, -250, 220], [1640, -290, 220], [1890, -230, 200]],
      pieces: [[905, -190], [1080, -310], [1180, -310], [1425, -260], [1700, -350], [1800, -350], [2175, -190], [2800, -50, 1]],
      debut(c) { c.me.facing = 1; c.noir(1, 0); c.vue(450, -240, 1300); c.joue(this.ouverture(c)); },
      *ouverture(c) {
        yield 16; c.noir(0, 1.2); yield 60; c.cam.haut = 1; c.vue(900, -460, 1300, 0.3); yield 130;
        yield c.dit('elsaho', 'Notre-Dame de la Garde. D\'habitude, on voit la statue de partout. Aujourd\'hui, c\'est elle qui me regarde.');
        c.cam.haut = 0; c.vue(450, -230, 1300, 0.7); yield 50;
        yield c.dit('elsaho', 'Tout seul. C\'est mieux comme ça.');
        yield c.dit('elsaho', '… Non. C\'est pas mieux. C\'est juste plus facile.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (x > 1000) une('m1', () => c.pense('toyran', 'Compte les marches. Moi, je les ai comptées tous les soirs.'));
        if (x > 1640) une('m2', () => { UT.Audio.play('fart'); c.pense('', 'Prout.'); });
        if (x > 1860) une('m3', () => c.pense('elsaho', '… Y a quelqu\'un ?'));
        if (x > 2200 && !vu.casse) { c.consigne(`Casse la porte avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0) || x > 2760) { vu.casse = 1; c.consigne(''); } }
        if (x > 2860) une('fin', () => { c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *rencontre(c) {
        const me = c.me;
        c.vue(3060, -170, 1040, 0.5); yield c.vers(2990); me.facing = 1; yield 16;
        // derrière lui, deux ombres traversent et se cachent
        const a = c.passeur('nasta', 'nasta_base', 2400, 1), b = c.passeur('yac6', 'yac6_base', 2310, 1); c.vue(2760, -190, 1100, 0.7);
        for (let i = 0; i < 26; i++) { a.x += 11; b.x += 11; a.pas++; b.pas++; yield 1; } a.anim = b.anim = ['crouch', 0]; yield 20;
        yield c.dit('yac6', 'Tu crois qu\'il nous a vus ?');
        yield c.dit('nasta', 'Vu, non. Entendu, oui. T\'as PÉTÉ, Yac.');
        yield c.dit('yac6', 'QUOI ?!');
        me.facing = -1; c.son('parry'); yield 10;
        a.dir = b.dir = -1; a.anim = b.anim = null; for (let i = 0; i < 34; i++) { a.x -= 14; b.x -= 14; a.pas++; b.pas++; yield 1; } c.passeurs.length = 0; yield 16;
        yield c.dit('elsaho', 'J\'entends des voix. Super.');
        me.facing = 1; c.vue(3060, -170, 1040, 0.8); yield 40;
        c.noir(1, 0.4); yield 28; c.image('10d1'); c.noir(0, 0.7); c.son('special'); yield 60;
        yield c.dit('toyran', 'Bonsoir, Créateur. Tu as mis longtemps à trouver l\'adresse.');
        yield c.dit('elsaho', 'Je l\'avais. J\'ai juste jamais osé venir.');
        yield c.dit('toyran', 'Alors entre. Si mes gardes le veulent bien.');
        c.noir(1, 0.4); yield 30; c.image(null);
      }
    },
    parvis: {
      id: 'parvis', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-300, -200, 1150); c.joue(this.entree(c)); },
      *entree(c) {
        yield* arrivee(c);
        c.vue(300, -150, 1000, 0.7); yield 46;
        yield c.dit('copie:mtn', 'AUDIENCE. TERMINÉE.');
        yield c.dit('copie:bena', 'IL PASSE. IL PASSE PAS. IL PASSE. ERREUR.');
        c.vue(0, -190, 1300, 0.8); yield 36;
        yield c.dit('elsaho', 'Décidez-vous, j\'ai rendez-vous.');
      }
    },
    // ---------------- Finale : l'atelier de Toyran ----------------
    atelier: {
      id: 'atelier', air: ['cle #f0b43a', 'rouage #d9a83c'], fonds: [['10-etabli', 1725, 216]], soldats: [['G', 1990, 1850, 2110], ['H', 3280, 3110, 3400]], heros: 'elsaho', depart: 300, images: ['10a', '10b', '10d2', '10-porte', '10-debris', '10-etabli', '10-coffre', '10-engrenage', '10-plat'], debris: '10-debris', passerelle: PLAT, toyran: true,
      // le parvis, puis l'atelier : la porte est dans la colonne qui les sépare
      decor: Object.assign({ depart: 300, bouts: [['10a', 700, 1536], ['10b', 0, 1536], ['10b', 0, 1536, true]] }, GARDE, { nom: 'L\'atelier de Toyran' }),
      figurines: [{ id: 'dadil', x: 1290, dir: 1, fond: 1 }, { id: 'branlyx', x: 1440, dir: -1, fond: 1 }, { id: 'banane', x: 2390, dir: 1, fond: 1 }, { id: 'yohan', x: 2540, dir: 1, fond: 1 }, { id: 'ngako', x: 2690, dir: -1, fond: 1 }, { id: 'nasta', x: 3790, dir: -1 }, { id: 'tyzus', x: 3950, dir: -1 }, { id: 'yac6', x: 4110, dir: -1 }],
      caisses: [['10-porte', 846, 230, 314, 3], ['10-coffre', 2130, 170, 130], ['10-engrenage', 2900, 190, 197]],
      planches: [[1890, -270, 220], [3140, -270, 220]],
      pieces: [[1725, -270], [1950, -330], [2050, -330], [2215, -190], [2995, -260], [3200, -330], [3300, -330]],
      debut(c) { c.me.facing = 1; c.noir(1, 0); c.vue(420, -240, 1300); c.joue(this.ouverture(c)); },
      *ouverture(c) {
        yield 16; c.noir(0, 0.9); yield 50;
        yield c.dit('elsaho', 'Une serrure en forme de clé. Et moi, j\'ai un jeton.');
        c.son('coin'); c.secoue(4); yield 30;
        yield c.dit('', 'Le jeton de Tyzus s\'enfonce dans la serrure. Clac. Elle s\'ouvre.');
        yield c.dit('elsaho', '… Et la porte est coincée. Personne a jamais dû venir lui rendre visite.');
        yield c.dit('elsaho', 'Désolé, Toyran. Je frappe avant d\'entrer.');
      },
      marche(c) {
        const x = c.me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, T = UT.Story.touche;
        if (!vu.casse) { c.consigne(`Casse la porte avec <b>${T('attack')}</b>`); if (!c.caisses.some(k => k.pv0) || x > 1120) { vu.casse = 1; c.consigne(''); } }
        if (x > 1240) une('m1', () => c.pense('elsaho', 'C\'est ici qu\'il fabrique les copies. Il en a fait une de chacun de nous.'));
        if (x > 1840) une('m2', () => c.pense('elsaho', 'Une maquette de Marseille. Air Bel, le Vélodrome, les Caillols… Il a rien oublié.'));
        if (x > 2140) une('zoo', () => c.pense('elsaho', 'Et là, un tout petit panneau : « LE ZOO ». … Y a plus de zoo, à Marseille.'));
        if (x > 2380) une('m3', () => c.pense('elsaho', 'Il leur a même donné leurs phrases préférées. Il nous écoutait. Tout le temps.'));
        if (x > 3150) une('m4', () => c.pense('toyran', 'Quand personne ne vient, on se fabrique des gens.'));
        if (x > 3420) une('fin', () => { c.consigne(''); c.joue(this.rencontre(c), () => c.termine(false)); });
      },
      *rencontre(c) {
        const me = c.me, F = c.figs.slice(-3);
        c.vue(3800, -190, 1160, 0.5); yield c.vers(3560); me.facing = 1; yield 16;
        yield c.dit('elsaho', 'Nasta. Tyzus. Yac. … Non. Des copies.');
        yield c.dit('toyran', 'Les tiens t\'ont laissé tomber. Les miens ne partent jamais.');
        yield c.dit('elsaho', 'Les tiens peuvent pas partir. C\'est pas pareil.');
        for (let i = 0; i < 6; i++) { for (const f of F) { f.tour = i * 0.25; f.trem = 1; } c.son('drum', i % 2); c.secoue(3 + i * 2); yield 18 - i * 2; }
        for (const f of F) { f.trem = 0; f.vif = true; if (!c.passe) c.g.fx.burst(f.x, -65, '#3fe6d2', 1.2); } c.son('beam'); if (!c.passe) c.g.flash = 6; yield 34;
        yield c.dit('copie:nasta', 'TU ES SEUL.');
        yield c.dit('copie:tyzus', 'TOUT SEUL.');
        yield c.dit('copie:yac6', 'MON GARS.');
        c.noir(1, 0.4); yield 30;
      }
    },
    nef: {
      id: 'nef', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-300, -200, 1050); c.joue(this.entree(c)); },
      *entree(c) {
        yield* arrivee(c);
        c.vue(230, -150, 1000, 0.7); yield 46;
        yield c.dit('elsaho', 'Trois contre un. J\'ai connu mieux.');
        c.vue(0, -200, 1330, 0.8); yield 36;
        yield c.dit('elsaho', 'Si quelqu\'un veut m\'aider… c\'est maintenant.');
      }
    },
    // ---------------- Finale : le passé de Toyran. On le joue, avant le masque : pas de pouvoir, pas d'attaque ----------------
    // les lanternes : elles dorment (on avance), elles clignotent (attention), elles regardent (on ne bouge plus)
    ivoire: {
      id: 'ivoire', air: ['feuille #46b98a', 'luciole #8ef0e0'], musique: 'infiltration', film: 'toyran', nuit: true, heros: 'elsaho', depart: 260, toyran: true, images: ['1a', '1a-suite', 'salle-masque', '1-lanterne', '1-passerelle', 'caisse', 'masque-ivoire', 'toyran-jeune', 'amir-masque'], passerelle: ['1-passerelle', 0.112, 0.886],
      decor: { lieu: 'jade', nom: 'Le temple du masque', iw: 1536, ih: 1024, echelle: 1.15, sol: 0.86, depart: 260, bouts: [['1a', 0, 1447], ['1a-suite', 0, 1447], ['1a-suite', 0, 1447], ['1a-suite', 0, 1447], ['salle-masque', 0, 1536]] },
      caisses: [['1-lanterne', 760, 92, 128], ['1-lanterne', 1560, 92, 128], ['caisse', 1800, 112, 112], ['1-lanterne', 2230, 92, 128], ['1-lanterne', 2960, 92, 128], ['caisse', 3330, 112, 112], ['1-lanterne', 3700, 92, 128], ['caisse', 4180, 112, 112], ['1-lanterne', 4560, 92, 128], ['1-lanterne', 5010, 92, 128], ['caisse', 5400, 112, 112], ['1-lanterne', 6024, 92, 128], ['caisse', 6304, 112, 112]],
      planches: [[1920, -230, 220], [2680, -230, 200], [4720, -230, 200], [5794, -230, 200]],
      pieces: [[1176, -175], [1980, -290], [2080, -290], [2780, -290], [3386, -175], [4770, -290], [4870, -290], [5844, -290], [5944, -290], [6724, -50, 1]],
      reperes: [260, 1980, 3620], // là où on repart quand on est vu : le jardin, la cour, la fuite
      veille: [118, 46, 84], // dans le noir, clignotement, regard
      haut: -430, large: 138, rondes: [[2500, 2130, 2790, 2.3], [3300, 2720, 3500, 2.8]], cloches: [2470, 3190], // les lanternes volantes [place, d'où à où, vitesse] et les clochettes
      debut(c) {
        const me = c.me, b = me.ctrl.get; me.ctrl.get = () => Object.assign({}, b(), { attack: false, special: false, dodge: false, guard: false, taunt: false, mouv: false }); // il ne sait pas se battre
        c.v0 = [me.ch.runSpeed, me.ch.airSpeed]; me.ch = Object.assign(Object.create(me.ch), { runSpeed: me.ch.runSpeed * 0.62, airSpeed: me.ch.airSpeed * 0.72 }); // il avance à pas de loup
        me.cache = true; me.facing = 1; c.jeune = 'accroupi'; c.pas = 0; c.r = { etat: 'noir', t: 0, vus: 0, zone: 0, g: 0, alea: 0 }; c.masque = 1;
        c.noir(1, 0); c.vue(430, -230, 1300); c.joue(this.ouverture(c));
      },
      dessine(ctx, c) {
        const t = c.g.frame, me = c.me;
        if (c.masque) { // le masque flotte au-dessus de l'autel, puis il descend jusqu'à lui (c.descend : 0 à 1)
          const u = c.descend || 0, e = u * u * (3 - 2 * u), x = 7827 + (me.x + 66 - 7827) * e, y = -408 + 314 * e + Math.sin(t * 0.05) * 8 * (1 - e), i = pret('masque-ivoire');
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 6, x, y, 200); g.addColorStop(0, 'rgba(255,214,120,.6)'); g.addColorStop(1, 'rgba(255,214,120,0)'); ctx.fillStyle = g; ctx.fillRect(x - 200, y - 200, 400, 400); ctx.restore();
          const k = 1 - 0.35 * e; if (i) ctx.drawImage(i, x - 42 * k, y - 55 * k, 84 * k, 110 * k);
        }
        if (!c.jeune) return this.nuit(ctx, c);
        // la planche du joueur : 0-3 à pas de loup, 4-7 il court, 8-9 tête nue en l'air, 10 accroupi, 11 il retient son souffle
        const v = Math.abs(me.vx), bouge = me.grounded && v > 40, geste = ['masque', 'pose', 'porte'].indexOf(c.jeune), neuf = geste < 0, i = pret(neuf ? 'toyran-jeune' : 'amir-masque'); if (!i) return this.nuit(ctx, c); if (bouge) c.pas += v / 2300;
        if (me.y > -400) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(me.x, 4 + (me.grounded ? me.y : 0), 40, 8, 0, 0, TAU); ctx.fill(); }
        const sy = 1 + (bouge || !me.grounded ? 0 : Math.sin(t * 0.06) * 0.008); ctx.save(); ctx.translate(me.x, me.y + 6);
        if (neuf) {
          const bas = me.state === 'crouch', n = c.jeune === 'accroupi' ? 10 : c.jeune === 'souffle' || bas && c.dg > 0.3 ? 11 : bas ? 10 : !me.grounded ? (me.vy < 0 ? 6 : 7) : !bouge ? 0 : (v < 170 ? 0 : 4) + Math.floor(c.pas) % 4, w = i.naturalWidth / 4, h = i.naturalHeight / 3, k = 0.46 * 384 / w, px = w / 384;
          ctx.scale(me.facing * k, k * sy); ctx.drawImage(i, n % 4 * w, (n >> 2) * h, w, h, -[200, 196, 187, 182, 207, 199, 189, 178, 215, 210, 182, 165][n] * px, -h, w, h);
        } else { const w = i.naturalWidth / 3, h = i.naturalHeight, k = 142 / h; ctx.scale(me.facing * k, k * sy); ctx.drawImage(i, geste * w, 0, w, h, -w / 2, -h, w, h); } // à genoux, il le met, il le porte
        ctx.restore();
        this.nuit(ctx, c);
      },
      // ----- la nuit : l'ombre qui se resserre, les faisceaux, les clochettes, la vague de lumière -----
      nuit(ctx, c) {
        const g = c.g, me = c.me, v = g.stage.view, r = c.r, t = g.frame, F = Math.max(0, Math.min(1, (6914 - me.x) / 450)), D = c.dg || 0;
        g.cfg.night = 0.56 * F; c.bat = Math.max(0, (c.bat || 0) - 0.06);
        const vif = r.etat === 'vu' ? 1 : r.etat === 'alerte' ? (Math.sin(t * 0.9) > 0 ? 0.55 : 0.08) : 0, plein = () => ctx.fillRect(v.l, v.t, v.r - v.l, v.b - v.t);
        ctx.save();
        // les clochettes tendues en travers du chemin
        if (!c.fuite) for (const s of this.cloches) {
          const q = c.sonne && c.sonne.x === s ? Math.sin(c.sonne.t * 0.9) * Math.min(6, c.sonne.t * 0.12) : 0; ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'round';
          for (const [col, l] of [[INK, 9], ['#8a6a3c', 5]]) { ctx.strokeStyle = col; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(s - 44, 6); ctx.lineTo(s - 44, -40); ctx.moveTo(s + 44, 6); ctx.lineTo(s + 44, -40); ctx.stroke(); }
          for (const [col, l] of [[INK, 5], ['#d84a5a', 2.4]]) { ctx.strokeStyle = col; ctx.lineWidth = l; ctx.beginPath(); ctx.moveTo(s - 44, -36); ctx.quadraticCurveTo(s, -22, s + 44, -36); ctx.stroke(); }
          for (const d of [-22, 0, 22]) { const y = -29 + Math.abs(d) * -0.14; ctx.save(); ctx.translate(s + d, y); ctx.rotate(q * 0.12); ctx.fillStyle = '#f0b43a'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-7, 14); ctx.quadraticCurveTo(-6, 0, 0, 0); ctx.quadraticCurveTo(6, 0, 7, 14); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 16, 2.6, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore(); }
        }
        if (c.jeune && F > 0) { // on ne voit bien qu'autour de lui
          const R = (c.eteint ? 330 : 640 - 200 * D) - 46 * c.bat, k = ctx.createRadialGradient(me.x, me.y - 70, R * 0.28, me.x, me.y - 70, R * 1.25); k.addColorStop(0, 'rgba(3,5,18,0)'); k.addColorStop(1, `rgba(3,5,18,${(c.eteint ? 0.96 : 0.7 + 0.2 * D - 0.35 * vif) * F})`); ctx.fillStyle = k; plein();
        }
        const lueur = (x, y, R, a, col) => { const k = ctx.createRadialGradient(x, y, 6, x, y, R); k.addColorStop(0, `rgba(${col},${a})`); k.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = k; ctx.fillRect(x - R, y - R, R * 2, R * 2); };
        const yeux = (x, y, o, s) => { for (const d of [-1, 1]) { ctx.fillStyle = '#eafffb'; ctx.strokeStyle = '#0c5a52'; ctx.lineWidth = 2 * s; ctx.beginPath(); ctx.moveTo(x + d * 4 * s, y + 2 * s); ctx.lineTo(x + d * 21 * s, y - 8 * s); ctx.quadraticCurveTo(x + d * 17 * s, y + (o * 1.5 - 8) * s, x + d * 5 * s, y + 3 * s); ctx.closePath(); ctx.fill(); ctx.stroke(); } };
        if (vif) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(20,120,110,${0.16 * vif})`; plein(); }
        for (const k of c.caisses) { // celles du sol : elles regardent toutes en même temps, ou quand la vague les réveille
          if (k.n !== '1-lanterne') continue; const x = k.x + k.w / 2, e = c.fuite ? (x < c.fuite.x + 160 ? 1 : 0) : vif; if (!e) continue;
          ctx.globalCompositeOperation = 'lighter'; lueur(x, -84, 480, 0.4 * e, '110,250,230'); ctx.globalCompositeOperation = 'source-over'; yeux(x, -56, 1 + 9 * e, 1);
        }
        const im = pret('1-lanterne'), volante = (x, y, mad, s) => { // le haut de la lanterne, détaché de son pied
          const col = mad ? '110,250,230' : '255,206,110'; ctx.globalCompositeOperation = 'lighter'; lueur(x, y, 190 * s, 0.5, col); ctx.globalCompositeOperation = 'source-over';
          if (im) { const w = 104 * s, h = w * 0.86; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 0.05 + x * 0.002) * 0.06); ctx.drawImage(im, 0, 0, im.naturalWidth, im.naturalWidth * 0.86, -w / 2, -h * 0.66, w, h); ctx.restore(); } if (mad) yeux(x, y + 4 * s, 9, s);
        };
        for (const l of c.volantes || []) { // le faisceau s'arrête sur les passerelles : dessous, on est à l'ombre
          const y = this.haut + Math.sin(t * 0.06 + l.a) * 8; ctx.save(); ctx.beginPath(); ctx.rect(v.l, v.t, v.r - v.l, 6 - v.t); for (const [x, py, w] of this.planches) ctx.rect(x, py, w, 6 - py); ctx.clip('evenodd');
          ctx.globalCompositeOperation = 'lighter'; const col = l.mad ? '110,250,230' : '255,206,110', k = ctx.createLinearGradient(0, y, 0, 0); k.addColorStop(0, `rgba(${col},.6)`); k.addColorStop(1, `rgba(${col},${l.mad ? 0.34 : 0.22})`); ctx.fillStyle = k;
          ctx.beginPath(); ctx.moveTo(l.x - 16, y); ctx.lineTo(l.x - this.large, 4); ctx.quadraticCurveTo(l.x, 18, l.x + this.large, 4); ctx.lineTo(l.x + 16, y); ctx.closePath(); ctx.fill(); ctx.restore(); volante(l.x, y, l.mad, 1);
        }
        if (c.fuite) { // la vague de lumière, et les trois lanternes qui la mènent
          const x = c.fuite.x; ctx.globalCompositeOperation = 'lighter'; const k = ctx.createLinearGradient(x - 760, 0, x + 70, 0); k.addColorStop(0, 'rgba(30,150,136,.5)'); k.addColorStop(0.8, 'rgba(110,250,230,.42)'); k.addColorStop(1, 'rgba(110,250,230,0)'); ctx.fillStyle = k; ctx.fillRect(x - 760, v.t, 830, v.b - v.t); ctx.fillStyle = 'rgba(30,150,136,.5)'; if (x - 760 > v.l) ctx.fillRect(v.l, v.t, x - 760 - v.l, v.b - v.t);
          for (const [d, y, s] of [[-30, -330, 1.15], [-120, -150, 1.4], [-10, -520, 0.95]]) volante(x + d + Math.sin(t * 0.13 + y) * 14, y + Math.sin(t * 0.17 + d) * 18, true, s);
        }
        ctx.globalCompositeOperation = 'source-over';
        if (r.g > 0.03 && c.jeune && !c.cine) { // l'œil qui s'ouvre au-dessus de lui : plein, il est repéré
          const x = me.x, y = me.y - 178, o = 5 + 15 * r.g; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - 32, y); ctx.quadraticCurveTo(x, y - o * 2, x + 32, y); ctx.quadraticCurveTo(x, y + o * 2, x - 32, y); ctx.closePath(); ctx.lineWidth = 9; ctx.strokeStyle = INK; ctx.stroke(); ctx.fillStyle = r.g > 0.66 ? '#ffb3a8' : '#f3ecd8'; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = r.g > 0.66 ? '#e8283c' : '#12857a'; ctx.beginPath(); ctx.arc(x, y, 5 + 7 * r.g, 0, TAU); ctx.fill(); ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y, 2.5 + 3 * r.g, 0, TAU); ctx.fill(); ctx.restore();
        }
        if (c.peur > 0) { const z = g.cam.z, s = g.W / z / 62; ctx.fillStyle = 'rgba(2,4,12,.94)'; plein(); ctx.globalCompositeOperation = 'lighter'; lueur(g.cam.x, g.cam.y, g.W / z * 0.6, 0.35, '110,250,230'); ctx.globalCompositeOperation = 'source-over'; yeux(g.cam.x, g.cam.y, 10 - c.peur * 5, s * (1.15 - c.peur * 0.25)); } // on ne voit plus que ses yeux
        ctx.restore();
      },
      *ouverture(c) {
        yield 10; yield* c.film(); c.musique('temple');
        yield c.dit('', 'Quelque part en Asie. Il y a quelques années.');
        c.noir(0, 1.2); yield 60;
        yield c.dit('toyran', 'J\'avais un stage à faire, avec l\'école. Je l\'ai pris à l\'étranger. Le plus loin possible.');
        yield c.dit('toyran', 'Et là-bas, on m\'a parlé d\'un masque d\'ivoire. C\'est comme ça que l\'idée m\'est venue.');
        yield c.dit('elsaho', 'Attends… Je le connais, cet endroit ! C\'est le sanctuaire ! C\'est là que je me suis réveillé !');
        yield c.dit('toyran', 'Non. Toi, tu t\'es réveillé dans ma copie. Ça, c\'est le vrai.');
        c.vue(540, -200, 1080, 0.5); yield 50; c.jeune = 'souffle'; c.r.etat = 'vu'; c.son('beam'); yield 30;
        yield c.dit('toyran', 'Les lanternes voient tout ce qui bouge.');
        c.r.etat = 'noir'; c.vue(430, -220, 1300, 0.7); yield 24; c.jeune = 'marche'; c.son('jump'); if (!c.passe) c.g.fx.dust(c.me.x, 0, 0, 1); yield 20; // il remet sa capuche
        yield c.dit('toyran', 'Mais moi, ça faisait des années que plus personne ne me voyait. J\'étais prêt.');
      },
      cachette(c) { // à l'ombre sous une passerelle, ou baissé contre une caisse ou une lanterne éteinte
        const me = c.me; if (!me.grounded || me.y < -20) return false;
        return this.planches.some(([x, , w]) => me.x > x + 6 && me.x < x + w - 6) || (me.state === 'crouch' && c.caisses.some(k => me.x > k.x - 80 && me.x < k.x + k.w + 80));
      },
      marche(c) {
        const g = c.g, r = c.r, me = c.me, x = me.x, vu = c.vu, une = (k, f) => { if (!vu[k]) { vu[k] = 1; f(); } }, diff = { calme: 1.35, normal: 1, tyran: 0.78 }[UT.Story.data().diff] || 1, bouge = Math.abs(me.vx) > 60 || !me.grounded;
        if (x > 6748) { une('fin', () => { c.consigne(''); r.etat = 'noir'; r.g = 0; UT.Audio.tamise(1, 0.8); if (c.fuite) c.fuite.x = 6674; c.joue(this.prise(c), () => c.termine(false)); }); return; }
        if (x > 1960) une('vol', () => { r.etat = 'noir'; c.consigne(''); c.joue(this.envol(c)); }); if (x > 3600) une('piege', () => { r.etat = 'noir'; r.g = 0; c.consigne(''); c.joue(this.piege(c)); }); if (c.cine) return;
        let D = 0; const suit = () => { // son cœur : plus le danger est près, plus il bat vite ; la musique s'efface
          c.dg = (c.dg || 0) + (D - (c.dg || 0)) * 0.08; c.tic = (c.tic || 0) + 1; if (c.dg > 0.14 && c.tic > 66 - 44 * c.dg) { c.tic = 0; c.bat = 1; UT.Audio.play('coeur', c.dg); } if (g.frame % 24 === 0) UT.Audio.tamise(c.fuite ? 1 : 1 - 0.8 * c.dg, 0.3);
        };
        if (c.fuite) { // la fuite : la lumière avale tout derrière lui
          const f = c.fuite, V = me.ch.runSpeed; f.t++; f.x += V / 60 * (x - f.x > 430 ? 1.3 : 0.93 / Math.pow(diff, 0.35) - Math.min(0.15, r.vus * 0.03)) * Math.min(1, f.t / 24); D = 1 - Math.max(0, x - f.x) / 900; suit(); if (g.frame % 9 === 0) g.shake(2 + 3 * D);
          c.consigne('<b>COURS !</b> Saute par-dessus tout !'); if (x > 4400) une('m6', () => c.pense('elsaho', 'NE TE RETOURNE PAS !')); if (x - f.x < 26) c.joue(this.repere(c)); return;
        }
        r.zone = x > this.reperes[1] ? 1 : 0; const ombre = this.cachette(c);
        if (!r.zone) { // le jardin : elles dorment, elles clignotent, elles regardent
          if (x > 520) une('m1', () => c.pense('toyran', 'Au Zoo, on me reconnaissait à mon rire. Ici, il ne fallait surtout pas rire.'));
          if (x > 1500) une('m2', () => c.pense('toyran', 'Avancer quand personne ne regarde. Se taire quand on vous voit. J\'avais de l\'entraînement.'));
          const V = this.veille; r.t++;
          if (r.etat === 'noir' && r.t > V[0] + r.alea) { r.etat = 'alerte'; r.t = 0; r.feinte = x > 1000 && !r.feinte && Math.random() < 0.35; c.son('count'); }
          else if (r.etat === 'alerte' && r.t > (V[1] + Math.min(24, r.vus * 4)) * diff) { r.etat = r.feinte ? 'noir' : 'vu'; r.t = r.feinte ? V[0] * 0.4 : 0; if (r.etat === 'vu') c.son('beam'); }
          else if (r.etat === 'vu' && r.t > V[2]) { r.etat = 'noir'; r.t = 0; r.feinte = false; r.alea = Math.random() * 70 - 40; }
          r.g += r.etat === 'vu' && r.t > 12 && bouge ? 1 / 16 : -1 / 60; D = Math.max(r.g, r.etat === 'vu' ? 0.85 : r.etat === 'alerte' ? 0.5 : 0);
          c.consigne(r.etat === 'vu' ? '<b>NE BOUGE PLUS !</b>' : r.etat === 'alerte' ? '<i>Attention…</i> Arrête-toi !' : 'Avance dans le noir');
        } else { // la cour : les lanternes volantes font leur ronde
          if (x > 2440) une('m3', () => c.pense('elsaho', 'T\'étais tout seul, là-bas ?')); if (x > 2700) une('m4', () => c.pense('toyran', 'Comme partout.'));
          if (x > 3110) une('m5', () => c.pense('toyran', 'Je regardais mon téléphone tous les soirs. Personne ne demandait où j\'étais.'));
          if (c.sonne && --c.sonne.t <= 0) c.sonne = null;
          for (const s of this.cloches) if (!c.sonne && me.grounded && me.y > -30 && Math.abs(x - s) < 34) { // ding : la plus proche arrive
            c.sonne = { x: s, t: 90 }; UT.Audio.play('cloche'); g.shake(5); const l = c.volantes.slice().sort((a, b) => Math.abs(a.x - s) - Math.abs(b.x - s))[0]; l.cible = s; l.cherche = 0; une('ding', () => c.pense('elsaho', 'Mais fais moins de BRUIT !'));
          }
          let vue = false, pres = 1e9; const fort = 1 / Math.sqrt(diff);
          for (const l of c.volantes) {
            const d = x - l.x, large = this.large * (me.y - 80 - this.haut) / -this.haut, voit = !ombre && (large > 0 && Math.abs(d) < large || Math.hypot(d, me.y - 70 - this.haut) < 130); pres = Math.min(pres, Math.abs(d));
            if (voit) { vue = true; if (!l.mad) { UT.Audio.play('alerte'); } l.mad = 1; l.cible = null; l.cherche = 80; l.x += clamp(d, -3, 3) * fort; }
            else if (l.cible !== null) { const q = l.cible - l.x; l.x += clamp(q, -7.5, 7.5); if (Math.abs(q) < 8) { l.cible = null; l.cherche = 120; } }
            else if (l.cherche > 0) { l.cherche--; l.x += Math.sin(l.cherche * 0.07) * 2.6; } // elle a perdu sa trace : elle fouille
            else { l.mad = 0; if (l.pause > 0) l.pause--; else { l.x += l.dir * l.v * fort; if (l.x > l.b && l.dir > 0 || l.x < l.a && l.dir < 0) { l.dir = -l.dir; l.pause = 46; } } }
          }
          r.g += vue ? (bouge ? 1 / 30 : 1 / 46) * fort : -1 / 110; D = Math.max(vue ? 0.8 : 0, r.g, (1 - pres / 520) * 0.75);
          if (ombre && pres < 230 && !c.retenu) { c.retenu = 1; UT.Audio.play('souffle'); } if (!ombre || pres > 400) c.retenu = 0;
          const cl = this.cloches.some(s => s - x > -20 && s - x < 230);
          c.consigne(vue ? '<b>ELLE TE VOIT !</b> Cache-toi !' : ombre ? 'Caché. <i>Retiens ton souffle…</i>' : cl ? `Saute par-dessus les <b>clochettes</b> (${UT.Story.touche('jump')})` : 'Cache-toi : <b>Bas</b> contre une caisse, ou sous une passerelle');
        }
        r.g = clamp(r.g, 0, 1); c.ombre = ombre; suit(); if (r.g >= 1) c.joue(this.repere(c));
      },
      *envol(c) { // les premières lanternes décollent
        const me = c.me; UT.Audio.tamise(0.2, 0.3); c.vue(2360, -270, 1250, 0.6); yield 40; c.son('mouv'); c.secoue(5); c.volantes = this.rondes.map(([x, a, b, v]) => ({ x, a, b, v, dir: -1, pause: 0, cible: null, cherche: 0, mad: 0 })); yield 46;
        yield c.dit('elsaho', 'Des lanternes qui VOLENT ?!'); yield c.dit('toyran', 'Personne ne m\'avait prévenu non plus.'); yield c.dit('toyran', 'Alors je suis resté dans l\'ombre. C\'est un endroit que je connaissais bien.');
        c.vue(me.x + 110, -215, 1420, 1); yield 20;
      },
      *piege(c) { // tout s'éteint… puis tout se réveille
        const me = c.me; UT.Audio.tamise(0, 0.05); c.volantes = []; c.eteint = 1; c.dg = 0.3; me.vx = 0; c.jeune = 'souffle'; c.vue(me.x, -150, 900, 0.5); yield 70;
        UT.Audio.play('coeur', 0.4); c.bat = 1; yield 54; UT.Audio.play('coeur', 0.4); c.bat = 1; yield 40; yield c.dit('toyran', '… C\'est fini ?'); UT.Audio.play('coeur', 0.6); c.bat = 1; yield 46;
        c.fuite = { x: me.x - 560, t: 0 }; c.eteint = 0; c.son('beam'); c.son('alerte'); c.secoue(22); if (!c.passe) c.g.flash = 6; c.vue(me.x - 120, -230, 1500, 3); me.facing = -1; yield 44; yield c.dit('elsaho', 'COURS !');
        me.facing = 1; c.jeune = 'marche'; me.ch.runSpeed = c.v0[0]; me.ch.airSpeed = c.v0[1]; UT.Audio.tamise(1, 0.1); UT.Audio.music('poursuite');
      },
      *repere(c) { // il s'est fait voir : ses yeux, le noir, et retour au dernier repère
        const r = c.r, me = c.me, z = c.fuite ? 2 : r.zone; r.vus++; c.consigne(''); c.son('alerte'); c.son('beam'); c.secoue(20); c.g.flash = 4; for (let i = 0; i < 30; i++) { c.peur = Math.max(0.01, 1 - i / 12); yield 1; } c.noir(1, 0.12); yield 14; c.peur = 0;
        me.x = me.px = this.reperes[z]; me.y = me.py = 0; me.vx = me.vy = 0; me.facing = 1; me.grounded = true; r.etat = 'noir'; r.t = 0; r.g = 0; c.dg = 0; c.sonne = null; if (c.fuite) c.fuite = { x: me.x - 520, t: 0 };
        if (c.volantes) c.volantes.forEach((l, i) => { l.x = this.rondes[i][0]; l.dir = 1; l.mad = l.cherche = 0; l.pause = 0; l.cible = null; }); c.vue(me.x + 110, -215, 1420, 9); yield 8; c.noir(0, 0.3);
        if (r.vus === 1) { yield 16; yield c.dit('elsaho', 'Elles t\'ont vu ?'); yield c.dit('toyran', 'La première fois, oui. J\'ai recommencé. Personne ne m\'attendait.'); } else yield 10;
      },
      *prise(c) {
        const me = c.me, g = c.g; c.dg = 0; c.vue(6964, -260, 1400, 0.6); yield c.vers(7088); me.facing = -1; c.musique('temple'); yield 30;
        yield c.dit('elsaho', 'Elles te suivent plus ?');
        yield c.dit('toyran', 'Elles ne rentrent jamais dans cette salle. J\'aurais dû me demander pourquoi.');
        c.fuite = null; c.son('land'); c.vue(7224, -330, 1500, 0.5); me.facing = 1; yield 30;
        yield c.dit('elsaho', 'Toutes ces clés pendues… Alors ça vient de là.');
        yield c.dit('toyran', 'Une clé par personne que le masque a gardée. Je ne le savais pas encore.');
        c.vue(7754, -290, 1240, 0.5); yield c.vers(7594); me.facing = 1; yield 24;
        yield c.dit('toyran', 'Le masque d\'ivoire. Celui qui le porte fait bouger ce qu\'il veut. Les objets. Les murs. Les gens.');
        c.son('special'); for (let i = 1; i <= 80; i++) { c.descend = i / 80; yield 1; }
        c.masque = 0; c.son('special'); c.secoue(6); if (!c.passe) g.fx.burst(me.x + 66, -94, '#ffd98a', 1.2); c.jeune = 'masque'; c.vue(7639, -120, 560, 0.6); yield 60;
        yield c.dit('', 'Dans ses mains, le masque murmure : « Qu\'est-ce que tu veux ? »');
        yield c.dit('toyran', 'Je veux juste que ça redevienne comme avant.');
        yield c.dit('', '« Alors montre-moi ce qui te fait mal. »');
        c.jeune = 'pose'; c.son('beam'); yield 40;
        c.jeune = 'porte'; if (!c.passe) c.g.fx.burst(me.x, -100, '#3fe6d2', 1);
        for (let i = 0; i < 5; i++) { c.son('drum', i % 2); c.secoue(4 + i * 3); yield 20 - i * 3; }
        c.jeune = ''; const T = c.passeur('toyran', 'toyran_base', me.x, 1); T.anim = ['idle', 0]; c.son('roar'); c.secoue(22); if (!c.passe) { g.flash = 10; g.fx.burst(me.x, -70, '#3fe6d2', 2.2); g.fx.dust(me.x, 0, 0, 2); } c.vue(7614, -200, 1000, 0.8); yield 60;
        yield c.dit('', 'Et derrière lui, dans le noir, des gens se mettent à rire.');
        T.dir = -1; c.son('parry'); yield 30; c.noir(1, 0.5); yield 34;
      }
    },
    rires: {
      id: 'rires', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-260, -170, 1000); c.joue(this.entree(c)); },
      *entree(c) {
        yield 12; c.noir(0, 0.8); yield 46;
        yield c.dit('toyran', 'La Pomme ? … Non. C\'est le masque. Il fouille dans mes souvenirs.');
        c.vue(300, -150, 1000, 0.7); yield 46;
        yield c.dit('copie:branlyx', 'AH. T\'ES ENCORE LÀ, TOI ? HAHAHA.');
        yield c.dit('copie:tkn', 'ON A COMMENCÉ SANS TOI.');
        yield c.dit('copie:dadil', 'C\'EST QUI, LUI ? HAHAHA. ESPÈCE DE FION.');
        c.vue(0, -190, 1300, 0.8); yield 36;
        yield c.dit('toyran', 'Riez. Allez-y. Riez une dernière fois.');
      }
    },
    // ---------------- Prologue : l'arrivée dans l'arène, juste avant le combat ----------------
    arene: {
      id: 'arene', arene: true,
      debut(c) { c.noir(1, 0); c.vue(-330, -190, 1000); c.joue(this.entree(c)); },
      *entree(c) {
        yield* arrivee(c);
        yield c.dit('elsaho', 'L\'arène du sanctuaire… T\'es coincé, maintenant.');
        c.vue(415, -100, 640, 0.7); yield 46;
        yield c.dit('copie:mtn', '…');
        c.vue(0, -190, 1300, 0.8); yield 40;
        yield c.dit('elsaho', 'Non. T\'es pas Unity. T\'es une copie. Une coquille vide.');
        yield c.dit('elsaho', 'Tant mieux. J\'avais envie de taper sur quelque chose.');
      }
    }
  };
  // ---------------- Chapitre 9 : dans le tram, de la Canebière à Longchamp (mêmes règles que le métro) ----------------
  SCENES.tramdedans = Object.assign({}, SCENES.metro, {
    id: 'tramdedans', images: ['tram-interieur', 'tram-reformes', 'tram-longchamp', 'metro'],
    aides: { k: ['yac6', 'Encore lui ! Il nous suit depuis le métro !'], r: ['yac6', 'Un rat dans le tram ! Secoue-toi, mon gars !'] },
    decor: { lieu: 'canebiere', nom: 'Le tram', iw: 1536, ih: 1024, echelle: 0.8, sol: 0.793, depart: 1900, fond: facades, bouts: [['tram-interieur', 120, 189], ['tram-interieur', 0, 1536], ['tram-interieur', 0, 1536], ['tram-interieur', 0, 1536], ['tram-interieur', 120, 189]] },
    freins: [[0, 412], [0, 1068], [1, 412], [1, 1068], [2, 412], [2, 1068]].map(q => ({ x: dansRame(...q), y: (300 - 660) * PX })),
    pieces: [[dansRame(0, 625), -210], [dansRame(1, 465), -210], [dansRame(1, 795), -210], [dansRame(2, 625), -210]],
    sieges: [[425, 80], [540, 170], [750, 85]], stations: ['Réformés', 'Longchamp'], trajet: 2200, pet: 0,
    annonces: [0, ['nasta', 'Réformés ! Non, Yac, je parle pas de toi. C\'est la station.']],
    pannes: [['', 'Le tram s\'arrête en plein milieu de la rue.'], ['yac6', 'Même à pied, on va plus vite.'], ['nasta', 'C\'est bon, j\'ai trouvé comment on recule !']],
    vagues: [[0.05, 'h', 3, 1300], [0.2, 'g', 1, 1900], [0.22, 'k', -1, 2500], [0.42, 'k', 4, 1800], [0.44, 'g', 2, 2500], [0.64, 'G', 3, 1500], [0.66, 'h', 1, 1900], [0.68, 'r', -1, 2600], [0.84, 'g', 4, 1900]],
    peint(ctx) { const i = pret('metro'); if (i) for (const f of this.freins) { ctx.fillStyle = INK; ctx.fillRect(f.x - 22 * PX, f.y - 36 * PX, 44 * PX, 72 * PX); ctx.drawImage(i, 126, 266, 36, 64, f.x - 18 * PX, f.y - 32 * PX, 36 * PX, 64 * PX); } }, // les mêmes poignées rouges que dans le métro
    zero(c) { SCENES.metro.zero(c); RUE.lieu = 'tram-reformes'; RUE.vues = {}; RUE.v = RUE.d = 0; },
    roule(c, v) { RUE.v += clamp(v - RUE.v, -0.03, 0.012); RUE.d += RUE.v * 15; RUE.lieu = c.av < 0.55 ? 'tram-reformes' : 'tram-longchamp'; c.cahot = (c.cahot || 0) + RUE.v; if (c.cahot > 46) { c.cahot = 0; c.son('rail'); } },
    *ouverture(c) {
      const n = c.nasta;
      yield 16; c.noir(0, 0.9); yield 50;
      yield c.dit('elsaho', 'La Pomme, c\'est à l\'autre bout de la ville. À pied, on y est demain.');
      yield c.dit('nasta', 'C\'est pour ça que je vous ai mis dans un tram.');
      yield c.dit('elsaho', 'Il est figé, Nasta. Comme tout le reste.');
      c.son('mouv'); c.secoue(8);
      yield c.dit('', 'Le jeton brille. Les lampes du tram s\'allument, une par une.');
      yield c.dit('nasta', 'J\'ai déjà conduit un métro. Un tram, c\'est pareil, mais avec des piétons.');
      yield* c.court(n, 2800, 46); c.passeurs.splice(c.passeurs.indexOf(n), 1); c.son('drum'); yield 14;
      c.secoue(12); for (let i = 0; i < 80; i++) { this.roule(c, 0.8); yield 1; }
      yield c.dit('yac6', 'Au moins, ici, y a des fenêtres.');
      yield c.dit('elsaho', 'Yac. NON. … Et reste près des freins, ils vont revenir.');
    },
    *arrivee(c) {
      const dit = (q, x) => { const f = c.dit(q, x); return f && (() => { this.roule(c, 0.9); return f(); }); };
      c.vue(c.me.x, -210, 1200, 0.6); c.son('roar'); c.secoue(14); for (let i = 0; i < 40; i++) { this.roule(c, 0.9); yield 1; }
      yield dit('', 'KRAAAA ! Quelque chose de lourd se pose sur le toit. Puis autre chose. Puis dix autres.');
      yield dit('nasta', 'Je vois plus la route ! Y a un OISEAU sur le pare-brise !');
      yield dit('elsaho', 'Les gabians. Garde le tram bien droit, Nasta. Yac, on monte sur le toit.');
      yield dit('yac6', 'Sur le toit ? J\'ai une image à tenir, moi.');
      c.son('jump'); c.noir(1, 0.4); yield 28;
    }
  });
  Scene.prototype.consigne = function (t) { if (t) UT.Story.band(this.g, t, this.def.bandeau); else UT.Story.unband(); };

  // cinématique d'arrivée : jouée dans le combat, avant le compte à rebours
  function arrive(id, g) {
    const def = SCENES[id], places = g.fighters.map(f => [f, f.x, f.y, f.facing]), me = g.fighters[0], ctrl = me.ctrl;
    nettoie(); g.cfg.scene = true; // cache les barres de vie
    const c = cur = new Scene(def, g), avant = g.cfg.dessous || null;
    g.cfg.dessous = ctx => { if (avant) avant(ctx); if (cur === c) c.dessous(ctx); };
    c.fin = () => {
      for (const [f, x, y, d] of places) { f.x = x; f.y = y; f.vx = f.vy = 0; f.facing = d; f.locked = true; f.cache = false; }
      me.ctrl = ctrl; delete g.updateCamera; g.cfg.scene = false; g.cfg.dessous = avant; g.cfg.entree = null; // « Recommencer » ne la rejoue pas
      g.countdown = 200; g.lastCount = 4; nettoie();
    };
    def.debut(c); c.finCine = c.fin;
  }

  UT.Scenes = {
    lance, arrive, charge: noms => noms.forEach(img), attend,
    cleDos(ctx, f, tour) { if (f.out || f.respawnT > 0 || f.cache || f.state === 'ko') return; cle(ctx, f.x - f.facing * 50, f.y - 62, 0.95, f.facing > 0 ? 0 : Math.PI, tour || 0); }, lait: LAIT, chariot: CHARIOT, potes: COURSE, pret, toyran, matelas, parrot, // clé dans le dos pendant un combat
    aubin(ctx, x, y, saut) { pnj(ctx, 'aubin', x, y, 1, saut || 0); },
    tick(g) { if (!cur || cur.g !== g) return false; cur.tick(); return true; }, nettoie, liste: SCENES,
    enCours: () => cur, pauseFilm, videoFilm, filmSeul, film: () => !!(cur && cur.filmEl),
    // « Passer » du menu pause : la cinématique, ou tout le couloir
    passer() { if (!cur) return; if (cur.gen) cur.passer(); else cur.termine(true); }
  };
})();
