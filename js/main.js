// ============================================================
//  ULTIMATE TOY - Démarrage, boucle de jeu, enchaînement des écrans
// ============================================================
(function () {
  // ---------------- Images des Toys (planches fournies) ----------------
  // crop : zone du portrait en fraction de la LARGEUR de l'image [x, y, taille]
  const Assets = {
    imgs: {}, hd: {},
    crop: { elsaho: [0.04, 0.07, 0.145], nasta: [0.02, 0.002, 0.06], banane: [0.025, 0.06, 0.162], dadil: [0.094, 0.002, 0.052], branlyx: [0.03, 0.05, 0.152], mtn: [0.07, 0.04, 0.15], yohan: [0.066, 0.066, 0.186], bena: [0.052, 0.056, 0.138], tyzus: [0.054, 0.042, 0.132], toumi: [0.037, 0.002, 0.056], yac6: [0.026, 0.044, 0.13], ngako: [0.012, 0.016, 0.07], tkn: [0.012, 0.016, 0.07] },
    waiting: [],
    load() {
      // sprites pré-découpés (assets/sprites/atlas.json) : rien à détourer ni à découper au lancement
      fetch('assets/sprites/atlas.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).catch(() => null)
        .then(B => this.loadSheets(B));
      this.loadFaces();
    },
    loadSheets(B) {
      const S = UT.Sprites, list = [];
      this.baked = {}; this.gridImgs = {};
      let built = false;
      const done = () => {
        if (built || !list.every(i => i.ok || i.failed)) return;
        built = true;
        try { S.build(this.baked); } catch (e) { console.warn('Sprites indisponibles (ouvre le jeu via le serveur local)', e); }
        // les planches ont été recopiées image par image : on les libère (la moitié de la mémoire)
        for (const id in this.baked) { for (const im of this.baked[id].imgs) im.src = ''; this.baked[id].imgs = null; }
        this.gridImgs = {};
        this.waiting = this.waiting.filter(fn => fn());
        this.loadHD();
      };
      // image prête = téléchargée ET décodée (hors du fil principal) : pas d'à-coup au premier dessin
      const img = (src, after) => {
        const im = new Image(); im.decoding = 'async'; list.push(im);
        im.onload = () => { const ok = () => { im.ok = true; after && after(); done(); }; (im.decode ? im.decode() : Promise.resolve()).then(ok, ok); };
        im.onerror = () => { if (!(im.next && im.next())) { im.failed = true; done(); } };
        im.src = src;
        return im;
      };
      // pré-découpé (assets/sprites) : rien à calculer au lancement
      const cuit = id => {
        const bk = B && B.chars && B.chars[id]; if (!bk || bk.sig !== S.sig(id)) return false;
          const urls = bk.files.map(f => 'assets/sprites/' + f + '?v=' + B.v);
          const b = this.baked[id] = { data: bk, imgs: [], urls: urls.map(u => new URL(u, location.href).href) }, att = { ok: false };
          list.push(att);
          S.decoupe(b).then(ok => { if (!ok) b.imgs = urls.map(u => img(u)); att.ok = true; done(); });
        return true;
      };
      for (const id in UT.CHARS) {
        if (cuit(id)) continue;
        // pas (ou plus) pré-découpé : ancienne planche + planches en grille, découpées au lancement
        const G = S.GRIDS[id];
        if (G) {
          this.gridImgs[id] = {};
          for (const kind of G.has) {
            const base = G.dir + G.pre + '-' + kind, tries = ['.webp', '.png']; let k = 0;
            const gi = img(base + tries[0]);
            gi.next = () => { if (++k >= tries.length) return false; gi.src = base + tries[k]; return true; };
            this.gridImgs[id][kind] = gi;
          }
        }
        // l'image peut être en .webp, .png ou .jpg
        const base = UT.CHARS[id].img;
        const tries = /\.(webp|png|jpe?g)$/i.test(base) ? [base] : ['.png', '.webp', '.jpg', '.jpeg'].map(e => base + e);
        let k = 0;
        const im = img(tries[0], () => { this.waiting = this.waiting.filter(fn => fn()); });
        im.next = () => { if (++k >= tries.length) return false; im.src = tries[k]; return true; };
        this.imgs[id] = im;
      }
      // autres formes d'un Toy (ex. Toyran transformé) : seulement des planches en grille
      for (const id in S.GRIDS) {
        if (UT.CHARS[id]) continue;
        if (cuit(id)) continue;
        const G = S.GRIDS[id];
        this.gridImgs[id] = {};
        for (const kind of G.has) {
          const base = G.dir + G.pre + '-' + kind, tries = ['.webp', '.png']; let k = 0;
          const gi = img(base + tries[0]);
          gi.next = () => { if (++k >= tries.length) return false; gi.src = base + tries[k]; return true; };
          this.gridImgs[id][kind] = gi;
        }
      }
      if (!list.length) done();
    },
    loadFaces() {
      // portrait dédié (grand visage sur une autre planche) : face = { img, rect: [x, y, taille] en pixels }
      // les Toys + leurs autres formes (UT.FORMS, ex. Toyran transformé)
      for (const id of Object.keys(UT.CHARS).concat(Object.keys(UT.FORMS || {}))) {
        const C = UT.CHARS[id] || UT.FORMS[id];
        if (C.face) this.loadFace(id, C);
      }
    },
    loadFace(id, C) {
      return new Promise(ok => {
        const F = C.face, fi = new Image();
        fi.onload = () => {
          // portrait à la pleine taille du buste (512 px) : net même sur les grands écrans
          const P = Math.max(384, Math.min(512, F.rect[2])), u = P / 384;
          const pc = document.createElement('canvas'); pc.width = pc.height = P;
          const x = pc.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
          // fond BD derrière le buste (les bustes sont détourés) : aplat bleu nuit + bande couleur du Toy
          x.fillStyle = '#1b2266'; x.fillRect(0, 0, P, P);
          x.fillStyle = C.pal.energy; x.globalAlpha = 0.55;
          x.beginPath(); x.moveTo(0, P); x.lineTo(0, 250 * u); x.lineTo(P, 120 * u); x.lineTo(P, P); x.closePath(); x.fill();
          x.globalAlpha = 1;
          x.drawImage(fi, F.rect[0], F.rect[1], F.rect[2], F.rect[2], 0, 0, P, P);
          this.hd[id] = pc;
          this.waiting = this.waiting.filter(fn => fn()); ok();
        };
        fi.onerror = () => { C.face = null; this.waiting = this.waiting.filter(fn => fn()); ok(); };
        fi.src = F.img;
      });
    },
    // planches agrandies par IA (assets/hd) : chargées après le démarrage, sans bloquer
    loadHD() {
      if (this._hdStarted) return; this._hdStarted = true;
      for (const id in this.imgs) {
        const src = this.imgs[id];
        if (!src.ok || UT.CHARS[id].noHD) continue;
        const im = new Image();
        im.decoding = 'async';
        const ready = () => {
          try { UT.Sprites.addHD(id, im, src.naturalWidth); } catch (e) { console.warn(e); }
          // portrait HD découpé une fois (la grande planche peut ensuite être libérée)
          const [cx, cy, cs] = this.crop[id], W = im.naturalWidth, pc = document.createElement('canvas');
          pc.width = pc.height = 384;
          const x = pc.getContext('2d'); x.imageSmoothingQuality = 'high';
          x.drawImage(im, cx * W, cy * W, cs * W, cs * W, 0, 0, 384, 384);
          if (!UT.CHARS[id].face) this.hd[id] = pc;
        };
        im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).then(ready, ready); };
        im.src = 'assets/hd/' + id + '.jpg';
      }
    },
    portrait(ctx, id, x, y, r) {
      const hp = this.hd[id], im = this.imgs[id];
      ctx.save();
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
      if (hp) ctx.drawImage(hp, x - r, y - r, r * 2, r * 2);
      else if (im && im.ok) {
        const [cx, cy, cs] = this.crop[id];
        const W = im.naturalWidth;
        ctx.drawImage(im, cx * W, cy * W, cs * W, cs * W, x - r, y - r, r * 2, r * 2);
      } else {
        ctx.fillStyle = UT.CHARS[id].pal.energy; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      }
      ctx.restore();
    },
    // illustration du Toy en pied (menus) : image détourée 1024×1536
    splash(id, cls, pose) {
      const im = new Image();
      im.decoding = 'async'; im.alt = UT.CHARS[id].name; im.draggable = false;
      im.className = 'toy-splash toy-pic' + (cls ? ' ' + cls : '');
      im.style.setProperty('--td', (-Math.random() * 4).toFixed(2) + 's');
      im.src = pose && this.poseSrc(id, pose) || UT.CHARS[id].splash;
      return im;
    },
    // Autres poses des menus, découpées dans les planches du Toy (assets/ui/poses/<id>-<n>.webp).
    // 1 à 3 : attitudes (2 = la plus joyeuse), 4 : attaque. Pour chacune : [hauteur / hauteur du Toy, position des pieds en x]
    poses: {
      elsaho: [[1.005, 0.488], [1.005, 0.498], [1.005, 0.46], [1, 0.343]], nasta: [[1, 0.481], [1.01, 0.552], [1, 0.506], [1, 0.491]],
      banane: [[1.02, 0.488], [1.031, 0.496], [1.031, 0.464], [1, 0.395]], dadil: [[1, 0.5], [1, 0.56], [1, 0.5], [1.01, 0.498]],
      branlyx: [[1.005, 0.429], [1.015, 0.519], [1.005, 0.514], [1, 0.306]], mtn: [[1.005, 0.567], [1.005, 0.53], [1.01, 0.526], [1.015, 0.551]],
      yohan: [[1, 0.536], [1.05, 0.569], [1, 0.477], [1.02, 0.362]], bena: [[1, 0.5], [1.005, 0.448], [1, 0.506], [1, 0.484]],
      tyzus: [[1.005, 0.406], [1.065, 0.438], [1.01, 0.468], [1.015, 0.335]], toumi: [[1.025, 0.54], [1.015, 0.533], [1.02, 0.5], [1.01, 0.422]],
      yac6: [[1.005, 0.496], [1, 0.459], [1.005, 0.492], [1, 0.498]], ngako: [[1.01, 0.498], [1, 0.496], [1.005, 0.496], [1.005, 0.498]],
      tkn: [[1, 0.498], [1.01, 0.498], [1.01, 0.496], [1.025, 0.343]]
    },
    poseSrc(id, n) { return this.poses[id] && this.poses[id][n - 1] ? 'assets/ui/poses/' + id + '-' + n + '.webp' : null; },
    // place prise par chaque pose à gauche et à droite des pieds (en hauteurs de Toy), mesurée sur les images
    larg: {
      elsaho: [[.36, .37], [.3, .3], [.31, .36], [.35, .65]], nasta: [[.32, .34], [.39, .31], [.31, .29], [.41, .42]], banane: [[.35, .37], [.34, .34], [.33, .37], [.4, .61]],
      dadil: [[.28, .28], [.36, .28], [.35, .34], [.32, .32]], branlyx: [[.3, .39], [.31, .28], [.41, .39], [.31, .69]], mtn: [[.38, .29], [.37, .33], [.36, .32], [.45, .36]],
      yohan: [[.4, .34], [.36, .27], [.28, .3], [.22, .38]], bena: [[.27, .27], [.27, .34], [.34, .32], [.38, .4]], tyzus: [[.26, .38], [.3, .38], [.29, .33], [.19, .38]],
      toumi: [[.42, .35], [.33, .29], [.3, .29], [.23, .31]], yac6: [[.29, .29], [.29, .34], [.29, .29], [.36, .35]], ngako: [[.28, .28], [.28, .28], [.28, .28], [.33, .33]],
      tkn: [[.31, .31], [.31, .31], [.31, .31], [.18, .33]]
    },
    // Toy d'une carte de menu, dans une pose au hasard (les poses trop larges sont écartées : elles écraseraient les autres)
    carte(id, cls) {
      const L = this.poses[id] || [[1, 0.5]], E = this.larg[id] || [[0.42, 0.42]], ok = L.map((_, i) => i).filter(i => E[i][0] + E[i][1] < 0.85), i = ok[Math.floor(Math.random() * ok.length)];
      const sp = document.createElement('span'), im = this.splash(id, '', i + 1), r = cls === 'r';
      sp.className = 'tp ' + (cls || '');
      im.style.setProperty('--ax', r ? 1 - L[i][1] : L[i][1]);
      im.style.setProperty('--hk', L[i][0]);
      sp._g = E[i][r ? 1 : 0]; sp._d = E[i][r ? 0 : 1];
      sp.appendChild(im);
      return sp;
    },
    // Range les Toys d'une carte côte à côte, aussi grands que possible, sans jamais qu'ils se chevauchent.
    // eq = [[gauche…], [droite…]] ; à 2 contre 2, sur deux rangées si les Toys y sont plus grands.
    ranger(duel, eq, vs) {
      const place = () => {
        const W = duel.clientWidth, H = duel.clientHeight;
        if (!W || !H) return;
        const J = 6, large = r => r.reduce((s, t) => s + t._g + t._d, 0), haut = (R, h) => Math.min(h, ...R.map(r => (W - J * (r.length + 1)) / large(r)));
        let R = [eq[0].concat(eq[1])], h = haut(R, H * 0.97);
        if (eq[0].length === 2 && eq[1].length === 2) {
          const R2 = [[eq[0][0], eq[1][0]], [eq[0][1], eq[1][1]]], h2 = haut(R2, H / 2 * 0.95);
          if (h2 > h) { R = R2; h = h2; }
        }
        R.forEach((r, k) => {
          const vide = (W - large(r) * h) / (r.length + 1);
          let x = 0;
          for (const t of r) { x += vide + t._g * h; t.style.left = x + 'px'; t.style.bottom = (R.length - 1 - k) * H / 2 + 'px'; t.style.setProperty('--h', h + 'px'); x += t._d * h; }
        });
        if (vs) { // entre les deux camps, à hauteur des têtes (au milieu de la carte sur deux rangées)
          const n = eq[0].length, g = R.length > 1 ? null : R[0][n - 1], d = R.length > 1 ? null : R[0][n];
          vs.style.left = g ? (parseFloat(g.style.left) + g._d * h + parseFloat(d.style.left) - d._g * h) / 2 + 'px' : '50%';
          vs.style.bottom = (R.length > 1 ? H / 2 : Math.min(h * 0.93, H - 18)) + 'px';
        }
      };
      new ResizeObserver(place).observe(duel);
    },    // comme toyPic, mais dans la pose n (0 = la grande illustration). Une tenue qui a son propre dessin garde ce dessin.
    posePic(id, skin, n) {
      const sk = skin && UT.Catalog.skins.find(s => s.id === skin), src = n && !(sk && sk.splash) && this.poseSrc(id, n);
      if (!src) return this.toyPic(id, skin);
      const c = this._spl || (this._spl = {});
      if (!c[src]) { c[src] = new Image(); c[src]._pose = true; c[src].decoding = 'async'; c[src].src = src; }
      if (!c[src].complete) return null;
      if (!c[src].naturalWidth) return this.toyPic(id, skin);
      const pic = UT.Sprites.splashCanvas(c[src], skin);
      if (pic) { pic._hk = this.poses[id][n - 1][0]; pic._ax = this.poses[id][n - 1][1]; }
      return pic;
    },
    // Prépare en douce (quand le navigateur n'a rien à faire) l'illustration de chaque Toy avec la
    // tenue qu'il porte : les menus (Toys, fiche, Casier) s'ouvrent ensuite sans attendre.
    warmPics() {
      const ids = UT.CHAR_ORDER.slice(), idle = window.requestIdleCallback || (fn => setTimeout(() => fn({ timeRemaining: () => 8 }), 60));
      let i = 0, tries = 0;
      const step = dl => {
        if (UT.App.match) return idle(step, { timeout: 3000 }); // jamais pendant un combat
        while (i < ids.length && dl.timeRemaining() > 6) {
          const id = ids[i];
          UT.Sprites.picBudget = 1;
          const pic = this.toyPic(id, UT.Save.skinFor(id).id);
          UT.Sprites.picBudget = 1;
          if (pic || ++tries > 40) { i++; tries = 0; } else break; // image pas encore téléchargée : on repasse plus tard
        }
        if (i < ids.length) idle(step, { timeout: 2000 });
      };
      idle(step, { timeout: 2000 });
    },
    // version image (pour le dessin sur le fond du menu), gardée en cache
    splashImg(id) {
      const c = this._spl || (this._spl = {});
      if (!c[id]) { c[id] = new Image(); c[id].decoding = 'async'; c[id].src = UT.CHARS[id].splash; }
      return c[id].complete && c[id].naturalWidth ? c[id] : null;
    },
    // image fixe du Toy pour les menus (illustration recadrée, aux couleurs du skin) ; null tant qu'elle charge
    // petit : version légère pour les vignettes (boutique, casier), 4 fois plus rapide à préparer
    toyPic(id, skin, petit) {
      // skin avec sa propre illustration (dessinée par toi) : on l'affiche telle quelle, sans recoloration
      const sk = skin && UT.Catalog.skins.find(s => s.id === skin);
      if (sk && sk.splash) {
        const c = this._spl || (this._spl = {});
        if (!c[sk.splash]) { c[sk.splash] = new Image(); c[sk.splash].decoding = 'async'; c[sk.splash].src = sk.splash; }
        const own = c[sk.splash];
        if (own.complete && own.naturalWidth) return UT.Sprites.splashCanvas(own, null, petit);
        return null;
      }
      const im = UT.CHARS[id] && UT.CHARS[id].splash && this.splashImg(id);
      return im ? UT.Sprites.splashCanvas(im, skin, petit) : null;
    },
    // dessine cette image debout en (x, y = pieds), haute de h pixels (réduite si elle dépasse maxW)
    drawToyPic(ctx, pic, x, y, h, facing, maxW) {
      if (pic._hk) h *= pic._hk; // pose avec un bras levé : le Toy garde sa taille
      let w = h * pic.width / pic.height;
      if (maxW && w > maxW) { h *= maxW / w; w = maxW; }
      ctx.save();
      ctx.translate(x, y);
      if (facing < 0) ctx.scale(-1, 1);
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(pic, -w * (pic._ax || 0.5), -h, w, h);
      ctx.restore();
    },
    portraitCanvas(id, size) {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cv = document.createElement('canvas');
      cv.width = cv.height = size * dpr;
      cv.style.width = cv.style.height = size + 'px';
      // petite animation de « vie » dans les menus (chaque Toy à son rythme)
      cv.classList.add('toy-pic');
      cv.style.setProperty('--td', (-Math.random() * 4).toFixed(2) + 's');
      const draw = () => {
        const hp = this.hd[id], im = this.imgs[id];
        if (!hp && (!im || !im.ok)) return true; // on attend le chargement
        if (!hp && UT.CHARS[id].face && !(im && im.failed)) return true; // portrait dédié pas encore prêt : on l'attend
        const ctx = cv.getContext('2d');
        if (hp) { ctx.imageSmoothingQuality = 'high'; ctx.drawImage(hp, 0, 0, cv.width, cv.height); return false; }
        const [cx, cy, cs] = this.crop[id];
        const W = im.naturalWidth;
        ctx.drawImage(im, cx * W, cy * W, cs * W, cs * W, 0, 0, cv.width, cv.height);
        return false;
      };
      if (draw()) this.waiting.push(draw);
      return cv;
    }
  };
  UT.Assets = Assets;

  // ---------------- Application ----------------
  const App = {
    canvas: null, ctx: null, dpr: 1, W: 0, H: 0,
    match: null, lastCfg: null, tour: null, lobbyState: null,
    menuBg: { mode: 'main', t: 0, pose: null, seq: 0, mt: -60 },
    touchOn: false, podiumDraw: null,

    init() {
      UT.Save.load();
      if (UT.Toyran) UT.Toyran.sync(); // personnage caché déjà débloqué : il rejoint la liste des Toys
      this.canvas = document.getElementById('game');
      this.ctx = this.canvas.getContext('2d');
      // en combat, lissage simple : les autres réglages font recalculer chaque grande image à la carte graphique (les ultis tombaient à 33 images/s)
      {
        const Q = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'imageSmoothingQuality');
        if (Q && Q.set) Object.defineProperty(this.ctx, 'imageSmoothingQuality', { get() { return Q.get.call(this); }, set: v => Q.set.call(this.ctx, this.match && !this.lissageFin ? 'low' : v) });
      }
      this.resize();
      window.addEventListener('resize', () => this.resize());
      Assets.load();
      setTimeout(() => Assets.warmPics(), 1500); // après le chargement des sprites
      UT.Input.setupTouch();
      const unlock = () => UT.Audio.resume();
      window.addEventListener('pointerdown', unlock);
      window.addEventListener('keydown', unlock);
      UT.Input.onKey((code, e) => this.onKey(code, e));
      // cadre de sélection commun (au-dessus de tous les menus, ne bloque jamais les clics)
      const fl = document.createElement('div'); fl.id = 'focus-layer';
      this.ring = document.createElement('div'); this.ring.className = 'focus-ring';
      this.ring.innerHTML = '<span class="fr-key"></span>';
      fl.appendChild(this.ring); document.body.appendChild(fl);
      // souris / doigt : le cadre disparaît (le survol et l'appui suffisent)
      window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && (Math.abs(e.movementX) + Math.abs(e.movementY) > 2)) this.setInputMode('mouse'); });
      window.addEventListener('pointerdown', e => this.setInputMode(e.pointerType === 'mouse' ? 'mouse' : 'touch'));
      this.setInputMode(UT.Input.isTouchDevice() && UT.Screen.mobile ? 'touch' : 'mouse');
      // manette branchée / débranchée : on prévient le joueur
      UT.Input.onPad((st, slot, name) => {
        if (st === 'on') UT.Menu.toast(`🎮 <b>${name}</b> connectée — manette ${slot + 1}${slot === 0 ? ' (joueur 1)' : ''}`);
        else {
          UT.Menu.toast(`🎮 ${name} débranchée`);
          if (this.match && !this.match.paused && !this.match.over) this.togglePause(); // pause auto si on perd la manette en plein combat
        }
        if (UT.Menu.onPadChange) UT.Menu.onPadChange();
        const m = this.inputMode; this.inputMode = null; this.setInputMode(m); // noms des boutons (Xbox / PS / Switch)
      });
      this.menuBg.pose = UT.Draw.clonePose(UT.POSES.idle);
      if (UT.Lobby) UT.Lobby.title(); else UT.Menu.showMain();
      UT.Compte.init(); // joueur déjà connecté : sa progression arrive du compte
      this.acc = 0; this.last = performance.now();
      requestAnimationFrame(t => this.loop(t));
      // évite le zoom / menu contextuel sur mobile
      document.addEventListener('contextmenu', e => e.preventDefault());
      document.addEventListener('gesturestart', e => e.preventDefault());
    },

    resize() {
      // image nette (HD) : jusqu'à 2 pixels réels par pixel d'écran, partout (au-delà, l'œil ne voit plus la différence)
      // en combat, un appareil trop lent passe à une image un peu moins fine (voir adapte)
      this.dpr = Math.min(2, window.devicePixelRatio || 1, this.match && this.fluide ? this.fluide.max : 2);
      this.menuBg.frozen = null;
      const w = UT.Screen.w, h = UT.Screen.h;
      this.canvas.width = Math.round(w * this.dpr);
      this.canvas.height = Math.round(h * this.dpr);
      this.W = this.canvas.width; this.H = this.canvas.height;
    },

    fullscreen() {
      const d = document.documentElement;
      const req = d.requestFullscreen || d.webkitRequestFullscreen;
      if (!document.fullscreenElement && req) {
        req.call(d).then(() => {
          if (screen.orientation && screen.orientation.lock) screen.orientation.lock('landscape').catch(() => { });
        }).catch(() => { });
      } else if (document.exitFullscreen) document.exitFullscreen();
    },

    onKey(code, e) {
      this.setInputMode(e && e.pad ? 'pad' : 'kb');
      if (!this.match && UT.Toyran) UT.Toyran.onKey(code); // code secret (flèches)
      if (code === 'Escape' || code === 'KeyP') {
        const sp = document.querySelector('.stage-pick');
        if (sp && code === 'Escape') { UT.Audio.play('back'); sp._close(); return; }
        const te = document.getElementById('touch-edit');
        if (te) { UT.Audio.play('back'); te._close(); return; }
        if (this.match && !this.match.over) { this.togglePause(); return; }
        const bg = document.querySelector('.modal-bg');
        if (bg) { bg.remove(); return; }
        if (UT.Menu.back) { UT.Audio.play('back'); UT.Menu.back(); }
        return;
      }
      if (this.inFight()) return;
      const modal = document.querySelector('.modal-bg');
      // LB / RB (manette), A / E (clavier) : onglet précédent / suivant
      if (code === 'TabL' || code === 'TabR' || code === 'KeyQ' || code === 'KeyE') {
        const t = !modal && this.navRoot().querySelector('[data-tabs]');
        if (t) {
          const L = [...t.querySelectorAll('.ong')], i = L.findIndex(x => x.classList.contains('sel'));
          const b = L[(i + (code === 'TabL' || code === 'KeyQ' ? -1 : 1) + L.length) % L.length];
          b.click(); this.setFocusEl(b); b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
          return;
        }
        if (code.startsWith('Tab')) return;
      }
      // Start (manette) = le bouton principal de l'écran : « Combattre ! », « Rejouer »… où qu'on soit
      if (code === 'Start') {
        const go = this.primaryBtn(modal);
        if (go) { this.setFocusEl(go); go.click(); return; }
        code = 'Enter';
      }
      if (UT.Menu.nav && UT.Menu.nav.full && !modal) { UT.Menu.nav(code); return; }
      // les écrans sans navigation complète (paramètres, salon, boutique, fenêtres, résultats…) :
      // flèches / ZQSD / stick = navigation générale, pour le clavier comme pour la manette
      const dir = { ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', KeyW: 'ArrowUp', KeyS: 'ArrowDown', KeyA: 'ArrowLeft', KeyD: 'ArrowRight' }[code];
      const ok = code === 'Enter' || code === 'Space';
      if (dir || (ok && (e && e.pad || this.navRoot().querySelector('.pad-focus')))) { this.padNav(dir || 'Enter', modal); return; }
      if (UT.Menu.nav && !modal) UT.Menu.nav(code);
    },

    // bouton principal visible de la couche du dessus (celui que Start déclenche)
    primaryBtn(modal) {
      const root = modal || this.navRoot();
      if (!root) return null;
      const vis = b => !b.disabled && b.getBoundingClientRect().width > 4;
      return [...root.querySelectorAll('[data-launch]')].find(vis)
        || [...root.querySelectorAll('.btn.huge:not([data-nolaunch])')].find(vis) || null;
    },
    setFocusEl(x) {
      const root = this.navRoot();
      root.querySelectorAll('.pad-focus').forEach(y => y.classList.remove('pad-focus'));
      x.classList.add('pad-focus');
    },
    // couche du dessus : fenêtre, choix du terrain, pause, sinon l'écran
    navRoot() {
      return document.querySelector('.modal-bg') || document.querySelector('.stage-pick') || document.getElementById('pause') || document.getElementById('ui');
    },
    // rectangle d'un élément dans le repère du jeu (le jeu est tourné de 90° sur un téléphone tenu en portrait)
    gameRect(x) {
      const r = x.getBoundingClientRect(), P = UT.Screen.pt, a = P(r.left, r.top), b = P(r.right, r.bottom);
      const l = Math.min(a.x, b.x), t = Math.min(a.y, b.y);
      return { l, t, w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
    },

    // ---------- Comment joue-t-on ? (souris, tactile, clavier, manette) ----------
    // Le cadre de sélection et les touches d'aide n'apparaissent qu'au clavier / à la manette.
    setInputMode(m) {
      if (this.inputMode === m) return;
      this.inputMode = m;
      if (m === 'kb' || m === 'pad') this.joueAvec = m; // dernier appareil utilisé pour jouer (la souris ne compte pas)
      const h = document.documentElement;
      for (const k of ['mouse', 'touch', 'kb', 'pad']) h.classList.toggle('in-' + k, k === m);
      const I = UT.Input;
      h.style.setProperty('--ok-key', JSON.stringify(m === 'pad' ? I.padLabel(0) : 'Entrée'));
      h.style.setProperty('--lb-key', JSON.stringify(m === 'pad' ? I.padLabel(4) : I.keyLabel('KeyQ')));
      h.style.setProperty('--rb-key', JSON.stringify(m === 'pad' ? I.padLabel(5) : I.keyLabel('KeyE')));
      h.style.setProperty('--back-key', JSON.stringify(m === 'pad' ? I.padLabel(1) : 'Échap'));
      h.style.setProperty('--start-key', JSON.stringify(m === 'pad' ? I.padLabel(9) : 'Entrée'));
      if (m === 'pad' || m === 'kb') this.focusT = 0; // on montre tout de suite où on est
    },
    // Cadre de sélection commun à tous les menus : il suit l'élément choisi (au clavier ou à la manette)
    updateFocus() {
      const ring = this.ring, kbd = this.inputMode === 'pad' || this.inputMode === 'kb';
      const hide = () => { if (ring.classList.contains('on')) ring.classList.remove('on'); ring._el = null; };
      if (!kbd || this.inFight() || document.querySelector('.versus')) return hide();
      const root = this.navRoot();
      let x = root && (root.querySelector('.pad-focus') || root.querySelector('.focus'));
      // nouvel écran : on se place tout de suite sur l'élément principal (sauf écrans à navigation propre)
      if (!x && root && (this.focusT = (this.focusT || 0) - 1) <= 0) {
        this.focusT = 12;
        const full = UT.Menu.nav && UT.Menu.nav.full && !document.querySelector('.modal-bg');
        if (!full) this.padNav('Focus');
        else if (UT.Menu.nav.focus) UT.Menu.nav.focus(); // l'écran place lui-même sa sélection (écran titre / VS : rien)
        x = root.querySelector('.pad-focus') || root.querySelector('.focus');
      }
      if (!x || !x.isConnected) return hide();
      // interrupteur / curseur / liste d'un réglage : on encadre toute la ligne (le texte + le réglage)
      const row = x.matches('.toggle, input, select') && x.closest('.setting');
      const g = this.gameRect(row || x), W = UT.Screen.w, H = UT.Screen.h, pad = 5;
      if (g.w < 2 || g.cx < 0 || g.cy < 0 || g.cx > W || g.cy > H) return hide();
      const l = Math.max(2, g.l - pad), t = Math.max(2, g.t - pad);
      const w = Math.min(W - 2, g.l + g.w + pad) - l, h = Math.min(H - 2, g.t + g.h + pad) - t;
      const k = l + ',' + t + ',' + w + ',' + h;
      if (ring._k !== k) { ring._k = k; Object.assign(ring.style, { left: l + 'px', top: t + 'px', width: w + 'px', height: h + 'px' }); }
      if (ring._el !== x) { // nouvel élément : petit « pop » du cadre
        ring._el = x;
        ring.classList.remove('pop'); void ring.offsetWidth; ring.classList.add('pop');
        // le bouton à appuyer pour valider (+ ce qu'il fait : « Combattre », « Ajouter »…), ou ◀ ▶ sur un réglage
        ring.classList.toggle('slider', x.matches('input[type=range], select, .stp'));
        ring.firstChild.dataset.lbl = x.dataset.ok || '';
      }
      if (!ring.classList.contains('on')) ring.classList.add('on');
    },

    // décalage de côté entre deux éléments : presque nul s'ils se font face, même si l'un est bien plus large que l'autre
    ecart(a, b, dv) {
      const d = dv[0] ? Math.abs(a.cy - b.cy) : Math.abs(a.cx - b.cx), m = dv[0] ? (a.h + b.h) / 2 : (a.w + b.w) / 2;
      // l'un au-dessus de l'autre quand on va à droite (ou côte à côte quand on descend) : seulement s'il n'y a rien d'autre
      const o = dv[0] ? Math.min(a.l + a.w, b.l + b.w) - Math.max(a.l, b.l) : Math.min(a.t + a.h, b.t + b.h) - Math.max(a.t, b.t);
      const s = dv[0] ? Math.min(a.w, b.w) : Math.min(a.h, b.h);
      return Math.max(0, d - m + 2) * 2.2 + d * 0.3 + (o > s * 0.4 ? 900 : 0);
    },

    // Navigation au clavier / à la manette dans n'importe quel écran : on passe d'un élément cliquable au plus proche
    // dans la direction poussée ; A / Entrée clique, ← → règlent les curseurs et les listes.
    padNav(code, modal) {
      const root = modal || this.navRoot();
      if (!root) return;
      const SEL = 'button, select, input[type=range], input[type=text], textarea, .card, .tile, .hcard, .hdk, .dk, .mbtn, .pz-btn, .sp-card, .stage-btn, .toggle, .bind-key, .cs-item, .pk, [data-nav]';
      const items = [...root.querySelectorAll(SEL)].filter(x => {
        if (x.disabled || x.closest('#touch')) return false;
        const r = x.getBoundingClientRect();
        return r.width > 4 && r.height > 4 && getComputedStyle(x).visibility !== 'hidden';
      });
      if (!items.length) return;
      let cur = items.find(x => x.classList.contains('pad-focus'));
      // « signature » d'un élément, pour le retrouver quand l'écran est redessiné (casier, boutique, onglets…)
      const scr = () => { const h = document.querySelector('#ui .topbar h1'); return (modal ? 'modal:' : '') + (h ? h.textContent : ''); };
      const sig = x => x.dataset.key ? 'k:' + x.dataset.key : x.tagName + '|' + [...x.classList].filter(c => !/^(pad-focus|focus|sel|on|equipped|owned)$/.test(c)).join('.') + '|' + (x.textContent || '').replace(/équipé|✔|\s+/gi, '').slice(0, 24);
      const focus = (x, quiet) => {
        // seulement dans la couche du dessus : en refermant une fenêtre, on retrouve la sélection d'en dessous
        root.querySelectorAll('.pad-focus').forEach(y => y.classList.remove('pad-focus'));
        x.classList.add('pad-focus');
        x.scrollIntoView({ block: 'nearest', inline: 'nearest' });
        this.lastFocus = { sig: sig(x), idx: items.indexOf(x), n: items.length, scr: scr(), t: 0 };
        if (!quiet) UT.Audio.play('hover');
      };
      if (!cur) { // 1er appui (ou nouvel écran) : on se place sur le bouton principal de l'écran
        // … sauf si l'écran vient juste d'être redessiné après un choix : on reste sur le même élément
        const L = this.lastFocus, again = L && performance.now() - L.t < 2500 && L.scr === scr();
        const back = again && (items.find(x => sig(x) === L.sig) || (L.n === items.length && items[L.idx]));
        focus(back || items.find(x => x.matches('.btn.huge')) || items.find(x => !x.closest('.topbar')) || items[0], code === 'Focus');
        if (code !== 'Enter') return;
        cur = root.querySelector('.pad-focus');
      }
      if (code === 'Focus') return;
      // sélecteur ◀ ▶ (salon) : ← → change la valeur, A / Entrée passe à la suivante
      if (cur._step && (code === 'ArrowLeft' || code === 'ArrowRight' || code === 'Enter')) {
        if (this.lastFocus) this.lastFocus.t = performance.now(); // l'écran se redessine : on reste dessus
        cur._step(code === 'ArrowLeft' ? -1 : 1);
        return;
      }
      // ← → sur un curseur ou une liste déroulante : change la valeur
      if ((code === 'ArrowLeft' || code === 'ArrowRight') && cur.matches('input[type=range], select')) {
        const d = code === 'ArrowRight' ? 1 : -1;
        if (cur.tagName === 'SELECT') cur.selectedIndex = Math.max(0, Math.min(cur.options.length - 1, cur.selectedIndex + d));
        else cur.value = Math.max(+cur.min, Math.min(+cur.max, +cur.value + d * (+cur.step || 0.05)));
        cur.dispatchEvent(new Event(cur.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        UT.Audio.play('hover');
        return;
      }
      if (code === 'Enter') {
        if (this.lastFocus) this.lastFocus.t = performance.now(); // si l'écran se redessine, on reviendra ici
        if (cur.tagName === 'SELECT') { cur.selectedIndex = (cur.selectedIndex + 1) % cur.options.length; cur.dispatchEvent(new Event('change', { bubbles: true })); UT.Audio.play('select'); }
        else if (cur.tagName === 'INPUT' || cur.tagName === 'TEXTAREA') cur.focus();
        else cur.click();
        return;
      }
      const dv = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[code];
      if (!dv) return;
      const r0 = this.gameRect(cur), cx = r0.cx, cy = r0.cy;
      let best = null, bd = 1e9;
      for (const x of items) {
        if (x === cur || x.contains(cur) || cur.contains(x)) continue;
        const r = this.gameRect(x), dx = r.cx - cx, dy = r.cy - cy;
        const along = dx * dv[0] + dy * dv[1];
        if (along <= 4) continue;
        const sc = along + this.ecart(r0, r, dv);
        if (sc < bd) { bd = sc; best = x; }
      }
      if (best) focus(best);
    },

    showTouch(show) {
      const st = UT.Save.data.settings.touch;
      const want = show && (st === 'on' || (st === 'auto' && UT.Input.isTouchDevice()));
      this.touchOn = want;
      if (UT.Input.touch.release) UT.Input.touch.release();
      document.getElementById('touch').classList.toggle('hidden', !want);
      document.body.classList.toggle('touch', UT.Input.isTouchDevice());
    },

    // ---------------- Combats ----------------
    startMatch(cfg) {
      UT.Menu.clear();
      this.lastCfg = cfg;
      cfg.onEnd = res => this.endMatch(res, cfg);
      this.match = new UT.Match(cfg);
      UT.Sprites.prepare(this.match.fighters.map(f => [f.charId, f.skinId]));
      this.resize();
      document.body.classList.add('ingame');
      this.showTouch(true);
      UT.Audio.music(this.musique(cfg, this.match));
      if (cfg.training) UT.Menu.trainingPanel(this.match);
      if (UT.Input.isTouchDevice() && !document.fullscreenElement && UT.Save.data.settings.touch !== 'off') {
        // en plein écran sur mobile, le jeu est plus confortable
        this.fullscreen();
      }
    },

    // la musique du combat : rues de l'histoire, Toyran en face, temple, ou un thème de combat
    musique(cfg, m) {
      if (cfg.scene) return 'rues';
      // hors histoire (et hors combat contre Toyran) : la musique choisie par le joueur, ou par l'hôte en ligne
      if (cfg.kind !== 'story' && cfg.kind !== 'toyran') {
        const id = cfg.net ? cfg.musique : UT.Save.data.musique;
        return UT.Audio.CHOIX.some(c => c[0] === id) ? id : UT.Audio.tire();
      }
      if (m.fighters.some(f => f.charId === 'toyran' && !f.human)) return 'toyran';
      if (cfg.chef) return 'boss'; // le chef d'un chapitre de l'histoire
      return m.stage.id === 'jade' ? 'temple' : 'battle';
    },

    restart() {
      if (!this.lastCfg) return;
      // en ligne : « Rejouer » ramène au salon (c'est l'hôte qui relance)
      if (this.lastCfg.net) return this.lastCfg.back();
      const cfg = Object.assign({}, this.lastCfg);
      // nouveaux bots aléatoires si besoin : on garde la même config
      this.startMatch(cfg);
    },

    quitMatch() {
      const cfg = this.match && this.match.cfg;
      if (cfg && cfg.kind === 'story') { UT.Story.unband(); UT.Scenes.nettoie(); }
      this.match = null; this.resize();
      document.body.classList.remove('ingame');
      this.showTouch(false);
      // en ligne : quitter le combat = quitter le salon (s'il s'agit de l'hôte, le salon ferme)
      if (cfg && cfg.spec) return UT.Net.finVue();
      if (cfg && cfg.net) { UT.Net.role = null; UT.Net.leave(); UT.Audio.music('menu'); UT.Menu.showOnline(); return; }
      if (cfg && cfg.kind === 'tournament') { UT.Menu.showTournament(); return; }
      if (cfg && cfg.back) cfg.back(); else UT.Menu.showMain();
    },

    // en plein combat, sans menu ouvert (en ligne, la pause ne fige pas le combat : on regarde si son menu est affiché)
    inFight() {
      const m = this.match;
      return !!m && !m.paused && !(m.cfg.net && document.getElementById('pause'));
    },

    togglePause() {
      const m = this.match;
      if (!m || m.over) return;
      // en ligne, le combat ne s'arrête pas pour les autres : le menu s'ouvre par-dessus
      if (m.cfg.net) {
        const p = document.getElementById('pause');
        if (p) { p.remove(); UT.Menu.nav = null; UT.Menu.back = null; } else UT.Menu.showPause(m);
        return;
      }
      m.paused = !m.paused; if (m.cfg.scene) UT.Scenes.pauseFilm(m.paused);
      if (UT.Input.touch.release) UT.Input.touch.release();
      const p = document.getElementById('pause');
      if (m.paused) { if (!p) UT.Menu.showPause(m); }
      else {
        if (p) p.remove();
        const sp = document.querySelector('.stage-pick'); if (sp) sp.remove();
        UT.Menu.nav = null; UT.Menu.back = null;
      }
    },

    endMatch(res, cfg) {
      const m = this.match;
      const me = res.ranking.find(f => f.human && f.ctrl && f.ctrl.type === 'p1');
      let reward = null;
      if (me && !cfg.training) {
        const won = res.winners.includes(me);
        const d = UT.Save.data;
        d.stats.matches++;
        if (won) d.stats.wins++;
        d.stats.kos += me.stats.kos;
        d.stats.falls += me.stats.falls;
        d.stats.damage += me.stats.dmgDealt;
        const mul = (cfg.rewardMul || 1) * UT.Melee.gains(cfg);
        reward = { gold: Math.round((30 + me.stats.kos * 15 + (won ? 80 : 0) + (res.ranking.length - me.place) * 10) * mul), coins: 0, xp: 50 + me.stats.kos * 10 + (won ? 100 : 0) };
        if (cfg.kind === 'story') reward = UT.Story.reward(won, cfg);
        if (cfg.kind === 'tournament') {
          UT.Menu.tourAdvance(won);
          const T = this.tour;
          if (T.done && !T.lost) { reward.gold += 600; reward.coins += 100; d.stats.tournaments++; }
          else if (T.done && T.lost) reward.gold += 60 * T.round;
        }
        d.gold += reward.gold; d.coins += reward.coins;
        reward.levelUp = UT.Save.addXp(reward.xp);
        UT.Save.save();
      }
      setTimeout(() => {
        if (this.match !== m) return;
        this.match = null; this.resize();
        document.body.classList.remove('ingame');
        this.showTouch(false);
        UT.Audio.music('menu');
        if (cfg.kind === 'story') return UT.Story.after(res, cfg, !!(me && res.winners.includes(me)), reward);
        const show = () => UT.Menu.showResults(res, cfg, reward);
        // personnage caché : Toyran peut débarquer après une victoire (ou se débloquer si on vient de le battre)
        if (!cfg.net && UT.Toyran && UT.Toyran.afterMatch(res, cfg, !!(me && res.winners.includes(me)), show)) return;
        show();
      }, 600);
    },

    // Fluidité d'abord : si le combat reste sous 46 images/s, on baisse la finesse de l'image par paliers.
    // Si ça ne change rien (téléphone bridé à 30 images/s par l'économie d'énergie), on remet la belle image.
    adapte(dt) {
      const m = this.match;
      if (!m || m.paused || m.over || dt > 0.12 || document.hidden) return;
      const F = this.fluide || (this.fluide = { moy: 1 / 60, n: 0, max: 2, avant: 0 });
      F.moy += (dt - F.moy) * 0.03;
      if (F.stop || ++F.n < 150) return;
      F.n = 0;
      if (F.avant) {
        if (F.moy > F.avant * 0.88) { F.max = F.maxAvant; F.stop = true; this.resize(); }
        F.avant = 0;
      } else if (F.moy > 1 / 46 && this.dpr > 1.05) {
        F.avant = F.moy; F.maxAvant = F.max; F.max = Math.max(1, this.dpr * 0.78); this.resize();
      }
    },

    // ---------------- Boucle ----------------
    loop(now) {
      requestAnimationFrame(t => this.loop(t));
      let dt = (now - this.last) / 1000;
      this.last = now;
      this.adapte(dt);
      if (dt > 0.25) dt = 0.25;
      this.acc += dt;
      const step = 1 / 60;
      let n = 0;
      while (this.acc >= step && n < 5) {
        this.acc -= step; n++;
        if (this.match) { this.match.snap(); this.match.update(); }
        this.menuBg.t++;
      }
      if (this.acc >= step) this.acc = 0;
      if (this.match) { this.match.lerpA = this.acc / step; this.match.camStep = Math.min(4, dt * 60); }
      // lissage des sprites : le meilleur, sauf en combat sur téléphone (carte graphique plus faible)
      UT.Sprites.quality = this.match && UT.Screen.mobile ? 'medium' : 'high';
      UT.Input.pollMenu(this.inFight());
      this.updateFocus();
      if (this.match && UT.Input.anyPausePressed()) {
        if (!this.padPause) { this.setInputMode('pad'); this.togglePause(); }
        this.padPause = true;
      } else this.padPause = false;
      this.render();
    },

    render() {
      const ctx = this.ctx;
      UT.Sprites.picBudget = 1; // une illustration de menu préparée au plus par image (voir sprites.js)
      const m = this.match;
      if (m && m.cfg.net === 'guest') { // en ligne : une image reçue illisible ne doit pas figer le jeu
        try { m.render(ctx, this.W, this.H, this.dpr); } catch (e) { for (let i = 0; i < 6; i++) ctx.restore(); UT.Net.souci(m, e); }
      } else if (m) { if (!m.cfg.scene || !UT.Scenes.film()) m.render(ctx, this.W, this.H, this.dpr); } // pendant un film, inutile de dessiner le jeu caché derrière
      else this.renderMenuBg(ctx);
      if (UT.Previews.items.size) UT.Previews.draw();
      if (this.podiumDraw) this.podiumDraw();
      if (UT.Sprites.pump) UT.Sprites.pump(this.match ? 3 : 8);
    },

    // Où poser le Toy vedette et à quelle taille : dans l'espace libre à côté des cartes, sans passer sous l'encart « Nouveau » ni sur son nom
    placeVedette() {
      const W = UT.Screen.w, H = UT.Screen.h, k = W + 'x' + H + UT.Save.mainToy(), c = this._ved, now = performance.now();
      if (c && c.k === k && c.el.isConnected && now - c.t < 400) return c; // remesuré 2 à 3 fois par seconde : suit les rotations du téléphone
      const V = { k, t: now, x: W * 0.765, y: H * 0.84, sc: Math.min(H / 345, W / 610) };
      const body = document.querySelector('.hub-body'), el = document.querySelector('.featured'), nw = document.querySelector('.news');
      if (!body || !el) return V;
      const g = this.gameRect(body), f = this.gameRect(el), n = nw && this.gameRect(nw), l = g.l + g.w + 6;
      const place = () => { const demi = 85 * V.sc; V.x = Math.max(l + demi, Math.min((l + Math.min(W, n && n.w > 4 ? n.l : W, f.l)) / 2, W - demi)); return V.x + demi; };
      if (place() > f.l + 4) { // écran étroit : le Toy monte au-dessus de son nom
        V.y = Math.min(V.y, f.t - 34 * V.sc);
        V.sc = Math.min(V.sc, (V.y - 58) / 205); place();
      }
      if (n && n.w > 4 && V.x + 85 * V.sc > n.l) { V.sc = Math.min(V.sc, (V.y - n.t - n.h - 8) / 205); place(); } // sa tête reste sous l'encart rose
      V.el = el;
      return this._ved = V;
    },
    // Fond animé des menus : arène + Toy vedette
    renderMenuBg(ctx) {
      const W = this.W, H = this.H, mb = this.menuBg;
      if (mb.mode === 'none') { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05081c'; ctx.fillRect(0, 0, W, H); return; }
      // écrans opaques : le fond est presque invisible, on le dessine une seule fois
      if (mb.mode === 'dim') {
        const key = W + 'x' + H;
        if (mb.frozen === key) return;
        mb.frozen = key;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        UT.menuSky.bg(ctx, W, H, { x: 0, y: -200, z: 1 }, mb.t);
        ctx.fillStyle = 'rgba(5,8,28,0.55)'; ctx.fillRect(0, 0, W, H);
        return;
      }
      mb.frozen = null;
      const t = mb.t;
      const stage = UT.menuSky;
      const cam = { x: Math.sin(t * 0.002) * 300, y: -200, z: 1 };
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      stage.bg(ctx, W, H, cam, t);
      if (mb.mode === 'title') return;
      // Toy vedette
      const id = UT.Save.mainToy();
      const ch = UT.CHARS[id];
      const pal = Object.assign({}, ch.pal, UT.Save.skinFor(id).pal);
      const V = this.placeVedette(), scale = V.sc * this.dpr, x = V.x * this.dpr, y = V.y * this.dpr;
      // halo léger
      const g = ctx.createRadialGradient(x, y - 60 * scale, 10, x, y - 60 * scale, 200 * scale);
      g.addColorStop(0, pal.energy + '55'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // socle (style BD : aplats + contour encré)
      const pr = 92 * scale, pe = 20 * scale, pd = 13 * scale, py = y + 3 * scale, TAU = Math.PI * 2;
      ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, 3.2 * scale); ctx.strokeStyle = '#120d1a';
      ctx.beginPath(); ctx.ellipse(x, py + pd, pr, pe, 0, 0, Math.PI); ctx.lineTo(x - pr, py); ctx.ellipse(x, py, pr, pe, 0, Math.PI, TAU); ctx.closePath();
      ctx.fillStyle = '#141a4a'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, py, pr, pe, 0, 0, TAU); ctx.fillStyle = '#25307a'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, py, pr * 0.8, pe * 0.8, 0, 0, TAU); ctx.lineWidth = Math.max(1.5, 2.4 * scale); ctx.strokeStyle = pal.energy; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(x, py + pd * 0.5, pr, pe, 0, 0.15 * Math.PI, 0.85 * Math.PI); ctx.lineWidth = Math.max(1, 1.6 * scale); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.ellipse(x, py, 46 * scale, 10 * scale, 0, 0, TAU); ctx.fill();
      // illustration du Toy en pied (aux couleurs de son skin), qui respire très légèrement
      // et change de pose toutes les 7 secondes (seulement sur le menu principal)
      const sk = UT.Save.skinFor(id).id, P = this.pose && this.pose.sk === sk ? this.pose : (this.pose = { sk, n: 0, t: 0, pop: 0 });
      if (mb.mode === 'main' && ++P.t > 420) { P.t = 0; P.n = (P.n + 1) % 4; }
      const nv = UT.Assets.posePic(id, sk, P.n), pic = nv || P.pic; // pas encore prête : on garde la pose d'avant
      if (nv && nv !== P.pic) { if (P.pic) P.pop = 14; P.pic = nv; }
      if (pic) {
        const br = Math.sin(t * 0.05) + (P.pop > 0 ? P.pop-- * 0.32 : 0);
        ctx.save();
        ctx.translate(x, y + 2 * scale); ctx.scale(1 - br * 0.004, 1 + br * 0.01);
        UT.Assets.drawToyPic(ctx, pic, 0, 0, 200 * scale, 1);
        ctx.restore();
      }
      if (mb.mode === 'dim') { ctx.fillStyle = 'rgba(5,8,28,0.55)'; ctx.fillRect(0, 0, W, H); }
    }
  };
  UT.App = App;

  window.addEventListener('load', () => App.init());
})();
