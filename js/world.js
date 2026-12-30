// ============================================================
//  ULTIMATE TOY - Arènes, projectiles, effets visuels
// ============================================================
(function () {
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------------- Couleur des dégâts ----------------
  const DMG_STOPS = [[0, [255, 255, 255]], [50, [255, 225, 77]], [100, [255, 150, 30]], [150, [255, 40, 40]], [210, [130, 0, 10]]];
  // points de vie d'un Toy pour une vie (les dégâts reçus les font baisser)
  UT.MAX_HP = 150;
  // f.damage est compté sur 150 ; les vrais PV dépendent de la stat PV du Toy (f.maxHp)
  UT.maxHpOf = f => f.maxHp || UT.MAX_HP;
  UT.hpOf = f => Math.max(0, Math.ceil(UT.maxHpOf(f) * (1 - f.damage / UT.MAX_HP)));
  UT.dmgColor = function (d) {
    for (let i = 0; i < DMG_STOPS.length - 1; i++) {
      const a = DMG_STOPS[i], b = DMG_STOPS[i + 1];
      if (d <= b[0]) {
        const k = (d - a[0]) / (b[0] - a[0]);
        const c = a[1].map((v, j) => Math.round(v + (b[1][j] - v) * k));
        return 'rgb(' + c.join(',') + ')';
      }
    }
    return 'rgb(130,0,10)';
  };

  // ---------------- Arènes ----------------
  function rnd(seed) { let s = seed; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

  function drawPlatform(ctx, p, st, t) {
    if (p.solid) {
      // corps
      const g = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
      g.addColorStop(0, st.body[0]); g.addColorStop(1, st.body[1]);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.w, p.y);
      ctx.lineTo(p.x + p.w - 40, p.y + p.h * 0.75);
      ctx.lineTo(p.x + p.w * 0.6, p.y + p.h);
      ctx.lineTo(p.x + p.w * 0.4, p.y + p.h * 1.08);
      ctx.lineTo(p.x + 40, p.y + p.h * 0.75);
      ctx.closePath();
      ctx.fill();
      if (st.stone) {
        // pierres taillées + runes de jade (style du décor peint)
        ctx.save(); ctx.clip();
        const rs = rnd(p.x * 3 + 17), bh = 34;
        for (let row = 0, y = p.y + 18; y < p.y + p.h * 1.1; row++, y += bh) {
          let x = p.x - (row % 2) * 45;
          while (x < p.x + p.w) {
            const bw = 70 + rs() * 50, l = 0.04 + rs() * 0.09;
            ctx.fillStyle = 'rgba(255,255,255,' + l * 0.5 + ')'; ctx.fillRect(x + 3, y + 3, bw - 6, bh - 6);
            ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.strokeRect(x, y, bw, bh);
            x += bw;
          }
        }
        // cercle de runes qui pulse
        const cx = p.x + p.w / 2, cy = p.y + 95, a = 0.35 + Math.sin(t * 0.04) * 0.2;
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = st.glow; ctx.globalAlpha = a; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(cx, cy, 120, 46, 0, 0, TAU); ctx.stroke();
        ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(cx, cy, 84, 30, 0, 0, TAU); ctx.stroke();
        for (let i = 0; i < 8; i++) {
          const an = i / 8 * TAU + t * 0.004;
          ctx.beginPath(); ctx.arc(cx + Math.cos(an) * 102, cy + Math.sin(an) * 38, 4, 0, TAU); ctx.stroke();
        }
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        // ombre portée sous le dessus
        const sh = ctx.createLinearGradient(0, p.y, 0, p.y + 70);
        sh.addColorStop(0, 'rgba(0,0,0,0.45)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = sh; ctx.fillRect(p.x - 10, p.y, p.w + 20, 70);
        ctx.restore();
      }
      ctx.strokeStyle = UT.Draw.OUT; ctx.lineWidth = 5; ctx.stroke();
      // détails
      ctx.strokeStyle = st.line; ctx.lineWidth = 3;
      const r = rnd(p.x * 7 + 3);
      for (let i = 0; i < (st.stone ? 0 : p.w / 70); i++) {
        const x = p.x + 30 + r() * (p.w - 60), y = p.y + 40 + r() * (p.h * 0.6);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 30 + r() * 30, y); ctx.stroke();
      }
      // dessus
      ctx.fillStyle = st.top;
      ctx.fillRect(p.x - 6, p.y - 4, p.w + 12, 22);
      ctx.strokeStyle = UT.Draw.OUT; ctx.lineWidth = 4;
      ctx.strokeRect(p.x - 6, p.y - 4, p.w + 12, 22);
      ctx.fillStyle = st.edge;
      ctx.fillRect(p.x - 6, p.y + 14, p.w + 12, 5);
      if (st.glow) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = st.glow;
        ctx.globalAlpha = 0.35 + Math.sin(t * 0.05) * 0.15;
        ctx.fillRect(p.x - 6, p.y - 8, p.w + 12, 6);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    } else {
      ctx.fillStyle = st.soft;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 4); ctx.lineTo(p.x + p.w, p.y - 4);
      ctx.lineTo(p.x + p.w - 14, p.y + 16); ctx.lineTo(p.x + 14, p.y + 16); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = UT.Draw.OUT; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = st.edge; ctx.fillRect(p.x + 4, p.y - 4, p.w - 8, 5);
      if (st.glow) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = st.glow; ctx.globalAlpha = 0.5;
        ctx.fillRect(p.x + 8, p.y + 16, p.w - 16, 3);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      }
    }
  }

  // décors peints (images dans assets/)
  // version légère d'abord, puis la version HD (agrandie par IA) dès qu'elle est prête
  // image légère tout de suite ; la version HD (lourde) n'est chargée que pour le terrain
  // sur lequel on se bat, et seuls les 2 derniers terrains joués la gardent en mémoire
  const STAGE_HD = {}, hdOrder = [];
  function paintedBg(low, hd, stageId) {
    const im = new Image(); im.decoding = 'async'; im.src = low;
    STAGE_HD[stageId] = { low: im, hd, big: null };
    return im;
  }
  UT.wantStageHD = function (stageId) {
    const H = STAGE_HD[stageId];
    if (!H || H.big) return;
    const big = H.big = new Image(); big.decoding = 'async';
    big.onload = () => {
      // décodée hors du fil principal avant d'être affichée : pas d'à-coup pendant le combat
      const swap = () => { if (H.big === big && STAGES[stageId]) STAGES[stageId].img = big; };
      (big.decode ? big.decode() : Promise.resolve()).then(swap, swap);
    };
    big.src = H.hd;
    hdOrder.push(stageId);
    // téléphone / tablette : un seul terrain HD en mémoire
    while (hdOrder.length > (UT.Screen && UT.Screen.mobile ? 1 : 2)) {
      const old = hdOrder.shift(), O = STAGE_HD[old];
      if (old === stageId || !O) continue;
      O.big = null; if (STAGES[old]) STAGES[old].img = O.low;
    }
  };
  // ---------- arène « image » : on se bat sur le sol de l'image, murs invisibles, caméra cadrée ----------
  // o = { id, name, low, hd, iw, ih, scale, floor (fraction de la hauteur), preview, style, fx(ctx,x,y,dw,dh,s,t) }
  // une rune au sol qui s'allume puis s'éteint doucement
  function runePulse(ctx, cx, cy, rad, s, t, col) {
    const a = Math.max(0, Math.sin(t * 0.03)) * 0.35;
    if (a < 0.01) return;
    ctx.globalAlpha = a;
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
    g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(cx, cy, rad, rad * 0.38, 0, 0, TAU); ctx.fill();
  }
  function imageArena(o) {
    const W = Math.round(o.iw * o.scale), H = Math.round(o.ih * o.scale);
    const t = -Math.round(H * o.floor), b = H + t, half = Math.round(W / 2);
    // aire de combat : toute la largeur de l'image, ou seulement une partie (ex. la pelouse d'un stade)
    const area = o.area || [0, 1];
    const al = Math.round(-half + W * area[0]), ar = Math.round(-half + W * area[1]);
    const mid = Math.round((al + ar) / 2), ah = Math.round((ar - al) / 2);
    // arènes « zoomées » : la caméra suit l'action au lieu de montrer toute l'aire
    const sp = o.camSpan ? Math.min(ah, Math.round(o.camSpan * 0.6)) : ah;
    // pixels de l'image -> coordonnées du monde
    const wx = ix => Math.round(-half + ix * W / o.iw), wy = iy => Math.round(t + iy * H / o.ih);
    // eau (ou vide) sur un côté : pas de mur invisible, on peut y tomber et on perd une vie
    const wat = o.water || null;
    const platforms = [{ x: al, y: 0, w: ar - al, h: 260, solid: true, hidden: true }];
    if (!wat || wat.side !== 'l') platforms.push({ x: al - 200, y: -1500, w: 200, h: 1500, solid: true, hidden: true, pass: true });
    if (!wat || wat.side !== 'r') platforms.push({ x: ar, y: -1500, w: 200, h: 1500, solid: true, hidden: true, pass: true });
    // objets du décor sur lesquels on peut monter (transats, toits de voiture...) : [x début, x fin, y du dessus] en pixels de l'image
    for (const [x0, x1, iy] of (o.props || [])) platforms.push({ x: wx(x0), y: wy(iy), w: wx(x1) - wx(x0), h: 14, solid: false, hidden: true, prop: true });
    const hazards = wat ? [{ l: wat.side === 'l' ? -half - 2000 : ar, r: wat.side === 'l' ? al : half + 2000, y: wy(wat.y), kind: 'water' }] : [];
    return {
      name: o.name, img: paintedBg(o.low, o.hd, o.id),
      platforms, hazards,
      view: { l: -half, r: half, t, b },
      spawns: [[mid - Math.round(sp * 0.5), 0], [mid + Math.round(sp * 0.5), 0], [mid - Math.round(sp * 0.19), 0], [mid + Math.round(sp * 0.19), 0]],
      respawn: [mid, Math.max(Math.round(t * 0.6), -650)],
      camSpan: o.camSpan || 0,
      blast: { l: wat && wat.side === 'l' ? -half - 300 : al - 70, r: wat && wat.side === 'r' ? half + 300 : ar + 70, t: t - 220, b: 520 },
      style: o.style, preview: o.preview,
      bg(ctx, Wc, Hc, cam, tm) {
        const im = this.img, v = this.view;
        ctx.fillStyle = o.preview[0]; ctx.fillRect(0, 0, Wc, Hc);
        if (!im.complete || !im.naturalWidth) return;
        const z = cam.z || Wc / 1900, cx = cam.x || 0, cy = cam.y === undefined ? t * 0.37 : cam.y;
        const x = Wc / 2 + (v.l - cx) * z, y = Hc / 2 + (v.t - cy) * z;
        const dw = (v.r - v.l) * z, dh = (v.b - v.t) * z, s = dw / o.iw; // même taille d'effets en version légère ou HD
        // décor net : meilleur lissage sur ordinateur, lissage moyen sur téléphone (plus léger)
        ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = UT.Screen && UT.Screen.mobile ? 'medium' : 'high';
        ctx.drawImage(im, x, y, dw, dh);
        ctx.globalCompositeOperation = 'lighter';
        if (o.fx) o.fx(ctx, x, y, dw, dh, s, tm);
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
        // léger voile pour que les Toys ressortent bien sur le décor
        const vg = ctx.createLinearGradient(0, 0, 0, Hc);
        vg.addColorStop(0, 'rgba(6,14,12,0.14)'); vg.addColorStop(1, 'rgba(6,14,12,0.08)');
        ctx.fillStyle = vg; ctx.fillRect(0, 0, Wc, Hc);
      },
      // éléments du décor qui passent DEVANT les Toys (ex. un poteau au premier plan)
      // à dessiner avec la transformation de la caméra (coordonnées du monde)
      fg: o.front ? function (ctx) {
        const im = this.img, v = this.view;
        if (!im.complete || !im.naturalWidth) return;
        const kx = (v.r - v.l) / o.iw, ky = (v.b - v.t) / o.ih;
        ctx.save();
        ctx.beginPath();
        for (const poly of o.front) { poly.forEach(([ix, iy], i) => i ? ctx.lineTo(v.l + ix * kx, v.t + iy * ky) : ctx.moveTo(v.l + ix * kx, v.t + iy * ky)); ctx.closePath(); }
        ctx.clip();
        // on ne redessine que le rectangle qui entoure le premier plan (pas toute l'image)
        const bb = this._fgBox || (this._fgBox = (() => {
          let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
          for (const poly of o.front) for (const [ix, iy] of poly) { x0 = Math.min(x0, ix); y0 = Math.min(y0, iy); x1 = Math.max(x1, ix); y1 = Math.max(y1, iy); }
          return [x0 - 2, y0 - 2, x1 - x0 + 4, y1 - y0 + 4];
        })());
        const ns = im.naturalWidth / o.iw;
        ctx.drawImage(im, bb[0] * ns, bb[1] * ns, bb[2] * ns, bb[3] * ns, v.l + bb[0] * kx, v.t + bb[1] * ky, bb[2] * kx, bb[3] * ky);
        ctx.fillStyle = 'rgba(6,14,12,0.11)'; ctx.fillRect(v.l + bb[0] * kx, v.t + bb[1] * ky, bb[2] * kx, bb[3] * ky);
        ctx.restore();
      } : null
    };
  }

  const STAGES = {
    // 1 pixel de l'image = 1.4 unité ; le sol est à 80 % de la hauteur de l'image
    jade: imageArena({
      id: 'jade', name: 'Sanctuaire de Jade', low: 'assets/terrain/terrain1.webp', hd: 'assets/hd/terrain1.jpg',
      iw: 1184, ih: 847, scale: 1.4, floor: 0.8,
      // on peut monter sur les rambardes en bois de chaque côté
      props: [[0, 170, 502], [1008, 1184, 494]],
      style: { body: ['#55645b', '#1a231f'], line: 'rgba(120,255,210,0.22)', top: '#3d7a52', edge: '#e8b64a', soft: '#7a5232', glow: '#5fffd0' },
      preview: ['#1d4a3c', '#e0b85a'],
      fx(ctx, x, y, dw, dh, s, t) {
        // grains de lumière dans les rayons du soleil
        const r = rnd(11);
        for (let i = 0; i < 26; i++) {
          const px = x + dw * (0.3 + r() * 0.42) + Math.sin(t * 0.01 + i) * 18 * s;
          const py = y + dh * (0.12 + ((r() + t * 0.0007 * (0.5 + r())) % 1) * 0.5);
          ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(t * 0.02 + i * 1.3));
          ctx.fillStyle = i % 3 ? '#ffe9a8' : '#9dffe0';
          ctx.beginPath(); ctx.arc(px, py, (1.2 + r() * 1.8) * s, 0, TAU); ctx.fill();
        }
      }
    }),
    cite: imageArena({
      id: 'cite', name: 'La Cité Air Bel', low: 'assets/terrain/terrain2.webp', hd: 'assets/hd/terrain2.jpg',
      iw: 1344, ih: 756, scale: 1.3, floor: 0.82,
      // les deux blocs de pierre à droite
      props: [[1004, 1116, 530]],
      style: { body: ['#6b6a5a', '#25261f'], line: 'rgba(255,220,120,0.22)', top: '#4f8a3c', edge: '#ffd46a', soft: '#7a6a3a', glow: '#ffd46a' },
      preview: ['#2c5a4a', '#f2c24a'],
      fx(ctx, x, y, dw, dh, s, t) {
        // le cercle de runes au sol pulse doucement
        const cx = x + dw * 0.575, cy = y + dh * 0.81, a = 0.18 + Math.sin(t * 0.035) * 0.1;
        ctx.globalAlpha = a;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, dw * 0.2);
        g.addColorStop(0, '#ffe08a'); g.addColorStop(0.6, 'rgba(120,255,230,0.35)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(cx, cy, dw * 0.2, dh * 0.07, 0, 0, TAU); ctx.fill();
        // feuilles dorées qui tombent de l'arbre
        const r = rnd(23);
        for (let i = 0; i < 18; i++) {
          const ph = (r() + t * 0.0009 * (0.6 + r())) % 1;
          const px = x + dw * (0.55 + r() * 0.26) + Math.sin(t * 0.015 + i * 2) * 30 * s - ph * dw * 0.08;
          const py = y + dh * (0.2 + ph * 0.65);
          ctx.globalAlpha = 0.7 * Math.min(1, (1 - ph) * 4);
          ctx.fillStyle = i % 4 ? '#ffc93a' : '#ff8a2a';
          ctx.save(); ctx.translate(px, py); ctx.rotate(t * 0.03 + i);
          ctx.beginPath(); ctx.ellipse(0, 0, 5 * s, 2.4 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
        // grains de lumière autour de l'arbre
        for (let i = 0; i < 16; i++) {
          const px = x + dw * (0.5 + r() * 0.35) + Math.sin(t * 0.01 + i) * 14 * s;
          const py = y + dh * (0.05 + r() * 0.45);
          ctx.globalAlpha = 0.2 + 0.35 * Math.abs(Math.sin(t * 0.02 + i * 1.7));
          ctx.fillStyle = '#fff1b0';
          ctx.beginPath(); ctx.arc(px, py, (1.2 + r() * 1.6) * s, 0, TAU); ctx.fill();
        }
      }
    }),
    port: imageArena({
      id: 'port', name: 'Terrasse du Port', low: 'assets/terrain/terrain3.webp', hd: 'assets/hd/terrain3.jpg',
      iw: 1161, ih: 864, scale: 1.5, floor: 0.84, area: [0.15, 1],
      // à gauche du quai : la mer. Si on tombe dedans, on perd une vie
      water: { side: 'l', y: 760 },
      // on peut monter sur le gros tuyau du quai et sur les transats (2 rangées)
      props: [[185, 266, 700], [650, 862, 680], [495, 655, 630]],
      style: { body: ['#8a8578', '#3a372f'], line: 'rgba(120,220,255,0.22)', top: '#c9b89a', edge: '#ffd46a', soft: '#9a8a6a', glow: '#7fe6ff' },
      preview: ['#3aa0c8', '#f2d27a'],
      fx(ctx, x, y, dw, dh, s, t) {
        const r = rnd(31);
        // reflets du soleil sur la mer
        for (let i = 0; i < 22; i++) {
          const px = x + dw * (r() * 0.3), py = y + dh * (0.7 + r() * 0.28);
          ctx.globalAlpha = 0.45 * Math.max(0, Math.sin(t * 0.04 + i * 2.3));
          ctx.fillStyle = '#fffbe0';
          ctx.fillRect(px, py, (6 + r() * 10) * s, 1.4 * s);
        }
        // runes du sol qui pulsent
        for (const [rx, ry, k] of [[0.46, 0.8, 0], [0.37, 0.95, 1.5], [0.72, 0.87, 3], [0.6, 0.72, 4.5]]) runePulse(ctx, x + dw * rx, y + dh * ry, dw * 0.07, s, t + k * 20, k % 2 ? '#8fe8ff' : '#ffe08a');
        // tourbillon de lumière autour de l'arbre flottant
        const tx = x + dw * 0.33, ty = y + dh * 0.2;
        for (let i = 0; i < 26; i++) {
          const an = t * 0.012 * (0.6 + r()) + i * 0.9, rad = dw * (0.06 + r() * 0.08);
          ctx.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(t * 0.02 + i));
          ctx.fillStyle = i % 3 ? '#fff1b0' : '#ffb84a';
          ctx.beginPath(); ctx.arc(tx + Math.cos(an) * rad, ty + Math.sin(an) * rad * 0.45, (1.2 + r() * 1.8) * s, 0, TAU); ctx.fill();
        }
        // feuilles dorées emportées vers la terrasse
        for (let i = 0; i < 14; i++) {
          const ph = (r() + t * 0.0008 * (0.6 + r())) % 1;
          const px = x + dw * (0.28 + r() * 0.1 + ph * 0.35), py = y + dh * (0.25 + ph * 0.6) + Math.sin(t * 0.02 + i) * 12 * s;
          ctx.globalAlpha = 0.75 * Math.min(1, (1 - ph) * 4);
          ctx.fillStyle = i % 3 ? '#ffc93a' : '#ff8a2a';
          ctx.save(); ctx.translate(px, py); ctx.rotate(t * 0.03 + i);
          ctx.beginPath(); ctx.ellipse(0, 0, 5 * s, 2.4 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
      }
    }),
    caillols: imageArena({
      id: 'caillols', name: 'Les Caillols', low: 'assets/terrain/terrain4.webp', hd: 'assets/hd/terrain4.jpg',
      iw: 1248, ih: 831, scale: 1.4, floor: 0.8,
      // le bout des quais du tram (blocs de pierre) à gauche et à droite
      props: [[5, 118, 583], [118, 178, 566], [997, 1047, 570], [1047, 1141, 589]],
      style: { body: ['#6f6a60', '#2a2823'], line: 'rgba(120,220,255,0.22)', top: '#7a9a4a', edge: '#ffd46a', soft: '#8a7a5a', glow: '#8fe8ff' },
      preview: ['#3f7a4a', '#f2b23a'],
      fx(ctx, x, y, dw, dh, s, t) {
        const r = rnd(47);
        // runes des rails qui pulsent
        for (const [rx, ry, k] of [[0.48, 0.64, 0], [0.42, 0.79, 1], [0.68, 0.79, 2], [0.22, 0.79, 3], [0.33, 0.95, 4], [0.62, 0.73, 5]]) runePulse(ctx, x + dw * rx, y + dh * ry, dw * 0.055, s, t + k * 17, k % 2 ? '#8fe8ff' : '#ffe08a');
        // étincelles le long des câbles du tram
        for (let i = 0; i < 3; i++) {
          const ph = (t * 0.006 + i / 3) % 1;
          const px = x + dw * (0.2 + ph * 0.55), py = y + dh * (0.02 + ph * 0.18);
          ctx.globalAlpha = 0.8 * Math.sin(ph * Math.PI);
          ctx.fillStyle = '#d8f6ff';
          ctx.beginPath(); ctx.arc(px, py, 2.6 * s, 0, TAU); ctx.fill();
        }
        // feuilles de l'arbre doré
        for (let i = 0; i < 16; i++) {
          const ph = (r() + t * 0.0009 * (0.6 + r())) % 1;
          const px = x + dw * (0.58 + r() * 0.16) + Math.sin(t * 0.015 + i * 2) * 26 * s, py = y + dh * (0.1 + ph * 0.7);
          ctx.globalAlpha = 0.7 * Math.min(1, (1 - ph) * 4);
          ctx.fillStyle = i % 4 ? '#ffc93a' : '#ff8a2a';
          ctx.save(); ctx.translate(px, py); ctx.rotate(t * 0.03 + i);
          ctx.beginPath(); ctx.ellipse(0, 0, 5 * s, 2.4 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
        // lucioles dans les arbres
        for (let i = 0; i < 22; i++) {
          const px = x + dw * r() + Math.sin(t * 0.01 + i) * 16 * s, py = y + dh * (0.2 + r() * 0.4) + Math.cos(t * 0.013 + i) * 10 * s;
          ctx.globalAlpha = 0.15 + 0.5 * Math.abs(Math.sin(t * 0.025 + i * 1.3));
          ctx.fillStyle = '#ffe9a0';
          ctx.beginPath(); ctx.arc(px, py, (1.2 + r() * 1.5) * s, 0, TAU); ctx.fill();
        }
      }
    }),
    pomme: imageArena({
      id: 'pomme', name: 'La Pomme', low: 'assets/terrain/terrain5.webp', hd: 'assets/hd/terrain5.jpg',
      iw: 1757, ih: 576, scale: 1.6, floor: 0.84,
      // on peut monter sur le toit des voitures et du camion
      props: [[0, 134, 298], [378, 508, 309], [905, 998, 312], [1020, 1118, 310], [1128, 1244, 262], [1250, 1340, 350], [1565, 1720, 346]],
      style: { body: ['#5e5c58', '#26251f'], line: 'rgba(255,220,120,0.22)', top: '#5a7a3a', edge: '#ffd46a', soft: '#7a6a4a', glow: '#ffd46a' },
      preview: ['#3a6a5a', '#f2b23a'],
      fx(ctx, x, y, dw, dh, s, t) {
        const r = rnd(59);
        // runes du parking qui pulsent
        for (const [rx, ry, k, col] of [[0.39, 0.67, 0, '#ffe08a'], [0.54, 0.76, 1.3, '#ffe08a'], [0.77, 0.84, 2.6, '#ffe08a'], [0.1, 0.86, 3.9, '#8fe8ff'], [0.86, 0.78, 5.2, '#8fe8ff']]) runePulse(ctx, x + dw * rx, y + dh * ry, dw * 0.045, s, t + k * 20, col);
        // néon du café qui grésille
        const flick = Math.sin(t * 0.21) > 0.93 ? 0.05 : 0.22 + Math.sin(t * 0.05) * 0.06;
        ctx.globalAlpha = flick;
        const ng = ctx.createRadialGradient(x + dw * 0.26, y + dh * 0.36, 0, x + dw * 0.26, y + dh * 0.36, dw * 0.06);
        ng.addColorStop(0, '#8fe8ff'); ng.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = ng; ctx.fillRect(x + dw * 0.18, y + dh * 0.2, dw * 0.16, dh * 0.32);
        // tourbillon doré autour de la tour
        for (let i = 0; i < 20; i++) {
          const an = t * 0.011 * (0.6 + r()) + i * 1.1, rad = dw * (0.03 + r() * 0.04);
          ctx.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(t * 0.02 + i));
          ctx.fillStyle = i % 3 ? '#fff1b0' : '#ffb84a';
          ctx.beginPath(); ctx.arc(x + dw * 0.4 + Math.cos(an) * rad, y + dh * 0.15 + Math.sin(an) * rad * 0.6, (1.2 + r() * 1.6) * s, 0, TAU); ctx.fill();
        }
        // feuilles de l'arbre flottant
        for (let i = 0; i < 16; i++) {
          const ph = (r() + t * 0.0009 * (0.6 + r())) % 1;
          const px = x + dw * (0.54 + r() * 0.12) + Math.sin(t * 0.015 + i * 2) * 26 * s - ph * dw * 0.05, py = y + dh * (0.2 + ph * 0.65);
          ctx.globalAlpha = 0.7 * Math.min(1, (1 - ph) * 4);
          ctx.fillStyle = i % 4 ? '#ffc93a' : '#ff8a2a';
          ctx.save(); ctx.translate(px, py); ctx.rotate(t * 0.03 + i);
          ctx.beginPath(); ctx.ellipse(0, 0, 5 * s, 2.4 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
      }
    }),
    velodrome: imageArena({
      id: 'velodrome', name: 'Stade Vélodrome', low: 'assets/terrain/terrain6.webp', hd: 'assets/hd/terrain6.jpg',
      iw: 1344, ih: 761, scale: 3, floor: 0.79, area: [0.17, 0.87], camSpan: 1500, // on se bat sur la pelouse, décor à l'échelle
      style: { body: ['#4a6a3a', '#1f2a18'], line: 'rgba(120,220,255,0.22)', top: '#4f8a3c', edge: '#8fe8ff', soft: '#3a5a2a', glow: '#8fe8ff' },
      preview: ['#2a6a9a', '#7ac04a'],
      fx(ctx, x, y, dw, dh, s, t) {
        const r = rnd(71);
        // grand cercle du rond central + runes du terrain
        runePulse(ctx, x + dw * 0.5, y + dh * 0.705, dw * 0.1, s, t, '#ffe08a');
        for (const [rx, ry, k, col] of [[0.5, 0.79, 1.2, '#ffe08a'], [0.42, 0.75, 2.4, '#8fe8ff'], [0.59, 0.75, 3.6, '#8fe8ff'], [0.61, 0.7, 4.8, '#ffe08a'], [0.36, 0.7, 6, '#8fe8ff']]) runePulse(ctx, x + dw * rx, y + dh * ry, dw * 0.035, s, t + k * 20, col);
        // projecteurs des tribunes
        for (let i = 0; i < 9; i++) {
          const px = x + dw * (0.31 + i * 0.048), py = y + dh * (0.555 + (i % 2) * 0.03);
          ctx.globalAlpha = 0.25 + 0.25 * Math.abs(Math.sin(t * 0.03 + i * 1.9));
          const g = ctx.createRadialGradient(px, py, 0, px, py, 14 * s);
          g.addColorStop(0, '#ffd98a'); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.fillRect(px - 14 * s, py - 14 * s, 28 * s, 28 * s);
        }
        // feuilles de l'arbre qui tombent sur le terrain
        for (let i = 0; i < 18; i++) {
          const ph = (r() + t * 0.0008 * (0.6 + r())) % 1;
          const px = x + dw * (0.5 + r() * 0.2) + Math.sin(t * 0.015 + i * 2) * 30 * s, py = y + dh * (0.25 + ph * 0.6);
          ctx.globalAlpha = 0.7 * Math.min(1, (1 - ph) * 4);
          ctx.fillStyle = i % 4 ? '#ffc93a' : '#ff8a2a';
          ctx.save(); ctx.translate(px, py); ctx.rotate(t * 0.03 + i);
          ctx.beginPath(); ctx.ellipse(0, 0, 5 * s, 2.4 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
        // lumière qui tourne autour de l'arbre
        for (let i = 0; i < 22; i++) {
          const an = t * 0.012 * (0.6 + r()) + i * 0.9, rad = dw * (0.06 + r() * 0.06);
          ctx.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(t * 0.02 + i));
          ctx.fillStyle = i % 3 ? '#fff1b0' : '#ffb84a';
          ctx.beginPath(); ctx.arc(x + dw * 0.61 + Math.cos(an) * rad, y + dh * 0.2 + Math.sin(an) * rad * 0.45, (1.2 + r() * 1.8) * s, 0, TAU); ctx.fill();
        }
      }
    }),
    stade: imageArena({
      id: 'stade', name: 'Stade de la Pomme', low: 'assets/terrain/terrain7.webp', hd: 'assets/hd/terrain7.jpg',
      iw: 1152, ih: 861, scale: 2.2, floor: 0.78, camSpan: 1500, // décor à l'échelle des Toys
      style: { body: ['#4a6a3a', '#1f2a18'], line: 'rgba(120,220,255,0.22)', top: '#4f8a3c', edge: '#ffd46a', soft: '#3a5a2a', glow: '#ffd46a' },
      preview: ['#3a8a6a', '#f2c24a'],
      fx(ctx, x, y, dw, dh, s, t) {
        const r = rnd(83);
        runePulse(ctx, x + dw * 0.49, y + dh * 0.52, dw * 0.14, s, t, '#ffe08a');
        for (const [rx, ry, k, col] of [[0.52, 0.6, 1.3, '#ffe08a'], [0.76, 0.735, 2.6, '#8fe8ff'], [0.82, 0.54, 3.9, '#8fe8ff'], [0.35, 0.79, 5.2, '#8fe8ff'], [0.6, 0.79, 6.5, '#ffe08a']]) runePulse(ctx, x + dw * rx, y + dh * ry, dw * 0.05, s, t + k * 20, col);
        // projecteur du stade
        ctx.globalAlpha = 0.3 + 0.12 * Math.sin(t * 0.04);
        const pg = ctx.createRadialGradient(x + dw * 0.435, y + dh * 0.265, 0, x + dw * 0.435, y + dh * 0.265, dw * 0.05);
        pg.addColorStop(0, '#fff6d0'); pg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = pg; ctx.fillRect(x + dw * 0.385, y + dh * 0.2, dw * 0.1, dh * 0.13);
        // feuilles dorées
        for (let i = 0; i < 18; i++) {
          const ph = (r() + t * 0.0009 * (0.6 + r())) % 1;
          const px = x + dw * (0.48 + r() * 0.2) + Math.sin(t * 0.015 + i * 2) * 30 * s - ph * dw * 0.06, py = y + dh * (0.2 + ph * 0.6);
          ctx.globalAlpha = 0.7 * Math.min(1, (1 - ph) * 4);
          ctx.fillStyle = i % 4 ? '#ffc93a' : '#ff8a2a';
          ctx.save(); ctx.translate(px, py); ctx.rotate(t * 0.03 + i);
          ctx.beginPath(); ctx.ellipse(0, 0, 5 * s, 2.4 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
        // lucioles au-dessus de la pelouse
        for (let i = 0; i < 18; i++) {
          const px = x + dw * r() + Math.sin(t * 0.01 + i) * 16 * s, py = y + dh * (0.45 + r() * 0.35) + Math.cos(t * 0.013 + i) * 10 * s;
          ctx.globalAlpha = 0.15 + 0.45 * Math.abs(Math.sin(t * 0.025 + i * 1.3));
          ctx.fillStyle = '#ffe9a0';
          ctx.beginPath(); ctx.arc(px, py, (1.2 + r() * 1.5) * s, 0, TAU); ctx.fill();
        }
      }
    }),
    valentine: imageArena({
      id: 'valentine', name: 'La Valentine', low: 'assets/terrain/terrain8.webp', hd: 'assets/hd/terrain8.jpg',
      iw: 1247, ih: 832, scale: 1.4, floor: 0.82,
      // le socle du poteau de droite et la boîte aux lettres jaune
      props: [[840, 945, 656], [1160, 1200, 575]],
      // premier plan : les Toys passent derrière le grand poteau, les plots et les caddies
      front: [
        [[401, 0], [431, 0], [446, 193], [462, 386], [474, 420], [490, 549], [506, 677], [520, 729], [526, 760], [541, 768], [557, 780], [550, 808], [395, 802], [395, 790], [412, 770], [422, 755], [432, 729], [425, 613], [416, 420], [414, 386], [406, 193]],
        [[166, 604], [174, 604], [176, 608], [176, 689], [164, 689], [164, 608]],
        [[227, 608], [237, 608], [240, 613], [239, 702], [225, 702], [224, 613]],
        [[303, 614], [314, 614], [317, 620], [316, 719], [301, 719], [300, 620]],
        [[394, 622], [405, 622], [408, 628], [407, 740], [392, 740], [391, 628]],
        [[0, 650], [40, 652], [100, 648], [148, 648], [148, 672], [136, 676], [132, 700], [112, 760], [104, 790], [128, 800], [138, 832], [0, 832]]
      ],
      style: { body: ['#9a8a70', '#3e3628'], line: 'rgba(120,220,255,0.22)', top: '#c9b48a', edge: '#ffd46a', soft: '#9a8a6a', glow: '#ffd46a' },
      preview: ['#2a8aa0', '#e0463a'],
      fx(ctx, x, y, dw, dh, s, t) {
        const r = rnd(97);
        runePulse(ctx, x + dw * 0.43, y + dh * 0.81, dw * 0.15, s, t, '#ffe08a');
        for (const [rx, ry, k, col] of [[0.76, 0.865, 1.5, '#ffe08a'], [0.6, 0.85, 3, '#8fe8ff'], [0.22, 0.88, 4.5, '#8fe8ff']]) runePulse(ctx, x + dw * rx, y + dh * ry, dw * 0.06, s, t + k * 20, col);
        // l'enseigne rouge s'illumine
        ctx.globalAlpha = 0.18 + 0.08 * Math.sin(t * 0.05);
        const eg = ctx.createRadialGradient(x + dw * 0.62, y + dh * 0.5, 0, x + dw * 0.62, y + dh * 0.5, dw * 0.09);
        eg.addColorStop(0, '#ff6a5a'); eg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = eg; ctx.fillRect(x + dw * 0.53, y + dh * 0.37, dw * 0.18, dh * 0.26);
        // runes des piliers qui scintillent
        for (let i = 0; i < 14; i++) {
          const left = i % 2 === 0, k = (i >> 1) / 7;
          const px = left ? x + dw * (0.34 + k * 0.035) : x + dw * (0.66 + k * 0.045), py = y + dh * (0.1 + k * 0.7);
          ctx.globalAlpha = 0.6 * Math.max(0, Math.sin(t * 0.04 - i * 0.6));
          ctx.fillStyle = '#9ff0ff';
          ctx.beginPath(); ctx.arc(px, py, 2.2 * s, 0, TAU); ctx.fill();
        }
        // feuilles de l'arbre flottant
        for (let i = 0; i < 18; i++) {
          const ph = (r() + t * 0.0009 * (0.6 + r())) % 1;
          const px = x + dw * (0.22 + r() * 0.2) + Math.sin(t * 0.015 + i * 2) * 26 * s + ph * dw * 0.05, py = y + dh * (0.12 + ph * 0.7);
          ctx.globalAlpha = 0.7 * Math.min(1, (1 - ph) * 4);
          ctx.fillStyle = i % 4 ? '#ffc93a' : '#ff8a2a';
          ctx.save(); ctx.translate(px, py); ctx.rotate(t * 0.03 + i);
          ctx.beginPath(); ctx.ellipse(0, 0, 5 * s, 2.4 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
        // tourbillon de lumière autour de l'arbre
        for (let i = 0; i < 20; i++) {
          const an = t * 0.012 * (0.6 + r()) + i * 0.9, rad = dw * (0.05 + r() * 0.06);
          ctx.globalAlpha = 0.25 + 0.4 * Math.abs(Math.sin(t * 0.02 + i));
          ctx.fillStyle = i % 3 ? '#fff1b0' : '#ffb84a';
          ctx.beginPath(); ctx.arc(x + dw * 0.3 + Math.cos(an) * rad, y + dh * 0.2 + Math.sin(an) * rad * 0.5, (1.2 + r() * 1.8) * s, 0, TAU); ctx.fill();
        }
      }
    }),
    canebiere: imageArena({
      id: 'canebiere', name: 'La Canebière', low: 'assets/terrain/terrain9.webp', hd: 'assets/hd/terrain9.jpg',
      // image en hauteur : la caméra montre le bas de la rue, on voit le haut des immeubles en sautant
      iw: 832, ih: 1248, scale: 2.2, floor: 0.7,
      // le boîtier noir du feu tricolore
      props: [[677, 714, 783]],
      style: { body: ['#5a5a5e', '#232326'], line: 'rgba(120,220,255,0.22)', top: '#6a6a70', edge: '#8fe8ff', soft: '#4a4a50', glow: '#8fe8ff' },
      preview: ['#3a7a8a', '#e8c27a'],
      fx(ctx, x, y, dw, dh, s, t) {
        const r = rnd(113);
        // runes de la place et des rails
        runePulse(ctx, x + dw * 0.6, y + dh * 0.63, dw * 0.16, s, t, '#ffe08a');
        for (const [rx, ry, k, col] of [[0.31, 0.655, 1, '#8fe8ff'], [0.39, 0.693, 2, '#8fe8ff'], [0.49, 0.75, 3, '#8fe8ff'], [0.6, 0.8, 4, '#ffe08a'], [0.73, 0.88, 5, '#8fe8ff'], [0.92, 0.625, 6, '#8fe8ff']]) runePulse(ctx, x + dw * rx, y + dh * ry, dw * 0.08, s, t + k * 18, col);
        // lumière qui court le long des lignes dorées entre les runes
        for (let i = 0; i < 3; i++) {
          const ph = (t * 0.004 + i / 3) % 1;
          const px = x + dw * (0.31 + ph * 0.42), py = y + dh * (0.655 + ph * 0.225);
          ctx.globalAlpha = 0.85 * Math.sin(ph * Math.PI);
          ctx.fillStyle = '#fff3b0';
          ctx.beginPath(); ctx.arc(px, py, 3 * s, 0, TAU); ctx.fill();
        }
        // feuilles dorées qui tombent de l'arbre flottant jusque dans la rue
        for (let i = 0; i < 20; i++) {
          const ph = (r() + t * 0.0007 * (0.6 + r())) % 1;
          const px = x + dw * (0.55 + r() * 0.35) + Math.sin(t * 0.015 + i * 2) * 30 * s - ph * dw * 0.2, py = y + dh * (0.12 + ph * 0.75);
          ctx.globalAlpha = 0.7 * Math.min(1, (1 - ph) * 4);
          ctx.fillStyle = i % 4 ? '#ffc93a' : '#ff8a2a';
          ctx.save(); ctx.translate(px, py); ctx.rotate(t * 0.03 + i);
          ctx.beginPath(); ctx.ellipse(0, 0, 5 * s, 2.4 * s, 0, 0, TAU); ctx.fill(); ctx.restore();
        }
        // lucioles au ras des pavés
        for (let i = 0; i < 22; i++) {
          const px = x + dw * r() + Math.sin(t * 0.01 + i) * 16 * s, py = y + dh * (0.55 + r() * 0.4) + Math.cos(t * 0.013 + i) * 10 * s;
          ctx.globalAlpha = 0.15 + 0.5 * Math.abs(Math.sin(t * 0.025 + i * 1.3));
          ctx.fillStyle = '#ffe9a0';
          ctx.beginPath(); ctx.arc(px, py, (1.2 + r() * 1.5) * s, 0, TAU); ctx.fill();
        }
      }
    }),
    urban: imageArena({
      id: 'urban', name: 'Urban Soccer', low: 'assets/terrain/terrain10.webp', hd: 'assets/hd/terrain10.jpg',
      iw: 1184, ih: 847, scale: 1.8, floor: 0.78, camSpan: 1500, // terrain en salle, décor à l'échelle des Toys
      style: { body: ['#3f8a3a', '#1a3a18'], line: 'rgba(120,220,255,0.22)', top: '#4fa03c', edge: '#ff8a2a', soft: '#2f6a2a', glow: '#8fe8ff' },
      preview: ['#2a6a3a', '#ff8a2a'],
      fx(ctx, x, y, dw, dh, s, t) {
        const r = rnd(127);
        // grand cercle de runes au centre du terrain
        runePulse(ctx, x + dw * 0.48, y + dh * 0.72, dw * 0.38, s, t, '#ffe08a');
        for (const [rx, ry, k, col] of [[0.18, 0.76, 1.4, '#ffe08a'], [0.76, 0.775, 2.8, '#8fe8ff'], [0.52, 0.625, 4.2, '#ffe08a'], [0.75, 0.6, 5.6, '#8fe8ff']]) runePulse(ctx, x + dw * rx, y + dh * ry, dw * 0.08, s, t + k * 20, col);
        // projecteurs du plafond
        for (const [lx, ly, k] of [[0.47, 0.14, 0], [0.89, 0.15, 1], [0.075, 0.16, 2], [0.48, 0.31, 3], [0.6, 0.34, 4], [0.38, 0.34, 5]]) {
          ctx.globalAlpha = 0.28 + 0.1 * Math.sin(t * 0.05 + k * 1.7);
          const g = ctx.createRadialGradient(x + dw * lx, y + dh * ly, 0, x + dw * lx, y + dh * ly, 34 * s);
          g.addColorStop(0, '#f4fbff'); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.fillRect(x + dw * lx - 34 * s, y + dh * ly - 34 * s, 68 * s, 68 * s);
        }
        // poussière qui flotte dans la lumière des projecteurs
        for (let i = 0; i < 30; i++) {
          const px = x + dw * r() + Math.sin(t * 0.008 + i) * 20 * s;
          const py = y + dh * ((r() * 0.5 + t * 0.00025 * (0.5 + r())) % 0.55 + 0.15);
          ctx.globalAlpha = 0.12 + 0.3 * Math.abs(Math.sin(t * 0.02 + i * 1.3));
          ctx.fillStyle = '#ffffff';
          ctx.beginPath(); ctx.arc(px, py, (0.8 + r() * 1.2) * s, 0, TAU); ctx.fill();
        }
        // étincelles au ras de la pelouse
        for (let i = 0; i < 16; i++) {
          const px = x + dw * (0.1 + r() * 0.8), py = y + dh * (0.62 + r() * 0.2) - ((t * 0.4 + i * 37) % 60) * s;
          ctx.globalAlpha = 0.5 * Math.abs(Math.sin(t * 0.03 + i));
          ctx.fillStyle = i % 2 ? '#ffe08a' : '#8fe8ff';
          ctx.beginPath(); ctx.arc(px, py, 1.6 * s, 0, TAU); ctx.fill();
        }
      }
    }),
    // le repaire de Toyran : la nef de Notre-Dame de la Garde, envahie par sa magie toyesque.
    // On s'y bat contre lui ; l'arène rejoint la liste une fois Toyran battu (voir toyran.js)
    garde: imageArena({
      id: 'garde', name: 'Notre-Dame de la Garde', low: 'assets/terrain/terrain11.webp', hd: 'assets/terrain/terrain11.webp',
      iw: 1152, ih: 864, scale: 1.45, floor: 0.862, area: [0.1, 0.9], // les gros piliers du premier plan servent de murs
      // les deux autels blancs des chapelles latérales
      props: [[118, 245, 637], [913, 1035, 637]],
      style: { body: ['#8a6a5a', '#2a1e1a'], line: 'rgba(120,255,230,0.22)', top: '#c9b28a', edge: '#ffd46a', soft: '#7a3a2a', glow: '#8fe8ff' },
      preview: ['#6a2420', '#f2d48a'],
      fx(ctx, x, y, dw, dh, s, t) {
        const r = rnd(131);
        // les deux cercles de runes de Toyran : l'or devant l'autel, le turquoise sous les Toys
        runePulse(ctx, x + dw * 0.502, y + dh * 0.71, dw * 0.13, s, t, '#ffe08a');
        runePulse(ctx, x + dw * 0.503, y + dh * 0.855, dw * 0.12, s, t + 60, '#8fe8ff');
        // lumière qui remonte la ligne de runes entre les deux cercles
        for (let i = 0; i < 3; i++) {
          const ph = (t * 0.005 + i / 3) % 1;
          ctx.globalAlpha = 0.85 * Math.sin(ph * Math.PI);
          ctx.fillStyle = i % 2 ? '#fff3b0' : '#bffcff';
          ctx.beginPath(); ctx.arc(x + dw * 0.503, y + dh * (0.855 - ph * 0.145), 3 * s, 0, TAU); ctx.fill();
        }
        // les maquettes de bateaux suspendues se balancent… et des grains d'or flottent sous la voûte
        for (let i = 0; i < 28; i++) {
          const px = x + dw * (0.15 + r() * 0.7) + Math.sin(t * 0.01 + i) * 16 * s;
          const py = y + dh * ((r() * 0.7 + t * 0.0003 * (0.5 + r())) % 0.75 + 0.05);
          ctx.globalAlpha = 0.2 + 0.4 * Math.abs(Math.sin(t * 0.02 + i * 1.3));
          ctx.fillStyle = i % 3 ? '#ffe9a8' : '#9dffe0';
          ctx.beginPath(); ctx.arc(px, py, (1.2 + r() * 1.6) * s, 0, TAU); ctx.fill();
        }
        // étincelles turquoise qui montent du cercle
        for (let i = 0; i < 12; i++) {
          const px = x + dw * (0.43 + r() * 0.15), py = y + dh * (0.86 + r() * 0.04) - ((t * 0.35 + i * 41) % 70) * s;
          ctx.globalAlpha = 0.5 * Math.abs(Math.sin(t * 0.03 + i));
          ctx.fillStyle = '#8fe8ff';
          ctx.beginPath(); ctx.arc(px, py, 1.6 * s, 0, TAU); ctx.fill();
        }
      }
    })
  };
  for (const k in STAGES) {
    STAGES[k].id = k;
    STAGES[k].main = STAGES[k].platforms[0];
  }
  // ciel étoilé animé utilisé comme fond des menus
  const menuSky = {
      ready: true,
      bg(ctx, W, H, cam, t) {
        ctx.fillStyle = '#06010d'; ctx.fillRect(0, 0, W, H);
        const neb = [[0.3, 0.35, '#5b1a9e'], [0.75, 0.6, '#1a3a9e'], [0.55, 0.2, '#9e1a7a']];
        for (const [nx, ny, c] of neb) {
          const x = W * nx - cam.x * 0.03, y = H * ny;
          const gr = ctx.createRadialGradient(x, y, 0, x, y, H * 0.6);
          gr.addColorStop(0, c + 'aa'); gr.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
        }
        const r = rnd(7);
        for (let i = 0; i < 140; i++) {
          const par = 0.02 + r() * 0.08;
          const x = ((r() * W * 1.5 - cam.x * par) % W + W) % W, y = r() * H;
          ctx.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.03 + i * 1.7));
          ctx.fillStyle = i % 9 === 0 ? '#c9a0ff' : '#fff';
          const s = r() * 2.5 + 0.5;
          ctx.fillRect(x, y, s, s);
        }
        ctx.globalAlpha = 1;
        // cristaux flottants
        for (let i = 0; i < 6; i++) {
          const x = ((i * 280 + 100 - cam.x * 0.15) % (W + 300) + W + 300) % (W + 300) - 150;
          const y = H * (0.3 + (i % 3) * 0.18) + Math.sin(t * 0.02 + i) * 15;
          const s = (16 + (i % 3) * 10) * (H / 900);
          ctx.fillStyle = 'rgba(160,90,255,0.55)';
          ctx.beginPath(); ctx.moveTo(x, y - s * 2); ctx.lineTo(x + s, y); ctx.lineTo(x, y + s * 2); ctx.lineTo(x - s, y); ctx.closePath(); ctx.fill();
        }
      }
  };
  UT.STAGES = STAGES;
  UT.STAGE_ORDER = ['jade', 'cite', 'port', 'caillols', 'pomme', 'stade', 'velodrome', 'valentine', 'canebiere', 'urban'];
  UT.menuSky = menuSky;
  UT.drawPlatform = drawPlatform;

  // ---------------- Effets dessinés (planche fx de chaque Toy) ----------------
  // n° d'image dans la planche fx (3×2) : punch / arc / burst = impacts, les autres = effets de spéciaux
  // proj : type de projectile -> [image, taille (× rayon), mouvement]
  // couleur des bulles de chaque Toy (assez foncée pour se lire sur le blanc)
  const VOIX = {
    elsaho: '#1173cf', nasta: '#4b3bd1', banane: '#9a1fe0', dadil: '#b07a00', branlyx: '#d63a86', mtn: '#9e1230', yohan: '#1c3fa8',
    bena: '#7a4a1e', tyzus: '#0a8f9e', toumi: '#e0182a', yac6: '#d97700', ngako: '#12924a', tkn: '#d1440c', toyran: '#12857a', amir: '#1c2a55'
  };
  UT.VOIX = VOIX;
  const VFX = {
    // 0 éclair, 1 étoile d'impact, 2 boule de feu, 3 ballon, 4 fenêtre de code, 5 trait bleu
    elsaho: { punch: 1, arc: 5, burst: 1, shock: 4, rise: 0,
      proj: { ball: [2, 5.2], wave: [0, 5], foot: [3, 4.6, 'vers'], ecran: ['portail', 6.7, 'porte'] }, portail: 'portail' },
    // 0 orbe sombre, 1 croissant, 2 pics, 3 cercle au sol, 4 flamme, 5 étoile
    banane: { punch: 4, arc: 1, burst: 5, pillar: 2, ring: 3, counter: 5,
      proj: { hole: [0, 5, 'spin'], flaque: ['flaque', 3.6, 'flaque'] }, flaque: 'flaque', mousse: 'mousse' },
    // 0 patte dorée, 1 chien, 2 croissant doré, 3 patte au sol, 4 poussière, 5 étoiles
    branlyx: { punch: 0, arc: 2, burst: 5, pillar: 3, shock: 3,
      proj: { orb: [1, 3.4, 'bob'], wave: [4, 4.4], chien: [1, 3.6, 'galop'] } },
    // 0 jeton V, 1 manette, 2 croissant violet, 3 mangas, 4 touches, 5 pics violets
    tyzus: { punch: 4, arc: 2, burst: 5, shock: 5, rise: 2,
      proj: { pad: [1, 3.6, 'spin'], coin: [0, 3.4, 'flip'], page: [3, 4, 'spin'], touches: [4, 3.3] } },
    // 0 giclée de lait, 1 brique de lait, 2 croissant violet, 3 étoile violette, 4 vague de lait, 5 volutes
    // Nasta : 0 lait qui éclabousse, 1 brique de lait, 2 croissant violet, 3 étoile violette, 4 vague de lait, 5 volutes du manga
    nasta: { punch: 3, arc: 2, burst: 3, splash: 'lait', rise: 4, manga: 5,
      proj: { orb: [1, 3.4, 'bob'], carton: [1, 3.4, 'tumble'] } },
    // 0 pigeon ailes ouvertes, 1 pigeon qui plane, 2 étoile dorée, 3 croissant doré, 4 ballon, 5 couronne
    // 'flap' : alterne deux images (le pigeon bat des ailes)
    mtn: { plumes: 'plumes', punch: 2, arc: 3, burst: 2,
      proj: { bird: [1, 3.6, 'flap', 0] } },
    // 0 comète dorée, 1 explosion, 2 marque de colère, 3 croissant doré, 4 cercle violet au sol, 5 étincelle
    dadil: { punch: 5, burst: 1, arc: 3, ring: 4,
      proj: { ball: [0, 3.3], onde: [4, 4.6], chechia: ['chechia-vole', 2.9, 'spin'] } },
    // 0 boule de toile, 1 fil de toile, 2 toile, 3 arc cyan, 4 explosion, 5 arc bleu
    toumi: { punch: 4, burst: 4, arc: 5,
      proj: { web: [0, 3.0], piege: [2, 4.4, 'sol'] } },
    // Manoxlababy : 0 étoile dorée, 1 notes de musique, 2 arc bleu, 3 onde violette, 4 croissant doré, 5 traits d'impact
    yohan: { punch: 0, burst: 0, arc: 2, ring: 3, counter: 0, ballon: 'ballon',
      proj: { ballon: ['ballon', 2.1, 'roule'] } },
    // Ngako : 0 explosion, 1 traînée de vitesse, 2 croissant vert et or, 3 éclat au sol, 4 carapace verte, 5 étincelle
    ngako: { punch: 0, burst: 0, arc: 2, rise: 2, shock: 3, dash: 'sprint',
      proj: { streak: [1, 3.4] } },
    // Nadir TKN : 0 étoile d'impact, 1 traînée de vitesse, 2 croissant, 3 balayage, 4 bouclier doré, 5 étincelles
    tkn: { punch: 0, burst: 0, dash: 1, arc: 2, rise: 2, sweep: 3, shield: 4, counter: 5, marteau: 'marteau',
      proj: { lame: [3, 4.6] } },
    // Bena (case vide sautée) : 0 étincelle dorée, 1 grand croissant, 2 petit croissant, 3 éclat au sol, 4 étoiles
    bena: { punch: 0, burst: 0, arc: 2,
      proj: { ball: ['mains', 3.5] }, mains: 'mains' },
    // YAC6 : 0 bouclier, 1 bulle, 2 arc bleu, 3 cercle au sol, 4 étincelle bleue, 5 éclats tout autour
    yac6: { punch: 4, burst: 4, arc: 2, ring: 3, heal: 5, bouclier: 0, bulle: 'bulle', branche: 'branche', arbre: 'arbre', racines: 'racines', tourbillon: 'tourbillon', impact: 'impact', pics: 'pics',
      proj: { dragon: ['dragon', 8, 'serpent'], racines: ['racines', 5.2, 'racine'] } },
    // 0 talisman enflammé, 1 anneau runique, 2 cercle au sol, 3 disque runique, 4 éclat, 5 orbe
    toyran: { punch: 4, burst: 4, ring: 2,
      proj: { ball: [0, 4.4], orb: [1, 3.3, 'spin'] } }
  };
  UT.VFX = VFX;

  // bras de bois : on montre les `L` derniers centimètres du bras (le poing est au bout), avec un bord arrondi et tracé côté épaule
  let toile = null;
  function dessineBras(ctx, im, x, y, sens, long, h, L) {
    const Q = 3, W = Math.ceil((long + 8) * Q), Hh = Math.ceil(h * Q); toile = toile || document.createElement('canvas');
    if (toile.width !== W || toile.height !== Hh) { toile.width = W; toile.height = Hh; }
    const c = toile.getContext('2d'); c.setTransform(Q, 0, 0, Q, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, long + 8, h);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(im, L - long + 4, 0, long, h);
    c.globalCompositeOperation = 'destination-in'; c.beginPath(); c.moveTo(12, 0); c.quadraticCurveTo(-4, h / 2, 12, h); c.lineTo(long + 8, h); c.lineTo(long + 8, 0); c.closePath(); c.fill();
    c.globalCompositeOperation = 'source-atop'; c.strokeStyle = '#1c100a'; c.lineWidth = 3; c.beginPath(); c.moveTo(12, 0); c.quadraticCurveTo(-4, h / 2, 12, h); c.stroke();
    ctx.save(); ctx.translate(x, y); ctx.scale(sens, 1); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium'; ctx.drawImage(toile, 0, 0, W, Hh, -4, -h / 2, long + 8, h); ctx.restore();
  }

  // ---------------- Projectiles ----------------
  // ennemi le plus proche d'un point (les Soldats-Clés du mode Histoire comptent aussi)
  UT.cible = function (g, me, x, y, max) {
    let best = null, bd = max || 1e9;
    const vois = (o, cy) => { const d = Math.hypot(o.x - x, cy - y); if (d < bd) { bd = d; best = { x: o.x, y: o.y, cy, f: o }; } };
    for (const f of g.fighters) if (f !== me && !f.out && !(f.respawnT > 0) && !(g.teams && f.team === me.team)) vois(f, f.centerY);
    if (g.soldats && me.team === 0) for (const s of g.soldats) if (s.st !== 'ko') vois(s, s.y - s.T.h / 2);
    return best;
  };
  class Proj {
    constructor(o) {
      Object.assign(this, o);
      // apparence fixée au lancer (un projectile renvoyé garde son image)
      this.vfxId = o.owner.ch && o.owner.ch.id;
      this.t = 0;
      this.dead = false;
      this.team = o.owner.team;
      this.hitsLeft = o.hits || 1;
      this.hitCD = new Map();
      this.dir = Math.sign(o.vx) || o.owner.facing;
    }
    // fin du projectile : éclat de couleur, + l'effet de sa planche s'il en a un (ex. le lait qui éclabousse)
    pop(g, s) {
      this.dead = true;
      g.fx.burst(this.x, this.y, this.color, s);
      if (this.splash) g.fx.vfx({ ch: { id: this.vfxId } }, this.splash, this.x, this.y, this.splashSize || 130, { life: 20 });
    }
    update(g) {
      this.t++;
      if (this.type === 'hole') {
        this.vx *= 0.985;
        for (const f of g.fighters) {
          if (f === this.owner || f.out || f.respawnT > 0 || (g.teams && f.team === this.team)) continue;
          const dx = this.x - f.x, dy = this.y - f.centerY;
          const d = Math.hypot(dx, dy);
          if (d < this.pullR && d > 10) {
            const k = (1 - d / this.pullR) * this.pull / 60;
            f.vx += dx / d * k; f.vy += dy / d * k * 0.6;
          }
        }
      }
      if (this.type === 'bird') this.vy *= 0.97;
      if (this.grav) this.vy += this.grav / 60;
      if (this.orbite && !this.tourne(g)) return;
      if (this.suit) this.poursuit(g);
      if (this.retour && !this.revient(g)) return;
      if (this.type === 'page') this.vy += 1300 / 60;
      if (this.type === 'carton') this.vy += 1500 / 60;
      if (this.type === 'web') this.vx *= 0.985;
      if (this.tick) this.tick(g, this);
      const x0 = this.x, y0 = this.y;
      this.x += this.vx / 60; this.y += this.vy / 60;
      if (this.t >= this.life) this.pop(g, this.type === 'hole' ? 1.6 : 0.8);
      if (this.rebond || this.sol) this.rebondit(g, x0, y0);
      // collision avec les plateformes solides
      for (const p of g.stage.platforms) {
        if (!this.dead && p.solid && this.type !== 'wave' && !this.ghost && !this.rebond && !this.sol && this.x > p.x && this.x < p.x + p.w && this.y > p.y + 4 && this.y < p.y + p.h) this.pop(g, 0.7);
      }
      if (this.type === 'wave') {
        // reste au sol : disparaît hors de la plateforme
        let onP = false;
        for (const p of g.stage.platforms) if (p.solid && this.x > p.x - 10 && this.x < p.x + p.w + 10) onP = true;
        if (!onP) this.dead = true;
        if (this.t % 2 === 0) g.fx.dust(this.x, this.y + 20, 0, 0.5, this.color2);
      }
      if (!this.dead && this.t % 2 === 0 && this.type !== 'wave' && !this.noTrail) g.fx.add({ type: 'dot', x: this.x, y: this.y, vx: -this.vx * 0.05 + (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, life: 16, size: this.r * 0.4, color: this.color });
    }
    // ---- comportements des attaques spéciales (réglés dans techniques.js) ----
    // tourne autour de son lanceur : { ph: angle de départ, w: vitesse, R: rayon }
    tourne(g) {
      const o = this.owner, O = this.orbite;
      if (o.out || o.respawnT > 0) { this.pop(g, 0.5); return false; }
      const a = O.ph + this.t * O.w, R = O.R * Math.min(1, this.t / 12);
      this.vx = (o.x + Math.cos(a) * R - this.x) * 60; this.vy = (o.y - 62 + Math.sin(a) * R * 0.5 - this.y) * 60;
      this.dir = Math.sin(a) > 0 === O.w > 0 ? -1 : 1;
      return true;
    }
    // va vers l'ennemi le plus proche : { v: vitesse, k: souplesse }. Un projectile au sol ne suit que de côté.
    poursuit(g) {
      const c = this.leurre || UT.cible(g, this.owner, this.x, this.y), S = this.suit; // leurre : un pigeon, pour le chiot
      if (this.pause > 0) { this.pause--; return; } // vient de rebondir sur quelqu'un
      if (!c) return;
      const dx = c.x - this.x, dy = c.cy - this.y, d = Math.hypot(dx, dy) || 1;
      if (this.sol) {
        if (Math.abs(dx) > 14) this.vx += clamp(Math.sign(dx) * S.v - this.vx, -S.k, S.k);
        if (this.auSol && Math.abs(dx) < 190 && dy < -50 && dy > -330) { this.vy = -Math.min(1150, 520 - dy * 2); this.auSol = false; } // il saute sur sa proie
      } else {
        this.vx += clamp(dx / d * S.v - this.vx, -S.k, S.k); this.vy += clamp(dy / d * S.v - this.vy, -S.k, S.k);
      }
      if (Math.abs(this.vx) > 30) this.dir = Math.sign(this.vx);
    }
    // boomerang : { t: moment du demi-tour, v: vitesse du retour, prend(owner, g): s'il est rattrapé }
    revient(g) {
      const o = this.owner, B = this.retour;
      if (this.t < B.t) { this.vx *= B.f || 0.965; return true; }
      if (this.t === Math.ceil(B.t)) { this.hitCD.clear(); this.suit = null; }
      if (o.out || o.respawnT > 0) return true;
      const dx = o.x - this.x, dy = o.y - (B.h === undefined ? 60 : B.h) - this.y, d = Math.hypot(dx, dy) || 1, k = B.k || 70;
      this.vx += clamp(dx / d * B.v - this.vx, -k, k);
      if (!this.sol) this.vy += clamp(dy / d * B.v - this.vy, -k, k);
      if (Math.abs(this.vx) > 60) this.dir = Math.sign(this.vx);
      if (d < 58 || (this.sol && Math.abs(dx) < 40 && Math.abs(dy) < 130)) {
        this.dead = true;
        if (B.prend) B.prend(o, g);
        return false;
      }
      return true;
    }
    // rebondit sur le sol, les plateformes et les murs (rebond : nombre restant) ; sol : court par terre sans tomber
    rebondit(g, x0, y0) {
      const h = this.pied === undefined ? this.r : this.pied, main = g.stage.main;
      this.auSol = false;
      for (const p of g.stage.platforms) {
        if (this.dead) return;
        if (this.vy >= 0 && this.x > p.x && this.x < p.x + p.w && y0 + h <= p.y + 3 && this.y + h >= p.y) {
          this.y = p.y - h;
          if (this.sol) { this.vy = 0; this.auSol = true; this.surP = p; } else this.choc(g, 'sol');
        } else if (p.solid && this.y + h > p.y + 6 && this.y - h < p.y + p.h && this.x > p.x && this.x < p.x + p.w) {
          if (x0 <= p.x || x0 >= p.x + p.w) { this.x = x0; this.choc(g, 'mur'); }
          else if (this.vy < 0 && y0 >= p.y + p.h - 4) { this.y = y0; this.vy = -this.vy; }
          else this.pop(g, 0.7);
        }
      }
      // au bord de l'arène : il fait demi-tour au lieu de tomber
      if (this.sol && this.auSol && this.surP === main && !this.dead) {
        const l = main.x + 12, r = main.x + main.w - 12;
        if ((this.x < l && this.vx < 0) || (this.x > r && this.vx > 0)) { this.x = clamp(this.x, l, r); this.choc(g, 'mur'); }
      }
    }
    choc(g, ou) {
      if (ou === 'mur') { this.vx = -this.vx; this.dir = -this.dir; } else this.vy = -Math.max(Math.abs(this.vy) * (this.elan || 0.8), this.saut || 0);
      this.hitCD.clear(); // après un rebond, il peut toucher de nouveau
      if (this.sol) return;
      if (this.auRebond) this.auRebond(g, this, ou);
      if (this.rebond-- <= 0) return this.pop(g, 0.7);
      g.fx.ring(this.x, this.y + (ou === 'sol' ? this.r * 0.7 : 0), this.color, 26);
      UT.Audio.play('land');
    }
    // après avoir touché quelqu'un sans disparaître : il repart en sens inverse (rico) ou recule un instant (suit)
    touche(v, g) {
      if (this.rico) { this.vx = -this.vx; this.dir = -this.dir; this.vy = -(this.saut || 380); }
      else if (this.suit) { this.vx = -this.dir * 460; this.vy = this.sol ? -420 : -260; this.pause = this.suit.pause || 24; this.auSol = false; }
    }

    // dragon : l'image est coupée en tranches qui montent et descendent, son corps ondule
    dessineSerpent(ctx, fr, size, d) {
      const N = 16, k = size / Math.max(fr.w, fr.h), w = fr.w * k, h = fr.h * k, im = fr.hd || fr.c, sw = fr.w / N;
      ctx.save();
      const o = this.owner; // il sort des mains du golem : on ne voit que ce qui les a dépassées
      if (this.t < 30 && o && o.facing === d) { ctx.beginPath(); ctx.rect(d > 0 ? o.x + 50 : o.x - 50 - 900, this.y - 500, 900, 1000); ctx.clip(); }
      ctx.translate(this.x, this.y); ctx.scale(d, 1); ctx.rotate(Math.atan2(this.vy, Math.abs(this.vx) + 200) * 0.7);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
      for (let i = 0; i < N; i++) { // la tête (à droite) bouge moins que la queue
        const a = (1 - i / N) * h * 0.09, y = Math.sin(this.t * 0.28 + i * 0.42) * a;
        ctx.drawImage(im, i * sw, 0, Math.min(sw + 1, fr.w - i * sw), fr.h, -w * 0.82 + i * w / N, -h / 2 + y, w / N + 0.8, h);
      }
      ctx.restore();
    }
    // racines : des pointes sortent du sol, puis elles jaillissent et se referment, et rentrent à la fin
    // (la cage entière passe derrière l'ennemi, puis ses barreaux de devant passent devant lui)
    dessineRacines(ctx, fr, size, fond) {
      if (!fond && this.t >= 20) fr = UT.Sprites.vfx('yac6', 'barreaux') || fr;
      if (fond && this.t < 20) return;
      const t = this.t, h = t < 20 ? 0.08 + t * 0.007 + 0.05 * Math.abs(Math.sin(t * 0.7)) : t < 26 ? 0.22 + (t - 20) / 6 * 0.9 : t < 30 ? 1.12 - (t - 26) * 0.03 : clamp((78 - t) / 10, 0.05, 1);
      const vu = Math.min(1, h * 1.15);
      if (t < 20) { // le sol s'éclaire : c'est ici que ça va sortir
        ctx.save(); ctx.globalAlpha = 0.25 + 0.35 * t / 20; ctx.fillStyle = this.color; ctx.strokeStyle = this.color2; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.ellipse(this.x, this.y + 28, size * 0.42, 11, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.restore();
      }
      ctx.save(); ctx.beginPath(); ctx.rect(this.x - size, this.y + 30 - size * 1.3, size * 2, size * 1.3); ctx.clip();
      UT.Sprites.drawVfx(ctx, fr, this.x + (t < 20 ? Math.sin(t * 2.1) * 2 : 0), this.y + 32, size, { bottom: true, sx: 0.8 + 0.2 * vu, sy: h });
      ctx.restore();
    }

    // Power Shot : traînée aux couleurs de la RDC (bleu, jaune, rouge, jaune, bleu), qui ondule et s'allonge avec la vitesse du ballon
    traine(ctx, size, d) {
      const k = clamp((Math.abs(this.vx) - 700) / 1300, 0, 1), L = size * (1.3 + 3.4 * k) * Math.min(1, this.t / 7), N = 12, r = size * 0.44;
      const B = [[-1, -0.42, '#3eacf6', 0.86], [-0.42, -0.27, '#ffd62e', 0.94], [-0.27, 0.27, '#d6182c', 1], [0.27, 0.42, '#ffd62e', 0.94], [0.42, 1, '#3eacf6', 0.86]];
      const pt = (u, h) => [this.x - d * L * u, this.y + r * h * (1 - u * 0.62) + Math.sin(this.t * 0.55 - u * 6) * size * 0.13 * u]; // u : 0 au ballon, 1 au bout
      const bande = (h0, h1, l) => { ctx.beginPath(); for (let i = 0; i <= N; i++) ctx.lineTo(...pt(i / N * l, h0)); ctx.lineTo(...pt(Math.min(1, l + 0.1), (h0 + h1) / 2)); for (let i = N; i >= 0; i--) ctx.lineTo(...pt(i / N * l, h1)); ctx.closePath(); };
      ctx.save(); ctx.lineJoin = 'round'; ctx.strokeStyle = '#1c100a'; ctx.lineWidth = 5;
      for (const [h0, h1, , l] of B) { bande(h0, h1, l * 0.9); ctx.stroke(); }
      for (const [h0, h1, c, l] of B) { bande(h0, h1, l * 0.9); ctx.fillStyle = c; ctx.fill(); }
      ctx.restore();
    }

    // ce qui se dessine derrière les Toys
    drawFond(ctx) {
      const X = UT.DESSIN && UT.DESSIN[this.type]; if (X && X.fond) return X.fond(ctx, this);
      if (this.type === 'mouv' && this.wave === 9) { UT.Duo.dessineProj(ctx, this); return; } // attaque en duo : les ennemis emportés restent visibles devant
      const V = this.type === 'racines' && VFX[this.vfxId] && VFX[this.vfxId].proj.racines, vf = V && UT.Sprites.vfx(this.vfxId, V[0]);
      if (vf) this.dessineRacines(ctx, vf, this.r * V[1], true);
    }

    draw(ctx, t) {
      if (this.type === 'zone') return; // dessiné par ses effets
      const X = UT.DESSIN && UT.DESSIN[this.type]; if (X) { if (X.devant) X.devant(ctx, this); return; } // projectiles des nouveaux Toys (js/nouveaux.js)
      if (this.type === 'mouv' && UT.Mouv.drawProj(ctx, this)) return;
      // effet de la planche fx du Toy (boule de feu, chien, manette…)
      const V = VFX[this.vfxId] && VFX[this.vfxId].proj && VFX[this.vfxId].proj[this.type];
      const fi = V && V[2] === 'flap' && Math.floor(this.t / 5) % 2 ? V[3] : V && V[0];
      const vf = V && UT.Sprites && UT.Sprites.vfx(this.vfxId, fi);
      if (vf) {
        const mode = V[2], d = this.dir || 1;
        if (mode === 'racine') return this.dessineRacines(ctx, vf, this.r * V[1]);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const gl = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r * 1.7);
        gl.addColorStop(0, this.color); gl.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = this.type === 'hole' ? 0.6 : 0.35; ctx.fillStyle = gl;
        ctx.beginPath(); ctx.arc(this.x, this.y, this.r * 1.7, 0, TAU); ctx.fill();
        ctx.restore();
        const size = this.r * V[1] * Math.min(1, 0.55 + this.t / 10);
        const o = { flip: d };
        let y = this.y;
        if (mode === 'spin') o.rot = this.t * (this.type === 'hole' ? 0.12 : 0.3) * d;
        if (mode === 'roule') { o.rot = this.t * 0.45 * d; this.traine(ctx, size, d); }
        if (mode === 'tumble') o.rot = this.t * 0.14 * d;
        if (mode === 'flip') o.sx = Math.max(0.2, Math.abs(Math.cos(this.t * 0.35)));
        if (mode === 'bob') { y += Math.sin(this.t * 0.6) * 4; o.rot = Math.sin(this.t * 0.6) * 0.08; }
        if (mode === 'vers') o.rot = Math.atan2(this.vy, Math.abs(this.vx)) * d; // tourné vers là où il va
        if (mode === 'galop') { y += -Math.abs(Math.sin(this.t * 0.4)) * 9 + this.r * 0.2; o.rot = Math.sin(this.t * 0.4) * 0.12; }
        if (mode === 'bat') o.sx = o.sy = 1 + Math.sin(this.t * 0.5) * 0.14;
        if (mode === 'porte') { y += 60 - size * 0.46; o.sx = 1 + Math.sin(this.t * 0.09) * 0.04; } // posé sur le sol
        if (mode === 'flaque') { const a = clamp(Math.min(this.t / 8, (this.life || 200) - this.t) / 1, 0, 1); return UT.Sprites.drawVfx(ctx, vf, this.x, this.y + 26, this.r * V[1], { bottom: true, sy: 0.75 + 0.05 * Math.sin(this.t * 0.12), sx: Math.min(1, 0.4 + this.t / 10), alpha: a }); }
        if (mode === 'sol') { o.sy = 0.32; y += 4; }
        if (mode === 'serpent') return this.dessineSerpent(ctx, vf, size, d);
        if (this.type === 'page') o.flip = 1;
        UT.Sprites.drawVfx(ctx, vf, this.x, y, size, o);
        return;
      }
      // pigeon (MTN Unity) : le pigeon de la planche, qui bat des ailes, avec une lueur dorée
      if (this.type === 'bird') {
        const id = this.owner.ch && this.owner.ch.id, S = UT.Sprites;
        const fr = S && S.chars[id] && S.get(id, 'bird', 0);
        if (fr) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const gl = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.r * 1.8);
          gl.addColorStop(0, this.color2); gl.addColorStop(0.4, this.color); gl.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = 0.45; ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(this.x, this.y, this.r * 1.8, 0, TAU); ctx.fill();
          ctx.restore();
          const flap = Math.sin(this.t * 0.9);
          S.draw(ctx, id, fr, { x: this.x, y: this.y + (fr.ay - fr.top) * S.chars[id].scale * 0.5, facing: this.dir,
            scale: 0.95, sqy: 0.75 + 0.25 * Math.abs(flap), rot: Math.atan2(this.vy, Math.abs(this.vx)) * 57.3 });
          return;
        }
      }
      // jeton (Tyzus) : pièce bleue avec un V, qui tourne sur elle-même
      if (this.type === 'coin' || this.type === 'pad' || this.type === 'page') {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.globalCompositeOperation = 'lighter';
        const gl = ctx.createRadialGradient(0, 0, 0, 0, 0, this.r * 2.1);
        gl.addColorStop(0, this.color2); gl.addColorStop(0.4, this.type === 'coin' ? '#a86bff' : this.color); gl.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.5; ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, this.r * 2.1, 0, TAU); ctx.fill();
        // traînée
        ctx.globalAlpha = 0.35; ctx.fillStyle = this.type === 'coin' ? '#8a5bff' : this.color;
        ctx.beginPath(); ctx.ellipse(-this.dir * this.r * 1.4, 0, this.r * 1.6, this.r * 0.45, 0, 0, TAU); ctx.fill();
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        const R = this.r;
        if (this.type === 'coin') {
          ctx.scale(Math.max(0.25, Math.abs(Math.cos(this.t * 0.35))), 1);
          const cg = ctx.createLinearGradient(0, -R, 0, R);
          cg.addColorStop(0, '#9fd2ff'); cg.addColorStop(0.5, '#2f7bff'); cg.addColorStop(1, '#1b3fa8');
          ctx.fillStyle = '#d9c3ff'; ctx.beginPath(); ctx.arc(0, 0, R, 0, TAU); ctx.fill();
          ctx.fillStyle = cg; ctx.beginPath(); ctx.arc(0, 0, R * 0.8, 0, TAU); ctx.fill();
          ctx.font = '900 ' + Math.round(R * 1.15) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.lineWidth = 4; ctx.strokeStyle = '#123078'; ctx.strokeText('V', 0, 2); ctx.fillStyle = '#ffffff'; ctx.fillText('V', 0, 2);
        } else if (this.type === 'pad') {
          ctx.rotate(this.t * 0.35 * this.dir);
          ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#2a1f4a';
          ctx.beginPath();
          ctx.moveTo(-R * 1.1, -R * 0.35); ctx.quadraticCurveTo(-R * 1.1, -R * 0.65, -R * 0.6, -R * 0.6); ctx.lineTo(R * 0.6, -R * 0.6);
          ctx.quadraticCurveTo(R * 1.1, -R * 0.65, R * 1.1, -R * 0.35); ctx.lineTo(R * 1.25, R * 0.5); ctx.quadraticCurveTo(R * 1.2, R * 0.85, R * 0.8, R * 0.7);
          ctx.lineTo(R * 0.4, R * 0.3); ctx.lineTo(-R * 0.4, R * 0.3); ctx.lineTo(-R * 0.8, R * 0.7); ctx.quadraticCurveTo(-R * 1.2, R * 0.85, -R * 1.25, R * 0.5); ctx.closePath();
          ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#7fd0ff'; ctx.fillRect(-R * 0.75, -R * 0.12, R * 0.4, R * 0.14); ctx.fillRect(-R * 0.62, -R * 0.25, R * 0.14, R * 0.4);
          ctx.fillStyle = this.color; for (const [bx, by] of [[0.55, -0.22], [0.75, -0.02], [0.35, -0.02], [0.55, 0.16]]) { ctx.beginPath(); ctx.arc(R * bx, R * by, R * 0.09, 0, TAU); ctx.fill(); }
        } else {
          // page de manga
          ctx.rotate(this.t * 0.25 * this.dir);
          ctx.fillStyle = '#f7f5ff'; ctx.strokeStyle = '#2a2240'; ctx.lineWidth = 2;
          ctx.fillRect(-R * 0.7, -R * 0.9, R * 1.4, R * 1.8); ctx.strokeRect(-R * 0.7, -R * 0.9, R * 1.4, R * 1.8);
          ctx.strokeStyle = '#6b6385'; ctx.lineWidth = 1.5;
          ctx.strokeRect(-R * 0.55, -R * 0.75, R * 1.1, R * 0.7); ctx.strokeRect(-R * 0.55, R * 0.05, R * 0.5, R * 0.7); ctx.strokeRect(R * 0.05, R * 0.05, R * 0.5, R * 0.7);
        }
        ctx.restore();
        return;
      }
      // toile (Toumi) : filet blanc qui s'ouvre en volant
      if (this.type === 'web') {
        ctx.save();
        ctx.translate(this.x, this.y);
        const R = this.r * Math.min(1, 0.45 + this.t / 10);
        ctx.rotate(this.t * 0.05 * this.dir);
        ctx.globalAlpha = 0.22; ctx.fillStyle = this.color;
        ctx.beginPath(); ctx.arc(0, 0, R * 1.2, 0, TAU); ctx.fill();
        ctx.beginPath();
        for (let i = 0; i < 8; i++) { const a = i * TAU / 8; ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R); }
        for (const k of [0.35, 0.65, 0.95]) for (let i = 0; i <= 8; i++) {
          const a = i * TAU / 8, x = Math.cos(a) * R * k, y = Math.sin(a) * R * k;
          if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y);
        }
        ctx.globalAlpha = 0.5; ctx.strokeStyle = this.color; ctx.lineWidth = 5; ctx.stroke();
        ctx.globalAlpha = 1; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
        ctx.restore();
        return;
      }
      // note de musique (Manoxlababy)
      if (this.type === 'note') {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.globalCompositeOperation = 'lighter';
        const gl = ctx.createRadialGradient(0, 0, 0, 0, 0, this.r * 2);
        gl.addColorStop(0, this.color2); gl.addColorStop(0.45, this.color); gl.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 0.55; ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(0, 0, this.r * 2, 0, TAU); ctx.fill();
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
        ctx.rotate(Math.sin(this.t * 0.25 + (this.wave || 0)) * 0.35);
        ctx.font = '900 ' + Math.round(this.r * 2.6) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(20,10,40,0.85)'; ctx.strokeText(this.wave > 3 ? '♫' : '♪', 0, 0);
        ctx.fillStyle = this.color; ctx.fillText(this.wave > 3 ? '♫' : '♪', 0, 0);
        ctx.restore();
        return;
      }
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.globalCompositeOperation = 'lighter';
      const r = this.r * (1 + Math.sin(t * 0.4) * 0.08);
      if (this.type === 'hole') {
        ctx.globalCompositeOperation = 'source-over';
        const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.6);
        gr.addColorStop(0, '#000'); gr.addColorStop(0.35, '#000'); gr.addColorStop(0.5, this.color); gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r * 2.6, 0, TAU); ctx.fill();
        ctx.strokeStyle = this.color2; ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath(); ctx.arc(0, 0, r * (1.2 + i * 0.4), t * 0.1 + i * 2, t * 0.1 + i * 2 + 2.5); ctx.stroke();
        }
      } else if (this.type === 'wave') {
        const gr = ctx.createLinearGradient(0, r, 0, -r * 2.5);
        gr.addColorStop(0, this.color); gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr;
        ctx.beginPath(); ctx.moveTo(-r * 1.2, r); ctx.quadraticCurveTo(0, -r * 3, r * 1.2, r); ctx.closePath(); ctx.fill();
      } else {
        const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.8);
        gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, this.color2); gr.addColorStop(0.6, this.color); gr.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, r * 1.8, 0, TAU); ctx.fill();
        if (this.type === 'orb') {
          ctx.strokeStyle = this.color2; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(0, 0, r * 1.1, t * 0.3, t * 0.3 + 4); ctx.stroke();
        } else {
          // traînée
          ctx.fillStyle = this.color;
          ctx.globalAlpha = 0.5;
          ctx.beginPath(); ctx.moveTo(0, -r * 0.8); ctx.lineTo(-this.dir * r * 3.5, 0); ctx.lineTo(0, r * 0.8); ctx.closePath(); ctx.fill();
        }
      }
      ctx.restore();
    }
  }
  UT.Proj = Proj;

  // ---------------- Effets ----------------
  class FX {
    constructor() { this.list = []; }
    add(p) { p.t = 0; this.list.push(p); return p; }
    update() {
      for (const p of this.list) {
        p.t++;
        if (p.type === 'emote') { if (p.f.state !== 'taunt' || p.f.out) p.t = p.life; else UT.Cosmo.son(p.id, p.t); } // sons et musique de l'emote
        if (p.vx !== undefined) { p.x += p.vx / 60; p.y += p.vy / 60; }
        if (p.grav) p.vy += p.grav;
        if (p.drag) { p.vx *= p.drag; p.vy *= p.drag; }
      }
      this.list = this.list.filter(p => p.t < p.life);
    }
    dust(x, y, dir, s, color) {
      s = s || 1;
      for (let i = 0; i < 4 * s; i++) {
        this.add({ type: 'puff', x: x + (Math.random() - 0.5) * 20, y: y - 4, vx: (dir * 120 + (Math.random() - 0.5) * 160) * s, vy: -Math.random() * 80 * s,
          life: 20 + Math.random() * 10, size: (8 + Math.random() * 8) * s, color: color || 'rgba(235,235,245,0.8)', drag: 0.92 });
      }
    }
    spark(x, y, color, power) {
      this.add({ type: 'star', x, y, life: 10, size: 30 + power * 50, color, rot: Math.random() * 3 });
      for (let i = 0; i < 6 + power * 10; i++) {
        const a = Math.random() * TAU, sp = 200 + Math.random() * 600 * (0.5 + power);
        this.add({ type: 'line', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 12 + Math.random() * 8, size: 3 + power * 3, color, drag: 0.88 });
      }
    }
    burst(x, y, color, s) {
      s = s || 1;
      this.add({ type: 'ringFill', x, y, life: 14, size: 60 * s, color });
      for (let i = 0; i < 10 * s; i++) {
        const a = Math.random() * TAU, sp = 150 + Math.random() * 400;
        this.add({ type: 'dot', x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 18, size: 5 + Math.random() * 6, color, drag: 0.9 });
      }
    }
    ring(x, y, color, r) { this.add({ type: 'ring', x, y, life: 16, size: r, color }); }
    // effet de la planche fx du Toy `who` (clé de VFX) ; renvoie false s'il n'en a pas
    // o : { life, rot, flip, bottom, follow: combattant suivi (x, y deviennent un décalage) }
    vfx(who, key, x, y, size, o) {
      const id = who && who.ch && who.ch.id, M = VFX[id];
      const i = M && M[key], fr = i !== undefined && UT.Sprites && UT.Sprites.vfx(id, i);
      if (!fr) return false;
      o = o || {};
      this.add({ type: 'vfx', fr, x, y, size, who, life: o.life || 16, rot: o.rot || 0, flip: o.flip || 1, bottom: !!o.bottom, follow: o.follow || null, op: o.op || 1, mode: o.mode || '' });
      return true;
    }
    // plouf : gerbe d'eau quand un Toy tombe dans l'eau
    splash(x, y) {
      this.add({ type: 'ring', x, y, life: 24, size: 120, color: 'rgba(170,230,255,0.9)' });
      for (let i = 0; i < 34; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.3, sp = 300 + Math.random() * 700;
        this.add({ type: 'dot', x: x + (Math.random() - 0.5) * 40, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 30 + Math.random() * 18,
          size: 4 + Math.random() * 7, color: i % 3 ? 'rgba(150,215,255,0.9)' : 'rgba(255,255,255,0.95)', grav: 26, drag: 0.97 });
      }
    }
    text(str, x, y, color, taille) { this.add({ type: 'text', x, y, vx: 0, vy: -60, life: 50, str, color, taille: taille || 34 }); }
    // réplique d'un Toy, dans une bulle de BD qui le suit (une seule à la fois) ; k : taille
    dit(f, str, color, k) {
      color = VOIX[f.charId] || color;
      this.list = this.list.filter(p => p.type !== 'bulle' || p.f !== f);
      this.list.push({ type: 'bulle', f, x: 0, y: 0, t: 0, life: 54, str, color, k: k || 1 });
    }
    drawBulle(ctx, p) {
      const f = p.f, t = p.t, m = UT.App && UT.App.match, cam = m && m.cam; if (!f || f.out || f.respawnT > 0) return;
      const pop = t < 7 ? 0.4 + 0.7 * t / 7 : t < 10 ? 1.1 - (t - 7) * 0.033 : t > p.life - 6 ? (p.life - t) / 6 : 1;
      const z = cam && cam.z || 1, T = Math.max(30, 15 * (UT.App.dpr || 1) / z) * p.k, h = T; // jamais trop petit pour être lu sur téléphone
      ctx.font = '900 ' + T + 'px "Lilita One", "Arial Black", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const w = ctx.measureText(p.str).width / 2 + T * 0.8, haut = f.state === 'attack' && f.move && f.move.hausse ? f.move.hausse(f) : 0;
      const px = f.x + f.facing * 12, py = f.y - 178 - haut * 0.8; // la pointe, juste au-dessus de son nom
      let x = px + f.facing * w * 0.35; if (cam && m.W) { const v = Math.max(0, m.W / 2 / z - w - 12); x = Math.max(cam.x - v, Math.min(cam.x + v, x)); }
      const y = Math.max(py - T * 0.8 - h, cam && m.H ? cam.y - m.H / 2 / z + h + 10 : -1e5), q = Math.max(-w + T, Math.min(w - T, px - x)), r = T * 0.5;
      const forme = () => {
        ctx.beginPath(); ctx.moveTo(-w + r, -h); ctx.lineTo(w - r, -h); ctx.quadraticCurveTo(w, -h, w, 0); ctx.quadraticCurveTo(w, h, w - r, h);
        ctx.lineTo(q + T * 0.42, h); ctx.lineTo(px - x, py - y); ctx.lineTo(q - T * 0.42, h); ctx.lineTo(-w + r, h); ctx.quadraticCurveTo(-w, h, -w, 0); ctx.quadraticCurveTo(-w, -h, -w + r, -h); ctx.closePath();
      };
      ctx.save(); ctx.translate(px, py); ctx.scale(Math.max(0.01, pop), Math.max(0.01, pop)); ctx.translate(x - px, y - py); ctx.lineJoin = 'round';
      ctx.translate(4, 5); forme(); ctx.fillStyle = '#17121f'; ctx.fill(); ctx.translate(-4, -5);
      forme(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = T * 0.17; ctx.strokeStyle = '#17121f'; ctx.stroke();
      ctx.fillStyle = p.color; ctx.fillText(p.str, 0, T * 0.04); ctx.restore();
    }
    shock(x, y, color) {
      this.add({ type: 'shock', x, y, life: 18, size: 200, color });
      this.dust(x, y, -1, 1.2); this.dust(x, y, 1, 1.2);
    }
    spikes(x, y, color) { this.add({ type: 'spikes', x, y, life: 22, size: 90, color }); }
    pillar(x, y, color) { this.add({ type: 'pillar', x, y, life: 28, size: 70, color }); }
    lightning(x1, y1, x2, y2, color) {
      const pts = [];
      for (let i = 0; i <= 8; i++) pts.push([x1 + (x2 - x1) * i / 8 + (i % 8 ? (Math.random() - 0.5) * 40 : 0), y1 + (y2 - y1) * i / 8]);
      this.add({ type: 'bolt', x: 0, y: 0, pts, life: 14, color });
    }
    slash(f, hb, color, kind) {
      this.add({ type: 'slash', f, hx: hb.h.x, hy: hb.h.y, w: hb.w, h: hb.h2, facing: f.facing, life: 9, color, kind });
    }
    emote(f, emote) { this.add({ type: 'emote', f, life: UT.Cosmo.dur(emote.id), id: emote.id }); }
    ko(x, y, dx, dy, koFx, dernier) { // le dernier KO du match est géant, les autres gênent moins la vue
      this.add({ type: 'kofx', x, y, dx, dy, life: UT.Cosmo.DK, id: koFx.id, k: dernier ? 1 : 0.66 });
    }
    draw(ctx, layer) {
      this.dessine(ctx);
      for (const p of this.list) if (p.type === 'bulle') this.drawBulle(ctx, p); // les bulles restent lisibles, par-dessus tout
    }
    dessine(ctx) {
      for (const p of this.list) {
        if (p.type === 'bulle') continue;
        const k = p.t / p.life;
        ctx.save();
        switch (p.type) {
          case 'puff':
            ctx.globalAlpha = 1 - k; ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.6 + k), 0, TAU); ctx.fill(); break;
          case 'dot':
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 1 - k; ctx.fillStyle = p.color;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 - k * 0.6), 0, TAU); ctx.fill(); break;
          case 'line':
            ctx.globalAlpha = 1 - k; ctx.strokeStyle = p.color; ctx.lineWidth = p.size; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.03, p.y - p.vy * 0.03); ctx.stroke(); break;
          case 'star': {
            ctx.translate(p.x, p.y); ctx.rotate(p.rot);
            const s = p.size * (k < 0.3 ? k / 0.3 : 1 - (k - 0.3) / 0.7 * 0.5);
            ctx.globalAlpha = 1 - k * 0.7;
            ctx.fillStyle = '#fff';
            ctx.beginPath();
            for (let i = 0; i < 8; i++) {
              const a = i / 8 * TAU, r = i % 2 ? s * 0.3 : s;
              ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
            }
            ctx.closePath(); ctx.fill();
            ctx.strokeStyle = p.color; ctx.lineWidth = 4; ctx.stroke();
            break;
          }
          case 'ring':
            ctx.globalAlpha = 1 - k; ctx.strokeStyle = p.color; ctx.lineWidth = 5 * (1 - k) + 1;
            ctx.beginPath(); ctx.ellipse(p.x, p.y, p.size * (0.4 + k), p.size * (0.4 + k) * 0.35, 0, 0, TAU); ctx.stroke(); break;
          case 'ringFill':
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = (1 - k) * 0.8; ctx.strokeStyle = p.color; ctx.lineWidth = 14 * (1 - k) + 2;
            ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.2 + k * 0.8), 0, TAU); ctx.stroke(); break;
          case 'text':
            ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
            UT.Draw.texte(ctx, p.str, p.x, p.y, p.taille || 34, p.color, { trait: 7 * (p.taille || 34) / 34, ital: true, net: 2 * (p.taille || 34), pour: p.taille || 34, bas: true }); break;
          case 'shock': {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 1 - k;
            ctx.fillStyle = p.color;
            const w = p.size * (0.3 + k);
            ctx.beginPath(); ctx.ellipse(p.x, p.y, w, 18 * (1 - k) + 4, 0, 0, TAU); ctx.fill();
            break;
          }
          case 'spikes': {
            const grow = k < 0.25 ? k / 0.25 : 1 - (k - 0.25) / 0.75;
            ctx.globalAlpha = Math.min(1, 1.5 - k);
            for (let i = -2; i <= 2; i++) {
              const h = p.size * grow * (1 - Math.abs(i) * 0.22);
              const gx = p.x + i * 16;
              const gr = ctx.createLinearGradient(gx, p.y, gx, p.y - h);
              gr.addColorStop(0, p.color); gr.addColorStop(1, '#ffffff');
              ctx.fillStyle = gr;
              ctx.beginPath(); ctx.moveTo(gx - 9, p.y); ctx.lineTo(gx, p.y - h); ctx.lineTo(gx + 9, p.y); ctx.closePath(); ctx.fill();
              ctx.strokeStyle = UT.Draw.OUT; ctx.lineWidth = 2; ctx.stroke();
            }
            break;
          }
          case 'vfx': {
            // apparition rapide, léger grossissement, puis fondu
            const s = p.size * (k < 0.18 ? 0.55 + k * 2.5 : 1 + (k - 0.18) * 0.2);
            const a = (k < 0.55 ? 1 : 1 - (k - 0.55) / 0.45) * (p.op || 1);
            const F = p.follow, x = F ? F.x + F.facing * p.x : p.x, y = F ? F.y + p.y : p.y;
            if (p.mode === 'pousse') { // sort du sol et grandit, puis rentre
              const e = k < 0.16 ? 1.08 * Math.sin(k / 0.16 * Math.PI / 2) : k < 0.24 ? 1.08 - (k - 0.16) : k < 0.72 ? 1 : 1 - (k - 0.72) / 0.28;
              UT.Sprites.drawVfx(ctx, p.fr, x, y, p.size, { bottom: true, flip: p.flip || 1, sx: 0.7 + 0.3 * Math.min(1, e), sy: Math.max(0.03, e) }); break;
            }
            if (p.mode === 'pied') { // le ballon attend au pied de Manoxlababy ; plus il charge, plus ça brille autour
              if (!F || F.state !== 'attack' || !F.move || F.move.id !== 'nspec' || F.moveT >= F.move.go) { p.t = p.life; break; }
              const c = clamp((F.petK - F.move.go) / F.move.plein, 0, 1), tr = c * 2.5, u = UT.Sprites.vfx('yohan', 0);
              if (c > 0 && u) UT.Sprites.drawVfx(ctx, u, x, y, 50 + 120 * c, { rot: p.t * 0.09, alpha: 0.95 });
              UT.Sprites.drawVfx(ctx, p.fr, x + (Math.random() - 0.5) * tr, y + (Math.random() - 0.5) * tr, p.size, { rot: p.t * (0.05 + 0.4 * c) }); break;
            }
            if (p.mode === 'porte') { // l'arbre pousse sous les pieds du Toy et le porte, puis il rentre dans le sol
              const H0 = p.size * p.fr.h / Math.max(p.fr.w, p.fr.h), w = p.who, haut = w ? clamp((y - w.y) / (H0 * 0.93), 0.05, 1) : 1;
              p.haut = Math.max(p.haut || 0, haut); const e = p.haut * (k < 0.72 ? 1 : Math.max(0.02, 1 - (k - 0.72) / 0.28));
              UT.Sprites.drawVfx(ctx, p.fr, x, y, p.size, { bottom: true, flip: p.flip || 1, sx: 0.6 + 0.4 * p.haut, sy: e }); break;
            }
            if (p.mode === 'tourne') { // des lianes qui tournent autour du Toy
              const c = Math.cos(k * 16);
              UT.Sprites.drawVfx(ctx, p.fr, x, y, s, { alpha: a, flip: c < 0 ? -1 : 1, sx: 0.55 + 0.45 * Math.abs(c) }); break;
            }
            if (p.mode === 'tend') { // part de la main vers l'avant, puis revient
              const m = F && F.state === 'attack' && F.move, e = m && m.bras ? m.bras(F.moveT) : -1, fr = p.fr, h = p.size * fr.h / fr.w;
              if (e < 0) break;
              dessineBras(ctx, fr.hd || fr.c, x, y, F.facing, p.size, h, p.size * (0.25 + 0.75 * e)); break;
            }
            UT.Sprites.drawVfx(ctx, p.fr, x, y, s, { alpha: a, rot: p.rot, flip: F ? F.facing : p.flip, bottom: p.bottom });
            break;
          }
          case 'mouv': UT.Mouv.drawFx(ctx, p, k); break;
          case 'pillar': {
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 1 - k;
            const gr = ctx.createLinearGradient(p.x - p.size / 2, 0, p.x + p.size / 2, 0);
            gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.5, p.color); gr.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = gr;
            ctx.fillRect(p.x - p.size / 2, p.y - 420, p.size, 420);
            break;
          }
          case 'bolt':
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 1 - k;
            ctx.strokeStyle = p.color; ctx.lineWidth = 10; ctx.lineJoin = 'round';
            ctx.beginPath(); p.pts.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke();
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
            break;
          case 'slash': {
            const f = p.f;
            const cx = f.x, cy = f.y - 56;
            const hx = f.x + p.facing * p.hx, hy = f.y + p.hy;
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = 1 - k;
            if (p.kind === 'punch') {
              ctx.strokeStyle = p.color; ctx.lineCap = 'round';
              for (let i = -1; i <= 1; i++) {
                ctx.lineWidth = (i ? 4 : 8) * (1 - k);
                ctx.beginPath();
                ctx.moveTo(hx - p.facing * (p.w * 0.9), hy + i * 10);
                ctx.lineTo(hx + p.facing * (p.w * 0.45), hy + i * 6);
                ctx.stroke();
              }
              ctx.fillStyle = '#fff';
              ctx.beginPath(); ctx.arc(hx + p.facing * p.w * 0.3, hy, 10 * (1 - k), 0, TAU); ctx.fill();
            } else if (p.kind === 'burst') {
              ctx.fillStyle = p.color;
              ctx.beginPath(); ctx.arc(hx, hy, Math.max(p.w, p.h) * 0.5 * (0.5 + k), 0, TAU); ctx.fill();
            } else {
              const dx = hx - cx, dy = hy - cy;
              const dist = Math.hypot(dx, dy);
              const R = Math.max(40, dist + Math.max(p.w, p.h) * 0.3);
              const a = Math.atan2(dy, dx);
              const span = 1.1;
              const th = 22 * (1 - k);
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.arc(cx, cy, R, a - span, a + span);
              ctx.arc(cx + Math.cos(a) * th, cy + Math.sin(a) * th, R - th, a + span, a - span, true);
              ctx.closePath(); ctx.fill();
              ctx.fillStyle = '#fff'; ctx.globalAlpha = (1 - k) * 0.7;
              ctx.beginPath();
              ctx.arc(cx, cy, R, a - span * 0.6, a + span * 0.6);
              ctx.arc(cx + Math.cos(a) * th * 0.4, cy + Math.sin(a) * th * 0.4, R - th * 0.4, a + span * 0.6, a - span * 0.6, true);
              ctx.closePath(); ctx.fill();
            }
            break;
          }
          case 'kofx': ctx.translate(p.x, p.y); ctx.scale(p.k, p.k); UT.Cosmo.ko(ctx, p.id, p.t, p.dx, p.dy); break;
          case 'emote': break; // dessinée avec le Toy (game.js)
        }
        ctx.restore();
      }
    }
  }
  UT.FX = FX;
})();
