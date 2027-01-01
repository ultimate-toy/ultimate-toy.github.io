// ============================================================
//  ULTIMATE TOY - Écran titre, menu principal, salon (lobby), écran VS, effets
// ============================================================
(function () {
  const M = () => UT.Menu;
  const S = () => UT.Save.data;
  const ui = () => document.getElementById('ui');
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const el = (t, c, h) => M().el(t, c, h);
  const on = (e, fn) => M().on(e, fn);

  // ---------------- Icônes (SVG) ----------------
  const I = {
    swords: '<g stroke="currentColor" stroke-width="6" stroke-linecap="round" fill="none"><path d="M10 10 L46 46"/><path d="M54 10 L18 46"/><path d="M38 52 L52 38"/><path d="M12 38 L26 52"/></g>',
    globe: '<g fill="none" stroke="currentColor" stroke-width="5"><circle cx="32" cy="32" r="24"/><ellipse cx="32" cy="32" rx="10" ry="24"/><path d="M8 32h48M12 20h40M12 44h40"/></g>',
    pad: '<path d="M16 18h32a13 13 0 0 1 13 13v8a8 8 0 0 1-14 5l-6-7H23l-6 7a8 8 0 0 1-14-5v-8a13 13 0 0 1 13-13z"/><g fill="#0003"><rect x="14" y="26" width="4" height="12"/><rect x="10" y="30" width="12" height="4"/><circle cx="44" cy="28" r="3"/><circle cx="50" cy="34" r="3"/></g>',
    trophy: '<path d="M18 8h28v14a14 14 0 0 1-28 0z"/><path d="M28 36h8v10h8v8H20v-8h8z"/><path fill="none" stroke="currentColor" stroke-width="5" d="M18 14H8v4a10 10 0 0 0 10 10M46 14h10v4a10 10 0 0 1-10 10"/>',
    target: '<g fill="none" stroke="currentColor" stroke-width="5"><circle cx="32" cy="32" r="24"/><circle cx="32" cy="32" r="14"/></g><circle cx="32" cy="32" r="5"/>',
    door: '<path fill="none" stroke="currentColor" stroke-width="5" d="M14 6h36v52H14z"/><circle cx="41" cy="33" r="4"/><path d="M4 58h56" stroke="currentColor" stroke-width="5"/>',
    star: '<polygon points="32,4 40,24 62,24 44,38 51,60 32,46 13,60 20,38 2,24 24,24"/>',
    shirt: '<path d="M22 8 8 16l6 12 6-3v31h24V25l6 3 6-12-14-8a10 10 0 0 1-20 0z"/>',
    bag: '<path d="M10 20h44l-4 38H14z"/><path fill="none" stroke="currentColor" stroke-width="5" d="M22 26v-8a10 10 0 0 1 20 0v8"/>',
    gift: '<rect x="8" y="24" width="48" height="12"/><rect x="12" y="36" width="40" height="22"/><rect x="29" y="24" width="6" height="34" fill="#0004"/><path fill="none" stroke="currentColor" stroke-width="5" d="M32 24c-6-12-18-12-16-4 1 4 10 4 16 4 6 0 15 0 16-4 2-8-10-8-16 4z"/>',
    friends: '<circle cx="22" cy="20" r="9"/><circle cx="44" cy="22" r="7"/><path d="M6 54c0-12 7-20 16-20s16 8 16 20z"/><path d="M36 54c0-6-2-11-5-15 3-3 8-5 13-5 8 0 14 7 14 20z"/>',
    gear: '<g fill="none" stroke="currentColor"><circle cx="32" cy="32" r="17" stroke-width="7"/><path stroke-width="9" stroke-linecap="round" d="M32 5v7M32 52v7M5 32h7M52 32h7M13 13l5 5M46 46l5 5M13 51l5-5M46 18l5-5"/></g><circle cx="32" cy="32" r="6"/>',
    bolt: '<polygon points="36,2 10,36 28,36 24,62 54,24 34,24"/>'
  };
  const svg = (k, sz) => UT.Brand ? UT.Brand.icon(k, sz || 32) : `<svg viewBox="0 0 64 64">${I[k] || ''}</svg>`;

  // ============================================================
  //  EFFETS (particules, volets, éclairs)
  // ============================================================
  const FX = {
    parts: [], lastWipe: 0, cv: null, ctx: null,
    init() {
      const w = el('div'); w.id = 'wipe'; w.innerHTML = '<i></i><i></i><i></i>'; document.body.appendChild(w);
      const cv = el('canvas'); cv.id = 'fxlayer'; document.body.appendChild(cv);
      this.cv = cv; this.ctx = cv.getContext('2d');
      const rs = () => { const d = Math.min(UT.Screen.mobile ? 1 : 2, devicePixelRatio || 1); cv.width = UT.Screen.w * d; cv.height = UT.Screen.h * d; this.d = d; };
      rs(); addEventListener('resize', rs);
      // étincelles au clic sur les éléments interactifs
      document.addEventListener('pointerdown', e => {
        if (document.body.classList.contains('ingame')) return;
        const t = e.target.closest('.btn, .tile, .dk, .hcard, .hdk, .chg, .card, .pk, .vs, .mbtn, .chip, .back, .tab, .pcard, .news');
        const p = UT.Screen.pt(e.clientX, e.clientY);
        if (t) this.burst(p.x, p.y, t.classList.contains('tile') || t.classList.contains('hcard') || t.classList.contains('btn') ? 22 : 12);
      }, true);
      document.addEventListener('mouseover', e => {
        const t = e.target.closest('.tile, .dk, .hcard, .hdk, .chg, .btn, .pk, .vs');
        if (t && t !== this._hov) { this._hov = t; if (!document.body.classList.contains('ingame')) UT.Audio.play('hover'); }
      });
      const loop = () => { requestAnimationFrame(loop); this.draw(); };
      loop();
    },
    onClear() {
      const now = performance.now();
      if (now - this.lastWipe < 450) return;
      this.lastWipe = now;
      const w = document.getElementById('wipe');
      if (!w) return;
      w.classList.remove('go'); void w.offsetWidth; w.classList.add('go');
    },
    flash() { const f = el('div', 'flash'); document.body.appendChild(f); setTimeout(() => f.remove(), 500); },
    burst(x, y, n, colors) {
      const cols = colors || ['#ffd23f', '#38e1ff', '#ffffff', '#ff3d9a'];
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, s = rnd(2, 9);
        this.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 2, life: rnd(20, 38), max: 38, r: rnd(1.5, 3.5), c: pick(cols), g: 0.25, spark: true });
      }
    },
    draw() {
      const c = this.ctx, cv = this.cv, d = this.d || 1;
      if (!c) return;
      if (document.body.classList.contains('ingame') || document.hidden) {
        if (this.parts.length || !this.idle) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); }
        this.parts.length = 0; this.idle = true; return;
      }
      this.idle = false;
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
      // braises qui montent doucement
      if (this.parts.filter(p => !p.spark).length < (UT.Screen.mobile ? 22 : 46) && Math.random() < 0.5) {
        this.parts.push({ x: Math.random() * UT.Screen.w, y: UT.Screen.h + 10, vx: rnd(-0.3, 0.3), vy: rnd(-0.6, -1.6), life: rnd(240, 480), max: 480, r: rnd(1, 2.6), c: pick(['#38e1ff', '#7b5cff', '#ffd23f', '#ff3d9a']), g: 0 });
      }
      c.globalCompositeOperation = 'lighter';
      for (let i = this.parts.length - 1; i >= 0; i--) {
        const p = this.parts[i];
        p.x += p.vx; p.y += p.vy; p.vy += p.g; p.life--;
        if (!p.spark) p.x += Math.sin((p.y + p.max) * 0.02) * 0.3;
        if (p.life <= 0) { this.parts.splice(i, 1); continue; }
        const a = Math.min(1, p.life / (p.spark ? p.max * 0.6 : 60));
        c.globalAlpha = a * (p.spark ? 1 : 0.55);
        c.fillStyle = p.c;
        c.beginPath(); c.arc(p.x * d, p.y * d, p.r * d * (p.spark ? 1 : 1.4), 0, Math.PI * 2); c.fill();
        if (p.spark) { c.globalAlpha = a * 0.25; c.beginPath(); c.arc(p.x * d, p.y * d, p.r * d * 3.5, 0, Math.PI * 2); c.fill(); }
      }
      c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
    }
  };
  UT.MenuFX = FX;

  // ---------------- Navigation au clavier / manette par position ----------------
  function spatialNav(items, startIdx) {
    let cur = startIdx === undefined ? -1 : startIdx;
    const set = i => { cur = i; items.forEach((b, k) => b.classList.toggle('focus', k === i)); };
    if (cur >= 0) set(cur);
    M().nav = code => {
      const dirs = { ArrowRight: [1, 0], KeyD: [1, 0], ArrowLeft: [-1, 0], KeyA: [-1, 0], KeyQ: [-1, 0], ArrowDown: [0, 1], KeyS: [0, 1], ArrowUp: [0, -1], KeyW: [0, -1], KeyZ: [0, -1] };
      if (code === 'Enter' || code === 'Space' || code === 'KeyJ') { if (cur >= 0) items[cur].click(); return; }
      const dv = dirs[code];
      if (!dv) return;
      if (cur < 0) { set(0); UT.Audio.play('hover'); return; }
      const R = b => UT.App.gameRect(b), r0 = R(items[cur]), cx = r0.cx, cy = r0.cy; // repère du jeu (téléphone en portrait = jeu tourné)
      let best = -1, bd = 1e9;
      items.forEach((b, i) => {
        if (i === cur) return;
        const r = R(b), x = r.cx - cx, y = r.cy - cy;
        const along = x * dv[0] + y * dv[1];
        if (along <= 4) return;
        const sc = along + UT.App.ecart(r0, r, dv);
        if (sc < bd) { bd = sc; best = i; }
      });
      if (best >= 0) { set(best); UT.Audio.play('hover'); }
    };
    M().nav.full = true; // navigation complète : la manette l'utilise telle quelle
    M().nav.focus = () => { if (cur < 0) set(0); }; // au clavier / à la manette, on part du 1er élément
    items.forEach((b, i) => b.addEventListener('mouseenter', () => set(i)));
  }

  function tile(cls, label, sub, icon, fn, delay, extra) {
    const b = el('button', 'tile ' + cls, `<span class="ic">${svg(icon, 150)}</span><span class="in">${extra || ''}<span class="lb">${label}</span><span class="sb">${sub}</span></span>`);
    b.style.animationDelay = (delay || 0) + 's';
    on(b, () => { UT.Audio.play('select'); fn(); });
    return b;
  }

  // ============================================================
  //  ÉCRAN TITRE
  // ============================================================
  function title() {
    M().clear();
    UT.App.menuBg.mode = 'title';
    UT.Audio.music('menu');
    const s = el('div', 'screen title-screen');
    // défilé de tous les Toys (bande qui tourne en boucle sous le logo)
    const ids = UT.CHAR_ORDER;
    const band = el('div', 'title-band'), track = el('div', 'tb-track');
    for (let rep = 0; rep < 2; rep++) ids.forEach(id => {
      const ch = UT.CHARS[id];
      const card = el('div', 'tb-card');
      if (rep) card.setAttribute('aria-hidden', 'true');
      card.style.setProperty('--c', ch.pal.energy);
      const pcv = UT.Assets.portraitCanvas(id, 200); pcv.style.width = pcv.style.height = '';
      card.appendChild(pcv);
      card.appendChild(el('span', 'tb-name', ch.name));
      track.appendChild(card);
    });
    track.style.animationDuration = (ids.length * 3.6) + 's';
    band.appendChild(track);
    s.appendChild(band);
    const logo = el('h1', 'big-logo');
    logo.setAttribute('aria-label', 'Ultimate Toy');
    const lw = el('div', 'lw'), lcv = UT.Brand.logo(Math.round(Math.min(UT.Screen.w * 0.55, UT.Screen.h * 0.74, 700)));
    const shine = el('span', 'shine');
    // le reflet suit exactement la forme du logo
    if (!UT.Screen.mobile) {
      lcv._after = c => { const u = 'url(' + c.toDataURL() + ')'; shine.style.webkitMaskImage = shine.style.maskImage = u; };
      lcv._after(lcv);
    }
    lw.appendChild(lcv); lw.appendChild(shine); logo.appendChild(lw);
    s.appendChild(logo);
    s.appendChild(el('div', 'title-sub', 'Arena Brawler'));
    s.appendChild(el('div', 'press', UT.Input.isTouchDevice() ? 'Touche l\'écran pour jouer' : 'Appuie sur une touche'));
    s.appendChild(el('div', 'title-foot', 'v2.3 — Ultimate Toy · Elsaho · Nasta · Banane Avion · Dadil · Branlyx · Unity Legendary · Manoxlababy · Bena · Tyzus · Toumi · Yac6 · Ngako · Nadir TKN'));
    ui().appendChild(s);
    let gone = false;
    const go = () => {
      if (gone) return; gone = true;
      UT.Audio.resume(); UT.Audio.play('go');
      FX.flash(); FX.burst(UT.Screen.w / 2, UT.Screen.h / 2, 60);
      setTimeout(hub, 120);
    };
    s.addEventListener('pointerdown', go);
    M().nav = () => go(); M().nav.full = true;
    M().back = null;
  }

  // ============================================================
  //  MENU PRINCIPAL
  // ============================================================
  // carte du menu principal : cadre encré + aplat de couleur 2 tons (style BD, sans effets brillants)
  function hcard(cls, label, sub, icon, fn, delay) {
    const b = el('button', 'hcard ' + cls, `<span class="face"><span class="ic">${svg(icon, 120)}</span><span class="txt"><span class="lb">${label}</span><span class="sb">${sub}</span></span></span>`);
    b.style.animationDelay = (delay || 0) + 's';
    on(b, () => { UT.Audio.play('select'); fn(); });
    return b;
  }

  const LIEN_PC = 'https://github.com/ultimate-toy/ultimate-toy.github.io/releases/latest/download/Ultimate-Toy-Installation.exe';
  function versionPC() {
    M().modal('Ultimate Toy sur PC', 'Installe le jeu sur ton ordinateur (Windows) : plein écran, icône sur le bureau, et tu peux jouer sans Internet.<br><br>Le fichier fait environ 400 Mo. Si Windows affiche « éditeur inconnu », clique sur « Informations complémentaires », puis « Exécuter quand même ».<br><br>Ta progression du site reste sur le site : dans le logiciel, tu commences une nouvelle partie.', [
      { label: 'Plus tard', cls: 'ghost' },
      { label: 'Télécharger', cls: 'blue', fn: () => { location.href = LIEN_PC; } }
    ]);
  }

  function hub() {
    // premier lancement : jouer en local (pseudo) ou créer un compte, puis le Toy offert
    if (UT.Save.needsProfile()) return M().showWelcome(hub);
    if (UT.Save.needsStarter()) return M().showStarter(hub);
    M().clear();
    UT.Audio.music('menu');
    UT.App.menuBg.mode = 'main';
    const s = el('div', 'screen hub hub2 clear');
    const top = el('div', 'topbar');
    const hl = el('h1', 'hub-logo'); hl.setAttribute('aria-label', 'Ultimate Toy');
    hl.appendChild(UT.Brand.logo(UT.Screen.h < 500 ? 118 : 178)); top.appendChild(hl);
    const me = UT.Save.mainToy();
    const pc = el('div', 'pcard');
    pc.appendChild(UT.Assets.portraitCanvas(me, 42));
    pc.appendChild(el('div', '', `<div class="nm">${UT.Compte.nom(S().name, true)}</div><div class="lv">NIVEAU ${UT.Save.level()}</div><div class="xp"><b style="width:${Math.round(UT.Save.levelProgress() * 100)}%"></b></div>`));
    on(pc, () => M().showSettings());
    top.appendChild(pc);
    if (!UT.Compte.lie()) { const b = el('button', 'btn blue hub-compte', 'Se connecter'); on(b, () => { UT.Audio.play('select'); UT.Compte.show(hub); }); top.appendChild(b); } // joueur sans compte : il peut en prendre un quand il veut
    top.appendChild(el('div', 'spacer'));
    top.appendChild(el('div', 'wallet', M().walletHTML()));
    s.appendChild(top);

    const body = el('div', 'hub-body');
    const grid = el('div', 'hgrid');
    // grande carte « Jouer » : deux vrais Toys animés face à face
    const others = UT.CHAR_ORDER.filter(id => id !== me);
    const duo = [pick(others)]; duo.push(pick(others.filter(id => id !== duo[0])));
    const hero = el('button', 'hcard hero', `<span class="face"><span class="badge">★ Combat rapide</span><span class="duel"></span><span class="txt"><span class="lb">Jouer</span><span class="sb">Partie rapide contre 3 adversaires</span></span></span>`);
    const duel = hero.querySelector('.duel');
    const eux = duo.map((id, i) => duel.appendChild(UT.Assets.carte(id, i ? 'r' : 'l')));
    UT.Assets.ranger(duel, [[eux[0]], [eux[1]]], duel.appendChild(el('span', 'vs', 'VS')));
    on(hero, () => { UT.Audio.play('select'); M().showPlay(); });
    grid.appendChild(hero);
    grid.appendChild(hcard('red', 'En ligne', 'Joue avec tes potes', 'globe', online, 0.06));
    grid.appendChild(hcard('cyan', 'Hors ligne', 'Bots & multijoueur local', 'pad', offline, 0.1));
    grid.appendChild(hcard('violet', 'Salon perso', 'Crée ta partie', 'door', () => salon({ preset: 'custom' }), 0.14));
    grid.appendChild(hcard('green', 'Tournoi', '8 joueurs · gros gains', 'trophy', () => M().showTournament(), 0.18));
    // bandeau « Histoire » (mode Histoire : js/histoire.js) : l'ombre de Toyran sur Marseille, puis le vrai une fois croisé
    const pr = UT.Story.progress();
    const st = el('button', 'hcard story', `<span class="face"><span class="st-illu"><img src="assets/ui/histoire-ciel.svg" alt=""><img class="ty" src="${UT.Story.vuToyran() ? 'assets/Toy/toyran/toyran-buste.webp' : 'assets/ui/toyran-ombre.webp'}" alt=""><img src="assets/ui/histoire-ville.svg" alt=""></span><span class="txt"><span class="lb">Histoire</span><span class="sb">${pr.done ? 'Étapes finies : ' + pr.done + ' / ' + pr.total : 'Libère Marseille du Tyran des Jouets'}</span></span></span>`);
    st.style.animationDelay = '0.2s';
    on(st, () => { UT.Audio.play('select'); UT.Story.map(); });
    grid.appendChild(st);
    if (UT.CarteDLC) { // le DLC « Les Origines Ancestrales » (js/carte-dlc.js) : fermé tant que l'histoire n'est pas finie
      UT.CarteDLC.actif = false; // de retour à l'accueil : « Histoire » ouvre bien la carte de l'histoire
      const ok = UT.CarteDLC.ouverte(), [fait, tout] = ok ? UT.CarteDLC.progres() : [0, 0];
      const d = el('button', 'hcard dlc' + (ok ? '' : ' lock'), `<span class="face"><span class="dl-img"></span>${ok ? '' : '<svg class="dl-cad" viewBox="0 0 30 34" aria-hidden="true"><path d="M8 15V10a7 7 0 0 1 14 0v5" fill="none" stroke="#120d1a" stroke-width="9"/><path d="M8 15V10a7 7 0 0 1 14 0v5" fill="none" stroke="#f3ecd8" stroke-width="4"/><rect x="2" y="14" width="26" height="18" fill="#ffd23f" stroke="#120d1a" stroke-width="3"/><path d="M15 20v6" stroke="#120d1a" stroke-width="4"/></svg>'}<span class="txt"><span class="lb">Les Origines</span><span class="sb">${ok ? (fait ? 'Lieux finis : ' + fait + ' / ' + tout : 'L\'histoire de Yac6') : 'Finis d\'abord l\'Histoire'}</span></span></span>`);
      d.style.animationDelay = '0.24s'; on(d, () => { if (ok) UT.Audio.play('select'); UT.CarteDLC.ouvre(); }); grid.classList.add('avec-dlc'); grid.appendChild(d);
    }
    body.appendChild(grid);
    const daily = S().daily.last !== UT.Save.today();
    const dockItems = [
      ['Entraînement', 'target', () => M().showTraining()],
      ['Toys', 'star', () => M().showLegends()],
      ['Casier', 'shirt', () => M().showLocker('skins')],
      ['Toy Store', 'bag', () => M().showStore('une')],
      ['Récompenses', 'gift', () => M().showRewards(), daily],
      ['Amis', 'friends', () => M().showFriends()],
      ['Tes idées', 'idee', () => UT.Contact.show()],
      ['Réglages', 'gear', () => M().showSettings()]
    ];
    // le logiciel Windows : proposé sur ordinateur, pas sur téléphone ni dans le logiciel lui-même
    if (/Windows NT/.test(navigator.userAgent) && !/Electron/.test(navigator.userAgent) && !UT.Screen.mobile) dockItems.splice(7, 0, ['Jeu sur PC', 'pc', versionPC]);
    const dock = el('div', 'hdock');
    dockItems.forEach(([lb, ic, fn, dot], i) => {
      const b = el('button', 'hdk', `<span class="face">${svg(ic, 34)}<span class="lb">${lb}</span></span>${dot ? '<i class="dotnew"></i>' : ''}`);
      b.style.animationDelay = (0.22 + i * 0.03) + 's';
      on(b, () => { UT.Audio.play('select'); fn(); });
      dock.appendChild(b);
    });
    body.appendChild(dock);
    s.appendChild(body);

    // Toy vedette (dessiné sur le fond, sur son socle) + nouveautés
    const c = UT.CHARS[me];
    const ft = el('div', 'featured', `<div class="fn">${c.name}</div><div class="ft">${c.title}</div>`);
    ft.style.setProperty('--fc', c.pal.energy);
    ft.appendChild(on(el('button', 'chg', 'Changer de Toy'), () => { UT.Audio.play('select'); quickPick(); }));
    s.appendChild(ft);
    const news = el('div', 'news', '<div class="k">Bienvenue dans le</div><div class="t">Toyverse</div><div class="d">Choisis ton Toy !</div>');
    news.appendChild(el('div', 'vue', '<img src="assets/ui/toyverse.webp" alt="">')); // l'île de Marseille
    on(news, () => { UT.Audio.play('select'); M().showLegends(); });
    s.appendChild(news);
    ui().appendChild(s);
    spatialNav([...grid.children, ...dock.children]);
    M().back = title;

    // sélection rapide du Toy vedette
    function quickPick() {
      const owned = UT.CHAR_ORDER.filter(id => UT.Save.owns('legends', id));
      const i = owned.indexOf(me);
      S().lastChar = owned[(i + 1) % owned.length];
      UT.Save.save();
      hub();
    }
  }

  // ============================================================
  //  EN LIGNE / HORS LIGNE (choix du mode)
  // ============================================================
  // Carte de mode (même style BD que le menu principal) illustrée par de vrais Toys face à face.
  // toys : ex. [['a'], ['b']] = a contre b ; [['a','b'], ['c','d']] = 2 contre 2
  function mcard(cls, badge, label, sub, toys, fn, delay) {
    const b = el('button', 'hcard mcard ' + cls, `<span class="face"><span class="badge">${badge}</span><span class="duel"></span><span class="txt"><span class="lb">${label}</span><span class="sb">${sub}</span></span></span>`);
    const d = b.querySelector('.duel');
    const eq = toys.map((side, k) => side.map(id => d.appendChild(UT.Assets.carte(id, k ? 'r' : 'l'))));
    UT.Assets.ranger(d, eq, d.appendChild(el('span', 'vs', 'VS')));
    b.style.animationDelay = (delay || 0) + 's';
    on(b, () => { UT.Audio.play('select'); fn(); });
    return b;
  }
  // Toys pour illustrer les cartes : le mien d'abord, puis d'autres tous différents
  function castOf(n) {
    const me = UT.Save.mainToy(), pool = UT.CHAR_ORDER.filter(id => id !== me), out = [me];
    while (out.length < n && pool.length) out.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    return out;
  }
  function modeScreen(titleTxt, back, list) {
    UT.App.menuBg.mode = 'dim';
    const sc = M().screen(titleTxt, back, 'modes');
    const g = el('div', 'mgrid');
    g.style.setProperty('--n', list.length);
    list.forEach((a, i) => g.appendChild(mcard(...a, 0.05 + i * 0.06)));
    sc.c.appendChild(g);
    spatialNav([...g.children], 0);
    return sc;
  }
  // jeu en ligne : de vrais joueurs (salon avec un code à partager), ou des bots en attendant
  function online() {
    const c = castOf(4);
    modeScreen('Jeu en ligne', hub, [
      ['red', 'Avec tes potes', 'Créer un salon', '2 à 4 joueurs · un code à partager', [[c[0], c[1]], [c[2], c[3]]], () => UT.Net.createRoom()],
      ['gold', 'Jusqu\'à 32 joueurs', 'Tournoi', '16es, 8es… jusqu\'à la finale', [[c[1]], [c[3]]], () => UT.Net.createRoom('tournoi')],
      ['green', 'Jusqu\'à 8 joueurs', 'Mêlée générale', 'Grande arène, chacun pour soi', [[c[2], c[0]], [c[3], c[1]]], () => UT.Net.createRoom('melee')],
      ['cyan', 'Tu as un code ?', 'Rejoindre', 'Entre le code d\'un ami', [[c[0]], [c[2]]], () => UT.Net.joinRoom()],
      ['violet', 'En attendant', 'Contre des bots', 'FFA · 1v1 · 2v2 · Expé', [[c[3]], [c[1]]], onlineBots]
    ]);
  }
  function onlineBots() {
    const c = castOf(4);
    modeScreen('Contre des bots', online, [
      ['red', '4 joueurs', 'Free For All', 'Chacun pour soi', [[c[0], c[1]], [c[2], c[3]]], () => salon({ online: 'ffa' })],
      ['cyan', 'Duel', '1 contre 1', 'Le duel ultime', [[c[0]], [c[1]]], () => salon({ online: '1v1' })],
      ['violet', 'Équipes', '2 contre 2', 'Avec un allié', [[c[0], c[2]], [c[1], c[3]]], () => salon({ online: '2v2' })],
      ['green', 'Fun', 'Expérimental', 'Gravité basse · gros dégâts', [[c[3]], [c[2]]], () => salon({ online: 'exp' })]
    ]);
  }
  function offline() {
    const c = castOf(4);
    modeScreen('Hors ligne', hub, [
      ['cyan', 'Solo', 'Contre les bots', 'De facile à Légende', [[c[0]], [c[1]]], () => salon({ preset: 'bots' })],
      ['red', '2 à 4 joueurs', 'Multi local', 'Clavier + manettes, même écran', [[c[0]], [c[2]]], () => salon({ preset: 'local' })],
      ['green', '8 Toys', 'Mêlée générale', 'Grande arène, toi contre 7 bots', [[c[0], c[1]], [c[2], c[3]]], () => UT.Melee.solo(offline)],
      ['violet', 'Équipes', '2v2 local', 'Toi + un ami contre 2 bots', [[c[0], c[3]], [c[1], c[2]]], () => salon({ preset: 'local2v2' })]
    ]);
  }

  // ============================================================
  //  SALON (LOBBY)
  // ============================================================
  const GREET = ['Salut tout le monde !', 'yo 👋', 'Bonne chance 😄', 'On va bien rigoler', 'gg d\'avance', 'prêt à tout casser 💥', 'salut !', 'qui veut se faire éjecter ? 😎', 'coucou', 'ça va être chaud'];
  const READY = ['prêt !', 'go go go', 'c\'est parti', 'allez on lance', 'je suis chaud 🔥', 'ready'];
  const TALK = ['haha', 'trop bien', 'grave', 'ok ok', '😂', 'on verra en jeu 😎', 'tu vas voir ma spé', 'j\'adore cette arène', 'mon Toy est trop fort', 'ez'];
  const NAMEP = ['Kaz', 'Ziggy', 'Momo', 'Rex', 'Lulu', 'Tito', 'Zara', 'Nox', 'Pico', 'Bobo', 'Jinx', 'Milo', 'Sasha', 'Vex', 'Nova', 'Kenzo', 'Lina', 'Rayan', 'Inès', 'Yanis'];
  function gamerName(used) {
    for (let k = 0; k < 20; k++) {
      const b = pick(NAMEP);
      const n = pick([b, b + '_' + Math.floor(rnd(10, 99)), 'xX' + b + 'Xx', b + 'TV', 'Le' + b, b + Math.floor(rnd(1, 9)) + Math.floor(rnd(1, 9))]);
      if (!used.has(n)) return n;
    }
    return 'Toy' + Math.floor(rnd(100, 999));
  }
  const ctlName = t => ({ p1: 'Toi', kb2: 'Clavier 2', pad1: 'Manette 2', pad2: 'Manette 3', pad3: 'Manette 4' }[t] || '');

  let timers = [];
  function later(fn, ms) { const h = setTimeout(fn, ms); timers.push(h); return h; }
  function killTimers() { timers.forEach(clearTimeout); timers = []; }

  function salon(opts) {
    killTimers();
    const isOnline = !!opts.online;
    const prev = UT.App.salonState;
    const keep = prev && !isOnline && prev.preset === opts.preset;
    const myChar = UT.Save.mainToy();
    let st;
    if (keep) st = prev;
    else if (isOnline) {
      const m = opts.online, n = m === '1v1' ? 2 : 4;
      st = {
        online: m, code: Math.random().toString(36).slice(2, 6).toUpperCase(),
        cfg: { mode: m === '2v2' ? 'teams' : 'ffa', stocks: 3, time: 0, exp: m === 'exp' },
        slots: [], chat: [], votes: {}, myVote: null, stages: shuffleStages().slice(0, 3)
      };
      for (let i = 0; i < n; i++) st.slots.push(i === 0 ? { t: 'p1', c: myChar, team: 0, ready: false } : { t: 'wait', team: m === '2v2' ? (i < 2 ? 0 : 1) : i });
    } else {
      const p = opts.preset;
      const B = (lv, team) => ({ t: 'bot' + lv, c: 'random', team });
      st = {
        preset: p, code: Math.random().toString(36).slice(2, 6).toUpperCase(),
        cfg: { mode: p === 'local2v2' ? 'teams' : 'ffa', stocks: 3, time: 0, exp: false, stage: 'random' },
        slots: p === 'local' ? [{ t: 'p1', c: myChar, team: 0 }, { t: 'kb2', c: 'nasta', team: 1 }, { t: 'off', c: 'random', team: 0 }, { t: 'off', c: 'random', team: 1 }]
          : p === 'local2v2' ? [{ t: 'p1', c: myChar, team: 0 }, { t: 'kb2', c: 'nasta', team: 0 }, B(2, 1), B(2, 1)]
            : p === 'bots' ? [{ t: 'p1', c: myChar, team: 0 }, B(2, 1), { t: 'off', c: 'random', team: 1 }, { t: 'off', c: 'random', team: 1 }]
              : [{ t: 'p1', c: myChar, team: 0 }, B(2, 1), B(3, 0), { t: 'off', c: 'random', team: 1 }],
        chat: []
      };
      // multi local : chaque manette branchée en plus prend une place (manette 2, 3, 4)
      if (p === 'local' || p === 'local2v2') {
        const n = Math.min(4, UT.Input.padCount());
        for (let i = 1; i < n; i++) { st.slots[i].t = 'pad' + i; if (st.slots[i].c === 'random' && i === 1) st.slots[i].c = 'nasta'; }
      }
      UT.App.salonState = st;
    }
    st.slots[0].c = st.slots[0].c && UT.Save.owns('legends', st.slots[0].c) ? st.slots[0].c : myChar;
    st.slots[0].skin = UT.Save.skinFor(st.slots[0].c).id;
    const back = isOnline ? onlineBots : (opts.preset === 'custom' ? hub : offline);
    const titles = { ffa: 'Free For All', '1v1': '1 contre 1', '2v2': '2 contre 2', exp: 'Expérimental', custom: 'Salon perso', bots: 'Contre les bots', local: 'Multi local', local2v2: '2v2 local' };
    UT.App.menuBg.mode = 'dim';
    const sc = M().screen(titles[opts.online || opts.preset], () => { killTimers(); back(); }, 'salon' + (isOnline ? '' : ' local'));
    if (isOnline) { // le code de salon n'a de sens qu'en ligne
      const info = el('div', 'room-info', `<span class="code">#${st.code}</span><span class="st">EN LIGNE</span>`);
      sc.top.insertBefore(info, sc.top.querySelector('.spacer'));
    }

    // Sélecteur « ◀ valeur ▶ » (remplace les listes déroulantes du navigateur) :
    // souris / doigt = flèches, manette / clavier = ← → quand il est sélectionné, A / Entrée = suivant
    function stepper(key, label, opts2, get, set) {
      const w = el('div', 'stp');
      w.dataset.nav = '1'; w.dataset.key = key;
      if (label) w.appendChild(el('span', 'stp-l', label));
      const a = el('span', 'stp-a', '◀'), v = el('span', 'stp-v'), b = el('span', 'stp-a', '▶');
      w.appendChild(a); w.appendChild(v); w.appendChild(b);
      const idx = () => Math.max(0, opts2.findIndex(o => String(o[0]) === String(get())));
      v.textContent = opts2[idx()][1];
      w._step = d => {
        const o = opts2[(idx() + d + opts2.length) % opts2.length], had = w.classList.contains('pad-focus');
        UT.Audio.play('hover'); set(o[0]); v.textContent = o[1];
        // la carte a été redessinée : la sélection reste sur le même réglage
        if (had && !w.isConnected) { const n = sc.c.querySelector(`[data-key="${key}"]`); if (n) UT.App.setFocusEl(n); }
      };
      a.addEventListener('click', e => { e.stopPropagation(); UT.Audio.resume(); w._step(-1); });
      b.addEventListener('click', e => { e.stopPropagation(); UT.Audio.resume(); w._step(1); });
      v.addEventListener('click', () => { UT.Audio.resume(); w._step(1); });
      return w;
    }

    const main = el('div', 'salon-main');
    const left = el('div', 'salon-left');
    const right = el('div', 'salon-right');
    main.appendChild(left); main.appendChild(right);
    sc.c.appendChild(main);
    const slotsEl = el('div', 'pslots');
    left.appendChild(slotsEl);
    const picker = el('div', 'picker');
    left.appendChild(picker);
    const foot = el('div', 'salon-foot');
    left.appendChild(foot);

    // ----- chat -----
    const chat = el('div', 'panel chat', '<h4>Discussion</h4>');
    const log = el('div', 'log');
    chat.appendChild(log);
    const form = el('form');
    const inp = el('input'); inp.type = 'text'; inp.maxLength = 80; inp.placeholder = 'Écris un message…';
    form.appendChild(inp);
    form.appendChild(el('button', 'btn blue', 'Envoyer'));
    form.addEventListener('submit', e => { e.preventDefault(); say(inp.value); inp.value = ''; inp.blur(); });
    inp.addEventListener('keydown', e => e.stopPropagation());
    chat.appendChild(form);
    const quick = el('div', 'quick');
    for (const q of ['Salut !', 'Bonne chance !', 'Prêt ?', 'GG', '😎']) quick.appendChild(on(el('span', 'chip', q), () => say(q)));
    chat.appendChild(quick);

    function colorOf(i) { const sl = st.slots[i]; return st.cfg.mode === 'teams' ? UT.TEAMCOLORS[sl.team] : UT.PCOLORS[i]; }
    function nameOf(i) { const sl = st.slots[i]; return sl.t === 'p1' ? S().name : sl.name || ctlName(sl.t) || 'Bot'; }
    function post(who, txt, color) {
      st.chat.push({ who, txt, color });
      if (st.chat.length > 60) st.chat.shift();
      renderChat();
    }
    function sys(txt) { post(null, txt); }
    function renderChat() {
      log.innerHTML = '';
      for (const m of st.chat) {
        const p = el('p', m.who ? '' : 'sys');
        if (m.who) { const b = el('b', '', m.who + ' : '); b.style.color = m.color || '#fff'; p.appendChild(b); p.appendChild(document.createTextNode(m.txt)); }
        else p.textContent = m.txt;
        log.appendChild(p);
      }
      log.scrollTop = log.scrollHeight;
    }
    function say(txt) {
      txt = (txt || '').trim();
      if (!txt) return;
      post(S().name, txt, colorOf(0));
      UT.Audio.play('hover');
      // les autres joueurs répondent parfois
      const others = st.slots.map((s, i) => i).filter(i => i > 0 && (st.slots[i].t === 'remote' || st.slots[i].t.startsWith('bot')));
      if (others.length && Math.random() < 0.75) {
        const i = pick(others);
        let rep = pick(TALK);
        if (/salut|yo|bonjour|cc|slt|coucou|hello/i.test(txt)) rep = pick(['Salut ' + S().name + ' !', 'yo !', 'coucou 👋']);
        else if (/gg/i.test(txt)) rep = pick(['gg !', 'gg wp', 'merci 😄']);
        else if (/chance/i.test(txt)) rep = pick(['toi aussi !', 'merci, t\'en auras besoin 😏', 'bonne chance !']);
        else if (/\?$/.test(txt)) rep = pick(['oui !', 'carrément', 'aucune idée haha', 'grave']);
        later(() => { if (st.slots[i] && st.slots[i].name) post(nameOf(i), rep, colorOf(i)); }, rnd(700, 1800));
      }
    }

    // ----- vote d'arène (en ligne) / réglages (salon privé) -----
    let voteEl = null;
    const helpEl = el('div', 'panel kb2help');
    function renderHelp() {
      const kb = st.slots.some(s => s.t === 'kb2'), pads = st.slots.filter(s => /^pad/.test(s.t)).length;
      helpEl.style.display = kb || pads ? '' : 'none';
      helpEl.innerHTML = '<h4>Commandes</h4>'
        + (kb ? '<p><b>Clavier 2 :</b> flèches · <kbd>,</kbd> attaque · <kbd>;</kbd> spé · <kbd>Entrée</kbd> saut · <kbd>Maj D</kbd> garde</p>' : '')
        + (pads ? `<p><b>Manettes :</b> ${UT.Input.padCount()} branchée${UT.Input.padCount() > 1 ? 's' : ''} · appuie sur un bouton si elle n'apparaît pas</p>` : '');
    }
    if (isOnline) {
      voteEl = el('div', 'panel vote', '<h4>Vote de l\'arène</h4>');
      right.appendChild(voteEl);
      right.appendChild(M().musicBtn(() => S().musique, v => { S().musique = v; UT.Save.save(); }));
    } else {
      const ho = el('div', 'panel rules', '<h4>Règles</h4>');
      const grid = el('div', 'hostopts');
      grid.appendChild(stepper('r-mode', 'Mode', [['ffa', 'Chacun pour soi'], ['teams', 'Équipes']], () => st.cfg.mode, v => { st.cfg.mode = v; renderSlots(); }));
      grid.appendChild(stepper('r-stocks', 'Vies', [1, 2, 3, 4, 5].map(n => [n, n + (n > 1 ? ' vies' : ' vie')]), () => st.cfg.stocks, v => st.cfg.stocks = +v));
      grid.appendChild(stepper('r-time', 'Temps', [[0, 'Illimité'], [120, '2 min'], [180, '3 min'], [300, '5 min'], [480, '8 min']], () => st.cfg.time, v => st.cfg.time = +v));
      grid.appendChild(stepper('r-exp', 'Règles', [[0, 'Normales'], [1, 'Expé 🧪']], () => st.cfg.exp ? 1 : 0, v => st.cfg.exp = +v === 1));
      ho.appendChild(grid);
      // arène : miniature + bouton pour en choisir une autre
      const sb = el('button', 'stage-btn');
      const paintSB = () => {
        sb.innerHTML = '';
        if (st.cfg.stage === 'random' || !UT.STAGES[st.cfg.stage]) sb.appendChild(el('div', 'sp-rand', '<span>?</span>'));
        else { const cv = el('canvas'); cv.width = 240; cv.height = 135; M().drawStageThumb(cv, st.cfg.stage); sb.appendChild(cv); }
        sb.appendChild(el('span', 'sbn', '<small>ARÈNE</small>' + (UT.STAGES[st.cfg.stage] ? UT.STAGES[st.cfg.stage].name : 'Aléatoire')));
        sb.appendChild(el('span', 'sbc', 'Changer ›'));
      };
      paintSB();
      on(sb, () => { UT.Audio.play('select'); M().pickStage({ current: st.cfg.stage, onPick: (k, raw) => { st.cfg.stage = raw; paintSB(); } }); });
      sb.dataset.key = 'r-stage';
      right.appendChild(sb);
      right.appendChild(M().musicBtn(() => S().musique, v => { S().musique = v; UT.Save.save(); }));
      right.appendChild(ho);
      // rappel des commandes du joueur au clavier 2 (seulement s'il y en a un)
      right.appendChild(helpEl);
      right.appendChild(foot); // « Combattre ! » sous les règles : toujours visible, même sur téléphone
    }
    if (isOnline) right.appendChild(chat); // hors ligne, pas de discussion : il n'y a personne à qui parler

    // ----- miniatures des arènes -----
    const thumbs = {};
    function thumb(k) {
      if (thumbs[k]) return thumbs[k];
      const cv = el('canvas'); cv.width = 320; cv.height = 70;
      try { UT.STAGES[k].bg(cv.getContext('2d'), 320, 70, { x: 0, y: -120, z: 0.35 }, 200); } catch (e) { }
      const im = UT.STAGES[k].img;
      if (im && !im.complete) return cv; // décor pas encore chargé : on réessaiera
      return (thumbs[k] = cv);
    }
    function renderVote() {
      if (!voteEl) return;
      voteEl.querySelectorAll('.vs').forEach(n => n.remove());
      const counts = {};
      for (const k of st.stages) counts[k] = 0;
      for (const v of Object.values(st.votes)) counts[v] = (counts[v] || 0) + 1;
      if (st.myVote) counts[st.myVote]++;
      for (const k of st.stages) {
        const v = el('div', 'vs' + (st.myVote === k ? ' mine' : '') + (st.winStage === k ? ' win' : ''));
        const tc = thumb(k).cloneNode(); tc.getContext('2d').drawImage(thumb(k), 0, 0);
        v.appendChild(tc);
        v.appendChild(el('span', 'vn', UT.STAGES[k].name));
        v.appendChild(el('span', 'vc', counts[k] ? '★'.repeat(counts[k]) : ''));
        on(v, () => { if (st.winStage) return; st.myVote = k; UT.Audio.play('select'); renderVote(); });
        voteEl.appendChild(v);
      }
    }

    // ----- cartes des joueurs -----
    // qui joue sur une place (hors ligne) : bots, puis joueurs humains
    const WHO = [['bot1', 'Bot facile'], ['bot2', 'Bot moyen'], ['bot3', 'Bot difficile'], ['bot4', 'Bot expert'], ['bot5', 'Bot légende'],
      ['kb2', 'Clavier 2'], ['pad1', 'Manette 2'], ['pad2', 'Manette 3'], ['pad3', 'Manette 4']];
    // manette / clavier : garder la sélection sur la carte qu'on vient de modifier
    const keepFocus = k => {
      const A = UT.App;
      if (A.inputMode !== 'pad' && A.inputMode !== 'kb') return;
      const x = sc.c.querySelector(`[data-key="${k}"]`);
      if (x) A.setFocusEl(x);
    };
    const tagOf = (sl, i) => i === 0 ? 'J1 · TOI' : sl.t === 'remote' ? 'JOUEUR' : sl.t.startsWith('bot') ? 'BOT' : ctlName(sl.t).toUpperCase();
    function renderSlots() {
      slotsEl.innerHTML = '';
      M().clearPreviews && M().clearPreviews();
      slotsEl.style.setProperty('--n', st.slots.length);
      const used = new Set(st.slots.map(s => s.name).filter(Boolean));
      st.slots.forEach((sl, i) => {
        const card = el('div', 'pslot' + (i === 0 ? ' me' : '') + ((sl.t === 'wait' || sl.t === 'off') ? ' empty' : ''));
        card.style.setProperty('--tc', colorOf(i));
        card.style.animationDelay = (i * 0.06) + 's';
        if (sl.t === 'wait') {
          card.appendChild(el('div', 'searching2', '<div class="ring"></div>Recherche d\'un joueur…'));
          slotsEl.appendChild(card); return;
        }
        // place vide : un gros bouton pour ajouter un combattant (un bot moyen, modifiable ensuite)
        if (sl.t === 'off') {
          const add = on(el('button', 'add-slot', '<b>+</b><span>Ajouter</span>'), () => {
            sl.t = 'bot2'; sl.c = 'random'; sl.name = gamerName(used);
            UT.Audio.play('select'); renderSlots(); renderHelp(); keepFocus('who' + i);
          });
          add.dataset.key = 'add' + i;
          card.appendChild(add);
          slotsEl.appendChild(card); return;
        }
        // bandeau : rôle + retirer
        const head = el('div', 'ps-head', `<span class="tag">${tagOf(sl, i)}</span>`);
        if (sl.t === 'remote') {
          const pg = el('span', 'ping');
          const bars = sl.ping < 40 ? 4 : sl.ping < 70 ? 3 : 2;
          for (let k = 0; k < 4; k++) { const b = el('i'); b.style.height = (4 + k * 3) + 'px'; if (k >= bars) b.style.opacity = .2; pg.appendChild(b); }
          head.appendChild(pg);
        }
        if (!isOnline && i > 0) {
          const rm = on(el('button', 'ps-rm', '✕'), () => { sl.t = 'off'; UT.Audio.play('back'); renderSlots(); renderHelp(); keepFocus('add' + i); });
          rm.title = 'Retirer'; rm.dataset.key = 'rm' + i;
          head.appendChild(rm);
        }
        card.appendChild(head);
        // le Toy (illustration fixe) ou un « ? » pour un Toy aléatoire
        const stg = el('div', 'stage');
        const ch = sl.c === 'random' || !sl.c ? null : sl.c;
        if (ch) {
          const cv = el('canvas');
          const skin = sl.skin || ch + '_base';
          UT.Previews.add(cv, { char: ch, skin, pal: M().palFor(ch, skin), pose: 1 + (UT.CHAR_ORDER.indexOf(ch) + i) % 3, zoom: 165, floor: 0.97, facing: i % 2 ? -1 : 1 });
          stg.appendChild(cv);
        } else stg.appendChild(el('div', 'rand', '?'));
        card.appendChild(stg);
        // nom du Toy + nom du joueur
        const lvl = sl.lvl || (i === 0 ? UT.Save.level() : 0);
        card.appendChild(el('div', 'ps-name', `<b>${ch ? UT.CHARS[ch].name : 'Aléatoire'}</b><small>${lvl ? `<i class="lvb">${lvl}</i>` : ''}${UT.Compte.nom(nameOf(i), st.slots[i].t === 'p1')}</small>`));
        // réglages de la place (hors ligne)
        const ctl = el('div', 'ps-ctl');
        if (!isOnline && i === 0) {
          const skins = UT.Catalog.skins.filter(s => s.char === sl.c && !s.story && UT.Save.owns('skins', s.id));
          if (skins.length > 1) ctl.appendChild(stepper('skin0', '', skins.map(s => [s.id, s.name]), () => sl.skin, v => {
            S().equip.skin[sl.c] = v; UT.Save.save(); sl.skin = v; renderSlots();
          }));
        } else if (!isOnline) {
          ctl.appendChild(stepper('who' + i, '', WHO.map(([v, l]) => [v, l + (/^pad/.test(v) && UT.Input.padCount() <= +v.slice(3) ? ' ⚠' : '')]), () => sl.t, v => {
            sl.t = v; if (v.startsWith('bot') && !sl.name) sl.name = gamerName(used);
            if (!v.startsWith('bot') && sl.c !== 'random' && !UT.Save.owns('legends', sl.c)) sl.c = 'random'; // un joueur ne prend que des Toys débloqués
            renderSlots(); renderHelp();
          }));
          const toys = [['random', 'Aléatoire']].concat(UT.CHAR_ORDER.filter(id => UT.Save.owns('legends', id) || sl.t.startsWith('bot')).map(id => [id, UT.CHARS[id].name]));
          ctl.appendChild(stepper('toy' + i, '', toys, () => sl.c || 'random', v => { sl.c = v; sl.skin = null; renderSlots(); }));
        }
        if (!isOnline && st.cfg.mode === 'teams') {
          ctl.appendChild(stepper('team' + i, '', UT.Screen.h < 500 ? [[0, 'Rouge'], [1, 'Bleue']] : [[0, 'Équipe rouge'], [1, 'Équipe bleue']], () => sl.team, v => { sl.team = +v; renderSlots(); }));
        }
        if (isOnline) {
          const ready = i === 0 ? st.slots[0].ready : sl.ready;
          ctl.appendChild(el('div', 'status ' + (ready ? 'ready' : 'wait'), ready ? 'PRÊT ✔' : (i === 0 ? 'CHOISIS TON TOY' : 'CHOISIT…')));
        }
        if (ctl.children.length) card.appendChild(ctl);
        slotsEl.appendChild(card);
      });
    }

    // ----- choix de mon Toy -----
    function renderPicker() {
      picker.innerHTML = '';
      for (const id of UT.CHAR_ORDER) {
        const own = UT.Save.owns('legends', id);
        const pk = el('div', 'pk' + (st.slots[0].c === id ? ' sel' : '') + (own ? '' : ' lock'));
        pk.title = UT.CHARS[id].name;
        pk.appendChild(UT.Assets.portraitCanvas(id, 62));
        on(pk, () => {
          if (!own) { M().toast(UT.Save.bientot(id) ? '🔒 ' + UT.CHARS[id].name + ' arrive bientôt' : '🔒 Débloque ' + UT.CHARS[id].name + ' dans le Toy Store'); return; }
          if (isOnline && st.slots[0].ready) { M().toast('Annule « Prêt » pour changer de Toy'); return; }
          st.slots[0].c = id; st.slots[0].skin = UT.Save.skinFor(id).id;
          S().lastChar = id; UT.Save.save();
          UT.Audio.play('select');
          renderPicker(); renderSlots(); keepFocus('pk-' + id);
        });
        pk.dataset.key = 'pk-' + id; pk.dataset.ok = own ? 'Choisir' : '';
        picker.appendChild(pk);
      }
      // (le skin se choisit maintenant sur la carte du joueur 1)
    }

    // ----- pied : bouton prêt / lancer -----
    let goBtn;
    function renderFoot() {
      foot.innerHTML = '';
      foot.appendChild(el('div', 'grow', isOnline
        ? `<small>${st.slots.filter(s => s.t === 'wait').length ? 'Recherche de joueurs…' : 'Salon complet !'} · Vote pour ton arène préférée</small>`
        : ''));
      if (isOnline) {
        const r = st.slots[0].ready;
        goBtn = on(el('button', 'btn huge ' + (r ? 'ghost' : 'green pulse'), r ? 'Annuler' : 'Prêt !'), () => {
          if (st.counting) return;
          st.slots[0].ready = !st.slots[0].ready;
          if (st.slots[0].ready) { UT.Audio.play('select'); st.slots[0].cheer = performance.now() + 1600; FX.burst(UT.Screen.w * 0.3, UT.Screen.h * 0.5, 30, ['#4ee06a', '#ffffff', '#ffd23f']); }
          else UT.Audio.play('back');
          renderSlots(); renderFoot(); check();
        });
      } else {
        goBtn = on(el('button', 'btn huge go', 'Combattre !'), startCustom);
      }
      // bouton qui lance : Start le déclenche de partout, et il affiche la touche (manette / clavier)
      goBtn.dataset.launch = '1'; goBtn.dataset.key = 'go';
      foot.appendChild(goBtn);
    }

    // ----- vie du salon en ligne -----
    function joinNext() {
      const i = st.slots.findIndex(s => s.t === 'wait');
      if (i < 0) return;
      const used = new Set(st.slots.map(s => s.name).filter(Boolean));
      const sl = st.slots[i];
      Object.assign(sl, { t: 'remote', name: gamerName(used), lvl: Math.floor(rnd(1, 60)), ping: Math.floor(rnd(18, 95)), level: pick([2, 3, 3, 4, 4, 5]), c: null, ready: false });
      sys('➜ ' + sl.name + ' a rejoint le salon');
      UT.Audio.play('coin');
      renderSlots(); renderFoot();
      later(() => {
        sl.c = pick(UT.CHAR_ORDER);
        const skins = UT.Catalog.skins.filter(s => s.char === sl.c && !s.story);
        sl.skin = pick(skins).id;
        renderSlots();
        if (Math.random() < 0.6) post(sl.name, pick(GREET), colorOf(i));
      }, rnd(600, 1600));
      later(() => {
        sl.ready = true; sl.cheer = performance.now() + 1500;
        st.votes[i] = pick(st.stages);
        if (Math.random() < 0.45) post(sl.name, pick(READY), colorOf(i));
        else sys(sl.name + ' est prêt');
        UT.Audio.play('select');
        renderSlots(); renderVote(); check();
      }, rnd(2200, 4800));
      if (st.slots.some(s => s.t === 'wait')) later(joinNext, rnd(900, 2600));
    }
    let cdEl = null;
    function check() {
      if (!isOnline) return;
      const all = st.slots.every(s => s.t !== 'wait' && s.ready);
      if (all && !st.counting) {
        st.counting = true;
        // arène gagnante
        const counts = {};
        for (const k of st.stages) counts[k] = 0;
        for (const v of Object.values(st.votes)) counts[v]++;
        if (st.myVote) counts[st.myVote]++;
        const max = Math.max(...Object.values(counts));
        st.winStage = pick(st.stages.filter(k => counts[k] === max));
        renderVote();
        sys('Arène choisie : ' + UT.STAGES[st.winStage].name);
        let n = 5;
        cdEl = el('div', 'countdown', 'Le combat commence dans <b>5</b>');
        sc.s.appendChild(cdEl);
        UT.Audio.play('count');
        const tick = () => {
          n--;
          if (!st.counting) return;
          if (n <= 0) { cdEl.remove(); startOnline(); return; }
          cdEl.innerHTML = `Le combat commence dans <b>${n}</b>`;
          UT.Audio.play('count');
          later(tick, 1000);
        };
        later(tick, 1000);
      } else if (!all && st.counting) {
        st.counting = false; st.winStage = null;
        if (cdEl) cdEl.remove();
        renderVote();
      }
      if (!all && st.slots.every((s, i) => i === 0 || (s.t !== 'wait' && s.ready)) && !st.slots[0].ready && !st.nagged) {
        st.nagged = true;
        later(() => { const o = st.slots.findIndex((s, i) => i > 0); if (!st.slots[0].ready && o > 0) post(nameOf(o), pick(['on attend que toi 😅', 'go prêt ?', 'allez clique sur prêt !']), colorOf(o)); }, 2500);
      }
    }
    function startOnline() {
      killTimers();
      const m = st.online;
      const players = st.slots.map((sl, i) => {
        if (i === 0) return M().humanPlayer(sl.c, sl.skin, { team: sl.team });
        return M().botPlayer(sl.level, { char: sl.c, skin: sl.skin, name: sl.name, team: st.cfg.mode === 'teams' ? sl.team : i });
      });
      M().launch({
        mode: st.cfg.mode, stocks: 3, time: 0, stage: st.winStage, kind: 'online', rewardMul: 1.5, experimental: st.cfg.exp,
        players, back: () => salon({ online: m })
      });
    }
    function startCustom() {
      const act = st.slots.filter(s => s.t !== 'off');
      if (act.length < 2) return M().toast('Il faut au moins 2 combattants');
      if (st.cfg.mode === 'teams' && new Set(act.map(s => s.team)).size < 2) return M().toast('Il faut 2 équipes différentes');
      const types = act.filter(s => !s.t.startsWith('bot')).map(s => s.t);
      if (new Set(types).size !== types.length) return M().toast('Deux places utilisent les mêmes contrôles');
      killTimers();
      let pn = 1;
      const owned = UT.CHAR_ORDER.filter(c => UT.Save.owns('legends', c));
      const players = act.map(sl => {
        const ch = sl.c === 'random' ? pick(sl.t.startsWith('bot') ? UT.CHAR_ORDER : owned) : sl.c;
        if (sl.t.startsWith('bot')) { const ex = { char: ch, skin: ch + '_base', team: sl.team }; if (sl.name) ex.name = sl.name; return M().botPlayer(+sl.t.slice(3), ex); }
        const isP1 = sl.t === 'p1';
        const tag = 'J' + (pn++);
        return { kind: 'human', ctrlType: sl.t, char: ch, skin: isP1 ? UT.Save.skinFor(ch).id : ch + '_base', name: isP1 ? S().name : 'Joueur ' + tag.slice(1), tag,
          emote: isP1 ? S().equip.emote : 'salut', ko: isP1 ? S().equip.ko : 'classique', team: sl.team };
      });
      const preset = st.preset;
      M().launch({
        mode: st.cfg.mode, stocks: st.cfg.stocks, time: st.cfg.time, stage: st.cfg.stage === 'random' ? pick(UT.STAGE_ORDER) : st.cfg.stage,
        experimental: st.cfg.exp, kind: 'custom', rewardMul: 1, players: M().uniqueNames(players), back: () => salon({ preset })
      });
    }

    // noms des bots du salon privé
    if (!isOnline) {
      const used = new Set([S().name]);
      for (const sl of st.slots) if (sl.t.startsWith('bot') && !sl.name) { sl.name = gamerName(used); used.add(sl.name); }
    }

    renderSlots(); renderPicker(); renderFoot(); renderVote(); renderChat(); renderHelp();
    if (isOnline) {
      sys('Salon #' + st.code + ' créé · recherche de joueurs…');
      later(joinNext, rnd(700, 1400));
    }
    // bavardage des bots de temps en temps
    const chatter = () => {
      const others = st.slots.map((s, i) => i).filter(i => i > 0 && st.slots[i].name && (st.slots[i].t === 'remote' || st.slots[i].t.startsWith('bot')));
      if (others.length && Math.random() < 0.5) { const i = pick(others); post(nameOf(i), pick(TALK.concat(GREET)), colorOf(i)); }
      later(chatter, rnd(6000, 12000));
    };
    if (isOnline) later(chatter, rnd(5000, 9000));
    M().nav = code => { if (code === 'Enter' && document.activeElement !== inp && goBtn) goBtn.click(); };
  }
  function shuffleStages() { const a = UT.STAGE_ORDER.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  // ============================================================
  //  ÉCRAN VERSUS
  // ============================================================
  function versus(cfg, done) {
    killTimers();
    const ps = cfg.players.slice().sort((a, b) => cfg.mode === 'teams' ? a.team - b.team : 0);
    // pendant l'écran VS, on prépare tout ce qui servira au combat : effets, tenues, décor
    for (const p of ps) UT.Mouv.load(p.char, p.skin);
    let pret = false; UT.Sprites.prepare(ps.map(p => [p.char, p.skin])).then(() => { pret = true; });
    if (UT.wantStageHD) UT.wantStageHD(cfg.stage);
    if (cfg.stage === 'grande') UT.Melee.charge();
    const n = ps.length;
    const v = el('div', 'versus' + (n > 2 ? ' vs4' : '') + (n > 4 ? ' vs8' : ''));
    const row = el('div', 'vs-row');
    ps.forEach((p, i) => {
      const color = cfg.mode === 'teams' ? UT.TEAMCOLORS[p.team] : UT.PCOLORS[cfg.players.indexOf(p)];
      const pan = el('div', 'vs-p' + (n > 2 ? ' n4' : ''));
      pan.style.setProperty('--tc', color);
      pan.style.setProperty('--from', i % 2 ? '100%' : '-100%');
      pan.style.animationDelay = (i * 0.07) + 's';
      const pc = UT.Assets.portraitCanvas(p.char, 360);
      pc.className = 'big'; pc.style.width = ''; pc.style.height = '';
      pan.appendChild(pc);
      pan.appendChild(el('div', 'vtag', p.kind === 'bot' ? (cfg.kind === 'online' ? 'EN LIGNE' : 'CPU') : 'J' + (/^J([1-8])$/.exec(p.tag) || [0, 1])[1]));
      if (i >= n / 2) pc.classList.add('flip');
      pan.appendChild(el('div', 'vn', UT.CHARS[p.char].name));
      const vp = pan.appendChild(el('div', 'vp')).appendChild(el('span')); vp.textContent = p.name;
      if (p.or || (UT.Compte.brille() && p.ctrlType === 'p1')) vp.className = 'pseudo-or';
      row.appendChild(pan);
    });
    v.appendChild(row);
    v.appendChild(el('div', 'vs-mid', 'VS'));
    const stg = UT.STAGES[cfg.stage];
    v.appendChild(el('div', 'vs-stage', 'Arène : ' + (stg ? stg.name : '') + (cfg.experimental ? ' · Règles expérimentales' : '')));
    document.body.appendChild(v);
    UT.Audio.play('dash');
    const prevNav = M().nav, prevBack = M().back;
    M().nav = () => finish(); M().nav.full = true; M().back = null;
    later(() => { UT.Audio.play('parry'); v.classList.add('vs-shake'); FX.flash(); }, 470);
    let ended = false;
    function finish() {
      if (ended) return; ended = true;
      v.classList.add('vs-out');
      UT.Audio.play('go');
      setTimeout(() => { v.remove(); done(); }, 330);
    }
    v.addEventListener('pointerdown', finish);
    // les tenues ne sont pas encore peintes (téléphone lent) : on laisse l'écran VS un peu plus longtemps
    const t0 = performance.now(), fin = () => { if (pret || performance.now() - t0 > 6500) finish(); else later(fin, 120); };
    later(fin, 2700);
    void prevNav; void prevBack;
  }

  UT.Lobby = { title, hub, online, offline, salon, versus, svg };

  // démarrage des effets dès que la page est prête
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => FX.init()); else FX.init();
})();
